// User types
export interface User {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: 'driver' | 'admin';
    createdAt: string;
    updatedAt: string;
}

export interface UserDTO {
    id: string;
    name: string;
    email: string;
    role: 'driver' | 'admin';
}

export interface CreateUserInput {
    name: string;
    email: string;
    password: string;
    role?: 'driver' | 'admin';
}

export interface LoginInput {
    email: string;
    password: string;
}

// Bus types
export interface Bus {
    id: string;
    plateNo: string;
    driverId: string | null;
    routeId: string | null;
    currentOccupancy: number;
    maxCapacity: number;
    isFull: boolean;
    isTracking: boolean;
    isReturning: boolean;
    lastLat: number | null;
    lastLng: number | null;
    lastLocationAt: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface BusLocation {
    busId: string;
    lat: number;
    lng: number;
    timestamp: string;
}

export interface CreateBusInput {
    plateNo: string;
    maxCapacity?: number;
    driverId?: string;
}

export interface UpdateOccupancyInput {
    currentOccupancy: number;
}

// Route types
export interface RouteStop {
    id: string;
    name: string;
    lat: number;
    lng: number;
    order: number;
}

export interface Route {
    id: string;
    name: string;
    code: string; // Short code like "R1", "R2"
    color: string; // Hex color for map display
    description: string;
    stops: RouteStop[];
    path: [number, number][]; // Array of [lat, lng] for polyline
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateRouteInput {
    name: string;
    code: string;
    color: string;
    description?: string;
    stops?: Omit<RouteStop, 'id'>[];
    path?: [number, number][];
}

export interface UpdateRouteInput {
    name?: string;
    code?: string;
    color?: string;
    description?: string;
    stops?: Omit<RouteStop, 'id'>[];
    path?: [number, number][];
    isActive?: boolean;
}

// WebSocket event types
export interface LocationUpdateEvent {
    busId: string;
    lat: number;
    lng: number;
    timestamp: string;
}

export interface OccupancyUpdateEvent {
    busId: string;
    currentOccupancy: number;
    maxCapacity: number;
    isFull: boolean;
}

export interface TrackingEvent {
    busId: string;
}

// API Response types
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}
