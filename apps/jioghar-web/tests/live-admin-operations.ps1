# Development-only admin runtime validation. Audited report export plus reads and deliberately denied commands; no business mutations.
$ErrorActionPreference = 'Stop'
$base = if ($env:JIOGHAR_API_BASE) { $env:JIOGHAR_API_BASE } else { 'http://localhost:5000' }
function Get-Status ([scriptblock] $request) {
    try { & $request | Out-Null; return 200 }
    catch { if ($_.Exception.Response) { return [int]$_.Exception.Response.StatusCode }; throw }
}
function Assert-That ([bool] $condition, [string] $label) {
    if (!$condition) { throw "FAIL: $label" }
    Write-Output "PASS: $label"
}
function New-Challenge ([string] $target) {
    $c = Invoke-RestMethod "$base/api/v1/auth/otp/challenge" -Method Post -ContentType 'application/json' -Body (@{mobileOrEmail=$target;channel='sms'}|ConvertTo-Json)
    if (!$c.devOnlyOtpHint) { throw 'Development-only OTP hint not available; refusing to continue.' }
    return @{challengeId=$c.challengeId; code=$c.devOnlyOtpHint; adultDeclared=$true}
}
function New-SeedSession ([string] $target, [string] $role) {
    $body = New-Challenge $target
    $null = Invoke-RestMethod "$base/api/v1/auth/otp/verify" -Method Post -ContentType 'application/json' -Body ($body|ConvertTo-Json) -SessionVariable cookie
    $me = Invoke-RestMethod "$base/api/v1/auth/me" -WebSession $cookie
    if ($me.roles -notcontains $role) { throw 'Unexpected seeded web role' }
    $nativeBody = New-Challenge $target
    $nativeBody.deviceLabel = 'Frontend admin V3.1 validation smoke'
    $native = Invoke-RestMethod "$base/api/v1/auth/mobile/otp/verify" -Method Post -ContentType 'application/json' -Body ($nativeBody|ConvertTo-Json)
    if (!$native.accessToken -or $native.roles -notcontains $role -or $me.userId -ne $native.userId) { throw 'Unexpected seeded native identity' }
    return @{cookie=$cookie; bearer=@{Authorization="Bearer $($native.accessToken)"}; refresh=$native.refreshToken; userId=$me.userId}
}
function Close-SeedSession ($session) {
    if (!$session) { return }
    try {
        $csrf = Invoke-RestMethod "$base/api/v1/auth/csrf" -WebSession $session.cookie
        $headers = @{}; $headers[$csrf.headerName] = $csrf.requestToken
        $null = Invoke-RestMethod "$base/api/v1/auth/logout" -Method Post -WebSession $session.cookie -Headers $headers
    } catch { Write-Warning 'Web smoke session cleanup was not confirmed.' }
    try {
        $null = Invoke-RestMethod "$base/api/v1/auth/mobile/logout" -Method Post -Headers $session.bearer -ContentType 'application/json' -Body (@{refreshToken=$session.refresh}|ConvertTo-Json)
    } catch { Write-Warning 'Native smoke session cleanup was not confirmed.' }
}
# New V3.1 admin read contracts only. No administrative mutations; disposable login sessions cleaned up.
if ($base -notmatch '^http://(localhost|127\.0\.0\.1):\d+$') { throw 'Only local dev endpoints allowed.' }
$admin=$null;$buyer=$null
$passed=0;$failed=0
function Verify([bool]$result,[string]$name){if($result){$script:passed++;Write-Output "PASS: $name"}else{$script:failed++;Write-Output "FAIL: $name"}}
try{
 $admin=New-SeedSession '+919000000001' 'Administrator'
 $buyer=New-SeedSession '+919000000003' 'BuyerTenant'
 Verify ($admin.userId -ne $buyer.userId) 'Approved distinct seeded identities (web/native)'
 $kinds=@('media','policies','restrictions','batches','pois','providers','jobs','audit','history')
 $index=0
 $paths=@('/api/v1/media/queue?page=1&pageSize=20','/api/v1/configuration/match-policies','/api/v1/admin/restrictions?activeOnly=true','/api/v1/imports/properties/batches','/api/v1/admin/content/pois','/api/v1/admin/operations/provider-health','/api/v1/admin/operations/failed-jobs','/api/v1/admin/audit?page=1&limit=10')
 $defs=Invoke-RestMethod "$base/api/v1/configuration/property-attributes" -WebSession $admin.cookie
 if(@($defs).Count -gt 0){$paths+=('/api/v1/configuration/property-attributes/'+$defs[0].id+'/history')}
 foreach($p in $paths){
  $web=Get-Status {Invoke-RestMethod "$base$p" -WebSession $admin.cookie}
  $native=Get-Status {Invoke-RestMethod "$base$p" -Headers $admin.bearer}
  $anonymous=Get-Status {Invoke-RestMethod "$base$p"}
  $denied=Get-Status {Invoke-RestMethod "$base$p" -Headers $buyer.bearer}
  Verify ($web -eq 200) "Admin cookie $p (HTTP $web)"
  Verify ($native -eq 200) "Admin bearer $p (HTTP $native)"
  Verify ($anonymous -eq 401) "Anonymous denied $p (HTTP $anonymous)"
  Verify ($denied -eq 403) "Buyer denied $p (HTTP $denied)"
  if($web -eq 200){
   $payload=(Invoke-WebRequest "$base$p" -WebSession $admin.cookie).Content
   $kind=$kinds[$index]
   $argsForNode=@($kind);if($kind -eq 'history'){$argsForNode+=@($defs[0].id,$defs[0].attributeKey)}
   $payload | node --preserve-symlinks --preserve-symlinks-main "$PSScriptRoot/validate-admin-runtime-response.cjs" @argsForNode
   Verify ($LASTEXITCODE -eq 0) "Frontend strict DTO validator $kind"
  }
  $index++
 }
 try{
  $sample=Invoke-RestMethod "$base/api/v1/admin/audit?page=1&limit=10" -WebSession $admin.cookie
  if(@($sample).Count -gt 0){$event=[uri]::EscapeDataString($sample[0].action);$filtered=Invoke-RestMethod "$base/api/v1/admin/audit?page=1&limit=10&eventType=$event" -WebSession $admin.cookie;Verify (@($filtered).Count -gt 0 -and @($filtered | Where-Object {$_.action -ne $sample[0].action}).Count -eq 0) 'Server returned exact audit event filter'}
 }catch{Verify $false 'Audit filter read'}
 Write-Output "Runtime assertions: $passed passed, $failed failed."
 if($failed -gt 0){throw 'Some new read contracts are not verified on the currently running API.'}
}finally{Close-SeedSession $admin;Close-SeedSession $buyer}