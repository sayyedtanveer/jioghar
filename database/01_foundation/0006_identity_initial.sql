DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'identity') THEN
        CREATE SCHEMA identity;
    END IF;
END $EF$;
CREATE TABLE IF NOT EXISTS identity."__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081636_InitialCreate') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'identity') THEN
            CREATE SCHEMA identity;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081636_InitialCreate') THEN
    CREATE TABLE identity.audit_events (
        id uuid NOT NULL,
        actor_user_id uuid,
        action character varying(80) NOT NULL,
        resource_type character varying(64) NOT NULL,
        resource_id character varying(64) NOT NULL,
        correlation_id character varying(64) NOT NULL,
        sanitized_summary character varying(500) NOT NULL,
        occurred_at_utc timestamp with time zone NOT NULL,
        CONSTRAINT "PK_audit_events" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081636_InitialCreate') THEN
    CREATE TABLE identity.mobile_refresh_tokens (
        id uuid NOT NULL,
        user_id uuid NOT NULL,
        token_family_id uuid NOT NULL,
        token_hash character varying(128) NOT NULL,
        device_label character varying(80) NOT NULL,
        expires_at_utc timestamp with time zone NOT NULL,
        created_at_utc timestamp with time zone NOT NULL,
        used_at_utc timestamp with time zone,
        revoked_at_utc timestamp with time zone,
        CONSTRAINT "PK_mobile_refresh_tokens" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081636_InitialCreate') THEN
    CREATE TABLE identity.otp_challenges (
        id uuid NOT NULL,
        normalized_target character varying(254) NOT NULL,
        channel character varying(16) NOT NULL,
        code_hash character varying(128) NOT NULL,
        expires_at_utc timestamp with time zone NOT NULL,
        attempts integer NOT NULL,
        verified_at_utc timestamp with time zone,
        created_at_utc timestamp with time zone NOT NULL,
        CONSTRAINT "PK_otp_challenges" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081636_InitialCreate') THEN
    CREATE TABLE identity.users (
        id uuid NOT NULL,
        normalized_mobile character varying(20) NOT NULL,
        email character varying(254),
        full_name character varying(150) NOT NULL,
        adult_declared boolean NOT NULL,
        preferred_language character varying(8) NOT NULL,
        status integer NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_users" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081636_InitialCreate') THEN
    CREATE TABLE identity.consent_records (
        id uuid NOT NULL,
        user_id uuid NOT NULL,
        purpose character varying(64) NOT NULL,
        policy_version character varying(32) NOT NULL,
        granted boolean NOT NULL,
        recorded_at_utc timestamp with time zone NOT NULL,
        CONSTRAINT "PK_consent_records" PRIMARY KEY (id),
        CONSTRAINT "FK_consent_records_users_user_id" FOREIGN KEY (user_id) REFERENCES identity.users (id) ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081636_InitialCreate') THEN
    CREATE TABLE identity.role_grants (
        id uuid NOT NULL,
        user_id uuid NOT NULL,
        role character varying(64) NOT NULL,
        service_zone_code character varying(32),
        granted_at_utc timestamp with time zone NOT NULL,
        revoked_at_utc timestamp with time zone,
        CONSTRAINT "PK_role_grants" PRIMARY KEY (id),
        CONSTRAINT "FK_role_grants_users_user_id" FOREIGN KEY (user_id) REFERENCES identity.users (id) ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081636_InitialCreate') THEN
    CREATE INDEX "IX_consent_records_user_id" ON identity.consent_records (user_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081636_InitialCreate') THEN
    CREATE UNIQUE INDEX ux_mobile_refresh_tokens_hash ON identity.mobile_refresh_tokens (token_hash);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081636_InitialCreate') THEN
    CREATE INDEX "IX_role_grants_user_id" ON identity.role_grants (user_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081636_InitialCreate') THEN
    CREATE UNIQUE INDEX ux_users_normalized_mobile ON identity.users (normalized_mobile);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM identity."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081636_InitialCreate') THEN
    INSERT INTO identity."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230081636_InitialCreate', '10.0.0');
    END IF;
END $EF$;
COMMIT;

