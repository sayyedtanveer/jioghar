START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261231084551_AddMultilingualAttributeTranslations') THEN
    ALTER TABLE configuration.property_attribute_definitions ADD translations_json jsonb NOT NULL DEFAULT '{}';
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261231084551_AddMultilingualAttributeTranslations') THEN
    INSERT INTO configuration."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261231084551_AddMultilingualAttributeTranslations', '10.0.0');
    END IF;
END $EF$;
COMMIT;

