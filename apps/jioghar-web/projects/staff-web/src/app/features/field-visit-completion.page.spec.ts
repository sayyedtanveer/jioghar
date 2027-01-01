import {visitOutcomePayload} from './field-visit-completion.page';
describe('visit outcome payload',()=>{
 it('requires actual outcome and explicit key state',()=>{expect(visitOutcomePayload(1,'','none')).toBeNull();expect(visitOutcomePayload(4,'','')).toBeNull();expect(visitOutcomePayload(4,'','unknown')).toBeNull();});
 it('does not claim return of an unreturned key',()=>expect(visitOutcomePayload(4,' notes ','held')).toEqual({outcome:4,notes:'notes',keyIssued:true,keyReturned:false}));
 it('supports explicit physically returned keys',()=>expect(visitOutcomePayload(6,'','returned')).toEqual({outcome:6,notes:'',keyIssued:true,keyReturned:true}));
});
