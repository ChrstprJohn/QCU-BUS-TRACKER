import { useEffect, useState, useCallback } from 'react';
import { getBuses, getRoutes, subscribeToBusUpdates, supabase } from '../lib/supabase';
import type { BusData, Route } from '../types';

interface UseBusTrackingResult {
    buses: Map<string, BusData>;
    routes: Route[];
    activeBuses: BusData[];
    isConnected: boolean;
    isLoading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
}

export function useBusTracking(): UseBusTrackingResult {
    const [buses, setBuses] = useState<Map<string, BusData>>(new Map());
    const [routes, setRoutes] = useState<Route[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Load initial data
    const loadData = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            // Load buses and routes in parallel
            const [busList, routeList] = await Promise.all([getBuses(), getRoutes()]);

            // Map buses
            const busMap = new Map<string, BusData>();
            busList.forEach((bus) => {
                busMap.set(bus.id, {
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
                    speed: bus.speed ?? undefined,
                    heading: bus.heading ?? undefined,
                    lastUpdate: bus.last_location_at ?? undefined,
                });
            });
            setBuses(busMap);

            // Map routes
            setRoutes(
                routeList.map((r) => ({
                    id: r.id,
                    name: r.name,
                    code: r.code,
                    color: r.color,
                    description: r.description ?? '',
                    path: r.path,
                    isActive: r.is_active,
                })),
            );
        } catch (err) {
            console.error('Failed to load data:', err);
            setError(err instanceof Error ? err.message : 'Failed to load data');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();

        // Subscribe to real-time updates via Supabase
        const channel = subscribeToBusUpdates((payload) => {
            if (payload.eventType === 'UPDATE' && payload.new) {
                const bus = payload.new;
                setBuses((prev) => {
                    const updated = new Map(prev);
                    updated.set(bus.id, {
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
                        speed: bus.speed ?? undefined,
                        heading: bus.heading ?? undefined,
                        lastUpdate: bus.last_location_at ?? undefined,
                    });
                    return updated;
                });
            } else if (payload.eventType === 'INSERT' && payload.new) {
                const bus = payload.new;
                setBuses((prev) => {
                    const updated = new Map(prev);
                    updated.set(bus.id, {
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
                        speed: bus.speed ?? undefined,
                        heading: bus.heading ?? undefined,
                        lastUpdate: bus.last_location_at ?? undefined,
                    });
                    return updated;
                });
            } else if (payload.eventType === 'DELETE' && payload.old) {
                setBuses((prev) => {
                    const updated = new Map(prev);
                    updated.delete(payload.old!.id);
                    return updated;
                });
            }
        });

        setIsConnected(true);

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
