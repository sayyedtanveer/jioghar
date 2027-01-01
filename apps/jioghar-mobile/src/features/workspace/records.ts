import type {VisitDto} from '../../shared/api/jiogharApi';
export const visitFilters=['All','Awaiting confirmation','Confirmed','Outcomes'] as const;
export type VisitFilter=typeof visitFilters[number];
export function filterVisits(rows:VisitDto[],filter:VisitFilter):VisitDto[]{
 return rows.filter(v=>filter==='All'||filter==='Awaiting confirmation'&&['Requested','AwaitingOwner'].includes(v.status)||filter==='Confirmed'&&v.status==='Confirmed'||filter==='Outcomes'&&['Completed','Cancelled','NoShow'].includes(v.status));
}
export function ownRecord<T extends {id:string}>(rows:readonly T[]|undefined,id:string|undefined){return id?rows?.find(r=>r.id===id):undefined;}
export function visitGuidance(status:string){switch(status){case 'Requested':case 'AwaitingOwner':return 'Your slot is not confirmed. Wait for coordination before travelling.';case 'Confirmed':return 'The server has recorded a confirmed visit. Meeting access and coordinator details are not yet provided here.';case 'Cancelled':return 'This visit is recorded as cancelled.';case 'Completed':return 'The server records this visit as completed.';case 'NoShow':return 'The server records a no-show. Contact support if the record is incorrect.';default:return 'The status shown is the latest record returned by JioGhar.';}}
