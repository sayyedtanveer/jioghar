/** Admin read projections from the latest controller contracts. Sensitive commands are intentionally separate. */
export interface ModerationMediaItem {itemType:'MediaAsset';id:string;listingId:string;mediaKind:string;scanStatus:string;reviewStatus:string;widthPx:number|null;heightPx:number|null;captureDate:string|null;uploadedByUserId:string;previewUrl:string;allowedActions:string[]}
export interface ModerationTourItem {itemType:'PropertyTour';id:string;listingId:string;listingRevision:number;title:string;reviewStatus:string;createdByUserId:string|null;allowedActions:string[]}
export interface ModerationQueueDto {page:number;pageSize:number;media:ModerationMediaItem[];tours:ModerationTourItem[]}
export interface MatchPolicyDto {id:string;policyCode:string;policyVersion:number;minCoveragePercent:number;weightsJson:string;isActive:boolean;publishedAtUtc:string;createdBy?:string|null;version?:number}
export interface RestrictionRecordDto {id:string;userId:string;reason:string;restrictedByUserId:string;restrictedAtUtc:string;liftedAtUtc:string|null}
export interface ImportBatchSummaryDto {id:string;sourceName:string;batchHashSha256:string;totalRows:number;status:string;submittedByUserId:string;approvedByUserId:string|null;approvedAtUtc:string|null;createdAt:string}
export interface AdminPoiDto {id:string;category:string;name:string;locality:string;latitude:number;longitude:number;sourceAttribution:string}
export interface ProviderReportedStatus {name:string;status:string;mode?:string;fallback?:string;quarantinedCount?:number;processedCount?:number;unreadCount?:number}
export interface ProviderHealthDto {checkedAtUtc:string;providers:ProviderReportedStatus[]}
export interface OperationalJobsDto {mediaScanQueue:{id:string;listingId:string;mediaKind:string;scanStatus:string;uploadedAtUtc:string}[];recentWebhooks:{id:string;providerEventId:string;eventType:string;receivedAtUtc:string}[]}
export interface AdminAuditEntry {id:string;actorUserId:string|null;action:string;resourceType:string;resourceId:string;correlationId:string;sanitizedSummary:string;occurredAtUtc:string}
export interface AuditQuery {page:number;limit:number;eventType?:string;actorUserId?:string;fromUtc?:string;toUtc?:string}
export interface AttributeHistoryDto {attributeKey:string;versions:{id:string;definitionVersion:number;status:string;createdByUserId:string;reviewedByUserId:string|null;reviewedAtUtc:string|null;reviewNotes:string|null}[];auditTrail:AdminAuditEntry[]}

