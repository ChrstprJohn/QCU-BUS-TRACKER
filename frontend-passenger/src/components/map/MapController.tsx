import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import type { Route } from '../../types';

interface MapControllerProps {
    center: [number, number] | null;
    busId: string | null;
    selectedRoute?: Route | null;
    fitRouteBounds?: boolean; // Trigger to fit bounds
}

export function MapController({
    center,
    busId,
    selectedRoute,
    fitRouteBounds,
}: MapControllerProps) {
    const map = useMap();
    const hasCentered = useRef(false);
    const previousBusId = useRef<string | null>(null);
    const previousRouteId = useRef<string | null>(null);

    // Fix map rendering - invalidate size on mount
    useEffect(() => {
        const timers = [
            setTimeout(() => map.invalidateSize(), 100),
            setTimeout(() => map.invalidateSize(), 300),
            setTimeout(() => map.invalidateSize(), 500),
        ];

        const handleResize = () => map.invalidateSize();
        window.addEventListener('resize', handleResize);

        return () => {
            timers.forEach(clearTimeout);
            window.removeEventListener('resize', handleResize);
        };
    }, [map]);

    // Fit map to route bounds when route is selected
    useEffect(() => {
        if (selectedRoute && selectedRoute.path && selectedRoute.path.length > 0) {
            // Only fit bounds if it's a new route selection
            if (selectedRoute.id !== previousRouteId.current || fitRouteBounds) {
                const bounds = L.latLngBounds(
                    selectedRoute.path.map(([lat, lng]) => [lat, lng] as L.LatLngTuple),
                );

                // Fly to bounds with padding
                map.flyToBounds(bounds, {
                    padding: [50, 50],
                    duration: 1,
                    maxZoom: 16,
                });

                previousRouteId.current = selectedRoute.id;
                hasCentered.current = true;
            }
        } else if (!selectedRoute && previousRouteId.current) {
            // Route was deselected, reset tracking
            previousRouteId.current = null;
        }
    }, [selectedRoute, fitRouteBounds, map]);

    // Center on bus when selected (only if no route is selected)
    useEffect(() => {
        if (selectedRoute) return; // Route takes priority

        // Center on first load
        if (center && !hasCentered.current) {
            map.flyTo(center, 15, { duration: 1.5 });
            hasCentered.current = true;
        }
        // Center when selecting a different bus - use max zoom (18)
        else if (center && busId && busId !== previousBusId.current) {
            map.flyTo(center, 18, { duration: 0.8 });
            previousBusId.current = busId;
        }
    }, [center, busId, map, selectedRoute]);

    return null;
}
