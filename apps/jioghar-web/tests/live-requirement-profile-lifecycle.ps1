## Seeded local development only; deletes only the QA record created by this script.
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
    $nativeBody.deviceLabel = 'Frontend resale read smoke'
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
function Read($session,[string]$resource,[switch]$Native){if($Native){Invoke-RestMethod "$base/api/v1/$resource" -Headers $session.bearer}else{Invoke-RestMethod "$base/api/v1/$resource" -WebSession $session.cookie}}
function Write-Profile($session,[string]$resource,[string]$method,[hashtable]$payload,[string]$etag='',[switch]$Native,[switch]$NoCsrf){
 $headers=@{}
 if($Native){$headers.Authorization=$session.bearer.Authorization}elseif($NoCsrf){$null=$session.cookie.Headers.Remove('X-CSRF-TOKEN');if($session.cookie.Headers.ContainsKey('X-CSRF-TOKEN')){throw 'CSRF header retained by session.'}}elseif(!$NoCsrf){$csrf=Read $session 'auth/csrf';$headers[$csrf.headerName]=$csrf.requestToken}
 if($etag){$headers['If-Match']=$etag}
 $args=@{Uri="$base/api/v1/$resource";Method=$method;Headers=$headers}
 if(!$Native){$args.WebSession=$session.cookie}
 if($payload){$args.ContentType='application/json';$args.Body=$payload|ConvertTo-Json -Depth 6}
 Invoke-RestMethod @args
}
$buyer=$null;$other=$null;$created='';$tag='qa-profile-'+[guid]::NewGuid().ToString('N')
$collection='catalogue/requirement-profiles';$csrfGap=$false
try{
 $buyer=New-SeedSession '+919000000003' 'BuyerTenant'
 $other=New-SeedSession '+919000000002' 'Owner'
 $payload=@{name=$tag;transactionType=2;localities=@('Panvel','New Panvel');minBudgetPaise=1234567;maxBudgetPaise=2300017;minAreaSqFt=450.5;minBedrooms=2;criteria=@(@{key='pet_friendly';importance=2;desiredBool=$true;weight=7});alertsEnabled=$false;alertChannel='InApp';alertFrequency='Daily';consentRecorded=$true}
 $noConsent=@{}+$payload;$noConsent.consentRecorded=$false
 Assert-That ((Get-Status {Write-Profile $buyer $collection Post $noConsent}) -eq 400) 'No save consent is rejected'
 $row=Write-Profile $buyer $collection Post $payload
 if(!$row.id -or $row.userId -ne $buyer.userId -or $row.name -ne $tag){throw 'Unexpected creation response; refusing change'}
 $created=$row.id;$resource="$collection/$created";Write-Output "Disposable profile id $created"
 $native=Read $buyer $resource -Native
 Assert-That ($native.id -eq $created -and $native.name -eq $tag -and $native.version -eq $row.version -and $native.maxBudgetPaise -eq 2300017 -and $native.userId -eq $buyer.userId) 'Cookie creation and bearer detail exact persisted identity and paise'
 Assert-That ((Get-Status {Read $other $resource -Native}) -eq 403) 'Other user cannot read profile'
 $etag='"v'+$native.version+'"'
 $updated=@{}+$payload;$updated.name=$tag+'-edited';$updated.minBudgetPaise=1400009;$updated.alertsEnabled=$true
 Assert-That ((Get-Status {Write-Profile $other $resource Put $updated $etag -Native}) -eq 403) 'Other user cannot update profile'
 $probe=@{}+$payload;$probe.name=$tag+'-csrf-probe'
 $csrfStatus=Get-Status {Write-Profile $buyer $resource Put $probe $etag -NoCsrf}
 Write-Output "No-CSRF update HTTP $csrfStatus"
 if($csrfStatus -in @(400,401,403)){Assert-That $true 'Cookie update without CSRF is rejected'}
 else{$csrfGap=$true;Write-Output 'FAIL: Cookie update without CSRF; backend enforcement required.'}
 # Resume from actual server revision; never assume the probe was rejected.
 $native=Read $buyer $resource -Native
 $etag='"v'+$native.version+'"'
 $null=Write-Profile $buyer $resource Put $updated $etag -Native
 $current=Read $buyer $resource
 Assert-That ($current.name -eq $updated.name -and $current.version -gt $native.version -and $current.minBudgetPaise -eq 1400009 -and $current.maxBudgetPaise -eq $native.maxBudgetPaise -and $current.localitiesJson -eq $native.localitiesJson -and $current.criteriaJson -eq $native.criteriaJson -and $current.alertsEnabled) 'Bearer update becomes exact cookie read-back with newer revision, preserved criteria and in-app alert preference'
 Assert-That ((Get-Status {Write-Profile $buyer $resource Put $payload $etag}) -eq 412) 'Stale update rejected with 412'
 $updated.alertsEnabled=$false;$currentTag='"v'+$current.version+'"'
 $null=Write-Profile $buyer $resource Put $updated $currentTag
 $current=Read $buyer $resource -Native
 Assert-That (!$current.alertsEnabled -and $current.name -eq $updated.name -and $current.minBudgetPaise -eq $updated.minBudgetPaise) 'Cookie alert opt-out persisted on bearer read'
 Assert-That ((Get-Status {Write-Profile $other $resource Delete $null $currentTag -Native}) -eq 403) 'Other user cannot remove profile'
 $null=Write-Profile $buyer $resource Delete $null ('"v'+$current.version+'"')
 Assert-That ((Get-Status {Read $buyer $resource -Native}) -eq 404) 'Removed profile detail no longer exists'
 $list=@(Read $buyer $collection -Native|ForEach-Object{$_})
 Assert-That (@($list|Where-Object{$_.id -eq $created}).Count -eq 0) 'Removed profile absent from owner-scoped list'
 $created=''
}finally{
 if($created -and $buyer){
   try{$existing=Read $buyer "$collection/$created";if($existing.userId -eq $buyer.userId -and $existing.name.StartsWith($tag)){$null=Write-Profile $buyer "$collection/$created" Delete $null ('"v'+$existing.version+'"')}}
   catch{Write-Warning 'Disposable QA profile cleanup needs review.'}
 }
 Close-SeedSession $buyer;Close-SeedSession $other
}

if($csrfGap){throw 'Requirement-profile CSRF negative test failed; positive results are reported separately.'}
