DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'support') THEN
        CREATE SCHEMA support;
    END IF;
END $EF$;
CREATE TABLE IF NOT EXISTS support."__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM support."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081728_InitialCreate') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'support') THEN
            CREATE SCHEMA support;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM support."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081728_InitialCreate') THEN
    CREATE TABLE support.tickets (
        id uuid NOT NULL,
        raised_by_user_id uuid NOT NULL,
        linked_deal_id uuid,
        category integer NOT NULL,
        subject character varying(200) NOT NULL,
        description character varying(2000) NOT NULL,
        status integer NOT NULL,
        sla_due_at_utc timestamp with time zone NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_tickets" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM support."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081728_InitialCreate') THEN
    INSERT INTO support."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230081728_InitialCreate', '10.0.0');
    END IF;
END $EF$;
COMMIT;

