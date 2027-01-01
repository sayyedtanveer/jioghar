# JioGhar — SQL Script Execution Order

| Order | Script | Target DB | Role | PostGIS Required? |
|---|---|---|---|---|
| 1 | `00_prerequisites/0001_create_development_database.sql` | `postgres` | `postgres` | No |
| 2 | `00_prerequisites/0002_create_application_role.sql` | `postgres` | `postgres` | No |
| 3 | `00_prerequisites/0003_enable_required_extensions.sql` | `jioghar_dev` | `postgres` | Optional |
| 4 | `00_prerequisites/0004_create_module_schemas.sql` | `jioghar_dev` | `postgres` | No |
| 5 | `01_foundation/0005_configuration_initial.sql` | `jioghar_dev` | `jioghar` | No |
| 6 | `01_foundation/0006_identity_initial.sql` | `jioghar_dev` | `jioghar` | No |
| 7 | `02_catalogue/0007_catalogue_initial.sql` | `jioghar_dev` | `jioghar` | No (lat/lon fallback) |
| 8 | `03_verification/0008_verification_initial.sql` | `jioghar_dev` | `jioghar` | No |
| 9 | `04_crm/0009_crm_initial.sql` | `jioghar_dev` | `jioghar` | No |
| 10 | `05_visits/0010_visits_initial.sql` | `jioghar_dev` | `jioghar` | No |
| 11 | `07_documents/0011_documents_initial.sql` | `jioghar_dev` | `jioghar` | No |
| 12 | `06_offers_and_deals/0012_offers_and_deals_initial.sql` | `jioghar_dev` | `jioghar` | No |
| 13 | `09_billing/0013_billing_initial.sql` | `jioghar_dev` | `jioghar` | No |
| 14 | `12_support/0014_support_initial.sql` | `jioghar_dev` | `jioghar` | No |
| 15 | `14_seed_data/0015_seed_development_data.sql` | `jioghar_dev` ONLY | `jioghar` | No |
| 16 | `16_validation/0016_validation_checks.sql` | `jioghar_dev` | `jioghar` | No |
| 17 | `11_communications/0017_communications_initial.sql` | `jioghar_dev` | `jioghar` | No |
| 18 | `15_incremental_updates/0018_configuration_masters.sql` | `jioghar_dev` | `jioghar` | No |
| 19 | `15_incremental_updates/0019_identity_staff_and_governance.sql` | `jioghar_dev` | `jioghar` | No |
| 20 | `15_incremental_updates/0020_catalogue_favorites_and_requirements.sql` | `jioghar_dev` | `jioghar` | No |
| 21 | `15_incremental_updates/0021_billing_plans_quotes_mandates.sql` | `jioghar_dev` | `jioghar` | No |
| 22 | `15_incremental_updates/0022_documents_checklist_and_grants.sql` | `jioghar_dev` | `jioghar` | No |
| 23 | `15_incremental_updates/0023_crm_activities_and_contact_grants.sql` | `jioghar_dev` | `jioghar` | No |
| 24 | `15_incremental_updates/0024_visits_key_custody.sql` | `jioghar_dev` | `jioghar` | No |
| 25 | `15_incremental_updates/0025_deals_legal_loans_handover_rental.sql` | `jioghar_dev` | `jioghar` | No |
| 26 | `15_incremental_updates/0026_billing_orders_webhooks_refunds_credits.sql` | `jioghar_dev` | `jioghar` | No |
| 27 | `15_incremental_updates/0027_deals_participant_ownership.sql` | `jioghar_dev` | `jioghar` | No |
| 28 | `15_incremental_updates/0028_catalogue_drafts_revisions_media.sql` | `jioghar_dev` | `jioghar` | No |
| 29 | `15_incremental_updates/0029_support_ticket_assignment_resolution.sql` | `jioghar_dev` | `jioghar` | No |
| 30 | `16_validation/0030_comprehensive_validation.sql` | `jioghar_dev` | `jioghar` | No (Read-only) |
| 31 | `14_seed_data/0031_seed_dev_accounts.sql` | `jioghar_dev` ONLY | `jioghar` | No |
| 32 | `15_incremental_updates/0032_verification_identity_and_coowners.sql` | `jioghar_dev` | `jioghar` | No |
| 33 | `15_incremental_updates/0033_communications_preferences.sql` | `jioghar_dev` | `jioghar` | No |
| 34 | `15_incremental_updates/0034_documents_case_link.sql` | `jioghar_dev` | `jioghar` | No |
| 35 | `15_incremental_updates/0035_verification_owner_confirm_and_overrides.sql` | `jioghar_dev` | `jioghar` | No |
| 36 | `15_incremental_updates/0036_deals_society_configs_and_items.sql` | `jioghar_dev` | `jioghar` | No |
| 37 | `15_incremental_updates/0037_configuration_v31_attributes_match_policy.sql` | `jioghar_dev` | `jioghar` | No |
| 38 | `15_incremental_updates/0038_catalogue_v31_discovery_media_shortlists.sql` | `jioghar_dev` | `jioghar` | No |
| 39 | `15_incremental_updates/0039_communications_v31_search_alerts.sql` | `jioghar_dev` | `jioghar` | No |
| 40 | `15_incremental_updates/0040_catalogue_v31_extended_filters.sql` | `jioghar_dev` | `jioghar` | No |
| 41 | `14_seed_data/0041_seed_second_admin_reviewer.sql` | `jioghar_dev` | `jioghar` | No |
| 42 | `15_incremental_updates/0042_catalogue_import_batches.sql` | `jioghar_dev` | `jioghar` | No |
| 43 | `15_incremental_updates/0043_catalogue_v32_assistance_grants.sql` | `jioghar_dev` | `jioghar` | No |
| 44 | `15_incremental_updates/0044_crm_v32_intakes_sourcing_referrals.sql` | `jioghar_dev` | `jioghar` | No |
| 45 | `15_incremental_updates/0045_configuration_v32_outreach_campaigns.sql` | `jioghar_dev` | `jioghar` | No |
| 46 | `15_incremental_updates/0046_billing_v32_operating_costs.sql` | `jioghar_dev` | `jioghar` | No |
| 47 | `15_incremental_updates/0047_configuration_multilingual_translations.sql` | `jioghar_dev` | `jioghar` | No |
| 48 | `15_incremental_updates/0048_billing_v32_commercial_packages_promos.sql` | `jioghar_dev` | `jioghar` | No |
