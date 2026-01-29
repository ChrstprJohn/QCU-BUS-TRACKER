/**
 * Migration Script: Local JSON → Supabase
 *
 * This script migrates your existing bus-tracker.json data to Supabase.
 *
 * Usage:
 *   cd backend
 *   npx ts-node scripts/migrate-to-supabase.ts
 *
 * Or:
 *   node scripts/migrate-to-supabase.js
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// Load environment variables
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://cxqnwcbvbodtuojcednv.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!SUPABASE_SERVICE_KEY) {
    console.error('❌ Missing SUPABASE_SERVICE_ROLE_KEY environment variable');
    console.log('Set it in your .env file or pass it directly:');
    console.log('  SUPABASE_SERVICE_ROLE_KEY=your-key npx ts-node scripts/migrate-to-supabase.ts');
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

interface LocalUser {
    id: string;
    name: string;
    email: string;
    password_hash: string;
    role: 'driver' | 'admin';
    created_at: string;
    updated_at: string;
}

interface LocalBus {
    id: string;
    plate_no: string;
    driver_id: string | null;
    route_id: string | null;
    current_occupancy: number;
    max_capacity: number;
    is_full: boolean;
    is_tracking: boolean;
    is_returning?: boolean;
    last_lat: number | null;
    last_lng: number | null;
    last_location_at: string | null;
    created_at: string;
    updated_at: string;
}

interface LocalRoute {
    id: string;
    name: string;
    code: string;
    color: string;
    description: string;
    stops: unknown[];
    path: [number, number][];
    isActive?: boolean;
    is_active?: boolean;
    createdAt?: string;
    created_at?: string;
    updatedAt?: string;
    updated_at?: string;
}

interface LocalData {
    users: LocalUser[];
    buses: LocalBus[];
    routes: LocalRoute[];
}

async function migrate() {
    console.log('🚀 Starting migration to Supabase...\n');

    // Read local data
    const dataPath = path.join(__dirname, '..', 'data', 'bus-tracker.json');

    if (!fs.existsSync(dataPath)) {
        console.error(`❌ Data file not found: ${dataPath}`);
        process.exit(1);
    }

    const localData: LocalData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

    console.log(`📦 Found ${localData.users.length} users`);
    console.log(`📦 Found ${localData.buses.length} buses`);
    console.log(`📦 Found ${localData.routes.length} routes\n`);

    // Separate users into drivers and admins
    const drivers = localData.users.filter((u) => u.role === 'driver');
    const admins = localData.users.filter((u) => u.role === 'admin');

    console.log(`👤 Drivers: ${drivers.length}`);
    console.log(`👤 Admins: ${admins.length}\n`);

    // Migrate Drivers
    console.log('📤 Migrating drivers...');
    for (const driver of drivers) {
        const { error } = await supabase.from('drivers').upsert({
            id: driver.id,
            name: driver.name,
            email: driver.email,
            password_hash: 'driver123', // Plain text for dev
            is_active: true,
            created_at: driver.created_at,
            updated_at: driver.updated_at,
        });

        if (error) {
            console.error(`  ❌ Failed to migrate driver ${driver.email}:`, error.message);
        } else {
            console.log(`  ✅ Migrated driver: ${driver.name} (${driver.email})`);
        }
    }

    // Migrate Admins
    console.log('\n📤 Migrating admins...');
    for (const admin of admins) {
        const { error } = await supabase.from('admins').upsert({
            id: admin.id,
            name: admin.name,
            email: admin.email,
            password_hash: 'admin123', // Plain text for dev
            role: 'admin',
            is_active: true,
            created_at: admin.created_at,
            updated_at: admin.updated_at,
        });

        if (error) {
            console.error(`  ❌ Failed to migrate admin ${admin.email}:`, error.message);
        } else {
            console.log(`  ✅ Migrated admin: ${admin.name} (${admin.email})`);
        }
    }

    // Migrate Routes
    console.log('\n📤 Migrating routes...');
    for (const route of localData.routes) {
        const { error } = await supabase.from('routes').upsert({
            id: route.id,
            name: route.name,
            code: route.code,
            color: route.color,
            description: route.description,
            path: route.path,
            is_active: route.isActive ?? route.is_active ?? true,
            created_at: route.createdAt ?? route.created_at ?? new Date().toISOString(),
            updated_at: route.updatedAt ?? route.updated_at ?? new Date().toISOString(),
        });

        if (error) {
            console.error(`  ❌ Failed to migrate route ${route.code}:`, error.message);
        } else {
            console.log(
                `  ✅ Migrated route: ${route.name} (${route.code}) - ${route.path.length} points`,
            );
        }
    }

    // Migrate Buses
    console.log('\n📤 Migrating buses...');
    for (const bus of localData.buses) {
        const { error } = await supabase.from('buses').upsert({
            id: bus.id,
            plate_no: bus.plate_no,
            driver_id: bus.driver_id,
            route_id: bus.route_id,
            current_occupancy: bus.current_occupancy,
            max_capacity: bus.max_capacity,
            is_full: bus.is_full,
            is_tracking: bus.is_tracking,
            last_lat: bus.last_lat,
            last_lng: bus.last_lng,
            last_location_at: bus.last_location_at,
            created_at: bus.created_at,
            updated_at: bus.updated_at,
        });

        if (error) {
            console.error(`  ❌ Failed to migrate bus ${bus.plate_no}:`, error.message);
        } else {
            console.log(`  ✅ Migrated bus: ${bus.plate_no}`);
        }
    }

    // Verification
    console.log('\n📊 Verification...');
    const { count: driverCount } = await supabase
        .from('drivers')
        .select('*', { count: 'exact', head: true });
    const { count: adminCount } = await supabase
        .from('admins')
        .select('*', { count: 'exact', head: true });
    const { count: routeCount } = await supabase
        .from('routes')
        .select('*', { count: 'exact', head: true });
    const { count: busCount } = await supabase
        .from('buses')
        .select('*', { count: 'exact', head: true });

    console.log(`  Drivers in Supabase: ${driverCount}`);
    console.log(`  Admins in Supabase: ${adminCount}`);
    console.log(`  Routes in Supabase: ${routeCount}`);
    console.log(`  Buses in Supabase: ${busCount}`);

    console.log('\n✅ Migration complete!');
    console.log('\nLogin credentials (for development):');
    console.log('  Admin: admin@gmail.com / admin123');
    console.log('  Driver: driver@gmail.com / driver123');
}

migrate().catch(console.error);
