import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { config } from './index';

let supabase: SupabaseClient | null = null;

/**
 * Get Supabase client instance (singleton)
 * Uses service role key for full database access
 */
export function getSupabase(): SupabaseClient {
    if (!supabase) {
        if (!config.supabase.url || !config.supabase.serviceRoleKey) {
            throw new Error(
                'Missing Supabase configuration. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables.',
            );
        }

        supabase = createClient(config.supabase.url, config.supabase.serviceRoleKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        });

        console.log('✅ Supabase client initialized');
    }

    return supabase;
}

/**
 * Check if Supabase is configured
 */
export function isSupabaseConfigured(): boolean {
    return !!(config.supabase.url && config.supabase.serviceRoleKey);
}

// ============================================
// Database Types (matching schema.sql)
// ============================================

export interface DbBus {
    id: string;
    plate_no: string;
    driver_id: string | null;
    route_id: string | null;
    current_occupancy: number;
    max_capacity: number;
    is_full: boolean;
    is_tracking: boolean;
    last_lat: number | null;
    last_lng: number | null;
    last_location_at: string | null;
    speed: number | null;
    heading: number | null;
    created_at: string;
    updated_at: string;
}

export interface DbRoute {
    id: string;
    name: string;
    code: string;
    color: string;
    description: string | null;
    path: [number, number][];
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface DbDriver {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    license_number: string | null;
    password_hash: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface DbAdmin {
    id: string;
    name: string;
    email: string;
    password_hash: string;
    role: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface DbBusLocation {
    id: string;
    bus_id: string;
    lat: number;
    lng: number;
    speed: number | null;
    heading: number | null;
    recorded_at: string;
}
