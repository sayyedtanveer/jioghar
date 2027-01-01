import type {DealListItemDto,DealWorkspaceDto,DocumentGate,DocumentGateResultDto} from '../../shared/api/jiogharApi';
export const restrictedDealRoles=['Administrator','RelationshipManager','OperationsManager','LegalReviewer','FinanceUser'];
export function validDealList(rows:unknown):rows is DealListItemDto[]{
 return Array.isArray(rows)&&rows.every(r=>!!r&&typeof r.id==='string'&&!!r.id&&typeof r.caseReference==='string'&&!!r.caseReference&&typeof r.stage==='string'&&!!r.stage&&Number.isSafeInteger(r.agreedAmountPaise)&&r.agreedAmountPaise>=0);
}
export function validWorkspace(w:DealWorkspaceDto|undefined,id:string,reference:string):w is DealWorkspaceDto{
 return !!w?.deal&&w.deal.id===id&&w.deal.caseReference===reference&&!!w.deal.stage&&Number.isSafeInteger(w.deal.agreedAmountPaise)&&w.deal.agreedAmountPaise>=0&&Array.isArray(w.legalReviewCases)&&w.legalReviewCases.every(l=>!!l&&typeof l.id==='string'&&typeof l.conclusion==='string')&&Array.isArray(w.agreementVersions)&&w.agreementVersions.every(a=>!!a&&typeof a.id==='string'&&Number.isInteger(a.revisionNumber)&&typeof a.ownerApproved==='boolean'&&typeof a.counterpartyApproved==='boolean')&&Array.isArray(w.externalFundsRecords)&&w.externalFundsRecords.every(f=>!!f&&typeof f.id==='string'&&typeof f.status==='string'&&Number.isSafeInteger(f.amountPaise)&&f.amountPaise>=0)&&Array.isArray(w.handoverRecords)&&w.handoverRecords.every(h=>!!h&&typeof h.id==='string'&&typeof h.possessionDate==='string')&&Array.isArray(w.rentalRenewals)&&w.rentalRenewals.every(r=>!!r&&typeof r.id==='string'&&Number.isInteger(r.renewalSequence)&&r.renewalSequence>0&&Number.isSafeInteger(r.newMonthlyRentPaise)&&r.newMonthlyRentPaise>0)&&typeof w.deal.handoverChecklistSigned==='boolean'&&typeof w.deal.societyTransferCompletedOrAcknowledged==='boolean';
}




export const documentGates:DocumentGate[]=['G0','G1','G2','G3','G4','G5','G6'];
export const validGate=(r:DocumentGateResultDto|null,id:string,g:DocumentGate):r is DocumentGateResultDto=>!!r&&r.caseId===id&&r.gate===g&&typeof r.passed==='boolean'&&Array.isArray(r.blockers)&&(!r.passed||r.blockers.length===0)&&r.blockers.every(b=>!!b&&typeof b.title==='string'&&typeof b.documentCode==='string'&&typeof b.status==='string');
