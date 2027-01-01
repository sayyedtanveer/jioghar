using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.ServiceBilling.Domain;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Modules.ServiceBilling.Infrastructure.Persistence;

public sealed class ServiceBillingDbContext(
    DbContextOptions<ServiceBillingDbContext> options,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider)
    : ModuleDbContextBase(options, currentUser, dateTimeProvider)
{
    public DbSet<ServiceInvoice> Invoices => Set<ServiceInvoice>();
    public DbSet<ServicePlan> Plans => Set<ServicePlan>();
    public DbSet<ServiceQuote> Quotes => Set<ServiceQuote>();
    public DbSet<MandateAcceptance> Mandates => Set<MandateAcceptance>();
    public DbSet<PaymentOrder> PaymentOrders => Set<PaymentOrder>();
    public DbSet<WebhookEventReceipt> WebhookReceipts => Set<WebhookEventReceipt>();
    public DbSet<RefundRecord> Refunds => Set<RefundRecord>();
    public DbSet<CreditNote> CreditNotes => Set<CreditNote>();
    public DbSet<OperatingCostRecord> OperatingCosts => Set<OperatingCostRecord>();
    public DbSet<CommercialPromoRule> PromoRules => Set<CommercialPromoRule>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("billing");

        modelBuilder.Entity<ServiceInvoice>(b =>
        {
            b.ToTable("invoices");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.InvoiceNumber).HasColumnName("invoice_number").HasMaxLength(40).IsRequired();
            b.Property(x => x.DealId).HasColumnName("deal_id").IsRequired();
            b.Property(x => x.PayerUserId).HasColumnName("payer_user_id").IsRequired();
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.IssuedAtUtc).HasColumnName("issued_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");

            b.OwnsOne(x => x.BaseFee, m =>
            {
                m.Property(p => p.Paise).HasColumnName("base_fee_paise");
                m.Property(p => p.Currency).HasColumnName("base_fee_currency").HasMaxLength(3);
            });
            b.OwnsOne(x => x.TaxAmount, m =>
            {
                m.Property(p => p.Paise).HasColumnName("tax_amount_paise");
                m.Property(p => p.Currency).HasColumnName("tax_amount_currency").HasMaxLength(3);
            });
            b.OwnsOne(x => x.TotalAmount, m =>
            {
                m.Property(p => p.Paise).HasColumnName("total_amount_paise");
                m.Property(p => p.Currency).HasColumnName("total_amount_currency").HasMaxLength(3);
            });

            b.HasIndex(x => x.InvoiceNumber).IsUnique().HasDatabaseName("ux_billing_invoices_number");
        });

        modelBuilder.Entity<ServicePlan>(b =>
        {
            b.ToTable("service_plans");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.Code).HasColumnName("code").HasMaxLength(32).IsRequired();
            b.Property(x => x.Name).HasColumnName("name").HasMaxLength(120).IsRequired();
            b.Property(x => x.TransactionType).HasColumnName("transaction_type").HasMaxLength(16).IsRequired();
            b.Property(x => x.PayerRole).HasColumnName("payer_role").HasMaxLength(32).IsRequired();
            b.Property(x => x.TaxRatePercent).HasColumnName("tax_rate_percent").HasPrecision(9, 4);
            b.Property(x => x.FeeTriggerMilestone).HasColumnName("fee_trigger_milestone").HasMaxLength(80).IsRequired();
            b.Property(x => x.IsApprovedForProduction).HasColumnName("is_approved_for_production");
            b.Property(x => x.IsFreeTier).HasColumnName("is_free_tier").HasDefaultValue(false);
            b.Property(x => x.VisitAllowance).HasColumnName("visit_allowance").HasDefaultValue(0);
            b.Property(x => x.EntitlementsJson).HasColumnName("entitlements_json").HasColumnType("jsonb").HasDefaultValue("[]");
            b.Property(x => x.AdditionalChargesJson).HasColumnName("additional_charges_json").HasColumnType("jsonb").HasDefaultValue("[]");
            b.Property(x => x.CancellationPolicy).HasColumnName("cancellation_policy").HasMaxLength(400);
            b.Property(x => x.RefundPolicy).HasColumnName("refund_policy").HasMaxLength(400);
            b.Property(x => x.EffectiveFromUtc).HasColumnName("effective_from_utc");
            b.Property(x => x.EffectiveToUtc).HasColumnName("effective_to_utc");
            b.Property(x => x.IsRetired).HasColumnName("is_retired").HasDefaultValue(false);
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.OwnsOne(x => x.BaseFee, m =>
            {
                m.Property(p => p.Paise).HasColumnName("base_fee_paise");
                m.Property(p => p.Currency).HasColumnName("base_fee_currency").HasMaxLength(3);
            });
            b.HasIndex(x => x.Code).IsUnique().HasDatabaseName("ux_billing_service_plans_code");
        });

        modelBuilder.Entity<ServiceQuote>(b =>
        {
            b.ToTable("service_quotes");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.PlanId).HasColumnName("plan_id").IsRequired();
            b.Property(x => x.OwnerUserId).HasColumnName("owner_user_id").IsRequired();
            b.Property(x => x.PayerDisclosure).HasColumnName("payer_disclosure").HasMaxLength(300).IsRequired();
            b.Property(x => x.ExpiresAtUtc).HasColumnName("expires_at_utc");
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.AcceptedAtUtc).HasColumnName("accepted_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.OwnsOne(x => x.BaseFeeSnapshot, m =>
            {
                m.Property(p => p.Paise).HasColumnName("base_fee_paise");
                m.Property(p => p.Currency).HasColumnName("base_fee_currency").HasMaxLength(3);
            });
            b.OwnsOne(x => x.TaxSnapshot, m =>
            {
                m.Property(p => p.Paise).HasColumnName("tax_paise");
                m.Property(p => p.Currency).HasColumnName("tax_currency").HasMaxLength(3);
            });
        });

        modelBuilder.Entity<MandateAcceptance>(b =>
        {
            b.ToTable("mandates");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.QuoteId).HasColumnName("quote_id").IsRequired();
            b.Property(x => x.AcceptedByUserId).HasColumnName("accepted_by_user_id").IsRequired();
            b.Property(x => x.IsExclusive).HasColumnName("is_exclusive");
            b.Property(x => x.ValidUntil).HasColumnName("valid_until");
            b.Property(x => x.AcceptedAtUtc).HasColumnName("accepted_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
        });

        modelBuilder.Entity<PaymentOrder>(b =>
        {
            b.ToTable("payment_orders");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.InvoiceId).HasColumnName("invoice_id").IsRequired();
            b.Property(x => x.ProviderName).HasColumnName("provider_name").HasMaxLength(32).IsRequired();
            b.Property(x => x.ProviderOrderId).HasColumnName("provider_order_id").HasMaxLength(80).IsRequired();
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
            b.HasIndex(x => x.ProviderOrderId).IsUnique().HasDatabaseName("ux_billing_payment_orders_provider_id");
        });

        modelBuilder.Entity<WebhookEventReceipt>(b =>
        {
            b.ToTable("webhook_event_receipts");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ProviderEventId).HasColumnName("provider_event_id").HasMaxLength(120).IsRequired();
            b.Property(x => x.EventType).HasColumnName("event_type").HasMaxLength(80).IsRequired();
            b.Property(x => x.ReceivedAtUtc).HasColumnName("received_at_utc");
            b.HasIndex(x => x.ProviderEventId).IsUnique().HasDatabaseName("ux_billing_webhook_provider_event_id");
        });

        modelBuilder.Entity<RefundRecord>(b =>
        {
            b.ToTable("refunds");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.InvoiceId).HasColumnName("invoice_id").IsRequired();
            b.Property(x => x.Reason).HasColumnName("reason").HasMaxLength(500).IsRequired();
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.ApprovedByUserId).HasColumnName("approved_by_user_id");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.OwnsOne(x => x.RefundAmount, m =>
            {
                m.Property(p => p.Paise).HasColumnName("refund_amount_paise");
                m.Property(p => p.Currency).HasColumnName("refund_amount_currency").HasMaxLength(3);
            });
        });

        modelBuilder.Entity<CreditNote>(b =>
        {
            b.ToTable("credit_notes");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.CreditNoteNumber).HasColumnName("credit_note_number").HasMaxLength(40).IsRequired();
            b.Property(x => x.InvoiceId).HasColumnName("invoice_id").IsRequired();
            b.Property(x => x.Reason).HasColumnName("reason").HasMaxLength(500).IsRequired();
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.OwnsOne(x => x.CreditAmount, m =>
            {
                m.Property(p => p.Paise).HasColumnName("credit_amount_paise");
                m.Property(p => p.Currency).HasColumnName("credit_amount_currency").HasMaxLength(3);
            });
            b.HasIndex(x => x.CreditNoteNumber).IsUnique().HasDatabaseName("ux_billing_credit_notes_number");
        });

        modelBuilder.Entity<OperatingCostRecord>(b =>
        {
            b.ToTable("operating_cost_records");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.CaseId).HasColumnName("case_id");
            b.Property(x => x.CampaignCode).HasColumnName("campaign_code").HasMaxLength(64);
            b.Property(x => x.Category).HasColumnName("category").HasMaxLength(40).IsRequired();
            b.Property(x => x.IsVariableCost).HasColumnName("is_variable_cost");
            b.Property(x => x.AmountPaise).HasColumnName("amount_paise");
            b.Property(x => x.Currency).HasColumnName("currency").HasMaxLength(3).IsRequired();
            b.Property(x => x.AllocationBasis).HasColumnName("allocation_basis").HasMaxLength(80).IsRequired();
            b.Property(x => x.Description).HasColumnName("description").HasMaxLength(300).IsRequired();
            b.Property(x => x.IncurredDate).HasColumnName("incurred_date");
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.RecordedByUserId).HasColumnName("recorded_by_user_id");
            b.Property(x => x.ApprovedByUserId).HasColumnName("approved_by_user_id");
            b.Property(x => x.CorrectionReason).HasColumnName("correction_reason").HasMaxLength(300);
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => x.IncurredDate).HasDatabaseName("ix_operating_costs_date");
        });

        modelBuilder.Entity<CommercialPromoRule>(b =>
        {
            b.ToTable("commercial_promo_rules");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.PromoCode).HasColumnName("promo_code").HasMaxLength(40).IsRequired();
            b.Property(x => x.Description).HasColumnName("description").HasMaxLength(240).IsRequired();
            b.Property(x => x.DiscountPercent).HasColumnName("discount_percent").HasPrecision(6, 2);
            b.Property(x => x.MaxDiscountPaise).HasColumnName("max_discount_paise");
            b.Property(x => x.UsageQuota).HasColumnName("usage_quota");
            b.Property(x => x.UsedCount).HasColumnName("used_count");
            b.Property(x => x.EffectiveFromUtc).HasColumnName("effective_from_utc");
            b.Property(x => x.EffectiveToUtc).HasColumnName("effective_to_utc");
            b.Property(x => x.IsActive).HasColumnName("is_active");
            b.Property(x => x.CreatedByUserId).HasColumnName("created_by_user_id");
            b.Property(x => x.ApprovedByUserId).HasColumnName("approved_by_user_id");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => x.PromoCode).IsUnique().HasDatabaseName("ux_commercial_promo_code");
        });
    }
}
