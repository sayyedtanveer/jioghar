import {pricePaise,validRange,validComparison,confirmsRequirement,refineReturnedHomes,validArea} from './discovery-refinements';
import {PublicListingSummaryDto} from 'models';
describe('V3.1 discovery control validation',()=>{
  it('filters by explicit area basis and normalized units without treating unknown area as zero',()=>{
    const base:PublicListingSummaryDto={listingId:'a',transactionType:'Sale',category:'Apartment',locality:'Panvel',pincode:'410206',headline:'Home',askingAmountPaise:25000000,areaValue:500,areaBasis:'Carpet',areaUnit:'SqFt',approxLatitude:19,approxLongitude:73,status:'Published'};
    const rows=[base,{...base,listingId:'b',areaValue:46.45152,areaUnit:'SqM'},{...base,listingId:'c',areaBasis:'BuiltUp'},{...base,listingId:'d',areaUnit:'Unknown'}];
    expect(validArea('','300','600')).toBeFalse();expect(validArea('Carpet','600','300')).toBeFalse();
    expect(refineReturnedHomes(rows,{min:'',max:'',category:'',areaBasis:'Carpet',minArea:'499',maxArea:'501'},'recent').map(x=>x.listingId)).toEqual(['a','b']);
  });
  it('requires an exact persisted requirement read-back',()=>{
    const payload={transactionType:2 as const,preferredLocality:'Panvel',maxBudgetPaise:2500000,minBedrooms:2};
    const row={...payload,transactionType:'Rent' as const,id:'saved'};
    expect(confirmsRequirement([row],'saved',payload)).toBeTrue();
    expect(confirmsRequirement([row],'other',payload)).toBeFalse();
    expect(confirmsRequirement([{...row,minBedrooms:1}],'saved',payload)).toBeFalse();
  });
  it('uses exact paise, inclusive bounds and rejects invalid precision',()=>{
    expect(pricePaise('25000.01')).toBe(2500001);
    expect(pricePaise('1.001')).toBeNull();
    expect(validRange('500','400')).toBeFalse();
    expect(validRange('','0')).toBeTrue();
  });
  it('permits missing charges but rejects unexpected listing ids and invalid prices',()=>{
    const row={id:'a',transactionType:'Rent',category:'ResidentialApartment',locality:'Panvel',pincode:'410206',headline:'Home',askingAmountPaise:2500000,securityDepositPaise:null,monthlyMaintenancePaise:0,areaValue:650,areaBasis:'Carpet',areaUnit:'SquareFeet'};
    expect(validComparison([row],['a','b'])).toBeTrue();
    expect(validComparison([row],['b'])).toBeFalse();
    expect(validComparison([{...row,monthlyMaintenancePaise:undefined}],['a'])).toBeFalse();
  });
});
