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
$admin=$null;$buyer=$null
try {
  $admin=New-SeedSession '+919000000001' 'Administrator'
  $buyer=New-SeedSession '+919000000003' 'BuyerTenant'
  Assert-That ($admin.userId -ne $buyer.userId) 'Distinct seeded accounts (cookie and bearer)'
  $paths=@('/api/v1/admin/users','/api/v1/admin/audit?limit=50','/api/v1/admin/deletion-requests','/api/v1/reports/summary','/api/v1/reports/pipeline')
  foreach($path in $paths){Assert-That ((Get-Status {Invoke-RestMethod "$base$path" -WebSession $admin.cookie}) -eq 200) "Admin authorized $path"
    Assert-That ((Get-Status {Invoke-RestMethod "$base$path" -Headers $buyer.bearer}) -eq 403) "Buyer denied $path"}
  $zones=Invoke-RestMethod "$base/api/v1/configuration/service-zones?onlyEnabled=false" -WebSession $admin.cookie
  Assert-That (@($zones|Where-Object{$_.id -and $_.code -and $_.name -and $null -ne $_.pincodes}).Count -eq @($zones).Count) 'Service zone projection and PIN arrays'
  $reason='Frontend admin regression '+[Guid]::NewGuid().ToString('N')
  $encoded=[Uri]::EscapeDataString($reason)
  Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/reports/export?reason=$encoded" -Headers $buyer.bearer}) -eq 403) 'Buyer denied audited summary export'
  $report=Invoke-RestMethod "$base/api/v1/reports/export?reason=$encoded" -WebSession $admin.cookie
  $audit=Invoke-RestMethod "$base/api/v1/admin/audit?limit=100" -WebSession $admin.cookie
  Assert-That ($null -ne $report.publishedListings -and @($audit | Where-Object {$_.action -eq 'REPORT_EXPORT' -and $_.sanitizedSummary -like "*$reason*"}).Count -eq 1) 'Admin report export returned actual summary and exact audit event'
  $attribute='/api/v1/configuration/property-attributes';$demand='/api/v1/reporting/demand?minCohortSize=10';$absent='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
  foreach($path in @($attribute,$demand)){
    Assert-That ((Get-Status {Invoke-RestMethod "$base$path"}) -eq 401) "Anonymous denied $path"
    Assert-That ((Get-Status {Invoke-RestMethod "$base$path" -Headers $buyer.bearer}) -eq 403) "Buyer bearer denied $path"
    $status=Get-Status {Invoke-RestMethod "$base$path" -WebSession $admin.cookie};if($status -eq 200){Write-Output "AVAILABLE: $path (positive persisted lifecycle still requires independent seeded reviewer)"}elseif($status -in 500,503){Write-Output "BLOCKED: $path HTTP $status (DB/runtime integration pending)"}else{throw "Unexpected admin status $status for $path"}
  }
  $public=Get-Status {Invoke-RestMethod "$base/api/v1/catalogue/attribute-definitions?intent=Buy"};Write-Output "PUBLIC ATTRIBUTE METADATA HTTP $public"
  $draft=@{attributeKey='religion_filter';displayName='Prohibited QA negative test';category='General';dataType=1;applicableIntentsJson='["Buy"]';applicablePropertyTypesJson='["ResidentialApartment"]';applicableZonesJson='["*"]';allowedOptionsJson='[]';isMandatory=$false;isSearchable=$true;isFacetable=$true;isPublic=$true;displayOrder=1;isMatchEligible=$false;matchWeight=0;requiresVerifiedEvidence=$false}|ConvertTo-Json -Compress
  $csrf=Invoke-RestMethod "$base/api/v1/auth/csrf" -WebSession $admin.cookie;$headers=@{};$headers[$csrf.headerName]=$csrf.requestToken
  Assert-That ((Get-Status {Invoke-RestMethod "$base$attribute" -Method Post -WebSession $admin.cookie -ContentType 'application/json' -Body $draft}) -in 400,403) 'Admin mutation without CSRF denied'
  Assert-That ((Get-Status {Invoke-RestMethod "$base$attribute" -Method Post -WebSession $admin.cookie -Headers $headers -ContentType 'application/json' -Body $draft}) -eq 422) 'Server prohibits sensitive property attribute before persistence'
  Assert-That ((Get-Status {Invoke-RestMethod "$base$attribute" -Method Post -Headers $buyer.bearer -ContentType 'application/json' -Body $draft}) -eq 403) 'Buyer denied attribute creation'
  Assert-That ((Get-Status {Invoke-RestMethod "$base$attribute/$absent/publish" -Method Post -Headers $buyer.bearer -ContentType 'application/json' -Body '{"notes":"Denied test"}'}) -eq 403) 'Buyer denied publish on nonexistent definition'
  Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/media/$absent/review" -Method Post -Headers $buyer.bearer -ContentType 'application/json' -Body '{"approve":false,"notes":"Denied test"}'}) -eq 403) 'Buyer denied staff media review'
  Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/tours/$absent/review" -Method Post -Headers $buyer.bearer -ContentType 'application/json' -Body '{"approve":false,"notes":"Denied test"}'}) -eq 403) 'Buyer denied tour review'
  $listings=Invoke-RestMethod "$base/api/v1/listings/search?transactionType=1" -WebSession $admin.cookie
  $listing=$listings|Where-Object status -eq 'Published'|Select-Object -First 1
  if($listing){foreach($kind in @('media','tour','floor-plan')){$status=Get-Status {Invoke-RestMethod "$base/api/v1/catalogue/listings/$($listing.listingId)/$kind"};Write-Output "Public published $kind metadata HTTP $status"}}
  Write-Output 'Admin regression finished; V3.1 positive lifecycle not Accepted if runtime blocked. No account, configuration, approval, payment or import mutation; report export audit only.'
}finally{Close-SeedSession $admin;Close-SeedSession $buyer}