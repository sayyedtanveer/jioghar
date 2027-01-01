-- =============================================================================
-- Script Number:        0021
-- Script Purpose:       Incremental schema update for ServiceBilling (Milestone 1-5)
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (schema owner)
-- Dependencies:         Previous InitialCreate script for ServiceBilling
-- Related Module:       ServiceBilling (ServiceBillingDbContext)
-- EF Core Migration ID: AddMilestone1And2Updates
-- Transaction Behavior: EF Core idempotent incremental script
-- Re-execution:         Idempotent via __EFMigrationsHistory check
-- Expected Result:      New tables/indexes added cleanly on top of InitialCreate
-- =============================================================================
START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094642_AddMilestone1And2Updates') THEN
    CREATE TABLE billing.mandates (
        id uuid NOT NULL,
        listing_id uuid NOT NULL,
        quote_id uuid NOT NULL,
        accepted_by_user_id uuid NOT NULL,
        is_exclusive boolean NOT NULL,
        valid_until date NOT NULL,
        accepted_at_utc timestamp with time zone NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_mandates" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094642_AddMilestone1And2Updates') THEN
    CREATE TABLE billing.service_plans (
        id uuid NOT NULL,
        code character varying(32) NOT NULL,
        name character varying(120) NOT NULL,
        transaction_type character varying(16) NOT NULL,
        payer_role character varying(32) NOT NULL,
        base_fee_paise bigint NOT NULL,
        base_fee_currency character varying(3) NOT NULL,
        tax_rate_percent numeric(9,4) NOT NULL,
        fee_trigger_milestone character varying(80) NOT NULL,
        is_approved_for_production boolean NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_service_plans" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094642_AddMilestone1And2Updates') THEN
    CREATE TABLE billing.service_quotes (
        id uuid NOT NULL,
        listing_id uuid NOT NULL,
        plan_id uuid NOT NULL,
        owner_user_id uuid NOT NULL,
        base_fee_paise bigint NOT NULL,
        base_fee_currency character varying(3) NOT NULL,
        tax_paise bigint NOT NULL,
        tax_currency character varying(3) NOT NULL,
        payer_disclosure character varying(300) NOT NULL,
        expires_at_utc timestamp with time zone NOT NULL,
        status integer NOT NULL,
        accepted_at_utc timestamp with time zone,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_service_quotes" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094642_AddMilestone1And2Updates') THEN
    CREATE UNIQUE INDEX ux_billing_service_plans_code ON billing.service_plans (code);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230094642_AddMilestone1And2Updates') THEN
    INSERT INTO billing."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230094642_AddMilestone1And2Updates', '10.0.0');
    END IF;
END $EF$;
COMMIT;


