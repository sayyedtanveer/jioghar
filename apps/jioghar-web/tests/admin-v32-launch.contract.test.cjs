const test=require('node:test'),assert=require('node:assert/strict');
const {adminRows,filterAdminRows,validCustomerSummary,launchWorkspaces}=require('../projects/staff-web/src/app/features/admin-launch-data.ts');
const {parseGalleryManifest,parsePublicTour,publicTourAvailability}=require('../projects/models/src/lib/public-gallery.ts');
const id=n=>'12345678-1234-4321-8123-'+String(n).padStart(12,'0');
test('acquisition queues use server totals and reject an unexpected page',()=>{
 const {adminPageSize,adminServerPage,acquisitionDetail}=require('../projects/staff-web/src/app/features/admin-launch-data.ts');
 for(const [mode,row] of [
  ['intakes',{id:id(1),locality:'Panvel',transactionIntent:'Sale',status:'Contacted',verifiedContact:'PRIVATE',nextAction:'Call back'}],
  ['sourcing',{id:id(2),transactionIntent:'Sale',status:'Searching',profileId:id(3),idempotencyKey:'PRIVATE'}],
 ]){
  const page={page:2,pageSize:adminPageSize,totalCount:adminPageSize+1,items:[row]};
  assert.equal(adminServerPage(mode,page,2).total,adminPageSize+1);
  assert.equal(adminServerPage(mode,page,1),null);
  assert.equal(adminServerPage(mode,page,2,'Withdrawn'),null);
  assert.equal(adminServerPage(mode,{...page,totalCount:adminPageSize},2),null);
  assert.equal(adminServerPage(mode,{...page,totalCount:-1},2),null);
  const detail=acquisitionDetail(mode,row,row.id);
  assert.equal(detail.status,row.status);
  assert.ok(detail.cells.some(cell=>cell.label===(mode==='intakes'?'Next action':'Requirement profile')));
  assert.ok(!JSON.stringify(detail).includes('PRIVATE'));
  assert.equal(acquisitionDetail(mode,row,id(99)),null);
 }
});
test('withdrawn intake labels stale next action as historical and masks contact',()=>{
 const {acquisitionDetail}=require('../projects/staff-web/src/app/features/admin-launch-data.ts');
 const row=acquisitionDetail('intakes',{id:id(20),transactionIntent:'Rent',locality:'Panvel',status:10,nextAction:'Field Executive On-Site Capture',verifiedContact:'+919999000001'},id(20));
 assert.ok(row.cells.some(c=>c.label==='Last recorded next action'));
 assert.equal(row.cells.find(c=>c.label==='Masked contact').value,'******0001');
 assert.ok(!JSON.stringify(row).includes('+919999000001'));
});
test('new management routes have unique paths and required roles',()=>{
 const routes=Object.values(launchWorkspaces);assert.equal(new Set(routes.map(x=>x.path)).size,11);assert.ok(routes.every(r=>r.roles.length>0&&r.source.startsWith('/api/v1/')));assert.ok(!launchWorkspaces.refunds.roles.includes('RelationshipManager'));assert.ok(!launchWorkspaces.documents.roles.includes('FieldExecutive'));
});
test('sourcing detail projects current requirements and linked count without exposing private contact',()=>{
 const {acquisitionDetail,sourcingCandidates}=require('../projects/staff-web/src/app/features/admin-launch-data.ts');
 const raw={id:id(50),transactionIntent:'Rent',localitiesJson:'["Panvel"]',minBudgetPaise:1500000,maxBudgetPaise:3500000,configuration:'2 BHK',status:4,linkedListingIdsJson:JSON.stringify([id(51)]),verifiedContact:'SECRET'};
 const detail=acquisitionDetail('sourcing',raw,raw.id);
 assert.deepEqual(detail.editor.linkedIds,[id(51)]);assert.equal(detail.cells.find(x=>x.label==='Linked matches').value,1);assert.ok(!JSON.stringify(detail).includes('SECRET'));
 const base={listingId:id(51),headline:'QA home',locality:'Panvel',askingAmountPaise:2400000,transactionType:'Rent',status:'Published'};
 const candidates=sourcingCandidates([base,{...base,listingId:id(52),status:'Draft'},{...base,listingId:id(53),transactionType:'Sale'},{...base,listingId:id(54),locality:'Thane'},{...base,listingId:id(55),askingAmountPaise:9999999}],detail.editor.candidateCriteria);
 assert.deepEqual(candidates.map(x=>x.id),[id(51)]);
 assert.equal(sourcingCandidates([base,base],detail.editor.candidateCriteria),null);
 assert.equal(acquisitionDetail('sourcing',{...raw,localitiesJson:'broken'},raw.id).editor.candidateCriteria,null);
});
test('customer and owner projections preserve masked contact and omit raw email/idempotency fields',()=>{
 const owner={id:id(1),fullName:'Owner A',maskedMobile:'******1234',email:'private',roles:[{role:'Owner'}],status:'Active'};
 const buyer={...owner,id:id(2),fullName:'Buyer B',roles:[{role:'BuyerTenant'}]},staff={...owner,id:id(3),roles:[{role:'Administrator'}]};
 const rows=adminRows('customers',[owner,buyer,staff]);assert.equal(rows.length,2);assert.equal(adminRows('owners',[buyer,owner,staff]).length,1);assert.ok(!JSON.stringify(rows).includes('private'));
 assert.equal(adminRows('customers',[owner,owner]),null);assert.equal(filterAdminRows(rows,'Buyer','Active','title')[0].id,buyer.id);
});
test('inventory cannot project private/unpublished listing or fractional paise',()=>{
 const listing={listingId:id(1),headline:'Seed home',locality:'Panvel',askingAmountPaise:500000,status:'Published'};
 assert.equal(adminRows('inventory',[listing]).length,1);assert.equal(adminRows('inventory',[{...listing,status:'Draft'}]),null);assert.equal(adminRows('inventory',[{...listing,askingAmountPaise:1.5}]),null);
});
test('customer summary requires selected ID and finite nonnegative counts',()=>{
 const s={id:id(1),fullName:'Owner',status:'Active',roles:['Owner'],ownedListingsCount:1,ownerIntakesCount:0,sourcingCasesCount:0,dealsCount:2};
 assert.ok(validCustomerSummary(s,id(1)));assert.ok(!validCustomerSummary(s,id(2)));assert.ok(!validCustomerSummary({...s,dealsCount:-1},id(1)));
});
test('intakes and referrals expose only explicitly projected fields',()=>{
 const row={id:id(1),locality:'Panvel',transactionIntent:'Rent',status:4,verifiedContact:'SECRET',idempotencyKey:'SECRET'};
 const projected=adminRows('intakes',[row]);assert.equal(projected[0].status,'AssistanceScheduled');assert.ok(!JSON.stringify(projected).includes('SECRET'));
 const rr=adminRows('referrals',[{id:id(1),referralCode:'TEST',status:4,referredContact:'SECRET'}]);assert.equal(rr[0].status,'RewardBlockedPolicy');assert.ok(!JSON.stringify(rr).includes('SECRET'));
});
const photo=(n,kind,width=2000,height=1000)=>({id:id(n),mediaKind:kind,caption:null,widthPx:width,heightPx:height,isCover:false});
const manifest=parseGalleryManifest([photo(1,'panorama_360'),photo(2,'photo'),photo(3,'panorama_360',1000,1000)]);
const tour={listingId:id(10),has360Tour:true,id:id(11),listingRevision:7,scenes:[{id:id(12),tourId:id(11),mediaAssetId:id(1),sceneOrder:0,initialYawDeg:0,initialPitchDeg:0,defaultFovDeg:90}],hotspots:[]};
test('genuine panorama is distinct from photo and flat panorama is excluded',()=>{
 assert.deepEqual(manifest.panoramas.map(x=>x.id),[id(1)]);assert.deepEqual(manifest.photos.map(x=>x.id),[id(2)]);assert.equal(publicTourAvailability(id(10),{listingId:id(10),has360Tour:false}),'none');
 assert.equal(parsePublicTour(id(10),tour,7,manifest).scenes[0].mediaId,id(1));
 assert.throws(()=>parsePublicTour(id(10),tour,8,manifest));assert.throws(()=>parsePublicTour(id(10),{...tour,listingId:id(9)},7,manifest));
});
test('tour rejects cross-listing source, flat assets, bad geometry and cross-tour links',()=>{
 for(const change of [{mediaAssetId:id(2)},{mediaAssetId:id(3)},{mediaAssetId:id(99)},{tourId:id(99)},{initialPitchDeg:180},{defaultFovDeg:0}]){
  assert.throws(()=>parsePublicTour(id(10),{...tour,scenes:[{...tour.scenes[0],...change}]},7,manifest));
 }
 assert.throws(()=>parsePublicTour(id(10),{...tour,hotspots:[{id:id(19),tourId:id(11),fromSceneId:id(12),targetSceneId:id(90),yawDeg:20,pitchDeg:0}]},7,manifest));
});

