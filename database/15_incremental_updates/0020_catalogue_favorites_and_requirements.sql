-- =============================================================================
-- Script Number:        0020
-- Script Purpose:       Incremental schema update for Catalogue (Milestone 1-5)
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (schema owner)
-- Dependencies:         Previous InitialCreate script for Catalogue
-- Related Module:       Catalogue (CatalogueDbContext)
-- EF Core Migration ID: AddMilestone1And2Updates
-- Transaction Behavior: EF Core idempotent incremental script
-- Re-execution:         Idempotent via __EFMigrationsHistory check
-- Expected Result:      New tables/indexes added cleanly on top of InitialCreate
-- =============================================================================
START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094559_AddMilestone1And2Updates') THEN
    CREATE TABLE catalogue.buyer_requirements (
        id uuid NOT NULL,
        buyer_user_id uuid NOT NULL,
        transaction_type integer NOT NULL,
        preferred_locality character varying(120) NOT NULL,
        max_budget_paise bigint NOT NULL,
        max_budget_currency character varying(3) NOT NULL,
        min_bedrooms integer NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_buyer_requirements" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094559_AddMilestone1And2Updates') THEN
    CREATE TABLE catalogue.saved_favorites (
        id uuid NOT NULL,
        user_id uuid NOT NULL,
        listing_id uuid NOT NULL,
        saved_at_utc timestamp with time zone NOT NULL,
        CONSTRAINT "PK_saved_favorites" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094559_AddMilestone1And2Updates') THEN
    CREATE UNIQUE INDEX ux_saved_favorites_user_listing ON catalogue.saved_favorites (user_id, listing_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094559_AddMilestone1And2Updates') THEN
    INSERT INTO catalogue."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230094559_AddMilestone1And2Updates', '10.0.0');
    END IF;
END $EF$;
COMMIT;


