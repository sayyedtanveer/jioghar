namespace JioGhar.Application.Abstractions;

public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}

public interface ICurrentUser
{
    bool IsAuthenticated { get; }
    Guid? UserId { get; }
    string? CorrelationId { get; }
    IReadOnlyCollection<string> Roles { get; }
    bool IsInRole(string role);
}

public interface IDateTimeProvider
{
    DateTimeOffset UtcNow { get; }
    DateOnly TodayIst { get; }
}

public sealed record CursorPageRequest(string? Cursor = null, int Limit = 20)
{
    public int NormalizedLimit => Math.Clamp(Limit, 1, 100);
}

public sealed record CursorPageResponse<T>(
    IReadOnlyList<T> Items,
    string? NextCursor,
    bool HasMore);
