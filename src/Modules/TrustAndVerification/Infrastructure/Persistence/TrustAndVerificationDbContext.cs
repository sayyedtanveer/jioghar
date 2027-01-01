using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.TrustAndVerification.Domain;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Modules.TrustAndVerification.Infrastructure.Persistence;

public sealed class TrustAndVerificationDbContext(
    DbContextOptions<TrustAndVerificationDbContext> options,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider)
    : ModuleDbContextBase(options, currentUser, dateTimeProvider)
{
    public DbSet<BrokerRiskCase> BrokerRiskCases => Set<BrokerRiskCase>();
    public DbSet<IdentityVerificationCase> IdentityVerificationCases => Set<IdentityVerificationCase>();
    public DbSet<CoOwnerApproval> CoOwnerApprovals => Set<CoOwnerApproval>();
    public DbSet<RepresentativeCapacityOverride> CapacityOverrides => Set<RepresentativeCapacityOverride>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("verification");

        modelBuilder.Entity<BrokerRiskCase>(b =>
        {
            b.ToTable("broker_risk_cases");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.SubmittedByUserId).HasColumnName("submitted_by_user_id").IsRequired();
            b.Property(x => x.RiskScore).HasColumnName("risk_score").IsRequired();
            b.Property(x => x.Decision).HasColumnName("decision").IsRequired();
            b.Property(x => x.FlaggedByReviewerId).HasColumnName("flagged_by_reviewer_id");
            b.Property(x => x.AppealReviewerId).HasColumnName("appeal_reviewer_id");
            b.Property(x => x.AppealReason).HasColumnName("appeal_reason").HasMaxLength(1000);
            b.Property(x => x.DecisionNotes).HasColumnName("decision_notes").HasMaxLength(1000);
            b.Property(x => x.OwnerIndependentlyConfirmed).HasColumnName("owner_independently_confirmed");
            b.Property(x => x.ConfirmedListingVersion).HasColumnName("confirmed_listing_version");
            b.Property(x => x.OwnerConfirmedAtUtc).HasColumnName("owner_confirmed_at_utc");
            b.Property<List<string>>("_factors").HasColumnName("risk_factors").HasColumnType("text[]");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");

            b.HasIndex(x => x.Decision).HasDatabaseName("ix_broker_risk_cases_decision");
        });

        modelBuilder.Entity<IdentityVerificationCase>(b =>
        {
            b.ToTable("identity_verification_cases");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.UserId).HasColumnName("user_id").IsRequired();
            b.Property(x => x.DocumentVersionId).HasColumnName("document_version_id").IsRequired();
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.ReviewerUserId).HasColumnName("reviewer_user_id");
            b.Property(x => x.Notes).HasColumnName("notes").HasMaxLength(500);
            b.Property(x => x.ReviewedAtUtc).HasColumnName("reviewed_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => x.UserId).HasDatabaseName("ix_identity_verification_user");
        });

        modelBuilder.Entity<CoOwnerApproval>(b =>
        {
            b.ToTable("co_owner_approvals");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.CoOwnerUserId).HasColumnName("co_owner_user_id").IsRequired();
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.Notes).HasColumnName("notes").HasMaxLength(500);
            b.Property(x => x.DecidedAtUtc).HasColumnName("decided_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => new { x.ListingId, x.CoOwnerUserId }).IsUnique().HasDatabaseName("ux_co_owner_listing_user");
        });

        modelBuilder.Entity<RepresentativeCapacityOverride>(b =>
        {
            b.ToTable("representative_capacity_overrides");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.RepresentativeUserId).HasColumnName("representative_user_id").IsRequired();
            b.Property(x => x.ApprovedMaxProperties).HasColumnName("approved_max_properties").IsRequired();
            b.Property(x => x.Reason).HasColumnName("reason").HasMaxLength(500).IsRequired();
            b.Property(x => x.ApprovedByUserId).HasColumnName("approved_by_user_id").IsRequired();
            b.Property(x => x.ApprovedAtUtc).HasColumnName("approved_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => x.RepresentativeUserId).HasDatabaseName("ix_rep_capacity_override_user");
        });
    }
}
