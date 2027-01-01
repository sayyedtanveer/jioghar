/** Only explicit, non-secret fields from verified Admin / V3.2 response projections. */
export type AdminMode='customers'|'owners'|'inventory'|'intakes'|'sourcing'|'campaigns'|'referrals'|'promos'|'refunds'|'documents'|'costs';
export type Cell={label:string;value:string|number|boolean|null;kind?:'money'|'date'|'status'|'boolean'};
export type AdminRow={id:string;title:string;subtitle:string;status:string;cells:Cell[];editor?:Record<string,unknown>};
export const acquisitionStatuses = {
  intakes: ['New','ContactVerificationPending','Contacted','AssistanceScheduled','OwnerDraftLinked','EvidencePending','IndependentReview','Published','Duplicate','Withdrawn','Ineligible','ClosedWithoutListing'],
  sourcing: ['New','Qualified','Searching','SuitableMatchesAvailable','CustomerReviewing','EnquiryVisitLinked','Converted','Paused','Expired','ClosedUnmatched','Withdrawn']
};
export type AcquisitionMode = keyof typeof acquisitionStatuses;
export const adminPageSize = 12;

export type SourcingCriteria = { intent: 'Sale'|'Rent'; localities: string[]; minBudgetPaise: number|null; maxBudgetPaise: number };
export type SourcingCandidate = { id:string; headline:string; locality:string; askingAmountPaise:number };

function jsonStrings(value: unknown): string[] | null {
  if (typeof value !== 'string') return null;
  try { const list: unknown = JSON.parse(value); return Array.isArray(list) && list.length <= 500 && list.every(v => typeof v === 'string' && v.length <= 200) ? [...new Set(list)] : null; }
  catch { return null; }
}

export function sourcingCriteria(raw: Record<string,unknown>): SourcingCriteria | null {
  const intent = raw['transactionIntent'];
  const localities = jsonStrings(raw['localitiesJson']);
  const min = raw['minBudgetPaise'] == null ? null : amount(raw['minBudgetPaise']);
  const max = amount(raw['maxBudgetPaise']);
  if ((intent !== 'Sale' && intent !== 'Rent') || !localities || max === null || max <= 0 || (raw['minBudgetPaise'] != null && min === null) || (min !== null && min > max)) return null;
  return {intent,localities,minBudgetPaise:min,maxBudgetPaise:max};
}

/** Only actually returned published inventory within the recorded intent, locality and budget. */
export function sourcingCandidates(raw:unknown, criteria:SourcingCriteria):SourcingCandidate[]|null {
  if (!Array.isArray(raw) || raw.length > 5000) return null;
  const result:SourcingCandidate[]=[]; const seen=new Set<string>();
  const localities=new Set(criteria.localities.map(x=>x.trim().toLocaleLowerCase()).filter(Boolean));
  for(const item of raw){
    if(!record(item)||!uuid(item['listingId'])||seen.has(item['listingId'])) return null;
    seen.add(item['listingId']);
    if(item['status']!=='Published'||item['transactionType']!==criteria.intent)continue;
    const price=amount(item['askingAmountPaise']);const headline=str(item['headline']);const locality=str(item['locality']);
    if(price===null||!headline||!locality)return null;
    if(price<(criteria.minBudgetPaise??0)||price>criteria.maxBudgetPaise||(localities.size&&!localities.has(locality.trim().toLocaleLowerCase())))continue;
    result.push({id:item['listingId'],headline,locality,askingAmountPaise:price});
  }
  return result;
}

export function adminServerPage(mode: AdminMode, raw: unknown, page: number, expectedStatus=''): {rows: AdminRow[]; total: number} | null {
  if (!record(raw) || raw['page'] !== page || raw['pageSize'] !== adminPageSize) return null;
  const total = amount(raw['totalCount']);
  const items = raw['items'];
  if (total === null || !Array.isArray(items) || items.length > adminPageSize || items.length > Math.max(0,total-(page-1)*adminPageSize)) return null;
  const rows = adminRows(mode, items);
  if(expectedStatus&&(mode==='intakes'||mode==='sourcing')&&rows?.some(row=>row.status!==expectedStatus))return null;
  return rows ? { rows, total } : null;
}

