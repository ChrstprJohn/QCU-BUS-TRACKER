-- ============================================
-- BUS TRACKER - ADDITIONAL RLS POLICIES
-- ============================================
-- Run this AFTER schema.sql to enable anonymous access
-- for custom auth (not using Supabase Auth)
-- ============================================

-- ============================================
-- DROP EXISTING RESTRICTIVE POLICIES
-- ============================================
DROP POLICY IF EXISTS "Anyone can read active routes" ON routes;
DROP POLICY IF EXISTS "Anyone can read buses" ON buses;
DROP POLICY IF EXISTS "Anyone can read bus locations" ON bus_locations;
DROP POLICY IF EXISTS "Drivers can update their assigned bus" ON buses;
DROP POLICY IF EXISTS "Service role full access routes" ON routes;
DROP POLICY IF EXISTS "Service role full access buses" ON buses;
DROP POLICY IF EXISTS "Service role full access drivers" ON drivers;
DROP POLICY IF EXISTS "Service role full access admins" ON admins;
DROP POLICY IF EXISTS "Service role full access bus_locations" ON bus_locations;

-- ============================================
-- ROUTES - Public read, admin write
-- ============================================
CREATE POLICY "routes_read" ON routes
    FOR SELECT USING (true);

CREATE POLICY "routes_insert" ON routes
    FOR INSERT WITH CHECK (true);

CREATE POLICY "routes_update" ON routes
    FOR UPDATE USING (true);

CREATE POLICY "routes_delete" ON routes
    FOR DELETE USING (true);

-- ============================================
-- BUSES - Public read, authenticated write
-- ============================================
CREATE POLICY "buses_read" ON buses
    FOR SELECT USING (true);

CREATE POLICY "buses_insert" ON buses
    FOR INSERT WITH CHECK (true);

CREATE POLICY "buses_update" ON buses
    FOR UPDATE USING (true);

CREATE POLICY "buses_delete" ON buses
    FOR DELETE USING (true);

-- ============================================
-- BUS LOCATIONS - Public read, authenticated write
-- ============================================
CREATE POLICY "bus_locations_read" ON bus_locations
    FOR SELECT USING (true);

CREATE POLICY "bus_locations_insert" ON bus_locations
    FOR INSERT WITH CHECK (true);

-- ============================================
-- DRIVERS - Read for login, write for registration
-- ============================================
CREATE POLICY "drivers_read" ON drivers
    FOR SELECT USING (true);

CREATE POLICY "drivers_insert" ON drivers
    FOR INSERT WITH CHECK (true);

CREATE POLICY "drivers_update" ON drivers
    FOR UPDATE USING (true);

-- ============================================
-- ADMINS - Read for login, first admin can be created
-- ============================================
CREATE POLICY "admins_read" ON admins
    FOR SELECT USING (true);

CREATE POLICY "admins_insert" ON admins
    FOR INSERT WITH CHECK (true);

CREATE POLICY "admins_update" ON admins
    FOR UPDATE USING (true);

-- ============================================
-- NOTE: These policies are permissive for development
-- For production, consider:
-- 1. Using Supabase Auth for authentication
-- 2. Adding proper JWT claims checking
-- 3. Restricting write access based on user roles
-- 4. Using Edge Functions for sensitive operations
-- ============================================
