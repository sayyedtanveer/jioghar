using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.Communications;
using JioGhar.Modules.Configuration;
using JioGhar.Modules.Identity;
using JioGhar.Worker;
using Serilog;

var builder = Host.CreateApplicationBuilder(args);

builder.Services.AddSerilog(cfg => cfg
    .MinimumLevel.Information()
    .WriteTo.Console());

builder.Services.AddSingleton<ICurrentUser, SystemWorkerUser>();
builder.Services.AddJioGharSharedInfrastructure();
builder.Services
    .AddConfigurationModule(builder.Configuration)
    .AddIdentityModule(builder.Configuration)
    .AddCommunicationsModule(builder.Configuration);

builder.Services.AddHostedService<OutboxProcessorWorker>();

var host = builder.Build();
host.Run();
