const {parseGalleryManifest,parseFloorPlans,validPublicImageResponse}=require('../src/shared/api/publicGallery');
const {AccountLanguageSync,readLanguagePreference,toServerLocale}=require('../src/shared/ui/language-sync');
const id='11111111-1111-4111-8111-111111111111',id2='22222222-2222-4222-8222-222222222222',id3='33333333-3333-4333-8333-333333333333';
const photo=(id,mediaKind='photo',isCover=false)=>({id,mediaKind,caption:null,widthPx:1000,heightPx:800,isCover});
const reply=preferredLanguage=>({preferredLanguage,supportedLanguages:['en','hi-latn','mr']});
const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
describe('Approved gallery safeguards',()=>{
 test('cover first, all other photos retained, planar media isolated',()=>{
  const v=parseGalleryManifest([photo(id),photo(id2,'photo',true),photo(id3,'floor_plan')]);
  expect(v.photos.map(x=>x.id)).toEqual([id2,id]);expect(v.plans[0].id).toBe(id3);
 });
 test('does not promote panorama and video into still images',()=>{
  const v=parseGalleryManifest([photo(id,'panorama'),photo(id2,'video')]);expect(v.photos).toEqual([]);expect(v.hasPanoramaMetadata).toBe(true);expect(v.hasVideoMetadata).toBe(true);
 });
 test('rejects duplicated/malformed IDs and non-boolean cover',()=>{
  expect(()=>parseGalleryManifest([photo(id),photo(id)])).toThrow();expect(()=>parseGalleryManifest([photo('../secret')])).toThrow();expect(()=>parseGalleryManifest([{...photo(id),isCover:'true'}])).toThrow();
 });
 test('floor plan metadata must match actual manifest and include source disclaimer',()=>{
  const v=parseGalleryManifest([photo(id,'floor_plan')]);expect(parseFloorPlans([{id,caption:null,scaleDisclaimer:'Not to scale'}],v)).toHaveLength(1);expect(()=>parseFloorPlans([{id:id2,caption:null,scaleDisclaimer:'Not to scale'}],v)).toThrow();expect(()=>parseFloorPlans([{id,caption:null,scaleDisclaimer:''}],v)).toThrow();
 });
 test('accepts only explicitly public, bounded safe raster bytes',()=>{
  expect(validPublicImageResponse('image/jpeg','public, max-age=300','1200')).toBe(true);
  expect(validPublicImageResponse('image/svg+xml','public','1200')).toBe(false);
  expect(validPublicImageResponse('image/png','private, no-store','1200')).toBe(false);
  expect(validPublicImageResponse('image/png',null,'1200')).toBe(false);
  expect(validPublicImageResponse('image/png','public','999999999')).toBe(false);
 });
});
describe('Account locale synchronization',()=>{
 test('server codes map only supported language preferences',()=>{expect(toServerLocale('hi-Latn-IN')).toBe('hi-latn');expect(readLanguagePreference(reply('mr'))).toBe('mr-IN');expect(()=>readLanguagePreference(reply('unknown'))).toThrow();});
 test('load server preference without a mutation; explicit choice writes and reads back',async()=>{
  let current='mr',writes=[];const applied=[],states=[];const sync=new AccountLanguageSync({read:async()=>reply(current),write:async(v)=>{writes.push(v);current=v;return reply(v);}},v=>applied.push(v),s=>states.push(s));
  sync.observe('account-a',0,'en-IN');await tick();expect(applied).toEqual(['mr-IN']);expect(writes).toEqual([]);
  sync.observe('account-a',1,'hi-Latn-IN');await tick();expect(writes).toEqual(['hi-latn']);expect(states.at(-1)).toBe('idle');
 });
 test('ignores stale response from previous account and local selection during load',async()=>{
  let resolveOld,resolveNew;let n=0;const applied=[],writes=[];const sync=new AccountLanguageSync({read:()=>{n++;return n===1?new Promise(r=>resolveOld=r):n===2?new Promise(r=>resolveNew=r):Promise.resolve(reply('hi-latn'));},write:async v=>{writes.push(v);return reply(v);}},v=>applied.push(v),()=>{});
  sync.observe('account-a',0,'en-IN');sync.observe('account-b',0,'en-IN');sync.observe('account-b',1,'hi-Latn-IN');resolveOld(reply('mr'));resolveNew(reply('en'));await tick();expect(applied).toEqual([]);expect(writes).toEqual(['hi-latn']);
 });
 test('mismatch is not reported as synchronized, retry explicit',async()=>{
  let current='en';const states=[];let accept=false;const sync=new AccountLanguageSync({read:async()=>reply(current),write:async v=>{if(accept)current=v;return reply(v);}},()=>{},s=>states.push(s));
  sync.observe('account-a',0,'en-IN');await tick();sync.observe('account-a',1,'mr-IN');await tick();expect(states.at(-1)).toBe('failed');accept=true;sync.retry();await tick();expect(states.at(-1)).toBe('idle');
 });
});
