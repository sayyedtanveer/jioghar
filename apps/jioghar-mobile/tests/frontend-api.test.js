jest.mock('../src/shared/auth/mobileAuth',()=>({getValidAccessToken:jest.fn(),invalidateMobileAccess:jest.fn()}));
jest.mock('../src/shared/platform/config',()=>({JIOGHAR_API_BASE_URL:'http://test.local'}));
const auth=require('../src/shared/auth/mobileAuth');
const {jiogharMobileApi}=require('../src/shared/api/jiogharApi');
describe('account-scoped frontend API operations',()=>{
 beforeEach(()=>{jest.clearAllMocks();auth.getValidAccessToken.mockResolvedValue('test-token');global.fetch=jest.fn();});
 it('uses the documented repeated ids public comparison parameter without requiring authentication',async()=>{
   const rows=[{id:'home-a',securityDepositPaise:null,monthlyMaintenancePaise:0}];
   fetch.mockResolvedValue({ok:true,status:200,json:async()=>rows});
   await expect(jiogharMobileApi.compareListings(['home-a','home-b'])).resolves.toEqual(rows);
   const [url,request]=fetch.mock.calls[0];expect(url).toBe('http://test.local/api/v1/catalogue/compare?ids=home-a&ids=home-b');expect(request.headers.get('Authorization')).toBeNull();
 });
 it('does not read notifications without an authenticated session',async()=>{auth.getValidAccessToken.mockResolvedValue(null);await expect(jiogharMobileApi.notifications()).rejects.toMatchObject({status:401});expect(fetch).not.toHaveBeenCalled();});
 it('only submits unlinked support tickets and preserves the API response',async()=>{const result={id:'test-ticket',status:'Open',slaDueAtUtc:'2026-12-30T03:00:00Z'};fetch.mockResolvedValue({ok:true,status:201,json:async()=>result});await expect(jiogharMobileApi.createSupportTicket(4,'Test subject','Test description')).resolves.toEqual(result);const [url,request]=fetch.mock.calls[0];expect(url).toBe('http://test.local/api/v1/support/tickets');expect(request.headers.get('Authorization')).toBe('Bearer test-token');expect(JSON.parse(request.body)).toEqual({linkedDealId:null,category:4,subject:'Test subject',description:'Test description'});});
 it('rejects rather than confirming a failed notification mutation',async()=>{fetch.mockResolvedValue({ok:false,status:403,json:async()=>({detail:'Forbidden'})});await expect(jiogharMobileApi.markNotificationRead('test-id')).rejects.toMatchObject({status:403});});
 it('requires an account for saved homes and preserves the returned listing references',async()=>{auth.getValidAccessToken.mockResolvedValueOnce(null);await expect(jiogharMobileApi.favorites()).rejects.toMatchObject({status:401});expect(fetch).not.toHaveBeenCalled();const rows=[{listingId:'home-a',savedAtUtc:'2026-12-30T03:00:00Z'}];fetch.mockResolvedValue({ok:true,status:200,json:async()=>rows});await expect(jiogharMobileApi.favorites()).resolves.toEqual(rows);expect(fetch.mock.calls[0][0]).toBe('http://test.local/api/v1/catalogue/favorites');});
 it('records only the server requirement receipt using integer paise',async()=>{const criteria={transactionType:1,preferredLocality:'Panvel',maxBudgetPaise:1234500,minBedrooms:2};fetch.mockResolvedValue({ok:true,status:201,json:async()=>({id:'requirement-a'})});await expect(jiogharMobileApi.saveRequirement(criteria)).resolves.toEqual({id:'requirement-a'});expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual(criteria);});
 it('reads saved requirements only with the account bearer session and preserves the exact budget', async () => {
   auth.getValidAccessToken.mockResolvedValueOnce(null);
   await expect(jiogharMobileApi.myRequirements()).rejects.toMatchObject({ status: 401 });
   expect(fetch).not.toHaveBeenCalled();
   const rows = [{ id:'requirement-a', transactionType:'Sale', preferredLocality:'Panvel', maxBudgetPaise:1234525, minBedrooms:2 }];
   fetch.mockResolvedValue({ ok:true, status:200, json:async () => rows });
   await expect(jiogharMobileApi.myRequirements()).resolves.toEqual(rows);
   const [url, request] = fetch.mock.calls[0];
   expect(url).toBe('http://test.local/api/v1/catalogue/requirements');
   expect(request.method).toBeUndefined();
   expect(request.headers.get('Authorization')).toBe('Bearer test-token');
 });
 it('preserves deletion request status, not a deletion completion',async()=>{const receipt={id:'privacy-a',status:'Requested',dueAtUtc:'2027-01-30T00:00:00Z'};fetch.mockResolvedValue({ok:true,status:202,json:async()=>receipt});await expect(jiogharMobileApi.requestDeletion('Requested by account holder')).resolves.toEqual(receipt);expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({reason:'Requested by account holder'});});
 it('uses the listing-scoped favorite mutation paths and does not confirm a forbidden removal',async()=>{fetch.mockResolvedValueOnce({ok:true,status:204});await expect(jiogharMobileApi.saveFavorite('home-a')).resolves.toBeUndefined();expect(fetch.mock.calls[0][0]).toBe('http://test.local/api/v1/catalogue/favorites/home-a');expect(fetch.mock.calls[0][1].method).toBe('POST');fetch.mockResolvedValueOnce({ok:false,status:403,json:async()=>({detail:'Forbidden'})});await expect(jiogharMobileApi.removeFavorite('home-a')).rejects.toMatchObject({status:403});expect(fetch.mock.calls[1][1].method).toBe('DELETE');});
 it('retains a recognized OTP problem code without surfacing arbitrary server detail',async()=>{fetch.mockResolvedValueOnce({ok:false,status:400,json:async()=>({detail:'OTP_EXPIRED'})});await expect(jiogharMobileApi.verifyMobileOtp({challengeId:'test',code:'123456',adultDeclared:true})).rejects.toMatchObject({status:400,problemCode:'OTP_EXPIRED'});fetch.mockResolvedValueOnce({ok:false,status:500,json:async()=>({detail:'internal database trace'})});await expect(jiogharMobileApi.notifications()).rejects.toMatchObject({status:500,message:'Request failed (500).'});});
 it('uses the protected deal and document-grant metadata routes, without claiming success for denial',async()=>{auth.getValidAccessToken.mockResolvedValueOnce(null);await expect(jiogharMobileApi.dealRecord('case')).rejects.toMatchObject({status:401});expect(fetch).not.toHaveBeenCalled();fetch.mockResolvedValueOnce({ok:true,status:200,json:async()=>({id:'case',stage:'HandoverPending'})});await expect(jiogharMobileApi.dealRecord('case')).resolves.toEqual({id:'case',stage:'HandoverPending'});expect(fetch.mock.calls[0][0]).toBe('http://test.local/api/v1/deals/case');fetch.mockResolvedValueOnce({ok:false,status:403,json:async()=>({detail:'Expired'})});await expect(jiogharMobileApi.documentGrantMetadata('grant')).rejects.toMatchObject({status:403});expect(fetch.mock.calls[1][0]).toBe('http://test.local/api/v1/documents/grants/grant/view');});
});

