# Local development seeded users only. Disposable sourcing request is withdrawn, not deleted.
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
function Write-Command($session,[string]$resource,[hashtable]$body,[string]$idem='',[switch]$Native){
 $headers=@{}
 if($Native){$headers.Authorization=$session.bearer.Authorization}else{$csrf=Read $session 'auth/csrf';$headers[$csrf.headerName]=$csrf.requestToken}
 if($idem){$headers['Idempotency-Key']=$idem}
 if($Native){Invoke-RestMethod "$base/api/v1/$resource" -Method Post -ContentType 'application/json' -Headers $headers -Body ($body|ConvertTo-Json -Depth 6)}
 else{Invoke-RestMethod "$base/api/v1/$resource" -Method Post -ContentType 'application/json' -WebSession $session.cookie -Headers $headers -Body ($body|ConvertTo-Json -Depth 6)}
}
$buyer=$null;$owner=$null;$admin=$null;$createdId='';$tag='qa-frontend-sourcing-'+[Guid]::NewGuid().ToString('N')
try{
 $owner=New-SeedSession '+919000000002' 'Owner'
 $buyer=New-SeedSession '+919000000003' 'BuyerTenant'
 $admin=New-SeedSession '+919000000001' 'Administrator'
 $intakes=@(Read $owner 'crm/owner-intakes/my'|ForEach-Object{$_});$nativeIntakes=@(Read $owner 'crm/owner-intakes/my' -Native|ForEach-Object{$_})
 Assert-That ($intakes.Count -gt 0 -and @($intakes|Where-Object{$_.ownerUserId -ne $owner.userId}).Count -eq 0) 'Owner retrieves persisted own intake records only'
 Assert-That ((($intakes.id|Sort-Object)-join ',') -eq (($nativeIntakes.id|Sort-Object)-join ',')) 'Owner intake history matches cookie and bearer'
 Assert-That (@(Read $buyer 'crm/owner-intakes/my'|ForEach-Object{$_}|Where-Object{$_.id -in $intakes.id}).Count -eq 0) 'Buyer cannot see owner intake history'
 $listing=@(Invoke-RestMethod "$base/api/v1/listings/search"|ForEach-Object{$_}|Where-Object{$_.status -eq 'Published' -and $_.transactionType -eq 'Rent'})|Select-Object -First 1
 if(!$listing){throw 'No published development rental.'}
 $payload=@{profileId=$null;transactionIntent='Rent';localities=@($listing.locality);minBudgetPaise=$null;maxBudgetPaise=$listing.askingAmountPaise+137;configuration='6 BHK';desiredTiming='Flexible';contactPreference='InApp';consentRecorded=$true}
 $without=@{}+$payload;$without.consentRecorded=$false
 Assert-That ((Get-Status {Write-Command $buyer 'crm/sourcing-cases' $without "$tag-no-consent"}) -eq 400) 'No consent cannot create sourcing'
 $row=Write-Command $buyer 'crm/sourcing-cases' $payload $tag
 if(!$row.id -or $row.customerUserId -ne $buyer.userId -or $row.idempotencyKey -ne $tag){throw 'Unexpected sourcing receipt; refusing further mutation'}
 $createdId=$row.id;Write-Output "QA sourcing ID $createdId"
 $w=@(Read $buyer 'crm/sourcing-cases/my'|ForEach-Object{$_}|Where-Object{$_.id -eq $createdId})
 $n=@(Read $buyer 'crm/sourcing-cases/my' -Native|ForEach-Object{$_}|Where-Object{$_.id -eq $createdId})
 Assert-That ($w.Count -eq 1 -and $n.Count -eq 1 -and $w[0].maxBudgetPaise -eq $payload.maxBudgetPaise -and $n[0].localitiesJson -eq $w[0].localitiesJson) 'New sourcing request matches persisted cookie and bearer data'
 $again=Write-Command $buyer 'crm/sourcing-cases' $payload $tag
 Assert-That ($again.id -eq $createdId) 'Same idempotency key and body returns existing case'
 Assert-That (@(Read $owner 'crm/sourcing-cases/my'|ForEach-Object{$_}|Where-Object{$_.id -eq $createdId}).Count -eq 0) 'Owner cannot see buyer case in own history'
 Assert-That ((Get-Status {Write-Command $owner "crm/sourcing-cases/$createdId/close" @{status=11;reason='QA denial'}}) -eq 403) 'Cross-account withdrawal denied'
 Assert-That ((Get-Status {Write-Command $buyer "crm/sourcing-cases/$createdId/close" @{status=7;reason='QA prohibited conversion'}}) -eq 422) 'Customer cannot fabricate converted status'
 $null=Write-Command $admin "crm/sourcing-cases/$createdId/match-links" @{listingIds=@($listing.listingId)}
 $match=@(Read $buyer 'crm/sourcing-cases/my' -Native|ForEach-Object{$_}|Where-Object{$_.id -eq $createdId})[0]
 Assert-That ("$($match.status)" -in @('SuitableMatchesAvailable','4') -and @($match.linkedListingIdsJson|ConvertFrom-Json) -contains $listing.listingId) 'Staff linked published property visible in customer bearer history'
 $null=Write-Command $buyer "crm/sourcing-cases/$createdId/close" @{status=11;reason='QA frontend customer withdrawal'} -Native
 $final=@(Read $buyer 'crm/sourcing-cases/my'|ForEach-Object{$_}|Where-Object{$_.id -eq $createdId})[0]
 Assert-That ("$($final.status)" -in @('Withdrawn','11')) 'Native withdrawal persisted in web customer history'
}finally{
 try{if($createdId -and $buyer){$exact=@(Read $buyer 'crm/sourcing-cases/my'|ForEach-Object{$_}|Where-Object{$_.id -eq $createdId -and $_.idempotencyKey -eq $tag});if($exact.Count -ne 1){throw 'Cannot confirm QA case ownership/identity'};if("$($exact[0].status)" -notin @('Withdrawn','11')){$null=Write-Command $buyer "crm/sourcing-cases/$createdId/close" @{status=11;reason='QA cleanup'}};Assert-That (@(Read $buyer 'crm/sourcing-cases/my'|ForEach-Object{$_}|Where-Object{$_.id -eq $createdId -and "$($_.status)" -in @('Withdrawn','11')}).Count -eq 1) 'QA case final Withdrawn'}}
 finally{Close-SeedSession $buyer;Close-SeedSession $owner;Close-SeedSession $admin}
}