import { createClient } from '@supabase/supabase-js';
import type { Database, Admin } from './database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn(
        'Missing Supabase environment variables. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY',
    );
}

export const supabase = createClient<Database>(supabaseUrl || '', supabaseAnonKey || '', {
    realtime: {
        params: {
            eventsPerSecond: 10,
        },
    },
});

// ============================================
// AUTH HELPERS
// ============================================

export interface AdminUser {
    id: string;
    name: string;
    email: string;
    role: string;
    isActive: boolean;
}

/**
 * Login admin with email and password
 * Uses custom admins table (not Supabase Auth)
 */
export async function loginAdmin(email: string, password: string): Promise<AdminUser> {
    console.log('🔐 Attempting login for:', email);

    // Query the admins table to verify credentials
    const { data, error } = await supabase
        .from('admins')
        .select('*')
        .eq('email', email)
        .eq('is_active', true)
        .single();

    console.log('📦 Query result:', { data, error });

    if (error) {
        console.error('❌ Database error:', error.message, error.code);
        if (error.code === 'PGRST116') {
            throw new Error('No admin found with this email');
        }
        throw new Error(`Database error: ${error.message}`);
    }

    if (!data) {
        throw new Error('No admin found with this email');
    }

    const admin = data as Admin;

    // Simple password check - in production use bcrypt + RPC
    // For now, we compare directly (passwords should be plain for dev)
    console.log('🔑 Comparing passwords...');
    if (admin.password_hash !== password) {
        console.error('❌ Password mismatch');
        throw new Error('Invalid password');
    }

    const adminUser: AdminUser = {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        isActive: admin.is_active,
    };

    localStorage.setItem('admin_user', JSON.stringify(adminUser));
    localStorage.setItem('admin_logged_in', 'true');

    console.log('✅ Login successful:', adminUser.email);
    return adminUser;
}

/**
 * Get current logged in admin
 */
export function getCurrentAdmin(): AdminUser | null {
    const stored = localStorage.getItem('admin_user');
    if (!stored) return null;

    try {
        return JSON.parse(stored) as AdminUser;
    } catch {
        return null;
    }
}

/**
 * Check if admin is logged in
 */
export function isAdminLoggedIn(): boolean {
    return localStorage.getItem('admin_logged_in') === 'true';
}

/**
 * Logout admin
 */
export function logoutAdmin(): void {
    localStorage.removeItem('admin_user');
    localStorage.removeItem('admin_logged_in');
}

/**
 * Create first admin (setup)
 */
export async function createFirstAdmin(
    name: string,
    email: string,
    password: string,
): Promise<AdminUser> {
    // Check if any admin exists
    const { data: existing } = await supabase.from('admins').select('id').limit(1);

    if (existing && existing.length > 0) {
        throw new Error('Admin already exists. Please login instead.');
    }

    // Create admin - password stored as-is for dev (use bcrypt in production)
    // Using type assertion to work around Supabase generated types issue
    const { data, error } = await supabase
        .from('admins')
        .insert({
            name,
            email,
            password_hash: password,
            role: 'super_admin',
            is_active: true,
        } as never)
        .select()
        .single();

    if (error || !data) {
        throw new Error(error?.message || 'Failed to create admin');
    }

    const admin = data as Admin;

    const adminUser: AdminUser = {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        isActive: admin.is_active,
    };

    localStorage.setItem('admin_user', JSON.stringify(adminUser));
    localStorage.setItem('admin_logged_in', 'true');

    return adminUser;
}

/**
 * Check if any admin exists (for first-time setup)
 */
export async function hasExistingAdmin(): Promise<boolean> {
    const { data } = await supabase.from('admins').select('id').limit(1);
    return data !== null && data.length > 0;
}

// ============================================
// DATA HELPERS
// ============================================

export async function getBuses() {
    const { data, error } = await supabase.from('buses').select('*').order('plate_no');

    if (error) throw error;
    return data || [];
}

export async function getRoutes(activeOnly = false) {
    let query = supabase.from('routes').select('*').order('code');
    if (activeOnly) {
        query = query.eq('is_active', true);
    }
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
}

export async function getDrivers() {
    const { data, error } = await supabase.from('drivers').select('*').order('name');

    if (error) throw error;
    return data || [];
}

export async function getAdmins() {
    const { data, error } = await supabase
        .from('admins')
        .select('id, name, email, role, is_active, created_at')
        .order('name');

    if (error) throw error;
    return data || [];
}

// ============================================
// REALTIME SUBSCRIPTIONS
// ============================================

// Helper to subscribe to bus location updates
export function subscribeToBusUpdates(
    callback: (payload: {
        eventType: 'INSERT' | 'UPDATE' | 'DELETE';
        new: Database['public']['Tables']['buses']['Row'];
        old: Database['public']['Tables']['buses']['Row'] | null;
    }) => void,
) {
    return supabase
        .channel('buses-realtime')
        .on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'buses',
            },
            (payload) => {
                callback({
                    eventType: payload.eventType as 'INSERT' | 'UPDATE' | 'DELETE',
                    new: payload.new as Database['public']['Tables']['buses']['Row'],
                    old: payload.old as Database['public']['Tables']['buses']['Row'] | null,
                });
            },
        )
        .subscribe();
}

