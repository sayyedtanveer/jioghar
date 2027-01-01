using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.OffersAndDeals.Domain;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence;

public sealed class OffersAndDealsDbContext(
    DbContextOptions<OffersAndDealsDbContext> options,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider)
    : ModuleDbContextBase(options, currentUser, dateTimeProvider)
{
    public DbSet<Offer> Offers => Set<Offer>();
    public DbSet<Deal> Deals => Set<Deal>();
    public DbSet<LegalReviewCase> LegalReviewCases => Set<LegalReviewCase>();
    public DbSet<AgreementVersion> AgreementVersions => Set<AgreementVersion>();
    public DbSet<LoanApplicationRecord> LoanApplications => Set<LoanApplicationRecord>();
    public DbSet<ExternalFundsRecord> ExternalFundsRecords => Set<ExternalFundsRecord>();
    public DbSet<HandoverRecord> HandoverRecords => Set<HandoverRecord>();
    public DbSet<RentalRenewalRecord> RentalRenewals => Set<RentalRenewalRecord>();
    public DbSet<SocietyTransferItem> SocietyTransferItems => Set<SocietyTransferItem>();
    public DbSet<SocietyConfig> SocietyConfigs => Set<SocietyConfig>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("deals");

        modelBuilder.Entity<Offer>(b =>
        {
            b.ToTable("offers");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.PropertyId).HasColumnName("property_id").IsRequired();
            b.Property(x => x.BuyerUserId).HasColumnName("buyer_user_id").IsRequired();
            b.Property(x => x.RevisionNumber).HasColumnName("revision_number");
            b.Property(x => x.ExpiresAtUtc).HasColumnName("expires_at_utc");
            b.Property(x => x.NonFinalTermsAcknowledged).HasColumnName("non_final_terms_acknowledged");
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");

            b.OwnsOne(x => x.ProposedAmount, m =>
            {
                m.Property(p => p.Paise).HasColumnName("proposed_amount_paise");
                m.Property(p => p.Currency).HasColumnName("proposed_amount_currency").HasMaxLength(3);
            });
        });

        modelBuilder.Entity<Deal>(b =>
        {
            b.ToTable("deals");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.CaseReference).HasColumnName("case_reference").HasMaxLength(32).IsRequired();
            b.Property(x => x.PropertyId).HasColumnName("property_id").IsRequired();
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.AcceptedOfferId).HasColumnName("accepted_offer_id").IsRequired();
            b.Property(x => x.BuyerUserId).HasColumnName("buyer_user_id").IsRequired();
            b.Property(x => x.OwnerUserId).HasColumnName("owner_user_id").IsRequired();
            b.Property(x => x.Stage).HasColumnName("stage").IsRequired();
            b.Property(x => x.SocietyTransferCompletedOrAcknowledged).HasColumnName("society_transfer_ready");
            b.Property(x => x.HandoverChecklistSigned).HasColumnName("handover_checklist_signed");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");

            b.OwnsOne(x => x.AgreedAmount, m =>
            {
                m.Property(p => p.Paise).HasColumnName("agreed_amount_paise");
                m.Property(p => p.Currency).HasColumnName("agreed_amount_currency").HasMaxLength(3);
            });

            // At most one exclusive active deal per property unit (BRD Section G.5)
            b.HasIndex(x => x.PropertyId)
                .IsUnique()
                .HasFilter("stage <> 8")
                .HasDatabaseName("ux_deals_active_exclusive_property");
        });

        modelBuilder.Entity<LegalReviewCase>(b =>
        {
            b.ToTable("legal_review_cases");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.DealId).HasColumnName("deal_id").IsRequired();
            b.Property(x => x.AssignedAdvocateUserId).HasColumnName("assigned_advocate_user_id").IsRequired();
            b.Property(x => x.Conclusion).HasColumnName("conclusion").IsRequired();
            b.Property(x => x.FindingsSummary).HasColumnName("findings_summary").HasMaxLength(2000).IsRequired();
            b.Property(x => x.ReviewedAtUtc).HasColumnName("reviewed_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
        });

        modelBuilder.Entity<AgreementVersion>(b =>
        {
            b.ToTable("agreement_versions");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.DealId).HasColumnName("deal_id").IsRequired();
            b.Property(x => x.RevisionNumber).HasColumnName("revision_number");
            b.Property(x => x.TemplateCode).HasColumnName("template_code").HasMaxLength(40).IsRequired();
            b.Property(x => x.OwnerApproved).HasColumnName("owner_approved");
            b.Property(x => x.CounterpartyApproved).HasColumnName("counterparty_approved");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
        });

        modelBuilder.Entity<LoanApplicationRecord>(b =>
        {
            b.ToTable("loan_applications");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.DealId).HasColumnName("deal_id").IsRequired();
            b.Property(x => x.BuyerUserId).HasColumnName("buyer_user_id").IsRequired();
            b.Property(x => x.LenderId).HasColumnName("lender_id").HasMaxLength(40).IsRequired();
            b.Property(x => x.ReferralDisclosureAccepted).HasColumnName("referral_disclosure_accepted");
            b.Property(x => x.Status).HasColumnName("status").HasMaxLength(40).IsRequired();
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.OwnsOne(x => x.RequestedAmount, m =>
            {
                m.Property(p => p.Paise).HasColumnName("requested_amount_paise");
                m.Property(p => p.Currency).HasColumnName("requested_amount_currency").HasMaxLength(3);
            });
        });

        modelBuilder.Entity<ExternalFundsRecord>(b =>
        {
            b.ToTable("external_funds_records");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.DealId).HasColumnName("deal_id").IsRequired();
            b.Property(x => x.MilestoneKind).HasColumnName("milestone_kind").HasMaxLength(40).IsRequired();
            b.Property(x => x.MaskedBankReference).HasColumnName("masked_bank_reference").HasMaxLength(80).IsRequired();
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.OwnsOne(x => x.Amount, m =>
            {
                m.Property(p => p.Paise).HasColumnName("amount_paise");
                m.Property(p => p.Currency).HasColumnName("amount_currency").HasMaxLength(3);
            });
        });

        modelBuilder.Entity<HandoverRecord>(b =>
        {
            b.ToTable("handover_records");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.DealId).HasColumnName("deal_id").IsRequired();
            b.Property(x => x.PossessionDate).HasColumnName("possession_date");
            b.Property(x => x.MeterReadingsJson).HasColumnName("meter_readings_json").HasColumnType("jsonb").IsRequired();
            b.Property(x => x.InventoryJson).HasColumnName("inventory_json").HasColumnType("jsonb").IsRequired();
            b.Property(x => x.OwnerAcknowledged).HasColumnName("owner_acknowledged");
            b.Property(x => x.CounterpartyAcknowledged).HasColumnName("counterparty_acknowledged");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
        });

        modelBuilder.Entity<RentalRenewalRecord>(b =>
        {
            b.ToTable("rental_renewals");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.OriginalDealId).HasColumnName("original_deal_id").IsRequired();
            b.Property(x => x.RenewalSequence).HasColumnName("renewal_sequence");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.OwnsOne(x => x.NewMonthlyRent, m =>
            {
                m.Property(p => p.Paise).HasColumnName("new_monthly_rent_paise");
                m.Property(p => p.Currency).HasColumnName("new_monthly_rent_currency").HasMaxLength(3);
            });
            b.OwnsOne(x => x.NewTerm, d =>
            {
                d.Property(p => p.Start).HasColumnName("term_start");
                d.Property(p => p.End).HasColumnName("term_end");
            });
        });

        modelBuilder.Entity<SocietyTransferItem>(b =>
        {
            b.ToTable("society_transfer_items");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
            b.Property(x => x.DealId).HasColumnName("deal_id").IsRequired();
            b.Property(x => x.DocumentCode).HasColumnName("document_code").HasMaxLength(16).IsRequired();
            b.Property(x => x.Title).HasColumnName("title").HasMaxLength(200).IsRequired();
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.RejectionReason).HasColumnName("rejection_reason").HasMaxLength(500);
            b.HasIndex(x => x.DealId).HasDatabaseName("ix_society_transfer_items_deal");
        });

        modelBuilder.Entity<SocietyConfig>(b =>
        {
            b.ToTable("society_configs");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
            b.Property(x => x.SocietyCode).HasColumnName("society_code").HasMaxLength(64).IsRequired();
            b.Property(x => x.SocietyName).HasColumnName("society_name").HasMaxLength(200).IsRequired();
            b.Property(x => x.TransferFeePaise).HasColumnName("transfer_fee_paise");
            b.Property(x => x.TimelineDays).HasColumnName("timeline_days");
            b.Property(x => x.RequirementsJson).HasColumnName("requirements_json").HasColumnType("jsonb").IsRequired();
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => x.SocietyCode).IsUnique().HasDatabaseName("ux_society_configs_code");
        });
    }
}
