import {confirmsProfile,validProfileRows} from './requirement-profiles';
const account='12345678-1234-1234-1234-123456789abc',id='aaaaaaaa-1111-2222-3333-444444444444';
const payload={name:'My rental',transactionType:2 as const,localities:['Panvel'],minBudgetPaise:null,maxBudgetPaise:2500000,minAreaSqFt:null,minBedrooms:2,criteria:[{key:'pet_friendly' as const,importance:2 as const,desiredBool:true,weight:10}],alertsEnabled:false,alertChannel:'InApp' as const,alertFrequency:'Daily' as const,consentRecorded:true};
const row={...payload,id,userId:account,transactionType:'Rent' as const,localitiesJson:'["Panvel"]',criteriaJson:'[{"Key":"pet_friendly","Importance":2,"DesiredBool":true,"Weight":10}]',version:1};
describe('Saved lifestyle profile safeguards',()=>{
 it('requires owner-scoped valid profile records',()=>{
   expect(validProfileRows([row],account)).toBe(true);
   expect(validProfileRows([{...row,userId:'different-account'}],account)).toBe(false);
   expect(validProfileRows([{...row,localitiesJson:'{broken'}],account)).toBe(false);
   expect(validProfileRows([{...row,criteriaJson:'{}'}],account)).toBe(false);
   expect(validProfileRows([{...row,id:'../../other'}],account)).toBe(false);
 });
 it('only confirms persisted matching profile identity and exact preferences',()=>{
   expect(confirmsProfile([row],id,payload)).toBe(true);
   expect(confirmsProfile([],id,payload)).toBe(false);
   expect(confirmsProfile([row],'other',payload)).toBe(false);
   expect(confirmsProfile([{...row,alertsEnabled:true}],id,payload)).toBe(false);
   expect(confirmsProfile([{...row,criteriaJson:'[]'}],id,payload)).toBe(false);
   expect(confirmsProfile([{...row,localitiesJson:'["Mumbai"]'}],id,payload)).toBe(false);
 });
});
