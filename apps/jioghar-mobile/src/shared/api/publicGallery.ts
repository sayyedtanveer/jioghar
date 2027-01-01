/** Public-only catalogue projection. Do not promote any asset without a successful anonymous download. */
export type GalleryKind='photo'|'floor_plan';
export interface GalleryAsset {id:string;kind:GalleryKind;caption:string|null;widthPx:number|null;heightPx:number|null;isCover:boolean;}
export interface FloorPlanInfo {id:string;caption:string|null;scaleDisclaimer:string;}
export interface PanoramaAsset {id:string;widthPx:number;heightPx:number;}
export interface GalleryProjection {photos:GalleryAsset[];plans:GalleryAsset[];panoramas:PanoramaAsset[];hasPanoramaMetadata:boolean;hasVideoMetadata:boolean;}
const guid=(x:unknown):x is string=>typeof x==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(x)&&x!=='00000000-0000-0000-0000-000000000000';
const nullableNumber=(x:unknown):x is number|null=>x===null||typeof x==='number'&&Number.isSafeInteger(x)&&x>0&&x<=100000;
const nullableText=(x:unknown):x is string|null=>x===null||typeof x==='string'&&x.length<=2000;
const row=(x:unknown):Record<string,unknown>|null=>x!==null&&typeof x==='object'&&!Array.isArray(x)?x as Record<string,unknown>:null;
export function parseGalleryManifest(value:unknown):GalleryProjection {
 if(!Array.isArray(value)||value.length>1000)throw Error('Invalid media manifest');
 const ids=new Set<string>();const photos:GalleryAsset[]=[],plans:GalleryAsset[]=[],panoramas:PanoramaAsset[]=[];let hasPanoramaMetadata=false,hasVideoMetadata=false;
 for(const item of value){
  const r=row(item);if(!r||!guid(r['id'])||ids.has(r['id'].toLowerCase())||typeof r['mediaKind']!=='string'||typeof r['isCover']!=='boolean'||!nullableText(r['caption'])||!nullableNumber(r['widthPx'])||!nullableNumber(r['heightPx']))throw Error('Invalid media record');
  ids.add(r['id'].toLowerCase());const mediaKind=r['mediaKind'];
  if(['panorama_360','panorama','360'].includes(mediaKind)){hasPanoramaMetadata=true;if(mediaKind==='panorama_360'&&typeof r['widthPx']==='number'&&typeof r['heightPx']==='number'&&Math.abs(r['widthPx']/r['heightPx']-2)<=.02&&r['widthPx']<=8192&&r['heightPx']<=4096)panoramas.push({id:r['id'],widthPx:r['widthPx'],heightPx:r['heightPx']});}
  if(mediaKind==='video'||mediaKind==='reel')hasVideoMetadata=true;
  const kind:GalleryKind|null=['photo','image','still'].includes(mediaKind)?'photo':mediaKind==='floor_plan'?'floor_plan':null;
  if(!kind)continue;
  const a:GalleryAsset={id:r['id'],kind,caption:r['caption'],widthPx:r['widthPx'],heightPx:r['heightPx'],isCover:r['isCover']};
  (kind==='photo'?photos:plans).push(a);
 }
 // Retain server order, moving the actual cover to the front without inventing it.
 photos.sort((a,b)=>Number(b.isCover)-Number(a.isCover));
 return {photos,plans,panoramas,hasPanoramaMetadata,hasVideoMetadata};
}
export function parseFloorPlans(value:unknown,manifest:GalleryProjection):FloorPlanInfo[]{
 if(!Array.isArray(value)||value.length>1000)throw Error('Invalid floor plan manifest');
 const allowed=new Set(manifest.plans.map(x=>x.id.toLowerCase()));const seen=new Set<string>();
 return value.map(item=>{const r=row(item);if(!r||!guid(r['id'])||!allowed.has(r['id'].toLowerCase())||seen.has(r['id'].toLowerCase())||!nullableText(r['caption'])||typeof r['scaleDisclaimer']!=='string'||!r['scaleDisclaimer'].trim()||r['scaleDisclaimer'].length>2000)throw Error('Invalid floor plan record');seen.add(r['id'].toLowerCase());return {id:r['id'],caption:r['caption'],scaleDisclaimer:r['scaleDisclaimer']};});
}
/** Public preview must be raster, explicitly cacheable as public, and bounded. */
export function validPublicImageResponse(contentType:string|null,cacheControl:string|null,length:string|null):boolean{
 const type=(contentType??'').split(';')[0].trim().toLowerCase();const cache=(cacheControl??'').toLowerCase().split(',').map(s=>s.trim());const size=length===null?0:Number(length);
 return ['image/jpeg','image/png','image/webp','image/avif'].includes(type)&&cache.includes('public')&&!cache.includes('private')&&!cache.includes('no-store')&&Number.isFinite(size)&&size>=0&&size<=12*1024*1024;
}
export function validGalleryListingId(id:unknown):id is string{return guid(id);}