export function acquisitionDetail(mode: AcquisitionMode, raw: unknown, id: string): AdminRow | null {
  if (!record(raw) || raw['id'] !== id) return null;
  const row = adminRows(mode, [raw])?.[0];
  if (!row || !acquisitionStatuses[mode].includes(row.status)) return null;
  if(mode==='intakes') {
    const terminal=['Published','Duplicate','Withdrawn','Ineligible','ClosedWithoutListing'].includes(row.status);
    const contact=str(raw['verifiedContact']);
    return {...row,cells:[...row.cells,cell('Pincode',raw['pincode']),cell('Masked contact',contact.length>4?'******'+contact.slice(-4):contact?'****':null),cell(terminal?'Last recorded next action':'Next action',raw['nextAction']),cell('Outcome notes',raw['outcomeNotes'])],editor:{assignedStaffUserId:uuid(raw['assignedStaffUserId'])?raw['assignedStaffUserId']:null,followUpAtUtc:str(raw['followUpAtUtc']),outcomeNotes:str(raw['outcomeNotes'])}};
  }
  const links = jsonStrings(raw['linkedListingIdsJson']);
  const linkedIds=links?.every(uuid)?links:null;
  const criteria=sourcingCriteria(raw);
  return {...row,cells:[...row.cells,cell('Requirement profile',raw['profileId']),cell('Preferred localities',criteria?.localities.join(', ')),cell('Contact preference',raw['contactPreference']),cell('Linked matches',linkedIds?.length),cell('Outcome notes',raw['outcomeReason'])],editor:{candidateCriteria:criteria,linkedIds,assignedRmUserId:uuid(raw['assignedRmUserId'])?raw['assignedRmUserId']:null,nextFollowUpAtUtc:str(raw['nextFollowUpAtUtc']),priority:str(raw['priority'])}};
}
export const adminOps=['Administrator','OperationsManager'];
export const finance=['Administrator','FinanceUser'];
export const promoRoles=[...adminOps,'FinanceUser'];
export const documentRoles=['VerificationReviewer','LegalReviewer','OperationsManager'];
export const launchWorkspaces:Record<AdminMode,{path:string;label:string;description:string;roles:string[];source:string;note:string}> = {
 customers:{path:'/admin/customers',label:'Customer management',description:'Customer accounts and linked operational activity.',roles:adminOps,source:'/api/v1/admin/users',note:'Server-side account search and paging. Sorting applies to the returned page.'},
 owners:{path:'/admin/owners',label:'Owner management',description:'Owner accounts, owned listings and acquisition activity.',roles:adminOps,source:'/api/v1/admin/users',note:'Server-side owner-role search and paging. Sorting applies to the returned page.'},
 inventory:{path:'/admin/properties',label:'Property management',description:'All-status property directory.',roles:adminOps,source:'/api/v1/listings',note:'Staff all-status property directory.'},
 intakes:{path:'/acquisition/owner-intakes',label:'Owner onboarding',description:'Review owner intake, assistance and follow-up status.',roles:adminOps,source:'/api/v1/crm/owner-intakes/queue',note:'Assignment and outcome changes require verified scoped workflow commands.'},
 sourcing:{path:'/acquisition/sourcing',label:'Demand sourcing',description:'Review customer sourcing requirements and follow-ups.',roles:adminOps,source:'/api/v1/crm/sourcing-cases/queue',note:'Match linking and closure require verified scope and transition rules.'},
 campaigns:{path:'/growth/campaigns',label:'Society Connect & campaigns',description:'Society outreach, effective dates, quotas and budgets.',roles:adminOps,source:'/api/v1/configuration/outreach-campaigns',note:'Activation requires verified permission evidence and independent approval.'},
 referrals:{path:'/growth/referrals',label:'Owner referrals',description:'Review referral progress without exposing referred contact details.',roles:adminOps,source:'/api/v1/admin/referrals/queue',note:'Reward approval is unavailable until commercial policy is enforced by the server.'},
 promos:{path:'/commercial/promotions',label:'Promotions & discounts',description:'Review commercial discounts, validity periods and allocation quotas.',roles:promoRoles,source:'/api/v1/billing/quotes/promos',note:'Draft and activation changes require verified pricing policy and revision checks.'},
 refunds:{path:'/commercial/refunds',label:'Refund review',description:'Review persisted refund records and payment status.',roles:finance,source:'/api/v1/admin/billing/refunds',note:'Approval and payout require verified refund eligibility and provider reconciliation.'},
 documents:{path:'/documents/queue',label:'Document management',description:'Review pending document metadata, scan state and case reference.',roles:documentRoles,source:'/api/v1/documents/queue',note:'Document viewing and decisions require authorized case and scanner evidence.'},
 costs:{path:'/growth/costs',label:'Operating costs',description:'Review reported operating expenses and approval status.',roles:promoRoles,source:'/api/v1/billing/operating-costs',note:'Cost correction and approval require immutable revision and audit evidence.'}
};
const uuid=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const str=(v:unknown)=>typeof v==='string'&&v.length<=1000?v:'';
const amount=(v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?v:null;
const number=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)?v:null;
const cell=(label:string,value:unknown,kind?:Cell['kind']):Cell=>({label,value:kind==='money'?amount(value):typeof value==='number'?number(value):typeof value==='boolean'?value:typeof value==='string'&&value.length<=1000?value:null,kind});
const enumStatus=(value:unknown,values:string[])=>typeof value==='number'&&Number.isInteger(value)?values[value-1]??'Unavailable':str(value)||'Unavailable';
const first=(v:unknown)=>str(v)||'Unavailable';
export function adminRows(mode:AdminMode,raw:unknown):AdminRow[]|null{
 if(!Array.isArray(raw)||raw.length>5000)return null;
 const out:AdminRow[]=[];const ids=new Set<string>();
 for(const r of raw){
  if(!record(r))return null;
  const id=mode==='inventory'?r['listingId']:r['id'];if(!uuid(id)||ids.has(id))return null;ids.add(id);
  let title='',subtitle='',status='Unavailable',cells:Cell[]=[];
  switch(mode){
   case 'customers':case 'owners':{
    if(!str(r['fullName'])||!Array.isArray(r['roles'])||!str(r['status']))return null;
    const roles=r['roles'];if(!roles.every(v=>record(v)&&typeof v['role']==='string'))return null;
    const names=roles.map(v=>v['role'] as string);
    if(mode==='owners'&&!names.some(x=>/^(Owner|PropertyOwner)$/i.test(x)))continue;
    if(mode==='customers'&&!names.some(x=>/^(Owner|PropertyOwner|Buyer|Tenant|BuyerTenant|Customer|Representative)$/i.test(x)))continue;
    title=str(r['fullName']);subtitle=str(r['maskedMobile']);status=str(r['status']);cells=[cell('Roles',names.join(' · ')),cell('Reference',id)];break;
   }
   case 'inventory':
    if(!str(r['headline'])||r['status']!=='Published'||amount(r['askingAmountPaise'])===null)return null;
    title=str(r['headline']);subtitle=str(r['locality']);status='Published';cells=[cell('Transaction type',r['transactionType'],'status'),cell('Category',r['category']),cell('Asking price',r['askingAmountPaise'],'money'),cell('Pincode',r['pincode']),cell('Area',r['areaValue']),cell('Area unit',r['areaUnit'])];break;
   case 'intakes':
    if(!str(r['locality'])||!str(r['transactionIntent']))return null;
    title=str(r['locality']);subtitle=[str(r['configuration']),str(r['transactionIntent'])].filter(Boolean).join(' · ');status=enumStatus(r['status'],acquisitionStatuses.intakes);
    cells=[cell('Indicative amount',r['indicativeAmountPaise'],'money'),cell('Assistance requested',r['assistanceRequested'],'boolean'),cell('Source channel',r['sourceChannel']),cell('Campaign code',r['campaignCode']),cell('Follow-up',r['followUpAtUtc'],'date'),cell('Assigned staff',r['assignedStaffUserId']),cell('Linked listing',r['linkedListingId'])];break;
   case 'sourcing':
    if(!str(r['transactionIntent']))return null;
    title=first(r['configuration']);subtitle=str(r['transactionIntent']);status=enumStatus(r['status'],acquisitionStatuses.sourcing);
    cells=[cell('Minimum budget',r['minBudgetPaise'],'money'),cell('Maximum budget',r['maxBudgetPaise'],'money'),cell('Priority',r['priority'],'status'),cell('Follow-up',r['nextFollowUpAtUtc'],'date'),cell('Assigned staff',r['assignedRmUserId']),cell('Desired timing',r['desiredTiming'])];break;
   case 'campaigns':
    if(!str(r['campaignCode'])||!str(r['societyName']))return null;
    title=str(r['societyName']);subtitle=str(r['campaignCode']);status=enumStatus(r['status'],['Draft','Active','Paused','Expired','Retired']);
    cells=[cell('Service area',r['serviceZoneCode']),cell('Source channel',r['channel']),cell('Promotion quota',r['promotionQuota']),cell('Claims',r['claimsCount']),cell('Budget',r['budgetPaise'],'money'),cell('Effective from',r['effectiveFromUtc'],'date'),cell('Effective to',r['effectiveToUtc'],'date')];break;
   case 'referrals':
    if(!str(r['referralCode']))return null;
    title=str(r['referralCode']);subtitle='Owner referral';status=enumStatus(r['status'],['Initiated','Consented','ListingVerified','RewardBlockedPolicy','RewardApproved']);
    cells=[cell('Linked intake',r['linkedIntakeId']),cell('Linked listing',r['linkedListingId']),cell('Reward approved by',r['rewardApprovedByUserId']),cell('Created',r['createdAt'],'date')];break;
   case 'promos':
    if(!str(r['promoCode']))return null;
    title=str(r['promoCode']);subtitle=str(r['description']);status=typeof r['isActive']==='boolean'?(r['isActive']?'Active':'Inactive'):typeof r['status']==='string'?r['status']:'Unavailable';
    cells=[cell('Discount percent',r['discountPercent']),cell('Maximum discount',r['maxDiscountPaise'],'money'),cell('Usage quota',r['usageQuota']),cell('Effective from',r['effectiveFromUtc'],'date'),cell('Effective to',r['effectiveToUtc'],'date'),cell('Approved by',r['approvedByUserId'])];break;
   case 'refunds':
    if(!uuid(r['invoiceId'])||amount(r['amountPaise'])===null||!str(r['status']))return null;
    title=id;subtitle='Refund';status=str(r['status']);cells=[cell('Invoice reference',r['invoiceId']),cell('Refund amount',r['amountPaise'],'money'),cell('Created',r['createdAt'],'date'),cell('Approved by',r['approvedByUserId'])];break;
   case 'documents':
    if(!str(r['documentCode'])||!str(r['status']))return null;
    title=str(r['documentCode']);subtitle=id;status=str(r['status']);cells=[cell('Case reference',r['caseId']),cell('Version',r['versionNumber']),cell('Created',r['createdAt'],'date')];break;
   case 'costs':
    if(!str(r['category'])||amount(r['amountPaise'])===null)return null;
    title=str(r['category']);subtitle=str(r['campaignCode']);status=enumStatus(r['status'],['Recorded','Approved','Corrected','Withdrawn']);
    cells=[cell('Amount',r['amountPaise'],'money'),cell('Variable cost',r['isVariableCost'],'boolean'),cell('Incurred on',r['incurredDate']),cell('Allocation basis',r['allocationBasis']),cell('Approved by',r['approvedByUserId'])];break;
  }
  const editor=mode==='campaigns'?Object.fromEntries(['societyName','serviceZoneCode','landingRoute','promotionQuota','budgetPaise','createdByUserId','effectiveFromUtc','effectiveToUtc'].map(k=>[k,r[k]])):mode==='promos'?Object.fromEntries(['description','discountPercent','maxDiscountPaise','usageQuota','createdByUserId','effectiveFromUtc','effectiveToUtc'].map(k=>[k,r[k]])):mode==='costs'?{recordedByUserId:r['recordedByUserId']}:undefined;out.push({id,title,subtitle,status,cells,editor});
 }
 return out;
}
export function validCustomerSummary(raw:unknown,id:string):raw is CustomerSummary{
 return record(raw)&&raw['id']===id&&typeof raw['fullName']==='string'&&typeof raw['status']==='string'&&Array.isArray(raw['roles'])&&raw['roles'].every(r=>typeof r==='string')&&['ownedListingsCount','ownerIntakesCount','sourcingCasesCount','dealsCount'].every(k=>amount(raw[k])!==null);
}
export interface CustomerSummary{id:string;fullName:string;status:string;roles:string[];ownedListingsCount:number;ownerIntakesCount:number;sourcingCasesCount:number;dealsCount:number}
export function filterAdminRows(rows:AdminRow[],query:string,status:string,sort:'title'|'status'|'recent'):AdminRow[]{
 const q=query.trim().toLocaleLowerCase();const result=rows.filter(r=>(!status||r.status===status)&&(!q||[r.title,r.subtitle,r.id,r.status,...r.cells.map(c=>String(c.value??''))].join(' ').toLocaleLowerCase().includes(q)));
 return sort==='recent'?result:result.sort((a,b)=>(sort==='title'?a.title.localeCompare(b.title):a.status.localeCompare(b.status))||a.id.localeCompare(b.id));
}

