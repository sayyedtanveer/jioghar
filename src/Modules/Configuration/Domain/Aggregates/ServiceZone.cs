using JioGhar.SharedKernel;

namespace JioGhar.Modules.Configuration.Domain;

public sealed class ServiceZone : AggregateRoot<Guid>
{
    private readonly List<string> _pincodes = [];

    public string Code { get; private set; } = string.Empty;
    public string Name { get; private set; } = string.Empty;
    public string City { get; private set; } = string.Empty;
    public bool IsEnabled { get; private set; }
    public int OpenHourIst { get; private set; } = 9;
    public int CloseHourIst { get; private set; } = 19;
    public IReadOnlyCollection<string> Pincodes => _pincodes.AsReadOnly();

    private ServiceZone() { }

    private ServiceZone(Guid id, string code, string name, string city, IEnumerable<string> pincodes, bool isEnabled)
        : base(id)
    {
        Code = code.Trim().ToUpperInvariant();
        Name = name.Trim();
        City = city.Trim();
        IsEnabled = isEnabled;
        _pincodes.AddRange(pincodes.Select(p => p.Trim()).Distinct(StringComparer.Ordinal));
    }

    public static ServiceZone Create(string code, string name, string city, IEnumerable<string> pincodes, bool isEnabled = true)
    {
        if (string.IsNullOrWhiteSpace(code)) throw new ArgumentException("Zone code is required.", nameof(code));
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Zone name is required.", nameof(name));
        if (string.IsNullOrWhiteSpace(city)) throw new ArgumentException("City is required.", nameof(city));

        var pinList = pincodes?.Where(p => !string.IsNullOrWhiteSpace(p)).ToList() ?? [];
        if (pinList.Count == 0) throw new ArgumentException("At least one pincode is required.", nameof(pincodes));

        return new ServiceZone(Guid.NewGuid(), code, name, city, pinList, isEnabled);
    }

    public bool ServesPincode(string pincode) =>
        IsEnabled && _pincodes.Contains(pincode.Trim(), StringComparer.Ordinal);

    public void SetEnabled(bool enabled)
    {
        IsEnabled = enabled;
        IncrementVersion();
    }
}
