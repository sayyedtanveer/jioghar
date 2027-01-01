DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'visits') THEN
        CREATE SCHEMA visits;
    END IF;
END $EF$;
CREATE TABLE IF NOT EXISTS visits."__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM visits."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081702_InitialCreate') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'visits') THEN
            CREATE SCHEMA visits;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM visits."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081702_InitialCreate') THEN
    CREATE TABLE visits.visits (
        id uuid NOT NULL,
        listing_id uuid NOT NULL,
        property_id uuid NOT NULL,
        buyer_user_id uuid NOT NULL,
        assigned_field_exec_user_id uuid,
        slot_start_utc timestamp with time zone NOT NULL,
        slot_end_utc timestamp with time zone NOT NULL,
        status integer NOT NULL,
        key_issued boolean NOT NULL,
        key_returned boolean NOT NULL,
        outcome_notes character varying(1000),
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_visits" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM visits."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081702_InitialCreate') THEN
    CREATE INDEX ix_visits_property_slot ON visits.visits (property_id, slot_start_utc, slot_end_utc);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM visits."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081702_InitialCreate') THEN
    INSERT INTO visits."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230081702_InitialCreate', '10.0.0');
    END IF;
END $EF$;
COMMIT;

