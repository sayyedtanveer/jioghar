/** Shared shortlist and non-binding visit suggestion projections. Never infer authorization from a list receipt. */
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isId=(v:unknown):v is string=>typeof v==='string'&&uuid.test(v);
const asObject=(v:unknown):Record<string,unknown>|null=>v!==null&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:null;
const validDate=(v:unknown):v is string=>typeof v==='string'&&Number.isFinite(Date.parse(v));
export interface ShortlistSummary {id:string;name:string;ownerUserId:string}
export interface ShortlistItem {listingId:string;id:string;addedByUserId:string}
export interface ShortlistComment {id:string;listingId:string;authorUserId:string;body:string;createdAtUtc:string}
export interface ShortlistMember {id:string;memberUserId:string|null;role:'Viewer'|'Editor';expiresAtUtc:string}
export interface ShortlistDetail extends ShortlistSummary {items:ShortlistItem[];comments:ShortlistComment[];members:ShortlistMember[];access:'Owner'|'Editor'|'Viewer'}
function summary(v:unknown):ShortlistSummary|null{
 const r=asObject(v);return r&&isId(r['id'])&&isId(r['ownerUserId'])&&typeof r['name']==='string'&&r['name'].trim()?{id:r['id'],name:r['name'],ownerUserId:r['ownerUserId']}:null;
}
export function shortlistRows(v:unknown):ShortlistSummary[]|null{
 if(!Array.isArray(v))return null;const rows:ShortlistSummary[]=[];for(const item of v){const r=summary(item);if(!r||rows.some(x=>x.id===r.id))return null;rows.push(r);}return rows;
}
export function shortlistDetail(v:unknown,id:string,actor:string,now=Date.now()):ShortlistDetail|null{
 const r=asObject(v),s=summary(v);if(!r||!s||s.id!==id||!isId(actor)||!Array.isArray(r['items'])||!Array.isArray(r['comments'])||!Array.isArray(r['members']))return null;
 const items:ShortlistItem[]=[],comments:ShortlistComment[]=[],members:ShortlistMember[]=[];
 for(const value of r['items']){const x=asObject(value);if(!x||x['shortlistId']!==id||!isId(x['id'])||!isId(x['listingId'])||!isId(x['addedByUserId'])||items.some(y=>y.id===x['id']||y.listingId===x['listingId']))return null;items.push({id:x['id'],listingId:x['listingId'],addedByUserId:x['addedByUserId']});}
 for(const value of r['comments']){const x=asObject(value);if(!x||x['shortlistId']!==id||!isId(x['id'])||!isId(x['listingId'])||!isId(x['authorUserId'])||typeof x['body']!=='string'||!validDate(x['createdAtUtc'])||comments.some(y=>y.id===x['id']))return null;comments.push({id:x['id'],listingId:x['listingId'],authorUserId:x['authorUserId'],body:x['body'],createdAtUtc:x['createdAtUtc']});}
 for(const value of r['members']){const x=asObject(value);if(!x||!isId(x['id'])||!(x['memberUserId']===null||isId(x['memberUserId']))||(x['role']!=='Viewer'&&x['role']!=='Editor')||!validDate(x['expiresAtUtc'])||members.some(y=>y.id===x['id']))return null;members.push({id:x['id'],memberUserId:x['memberUserId'],role:x['role'],expiresAtUtc:x['expiresAtUtc']});}
 const active=members.filter(x=>x.memberUserId===actor&&Date.parse(x.expiresAtUtc)>now);
 const access=s.ownerUserId===actor?'Owner':active.some(x=>x.role==='Editor')?'Editor':active.length?'Viewer':null;
 return access?{...s,items,comments,members,access}:null;
}
export function canEditShortlist(r:ShortlistDetail):boolean{return r.access==='Owner'||r.access==='Editor';}
export function shortlistName(value:string):string|null{const clean=value.trim();return clean.length>=1&&clean.length<=80?clean:null;}
export function shortlistComment(value:string):string|null{const clean=value.trim();return clean.length>=1&&clean.length<=500?clean:null;}
export function istDate(value:number):string{return new Date(value+330*60000).toISOString().slice(0,10);}
export interface VisitPlanInput {listingIds:string[];preferredDate:string;bufferMinutes:number}
export interface VisitSuggestion {listingId:string;suggestedStartUtc:string;suggestedEndUtc:string;requiresIndividualAtomicBooking:true}
export function visitPlanInput(ids:string[],date:string,buffer:number,published:ReadonlySet<string>,now=Date.now()):VisitPlanInput|null{
 if(ids.length<1||ids.length>5||new Set(ids).size!==ids.length||ids.some(id=>!isId(id)||!published.has(id))||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date<=istDate(now)||!Number.isInteger(buffer)||buffer<15||buffer>120)return null;
 return {listingIds:[...ids],preferredDate:date,bufferMinutes:buffer};
}
export function visitPlanResult(value:unknown,input:VisitPlanInput):VisitSuggestion[]|null{
 const r=asObject(value);if(!r||r['preferredDate']!==input.preferredDate||!Array.isArray(r['suggestions'])||r['suggestions'].length!==input.listingIds.length)return null;
 const results:VisitSuggestion[]=[];for(const [index,value] of r['suggestions'].entries()){
   const x=asObject(value);if(!x||x['listingId']!==input.listingIds[index]||!isId(x['listingId'])||!validDate(x['suggestedStartUtc'])||!validDate(x['suggestedEndUtc'])||x['requiresIndividualAtomicBooking']!==true)return null;
   const start=Date.parse(x['suggestedStartUtc']),end=Date.parse(x['suggestedEndUtc']),prev=results[results.length-1];
   if(end<=start||istDate(start)!==input.preferredDate||istDate(end)!==input.preferredDate||prev&&start<Date.parse(prev.suggestedEndUtc)+input.bufferMinutes*60000)return null;
   results.push({listingId:x['listingId'],suggestedStartUtc:x['suggestedStartUtc'],suggestedEndUtc:x['suggestedEndUtc'],requiresIndividualAtomicBooking:true});
 }
 return results;
}
