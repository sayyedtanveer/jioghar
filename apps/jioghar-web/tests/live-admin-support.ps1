# Local development only. Creates and resolves a disposable, unlinked QA support case.
[CmdletBinding()]
param([switch]$PrepareForBrowser,[string]$CleanupId)
$ErrorActionPreference = 'Stop'
$base = 'http://localhost:5000'
function Assert([bool]$condition,[string]$label){if(!$condition){throw "FAIL: $label"};Write-Output "PASS: $label"}
function New-Seed([string]$number,[string]$role){
 $challenge=Invoke-RestMethod "$base/api/v1/auth/otp/challenge" -Method Post -ContentType 'application/json' -Body (@{mobileOrEmail=$number;channel='sms'}|ConvertTo-Json)
 if(!$challenge.devOnlyOtpHint){throw 'Local development OTP hint unavailable.'}
 $null=Invoke-RestMethod "$base/api/v1/auth/otp/verify" -Method Post -ContentType 'application/json' -Body (@{challengeId=$challenge.challengeId;code=$challenge.devOnlyOtpHint;adultDeclared=$true}|ConvertTo-Json) -SessionVariable cookie
 $me=Invoke-RestMethod "$base/api/v1/auth/me" -WebSession $cookie
 if($me.roles -notcontains $role){throw 'Unexpected seeded role.'}
 return $cookie
}
function Write-Api($session,[string]$path,[hashtable]$payload,[string]$key=''){
 $csrf=Invoke-RestMethod "$base/api/v1/auth/csrf" -WebSession $session
 $headers=@{};$headers[$csrf.headerName]=$csrf.requestToken
 if($key){$headers['Idempotency-Key']=$key}
 Invoke-RestMethod "$base/api/v1/$path" -Method Post -ContentType 'application/json' -WebSession $session -Headers $headers -Body ($payload|ConvertTo-Json -Depth 5)
}
function Read-Api($session,[string]$path){Invoke-RestMethod "$base/api/v1/$path" -WebSession $session}
function Status([scriptblock]$request){try{& $request|Out-Null;200}catch{if($_.Exception.Response){[int]$_.Exception.Response.StatusCode}else{throw}}}
function Logout($session){if($session){try{$null=Write-Api $session 'auth/logout' @{} }catch{Write-Warning 'Session logout not confirmed.'}}}
function Get-Case($admin,[string]$id){@(Read-Api $admin 'support/tickets/queue'|ForEach-Object{$_}|Where-Object{$_.id -eq $id})|Select-Object -First 1}
function Close-Case($admin,[string]$id){
 $row=Get-Case $admin $id
 if(!$row -or $row.subject -notlike 'QA E2E Support *' -or $row.linkedDealId){throw 'Refusing to alter a non-QA or missing case.'}
 if($row.status -in @('Open','Assigned')){$null=Write-Api $admin "support/tickets/$id/resolve" @{resolutionNotes='QA only - lifecycle complete'}}
 Assert ((Get-Case $admin $id).status -eq 'Resolved') 'QA support resolution independently read back'
}
$admin=$null;$buyer=$null;$id='';$leaveOpen=$false
try{
 $admin=New-Seed '+919000000001' 'Administrator'
 if($CleanupId){Close-Case $admin $CleanupId;return}
 $buyer=New-Seed '+919000000003' 'BuyerTenant'
 $tag='QA E2E Support '+[Guid]::NewGuid().ToString('N').Substring(0,8)
 $ticket=Write-Api $buyer 'support/tickets' @{linkedDealId=$null;category=1;subject=$tag;description='Development test only, not a real customer issue.'}
 $id=$ticket.id
 Assert (!!$id) 'Seed customer created support case'
 Write-Output "QA case: $id; subject: $tag"
 $row=Get-Case $admin $id
 Assert ($row.status -eq 'Open' -and $row.subject -eq $tag) 'Admin persisted open case visible'
 Assert (@(Read-Api $buyer 'support/tickets/my'|ForEach-Object{$_}|Where-Object{$_.id -eq $id -and $_.status -eq 'Open'}).Count -eq 1) 'Customer sees own ticket'
 Assert ((Status {Read-Api $buyer 'support/tickets/queue'}) -eq 403) 'Customer denied staff queue'
 Assert ((Status {Write-Api $buyer "support/tickets/$id/resolve" @{resolutionNotes='Negative permission test, QA record'}}) -eq 403) 'Customer denied staff resolution'
 $rm=@(Read-Api $admin 'crm/staff/eligible?role=RelationshipManager'|ForEach-Object{$_})|Select-Object -First 1
 if(!$rm.id){throw 'No eligible seeded relationship manager.'}
 if($PrepareForBrowser){$leaveOpen=$true;Write-Output 'Prepared for browser lifecycle.';return}
 $null=Write-Api $admin "support/tickets/$id/assign" @{staffUserId=$rm.id}
 $row=Get-Case $admin $id
 Assert ($row.status -eq 'Assigned' -and $row.assignedStaffUserId -eq $rm.id) 'Assignment persisted'
 $null=Write-Api $admin "support/tickets/$id/resolve" @{resolutionNotes='QA resolution only'}
 Assert ((Get-Case $admin $id).status -eq 'Resolved') 'Resolution persisted'
 Assert (@(Read-Api $buyer 'support/tickets/my'|ForEach-Object{$_}|Where-Object{$_.id -eq $id -and $_.status -eq 'Resolved'}).Count -eq 1) 'Customer sees resolution'
 $null=Write-Api $admin "support/tickets/$id/reopen" @{reason='QA reopen verification'}
 Assert ((Get-Case $admin $id).status -eq 'Open') 'Reopen persisted'
}finally{
 try{if($admin -and !$leaveOpen -and $id){Close-Case $admin $id}}finally{Logout $buyer;Logout $admin}
}