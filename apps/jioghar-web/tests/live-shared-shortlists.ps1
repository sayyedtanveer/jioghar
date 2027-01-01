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
# Run only against the seeded local development API. Creates a disposable QA shortlist.
# No booking or transaction is made. The empty QA shortlist and comment remain because there is no archive/delete contract.
$buyer=$null;$other=$null;$id='';$listingId=''
function Write-Resource($session,[string]$resource,[string]$method,[hashtable]$body,[switch]$Native,[switch]$NoCsrf){
 $headers=@{}
 if($Native){$headers.Authorization=$session.bearer.Authorization}
 elseif($NoCsrf){$null=$session.cookie.Headers.Remove('X-CSRF-TOKEN');if($session.cookie.Headers.ContainsKey('X-CSRF-TOKEN')){throw 'CSRF header retained by session.'}}elseif(!$NoCsrf){$csrf=Read $session 'auth/csrf';$headers[$csrf.headerName]=$csrf.requestToken}
 $args=@{Uri="$base/api/v1/$resource";Method=$method;Headers=$headers}
 if(!$Native){$args.WebSession=$session.cookie}
 if($null -ne $body){$args.ContentType='application/json';$args.Body=$body|ConvertTo-Json -Depth 6}
 Invoke-RestMethod @args
}
try {
 $buyer=New-SeedSession '+919000000003' 'BuyerTenant'
 $other=New-SeedSession '+919000000002' 'Owner'
 $published=@((Invoke-RestMethod "$base/api/v1/listings/search") | ForEach-Object{$_} | Where-Object {$_.status -eq 'Published'}) | Select-Object -First 1
 if(!$published){throw 'No published QA listing available.'}
 $listingId=[string]$published.listingId
 $parsed=[guid]::Empty;if(![guid]::TryParse($listingId,[ref]$parsed)){throw "Expected one valid published listing ID."}
 $name='QA shortlist '+[Guid]::NewGuid().ToString('N')
 $row=Write-Resource $buyer 'catalogue/shortlists' 'Post' @{name=$name}
 $id=$row.id; Write-Output "Disposable QA shortlist $id"
 $negativeFailures=0
 Assert-That ($id -and $row.ownerUserId -eq $buyer.userId -and $row.name -eq $name) 'Created own QA shortlist'
 $path="catalogue/shortlists/$id"
 $read=Read $buyer $path -Native
 Assert-That ($read.id -eq $id -and $read.name -eq $name -and $read.ownerUserId -eq $buyer.userId) 'Native bearer readback matches web create'
 $list=@((Read $buyer 'catalogue/shortlists')|ForEach-Object{$_})
 Assert-That (@($list|Where-Object {$_.id -eq $id}).Count -eq 1) 'Fresh list contains created record'
 $code=Get-Status {Read $other $path}
 Assert-That ($code -in @(403,404)) 'Unrelated owner denied private detail'
 $code=Get-Status {Write-Resource $other "$path/items" 'Post' @{listingId=$listingId}}
 if($code -in @(403,404)){Write-Output 'PASS: Unrelated owner denied mutation'}else{Write-Output "FAIL: Unrelated owner mutation HTTP $code";$negativeFailures++}
 $d=Read $buyer $path;if(@($d.items|Where-Object {$_.listingId -eq $listingId}).Count -gt 0){$null=Write-Resource $buyer "$path/items/$listingId" "Delete" $null}
 $code=Get-Status {Write-Resource $buyer "$path/items" 'Post' @{listingId=$listingId} -NoCsrf}
 if($code -in @(400,403)){Write-Output 'PASS: Cookie mutation without CSRF denied'}else{Write-Output "FAIL: Cookie mutation without CSRF HTTP $code";$negativeFailures++}
 $d=Read $buyer $path;if(@($d.items|Where-Object {$_.listingId -eq $listingId}).Count -gt 0){$null=Write-Resource $buyer "$path/items/$listingId" "Delete" $null}
 $null=Write-Resource $buyer "$path/items" 'Post' @{listingId=$listingId} -Native
 $read=Read $buyer $path
 Assert-That (@($read.items|Where-Object {$_.listingId -eq $listingId -and $_.addedByUserId -eq $buyer.userId}).Count -eq 1) 'Native add persisted and read by web'
 $body='QA comment '+[Guid]::NewGuid().ToString('N')
 $comment=Write-Resource $buyer "$path/comments" 'Post' @{listingId=$listingId;body=$body}
 $read=Read $buyer $path -Native
 Assert-That (@($read.comments|Where-Object {$_.id -eq $comment.id -and $_.listingId -eq $listingId -and $_.authorUserId -eq $buyer.userId -and $_.body -eq $body}).Count -eq 1) 'Comment persisted and scoped'
 $date=[DateTime]::UtcNow.AddMinutes(330).AddDays(2).ToString('yyyy-MM-dd')
 $plan=Write-Resource $buyer 'visits/plans' 'Post' @{listingIds=@($listingId);preferredDate=$date;bufferMinutes=45} -Native
 $suggestions=@($plan.suggestions)
 if(!$plan.suggestions){$suggestions=@($plan)}
 Assert-That (@($suggestions|Where-Object {$_.listingId -eq $listingId -and $_.requiresIndividualAtomicBooking -eq $true}).Count -eq 1) 'Non-binding visit suggestion requires individual booking'
 $null=Write-Resource $buyer "$path/items/$listingId" 'Delete' $null
 $read=Read $buyer $path -Native
 Assert-That (@($read.items|Where-Object {$_.listingId -eq $listingId}).Count -eq 0) 'Removed item persists after fresh read'
 Write-Output "QA shortlist $id remains empty (no archive/delete contract). No visit booked."
 if($negativeFailures){throw 'One or more access/CSRF negative checks failed.'}
}finally{
 if($id -and $buyer -and $listingId){try{$d=Read $buyer "catalogue/shortlists/$id";if(@($d.items|Where-Object {$_.listingId -eq $listingId}).Count -gt 0){$null=Write-Resource $buyer "catalogue/shortlists/$id/items/$listingId" 'Delete' $null}}catch{Write-Warning "QA shortlist cleanup not confirmed: $id"}}
 Close-SeedSession $buyer;Close-SeedSession $other
}