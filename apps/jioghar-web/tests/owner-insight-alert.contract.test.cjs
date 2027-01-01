const {test}=require('node:test');const assert=require('node:assert/strict');
const {listingInsights}=require('../projects/consumer-web/src/app/features/owner/listing-insights-model.ts');
const {alertRows,alertRequest,confirmsAlert}=require('../projects/consumer-web/src/app/features/discover/search-alert-model.ts');
const actor='11111111-1111-4111-8111-111111111111',id='22222222-2222-4222-8222-222222222222',other='33333333-3333-4333-8333-333333333333';
const p={id,userId:actor,name:'QA',consentRecorded:true,alertsEnabled:true,alertChannel:'InApp',alertFrequency:'Daily'};
const a={id:other,userId:actor,requirementProfileId:id,channel:'InApp',frequency:'Daily',isEnabled:true,quietStartHourIst:22,quietEndHourIst:7};
const v={listingId:id,deduplicatedViews:0,saves:2,enquiries:1,visits:3,offers:0,freshnessUtc:'2027-01-01T11:00:00Z'};

test('owner count scope and no inferred zero',()=>{assert.deepEqual(listingInsights(v,id),v);assert.equal(listingInsights({...v,listingId:other},id),null);assert.equal(listingInsights({...v,saves:-1},id),null);assert.equal(listingInsights({...v,offers:undefined},id),null);});
test('alert ownership and duplicate scopes',()=>{assert.deepEqual(alertRows([a],actor),[a]);assert.equal(alertRows([{...a,userId:other}],actor),null);assert.equal(alertRows([a,a],actor),null);});
test('explicit compatible consent and quiet hours',()=>{assert.equal(alertRequest(p,undefined,true,22,7).isEnabled,true);assert.equal(alertRequest({...p,consentRecorded:false},undefined,true,22,7),null);assert.equal(alertRequest({...p,alertsEnabled:false},undefined,true,22,7),null);assert.equal(alertRequest(p,undefined,true,24,7),null);assert.equal(alertRequest(p,undefined,true,7,7),null);});
test('disable preserves recorded settings and confirms exact state',()=>{const req=alertRequest({...p,alertsEnabled:false},a,false,22,7);assert.deepEqual(req,{requirementProfileId:id,channel:'InApp',frequency:'Daily',isEnabled:false,quietStartHourIst:22,quietEndHourIst:7});assert.equal(confirmsAlert({...a,isEnabled:false},req),true);assert.equal(confirmsAlert(a,req),false);});
