const test=require('node:test'),assert=require('node:assert/strict');
const {managementActions,commandBody,sameManagementAction}=require('../projects/staff-web/src/app/features/management-action-contract.ts');
const id='12345678-1234-4321-8123-123456789012';
test('sourcing links cannot submit an arbitrary UUID and replacing matches needs confirmation',()=>{
 const matchId='12345678-1234-4321-8123-123456789013';
 const row={id,status:'Qualified',candidateCriteria:{intent:'Rent',localities:['Panvel'],minBudgetPaise:null,maxBudgetPaise:3500000},linkedIds:[matchId]};
 const a=managementActions('sourcing',row).find(x=>x.path.endsWith('/match-links'));
 assert.ok(a);assert.ok(!managementActions('sourcing',{id,status:'New'}).some(x=>x.path.endsWith('/match-links')));
 const fields=a.fields.map(f=>f.listingCriteria?{...f,options:[{value:matchId,label:'Published home'}]}:f);
 assert.throws(()=>commandBody(fields,{listingIds:id,replaceLinks:true},'sourcing'));
 assert.throws(()=>commandBody(fields,{listingIds:matchId,replaceLinks:false},'sourcing'));
 assert.deepEqual(commandBody(fields,{listingIds:matchId,replaceLinks:true},'sourcing'),{listingIds:[matchId]});
 assert.ok(!sameManagementAction(a,managementActions('sourcing',{...row,linkedIds:[]}).find(x=>x.path.endsWith('/match-links'))));
});
test('acquisition assignment prefill uses server values and derived gates are not editable outcomes',()=>{
 const staffId='12345678-1234-4321-8123-123456789013';
 const followUpAtUtc='2027-01-03T06:00:00Z';
 const row={id,status:'Contacted',assignedStaffUserId:staffId,followUpAtUtc};
 const actions=managementActions('intakes',row);
 const assign=actions.find(a=>a.label==='Assign intake');
 assert.equal(assign.fields[0].value,staffId);assert.equal(assign.fields[1].value,'2027-01-03T11:30');
 assert.deepEqual(actions.find(a=>a.label==='Record outcome').fields[0].options.map(x=>x.value),['3','9','11','12']);
 assert.deepEqual(managementActions('intakes',{...row,status:'Withdrawn'}),[]);
 const sourcing=managementActions('sourcing',{id,status:'Qualified',assignedRmUserId:staffId,nextFollowUpAtUtc:followUpAtUtc,priority:'Urgent'}).find(a=>a.label==='Assign sourcing case');
 assert.equal(sourcing.fields[0].value,staffId);assert.equal(sourcing.fields[1].value,'Urgent');assert.equal(sourcing.fields[2].value,'2027-01-03T11:30');
});
test('commercial edits preserve exact server dates and honor workflow state',()=>{
 const recorded={id,createdByUserId:id,effectiveFromUtc:'2026-12-31T06:30:12.456Z',effectiveToUtc:'2027-01-15T12:00:45.789Z'};
 for(const [mode,status] of [['campaigns','Draft'],['promos','Inactive']]){
  const [edit,activate]=managementActions(mode,{...recorded,status});
  assert.equal(edit.method,'PUT');
  assert.equal(edit.fields.find(field=>field.key==='effectiveFromUtc').value,'2026-12-31T12:00');assert.equal(edit.fields.find(field=>field.key==='effectiveToUtc').value,'2027-01-15T17:30');
  assert.deepEqual(edit.transform({effectiveFromUtc:'2026-12-31T06:30:00.000Z',effectiveToUtc:'2027-01-15T12:00:00.000Z'}).body,{effectiveFromUtc:recorded.effectiveFromUtc,effectiveToUtc:recorded.effectiveToUtc});assert.equal(edit.transform({effectiveFromUtc:'2027-01-01T00:00:00.000Z',effectiveToUtc:'2027-02-01T00:00:00.000Z'}).body.effectiveToUtc,'2027-02-01T00:00:00.000Z');assert.throws(()=>edit.transform({effectiveFromUtc:'2027-02-01T00:00:00Z',effectiveToUtc:'2027-01-01T00:00:00Z'}));
  assert.equal(activate.excludedActorId,id);
  assert.ok(!sameManagementAction(edit,managementActions(mode,{...recorded,status,effectiveToUtc:'2027-02-01T00:00:00Z'})[0]));
  assert.equal(managementActions(mode,{...recorded,status:'Active'}).length,1);
  assert.equal(managementActions(mode,{...recorded,status:'Expired'}).length,0);
 }
});
test('operating cost corrections require a positive amount and finance authorization',()=>{
 const [approve,correct,withdraw]=managementActions('costs',{id,status:'Recorded',recordedByUserId:id});assert.ok(withdraw.path.endsWith('/withdraw'));assert.throws(()=>commandBody(withdraw.fields,{evidenceReviewed:false},'costs'));assert.deepEqual(commandBody(withdraw.fields,{evidenceReviewed:true},'costs'),{});assert.ok(!managementActions('costs',{id,status:'Approved',recordedByUserId:id}).some(a=>a.path.endsWith('/withdraw')));assert.deepEqual(managementActions('costs',{id,status:'Withdrawn',recordedByUserId:id}),[]);
 assert.equal(approve.excludedActorId,id);
 assert.deepEqual(correct.roles,['Administrator','FinanceUser']);
 assert.ok(!managementActions('costs',{id,status:'Recorded'}).some(a=>a.path.endsWith('/withdraw')||a.path.endsWith('/approve')));
 assert.throws(()=>commandBody(correct.fields,{newAmountPaise:'0',reason:'QA correction'},'costs'));
 assert.equal(commandBody(correct.fields,{newAmountPaise:'10.25',reason:'QA correction'},'costs').newAmountPaise,1025);
});
test('service area UX supports creation and full editing including PINs and hours',()=>{
 const create=managementActions('zones',null)[0];assert.equal(create.path,'configuration/service-zones');
 assert.deepEqual(commandBody(create.fields,{code:'TEST',name:'QA',city:'QA',pincodes:'410206, 410206, 410209',isEnabled:false},'zones').pincodes,['410206','410209']);
 const edit=managementActions('zones',{id,code:'QA',pincodes:['410206'],openHourIst:9,closeHourIst:19})[0];assert.equal(edit.method,'PUT');assert.equal(edit.path,'configuration/service-zones/QA');
 assert.throws(()=>commandBody(edit.fields,{name:'QA',city:'QA',pincodes:'bad',openHourIst:'9',closeHourIst:'19',isEnabled:false},'zones'));
 assert.throws(()=>commandBody(edit.fields,{name:'QA',city:'QA',pincodes:'410206',openHourIst:'19',closeHourIst:'9',isEnabled:false},'zones'));
 const body=commandBody(edit.fields,{name:'QA',city:'QA',pincodes:'410206',openHourIst:'9',closeHourIst:'19',isEnabled:false},'zones');assert.equal(body.openHourIst,9);assert.equal(body.isEnabled,false);
});
test('master lifecycle selects deactivate or reactivate from record state',()=>{
 const create=managementActions('masters',null)[0];const body=commandBody(create.fields,{category:'4',code:'QA_TEST',displayName:'QA',metadataJson:'{}',effectiveFrom:'2026-12-31'},'masters');assert.equal(body.category,4);
 assert.ok(managementActions('masters',{id,isActive:true}).some(a=>a.path.endsWith('/deactivate')));assert.ok(managementActions('masters',{id,isActive:false}).some(a=>a.path.endsWith('/reactivate')));
});
test('package fees are exact paise and new plans remain unapproved',()=>{
 const a=managementActions('plans',null)[0];const values={code:'QA',name:'QA',transactionType:'Sale',payerRole:'Owner',baseFeePaise:'100.25',taxRatePercent:'18',feeTriggerMilestone:'G1',isFreeTier:false,visitAllowance:'2',entitlementsJson:'[]',additionalChargesJson:'[]',cancellationPolicy:'',refundPolicy:'',effectiveFromUtc:'',effectiveToUtc:''};
 const body=a.transform(commandBody(a.fields,values,'plans')).body;assert.equal(body.baseFeePaise,10025);assert.equal(body.isApprovedForProduction,false);assert.equal(body.visitAllowance,2);assert.equal(body.effectiveFromUtc,null);
});
test('campaign and promo dates are converted from IST into UTC and range checked',()=>{
 const a=managementActions('promos',null)[0];const values={promoCode:'QA',description:'QA',discountPercent:'10',maxDiscountPaise:'99',usageQuota:'1',effectiveFromUtc:'2026-12-31T12:00',effectiveToUtc:'2027-01-01T12:00'};const b=commandBody(a.fields,values,'promos');assert.equal(b.effectiveFromUtc,'2026-12-31T06:30:00.000Z');assert.throws(()=>commandBody(a.fields,{...values,effectiveToUtc:'2026-12-30T12:00'},'promos'));
});
test('row operations cannot be inferred for unknown contexts',()=>{assert.deepEqual(managementActions('unknown',{id}),[]);assert.deepEqual(managementActions('audit',{id}),[]);assert.ok(managementActions('users',null).every(a=>a.roles.includes('Administrator')));});
test('import requires explicit verified consent',()=>{const a=managementActions('import',{id,status:'Validated'})[0];assert.throws(()=>commandBody(a.fields,{ownerConsentVerified:false,approvalNotes:'QA'},'import'));});
test('customer and owner profile edits require actual detail and never expose staff grants',()=>{
 for(const area of ['customers','owners']){
  assert.deepEqual(managementActions(area,{id,title:'Masked customer',status:'Active'}),[]);
  const actions=managementActions(area,{id,fullName:'Customer',preferredLanguage:'mr'});
  assert.equal(actions.length,1);const a=actions[0];assert.equal(a.method,'PUT');assert.equal(a.path,'admin/users/'+id);
  assert.deepEqual(commandBody(a.fields,{fullName:'Corrected',email:'',preferredLanguage:'mr'},area),{fullName:'Corrected',email:null,preferredLanguage:'mr'});
 }
});
test('property staff correction is restricted to current verified detail and operational reviewer roles',()=>{
 const base={listingId:id,status:'Verification',allowedActions:['request-changes','publish']};
 assert.deepEqual(managementActions('properties',base),[]);
 const actions=managementActions('properties',{...base,detailVerified:true});assert.equal(actions.length,1);const a=actions[0];
 assert.equal(a.path,'listings/'+id+'/request-changes');assert.deepEqual(a.roles,['VerificationReviewer','OperationsManager']);
 assert.throws(()=>commandBody(a.fields,{reason:'   '},'properties'));
 assert.deepEqual(commandBody(a.fields,{reason:'Update ownership document'},'properties'),{reason:'Update ownership document'});
 assert.deepEqual(managementActions('properties',{...base,detailVerified:true,status:'Published',allowedActions:['pause','withdraw']}),[]);
});
test('action selection survives rendering but rejects another record or changed editable values',()=>{
 const row={id,fullName:'Current',preferredLanguage:'en'};
 const a=managementActions('customers',row)[0];
 assert.ok(sameManagementAction(a,managementActions('customers',{...row})[0]));
 assert.ok(!sameManagementAction(a,managementActions('customers',{...row,fullName:'Updated'})[0]));
 assert.ok(!sameManagementAction(a,managementActions('customers',{...row,id:'12345678-1234-4321-8123-123456789013'})[0]));
});
test('society checklist creation is available only after the deal reaches handover with a confirmed empty checklist',()=>{
 const row={dealId:id,stage:'HandoverPending',checklistEmpty:true};
 const [a]=managementActions('society-transfer',row);
 assert.equal(a.path,'society/transfer/'+id+'/checklist');assert.deepEqual(a.roles,['OperationsManager','LegalReviewer']);
 assert.deepEqual(managementActions('society-transfer',{...row,stage:'DueDiligence'}),[]);
 assert.deepEqual(managementActions('society-transfer',{...row,checklistEmpty:false}),[]);
});
test('CRM activity writes the actual activity-note contract and requires a valid listing',()=>{
 const listingId='12345678-1234-4321-8123-123456789013';
 assert.ok(!managementActions('leads',{id}).some(a=>a.label==='Record activity note'));
 const a=managementActions('leads',{id,listingId}).find(a=>a.label==='Record activity note');
 assert.equal(a.path,'crm/leads/'+id+'/activities');
 assert.deepEqual(a.transform(commandBody(a.fields,{notes:'Called to confirm viewing'},'leads')).body,{listingId,intendedTimeline:'Called to confirm viewing'});
});
test('account lifecycle requires server restrictions and never recreates an active restriction',()=>{
 const row={id,fullName:'Test',preferredLanguage:'en',restrictions:[]};
 assert.ok(managementActions('customers',row).some(a=>a.path.endsWith('/restrict')));
 const restrictionId='12345678-1234-4321-8123-123456789013';
 const options=managementActions('owners',{...row,restrictions:[{id:restrictionId,revokedAtUtc:null}]});
 assert.ok(options.some(a=>a.path.endsWith('/'+restrictionId+'/lift')));
 assert.ok(!options.some(a=>a.path.endsWith('/restrict')));
});
test('staff assignments require a role-backed selection rather than arbitrary identifiers',()=>{
 const a=managementActions('visits',{id,status:'Requested'}).find(a=>a.label==='Assign and confirm visit');
 assert.deepEqual(a.fields[0].staffRoles,['FieldExecutive']);
 assert.throws(()=>commandBody(a.fields,{fieldExecUserId:id},'visits'));
 assert.deepEqual(commandBody([{...a.fields[0],options:[{value:id,label:'Eligible executive'}]}],{fieldExecUserId:id},'visits'),{fieldExecUserId:id});
});
test('handover record is only available for an unsigned record-free HandoverPending deal',()=>{
 const row={dealId:id,stage:'HandoverPending',hasHandover:false};
 const [a]=managementActions('deal-handover',row);
 assert.equal(a.path,'deals/'+id+'/handover-record');
 assert.deepEqual(commandBody(a.fields,{possessionDate:'2026-12-31',meterReadingsJson:'{}',inventoryJson:'[]'},'deal-handover'),{possessionDate:'2026-12-31',meterReadingsJson:'{}',inventoryJson:'[]'});
 assert.deepEqual(managementActions('deal-handover',{...row,stage:'Closed'}),[]);
 assert.deepEqual(managementActions('deal-handover',{...row,hasHandover:true}),[]);
});
test('key issue needs an actual confirmed visit and property with no outstanding key',()=>{
 const propertyId='12345678-1234-4321-8123-123456789013',row={visitId:id,propertyId,status:'Confirmed',keyIssued:false,hasOutstandingKey:false};
 const [a]=managementActions('visit-key-issue',row);
 assert.equal(a.transform(commandBody(a.fields,{keyDescription:'Main door key'},'visit-key-issue')).path,`visits/${id}/custody/issue?propertyId=${propertyId}&keyDescription=Main%20door%20key`);
 assert.deepEqual(managementActions('visit-key-issue',{...row,hasOutstandingKey:true}),[]);
 assert.deepEqual(managementActions('visit-key-issue',{...row,propertyId:undefined}),[]);
 assert.deepEqual(managementActions('custody',{id,returnedAtUtc:'2026-12-31T10:00:00Z'}),[]);
});
test('agreement revision can only create an unapproved draft from a known prior template',()=>{
 const row={dealId:id,stage:'DueDiligence',revisionNumber:2,templateCode:'EXISTING',bothApproved:false};
 const [a]=managementActions('deal-agreement-draft',row);
 assert.deepEqual(a.transform(commandBody(a.fields,{templateCode:'EXISTING'},'deal-agreement-draft')).body,{templateCode:'EXISTING',revisionNumber:3});
 assert.ok(!sameManagementAction(a,managementActions('deal-agreement-draft',{...row,revisionNumber:3})[0]));
 assert.deepEqual(managementActions('deal-agreement-draft',{...row,bothApproved:true}),[]);
 assert.deepEqual(managementActions('deal-agreement-draft',{...row,templateCode:undefined}),[]);
});
test('unsafe status shortcuts are not shown as completed business actions',()=>{
 const intake=managementActions('intakes',{id}).find(a=>a.label==='Record outcome');
 assert.ok(!intake.fields[0].options.some(o=>o.label==='Published'));
 assert.deepEqual(managementActions('jobs',{id}),[]);
 assert.ok(!managementActions('compliance',{id,status:'Pending'}).some(a=>a.label==='Verify compliance'));
});
test('legal case assignment only uses eligible legal reviewer and a case-free due diligence deal',()=>{
 const row={dealId:id,stage:'DueDiligence',hasLegalCase:false};
 const [a]=managementActions('deal-legal-assignment',row);
 assert.equal(a.path,'deals/'+id+'/legal/assign');assert.deepEqual(a.fields[0].staffRoles,['LegalReviewer']);
 assert.deepEqual(managementActions('deal-legal-assignment',{...row,hasLegalCase:true}),[]);
 assert.deepEqual(managementActions('deal-legal-assignment',{...row,stage:'Closed'}),[]);
});
test('account creation uses the server-approved role vocabulary and support lifecycle is state-aware',()=>{
 const a=managementActions('users',null)[0];const roles=a.fields.find(f=>f.key==='role').options.map(o=>o.value);
 assert.ok(roles.includes('SupportOfficer'));assert.ok(!roles.includes('SupportAgent'));assert.ok(!roles.includes('ListingModerator'));assert.ok(!roles.includes('DocumentReviewer'));
 assert.deepEqual(managementActions('support',{id,status:'Resolved'}).map(a=>a.label),['Reopen ticket']);
 assert.deepEqual(managementActions('support',{id,status:'Closed'}),[]);
 assert.ok(managementActions('support',{id,status:'Open'}).some(a=>a.label==='Record escalation note'));
});
test('document management honours scan, reviewer roles and independent evidence confirmation',()=>{
 const uploader='12345678-1234-4321-8123-123456789013';
 const r={id,status:'ReviewPending',uploadedByUserId:uploader,versionNumber:3};
 assert.deepEqual(managementActions('documents',{...r,status:'ScanPending'}),[]);
 const [a,b]=managementActions('documents',r);
 assert.deepEqual(a.roles,['VerificationReviewer','LegalReviewer']);
 assert.equal(a.excludedActorId,uploader);
 assert.throws(()=>commandBody(a.fields,{evidenceReviewed:false,reason:'Reviewed'},'documents'));
 assert.deepEqual(a.transform(commandBody(a.fields,{evidenceReviewed:true,reason:'Inspected evidence'},'documents')).body,{reason:'Inspected evidence',accepted:true});
 assert.equal(b.transform(commandBody(b.fields,{evidenceReviewed:true,reason:'Incorrect version'},'documents')).body.accepted,false);
 assert.ok(!sameManagementAction(a,managementActions('documents',{...r,versionNumber:4})[0]));
});
test('media decisions respect declared actions, pending review, scanner state and preview',()=>{
 const r={id,uploadedByUserId:'12345678-1234-4321-8123-123456789013',reviewStatus:'Pending',scanStatus:'Clean',allowedActions:['approve','reject']};
 assert.deepEqual(managementActions('media',{...r,allowedActions:[]}),[]);
 assert.deepEqual(managementActions('media',r).map(x=>x.label),['Reject media']);
 const [a]=managementActions('media',{...r,previewInspected:true});
 assert.equal(a.label,'Approve media');
 assert.equal(a.excludedActorId,r.uploadedByUserId);
 assert.deepEqual(a.transform(commandBody(a.fields,{notes:'Reviewed',evidenceReviewed:true},'media')).body,{notes:'Reviewed',approve:true});
 assert.deepEqual(managementActions('media',{...r,scanStatus:'Pending',previewInspected:true}).map(x=>x.label),['Reject media']);
 assert.deepEqual(managementActions('media',{...r,reviewStatus:'Approved'}),[]);
});
test('risk decisions reject pending-as-final and do not expose unverified appeal state',()=>{
 const r={id,listingId:id,decision:'PendingReview'};
 const [a]=managementActions('risk',r);
 assert.equal(a.fields.find(f=>f.key==='decision').options[0].value,'2');
 assert.throws(()=>commandBody(a.fields,{evidenceReviewed:false,decision:'2',notes:'Reviewed'},'risk'));
 assert.deepEqual(commandBody(a.fields,{evidenceReviewed:true,decision:'2',notes:'Reviewed'},'risk'),{decision:2,notes:'Reviewed'});
 assert.deepEqual(managementActions('risk',{...r,decision:'SuspendedSuspectedBroker',appealReason:'Appeal'}),[]);
});
test('lift restriction does not reoffer already lifted records',()=>{
 const r={id,userId:'12345678-1234-4321-8123-123456789013'};
 assert.deepEqual(managementActions('restriction',{...r,liftedAtUtc:'2026-12-31T11:00:00Z'}),[]);
 assert.equal(managementActions('restriction',{...r,liftedAtUtc:null})[0].label,'Lift restriction');
});
