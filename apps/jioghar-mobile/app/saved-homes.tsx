import {useI18n} from '../src/shared/ui/locale';
import {requestActivitySignIn} from '../src/shared/auth/activityNavigation';
import React from 'react';
import {FlatList,Text,View} from 'react-native';
import {Stack,router,Href} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi} from '../src/shared/api/jiogharApi';
import {useFavorites} from '../src/features/discovery/useFavorites';
import {Action,baseStyles as s,Copy,Failure,Heading,ist,Loading,money,Panel} from '../src/shared/ui/components';
export default function SavedHomes(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const saved=useFavorites();
 const summaries=useQuery({queryKey:['public-saved-summary'],queryFn:()=>jiogharMobileApi.searchListings(undefined,'',''),enabled:!!saved.userId&&saved.rows.length>0,retry:false});
 if(!saved.userId)return <View style={s.content}><Stack.Screen options={{title:uiText("nav.saved")}}/><Panel><Heading>{msg("req.signIn")}</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('saved')}/></Panel></View>;
 return <><Stack.Screen options={{title:uiText("nav.saved")}}/><FlatList style={s.scroll} contentContainerStyle={s.content} data={saved.error?[]:saved.rows} keyExtractor={row=>row.listingId} refreshing={saved.loading} onRefresh={()=>{saved.refresh();if(saved.rows.length)void summaries.refetch();}}
 ListHeaderComponent={<View style={{gap:10}}><Text style={s.title}>{msg("nav.saved")}</Text><Copy>{msg("short.savedIntro")}</Copy><Action label={msg("short.title")} secondary onPress={()=>router.push("/shared-shortlists" as Href)}/><Action label={msg("preferences.need")} secondary onPress={()=>router.push('/buyer-requirement' as Href)}/></View>}
 ListEmptyComponent={saved.error?<Failure message={msg("short.savedError")} retry={saved.refresh}/>:saved.loading?<Loading/>:<Panel><Heading>{msg("property.emptyShortlist")}</Heading><Action label={msg("short.explore")} onPress={()=>router.push('/(tabs)' as Href)}/></Panel>}
 renderItem={({item:row})=>{const home=!summaries.isError?summaries.data?.find(x=>x.listingId===row.listingId):undefined;return <Panel>{home?<><Heading>{home.headline}</Heading><Text style={s.price}>{money(home.askingAmountPaise)}{home.transactionType==='Rent'?msg("property.month"):''}</Text><Copy>{home.locality} · {home.pincode}</Copy><Copy>{home.areaValue} {home.areaUnit} · {home.areaBasis}</Copy><Action label={uiText("property.view")} onPress={()=>router.push({pathname:'/property/[id]',params:{id:home.listingId,mode:home.transactionType==='Rent'?'2':'1',locality:home.locality,pincode:home.pincode}} as Href)}/></>:<><Heading>{msg("property.savedProperty")}</Heading><Copy>{summaries.isPending?'Checking published details…':'Details are not available in the returned public results. Availability is unconfirmed.'}</Copy><Copy>{msg("req.reference",{id:row.listingId})}</Copy></>}<Copy>{uiText("nav.savedShort")}{ist(row.savedAtUtc)}</Copy><Action label={msg("more.property.removeSaved")} secondary disabled={!saved.ready} onPress={()=>saved.toggle(row.listingId)}/></Panel>;}}/></>;
}