export function publicTourAvailability(listingId:string,value:unknown):'none'|'registered'{
 const r=row(value);if(!guid(listingId)||!r||r['listingId']!==listingId||typeof r['has360Tour']!=='boolean')throw Error('Invalid tour availability');
 return r['has360Tour']?'registered':'none';
}
export interface PublicTourScene {id:string;mediaId:string;order:number;yaw:number;pitch:number;fov:number;width:number;height:number;}
export interface PublicTourLink {id:string;from:string;target:string;yaw:number;pitch:number;}
export interface VerifiedTour {scenes:PublicTourScene[];links:PublicTourLink[];}
const bounded=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
/** Current API returns raw tour entities. Project only scene geometry and IDs; labels remain hidden.
 * A scene may be rendered only after its own anonymous approved raster download and pixel validation.
 * Never show a stale revision, flat photo or a target outside this published listing. */
export function parsePublicTour(listingId:string,value:unknown,currentRevision:number,manifest:GalleryProjection):VerifiedTour|null{
 if(publicTourAvailability(listingId,value)==='none')return null;
 const r=row(value)!;
 if(!guid(r['id'])||!Number.isSafeInteger(currentRevision)||currentRevision<1||r['listingRevision']!==currentRevision||!Array.isArray(r['scenes'])||r['scenes'].length<1||r['scenes'].length>30||!Array.isArray(r['hotspots'])||r['hotspots'].length>120)throw Error('Unverified tour version');
 const scenes:PublicTourScene[]=[],links:PublicTourLink[]=[],ids=new Set<string>(),orders=new Set<number>(),assets=new Set<string>(),linkIds=new Set<string>();
 for(const item of r['scenes']){
  const s=row(item);if(!s||s['tourId']!==r['id']||!guid(s['id'])||ids.has(s['id'])||!guid(s['mediaAssetId'])||assets.has(s['mediaAssetId'])||!bounded(s['sceneOrder'],0,1000)||!Number.isInteger(s['sceneOrder'])||orders.has(s['sceneOrder'])||!bounded(s['initialYawDeg'],-360,360)||!bounded(s['initialPitchDeg'],-89,89)||!bounded(s['defaultFovDeg'],30,120))throw Error('Invalid tour scene');
  const asset=manifest.panoramas.find(x=>x.id===s['mediaAssetId']);if(!asset)throw Error('Unapproved panorama reference');
  ids.add(s['id']);orders.add(s['sceneOrder']);assets.add(s['mediaAssetId']);scenes.push({id:s['id'],mediaId:asset.id,order:s['sceneOrder'],yaw:s['initialYawDeg'],pitch:s['initialPitchDeg'],fov:s['defaultFovDeg'],width:asset.widthPx,height:asset.heightPx});
 }
 for(const item of r['hotspots']){
  const h=row(item);if(!h||h['tourId']!==r['id']||!guid(h['id'])||linkIds.has(h['id'])||!guid(h['fromSceneId'])||!ids.has(h['fromSceneId'])||!guid(h['targetSceneId'])||!ids.has(h['targetSceneId'])||h['targetSceneId']===h['fromSceneId']||!bounded(h['yawDeg'],-360,360)||!bounded(h['pitchDeg'],-89,89))throw Error('Invalid tour hotspot');
  linkIds.add(h['id']);links.push({id:h['id'],from:h['fromSceneId'],target:h['targetSceneId'],yaw:h['yawDeg'],pitch:h['pitchDeg']});
 }
 return {scenes:scenes.sort((a,b)=>a.order-b.order),links};
}
