using FluentValidation;
using JioGhar.Application.Abstractions;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace JioGhar.Infrastructure.Shared;

public sealed class InHouseCommandDispatcher(
    IServiceProvider serviceProvider,
    ILogger<InHouseCommandDispatcher> logger) : ICommandDispatcher
{
    public async Task<TResult> DispatchAsync<TCommand, TResult>(
        TCommand command,
        CancellationToken cancellationToken = default)
        where TCommand : ICommand<TResult>
    {
        ArgumentNullException.ThrowIfNull(command);

        var commandName = typeof(TCommand).Name;
        logger.LogInformation("Dispatching command {CommandName}", commandName);

        var validators = serviceProvider.GetServices<IValidator<TCommand>>().ToList();
        if (validators.Count > 0)
        {
            var context = new ValidationContext<TCommand>(command);
            var results = await Task.WhenAll(validators.Select(v => v.ValidateAsync(context, cancellationToken)));
            var failures = results.SelectMany(r => r.Errors).Where(f => f is not null).ToList();
            if (failures.Count > 0)
            {
                throw new ValidationException(failures);
            }
        }

        var handler = serviceProvider.GetRequiredService<ICommandHandler<TCommand, TResult>>();
        return await handler.HandleAsync(command, cancellationToken);
    }
}

public sealed class InHouseQueryDispatcher(
    IServiceProvider serviceProvider,
    ILogger<InHouseQueryDispatcher> logger) : IQueryDispatcher
{
    public async Task<TResult> DispatchAsync<TQuery, TResult>(
        TQuery query,
        CancellationToken cancellationToken = default)
        where TQuery : IQuery<TResult>
    {
        ArgumentNullException.ThrowIfNull(query);

        var queryName = typeof(TQuery).Name;
        logger.LogDebug("Dispatching query {QueryName}", queryName);

        var handler = serviceProvider.GetRequiredService<IQueryHandler<TQuery, TResult>>();
        return await handler.HandleAsync(query, cancellationToken);
    }
}
