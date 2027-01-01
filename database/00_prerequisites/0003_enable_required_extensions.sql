-- =============================================================================
-- Script Number:        0003
-- Script Purpose:       Enable required PostgreSQL extensions (PostGIS optional in local dev)
-- Target Database:      jioghar_dev (and jioghar_test)
-- Required Permissions: Superuser
-- Dependencies:         0001_create_development_database.sql
-- Related Module:       Prerequisites
-- EF Core Migration ID: N/A
-- Related BRD Req:      BFR-017, BFR-018, BFR-025
-- Transaction Behavior: Transactional
-- Re-execution:         Safe (IF NOT EXISTS)
-- Expected Result:      btree_gist & pgcrypto enabled; PostGIS enabled if installed
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Optional in native Windows dev until PostGIS is installed via Stack Builder (ADR-005):
-- Uncomment the line below once PostGIS is installed in PostgreSQL 17.5:
-- CREATE EXTENSION IF NOT EXISTS postgis;
