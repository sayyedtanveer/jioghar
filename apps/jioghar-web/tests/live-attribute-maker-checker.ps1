# Development-only, non-public disposable definition; never publishes anything.
param([string]$BaseUrl='http://127.0.0.1:5000')
$ErrorActionPreference='Stop'
if($BaseUrl -notmatch '^http://(localhost|127\.0\.0\.1):\d+$'){throw 'Local development only.'}
function Session([string]$target){
 $ch=Invoke-RestMethod "$BaseUrl/api/v1/auth/otp/challenge" -Method Post -ContentType 'application/json' -Body (@{mobileOrEmail=$target;channel='sms'}|ConvertTo-Json)
 if(!$ch.devOnlyOtpHint){throw 'Development hint required.'}
 $s=Invoke-RestMethod "$BaseUrl/api/v1/auth/mobile/otp/verify" -Method Post -ContentType 'application/json' -Body (@{challengeId=$ch.challengeId;code=$ch.devOnlyOtpHint;adultDeclared=$true;deviceLabel='QA nonpublic maker checker'}|ConvertTo-Json)
 if($s.roles -notcontains 'Administrator'){throw 'Expected seeded admin.'}
 return $s
}
function Assert-That([bool]$ok,[string]$name){if(!$ok){throw "FAIL: $name"};Write-Output "PASS: $name"}
function Status([scriptblock]$call){try{&$call|Out-Null;200}catch{if($_.Exception.Response){[int]$_.Exception.Response.StatusCode}else{throw}}}
function Close($s){if($s){try{$null=Invoke-RestMethod "$BaseUrl/api/v1/auth/mobile/logout" -Method Post -Headers @{Authorization="Bearer $($s.accessToken)"} -ContentType 'application/json' -Body (@{refreshToken=$s.refreshToken}|ConvertTo-Json)}catch{Write-Warning 'Test session cleanup not confirmed.'}}}
$maker=$null;$checker=$null
try{
 $maker=Session '+919000000001';$checker=Session '+919000000010'
 Assert-That ($maker.userId -ne $checker.userId) 'Distinct disposable maker and independent checker'
 $mh=@{Authorization="Bearer $($maker.accessToken)"};$ch=@{Authorization="Bearer $($checker.accessToken)"}
 $root="$BaseUrl/api/v1/configuration/property-attributes"
 $key='qa_admin_review_'+([Guid]::NewGuid().ToString('N').Substring(0,10))
 $body=@{attributeKey=$key;displayName='QA nonpublic definition - do not publish';description='Disposable maker-checker test. Never publish.';helpText=$null;category='General';dataType=1;unit=$null;applicableIntentsJson='["Buy"]';applicablePropertyTypesJson='["ResidentialApartment"]';applicableZonesJson='["*"]';allowedOptionsJson='[]';conditionalRuleJson=$null;isMandatory=$false;isSearchable=$false;isFacetable=$false;isPublic=$false;displayOrder=9997;isMatchEligible=$false;matchWeight=0;minNumericValue=$null;maxNumericValue=$null;requiresVerifiedEvidence=$false}|ConvertTo-Json -Compress
 $r=Invoke-RestMethod $root -Method Post -Headers $mh -ContentType 'application/json' -Body $body
 $url="$root/$($r.id)";$d=Invoke-RestMethod $url -Headers $mh
 Assert-That ($d.attributeKey -eq $key -and $d.createdByUserId -eq $maker.userId -and !$d.isPublic -and $d.allowedActions -contains 'submit') 'Real disposable draft persisted, maker actions'
 $mh['If-Match']='"v'+$d.version+'"'
 $null=Invoke-RestMethod "$url/submit" -Method Post -Headers $mh -ContentType 'application/json' -Body '{}'
 $pending=Invoke-RestMethod $url -Headers $ch
 Assert-That (($pending.status -eq 'PendingReview' -or $pending.status -eq 2) -and $pending.version -gt $d.version -and $pending.allowedActions -contains 'return') 'Independent reviewer sees submitted revision and return action'
 $mh['If-Match']='"v'+$pending.version+'"';$ch['If-Match']=$mh['If-Match']
 $notes='Disposable QA return for correction; do not publish.'
 $decision=@{notes=$notes}|ConvertTo-Json
 Assert-That ((Status {Invoke-RestMethod "$url/return" -Method Post -Headers $mh -ContentType 'application/json' -Body $decision}) -eq 403) 'Maker cannot return own revision'
 $null=Invoke-RestMethod "$url/return" -Method Post -Headers $ch -ContentType 'application/json' -Body $decision
 $actual=Invoke-RestMethod $url -Headers $mh
 Assert-That (($actual.status -eq 'Draft' -or $actual.status -eq 1) -and $actual.version -gt $pending.version -and $actual.reviewedByUserId -eq $checker.userId -and $actual.reviewNotes -eq $notes -and $actual.allowedActions -contains 'edit') 'Checker return persisted with reviewer, reason, revision and maker edit permission'
 $history=Invoke-RestMethod "$url/history" -Headers $mh
 Assert-That ($history.attributeKey -eq $key -and @($history.versions|Where-Object {$_.id -eq $r.id -and $_.reviewedByUserId -eq $checker.userId}).Count -eq 1) 'Version history confirms independent reviewer'
 $pub=Invoke-RestMethod "$BaseUrl/api/v1/catalogue/attribute-definitions?intent=Buy"
 Assert-That (@($pub|Where-Object attributeKey -eq $key).Count -eq 0) 'Disposable returned definition remains non-public'
 Write-Output "QA fixture left as non-public Draft, key=$key id=$($r.id). No publication."
}finally{Close $maker;Close $checker}
