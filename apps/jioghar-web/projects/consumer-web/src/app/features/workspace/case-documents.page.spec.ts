import {validGate} from './case-documents.page';
import {DocumentGateResultDto} from 'models';
describe('Participant document gate projection',()=>{
 const gate:DocumentGateResultDto={caseId:'case',gate:'G1',passed:false,blockers:[{documentCode:'ownership',title:'Ownership authority',gate:'G1',status:'Pending'}]};
 it('accepts a matched server gate and its blockers',()=>expect(validGate(gate,'case','G1')).toBeTrue());
 it('rejects mismatched case, gate and inconsistent passed result',()=>{expect(validGate(gate,'other','G1')).toBeFalse();expect(validGate(gate,'case','G2')).toBeFalse();expect(validGate({...gate,passed:true},'case','G1')).toBeFalse();});
});
