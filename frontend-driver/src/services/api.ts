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

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const data: ApiResponse<T> = await response.json();

    if (!data.success) {
        throw new Error(data.error || 'Request failed');
    }

    return data.data as T;
}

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

export interface Bus {
    id: string;
    plateNo: string;
    driverId: string | null;
    currentOccupancy: number;
    maxCapacity: number;
    isFull: boolean;
    isTracking: boolean;
}

export const api = {
    // Auth
    login: (email: string, password: string) =>
        request<AuthResponse>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),

    register: (name: string, email: string, password: string) =>
        request<AuthResponse>('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password }),
        }),

    getMe: () => request<User>('/auth/me'),

    // Buses
    getBuses: () => request<Bus[]>('/buses'),

    getMyBus: () => request<Bus>('/buses/my'),

    createBus: (plateNo: string, maxCapacity?: number) =>
        request<Bus>('/buses', {
            method: 'POST',
            body: JSON.stringify({ plateNo, maxCapacity }),
        }),

    updateOccupancy: (busId: string, currentOccupancy: number) =>
        request<Bus>(`/buses/${busId}/occupancy`, {
            method: 'PATCH',
            body: JSON.stringify({ currentOccupancy }),
        }),

    startTracking: (busId: string) =>
        request<Bus>(`/buses/${busId}/start-tracking`, { method: 'POST' }),

    stopTracking: (busId: string) =>
        request<Bus>(`/buses/${busId}/stop-tracking`, { method: 'POST' }),
};
