using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.Support.Domain;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Modules.Support.Infrastructure.Persistence;

public sealed class SupportDbContext(
    DbContextOptions<SupportDbContext> options,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider)
    : ModuleDbContextBase(options, currentUser, dateTimeProvider)
{
    public DbSet<SupportTicket> Tickets => Set<SupportTicket>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("support");

        modelBuilder.Entity<SupportTicket>(b =>
        {
            b.ToTable("tickets");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.RaisedByUserId).HasColumnName("raised_by_user_id").IsRequired();
            b.Property(x => x.LinkedDealId).HasColumnName("linked_deal_id");
            b.Property(x => x.Category).HasColumnName("category").IsRequired();
            b.Property(x => x.Subject).HasColumnName("subject").HasMaxLength(200).IsRequired();
            b.Property(x => x.Description).HasColumnName("description").HasMaxLength(2000).IsRequired();
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.SlaDueAtUtc).HasColumnName("sla_due_at_utc");
            b.Property(x => x.AssignedStaffUserId).HasColumnName("assigned_staff_user_id");
            b.Property(x => x.ResolutionNotes).HasColumnName("resolution_notes").HasMaxLength(2000);
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
        });
    }
}
