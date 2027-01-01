START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231091541_AddPriority3CommercialPackagesAndPromos') THEN
    ALTER TABLE billing.service_plans ADD additional_charges_json jsonb NOT NULL DEFAULT '[]';
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231091541_AddPriority3CommercialPackagesAndPromos') THEN
    ALTER TABLE billing.service_plans ADD cancellation_policy character varying(400);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231091541_AddPriority3CommercialPackagesAndPromos') THEN
    ALTER TABLE billing.service_plans ADD effective_from_utc timestamp with time zone;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231091541_AddPriority3CommercialPackagesAndPromos') THEN
    ALTER TABLE billing.service_plans ADD effective_to_utc timestamp with time zone;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231091541_AddPriority3CommercialPackagesAndPromos') THEN
    ALTER TABLE billing.service_plans ADD entitlements_json jsonb NOT NULL DEFAULT '[]';
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231091541_AddPriority3CommercialPackagesAndPromos') THEN
    ALTER TABLE billing.service_plans ADD is_free_tier boolean NOT NULL DEFAULT FALSE;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231091541_AddPriority3CommercialPackagesAndPromos') THEN
    ALTER TABLE billing.service_plans ADD is_retired boolean NOT NULL DEFAULT FALSE;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231091541_AddPriority3CommercialPackagesAndPromos') THEN
    ALTER TABLE billing.service_plans ADD refund_policy character varying(400);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231091541_AddPriority3CommercialPackagesAndPromos') THEN
    ALTER TABLE billing.service_plans ADD visit_allowance integer NOT NULL DEFAULT 0;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231091541_AddPriority3CommercialPackagesAndPromos') THEN
    CREATE TABLE billing.commercial_promo_rules (
        id uuid NOT NULL,
        promo_code character varying(40) NOT NULL,
        description character varying(240) NOT NULL,
        discount_percent numeric(6,2) NOT NULL,
        max_discount_paise bigint NOT NULL,
        usage_quota integer NOT NULL,
        used_count integer NOT NULL,
        effective_from_utc timestamp with time zone NOT NULL,
        effective_to_utc timestamp with time zone NOT NULL,
        is_active boolean NOT NULL,
        created_by_user_id uuid NOT NULL,
        approved_by_user_id uuid,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_commercial_promo_rules" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231091541_AddPriority3CommercialPackagesAndPromos') THEN
    CREATE UNIQUE INDEX ux_commercial_promo_code ON billing.commercial_promo_rules (promo_code);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231091541_AddPriority3CommercialPackagesAndPromos') THEN
    INSERT INTO billing."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261231091541_AddPriority3CommercialPackagesAndPromos', '10.0.0');
    END IF;
END $EF$;
COMMIT;

