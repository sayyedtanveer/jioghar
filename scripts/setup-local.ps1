$ErrorActionPreference = "Stop"
Write-Host "=== JioGhar Local Environment Check ===" -ForegroundColor Cyan

$dotnetVer = dotnet --version
Write-Host "[OK] .NET SDK: $dotnetVer"
$nodeVer = node -v
Write-Host "[OK] Node.js: $nodeVer"

$psqlPath = "C:\Program Files\PostgreSQL\17\bin\psql.exe"
if (Test-Path $psqlPath) {
    $pgVer = & $psqlPath --version
    Write-Host "[OK] PostgreSQL: $pgVer"
} else {
    Write-Warning "PostgreSQL 17 binary not found at $psqlPath"
}

$port5432 = Test-NetConnection -ComputerName localhost -Port 5432 -InformationLevel Quiet -WarningAction SilentlyContinue
Write-Host "PostgreSQL localhost:5432 reachable: $port5432"

Write-Host "`nTo configure your local connection string safely (never commit passwords):" -ForegroundColor Yellow
Write-Host 'dotnet user-secrets init --project src/JioGhar.Api/JioGhar.Api.csproj'
Write-Host 'dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=jioghar_dev;Username=jioghar;Password=<YOUR_PASSWORD>" --project src/JioGhar.Api/JioGhar.Api.csproj'
