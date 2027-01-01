# Local development only. Never mutate a deduplicated existing enquiry.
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
$admin=$null;$buyer=$null;$id='';$tag='QA E2E CRM '+[Guid]::NewGuid().ToString('N').Substring(0,8)
try{
 $admin=New-Seed '+919000000001' 'Administrator'
 $buyer=New-Seed '+919000000003' 'BuyerTenant'
 $mine=@(Read-Api $buyer 'crm/leads/my'|ForEach-Object{$_})
 $listing=@(Invoke-RestMethod "$base/api/v1/listings/search"|ForEach-Object{$_}|Where-Object{$_.status -eq 'Published' -and $_.listingId -notin @($mine|Where-Object{$_.status -ne 'Lost'}|ForEach-Object{$_.listingId})})|Select-Object -First 1
 if(!$listing){Write-Warning 'No unused eligible published dev listing for seeded buyer. Existing enquiries unchanged.';return}
 $new=Write-Api $buyer 'crm/leads' @{listingId=$listing.listingId;intendedTimeline=$tag}
 if($new.deduplicated -ne $false -or !$new.id){throw 'Not a newly created QA lead; refusing mutation.'}
 $id=$new.id
 Write-Output "QA lead ID: $id; tag: $tag"
 Assert (@(Read-Api $buyer 'crm/leads/my'|ForEach-Object{$_}|Where-Object{$_.id -eq $id -and $_.intendedTimeline -eq $tag}).Count -eq 1) 'New QA enquiry persisted'
 Assert (@(Read-Api $admin 'crm/leads/queue'|ForEach-Object{$_}|Where-Object{$_.id -eq $id}).Count -eq 1) 'Admin sees lead'
 Assert ((Status {Read-Api $buyer 'crm/leads/queue'}) -eq 403) 'Buyer denied CRM queue'
 Assert ((Status {Write-Api $buyer "crm/leads/$id/activities" @{listingId=$listing.listingId;intendedTimeline='QA unauthorized note'}}) -eq 403) 'Buyer denied staff activity command'
 $rm=@(Read-Api $admin 'crm/staff/eligible?role=RelationshipManager'|ForEach-Object{$_})|Select-Object -First 1
 if(!$rm.id){throw 'No eligible RM'}
 $null=Write-Api $admin "crm/leads/$id/assign" @{rmUserId=$rm.id}
 Assert (@(Read-Api $admin 'crm/leads/queue'|ForEach-Object{$_}|Where-Object{$_.id -eq $id -and $_.assignedRmUserId -eq $rm.id -and $_.status -eq 'Assigned'}).Count -eq 1) 'RM assignment persisted'
 $act=Write-Api $admin "crm/leads/$id/activities" @{listingId=$listing.listingId;intendedTimeline="$tag activity"}
 Assert (@(Read-Api $admin "crm/leads/$id/activities"|ForEach-Object{$_}|Where-Object{$_.id -eq $act.id -and $_.notes -eq "$tag activity"}).Count -eq 1) 'Activity note persisted'
 $null=Write-Api $admin "crm/leads/$id/status" @{status=3}
 Assert (@(Read-Api $buyer 'crm/leads/my'|ForEach-Object{$_}|Where-Object{$_.id -eq $id -and $_.status -eq 'Qualified'}).Count -eq 1) 'Qualified status persisted'
}finally{
 try{if($admin -and $buyer -and $id){
 $exact=@(Read-Api $buyer 'crm/leads/my'|ForEach-Object{$_}|Where-Object{$_.id -eq $id -and $_.intendedTimeline -eq $tag})
 if($exact.Count -ne 1){throw 'Refusing to close an unverified QA lead'}
 $null=Write-Api $admin "crm/leads/$id/status" @{status=7}
 Assert (@(Read-Api $buyer 'crm/leads/my'|ForEach-Object{$_}|Where-Object{$_.id -eq $id -and $_.status -eq 'Lost'}).Count -eq 1) 'QA lead closed as Lost'
 }}finally{Logout $buyer;Logout $admin}
}