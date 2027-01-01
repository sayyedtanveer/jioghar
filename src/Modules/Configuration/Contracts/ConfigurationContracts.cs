namespace JioGhar.Modules.Configuration.Contracts;

public sealed record ServiceZoneDto(
    Guid Id,
    string Code,
    string Name,
    string City,
    bool IsEnabled,
    int OpenHourIst,
    int CloseHourIst,
    IReadOnlyCollection<string> Pincodes);

public interface IConfigurationQueries
{
    Task<bool> IsPincodeServedAsync(string pincode, CancellationToken cancellationToken = default);
}
