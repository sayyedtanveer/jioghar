START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082803_AddV32OutreachCampaigns') THEN
    CREATE TABLE configuration.campaign_attribution_events (
        id uuid NOT NULL,
        campaign_code character varying(64) NOT NULL,
        touch_type character varying(24) NOT NULL,
        channel character varying(32) NOT NULL,
        actor_key character varying(120) NOT NULL,
        dedupe_key character varying(160) NOT NULL,
        occurred_at_utc timestamp with time zone NOT NULL,
        CONSTRAINT "PK_campaign_attribution_events" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082803_AddV32OutreachCampaigns') THEN
    CREATE TABLE configuration.outreach_campaigns (
        id uuid NOT NULL,
        campaign_code character varying(64) NOT NULL,
        society_name character varying(160) NOT NULL,
        service_zone_code character varying(32) NOT NULL,
        permission_evidence_ref character varying(200) NOT NULL,
        channel character varying(32) NOT NULL,
        landing_route character varying(160) NOT NULL,
        promotion_quota integer NOT NULL,
        claims_count integer NOT NULL,
        budget_paise bigint NOT NULL,
        effective_from_utc timestamp with time zone NOT NULL,
        effective_to_utc timestamp with time zone NOT NULL,
        status integer NOT NULL,
        created_by_user_id uuid NOT NULL,
        approved_by_user_id uuid,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_outreach_campaigns" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082803_AddV32OutreachCampaigns') THEN
    CREATE UNIQUE INDEX ux_campaign_attr_dedupe ON configuration.campaign_attribution_events (dedupe_key);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082803_AddV32OutreachCampaigns') THEN
    CREATE UNIQUE INDEX ux_outreach_campaigns_code ON configuration.outreach_campaigns (campaign_code);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261231082803_AddV32OutreachCampaigns') THEN
    INSERT INTO configuration."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261231082803_AddV32OutreachCampaigns', '10.0.0');
    END IF;
END $EF$;
COMMIT;

