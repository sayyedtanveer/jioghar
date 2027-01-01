$ErrorActionPreference = "Stop"
$env:NG_CLI_ANALYTICS = "false"
Set-Location (Join-Path $PSScriptRoot "..\apps\jioghar-web")
npx ng serve consumer-web --port 4200
