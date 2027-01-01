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
# Run against authorized local seeded QA only; no visits, offers or real records are changed.
$owner=$null;$buyer=$null;$profileId='';$cleanup=$null
function Write-Resource($session,[string]$resource,[string]$method,[hashtable]$body,[switch]$Native,[string]$version=''){
 $headers=@{}
 if($Native){$headers.Authorization=$session.bearer.Authorization}else{$csrf=Read $session 'auth/csrf';$headers[$csrf.headerName]=$csrf.requestToken}
 if($version){$headers['If-Match']=$version}
 $params=@{Uri="$base/api/v1/$resource";Method=$method;Headers=$headers}
 if(!$Native){$params.WebSession=$session.cookie}
 if($null -ne $body){$params.ContentType='application/json';$params.Body=$body|ConvertTo-Json -Depth 8}
 Invoke-RestMethod @params
}
function Alert($session,[string]$id,[switch]$Native){@((Read $session 'communications/search-alerts' -Native:$Native)|ForEach-Object{$_}|Where-Object{$_.requirementProfileId -eq $id})|Select-Object -First 1}
try{
 $owner=New-SeedSession '+919000000002' 'Owner'
 $buyer=New-SeedSession '+919000000003' 'BuyerTenant'
 $listing=@((Read $owner 'listings/my')|ForEach-Object{$_})|Select-Object -First 1
 if(!$listing){throw 'No owner listing available for local QA.'}
 $path="reporting/owner-listings/$($listing.id)/insights"
 $web=Read $owner $path
 $native=Read $owner $path -Native
 Assert-That ($web.listingId -eq $listing.id -and $native.listingId -eq $listing.id) 'Owner-scoped insight identity'
 $keys=@('deduplicatedViews','saves','enquiries','visits','offers')
 Assert-That (@($keys|Where-Object{$null -eq $web.$_ -or $web.$_ -lt 0 -or $web.$_ -ne $native.$_}).Count -eq 0 -and $web.freshnessUtc -and $native.freshnessUtc) 'Real nonnegative counts agree across cookie and bearer'
 Assert-That ((Get-Status {Read $buyer $path}) -in @(403,404)) 'Unrelated buyer denied owner insights'
 $payload=@{name="QA alert profile "+[guid]::NewGuid().ToString('N');transactionType=1;localities=@('Panvel');minBudgetPaise=$null;maxBudgetPaise=10000000;minAreaSqFt=$null;minBedrooms=$null;criteria=@();alertsEnabled=$true;alertChannel='InApp';alertFrequency='Daily';consentRecorded=$true}
 $created=Write-Resource $buyer 'catalogue/requirement-profiles' 'Post' $payload
 $profileId=$created.id
 if(!$profileId){throw 'No persisted QA profile ID returned.'}
 Write-Output "Disposable alert profile $profileId"
 $p=Read $buyer "catalogue/requirement-profiles/$profileId" -Native
 Assert-That ($p.id -eq $profileId -and $p.userId -eq $buyer.userId -and $p.consentRecorded -eq $true -and $p.alertsEnabled -eq $true) 'Explicit profile consent persisted'
 $sub=@{requirementProfileId=$profileId;channel='InApp';frequency='Daily';isEnabled=$true;quietStartHourIst=21;quietEndHourIst=8}
 $cleanup=@{}+$sub;$cleanup.isEnabled=$false
 Assert-That ((Get-Status {Write-Resource $owner 'communications/search-alerts' 'Put' $sub -Native}) -in @(403,404)) 'Cross-account subscription rejected'
 $null=Write-Resource $buyer 'communications/search-alerts' 'Put' $sub
 $a=Alert $buyer $profileId -Native
 Assert-That ($a.userId -eq $buyer.userId -and $a.isEnabled -eq $true -and $a.channel -eq 'InApp' -and $a.frequency -eq 'Daily' -and $a.quietStartHourIst -eq 21 -and $a.quietEndHourIst -eq 8) 'Cookie opt-in confirmed on bearer read'
 $null=Write-Resource $buyer 'communications/search-alerts' 'Put' $cleanup -Native
 $a=Alert $buyer $profileId
 Assert-That ($a.userId -eq $buyer.userId -and $a.isEnabled -eq $false -and $a.quietStartHourIst -eq 21 -and $a.quietEndHourIst -eq 8) 'Bearer opt-out confirmed on cookie read'
 $p=Read $buyer "catalogue/requirement-profiles/$profileId"
 $null=Write-Resource $buyer "catalogue/requirement-profiles/$profileId" 'Delete' $null -version ('"v'+$p.version+'"')
 Assert-That ((Get-Status {Read $buyer "catalogue/requirement-profiles/$profileId"}) -eq 404) 'Disposable profile deleted'
 $a=Alert $buyer $profileId
 Assert-That (!$a -or !$a.isEnabled) 'No enabled subscription remains after cleanup'
 $profileId=''
}finally{
 if($profileId -and $buyer){try{if($cleanup){$null=Write-Resource $buyer 'communications/search-alerts' 'Put' $cleanup -Native};$p=Read $buyer "catalogue/requirement-profiles/$profileId";$null=Write-Resource $buyer "catalogue/requirement-profiles/$profileId" 'Delete' $null -version ('"v'+$p.version+'"')}catch{Write-Warning "Disposable profile cleanup could not be confirmed: $profileId"}}
 Close-SeedSession $buyer;Close-SeedSession $owner
}