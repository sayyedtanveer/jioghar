import type {SourcingCriteria} from './admin-launch-data';
type FieldKind='text'|'number'|'integer'|'money'|'checkbox'|'date'|'datetime-local'|'textarea'|'json'|'list'|'select'|'uuid';
interface Field {key:string;label:string;kind:FieldKind;value?:unknown;optional?:boolean;min?:number;max?:number;options?:{value:string;label:string}[];hint?:string;staffRoles?:string[];confirmationOnly?:boolean;listingCriteria?:SourcingCriteria;}
export interface Action {label:string;path:string;method?:'POST'|'PUT'|'DELETE';fields?:Field[];roles:string[];context?:string;excludedActorId?:string;transform?:(v:Record<string,unknown>)=>{path?:string;body:unknown};}
/** Angular may recreate a projection during rendering. Compare its contract and record values, not its object identity. */
export function sameManagementAction(a:Action,b:Action):boolean{return a.path===b.path&&a.label===b.label&&(a.method??'POST')===(b.method??'POST')&&a.context===b.context&&a.excludedActorId===b.excludedActorId&&JSON.stringify(a.roles)===JSON.stringify(b.roles)&&JSON.stringify(a.fields??[])===JSON.stringify(b.fields??[]);}
const ops=['Administrator','OperationsManager'],finance=['Administrator','FinanceUser'];
const choose=(key:string,label:string,values:string[],value?:unknown,numeric=false):Field=>({key,label,kind:'select',value,options:values.map((label,i)=>({label,value:numeric?String(i+1):label}))});
const f=(key:string,label:string,kind:FieldKind='text',value?:unknown,extra:Partial<Field>={}):Field=>({key,label,kind,value,...extra});
const idOf=(r:Record<string,unknown>)=>typeof r['id']==='string'?r['id']:'';
const seg=(v:unknown)=>encodeURIComponent(String(v??''));
const action=(label:string,path:string,roles:string[],fields:Field[]=[],method:Action['method']='POST'):Action=>({label,path,roles,fields,method});
const bool=(v:unknown)=>v===true;
const selectNum=(field:Field):Field=>({...field,hint:'numeric-enum'});
const staff=(key:string,label:string,roles:string[]):Field=>f(key,label,'select',undefined,{staffRoles:roles});
const confirmEvidence=(label:string):Field=>f('evidenceReviewed',label,'checkbox',false,{confirmationOnly:true});
const cents=(v:unknown)=>typeof v==='number'?v/100:undefined;
const dateTime=(v:unknown)=>typeof v==='string'&&Number.isFinite(Date.parse(v))?new Date(Date.parse(v)+330*60000).toISOString().slice(0,16):'';
function withEditableValidity(edit:Action,r:Record<string,unknown>):Action[] {
 const effectiveFromUtc=r['effectiveFromUtc'],effectiveToUtc=r['effectiveToUtc'];
 if(typeof effectiveFromUtc!=='string'||typeof effectiveToUtc!=='string'||!dateTime(effectiveFromUtc)||!dateTime(effectiveToUtc))return [];
 const fields=[...(edit.fields??[]),f('effectiveFromUtc','Starts (IST)','datetime-local',dateTime(effectiveFromUtc)),f('effectiveToUtc','Ends (IST)','datetime-local',dateTime(effectiveToUtc))];
 return [{...edit,fields,context:JSON.stringify([effectiveFromUtc,effectiveToUtc]),transform:body=>{
  const preserve=(value:unknown,old:string)=>typeof value==='string'&&dateTime(value)===dateTime(old)?old:value;
  const from=preserve(body['effectiveFromUtc'],effectiveFromUtc),to=preserve(body['effectiveToUtc'],effectiveToUtc);
  if(typeof from!=='string'||typeof to!=='string'||!Number.isFinite(Date.parse(from))||!Number.isFinite(Date.parse(to))||Date.parse(from)>=Date.parse(to))throw Error('End date must be after start date.');
  return {body:{...body,effectiveFromUtc:from,effectiveToUtc:to}};
 }}];
}
function validityFields():Field[] {
 return [f('effectiveFromUtc','Starts (IST)','datetime-local'),f('effectiveToUtc','Ends (IST)','datetime-local')];
}
function independentApproval(approve:Action,r:Record<string,unknown>):Action[] {
 const creator=r['createdByUserId'];
 return typeof creator==='string'&&uuid(creator)?[{...approve,excludedActorId:creator}]:[];
}
function planFields(r:Record<string,unknown>):Field[]{const editing=!!idOf(r);return [f('code','Package code','text',r['code']),f('name','Package name','text',r['name']),choose('transactionType','Transaction type',['Sale','Rent'],r['transactionType']??'Sale'),f('payerRole','Fee payer','text',r['payerRole'],{hint:'Use the approved payer role'}),f('baseFeePaise','Base fee (₹)','money',cents(r['baseFeePaise']),{min:0}),f('taxRatePercent','Tax rate (%)','number',r['taxRatePercent']??0,{min:0,max:100}),f('feeTriggerMilestone','Fee trigger milestone','text',r['feeTriggerMilestone']),f('isFreeTier','Free service tier','checkbox',bool(r['isFreeTier'])),f('visitAllowance','Included visits','integer',r['visitAllowance']??0,{min:0}),f('entitlementsJson','Included services (JSON)','json',r['entitlementsJson']??'[]'),f('additionalChargesJson','Additional charges (JSON)','json',r['additionalChargesJson']??'[]'),f('cancellationPolicy','Cancellation policy','textarea',r['cancellationPolicy'],{optional:true}),f('refundPolicy','Refund policy','textarea',r['refundPolicy'],{optional:true}),f('effectiveFromUtc','Effective from (IST)','datetime-local',dateTime(r['effectiveFromUtc']),{optional:true}),f('effectiveToUtc','Effective to (IST)','datetime-local',dateTime(r['effectiveToUtc']),{optional:true})].map(x=>editing&&x.key==='code'?{...x,hint:'Existing package code'}:x);}

