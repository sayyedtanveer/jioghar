/** V3.1 administrator projections from PropertyAttributesController and LocalityAndCollaborationController. */
export type AttributeType = 1|2|3|4|5|6|7|8|9;
export type AttributeState = 'Draft'|'PendingReview'|'Published'|'Retired';
export interface AttributeDraftRequest {
  attributeKey:string;displayName:string;description:string|null;helpText:string|null;category:string;
  dataType:AttributeType;unit:string|null;applicableIntentsJson:string;applicablePropertyTypesJson:string;
  applicableZonesJson:string;allowedOptionsJson:string;conditionalRuleJson:string|null;
  isMandatory:boolean;isSearchable:boolean;isFacetable:boolean;isPublic:boolean;displayOrder:number;
  isMatchEligible:boolean;matchWeight:number;minNumericValue:number|null;maxNumericValue:number|null;requiresVerifiedEvidence:boolean;
}
export interface AttributeAdminRecord extends Omit<AttributeDraftRequest,'dataType'> {
  id:string;dataType:AttributeType|string;definitionVersion:number;version:number;status:AttributeState|1|2|3|4;
  createdByUserId:string;reviewedByUserId:string|null;reviewedAtUtc:string|null;reviewNotes:string|null;
  effectiveFromUtc:string;effectiveToUtc:string|null;
  allowedActions?:AttributeAction[];
}
export type AttributeAction='edit'|'submit'|'publish'|'return'|'retire';
export type AttributeDraftUpdate=Pick<AttributeDraftRequest,'displayName'|'description'|'helpText'|'allowedOptionsJson'|'conditionalRuleJson'|'isMandatory'|'isSearchable'|'isFacetable'|'isPublic'|'displayOrder'|'isMatchEligible'|'matchWeight'>;
export function attributeActionAllowed(r:AttributeAdminRecord,action:AttributeAction,actor:string):boolean{
 if(!actor||!Array.isArray(r.allowedActions)||!r.allowedActions.includes(action))return false;
 const state=attributeState(r.status),author=r.createdByUserId===actor;
 return action==='edit'||action==='submit'?author&&state==='Draft':action==='retire'?!author&&state==='Published':!author&&state==='PendingReview';
}
export interface AttributeDraftReceipt {id:string;attributeKey:string;definitionVersion:number;status:string}
export const attributeTypes = ['Boolean','SingleEnum','MultiEnum','Integer','Decimal','MoneyPaise','Date','Range','ShortText'] as const;
export function attributeTypeNumber(value:unknown):AttributeType|null {
  const n=typeof value==='number'?value:attributeTypes.indexOf(value as typeof attributeTypes[number])+1;
  return Number.isInteger(n)&&n>=1&&n<=9?n as AttributeType:null;
}
export function attributeState(value:unknown):AttributeState|null {
  const states:AttributeState[]=['Draft','PendingReview','Published','Retired'];
  return typeof value==='number'?states[value-1]??null:states.includes(value as AttributeState)?value as AttributeState:null;
}
export interface DemandCohort {transactionType:'Sale'|'Rent';minBedrooms:number|null;demandCount:number|null;suppressed:boolean}
export interface DemandReport {minCohortThreshold:number;metric?:'distinct-profile-owners';cohorts:DemandCohort[]}
/** Do not display any response that violates the server's privacy threshold or leaks additional fields. */
export function validDemandReport(r:DemandReport):boolean {
  const keys=['transactionType','minBedrooms','demandCount','suppressed'];
  return !!r&&Object.keys(r).every(k=>['minCohortThreshold','metric','cohorts'].includes(k))&&Number.isSafeInteger(r.minCohortThreshold)&&r.minCohortThreshold>=10&&Array.isArray(r.cohorts)&&(r.metric==='distinct-profile-owners'||(r.metric===undefined&&r.cohorts.every(c=>c?.suppressed===true)))&&
    r.cohorts.every(c=>!!c&&Object.keys(c).every(k=>keys.includes(k))&&['Sale','Rent'].includes(c.transactionType)&&(c.minBedrooms===null||Number.isSafeInteger(c.minBedrooms)&&c.minBedrooms>=0)&&
      (c.suppressed===true?c.demandCount===null:c.suppressed===false&&Number.isSafeInteger(c.demandCount)&&c.demandCount!>=r.minCohortThreshold))&&new Set(r.cohorts.map(c=>c.transactionType+':'+c.minBedrooms)).size===r.cohorts.length;
}

