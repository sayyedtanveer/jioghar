$ErrorActionPreference = "Stop"
$env:NG_CLI_ANALYTICS = "false"
Set-Location (Join-Path $PSScriptRoot "..\apps\jioghar-web")
npx ng serve staff-web --port 4201
