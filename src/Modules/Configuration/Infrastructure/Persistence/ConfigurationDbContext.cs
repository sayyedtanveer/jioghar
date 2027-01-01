using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.Configuration.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace JioGhar.Modules.Configuration.Infrastructure.Persistence;

public sealed class ConfigurationDbContext(
    DbContextOptions<ConfigurationDbContext> options,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider)
    : ModuleDbContextBase(options, currentUser, dateTimeProvider)
{
    public DbSet<ServiceZone> ServiceZones => Set<ServiceZone>();
    public DbSet<CompanyComplianceItem> CompanyComplianceItems => Set<CompanyComplianceItem>();
    public DbSet<MasterLookupItem> MasterLookups => Set<MasterLookupItem>();
    public DbSet<PropertyAttributeDefinition> PropertyAttributeDefinitions => Set<PropertyAttributeDefinition>();
    public DbSet<MatchPolicyVersion> MatchPolicyVersions => Set<MatchPolicyVersion>();
    public DbSet<OutreachCampaign> OutreachCampaigns => Set<OutreachCampaign>();
    public DbSet<CampaignAttributionEvent> CampaignAttributionEvents => Set<CampaignAttributionEvent>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("configuration");
        modelBuilder.ApplyConfiguration(new ServiceZoneConfiguration());
        modelBuilder.ApplyConfiguration(new CompanyComplianceItemConfiguration());
        modelBuilder.ApplyConfiguration(new MasterLookupItemConfiguration());
        modelBuilder.ApplyConfiguration(new PropertyAttributeDefinitionConfiguration());
        modelBuilder.ApplyConfiguration(new MatchPolicyVersionConfiguration());
        modelBuilder.ApplyConfiguration(new OutreachCampaignConfiguration());
        modelBuilder.ApplyConfiguration(new CampaignAttributionEventConfiguration());
    }
}

internal sealed class ServiceZoneConfiguration : IEntityTypeConfiguration<ServiceZone>
{
    public void Configure(EntityTypeBuilder<ServiceZone> builder)
    {
        builder.ToTable("service_zones");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).HasColumnName("id");
        builder.Property(x => x.Code).HasColumnName("code").HasMaxLength(32).IsRequired();
        builder.Property(x => x.Name).HasColumnName("name").HasMaxLength(120).IsRequired();
        builder.Property(x => x.City).HasColumnName("city").HasMaxLength(80).IsRequired();
        builder.Property(x => x.IsEnabled).HasColumnName("is_enabled").IsRequired();
        builder.Property(x => x.OpenHourIst).HasColumnName("open_hour_ist").IsRequired();
        builder.Property(x => x.CloseHourIst).HasColumnName("close_hour_ist").IsRequired();
        builder.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
        builder.Property(x => x.CreatedAt).HasColumnName("created_at");
        builder.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        builder.Property(x => x.CreatedBy).HasColumnName("created_by");
        builder.Property(x => x.UpdatedBy).HasColumnName("updated_by");

        builder.Property<List<string>>("_pincodes")
            .HasColumnName("pincodes")
            .HasColumnType("text[]");

        builder.HasIndex(x => x.Code).IsUnique().HasDatabaseName("ux_service_zones_code");
    }
}

internal sealed class CompanyComplianceItemConfiguration : IEntityTypeConfiguration<CompanyComplianceItem>
{
    public void Configure(EntityTypeBuilder<CompanyComplianceItem> builder)
    {
        builder.ToTable("company_compliance_items");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).HasColumnName("id");
        builder.Property(x => x.Kind).HasColumnName("kind").IsRequired();
        builder.Property(x => x.LegalEntityName).HasColumnName("legal_entity_name").HasMaxLength(200).IsRequired();
        builder.Property(x => x.RegistrationNumber).HasColumnName("registration_number").HasMaxLength(80);
        builder.Property(x => x.PermittedGeography).HasColumnName("permitted_geography").HasMaxLength(120).IsRequired();
        builder.Property(x => x.EvidenceReference).HasColumnName("evidence_reference").HasMaxLength(250);
        builder.Property(x => x.EffectiveFrom).HasColumnName("effective_from");
        builder.Property(x => x.ExpiresOn).HasColumnName("expires_on");
        builder.Property(x => x.IsMandatoryForPaidTransactions).HasColumnName("is_mandatory_for_paid_transactions").IsRequired();
        builder.Property(x => x.Status).HasColumnName("status").IsRequired();
        builder.Property(x => x.VerifiedByUserId).HasColumnName("verified_by_user_id");
        builder.Property(x => x.VerifiedAtUtc).HasColumnName("verified_at_utc");
        builder.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
        builder.Property(x => x.CreatedAt).HasColumnName("created_at");
        builder.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        builder.Property(x => x.CreatedBy).HasColumnName("created_by");
        builder.Property(x => x.UpdatedBy).HasColumnName("updated_by");
    }
}

