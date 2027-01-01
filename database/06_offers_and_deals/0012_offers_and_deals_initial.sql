DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'deals') THEN
        CREATE SCHEMA deals;
    END IF;
END $EF$;
CREATE TABLE IF NOT EXISTS deals."__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081708_InitialCreate') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'deals') THEN
            CREATE SCHEMA deals;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081708_InitialCreate') THEN
    CREATE TABLE deals.deals (
        id uuid NOT NULL,
        case_reference character varying(32) NOT NULL,
        property_id uuid NOT NULL,
        listing_id uuid NOT NULL,
        accepted_offer_id uuid NOT NULL,
        agreed_amount_paise bigint NOT NULL,
        agreed_amount_currency character varying(3) NOT NULL,
        stage integer NOT NULL,
        society_transfer_ready boolean NOT NULL,
        handover_checklist_signed boolean NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_deals" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081708_InitialCreate') THEN
    CREATE TABLE deals.offers (
        id uuid NOT NULL,
        listing_id uuid NOT NULL,
        property_id uuid NOT NULL,
        buyer_user_id uuid NOT NULL,
        revision_number integer NOT NULL,
        proposed_amount_paise bigint NOT NULL,
        proposed_amount_currency character varying(3) NOT NULL,
        expires_at_utc timestamp with time zone NOT NULL,
        non_final_terms_acknowledged boolean NOT NULL,
        status integer NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_offers" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081708_InitialCreate') THEN
    CREATE UNIQUE INDEX ux_deals_active_exclusive_property ON deals.deals (property_id) WHERE stage <> 8;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081708_InitialCreate') THEN
    INSERT INTO deals."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230081708_InitialCreate', '10.0.0');
    END IF;
END $EF$;
COMMIT;

