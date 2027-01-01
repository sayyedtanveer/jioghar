-- =============================================================================
-- Script Number:        0031
-- Script Purpose:       Idempotent Development-only test accounts & role grants
--                       (Administrator, Owner, BuyerTenant, RelationshipManager, FieldExecutive)
-- Target Database:      jioghar_dev ONLY (NEVER run in Production)
-- Required Permissions: jioghar (schema owner)
-- Dependencies:         0006_identity_initial.sql, 0015_seed_development_data.sql
-- Related Module:       Identity (IdentityDbContext)
-- Transaction Behavior: Single atomic transaction, safe to re-run
-- Re-execution:         Idempotent via ON CONFLICT DO NOTHING / NOT EXISTS
-- Expected Result:      5 development accounts + role grants ready for OTP 123456
-- =============================================================================
START TRANSACTION;

INSERT INTO identity.users (
    id, normalized_mobile, email, full_name, adult_declared, preferred_language, status,
    version, created_at, updated_at, created_by, updated_by
)
VALUES
    ('11111111-1111-1111-1111-111111110001', '+919000000001', 'admin.dev@jioghar.local', 'Dev Administrator', true, 'en', 1, 1, NOW(), NOW(), NULL, NULL),
    ('11111111-1111-1111-1111-111111110002', '+919000000002', 'owner.dev@jioghar.local', 'Dev Property Owner', true, 'en', 1, 1, NOW(), NOW(), NULL, NULL),
    ('11111111-1111-1111-1111-111111110003', '+919000000003', 'buyer.dev@jioghar.local', 'Dev Property Buyer', true, 'en', 1, 1, NOW(), NOW(), NULL, NULL),
    ('11111111-1111-1111-1111-111111110004', '+919000000004', 'rm.dev@jioghar.local', 'Dev Relationship Manager', true, 'en', 1, 1, NOW(), NOW(), NULL, NULL),
    ('11111111-1111-1111-1111-111111110005', '+919000000005', 'fe.dev@jioghar.local', 'Dev Field Executive', true, 'en', 1, 1, NOW(), NOW(), NULL, NULL)
ON CONFLICT (normalized_mobile) DO NOTHING;

INSERT INTO identity.role_grants (id, user_id, role, service_zone_code, granted_at_utc, revoked_at_utc)
SELECT gen_random_uuid(), u.id, v.role, v.zone_code, NOW(), NULL
FROM (VALUES
    ('+919000000001', 'Administrator', NULL),
    ('+919000000002', 'Owner', NULL),
    ('+919000000003', 'BuyerTenant', NULL),
    ('+919000000004', 'RelationshipManager', 'MUM-WEST'),
    ('+919000000005', 'FieldExecutive', 'MUM-WEST')
) AS v(mobile, role, zone_code)
JOIN identity.users u ON u.normalized_mobile = v.mobile
WHERE NOT EXISTS (
    SELECT 1 FROM identity.role_grants rg
    WHERE rg.user_id = u.id AND rg.role = v.role AND rg.revoked_at_utc IS NULL
);

COMMIT;
