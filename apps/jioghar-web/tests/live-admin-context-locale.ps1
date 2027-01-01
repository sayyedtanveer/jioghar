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
# Local dev only. Separate admin sessions, reversible user locale preference only.
if ($base -notmatch '^http://(localhost|127\.0\.0\.1):\d+$') { throw 'Only local dev endpoints allowed.' }
$admin=$null;$buyer=$null;$original=$null;$restore=$false
try {
 $admin=New-SeedSession '+919000000010' 'Administrator'
 $buyer=New-SeedSession '+919000000003' 'BuyerTenant'
 $ownerId='11111111-1111-1111-1111-111111110002'
 $path="/api/v1/admin/users/$ownerId"
 $web=Invoke-RestMethod "$base$path" -WebSession $admin.cookie
 $native=Invoke-RestMethod "$base$path" -Headers $admin.bearer
 Assert-That ($web.id -eq $ownerId -and $native.id -eq $ownerId -and $web.fullName -eq $native.fullName) 'Persisted owner detail matches Administrator cookie and bearer'
 Assert-That ((Get-Status {Invoke-RestMethod "$base$path" -Headers $buyer.bearer}) -eq 403) 'Buyer denied owner account admin detail'
 Assert-That ((Get-Status {Invoke-RestMethod "$base$path"}) -eq 401) 'Anonymous denied owner account admin detail'
 $audit='/api/v1/admin/audit?page=1&limit=50'
 $auditWeb=@(Invoke-RestMethod "$base$audit" -WebSession $admin.cookie)
 $auditNative=@(Invoke-RestMethod "$base$audit" -Headers $admin.bearer)
 Assert-That ($auditWeb.Count -le 50 -and $auditNative.Count -le 50 -and ($auditWeb|Where-Object {-not $_.id}).Count -eq 0) 'Bounded audit results returned using both auth modes'
 Assert-That ((Get-Status {Invoke-RestMethod "$base$audit" -Headers $buyer.bearer}) -eq 403) 'Buyer denied audit'
 $languagePath="$base/api/v1/identity/language"
 $lang=Invoke-RestMethod $languagePath -WebSession $admin.cookie
 $original=$lang.preferredLanguage
 if ($original -notin @('en','hi-latn','mr')) { throw 'Original locale invalid; no update attempted' }
 $csrf=Invoke-RestMethod "$base/api/v1/auth/csrf" -WebSession $admin.cookie
 $headers=@{};$headers[$csrf.headerName]=$csrf.requestToken
 $target=if($original -eq 'mr'){'hi-latn'}else{'mr'}
 $data=@{preferredLanguage=$target}|ConvertTo-Json
 $restore=$true
 $missingCsrf=Get-Status {Invoke-RestMethod $languagePath -Method Put -WebSession $admin.cookie -ContentType 'application/json' -Body $data}
 Assert-That ($missingCsrf -in @(400,403)) "Missing CSRF rejected ($missingCsrf)"
 $restore=$true
 $null=Invoke-RestMethod $languagePath -Method Put -WebSession $admin.cookie -Headers $headers -ContentType 'application/json' -Body $data
 $nativeLocale=Invoke-RestMethod $languagePath -Headers $admin.bearer
 Assert-That ($nativeLocale.preferredLanguage -eq $target) 'Web locale change persisted and read back on bearer'
 $null=Invoke-RestMethod $languagePath -Method Put -Headers $admin.bearer -ContentType 'application/json' -Body (@{preferredLanguage='hi-latn'}|ConvertTo-Json)
 $cookieLocale=Invoke-RestMethod $languagePath -WebSession $admin.cookie
 Assert-That ($cookieLocale.preferredLanguage -eq 'hi-latn') 'Mobile locale change persisted and read back on web'
 $null=Invoke-RestMethod $languagePath -Method Put -Headers $admin.bearer -ContentType 'application/json' -Body (@{preferredLanguage=$original}|ConvertTo-Json)
 Assert-That ((Invoke-RestMethod $languagePath -WebSession $admin.cookie).preferredLanguage -eq $original) 'Original locale restored'
 $restore=$false
} finally {
 if($restore -and $admin -and $original){try{$null=Invoke-RestMethod "$base/api/v1/identity/language" -Method Put -Headers $admin.bearer -ContentType 'application/json' -Body (@{preferredLanguage=$original}|ConvertTo-Json);Write-Output 'Original locale restoration attempted.'}catch{Write-Warning 'Verify seeded second admin language manually.'}}
 Close-SeedSession $buyer;Close-SeedSession $admin
}