import { useMemo } from 'react';
import type { Route } from '../types';

interface NearbyRoute extends Route {
    distance: number; // Distance in meters to nearest point on route
}

// Calculate distance between two points using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
        Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
}

// Find minimum distance from a point to any point on a route path
function findMinDistanceToRoute(
    userLat: number,
    userLng: number,
    routePath: [number, number][],
): number {
    if (!routePath || routePath.length === 0) return Infinity;

    let minDistance = Infinity;

    for (const [lat, lng] of routePath) {
        const distance = calculateDistance(userLat, userLng, lat, lng);
        if (distance < minDistance) {
            minDistance = distance;
        }
    }

    return minDistance;
}

interface UseNearbyRoutesOptions {
    maxDistance?: number; // Maximum distance in meters (default: 2km)
    maxResults?: number; // Maximum number of results
}

export function useNearbyRoutes(
    routes: Route[],
    userLat: number | null,
    userLng: number | null,
    options: UseNearbyRoutesOptions = {},
) {
    const { maxDistance = 2000, maxResults = 5 } = options;

    const nearbyRoutes = useMemo<NearbyRoute[]>(() => {
        if (userLat === null || userLng === null || routes.length === 0) {
            return [];
        }

        // Calculate distance to each route
        const routesWithDistance: NearbyRoute[] = routes
            .map((route) => ({
                ...route,
                distance: findMinDistanceToRoute(userLat, userLng, route.path),
            }))
            .filter((route) => route.distance <= maxDistance)
            .sort((a, b) => a.distance - b.distance)
            .slice(0, maxResults);

        return routesWithDistance;
    }, [routes, userLat, userLng, maxDistance, maxResults]);

    return {
        nearbyRoutes,
        hasNearbyRoutes: nearbyRoutes.length > 0,
    };
}

// Utility function to format walking distance for display
export function formatWalkingDistance(meters: number): string {
    if (meters < 1000) {
        return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(1)}km`;
}
