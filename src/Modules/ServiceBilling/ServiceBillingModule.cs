using JioGhar.Modules.ServiceBilling.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace JioGhar.Modules.ServiceBilling;

public static class ServiceBillingModule
{
    public static IServiceCollection AddServiceBillingModule(this IServiceCollection services, IConfiguration configuration)
    {
        var connStr = configuration.GetConnectionString("DefaultConnection")
            ?? "Host=localhost;Port=5432;Database=jioghar_dev;Username=jioghar;Password=<LOCAL_PASSWORD>";

        services.AddDbContext<ServiceBillingDbContext>(options =>
            options.UseNpgsql(connStr, npgsql =>
                npgsql.MigrationsHistoryTable("__EFMigrationsHistory", "billing")));

        return services;
    }
}
