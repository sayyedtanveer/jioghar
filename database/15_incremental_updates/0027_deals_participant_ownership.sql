-- =============================================================================
-- Script Number:        0027
-- Script Purpose:       Add participant ownership columns on deals.deals for IDOR protection
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (schema owner)
-- Dependencies:         0025_deals_legal_loans_handover_rental.sql (AddMilestone4To9Updates)
-- Related Module:       OffersAndDeals (OffersAndDealsDbContext)
-- EF Core Migration ID: 20261230103942_AddSecurityRemediationUpdates
-- Transaction Behavior: EF Core idempotent incremental script
-- Re-execution:         Idempotent via __EFMigrationsHistory check
-- Expected Result:      buyer_user_id and owner_user_id added to deals.deals
-- =============================================================================
START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230103942_AddSecurityRemediationUpdates') THEN
    ALTER TABLE deals.deals ADD buyer_user_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000';
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230103942_AddSecurityRemediationUpdates') THEN
    ALTER TABLE deals.deals ADD owner_user_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000';
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230103942_AddSecurityRemediationUpdates') THEN
    INSERT INTO deals."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230103942_AddSecurityRemediationUpdates', '10.0.0');
    END IF;
END $EF$;
COMMIT;

