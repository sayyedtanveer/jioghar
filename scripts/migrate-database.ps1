$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")
$contexts = @(
    "ConfigurationDbContext",
    "IdentityDbContext",
    "CatalogueDbContext",
    "TrustAndVerificationDbContext",
    "CrmDbContext",
    "VisitsDbContext",
    "OffersAndDealsDbContext",
    "DocumentsDbContext",
    "ServiceBillingDbContext",
    "SupportDbContext",
    "CommunicationsDbContext"
)
foreach ($ctx in $contexts) {
    Write-Host "Applying migrations for $ctx..." -ForegroundColor Cyan
    dotnet ef database update --project src/JioGhar.Api/JioGhar.Api.csproj --context $ctx
}