describe('listing detail projections', () => {
  const detail = {
    id: 'listing', propertyId: 'property', status: 'Published', transactionType: 'Sale',
    category: 'Apartment', locality: 'Kurla', pincode: '400070', headline: 'Apartment in Kurla',
    askingAmountPaise: 950000000, areaValue: 600, areaBasis: 'Carpet', areaUnit: 'SquareFeet',
    approxLatitude: 19.07, approxLongitude: 72.88, draftStep: 4, privateUnitNumber: 'private',
    draftPayloadJson: '{}', media: [{ caption: 'Pending review' }]
  };

  beforeEach(() => {
    jest.clearAllMocks();
    auth.getValidAccessToken.mockResolvedValue('test-token');
    global.fetch = jest.fn();
  });

  it('uses direct anonymous detail and retains only public fields', async () => {
    fetch.mockResolvedValue({ ok: true, status: 200, json: async () => detail });
    const result = await jiogharMobileApi.publicListing('listing');
    expect(result).toMatchObject({ listingId: 'listing', status: 'Published', headline: detail.headline });
    expect(result).not.toHaveProperty('privateUnitNumber');
    expect(result).not.toHaveProperty('media');
    expect(result).not.toHaveProperty('draftPayloadJson');
    expect(fetch.mock.calls[0][0]).toBe('http://test.local/api/v1/listings/listing');
    expect(fetch.mock.calls[0][1].headers.has('Authorization')).toBe(false);
  });

  it('treats unpublished, mismatched and missing listings as unavailable', async () => {
    fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ...detail, status: 'Draft' }) });
    fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ...detail, id: 'other' }) });
    fetch.mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({}) });
    for (let count = 0; count < 3; count++) {
      await expect(jiogharMobileApi.publicListing('listing')).resolves.toBeNull();
    }
  });

  it('requires a bearer session and validates the listing and property identity for draft progress', async () => {
    const listing = { id: 'listing', propertyId: 'property' };
    auth.getValidAccessToken.mockResolvedValueOnce(null);
    await expect(jiogharMobileApi.ownerDraftProgress(listing)).rejects.toMatchObject({ status: 401 });
    expect(fetch).not.toHaveBeenCalled();
    fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ...detail, propertyId: 'other' }) });
    await expect(jiogharMobileApi.ownerDraftProgress(listing)).resolves.toBeNull();
    fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => detail });
    await expect(jiogharMobileApi.ownerDraftProgress(listing)).resolves.toEqual({
      draftStep: 4, areaValue: 600, areaBasis: 'Carpet', areaUnit: 'SquareFeet'
    });
    expect(fetch.mock.calls[1][1].headers.get('Authorization')).toBe('Bearer test-token');
  });

  it('requires a bearer session for the participant offers list', async () => {
    auth.getValidAccessToken.mockResolvedValueOnce(null);
    await expect(jiogharMobileApi.myOffers()).rejects.toMatchObject({ status: 401 });
    expect(fetch).not.toHaveBeenCalled();
    fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => [] });
    await expect(jiogharMobileApi.myOffers()).resolves.toEqual([]);
    expect(fetch.mock.calls[0][0]).toBe('http://test.local/api/v1/offers/my');
    expect(fetch.mock.calls[0][1].headers.get('Authorization')).toBe('Bearer test-token');
  });
});
describe('participant deal and history endpoints',()=>{
 beforeEach(()=>{jest.clearAllMocks();auth.getValidAccessToken.mockResolvedValue('test-token');global.fetch=jest.fn();});
 it('requires a bearer session for the pre-invoice deals list and new histories',async()=>{
  auth.getValidAccessToken.mockResolvedValue(null);
  for(const read of [jiogharMobileApi.myDeals,jiogharMobileApi.myEnquiries,jiogharMobileApi.myQuotes,jiogharMobileApi.myIdentityCases])await expect(read()).rejects.toMatchObject({status:401});
  await expect(jiogharMobileApi.dealWorkspace('case')).rejects.toMatchObject({status:401});
  expect(fetch).not.toHaveBeenCalled();
 });
 it('uses the exact account-scoped paths and preserves absent deployments as errors',async()=>{
  fetch.mockResolvedValueOnce({ok:true,status:200,json:async()=>[]});
  await expect(jiogharMobileApi.myDeals()).resolves.toEqual([]);
  for(const read of [()=>jiogharMobileApi.dealWorkspace('case'),jiogharMobileApi.myEnquiries,jiogharMobileApi.myQuotes,jiogharMobileApi.myIdentityCases]){
   fetch.mockResolvedValueOnce({ok:false,status:404,json:async()=>({})});
   await expect(read()).rejects.toMatchObject({status:404});
  }
  expect(fetch.mock.calls.map(c=>c[0])).toEqual(['http://test.local/api/v1/deals/my','http://test.local/api/v1/deals/case/workspace','http://test.local/api/v1/crm/leads/my','http://test.local/api/v1/billing/quotes/my','http://test.local/api/v1/verification/identity/my']);
  expect(fetch.mock.calls.every(c=>c[1].headers.get('Authorization')==='Bearer test-token')).toBe(true);
 });
});


