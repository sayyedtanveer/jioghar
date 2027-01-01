START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    ALTER TABLE catalogue.media_assets ADD capture_date date;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    ALTER TABLE catalogue.media_assets ADD checksum_sha256 character varying(128);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    ALTER TABLE catalogue.media_assets ADD duration_seconds integer;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    ALTER TABLE catalogue.media_assets ADD has_captions boolean NOT NULL DEFAULT FALSE;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    ALTER TABLE catalogue.media_assets ADD height_px integer;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    ALTER TABLE catalogue.media_assets ADD review_notes character varying(400);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    ALTER TABLE catalogue.media_assets ADD review_status integer NOT NULL DEFAULT 1;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    ALTER TABLE catalogue.media_assets ADD reviewed_by_user_id uuid;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    ALTER TABLE catalogue.media_assets ADD scan_status integer NOT NULL DEFAULT 1;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    ALTER TABLE catalogue.media_assets ADD width_px integer;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE TABLE catalogue.listing_attribute_values (
        id uuid NOT NULL,
        listing_id uuid NOT NULL,
        listing_revision integer NOT NULL,
        attribute_key character varying(80) NOT NULL,
        definition_version integer NOT NULL,
        string_value character varying(300),
        numeric_value numeric(18,4),
        bool_value boolean,
        options_json jsonb,
        evidence_status integer NOT NULL,
        updated_at_utc timestamp with time zone NOT NULL,
        CONSTRAINT "PK_listing_attribute_values" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE TABLE catalogue.listing_insight_events (
        id uuid NOT NULL,
        listing_id uuid NOT NULL,
        event_type character varying(24) NOT NULL,
        dedupe_key character varying(160) NOT NULL,
        event_date date NOT NULL,
        recorded_at_utc timestamp with time zone NOT NULL,
        CONSTRAINT "PK_listing_insight_events" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE TABLE catalogue.listing_rental_terms (
        id uuid NOT NULL,
        listing_id uuid NOT NULL,
        monthly_rent_paise bigint,
        refundable_deposit_paise bigint,
        maintenance_paise bigint,
        maintenance_included boolean NOT NULL,
        advance_rent_months integer,
        fee_payer character varying(32) NOT NULL,
        negotiable boolean NOT NULL,
        furnishing integer NOT NULL,
        arrangement integer NOT NULL,
        max_occupancy integer,
        min_lease_months integer,
        max_lease_months integer,
        lock_in_months integer,
        notice_period_days integer,
        available_from date,
        bedrooms integer,
        bathrooms integer,
        balconies integer,
        floor_number integer,
        total_floors integer,
        property_age_years integer,
        has_lift boolean,
        car_parking_count integer,
        two_wheeler_parking_count integer,
        has_ev_charging boolean,
        has_step_free_access boolean,
        has_power_backup boolean,
        pet_friendly boolean,
        smoke_free boolean,
        utilities_summary character varying(500),
        society_rules_summary character varying(500),
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_listing_rental_terms" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE TABLE catalogue.locality_pois (
        id uuid NOT NULL,
        category character varying(40) NOT NULL,
        name character varying(160) NOT NULL,
        locality character varying(120) NOT NULL,
        latitude double precision NOT NULL,
        longitude double precision NOT NULL,
        source_attribution character varying(200) NOT NULL,
        CONSTRAINT "PK_locality_pois" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE TABLE catalogue.property_tours (
        id uuid NOT NULL,
        listing_id uuid NOT NULL,
        listing_revision integer NOT NULL,
        title character varying(160) NOT NULL,
        review_status integer NOT NULL,
        is_published boolean NOT NULL,
        created_by_user_id uuid NOT NULL,
        reviewed_by_user_id uuid,
        reviewed_at_utc timestamp with time zone,
        review_notes character varying(400),
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_property_tours" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE TABLE catalogue.saved_requirement_profiles (
        id uuid NOT NULL,
        user_id uuid NOT NULL,
        name character varying(120) NOT NULL,
        transaction_type integer NOT NULL,
        localities_json jsonb NOT NULL,
        min_budget_paise bigint,
        max_budget_paise bigint,
        min_area_sqft numeric(12,2),
        min_bedrooms integer,
        criteria_json jsonb NOT NULL,
        alerts_enabled boolean NOT NULL,
        alert_channel character varying(32) NOT NULL,
        alert_frequency character varying(32) NOT NULL,
        consent_recorded boolean NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_saved_requirement_profiles" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE TABLE catalogue.shared_shortlist_comments (
        id uuid NOT NULL,
        shortlist_id uuid NOT NULL,
        listing_id uuid NOT NULL,
        author_user_id uuid NOT NULL,
        body character varying(500) NOT NULL,
        created_at_utc timestamp with time zone NOT NULL,
        CONSTRAINT "PK_shared_shortlist_comments" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE TABLE catalogue.shared_shortlist_items (
        id uuid NOT NULL,
        shortlist_id uuid NOT NULL,
        listing_id uuid NOT NULL,
        added_by_user_id uuid NOT NULL,
        added_at_utc timestamp with time zone NOT NULL,
        CONSTRAINT "PK_shared_shortlist_items" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE TABLE catalogue.shared_shortlist_members (
        id uuid NOT NULL,
        shortlist_id uuid NOT NULL,
        member_user_id uuid,
        invite_token_hash character varying(128) NOT NULL,
        role integer NOT NULL,
        expires_at_utc timestamp with time zone NOT NULL,
        revoked_at_utc timestamp with time zone,
        CONSTRAINT "PK_shared_shortlist_members" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE TABLE catalogue.shared_shortlists (
        id uuid NOT NULL,
        owner_user_id uuid NOT NULL,
        name character varying(120) NOT NULL,
        created_at_utc timestamp with time zone NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_shared_shortlists" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE TABLE catalogue.tour_hotspots (
        id uuid NOT NULL,
        tour_id uuid NOT NULL,
        from_scene_id uuid NOT NULL,
        target_scene_id uuid NOT NULL,
        yaw_deg double precision NOT NULL,
        pitch_deg double precision NOT NULL,
        label character varying(100) NOT NULL,
        CONSTRAINT "PK_tour_hotspots" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE TABLE catalogue.tour_scenes (
        id uuid NOT NULL,
        tour_id uuid NOT NULL,
        media_asset_id uuid NOT NULL,
        room_label character varying(80) NOT NULL,
        scene_order integer NOT NULL,
        initial_yaw_deg double precision NOT NULL,
        initial_pitch_deg double precision NOT NULL,
        default_fov_deg double precision NOT NULL,
        floor_plan_x double precision,
        floor_plan_y double precision,
        capture_date date,
        CONSTRAINT "PK_tour_scenes" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE INDEX ix_listing_attr_search ON catalogue.listing_attribute_values (attribute_key, bool_value, numeric_value);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE UNIQUE INDEX ux_listing_attr_rev_key ON catalogue.listing_attribute_values (listing_id, listing_revision, attribute_key);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE INDEX ix_listing_insight_listing_date ON catalogue.listing_insight_events (listing_id, event_date);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE UNIQUE INDEX ux_listing_insight_dedupe ON catalogue.listing_insight_events (dedupe_key);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE UNIQUE INDEX ux_listing_rental_terms_listing ON catalogue.listing_rental_terms (listing_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE INDEX ix_locality_pois_loc_cat ON catalogue.locality_pois (locality, category);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE INDEX ix_property_tours_listing_rev ON catalogue.property_tours (listing_id, listing_revision);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE INDEX ix_saved_req_profiles_user ON catalogue.saved_requirement_profiles (user_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE INDEX ix_shortlist_comments_list_listing ON catalogue.shared_shortlist_comments (shortlist_id, listing_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE UNIQUE INDEX ux_shortlist_items_list_listing ON catalogue.shared_shortlist_items (shortlist_id, listing_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE INDEX ix_shortlist_members_list ON catalogue.shared_shortlist_members (shortlist_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE INDEX ix_shared_shortlists_owner ON catalogue.shared_shortlists (owner_user_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE INDEX ix_tour_hotspots_tour ON catalogue.tour_hotspots (tour_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    CREATE UNIQUE INDEX ux_tour_scenes_order ON catalogue.tour_scenes (tour_id, scene_order);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM catalogue."__EFMigrationsHistory" WHERE "MigrationId" = '20261230180254_AddV31SmartDiscoveryMediaShortlists') THEN
    INSERT INTO catalogue."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230180254_AddV31SmartDiscoveryMediaShortlists', '10.0.0');
    END IF;
END $EF$;
COMMIT;

