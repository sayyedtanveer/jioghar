/** Deliberate projection of the existing bounded staff support queue, not a ticket-detail API. */
export const supportStatuses = ['Open','Assigned','Resolved','Closed'] as const;
export const supportCategories = ['General','DocumentDispute','PaymentDispute','PostPossessionGrievance','PrivacyRights'] as const;
export type SupportStatus = typeof supportStatuses[number];
export type SupportCategory = typeof supportCategories[number];
export interface SupportCase {
  id:string;
  subject:string;
  category:SupportCategory;
  status:SupportStatus;
  slaDueAtUtc:string;
  assignedStaffUserId:string|null;
  linkedDealId:string|null;
}
export type SupportSort = 'deadline'|'latestDeadline'|'subject';
export type SupportFilters = {search:string;status:string;category:string;assignment:string;deadline:string;sort:SupportSort};
const uuid=(x:unknown):x is string=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);

export function supportCases(raw:unknown):SupportCase[]|null {
  if(!Array.isArray(raw)||raw.length>100)return null;
  const seen=new Set<string>();const output:SupportCase[]=[];
  for(const row of raw){
    if(!obj(row)||!uuid(row['id'])||seen.has(row['id'])||typeof row['subject']!=='string'||!row['subject'].trim()||row['subject'].length>5000||!supportStatuses.includes(row['status'] as SupportStatus)||!supportCategories.includes(row['category'] as SupportCategory)||typeof row['slaDueAtUtc']!=='string'||!Number.isFinite(Date.parse(row['slaDueAtUtc']))||(row['assignedStaffUserId']!==null&&!uuid(row['assignedStaffUserId']))||(row['linkedDealId']!=null&&!uuid(row['linkedDealId'])))return null;
    seen.add(row['id']);
    output.push({id:row['id'],subject:row['subject'],category:row['category'] as SupportCategory,status:row['status'] as SupportStatus,slaDueAtUtc:row['slaDueAtUtc'],assignedStaffUserId:row['assignedStaffUserId'] as string|null,linkedDealId:(row['linkedDealId'] as string|null|undefined)??null});
  }
  return output;
}

export function activeSupportCase(row:SupportCase):boolean{return row.status==='Open'||row.status==='Assigned';}
export function supportPastDue(row:SupportCase,now:number):boolean{return activeSupportCase(row)&&Date.parse(row.slaDueAtUtc)<now;}
export function specialistEnquiry(row:SupportCase):boolean{return row.subject.startsWith('Specialist enquiry: ');}
export function filterSupportCases(rows:SupportCase[],filters:SupportFilters,actor:string|undefined,now:number):SupportCase[]{
  const q=filters.search.trim().toLocaleLowerCase();
  const filtered=rows.filter(row=>(!q||[row.subject,row.id,row.category,row.status].some(v=>v.toLocaleLowerCase().includes(q)))&&(!filters.status||row.status===filters.status)&&(!filters.category||row.category===filters.category)&&(filters.assignment!=='mine'||!!actor&&row.assignedStaffUserId===actor)&&(filters.assignment!=='unassigned'||!row.assignedStaffUserId)&&(filters.deadline!=='overdue'||supportPastDue(row,now)));
  const byDue=(a:SupportCase,b:SupportCase)=>Date.parse(a.slaDueAtUtc)-Date.parse(b.slaDueAtUtc);
  return filtered.sort((a,b)=>(filters.sort==='subject'?a.subject.localeCompare(b.subject):filters.sort==='latestDeadline'?byDue(b,a):byDue(a,b))||a.id.localeCompare(b.id));
}

export type SupportCaseDetail=SupportCase&{description:string;resolutionNotes:string|null;allowedActions:string[];createdAt:string};
/** Only project selected ticket's actual detail and server-listed actions. */
export function supportCaseDetail(raw:unknown,expectedId:string):SupportCaseDetail|null{
 if(!obj(raw)||raw['id']!==expectedId||!uuid(expectedId)||typeof raw['description']!=='string'||raw['description'].length>25000||(raw['resolutionNotes']!=null&&(typeof raw['resolutionNotes']!=='string'||raw['resolutionNotes'].length>25000))||typeof raw['createdAt']!=='string'||!Number.isFinite(Date.parse(raw['createdAt']))||!Array.isArray(raw['allowedActions'])||raw['allowedActions'].some(x=>typeof x!=='string'||!['assign','resolve','escalate','reopen'].includes(x))||new Set(raw['allowedActions']).size!==raw['allowedActions'].length)return null;
 const base=supportCases([raw])?.[0];if(!base)return null;
 const allowed=base.status==='Resolved'?['reopen']:activeSupportCase(base)?['assign','resolve','escalate']:[];
 return {...base,description:raw['description'],resolutionNotes:typeof raw['resolutionNotes']==='string'?raw['resolutionNotes']:null,createdAt:raw['createdAt'],allowedActions:raw['allowedActions'].filter(x=>allowed.includes(x))};
}
