const {advancedQuery,emptySearch,chosen,toggle,searchGroups,validSearch,needsAdvanced,validateAdvancedPage,readLegacyHomes,coverPhoto,optionAvailable,matchChoiceCriteria,parseExtras}=require('../src/shared/api/smartDiscovery');
const option=(key,value)=>searchGroups.flatMap(g=>g.options).find(o=>o.key===key&&o.value===value);
const id='b924de2f-3c1d-4da8-bb50-7946a2a354a2';
describe('Premium live discovery contract',()=>{
 it('maps Buy to Sale, exact paise and validated real parameter names; OR property types and exact BHK/furnishing',()=>{
  let f={...emptySearch(),locality:'Panvel, New Panvel',min:'15000.25',max:'35000',pin:'410206'};
  for(const [key,value] of [['types','ResidentialApartment'],['types','IndependentHouse'],['exactBhk','2'],['exactBhk','3'],['furnishing','FullyFurnished'],['flags','has360'],['flags','hasParking'],['flags','hasLift'],['flags','petFriendly'],['flags','smokeFree'],['flags','hasFloorPlan'],['flags','hasVideo']])f=toggle(f,option(key,value));
  expect(advancedQuery(f,2)).toEqual({intent:'Sale',sort:'newest',page:'2',pageSize:'20',localities:'Panvel, New Panvel',pincodes:'410206',minPricePaise:'1500025',maxPricePaise:'3500000',propertyTypes:'ResidentialApartment,IndependentHouse',bhkValues:'2,3',furnishing:'FullyFurnished',has360:'true',hasParking:'true',hasLift:'true',petFriendly:'true',smokeFree:'true',hasFloorPlan:'true',hasVideo:'true'});
  expect(needsAdvanced(f)).toBe(true);
 });
 it('never applies pending facets, rejects invalid budgets/pins or unknown URL keys',()=>{
  const f=emptySearch('Rent');const pending=searchGroups.flatMap(g=>g.options).find(o=>o.label==='Pool');
  expect(chosen(f,pending)).toBe(false);expect(toggle(f,pending)).toBe(f);
  expect(validSearch({...f,min:'30000',max:'10000'})).toBe(false);expect(validSearch({...f,pin:'41020'})).toBe(false);
  expect(()=>advancedQuery({...f,flags:['fake']})).toThrow();
 });
 it('refuses basic fallback with unsupported criteria and never displays private/withdrawn or wrong-intent listing',()=>{
  const row={listingId:id,headline:'Home',transactionType:'Sale',status:'Published',askingAmountPaise:2500000,locality:'Panvel',pincode:'410206',category:'ResidentialApartment',areaValue:500,areaUnit:'SqFt',areaBasis:'Carpet'};
  expect(readLegacyHomes([row,{...row,status:'Draft'},{...row,status:'Withdrawn'},{...row,transactionType:'Rent'}],emptySearch()).map(x=>x.id)).toEqual([id]);
  expect(()=>readLegacyHomes([row],{...emptySearch(),bedrooms:'2'})).toThrow();
 });
 it('verifies page scope and requires approved endpoint media photo ids, not arbitrary remote URLs',()=>{
  const f=emptySearch();const row={id,headline:'Home',transactionType:'Sale',askingAmountPaise:2500000,locality:'Panvel',pincode:'410206',category:'ResidentialApartment',areaValue:500,areaBasis:'Carpet',approvedMediaCount:0};
  const response={totalCount:1,page:1,pageSize:20,items:[row],facets:{byCategory:[{key:'ResidentialApartment',count:1}]},explicitRelaxationHints:[]};
  expect(validateAdvancedPage(response,f,1).items).toEqual([row]);expect(()=>validateAdvancedPage({...response,items:[{...row,transactionType:'Rent'}]},f,1)).toThrow();
  expect(coverPhoto([{id:'https://example.com/image.jpg',mediaKind:'photo',isCover:true}])).toBeUndefined();
  expect(coverPhoto([{id,mediaKind:'photo',isCover:true}]).id).toBe(id);
 });
});

