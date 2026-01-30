import { useRef, useCallback } from 'react';
import type { BusData } from '../types';

interface BusPositionHistory {
    lat: number;
    lng: number;
    timestamp: number;
}

interface ETAResult {
    busId: string;
    speed: number; // km/h
    heading: number; // degrees (0 = north, 90 = east)
    eta: number | null; // minutes to user location
    distance: number | null; // km to user location
    isApproaching: boolean;
}

interface UseETAOptions {
    userLat?: number | null;
    userLng?: number | null;
    alertDistance?: number; // km - when to trigger "approaching" alert
}

const DEFAULT_ALERT_DISTANCE = 0.5; // 500 meters

/**
 * Calculate distance between two coordinates using Haversine formula
 */
function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLng / 2) *
            Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

/**
 * Calculate bearing/heading between two points
 */
function calculateBearing(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const lat1Rad = (lat1 * Math.PI) / 180;
    const lat2Rad = (lat2 * Math.PI) / 180;

    const y = Math.sin(dLng) * Math.cos(lat2Rad);
    const x =
        Math.cos(lat1Rad) * Math.sin(lat2Rad) -
        Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLng);

    const bearing = (Math.atan2(y, x) * 180) / Math.PI;
    return (bearing + 360) % 360;
}

export function useETA(options: UseETAOptions = {}) {
    const { userLat, userLng, alertDistance = DEFAULT_ALERT_DISTANCE } = options;

    // Store position history for each bus to calculate speed
    const positionHistory = useRef<Map<string, BusPositionHistory[]>>(new Map());

    /**
     * Update bus position and calculate speed/heading
     */
    const updateBusPosition = useCallback(
        (bus: BusData): ETAResult | null => {
            if (bus.lat === undefined || bus.lng === undefined) {
                return null;
            }

            const busId = bus.id;
            const now = Date.now();
            const history = positionHistory.current.get(busId) || [];

            // Add current position to history
            const newPosition: BusPositionHistory = {
                lat: bus.lat,
                lng: bus.lng,
                timestamp: now,
            };

            // Keep only last 5 positions for smoothing
            const updatedHistory = [...history, newPosition].slice(-5);
            positionHistory.current.set(busId, updatedHistory);

            // Prefer database speed (from GPS) over calculated speed
            let speed = 0;
            let heading = 0;

            if (bus.speed !== undefined && bus.speed > 0) {
                // Use GPS speed from database (more accurate)
                speed = bus.speed;
            } else if (updatedHistory.length >= 2) {
                // Fall back to calculated speed if no GPS speed available
                const prev = updatedHistory[updatedHistory.length - 2];
                const curr = updatedHistory[updatedHistory.length - 1];
                const distKm = haversineDistance(prev.lat, prev.lng, curr.lat, curr.lng);
                const timeHours = (curr.timestamp - prev.timestamp) / (1000 * 60 * 60);
                speed = timeHours > 0 ? Math.min(distKm / timeHours, 100) : 0; // Cap at 100 km/h
            }

            // Prefer database heading over calculated heading
            if (bus.heading !== undefined) {
                heading = bus.heading;
            } else if (updatedHistory.length >= 2) {
                // Fall back to calculated heading
                const prev = updatedHistory[updatedHistory.length - 2];
                const curr = updatedHistory[updatedHistory.length - 1];
                heading = calculateBearing(prev.lat, prev.lng, curr.lat, curr.lng);
            }

            // Calculate distance and ETA to user if we have user location
            let distance: number | null = null;
            let eta: number | null = null;
            let isApproaching = false;

            if (userLat != null && userLng != null) {
                distance = haversineDistance(bus.lat, bus.lng, userLat, userLng);

                // Calculate ETA in minutes
                if (speed > 0) {
                    eta = Math.round((distance / speed) * 60);
                }

                // Check if bus is approaching (getting closer) - only if we have position history
                if (updatedHistory.length >= 2) {
                    const prev = updatedHistory[updatedHistory.length - 2];
                    const prevDistance = haversineDistance(prev.lat, prev.lng, userLat, userLng);
                    isApproaching = distance < prevDistance && distance <= alertDistance;
                }
            }

            return {
                busId,
                speed: Math.round(speed * 10) / 10, // Round to 1 decimal
                heading: Math.round(heading),
                eta,
                distance: distance !== null ? Math.round(distance * 100) / 100 : null,
                isApproaching,
            };
        },
        [userLat, userLng, alertDistance],
    );

    /**
     * Process multiple buses and return ETA data for each
     */
    const calculateETAs = useCallback(
        (buses: BusData[]): Map<string, ETAResult> => {
            const results = new Map<string, ETAResult>();

            buses.forEach((bus) => {
                const result = updateBusPosition(bus);
                if (result) {
                    results.set(bus.id, result);
                }
            });

            return results;
        },
        [updateBusPosition],
    );

    /**
     * Get ETA to a specific point on a route
     */
    const getETAToPoint = useCallback(
        (bus: BusData, targetLat: number, targetLng: number): number | null => {
            if (bus.lat === undefined || bus.lng === undefined) {
                return null;
            }

            const result = updateBusPosition(bus);
            if (!result || result.speed === 0) {
                return null;
            }

            const distance = haversineDistance(bus.lat, bus.lng, targetLat, targetLng);
            return Math.round((distance / result.speed) * 60);
        },
        [updateBusPosition],
    );

    /**
     * Find the nearest bus to user location
     */
    const findNearestBus = useCallback(
        (buses: BusData[]): { bus: BusData; distance: number; eta: number | null } | null => {
            if (userLat == null || userLng == null) {
                return null;
            }

            let nearest: { bus: BusData; distance: number; eta: number | null } | null = null;

            buses.forEach((bus) => {
                if (bus.lat === undefined || bus.lng === undefined) {
                    return;
                }

                const distance = haversineDistance(bus.lat, bus.lng, userLat, userLng);
                const result = updateBusPosition(bus);

                if (!nearest || distance < nearest.distance) {
                    nearest = {
                        bus,
                        distance,
                        eta: result?.eta ?? null,
                    };
                }
            });

            return nearest;
        },
        [userLat, userLng, updateBusPosition],
    );

    /**
     * Clear position history (call when component unmounts)
     */
    const clearHistory = useCallback(() => {
        positionHistory.current.clear();
    }, []);

    return {
        calculateETAs,
        updateBusPosition,
        getETAToPoint,
        findNearestBus,
        clearHistory,
    };
}

/**
 * Format ETA for display
 */
export function formatETA(minutes: number | null): string {
    if (minutes === null) {
        return '--';
    }
    if (minutes < 1) {
        return 'Arriving';
    }
    if (minutes < 60) {
        return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
}

/**
 * Format distance for display
 */
export function formatDistance(km: number | null): string {
    if (km === null) {
        return '--';
    }
    if (km < 1) {
        return `${Math.round(km * 1000)}m`;
    }
    return `${km.toFixed(1)}km`;
}
