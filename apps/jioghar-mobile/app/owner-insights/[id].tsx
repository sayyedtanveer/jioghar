import React from 'react';
import {ScrollView,Text,View} from 'react-native';
import {Stack,router,Href,useLocalSearchParams} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {useMobileSession} from '../../src/shared/auth/mobileAuth';
import {useI18n} from '../../src/shared/ui/locale';
import {Action,Copy,Heading,Hero,Panel,Loading,Failure,baseStyles as s} from '../../src/shared/ui/components';
import {jiogharMobileApi} from '../../src/shared/api/jiogharApi';
import {insightId,insightKeys,listingInsights} from '../../src/shared/api/listingInsights';
export default function OwnerInsights(){
 const {id}=useLocalSearchParams<{id:string}>();const user=useMobileSession().user;
 return <Insights key={(user?.userId??'guest')+':'+String(id)} id={id} actor={user?.userId??''}/>;
}
function Insights({id,actor}:{id:string;actor:string}){
 const {t}=useI18n();const query=useQuery({queryKey:['private-owner-insights',actor,id],enabled:!!actor&&insightId(id),retry:false,gcTime:0,queryFn:async()=>{const rows=await jiogharMobileApi.myListings();const own=rows.find(r=>r.id===id);if(!own)throw Error();const data=listingInsights(await jiogharMobileApi.ownerListingInsights(id),id);if(!data)throw Error();return {data,headline:own.headline};}});
 return <ScrollView style={s.scroll} contentContainerStyle={s.content}><Stack.Screen options={{title:t('insights.title')}}/><Hero title={t('insights.title')} description={t('insights.intro')}/>{!actor||!insightId(id)?<Copy>{t('insights.error')}</Copy>:query.isPending?<Loading/>:query.isError?<Failure message={t('insights.error')} retry={()=>void query.refetch()}/>:query.data?<Panel><Heading>{query.data.headline}</Heading><Copy>{t('insights.asOf')} {new Date(query.data.data.freshnessUtc).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</Copy>{insightKeys.map(key=><View key={key} style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:10}}><Copy>{t('insights.'+key)}</Copy><Text style={s.price}>{query.data!.data[key].toLocaleString('en-IN')}</Text></View>)}<Copy>{t('insights.note')}</Copy><Action secondary disabled={query.isFetching} label={t('common.refresh')} onPress={()=>void query.refetch()}/></Panel>:null}<Action secondary label={t('insights.back')} onPress={()=>router.back()}/>{actor&&insightId(id)&&query.isSuccess?<Action secondary label={t('transaction.propertyVisits')} onPress={()=>router.push(('/owner-visits/'+encodeURIComponent(id)) as Href)}/>:null}</ScrollView>;
}
