using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.Identity.Domain;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Modules.Identity.Infrastructure.Persistence;

public sealed class IdentityDbContext(
    DbContextOptions<IdentityDbContext> options,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider)
    : ModuleDbContextBase(options, currentUser, dateTimeProvider)
{
    public DbSet<UserAccount> Users => Set<UserAccount>();
    public DbSet<RoleGrant> RoleGrants => Set<RoleGrant>();
    public DbSet<ConsentRecord> ConsentRecords => Set<ConsentRecord>();
    public DbSet<AuditEvent> AuditEvents => Set<AuditEvent>();
    public DbSet<OtpChallenge> OtpChallenges => Set<OtpChallenge>();
    public DbSet<MobileRefreshToken> MobileRefreshTokens => Set<MobileRefreshToken>();
    public DbSet<StaffProfile> StaffProfiles => Set<StaffProfile>();
    public DbSet<AccountRestriction> AccountRestrictions => Set<AccountRestriction>();
    public DbSet<AccountDeletionRequest> AccountDeletionRequests => Set<AccountDeletionRequest>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("identity");

        modelBuilder.Entity<UserAccount>(b =>
        {
            b.ToTable("users");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.NormalizedMobile).HasColumnName("normalized_mobile").HasMaxLength(20).IsRequired();
            b.Property(x => x.Email).HasColumnName("email").HasMaxLength(254);
            b.Property(x => x.FullName).HasColumnName("full_name").HasMaxLength(150).IsRequired();
            b.Property(x => x.AdultDeclared).HasColumnName("adult_declared").IsRequired();
            b.Property(x => x.PreferredLanguage).HasColumnName("preferred_language").HasMaxLength(8).IsRequired();
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");

            b.HasIndex(x => x.NormalizedMobile).IsUnique().HasDatabaseName("ux_users_normalized_mobile");
            b.HasMany(x => x.RoleGrants).WithOne().HasForeignKey(r => r.UserId);
            b.HasMany(x => x.Consents).WithOne().HasForeignKey(c => c.UserId);
        });

        modelBuilder.Entity<RoleGrant>(b =>
        {
            b.ToTable("role_grants");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
            b.Property(x => x.UserId).HasColumnName("user_id");
            b.Property(x => x.Role).HasColumnName("role").HasMaxLength(64).IsRequired();
            b.Property(x => x.ServiceZoneCode).HasColumnName("service_zone_code").HasMaxLength(32);
            b.Property(x => x.GrantedAtUtc).HasColumnName("granted_at_utc");
            b.Property(x => x.RevokedAtUtc).HasColumnName("revoked_at_utc");
        });

        modelBuilder.Entity<ConsentRecord>(b =>
        {
            b.ToTable("consent_records");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
            b.Property(x => x.UserId).HasColumnName("user_id");
            b.Property(x => x.Purpose).HasColumnName("purpose").HasMaxLength(64).IsRequired();
            b.Property(x => x.PolicyVersion).HasColumnName("policy_version").HasMaxLength(32).IsRequired();
            b.Property(x => x.Granted).HasColumnName("granted").IsRequired();
            b.Property(x => x.RecordedAtUtc).HasColumnName("recorded_at_utc");
        });

        modelBuilder.Entity<AuditEvent>(b =>
        {
            b.ToTable("audit_events");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ActorUserId).HasColumnName("actor_user_id");
            b.Property(x => x.Action).HasColumnName("action").HasMaxLength(80).IsRequired();
            b.Property(x => x.ResourceType).HasColumnName("resource_type").HasMaxLength(64).IsRequired();
            b.Property(x => x.ResourceId).HasColumnName("resource_id").HasMaxLength(64).IsRequired();
            b.Property(x => x.CorrelationId).HasColumnName("correlation_id").HasMaxLength(64).IsRequired();
            b.Property(x => x.SanitizedSummary).HasColumnName("sanitized_summary").HasMaxLength(500).IsRequired();
            b.Property(x => x.OccurredAtUtc).HasColumnName("occurred_at_utc");
        });

        modelBuilder.Entity<OtpChallenge>(b =>
        {
            b.ToTable("otp_challenges");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.NormalizedTarget).HasColumnName("normalized_target").HasMaxLength(254).IsRequired();
            b.Property(x => x.Channel).HasColumnName("channel").HasMaxLength(16).IsRequired();
            b.Property(x => x.CodeHash).HasColumnName("code_hash").HasMaxLength(128).IsRequired();
            b.Property(x => x.ExpiresAtUtc).HasColumnName("expires_at_utc");
            b.Property(x => x.Attempts).HasColumnName("attempts");
            b.Property(x => x.VerifiedAtUtc).HasColumnName("verified_at_utc");
            b.Property(x => x.CreatedAtUtc).HasColumnName("created_at_utc");
        });

        modelBuilder.Entity<MobileRefreshToken>(b =>
        {
            b.ToTable("mobile_refresh_tokens");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.UserId).HasColumnName("user_id").IsRequired();
            b.Property(x => x.TokenFamilyId).HasColumnName("token_family_id").IsRequired();
            b.Property(x => x.TokenHash).HasColumnName("token_hash").HasMaxLength(128).IsRequired();
            b.Property(x => x.DeviceLabel).HasColumnName("device_label").HasMaxLength(80).IsRequired();
            b.Property(x => x.ExpiresAtUtc).HasColumnName("expires_at_utc");
            b.Property(x => x.CreatedAtUtc).HasColumnName("created_at_utc");
            b.Property(x => x.UsedAtUtc).HasColumnName("used_at_utc");
            b.Property(x => x.RevokedAtUtc).HasColumnName("revoked_at_utc");
            b.HasIndex(x => x.TokenHash).IsUnique().HasDatabaseName("ux_mobile_refresh_tokens_hash");
        });

        modelBuilder.Entity<StaffProfile>(b =>
        {
            b.ToTable("staff_profiles");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.UserId).HasColumnName("user_id").IsRequired();
            b.Property(x => x.EmployeeCode).HasColumnName("employee_code").HasMaxLength(32).IsRequired();
            b.Property(x => x.AssignedZoneCode).HasColumnName("assigned_zone_code").HasMaxLength(32).IsRequired();
            b.Property(x => x.MfaEnabled).HasColumnName("mfa_enabled");
            b.Property(x => x.IsActive).HasColumnName("is_active");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
        });

        modelBuilder.Entity<AccountRestriction>(b =>
        {
            b.ToTable("account_restrictions");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.UserId).HasColumnName("user_id").IsRequired();
            b.Property(x => x.Reason).HasColumnName("reason").HasMaxLength(500).IsRequired();
            b.Property(x => x.RestrictedByUserId).HasColumnName("restricted_by_user_id");
            b.Property(x => x.RestrictedAtUtc).HasColumnName("restricted_at_utc");
            b.Property(x => x.LiftedAtUtc).HasColumnName("lifted_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
        });

        modelBuilder.Entity<AccountDeletionRequest>(b =>
        {
            b.ToTable("account_deletion_requests");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.UserId).HasColumnName("user_id").IsRequired();
            b.Property(x => x.Reason).HasColumnName("reason").HasMaxLength(500).IsRequired();
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.DueAtUtc).HasColumnName("due_at_utc");
            b.Property(x => x.RetentionExplanation).HasColumnName("retention_explanation").HasMaxLength(1000);
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
        });
    }
}
