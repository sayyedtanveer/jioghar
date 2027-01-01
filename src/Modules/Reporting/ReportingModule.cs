using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace JioGhar.Modules.Reporting;

public static class ReportingModule
{
    public static IServiceCollection AddReportingModule(this IServiceCollection services, IConfiguration configuration)
    {
        return services;
    }
}
