using FluentValidation;
using JioGhar.Application.Abstractions;
using JioGhar.Modules.Configuration.Contracts;
using JioGhar.Modules.Configuration.Domain;
using JioGhar.Modules.Configuration.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Modules.Configuration.Application;

public sealed record GetServiceZonesQuery(bool OnlyEnabled = true) : IQuery<IReadOnlyList<ServiceZoneDto>>;

public sealed record CreateServiceZoneCommand(
    string Code,
    string Name,
    string City,
    IReadOnlyCollection<string> Pincodes,
    bool IsEnabled = true) : ICommand<Result<ServiceZoneDto>>;

public sealed class CreateServiceZoneValidator : AbstractValidator<CreateServiceZoneCommand>
{
    public CreateServiceZoneValidator()
    {
        RuleFor(x => x.Code).NotEmpty().MaximumLength(32);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(120);
        RuleFor(x => x.City).NotEmpty().MaximumLength(80);
        RuleFor(x => x.Pincodes).NotEmpty();
        RuleForEach(x => x.Pincodes).Matches(@"^\d{6}$").WithMessage("Each pincode must be 6 digits.");
    }
}

public sealed class GetServiceZonesHandler(ConfigurationDbContext db)
    : IQueryHandler<GetServiceZonesQuery, IReadOnlyList<ServiceZoneDto>>
{
    public async Task<IReadOnlyList<ServiceZoneDto>> HandleAsync(
        GetServiceZonesQuery query,
        CancellationToken cancellationToken = default)
    {
        var q = db.ServiceZones.AsNoTracking();
        if (query.OnlyEnabled) q = q.Where(z => z.IsEnabled);

        return await q
            .OrderBy(z => z.City)
            .ThenBy(z => z.Name)
            .Select(z => new ServiceZoneDto(
                z.Id,
                z.Code,
                z.Name,
                z.City,
                z.IsEnabled,
                z.OpenHourIst,
                z.CloseHourIst,
                z.Pincodes))
            .ToListAsync(cancellationToken);
    }
}

public sealed class CreateServiceZoneHandler(ConfigurationDbContext db)
    : ICommandHandler<CreateServiceZoneCommand, Result<ServiceZoneDto>>
{
    public async Task<Result<ServiceZoneDto>> HandleAsync(
        CreateServiceZoneCommand command,
        CancellationToken cancellationToken = default)
    {
        var normalizedCode = command.Code.Trim().ToUpperInvariant();
        var exists = await db.ServiceZones.AnyAsync(z => z.Code == normalizedCode, cancellationToken);
        if (exists)
        {
            return Result.Failure<ServiceZoneDto>(
                new Error("DUPLICATE_SERVICE_ZONE", $"Service zone '{normalizedCode}' already exists.", 409));
        }

        var zone = ServiceZone.Create(command.Code, command.Name, command.City, command.Pincodes, command.IsEnabled);
        db.ServiceZones.Add(zone);
        await db.SaveChangesAsync(cancellationToken);

        return Result.Success(new ServiceZoneDto(
            zone.Id, zone.Code, zone.Name, zone.City, zone.IsEnabled,
            zone.OpenHourIst, zone.CloseHourIst, zone.Pincodes));
    }
}
