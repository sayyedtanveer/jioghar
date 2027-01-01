import type {RequirementProfileRecord,RequirementProfileRequest} from '../../shared/api/jiogharApi';
/** Private profile response validation. Never infer saving from a POST acknowledgement. */
function parseLocalities(json:string):string[]|null{
  try {const v:unknown=JSON.parse(json);return Array.isArray(v)&&v.every(x=>typeof x==='string')?v:null;}catch{return null;}
}
export function profileLocalities(row:RequirementProfileRecord):string[]{return parseLocalities(row.localitiesJson)??[];}
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function validProfileRows(value:unknown,account:string): value is RequirementProfileRecord[]{
  return Array.isArray(value)&&value.every(row=>row&&typeof row.id==='string'&&uuid.test(row.id)&&row.userId===account&&typeof row.name==='string'&&row.name.length>0&&[1,2,'Sale','Rent'].includes(row.transactionType)&&typeof row.localitiesJson==='string'&&parseLocalities(row.localitiesJson)!==null&&typeof row.criteriaJson==='string'&&normalizedCriteria(row.criteriaJson)!==null&&(row.maxBudgetPaise===null||Number.isSafeInteger(row.maxBudgetPaise)&&row.maxBudgetPaise>=0)&&Number.isInteger(row.version)&&row.version>=0&&typeof row.alertsEnabled==='boolean'&&typeof row.consentRecorded==='boolean'&&typeof row.alertChannel==='string'&&typeof row.alertFrequency==='string'&&(row.minBudgetPaise===null||Number.isSafeInteger(row.minBudgetPaise)&&row.minBudgetPaise>=0)&&(row.minAreaSqFt===null||Number.isFinite(row.minAreaSqFt)&&row.minAreaSqFt>0)&&(row.minBedrooms===null||Number.isInteger(row.minBedrooms)&&row.minBedrooms>=0));
}
function normalizedCriteria(json:string):string[]|null{
  try {
    const values:unknown=JSON.parse(json);
    if(!Array.isArray(values))return null;
    return values.map(v=>{
      if(!v||typeof v!=='object')throw Error('Invalid criterion');
      const c:Record<string,unknown>=Object.fromEntries(Object.entries(v).map(([k,x])=>[k.toLowerCase(),x]));
      const importance=c['importance']==='NiceToHave'?1:c['importance']==='MustHave'?2:c['importance'];
      return JSON.stringify([c['key'],importance,c['desiredstring']??null,c['minnumeric']??null,c['maxnumeric']??null,c['desiredbool']??null,c['weight']??10]);
    }).sort();
  }catch{return null;}
}
export function confirmsProfile(rows:RequirementProfileRecord[],id:string,request:RequirementProfileRequest):boolean{
  const row=rows.find(r=>r.id===id);
  if(!row)return false;
  const type=row.transactionType==='Sale'?1:row.transactionType==='Rent'?2:row.transactionType;
  const actual=normalizedCriteria(row.criteriaJson),expected=normalizedCriteria(JSON.stringify(request.criteria));
  return row.name===request.name&&type===request.transactionType&&JSON.stringify(profileLocalities(row))===JSON.stringify(request.localities)&&row.minBudgetPaise===request.minBudgetPaise&&row.maxBudgetPaise===request.maxBudgetPaise&&row.minAreaSqFt===request.minAreaSqFt&&row.minBedrooms===request.minBedrooms&&row.consentRecorded===request.consentRecorded&&row.alertsEnabled===request.alertsEnabled&&row.alertChannel===request.alertChannel&&row.alertFrequency===request.alertFrequency&&actual!==null&&expected!==null&&JSON.stringify(actual)===JSON.stringify(expected);
}
 
