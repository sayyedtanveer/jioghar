START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM communications."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180613_AddV31SavedSearchAlerts') THEN
    CREATE TABLE communications.saved_search_alerts (
        id uuid NOT NULL,
        user_id uuid NOT NULL,
        requirement_profile_id uuid NOT NULL,
        channel character varying(32) NOT NULL,
        frequency character varying(32) NOT NULL,
        is_enabled boolean NOT NULL,
        quiet_start_hour_ist integer NOT NULL,
        quiet_end_hour_ist integer NOT NULL,
        last_dispatched_at_utc timestamp with time zone,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_saved_search_alerts" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM communications."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180613_AddV31SavedSearchAlerts') THEN
    CREATE UNIQUE INDEX ux_saved_search_alerts_user_profile ON communications.saved_search_alerts (user_id, requirement_profile_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM communications."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180613_AddV31SavedSearchAlerts') THEN
    INSERT INTO communications."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230180613_AddV31SavedSearchAlerts', '10.0.0');
    END IF;
END $EF$;
COMMIT;

