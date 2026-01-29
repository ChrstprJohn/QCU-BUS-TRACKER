import fs from 'fs';
import path from 'path';
import { config } from './index';

// Simple file-based JSON storage (can be swapped to proper DB later)
// For prototype: stores data in JSON files

interface DbData {
    users: any[];
    buses: any[];
    routes: any[];
}

const DB_DIR = path.dirname(config.database.path);
const DB_FILE = config.database.path.replace('.db', '.json');

// Ensure data directory exists
if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
}

// Load or create database
function loadDb(): DbData {
    if (fs.existsSync(DB_FILE)) {
        const data = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(data);
    }
    return { users: [], buses: [], routes: [] };
}

function saveDb(data: DbData): void {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// In-memory store with persistence
let dbData: DbData = loadDb();

// Auto-save on changes (debounced)
let saveTimeout: NodeJS.Timeout | null = null;
function scheduleSave() {
    if (saveTimeout) clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => saveDb(dbData), 1000);
}

// Simple query interface (mimics SQL-like operations)
export const db = {
    // Users
    users: {
        findByEmail(email: string) {
            return dbData.users.find((u) => u.email === email) || null;
        },
        findById(id: string) {
            return dbData.users.find((u) => u.id === id) || null;
        },
        findAll() {
            return [...dbData.users];
        },
        insert(user: any) {
            dbData.users.push(user);
            scheduleSave();
            return user;
        },
        update(id: string, updates: any) {
            const index = dbData.users.findIndex((u) => u.id === id);
            if (index >= 0) {
                dbData.users[index] = { ...dbData.users[index], ...updates };
                scheduleSave();
                return dbData.users[index];
            }
            return null;
        },
        delete(id: string) {
            const index = dbData.users.findIndex((u) => u.id === id);
            if (index >= 0) {
                dbData.users.splice(index, 1);
                scheduleSave();
                return true;
            }
            return false;
        },
    },

    // Buses
    buses: {
        findById(id: string) {
            return dbData.buses.find((b) => b.id === id) || null;
        },
        findByDriverId(driverId: string) {
            return dbData.buses.find((b) => b.driver_id === driverId) || null;
        },
        findByPlateNo(plateNo: string) {
            return dbData.buses.find((b) => b.plate_no === plateNo) || null;
        },
        findAll() {
            return [...dbData.buses];
        },
        findTracking() {
            return dbData.buses.filter((b) => b.is_tracking);
        },
        insert(bus: any) {
            dbData.buses.push(bus);
            scheduleSave();
            return bus;
        },
        update(id: string, updates: any) {
            const index = dbData.buses.findIndex((b) => b.id === id);
            if (index >= 0) {
                dbData.buses[index] = { ...dbData.buses[index], ...updates };
                scheduleSave();
                return dbData.buses[index];
            }
            return null;
        },
        delete(id: string) {
            const index = dbData.buses.findIndex((b) => b.id === id);
            if (index >= 0) {
                dbData.buses.splice(index, 1);
                scheduleSave();
                return true;
            }
            return false;
        },
    },

    // Routes
    routes: {
        findById(id: string) {
            return dbData.routes.find((r) => r.id === id) || null;
        },
        findAll() {
            return [...dbData.routes];
        },
        insert(route: any) {
            dbData.routes.push(route);
            scheduleSave();
            return route;
        },
        update(id: string, updates: any) {
            const index = dbData.routes.findIndex((r) => r.id === id);
            if (index >= 0) {
                dbData.routes[index] = { ...dbData.routes[index], ...updates };
                scheduleSave();
                return dbData.routes[index];
            }
            return null;
        },
        delete(id: string) {
            const index = dbData.routes.findIndex((r) => r.id === id);
            if (index >= 0) {
                dbData.routes.splice(index, 1);
                scheduleSave();
                return true;
            }
            return false;
        },
    },
};

export function initializeDatabase(): void {
    console.log('✅ Database initialized (JSON file storage)');
    console.log(`   📁 Data file: ${DB_FILE}`);
}
