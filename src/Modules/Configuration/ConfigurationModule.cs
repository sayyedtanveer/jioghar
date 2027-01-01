using FluentValidation;
using JioGhar.Application.Abstractions;
using JioGhar.Modules.Configuration.Application;
using JioGhar.Modules.Configuration.Contracts;
using JioGhar.Modules.Configuration.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace JioGhar.Modules.Configuration;

public static class ConfigurationModule
{
    public static IServiceCollection AddConfigurationModule(this IServiceCollection services, IConfiguration configuration)
    {
        var connStr = configuration.GetConnectionString("DefaultConnection")
            ?? "Host=localhost;Port=5432;Database=jioghar_dev;Username=jioghar;Password=<LOCAL_PASSWORD>";

        services.AddDbContext<ConfigurationDbContext>(options =>
            options.UseNpgsql(connStr, npgsql =>
                npgsql.MigrationsHistoryTable("__EFMigrationsHistory", "configuration")));

        services.AddScoped<IConfigurationQueries, ConfigurationQueries>();
        services.AddTransient<IQueryHandler<GetServiceZonesQuery, IReadOnlyList<ServiceZoneDto>>, GetServiceZonesHandler>();
        services.AddTransient<ICommandHandler<CreateServiceZoneCommand, Result<ServiceZoneDto>>, CreateServiceZoneHandler>();
        services.AddTransient<IValidator<CreateServiceZoneCommand>, CreateServiceZoneValidator>();

        return services;
    }
}

internal sealed class ConfigurationQueries(ConfigurationDbContext db) : IConfigurationQueries
{
    public async Task<bool> IsPincodeServedAsync(string pincode, CancellationToken cancellationToken = default)
    {
        var zones = await db.ServiceZones.AsNoTracking().Where(z => z.IsEnabled).ToListAsync(cancellationToken);
        return zones.Any(z => z.ServesPincode(pincode));
    }
}
