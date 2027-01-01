DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'billing') THEN
        CREATE SCHEMA billing;
    END IF;
END $EF$;
CREATE TABLE IF NOT EXISTS billing."__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081721_InitialCreate') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'billing') THEN
            CREATE SCHEMA billing;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081721_InitialCreate') THEN
    CREATE TABLE billing.invoices (
        id uuid NOT NULL,
        invoice_number character varying(40) NOT NULL,
        deal_id uuid NOT NULL,
        payer_user_id uuid NOT NULL,
        base_fee_paise bigint NOT NULL,
        base_fee_currency character varying(3) NOT NULL,
        tax_amount_paise bigint NOT NULL,
        tax_amount_currency character varying(3) NOT NULL,
        total_amount_paise bigint NOT NULL,
        total_amount_currency character varying(3) NOT NULL,
        status integer NOT NULL,
        issued_at_utc timestamp with time zone NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_invoices" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081721_InitialCreate') THEN
    CREATE UNIQUE INDEX ux_billing_invoices_number ON billing.invoices (invoice_number);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081721_InitialCreate') THEN
    INSERT INTO billing."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230081721_InitialCreate', '10.0.0');
    END IF;
END $EF$;
COMMIT;

