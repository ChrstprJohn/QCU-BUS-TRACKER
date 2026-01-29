-- ============================================
-- BUS TRACKER - DATA MIGRATION FROM LOCAL JSON
-- ============================================
-- This migrates your existing data from bus-tracker.json to Supabase
-- Run this AFTER schema.sql and policies.sql
-- ============================================

-- ============================================
-- CLEAR SAMPLE DATA (if any)
-- ============================================
DELETE FROM buses;
DELETE FROM routes;
DELETE FROM drivers;
DELETE FROM admins;

-- ============================================
-- MIGRATE DRIVERS (from users with role='driver')
-- ============================================
INSERT INTO drivers (id, name, email, password_hash, is_active, created_at, updated_at) VALUES
    ('d68d9568-5efe-4593-8e86-da4db6dce60f', 'christopher', 'driver@gmail.com', 'driver123', true, '2026-01-29T08:29:02.799Z', '2026-01-29T08:29:02.799Z'),
    ('2ee34e52-336f-45b2-bf8e-ddcc7d7887da', 'sam', 'driver1@gmail.com', 'driver123', true, '2026-01-29T08:33:07.626Z', '2026-01-29T08:33:07.626Z'),
    ('b0beec24-072d-4142-b936-fb1a2a8a1dad', 'Jalop', 'driver3@gmail.com', 'driver123', true, '2026-01-29T11:11:52.393Z', '2026-01-29T11:11:52.393Z')
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- MIGRATE ADMINS (from users with role='admin')
-- ============================================
INSERT INTO admins (id, name, email, password_hash, role, is_active, created_at, updated_at) VALUES
    ('91179883-58e5-4fbf-b89a-b83b38e6cbbd', 'Admin User', 'admin@gmail.com', 'admin123', 'admin', true, '2026-01-29T09:03:41.851Z', '2026-01-29T09:03:41.851Z')
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- MIGRATE ROUTES
-- ============================================
INSERT INTO routes (id, name, code, color, description, path, is_active, created_at, updated_at) VALUES
    ('db792057-4270-4dee-b09f-b1ea509157a2', 'CIRCLE', 'R1', '#dc2626', '123', 
     '[[14.65385675264652,121.0474500151319],[14.653672,121.047406],[14.653463,121.047227],[14.653454,121.047205],[14.653365,121.047134],[14.653205,121.047027],[14.653033,121.046906],[14.652984,121.046822],[14.652964,121.046752],[14.652925,121.046614],[14.652849,121.046591],[14.652714,121.046561],[14.652578,121.046537],[14.65244,121.04652],[14.652303,121.04651],[14.652165,121.046506],[14.652026,121.046508],[14.651892,121.046513],[14.651758,121.046522],[14.651624,121.046536],[14.651491,121.046556],[14.651359,121.046581],[14.651187,121.046625],[14.651017,121.046678],[14.65085,121.046738],[14.650686,121.046808],[14.650639,121.046825]]'::jsonb,
     true, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- MIGRATE BUSES
-- ============================================
INSERT INTO buses (id, plate_no, driver_id, route_id, current_occupancy, max_capacity, is_full, is_tracking, last_lat, last_lng, last_location_at, created_at, updated_at) VALUES
    ('bbd92f1d-526a-4c56-9c14-71e53fb437e9', 'ABC-1234', 'd68d9568-5efe-4593-8e86-da4db6dce60f', NULL, 15, 50, false, true, 14.695332585404131, 121.09081191734238, '2026-01-29T11:16:26.348Z', '2026-01-29T08:29:32.821Z', '2026-01-29T11:16:26.348Z'),
    ('40ac8a4d-3a18-4520-a4ec-0b9eea892c42', 'ABC-5678', '2ee34e52-336f-45b2-bf8e-ddcc7d7887da', NULL, 50, 50, true, true, 14.695332585404131, 121.09081191734238, '2026-01-29T11:38:29.793Z', '2026-01-29T08:33:23.508Z', '2026-01-29T11:38:29.793Z'),
    ('e02dd1c2-8ecd-4758-8553-f21c5f100465', 'ABC-1111', 'b0beec24-072d-4142-b936-fb1a2a8a1dad', NULL, 0, 50, false, true, 14.695332585404131, 121.09081191734238, '2026-01-29T11:13:13.879Z', '2026-01-29T09:47:34.410Z', '2026-01-29T12:54:04.578Z')
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- VERIFICATION
-- ============================================
SELECT 'Drivers:' as table_name, COUNT(*) as count FROM drivers
UNION ALL
SELECT 'Admins:', COUNT(*) FROM admins
UNION ALL
SELECT 'Routes:', COUNT(*) FROM routes
UNION ALL
SELECT 'Buses:', COUNT(*) FROM buses;
