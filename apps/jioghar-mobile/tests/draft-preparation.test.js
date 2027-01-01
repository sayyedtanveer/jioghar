import {emptyPreparation,mergePreparation,readPreparation} from '../src/features/owner/draftPreparation';
describe('Namespaced opaque preparation envelope',()=>{
 it('round trips without replacing unknown backend fields',()=>{const values={...emptyPreparation,capacity:'Sole owner',occupancy:'Vacant'};const serialized=mergePreparation('{"other":{"keep":true}}',values);expect(readPreparation(serialized)).toEqual(values);expect(JSON.parse(serialized).other).toEqual({keep:true});});
 it('rejects unsupported payload without overwriting',()=>{expect(()=>mergePreparation('[]',emptyPreparation)).toThrow();expect(()=>mergePreparation('{"jiogharPreparation":{"version":2}}',emptyPreparation)).toThrow();});
});
