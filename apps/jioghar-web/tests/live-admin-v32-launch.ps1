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
# New launch reads. Report readiness separately from permission failures and do not mutate business records.
if ($base -notmatch '^http://(localhost|127\.0\.0\.1):\d+$') { throw 'Only local dev endpoints allowed.' }
$admin=$null; $buyer=$null
$paths=@('/api/v1/admin/users','/api/v1/admin/customers/11111111-1111-1111-1111-111111110002/summary','/api/v1/crm/owner-intakes/queue','/api/v1/crm/sourcing-cases/queue','/api/v1/configuration/outreach-campaigns','/api/v1/admin/referrals/queue','/api/v1/billing/quotes/promos','/api/v1/admin/billing/refunds','/api/v1/documents/queue','/api/v1/billing/operating-costs','/api/v1/reporting/growth','/api/v1/reporting/conversion','/api/v1/reporting/contribution')
try {
 $admin=New-SeedSession '+919000000001' 'Administrator'
 $buyer=New-SeedSession '+919000000003' 'BuyerTenant'
 foreach($p in $paths){
  $web=Get-Status {Invoke-RestMethod "$base$p" -WebSession $admin.cookie}
  $native=Get-Status {Invoke-RestMethod "$base$p" -Headers $admin.bearer}
  $anonymous=Get-Status {Invoke-RestMethod "$base$p"}
  $denied=Get-Status {Invoke-RestMethod "$base$p" -Headers $buyer.bearer}
  Write-Output "$p cookie=$web bearer=$native anonymous=$anonymous customer=$denied"
  if($anonymous -ne 401 -or $denied -ne 403){throw 'Unauthorized access regression: '+$p}
 }
}finally{Close-SeedSession $admin;Close-SeedSession $buyer}