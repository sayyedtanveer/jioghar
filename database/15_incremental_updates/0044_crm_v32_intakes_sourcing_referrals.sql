START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM crm."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082639_AddV32IntakesSourcingReferrals') THEN
    CREATE TABLE crm.demand_sourcing_cases (
        id uuid NOT NULL,
        customer_user_id uuid NOT NULL,
        profile_id uuid,
        transaction_intent character varying(16) NOT NULL,
        localities_json jsonb NOT NULL,
        min_budget_paise bigint,
        max_budget_paise bigint NOT NULL,
        configuration character varying(40) NOT NULL,
        desired_timing character varying(60) NOT NULL,
        contact_preference character varying(32) NOT NULL,
        status integer NOT NULL,
        assigned_rm_user_id uuid,
        priority character varying(24) NOT NULL,
        next_follow_up_at_utc timestamp with time zone,
        linked_listing_ids_json jsonb,
        outcome_reason character varying(400),
        consent_recorded boolean NOT NULL,
        idempotency_key character varying(120) NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_demand_sourcing_cases" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM crm."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082639_AddV32IntakesSourcingReferrals') THEN
    CREATE TABLE crm.owner_intakes (
        id uuid NOT NULL,
        owner_user_id uuid NOT NULL,
        verified_contact character varying(120) NOT NULL,
        transaction_intent character varying(16) NOT NULL,
        locality character varying(120) NOT NULL,
        pincode character varying(10) NOT NULL,
        configuration character varying(40) NOT NULL,
        indicative_amount_paise bigint NOT NULL,
        assistance_requested boolean NOT NULL,
        status integer NOT NULL,
        assigned_staff_user_id uuid,
        linked_listing_id uuid,
        source_channel character varying(40) NOT NULL,
        campaign_code character varying(64),
        next_action character varying(200),
        follow_up_at_utc timestamp with time zone,
        outcome_notes character varying(500),
        consent_recorded boolean NOT NULL,
        idempotency_key character varying(120) NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_owner_intakes" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM crm."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082639_AddV32IntakesSourcingReferrals') THEN
    CREATE TABLE crm.owner_referrals (
        id uuid NOT NULL,
        referrer_user_id uuid NOT NULL,
        referral_code character varying(40) NOT NULL,
        referred_contact character varying(120),
        referred_owner_user_id uuid,
        linked_intake_id uuid,
        linked_listing_id uuid,
        status integer NOT NULL,
        reward_approved_by_user_id uuid,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_owner_referrals" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM crm."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082639_AddV32IntakesSourcingReferrals') THEN
    CREATE UNIQUE INDEX ux_demand_sourcing_idem ON crm.demand_sourcing_cases (idempotency_key);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM crm."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082639_AddV32IntakesSourcingReferrals') THEN
    CREATE UNIQUE INDEX ux_owner_intakes_idem ON crm.owner_intakes (idempotency_key);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM crm."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082639_AddV32IntakesSourcingReferrals') THEN
    CREATE UNIQUE INDEX ux_owner_referrals_code ON crm.owner_referrals (referral_code);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM crm."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082639_AddV32IntakesSourcingReferrals') THEN
    INSERT INTO crm."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261231082639_AddV32IntakesSourcingReferrals', '10.0.0');
    END IF;
END $EF$;
COMMIT;

