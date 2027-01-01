-- =============================================================================
-- Script Number:        0025
-- Script Purpose:       Incremental schema update for OffersAndDeals (Milestone 4-9)
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (schema owner)
-- Dependencies:         Previous migration InitialCreate for OffersAndDeals
-- Related Module:       OffersAndDeals (OffersAndDealsDbContext)
-- EF Core Migration ID: AddMilestone4To9Updates
-- Transaction Behavior: EF Core idempotent incremental script
-- Re-execution:         Idempotent via __EFMigrationsHistory check
-- Expected Result:      Milestone 4-9 tables & indexes added cleanly
-- =============================================================================
START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095906_AddMilestone4To9Updates') THEN
    CREATE TABLE deals.agreement_versions (
        id uuid NOT NULL,
        deal_id uuid NOT NULL,
        revision_number integer NOT NULL,
        template_code character varying(40) NOT NULL,
        owner_approved boolean NOT NULL,
        counterparty_approved boolean NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_agreement_versions" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095906_AddMilestone4To9Updates') THEN
    CREATE TABLE deals.external_funds_records (
        id uuid NOT NULL,
        deal_id uuid NOT NULL,
        milestone_kind character varying(40) NOT NULL,
        amount_paise bigint NOT NULL,
        amount_currency character varying(3) NOT NULL,
        masked_bank_reference character varying(80) NOT NULL,
        status integer NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_external_funds_records" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095906_AddMilestone4To9Updates') THEN
    CREATE TABLE deals.handover_records (
        id uuid NOT NULL,
        deal_id uuid NOT NULL,
        possession_date date NOT NULL,
        meter_readings_json jsonb NOT NULL,
        inventory_json jsonb NOT NULL,
        owner_acknowledged boolean NOT NULL,
        counterparty_acknowledged boolean NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_handover_records" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095906_AddMilestone4To9Updates') THEN
    CREATE TABLE deals.legal_review_cases (
        id uuid NOT NULL,
        deal_id uuid NOT NULL,
        assigned_advocate_user_id uuid NOT NULL,
        conclusion integer NOT NULL,
        findings_summary character varying(2000) NOT NULL,
        reviewed_at_utc timestamp with time zone,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_legal_review_cases" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095906_AddMilestone4To9Updates') THEN
    CREATE TABLE deals.loan_applications (
        id uuid NOT NULL,
        deal_id uuid NOT NULL,
        buyer_user_id uuid NOT NULL,
        lender_id character varying(40) NOT NULL,
        requested_amount_paise bigint NOT NULL,
        requested_amount_currency character varying(3) NOT NULL,
        referral_disclosure_accepted boolean NOT NULL,
        status character varying(40) NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_loan_applications" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095906_AddMilestone4To9Updates') THEN
    CREATE TABLE deals.rental_renewals (
        id uuid NOT NULL,
        original_deal_id uuid NOT NULL,
        renewal_sequence integer NOT NULL,
        new_monthly_rent_paise bigint NOT NULL,
        new_monthly_rent_currency character varying(3) NOT NULL,
        term_start date NOT NULL,
        term_end date NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_rental_renewals" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM deals."__EFMigrationsHistory" WHERE "MigrationId" = '20261230095906_AddMilestone4To9Updates') THEN
    INSERT INTO deals."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230095906_AddMilestone4To9Updates', '10.0.0');
    END IF;
END $EF$;
COMMIT;