/** Fixed, reviewed operation-to-contract mapping; never accept an endpoint from records or the user. */
export function managementActions(area:string,row:unknown):Action[]{
 const r=(row&&typeof row==='object'?row:{}) as Record<string,unknown>,id=idOf(r),p=seg(id),status=String(r['status']??'');
 switch(area){
 case 'customers':case 'owners':{
  if(!id||!uuid(id)||typeof r['fullName']!=='string'||!['en','hi-latn','mr'].includes(String(r['preferredLanguage'])))return [];
  // A fresh authorized account detail is required; a masked directory row is not an editable profile.
  return [...restrictionActions(r,p),action('Edit customer profile',`admin/users/${p}`,ops,[f('fullName','Full name','text',r['fullName']),f('email','New email (optional)','text',undefined,{optional:true,hint:'Leave blank to preserve the existing email'}),choose('preferredLanguage','Preferred language',['en','hi-latn','mr'],r['preferredLanguage'])],'PUT')];
 }
 case 'properties':{
  const listingId=r['listingId'],allowed=r['allowedActions'];
  if(typeof listingId!=='string'||!uuid(listingId)||r['detailVerified']!==true||!Array.isArray(allowed)||status!=='Verification')return [];
  const roles=['VerificationReviewer','OperationsManager'],target=seg(listingId);
  return [...(allowed.includes('request-changes')?[action('Request owner correction',`listings/${target}/request-changes`,roles,[f('reason','Specific correction needed','textarea')])]:[])];
 }
 case 'visit-key-issue':{
  const visitId=r['visitId'],propertyId=r['propertyId'];if(typeof visitId!=='string'||!uuid(visitId)||typeof propertyId!=='string'||!uuid(propertyId)||r['status']!=='Confirmed'||r['hasOutstandingKey']!==false||r['keyIssued']!==false)return [];
  const a=action('Record key issue',`visits/${seg(visitId)}/custody/issue`,['OperationsManager'],[f('keyDescription','Physical key description','textarea',undefined,{hint:'Record only a key actually received. Do not enter access codes.'})]);a.transform=v=>({path:`${a.path}?propertyId=${seg(propertyId)}&keyDescription=${seg(v['keyDescription'])}`,body:null});return [a];
 }
 case 'deal-legal-assignment':{
  const dealId=r['dealId'];if(typeof dealId!=='string'||!uuid(dealId)||r['stage']!=='DueDiligence'||r['hasLegalCase']!==false)return [];
  return [action('Assign legal review case',`deals/${seg(dealId)}/legal/assign`,['OperationsManager'],[staff('advocateUserId','Eligible legal reviewer',['LegalReviewer'])])];
 }
 case 'deal-agreement-draft':{
  const dealId=r['dealId'],revision=r['revisionNumber'],template=r['templateCode'];if(typeof dealId!=='string'||!uuid(dealId)||!['DueDiligence','AgreementReady'].includes(String(r['stage']))||typeof revision!=='number'||!Number.isSafeInteger(revision)||revision<1||typeof template!=='string'||!template.trim()||r['bothApproved']!==false)return [];
  const a=action('Create next agreement draft',`deals/${seg(dealId)}/agreements`,['LegalReviewer'],[f('templateCode','Existing agreement template','select',template,{options:[{value:template,label:template}],hint:'Reuses the existing server-recorded template. Creates draft revision '+(revision+1)+' only, not party approval.'})]);a.transform=v=>({body:{templateCode:v['templateCode'],revisionNumber:revision+1}});return [a];
 }
 case 'deal-handover':{
  const dealId=r['dealId'];if(typeof dealId!=='string'||!uuid(dealId)||r['stage']!=='HandoverPending'||r['hasHandover']!==false)return [];
  return [action('Record possession details',`deals/${seg(dealId)}/handover-record`,['FieldExecutive','RelationshipManager','OperationsManager'],[f('possessionDate','Possession date','date'),f('meterReadingsJson','Meter readings (JSON)','json','{}',{hint:'Record actual meter readings; use an empty object only if not applicable.'}),f('inventoryJson','Handover inventory (JSON)','json','[]',{hint:'Record actual items handed over. This does not sign or close the handover.'})])];
 }
 case 'society-transfer':{
  const dealId=r['dealId'];if(typeof dealId!=='string'||!uuid(dealId)||r['stage']!=='HandoverPending'||r['checklistEmpty']!==true)return [];
  return [action('Generate default Mumbai transfer checklist',`society/transfer/${seg(dealId)}/checklist`,['OperationsManager','LegalReviewer'])];
 }
 case 'zones':return id?[action('Edit service area',`configuration/service-zones/${seg(r['code'])}`,ops,[f('name','Service area name','text',r['name']),f('city','City','text',r['city']),f('pincodes','PIN codes','list',Array.isArray(r['pincodes'])?r['pincodes'].join(', '):'',{hint:'Separate six-digit PIN codes with commas'}),f('openHourIst','Opening hour (IST)','integer',r['openHourIst'],{min:0,max:23}),f('closeHourIst','Closing hour (IST)','integer',r['closeHourIst'],{min:1,max:24}),f('isEnabled','Accept new service requests','checkbox',r['isEnabled'])],'PUT')]:[action('Add service area','configuration/service-zones',ops,[f('code','Area code'),f('name','Service area name'),f('city','City'),f('pincodes','PIN codes','list','',{hint:'Separate six-digit PIN codes with commas'}),f('isEnabled','Accept new service requests','checkbox',false)])];
 case 'masters':return id?[action('Edit master',`configuration/masters/${p}`,ops,[f('displayName','Display name','text',r['displayName']),f('metadataJson','Metadata (JSON)','json',r['metadataJson']??'{}'),f('effectiveFrom','Effective date','date',r['effectiveFrom'])],'PUT'),r['isActive']===false?action('Reactivate master',`configuration/masters/${p}/reactivate`,ops):action('Deactivate master',`configuration/masters/${p}/deactivate`,ops)]:[action('Add master','configuration/masters',ops,[selectNum(choose('category','Category',['Locality','PropertyCategory','Amenity','ReasonCode','SlaRule','BusinessCalendarHoliday','LegalProfile'], '1',true)),f('code','Code'),f('displayName','Display name'),f('metadataJson','Metadata (JSON)','json','{}'),f('effectiveFrom','Effective date','date')])];
 case 'plans':{const edit=action(id?'Edit package':'Add service package',id?`billing/quotes/plans/${p}`:'billing/quotes/plans',finance,planFields(r),id?'PUT':'POST');edit.transform=v=>({body:{...v,isApprovedForProduction:false}});return !id?[edit]:bool(r['isRetired'])?[]:[edit,...(!bool(r['isApprovedForProduction'])?[action('Approve package',`billing/quotes/plans/${p}/approve`,finance)]:[]),action('Retire package',`billing/quotes/plans/${p}/retire`,finance)];}
 case 'societies':return [action(id||r['societyCode']?'Edit society':'Add society',id||r['societyCode']?`society/configs/${seg(r['societyCode'])}`:'society/configs',ops,[f('societyCode','Society code','text',r['societyCode']),f('societyName','Society name','text',r['societyName']),f('transferFeePaise','Transfer fee (₹)','money',cents(r['transferFeePaise'])??0,{min:0}),f('timelineDays','Timeline (days)','integer',r['timelineDays']??1,{min:1}),f('requirementsJson','Transfer requirements (JSON)','json',r['requirementsJson']??'[]',{hint:'Array of objects with code and title'})],id||r['societyCode']?'PUT':'POST')];
 case 'match':{if(id){const a=action('Edit policy version',`configuration/match-policies/${p}`,ops,[f('minCoveragePercent','Minimum coverage (%)','integer',r['minCoveragePercent'],{min:0,max:100}),f('weightsJson','Attribute weights (JSON)','json',r['weightsJson']??'{}')],'PUT');a.transform=v=>({path:`${a.path}?minCoveragePercent=${seg(v['minCoveragePercent'])}`,body:JSON.stringify(v['weightsJson'])});return [...(!bool(r['isActive'])?[a,action('Activate version',`configuration/match-policies/${p}/activate`,['Administrator'])]:[]),action('Retire version',`configuration/match-policies/${p}/retire`,ops)];}const a=action('Create policy version','configuration/match-policies',['Administrator'],[f('policyCode','Policy code','text','DEFAULT_MATCH'),f('minCoveragePercent','Minimum coverage (%)','integer',60,{min:0,max:100}),f('weightsJson','Attribute weights (JSON)','json','{}')]);a.transform=v=>({path:`configuration/match-policies?policyCode=${seg(v['policyCode'])}&minCoveragePercent=${seg(v['minCoveragePercent'])}`,body:JSON.stringify(v['weightsJson'])});return [a];}
 case 'pois':return [action(id?'Edit point of interest':'Add point of interest',id?`admin/content/pois/${p}`:'admin/content/pois',ops,[f('category','Category','text',r['category']),f('name','Name','text',r['name']),f('locality','Locality','text',r['locality']),f('latitude','Latitude','number',r['latitude'],{min:-90,max:90}),f('longitude','Longitude','number',r['longitude'],{min:-180,max:180}),f('sourceAttribution','Source attribution','text',r['sourceAttribution'])],id?'PUT':'POST'),...(id?[action('Delete point of interest',`admin/content/pois/${p}`,ops,[],'DELETE')]:[])];
 case 'campaigns':{
  const fields=[f('societyName','Society name','text',r['societyName']??r['title']),f('serviceZoneCode','Service area code','text',r['serviceZoneCode']),f('landingRoute','Landing route','text',r['landingRoute']??'/'),f('promotionQuota','Promotion quota','integer',r['promotionQuota']??0,{min:0}),f('budgetPaise','Budget (INR)','money',cents(r['budgetPaise'])??0,{min:0})];
  if(!id)return [action('Create campaign','configuration/outreach-campaigns',ops,[f('campaignCode','Campaign code'),f('permissionEvidenceRef','Permission evidence reference'),f('channel','Channel'),...fields,...validityFields()])];
  const path=`configuration/outreach-campaigns/${p}`;
  if(status==='Active')return [action('Pause campaign',`${path}/pause`,ops)];
  if(status!=='Draft'&&status!=='Paused')return [];
  const activate=independentApproval(action('Activate campaign',`${path}/activate`,ops),r);
  return status==='Draft'?[...withEditableValidity(action('Edit campaign',path,ops,fields,'PUT'),r),...activate]:activate;
 }
 case 'promos':{
  const fields=[f('description','Description','textarea',r['description']??r['subtitle']),f('discountPercent','Discount (%)','number',r['discountPercent'],{min:0,max:100}),f('maxDiscountPaise','Maximum discount (INR)','money',cents(r['maxDiscountPaise']),{min:0}),f('usageQuota','Usage quota','integer',r['usageQuota']??1,{min:1})];
  if(!id)return [action('Create promotion','billing/quotes/promos',finance,[f('promoCode','Promotion code'),...fields,...validityFields()])];
  const path=`billing/quotes/promos/${p}`;
  if(status==='Active')return [action('Retire promotion',`${path}/retire`,finance)];
  if(status!=='Inactive')return [];
  return [...withEditableValidity(action('Edit promotion',path,finance,fields,'PUT'),r),...independentApproval(action('Activate promotion',`${path}/activate`,finance),r)];
 }
 case 'costs':{
  if(!id)return [action('Record operating cost','billing/operating-costs',[...ops,'FinanceUser'],[f('caseId','Related case reference','uuid',undefined,{optional:true}),f('campaignCode','Campaign code','text',undefined,{optional:true}),f('category','Cost category'),f('isVariableCost','Variable cost','checkbox',false),f('amountPaise','Amount (₹)','money',undefined,{min:0.01}),f('allocationBasis','Allocation basis'),f('description','Description','textarea'),f('incurredDate','Incurred on','date')])];
  if(!uuid(id)||!['Recorded','Approved','Corrected'].includes(status))return [];
  const path=`billing/operating-costs/${p}`;
  const recorder=r['recordedByUserId'];
  const actions:Action[]=[action('Correct cost',`${path}/correct`,finance,[f('newAmountPaise','Corrected amount (INR)','money',undefined,{min:0.01}),f('reason','Reason','textarea')])];
  if(['Recorded','Corrected'].includes(status)&&typeof recorder==='string'&&uuid(recorder)){actions.push(action('Withdraw unapproved cost',path+'/withdraw',[...ops,'FinanceUser'],[confirmEvidence('Confirm withdrawal before approval')]));}
  if(status==='Recorded'&&typeof recorder==='string'&&uuid(recorder)){
   actions.unshift({...action('Approve cost',`${path}/approve`,finance),excludedActorId:recorder});
  }
  return actions;
 }
 case 'intakes':{
 if(!id||!uuid(id)||['Published','Duplicate','Withdrawn','Ineligible','ClosedWithoutListing'].includes(status))return [];
 const options=[{value:'3',label:'Contacted'},{value:'9',label:'Duplicate'},{value:'11',label:'Ineligible'},{value:'12',label:'Closed without listing'}];
 return [action('Cancel intake',`crm/owner-intakes/${p}/cancel`,ops,[f('reason','Reason','textarea')]),action('Assign intake',`crm/owner-intakes/${p}/assign`,ops,[{...staff('staffUserId','Eligible staff',['RelationshipManager','FieldExecutive']),value:r['assignedStaffUserId']},f('followUpAtUtc','Follow-up (IST)','datetime-local',dateTime(r['followUpAtUtc']))]),action('Schedule appointment',`crm/owner-intakes/${p}/schedule`,ops,[f('visitAtUtc','Appointment (IST)','datetime-local',dateTime(r['followUpAtUtc'])),f('notes','Notes','textarea',status==='AssistanceScheduled'?r['outcomeNotes']:undefined)]),action('Record outcome',`crm/owner-intakes/${p}/outcome`,ops,[{...f('status','Outcome','select'),options,hint:'numeric-enum'},f('notes','Notes','textarea')])];
}
 case 'sourcing':{
 if(!id||!uuid(id)||['Converted','Expired','ClosedUnmatched','Withdrawn'].includes(status))return [];
 const criteria=r['candidateCriteria'] as SourcingCriteria|null|undefined,links=r['linkedIds'];
 const linkAction=criteria&&Array.isArray(links)?[{...action('Link matching properties',`crm/sourcing-cases/${p}/match-links`,ops,[f('listingIds','Select published properties','list',undefined,{listingCriteria:criteria,hint:'Only returned published properties within the recorded location, intent and budget are listed.'}),...(links.length?[f('replaceLinks','Replace previously linked properties','checkbox',false,{confirmationOnly:true})]:[])]),context:JSON.stringify(links)}]:[];
 return [action('Assign sourcing case',`crm/sourcing-cases/${p}/assign`,ops,[{...staff('rmUserId','Relationship manager',['RelationshipManager']),value:r['assignedRmUserId']},f('priority','Priority','text',r['priority']||'Normal'),f('nextFollowUpAtUtc','Follow-up (IST)','datetime-local',dateTime(r['nextFollowUpAtUtc']))]),...linkAction,action('Close sourcing case',`crm/sourcing-cases/${p}/close`,ops,[{...choose('status','Outcome',['ClosedUnmatched','Withdrawn']),options:[{value:'10',label:'Closed unmatched'},{value:'11',label:'Withdrawn'}],hint:'numeric-enum'},f('reason','Reason','textarea')])];
}
 case 'referrals':return id&&status!=='RewardApproved'?[action('Decline referral',`admin/referrals/${p}/decline`,ops,[f('reason','Reason','textarea')]),action('Approve referral reward',`admin/referrals/${p}/approve-reward`,ops)]:[];
 case 'refunds':return id&&/pending|requested/i.test(status)?[action('Approve refund',`admin/billing/refunds/${p}/approve`,finance)]:[];
 case 'documents':{
   const uploader=r['uploadedByUserId'];if(!uuid(id)||status!=='ReviewPending'||typeof uploader!=='string'||!uuid(uploader))return [];
   const roles=['VerificationReviewer','LegalReviewer'];
   return [action('Accept document',`documents/${p}/review`,roles,[confirmEvidence('I independently inspected the authorized document and verified this version.'),f('reason','Review reason','textarea')]),action('Return document',`documents/${p}/review`,roles,[confirmEvidence('I independently inspected the authorized document and verified this version.'),f('reason','Specific correction needed','textarea')])].map((a,i)=>({...a,excludedActorId:uploader,context:String(r['versionNumber']??''),transform:v=>({body:{reason:v['reason'],accepted:i===0}})}));
 }
 case 'media':case 'tours':{const actor=area==='media'?r['uploadedByUserId']:r['createdByUserId'];const allowed=r['allowedActions'];if(!uuid(id)||r['reviewStatus']!=='Pending'||typeof actor!=='string'||!uuid(actor)||!Array.isArray(allowed))return [];const roles=['Administrator','DocumentReviewer','VerificationReviewer','OperationsManager'];const result:Action[]=[];if(allowed.includes('reject'))result.push({...action(area==='media'?'Reject media':'Return tour for correction',`${area}/${p}/review`,roles,[f('notes','Specific correction reason','textarea')]),excludedActorId:actor,context:String(r['scanStatus']??r['listingRevision']??''),transform:v=>({body:{notes:v['notes'],approve:false}})});if(area==='media'&&allowed.includes('approve')&&r['scanStatus']==='Clean'&&r['previewInspected']===true)result.unshift({...action('Approve media',`${area}/${p}/review`,roles,[confirmEvidence('I independently inspected this scan-clean media.'),f('notes','Review notes','textarea')]),excludedActorId:actor,context:'Clean',transform:v=>({body:{notes:v['notes'],approve:true}})});return result;}
 case 'support':{
  if(!id||!uuid(id))return [];
  const context=JSON.stringify([status,r['assignedStaffUserId']??null,r['slaDueAtUtc']??null]);
  const scoped=(a:Action)=>({...a,context:JSON.stringify([context,r['allowedActions']??null])}); const permitted=(a:Action)=>!Array.isArray(r['allowedActions'])||r['allowedActions'].includes(a.path.split('/').pop());
  if(status==='Resolved')return [scoped(action('Reopen ticket',`support/tickets/${p}/reopen`,ops,[f('reason','Reason','textarea')]))].filter(permitted);
  if(!['Open','Assigned'].includes(status))return [];
  return [action('Record escalation note',`support/tickets/${p}/escalate`,ops,[f('reason','Reason','textarea',undefined,{hint:'This records an escalation audit note; an SLA or priority change is not confirmed.'})]),action('Assign ticket',`support/tickets/${p}/assign`,ops,[{...staff('staffUserId','Assigned staff',['SupportOfficer','RelationshipManager','OperationsManager']),value:r['assignedStaffUserId']}]),action('Resolve ticket',`support/tickets/${p}/resolve`,ops,[f('resolutionNotes','Resolution notes','textarea')])].map(scoped).filter(permitted);
 }
 case 'leads':return id?[...(typeof r['listingId']==='string'&&uuid(r['listingId'])?[{...action('Record activity note',`crm/leads/${p}/activities`,['RelationshipManager','OperationsManager'],[f('notes','Activity note','textarea')]),transform:(v:Record<string,unknown>)=>({body:{listingId:r['listingId'],intendedTimeline:v['notes']}})}]:[]),action('Update lead status',`crm/leads/${p}/status`,['RelationshipManager','OperationsManager'],[selectNum(choose('status','Lead status',['New','Assigned','Qualified','VisitPlanned','OfferRaised','Converted','Lost'],undefined,true))])]:[];
 case 'users':return id?[action('Edit account',`admin/users/${p}`,ops,[f('fullName','Full name','text',r['fullName']),f('email','Email (optional)','text',undefined,{optional:true,hint:'Leave blank to keep the existing email'}),choose('preferredLanguage','Preferred language',['en','hi-latn','mr'],r['preferredLanguage']??'en')],'PUT'),action('Grant role',`admin/users/${p}/roles`,['Administrator'],[choose('role','Role',['Owner','BuyerTenant','RelationshipManager','FieldExecutive','VerificationReviewer','LegalReviewer','FinanceUser','OperationsManager','SupportOfficer','Administrator']),f('serviceZoneCode','Service zone code','text',undefined,{optional:true})]),{...action('Revoke role',`admin/users/${p}/roles`,['Administrator'],[choose('role','Role to revoke',Array.isArray(r['roles'])?r['roles'].map(x=>String((x as Record<string,unknown>)['role']??'')).filter(Boolean):[])],'DELETE'),transform:v=>({path:`admin/users/${p}/roles/${seg(v['role'])}`,body:null})},...restrictionActions(r,p).filter(a=>a.label!=='Lift restriction'),action('Revoke sessions',`admin/users/${p}/revoke-sessions`,['Administrator'])]:[action('Add staff account','admin/users',['Administrator'],[f('mobile','Mobile number'),f('fullName','Full name'),f('email','Email','text',undefined,{optional:true}),choose('role','Staff role',['RelationshipManager','FieldExecutive','VerificationReviewer','LegalReviewer','FinanceUser','OperationsManager','SupportOfficer','Administrator']),f('serviceZoneCode','Service zone code','text',undefined,{optional:true}),choose('preferredLanguage','Preferred language',['en','hi-latn','mr'],'en')])];
 case 'restriction':return uuid(id)&&typeof r['userId']==='string'&&uuid(r['userId'])&&(r['liftedAtUtc']===null||r['revokedAtUtc']===null)?[action('Lift restriction',`admin/users/${seg(r['userId'])}/restrictions/${p}/lift`,ops)]:[];
 case 'jobs':return [];
 case 'risk':{if(!uuid(id))return [];const outcomes=selectNum({...choose('decision','Decision',[]),options:[{value:'2',label:'ClearedVerifiedFamily'},{value:'3',label:'ClearedLegitimateOwner'},{value:'4',label:'SuspendedSuspectedBroker'}]});const fields=[confirmEvidence('I independently reviewed the owner-authority and case evidence, not only the risk score.'),outcomes,f('notes','Evidence and decision reason','textarea')];if(r['decision']==='PendingReview'&&!r['appealReason'])return [{...action('Record risk decision',`risk/${p}/decision`,['VerificationReviewer','OperationsManager'],fields),context:String(r['listingId']??'')}];if(r['decision']==='SuspendedSuspectedBroker'&&r['appealReason']&&r['appealReviewerId']===null)return [{...action('Decide appeal',`risk/${p}/appeal/decision`,['OperationsManager'],fields),excludedActorId:typeof r['flaggedByReviewerId']==='string'?r['flaggedByReviewerId']:undefined,context:String(r['appealReason'])}];return [];}
 case 'visits':return id&&/requested|pending|confirmed|scheduled/i.test(status)?[...(/requested|pending/i.test(status)?[action('Assign and confirm visit',`admin/visits/${p}/assign-field`,['Administrator','RelationshipManager','OperationsManager'],[staff('fieldExecUserId','Field executive',['FieldExecutive'])])]:[]),action('Cancel visit',`visits/${p}/cancel`,['RelationshipManager','OperationsManager'],[f('reason','Cancellation reason','textarea')]),action('Reschedule visit',`visits/${p}/reschedule`,['RelationshipManager','OperationsManager'],[f('slotStartUtc','Starts (IST)','datetime-local'),f('slotEndUtc','Ends (IST)','datetime-local')])]:[];
 case 'rentals':return id?[action('Record rental exit note',`admin/rentals/${p}/exit`,['Administrator','OperationsManager','RelationshipManager'],[f('actualExitDate','Actual exit date','date'),f('depositClaimPaise','Deposit claim (₹)','money',0,{min:0}),f('claimReason','Claim reason','textarea')])]:[];
 case 'custody':return id&&!r['returnedAtUtc']?[action('Record key return',`visits/custody/${p}/return`,['FieldExecutive','OperationsManager'])]:[];
 case 'compliance':return id?[action('Attach evidence reference',`company/compliance/${p}/upload`,ops,[f('evidenceReference','Stored evidence reference')])]:[action('Add compliance record','company/compliance',['Administrator'],[selectNum(choose('kind','Document kind',['CompanyReraCertificate','DesignatedPersonTraining','GrievanceOfficerAppointment','ProfessionalIndemnityInsurance','AnnualComplianceFiling'],undefined,true)),f('legalEntityName','Legal entity name'),f('registrationNumber','Registration number'),f('permittedGeography','Permitted geography'),f('effectiveFrom','Effective date','date'),f('expiresOn','Expiry date','date'),f('isMandatoryForPaidTransactions','Mandatory for paid transactions','checkbox',true)])];
 case 'privacy':{if(!id||status==='Completed')return [];const a=action('Record privacy decision',`admin/privacy/deletion-requests/${p}/decision`,['Administrator','LegalReviewer'],[{...choose('status','Decision',['RetentionReview','PartiallyRetainedForLegalHold']),options:[{value:'2',label:'Retention review'},{value:'4',label:'Partially retained for legal hold'}]},f('explanation','Explanation','textarea')]);a.transform=v=>({path:`${a.path}?status=${seg(v['status'])}&explanation=${seg(v['explanation'])}`,body:null});return [a];}
 case 'import':return id&&/validated|dryrun|dry.run/i.test(status)?[action('Execute validated import',`imports/properties/batches/${p}/execute`,['Administrator'],[f('ownerConsentVerified','Owner consent independently verified','checkbox',false),f('approvalNotes','Approval notes','textarea')])]:[];
 default:return [];
 }
}

