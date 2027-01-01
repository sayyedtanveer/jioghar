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
# Authorized seeded development accounts; created QA intake is always withdrawn by seeded administrator.
$owner=$null;$buyer=$null;$admin=$null;$id=''
function Write-Resource($session,[string]$resource,[hashtable]$body,[string]$idem='',[switch]$Native,[switch]$NoCsrf){
 $headers=@{}
 if($Native){$headers.Authorization=$session.bearer.Authorization}
 elseif($NoCsrf){$null=$session.cookie.Headers.Remove('X-CSRF-TOKEN');if($session.cookie.Headers.ContainsKey('X-CSRF-TOKEN')){throw 'CSRF header retained by session.'}}
 else{$csrf=Read $session 'auth/csrf';$headers[$csrf.headerName]=$csrf.requestToken}
 if($idem){$headers['Idempotency-Key']=$idem}
 $params=@{Uri="$base/api/v1/$resource";Method='Post';ContentType='application/json';Headers=$headers;Body=($body|ConvertTo-Json -Depth 6)}
 if(!$Native){$params.WebSession=$session.cookie}
 Invoke-RestMethod @params
}
try{
 $owner=New-SeedSession '+919000000002' 'Owner'
 $buyer=New-SeedSession '+919000000003' 'BuyerTenant'
 $admin=New-SeedSession '+919000000001' 'Administrator'
 $listing=@((Read $owner 'listings/my')|ForEach-Object{$_})|Where-Object{$_.pincode -match '^[1-9][0-9]{5}$'}|Select-Object -First 1
 if(!$listing){throw 'No owned QA listing locality/pincode available.'}
 $tag='QA E2E '+[guid]::NewGuid().ToString('N').Substring(0,10)
 # The obsolete verifiedContact caller field must be ignored. Never use a fabricated real-looking number.
 $payload=@{verifiedContact='server-derived';transactionIntent='Rent';locality=$listing.locality;pincode=$listing.pincode;configuration=$tag;indicativeAmountPaise=2400000;assistanceRequested=$true;sourceChannel='Direct';campaignCode=$null;consentRecorded=$true}
 $noConsent=@{}+$payload;$noConsent.consentRecorded=$false
 Assert-That ((Get-Status {Write-Resource $owner 'crm/owner-intakes' $noConsent "$tag-no-consent" -Native}) -eq 400) 'Explicit assistance consent required'
 $csrf=Get-Status {Write-Resource $owner 'crm/owner-intakes' $payload "$tag-no-csrf" -NoCsrf}
 if($csrf -notin @(400,403)){ $bad=@((Read $owner 'crm/owner-intakes/my')|ForEach-Object{$_})|Where-Object{$_.configuration -eq $tag}|Select-Object -First 1;if($bad){$id=$bad.id};throw "Missing-CSRF request unexpectedly returned HTTP $csrf"}
 Assert-That $true "Cookie create without CSRF rejected ($csrf)"
 $row=Write-Resource $owner 'crm/owner-intakes' $payload "$tag-create"
 $id=$row.id;if(!$id){throw 'No persisted intake identifier.'}
 Write-Output "QA intake $id"
 Assert-That ($row.ownerUserId -eq $owner.userId -and ($row.verifiedContact -replace '^\+','') -eq '919000000002' -and $row.assistanceRequested -eq $true) 'Server derives contact from verified owner identity, not caller field'
 $native=@((Read $owner 'crm/owner-intakes/my' -Native)|ForEach-Object{$_})|Where-Object{$_.id -eq $id}|Select-Object -First 1
 Assert-That ($native.ownerUserId -eq $owner.userId -and $native.configuration -eq $tag -and $native.indicativeAmountPaise -eq $payload.indicativeAmountPaise) 'Cookie create confirmed in bearer own tracker'
 $again=Write-Resource $owner 'crm/owner-intakes' $payload "$tag-create" -Native
 Assert-That ($again.id -eq $id) 'Same actor and idempotency key return same intake'
 $changed=@{}+$payload;$changed.transactionIntent='Sale'
 Assert-That ((Get-Status {Write-Resource $owner 'crm/owner-intakes' $changed "$tag-create" -Native}) -eq 409) 'Changed intent with same key refused'
 Assert-That (@((Read $buyer 'crm/owner-intakes/my' -Native)|ForEach-Object{$_}|Where-Object{$_.id -eq $id}).Count -eq 0) 'Other customer cannot list QA intake'
 Assert-That ((Get-Status {Read $buyer "crm/owner-intakes/$id"}) -in @(403,404)) 'Other customer denied staff intake detail'
 $detail=Read $admin "crm/owner-intakes/$id"
 Assert-That ($detail.id -eq $id -and $detail.maskedContact -and !$detail.verifiedContact -and !$detail.idempotencyKey) 'Staff detail exposes only masked contact'
 $rm=@((Read $admin 'crm/staff/eligible?role=RelationshipManager')|ForEach-Object{$_})|Select-Object -First 1
 if(!$rm.id){throw 'No eligible relationship manager in seeded QA.'}
 $follow=[DateTimeOffset]::UtcNow.AddDays(2).ToString('o')
 $null=Write-Resource $admin "crm/owner-intakes/$id/assign" @{staffUserId=$rm.id;followUpAtUtc=$follow}
 Assert-That ((Read $admin "crm/owner-intakes/$id").assignedStaffUserId -eq $rm.id) 'Staff assignment persists'
 $null=Write-Resource $admin "crm/owner-intakes/$id/schedule" @{visitAtUtc=$follow;notes='QA appointment only'}
 $native=@((Read $owner 'crm/owner-intakes/my' -Native)|ForEach-Object{$_})|Where-Object{$_.id -eq $id}|Select-Object -First 1
 Assert-That ("$($native.status)" -in @('AssistanceScheduled','4') -and ([DateTimeOffset]$native.followUpAtUtc).ToUnixTimeSeconds() -eq ([DateTimeOffset]$follow).ToUnixTimeSeconds()) 'Staff appointment date and status persist in owner native tracker'
 Assert-That ((Get-Status {Write-Resource $buyer "crm/owner-intakes/$id/cancel" @{reason='QA denial'} -Native}) -in @(403,404)) 'Unrelated customer cannot cancel intake'
 $null=Write-Resource $admin "crm/owner-intakes/$id/cancel" @{reason='Frontend QA cleanup'}
 $native=@((Read $owner 'crm/owner-intakes/my' -Native)|ForEach-Object{$_})|Where-Object{$_.id -eq $id}|Select-Object -First 1
 Assert-That ("$($native.status)" -in @('Withdrawn','10') -and !$native.followUpAtUtc) 'QA withdrawal persisted and follow-up cleared'
 $id=''
}finally{
 if($id -and $admin){try{$detail=Read $admin "crm/owner-intakes/$id";if($detail.sourceChannel -eq 'Direct' -and $detail.configuration -like 'QA E2E*'){$null=Write-Resource $admin "crm/owner-intakes/$id/cancel" @{reason='Frontend QA cleanup'}}}catch{Write-Warning "QA intake cleanup could not be confirmed: $id"}}
 Close-SeedSession $owner;Close-SeedSession $buyer;Close-SeedSession $admin
}