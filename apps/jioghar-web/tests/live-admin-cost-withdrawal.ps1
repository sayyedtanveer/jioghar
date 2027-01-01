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
$admin=$null;$buyer=$null;$id='';$tag='QA_FRONTEND_COST_'+[Guid]::NewGuid().ToString('N').Substring(0,16)
function Get-Cost($session,[switch]$Native){$page=Read $session 'billing/operating-costs?page=1&pageSize=100' -Native:$Native;return @($page.items|Where-Object{$_.id -eq $id})}
try{
 $admin=New-SeedSession '+919000000001' 'Administrator';$buyer=New-SeedSession '+919000000003' 'BuyerTenant'
 $cost=@{caseId=$null;campaignCode=$null;category=$tag;isVariableCost=$false;amountPaise=137;allocationBasis='QA only';description=$tag;incurredDate=(Get-Date).ToString('yyyy-MM-dd')}
 Assert-That ((Get-Status {Write-Command $buyer 'billing/operating-costs' $cost}) -eq 403) 'Buyer cannot record operational cost'
 $record=Write-Command $admin 'billing/operating-costs' $cost
 if(!$record.id -or $record.category -ne $tag -or $record.recordedByUserId -ne $admin.userId -or "$($record.status)" -notin @('1','Recorded')){throw 'Unverified QA cost receipt'}
 $id=$record.id;Write-Output "QA operating cost $id"
 $rows=@(Get-Cost $admin);$native=@(Get-Cost $admin -Native)
 Assert-That ($rows.Count -eq 1 -and $native.Count -eq 1 -and $rows[0].amountPaise -eq 137 -and "$($native[0].status)" -in @('1','Recorded')) 'Recorded unapproved cost persisted in both auth modes'
 Assert-That ((Get-Status {Write-Command $admin "billing/operating-costs/$id/approve" @{}}) -eq 403) 'Recorder cannot self-approve'
 Assert-That ((Get-Status {Write-Command $buyer "billing/operating-costs/$id/withdraw" @{}}) -eq 403) 'Buyer cannot withdraw cost'
 $null=Write-Command $admin "billing/operating-costs/$id/withdraw" @{}
 $after=@(Get-Cost $admin -Native)
 Assert-That ($after.Count -eq 1 -and "$($after[0].status)" -in @('4','Withdrawn') -and $after[0].amountPaise -eq 137 -and !$after[0].approvedByUserId) 'Unapproved withdrawal persisted, amount preserved, not approved'
}finally{
 try{if($admin -and $id){$row=@(Get-Cost $admin);if($row.Count -eq 1 -and $row[0].category -eq $tag -and "$($row[0].status)" -in @('1','Recorded','3','Corrected')){$null=Write-Command $admin "billing/operating-costs/$id/withdraw" @{}};$row=@(Get-Cost $admin);Assert-That ($row.Count -eq 1 -and "$($row[0].status)" -in @('4','Withdrawn')) 'QA cost final Withdrawn'}}
 finally{Close-SeedSession $buyer;Close-SeedSession $admin}
}