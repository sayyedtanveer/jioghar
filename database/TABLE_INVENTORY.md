# JioGhar — Complete Database Table Inventory

**Audit Date:** 2026-12-30  
**Target Instance:** `localhost:5432` | **Database:** `jioghar_dev` | **User:** `jioghar` | **PostgreSQL:** `17.5`

## Summary Totals (Verified from EF Core Model & PostgreSQL System Catalogs)

| Metric | Count | Notes |
|---|---|---|
| Expected mapped entity tables | **46** | Across 11 module DbContexts (+ 11 `__EFMigrationsHistory` = 57 total) |
| Existing database tables in `jioghar_dev` | **46** | Verified via `0030_comprehensive_validation.sql` (`0` missing tables) |
| Missing database tables in `jioghar_dev` | **0** | All 46 entity tables + 11 `__EFMigrationsHistory` tables created |
| Missing EF Core migrations | **0** | `has-pending-model-changes` returned 0 pending changes across all 11 DbContexts |
| Missing SQL scripts | **0** | All 30 scripts (`0001`–`0030`) generated |
| Unapplied SQL scripts on `jioghar_dev` | **0** | `0003`–`0030` executed and validated on `jioghar_dev` |
| Permission-related issues | **0** | `jioghar` has `USAGE` and `CREATE` on all 11 module schemas |

---

## Complete Entity-to-Table Inventory (46 Tables)

