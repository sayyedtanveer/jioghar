using JioGhar.Application.Abstractions;
using JioGhar.Modules.Communications.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Worker;

public sealed class SystemWorkerUser : ICurrentUser
{
    public bool IsAuthenticated => false;
    public Guid? UserId => null;
    public string? CorrelationId => null;
    public IReadOnlyCollection<string> Roles => [];
    public bool IsInRole(string role) => false;
}

public sealed class OutboxProcessorWorker(
    IServiceScopeFactory scopeFactory,
    ILogger<OutboxProcessorWorker> logger,
    IDateTimeProvider dateTimeProvider) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        logger.LogInformation("JioGhar.Worker started at {UtcNow}", dateTimeProvider.UtcNow);
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = scopeFactory.CreateScope();
                var commsDb = scope.ServiceProvider.GetRequiredService<CommunicationsDbContext>();
                var pendingCount = await commsDb.Notifications.AsNoTracking()
                    .CountAsync(n => !n.IsRead, stoppingToken);

                if (pendingCount > 0)
                    logger.LogInformation("Worker heartbeat: {PendingNotifications} unread notifications in queue.", pendingCount);
            }
            catch (Exception ex) when (!stoppingToken.IsCancellationRequested)
            {
                logger.LogWarning("Worker poll deferred (database may not be initialized yet): {Message}", ex.Message);
            }

            await Task.Delay(TimeSpan.FromSeconds(30), stoppingToken);
        }
    }
}
