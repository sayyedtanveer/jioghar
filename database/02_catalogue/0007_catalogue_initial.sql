DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'catalogue') THEN
        CREATE SCHEMA catalogue;
    END IF;
END $EF$;
CREATE TABLE IF NOT EXISTS catalogue."__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081644_InitialCreate') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'catalogue') THEN
            CREATE SCHEMA catalogue;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081644_InitialCreate') THEN
    CREATE TABLE catalogue.listings (
        id uuid NOT NULL,
        property_id uuid NOT NULL,
        transaction_type integer NOT NULL,
        asking_amount_paise bigint NOT NULL,
        asking_amount_currency character varying(3) NOT NULL,
        monthly_maintenance_paise bigint,
        monthly_maintenance_currency character varying(3),
        security_deposit_paise bigint,
        security_deposit_currency character varying(3),
        headline character varying(200) NOT NULL,
        status integer NOT NULL,
        owner_approved_current_revision boolean NOT NULL,
        verification_gate_passed boolean NOT NULL,
        broker_risk_cleared boolean NOT NULL,
        availability_confirmed_at_utc timestamp with time zone,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_listings" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081644_InitialCreate') THEN
    CREATE TABLE catalogue.properties (
        id uuid NOT NULL,
        building_or_society_name character varying(200) NOT NULL,
        locality character varying(120) NOT NULL,
        pincode character varying(10) NOT NULL,
        private_unit_number character varying(40) NOT NULL,
        category integer NOT NULL,
        area_value numeric(12,2) NOT NULL,
        area_basis integer NOT NULL,
        area_unit integer NOT NULL,
        approx_latitude double precision NOT NULL,
        approx_longitude double precision NOT NULL,
        primary_owner_user_id uuid NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_properties" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081644_InitialCreate') THEN
    CREATE INDEX ix_listings_status_type ON catalogue.listings (status, transaction_type);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081644_InitialCreate') THEN
    CREATE INDEX ix_properties_duplicate_lookup ON catalogue.properties (pincode, building_or_society_name, private_unit_number);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081644_InitialCreate') THEN
    INSERT INTO catalogue."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230081644_InitialCreate', '10.0.0');
    END IF;
END $EF$;
COMMIT;

