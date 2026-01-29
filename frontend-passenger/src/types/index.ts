// ============================================
// Bus Types
// ============================================
export interface Bus {
    id: string;
    plateNo: string;
    driverId: string | null;
    routeId: string | null;
    currentOccupancy: number;
    maxCapacity: number;
    isFull: boolean;
    isTracking: boolean;
    lastLat: number | null;
    lastLng: number | null;
    lastLocationAt: string | null;
}

export interface BusData extends Bus {
    lat?: number;
    lng?: number;
    lastUpdate?: string;
    speed?: number; // km/h - calculated from position changes
    heading?: number; // degrees - direction of travel
    eta?: number; // minutes - estimated time to nearest stop
}

// ============================================
// Route Types
// ============================================
export interface Route {
    id: string;
    name: string;
    code: string;
    color: string;
    description: string;
    path: [number, number][];
    isActive: boolean;
}

// ============================================
// Stats Types (for Landing Page)
// ============================================
export interface TrackerStats {
    activeBuses: number;
    activeRoutes: number;
    totalBuses: number;
    totalRoutes: number;
}

// ============================================
// Favorites Types
// ============================================
export interface FavoriteRoute {
    id: string;
    addedAt: string;
}

export interface FavoriteBus {
    id: string;
    plateNo: string;
    addedAt: string;
}

// ============================================
// Notification Types
// ============================================
export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface AppNotification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    timestamp: number;
    read: boolean;
    busId?: string;
    routeId?: string;
}