describe('V3.1 expanded server filters',()=>{
 it('maps exact OR bedrooms and exclusive 4+; area units, parking, lease, deposit, access and bathrooms',()=>{
   let f={...emptySearch('Rent'),areaMin:'80',areaMax:'120',areaUnit:'SqM',areaBasis:'Carpet',depositMax:'50000.25'};
   for(const [k,v] of [['exactBhk','1'],['exactBhk','3'],['floorPreference','middle'],['carParkingType','Covered'],['minBathrooms','2'],['minBalconies','1'],['minLeaseMonths','6'],['maxLockInMonths','0'],['arrangement','PrivateRoom'],['flags','hasEvCharging'],['flags','hasRamp'],['flags','hasStepFreeAccess'],['flags','hasPowerBackup']])f=toggle(f,option(k,v));
   expect(advancedQuery(f)).toMatchObject({bhkValues:'1,3',areaUnit:'SqM',areaBasis:'Carpet',minAreaSqFt:'80',maxAreaSqFt:'120',maxDepositPaise:'5000025',floorPreference:'middle',carParkingType:'Covered',minBathrooms:'2',minBalconies:'1',minLeaseMonths:'6',maxLockInMonths:'0',arrangement:'PrivateRoom',hasEvCharging:'true',hasRamp:'true',hasStepFreeAccess:'true',hasPowerBackup:'true'});
   f=toggle(f,option('bedrooms','4'));expect(advancedQuery(f).minBhk).toBe('4');expect(advancedQuery(f).bhkValues).toBeUndefined();
   expect(validSearch({...f,areaMin:'130'})).toBe(false);expect(()=>readLegacyHomes([],f)).toThrow();
 });
 it('requires published type/options for dynamic filters and rejects unknown attribute parameters',()=>{
   const gym=option('attr','society_gym:true'),f=toggle(emptySearch(),gym);
   const defs=[{attributeKey:'society_gym',displayName:'Gym',dataType:'Boolean',isFacetable:true,isSearchable:true}];
   expect(optionAvailable(gym,[])).toBe(false);expect(()=>advancedQuery(f)).toThrow();expect(advancedQuery(f,1,defs).attributes).toBe('society_gym:true');
   expect(parseExtras('{"unknown":"true","attr:society_gym":"true","minBathrooms":"3"}')).toEqual({'attr:society_gym':'true',minBathrooms:'3'});
 });
 it('rejects stale exact-BHK or area projection and displays normalized sqft',()=>{
   const f={...emptySearch(),exactBhk:['2'],areaMin:'80',areaUnit:'SqM'};
   const row={id,headline:'Home',transactionType:'Sale',askingAmountPaise:2500000,locality:'Panvel',pincode:'410206',category:'ResidentialApartment',areaValue:85,areaSqFt:914.93,areaBasis:'Carpet',approvedMediaCount:0,bedrooms:2};
   const response={totalCount:1,page:1,pageSize:20,items:[row],facets:{},explicitRelaxationHints:[]};
   expect(validateAdvancedPage(response,f,1).items[0]).toMatchObject({areaValue:914.93,areaUnit:'SqFt'});
   expect(()=>validateAdvancedPage({...response,items:[{...row,bedrooms:3}]},f,1)).toThrow();
   expect(()=>validateAdvancedPage({...response,items:[{...row,areaSqFt:800}]},f,1)).toThrow();
 });
 it('produces actual typed match criteria without leaking rental-only constraints to purchase matching',()=>{
   const state={floor_preference:{value:'low',importance:2},min_bathrooms:{value:'2',importance:1},max_lock_in:{value:'0',importance:2},arrangement:{value:'EntireUnit',importance:1}};
   expect(matchChoiceCriteria(state,true)).toEqual(expect.arrayContaining([{key:'max_lock_in',importance:2,weight:10,maxNumeric:0},{key:'floor_preference',importance:2,weight:10,desiredString:'low'},{key:'min_bathrooms',importance:1,weight:10,minNumeric:2}]));
   expect(matchChoiceCriteria(state,false)).toHaveLength(2);
 });
});