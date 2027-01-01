/** Own-ticket detail projection. Never trust staff actions or contact data in customer UI. */
export type OwnTicketDetail={id:string;subject:string;description:string;resolutionNotes:string|null;status:string;category:string;slaDueAtUtc:string};
const id=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export function ownTicketDetail(raw:unknown,expectedId:string,actor:string):OwnTicketDetail|null{
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||!id(expectedId)||!id(actor))return null;
 const r=raw as Record<string,unknown>;
 if(r['id']!==expectedId||r['raisedByUserId']!==actor||typeof r['subject']!=='string'||!r['subject'].trim()||r['subject'].length>5000||typeof r['description']!=='string'||r['description'].length>25000||(r['resolutionNotes']!=null&&(typeof r['resolutionNotes']!=='string'||r['resolutionNotes'].length>25000))||typeof r['status']!=='string'||!['Open','Assigned','Resolved','Closed'].includes(r['status'])||typeof r['category']!=='string'||typeof r['slaDueAtUtc']!=='string'||!Number.isFinite(Date.parse(r['slaDueAtUtc'])))return null;
 return {id:expectedId,subject:r['subject'],description:r['description'],resolutionNotes:typeof r['resolutionNotes']==='string'?r['resolutionNotes']:null,status:r['status'],category:r['category'],slaDueAtUtc:r['slaDueAtUtc']};
}