export function commandBody(fields:Field[],values:Record<string,string|boolean>,area:string):Record<string,unknown>{
 const out:Record<string,unknown>={};
 for(const field of fields){const raw=values[field.key];if(field.kind==='checkbox'){if(field.confirmationOnly){if(raw!==true)throw Error(field.label+' Confirmation is required.');continue;}out[field.key]=raw===true;continue;}const value=String(raw??'').trim();if(!value){if(field.optional){out[field.key]=null;continue;}throw Error(`${field.label} is required.`);}if(field.kind==='number'||field.kind==='integer'||field.kind==='money'){const num=Number(value);if(!Number.isFinite(num)||(field.kind==='integer'&&!Number.isSafeInteger(num))||(field.min!==undefined&&num<field.min)||(field.max!==undefined&&num>field.max))throw Error(`Check ${field.label}.`);const n=field.kind==='money'?Math.round(num*100):num;if(!Number.isSafeInteger(n)&&field.kind!=='number')throw Error(`Check ${field.label}.`);out[field.key]=n;}else if(field.kind==='json'){JSON.parse(value);out[field.key]=value;}else if(field.kind==='list'){const list=[...new Set(value.split(/[\n,]+/).map(t=>t.trim()).filter(Boolean))];if(!list.length||field.key==='pincodes'&&list.some(v=>!/^\d{6}$/.test(v))||field.key==='listingIds'&&list.some(v=>!uuid(v)))throw Error(`Check ${field.label}.`);out[field.key]=list;}else if(field.kind==='uuid'){if(!uuid(value))throw Error(`Check ${field.label}.`);out[field.key]=value;}else if(field.kind==='datetime-local'){const d=new Date(value+':00+05:30');if(!Number.isFinite(d.getTime()))throw Error(`Check ${field.label}.`);out[field.key]=d.toISOString();}else if(field.kind==='select'){if(!field.options?.some(o=>o.value===value))throw Error(`Select ${field.label}.`);out[field.key]=field.hint==='numeric-enum'?Number(value):value;}else out[field.key]=value;}
 for(const field of fields){if(field.listingCriteria){const selected=out[field.key];if(!Array.isArray(selected)||selected.some(id=>!field.options?.some(option=>option.value===id)))throw Error('Select properties from the current published results.');}}
 if(area==='zones'&&typeof out['openHourIst']==='number'&&typeof out['closeHourIst']==='number'&&out['openHourIst']>=out['closeHourIst'])throw Error('Closing hour must be after opening hour.');
 if(typeof out['effectiveFromUtc']==='string'&&typeof out['effectiveToUtc']==='string'&&out['effectiveFromUtc']>=out['effectiveToUtc'])throw Error('End date must be after start date.');
 if(typeof out['slotStartUtc']==='string'&&typeof out['slotEndUtc']==='string'&&out['slotStartUtc']>=out['slotEndUtc'])throw Error('End time must be after start time.');
 if(area==='import'&&out['ownerConsentVerified']!==true)throw Error('Independent owner consent must be verified before importing.');
 return out;
}
function restrictionActions(r:Record<string,unknown>,p:string):Action[]{
 if(!Array.isArray(r['restrictions']))return [];
 const active=r['restrictions'].filter((x):x is Record<string,unknown>=>!!x&&typeof x==='object'&&typeof x.id==='string'&&uuid(x.id)&&((x.revokedAtUtc===null)||(x.liftedAtUtc===null)));
 return active.length?active.map(x=>action('Lift restriction',`admin/users/${p}/restrictions/${seg(x['id'])}/lift`,ops)):[action('Restrict account',`admin/users/${p}/restrict`,ops,[f('reason','Reason','textarea')])];
}
const uuid=(v:string)=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

