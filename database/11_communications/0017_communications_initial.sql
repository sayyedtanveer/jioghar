DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'communications') THEN
        CREATE SCHEMA communications;
    END IF;
END $EF$;
CREATE TABLE IF NOT EXISTS communications."__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM communications."__EFMigrationsHistory" WHERE "MigrationId" = '20261230090520_InitialCreate') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'communications') THEN
            CREATE SCHEMA communications;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM communications."__EFMigrationsHistory" WHERE "MigrationId" = '20261230090520_InitialCreate') THEN
    CREATE TABLE communications.device_push_tokens (
        id uuid NOT NULL,
        user_id uuid NOT NULL,
        platform character varying(16) NOT NULL,
        push_token character varying(300) NOT NULL,
        registered_at_utc timestamp with time zone NOT NULL,
        revoked_at_utc timestamp with time zone,
        CONSTRAINT "PK_device_push_tokens" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM communications."__EFMigrationsHistory" WHERE "MigrationId" = '20261230090520_InitialCreate') THEN
    CREATE TABLE communications.notifications (
        id uuid NOT NULL,
        recipient_user_id uuid NOT NULL,
        title character varying(160) NOT NULL,
        body character varying(500) NOT NULL,
        deep_link_route character varying(200) NOT NULL,
        dedupe_key character varying(120) NOT NULL,
        is_read boolean NOT NULL,
        read_at_utc timestamp with time zone,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_notifications" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM communications."__EFMigrationsHistory" WHERE "MigrationId" = '20261230090520_InitialCreate') THEN
    CREATE UNIQUE INDEX ux_communications_notifications_dedupe ON communications.notifications (dedupe_key);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM communications."__EFMigrationsHistory" WHERE "MigrationId" = '20261230090520_InitialCreate') THEN
    INSERT INTO communications."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230090520_InitialCreate', '10.0.0');
    END IF;
END $EF$;
COMMIT;

