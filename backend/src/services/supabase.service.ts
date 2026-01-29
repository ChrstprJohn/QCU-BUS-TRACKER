import { getSupabase, DbBus, DbRoute, DbDriver, DbAdmin } from '../config/supabase';

// ============================================
// BUS SERVICE
// ============================================

export const busService = {
    async getAll(): Promise<DbBus[]> {
        const { data, error } = await getSupabase().from('buses').select('*').order('plate_no');

        if (error) throw error;
        return data || [];
    },

    async getById(id: string): Promise<DbBus | null> {
        const { data, error } = await getSupabase().from('buses').select('*').eq('id', id).single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    },

    async getTracking(): Promise<DbBus[]> {
        const { data, error } = await getSupabase()
            .from('buses')
            .select('*')
            .eq('is_tracking', true)
            .order('plate_no');

        if (error) throw error;
        return data || [];
    },

    async create(bus: Partial<DbBus>): Promise<DbBus> {
        const { data, error } = await getSupabase().from('buses').insert(bus).select().single();

        if (error) throw error;
        return data;
    },

    async update(id: string, updates: Partial<DbBus>): Promise<DbBus> {
        const { data, error } = await getSupabase()
            .from('buses')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updateLocation(
        id: string,
        lat: number,
        lng: number,
        speed?: number,
        heading?: number,
    ): Promise<DbBus> {
        const { data, error } = await getSupabase()
            .from('buses')
            .update({
                last_lat: lat,
                last_lng: lng,
                last_location_at: new Date().toISOString(),
                speed: speed ?? null,
                heading: heading ?? null,
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        // Also log to bus_locations history
        await getSupabase()
            .from('bus_locations')
            .insert({
                bus_id: id,
                lat,
                lng,
                speed: speed ?? null,
                heading: heading ?? null,
            });

        return data;
    },

    async updateOccupancy(id: string, currentOccupancy: number): Promise<DbBus> {
        const { data, error } = await getSupabase()
            .from('buses')
            .update({ current_occupancy: currentOccupancy })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async startTracking(id: string): Promise<DbBus> {
        return this.update(id, { is_tracking: true });
    },

    async stopTracking(id: string): Promise<DbBus> {
        return this.update(id, {
            is_tracking: false,
            last_lat: null,
            last_lng: null,
        });
    },

    async delete(id: string): Promise<void> {
        const { error } = await getSupabase().from('buses').delete().eq('id', id);

        if (error) throw error;
    },
};

// ============================================
// ROUTE SERVICE
// ============================================

export const routeService = {
    async getAll(activeOnly = false): Promise<DbRoute[]> {
        let query = getSupabase().from('routes').select('*').order('code');

        if (activeOnly) {
            query = query.eq('is_active', true);
        }

        const { data, error } = await query;
        if (error) throw error;
        return data || [];
    },

    async getById(id: string): Promise<DbRoute | null> {
        const { data, error } = await getSupabase()
            .from('routes')
            .select('*')
            .eq('id', id)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    },

    async create(route: Partial<DbRoute>): Promise<DbRoute> {
        const { data, error } = await getSupabase().from('routes').insert(route).select().single();

        if (error) throw error;
        return data;
    },

    async update(id: string, updates: Partial<DbRoute>): Promise<DbRoute> {
        const { data, error } = await getSupabase()
            .from('routes')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async delete(id: string): Promise<void> {
        const { error } = await getSupabase().from('routes').delete().eq('id', id);

        if (error) throw error;
    },
};

// ============================================
// DRIVER SERVICE
// ============================================

export const driverService = {
    async getAll(): Promise<DbDriver[]> {
        const { data, error } = await getSupabase().from('drivers').select('*').order('name');

        if (error) throw error;
        return data || [];
    },

    async getById(id: string): Promise<DbDriver | null> {
        const { data, error } = await getSupabase()
            .from('drivers')
            .select('*')
            .eq('id', id)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    },

    async getByEmail(email: string): Promise<DbDriver | null> {
        const { data, error } = await getSupabase()
            .from('drivers')
            .select('*')
            .eq('email', email)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    },

    async create(driver: Partial<DbDriver>): Promise<DbDriver> {
        const { data, error } = await getSupabase()
            .from('drivers')
            .insert(driver)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async update(id: string, updates: Partial<DbDriver>): Promise<DbDriver> {
        const { data, error } = await getSupabase()
            .from('drivers')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async delete(id: string): Promise<void> {
        const { error } = await getSupabase().from('drivers').delete().eq('id', id);

        if (error) throw error;
    },
};

// ============================================
// ADMIN SERVICE
// ============================================

export const adminService = {
    async getByEmail(email: string): Promise<DbAdmin | null> {
        const { data, error } = await getSupabase()
            .from('admins')
            .select('*')
            .eq('email', email)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    },

    async getById(id: string): Promise<DbAdmin | null> {
        const { data, error } = await getSupabase()
            .from('admins')
            .select('*')
            .eq('id', id)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    },

    async create(admin: Partial<DbAdmin>): Promise<DbAdmin> {
        const { data, error } = await getSupabase().from('admins').insert(admin).select().single();

        if (error) throw error;
        return data;
    },

    async update(id: string, updates: Partial<DbAdmin>): Promise<DbAdmin> {
        const { data, error } = await getSupabase()
            .from('admins')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },
};
