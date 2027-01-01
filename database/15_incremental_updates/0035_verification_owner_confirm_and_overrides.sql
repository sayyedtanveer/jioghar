START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230160513_AddOwnerConfirmAndCapacityOverrides') THEN
    ALTER TABLE verification.broker_risk_cases ADD confirmed_listing_version integer;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230160513_AddOwnerConfirmAndCapacityOverrides') THEN
    ALTER TABLE verification.broker_risk_cases ADD owner_confirmed_at_utc timestamp with time zone;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230160513_AddOwnerConfirmAndCapacityOverrides') THEN
    ALTER TABLE verification.broker_risk_cases ADD owner_independently_confirmed boolean NOT NULL DEFAULT FALSE;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230160513_AddOwnerConfirmAndCapacityOverrides') THEN
    CREATE TABLE verification.representative_capacity_overrides (
        id uuid NOT NULL,
        representative_user_id uuid NOT NULL,
        approved_max_properties integer NOT NULL,
        reason character varying(500) NOT NULL,
        approved_by_user_id uuid NOT NULL,
        approved_at_utc timestamp with time zone NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_representative_capacity_overrides" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230160513_AddOwnerConfirmAndCapacityOverrides') THEN
    CREATE INDEX ix_rep_capacity_override_user ON verification.representative_capacity_overrides (representative_user_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230160513_AddOwnerConfirmAndCapacityOverrides') THEN
    INSERT INTO verification."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230160513_AddOwnerConfirmAndCapacityOverrides', '10.0.0');
    END IF;
END $EF$;
COMMIT;

