-- ============================================================================
-- Script: 0041_seed_second_admin_reviewer.sql
-- Purpose: Idempotent seed of a second disposable Administrator / Reviewer
--          account for independent maker-checker E2E testing.
-- Target DB: jioghar_dev (role: jioghar)
-- Login: +919000000010 / admin2.dev@jioghar.local (Dev OTP: 123456)
-- ============================================================================

START TRANSACTION;

INSERT INTO identity.users (id, normalized_mobile, email, full_name, preferred_language, status, adult_declared, version, created_at, updated_at)
VALUES (
    '22222222-2222-2222-2222-222222220010',
    '+919000000010',
    'admin2.dev@jioghar.local',
    'Dev Checker Administrator',
    'en',
    1,
    TRUE,
    1,
    NOW(),
    NOW()
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO identity.role_grants (id, user_id, role, service_zone_code, granted_at_utc, revoked_at_utc)
SELECT gen_random_uuid(), '22222222-2222-2222-2222-222222220010', r.role, NULL, NOW(), NULL
FROM (VALUES
    ('Administrator'),
    ('OperationsManager'),
    ('VerificationReviewer'),
    ('DocumentReviewer'),
    ('LegalReviewer'),
    ('FinanceUser')
) AS r(role)
WHERE NOT EXISTS (
    SELECT 1 FROM identity.role_grants g
    WHERE g.user_id = '22222222-2222-2222-2222-222222220010'
      AND g.role = r.role
      AND g.revoked_at_utc IS NULL
);

COMMIT;