internal sealed class MasterLookupItemConfiguration : IEntityTypeConfiguration<MasterLookupItem>
{
    public void Configure(EntityTypeBuilder<MasterLookupItem> builder)
    {
        builder.ToTable("master_lookups");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).HasColumnName("id");
        builder.Property(x => x.Category).HasColumnName("category").IsRequired();
        builder.Property(x => x.Code).HasColumnName("code").HasMaxLength(64).IsRequired();
        builder.Property(x => x.DisplayName).HasColumnName("display_name").HasMaxLength(160).IsRequired();
        builder.Property(x => x.MetadataJson).HasColumnName("metadata_json").HasColumnType("jsonb").IsRequired();
        builder.Property(x => x.EffectiveFrom).HasColumnName("effective_from");
        builder.Property(x => x.IsActive).HasColumnName("is_active");
        builder.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
        builder.Property(x => x.CreatedAt).HasColumnName("created_at");
        builder.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        builder.Property(x => x.CreatedBy).HasColumnName("created_by");
        builder.Property(x => x.UpdatedBy).HasColumnName("updated_by");

        builder.HasIndex(x => new { x.Category, x.Code }).IsUnique().HasDatabaseName("ux_master_lookups_cat_code");
    }
}

internal sealed class PropertyAttributeDefinitionConfiguration : IEntityTypeConfiguration<PropertyAttributeDefinition>
{
    public void Configure(EntityTypeBuilder<PropertyAttributeDefinition> builder)
    {
        builder.ToTable("property_attribute_definitions");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).HasColumnName("id");
        builder.Property(x => x.AttributeKey).HasColumnName("attribute_key").HasMaxLength(80).IsRequired();
        builder.Property(x => x.DefinitionVersion).HasColumnName("definition_version").IsRequired();
        builder.Property(x => x.DisplayName).HasColumnName("display_name").HasMaxLength(160).IsRequired();
        builder.Property(x => x.Description).HasColumnName("description").HasMaxLength(500);
        builder.Property(x => x.HelpText).HasColumnName("help_text").HasMaxLength(300);
        builder.Property(x => x.Category).HasColumnName("category").HasMaxLength(64).IsRequired();
        builder.Property(x => x.DataType).HasColumnName("data_type").IsRequired();
        builder.Property(x => x.Unit).HasColumnName("unit").HasMaxLength(32);
        builder.Property(x => x.ApplicableIntentsJson).HasColumnName("applicable_intents_json").HasColumnType("jsonb").IsRequired();
        builder.Property(x => x.ApplicablePropertyTypesJson).HasColumnName("applicable_property_types_json").HasColumnType("jsonb").IsRequired();
        builder.Property(x => x.ApplicableZonesJson).HasColumnName("applicable_zones_json").HasColumnType("jsonb").IsRequired();
        builder.Property(x => x.AllowedOptionsJson).HasColumnName("allowed_options_json").HasColumnType("jsonb").IsRequired();
        builder.Property(x => x.ConditionalRuleJson).HasColumnName("conditional_rule_json").HasColumnType("jsonb");
        builder.Property(x => x.IsMandatory).HasColumnName("is_mandatory");
        builder.Property(x => x.IsSearchable).HasColumnName("is_searchable");
        builder.Property(x => x.IsFacetable).HasColumnName("is_facetable");
        builder.Property(x => x.IsPublic).HasColumnName("is_public");
        builder.Property(x => x.DisplayOrder).HasColumnName("display_order");
        builder.Property(x => x.IsMatchEligible).HasColumnName("is_match_eligible");
        builder.Property(x => x.MatchWeight).HasColumnName("match_weight");
        builder.Property(x => x.MinNumericValue).HasColumnName("min_numeric_value").HasPrecision(18, 4);
        builder.Property(x => x.MaxNumericValue).HasColumnName("max_numeric_value").HasPrecision(18, 4);
        builder.Property(x => x.RequiresVerifiedEvidence).HasColumnName("requires_verified_evidence");
        builder.Property(x => x.EffectiveFromUtc).HasColumnName("effective_from_utc");
        builder.Property(x => x.EffectiveToUtc).HasColumnName("effective_to_utc");
        builder.Property(x => x.Status).HasColumnName("status").IsRequired();
        builder.Property(x => x.CreatedByUserId).HasColumnName("created_by_user_id");
        builder.Property(x => x.ReviewedByUserId).HasColumnName("reviewed_by_user_id");
        builder.Property(x => x.ReviewedAtUtc).HasColumnName("reviewed_at_utc");
        builder.Property(x => x.ReviewNotes).HasColumnName("review_notes").HasMaxLength(400);
        builder.Property(x => x.TranslationsJson).HasColumnName("translations_json").HasColumnType("jsonb").HasDefaultValue("{}");
        builder.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
        builder.Property(x => x.CreatedAt).HasColumnName("created_at");
        builder.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        builder.Property(x => x.CreatedBy).HasColumnName("created_by");
        builder.Property(x => x.UpdatedBy).HasColumnName("updated_by");

