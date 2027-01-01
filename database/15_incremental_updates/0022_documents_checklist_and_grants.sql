-- =============================================================================
-- Script Number:        0022
-- Script Purpose:       Incremental schema update for Documents (Milestone 1-5)
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (schema owner)
-- Dependencies:         Previous InitialCreate script for Documents
-- Related Module:       Documents (DocumentsDbContext)
-- EF Core Migration ID: AddMilestone1And2Updates
-- Transaction Behavior: EF Core idempotent incremental script
-- Re-execution:         Idempotent via __EFMigrationsHistory check
-- Expected Result:      New tables/indexes added cleanly on top of InitialCreate
-- =============================================================================
START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM documents."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094718_AddMilestone1And2Updates') THEN
    CREATE TABLE documents.checklist_requirements (
        id uuid NOT NULL,
        case_id uuid NOT NULL,
        document_code character varying(16) NOT NULL,
        title character varying(200) NOT NULL,
        required_gate integer NOT NULL,
        basis integer NOT NULL,
        status integer NOT NULL,
        not_applicable_reason character varying(500),
        decided_by_user_id uuid,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_checklist_requirements" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM documents."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094718_AddMilestone1And2Updates') THEN
    CREATE TABLE documents.document_access_grants (
        id uuid NOT NULL,
        document_version_id uuid NOT NULL,
        recipient_user_id uuid NOT NULL,
        purpose character varying(120) NOT NULL,
        expires_at_utc timestamp with time zone NOT NULL,
        revoked_at_utc timestamp with time zone,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_document_access_grants" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM documents."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094718_AddMilestone1And2Updates') THEN
    CREATE INDEX ix_checklist_case_gate ON documents.checklist_requirements (case_id, required_gate);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM documents."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094718_AddMilestone1And2Updates') THEN
    INSERT INTO documents."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230094718_AddMilestone1And2Updates', '10.0.0');
    END IF;
END $EF$;
COMMIT;