describe('versioned draft and participant document endpoints',()=>{
 beforeEach(()=>{jest.clearAllMocks();auth.getValidAccessToken.mockResolvedValue('test-token');global.fetch=jest.fn();});
 const request={draftStep:4,draftPayloadJson:'{"unchanged":true}',headline:'Updated QA draft',askingAmountPaise:750000025,changeSummary:'Edited draft'};
 it('preserves the complete payload and requires an exact quoted revision on save',async()=>{
  const receipt={id:'draft',draftStep:4,ownerApprovedCurrentRevision:false,status:'Draft'};
  fetch.mockResolvedValueOnce({ok:true,status:200,json:async()=>receipt});
  await expect(jiogharMobileApi.updateListingDraft('draft',19,request)).resolves.toEqual(receipt);
  const [url,init]=fetch.mock.calls[0];expect(url).toBe('http://test.local/api/v1/listings/draft/draft');expect(init.method).toBe('PUT');expect(init.headers.get('If-Match')).toBe('"19"');expect(init.headers.get('Authorization')).toBe('Bearer test-token');expect(JSON.parse(init.body)).toEqual(request);
 });
 it('rejects a stale save without a success receipt',async()=>{
  fetch.mockResolvedValueOnce({ok:false,status:412,json:async()=>({})});await expect(jiogharMobileApi.updateListingDraft('draft',18,request)).rejects.toMatchObject({status:412});expect(fetch).toHaveBeenCalledTimes(1);
 });
 it('requires bearer auth before private checklist, gates, receipt and snapshot reads',async()=>{
  auth.getValidAccessToken.mockResolvedValue(null);
  for(const read of [()=>jiogharMobileApi.ownerDraftSnapshot('draft'),()=>jiogharMobileApi.caseChecklist('case'),()=>jiogharMobileApi.documentGate('case','G1'),()=>jiogharMobileApi.invoiceReceipt('invoice'),()=>jiogharMobileApi.completionSummary('case')])await expect(read()).rejects.toMatchObject({status:401});expect(fetch).not.toHaveBeenCalled();
 });
 it('preserves backend gate blockers and rejects a denied case read',async()=>{
  const result={caseId:'case',gate:'G1',passed:false,blockers:[{documentCode:'authority',title:'Ownership authority',gate:'G1',status:'Pending'}]};fetch.mockResolvedValueOnce({ok:true,status:200,json:async()=>result});await expect(jiogharMobileApi.documentGate('case','G1')).resolves.toEqual(result);expect(fetch.mock.calls[0][0]).toBe('http://test.local/api/v1/documents/gates/case?gate=G1');fetch.mockResolvedValueOnce({ok:false,status:403,json:async()=>({})});await expect(jiogharMobileApi.caseChecklist('case')).rejects.toMatchObject({status:403});
 });
 it('updates communication preferences without inventing a response body',async()=>{
  const preferences={smsEnabled:false,emailEnabled:true,pushEnabled:false};fetch.mockResolvedValueOnce({ok:true,status:204});await expect(jiogharMobileApi.updateNotificationPreferences(preferences)).resolves.toBeUndefined();expect(fetch.mock.calls[0][0]).toBe('http://test.local/api/v1/notifications/preferences');expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual(preferences);
 });
});

