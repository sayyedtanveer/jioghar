# Read-only local API smoke for the V3.1 comparison slice. No persistence, authentication, or provider calls.
[CmdletBinding()]
param([Parameter(Mandatory=$true)][Guid]$PublishedId,[Parameter(Mandatory=$true)][Guid]$NonPublicId)
$ErrorActionPreference='Stop'
$base='http://localhost:5000'
if($PublishedId -eq $NonPublicId){throw 'Use distinct known published and non-public listing IDs.'}
$null=Invoke-RestMethod "$base/health/ready" -TimeoutSec 8
$response=Invoke-RestMethod "$base/api/v1/catalogue/compare?ids=$PublishedId&ids=$NonPublicId" -TimeoutSec 8
$rows=@($response | ForEach-Object { $_ })
$allowed=@('id','transactionType','category','locality','pincode','headline','askingAmountPaise','securityDepositPaise','monthlyMaintenancePaise','areaValue','areaBasis','areaUnit')
if($rows.Count -ne 1 -or [Guid]$rows[0].id -ne $PublishedId){throw 'Comparison does not contain exactly the requested published listing.'}
$row=$rows[0]
$fields=$row.PSObject.Properties.Name
if(@($fields | Where-Object {$_ -notin $allowed}).Count -gt 0){throw 'Unexpected public comparison fields.'}
if(@($allowed | Where-Object {$_ -notin $fields}).Count -gt 0){throw 'Required comparison field missing.'}
if($null -eq $row.askingAmountPaise -or $row.askingAmountPaise -lt 0 -or [math]::Truncate($row.askingAmountPaise) -ne $row.askingAmountPaise){throw 'Invalid asking amount in paise.'}
foreach($charge in @($row.securityDepositPaise,$row.monthlyMaintenancePaise)){if($null -ne $charge -and ($charge -lt 0 -or [math]::Truncate($charge) -ne $charge)){throw 'Invalid charge in paise.'}}
Write-Output 'PASS: current published comparison, excluded non-public listing, public fields and charge precision.'
