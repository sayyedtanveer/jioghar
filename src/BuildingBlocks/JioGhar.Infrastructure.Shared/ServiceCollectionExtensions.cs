using JioGhar.Application.Abstractions;
using Microsoft.Extensions.DependencyInjection;

namespace JioGhar.Infrastructure.Shared;

public static class SharedInfrastructureExtensions
{
    public static IServiceCollection AddJioGharSharedInfrastructure(this IServiceCollection services)
    {
        services.AddSingleton<IDateTimeProvider, SystemDateTimeProvider>();
        services.AddScoped<ICommandDispatcher, InHouseCommandDispatcher>();
        services.AddScoped<IQueryDispatcher, InHouseQueryDispatcher>();
        return services;
    }
}
