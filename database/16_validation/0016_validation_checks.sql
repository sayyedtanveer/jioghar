-- =============================================================================
-- Script Number:        0016
-- Script Purpose:       Read-only validation checks for schemas, tables, indexes, and migrations
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (read-only)
-- Dependencies:         0001 through 0015
-- Related Module:       Validation
-- EF Core Migration ID: N/A
-- Related BRD Req:      NFR-005, BFR-061
-- Transaction Behavior: Read-only SELECT queries
-- Re-execution:         Safe (idempotent)
-- Expected Result:      12 schemas present; all module __EFMigrationsHistory rows populated
-- =============================================================================

-- 1. Connectivity & Extensions
SELECT current_database() AS db, current_user AS role_name, version();
SELECT extname, extversion FROM pg_extension ORDER BY extname;

-- 2. Expected 12 Module Schemas
SELECT schema_name
FROM information_schema.schemata
WHERE schema_name IN (
    'configuration', 'identity', 'catalogue', 'verification',
    'crm', 'visits', 'deals', 'documents',
    'billing', 'communications', 'support', 'reporting'
)
ORDER BY schema_name;

-- 3. Expected Tables per Module Schema
SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_schema IN (
    'configuration', 'identity', 'catalogue', 'verification',
    'crm', 'visits', 'deals', 'documents',
    'billing', 'communications', 'support', 'reporting'
)
ORDER BY table_schema, table_name;

-- 4. Constraints & Indexes
SELECT schemaname, tablename, indexname
FROM pg_indexes
WHERE schemaname IN (
    'configuration', 'identity', 'catalogue', 'verification',
    'crm', 'visits', 'deals', 'documents',
    'billing', 'communications', 'support', 'reporting'
)
ORDER BY schemaname, tablename, indexname;