        builder.HasIndex(x => new { x.AttributeKey, x.DefinitionVersion }).IsUnique().HasDatabaseName("ux_prop_attr_key_ver");
        builder.HasIndex(x => new { x.Status, x.IsPublic, x.DisplayOrder }).HasDatabaseName("ix_prop_attr_pub_order");
    }
}

internal sealed class MatchPolicyVersionConfiguration : IEntityTypeConfiguration<MatchPolicyVersion>
{
    public void Configure(EntityTypeBuilder<MatchPolicyVersion> builder)
    {
        builder.ToTable("match_policy_versions");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).HasColumnName("id");
        builder.Property(x => x.PolicyCode).HasColumnName("policy_code").HasMaxLength(64).IsRequired();
        builder.Property(x => x.PolicyVersion).HasColumnName("policy_version").IsRequired();
        builder.Property(x => x.MinCoveragePercent).HasColumnName("min_coverage_percent").IsRequired();
        builder.Property(x => x.WeightsJson).HasColumnName("weights_json").HasColumnType("jsonb").IsRequired();
        builder.Property(x => x.IsActive).HasColumnName("is_active").IsRequired();
        builder.Property(x => x.PublishedAtUtc).HasColumnName("published_at_utc").IsRequired();
        builder.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
        builder.Property(x => x.CreatedAt).HasColumnName("created_at");
        builder.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        builder.Property(x => x.CreatedBy).HasColumnName("created_by");
        builder.Property(x => x.UpdatedBy).HasColumnName("updated_by");

        builder.HasIndex(x => new { x.PolicyCode, x.PolicyVersion }).IsUnique().HasDatabaseName("ux_match_policy_code_ver");
    }
}

internal sealed class OutreachCampaignConfiguration : IEntityTypeConfiguration<OutreachCampaign>
{
    public void Configure(EntityTypeBuilder<OutreachCampaign> builder)
    {
        builder.ToTable("outreach_campaigns");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).HasColumnName("id");
        builder.Property(x => x.CampaignCode).HasColumnName("campaign_code").HasMaxLength(64).IsRequired();
        builder.Property(x => x.SocietyName).HasColumnName("society_name").HasMaxLength(160).IsRequired();
        builder.Property(x => x.ServiceZoneCode).HasColumnName("service_zone_code").HasMaxLength(32).IsRequired();
        builder.Property(x => x.PermissionEvidenceRef).HasColumnName("permission_evidence_ref").HasMaxLength(200).IsRequired();
        builder.Property(x => x.Channel).HasColumnName("channel").HasMaxLength(32).IsRequired();
        builder.Property(x => x.LandingRoute).HasColumnName("landing_route").HasMaxLength(160).IsRequired();
        builder.Property(x => x.PromotionQuota).HasColumnName("promotion_quota");
        builder.Property(x => x.ClaimsCount).HasColumnName("claims_count");
        builder.Property(x => x.BudgetPaise).HasColumnName("budget_paise");
        builder.Property(x => x.EffectiveFromUtc).HasColumnName("effective_from_utc");
        builder.Property(x => x.EffectiveToUtc).HasColumnName("effective_to_utc");
        builder.Property(x => x.Status).HasColumnName("status").IsRequired();
        builder.Property(x => x.CreatedByUserId).HasColumnName("created_by_user_id");
        builder.Property(x => x.ApprovedByUserId).HasColumnName("approved_by_user_id");
        builder.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
        builder.Property(x => x.CreatedAt).HasColumnName("created_at");
        builder.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        builder.Property(x => x.CreatedBy).HasColumnName("created_by");
        builder.Property(x => x.UpdatedBy).HasColumnName("updated_by");
        builder.HasIndex(x => x.CampaignCode).IsUnique().HasDatabaseName("ux_outreach_campaigns_code");
    }
}

internal sealed class CampaignAttributionEventConfiguration : IEntityTypeConfiguration<CampaignAttributionEvent>
{
    public void Configure(EntityTypeBuilder<CampaignAttributionEvent> builder)
    {
        builder.ToTable("campaign_attribution_events");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).HasColumnName("id");
        builder.Property(x => x.CampaignCode).HasColumnName("campaign_code").HasMaxLength(64).IsRequired();
        builder.Property(x => x.TouchType).HasColumnName("touch_type").HasMaxLength(24).IsRequired();
        builder.Property(x => x.Channel).HasColumnName("channel").HasMaxLength(32).IsRequired();
        builder.Property(x => x.ActorKey).HasColumnName("actor_key").HasMaxLength(120).IsRequired();
        builder.Property(x => x.DedupeKey).HasColumnName("dedupe_key").HasMaxLength(160).IsRequired();
        builder.Property(x => x.OccurredAtUtc).HasColumnName("occurred_at_utc");
        builder.HasIndex(x => x.DedupeKey).IsUnique().HasDatabaseName("ux_campaign_attr_dedupe");
    }
}
