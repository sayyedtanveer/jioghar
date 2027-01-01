using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.Communications.Domain;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Modules.Communications.Infrastructure.Persistence;

public sealed class CommunicationsDbContext(
    DbContextOptions<CommunicationsDbContext> options,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider)
    : ModuleDbContextBase(options, currentUser, dateTimeProvider)
{
    public DbSet<NotificationRecord> Notifications => Set<NotificationRecord>();
    public DbSet<DevicePushToken> DevicePushTokens => Set<DevicePushToken>();
    public DbSet<NotificationPreference> NotificationPreferences => Set<NotificationPreference>();
    public DbSet<SavedSearchAlertSubscription> SavedSearchAlerts => Set<SavedSearchAlertSubscription>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("communications");

        modelBuilder.Entity<NotificationRecord>(b =>
        {
            b.ToTable("notifications");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.RecipientUserId).HasColumnName("recipient_user_id").IsRequired();
            b.Property(x => x.Title).HasColumnName("title").HasMaxLength(160).IsRequired();
            b.Property(x => x.Body).HasColumnName("body").HasMaxLength(500).IsRequired();
            b.Property(x => x.DeepLinkRoute).HasColumnName("deep_link_route").HasMaxLength(200).IsRequired();
            b.Property(x => x.DedupeKey).HasColumnName("dedupe_key").HasMaxLength(120).IsRequired();
            b.Property(x => x.IsRead).HasColumnName("is_read");
            b.Property(x => x.ReadAtUtc).HasColumnName("read_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => x.DedupeKey).IsUnique().HasDatabaseName("ux_communications_notifications_dedupe");
        });

        modelBuilder.Entity<DevicePushToken>(b =>
        {
            b.ToTable("device_push_tokens");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.UserId).HasColumnName("user_id").IsRequired();
            b.Property(x => x.Platform).HasColumnName("platform").HasMaxLength(16).IsRequired();
            b.Property(x => x.PushToken).HasColumnName("push_token").HasMaxLength(300).IsRequired();
            b.Property(x => x.RegisteredAtUtc).HasColumnName("registered_at_utc");
            b.Property(x => x.RevokedAtUtc).HasColumnName("revoked_at_utc");
        });

        modelBuilder.Entity<NotificationPreference>(b =>
        {
            b.ToTable("notification_preferences");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.UserId).HasColumnName("user_id").IsRequired();
            b.Property(x => x.SmsEnabled).HasColumnName("sms_enabled");
            b.Property(x => x.EmailEnabled).HasColumnName("email_enabled");
            b.Property(x => x.PushEnabled).HasColumnName("push_enabled");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => x.UserId).IsUnique().HasDatabaseName("ux_notification_preferences_user");
        });

        modelBuilder.Entity<SavedSearchAlertSubscription>(b =>
        {
            b.ToTable("saved_search_alerts");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.UserId).HasColumnName("user_id").IsRequired();
            b.Property(x => x.RequirementProfileId).HasColumnName("requirement_profile_id").IsRequired();
            b.Property(x => x.Channel).HasColumnName("channel").HasMaxLength(32).IsRequired();
            b.Property(x => x.Frequency).HasColumnName("frequency").HasMaxLength(32).IsRequired();
            b.Property(x => x.IsEnabled).HasColumnName("is_enabled");
            b.Property(x => x.QuietStartHourIst).HasColumnName("quiet_start_hour_ist");
            b.Property(x => x.QuietEndHourIst).HasColumnName("quiet_end_hour_ist");
            b.Property(x => x.LastDispatchedAtUtc).HasColumnName("last_dispatched_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => new { x.UserId, x.RequirementProfileId }).IsUnique().HasDatabaseName("ux_saved_search_alerts_user_profile");
        });
    }
}
