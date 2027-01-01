-- =============================================================================
-- Script Number:        0023
-- Script Purpose:       Incremental schema update for CRM (Milestone 4-9)
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (schema owner)
-- Dependencies:         Previous migration InitialCreate for CRM
-- Related Module:       CRM (CrmDbContext)
-- EF Core Migration ID: AddMilestone4To9Updates
-- Transaction Behavior: EF Core idempotent incremental script
-- Re-execution:         Idempotent via __EFMigrationsHistory check
-- Expected Result:      Milestone 4-9 tables & indexes added cleanly
-- =============================================================================
START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM crm."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095826_AddMilestone4To9Updates') THEN
    CREATE TABLE crm.contact_release_grants (
        id uuid NOT NULL,
        lead_id uuid NOT NULL,
        owner_user_id uuid NOT NULL,
        recipient_user_id uuid NOT NULL,
        purpose character varying(120) NOT NULL,
        granted_at_utc timestamp with time zone NOT NULL,
        revoked_at_utc timestamp with time zone,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_contact_release_grants" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM crm."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095826_AddMilestone4To9Updates') THEN
    CREATE TABLE crm.lead_activities (
        id uuid NOT NULL,
        lead_id uuid NOT NULL,
        actor_user_id uuid NOT NULL,
        activity_type character varying(40) NOT NULL,
        notes character varying(1000) NOT NULL,
        occurred_at_utc timestamp with time zone NOT NULL,
        CONSTRAINT "PK_lead_activities" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM crm."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095826_AddMilestone4To9Updates') THEN
    INSERT INTO crm."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230095826_AddMilestone4To9Updates', '10.0.0');
    END IF;
END $EF$;
COMMIT;


