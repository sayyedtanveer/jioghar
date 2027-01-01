$ErrorActionPreference = "Stop"
$live = Invoke-WebRequest -Uri "http://localhost:5000/health/live" -UseBasicParsing
$ready = Invoke-WebRequest -Uri "http://localhost:5000/health/ready" -UseBasicParsing
Write-Host "API /health/live  -> $($live.StatusCode)"
Write-Host "API /health/ready -> $($ready.StatusCode)"
