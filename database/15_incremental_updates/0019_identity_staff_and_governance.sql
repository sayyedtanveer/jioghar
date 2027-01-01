-- =============================================================================
-- Script Number:        0019
-- Script Purpose:       Incremental schema update for Identity (Milestone 1-5)
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (schema owner)
-- Dependencies:         Previous InitialCreate script for Identity
-- Related Module:       Identity (IdentityDbContext)
-- EF Core Migration ID: AddMilestone1And2Updates
-- Transaction Behavior: EF Core idempotent incremental script
-- Re-execution:         Idempotent via __EFMigrationsHistory check
-- Expected Result:      New tables/indexes added cleanly on top of InitialCreate
-- =============================================================================
START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094515_AddMilestone1And2Updates') THEN
    CREATE TABLE identity.account_deletion_requests (
        id uuid NOT NULL,
        user_id uuid NOT NULL,
        reason character varying(500) NOT NULL,
        status integer NOT NULL,
        due_at_utc timestamp with time zone NOT NULL,
        retention_explanation character varying(1000),
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_account_deletion_requests" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094515_AddMilestone1And2Updates') THEN
    CREATE TABLE identity.account_restrictions (
        id uuid NOT NULL,
        user_id uuid NOT NULL,
        reason character varying(500) NOT NULL,
        restricted_by_user_id uuid NOT NULL,
        restricted_at_utc timestamp with time zone NOT NULL,
        lifted_at_utc timestamp with time zone,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_account_restrictions" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094515_AddMilestone1And2Updates') THEN
    CREATE TABLE identity.staff_profiles (
        id uuid NOT NULL,
        user_id uuid NOT NULL,
        employee_code character varying(32) NOT NULL,
        assigned_zone_code character varying(32) NOT NULL,
        mfa_enabled boolean NOT NULL,
        is_active boolean NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_staff_profiles" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094515_AddMilestone1And2Updates') THEN
    INSERT INTO identity."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230094515_AddMilestone1And2Updates', '10.0.0');
    END IF;
END $EF$;
COMMIT;


