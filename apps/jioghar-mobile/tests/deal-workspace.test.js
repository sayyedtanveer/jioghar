const {validDealList,validWorkspace,validGate,documentGates}=require('../src/features/workspace/deals');
const deal={id:'case',caseReference:'JG-D-1',stage:'OfferAgreed',agreedAmountPaise:10000,handoverChecklistSigned:false,societyTransferCompletedOrAcknowledged:false};
const snapshot={deal,legalReviewCases:[],agreementVersions:[],externalFundsRecords:[],handoverRecords:[],rentalRenewals:[]};
describe('deal projections',()=>{
 it('validates a participant list and exact integer paise amounts',()=>{expect(validDealList([deal])).toBe(true);expect(validDealList([{...deal,agreedAmountPaise:0.5}])).toBe(false);expect(validDealList(null)).toBe(false);});
 it('never accepts evidence for a different deal or reference',()=>{expect(validWorkspace(snapshot,'case','JG-D-1')).toBe(true);expect(validWorkspace(snapshot,'other','JG-D-1')).toBe(false);expect(validWorkspace(snapshot,'case','wrong')).toBe(false);});
 it('rejects malformed workspace evidence',()=>{expect(validWorkspace({...snapshot,handovers:[],handoverRecords:null},'case','JG-D-1')).toBe(false);});
});


describe('document gate tiles',()=>{
 it('only renders the seven known gates and trusts matched backend results',()=>{expect(documentGates).toEqual(['G0','G1','G2','G3','G4','G5','G6']);expect(validGate({caseId:'case',gate:'G2',passed:true,blockers:[]},'case','G2')).toBe(true);});
 it('rejects absent, mismatched or internally inconsistent results',()=>{const gate={caseId:'case',gate:'G2',passed:false,blockers:[{documentCode:'D-001',title:'Requirement',status:'Needed'}]};expect(validGate(gate,'case','G2')).toBe(true);expect(validGate(null,'case','G2')).toBe(false);expect(validGate(gate,'other','G2')).toBe(false);expect(validGate(gate,'case','G3')).toBe(false);expect(validGate({...gate,passed:true},'case','G2')).toBe(false);});
});
