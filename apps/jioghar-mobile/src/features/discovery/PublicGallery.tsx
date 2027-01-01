import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Image,Modal,Pressable,ScrollView,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi} from '../../shared/api/jiogharApi';
import {parseGalleryManifest,parseFloorPlans,publicTourAvailability,validGalleryListingId,validPublicImageResponse,GalleryAsset} from '../../shared/api/publicGallery';
import {useI18n} from '../../shared/ui/locale';
import {Action,Copy,Heading} from '../../shared/ui/components';
import {JioGharColors as C} from '../../shared/ui/tokens';
import {NativeTour,nativePanoramaAvailable} from './NativeTour';

const limit=12*1024*1024;
function blobDataUrl(blob:Blob):Promise<string>{return new Promise((resolve,reject)=>{const r=new FileReader();r.onerror=()=>reject(Error('Image read failed'));r.onload=()=>typeof r.result==='string'?resolve(r.result):reject(Error('Invalid image'));r.readAsDataURL(blob);});}
/** Never pass a privileged URL or token to Image. The approved bytes must be anonymous and explicitly public. */
async function publicImage(id:string,signal:AbortSignal):Promise<string>{
 if(!validGalleryListingId(id))throw Error('Invalid media ID');
 const url=jiogharMobileApi.publicMediaUrl(id);
 const r=await fetch(url,{credentials:'omit',redirect:'error',cache:'no-store',signal});
 if(!r.ok||(r.url&&r.url!==url)||!validPublicImageResponse(r.headers.get('content-type'),r.headers.get('cache-control'),r.headers.get('content-length')))throw Error('Unavailable public image');
 const blob=await r.blob();if(!blob.size||blob.size>limit)throw Error('Image too large');
 return blobDataUrl(blob);
}
export function PublicGallery({listingId}:{listingId:string}){
 const {t,label}=useI18n();const insets=useSafeAreaInsets();const {width,height}=useWindowDimensions();
 const [tourOpen,setTourOpen]=useState(false);const [tab,setTab]=useState<'photo'|'floor_plan'>('photo');const [index,setIndex]=useState(0);const [full,setFull]=useState(false);const [zoom,setZoom]=useState(1);const [revision,setRevision]=useState(0);
 const [image,setImage]=useState<{id:string;uri:string}|null>(null);const [failedId,setFailedId]=useState('');const touch=useRef<{x:number;y:number}|null>(null);
 const manifest=useQuery({queryKey:['public-gallery',listingId],queryFn:async()=>parseGalleryManifest(await jiogharMobileApi.approvedMedia(listingId)),enabled:validGalleryListingId(listingId),gcTime:0,staleTime:0,retry:false});
 const tour=useQuery({queryKey:['public-gallery-tour',listingId],queryFn:async()=>publicTourAvailability(listingId,await jiogharMobileApi.publicTourMetadata(listingId)),enabled:validGalleryListingId(listingId),gcTime:0,staleTime:0,retry:false});
 const projected=manifest.isSuccess?manifest.data:undefined;
 const plans=useQuery({queryKey:['public-gallery-plans',listingId,projected?.plans.map(x=>x.id).join(',')],queryFn:async()=>parseFloorPlans(await jiogharMobileApi.publicFloorPlanMetadata(listingId),projected!),enabled:!!projected?.plans.length,gcTime:0,staleTime:0,retry:false});
 const photos=projected?.photos??[];const floorPlans=plans.isSuccess?projected?.plans.filter(x=>plans.data.some(p=>p.id===x.id))??[]:[];
 const kind=tab==='photo'&&!photos.length&&floorPlans.length?'floor_plan':tab;
 const items=kind==='photo'?photos:floorPlans;const active=items[Math.min(index,Math.max(0,items.length-1))];const currentIndex=items.indexOf(active);
 const planInfo=active?.kind==='floor_plan'&&plans.isSuccess?plans.data.find(p=>p.id===active.id):undefined;
 const assetId=active?.id;
 useEffect(()=>{setTab('photo');setIndex(0);setFull(false);setTourOpen(false);setZoom(1);},[listingId]);
 useEffect(()=>{setImage(null);setFailedId('');setZoom(1);if(!assetId)return;const controller=new AbortController();let active=true;void publicImage(assetId,controller.signal).then(uri=>{if(active)setImage({id:assetId,uri});},()=>{if(active)setFailedId(assetId);});return()=>{active=false;controller.abort();};},[listingId,assetId,revision]);
 const display=assetId&&image?.id===assetId&&failedId!==assetId?image.uri:undefined;
 const failed=!!assetId&&failedId===assetId;
 function choose(which:'photo'|'floor_plan'){setTab(which);setIndex(0);}
 function move(delta:number){if(items.length)setIndex(Math.max(0,Math.min(items.length-1,currentIndex+delta)));}
 function refresh(){setTourOpen(false);setFull(false);setTab('photo');setIndex(0);void manifest.refetch();void tour.refetch();if(projected?.plans.length)void plans.refetch();setRevision(x=>x+1);}
 function imageContent(asset:GalleryAsset,fullScreen=false){return display?<Image source={{uri:display}} style={fullScreen?{width:width*zoom,height:Math.max(220,height*.64)*zoom}:g.image} resizeMode={fullScreen||asset.kind==='floor_plan'?'contain':'cover'} accessibilityLabel={asset.caption||t(asset.kind==='photo'?'gallery.photo':'gallery.plan')} onError={()=>setFailedId(asset.id)}/>:<View style={g.center}>{!failed&&<ActivityIndicator color={C.primary}/>}<Text style={g.muted} accessibilityLiveRegion="polite">{t(failed?'gallery.imageError':'gallery.loading')}</Text>{failed&&<Action secondary label={t('common.retry')} onPress={()=>setRevision(x=>x+1)}/>}</View>;}
 const loading=manifest.isPending||manifest.isFetching&&!manifest.data||!!projected?.plans.length&&plans.isPending&&!photos.length;
 return <View style={g.gallery} accessibilityLabel={t('gallery.title')}><Heading>{t('property.gallery')}</Heading>
 {loading?<View style={[g.stage,g.center]}><ActivityIndicator color={C.primary}/><Copy>{t('gallery.loading')}</Copy></View>:manifest.isError||!validGalleryListingId(listingId)?<View style={[g.stage,g.center]}><Copy>{t('gallery.unavailable')}</Copy><Action label={t('common.retry')} secondary onPress={refresh}/></View>:active?<><View style={g.stage} onTouchStart={e=>{touch.current={x:e.nativeEvent.pageX,y:e.nativeEvent.pageY};}} onTouchEnd={e=>{if(!touch.current)return;const dx=e.nativeEvent.pageX-touch.current.x,dy=e.nativeEvent.pageY-touch.current.y;touch.current=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1);}}>{imageContent(active)}
 {items.length>1?<><Pressable accessibilityRole="button" accessibilityLabel={t('gallery.previous')} disabled={currentIndex<=0} onPress={()=>move(-1)} style={[g.arrow,g.left,currentIndex<=0&&g.disabled]}><Text style={g.arrowText}>‹</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel={t('gallery.next')} disabled={currentIndex>=items.length-1} onPress={()=>move(1)} style={[g.arrow,g.right,currentIndex>=items.length-1&&g.disabled]}><Text style={g.arrowText}>›</Text></Pressable></>:null}
 <Text accessibilityLiveRegion="polite" style={g.count}>{t('gallery.position',{current:currentIndex+1,total:items.length})}</Text>{display?<Pressable accessibilityRole="button" accessibilityLabel={t('gallery.fullscreen')} onPress={()=>{setZoom(1);setFull(true);}} style={g.expand}><Text style={g.arrowText}>⤢</Text></Pressable>:null}</View>
 {display&&!!active.caption&&<Copy>{active.caption}</Copy>}{display&&active.kind==='floor_plan'&&<><Copy>{planInfo&&planInfo.scaleDisclaimer}</Copy><Copy>{t('gallery.noScale')}</Copy></>}</>:<View style={[g.stage,g.center]}><Copy>{t('gallery.empty')}</Copy><Action secondary label={t('gallery.refresh')} onPress={refresh}/></View>}
 <View style={g.row}>{!!photos.length&&<Action label={t('gallery.photos')+' · '+photos.length} secondary={kind!=='photo'} onPress={()=>choose('photo')}/>} {!!floorPlans.length&&<Action label={t('gallery.plans')+' · '+floorPlans.length} secondary={kind!=='floor_plan'} onPress={()=>choose('floor_plan')}/>} {plans.isError&&<Action secondary label={t('staff.planUnavailable')+' · '+t('common.retry')} onPress={()=>void plans.refetch()}/>}</View>
 {tour.isSuccess?<>{tour.data==='registered'&&nativePanoramaAvailable()&&!!projected?.panoramas.length?<Action label={t('tour.open')} secondary onPress={()=>setTourOpen(true)}/>:<Copy>{tour.data==='none'?t('tour.none'):!projected?.panoramas.length?label('A tour is registered, but safe scene delivery is not yet verified. Browse approved photos and floor plans.'):t('tour.nativePending')}</Copy>}</>:tour.isError?<View style={g.row}><Copy>{t('tour.unavailable')}</Copy><Action secondary label={t('common.retry')} onPress={()=>void tour.refetch()}/></View>:null}
 {tourOpen&&<NativeTour key={listingId} listingId={listingId} open={tourOpen} onClose={()=>setTourOpen(false)} loadImage={publicImage}/>}
 <Modal visible={full&&!!active} animationType="fade" onRequestClose={()=>{setFull(false);setZoom(1);}}><View accessibilityViewIsModal style={[g.viewer,{paddingTop:insets.top+10,paddingBottom:insets.bottom+10}]}>
 <View style={g.viewerTop}><Text style={g.title}>{t('gallery.position',{current:currentIndex+1,total:items.length})}</Text><Action secondary label={t('common.close')} onPress={()=>{setFull(false);setZoom(1);}}/></View>
 <ScrollView horizontal style={g.viewerImage} contentContainerStyle={{flexGrow:1,alignItems:'center'}}><ScrollView contentContainerStyle={{flexGrow:1,justifyContent:'center'}}>{active&&imageContent(active,true)}</ScrollView></ScrollView>
 {display&&!!active?.caption&&<Copy>{active.caption}</Copy>}
 <View style={g.row}><Action secondary label={t('gallery.previous')} disabled={currentIndex<=0} onPress={()=>move(-1)}/><Action secondary label={t('gallery.zoomOut')} disabled={zoom<=1} onPress={()=>setZoom(z=>Math.max(1,z-.5))}/><Action secondary label={t('gallery.resetZoom')} onPress={()=>setZoom(1)}/><Action secondary label={t('gallery.zoomIn')} disabled={zoom>=3} onPress={()=>setZoom(z=>Math.min(3,z+.5))}/><Action secondary label={t('gallery.next')} disabled={currentIndex>=items.length-1} onPress={()=>move(1)}/></View>
 </View></Modal></View>;
}
const g=StyleSheet.create({gallery:{gap:10,minWidth:0},stage:{height:240,backgroundColor:'#e8eee5',borderRadius:13,borderCurve:'continuous',overflow:'hidden',position:'relative'},image:{height:'100%',width:'100%'},center:{flex:1,justifyContent:'center',alignItems:'center',padding:14,gap:10},muted:{color:C.inkSecondary,fontSize:14,textAlign:'center'},row:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:8},arrow:{position:'absolute',top:'43%',width:44,height:44,borderRadius:9,backgroundColor:'#fffffff2',alignItems:'center',justifyContent:'center'},left:{left:8},right:{right:8},disabled:{opacity:.45},arrowText:{fontSize:26,color:C.inkPrimary,fontWeight:'600'},expand:{position:'absolute',top:10,right:10,width:44,height:44,backgroundColor:'#fffffff2',borderRadius:9,alignItems:'center',justifyContent:'center'},count:{position:'absolute',right:10,bottom:10,backgroundColor:'#142d35dc',color:'white',padding:8,borderRadius:8,fontSize:12,overflow:'hidden'},viewer:{flex:1,backgroundColor:'white',gap:10,paddingHorizontal:12},viewerTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},title:{fontSize:16,color:C.inkPrimary,fontWeight:'700'},viewerImage:{flex:1,backgroundColor:'#f7f7f2'}});
