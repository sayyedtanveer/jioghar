START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261231060524_AddV31AdminImportBatch') THEN
    CREATE TABLE catalogue.import_batches (
        id uuid NOT NULL,
        source_name character varying(120) NOT NULL,
        batch_hash_sha256 character varying(128) NOT NULL,
        total_rows integer NOT NULL,
        rows_json jsonb NOT NULL,
        status integer NOT NULL,
        submitted_by_user_id uuid NOT NULL,
        approved_by_user_id uuid,
        approved_at_utc timestamp with time zone,
        owner_consent_verified boolean NOT NULL,
        result_summary_json jsonb,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_import_batches" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261231060524_AddV31AdminImportBatch') THEN
    CREATE INDEX ix_import_batches_hash ON catalogue.import_batches (batch_hash_sha256);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261231060524_AddV31AdminImportBatch') THEN
    INSERT INTO catalogue."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261231060524_AddV31AdminImportBatch', '10.0.0');
    END IF;
END $EF$;
COMMIT;

