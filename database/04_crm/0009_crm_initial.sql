DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'crm') THEN
        CREATE SCHEMA crm;
    END IF;
END $EF$;
CREATE TABLE IF NOT EXISTS crm."__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM crm."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081655_InitialCreate') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'crm') THEN
            CREATE SCHEMA crm;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM crm."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081655_InitialCreate') THEN
    CREATE TABLE crm.leads (
        id uuid NOT NULL,
        listing_id uuid NOT NULL,
        buyer_user_id uuid NOT NULL,
        assigned_rm_user_id uuid,
        status integer NOT NULL,
        intended_timeline character varying(120) NOT NULL,
        sla_due_at_utc timestamp with time zone NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_leads" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM crm."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081655_InitialCreate') THEN
    CREATE INDEX ix_leads_listing_buyer ON crm.leads (listing_id, buyer_user_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM crm."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081655_InitialCreate') THEN
    INSERT INTO crm."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230081655_InitialCreate', '10.0.0');
    END IF;
END $EF$;
COMMIT;

