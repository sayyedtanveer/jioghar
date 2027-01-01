using JioGhar.SharedKernel;

namespace JioGhar.Modules.Communications.Domain;

public sealed class NotificationPreference : AggregateRoot<Guid>
{
    public Guid UserId { get; private set; }
    public bool SmsEnabled { get; private set; } = true;
    public bool EmailEnabled { get; private set; } = true;
    public bool PushEnabled { get; private set; } = true;

    private NotificationPreference() { }

    public static NotificationPreference CreateDefault(Guid userId) =>
        new()
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            SmsEnabled = true,
            EmailEnabled = true,
            PushEnabled = true
        };

    public void Update(bool smsEnabled, bool emailEnabled, bool pushEnabled)
    {
        SmsEnabled = smsEnabled;
        EmailEnabled = emailEnabled;
        PushEnabled = pushEnabled;
        IncrementVersion();
    }
}
