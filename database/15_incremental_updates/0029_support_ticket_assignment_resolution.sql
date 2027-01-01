-- =============================================================================
-- Script Number:        0029
-- Script Purpose:       Add assigned_staff_user_id and resolution_notes on support.tickets
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (schema owner)
-- Dependencies:         0014_support_initial.sql (InitialCreate)
-- Related Module:       Support (SupportDbContext)
-- EF Core Migration ID: 20261230113217_AddMilestone9SupportAssignment
-- Transaction Behavior: EF Core idempotent incremental script
-- Re-execution:         Idempotent via __EFMigrationsHistory check
-- Expected Result:      Support ticket assignment & resolution columns added
-- =============================================================================
START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM support."__EFMigrationsHistory" WHERE "MigrationId" = '20261230113217_AddMilestone9SupportAssignment') THEN
    ALTER TABLE support.tickets ADD assigned_staff_user_id uuid;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM support."__EFMigrationsHistory" WHERE "MigrationId" = '20261230113217_AddMilestone9SupportAssignment') THEN
    ALTER TABLE support.tickets ADD resolution_notes character varying(2000);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM support."__EFMigrationsHistory" WHERE "MigrationId" = '20261230113217_AddMilestone9SupportAssignment') THEN
    INSERT INTO support."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230113217_AddMilestone9SupportAssignment', '10.0.0');
    END IF;
END $EF$;
COMMIT;

