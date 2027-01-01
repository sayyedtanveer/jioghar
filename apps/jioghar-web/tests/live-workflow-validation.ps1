# Development-only workflow smoke. Reads a pre-existing case and validates a deliberately invalid import row; no import or transaction mutation.
[CmdletBinding()]
param([Parameter(Mandatory=$true)][Guid] $ClosedDealId)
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
    $nativeBody.deviceLabel = 'Frontend workflow validation smoke'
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
$owner=$null; $buyer=$null; $admin=$null
try {
    Assert-That ((Get-Status { Invoke-RestMethod "$base/api/v1/loan/applications/$ClosedDealId" }) -eq 401) 'Anonymous loan tracking denied'
    $buyer=New-SeedSession '+919000000003' 'BuyerTenant'
    $owner=New-SeedSession '+919000000002' 'Owner'
    $admin=New-SeedSession '+919000000001' 'Administrator'
    $buyerDeals=Invoke-RestMethod "$base/api/v1/deals/my" -WebSession $buyer.cookie
    Assert-That ($null -ne ($buyerDeals | Where-Object id -eq $ClosedDealId)) 'Selected persisted deal belongs to seeded buyer'
    $web=Invoke-RestMethod "$base/api/v1/loan/applications/$ClosedDealId" -WebSession $buyer.cookie
    $mobile=Invoke-RestMethod "$base/api/v1/loan/applications/$ClosedDealId" -Headers $buyer.bearer
    Assert-That ((ConvertTo-Json -InputObject $web -Depth 6 -Compress) -eq (ConvertTo-Json -InputObject $mobile -Depth 6 -Compress)) 'Buyer loan tracking records match cookie and bearer'
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/loan/applications/$ClosedDealId" -WebSession $owner.cookie}) -eq 403) 'Seller cookie denied buyer loan records'
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/loan/applications/$ClosedDealId" -Headers $owner.bearer}) -eq 403) 'Seller bearer denied buyer loan records'
    $u=Invoke-RestMethod "$base/api/v1/admin/users/$($owner.userId)" -WebSession $admin.cookie
    Assert-That ($u.id -eq $owner.userId -and ($u.roles | Where-Object role -eq 'Owner') -and $null -ne $u.restrictions -and $null -ne $u.consents) 'Admin returns exact account detail and role, restriction and consent arrays'
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/admin/users/$($owner.userId)" -Headers $buyer.bearer}) -eq 403) 'Buyer denied staff account detail'
    $soc=Invoke-RestMethod "$base/api/v1/society/FRONTEND-PREFLIGHT/requirements" -WebSession $admin.cookie
    Assert-That ($soc.isDefaultMumbaiFallback -eq $true -and $soc.items.Count -gt 0) 'Society fallback explicitly identified'
    $csrf=Invoke-RestMethod "$base/api/v1/auth/csrf" -WebSession $admin.cookie
    $headers=@{}; $headers[$csrf.headerName]=$csrf.requestToken
    $source='Frontend QA dry-run only'
    $payload=@{sourceName=$source;approvedForExecution=$false;rows=@(@{ownerUserId=$owner.userId;buildingOrSocietyName='QA validation only';locality='Development';pincode='000000';privateUnitNumber='QA NEVER IMPORT';category=1;areaValue=650;transactionType=1;askingAmountPaise=10000000;headline='QA validation only - never import'})}|ConvertTo-Json -Depth 6
    $before=Invoke-RestMethod "$base/api/v1/listings/my" -WebSession $owner.cookie
    $noCsrf=Get-Status {Invoke-RestMethod "$base/api/v1/imports/properties/dry-run" -WebSession $admin.cookie -Method Post -ContentType 'application/json' -Body $payload}
    Assert-That ($noCsrf -eq 400 -or $noCsrf -eq 403) 'Cookie administrative POST without CSRF denied'
    $result=Invoke-RestMethod "$base/api/v1/imports/properties/dry-run" -WebSession $admin.cookie -Headers $headers -Method Post -ContentType 'application/json' -Body $payload
    Assert-That ($result.sourceName -eq $source -and $result.totalRows -eq 1 -and $result.results[0].rowIndex -eq 0 -and !$result.results[0].valid -and $result.results[0].status -eq 'PINCODE_NOT_SERVED') 'Administrator dry-run rejects unsupported PIN without import'
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/imports/properties/dry-run" -Headers $buyer.bearer -Method Post -ContentType 'application/json' -Body $payload}) -eq 403) 'Buyer cannot run administrative batch validation'
    $after=Invoke-RestMethod "$base/api/v1/listings/my" -Headers $owner.bearer
    Assert-That ((($before | ForEach-Object id | Sort-Object) -join ',') -eq (($after | ForEach-Object id | Sort-Object) -join ',')) 'Dry-run creates no listing records'
    # Rotate only this disposable smoke session, never the developer's browser/native session.
    $oldRefresh=$buyer.refresh
    $refreshBody=@{refreshToken=$oldRefresh}|ConvertTo-Json -Compress
    $rotated=Invoke-RestMethod "$base/api/v1/auth/mobile/refresh" -Method Post -ContentType 'application/json' -Body $refreshBody
    Assert-That ($rotated.userId -eq $buyer.userId -and $rotated.refreshToken -ne $oldRefresh -and $rotated.accessToken -and $rotated.roles -contains 'BuyerTenant') 'Mobile refresh rotates opaque token and preserves correct role and identity'
    $buyer.refresh=$rotated.refreshToken
    $buyer.bearer=@{Authorization="Bearer $($rotated.accessToken)"}
    $rotatedProfile=Invoke-RestMethod "$base/api/v1/auth/me" -Headers $buyer.bearer
    Assert-That ($rotatedProfile.userId -eq $buyer.userId) 'Rotated bearer successfully reads own session'
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/auth/mobile/refresh" -Method Post -ContentType 'application/json' -Body $refreshBody}) -eq 401) 'Replayed old refresh token denied'
    $newRefreshBody=@{refreshToken=$rotated.refreshToken}|ConvertTo-Json -Compress
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/auth/mobile/refresh" -Method Post -ContentType 'application/json' -Body $newRefreshBody}) -eq 401) 'Replay revokes the rotated token family'
    Write-Output 'Workflow smoke passed. No financial, legal or transaction commands called.'
} finally {
    Close-SeedSession $admin
    Close-SeedSession $owner
    Close-SeedSession $buyer
}