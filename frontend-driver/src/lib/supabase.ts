import { createClient } from '@supabase/supabase-js';
import type { Database, Driver, Bus } from './database.types';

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

export interface DriverUser {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    licenseNumber: string | null;
    isActive: boolean;
}

/**
 * Login driver with email and password
 * Uses custom drivers table (not Supabase Auth)
 */
export async function loginDriver(email: string, password: string): Promise<DriverUser> {
    const { data, error } = await supabase
        .from('drivers')
        .select('*')
        .eq('email', email)
        .eq('is_active', true)
        .single();

    if (error || !data) {
        throw new Error('Invalid email or password');
    }

    const driver = data as Driver;

    // Simple password check - in production use bcrypt + RPC
    if (driver.password_hash !== password) {
        throw new Error('Invalid email or password');
    }

    const driverUser: DriverUser = {
        id: driver.id,
        name: driver.name,
        email: driver.email,
        phone: driver.phone,
        licenseNumber: driver.license_number,
        isActive: driver.is_active,
    };

    localStorage.setItem('driver_user', JSON.stringify(driverUser));
    localStorage.setItem('driver_logged_in', 'true');

    return driverUser;
}

/**
 * Get current logged in driver
 */
export function getCurrentDriver(): DriverUser | null {
    const stored = localStorage.getItem('driver_user');
    if (!stored) return null;

    try {
        return JSON.parse(stored) as DriverUser;
    } catch {
        return null;
    }
}

/**
 * Check if driver is logged in
 */
export function isDriverLoggedIn(): boolean {
    return localStorage.getItem('driver_logged_in') === 'true';
}

/**
 * Logout driver
 */
export function logoutDriver(): void {
    localStorage.removeItem('driver_user');
    localStorage.removeItem('driver_logged_in');
}

/**
 * Register a new driver
 */
export async function registerDriver(
    name: string,
    email: string,
    password: string,
): Promise<DriverUser> {
    // Check if driver already exists
    const { data: existing } = await supabase
        .from('drivers')
        .select('id')
        .eq('email', email)
        .single();

    if (existing) {
        throw new Error('Email already registered');
    }

    // Create driver - password stored as-is for dev (use bcrypt in production)
    const { data, error } = await supabase
        .from('drivers')
        .insert({
            name,
            email,
            password_hash: password,
            is_active: true,
        } as never)
        .select()
        .single();

    if (error || !data) {
        throw new Error(error?.message || 'Failed to register');
    }

    const driver = data as Driver;

    const driverUser: DriverUser = {
        id: driver.id,
        name: driver.name,
        email: driver.email,
        phone: driver.phone,
        licenseNumber: driver.license_number,
        isActive: driver.is_active,
    };

    localStorage.setItem('driver_user', JSON.stringify(driverUser));
    localStorage.setItem('driver_logged_in', 'true');

    return driverUser;
}

/**
 * Update driver's assigned bus location
 */
export async function updateBusLocation(
    busId: string,
    lat: number,
    lng: number,
    speed?: number,
    heading?: number,
) {
    const { error } = await supabase
        .from('buses')
        .update({
            last_lat: lat,
            last_lng: lng,
            last_location_at: new Date().toISOString(),
            speed: speed ?? null,
            heading: heading ?? null,
            is_tracking: true,
        } as never)
        .eq('id', busId);

    if (error) {
        throw new Error(error.message);
    }
}

/**
 * Get driver's assigned bus
 */
export async function getDriverBus(driverId: string): Promise<Bus | null> {
    const { data, error } = await supabase
        .from('buses')
        .select('*')
        .eq('driver_id', driverId)
        .single();

    if (error) {
        return null;
    }

    return data as Bus;
}

/**
 * Start tracking for a bus
 */
export async function startTracking(busId: string): Promise<Bus> {
    const { data, error } = await supabase
        .from('buses')
        .update({
            is_tracking: true,
        } as never)
        .eq('id', busId)
        .select()
        .single();

    if (error) throw new Error(error.message);
    return data as Bus;
}

/**
 * Stop tracking for a bus
 */
export async function stopTracking(busId: string): Promise<Bus> {
    const { data, error } = await supabase
        .from('buses')
        .update({
            is_tracking: false,
        } as never)
        .eq('id', busId)
        .select()
        .single();

    if (error) throw new Error(error.message);
    return data as Bus;
}

/**
 * Update bus occupancy
 */
export async function updateOccupancy(busId: string, currentOccupancy: number): Promise<Bus> {
    const { data, error } = await supabase
        .from('buses')
        .update({
            current_occupancy: currentOccupancy,
            is_full: currentOccupancy >= 50, // Will be recalculated by trigger
        } as never)
        .eq('id', busId)
        .select()
        .single();

    if (error) throw new Error(error.message);
    return data as Bus;
}

/**
 * Create a new bus assigned to the current driver
 */
export async function createBusForDriver(
    driverId: string,
    plateNo: string,
    maxCapacity: number = 50,
): Promise<Bus> {
    const { data, error } = await supabase
        .from('buses')
        .insert({
            plate_no: plateNo,
            driver_id: driverId,
            max_capacity: maxCapacity,
            current_occupancy: 0,
            is_full: false,
            is_tracking: false,
        } as never)
        .select()
        .single();

    if (error) throw new Error(error.message);
    return data as Bus;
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