/** Round-trip every supported persisted criterion; do not silently discard unfamiliar values. */
const editableKeys = ['pet_friendly','smoke_free','has_lift','parking_car','furnishing','ev_charging','step_free_access','has_ramp','power_backup','max_lock_in','min_lease','min_bathrooms','min_balconies','arrangement','floor_preference'];
type ProfileCriterion=RequirementProfileRequest['criteria'][number];
export function editableCriteria(json:string):ProfileCriterion[]|null {
  try {
    const raw:unknown=JSON.parse(json);
    if(!Array.isArray(raw))return null;
    const parsed:ProfileCriterion[]=[];
    for(const item of raw){
      if(!item||typeof item!=='object'||Array.isArray(item))return null;
      const c=Object.fromEntries(Object.entries(item).map(([k,v])=>[k.toLowerCase(),v])) as Record<string,unknown>;
      if(Object.keys(c).some(k=>!['key','importance','desiredstring','minnumeric','maxnumeric','desiredbool','weight'].includes(k)))return null;
      const key=c['key'],importance=c['importance']==='MustHave'?2:c['importance']==='NiceToHave'?1:c['importance'],weight=c['weight']??10;
      if(typeof key!=='string'||!editableKeys.includes(key)||parsed.some(x=>x.key===key)||(importance!==1&&importance!==2)||typeof weight!=='number'||!Number.isSafeInteger(weight)||weight<0)return null;
      const out:ProfileCriterion={key:key as ProfileCriterion['key'],importance,weight};
      const str=c['desiredstring'],min=c['minnumeric'],max=c['maxnumeric'],bool=c['desiredbool'];
      if(str!=null){if(typeof str!=='string')return null;out.desiredString=str;}
      if(min!=null){if(typeof min!=='number'||!Number.isFinite(min))return null;out.minNumeric=min;}
      if(max!=null){if(typeof max!=='number'||!Number.isFinite(max))return null;out.maxNumeric=max;}
      if(bool!=null){if(typeof bool!=='boolean')return null;out.desiredBool=bool;}
      parsed.push(out);
    }
    return parsed;
  }catch{return null;}
}
export interface ProfileEditDraft {
  name:string; transactionType:1|2; localities:string; minBudget:string; maxBudget:string; minArea:string; bedrooms:string; alertsEnabled:boolean;
}
function moneyInput(value:number|null):string{
  if(value===null)return '';
  return Math.floor(value/100)+'.'+String(value%100).padStart(2,'0');
}
export function profileEditDraft(row:RequirementProfileRecord):ProfileEditDraft{
  return {name:row.name,transactionType:row.transactionType==='Rent'||row.transactionType===2?2:1,localities:profileLocalities(row).join('\n'),minBudget:moneyInput(row.minBudgetPaise),maxBudget:moneyInput(row.maxBudgetPaise),minArea:row.minAreaSqFt===null?'':String(row.minAreaSqFt),bedrooms:row.minBedrooms===null?'':String(row.minBedrooms),alertsEnabled:row.alertsEnabled};
}
function optionalMoney(value:string):number|null|undefined {
  if(!value.trim())return null;
  if(!/^\d+(\.\d{1,2})?$/.test(value.trim()))return undefined;
  const [whole,decimal='']=value.trim().split('.');
  const money=Number(whole)*100+Number(decimal.padEnd(2,'0'));
  return Number.isSafeInteger(money)&&money>=0?money:undefined;
}
export function profileEditPayload(row:RequirementProfileRecord,draft:ProfileEditDraft,replacement?:ProfileCriterion[],alertOptIn=false):RequirementProfileRequest|null {
  const name=draft.name.trim(),localities=draft.localities.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  const min=optionalMoney(draft.minBudget),max=optionalMoney(draft.maxBudget);
  const area=draft.minArea.trim()?Number(draft.minArea):null,bedrooms=draft.bedrooms.trim()?Number(draft.bedrooms):null;
  const criteria=replacement??editableCriteria(row.criteriaJson);
  if(!row.consentRecorded||!name||name.length>80||localities.length<1||localities.length>20||localities.some(x=>x.length>120)||new Set(localities).size!==localities.length||(draft.transactionType!==1&&draft.transactionType!==2)||min===undefined||max===undefined||max===0||min!==null&&max!==null&&min>max||area!==null&&(!/^\d+(\.\d{1,4})?$/.test(draft.minArea.trim())||!Number.isFinite(area)||area<=0)||bedrooms!==null&&(!/^\d+$/.test(draft.bedrooms.trim())||!Number.isSafeInteger(bedrooms)||bedrooms<0||bedrooms>99)||criteria===null)return null;
  if(draft.transactionType===1&&criteria.some(c=>['max_lock_in','min_lease','arrangement'].includes(c.key)))return null;
  if(draft.alertsEnabled&&!row.alertsEnabled&&!alertOptIn)return null;
  return {name,transactionType:draft.transactionType,localities,minBudgetPaise:min,maxBudgetPaise:max,minAreaSqFt:area,minBedrooms:bedrooms,criteria,alertsEnabled:draft.alertsEnabled,alertChannel:draft.alertsEnabled&&!row.alertsEnabled?'InApp':row.alertChannel,alertFrequency:draft.alertsEnabled&&!row.alertsEnabled?'Daily':row.alertFrequency,consentRecorded:row.consentRecorded};
}
export function verifiesUpdatedProfile(row:RequirementProfileRecord,id:string,account:string,version:number,payload:RequirementProfileRequest):boolean{
  return validProfileRows([row],account)&&row.version>version&&confirmsProfile([row],id,payload);
}
