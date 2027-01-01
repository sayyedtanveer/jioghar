-- =============================================================================
-- Script Number:        0002
-- Script Purpose:       Create least-privilege JioGhar application role (jioghar)
-- Target Database:      postgres / jioghar_dev
-- Required Permissions: Superuser or CREATEROLE
-- Dependencies:         0001_create_development_database.sql
-- Related Module:       Prerequisites
-- EF Core Migration ID: N/A
-- Related BRD Req:      BFR-004, NFR-006
-- Transaction Behavior: Auto-commit or single transaction
-- Re-execution:         Safe (DO block checks pg_roles)
-- Expected Result:      Role jioghar created; replace placeholder password before running
-- =============================================================================

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'jioghar') THEN
        -- Replace <SET_STRONG_LOCAL_PASSWORD> before executing manually
        CREATE ROLE jioghar WITH LOGIN PASSWORD '<SET_STRONG_LOCAL_PASSWORD>';
    END IF;
END $$;

GRANT CONNECT ON DATABASE jioghar_dev TO jioghar;
