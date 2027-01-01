const {describe,it}=require('node:test'),assert=require('node:assert/strict');
const {shortlistRows,shortlistDetail,canEditShortlist,shortlistName,shortlistComment,visitPlanInput,visitPlanResult}=require('../projects/consumer-web/src/app/features/discover/shortlist-model.ts');
const id='12345678-1234-1234-1234-123456789abc',owner='aaaaaaaa-1111-2222-3333-444444444444',editor='bbbbbbbb-1111-2222-3333-444444444444',viewer='cccccccc-1111-2222-3333-444444444444',listing='dddddddd-1111-2222-3333-444444444444',listing2='eeeeeeee-1111-2222-3333-444444444444';
const now=Date.parse('2027-01-01T12:00:00Z'),expiresAtUtc='2027-02-01T00:00:00Z';
const record={id,name:'Shared rental search',ownerUserId:owner,items:[{id:listing,shortlistId:id,listingId:listing,addedByUserId:owner}],comments:[],members:[{id:editor,memberUserId:editor,role:'Editor',expiresAtUtc},{id:viewer,memberUserId:viewer,role:'Viewer',expiresAtUtc}]};
describe('Shared shortlists and visit plans',()=>{
 it('requires matching case, valid actor and active membership, never trusts a list receipt for authorization',()=>{
  assert.equal(shortlistDetail(record,id,owner,now).access,'Owner');
  assert.equal(shortlistDetail(record,id,editor,now).access,'Editor');
  assert.equal(canEditShortlist(shortlistDetail(record,id,viewer,now)),false);
  assert.equal(shortlistDetail(record,id,listing2,now),null);
  assert.equal(shortlistDetail(record,id,editor,Date.parse('2027-03-01')),null);
  assert.equal(shortlistDetail(record,listing2,owner,now),null);
 });
 it('rejects duplicate, foreign or malformed records',()=>{
  assert.equal(shortlistRows([record,record]),null);
  assert.equal(shortlistDetail({...record,items:[{...record.items[0],shortlistId:listing2}]},id,owner,now),null);
  assert.equal(shortlistDetail({...record,items:[record.items[0],record.items[0]]},id,owner,now),null);
  assert.equal(shortlistDetail({...record,comments:[{id:listing2,listingId:listing,shortlistId:listing2,authorUserId:owner,body:'Unrelated',createdAtUtc:expiresAtUtc}]},id,owner,now),null);
 });
 it('bounds non-empty names and comments',()=>{
  assert.equal(shortlistName('  Home options '),'Home options');assert.equal(shortlistName(' '),null);assert.equal(shortlistName('x'.repeat(81)),null);
  assert.equal(shortlistComment('  Good location '),'Good location');assert.equal(shortlistComment('x'.repeat(501)),null);
 });
 it('plans only distinct current published homes on a real future IST date',()=>{
  const published=new Set([listing,listing2]);
  assert.equal(visitPlanInput([listing,listing2],'2027-01-02',45,published,now).listingIds.length,2);
  assert.equal(visitPlanInput([listing,listing],'2027-01-02',45,published,now),null);
  assert.equal(visitPlanInput([viewer],'2027-01-02',45,published,now),null);
  assert.equal(visitPlanInput([listing],'2027-02-30',45,published,now),null);
  assert.equal(visitPlanInput([listing],'2027-01-01',45,published,now),null);
 });
 it('accepts only complete, non-binding chronological suggestions with travel buffer',()=>{
  const input=visitPlanInput([listing,listing2],'2027-01-02',45,new Set([listing,listing2]),now);
  const first={listingId:listing,suggestedStartUtc:'2027-01-02T04:30:00Z',suggestedEndUtc:'2027-01-02T05:15:00Z',requiresIndividualAtomicBooking:true};
  const second={listingId:listing2,suggestedStartUtc:'2027-01-02T06:00:00Z',suggestedEndUtc:'2027-01-02T06:45:00Z',requiresIndividualAtomicBooking:true};
  const good={preferredDate:input.preferredDate,suggestions:[first,second]};
  assert.equal(visitPlanResult(good,input).length,2);
  assert.equal(visitPlanResult({...good,suggestions:[first,{...second,requiresIndividualAtomicBooking:false}]},input),null);
  assert.equal(visitPlanResult({...good,suggestions:[first,{...second,suggestedStartUtc:'2027-01-02T05:20:00Z'}]},input),null);
  assert.equal(visitPlanResult({...good,suggestions:[first,{...second,listingId:viewer}]},input),null);
 });
});
