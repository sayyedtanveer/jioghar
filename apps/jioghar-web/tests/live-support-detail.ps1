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
$admin=$null;$buyer=$null;$owner=$null
try{
 $admin=New-SeedSession '+919000000001' 'Administrator';$buyer=New-SeedSession '+919000000003' 'BuyerTenant';$owner=New-SeedSession '+919000000002' 'Owner'
 $row=@(Read $buyer 'support/tickets/my'|ForEach-Object{$_}|Where-Object{$_.subject -like 'QA E2E Support *' -and $_.status -eq 'Resolved'})|Select-Object -First 1
 if(!$row){throw 'No already-resolved QA support case; no customer record touched.'}
 $id=$row.id;$staff=Read $admin "support/tickets/$id";$customer=Read $buyer "support/tickets/$id";$native=Read $buyer "support/tickets/$id" -Native
 Assert-That ($staff.id -eq $id -and $staff.raisedByUserId -eq $buyer.userId -and !!$staff.description -and !!$staff.resolutionNotes) 'Staff selected QA detail includes persisted issue and resolution'
 Assert-That (@($staff.allowedActions).Count -eq 1 -and $staff.allowedActions -contains 'reopen') 'Resolved case advertises only reopening'
 Assert-That ($customer.id -eq $id -and $customer.raisedByUserId -eq $buyer.userId -and $native.description -eq $customer.description -and $native.resolutionNotes -eq $customer.resolutionNotes) 'Customer detail matches cookie and bearer'
 Assert-That (@($customer.allowedActions).Count -eq 0 -and @($native.allowedActions).Count -eq 0) 'Customer has no staff actions'
 Assert-That ((Get-Status {Read $owner "support/tickets/$id"}) -eq 403) 'Other owner cannot see QA case'
 Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/support/tickets/$id"}) -eq 401) 'Anonymous cannot see QA case'
}
finally{Close-SeedSession $owner;Close-SeedSession $buyer;Close-SeedSession $admin}