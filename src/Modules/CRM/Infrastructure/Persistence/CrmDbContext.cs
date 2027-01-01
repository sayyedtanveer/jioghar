using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.CRM.Domain;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Modules.CRM.Infrastructure.Persistence;

public sealed class CrmDbContext(
    DbContextOptions<CrmDbContext> options,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider)
    : ModuleDbContextBase(options, currentUser, dateTimeProvider)
{
    public DbSet<Lead> Leads => Set<Lead>();
    public DbSet<LeadActivity> LeadActivities => Set<LeadActivity>();
    public DbSet<ContactReleaseGrant> ContactReleaseGrants => Set<ContactReleaseGrant>();
    public DbSet<OwnerIntake> OwnerIntakes => Set<OwnerIntake>();
    public DbSet<DemandSourcingCase> DemandSourcingCases => Set<DemandSourcingCase>();
    public DbSet<OwnerReferral> OwnerReferrals => Set<OwnerReferral>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("crm");

        modelBuilder.Entity<Lead>(b =>
        {
            b.ToTable("leads");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.BuyerUserId).HasColumnName("buyer_user_id").IsRequired();
            b.Property(x => x.AssignedRmUserId).HasColumnName("assigned_rm_user_id");
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.IntendedTimeline).HasColumnName("intended_timeline").HasMaxLength(120).IsRequired();
            b.Property(x => x.SlaDueAtUtc).HasColumnName("sla_due_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");

            b.HasIndex(x => new { x.ListingId, x.BuyerUserId }).HasDatabaseName("ix_leads_listing_buyer");
        });

        modelBuilder.Entity<LeadActivity>(b =>
        {
            b.ToTable("lead_activities");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.LeadId).HasColumnName("lead_id").IsRequired();
            b.Property(x => x.ActorUserId).HasColumnName("actor_user_id").IsRequired();
            b.Property(x => x.ActivityType).HasColumnName("activity_type").HasMaxLength(40).IsRequired();
            b.Property(x => x.Notes).HasColumnName("notes").HasMaxLength(1000).IsRequired();
            b.Property(x => x.OccurredAtUtc).HasColumnName("occurred_at_utc");
        });

        modelBuilder.Entity<ContactReleaseGrant>(b =>
        {
            b.ToTable("contact_release_grants");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.LeadId).HasColumnName("lead_id").IsRequired();
            b.Property(x => x.OwnerUserId).HasColumnName("owner_user_id").IsRequired();
            b.Property(x => x.RecipientUserId).HasColumnName("recipient_user_id").IsRequired();
            b.Property(x => x.Purpose).HasColumnName("purpose").HasMaxLength(120).IsRequired();
            b.Property(x => x.GrantedAtUtc).HasColumnName("granted_at_utc");
            b.Property(x => x.RevokedAtUtc).HasColumnName("revoked_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
        });

        modelBuilder.Entity<OwnerIntake>(b =>
        {
            b.ToTable("owner_intakes");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.OwnerUserId).HasColumnName("owner_user_id").IsRequired();
            b.Property(x => x.VerifiedContact).HasColumnName("verified_contact").HasMaxLength(120).IsRequired();
            b.Property(x => x.TransactionIntent).HasColumnName("transaction_intent").HasMaxLength(16).IsRequired();
            b.Property(x => x.Locality).HasColumnName("locality").HasMaxLength(120).IsRequired();
            b.Property(x => x.Pincode).HasColumnName("pincode").HasMaxLength(10).IsRequired();
            b.Property(x => x.Configuration).HasColumnName("configuration").HasMaxLength(40).IsRequired();
            b.Property(x => x.IndicativeAmountPaise).HasColumnName("indicative_amount_paise");
            b.Property(x => x.AssistanceRequested).HasColumnName("assistance_requested");
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.AssignedStaffUserId).HasColumnName("assigned_staff_user_id");
            b.Property(x => x.LinkedListingId).HasColumnName("linked_listing_id");
            b.Property(x => x.SourceChannel).HasColumnName("source_channel").HasMaxLength(40).IsRequired();
            b.Property(x => x.CampaignCode).HasColumnName("campaign_code").HasMaxLength(64);
            b.Property(x => x.NextAction).HasColumnName("next_action").HasMaxLength(200);
            b.Property(x => x.FollowUpAtUtc).HasColumnName("follow_up_at_utc");
            b.Property(x => x.OutcomeNotes).HasColumnName("outcome_notes").HasMaxLength(500);
            b.Property(x => x.ConsentRecorded).HasColumnName("consent_recorded");
            b.Property(x => x.IdempotencyKey).HasColumnName("idempotency_key").HasMaxLength(120).IsRequired();
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => x.IdempotencyKey).IsUnique().HasDatabaseName("ux_owner_intakes_idem");
        });

        modelBuilder.Entity<DemandSourcingCase>(b =>
        {
            b.ToTable("demand_sourcing_cases");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.CustomerUserId).HasColumnName("customer_user_id").IsRequired();
            b.Property(x => x.ProfileId).HasColumnName("profile_id");
            b.Property(x => x.TransactionIntent).HasColumnName("transaction_intent").HasMaxLength(16).IsRequired();
            b.Property(x => x.LocalitiesJson).HasColumnName("localities_json").HasColumnType("jsonb").IsRequired();
            b.Property(x => x.MinBudgetPaise).HasColumnName("min_budget_paise");
            b.Property(x => x.MaxBudgetPaise).HasColumnName("max_budget_paise");
            b.Property(x => x.Configuration).HasColumnName("configuration").HasMaxLength(40).IsRequired();
            b.Property(x => x.DesiredTiming).HasColumnName("desired_timing").HasMaxLength(60).IsRequired();
            b.Property(x => x.ContactPreference).HasColumnName("contact_preference").HasMaxLength(32).IsRequired();
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.AssignedRmUserId).HasColumnName("assigned_rm_user_id");
            b.Property(x => x.Priority).HasColumnName("priority").HasMaxLength(24).IsRequired();
            b.Property(x => x.NextFollowUpAtUtc).HasColumnName("next_follow_up_at_utc");
            b.Property(x => x.LinkedListingIdsJson).HasColumnName("linked_listing_ids_json").HasColumnType("jsonb");
            b.Property(x => x.OutcomeReason).HasColumnName("outcome_reason").HasMaxLength(400);
            b.Property(x => x.ConsentRecorded).HasColumnName("consent_recorded");
            b.Property(x => x.IdempotencyKey).HasColumnName("idempotency_key").HasMaxLength(120).IsRequired();
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => x.IdempotencyKey).IsUnique().HasDatabaseName("ux_demand_sourcing_idem");
        });

        modelBuilder.Entity<OwnerReferral>(b =>
        {
            b.ToTable("owner_referrals");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ReferrerUserId).HasColumnName("referrer_user_id").IsRequired();
            b.Property(x => x.ReferralCode).HasColumnName("referral_code").HasMaxLength(40).IsRequired();
            b.Property(x => x.ReferredContact).HasColumnName("referred_contact").HasMaxLength(120);
            b.Property(x => x.ReferredOwnerUserId).HasColumnName("referred_owner_user_id");
            b.Property(x => x.LinkedIntakeId).HasColumnName("linked_intake_id");
            b.Property(x => x.LinkedListingId).HasColumnName("linked_listing_id");
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.RewardApprovedByUserId).HasColumnName("reward_approved_by_user_id");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => x.ReferralCode).IsUnique().HasDatabaseName("ux_owner_referrals_code");
        });
    }
}
