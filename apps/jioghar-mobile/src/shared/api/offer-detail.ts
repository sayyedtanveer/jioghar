/** Participant detail must agree with the scoped list and explicitly permit the command. */
export interface OfferProjection {id:string;listingId:string;propertyId?:string;buyerUserId?:string;revisionNumber:number;amountPaise:number;expiresAtUtc:string;status:string}
export interface OfferDetail extends OfferProjection {allowedActions:string[]}
export type OfferDecision='withdraw'|'reject'|'counter'|'accept';
export function sameOfferProjection(a:OfferProjection,b:OfferProjection):boolean{
 return !!a&&!!b&&!!a.id&&!!a.listingId&&!!a.propertyId&&!!a.buyerUserId&&a.id===b.id&&a.propertyId===b.propertyId&&a.listingId===b.listingId&&a.buyerUserId===b.buyerUserId&&Number.isSafeInteger(a.revisionNumber)&&a.revisionNumber>0&&a.revisionNumber===b.revisionNumber&&Number.isSafeInteger(a.amountPaise)&&a.amountPaise>0&&a.amountPaise===b.amountPaise&&Number.isFinite(Date.parse(a.expiresAtUtc))&&Date.parse(a.expiresAtUtc)===Date.parse(b.expiresAtUtc)&&a.status===b.status;
}
export function permitsOfferAction(original:OfferProjection,fresh:OfferProjection,detail:OfferDetail,action:OfferDecision,actor:string,roles:string[],now=Date.now()):boolean{
 if(!sameOfferProjection(original,fresh)||!sameOfferProjection(fresh,detail)||!actor||!Array.isArray(detail.allowedActions)||!detail.allowedActions.includes(action)||!['Submitted','Countered'].includes(detail.status)||Date.parse(detail.expiresAtUtc)<=now)return false;
 if(action==='withdraw')return detail.buyerUserId===actor&&roles.includes('BuyerTenant');
 if(detail.buyerUserId===actor||!roles.includes('Owner'))return false;
 return action==='reject'||detail.status==='Submitted'; // Last proposer is not exposed. Never accept a counteroffer.
}
export function confirmsOfferAction(original:OfferProjection,current:OfferProjection,detail:OfferDetail,action:OfferDecision,counterPaise?:number,counterExpiry?:string):boolean{
 if(!sameOfferProjection(current,detail)||current.id!==original.id||current.listingId!==original.listingId||current.propertyId!==original.propertyId||current.buyerUserId!==original.buyerUserId||current.revisionNumber<original.revisionNumber)return false;
 const expected={withdraw:'Withdrawn',reject:'Rejected',counter:'Countered',accept:'Accepted'}[action];
 return current.status===expected&&(action==='counter'?current.revisionNumber>original.revisionNumber&&current.amountPaise===counterPaise&&!!counterExpiry&&Date.parse(current.expiresAtUtc)===Date.parse(counterExpiry):current.amountPaise===original.amountPaise);
}
