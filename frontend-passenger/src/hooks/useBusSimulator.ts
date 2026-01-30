/**
 * Bus Movement Simulator
 *
 * This module simulates bus movements for testing purposes.
 * REMOVE THIS FILE IN PRODUCTION or set ENABLE_SIMULATOR = false
 */

import { useEffect, useRef, useCallback } from 'react';
import type { BusData, Route } from '../types';

// ============================================
// CONFIGURATION - Set to false to disable
// =========    ===================================
const ENABLE_SIMULATOR = false;
const UPDATE_INTERVAL = 2000; // ms between position updates
const SPEED_VARIATION = 0.3; // Random speed variation (0-1)
const NUM_SIMULATED_BUSES = 10; // Number of buses to simulate

// ============================================
// Types
// ============================================
interface SimulatedBus {
    id: string;
    plateNo: string;
    routeId: string;
    routeIndex: number; // Current position on route path
    direction: 1 | -1; // 1 = forward, -1 = backward
    speed: number; // Points per update
    currentOccupancy: number;
    maxCapacity: number;
}

interface UseSimulatorResult {
    isEnabled: boolean;
    simulatedBuses: Map<string, BusData>;
    startSimulation: () => void;
    stopSimulation: () => void;
    toggleSimulation: () => void;
}

// ============================================
// Utility Functions
// ============================================

/**
 * Interpolate between two points on a route
 */
function interpolatePosition(
    path: [number, number][],
    index: number,
    progress: number,
): { lat: number; lng: number } {
    const currentIndex = Math.floor(index);
    const nextIndex = Math.min(currentIndex + 1, path.length - 1);

    if (currentIndex >= path.length - 1) {
        return { lat: path[path.length - 1][0], lng: path[path.length - 1][1] };
    }

    const current = path[currentIndex];
    const next = path[nextIndex];
    const t = progress;

    return {
        lat: current[0] + (next[0] - current[0]) * t,
        lng: current[1] + (next[1] - current[1]) * t,
    };
}

/**
 * Generate random plate number
 */
function generatePlateNo(): string {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const randomLetters = Array.from(
        { length: 3 },
        () => letters[Math.floor(Math.random() * letters.length)],
    ).join('');
    const randomNumbers = Math.floor(Math.random() * 9000 + 1000);
    return `${randomLetters}-${randomNumbers}`;
}

/**
 * Create initial simulated buses
 */
function createSimulatedBuses(routes: Route[]): SimulatedBus[] {
    if (routes.length === 0) return [];

    const buses: SimulatedBus[] = [];

    for (let i = 0; i < NUM_SIMULATED_BUSES; i++) {
        const route = routes[i % routes.length];
        if (!route.path || route.path.length < 2) continue;

        buses.push({
            id: `sim-bus-${i + 1}`,
            plateNo: generatePlateNo(),
            routeId: route.id,
            routeIndex: Math.floor(Math.random() * (route.path.length - 1)),
            direction: Math.random() > 0.5 ? 1 : -1,
            speed: 0.5 + Math.random() * SPEED_VARIATION,
            currentOccupancy: Math.floor(Math.random() * 30),
            maxCapacity: 40,
        });
    }

    return buses;
}

// ============================================
// Simulator Hook
// ============================================
export function useBusSimulator(routes: Route[]): UseSimulatorResult {
    const simulatedBusesRef = useRef<SimulatedBus[]>([]);
    const busDataRef = useRef<Map<string, BusData>>(new Map());
    const intervalRef = useRef<number | null>(null);
    const isRunningRef = useRef(false);

    // Initialize simulated buses when routes are available
    useEffect(() => {
        if (ENABLE_SIMULATOR && routes.length > 0 && simulatedBusesRef.current.length === 0) {
            simulatedBusesRef.current = createSimulatedBuses(routes);
            console.log(
                '🚌 Simulator: Created',
                simulatedBusesRef.current.length,
                'simulated buses',
            );
        }
    }, [routes]);

    // Update bus positions
    const updatePositions = useCallback(() => {
        const newBusData = new Map<string, BusData>();

        simulatedBusesRef.current.forEach((simBus) => {
            const route = routes.find((r) => r.id === simBus.routeId);
            if (!route || !route.path || route.path.length < 2) return;

            // Move along the route
            simBus.routeIndex += simBus.speed * simBus.direction;

            // Bounce at ends of route
            if (simBus.routeIndex >= route.path.length - 1) {
                simBus.routeIndex = route.path.length - 1;
                simBus.direction = -1;
            } else if (simBus.routeIndex <= 0) {
                simBus.routeIndex = 0;
                simBus.direction = 1;
            }

            // Get interpolated position
            const progress = simBus.routeIndex % 1;
            const position = interpolatePosition(route.path, simBus.routeIndex, progress);

            // Randomly vary occupancy occasionally
            if (Math.random() < 0.1) {
                const change = Math.floor(Math.random() * 5) - 2;
                simBus.currentOccupancy = Math.max(
                    0,
                    Math.min(simBus.maxCapacity, simBus.currentOccupancy + change),
                );
            }

            // Create BusData
            const busData: BusData = {
                id: simBus.id,
                plateNo: simBus.plateNo,
                driverId: 'sim-driver',
                routeId: simBus.routeId,
                currentOccupancy: simBus.currentOccupancy,
                maxCapacity: simBus.maxCapacity,
                isFull: simBus.currentOccupancy >= simBus.maxCapacity,
                isTracking: true,
                lastLat: position.lat,
                lastLng: position.lng,
                lastLocationAt: new Date().toISOString(),
                lat: position.lat,
                lng: position.lng,
                lastUpdate: new Date().toISOString(),
            };

            newBusData.set(simBus.id, busData);
        });

        busDataRef.current = newBusData;
    }, [routes]);

    // Start simulation
    const startSimulation = useCallback(() => {
        if (!ENABLE_SIMULATOR || isRunningRef.current) return;

        isRunningRef.current = true;
        console.log('🚌 Simulator: Started');

        // Initial update
        updatePositions();

        // Start interval
        intervalRef.current = window.setInterval(() => {
            updatePositions();
        }, UPDATE_INTERVAL);
    }, [updatePositions]);

    // Stop simulation
    const stopSimulation = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        isRunningRef.current = false;
        console.log('🚌 Simulator: Stopped');
    }, []);

    // Toggle simulation
    const toggleSimulation = useCallback(() => {
        if (isRunningRef.current) {
            stopSimulation();
        } else {
            startSimulation();
        }
    }, [startSimulation, stopSimulation]);

    // Auto-start when routes are available
    useEffect(() => {
        if (ENABLE_SIMULATOR && routes.length > 0 && !isRunningRef.current) {
            startSimulation();
        }

        return () => {
            stopSimulation();
        };
    }, [routes, startSimulation, stopSimulation]);

    return {
        isEnabled: ENABLE_SIMULATOR,
        simulatedBuses: busDataRef.current,
        startSimulation,
        stopSimulation,
        toggleSimulation,
    };
}

// ============================================
// Merge simulated buses with real buses
// ============================================
export function mergeWithSimulatedBuses(
    realBuses: Map<string, BusData>,
    simulatedBuses: Map<string, BusData>,
): Map<string, BusData> {
    const merged = new Map(realBuses);

    simulatedBuses.forEach((bus, id) => {
        // Only add simulated buses, don't override real ones
        if (!merged.has(id)) {
            merged.set(id, bus);
        }
    });

    return merged;
}
