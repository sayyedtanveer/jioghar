using JioGhar.Application.Abstractions;
using JioGhar.SharedKernel;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Infrastructure.Shared;

public sealed class SystemDateTimeProvider : IDateTimeProvider
{
    private static readonly TimeZoneInfo IstTimeZone = TimeZoneInfo.FindSystemTimeZoneById(
        OperatingSystem.IsWindows() ? "India Standard Time" : "Asia/Kolkata");

    public DateTimeOffset UtcNow => DateTimeOffset.UtcNow;

    public DateOnly TodayIst => DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(UtcNow, IstTimeZone).DateTime);
}

public sealed class OutboxMessage
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public string EventType { get; init; } = string.Empty;
    public string PayloadJson { get; init; } = string.Empty;
    public DateTimeOffset OccurredAtUtc { get; init; }
    public DateTimeOffset? ProcessedAtUtc { get; set; }
    public string? Error { get; set; }
}

public abstract class ModuleDbContextBase(
    DbContextOptions options,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : DbContext(options), IUnitOfWork
{
    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var now = dateTimeProvider.UtcNow;
        var actorId = currentUser.UserId;

        foreach (var entry in ChangeTracker.Entries<IAuditableEntity>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt = now;
                entry.Entity.UpdatedAt = now;
                entry.Entity.CreatedBy ??= actorId;
                entry.Entity.UpdatedBy ??= actorId;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = now;
                entry.Entity.UpdatedBy = actorId;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}
