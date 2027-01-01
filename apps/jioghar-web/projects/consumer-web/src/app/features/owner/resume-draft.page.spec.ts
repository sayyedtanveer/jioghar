import {rupeesToPaise,validDraft} from './resume-draft.page';
import {OwnerDraftSnapshotDto,OwnerListingDto} from 'models';
describe('Resume listing draft validation',()=>{
 const row={id:'draft',propertyId:'property',status:'Draft',version:3} as OwnerListingDto;
 const draft={id:'draft',propertyId:'property',status:'Draft',draftStep:4,headline:'A home',askingAmountPaise:100000025,draftPayloadJson:'{}'} as OwnerDraftSnapshotDto;
 it('converts exact fractional rupees and rejects invalid or imprecise values',()=>{expect(rupeesToPaise(123.45)).toBe(12345);for(const n of [null,-1,0,1.234,Infinity,Number.MAX_SAFE_INTEGER])expect(rupeesToPaise(n)).toBeNull();});
 it('only accepts a matched owned draft with a server revision',()=>{expect(validDraft(draft,row)).toBeTrue();expect(validDraft({...draft,propertyId:'other'},row)).toBeFalse();expect(validDraft(draft,{...row,version:0})).toBeFalse();expect(validDraft({...draft,status:'Published'},row)).toBeFalse();});
});
