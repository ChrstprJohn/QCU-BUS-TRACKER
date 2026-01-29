import { useSearchParams } from 'react-router-dom';
import { useMemo, useCallback } from 'react';
import type { Route, BusData } from '../types';

interface UseRouteFilterResult {
    selectedRouteId: string | null;
    selectedRoute: Route | null;
    setSelectedRouteId: (routeId: string | null) => void;
    filteredBuses: BusData[];
    filteredRoutes: Route[];
    isFiltered: boolean;
    clearFilter: () => void;
}

export function useRouteFilter(routes: Route[], buses: BusData[]): UseRouteFilterResult {
    const [searchParams, setSearchParams] = useSearchParams();

    // Get route ID from URL
    const selectedRouteId = searchParams.get('route');

    // Find the selected route object
    const selectedRoute = useMemo(() => {
        if (!selectedRouteId) return null;
        return routes.find((r) => r.id === selectedRouteId) || null;
    }, [selectedRouteId, routes]);

    // Set route filter (updates URL)
    const setSelectedRouteId = useCallback(
        (routeId: string | null) => {
            if (routeId) {
                setSearchParams({ route: routeId });
            } else {
                setSearchParams({});
            }
        },
        [setSearchParams],
    );

    // Clear the filter
    const clearFilter = useCallback(() => {
        setSearchParams({});
    }, [setSearchParams]);

    // Filter buses by selected route
    const filteredBuses = useMemo(() => {
        if (!selectedRouteId) return buses;
        return buses.filter((bus) => bus.routeId === selectedRouteId);
    }, [buses, selectedRouteId]);

    // Filter routes (show only selected or all if none selected)
    const filteredRoutes = useMemo(() => {
        if (!selectedRouteId) return routes;
        return routes.filter((r) => r.id === selectedRouteId);
    }, [routes, selectedRouteId]);

    return {
        selectedRouteId,
        selectedRoute,
        setSelectedRouteId,
        filteredBuses,
        filteredRoutes,
        isFiltered: !!selectedRouteId,
        clearFilter,
    };
}
