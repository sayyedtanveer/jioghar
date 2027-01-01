DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'documents') THEN
        CREATE SCHEMA documents;
    END IF;
END $EF$;
CREATE TABLE IF NOT EXISTS documents."__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM documents."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081714_InitialCreate') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'documents') THEN
            CREATE SCHEMA documents;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM documents."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081714_InitialCreate') THEN
    CREATE TABLE documents.document_versions (
        id uuid NOT NULL,
        document_code character varying(16) NOT NULL,
        version_number integer NOT NULL,
        uploaded_by_user_id uuid NOT NULL,
        private_object_key character varying(300) NOT NULL,
        status integer NOT NULL,
        reviewed_by_user_id uuid,
        rejection_reason character varying(500),
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_document_versions" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM documents."__EFMigrationsHistory" WHERE "MigrationId" = '20261230081714_InitialCreate') THEN
    INSERT INTO documents."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230081714_InitialCreate', '10.0.0');
    END IF;
END $EF$;
COMMIT;

