const {filterVisits,ownRecord,visitGuidance}=require('../src/features/workspace/records');
describe('Account activity presentation',()=>{
 const records=['Requested','AwaitingOwner','Confirmed','Cancelled','NoShow','Completed','Unknown'].map((status,i)=>({id:String(i),status}));
 it('separates awaiting confirmation from confirmed and closed outcomes',()=>{expect(filterVisits(records,'Awaiting confirmation').map(v=>v.status)).toEqual(['Requested','AwaitingOwner']);expect(filterVisits(records,'Confirmed').map(v=>v.status)).toEqual(['Confirmed']);expect(filterVisits(records,'Outcomes').map(v=>v.status)).toEqual(['Cancelled','NoShow','Completed']);expect(filterVisits(records,'All')).toHaveLength(7);});
 it('does not invent records or confirmation for unrecognized or pending values',()=>{expect(ownRecord(records,'not-owned')).toBeUndefined();expect(ownRecord(undefined,'1')).toBeUndefined();expect(visitGuidance('AwaitingOwner')).toContain('not confirmed');expect(visitGuidance('Unknown')).toContain('latest record');});
});
