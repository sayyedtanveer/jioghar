-- =============================================================================
-- Script Number:        0034
-- Script Purpose:       Add case_id column on documents.document_versions
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (schema owner)
-- Dependencies:         0022_documents_checklist_and_grants.sql (AddMilestone1And2Updates)
-- Related Module:       Documents (DocumentsDbContext)
-- EF Core Migration ID: 20261230134001_AddDocumentVersionCaseId
-- Transaction Behavior: EF Core idempotent incremental script
-- Re-execution:         Idempotent via __EFMigrationsHistory check
-- Expected Result:      case_id column added on documents.document_versions
-- =============================================================================
START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM documents."__EFMigrationsHistory" WHERE "MigrationId" = '20261230134001_AddDocumentVersionCaseId') THEN
    ALTER TABLE documents.document_versions ADD case_id uuid;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM documents."__EFMigrationsHistory" WHERE "MigrationId" = '20261230134001_AddDocumentVersionCaseId') THEN
    INSERT INTO documents."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230134001_AddDocumentVersionCaseId', '10.0.0');
    END IF;
END $EF$;
COMMIT;