describe('owner listing history and visits',()=>{
 beforeEach(()=>{jest.clearAllMocks();auth.getValidAccessToken.mockResolvedValue('test-token');global.fetch=jest.fn();});
 it('exposes only scoped API reads and propagates denial',async()=>{
  const revision={id:'rev',revisionNumber:3,editedByUserId:'owner',changeSummary:'Saved facts',recordedAtUtc:'2026-12-30T05:00:00Z'};fetch.mockResolvedValueOnce({ok:true,status:200,json:async()=>[revision]});await expect(jiogharMobileApi.listingRevisions('home')).resolves.toEqual([revision]);expect(fetch.mock.calls[0][0]).toBe('http://test.local/api/v1/listings/home/revisions');fetch.mockResolvedValueOnce({ok:false,status:403,json:async()=>({})});await expect(jiogharMobileApi.ownerVisits('home')).rejects.toMatchObject({status:403});expect(fetch.mock.calls[1][0]).toBe('http://test.local/api/v1/visits/listing/home');expect(fetch.mock.calls.every(c=>c[1].headers.get('Authorization')==='Bearer test-token')).toBe(true);
 });
});

describe('upload recovery and broker-risk appeal',()=>{
 beforeEach(()=>{jest.clearAllMocks();auth.getValidAccessToken.mockResolvedValue('test-token');global.fetch=jest.fn();});
 it('requires a session for private upload history',async()=>{auth.getValidAccessToken.mockResolvedValue(null);await expect(jiogharMobileApi.myDocuments()).rejects.toMatchObject({status:401});expect(fetch).not.toHaveBeenCalled();});
 it('reads upload history and preserves the server replacement receipt',async()=>{
  fetch.mockResolvedValueOnce({ok:true,status:200,json:async()=>[]});await expect(jiogharMobileApi.myDocuments()).resolves.toEqual([]);
  const form=new FormData();form.append('file','fixture');const result={id:'new',documentCode:'authority',versionNumber:2,status:'ScanPending'};
  fetch.mockResolvedValueOnce({ok:true,status:201,json:async()=>result});await expect(jiogharMobileApi.replaceDocument('old',form)).resolves.toEqual(result);
  const [url,init]=fetch.mock.calls[1];expect(url).toBe('http://test.local/api/v1/documents/old/replace');expect(init.body).toBe(form);expect(init.headers.get('Content-Type')).toBeNull();expect(init.headers.get('Authorization')).toBe('Bearer test-token');
 });
 it('does not report denied appeals as successful or retry them',async()=>{fetch.mockResolvedValueOnce({ok:false,status:403,json:async()=>({})});await expect(jiogharMobileApi.submitRiskAppeal('case','Reason')).rejects.toMatchObject({status:403});expect(fetch).toHaveBeenCalledTimes(1);expect(fetch.mock.calls[0][0]).toBe('http://test.local/api/v1/risk/case/appeal');expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({reason:'Reason'});});
 it('submits the exact non-final offer contract with bearer auth',async()=>{const req={listingId:'listing',amountPaise:123456,expiresAtUtc:'2027-01-02T18:29:59.000Z',nonFinalTermsAcknowledged:true};fetch.mockResolvedValue({ok:true,status:201,json:async()=>({id:'offer',status:'Submitted'})});await expect(jiogharMobileApi.submitOffer(req)).resolves.toEqual({id:'offer',status:'Submitted'});expect(fetch.mock.calls[0][0]).toBe('http://test.local/api/v1/offers');expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual(req);expect(fetch.mock.calls[0][1].headers.get('Authorization')).toBe('Bearer test-token');});
 it('accept offer passes the current expected revision and never masks a conflict',async()=>{fetch.mockResolvedValue({ok:false,status:409,json:async()=>({})});await expect(jiogharMobileApi.acceptOffer('offer',2)).rejects.toMatchObject({status:409});expect(fetch.mock.calls[0][0]).toBe('http://test.local/api/v1/offers/offer/accept?expectedRevision=2');});
 it('owner approval includes mandatory If-Match and rejects stale decisions',async()=>{fetch.mockResolvedValue({ok:false,status:412,json:async()=>({})});await expect(jiogharMobileApi.ownerListingAction('listing',9,'owner-approve')).rejects.toMatchObject({status:412});expect(fetch.mock.calls[0][1].headers.get('If-Match')).toBe('"9"');});
});

describe('buyer loan application status',()=>{
 beforeEach(()=>{jest.clearAllMocks();auth.getValidAccessToken.mockResolvedValue('test-token');global.fetch=jest.fn();});
 it('reads only the selected authenticated deal application endpoint',async()=>{
  const rows=[{id:'loan-a',lenderId:'LEND-DEV',requestedAmountPaise:10000000,status:'Submitted'}];
  fetch.mockResolvedValue({ok:true,status:200,json:async()=>rows});
  await expect(jiogharMobileApi.loanApplications('deal-a')).resolves.toEqual(rows);
  expect(fetch.mock.calls[0][0]).toBe('http://test.local/api/v1/loan/applications/deal-a');
  expect(fetch.mock.calls[0][1].headers.get('Authorization')).toBe('Bearer test-token');
 });
 it('never turns seller denial into an empty loan list',async()=>{
  fetch.mockResolvedValue({ok:false,status:403,json:async()=>({title:'Forbidden'})});
  await expect(jiogharMobileApi.loanApplications('deal-a')).rejects.toMatchObject({status:403});
 });
});
