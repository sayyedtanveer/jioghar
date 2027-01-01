const {describe,it}=require('node:test');
const assert=require('node:assert/strict');
const {confirmsProfile,validProfileRows}=require('../projects/consumer-web/src/app/features/discover/requirement-profiles.ts');
const account='12345678-1234-1234-1234-123456789abc',id='aaaaaaaa-1111-2222-3333-444444444444';
const payload={name:'My rental',transactionType:2,localities:['Panvel'],minBudgetPaise:null,maxBudgetPaise:2500000,minAreaSqFt:null,minBedrooms:2,criteria:[{key:'pet_friendly',importance:2,desiredBool:true,weight:10}],alertsEnabled:false,alertChannel:'InApp',alertFrequency:'Daily',consentRecorded:true};
const row={...payload,id,userId:account,transactionType:'Rent',localitiesJson:'["Panvel"]',criteriaJson:'[{"Key":"pet_friendly","Importance":2,"DesiredBool":true,"Weight":10}]',version:1};
describe('Saved lifestyle profile safeguards',()=>{
 it('requires owner-scoped valid profile records',()=>{
   assert.equal(validProfileRows([row],account),true);
   assert.equal(validProfileRows([{...row,userId:'different-account'}],account),false);
   assert.equal(validProfileRows([{...row,localitiesJson:'{broken'}],account),false);
   assert.equal(validProfileRows([{...row,criteriaJson:'{}'}],account),false);
   assert.equal(validProfileRows([{...row,id:'../../other'}],account),false);
 });
 it('only confirms persisted matching profile identity and exact preferences',()=>{
   assert.equal(confirmsProfile([row],id,payload),true);
   assert.equal(confirmsProfile([],id,payload),false);
   assert.equal(confirmsProfile([row],'other',payload),false);
   assert.equal(confirmsProfile([{...row,alertsEnabled:true}],id,payload),false);
   assert.equal(confirmsProfile([{...row,criteriaJson:'[]'}],id,payload),false);
   assert.equal(confirmsProfile([{...row,localitiesJson:'["Mumbai"]'}],id,payload),false);
 });
});

describe('Requirement profile edit lifecycle',()=>{
 const {editableCriteria,profileEditDraft,profileEditPayload,verifiesUpdatedProfile}=require('../projects/consumer-web/src/app/features/discover/requirement-profiles.ts');
 it('retains every untouched criterion, preference and exact monetary value',()=>{
   const existing={...row,minBudgetPaise:1234567,minAreaSqFt:350.25,alertChannel:'InApp',alertFrequency:'Weekly',criteriaJson:'[{"Key":"pet_friendly","Importance":"MustHave","DesiredBool":true,"MinNumeric":null,"Weight":7}]'};
   const draft=profileEditDraft(existing);draft.name='Edited rental';
   const next=profileEditPayload(existing,draft);
   assert.equal(next.name,'Edited rental');assert.equal(next.minBudgetPaise,1234567);assert.equal(next.minAreaSqFt,350.25);
   assert.equal(next.alertFrequency,'Weekly');assert.deepEqual(next.criteria,[{key:'pet_friendly',importance:2,weight:7,desiredBool:true}]);
 });
 it('rejects invalid money, contradictory budgets and unsupported criteria instead of discarding data',()=>{
   const draft=profileEditDraft(row);
   assert.equal(profileEditPayload(row,{...draft,maxBudget:'1.001'}),null);
   assert.equal(profileEditPayload(row,{...draft,minBudget:'30000',maxBudget:'25000'}),null);
   assert.equal(profileEditPayload(row,{...draft,localities:'Panvel\nPanvel'}),null);
   assert.equal(editableCriteria('[{"Key":"unknown_field","Importance":1,"Weight":3}]'),null);
   assert.equal(profileEditPayload({...row,criteriaJson:'[{"Key":"pet_friendly","Importance":1,"OtherField":true}]'},draft),null);
 });
 it('requires separate alert opt-in and preserves the existing save-consent state',()=>{
   const draft={...profileEditDraft(row),alertsEnabled:true};
   assert.equal(profileEditPayload(row,draft),null);
   assert.equal(profileEditPayload(row,draft,undefined,true).alertsEnabled,true);
   assert.equal(profileEditPayload({...row,consentRecorded:false},draft,undefined,true),null);
 });
 it('confirms an exact newer revision owned by the expected account',()=>{
   const draft={...profileEditDraft(row),name:'Renamed'};
   const next=profileEditPayload(row,draft);
   assert.equal(verifiesUpdatedProfile({...row,name:'Renamed',version:2},id,account,1,next),true);
   assert.equal(verifiesUpdatedProfile({...row,name:'Renamed'},id,account,1,next),false);
   assert.equal(verifiesUpdatedProfile({...row,name:'Renamed',version:2,userId:'another'},id,account,1,next),false);
 });
});
