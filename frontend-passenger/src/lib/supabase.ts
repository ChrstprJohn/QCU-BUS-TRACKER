import { createClient } from '@supabase/supabase-js';
import type { Database, Bus, Route } from './database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
        'Missing Supabase environment variables. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY',
    );
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
    realtime: {
        params: {
            eventsPerSecond: 10,
        },
    },
});

// ============================================
// DATA FETCHING HELPERS
// ============================================

/**
 * Get all buses
 */
export async function getBuses(): Promise<Bus[]> {
    const { data, error } = await supabase.from('buses').select('*');

    if (error) throw new Error(error.message);
    return (data || []) as Bus[];
}

/**
 * Get all active routes
 */
export async function getRoutes(): Promise<Route[]> {
    const { data, error } = await supabase.from('routes').select('*').eq('is_active', true);

    if (error) throw new Error(error.message);
    return (data || []) as Route[];
}

/**
 * Get a single bus by ID
 */
export async function getBus(busId: string): Promise<Bus | null> {
    const { data, error } = await supabase.from('buses').select('*').eq('id', busId).single();

    if (error) return null;
    return data as Bus;
}

/**
 * Get a single route by ID
 */
export async function getRoute(routeId: string): Promise<Route | null> {
    const { data, error } = await supabase.from('routes').select('*').eq('id', routeId).single();

    if (error) return null;
    return data as Route;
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
