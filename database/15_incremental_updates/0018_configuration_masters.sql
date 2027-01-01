-- =============================================================================
-- Script Number:        0018
-- Script Purpose:       Incremental schema update for Configuration (Milestone 1-5)
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (schema owner)
-- Dependencies:         Previous InitialCreate script for Configuration
-- Related Module:       Configuration (ConfigurationDbContext)
-- EF Core Migration ID: AddMilestone1And2Updates
-- Transaction Behavior: EF Core idempotent incremental script
-- Re-execution:         Idempotent via __EFMigrationsHistory check
-- Expected Result:      New tables/indexes added cleanly on top of InitialCreate
-- =============================================================================
START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094434_AddMilestone1And2Updates') THEN
    CREATE TABLE configuration.master_lookups (
        id uuid NOT NULL,
        category integer NOT NULL,
        code character varying(64) NOT NULL,
        display_name character varying(160) NOT NULL,
        metadata_json jsonb NOT NULL,
        effective_from date NOT NULL,
        is_active boolean NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_master_lookups" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094434_AddMilestone1And2Updates') THEN
    CREATE UNIQUE INDEX ux_master_lookups_cat_code ON configuration.master_lookups (category, code);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094434_AddMilestone1And2Updates') THEN
    INSERT INTO configuration."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230094434_AddMilestone1And2Updates', '10.0.0');
    END IF;
END $EF$;
COMMIT;


