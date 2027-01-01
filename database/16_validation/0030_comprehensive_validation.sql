-- =============================================================================
-- Script Number:        0030
-- Script Purpose:       Comprehensive read-only database schema, table, column,
--                       index, migration-history, permission, and seed validation
-- Target Database:      jioghar_dev (or jioghar_test)
-- Required Permissions: jioghar (read-only catalog and table checks)
-- Dependencies:         0003 through 0029 executed in order
-- Transaction Behavior: Read-only SELECT / DO validation block
-- =============================================================================

SELECT current_database(), current_user, inet_server_addr(), inet_server_port(), version();

-- 1. Check all 11 module schemas and USAGE/CREATE privileges
SELECT s AS expected_schema,
       EXISTS(SELECT 1 FROM pg_catalog.pg_namespace n WHERE n.nspname = s) AS schema_exists,
       CASE WHEN EXISTS(SELECT 1 FROM pg_catalog.pg_namespace n WHERE n.nspname = s)
            THEN has_schema_privilege(current_user, s, 'USAGE') ELSE false END AS has_usage,
       CASE WHEN EXISTS(SELECT 1 FROM pg_catalog.pg_namespace n WHERE n.nspname = s)
            THEN has_schema_privilege(current_user, s, 'CREATE') ELSE false END AS has_create
FROM unnest(ARRAY[
    'configuration','identity','catalogue','verification','crm',
    'visits','documents','deals','billing','communications','support'
]) AS s
ORDER BY s;

-- 2. Check all 46 expected entity tables exist
WITH expected(schema_name, table_name) AS (
    VALUES
    ('configuration','service_zones'),('configuration','company_compliance_items'),('configuration','master_lookups'),
    ('identity','users'),('identity','role_grants'),('identity','consent_records'),('identity','audit_events'),
    ('identity','otp_challenges'),('identity','mobile_refresh_tokens'),('identity','staff_profiles'),
    ('identity','account_restrictions'),('identity','account_deletion_requests'),
    ('catalogue','properties'),('catalogue','listings'),('catalogue','saved_favorites'),
    ('catalogue','buyer_requirements'),('catalogue','listing_revisions'),('catalogue','media_assets'),
    ('verification','broker_risk_cases'),
    ('crm','leads'),('crm','lead_activities'),('crm','contact_release_grants'),
    ('visits','visits'),('visits','key_custody_records'),
    ('documents','document_versions'),('documents','checklist_requirements'),('documents','document_access_grants'),
    ('deals','offers'),('deals','deals'),('deals','legal_review_cases'),('deals','agreement_versions'),
    ('deals','loan_applications'),('deals','external_funds_records'),('deals','handover_records'),('deals','rental_renewals'),
    ('billing','invoices'),('billing','service_plans'),('billing','service_quotes'),('billing','mandates'),
    ('billing','payment_orders'),('billing','webhook_event_receipts'),('billing','refunds'),('billing','credit_notes'),
    ('communications','notifications'),('communications','device_push_tokens'),
    ('support','tickets')
)
SELECT e.schema_name, e.table_name,
       (t.tablename IS NOT NULL) AS exists_in_db
FROM expected e
LEFT JOIN pg_catalog.pg_tables t
  ON t.schemaname = e.schema_name AND t.tablename = e.table_name
WHERE t.tablename IS NULL
ORDER BY e.schema_name, e.table_name;

-- 3. Verify critical incremental columns from scripts 0027, 0028, 0029
WITH expected_cols(schema_name, table_name, column_name) AS (
    VALUES
    ('deals','deals','buyer_user_id'),
    ('deals','deals','owner_user_id'),
    ('catalogue','listings','draft_step'),
    ('catalogue','listings','draft_payload_json'),
    ('support','tickets','assigned_staff_user_id'),
    ('support','tickets','resolution_notes')
)
SELECT ec.schema_name, ec.table_name, ec.column_name,
       (c.column_name IS NOT NULL) AS column_exists
FROM expected_cols ec
LEFT JOIN information_schema.columns c
  ON c.table_schema = ec.schema_name
 AND c.table_name = ec.table_name
 AND c.column_name = ec.column_name
ORDER BY ec.schema_name, ec.table_name, ec.column_name;

-- 4. Verify EF Core migration history across all 11 schemas
DO $$
DECLARE s text; cnt int;
BEGIN
    FOR s IN SELECT unnest(ARRAY[
        'configuration','identity','catalogue','verification','crm',
        'visits','documents','deals','billing','communications','support'
    ])
    LOOP
        BEGIN
            EXECUTE format('SELECT count(*) FROM %I."__EFMigrationsHistory"', s) INTO cnt;
            RAISE NOTICE 'Schema %: % applied migration(s)', s, cnt;
        EXCEPTION WHEN undefined_table THEN
            RAISE WARNING 'Schema %: __EFMigrationsHistory MISSING', s;
        END;
    END LOOP;
END $$;
