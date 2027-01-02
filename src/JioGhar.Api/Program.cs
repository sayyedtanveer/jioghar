using JioGhar.Api.Authorization;
using JioGhar.Api.Filters;
using JioGhar.Api.Middleware;
using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.Catalogue;
using JioGhar.Modules.Communications;
using JioGhar.Modules.Configuration;
using JioGhar.Modules.CRM;
using JioGhar.Modules.Documents;
using JioGhar.Modules.Identity;
using JioGhar.Modules.OffersAndDeals;
using JioGhar.Modules.Reporting;
using JioGhar.Modules.ServiceBilling;
using JioGhar.Modules.Support;
using JioGhar.Modules.TrustAndVerification;
using JioGhar.Modules.Visits;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using OpenTelemetry.Resources;
using OpenTelemetry.Trace;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

// Production-grade startup guard for hosted Production and QA deployments.
// QA must not relax the existing BRD Section G.1 / BFR-061 adapter controls.
if ((builder.Environment.IsProduction() || builder.Environment.IsEnvironment("QA")) &&
    builder.Configuration.GetValue<bool>("Security:StartupGuard:AllowDemoAdapters"))
{
    throw new InvalidOperationException("Production startup blocked: AllowDemoAdapters cannot be true in Production.");
}

builder.Host.UseSerilog((ctx, cfg) => cfg
    .ReadFrom.Configuration(ctx.Configuration)
    .Enrich.FromLogContext()
    .WriteTo.Console());

builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUser, HttpCurrentUser>();
builder.Services.AddSingleton(new OtpChallengeCodeService(builder.Environment, builder.Configuration));
builder.Services.AddJioGharSharedInfrastructure();

var storageProvider = builder.Configuration["Storage:Provider"] ?? "Local";
if (string.Equals(storageProvider, "CloudflareR2", StringComparison.OrdinalIgnoreCase))
{
    var r2Options = builder.Configuration.GetSection("Storage:CloudflareR2").Get<CloudflareR2Options>() ?? new CloudflareR2Options();
    builder.Services.AddSingleton<IPrivateObjectStore>(new CloudflareR2ObjectStore(r2Options));
}
else if (builder.Environment.IsDevelopment() || builder.Environment.IsEnvironment("Testing"))
{
    var vaultPath = Path.Combine(builder.Environment.ContentRootPath, ".local-private-vault");
    builder.Services.AddSingleton<IPrivateObjectStore>(new LocalPrivateObjectStore(vaultPath));
}
else
{
    throw new InvalidOperationException("Production startup blocked: Storage:Provider must be configured as CloudflareR2.");
}

builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
});

builder.Services.AddAuthentication(options =>
    {
        options.DefaultScheme = "JioGharSmart";
        options.DefaultChallengeScheme = "JioGharSmart";
    })
    .AddPolicyScheme("JioGharSmart", "Cookie or Bearer", options =>
    {
        options.ForwardDefaultSelector = ctx =>
        {
            var auth = ctx.Request.Headers.Authorization.FirstOrDefault();
            return !string.IsNullOrWhiteSpace(auth) && auth.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase)
                ? JioGharBearerAuthHandler.SchemeName
                : CookieAuthenticationDefaults.AuthenticationScheme;
        };
    })
    .AddScheme<AuthenticationSchemeOptions, JioGharBearerAuthHandler>(JioGharBearerAuthHandler.SchemeName, null)
    .AddCookie(options =>
    {
        options.Cookie.Name = "JioGhar.Session";
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Strict;
        options.Cookie.SecurePolicy = builder.Environment.IsDevelopment()
            ? CookieSecurePolicy.SameAsRequest
            : CookieSecurePolicy.Always;
        options.Events.OnRedirectToLogin = ctx =>
        {
            ctx.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        };
        options.Events.OnRedirectToAccessDenied = ctx =>
        {
            ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
            return Task.CompletedTask;
        };
    });
builder.Services.AddAuthorization();

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new() { Title = "JioGhar Platform API", Version = "v1" });
    options.CustomSchemaIds(t => t.FullName?.Replace('+', '.'));
});

