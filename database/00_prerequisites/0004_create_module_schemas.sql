-- =============================================================================
-- Script Number:        0004
-- Script Purpose:       Create all 12 module-owned PostgreSQL schemas & grant privileges
-- Target Database:      jioghar_dev (and jioghar_test)
-- Required Permissions: Database owner or Superuser
-- Dependencies:         0002_create_application_role.sql, 0003_enable_required_extensions.sql
-- Related Module:       All 12 Bounded Contexts
-- EF Core Migration ID: N/A
-- Related BRD Req:      ADR-003 (Module-owned schemas)
-- Transaction Behavior: Transactional
-- Re-execution:         Safe (IF NOT EXISTS)
-- Expected Result:      12 schemas created and owned/accessible by jioghar role
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS configuration AUTHORIZATION jioghar;
CREATE SCHEMA IF NOT EXISTS identity AUTHORIZATION jioghar;
CREATE SCHEMA IF NOT EXISTS catalogue AUTHORIZATION jioghar;
CREATE SCHEMA IF NOT EXISTS verification AUTHORIZATION jioghar;
CREATE SCHEMA IF NOT EXISTS crm AUTHORIZATION jioghar;
CREATE SCHEMA IF NOT EXISTS visits AUTHORIZATION jioghar;
CREATE SCHEMA IF NOT EXISTS deals AUTHORIZATION jioghar;
CREATE SCHEMA IF NOT EXISTS documents AUTHORIZATION jioghar;
CREATE SCHEMA IF NOT EXISTS billing AUTHORIZATION jioghar;
CREATE SCHEMA IF NOT EXISTS communications AUTHORIZATION jioghar;
CREATE SCHEMA IF NOT EXISTS support AUTHORIZATION jioghar;
CREATE SCHEMA IF NOT EXISTS reporting AUTHORIZATION jioghar;
