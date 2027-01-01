-- =============================================================================
-- Script Number:        0028
-- Script Purpose:       Add draft_step, draft_payload_json, listing_revisions, media_assets
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (schema owner)
-- Dependencies:         0020_catalogue_favorites_and_requirements.sql (AddMilestone1And2Updates)
-- Related Module:       Catalogue (CatalogueDbContext)
-- EF Core Migration ID: 20261230112118_AddMilestone2ListingDraftsAndMedia
-- Transaction Behavior: EF Core idempotent incremental script
-- Re-execution:         Idempotent via __EFMigrationsHistory check
-- Expected Result:      Draft persistence, revision history, and media tables added
-- =============================================================================
START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230112118_AddMilestone2ListingDraftsAndMedia') THEN
    ALTER TABLE catalogue.listings ADD draft_payload_json text;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230112118_AddMilestone2ListingDraftsAndMedia') THEN
    ALTER TABLE catalogue.listings ADD draft_step integer NOT NULL DEFAULT 1;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230112118_AddMilestone2ListingDraftsAndMedia') THEN
    CREATE TABLE catalogue.listing_revisions (
        id uuid NOT NULL,
        listing_id uuid NOT NULL,
        revision_number integer NOT NULL,
        edited_by_user_id uuid NOT NULL,
        change_summary character varying(300) NOT NULL,
        snapshot_json text,
        recorded_at_utc timestamp with time zone NOT NULL,
        CONSTRAINT "PK_listing_revisions" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230112118_AddMilestone2ListingDraftsAndMedia') THEN
    CREATE TABLE catalogue.media_assets (
        id uuid NOT NULL,
        listing_id uuid NOT NULL,
        uploaded_by_user_id uuid NOT NULL,
        private_object_key character varying(300) NOT NULL,
        media_kind character varying(20) NOT NULL,
        caption character varying(200),
        sort_order integer NOT NULL,
        is_cover boolean NOT NULL,
        uploaded_at_utc timestamp with time zone NOT NULL,
        CONSTRAINT "PK_media_assets" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230112118_AddMilestone2ListingDraftsAndMedia') THEN
    CREATE INDEX ix_listing_revisions_listing ON catalogue.listing_revisions (listing_id, revision_number);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230112118_AddMilestone2ListingDraftsAndMedia') THEN
    CREATE INDEX ix_media_assets_listing ON catalogue.media_assets (listing_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230112118_AddMilestone2ListingDraftsAndMedia') THEN
    INSERT INTO catalogue."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230112118_AddMilestone2ListingDraftsAndMedia', '10.0.0');
    END IF;
END $EF$;
COMMIT;

