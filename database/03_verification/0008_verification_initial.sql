DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'verification') THEN
        CREATE SCHEMA verification;
    END IF;
END $EF$;
CREATE TABLE IF NOT EXISTS verification."__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081650_InitialCreate') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'verification') THEN
            CREATE SCHEMA verification;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081650_InitialCreate') THEN
    CREATE TABLE verification.broker_risk_cases (
        id uuid NOT NULL,
        listing_id uuid NOT NULL,
        submitted_by_user_id uuid NOT NULL,
        risk_score integer NOT NULL,
        decision integer NOT NULL,
        flagged_by_reviewer_id uuid,
        appeal_reviewer_id uuid,
        appeal_reason character varying(1000),
        decision_notes character varying(1000),
        risk_factors text[] NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_broker_risk_cases" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081650_InitialCreate') THEN
    CREATE INDEX ix_broker_risk_cases_decision ON verification.broker_risk_cases (decision);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081650_InitialCreate') THEN
    INSERT INTO verification."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230081650_InitialCreate', '10.0.0');
    END IF;
END $EF$;
COMMIT;

