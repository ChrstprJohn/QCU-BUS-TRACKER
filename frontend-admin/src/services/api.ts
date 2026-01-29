const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = localStorage.getItem('token');

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers,
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: 'Network error' }));
            throw new Error(errorData.error || `HTTP ${response.status}`);
        }

        const data: ApiResponse<T> = await response.json();

        if (!data.success) {
            throw new Error(data.error || 'Request failed');
        }

        return data.data as T;
    } catch (error) {
        if (error instanceof TypeError && error.message === 'Failed to fetch') {
            throw new Error('Cannot connect to server. Please check if the backend is running.');
        }
        throw error;
    }
}

// Types
export interface User {
    id: string;
    name: string;
    email: string;
    role: 'driver' | 'admin';
}

export interface AuthResponse {
    user: User;
    token: string;
}

export interface Driver extends User {
    createdAt: string;
    assignedBus?: {
        id: string;
        plateNo: string;
        isTracking: boolean;
    } | null;
}

export interface Bus {
    id: string;
    plateNo: string;
    driverId: string | null;
    driverName?: string;
    routeId: string | null;
    currentOccupancy: number;
    maxCapacity: number;
    isFull: boolean;
    isTracking: boolean;
    lastLat: number | null;
    lastLng: number | null;
}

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
    code: string;
    color: string;
    description: string;
    stops: RouteStop[];
    path: [number, number][];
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

export interface DashboardStats {
    totalDrivers: number;
    totalBuses: number;
    activeBuses: number;
    totalPassengersOnboard: number;
}

export const api = {
    // Auth
    login: (email: string, password: string) =>
        request<AuthResponse>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),

    setupAdmin: (name: string, email: string, password: string) =>
        request<AuthResponse>('/auth/setup-admin', {
            method: 'POST',
            body: JSON.stringify({ name, email, password }),
        }),

    getMe: () => request<User>('/auth/me'),

    // Admin - Dashboard
    getStats: () => request<DashboardStats>('/admin/stats'),

    // Admin - Drivers
    getDrivers: () => request<Driver[]>('/admin/drivers'),

    createDriver: (name: string, email: string, password: string) =>
        request<User>('/admin/drivers', {
            method: 'POST',
            body: JSON.stringify({ name, email, password }),
        }),

    updateDriver: (id: string, updates: { name?: string; email?: string; password?: string }) =>
        request<User>(`/admin/drivers/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(updates),
        }),

    deleteDriver: (id: string) =>
        request<void>(`/admin/drivers/${id}`, {
            method: 'DELETE',
        }),

    // Admin - Buses
    getBuses: () => request<Bus[]>('/admin/buses'),

    createBus: (plateNo: string, maxCapacity: number, driverId?: string) =>
        request<Bus>('/admin/buses', {
            method: 'POST',
            body: JSON.stringify({ plateNo, maxCapacity, driverId }),
        }),

    assignDriver: (busId: string, driverId: string) =>
        request<Bus>(`/admin/buses/${busId}/assign`, {
            method: 'PATCH',
            body: JSON.stringify({ driverId }),
        }),

    deleteBus: (id: string) =>
        request<void>(`/admin/buses/${id}`, {
            method: 'DELETE',
        }),

    // Routes
    getRoutes: (activeOnly = false) =>
        request<Route[]>(`/routes${activeOnly ? '?active=true' : ''}`),

    getRoute: (id: string) => request<Route>(`/routes/${id}`),

    createRoute: (data: CreateRouteInput) =>
        request<Route>('/routes', {
            method: 'POST',
            body: JSON.stringify(data),
        }),

    updateRoute: (id: string, data: UpdateRouteInput) =>
        request<Route>(`/routes/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        }),

    deleteRoute: (id: string) =>
        request<void>(`/routes/${id}`, {
            method: 'DELETE',
        }),

    assignBusToRoute: (routeId: string, busId: string) =>
        request<void>(`/routes/${routeId}/assign-bus`, {
            method: 'POST',
            body: JSON.stringify({ busId }),
        }),

    unassignBusFromRoute: (routeId: string, busId: string) =>
        request<void>(`/routes/${routeId}/unassign-bus`, {
            method: 'POST',
            body: JSON.stringify({ busId }),
        }),
};
