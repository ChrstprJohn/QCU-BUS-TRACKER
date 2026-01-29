import { v4 as uuidv4 } from 'uuid';
import { db } from '../../config/database';
import { Bus, CreateBusInput, UpdateOccupancyInput, BusLocation } from '../../types';

// In-memory store for real-time locations (for quick access)
const liveLocations: Map<string, BusLocation> = new Map();

// Helper to convert DB row to Bus
function rowToBus(row: any): Bus {
    return {
        id: row.id,
        plateNo: row.plate_no,
        driverId: row.driver_id,
        routeId: row.route_id,
        currentOccupancy: row.current_occupancy || 0,
        maxCapacity: row.max_capacity || 50,
        isFull: Boolean(row.is_full),
        isTracking: Boolean(row.is_tracking),
        isReturning: Boolean(row.is_returning),
        lastLat: row.last_lat,
        lastLng: row.last_lng,
        lastLocationAt: row.last_location_at,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

export const busService = {
    // Get all buses
    getAll(): Bus[] {
        const rows = db.buses.findAll();
        return rows.map((row: any) => rowToBus(row));
    },

    // Get buses that are currently tracking
    getTracking(): Bus[] {
        const rows = db.buses.findTracking();
        return rows.map((row: any) => rowToBus(row));
    },

    // Get a bus by ID
    getById(id: string): Bus | null {
        const row = db.buses.findById(id);
        if (!row) return null;
        return rowToBus(row);
    },

    // Get bus by driver ID
    getByDriverId(driverId: string): Bus | null {
        const row = db.buses.findByDriverId(driverId);
        if (!row) return null;
        return rowToBus(row);
    },

    // Create a new bus
    create(input: CreateBusInput, driverId?: string): Bus {
        const id = uuidv4();
        const now = new Date().toISOString();

        db.buses.insert({
            id,
            plate_no: input.plateNo,
            driver_id: driverId || input.driverId || null,
            route_id: null,
            current_occupancy: 0,
            max_capacity: input.maxCapacity || 50,
            is_full: false,
            is_tracking: false,
            is_returning: false,
            last_lat: null,
            last_lng: null,
            last_location_at: null,
            created_at: now,
            updated_at: now,
        });

        return this.getById(id)!;
    },

    // Assign driver to bus
    assignDriver(busId: string, driverId: string): Bus | null {
        const now = new Date().toISOString();
        db.buses.update(busId, { driver_id: driverId, updated_at: now });
        return this.getById(busId);
    },

    // Update occupancy
    updateOccupancy(busId: string, input: UpdateOccupancyInput): Bus | null {
        const bus = this.getById(busId);
        if (!bus) return null;

        const isFull = input.currentOccupancy >= bus.maxCapacity;
        const now = new Date().toISOString();

        db.buses.update(busId, {
            current_occupancy: input.currentOccupancy,
            is_full: isFull,
            updated_at: now,
        });

        return this.getById(busId);
    },

    // Start tracking
    startTracking(busId: string): Bus | null {
        const now = new Date().toISOString();
        db.buses.update(busId, { is_tracking: true, updated_at: now });
        return this.getById(busId);
    },

    // Stop tracking
    stopTracking(busId: string): Bus | null {
        const now = new Date().toISOString();
        db.buses.update(busId, { is_tracking: false, updated_at: now });
        liveLocations.delete(busId);
        return this.getById(busId);
    },

    // Update location (in-memory + DB)
    updateLocation(busId: string, lat: number, lng: number): BusLocation {
        const timestamp = new Date().toISOString();

        // Update in-memory
        const location: BusLocation = { busId, lat, lng, timestamp };
        liveLocations.set(busId, location);

        // Update in DB (for persistence)
        db.buses.update(busId, {
            last_lat: lat,
            last_lng: lng,
            last_location_at: timestamp,
            updated_at: timestamp,
        });

        return location;
    },

    // Get live location from memory
    getLiveLocation(busId: string): BusLocation | null {
        return liveLocations.get(busId) || null;
    },

    // Get all live locations
    getAllLiveLocations(): BusLocation[] {
        return Array.from(liveLocations.values());
    },

    // Toggle returning flag
    toggleReturning(busId: string): Bus | null {
        const bus = this.getById(busId);
        if (!bus) return null;

        const now = new Date().toISOString();
        db.buses.update(busId, { is_returning: !bus.isReturning, updated_at: now });

        return this.getById(busId);
    },

    // Delete a bus
    delete(busId: string): boolean {
        liveLocations.delete(busId);
        return db.buses.delete(busId);
    },
};