export const attributeIntents=['Buy','Rent','Sell','Let'];
export const attributePropertyTypes=['ResidentialApartment','IndependentHouse','CommercialOfficeShop'];
export const prohibitedPropertyAttribute=/marital|married|unmarried|bachelor|religion|caste|ethnicity|nationality|gender|women_only|men_only|family_only|salary|employer|income_proof|food_habit|veg_only|non_veg/i;
export function parseAttributeOptions(value:string):{code:string;label:string}[]{
 const rows=value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(line=>{const parts=line.split('|').map(x=>x.trim());if(parts.length!==2||!/^[A-Za-z0-9_\-]{1,60}$/.test(parts[0])||!parts[1]||parts[1].length>100||prohibitedPropertyAttribute.test(line))throw Error('Use one neutral code | label per line.');return{code:parts[0],label:parts[1]};});
 if(rows.length<1||rows.length>50||new Set(rows.map(r=>r.code.toLowerCase())).size!==rows.length)throw Error('Provide 1–50 unique option codes.');return rows;
}
export interface DraftFields {key:string;name:string;description:string;help:string;category:string;dataType:number;unit:string;options:string;min:string;max:string;displayOrder:number;weight:number;mandatory:boolean;searchable:boolean;facetable:boolean;public:boolean;match:boolean;evidence:boolean}
export function buildAttributeDraft(v:DraftFields,selectedIntents:string[],types:string[],zones:string[]):AttributeDraftRequest{
 const key=v.key.trim().toLowerCase(),name=v.name.trim(),category=v.category.trim();
 if(!/^[a-z][a-z0-9_]{1,79}$/.test(key)||!name||name.length>120||!category||category.length>64)throw Error('Enter a stable snake_case key, name and category.');
 if(prohibitedPropertyAttribute.test([key,name,v.description,v.help,category,v.unit,v.options].join(' ')))throw Error('Sensitive personal traits and discriminatory filters are prohibited.');
 const dataType=attributeTypeNumber(v.dataType);if(!dataType||!selectedIntents.length||selectedIntents.some(x=>!attributeIntents.includes(x))||!types.length||types.some(x=>!attributePropertyTypes.includes(x))||!zones.length)throw Error('Choose applicable intents, property types and service coverage.');
 if(!Number.isSafeInteger(v.displayOrder)||v.displayOrder<0||v.displayOrder>10000||!Number.isSafeInteger(v.weight)||v.weight<0||v.weight>100)throw Error('Display order must be 0–10000 and match weight 0–100.');
 if(v.facetable&&!v.searchable||v.match&&!v.searchable||!v.public&&(v.searchable||v.facetable||v.match))throw Error('Search, facets and matching require a public searchable property fact.');
 const numeric=[4,5,6,8].includes(dataType),parse=(s:string)=>{if(!s.trim())return null;if(!/^-?\d+(\.\d+)?$/.test(s.trim())||!Number.isFinite(Number(s)))throw Error('Enter a valid numeric bound.');const n=Number(s);if((dataType===4||dataType===6)&&!Number.isSafeInteger(n)||dataType===6&&n<0)throw Error('Use exact integer values for count or paise.');return n;};
 const min=numeric?parse(v.min):null,max=numeric?parse(v.max):null;if(min!==null&&max!==null&&min>max)throw Error('Minimum must not exceed maximum.');
 const options=[2,3].includes(dataType)?parseAttributeOptions(v.options):[];
 return {attributeKey:key,displayName:name,description:v.description.trim()||null,helpText:v.help.trim()||null,category,dataType,unit:v.unit.trim()||null,applicableIntentsJson:JSON.stringify(selectedIntents),applicablePropertyTypesJson:JSON.stringify(types),applicableZonesJson:JSON.stringify(zones),allowedOptionsJson:JSON.stringify(options),conditionalRuleJson:null,isMandatory:v.mandatory,isSearchable:v.searchable,isFacetable:v.facetable,isPublic:v.public,displayOrder:v.displayOrder,isMatchEligible:v.match,matchWeight:v.match?v.weight:0,minNumericValue:min,maxNumericValue:max,requiresVerifiedEvidence:v.evidence};
}

/** Verify all persisted draft fields, not just the creation receipt. */
export function matchesSavedAttribute(r:AttributeAdminRecord,d:AttributeDraftRequest,actorId:string):boolean {
 if(!r||attributeState(r.status)!=='Draft'||r.createdByUserId!==actorId||attributeTypeNumber(r.dataType)!==d.dataType)return false;
 const keys=['attributeKey','displayName','description','helpText','category','unit','isMandatory','isSearchable','isFacetable','isPublic','displayOrder','isMatchEligible','matchWeight','minNumericValue','maxNumericValue','requiresVerifiedEvidence'] as const;
 if(keys.some(k=>r[k]!==d[k]))return false;
 const jsonKeys=['applicableIntentsJson','applicablePropertyTypesJson','applicableZonesJson','allowedOptionsJson','conditionalRuleJson'] as const;
 const canonical=(v:unknown):unknown=>Array.isArray(v)?v.map(canonical):v!==null&&typeof v==='object'?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b)).map(([k,val])=>[k,canonical(val)])):v; try{return jsonKeys.every(k=>{const a=r[k],b=d[k];return a===null||b===null?a===b:JSON.stringify(canonical(JSON.parse(a)))===JSON.stringify(canonical(JSON.parse(b)));});}catch{return false;}
}
