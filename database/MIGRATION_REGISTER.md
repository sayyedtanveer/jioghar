# JioGhar — Database Migration Register

| # | Script Path | Module | Migration ID | Generated | Reviewed | Manual Execution | Validation |
|---|---|---|---|---|---|---|---|
| 0001–0004 | `database/00_prerequisites/0001..0004*.sql` | Prerequisites | N/A | Yes | Yes | Pending | Pending |
| 0005 | `database/01_foundation/0005_configuration_initial.sql` | `Configuration` | `InitialCreate` | Yes | Yes | Pending | Pending |
| 0006 | `database/01_foundation/0006_identity_initial.sql` | `Identity` | `InitialCreate` | Yes | Yes | Pending | Pending |
| 0007 | `database/02_catalogue/0007_catalogue_initial.sql` | `Catalogue` | `InitialCreate` | Yes | Yes | Pending | Pending |
| 0008 | `database/03_verification/0008_verification_initial.sql` | `TrustAndVerification` | `InitialCreate` | Yes | Yes | Pending | Pending |
| 0009 | `database/04_crm/0009_crm_initial.sql` | `CRM` | `InitialCreate` | Yes | Yes | Pending | Pending |
| 0010 | `database/05_visits/0010_visits_initial.sql` | `Visits` | `InitialCreate` | Yes | Yes | Pending | Pending |
| 0011 | `database/07_documents/0011_documents_initial.sql` | `Documents` | `InitialCreate` | Yes | Yes | Pending | Pending |
| 0012 | `database/06_offers_and_deals/0012_offers_and_deals_initial.sql` | `OffersAndDeals` | `InitialCreate` | Yes | Yes | Pending | Pending |
| 0013 | `database/09_billing/0013_billing_initial.sql` | `ServiceBilling` | `InitialCreate` | Yes | Yes | Pending | Pending |
| 0014 | `database/12_support/0014_support_initial.sql` | `Support` | `InitialCreate` | Yes | Yes | Pending | Pending |
| 0015 | `database/14_seed_data/0015_seed_development_data.sql` | `Configuration` (Seed) | N/A | Yes | Yes | Pending | Pending |
| 0016 | `database/16_validation/0016_validation_checks.sql` | Validation | N/A | Yes | Yes | Pending | Pending |
| 0017 | `database/11_communications/0017_communications_initial.sql` | `Communications` | `InitialCreate` | Yes | Yes | Pending | Pending |
| 0018 | `database/15_incremental_updates/0018_configuration_masters.sql` | `Configuration` | `AddMilestone1And2Updates` | Yes | Yes | Pending | Pending |
| 0019 | `database/15_incremental_updates/0019_identity_staff_and_governance.sql` | `Identity` | `AddMilestone1And2Updates` | Yes | Yes | Pending | Pending |
| 0020 | `database/15_incremental_updates/0020_catalogue_favorites_and_requirements.sql` | `Catalogue` | `AddMilestone1And2Updates` | Yes | Yes | Pending | Pending |
| 0021 | `database/15_incremental_updates/0021_billing_plans_quotes_mandates.sql` | `ServiceBilling` | `AddMilestone1And2Updates` | Yes | Yes | Pending | Pending |
| 0022 | `database/15_incremental_updates/0022_documents_checklist_and_grants.sql` | `Documents` | `AddMilestone1And2Updates` | Yes | Yes | Pending | Pending |
| 0023 | `database/15_incremental_updates/0023_crm_activities_and_contact_grants.sql` | `CRM` | `AddMilestone4To9Updates` | Yes | Yes | Pending | Pending |
| 0024 | `database/15_incremental_updates/0024_visits_key_custody.sql` | `Visits` | `AddMilestone4To9Updates` | Yes | Yes | Pending | Pending |
| 0025 | `database/15_incremental_updates/0025_deals_legal_loans_handover_rental.sql` | `OffersAndDeals` | `AddMilestone4To9Updates` | Yes | Yes | Pending | Pending |
| 0026 | `database/15_incremental_updates/0026_billing_orders_webhooks_refunds_credits.sql` | `ServiceBilling` | `AddMilestone4To9Updates` | Yes | Yes | Pending | Pending |
| 0027 | `database/15_incremental_updates/0027_deals_participant_ownership.sql` | `OffersAndDeals` | `AddSecurityRemediationUpdates` | Yes | Yes | Pending | Pending |
| 0028 | `database/15_incremental_updates/0028_catalogue_drafts_revisions_media.sql` | `Catalogue` | `AddMilestone2ListingDraftsAndMedia` | Yes | Yes | Pending | Pending |
| 0029 | `database/15_incremental_updates/0029_support_ticket_assignment_resolution.sql` | `Support` | `AddMilestone9SupportAssignment` | Yes | Yes | Executed | Verified |
| 0031 | `database/14_seed_data/0031_seed_dev_accounts.sql` | `Identity` (Seed) | N/A | Yes | Yes | Executed | Verified |
| 0032 | `database/15_incremental_updates/0032_verification_identity_and_coowners.sql` | `TrustAndVerification` | `AddIdentityAndCoOwnerVerification` | Yes | Yes | Executed | Verified |
| 0033 | `database/15_incremental_updates/0033_communications_preferences.sql` | `Communications` | `AddNotificationPreferences` | Yes | Yes | Executed | Verified |
| 0034 | `database/15_incremental_updates/0034_documents_case_link.sql` | `Documents` | `AddDocumentVersionCaseId` | Yes | Yes | Executed | Verified |
| 0035 | `database/15_incremental_updates/0035_verification_owner_confirm_and_overrides.sql` | `TrustAndVerification` | `AddOwnerConfirmAndCapacityOverrides` | Yes | Yes | Executed | Verified |
| 0036 | `database/15_incremental_updates/0036_deals_society_configs_and_items.sql` | `OffersAndDeals` | `AddSocietyConfigsAndTransferItems` | Yes | Yes | Executed | Verified |
| 0037 | `database/15_incremental_updates/0037_configuration_v31_attributes_match_policy.sql` | `Configuration` | `AddV31PropertyAttributesAndMatchPolicy` | Yes | Yes | Executed | Verified |
| 0038 | `database/15_incremental_updates/0038_catalogue_v31_discovery_media_shortlists.sql` | `Catalogue` | `AddV31SmartDiscoveryMediaShortlists` | Yes | Yes | Executed | Verified |
| 0039 | `database/15_incremental_updates/0039_communications_v31_search_alerts.sql` | `Communications` | `AddV31SavedSearchAlerts` | Yes | Yes | Executed | Verified |
| 0040 | `database/15_incremental_updates/0040_catalogue_v31_extended_filters.sql` | `Catalogue` | `AddV31ExtendedFilters` | Yes | Yes | Executed | Verified |
| 0041 | `database/14_seed_data/0041_seed_second_admin_reviewer.sql` | `Identity` (Seed) | N/A | Yes | Yes | Executed | Verified |
| 0042 | `database/15_incremental_updates/0042_catalogue_import_batches.sql` | `Catalogue` | `AddV31AdminImportBatch` | Yes | Yes | Executed | Verified |
| 0043 | `database/15_incremental_updates/0043_catalogue_v32_assistance_grants.sql` | `Catalogue` | `AddV32OwnerAssistanceGrants` | Yes | Yes | Pending Manual Execution | Pending |
| 0044 | `database/15_incremental_updates/0044_crm_v32_intakes_sourcing_referrals.sql` | `CRM` | `AddV32IntakesSourcingReferrals` | Yes | Yes | Pending Manual Execution | Pending |
| 0045 | `database/15_incremental_updates/0045_configuration_v32_outreach_campaigns.sql` | `Configuration` | `AddV32OutreachCampaigns` | Yes | Yes | Pending Manual Execution | Pending |
| 0046 | `database/15_incremental_updates/0046_billing_v32_operating_costs.sql` | `ServiceBilling` | `AddV32OperatingCosts` | Yes | Yes | Pending Manual Execution | Pending |
| 0047 | `database/15_incremental_updates/0047_configuration_multilingual_translations.sql` | `Configuration` | `AddMultilingualAttributeTranslations` | Yes | Yes | Pending Manual Execution | Pending |
| 0048 | `database/15_incremental_updates/0048_billing_v32_commercial_packages_promos.sql` | `ServiceBilling` | `AddPriority3CommercialPackagesAndPromos` | Yes | Yes | Pending Manual Execution | Pending |
