START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230184932_AddV31ExtendedFilters') THEN
    ALTER TABLE catalogue.listing_rental_terms ADD amenities_json jsonb;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230184932_AddV31ExtendedFilters') THEN
    ALTER TABLE catalogue.listing_rental_terms ADD has_ramp boolean;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230184932_AddV31ExtendedFilters') THEN
    ALTER TABLE catalogue.listing_rental_terms ADD parking_type character varying(24);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230184932_AddV31ExtendedFilters') THEN
    INSERT INTO catalogue."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230184932_AddV31ExtendedFilters', '10.0.0');
    END IF;
END $EF$;
COMMIT;

