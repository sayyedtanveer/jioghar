-- Script 0049: Grant full table & sequence privileges to application role `jioghar` across all 11 module schemas.
-- Target database: jioghar_dev | Required role: postgres (superuser / schema owner)
-- Re-execution: Idempotent (safe to re-run after any manual SQL script execution as postgres)

DO $$
DECLARE
    s text;
BEGIN
    FOREACH s IN ARRAY ARRAY[
        'configuration', 'identity', 'catalogue', 'verification',
        'crm', 'visits', 'documents', 'deals',
        'billing', 'communications', 'support'
    ]
    LOOP
        EXECUTE format('GRANT USAGE ON SCHEMA %I TO jioghar;', s);
        EXECUTE format('GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA %I TO jioghar;', s);
        EXECUTE format('GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA %I TO jioghar;', s);
        EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I GRANT ALL ON TABLES TO jioghar;', s);
        EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I GRANT ALL ON SEQUENCES TO jioghar;', s);
    END LOOP;
END $$;
