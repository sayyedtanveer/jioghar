-- =============================================================================
-- Script Number:        0015
-- Script Purpose:       Development-only fictional seed data (Mumbai service zones)
-- Target Database:      jioghar_dev ONLY (NEVER execute against production)
-- Required Permissions: jioghar
-- Dependencies:         0005_configuration_initial.sql
-- Related Module:       Configuration
-- EF Core Migration ID: N/A (Dev seed data)
-- Related BRD Req:      BFR-007, BFR-061
-- Transaction Behavior: Transactional
-- Re-execution:         Safe (ON CONFLICT DO NOTHING)
-- Expected Result:      Fictional Mumbai Western & South service zones seeded for local dev
-- =============================================================================

INSERT INTO configuration.service_zones (
    id, code, name, city, is_enabled, open_hour_ist, close_hour_ist,
    pincodes, version, created_at, updated_at
)
VALUES
(
    '11111111-1111-1111-1111-111111111101',
    'MUM-WEST',
    'Mumbai Western Suburbs (Dev)',
    'Mumbai',
    TRUE,
    9,
    19,
    ARRAY['400050', '400051', '400052', '400053', '400058'],
    1,
    NOW(),
    NOW()
),
(
    '11111111-1111-1111-1111-111111111102',
    'MUM-SOUTH',
    'South & Central Mumbai (Dev)',
    'Mumbai',
    TRUE,
    9,
    19,
    ARRAY['400001', '400005', '400012', '400018', '400025'],
    1,
    NOW(),
    NOW()
)
ON CONFLICT (code) DO NOTHING;
