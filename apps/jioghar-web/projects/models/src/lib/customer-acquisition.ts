/** Customer-scoped acquisition projections. Never render raw contact, internal notes or idempotency identifiers. */
export const intakeStatuses=['New','ContactVerificationPending','Contacted','AssistanceScheduled','OwnerDraftLinked','EvidencePending','IndependentReview','Published','Duplicate','Withdrawn','Ineligible','ClosedWithoutListing'] as const;
export const sourcingStatuses=['New','Qualified','Searching','SuitableMatchesAvailable','CustomerReviewing','EnquiryVisitLinked','Converted','Paused','Expired','ClosedUnmatched','Withdrawn'] as const;
export type SourcingRequest={profileId:null;transactionIntent:'Sale'|'Rent';localities:string[];minBudgetPaise:null;maxBudgetPaise:number;configuration:string;desiredTiming:string;contactPreference:'InApp';consentRecorded:true};
export type OwnerIntakeView={id:string;status:string;transactionIntent:string;locality:string;pincode:string;configuration:string;amountPaise:number;followUpAtUtc:string|null;listingId:string|null};
export type SourcingView={id:string;status:string;transactionIntent:string;localities:string[];maxBudgetPaise:number;configuration:string;desiredTiming:string;followUpAtUtc:string|null;linkedListingIds:string[]};
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
export const acquisitionId=(x:unknown):x is string=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const short=(x:unknown,len=240):x is string=>typeof x==='string'&&!!x.trim()&&x.length<=len;
const cents=(x:unknown):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0;
const status=(x:unknown,values:readonly string[]):string|null=>typeof x==='string'&&values.includes(x)?x:typeof x==='number'&&Number.isInteger(x)&&x>=1&&x<=values.length?values[x-1]!:null;
const date=(x:unknown)=>typeof x==='string'&&Number.isFinite(Date.parse(x))?x:null;
const strings=(x:unknown,check:(v:unknown)=>boolean):string[]|null=>{try{const rows=typeof x==='string'?JSON.parse(x):x;if(!Array.isArray(rows)||rows.length>100||rows.some(v=>!check(v))||new Set(rows).size!==rows.length)return null;return rows;}catch{return null;}};
export function ownerIntakes(raw:unknown,actor:string):OwnerIntakeView[]|null{
 if(!Array.isArray(raw)||!acquisitionId(actor))return null;const rows:OwnerIntakeView[]=[];const seen=new Set<string>();
 for(const x of raw){if(!obj(x)||x['ownerUserId']!==actor||!acquisitionId(x['id'])||seen.has(x['id'])||!short(x['locality'])||!short(x['configuration'])||!short(x['pincode'],12)||!cents(x['indicativeAmountPaise'])||!['Rent','Sale','Buy'].includes(String(x['transactionIntent'])))return null;
  const s=status(x['status'],intakeStatuses);if(!s)return null;seen.add(x['id']);rows.push({id:x['id'],status:s,transactionIntent:String(x['transactionIntent']),locality:x['locality'],pincode:x['pincode'],configuration:x['configuration'],amountPaise:x['indicativeAmountPaise'],followUpAtUtc:date(x['followUpAtUtc']),listingId:acquisitionId(x['linkedListingId'])?x['linkedListingId']:null});
 }return rows;
}
export function sourcingCases(raw:unknown,actor:string):SourcingView[]|null{
 if(!Array.isArray(raw)||!acquisitionId(actor))return null;const rows:SourcingView[]=[];const seen=new Set<string>();
 for(const x of raw){if(!obj(x)||x['customerUserId']!==actor||!acquisitionId(x['id'])||seen.has(x['id'])||!short(x['configuration'])||!short(x['desiredTiming'])||!cents(x['maxBudgetPaise'])||x['maxBudgetPaise']<=0||!['Rent','Sale','Buy'].includes(String(x['transactionIntent'])))return null;
  const s=status(x['status'],sourcingStatuses),localities=strings(x['localitiesJson'],v=>short(v,120)),links=strings(x['linkedListingIdsJson']??'[]',acquisitionId);if(!s||!localities?.length||!links)return null;seen.add(x['id']);rows.push({id:x['id'],status:s,transactionIntent:String(x['transactionIntent']),localities,maxBudgetPaise:x['maxBudgetPaise'],configuration:x['configuration'],desiredTiming:x['desiredTiming'],followUpAtUtc:date(x['nextFollowUpAtUtc']),linkedListingIds:links});
 }return rows;
}
export function activeIntake(s:string){return !['Published','Duplicate','Withdrawn','Ineligible','ClosedWithoutListing'].includes(s);}
export function activeSourcing(s:string){return !['Converted','Expired','ClosedUnmatched','Withdrawn'].includes(s);}
export function createSourcingPayload(intent:unknown,locality:unknown,budgetPaise:unknown,bhk:unknown,timing:unknown,consented:boolean):SourcingRequest|null{
 if((intent!=='Sale'&&intent!=='Rent')||!short(locality,120)||!cents(budgetPaise)||budgetPaise<=0||typeof bhk!=='number'||!Number.isInteger(bhk)||bhk<0||bhk>6||!['Immediate','Within30Days','Within90Days','Flexible'].includes(String(timing))||!consented)return null;
 return {profileId:null,transactionIntent:intent,localities:[locality.trim()],minBudgetPaise:null,maxBudgetPaise:budgetPaise,configuration:bhk===0?'Any BHK':bhk+' BHK',desiredTiming:String(timing),contactPreference:'InApp',consentRecorded:true};
}
export function confirmsSourcing(items:SourcingView[],id:string,p:SourcingRequest){
 return items.some(r=>r.id===id&&r.transactionIntent===p.transactionIntent&&r.maxBudgetPaise===p.maxBudgetPaise&&r.configuration===p.configuration&&r.desiredTiming===p.desiredTiming&&JSON.stringify(r.localities)===JSON.stringify(p.localities));
}
export function activeDuplicate(items:SourcingView[],p:SourcingRequest){return items.some(r=>activeSourcing(r.status)&&r.transactionIntent===p.transactionIntent&&r.maxBudgetPaise===p.maxBudgetPaise&&r.configuration===p.configuration&&r.localities.length===1&&r.localities[0]!.toLocaleLowerCase()===p.localities[0]!.toLocaleLowerCase());}

