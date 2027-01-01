$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")
dotnet run --project src/JioGhar.Worker/JioGhar.Worker.csproj
