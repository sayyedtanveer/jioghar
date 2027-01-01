$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")
dotnet run --project src/JioGhar.Api/JioGhar.Api.csproj --launch-profile JioGhar.Api