/** The retained caller contact field is required by the current DTO but ignored by the hardened server. Never collect a second phone number. */
export type OwnerIntakeRequest={verifiedContact:'server-derived';transactionIntent:'Sale'|'Rent';locality:string;pincode:string;configuration:string;indicativeAmountPaise:number;assistanceRequested:true;sourceChannel:'Direct';campaignCode:null;consentRecorded:true};
export function intakeContactProof(profile:unknown,actor:string):string|null{
 if(!obj(profile)||profile['id']!==actor||profile['status']!=='Active'||typeof profile['maskedMobile']!=='string'||!/^\*{4,}\d{4}$/.test(profile['maskedMobile']))return null;
 return profile['maskedMobile'];
}
export function intakePincodes(zones:unknown):string[]{
 if(!Array.isArray(zones))return [];return [...new Set(zones.flatMap(z=>obj(z)&&z['isEnabled']===true&&Array.isArray(z['pincodes'])?z['pincodes'].filter((p:unknown):p is string=>typeof p==='string'&&/^[1-9]\d{5}$/.test(p)):[]))].sort();
}
export function createIntakePayload(intent:unknown,locality:unknown,pin:unknown,configuration:unknown,amount:unknown,consent:boolean,pins:readonly string[]):OwnerIntakeRequest|null{
 if((intent!=='Sale'&&intent!=='Rent')||!short(locality,120)||typeof pin!=='string'||!pins.includes(pin)||!short(configuration,80)||!cents(amount)||amount<=0||!consent)return null;
 return {verifiedContact:'server-derived',transactionIntent:intent,locality:locality.trim(),pincode:pin,configuration:configuration.trim(),indicativeAmountPaise:amount,assistanceRequested:true,sourceChannel:'Direct',campaignCode:null,consentRecorded:true};
}
export function duplicateIntake(rows:OwnerIntakeView[],p:OwnerIntakeRequest):boolean{return rows.some(r=>activeIntake(r.status)&&r.transactionIntent===p.transactionIntent&&r.pincode===p.pincode&&r.locality.toLowerCase()===p.locality.toLowerCase()&&r.configuration.toLowerCase()===p.configuration.toLowerCase()&&r.amountPaise===p.indicativeAmountPaise);}
export function confirmsIntake(raw:unknown,actor:string,id:string,p:OwnerIntakeRequest,masked:string):boolean{
 if(!obj(raw)||!acquisitionId(id)||raw['id']!==id||raw['ownerUserId']!==actor||!/^\*{4,}\d{4}$/.test(masked)||typeof raw['verifiedContact']!=='string'||!/^\+?[1-9]\d{9,14}$/.test(raw['verifiedContact'])||!raw['verifiedContact'].endsWith(masked.slice(-4)))return false;
 return raw['transactionIntent']===p.transactionIntent&&raw['locality']===p.locality&&raw['pincode']===p.pincode&&raw['configuration']===p.configuration&&raw['indicativeAmountPaise']===p.indicativeAmountPaise&&raw['assistanceRequested']===true&&raw['consentRecorded']===true&&raw['sourceChannel']==='Direct'&&(raw['campaignCode']===null||raw['campaignCode']===undefined);
}
