START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261230175850_AddV31PropertyAttributesAndMatchPolicy') THEN
    CREATE TABLE configuration.match_policy_versions (
        id uuid NOT NULL,
        policy_code character varying(64) NOT NULL,
        policy_version integer NOT NULL,
        min_coverage_percent integer NOT NULL,
        weights_json jsonb NOT NULL,
        is_active boolean NOT NULL,
        published_at_utc timestamp with time zone NOT NULL,
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_match_policy_versions" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261230175850_AddV31PropertyAttributesAndMatchPolicy') THEN
    CREATE TABLE configuration.property_attribute_definitions (
        id uuid NOT NULL,
        attribute_key character varying(80) NOT NULL,
        definition_version integer NOT NULL,
        display_name character varying(160) NOT NULL,
        description character varying(500),
        help_text character varying(300),
        category character varying(64) NOT NULL,
        data_type integer NOT NULL,
        unit character varying(32),
        applicable_intents_json jsonb NOT NULL,
        applicable_property_types_json jsonb NOT NULL,
        applicable_zones_json jsonb NOT NULL,
        allowed_options_json jsonb NOT NULL,
        conditional_rule_json jsonb,
        is_mandatory boolean NOT NULL,
        is_searchable boolean NOT NULL,
        is_facetable boolean NOT NULL,
        is_public boolean NOT NULL,
        display_order integer NOT NULL,
        is_match_eligible boolean NOT NULL,
        match_weight integer NOT NULL,
        min_numeric_value numeric(18,4),
        max_numeric_value numeric(18,4),
        requires_verified_evidence boolean NOT NULL,
        effective_from_utc timestamp with time zone NOT NULL,
        effective_to_utc timestamp with time zone,
        status integer NOT NULL,
        created_by_user_id uuid NOT NULL,
        reviewed_by_user_id uuid,
        reviewed_at_utc timestamp with time zone,
        review_notes character varying(400),
        version integer NOT NULL,
        created_at timestamp with time zone NOT NULL,
        updated_at timestamp with time zone NOT NULL,
        created_by uuid,
        updated_by uuid,
        CONSTRAINT "PK_property_attribute_definitions" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261230175850_AddV31PropertyAttributesAndMatchPolicy') THEN
    CREATE UNIQUE INDEX ux_match_policy_code_ver ON configuration.match_policy_versions (policy_code, policy_version);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261230175850_AddV31PropertyAttributesAndMatchPolicy') THEN
    CREATE INDEX ix_prop_attr_pub_order ON configuration.property_attribute_definitions (status, is_public, display_order);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261230175850_AddV31PropertyAttributesAndMatchPolicy') THEN
    CREATE UNIQUE INDEX ux_prop_attr_key_ver ON configuration.property_attribute_definitions (attribute_key, definition_version);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM configuration."__EFMigrationsHistory" WHERE "MigrationId" = '20261230175850_AddV31PropertyAttributesAndMatchPolicy') THEN
    INSERT INTO configuration."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261230175850_AddV31PropertyAttributesAndMatchPolicy', '10.0.0');
    END IF;
END $EF$;
COMMIT;

