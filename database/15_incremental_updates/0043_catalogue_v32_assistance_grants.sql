START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082420_AddV32OwnerAssistanceGrants') THEN
    CREATE TABLE catalogue.owner_assistance_grants (
        id uuid NOT NULL,
        listing_id uuid NOT NULL,
        owner_user_id uuid NOT NULL,
        assistant_user_id uuid NOT NULL,
        scope character varying(40) NOT NULL,
        purpose character varying(200) NOT NULL,
        expires_at_utc timestamp with time zone NOT NULL,
        revoked_at_utc timestamp with time zone,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_owner_assistance_grants" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082420_AddV32OwnerAssistanceGrants') THEN
    CREATE INDEX ix_owner_assistance_listing_asst ON catalogue.owner_assistance_grants (listing_id, assistant_user_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082420_AddV32OwnerAssistanceGrants') THEN
    INSERT INTO catalogue."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261231082420_AddV32OwnerAssistanceGrants', '10.0.0');
    END IF;
END $EF$;
COMMIT;

