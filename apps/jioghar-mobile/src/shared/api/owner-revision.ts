/** Only review the exact saved revision returned by both owner-scoped reads. */
export interface RevisionSummary {id:string;propertyId:string;version:number;ownerApprovedCurrentRevision:boolean;status:string;headline:string;askingAmountPaise:number;locality:string;pincode:string;transactionType:string}
export interface RevisionPreview {id:string;propertyId:string;version?:number;ownerApprovedCurrentRevision?:boolean;headline:string;askingAmountPaise:number;locality:string;pincode:string;transactionType:string;draftStep:number|null}
export function sameOwnerRevision(listing:RevisionSummary,preview:RevisionPreview):boolean{
 return !!listing&&!!preview&&!!listing.id&&!!listing.propertyId&&Number.isSafeInteger(listing.version)&&listing.version>=0&&preview.version===listing.version&&typeof listing.ownerApprovedCurrentRevision==='boolean'&&preview.ownerApprovedCurrentRevision===listing.ownerApprovedCurrentRevision&&listing.id===preview.id&&listing.propertyId===preview.propertyId&&listing.headline===preview.headline&&listing.askingAmountPaise===preview.askingAmountPaise&&Number.isSafeInteger(preview.askingAmountPaise)&&listing.locality===preview.locality&&listing.pincode===preview.pincode&&listing.transactionType===preview.transactionType;
}
export function canReviewRevision(listing:RevisionSummary,preview:RevisionPreview,action:'owner-approve'|'submit'):boolean{
 return sameOwnerRevision(listing,preview)&&['Draft','ChangesRequested'].includes(listing.status)&&preview.draftStep===10&&(action==='submit'?listing.ownerApprovedCurrentRevision:!listing.ownerApprovedCurrentRevision);
}
export function confirmsRevisionAction(original:RevisionSummary,listing:RevisionSummary,preview:RevisionPreview,action:'owner-approve'|'submit'):boolean{
 return sameOwnerRevision(listing,preview)&&listing.id===original.id&&listing.propertyId===original.propertyId&&listing.version>=original.version&&listing.headline===original.headline&&listing.askingAmountPaise===original.askingAmountPaise&&listing.locality===original.locality&&listing.pincode===original.pincode&&listing.transactionType===original.transactionType&&listing.ownerApprovedCurrentRevision&&preview.draftStep===10&&(action==='submit'?listing.status==='Verification':['Draft','ChangesRequested'].includes(listing.status));
}

/** Independent document requirements; never equivalent to permission to publish. */
export function ownerPublicationDocuments(id:string,requirements:unknown,g0:unknown,g1:unknown):{accepted:number;total:number;passed:boolean}|null{
 if(!id||!Array.isArray(requirements)||!requirements.every(r=>r&&typeof r.id==='string'&&typeof r.basis==='string'&&typeof r.status==='string'&&/^G[0-6]$/.test(r.gate)))return null;
 const validGate=(r:unknown,gate:string):r is {caseId:string;gate:string;passed:boolean;blockers:unknown[]}=>{if(!r||typeof r!=='object')return false;const g=r as Record<string,unknown>;return g['caseId']===id&&g['gate']===gate&&typeof g['passed']==='boolean'&&Array.isArray(g['blockers']);};
 if(!validGate(g0,'G0')||!validGate(g1,'G1'))return null;
 const mandatory=requirements.filter(r=>['G0','G1'].includes(r.gate)&&!['Optional','NotApplicable'].includes(r.basis)),accepted=mandatory.filter(r=>r.status==='Accepted').length;
 if(new Set(mandatory.map(r=>r.id)).size!==mandatory.length)return null;
 return {accepted,total:mandatory.length,passed:mandatory.length>0&&accepted===mandatory.length&&g0.passed&&g1.passed&&g0.blockers.length===0&&g1.blockers.length===0};
}
