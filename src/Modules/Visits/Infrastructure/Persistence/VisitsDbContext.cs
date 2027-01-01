using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.Visits.Domain;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Modules.Visits.Infrastructure.Persistence;

public sealed class VisitsDbContext(
    DbContextOptions<VisitsDbContext> options,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider)
    : ModuleDbContextBase(options, currentUser, dateTimeProvider)
{
    public DbSet<Visit> Visits => Set<Visit>();
    public DbSet<KeyCustodyRecord> KeyCustodyRecords => Set<KeyCustodyRecord>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("visits");

        modelBuilder.Entity<Visit>(b =>
        {
            b.ToTable("visits");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.PropertyId).HasColumnName("property_id").IsRequired();
            b.Property(x => x.BuyerUserId).HasColumnName("buyer_user_id").IsRequired();
            b.Property(x => x.AssignedFieldExecUserId).HasColumnName("assigned_field_exec_user_id");
            b.Property(x => x.SlotStartUtc).HasColumnName("slot_start_utc");
            b.Property(x => x.SlotEndUtc).HasColumnName("slot_end_utc");
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.KeyIssued).HasColumnName("key_issued");
            b.Property(x => x.KeyReturned).HasColumnName("key_returned");
            b.Property(x => x.OutcomeNotes).HasColumnName("outcome_notes").HasMaxLength(1000);
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");

            b.HasIndex(x => new { x.PropertyId, x.SlotStartUtc, x.SlotEndUtc }).HasDatabaseName("ix_visits_property_slot");
        });

        modelBuilder.Entity<KeyCustodyRecord>(b =>
        {
            b.ToTable("key_custody_records");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.VisitId).HasColumnName("visit_id").IsRequired();
            b.Property(x => x.PropertyId).HasColumnName("property_id").IsRequired();
            b.Property(x => x.CustodianUserId).HasColumnName("custodian_user_id").IsRequired();
            b.Property(x => x.KeyDescription).HasColumnName("key_description").HasMaxLength(200).IsRequired();
            b.Property(x => x.IssuedAtUtc).HasColumnName("issued_at_utc");
            b.Property(x => x.ReturnedAtUtc).HasColumnName("returned_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
        });
    }
}
