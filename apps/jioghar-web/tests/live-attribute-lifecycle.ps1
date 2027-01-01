# Development-only: disposable unpublished QA draft and real maker-side lifecycle. Never publishes or modifies seeded definitions.
param([string]$BaseUrl = 'http://127.0.0.1:5099')
$ErrorActionPreference='Stop'
if ($BaseUrl -notmatch '^http://(localhost|127\.0\.0\.1):\d+$') { throw 'Only local dev endpoints allowed.' }
function Assert-That([bool]$condition,[string]$label){if(!$condition){throw "FAIL: $label"}; Write-Output "PASS: $label"}
function Status([scriptblock]$request){try{ & $request | Out-Null; return 200 }catch{if($_.Exception.Response){return [int]$_.Exception.Response.StatusCode};throw}}
$session=$null
try{
  $challenge=Invoke-RestMethod "$BaseUrl/api/v1/auth/otp/challenge" -Method Post -ContentType 'application/json' -Body (@{mobileOrEmail='+919000000001';channel='sms'}|ConvertTo-Json)
  if(!$challenge.devOnlyOtpHint){throw 'Development-only OTP hint required.'}
  $session=Invoke-RestMethod "$BaseUrl/api/v1/auth/mobile/otp/verify" -Method Post -ContentType 'application/json' -Body (@{challengeId=$challenge.challengeId;code=$challenge.devOnlyOtpHint;adultDeclared=$true;deviceLabel='Unpublished admin attribute QA'}|ConvertTo-Json)
  Assert-That ($session.roles -contains 'Administrator') 'Seeded administrator authenticated'
  $auth=@{Authorization="Bearer $($session.accessToken)"}
  $root="$BaseUrl/api/v1/configuration/property-attributes"
  $catalogue=Invoke-RestMethod $root -Headers $auth
  Assert-That ($catalogue.Count -gt 0 -and $null -ne $catalogue[0].allowedActions) 'Updated catalogue advertises allowed actions'
  $seed=$catalogue | Where-Object { $_.status -eq 3 -or $_.status -eq 'Published' } | Select-Object -First 1
  $detail=Invoke-WebRequest "$root/$($seed.id)" -Headers $auth
  Assert-That ($detail.StatusCode -eq 200 -and $detail.Headers.ETag -contains ('"v'+$seed.version+'"')) 'Detail exposes ETag for actual persisted version'
  $key='qa_admin_attr_'+([Guid]::NewGuid().ToString('N').Substring(0,12))
  $data=@{attributeKey=$key;displayName='QA test only - do not publish';description='Disposable local test definition. Never publish.';helpText=$null;category='General';dataType=1;unit=$null;applicableIntentsJson='["Buy"]';applicablePropertyTypesJson='["ResidentialApartment"]';applicableZonesJson='["*"]';allowedOptionsJson='[]';conditionalRuleJson=$null;isMandatory=$false;isSearchable=$false;isFacetable=$false;isPublic=$false;displayOrder=9999;isMatchEligible=$false;matchWeight=0;minNumericValue=$null;maxNumericValue=$null;requiresVerifiedEvidence=$false}
  $body=$data|ConvertTo-Json -Compress
  $created=Invoke-WebRequest $root -Method Post -Headers $auth -ContentType 'application/json' -Body $body
  $receipt=$created.Content|ConvertFrom-Json
  Assert-That ($created.StatusCode -eq 201 -and $receipt.attributeKey -eq $key) 'Draft created by real API'
  $url="$root/$($receipt.id)"
  $d=Invoke-RestMethod $url -Headers $auth
  Assert-That ($d.attributeKey -eq $key -and $d.createdByUserId -eq $session.userId -and $d.isPublic -eq $false -and $d.allowedActions -contains 'edit' -and $d.allowedActions -contains 'submit') 'Draft readback and maker permissions'
  Assert-That ((Status { Invoke-RestMethod $root -Method Post -Headers $auth -ContentType 'application/json' -Body $body }) -eq 409) 'Duplicate working definition rejected'
  $update=@{displayName=$data.displayName;description='QA edited description - do not publish';helpText=$null;allowedOptionsJson='[]';conditionalRuleJson=$null;isMandatory=$false;isSearchable=$false;isFacetable=$false;isPublic=$false;displayOrder=9998;isMatchEligible=$false;matchWeight=0}|ConvertTo-Json -Compress
  Assert-That ((Status { Invoke-RestMethod "$url/draft" -Method Put -Headers $auth -ContentType 'application/json' -Body $update }) -eq 428) 'Missing revision rejected'
  $stale=$auth.Clone();$stale['If-Match']='"v0"'
  Assert-That ((Status { Invoke-RestMethod "$url/draft" -Method Put -Headers $stale -ContentType 'application/json' -Body $update }) -eq 412) 'Stale revision rejected'
  $headers=$auth.Clone();$headers['If-Match']='"v'+$d.version+'"'
  $edited=Invoke-RestMethod "$url/draft" -Method Put -Headers $headers -ContentType 'application/json' -Body $update
  $actual=Invoke-RestMethod $url -Headers $auth
  Assert-That ($actual.version -eq $edited.version -and $actual.version -gt $d.version -and $actual.displayOrder -eq 9998 -and $actual.description -eq 'QA edited description - do not publish') 'Edited draft persisted with incremented revision'
  $headers['If-Match']='"v'+$actual.version+'"'
  $submitted=Invoke-RestMethod "$url/submit" -Method Post -Headers $headers -ContentType 'application/json' -Body '{}'
  $pending=Invoke-RestMethod $url -Headers $auth
  Assert-That (($pending.status -eq 2 -or $pending.status -eq 'PendingReview') -and $pending.version -eq $submitted.version -and $pending.version -gt $actual.version -and $pending.allowedActions.Count -eq 0) 'Real submission persisted; maker has no reviewer action'
  $headers['If-Match']='"v'+$pending.version+'"';$reason=@{notes='QA self-review rejection'}|ConvertTo-Json
  Assert-That ((Status {Invoke-RestMethod "$url/publish" -Method Post -Headers $headers -ContentType 'application/json' -Body $reason}) -eq 403) 'Self publication denied'
  Assert-That ((Status {Invoke-RestMethod "$url/return" -Method Post -Headers $headers -ContentType 'application/json' -Body $reason}) -eq 403) 'Self return denied'
  $public=Invoke-RestMethod "$BaseUrl/api/v1/catalogue/attribute-definitions?intent=Buy"
  Assert-That (($public | Where-Object attributeKey -eq $key).Count -eq 0) 'Unreviewed QA definition not publicly visible'
  $report=Invoke-RestMethod "$BaseUrl/api/v1/reporting/demand?minCohortSize=10" -Headers $auth
  Assert-That ($report.metric -eq 'distinct-profile-owners' -and $report.minCohortThreshold -ge 10 -and @($report.cohorts|Where-Object {($_.suppressed -and $null -ne $_.demandCount) -or (!$_.suppressed -and $_.demandCount -lt 10)}).Count -eq 0) 'Corrected demand contract and suppression'
  Write-Output "QA fixture remains unpublished, PendingReview; key=$key id=$($receipt.id). Independent reviewer required for positive publication."
}finally{if($session){try{$null=Invoke-RestMethod "$BaseUrl/api/v1/auth/mobile/logout" -Method Post -Headers @{Authorization="Bearer $($session.accessToken)"} -ContentType 'application/json' -Body (@{refreshToken=$session.refreshToken}|ConvertTo-Json)}catch{Write-Warning 'Test session logout not confirmed.'}}}
