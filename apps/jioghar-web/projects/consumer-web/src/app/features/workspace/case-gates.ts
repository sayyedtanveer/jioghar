import {DocumentGate,DocumentGateResultDto} from 'models';
export const documentGates:DocumentGate[]=['G0','G1','G2','G3','G4','G5','G6'];
export function validGate(r:DocumentGateResultDto|null,id:string,gate:DocumentGate):r is DocumentGateResultDto{
 return !!r&&r.caseId===id&&r.gate===gate&&typeof r.passed==='boolean'&&Array.isArray(r.blockers)&&(!r.passed||r.blockers.length===0)&&r.blockers.every(b=>!!b&&typeof b.documentCode==='string'&&typeof b.title==='string'&&typeof b.status==='string');
}
