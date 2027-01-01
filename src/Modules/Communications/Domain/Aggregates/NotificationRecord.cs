using JioGhar.SharedKernel;

namespace JioGhar.Modules.Communications.Domain;

public sealed class NotificationRecord : AggregateRoot<Guid>
{
    public Guid RecipientUserId { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public string Body { get; private set; } = string.Empty;
    public string DeepLinkRoute { get; private set; } = string.Empty;
    public string DedupeKey { get; private set; } = string.Empty;
    public bool IsRead { get; private set; }
    public DateTimeOffset? ReadAtUtc { get; private set; }

    private NotificationRecord() { }

    public static NotificationRecord Create(Guid recipientUserId, string title, string body, string deepLinkRoute, string dedupeKey)
    {
        return new NotificationRecord
        {
            Id = Guid.NewGuid(),
            RecipientUserId = recipientUserId,
            Title = title.Trim(),
            Body = body.Trim(),
            DeepLinkRoute = deepLinkRoute.Trim(),
            DedupeKey = dedupeKey.Trim()
        };
    }

    public void MarkRead(DateTimeOffset nowUtc)
    {
        if (!IsRead)
        {
            IsRead = true;
            ReadAtUtc = nowUtc;
            IncrementVersion();
        }
    }
}

public sealed class DevicePushToken : Entity<Guid>
{
    public Guid UserId { get; private set; }
    public string Platform { get; private set; } = string.Empty;
    public string PushToken { get; private set; } = string.Empty;
    public DateTimeOffset RegisteredAtUtc { get; private set; }
    public DateTimeOffset? RevokedAtUtc { get; private set; }

    private DevicePushToken() { }

    public static DevicePushToken Register(Guid userId, string platform, string pushToken, DateTimeOffset nowUtc)
    {
        return new DevicePushToken
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Platform = platform.Trim().ToLowerInvariant(),
            PushToken = pushToken.Trim(),
            RegisteredAtUtc = nowUtc
        };
    }
}
