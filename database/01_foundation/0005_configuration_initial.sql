DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'configuration') THEN
        CREATE SCHEMA configuration;
    END IF;
END $EF$;
CREATE TABLE IF NOT EXISTS configuration."__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081630_InitialCreate') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'configuration') THEN
            CREATE SCHEMA configuration;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081630_InitialCreate') THEN
    CREATE TABLE configuration.company_compliance_items (
        id uuid NOT NULL,
        kind integer NOT NULL,
        legal_entity_name character varying(200) NOT NULL,
        registration_number character varying(80),
        permitted_geography character varying(120) NOT NULL,
        evidence_reference character varying(250),
        effective_from date,
        expires_on date,
        is_mandatory_for_paid_transactions boolean NOT NULL,
        status integer NOT NULL,
        verified_by_user_id uuid,
        verified_at_utc timestamp with time zone,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_company_compliance_items" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081630_InitialCreate') THEN
    CREATE TABLE configuration.service_zones (
        id uuid NOT NULL,
        code character varying(32) NOT NULL,
        name character varying(120) NOT NULL,
        city character varying(80) NOT NULL,
        is_enabled boolean NOT NULL,
        open_hour_ist integer NOT NULL,
        close_hour_ist integer NOT NULL,
        pincodes text[] NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_service_zones" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081630_InitialCreate') THEN
    CREATE UNIQUE INDEX ux_service_zones_code ON configuration.service_zones (code);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081630_InitialCreate') THEN
    INSERT INTO configuration."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230081630_InitialCreate', '10.0.0');
    END IF;
END $EF$;
COMMIT;

