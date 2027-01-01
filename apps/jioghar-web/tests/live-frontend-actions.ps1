# Development-only frontend command smoke. Creates a QA visit and non-final QA offer, then cancels/withdraws both.
# Never accepts an offer, triggers a payment, or alters a closed deal.
[CmdletBinding()]
param([Parameter(Mandatory=$true)][string] $QaListingId)
$ErrorActionPreference = 'Stop'
$base = 'http://localhost:5000'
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
function Get-OwnDeals($session, [string] $label) {
    $cookieDeals = @(Invoke-RestMethod "$base/api/v1/deals/my" -WebSession $session.cookie)
    $nativeDeals = @(Invoke-RestMethod "$base/api/v1/deals/my" -Headers $session.bearer)
    # PowerShell may wrap a returned JSON array as one value; pipeline enumerates its members.
    $cookieIds = @( $cookieDeals | ForEach-Object { $_ } | ForEach-Object { $_.id } | Sort-Object )
    $nativeIds = @( $nativeDeals | ForEach-Object { $_ } | ForEach-Object { $_.id } | Sort-Object )
    Assert-That (($cookieIds -join ',') -eq ($nativeIds -join ',')) "$label web/native deal references match"
}

$owner=$null; $buyer=$null; $admin=$null; $rm=$null; $visitId=$null; $offerId=$null
function Write-Buyer([string]$path,[hashtable]$payload) {
 $csrf=Invoke-RestMethod "$base/api/v1/auth/csrf" -WebSession $buyer.cookie
 $headers=@{}; $headers[$csrf.headerName]=$csrf.requestToken
 Invoke-RestMethod "$base$path" -Method Post -ContentType 'application/json' -WebSession $buyer.cookie -Headers $headers -Body ($payload|ConvertTo-Json -Compress)
}
try {
 $owner=New-SeedSession '+919000000002' 'Owner'
 $buyer=New-SeedSession '+919000000003' 'BuyerTenant'
 $rm=New-SeedSession '+919000000004' 'RelationshipManager'
 $listing=Invoke-RestMethod "$base/api/v1/listings/$QaListingId"
 $owned=@(Invoke-RestMethod "$base/api/v1/listings/my" -WebSession $owner.cookie) | ForEach-Object {$_}
 Assert-That ($listing.status -eq 'Published' -and $listing.headline -match '\([A-D]-\d+\)$' -and ($owned|Where-Object id -eq $QaListingId)) 'Explicit backend QA resale listing belongs to seeded owner'
 $slots=@(Invoke-RestMethod "$base/api/v1/visits/slots/$QaListingId") | ForEach-Object {$_}
 $slots=@($slots|Where-Object {[DateTimeOffset]$_.slotStartUtc -gt [DateTimeOffset]::UtcNow})
 Assert-That ($slots.Count -ge 2) 'API returns future visit slots'
 $v=Write-Buyer '/api/v1/visits' @{listingId=$QaListingId;propertyId=$listing.propertyId;slotStartUtc=([DateTimeOffset]$slots[0].slotStartUtc).ToUniversalTime().ToString("o");slotEndUtc=([DateTimeOffset]$slots[0].slotEndUtc).ToUniversalTime().ToString("o")}
 $visitId=$v.id
 Assert-That ($visitId -and $v.status -eq 'AwaitingOwner') 'Buyer requested actual visit (not falsely confirmed)'
 $mobile=Invoke-RestMethod "$base/api/v1/visits/my" -Headers $buyer.bearer
 Assert-That (($mobile|Where-Object id -eq $visitId).status -eq $v.status) 'New visit visible through mobile bearer'
 $ownerVisits=Invoke-RestMethod "$base/api/v1/visits/listing/$QaListingId" -WebSession $owner.cookie
 Assert-That ([bool]($ownerVisits|Where-Object id -eq $visitId)) 'Owner sees same visit'
 Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/visits/$visitId/cancel" -Method Post -Headers $owner.bearer -ContentType application/json -Body '{"reason":"unauthorized QA probe"}'}) -eq 403) 'Owner cannot cancel buyer visit through buyer endpoint'
 $null=Invoke-RestMethod "$base/api/v1/visits/$visitId/reschedule" -Method Post -Headers $buyer.bearer -ContentType application/json -Body (@{slotStartUtc=([DateTimeOffset]$slots[1].slotStartUtc).ToUniversalTime().ToString("o");slotEndUtc=([DateTimeOffset]$slots[1].slotEndUtc).ToUniversalTime().ToString("o")}|ConvertTo-Json)
 $webRows=Invoke-RestMethod "$base/api/v1/visits/my" -WebSession $buyer.cookie; $web=$webRows | Where-Object id -eq $visitId
 Assert-That ([DateTimeOffset]$web.slotStartUtc -eq [DateTimeOffset]$slots[1].slotStartUtc) 'Native reschedule is visible on web'
 $null=Write-Buyer "/api/v1/visits/$visitId/cancel" @{reason='Frontend QA completed; no real appointment'}
 $finalRows=Invoke-RestMethod "$base/api/v1/visits/my" -Headers $buyer.bearer; $vfinal=$finalRows|Where-Object id -eq $visitId
 Assert-That ($vfinal.status -eq 'Cancelled') 'Web cancellation persisted; native read confirms'
 $visitId=$null
 $offer=Write-Buyer '/api/v1/offers' @{listingId=$QaListingId;amountPaise=$listing.askingAmountPaise;expiresAtUtc=[DateTimeOffset]::UtcNow.AddHours(1).ToString('o');nonFinalTermsAcknowledged=$true}
 $offerId=$offer.id
 Assert-That ($offerId -and $offer.status -eq 'Submitted') 'Non-final offer persisted through web'
 $ownerOfferRows=Invoke-RestMethod "$base/api/v1/offers/my" -Headers $owner.bearer; $ownerOffer=$ownerOfferRows | Where-Object id -eq $offerId
 Assert-That ($ownerOffer.id -eq $offerId -and $ownerOffer.amountPaise -eq $listing.askingAmountPaise -and $ownerOffer.buyerUserId -eq $buyer.userId) 'Owner mobile sees identical real offer'
 $buyerDetail=Invoke-RestMethod "$base/api/v1/offers/$offerId" -WebSession $buyer.cookie
 $ownerDetail=Invoke-RestMethod "$base/api/v1/offers/$offerId" -Headers $owner.bearer
 Assert-That ($buyerDetail.id -eq $offerId -and $buyerDetail.revisionNumber -eq $ownerDetail.revisionNumber -and $buyerDetail.amountPaise -eq $ownerDetail.amountPaise -and $buyerDetail.allowedActions -contains 'withdraw' -and $buyerDetail.allowedActions -notcontains 'accept' -and $ownerDetail.allowedActions -contains 'accept') 'Participant detail and role-specific offer permissions agree'
 Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/offers/$offerId" -Headers $rm.bearer}) -eq 403) 'Unrelated relationship manager denied offer detail'
 Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/offers/$offerId/accept?expectedRevision=1" -Method Post -Headers $buyer.bearer -ContentType application/json -Body '{}'}) -eq 403) 'Buyer cannot accept own offer'
 $null=Invoke-RestMethod "$base/api/v1/offers/$offerId/withdraw" -Method Post -Headers $buyer.bearer -ContentType application/json -Body '{}'
 $withdrawnRows=Invoke-RestMethod "$base/api/v1/offers/my" -WebSession $owner.cookie; $withdrawn=$withdrawnRows | Where-Object id -eq $offerId
 Assert-That ($withdrawn.status -eq 'Withdrawn') 'Native withdrawal visible to owner web'
 $withdrawnDetail=Invoke-RestMethod "$base/api/v1/offers/$offerId" -WebSession $owner.cookie
 Assert-That ($withdrawnDetail.status -eq 'Withdrawn' -and @($withdrawnDetail.allowedActions).Count -eq 0 -and $withdrawnDetail.revisionNumber -eq $withdrawn.revisionNumber) 'Terminal offer detail readback matches list, with no actions'
 $offerId=$null
 $staff=Invoke-RestMethod "$base/api/v1/crm/staff/eligible?role=RelationshipManager" -Headers $rm.bearer
 Assert-That ([bool]($staff|Where-Object {$_.role -eq 'RelationshipManager' -and $_.id -eq $rm.userId})) 'Eligible RM can read their directory entry'
 Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/crm/staff/eligible?role=RelationshipManager" -Headers $buyer.bearer}) -eq 403) 'Buyer cannot read staff directory'
 $draft=$owned|Where-Object status -eq 'Draft'|Select-Object -First 1
 if($draft){
  $d=Invoke-RestMethod "$base/api/v1/listings/$($draft.id)" -Headers $owner.bearer
  $payload=@{draftStep=$d.draftStep;draftPayloadJson=$d.draftPayloadJson;headline=$d.headline;askingAmountPaise=$d.askingAmountPaise;changeSummary='QA stale rejection only'}|ConvertTo-Json
  Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/listings/$($draft.id)/draft" -Method Put -Headers $owner.bearer -ContentType application/json -Body $payload}) -eq 428) 'Draft save without revision refused'
  $stale=@{}+$owner.bearer;$stale['If-Match']='"0"'
  Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/listings/$($draft.id)/draft" -Method Put -Headers $stale -ContentType application/json -Body $payload}) -eq 412) 'Stale revision refused'
  Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/listings/$($draft.id)/corrections" -Headers $buyer.bearer}) -eq 403) 'Buyer cannot see owner correction requests'
 }
 Write-Output 'PASS: frontend command smoke completed; QA visit cancelled and QA offer withdrawn.'
} finally {
 if($visitId -and $buyer){try{$null=Write-Buyer "/api/v1/visits/$visitId/cancel" @{reason='Cleanup after frontend QA'}}catch{Write-Warning 'QA visit cleanup not confirmed.'}}
 if($offerId -and $buyer){try{$null=Invoke-RestMethod "$base/api/v1/offers/$offerId/withdraw" -Method Post -Headers $buyer.bearer -ContentType application/json -Body '{}'}catch{Write-Warning 'QA offer cleanup not confirmed.'}}
 Close-SeedSession $rm;Close-SeedSession $buyer;Close-SeedSession $owner
}
