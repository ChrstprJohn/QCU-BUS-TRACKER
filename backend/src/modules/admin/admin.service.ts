import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { db } from '../../config/database';
import { UserDTO, CreateUserInput, Bus } from '../../types';
import { busService } from '../bus';

// Helper to convert DB row to UserDTO (no password)
function rowToUserDTO(row: any): UserDTO {
    return {
        id: row.id,
        name: row.name,
        email: row.email,
        role: row.role,
    };
}

// Extended user info for admin view
export interface AdminUserView extends UserDTO {
    createdAt: string;
    assignedBus?: {
        id: string;
        plateNo: string;
        isTracking: boolean;
    } | null;
}

// Dashboard stats
export interface DashboardStats {
    totalDrivers: number;
    totalBuses: number;
    activeBuses: number;
    totalPassengersOnboard: number;
}

export const adminService = {
    // Get dashboard statistics
    getDashboardStats(): DashboardStats {
        const users = db.users.findAll();
        const buses = busService.getAll();

        const drivers = users.filter((u: any) => u.role === 'driver');
        const activeBuses = buses.filter((b) => b.isTracking);
        const totalPassengers = buses.reduce((sum, b) => sum + b.currentOccupancy, 0);

        return {
            totalDrivers: drivers.length,
            totalBuses: buses.length,
            activeBuses: activeBuses.length,
            totalPassengersOnboard: totalPassengers,
        };
    },

    // Get all drivers with their assigned buses
    getAllDrivers(): AdminUserView[] {
        const users = db.users.findAll();
        const buses = busService.getAll();

        return users
            .filter((u: any) => u.role === 'driver')
            .map((user: any) => {
                const assignedBus = buses.find((b) => b.driverId === user.id);
                return {
                    ...rowToUserDTO(user),
                    createdAt: user.created_at,
                    assignedBus: assignedBus
                        ? {
                              id: assignedBus.id,
                              plateNo: assignedBus.plateNo,
                              isTracking: assignedBus.isTracking,
                          }
                        : null,
                };
            });
    },

    // Get all admins
    getAllAdmins(): UserDTO[] {
        const users = db.users.findAll();
        return users.filter((u: any) => u.role === 'admin').map(rowToUserDTO);
    },

    // Create a new driver account
    async createDriver(input: CreateUserInput): Promise<UserDTO> {
        // Check if email exists
        const existing = db.users.findByEmail(input.email);
        if (existing) {
            throw new Error('Email already registered');
        }

        // Hash password
        const passwordHash = await bcrypt.hash(input.password, 10);

        // Create user as driver
        const id = uuidv4();
        const now = new Date().toISOString();

        db.users.insert({
            id,
            name: input.name,
            email: input.email,
            password_hash: passwordHash,
            role: 'driver', // Always create as driver via admin
            created_at: now,
            updated_at: now,
        });

        return { id, name: input.name, email: input.email, role: 'driver' };
    },

    // Update driver info
    async updateDriver(
        driverId: string,
        updates: { name?: string; email?: string; password?: string },
    ): Promise<UserDTO | null> {
        const user = db.users.findById(driverId);
        if (!user || user.role !== 'driver') {
            return null;
        }

        const updateData: any = { updated_at: new Date().toISOString() };

        if (updates.name) {
            updateData.name = updates.name;
        }

        if (updates.email) {
            // Check if email is taken by another user
            const existing = db.users.findByEmail(updates.email);
            if (existing && existing.id !== driverId) {
                throw new Error('Email already in use');
            }
            updateData.email = updates.email;
        }

        if (updates.password) {
            updateData.password_hash = await bcrypt.hash(updates.password, 10);
        }

        const updated = db.users.update(driverId, updateData);
        if (!updated) return null;

        return rowToUserDTO(updated);
    },

    // Delete a driver
    deleteDriver(driverId: string): boolean {
        const user = db.users.findById(driverId);
        if (!user || user.role !== 'driver') {
            return false;
        }

        // Unassign from any buses first
        const buses = busService.getAll();
        const assignedBus = buses.find((b) => b.driverId === driverId);
        if (assignedBus) {
            busService.assignDriver(assignedBus.id, ''); // Unassign
        }

        return db.users.delete(driverId);
    },

    // Get all buses with driver info
    getAllBusesWithDrivers(): (Bus & { driverName?: string })[] {
        const buses = busService.getAll();
        const users = db.users.findAll();

        return buses.map((bus) => {
            const driver = users.find((u: any) => u.id === bus.driverId);
            return {
                ...bus,
                driverName: driver?.name || undefined,
            };
        });
    },

    // Assign driver to bus
    assignDriverToBus(busId: string, driverId: string): Bus | null {
        // Verify driver exists
        if (driverId) {
            const driver = db.users.findById(driverId);
            if (!driver || driver.role !== 'driver') {
                throw new Error('Invalid driver ID');
            }

            // Check if driver already has a bus
            const existingBus = busService.getByDriverId(driverId);
            if (existingBus && existingBus.id !== busId) {
                throw new Error('Driver is already assigned to another bus');
            }
        }

        return busService.assignDriver(busId, driverId);
    },

    // Create a new bus (admin only)
    createBus(plateNo: string, maxCapacity: number = 50, driverId?: string): Bus {
        // Check if plate number exists
        const buses = busService.getAll();
        if (buses.some((b) => b.plateNo === plateNo)) {
            throw new Error('Plate number already exists');
        }

        return busService.create({ plateNo, maxCapacity, driverId });
    },

    // Delete a bus
    deleteBus(busId: string): boolean {
        return busService.delete(busId);
    },

    // Create first admin account (bootstrap)
    async createAdmin(input: CreateUserInput): Promise<UserDTO> {
        // Check if email exists
        const existing = db.users.findByEmail(input.email);
        if (existing) {
            throw new Error('Email already registered');
        }

        // Hash password
        const passwordHash = await bcrypt.hash(input.password, 10);

        // Create user as admin
        const id = uuidv4();
        const now = new Date().toISOString();

        db.users.insert({
            id,
            name: input.name,
            email: input.email,
            password_hash: passwordHash,
            role: 'admin',
            created_at: now,
            updated_at: now,
        });

        return { id, name: input.name, email: input.email, role: 'admin' };
    },
};