| Module | Schema | Entity | Table | Migration | SQL Script | Database Status | BRD Reference |
|---|---|---|---|---|---|---|---|
| Configuration | `configuration` | `ServiceZone` | `service_zones` | `InitialCreate` | `0005_configuration_initial.sql` | Pending Manual Execution | `BFR-007`, `BFR-086` |
| Configuration | `configuration` | `CompanyComplianceItem` | `company_compliance_items` | `InitialCreate` | `0005_configuration_initial.sql` | Pending Manual Execution | `BFR-062`, `BFR-088` |
| Configuration | `configuration` | `MasterLookupItem` | `master_lookups` | `AddMilestone1And2Updates` | `0018_configuration_masters.sql` | Pending Manual Execution | `BFR-054`, `BFR-087` |
| Identity | `identity` | `UserAccount` | `users` | `InitialCreate` | `0006_identity_initial.sql` | Pending Manual Execution | `BFR-001`, `BFR-004` |
| Identity | `identity` | `RoleGrant` | `role_grants` | `InitialCreate` | `0006_identity_initial.sql` | Pending Manual Execution | `BFR-004`, `BFR-056` |
| Identity | `identity` | `ConsentRecord` | `consent_records` | `InitialCreate` | `0006_identity_initial.sql` | Pending Manual Execution | `BFR-003`, `BFR-049` |
| Identity | `identity` | `AuditEvent` | `audit_events` | `InitialCreate` | `0006_identity_initial.sql` | Pending Manual Execution | `BFR-050`, `BFR-088` |
| Identity | `identity` | `OtpChallenge` | `otp_challenges` | `InitialCreate` | `0006_identity_initial.sql` | Pending Manual Execution | `BFR-001`, `MOB-003` |
| Identity | `identity` | `MobileRefreshToken` | `mobile_refresh_tokens` | `InitialCreate` | `0006_identity_initial.sql` | Pending Manual Execution | `MOB-003`, `MOB-016` |
| Identity | `identity` | `StaffProfile` | `staff_profiles` | `AddMilestone1And2Updates` | `0019_identity_staff_and_governance.sql` | Pending Manual Execution | `BFR-056` |
| Identity | `identity` | `AccountRestriction` | `account_restrictions` | `AddMilestone1And2Updates` | `0019_identity_staff_and_governance.sql` | Pending Manual Execution | `BFR-069` |
| Identity | `identity` | `AccountDeletionRequest` | `account_deletion_requests` | `AddMilestone1And2Updates` | `0019_identity_staff_and_governance.sql` | Pending Manual Execution | `BFR-049` |
| Catalogue | `catalogue` | `Property` | `properties` | `InitialCreate` | `0007_catalogue_initial.sql` | Pending Manual Execution | `BFR-007`, `BFR-008` |
| Catalogue | `catalogue` | `Listing` | `listings` | `InitialCreate` + `0028` | `0007_catalogue_initial.sql`, `0028_catalogue_drafts_revisions_media.sql` | Pending Manual Execution | `BFR-009`–`013`, `MOB-004` |
| Catalogue | `catalogue` | `SavedFavorite` | `saved_favorites` | `AddMilestone1And2Updates` | `0020_catalogue_favorites_and_requirements.sql` | Pending Manual Execution | `BFR-019` |
| Catalogue | `catalogue` | `BuyerRequirement` | `buyer_requirements` | `AddMilestone1And2Updates` | `0020_catalogue_favorites_and_requirements.sql` | Pending Manual Execution | `BFR-020` |
| Catalogue | `catalogue` | `ListingRevision` | `listing_revisions` | `AddMilestone2ListingDraftsAndMedia` | `0028_catalogue_drafts_revisions_media.sql` | Pending Manual Execution | `BFR-010`, `MOB-004` |
| Catalogue | `catalogue` | `MediaAsset` | `media_assets` | `AddMilestone2ListingDraftsAndMedia` | `0028_catalogue_drafts_revisions_media.sql` | Pending Manual Execution | `BFR-011`, `MOB-007` |
| TrustAndVerification | `verification` | `BrokerRiskCase` | `broker_risk_cases` | `InitialCreate` | `0008_verification_initial.sql` | Pending Manual Execution | `BFR-065`–`073` |
| CRM | `crm` | `Lead` | `leads` | `InitialCreate` | `0009_crm_initial.sql` | Pending Manual Execution | `BFR-021`, `BFR-022` |
| CRM | `crm` | `LeadActivity` | `lead_activities` | `AddMilestone4To9Updates` | `0023_crm_activities_and_contact_grants.sql` | Pending Manual Execution | `BFR-022`, `BFR-024` |
| CRM | `crm` | `ContactReleaseGrant` | `contact_release_grants` | `AddMilestone4To9Updates` | `0023_crm_activities_and_contact_grants.sql` | Pending Manual Execution | `BFR-003`, `BFR-023` |
| Visits | `visits` | `Visit` | `visits` | `InitialCreate` | `0010_visits_initial.sql` | Pending Manual Execution | `BFR-025`, `BFR-026` |
| Visits | `visits` | `KeyCustodyRecord` | `key_custody_records` | `AddMilestone4To9Updates` | `0024_visits_key_custody.sql` | Pending Manual Execution | `BFR-026` |
| Documents | `documents` | `DocumentVersion` | `document_versions` | `InitialCreate` | `0011_documents_initial.sql` | Pending Manual Execution | `DWF-001`–`020`, `DOC-001`–`D-065` |
| Documents | `documents` | `ChecklistRequirement` | `checklist_requirements` | `AddMilestone1And2Updates` | `0022_documents_checklist_and_grants.sql` | Pending Manual Execution | `DWF-001`, `G0`–`G6` |
| Documents | `documents` | `DocumentAccessGrant` | `document_access_grants` | `AddMilestone1And2Updates` | `0022_documents_checklist_and_grants.sql` | Pending Manual Execution | `DWF-008`, `DWF-009` |
| OffersAndDeals | `deals` | `Offer` | `offers` | `InitialCreate` | `0012_offers_and_deals_initial.sql` | Pending Manual Execution | `BFR-028`, `BFR-029` |
| OffersAndDeals | `deals` | `Deal` | `deals` | `InitialCreate` + `0027` | `0012_offers_and_deals_initial.sql`, `0027_deals_participant_ownership.sql` | Pending Manual Execution | `BFR-029`–`031` |
| OffersAndDeals | `deals` | `LegalReviewCase` | `legal_review_cases` | `AddMilestone4To9Updates` | `0025_deals_legal_loans_handover_rental.sql` | Pending Manual Execution | `BFR-034`, `BFR-035` |
| OffersAndDeals | `deals` | `AgreementVersion` | `agreement_versions` | `AddMilestone4To9Updates` | `0025_deals_legal_loans_handover_rental.sql` | Pending Manual Execution | `BFR-036` |
| OffersAndDeals | `deals` | `LoanApplicationRecord` | `loan_applications` | `AddMilestone4To9Updates` | `0025_deals_legal_loans_handover_rental.sql` | Pending Manual Execution | `BFR-075`–`078` |
| OffersAndDeals | `deals` | `ExternalFundsRecord` | `external_funds_records` | `AddMilestone4To9Updates` | `0025_deals_legal_loans_handover_rental.sql` | Pending Manual Execution | `BFR-038` |
| OffersAndDeals | `deals` | `HandoverRecord` | `handover_records` | `AddMilestone4To9Updates` | `0025_deals_legal_loans_handover_rental.sql` | Pending Manual Execution | `BFR-082` |
| OffersAndDeals | `deals` | `RentalRenewalRecord` | `rental_renewals` | `AddMilestone4To9Updates` | `0025_deals_legal_loans_handover_rental.sql` | Pending Manual Execution | `BFR-083` |
| ServiceBilling | `billing` | `ServiceInvoice` | `invoices` | `InitialCreate` | `0013_billing_initial.sql` | Pending Manual Execution | `BFR-041` |
| ServiceBilling | `billing` | `ServicePlan` | `service_plans` | `AddMilestone1And2Updates` | `0021_billing_plans_quotes_mandates.sql` | Pending Manual Execution | `BFR-014` |
| ServiceBilling | `billing` | `ServiceQuote` | `service_quotes` | `AddMilestone1And2Updates` | `0021_billing_plans_quotes_mandates.sql` | Pending Manual Execution | `BFR-015` |
| ServiceBilling | `billing` | `MandateAcceptance` | `mandates` | `AddMilestone1And2Updates` | `0021_billing_plans_quotes_mandates.sql` | Pending Manual Execution | `BFR-016` |
| ServiceBilling | `billing` | `PaymentOrder` | `payment_orders` | `AddMilestone4To9Updates` | `0026_billing_orders_webhooks_refunds_credits.sql` | Pending Manual Execution | `BFR-042` |
| ServiceBilling | `billing` | `WebhookEventReceipt` | `webhook_event_receipts` | `AddMilestone4To9Updates` | `0026_billing_orders_webhooks_refunds_credits.sql` | Pending Manual Execution | `BFR-042` |
| ServiceBilling | `billing` | `RefundRecord` | `refunds` | `AddMilestone4To9Updates` | `0026_billing_orders_webhooks_refunds_credits.sql` | Pending Manual Execution | `BFR-043` |
| ServiceBilling | `billing` | `CreditNote` | `credit_notes` | `AddMilestone4To9Updates` | `0026_billing_orders_webhooks_refunds_credits.sql` | Pending Manual Execution | `BFR-043` |
| Communications | `communications` | `NotificationRecord` | `notifications` | `InitialCreate` | `0017_communications_initial.sql` | Pending Manual Execution | `BFR-044`, `MOB-011` |
| Communications | `communications` | `DevicePushToken` | `device_push_tokens` | `InitialCreate` | `0017_communications_initial.sql` | Pending Manual Execution | `MOB-011` |
| Support | `support` | `SupportTicket` | `tickets` | `InitialCreate` + `0029` | `0014_support_initial.sql`, `0029_support_ticket_assignment_resolution.sql` | Executed | `BFR-047`, `BFR-048`, `BFR-084` |
| TrustAndVerification | `verification` | `RepresentativeCapacityOverride` | `representative_capacity_overrides` | `AddOwnerConfirmAndCapacityOverrides` | `0035_verification_owner_confirm_and_overrides.sql` | Executed | `BFR-025` |
| OffersAndDeals | `deals` | `SocietyConfig` | `society_configs` | `AddSocietyConfigsAndTransferItems` | `0036_deals_society_configs_and_items.sql` | Executed | `BFR-081` |
| OffersAndDeals | `deals` | `SocietyTransferItem` | `society_transfer_items` | `AddSocietyConfigsAndTransferItems` | `0036_deals_society_configs_and_items.sql` | Executed | `BFR-081` |
| Configuration | `configuration` | `PropertyAttributeDefinition` | `property_attribute_definitions` | `AddV31PropertyAttributesAndMatchPolicy` | `0037_configuration_v31_attributes_match_policy.sql` | Executed | `SD-002` |
| Configuration | `configuration` | `MatchPolicyVersion` | `match_policy_versions` | `AddV31PropertyAttributesAndMatchPolicy` | `0037_configuration_v31_attributes_match_policy.sql` | Executed | `SD-009` |
| Catalogue | `catalogue` | `ListingAttributeValue` | `listing_attribute_values` | `AddV31SmartDiscoveryMediaShortlists` | `0038_catalogue_v31_discovery_media_shortlists.sql` | Executed | `SD-002`, `SD-003` |
| Catalogue | `catalogue` | `ListingRentalTerms` | `listing_rental_terms` | `AddV31SmartDiscoveryMediaShortlists` + `0040` | `0038_catalogue_v31_discovery_media_shortlists.sql`, `0040_catalogue_v31_extended_filters.sql` | Executed | `SD-003`, `SD-004` |
| Catalogue | `catalogue` | `SavedRequirementProfile` | `saved_requirement_profiles` | `AddV31SmartDiscoveryMediaShortlists` | `0038_catalogue_v31_discovery_media_shortlists.sql` | Executed | `SD-005` |
| Catalogue | `catalogue` | `PropertyTour` | `property_tours` | `AddV31SmartDiscoveryMediaShortlists` | `0038_catalogue_v31_discovery_media_shortlists.sql` | Executed | `SD-017` |
| Catalogue | `catalogue` | `TourScene` | `tour_scenes` | `AddV31SmartDiscoveryMediaShortlists` | `0038_catalogue_v31_discovery_media_shortlists.sql` | Executed | `SD-017`, `SD-019` |
| Catalogue | `catalogue` | `TourHotspot` | `tour_hotspots` | `AddV31SmartDiscoveryMediaShortlists` | `0038_catalogue_v31_discovery_media_shortlists.sql` | Executed | `SD-020` |
| Catalogue | `catalogue` | `SharedShortlist` | `shared_shortlists` | `AddV31SmartDiscoveryMediaShortlists` | `0038_catalogue_v31_discovery_media_shortlists.sql` | Executed | `SD-025` |
| Catalogue | `catalogue` | `SharedShortlistMember` | `shared_shortlist_members` | `AddV31SmartDiscoveryMediaShortlists` | `0038_catalogue_v31_discovery_media_shortlists.sql` | Executed | `SD-025` |
| Catalogue | `catalogue` | `SharedShortlistItem` | `shared_shortlist_items` | `AddV31SmartDiscoveryMediaShortlists` | `0038_catalogue_v31_discovery_media_shortlists.sql` | Executed | `SD-025` |
| Catalogue | `catalogue` | `SharedShortlistComment` | `shared_shortlist_comments` | `AddV31SmartDiscoveryMediaShortlists` | `0038_catalogue_v31_discovery_media_shortlists.sql` | Executed | `SD-025` |
| Catalogue | `catalogue` | `LocalityPoi` | `locality_pois` | `AddV31SmartDiscoveryMediaShortlists` | `0038_catalogue_v31_discovery_media_shortlists.sql` | Executed | `SD-022` |
| Catalogue | `catalogue` | `ListingInsightEvent` | `listing_insight_events` | `AddV31SmartDiscoveryMediaShortlists` | `0038_catalogue_v31_discovery_media_shortlists.sql` | Executed | `SD-016` |
| Communications | `communications` | `SavedSearchAlertSubscription` | `saved_search_alerts` | `AddV31SavedSearchAlerts` | `0039_communications_v31_search_alerts.sql` | Executed | `SD-015` |
| Catalogue | `catalogue` | `ImportBatch` | `import_batches` | `AddV31AdminImportBatch` | `0042_catalogue_import_batches.sql` | Executed | `BFR-059`, `UX-056` |
| Catalogue | `catalogue` | `OwnerAssistanceGrant` | `owner_assistance_grants` | `AddV32OwnerAssistanceGrants` | `0043_catalogue_v32_assistance_grants.sql` | Pending Manual Execution | `BL-005` |
| CRM | `crm` | `OwnerIntake` | `owner_intakes` | `AddV32IntakesSourcingReferrals` | `0044_crm_v32_intakes_sourcing_referrals.sql` | Pending Manual Execution | `BL-004`, `BL-006` |
| CRM | `crm` | `DemandSourcingCase` | `demand_sourcing_cases` | `AddV32IntakesSourcingReferrals` | `0044_crm_v32_intakes_sourcing_referrals.sql` | Pending Manual Execution | `BL-008`, `BL-009` |
| CRM | `crm` | `OwnerReferral` | `owner_referrals` | `AddV32IntakesSourcingReferrals` | `0044_crm_v32_intakes_sourcing_referrals.sql` | Pending Manual Execution | `BL-013` |
| Configuration | `configuration` | `OutreachCampaign` | `outreach_campaigns` | `AddV32OutreachCampaigns` | `0045_configuration_v32_outreach_campaigns.sql` | Pending Manual Execution | `BL-011`, `BL-012`, `BL-015` |
| Configuration | `configuration` | `CampaignAttributionEvent` | `campaign_attribution_events` | `AddV32OutreachCampaigns` | `0045_configuration_v32_outreach_campaigns.sql` | Pending Manual Execution | `BL-012` |
| ServiceBilling | `billing` | `OperatingCostRecord` | `operating_cost_records` | `AddV32OperatingCosts` | `0046_billing_v32_operating_costs.sql` | Pending Manual Execution | `BL-018`, `BL-020` |
| ServiceBilling | `billing` | `CommercialPromoRule` | `commercial_promo_rules` | `AddPriority3CommercialPackagesAndPromos` | `0048_billing_v32_commercial_packages_promos.sql` | Pending Manual Execution | `BL-015`, `BFR-014` |
