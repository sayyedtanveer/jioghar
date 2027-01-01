$ErrorActionPreference = "Stop"
$scriptsDir = $PSScriptRoot
Write-Host "Starting JioGhar API (5000), Worker, Consumer Web (4200), Staff Web (4201)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-File", (Join-Path $scriptsDir "start-api.ps1")
Start-Process powershell -ArgumentList "-NoExit", "-File", (Join-Path $scriptsDir "start-worker.ps1")
Start-Process powershell -ArgumentList "-NoExit", "-File", (Join-Path $scriptsDir "start-consumer.ps1")
Start-Process powershell -ArgumentList "-NoExit", "-File", (Join-Path $scriptsDir "start-staff.ps1")
