START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM communications."__EFMigrationsHistory" WHERE "MigrationId" = '20261230122604_AddNotificationPreferences') THEN
    CREATE TABLE communications.notification_preferences (
        id uuid NOT NULL,
        user_id uuid NOT NULL,
        sms_enabled boolean NOT NULL,
        email_enabled boolean NOT NULL,
        push_enabled boolean NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_notification_preferences" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM communications."__EFMigrationsHistory" WHERE "MigrationId" = '20261230122604_AddNotificationPreferences') THEN
    CREATE UNIQUE INDEX ux_notification_preferences_user ON communications.notification_preferences (user_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM communications."__EFMigrationsHistory" WHERE "MigrationId" = '20261230122604_AddNotificationPreferences') THEN
    INSERT INTO communications."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230122604_AddNotificationPreferences', '10.0.0');
    END IF;
END $EF$;
COMMIT;

