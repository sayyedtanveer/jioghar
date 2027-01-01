import type {BuyerRequirementRecord,BuyerRequirementRequest,ComparableListingDto,PublicListingSummaryDto} from '../../shared/api/jiogharApi';

export function confirmsRequirement(rows:readonly BuyerRequirementRecord[],id:string,payload:BuyerRequirementRequest):boolean {
  return !!id&&rows.some(r=>r.id===id&&r.transactionType===(payload.transactionType===2?'Rent':'Sale')&&r.preferredLocality===payload.preferredLocality&&r.maxBudgetPaise===payload.maxBudgetPaise&&r.minBedrooms===payload.minBedrooms);
}

export const areaBases=['Carpet','BuiltUp','SuperBuiltUp'] as const;
export interface LegacyRefinements {min:string;max:string;category:string;sort:'default'|'low'|'high';areaBasis?:string;minArea?:string;maxArea?:string}
function areaNumber(value:string):number|null {
  if(!/^\d+(\.\d{1,2})?$/.test(value.trim()))return null;
  const number=Number(value);return Number.isFinite(number)&&number>0&&number<=1_000_000_000?number:null;
}
export function validArea(basis='',min='',max=''):boolean {
  if(basis&&!areaBases.some(x=>x===basis))return false;
  const low=areaNumber(min),high=areaNumber(max);
  return (!min.trim()||low!==null)&&(!max.trim()||high!==null)&&(!min.trim()&&!max.trim()||!!basis)&&(low===null||high===null||low<=high);
}
function matchesArea(row:PublicListingSummaryDto,filters:LegacyRefinements):boolean {
  if(!filters.areaBasis)return true;
  if(row.areaBasis!==filters.areaBasis)return false;
  if(!filters.minArea?.trim()&&!filters.maxArea?.trim())return true;
  if(!Number.isFinite(row.areaValue)||row.areaValue<=0)return false;
  const sqft=row.areaUnit==='SqFt'?row.areaValue:row.areaUnit==='SqM'?row.areaValue/0.09290304:null;
  if(sqft===null)return false;
  const min=areaNumber(filters.minArea??''),max=areaNumber(filters.maxArea??'');
  return (min===null||sqft>=min)&&(max===null||sqft<=max);
}
export const emptyRefinements:LegacyRefinements={min:'',max:'',category:'',sort:'default'};
export function exactPricePaise(value:string):number|null {
  if(!/^\d+(\.\d{1,2})?$/.test(value.trim()))return null;
  const [whole,decimal='']=value.trim().split('.');
  const valuePaise=Number(whole)*100+Number(decimal.padEnd(2,'0'));
  return Number.isSafeInteger(valuePaise)&&valuePaise>=0?valuePaise:null;
}
export function validRange(min:string,max:string){const a=exactPricePaise(min),b=exactPricePaise(max);return (!min.trim()||a!==null)&&(!max.trim()||b!==null)&&(a===null||b===null||a<=b);}
export function refineReturnedHomes(rows:readonly PublicListingSummaryDto[],filters:LegacyRefinements){
  if(!validRange(filters.min,filters.max)||!validArea(filters.areaBasis,filters.minArea,filters.maxArea))return [];
  const min=exactPricePaise(filters.min),max=exactPricePaise(filters.max);
  const result=rows.filter(x=>x.status==='Published'&&(!filters.category||x.category===filters.category)&&(min===null||x.askingAmountPaise>=min)&&(max===null||x.askingAmountPaise<=max)&&matchesArea(x,filters));
  return filters.sort==='low'?result.sort((a,b)=>a.askingAmountPaise-b.askingAmountPaise):filters.sort==='high'?result.sort((a,b)=>b.askingAmountPaise-a.askingAmountPaise):result;
}
export function validComparison(rows:unknown,ids:readonly string[]):rows is ComparableListingDto[]{
  if(!Array.isArray(rows)||rows.length>ids.length)return false;
  const money=(v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
  return new Set(rows.map(r=>r?.id)).size===rows.length&&rows.every(r=>r&&ids.includes(r.id)&&['Sale','Rent'].includes(r.transactionType)&&typeof r.headline==='string'&&typeof r.category==='string'&&typeof r.locality==='string'&&typeof r.pincode==='string'&&money(r.askingAmountPaise)&&(r.securityDepositPaise===null||money(r.securityDepositPaise))&&(r.monthlyMaintenancePaise===null||money(r.monthlyMaintenancePaise))&&typeof r.areaValue==='number'&&Number.isFinite(r.areaValue)&&r.areaValue>0&&typeof r.areaBasis==='string'&&typeof r.areaUnit==='string');
}
