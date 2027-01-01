const {exactPricePaise,validRange,refineReturnedHomes,validComparison,confirmsRequirement,validArea}=require('../src/features/discovery/discoveryRefinements');
describe('V3.1 discovery refinements',()=>{
 it('normalizes known square metre area within the selected basis and excludes unknown or unlike measurements',()=>{
  const base={listingId:'a',status:'Published',category:'Apartment',askingAmountPaise:2500000,areaValue:500,areaUnit:'SqFt',areaBasis:'Carpet'};
  const rows=[base,{...base,listingId:'b',areaValue:46.45152,areaUnit:'SqM'},{...base,listingId:'c',areaBasis:'BuiltUp'},{...base,listingId:'d',areaUnit:'Unknown'}];
  expect(validArea('','300','600')).toBe(false);expect(validArea('Carpet','600','300')).toBe(false);
  expect(refineReturnedHomes(rows,{min:'',max:'',category:'',sort:'default',areaBasis:'Carpet',minArea:'499',maxArea:'501'}).map(x=>x.listingId)).toEqual(['a','b']);
 });
 it('requires the exact persisted requirement instead of treating a POST acknowledgement as success',()=>{
  const payload={transactionType:2,preferredLocality:'Panvel',maxBudgetPaise:2500000,minBedrooms:2};
  const row={...payload,transactionType:'Rent',id:'saved'};
  expect(confirmsRequirement([row],'saved',payload)).toBe(true);
  expect(confirmsRequirement([row],'other',payload)).toBe(false);
  expect(confirmsRequirement([{...row,maxBudgetPaise:2500001}],'saved',payload)).toBe(false);
  expect(confirmsRequirement([],'saved',payload)).toBe(false);
 });
 it('uses exact inclusive paise boundaries and rejects fractional paise',()=>{
  expect(exactPricePaise('25000.01')).toBe(2500001);expect(exactPricePaise('1.001')).toBeNull();expect(validRange('100','99')).toBe(false);
  const rows=[{listingId:'a',status:'Published',category:'Apartment',askingAmountPaise:2500001},{listingId:'b',status:'Draft',category:'Apartment',askingAmountPaise:2500001}];
  expect(refineReturnedHomes(rows,{min:'25000.01',max:'25000.01',category:'',sort:'default'}).map(x=>x.listingId)).toEqual(['a']);
 });
 it('validates exact comparison ids and explicit unknown charges',()=>{
  const row={id:'a',transactionType:'Rent',category:'Apartment',locality:'Panvel',pincode:'410206',headline:'Home',askingAmountPaise:2500000,securityDepositPaise:null,monthlyMaintenancePaise:0,areaValue:600,areaBasis:'Carpet',areaUnit:'SquareFeet'};
  expect(validComparison([row],['a','b'])).toBe(true);expect(validComparison([row],['b'])).toBe(false);expect(validComparison([{...row,securityDepositPaise:undefined}],['a'])).toBe(false);
 });
});
