const {listingInsights}=require('../src/shared/api/listingInsights');
const {alertRows,alertRequest,confirmsAlert}=require('../src/shared/api/searchAlertModel');
const actor='11111111-1111-4111-8111-111111111111',id='22222222-2222-4222-8222-222222222222',other='33333333-3333-4333-8333-333333333333';
const p={id,userId:actor,name:'QA',consentRecorded:true,alertsEnabled:true,alertChannel:'InApp',alertFrequency:'Daily'};
const a={id:other,userId:actor,requirementProfileId:id,channel:'InApp',frequency:'Daily',isEnabled:true,quietStartHourIst:22,quietEndHourIst:7};
const v={listingId:id,deduplicatedViews:0,saves:2,enquiries:1,visits:3,offers:0,freshnessUtc:'2027-01-01T11:00:00Z'};

test("accepts real owner metrics including a verified zero; rejects missing and other property receipts",()=>{expect(listingInsights(v,id)).toEqual(v);expect(listingInsights({...v,listingId:other},id)).toBeNull();expect(listingInsights({...v,saves:-1},id)).toBeNull();expect(listingInsights({...v,offers:undefined},id)).toBeNull();});
test("alerts prohibit cross-account rows and duplicate subscriptions",()=>{expect(alertRows([a],actor)).toEqual([a]);expect(alertRows([{...a,userId:other}],actor)).toBeNull();expect(alertRows([a,a],actor)).toBeNull();});
test("enable requires explicit compatible profile opt-in and valid quiet hours",()=>{expect(alertRequest(p,undefined,true,22,7)).toMatchObject({isEnabled:true,channel:'InApp',frequency:'Daily'});expect(alertRequest({...p,consentRecorded:false},undefined,true,22,7)).toBeNull();expect(alertRequest({...p,alertsEnabled:false},undefined,true,22,7)).toBeNull();expect(alertRequest(p,undefined,true,24,7)).toBeNull();expect(alertRequest(p,undefined,true,7,7)).toBeNull();});
test("disable preserves recorded settings despite profile opt-out and confirms exact server data",()=>{const req=alertRequest({...p,alertsEnabled:false},a,false,22,7);expect(req).toMatchObject({isEnabled:false,channel:a.channel,frequency:a.frequency,quietStartHourIst:22,quietEndHourIst:7});expect(confirmsAlert({...a,isEnabled:false},req)).toBe(true);expect(confirmsAlert(a,req)).toBe(false);});
