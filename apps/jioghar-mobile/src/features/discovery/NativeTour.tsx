import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator,AppState,GestureResponderEvent,Modal,Platform,ScrollView,StyleSheet,Text,View,ViewProps} from 'react-native';
import {requireNativeView,requireOptionalNativeModule} from 'expo';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {jiogharMobileApi} from '../../shared/api/jiogharApi';
import {parseGalleryManifest,parsePublicTour,publicTourAvailability,PublicTourScene,VerifiedTour} from '../../shared/api/publicGallery';
import {useI18n} from '../../shared/ui/locale';
import {Action,Copy,Heading} from '../../shared/ui/components';
import {JioGharColors as C} from '../../shared/ui/tokens';

import {normalizePanoramaCamera,PanoramaCamera as Camera} from './panorama-camera';
type NativeProps=ViewProps&Camera&{source:string;onPanoramaStatus:(e:{nativeEvent:{ready:boolean}})=>void};
let NativePanorama:React.ComponentType<NativeProps>|null=null;
if(Platform.OS==='android'||Platform.OS==='ios'){
 try{if(requireOptionalNativeModule('JioGharPanorama'))NativePanorama=requireNativeView<NativeProps>('JioGharPanorama');}catch{/* Existing installs without native module keep their safe gallery fallback. */}
}
export const nativePanoramaAvailable=()=>NativePanorama!==null;
const cameraFor=(scene:PublicTourScene)=>normalizePanoramaCamera(scene.yaw,scene.pitch,scene.fov);
const point=(e:GestureResponderEvent)=>{
 const ts=e.nativeEvent.touches;if(!ts.length)return null;
 const a=ts[0],b=ts[1];
 return {x:a.pageX,y:a.pageY,span:b?Math.hypot(a.pageX-b.pageX,a.pageY-b.pageY):0};
};

