START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230160650_AddSocietyConfigsAndTransferItems') THEN
    CREATE TABLE deals.society_configs (
        id uuid NOT NULL,
        society_code character varying(64) NOT NULL,
        society_name character varying(200) NOT NULL,
        transfer_fee_paise bigint NOT NULL,
        timeline_days integer NOT NULL,
        requirements_json jsonb NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_society_configs" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230160650_AddSocietyConfigsAndTransferItems') THEN
    CREATE TABLE deals.society_transfer_items (
        id uuid NOT NULL,
        deal_id uuid NOT NULL,
        document_code character varying(16) NOT NULL,
        title character varying(200) NOT NULL,
        status integer NOT NULL,
        rejection_reason character varying(500),
        CONSTRAINT "PK_society_transfer_items" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230160650_AddSocietyConfigsAndTransferItems') THEN
    CREATE UNIQUE INDEX ux_society_configs_code ON deals.society_configs (society_code);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230160650_AddSocietyConfigsAndTransferItems') THEN
    CREATE INDEX ix_society_transfer_items_deal ON deals.society_transfer_items (deal_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230160650_AddSocietyConfigsAndTransferItems') THEN
    INSERT INTO deals."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230160650_AddSocietyConfigsAndTransferItems', '10.0.0');
    END IF;
END $EF$;
COMMIT;

