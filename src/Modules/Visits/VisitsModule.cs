using JioGhar.Modules.Visits.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace JioGhar.Modules.Visits;

public static class VisitsModule
{
    public static IServiceCollection AddVisitsModule(this IServiceCollection services, IConfiguration configuration)
    {
        var connStr = configuration.GetConnectionString("DefaultConnection")
            ?? "Host=localhost;Port=5432;Database=jioghar_dev;Username=jioghar;Password=<LOCAL_PASSWORD>";

        services.AddDbContext<VisitsDbContext>(options =>
            options.UseNpgsql(connStr, npgsql =>
                npgsql.MigrationsHistoryTable("__EFMigrationsHistory", "visits")));

        return services;
    }
}
