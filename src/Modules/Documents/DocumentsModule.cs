using JioGhar.Modules.Documents.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace JioGhar.Modules.Documents;

public static class DocumentsModule
{
    public static IServiceCollection AddDocumentsModule(this IServiceCollection services, IConfiguration configuration)
    {
        var connStr = configuration.GetConnectionString("DefaultConnection")
            ?? "Host=localhost;Port=5432;Database=jioghar_dev;Username=jioghar;Password=<LOCAL_PASSWORD>";

        services.AddDbContext<DocumentsDbContext>(options =>
            options.UseNpgsql(connStr, npgsql =>
                npgsql.MigrationsHistoryTable("__EFMigrationsHistory", "documents")));

        return services;
    }
}
