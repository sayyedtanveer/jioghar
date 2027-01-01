using JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace JioGhar.Modules.OffersAndDeals;

public static class OffersAndDealsModule
{
    public static IServiceCollection AddOffersAndDealsModule(this IServiceCollection services, IConfiguration configuration)
    {
        var connStr = configuration.GetConnectionString("DefaultConnection")
            ?? "Host=localhost;Port=5432;Database=jioghar_dev;Username=jioghar;Password=<LOCAL_PASSWORD>";

        services.AddDbContext<OffersAndDealsDbContext>(options =>
            options.UseNpgsql(connStr, npgsql =>
                npgsql.MigrationsHistoryTable("__EFMigrationsHistory", "deals")));

        return services;
    }
}