/** One visible scene only. Verify publication/revision and approved manifest again at entry and for each scene. */
export function NativeTour({listingId,open,onClose,loadImage}:{listingId:string;open:boolean;onClose:()=>void;loadImage:(id:string,signal:AbortSignal)=>Promise<string>}){
 const {t}=useI18n(),insets=useSafeAreaInsets();
 const [tour,setTour]=useState<VerifiedTour|null>(null),[sceneId,setSceneId]=useState(''),[revision,setRevision]=useState(0);
 const [source,setSource]=useState<{id:string;json:string}|null>(null),[ready,setReady]=useState(false),[error,setError]=useState(false);
 const [camera,setCamera]=useState<Camera>(normalizePanoramaCamera(0,0,75));
 const gesture=useRef<ReturnType<typeof point>>(null),frame=useRef<number|null>(null),pending=useRef(camera);
 const scene=tour?.scenes.find(s=>s.id===sceneId);
 useEffect(()=>{
  if(!open)return;
  const sub=AppState.addEventListener('change',state=>{if(state!=='active')onClose();});
  return()=>sub.remove();
 },[open,onClose]);
 useEffect(()=>{
  setTour(null);setSceneId('');setSource(null);setReady(false);setError(false);
  if(!open||!NativePanorama)return;
  let active=true;
  void (async()=>{
   const [manifest,raw,version]=await Promise.all([jiogharMobileApi.approvedMedia(listingId),jiogharMobileApi.publicTourMetadata(listingId),jiogharMobileApi.publicListingRevision(listingId)]);
   if(publicTourAvailability(listingId,raw)!=='registered')throw Error('No tour');
   const result=parsePublicTour(listingId,raw,version,parseGalleryManifest(manifest));
   if(!result)throw Error('No tour');
   if(active){setTour(result);setSceneId(result.scenes[0].id);}
  })().catch(()=>{if(active)setError(true);});
  return()=>{active=false;};
 },[open,listingId,revision]);
 useEffect(()=>{
  setSource(null);setReady(false);setError(false);
  if(!open||!scene||!tour||!NativePanorama)return;
  setCamera(cameraFor(scene));pending.current=cameraFor(scene);
  const controller=new AbortController();let active=true;
  void(async()=>{
   const [raw,manifest,version]=await Promise.all([jiogharMobileApi.publicTourMetadata(listingId),jiogharMobileApi.approvedMedia(listingId),jiogharMobileApi.publicListingRevision(listingId)]);
   const verified=parsePublicTour(listingId,raw,version,parseGalleryManifest(manifest));
   const current=verified?.scenes.find(s=>s.id===scene.id);
   if(!current||current.mediaId!==scene.mediaId||current.width!==scene.width||current.height!==scene.height||JSON.stringify(verified)!==JSON.stringify(tour))throw Error('Tour changed');
   const uri=await loadImage(current.mediaId,controller.signal);
   if(!/^data:image\/(jpeg|png|webp|avif);base64,/.test(uri)||uri.length>17_000_000)throw Error('Invalid image');
   if(await jiogharMobileApi.publicListingRevision(listingId)!==version)throw Error('Listing changed');
   if(active)setSource({id:scene.id,json:JSON.stringify({uri,width:current.width,height:current.height})});
  })().catch(()=>{if(active)setError(true);});
  return()=>{active=false;controller.abort();if(frame.current!==null){cancelAnimationFrame(frame.current);frame.current=null;}gesture.current=null;};
 },[open,listingId,sceneId,tour,loadImage]);
 useEffect(()=>{
  if(!source||ready||error)return;
  const timeout=setTimeout(()=>setError(true),20000);return()=>clearTimeout(timeout);
 },[source,ready,error]);
 function setView(next:Camera){pending.current=next;if(frame.current===null)frame.current=requestAnimationFrame(()=>{frame.current=null;setCamera(pending.current);});}
 function move(e:GestureResponderEvent){const next=point(e),prev=gesture.current;gesture.current=next;if(!next||!prev)return;const c=pending.current;
  if(next.span>0&&prev.span>0){setView(normalizePanoramaCamera(c.yaw,c.pitch,c.fov*prev.span/next.span));}
  else if(!next.span&&!prev.span){setView(normalizePanoramaCamera(c.yaw+(prev.x-next.x)*.22,c.pitch+(next.y-prev.y)*.22,c.fov));}
 }
 function adjust(y:number,p:number,f:number){const c=pending.current;setView(normalizePanoramaCamera(c.yaw+y,c.pitch+p,c.fov+f));}
 const retry=()=>setRevision(x=>x+1);
 const links=tour?.links.filter(l=>l.from===sceneId)??[];
 return <Modal visible={open&&!!NativePanorama} animationType="fade" onRequestClose={onClose}><View accessibilityViewIsModal style={[s.root,{paddingTop:insets.top+8,paddingBottom:insets.bottom+8}]}>
  <View style={s.header}><Heading>{t('tour.title')}</Heading><Action secondary label={t('common.close')} onPress={onClose}/></View>
  <View style={s.stage}>
   {source&&scene&&source.id===scene.id&&!error&&NativePanorama?<NativePanorama key={source.id+'-'+revision} style={StyleSheet.absoluteFill} source={source.json} {...camera} onPanoramaStatus={e=>{setReady(e.nativeEvent.ready===true);setError(e.nativeEvent.ready!==true);}}/>:null}
   {ready&&!error?<View style={StyleSheet.absoluteFill} accessible accessibilityLabel={t('tour.dragHelp')} onStartShouldSetResponder={()=>true} onMoveShouldSetResponder={()=>true} onResponderGrant={e=>{gesture.current=point(e);}} onResponderMove={move} onResponderRelease={()=>{gesture.current=null;}} onResponderTerminate={()=>{gesture.current=null;}}/>:<View style={s.center}>{!error&&<ActivityIndicator color={C.primary}/>}<Text accessibilityLiveRegion="polite" style={s.message}>{t(error?'tour.unavailable':'gallery.loading')}</Text>{error&&<Action secondary label={t('common.retry')} onPress={retry}/>}</View>}
  </View>
  {ready&&!error&&scene&&<><Copy>{t('tour.dragHelp')}</Copy>
   <View style={s.row}><Action secondary label={t('tour.left')} onPress={()=>adjust(-15,0,0)}/><Action secondary label={t('tour.right')} onPress={()=>adjust(15,0,0)}/><Action secondary label={t('tour.up')} onPress={()=>adjust(0,10,0)}/><Action secondary label={t('tour.down')} onPress={()=>adjust(0,-10,0)}/></View>
   <View style={s.row}><Action secondary label={t('gallery.zoomIn')} disabled={camera.fov<=30} onPress={()=>adjust(0,0,-10)}/><Action secondary label={t('gallery.zoomOut')} disabled={camera.fov>=120} onPress={()=>adjust(0,0,10)}/><Action secondary label={t('gallery.resetZoom')} onPress={()=>setView(cameraFor(scene))}/></View>
   {!!tour&&tour.scenes.length>1&&<ScrollView horizontal style={{flexGrow:0}} contentContainerStyle={s.row}>{tour.scenes.map((v,i)=><Action key={v.id} secondary={v.id!==sceneId} disabled={v.id===sceneId} label={t('tour.scene',{number:i+1})} onPress={()=>setSceneId(v.id)}/>)}</ScrollView>}
   {!!links.length&&<ScrollView horizontal style={{flexGrow:0}} contentContainerStyle={s.row}>{links.map(l=><Action key={l.id} secondary label={t('tour.connected',{number:(tour?.scenes.findIndex(x=>x.id===l.target)??-1)+1})} onPress={()=>setSceneId(l.target)}/>)}</ScrollView>}
  </>}
 </View></Modal>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:'#fff',paddingHorizontal:12,gap:10},header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},stage:{flex:1,minHeight:170,backgroundColor:'#142d35',borderRadius:14,overflow:'hidden'},center:{position:'absolute',top:0,right:0,bottom:0,left:0,backgroundColor:'#e8eee5',justifyContent:'center',alignItems:'center',padding:14,gap:10},message:{color:C.inkPrimary,textAlign:'center'},row:{flexDirection:'row',flexWrap:'wrap',gap:6,alignItems:'center'}});
