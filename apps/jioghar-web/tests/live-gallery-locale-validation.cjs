/* Read-only integration smoke: run from repository root with running local API. No credentials or mutations. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const ts=require(path.join(root,'node_modules','typescript'));
function loadTs(file){
 const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const module={exports:{}};new Function('exports','module','require',code)(module.exports,module,require);return module.exports;
}
const {parseLocalizedCatalogue}=loadTs(path.join(root,'projects/utilities/src/lib/language-sync.ts'));
const {parseGalleryManifest,parseFloorPlans,validPublicImageResponse}=loadTs(path.join(root,'projects/models/src/lib/public-gallery.ts'));
const base='http://localhost:5000';
let checks=0,photos=0,plans=0,tours=0,binaryChecks=0;
async function get(url){
 const response=await fetch(base+url,{credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});
 assert.equal(response.status,200,url);checks++;return response.json();
}
(async()=>{
 for(const lang of ['en','hi-latn','mr']){
  const catalogue=parseLocalizedCatalogue(await get('/api/v1/configuration/localization/catalogue?lang='+lang),lang);
  assert.equal(catalogue.language,lang);assert.ok(Object.keys(catalogue.filters).length);console.log('Validated locale:',lang);
 }
 const unauthorized=await fetch(base+'/api/v1/identity/language',{credentials:'omit',signal:AbortSignal.timeout(15000)});assert.equal(unauthorized.status,401);checks++;
 const inventory=[...(await get('/api/v1/listings/search?transactionType=1')),...(await get('/api/v1/listings/search?transactionType=2'))];
 const selected=inventory.filter(x=>x.status==='Published').slice(0,8);assert.ok(Array.isArray(selected));
 for(const row of selected){
  const prefix='/api/v1/catalogue/listings/'+encodeURIComponent(row.listingId);
  const manifest=parseGalleryManifest(await get(prefix+'/media'));
  const floorPlans=parseFloorPlans(await get(prefix+'/floor-plan'),manifest);
  const tour=await get(prefix+'/tour');assert.equal(tour.listingId,row.listingId);assert.equal(typeof tour.has360Tour,'boolean');
  photos+=manifest.photos.length;plans+=floorPlans.length;tours+=Number(tour.has360Tour);
  // Only one public binary sample is necessary for a live media-gate smoke.
  const image=manifest.photos[0]??manifest.plans[0];
  if(image&&!binaryChecks){
   const r=await fetch(base+'/api/v1/media/'+encodeURIComponent(image.id)+'/download',{credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});
   assert.equal(r.status,200);assert.ok(validPublicImageResponse(r.headers.get('content-type'),r.headers.get('cache-control'),r.headers.get('content-length')));
   const blob=await r.blob();assert.ok(blob.size>0&&blob.size<=12*1024*1024);binaryChecks++;checks++;
  }
 }
 console.log(JSON.stringify({checks,publishedListings:inventory.length,sampledListings:selected.length,photos,plans,tours,binaryChecks,positiveMediaJourney:binaryChecks?'sample read verified':'no approved sample'}));
})().catch(e=>{console.error(e.message);process.exitCode=1});
