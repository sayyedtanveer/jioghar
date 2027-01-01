-- =============================================================================
-- Script Number:        0024
-- Script Purpose:       Incremental schema update for Visits (Milestone 4-9)
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (schema owner)
-- Dependencies:         Previous migration InitialCreate for Visits
-- Related Module:       Visits (VisitsDbContext)
-- EF Core Migration ID: AddMilestone4To9Updates
-- Transaction Behavior: EF Core idempotent incremental script
-- Re-execution:         Idempotent via __EFMigrationsHistory check
-- Expected Result:      Milestone 4-9 tables & indexes added cleanly
-- =============================================================================
START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM visits."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095846_AddMilestone4To9Updates') THEN
    CREATE TABLE visits.key_custody_records (
        id uuid NOT NULL,
        visit_id uuid NOT NULL,
        property_id uuid NOT NULL,
        custodian_user_id uuid NOT NULL,
        key_description character varying(200) NOT NULL,
        issued_at_utc timestamp with time zone NOT NULL,
        returned_at_utc timestamp with time zone,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_key_custody_records" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM visits."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095846_AddMilestone4To9Updates') THEN
    INSERT INTO visits."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230095846_AddMilestone4To9Updates', '10.0.0');
    END IF;
END $EF$;
COMMIT;


