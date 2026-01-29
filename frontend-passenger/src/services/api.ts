import type { Bus, Route } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

async function request<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`);
    const data: ApiResponse<T> = await response.json();

    if (!data.success) {
        throw new Error(data.error || 'Request failed');
    }

    return data.data as T;
}

export const api = {
    getBuses: () => request<Bus[]>('/buses'),
    getTrackingBuses: () => request<Bus[]>('/buses/tracking'),
    getRoutes: () => request<Route[]>('/routes?active=true'),
};
