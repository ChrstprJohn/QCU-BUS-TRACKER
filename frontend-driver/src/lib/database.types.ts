// ============================================
// AUTO-GENERATED SUPABASE TYPES
// ============================================
// You can regenerate this file using:
// npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/lib/database.types.ts
// ============================================

export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

export interface Database {
    public: {
        Tables: {
            buses: {
                Row: {
                    id: string;
                    plate_no: string;
                    driver_id: string | null;
                    route_id: string | null;
                    current_occupancy: number;
                    max_capacity: number;
                    is_full: boolean;
                    is_tracking: boolean;
                    last_lat: number | null;
                    last_lng: number | null;
                    last_location_at: string | null;
                    speed: number | null;
                    heading: number | null;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    plate_no: string;
                    driver_id?: string | null;
                    route_id?: string | null;
                    current_occupancy?: number;
                    max_capacity?: number;
                    is_full?: boolean;
                    is_tracking?: boolean;
                    last_lat?: number | null;
                    last_lng?: number | null;
                    last_location_at?: string | null;
                    speed?: number | null;
                    heading?: number | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    plate_no?: string;
                    driver_id?: string | null;
                    route_id?: string | null;
                    current_occupancy?: number;
                    max_capacity?: number;
                    is_full?: boolean;
                    is_tracking?: boolean;
                    last_lat?: number | null;
                    last_lng?: number | null;
                    last_location_at?: string | null;
                    speed?: number | null;
                    heading?: number | null;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            routes: {
                Row: {
                    id: string;
                    name: string;
                    code: string;
                    color: string;
                    description: string | null;
                    path: [number, number][];
                    is_active: boolean;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    name: string;
                    code: string;
                    color?: string;
                    description?: string | null;
                    path?: [number, number][];
                    is_active?: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    name?: string;
                    code?: string;
                    color?: string;
                    description?: string | null;
                    path?: [number, number][];
                    is_active?: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            drivers: {
                Row: {
                    id: string;
                    name: string;
                    email: string;
                    phone: string | null;
                    license_number: string | null;
                    password_hash: string;
                    is_active: boolean;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    name: string;
                    email: string;
                    phone?: string | null;
                    license_number?: string | null;
                    password_hash: string;
                    is_active?: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    name?: string;
                    email?: string;
                    phone?: string | null;
                    license_number?: string | null;
                    password_hash?: string;
                    is_active?: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            admins: {
                Row: {
                    id: string;
                    name: string;
                    email: string;
                    password_hash: string;
                    role: string;
                    is_active: boolean;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    name: string;
                    email: string;
                    password_hash: string;
                    role?: string;
                    is_active?: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    name?: string;
                    email?: string;
                    password_hash?: string;
                    role?: string;
                    is_active?: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            bus_locations: {
                Row: {
                    id: string;
                    bus_id: string;
                    lat: number;
                    lng: number;
                    speed: number | null;
                    heading: number | null;
                    recorded_at: string;
                };
                Insert: {
                    id?: string;
                    bus_id: string;
                    lat: number;
                    lng: number;
                    speed?: number | null;
                    heading?: number | null;
                    recorded_at?: string;
                };
                Update: {
                    id?: string;
                    bus_id?: string;
                    lat?: number;
                    lng?: number;
                    speed?: number | null;
                    heading?: number | null;
                    recorded_at?: string;
                };
            };
        };
        Views: {
            [_ in never]: never;
        };
        Functions: {
            [_ in never]: never;
        };
        Enums: {
            [_ in never]: never;
        };
    };
}

// Convenience types
export type Bus = Database['public']['Tables']['buses']['Row'];
export type Route = Database['public']['Tables']['routes']['Row'];
export type Driver = Database['public']['Tables']['drivers']['Row'];
export type Admin = Database['public']['Tables']['admins']['Row'];
export type BusLocation = Database['public']['Tables']['bus_locations']['Row'];
