using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.Documents.Domain;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Modules.Documents.Infrastructure.Persistence;

public sealed class DocumentsDbContext(
    DbContextOptions<DocumentsDbContext> options,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider)
    : ModuleDbContextBase(options, currentUser, dateTimeProvider)
{
    public DbSet<DocumentVersion> DocumentVersions => Set<DocumentVersion>();
    public DbSet<ChecklistRequirement> ChecklistRequirements => Set<ChecklistRequirement>();
    public DbSet<DocumentAccessGrant> AccessGrants => Set<DocumentAccessGrant>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("documents");

        modelBuilder.Entity<DocumentVersion>(b =>
        {
            b.ToTable("document_versions");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.DocumentCode).HasColumnName("document_code").HasMaxLength(16).IsRequired();
            b.Property(x => x.VersionNumber).HasColumnName("version_number").IsRequired();
            b.Property(x => x.UploadedByUserId).HasColumnName("uploaded_by_user_id").IsRequired();
            b.Property(x => x.CaseId).HasColumnName("case_id");
            b.Property(x => x.PrivateObjectKey).HasColumnName("private_object_key").HasMaxLength(300).IsRequired();
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.ReviewedByUserId).HasColumnName("reviewed_by_user_id");
            b.Property(x => x.RejectionReason).HasColumnName("rejection_reason").HasMaxLength(500);
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
        });

        modelBuilder.Entity<ChecklistRequirement>(b =>
        {
            b.ToTable("checklist_requirements");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.CaseId).HasColumnName("case_id").IsRequired();
            b.Property(x => x.DocumentCode).HasColumnName("document_code").HasMaxLength(16).IsRequired();
            b.Property(x => x.Title).HasColumnName("title").HasMaxLength(200).IsRequired();
            b.Property(x => x.RequiredGate).HasColumnName("required_gate").IsRequired();
            b.Property(x => x.Basis).HasColumnName("basis").IsRequired();
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.NotApplicableReason).HasColumnName("not_applicable_reason").HasMaxLength(500);
            b.Property(x => x.DecidedByUserId).HasColumnName("decided_by_user_id");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => new { x.CaseId, x.RequiredGate }).HasDatabaseName("ix_checklist_case_gate");
        });

        modelBuilder.Entity<DocumentAccessGrant>(b =>
        {
            b.ToTable("document_access_grants");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.DocumentVersionId).HasColumnName("document_version_id").IsRequired();
            b.Property(x => x.RecipientUserId).HasColumnName("recipient_user_id").IsRequired();
            b.Property(x => x.Purpose).HasColumnName("purpose").HasMaxLength(120).IsRequired();
            b.Property(x => x.ExpiresAtUtc).HasColumnName("expires_at_utc");
            b.Property(x => x.RevokedAtUtc).HasColumnName("revoked_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
        });
    }
}