builder.Services.AddHealthChecks();

builder.Services.AddOpenTelemetry()
    .ConfigureResource(r => r.AddService("JioGhar.Api"))
    .WithTracing(tracing => tracing
        .AddAspNetCoreInstrumentation()
        .AddHttpClientInstrumentation());

// Register all 12 modular monolith modules
builder.Services
    .AddConfigurationModule(builder.Configuration)
    .AddIdentityModule(builder.Configuration)
    .AddCatalogueModule(builder.Configuration)
    .AddTrustAndVerificationModule(builder.Configuration)
    .AddCrmModule(builder.Configuration)
    .AddVisitsModule(builder.Configuration)
    .AddDocumentsModule(builder.Configuration)
    .AddOffersAndDealsModule(builder.Configuration)
    .AddServiceBillingModule(builder.Configuration)
    .AddCommunicationsModule(builder.Configuration)
    .AddSupportModule(builder.Configuration)
    .AddReportingModule(builder.Configuration);

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? ["http://localhost:4200", "http://localhost:4201"];
builder.Services.AddCors(options =>
{
    options.AddPolicy("JioGharFrontend", policy => policy
        .WithOrigins(allowedOrigins)
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials()
        .WithExposedHeaders("ETag"));
});

var app = builder.Build();

app.UseMiddleware<CorrelationIdMiddleware>();
app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
else
{
    app.UseHsts();
}

app.UseCors("JioGharFrontend");
app.UseAuthentication();
app.UseAuthorization();

app.Use(async (http, next) =>
{
    var method = http.Request.Method;
    var isStateChanging = HttpMethods.IsPost(method) || HttpMethods.IsPut(method) || HttpMethods.IsPatch(method) || HttpMethods.IsDelete(method);
    if (isStateChanging && http.User.Identity?.IsAuthenticated == true)
    {
        var authHeader = http.Request.Headers.Authorization.FirstOrDefault();
        var isBearer = !string.IsNullOrWhiteSpace(authHeader) && authHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase);
        var isBearerScheme = string.Equals(http.User.Identity.AuthenticationType, JioGharBearerAuthHandler.SchemeName, StringComparison.Ordinal);
        if (!isBearer && !isBearerScheme)
        {
            if (!http.Request.Headers.TryGetValue("X-CSRF-TOKEN", out var csrfToken) || string.IsNullOrWhiteSpace(csrfToken))
            {
                http.Response.StatusCode = StatusCodes.Status400BadRequest;
                await http.Response.WriteAsJsonAsync(new Microsoft.AspNetCore.Mvc.ProblemDetails
                {
                    Type = "https://jioghar.in/errors/CSRF_VALIDATION_FAILED",
                    Title = "CSRF token missing",
                    Status = 400,
                    Detail = "Obtain a valid CSRF token from GET /api/v1/auth/csrf and send it in the X-CSRF-TOKEN header."
                });
                return;
            }

            var antiforgery = http.RequestServices.GetRequiredService<Microsoft.AspNetCore.Antiforgery.IAntiforgery>();
            try
            {
                await antiforgery.ValidateRequestAsync(http);
            }
            catch (Microsoft.AspNetCore.Antiforgery.AntiforgeryValidationException)
            {
                http.Response.StatusCode = StatusCodes.Status400BadRequest;
                await http.Response.WriteAsJsonAsync(new Microsoft.AspNetCore.Mvc.ProblemDetails
                {
                    Type = "https://jioghar.in/errors/CSRF_VALIDATION_FAILED",
                    Title = "CSRF token missing or invalid",
                    Status = 400,
                    Detail = "Obtain a valid CSRF token from GET /api/v1/auth/csrf and send it in the X-CSRF-TOKEN header."
                });
                return;
            }
        }
    }
    await next();
});

app.MapControllers();
app.MapHealthChecks("/health/live", new HealthCheckOptions { Predicate = _ => false });
app.MapHealthChecks("/health/ready");

app.Run();

public partial class Program { }
