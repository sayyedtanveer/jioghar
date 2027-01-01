START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082947_AddV32OperatingCosts') THEN
    CREATE TABLE billing.operating_cost_records (
        id uuid NOT NULL,
        case_id uuid,
        campaign_code character varying(64),
        category character varying(40) NOT NULL,
        is_variable_cost boolean NOT NULL,
        amount_paise bigint NOT NULL,
        currency character varying(3) NOT NULL,
        allocation_basis character varying(80) NOT NULL,
        description character varying(300) NOT NULL,
        incurred_date date NOT NULL,
        status integer NOT NULL,
        recorded_by_user_id uuid NOT NULL,
        approved_by_user_id uuid,
        correction_reason character varying(300),
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_operating_cost_records" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082947_AddV32OperatingCosts') THEN
    CREATE INDEX ix_operating_costs_date ON billing.operating_cost_records (incurred_date);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM billing."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082947_AddV32OperatingCosts') THEN
    INSERT INTO billing."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261231082947_AddV32OperatingCosts', '10.0.0');
    END IF;
END $EF$;
COMMIT;

