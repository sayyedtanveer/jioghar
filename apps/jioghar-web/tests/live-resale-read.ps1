# First resale smoke: local development accounts only; does not create or change property/transaction records.
[CmdletBinding()]
param([string] $ClosedDealId, [string] $PublishedListingId)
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
function Get-OwnDeals($session, [string] $label) {
    $cookieDeals = @(Invoke-RestMethod "$base/api/v1/deals/my" -WebSession $session.cookie)
    $nativeDeals = @(Invoke-RestMethod "$base/api/v1/deals/my" -Headers $session.bearer)
    # PowerShell may wrap a returned JSON array as one value; pipeline enumerates its members.
    $cookieIds = @( $cookieDeals | ForEach-Object { $_ } | ForEach-Object { $_.id } | Sort-Object )
    $nativeIds = @( $nativeDeals | ForEach-Object { $_ } | ForEach-Object { $_.id } | Sort-Object )
    Assert-That (($cookieIds -join ',') -eq ($nativeIds -join ',')) "$label web/native deal references match"
}
$owner = $null; $buyer = $null; $admin = $null; $field = $null
try {
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/deals/my"}) -eq 401) 'Anonymous deal list denied'
    $owner = New-SeedSession '+919000000002' 'Owner'
    $buyer = New-SeedSession '+919000000003' 'BuyerTenant'
    Assert-That ($null -ne $owner -and $null -ne $buyer) 'Seeded owner and buyer cookie + bearer authentication'
    Get-OwnDeals $owner 'Owner'
    Get-OwnDeals $buyer 'Buyer'
    $drafts = Invoke-RestMethod "$base/api/v1/listings/my" -WebSession $owner.cookie
    $draft = $drafts | Where-Object { $_.status -eq 'Draft' } | Select-Object -First 1
    foreach ($candidate in ($drafts | Where-Object { $_.status -eq 'Draft' })) {
        $history = @(Invoke-RestMethod "$base/api/v1/listings/$($candidate.id)/revisions" -WebSession $owner.cookie) | ForEach-Object {$_}
        if (@($history | Where-Object {$_.id}).Count -gt 0) {$draft=$candidate; break}
    }
    if (!$draft) { Write-Warning 'SKIP: no existing owner draft to compare; no artificial data will be created.' }
    else {
        $url = "$base/api/v1/listings/$($draft.id)"
        $w = Invoke-RestMethod $url -WebSession $owner.cookie
        $n = Invoke-RestMethod $url -Headers $owner.bearer
        Assert-That ($w.id -eq $draft.id -and $n.id -eq $draft.id -and $w.propertyId -eq $n.propertyId -and $w.askingAmountPaise -eq $n.askingAmountPaise -and $w.draftStep -eq $n.draftStep) 'Existing persisted owner draft matches across cookie and bearer sessions'
        Assert-That ($w.version -eq $draft.version -and $n.version -eq $draft.version -and $w.ownerApprovedCurrentRevision -eq $draft.ownerApprovedCurrentRevision -and $n.ownerApprovedCurrentRevision -eq $draft.ownerApprovedCurrentRevision -and $w.headline -eq $draft.headline -and $n.headline -eq $draft.headline) 'Both snapshot reads match the current owner listing revision and approval'
        Assert-That ((Get-Status {Invoke-RestMethod $url -WebSession $buyer.cookie}) -in 403,404) 'Other buyer cookie cannot open the private owner draft'
        Assert-That ((Get-Status {Invoke-RestMethod $url -Headers $buyer.bearer}) -in 403,404) 'Other buyer bearer cannot open the private owner draft'
        Assert-That ((Get-Status {Invoke-RestMethod $url}) -in 403,404) 'Public cannot open the private owner draft'
        $revisions = Invoke-RestMethod "$url/revisions" -WebSession $owner.cookie
        $nativeRevisions = Invoke-RestMethod "$url/revisions" -Headers $owner.bearer
        Assert-That (@($revisions | ForEach-Object {$_.id} | Sort-Object).Count -gt 0 -and (@($revisions | ForEach-Object {$_.id} | Sort-Object) -join ',') -eq (@($nativeRevisions | ForEach-Object {$_.id} | Sort-Object) -join ',')) 'Persisted draft revisions match across owner web and native'
        Assert-That ((Get-Status {Invoke-RestMethod "$url/revisions" -Headers $buyer.bearer}) -eq 403) 'Buyer denied private owner revision history'
    }
    $missing = "$base/api/v1/deals/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"
    Assert-That ((Get-Status {Invoke-RestMethod $missing -WebSession $buyer.cookie}) -eq 404) 'Nonexistent case returns 404 for buyer'
    Assert-That ((Get-Status {Invoke-RestMethod $missing -Headers $owner.bearer}) -eq 404) 'Nonexistent case returns 404 for owner bearer'
    if ($ClosedDealId -and $PublishedListingId) {
        $dealPath = "$base/api/v1/deals/$ClosedDealId"
        $ownerDeal = Invoke-RestMethod $dealPath -WebSession $owner.cookie
        $buyerDeal = Invoke-RestMethod $dealPath -WebSession $buyer.cookie
        $ownerNative = Invoke-RestMethod $dealPath -Headers $owner.bearer
        $buyerNative = Invoke-RestMethod $dealPath -Headers $buyer.bearer
        Assert-That (@($ownerDeal,$buyerDeal,$ownerNative,$buyerNative | Where-Object {$_.id -eq $ClosedDealId -and $_.listingId -eq $PublishedListingId -and $_.stage -eq 'Closed'}).Count -eq 4) 'Shared persisted closed deal present for four participant sessions'
        Assert-That ($ownerDeal.caseReference -eq $buyerDeal.caseReference -and $ownerNative.caseReference -eq $buyerNative.caseReference -and $ownerDeal.agreedAmountPaise -eq $buyerNative.agreedAmountPaise) 'Deal reference and consideration agree across authorized participants'
        Assert-That ((Get-Status {Invoke-RestMethod $dealPath}) -eq 401) 'Anonymous cannot read persisted closed deal'
        foreach ($person in @($owner,$buyer)) {
            $web = Invoke-RestMethod "$dealPath/workspace" -WebSession $person.cookie
            $native = Invoke-RestMethod "$dealPath/workspace" -Headers $person.bearer
            Assert-That ($web.deal.id -eq $ClosedDealId -and $native.deal.id -eq $ClosedDealId -and $web.deal.stage -eq 'Closed' -and $native.deal.stage -eq 'Closed') 'Persisted workspace read matches across participant web and native'
            Assert-That ($web.nextAction -and $web.nextAction -eq $native.nextAction -and @($web.gates).Count -eq 7 -and @($native.gates).Count -eq 7 -and $null -ne $web.requiredDocuments) 'Extended workspace provides seven gates, next action and document requirements'
            $transferWeb=Invoke-RestMethod "$base/api/v1/society/transfer/$ClosedDealId/checklist" -WebSession $person.cookie
            $transferNative=Invoke-RestMethod "$base/api/v1/society/transfer/$ClosedDealId/checklist" -Headers $person.bearer
            Assert-That ((@($transferWeb|ForEach-Object {$_.id}|Sort-Object)-join ',') -eq (@($transferNative|ForEach-Object {$_.id}|Sort-Object)-join ',')) 'Society checklist matches cookie and bearer (may be empty)'
            Assert-That ($web.deal.handoverChecklistSigned -and $native.deal.handoverChecklistSigned -and $web.deal.societyTransferCompletedOrAcknowledged -and $native.deal.societyTransferCompletedOrAcknowledged) 'Server records signed handover and society transfer or acknowledgement'
            $society = Invoke-RestMethod "$base/api/v1/society/transfer/$ClosedDealId/status" -WebSession $person.cookie
            $summary = Invoke-RestMethod "$base/api/v1/post-possession/completion/$ClosedDealId" -Headers $person.bearer
            Assert-That ($society.id -eq $ClosedDealId -and $society.societyTransferCompletedOrAcknowledged -and $summary.stage -eq 'Closed' -and $summary.caseReference -eq $ownerDeal.caseReference -and $summary.isOfficialTitleCertificate -eq $false) 'Society and non-title operational completion reference is consistent'
            $checklist = Invoke-RestMethod "$base/api/v1/documents/checklist/$ClosedDealId" -WebSession $person.cookie
            $gate = Invoke-RestMethod "$base/api/v1/documents/gates/${ClosedDealId}?gate=G6" -Headers $person.bearer
            Assert-That ($gate.caseId -eq $ClosedDealId -and $gate.gate -eq 'G6' -and $null -ne $gate.passed) 'Participant checklist and document gate projection readable'
            $invoices = Invoke-RestMethod "$base/api/v1/billing/invoices/my" -WebSession $person.cookie
            foreach($inv in @($invoices | Where-Object {$_.dealId -eq $ClosedDealId})) {
                $r = Invoke-RestMethod "$base/api/v1/billing/invoices/$($inv.id)/receipt" -WebSession $person.cookie
                $nr = Invoke-RestMethod "$base/api/v1/billing/invoices/$($inv.id)/receipt" -Headers $person.bearer
                Assert-That ($r.id -eq $inv.id -and $nr.id -eq $inv.id -and $r.capturedPaise -eq $nr.capturedPaise -and $r.totalAmountPaise -eq $nr.totalAmountPaise) 'Payer receipt matches persisted invoice and both auth modes'
                Assert-That ($r.status -eq 'Paid' -and $r.capturedPaise -ge $r.totalAmountPaise) 'Backend confirms paid invoice and captured amount'
            }
        }
        Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/documents/checklist/$ClosedDealId"}) -eq 401) 'Anonymous document checklist denied on persisted case'
        $lead = Invoke-RestMethod "$base/api/v1/crm/leads/my" -WebSession $buyer.cookie
        $visits = Invoke-RestMethod "$base/api/v1/visits/my" -Headers $buyer.bearer
        $offers = Invoke-RestMethod "$base/api/v1/offers/my" -WebSession $buyer.cookie
        Assert-That (@($lead | Where-Object {$_.listingId -eq $PublishedListingId}).Count -gt 0) 'Buyer enquiry references same listing'
        Assert-That (@($visits | Where-Object {$_.listingId -eq $PublishedListingId}).Count -gt 0) 'Buyer visit references same listing'
        Assert-That (@($offers | Where-Object {$_.listingId -eq $PublishedListingId}).Count -gt 0) 'Buyer offer references same listing'
        $ownerVisits = Invoke-RestMethod "$base/api/v1/visits/listing/$PublishedListingId" -WebSession $owner.cookie
        $nativeOwnerVisits = Invoke-RestMethod "$base/api/v1/visits/listing/$PublishedListingId" -Headers $owner.bearer
        $sharedVisit = $visits | Where-Object {$_.listingId -eq $PublishedListingId} | Select-Object -First 1
        Assert-That (@($ownerVisits | Where-Object {$_.id -eq $sharedVisit.id}).Count -eq 1 -and @($nativeOwnerVisits | Where-Object {$_.id -eq $sharedVisit.id}).Count -eq 1) 'Owner appointment view has the same visit as buyer across auth modes'
        Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/visits/listing/$PublishedListingId" -WebSession $buyer.cookie}) -eq 403) 'Buyer denied owner listing appointment history'
        $admin = New-SeedSession '+919000000001' 'Administrator'
        $captured = Invoke-RestMethod "$base/api/v1/billing/settlements" -WebSession $admin.cookie
        Assert-That (@($captured | Where-Object {$_.status -eq 'Captured' -and $_.amountPaise -gt 0}).Count -gt 0) 'Administrator sees persisted captured order records'
        Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/billing/settlements" -WebSession $buyer.cookie}) -eq 403) 'Buyer denied finance captured orders'
    }
    $documentIds = @()
    foreach ($person in @($owner,$buyer)) {
        $web = Invoke-RestMethod "$base/api/v1/documents/my" -WebSession $person.cookie
        $native = Invoke-RestMethod "$base/api/v1/documents/my" -Headers $person.bearer
        $ids = @($web | ForEach-Object { $_.id } | Sort-Object)
        $other = @($native | ForEach-Object { $_.id } | Sort-Object)
        Assert-That (($ids -join ',') -eq ($other -join ',')) 'Own document upload history matches between cookie and bearer'
        Assert-That (@($ids | Where-Object { $_ -and $documentIds -contains $_ }).Count -eq 0) 'Private uploader histories do not overlap'
        $documentIds += $ids
    }
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/documents/my"}) -eq 401) 'Anonymous private upload history denied'
    if (!$admin) { $admin = New-SeedSession '+919000000001' 'Administrator' }
    $pipeline = Invoke-RestMethod "$base/api/v1/reports/pipeline" -WebSession $admin.cookie
    Assert-That ($null -ne $pipeline.dealsByStage) 'Administrator reads actual deal pipeline'
    # The current canonical Admin directory is a paged DTO, not a raw array.
    $directory=Invoke-RestMethod "$base/api/v1/admin/users?page=1&pageSize=100&role=BuyerTenant" -WebSession $admin.cookie
    Assert-That ($directory.page -eq 1 -and $directory.pageSize -eq 100 -and $null -ne $directory.items -and $directory.totalCount -ge @($directory.items).Count) 'Admin directory returns valid current page metadata'
    $found=@($directory.items|Where-Object id -eq $buyer.userId).Count -eq 1
    for($page=2;!$found -and $page -le [Math]::Ceiling($directory.totalCount/100);$page++){
      $next=Invoke-RestMethod "$base/api/v1/admin/users?page=$page&pageSize=100&role=BuyerTenant" -WebSession $admin.cookie
      Assert-That ($next.page -eq $page -and $null -ne $next.items) 'Admin directory next page has valid metadata'
      $found=@($next.items|Where-Object id -eq $buyer.userId).Count -eq 1
    }
    Assert-That $found 'Admin directory contains seeded buyer'
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/admin/users" -Headers $buyer.bearer}) -eq 403) 'Buyer cannot read administrator directory'
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/documents/queue" -Headers $buyer.bearer}) -eq 403) 'Buyer cannot read staff review queue'
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/reports/pipeline" -Headers $buyer.bearer}) -eq 403) 'Buyer denied operations pipeline'
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/risk/queue" -Headers $buyer.bearer}) -eq 403) 'Buyer denied staff risk queue'
    $field = New-SeedSession '+919000000005' 'FieldExecutive'
    $agenda = Invoke-RestMethod "$base/api/v1/visits/field-agenda" -WebSession $field.cookie
    $nativeAgenda = Invoke-RestMethod "$base/api/v1/visits/field-agenda" -Headers $field.bearer
    Assert-That ((@($agenda | ForEach-Object {$_.id} | Sort-Object) -join ',') -eq (@($nativeAgenda | ForEach-Object {$_.id} | Sort-Object) -join ',')) 'Field agenda matches across auth modes'
    Assert-That (@($agenda | Where-Object {$_.assignedFieldExecUserId -ne $field.userId}).Count -eq 0) 'Field agenda limited to assigned staff identity'
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/visits/field-agenda" -Headers $buyer.bearer}) -eq 403) 'Buyer denied field agenda'
    $absent = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/visits/$absent/outcome" -Headers $buyer.bearer -Method Post -ContentType 'application/json' -Body '{"outcome":4,"notes":"","keyIssued":false,"keyReturned":false}'}) -eq 403) 'Buyer denied field outcome command'
    Assert-That ((Get-Status {Invoke-RestMethod "$base/api/v1/risk/$absent/appeal" -Headers $owner.bearer -Method Post -ContentType 'application/json' -Body '{"reason":"Frontend authorization smoke on nonexistent case"}'}) -in 403,404) 'Nonexistent risk appeal rejected without creating a case'
    $society = Invoke-RestMethod "$base/api/v1/society/frontend-preflight/requirements" -WebSession $admin.cookie
    Assert-That ($society.societyId -eq 'frontend-preflight' -and $null -ne $society.items) 'Society requirements read; this is the API fallback, not persisted configuration'
    Write-Output 'Read-only and denied-command smoke finished. This is not full resale acceptance or Android/iOS device testing.'
} finally { Close-SeedSession $owner; Close-SeedSession $buyer; Close-SeedSession $admin; Close-SeedSession $field }





