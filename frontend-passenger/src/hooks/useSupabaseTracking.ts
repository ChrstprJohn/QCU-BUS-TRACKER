import { useEffect, useState, useCallback } from 'react';
import { supabase, subscribeToBusUpdates } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import type { BusData, Route } from '../types';

type DbBus = Database['public']['Tables']['buses']['Row'];
type DbRoute = Database['public']['Tables']['routes']['Row'];

interface UseSupabaseTrackingResult {
    buses: Map<string, BusData>;
    routes: Route[];
    activeBuses: BusData[];
    isConnected: boolean;
    isLoading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
}

/**
 * Convert database bus to frontend BusData format
 */
function dbBusToBusData(bus: DbBus): BusData {
    return {
        id: bus.id,
        plateNo: bus.plate_no,
        driverId: bus.driver_id,
        routeId: bus.route_id,
        currentOccupancy: bus.current_occupancy,
        maxCapacity: bus.max_capacity,
        isFull: bus.is_full,
        isTracking: bus.is_tracking,
        lastLat: bus.last_lat,
        lastLng: bus.last_lng,
        lastLocationAt: bus.last_location_at,
        lat: bus.last_lat ?? undefined,
        lng: bus.last_lng ?? undefined,
        lastUpdate: bus.updated_at,
        speed: bus.speed ?? undefined,
        heading: bus.heading ?? undefined,
    };
}

/**
 * Convert database route to frontend Route format
 */
function dbRouteToRoute(route: DbRoute): Route {
    return {
        id: route.id,
        name: route.name,
        code: route.code,
        color: route.color,
        description: route.description ?? '',
        path: route.path as [number, number][],
        isActive: route.is_active,
    };
}

export function useSupabaseTracking(): UseSupabaseTrackingResult {
    const [buses, setBuses] = useState<Map<string, BusData>>(new Map());
    const [routes, setRoutes] = useState<Route[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Load initial data from Supabase
    const loadData = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            // Load buses and routes in parallel
            const [busesResult, routesResult] = await Promise.all([
                supabase.from('buses').select('*'),
                supabase.from('routes').select('*').eq('is_active', true),
            ]);

            if (busesResult.error) throw busesResult.error;
            if (routesResult.error) throw routesResult.error;

            // Convert buses to Map
            const busMap = new Map<string, BusData>();
            (busesResult.data as DbBus[]).forEach((bus) => {
                busMap.set(bus.id, dbBusToBusData(bus));
            });
            setBuses(busMap);

            // Convert routes
            setRoutes((routesResult.data as DbRoute[]).map(dbRouteToRoute));

            setIsConnected(true);
        } catch (err) {
            console.error('Failed to load data from Supabase:', err);
            setError(err instanceof Error ? err.message : 'Failed to load data');
            setIsConnected(false);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Subscribe to real-time updates
    useEffect(() => {
        loadData();

        // Subscribe to bus updates
        const channel = subscribeToBusUpdates((payload) => {
            console.log('🚌 Real-time update:', payload.eventType, payload.new?.plate_no);

            setBuses((prev) => {
                const updated = new Map(prev);

                switch (payload.eventType) {
                    case 'INSERT':
                    case 'UPDATE':
                        if (payload.new) {
                            updated.set(payload.new.id, dbBusToBusData(payload.new));
                        }
                        break;
                    case 'DELETE':
                        if (payload.old) {
                            updated.delete(payload.old.id);
                        }
                        break;
                }

                return updated;
            });
        });

        // Update connection status based on channel state
        channel.on('system', { event: 'connected' }, () => {
            console.log('🔌 Supabase Realtime connected');
            setIsConnected(true);
        });

        channel.on('system', { event: 'disconnected' }, () => {
            console.log('🔌 Supabase Realtime disconnected');
            setIsConnected(false);
        });

        return () => {
            supabase.removeChannel(channel);
        };
    }, [loadData]);

    // Get buses that are tracking and have location
    const activeBuses = Array.from(buses.values()).filter(
        (bus) => bus.isTracking && bus.lat !== undefined && bus.lng !== undefined,
    );

    return {
        buses,
        routes,
        activeBuses,
        isConnected,
        isLoading,
        error,
        refetch: loadData,
    };
}
