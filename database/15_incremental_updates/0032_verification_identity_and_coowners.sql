START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230122546_AddIdentityAndCoOwnerVerification') THEN
    CREATE TABLE verification.co_owner_approvals (
        id uuid NOT NULL,
        listing_id uuid NOT NULL,
        co_owner_user_id uuid NOT NULL,
        status integer NOT NULL,
        notes character varying(500),
        decided_at_utc timestamp with time zone,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_co_owner_approvals" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230122546_AddIdentityAndCoOwnerVerification') THEN
    CREATE TABLE verification.identity_verification_cases (
        id uuid NOT NULL,
        user_id uuid NOT NULL,
        document_version_id uuid NOT NULL,
        status integer NOT NULL,
        reviewer_user_id uuid,
        notes character varying(500),
        reviewed_at_utc timestamp with time zone,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_identity_verification_cases" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230122546_AddIdentityAndCoOwnerVerification') THEN
    CREATE UNIQUE INDEX ux_co_owner_listing_user ON verification.co_owner_approvals (listing_id, co_owner_user_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230122546_AddIdentityAndCoOwnerVerification') THEN
    CREATE INDEX ix_identity_verification_user ON verification.identity_verification_cases (user_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM verification."__EFMigrationsHistory" WHERE "MigrationId" = '20261230122546_AddIdentityAndCoOwnerVerification') THEN
    INSERT INTO verification."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230122546_AddIdentityAndCoOwnerVerification', '10.0.0');
    END IF;
END $EF$;
COMMIT;

