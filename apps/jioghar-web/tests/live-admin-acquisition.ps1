# Local development only: two explicitly marked disposable acquisition cases.
# The default run closes both cases; -PrepareForBrowser leaves them open only for a follow-up UI test.
[CmdletBinding()]
param([switch]$PrepareForBrowser, [string]$CleanupIntakeId, [string]$CleanupSourcingId)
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
function Close-Cases($admin,[string]$intake,[string]$sourcing){
 if($intake){$row=Read-Api $admin "crm/owner-intakes/$intake";if($row.sourceChannel -ne 'QAFrontend' -or $row.configuration -notlike 'QA E2E*'){throw 'Refusing to close a non-QA intake.'};if("$($row.status)" -notin @('Withdrawn','10')){$null=Write-Api $admin "crm/owner-intakes/$intake/cancel" @{reason='QA frontend workflow complete'}};Assert ("$((Read-Api $admin "crm/owner-intakes/$intake").status)" -in @('Withdrawn','10')) 'QA intake withdrawn and read back'}
 if($sourcing){$row=Read-Api $admin "crm/sourcing-cases/$sourcing";if($row.configuration -notlike 'QA E2E*'){throw 'Refusing to close a non-QA sourcing case.'};if("$($row.status)" -notin @('Withdrawn','11')){$null=Write-Api $admin "crm/sourcing-cases/$sourcing/close" @{status=11;reason='QA frontend workflow complete'}};Assert ("$((Read-Api $admin "crm/sourcing-cases/$sourcing").status)" -in @('Withdrawn','11')) 'QA sourcing withdrawn and read back'}
}
$admin=$null;$owner=$null;$buyer=$null;$intakeId='';$sourcingId='';$leaveOpen=$false
try{
 $admin=New-Seed '+919000000001' 'Administrator'
 if($CleanupIntakeId -or $CleanupSourcingId){Close-Cases $admin $CleanupIntakeId $CleanupSourcingId;return}
 $owner=New-Seed '+919000000002' 'Owner';$buyer=New-Seed '+919000000003' 'BuyerTenant'
 $tag='QA E2E '+[Guid]::NewGuid().ToString('N').Substring(0,8)
 $listing=@(Invoke-RestMethod "$base/api/v1/listings/search"|ForEach-Object{$_}|Where-Object{$_.status -eq 'Published' -and $_.transactionType -eq 'Rent'})|Select-Object -First 1
 if(!$listing){throw 'No published development rental is available.'}
 $intake=Write-Api $owner 'crm/owner-intakes' @{verifiedContact='+919000000002';transactionIntent='Rent';locality=$listing.locality;pincode=$listing.pincode;configuration=$tag;indicativeAmountPaise=$listing.askingAmountPaise;assistanceRequested=$true;sourceChannel='QAFrontend';consentRecorded=$true} "$tag-intake"
 $intakeId=$intake.id;Assert (!!$intakeId) 'Seed owner created intake'
 $sourcing=Write-Api $buyer 'crm/sourcing-cases' @{profileId=$null;transactionIntent='Rent';localities=@($listing.locality);minBudgetPaise=0;maxBudgetPaise=$listing.askingAmountPaise;configuration=$tag;desiredTiming='Immediate';contactPreference='InApp';consentRecorded=$true} "$tag-sourcing"
 $sourcingId=$sourcing.id;Assert (!!$sourcingId) 'Seed buyer created sourcing case'
 Write-Output "QA intake ID: $intakeId; sourcing ID: $sourcingId; tag: $tag"
 $intakePage=Read-Api $admin 'crm/owner-intakes/queue?page=1&pageSize=12&status=Contacted'
 Assert ($intakePage.pageSize -eq 12 -and $intakePage.items.id -contains $intakeId) 'Admin filtered intake page contains persisted record'
 $sourcePage=Read-Api $admin 'crm/sourcing-cases/queue?page=1&pageSize=12&status=New'
 Assert ($sourcePage.pageSize -eq 12 -and $sourcePage.items.id -contains $sourcingId) 'Admin filtered sourcing page contains persisted record'
 Assert ((Status {Read-Api $buyer "crm/owner-intakes/$intakeId"}) -eq 403) 'Buyer denied owner intake staff detail'
 Assert ((Status {Read-Api $owner "crm/sourcing-cases/$sourcingId"}) -eq 403) 'Owner denied sourcing staff detail'
 $rm=@(Read-Api $admin 'crm/staff/eligible?role=RelationshipManager'|ForEach-Object{$_})|Select-Object -First 1
 if(!$rm.id){throw 'No eligible relationship manager.'}
 $followUp=(Get-Date).ToUniversalTime().AddDays(2).ToString('o')
 $null=Write-Api $admin "crm/owner-intakes/$intakeId/assign" @{staffUserId=$rm.id;followUpAtUtc=$followUp}
 Assert ((Read-Api $admin "crm/owner-intakes/$intakeId").assignedStaffUserId -eq $rm.id) 'Owner intake assignment persisted'
 $null=Write-Api $admin "crm/sourcing-cases/$sourcingId/assign" @{rmUserId=$rm.id;priority='Normal';nextFollowUpAtUtc=$followUp}
 Assert ((Read-Api $admin "crm/sourcing-cases/$sourcingId").assignedRmUserId -eq $rm.id) 'Sourcing assignment persisted'
 if($PrepareForBrowser){$leaveOpen=$true;Write-Output 'Prepared for browser lifecycle verification.';return}
 $null=Write-Api $admin "crm/owner-intakes/$intakeId/schedule" @{visitAtUtc=$followUp;notes='QA appointment only'}
 Assert ("$((Read-Api $admin "crm/owner-intakes/$intakeId").status)" -in @('AssistanceScheduled','4')) 'Assistance scheduling persisted'
 $null=Write-Api $admin "crm/sourcing-cases/$sourcingId/match-links" @{listingIds=@($listing.listingId)}
 $detail=Read-Api $admin "crm/sourcing-cases/$sourcingId"
 Assert ("$($detail.status)" -in @('SuitableMatchesAvailable','4') -and @($detail.linkedListingIdsJson|ConvertFrom-Json) -contains $listing.listingId) 'Published match selection persisted'
}finally{
 try{if($admin -and !$leaveOpen -and ($intakeId -or $sourcingId)){Close-Cases $admin $intakeId $sourcingId}}finally{Logout $owner;Logout $buyer;Logout $admin}
}
