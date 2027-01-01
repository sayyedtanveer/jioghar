using JioGhar.SharedKernel;

namespace JioGhar.Modules.Communications.Domain;

/// <summary>
/// Opt-in saved-search / price-drop / new-match alert subscription (SD-015).
/// </summary>
public sealed class SavedSearchAlertSubscription : AggregateRoot<Guid>
{
    public Guid UserId { get; private set; }
    public Guid RequirementProfileId { get; private set; }
    public string Channel { get; private set; } = "InApp";
    public string Frequency { get; private set; } = "Daily";
    public bool IsEnabled { get; private set; } = true;
    public int QuietStartHourIst { get; private set; } = 22;
    public int QuietEndHourIst { get; private set; } = 7;
    public DateTimeOffset? LastDispatchedAtUtc { get; private set; }

    private SavedSearchAlertSubscription() { }

    public static SavedSearchAlertSubscription Upsert(Guid userId, Guid profileId, string channel, string frequency, bool isEnabled, int quietStartHourIst, int quietEndHourIst) =>
        new()
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            RequirementProfileId = profileId,
            Channel = string.IsNullOrWhiteSpace(channel) ? "InApp" : channel.Trim(),
            Frequency = string.IsNullOrWhiteSpace(frequency) ? "Daily" : frequency.Trim(),
            IsEnabled = isEnabled,
            QuietStartHourIst = Math.Clamp(quietStartHourIst, 0, 23),
            QuietEndHourIst = Math.Clamp(quietEndHourIst, 0, 23)
        };

    public void Update(string channel, string frequency, bool isEnabled, int quietStartHourIst, int quietEndHourIst)
    {
        Channel = string.IsNullOrWhiteSpace(channel) ? "InApp" : channel.Trim();
        Frequency = string.IsNullOrWhiteSpace(frequency) ? "Daily" : frequency.Trim();
        IsEnabled = isEnabled;
        QuietStartHourIst = Math.Clamp(quietStartHourIst, 0, 23);
        QuietEndHourIst = Math.Clamp(quietEndHourIst, 0, 23);
        IncrementVersion();
    }

    public void MarkDispatched(DateTimeOffset nowUtc)
    {
        LastDispatchedAtUtc = nowUtc;
        IncrementVersion();
    }
}
