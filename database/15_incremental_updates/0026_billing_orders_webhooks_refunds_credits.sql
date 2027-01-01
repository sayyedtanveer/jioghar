-- =============================================================================
-- Script Number:        0026
-- Script Purpose:       Incremental schema update for ServiceBilling (Milestone 4-9)
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (schema owner)
-- Dependencies:         Previous migration AddMilestone1And2Updates for ServiceBilling
-- Related Module:       ServiceBilling (ServiceBillingDbContext)
-- EF Core Migration ID: AddMilestone4To9Updates
-- Transaction Behavior: EF Core idempotent incremental script
-- Re-execution:         Idempotent via __EFMigrationsHistory check
-- Expected Result:      Milestone 4-9 tables & indexes added cleanly
-- =============================================================================
START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095925_AddMilestone4To9Updates') THEN
    CREATE TABLE billing.credit_notes (
        id uuid NOT NULL,
        credit_note_number character varying(40) NOT NULL,
        invoice_id uuid NOT NULL,
        credit_amount_paise bigint NOT NULL,
        credit_amount_currency character varying(3) NOT NULL,
        reason character varying(500) NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_credit_notes" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095925_AddMilestone4To9Updates') THEN
    CREATE TABLE billing.payment_orders (
        id uuid NOT NULL,
        invoice_id uuid NOT NULL,
        provider_name character varying(32) NOT NULL,
        provider_order_id character varying(80) NOT NULL,
        amount_paise bigint NOT NULL,
        amount_currency character varying(3) NOT NULL,
        status integer NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_payment_orders" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095925_AddMilestone4To9Updates') THEN
    CREATE TABLE billing.refunds (
        id uuid NOT NULL,
        invoice_id uuid NOT NULL,
        refund_amount_paise bigint NOT NULL,
        refund_amount_currency character varying(3) NOT NULL,
        reason character varying(500) NOT NULL,
        status integer NOT NULL,
        approved_by_user_id uuid,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_refunds" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095925_AddMilestone4To9Updates') THEN
    CREATE TABLE billing.webhook_event_receipts (
        id uuid NOT NULL,
        provider_event_id character varying(120) NOT NULL,
        event_type character varying(80) NOT NULL,
        received_at_utc timestamp with time zone NOT NULL,
        CONSTRAINT "PK_webhook_event_receipts" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095925_AddMilestone4To9Updates') THEN
    CREATE UNIQUE INDEX ux_billing_credit_notes_number ON billing.credit_notes (credit_note_number);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095925_AddMilestone4To9Updates') THEN
    CREATE UNIQUE INDEX ux_billing_payment_orders_provider_id ON billing.payment_orders (provider_order_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095925_AddMilestone4To9Updates') THEN
    CREATE UNIQUE INDEX ux_billing_webhook_provider_event_id ON billing.webhook_event_receipts (provider_event_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095925_AddMilestone4To9Updates') THEN
    INSERT INTO billing."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230095925_AddMilestone4To9Updates', '10.0.0');
    END IF;
END $EF$;
COMMIT;