// Helper to subscribe to specific bus updates
export function subscribeToBus(
    busId: string,
    callback: (bus: Database['public']['Tables']['buses']['Row']) => void,
) {
    return supabase
        .channel(`bus-${busId}`)
        .on(
            'postgres_changes',
            {
                event: 'UPDATE',
                schema: 'public',
                table: 'buses',
                filter: `id=eq.${busId}`,
            },
            (payload) => {
                callback(payload.new as Database['public']['Tables']['buses']['Row']);
            },
        )
        .subscribe();
}

// ============================================
// CRUD OPERATIONS - BUSES
// ============================================

export async function createBus(plateNo: string, maxCapacity: number, driverId?: string) {
    const { data, error } = await supabase
        .from('buses')
        .insert({
            plate_no: plateNo,
            max_capacity: maxCapacity,
            driver_id: driverId || null,
            current_occupancy: 0,
            is_full: false,
            is_tracking: false,
        } as never)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateBus(
    id: string,
    updates: {
        plateNo?: string;
        maxCapacity?: number;
        driverId?: string | null;
        routeId?: string | null;
        currentOccupancy?: number;
        isTracking?: boolean;
    },
) {
    const dbUpdates: Record<string, unknown> = {};
    if (updates.plateNo !== undefined) dbUpdates.plate_no = updates.plateNo;
    if (updates.maxCapacity !== undefined) dbUpdates.max_capacity = updates.maxCapacity;
    if (updates.driverId !== undefined) dbUpdates.driver_id = updates.driverId;
    if (updates.routeId !== undefined) dbUpdates.route_id = updates.routeId;
    if (updates.currentOccupancy !== undefined)
        dbUpdates.current_occupancy = updates.currentOccupancy;
    if (updates.isTracking !== undefined) dbUpdates.is_tracking = updates.isTracking;

    const { data, error } = await supabase
        .from('buses')
        .update(dbUpdates as never)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteBus(id: string) {
    const { error } = await supabase.from('buses').delete().eq('id', id);
    if (error) throw error;
}

export async function assignDriverToBus(busId: string, driverId: string) {
    return updateBus(busId, { driverId });
}

// ============================================
// CRUD OPERATIONS - ROUTES
// ============================================

export async function createRoute(data: {
    name: string;
    code: string;
    color: string;
    description?: string;
    path?: [number, number][];
}) {
    const { data: route, error } = await supabase
        .from('routes')
        .insert({
            name: data.name,
            code: data.code,
            color: data.color,
            description: data.description || '',
            path: data.path || [],
            is_active: true,
        } as never)
        .select()
        .single();

    if (error) throw error;
    return route;
}

export async function updateRoute(
    id: string,
    updates: {
        name?: string;
        code?: string;
        color?: string;
        description?: string;
        path?: [number, number][];
        isActive?: boolean;
    },
) {
    const dbUpdates: Record<string, unknown> = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.code !== undefined) dbUpdates.code = updates.code;
    if (updates.color !== undefined) dbUpdates.color = updates.color;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.path !== undefined) dbUpdates.path = updates.path;
    if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive;

    const { data, error } = await supabase
        .from('routes')
        .update(dbUpdates as never)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteRoute(id: string) {
    const { error } = await supabase.from('routes').delete().eq('id', id);
    if (error) throw error;
}

export async function assignBusToRoute(routeId: string, busId: string) {
    return updateBus(busId, { routeId });
}

export async function unassignBusFromRoute(busId: string) {
    return updateBus(busId, { routeId: null });
}

// ============================================
// CRUD OPERATIONS - DRIVERS
// ============================================

export async function createDriver(name: string, email: string, password: string) {
    const { data, error } = await supabase
        .from('drivers')
        .insert({
            name,
            email,
            password_hash: password, // Plain text for dev
            is_active: true,
        } as never)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateDriver(
    id: string,
    updates: {
        name?: string;
        email?: string;
        password?: string;
        isActive?: boolean;
    },
) {
    const dbUpdates: Record<string, unknown> = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.email !== undefined) dbUpdates.email = updates.email;
    if (updates.password !== undefined) dbUpdates.password_hash = updates.password;
    if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive;

    const { data, error } = await supabase
        .from('drivers')
        .update(dbUpdates as never)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteDriver(id: string) {
    const { error } = await supabase.from('drivers').delete().eq('id', id);
    if (error) throw error;
}

// ============================================
// DASHBOARD STATS
// ============================================

export async function getStats() {
    const [driversResult, busesResult] = await Promise.all([
        supabase.from('drivers').select('id', { count: 'exact' }),
        supabase.from('buses').select('*'),
    ]);

    const totalDrivers = driversResult.count || 0;
    const buses = (busesResult.data || []) as Database['public']['Tables']['buses']['Row'][];
    const totalBuses = buses.length;
    const activeBuses = buses.filter((b) => b.is_tracking).length;
    const totalPassengersOnboard = buses.reduce((sum, b) => sum + (b.current_occupancy || 0), 0);

    return {
        totalDrivers,
        totalBuses,
        activeBuses,
        totalPassengersOnboard,
    };
}
