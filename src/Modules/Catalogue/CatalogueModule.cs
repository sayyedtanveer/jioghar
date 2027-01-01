using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace JioGhar.Modules.Catalogue;

public static class CatalogueModule
{
    public static IServiceCollection AddCatalogueModule(this IServiceCollection services, IConfiguration configuration)
    {
        var connStr = configuration.GetConnectionString("DefaultConnection")
            ?? "Host=localhost;Port=5432;Database=jioghar_dev;Username=jioghar;Password=<LOCAL_PASSWORD>";

        services.AddDbContext<CatalogueDbContext>(options =>
            options.UseNpgsql(connStr, npgsql =>
                npgsql.MigrationsHistoryTable("__EFMigrationsHistory", "catalogue")));

        return services;
    }
}
