-- ============================================
-- BUS TRACKER - SUPABASE DATABASE SCHEMA
-- ============================================
-- Run this in Supabase SQL Editor to set up your database
-- ============================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- DRIVERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS drivers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50),
    license_number VARCHAR(100),
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ROUTES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS routes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    color VARCHAR(20) DEFAULT '#3B82F6',
    description TEXT,
    path JSONB DEFAULT '[]'::jsonb, -- Array of [lat, lng] coordinates
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- BUSES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS buses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plate_no VARCHAR(50) NOT NULL UNIQUE,
    driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
    route_id UUID REFERENCES routes(id) ON DELETE SET NULL,
    current_occupancy INTEGER DEFAULT 0,
    max_capacity INTEGER DEFAULT 40,
    is_full BOOLEAN DEFAULT false,
    is_tracking BOOLEAN DEFAULT false,
    last_lat DECIMAL(10, 8),
    last_lng DECIMAL(11, 8),
    last_location_at TIMESTAMPTZ,
    speed DECIMAL(5, 2) DEFAULT 0, -- km/h
    heading DECIMAL(5, 2) DEFAULT 0, -- degrees
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- BUS LOCATION HISTORY (for tracking/analytics)
-- ============================================
CREATE TABLE IF NOT EXISTS bus_locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bus_id UUID NOT NULL REFERENCES buses(id) ON DELETE CASCADE,
    lat DECIMAL(10, 8) NOT NULL,
    lng DECIMAL(11, 8) NOT NULL,
    speed DECIMAL(5, 2),
    heading DECIMAL(5, 2),
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_bus_locations_bus_id ON bus_locations(bus_id);
CREATE INDEX IF NOT EXISTS idx_bus_locations_recorded_at ON bus_locations(recorded_at);

-- ============================================
-- ADMINS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS admins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE bus_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES - PUBLIC READ ACCESS
-- ============================================
-- Routes: Everyone can read active routes
CREATE POLICY "Anyone can read active routes" ON routes
    FOR SELECT USING (is_active = true);

-- Buses: Everyone can read buses
CREATE POLICY "Anyone can read buses" ON buses
    FOR SELECT USING (true);

-- Bus locations: Everyone can read (for real-time tracking)
CREATE POLICY "Anyone can read bus locations" ON bus_locations
    FOR SELECT USING (true);

-- ============================================
-- RLS POLICIES - AUTHENTICATED WRITE ACCESS
-- ============================================
-- Drivers can update their own bus location
CREATE POLICY "Drivers can update their assigned bus" ON buses
    FOR UPDATE USING (
        auth.uid()::text = driver_id::text
    );

-- Service role can do everything (for backend)
CREATE POLICY "Service role full access routes" ON routes
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access buses" ON buses
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access drivers" ON drivers
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access admins" ON admins
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access bus_locations" ON bus_locations
    FOR ALL USING (auth.role() = 'service_role');

-- ============================================
-- ENABLE REALTIME
-- ============================================
-- Enable realtime for buses table (location updates)
ALTER PUBLICATION supabase_realtime ADD TABLE buses;

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables
CREATE TRIGGER update_drivers_updated_at BEFORE UPDATE ON drivers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_routes_updated_at BEFORE UPDATE ON routes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_buses_updated_at BEFORE UPDATE ON buses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admins_updated_at BEFORE UPDATE ON admins
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-update is_full when occupancy changes
CREATE OR REPLACE FUNCTION update_bus_is_full()
RETURNS TRIGGER AS $$
BEGIN
    NEW.is_full = (NEW.current_occupancy >= NEW.max_capacity);
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_bus_is_full_trigger BEFORE INSERT OR UPDATE ON buses
    FOR EACH ROW EXECUTE FUNCTION update_bus_is_full();

-- ============================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================

-- Insert sample routes
INSERT INTO routes (name, code, color, description, path, is_active) VALUES
    ('Downtown Express', 'RT-001', '#22C55E', 'Main downtown route via City Hall', 
     '[[14.5995, 120.9842], [14.6010, 120.9860], [14.6030, 120.9880], [14.6050, 120.9900], [14.6080, 120.9920]]'::jsonb, true),
    ('University Loop', 'RT-002', '#3B82F6', 'University campus circular route',
     '[[14.5900, 120.9800], [14.5920, 120.9820], [14.5940, 120.9850], [14.5960, 120.9870], [14.5980, 120.9890]]'::jsonb, true),
    ('Airport Shuttle', 'RT-003', '#EF4444', 'Direct route to airport terminal',
     '[[14.5800, 120.9700], [14.5850, 120.9750], [14.5900, 120.9800], [14.5950, 120.9850], [14.6000, 120.9900]]'::jsonb, true),
    ('Shopping District', 'RT-004', '#F59E0B', 'Mall and shopping area route',
     '[[14.5700, 120.9600], [14.5750, 120.9650], [14.5800, 120.9700], [14.5850, 120.9750], [14.5900, 120.9800]]'::jsonb, true),
    ('Residential North', 'RT-005', '#8B5CF6', 'Northern residential areas',
     '[[14.6100, 120.9950], [14.6150, 121.0000], [14.6200, 121.0050], [14.6250, 121.0100], [14.6300, 121.0150]]'::jsonb, true)
ON CONFLICT (code) DO NOTHING;

-- Insert sample admin (password: admin123)
INSERT INTO admins (name, email, password_hash, role) VALUES
    ('System Admin', 'admin@bustracker.com', '$2a$10$rQnM1kM1kM1kM1kM1kM1ke', 'super_admin')
ON CONFLICT (email) DO NOTHING;

-- Get route IDs for bus assignment
DO $$
DECLARE
    route1_id UUID;
    route2_id UUID;
    route3_id UUID;
BEGIN
    SELECT id INTO route1_id FROM routes WHERE code = 'RT-001' LIMIT 1;
    SELECT id INTO route2_id FROM routes WHERE code = 'RT-002' LIMIT 1;
    SELECT id INTO route3_id FROM routes WHERE code = 'RT-003' LIMIT 1;
    
    -- Insert sample buses
    INSERT INTO buses (plate_no, route_id, current_occupancy, max_capacity, is_tracking, last_lat, last_lng) VALUES
        ('ABC-1234', route1_id, 15, 40, true, 14.5995, 120.9842),
        ('XYZ-5678', route1_id, 30, 40, true, 14.6010, 120.9860),
        ('DEF-9012', route2_id, 5, 40, true, 14.5920, 120.9820),
        ('GHI-3456', route2_id, 25, 40, true, 14.5940, 120.9850),
        ('JKL-7890', route3_id, 38, 40, true, 14.5850, 120.9750)
    ON CONFLICT (plate_no) DO NOTHING;
END $$;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Run these to verify setup:
-- SELECT * FROM routes;
-- SELECT * FROM buses;
-- SELECT * FROM admins;
