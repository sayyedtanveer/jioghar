-- =============================================================================
-- Script Number:        0001
-- Script Purpose:       Create dedicated JioGhar development database (jioghar_dev)
-- Target Database:      postgres (maintenance DB)
-- Required Permissions: Superuser or CREATEDB role
-- Dependencies:         None
-- Related Module:       Prerequisites
-- EF Core Migration ID: N/A (Infrastructure prerequisite)
-- Related BRD Req:      NFR-005, Section 7 (Native Local Development)
-- Transaction Behavior: CANNOT run inside a multi-statement transaction block
-- Re-execution:         Manual check; skip if jioghar_dev already exists
-- Expected Result:      Database jioghar_dev created with UTF8 encoding
-- =============================================================================

CREATE DATABASE jioghar_dev
    WITH OWNER = postgres
    ENCODING = 'UTF8'
    TEMPLATE = template0;