const guid=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const text=(v:unknown):v is string=>typeof v==='string';
const date=(v:unknown):v is string=>text(v)&&Number.isFinite(Date.parse(v));
const integer=(v:unknown,min=0,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const opt=<T>(v:unknown,valid:(value:unknown)=>value is T):boolean=>v===null||v===undefined||valid(v);
const unique=(rows:readonly {id:string}[])=>new Set(rows.map(r=>r.id)).size===rows.length;
const actions=(v:unknown):v is string[]=>Array.isArray(v)&&v.every(a=>['scan','approve','reject'].includes(a));

export function validModerationQueue(r:ModerationQueueDto,page:number,size:number):boolean{
 return !!r&&r.page===page&&r.pageSize===size&&Array.isArray(r.media)&&Array.isArray(r.tours)&&r.media.length<=size&&r.tours.length<=size&&
 r.media.every(m=>!!m&&m.itemType==='MediaAsset'&&guid(m.id)&&guid(m.listingId)&&text(m.mediaKind)&&text(m.scanStatus)&&m.reviewStatus==='Pending'&&guid(m.uploadedByUserId)&&opt(m.widthPx,integer)&&opt(m.heightPx,integer)&&opt(m.captureDate,date)&&actions(m.allowedActions))&&
 r.tours.every(t=>!!t&&t.itemType==='PropertyTour'&&guid(t.id)&&guid(t.listingId)&&integer(t.listingRevision)&&text(t.title)&&t.reviewStatus==='Pending'&&opt(t.createdByUserId,guid)&&actions(t.allowedActions))&&unique(r.media)&&unique(r.tours);
}
export function policyWeights(json:string):{key:string;weight:number}[]|null{
 try{const o:unknown=JSON.parse(json);if(!o||Array.isArray(o)||typeof o!=='object')return null;
  const rows=Object.entries(o);if(rows.some(([k,v])=>!k||typeof v!=='number'||!Number.isFinite(v)||v<0))return null;
  return rows.map(([key,weight])=>({key,weight:weight as number}));}catch{return null;}
}
export function validMatchPolicies(rows:MatchPolicyDto[]):boolean{return Array.isArray(rows)&&rows.every(r=>!!r&&guid(r.id)&&text(r.policyCode)&&integer(r.policyVersion,1)&&integer(r.minCoveragePercent,0,100)&&text(r.weightsJson)&&typeof r.isActive==='boolean'&&date(r.publishedAtUtc))&&unique(rows);}
export function validRestrictions(rows:RestrictionRecordDto[],activeOnly:boolean):boolean{return Array.isArray(rows)&&rows.length<=100&&rows.every(r=>!!r&&guid(r.id)&&guid(r.userId)&&text(r.reason)&&guid(r.restrictedByUserId)&&date(r.restrictedAtUtc)&&opt(r.liftedAtUtc,date)&&(!activeOnly||r.liftedAtUtc===null))&&unique(rows);}
export function validImportBatches(rows:ImportBatchSummaryDto[]):boolean{return Array.isArray(rows)&&rows.length<=50&&rows.every(r=>!!r&&guid(r.id)&&text(r.sourceName)&&text(r.batchHashSha256)&&/^[a-f0-9]{64}$/i.test(r.batchHashSha256)&&integer(r.totalRows,1,100)&&text(r.status)&&guid(r.submittedByUserId)&&opt(r.approvedByUserId,guid)&&opt(r.approvedAtUtc,date)&&date(r.createdAt))&&unique(rows);}
export function validPois(rows:AdminPoiDto[],locality=''):boolean{return Array.isArray(rows)&&rows.length<=200&&rows.every(r=>!!r&&guid(r.id)&&text(r.name)&&text(r.category)&&text(r.locality)&&Number.isFinite(r.latitude)&&Math.abs(r.latitude)<=90&&Number.isFinite(r.longitude)&&Math.abs(r.longitude)<=180&&text(r.sourceAttribution)&&!!r.sourceAttribution.trim()&&(!locality||r.locality.toLowerCase()===locality.trim().toLowerCase()))&&unique(rows);}
export function validProviderHealth(r:ProviderHealthDto):boolean{return !!r&&date(r.checkedAtUtc)&&Array.isArray(r.providers)&&r.providers.every(p=>!!p&&text(p.name)&&text(p.status)&&opt(p.mode,text)&&opt(p.fallback,text)&&opt(p.quarantinedCount,integer)&&opt(p.processedCount,integer)&&opt(p.unreadCount,integer));}
export function validOperationsJobs(r:OperationalJobsDto):boolean{return !!r&&Array.isArray(r.mediaScanQueue)&&Array.isArray(r.recentWebhooks)&&r.mediaScanQueue.length<=50&&r.recentWebhooks.length<=20&&r.mediaScanQueue.every(m=>!!m&&guid(m.id)&&guid(m.listingId)&&text(m.mediaKind)&&['Quarantined','Rejected'].includes(m.scanStatus)&&date(m.uploadedAtUtc))&&r.recentWebhooks.every(w=>!!w&&guid(w.id)&&text(w.providerEventId)&&text(w.eventType)&&date(w.receivedAtUtc))&&unique(r.mediaScanQueue)&&unique(r.recentWebhooks);}
export function validAuditEntries(rows:AdminAuditEntry[],q:AuditQuery):boolean{return Array.isArray(rows)&&rows.length<=q.limit&&rows.every(r=>!!r&&guid(r.id)&&opt(r.actorUserId,guid)&&text(r.action)&&text(r.resourceType)&&text(r.resourceId)&&text(r.correlationId)&&text(r.sanitizedSummary)&&date(r.occurredAtUtc)&&(!q.eventType||r.action===q.eventType)&&(!q.actorUserId||r.actorUserId?.toLowerCase()===q.actorUserId.toLowerCase())&&(!q.fromUtc||Date.parse(r.occurredAtUtc)>=Date.parse(q.fromUtc))&&(!q.toUtc||Date.parse(r.occurredAtUtc)<=Date.parse(q.toUtc)))&&unique(rows);}
export function istDateBounds(from:string,to:string):{fromUtc?:string;toUtc?:string}|null{
 const pattern=/^\d{4}-\d{2}-\d{2}$/;if((from&&!pattern.test(from))||(to&&!pattern.test(to))||(from&&to&&from>to))return null;
 const start=from?new Date(from+'T00:00:00+05:30'):null,end=to?new Date(to+'T23:59:59.999+05:30'):null;
 if((start&&!Number.isFinite(start.getTime()))||(end&&!Number.isFinite(end.getTime())))return null;
 if(start&&new Date(start.getTime()+330*60000).toISOString().slice(0,10)!==from)return null;
 if(end&&new Date(end.getTime()+330*60000).toISOString().slice(0,10)!==to)return null;
 return {...(start?{fromUtc:start.toISOString()}:{}),...(end?{toUtc:end.toISOString()}: {})};
}
export const validAuditActor=(v:string)=>!v||guid(v);
export function validAttributeHistory(r:AttributeHistoryDto,id:string,key:string):boolean{return !!r&&r.attributeKey===key&&Array.isArray(r.versions)&&Array.isArray(r.auditTrail)&&r.versions.some(v=>v.id===id)&&r.versions.every(v=>!!v&&guid(v.id)&&integer(v.definitionVersion,1)&&['Draft','PendingReview','Published','Retired'].includes(v.status)&&guid(v.createdByUserId)&&opt(v.reviewedByUserId,guid)&&opt(v.reviewedAtUtc,date)&&opt(v.reviewNotes,text))&&unique(r.versions)&&validAuditEntries(r.auditTrail,{page:1,limit:r.auditTrail.length})&&r.auditTrail.every(a=>a.resourceType==='PropertyAttributeDefinition'&&a.resourceId.toLowerCase()===id.toLowerCase());}
