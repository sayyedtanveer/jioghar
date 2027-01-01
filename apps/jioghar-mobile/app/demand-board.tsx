import React from 'react';
import {FlatList} from 'react-native';
import {Stack,router,Href} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi} from '../src/shared/api/jiogharApi';
import {projectDemandBoard} from '../src/shared/api/public-demand-board';
import {useI18n} from '../src/shared/ui/locale';
import {Action,Copy,Heading,Hero,Panel,Loading,Failure,baseStyles as s} from '../src/shared/ui/components';
export default function DemandBoard(){
 const {t,label}=useI18n();
 const query=useQuery({queryKey:['public-demand-board'],queryFn:async()=>{const view=projectDemandBoard(await jiogharMobileApi.publicDemandBoard());if(!view)throw Error('Invalid aggregate data');return view;},retry:false,staleTime:0});
 return <><Stack.Screen options={{title:label('Live Demand Board')}}/><FlatList style={s.scroll} contentContainerStyle={s.content} data={query.isSuccess?query.data.cells:[]} keyExtractor={r=>r.intent+':'+r.bedrooms} refreshing={query.isFetching&&!query.isPending} onRefresh={()=>void query.refetch()}
 ListHeaderComponent={<><Hero title={label('Live Demand Board')} description={label('Aggregate interests from saved home preferences, not verified enquiries or guaranteed customers.')}/>{query.isPending?<Loading/>:query.isError?<Failure message={label('Demand information is temporarily unavailable. Please refresh.')} retry={()=>void query.refetch()}/>:<Panel><Copy>{label('Last updated (IST)')}: {new Date(query.data.freshnessUtc).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}</Copy><Copy>{label('Only groups above the privacy threshold are shown. People may appear in more than one group.')}</Copy></Panel>}</>}
 ListEmptyComponent={query.isSuccess?<Panel><Copy>{label('No public demand groups are available to display yet. This does not mean there is no demand.')}</Copy></Panel>:undefined}
 renderItem={({item:c})=><Panel><Heading>{t(c.intent==='Sale'?'home.buy':'home.rent')}</Heading><Copy>{label('Minimum bedrooms')}: {c.bedrooms===null||c.bedrooms===0?t('common.any'):c.bedrooms}</Copy><Heading>{c.count.toLocaleString('en-IN')}</Heading><Copy>{label('Distinct members in this group')}</Copy></Panel>}
 ListFooterComponent={<Panel><Heading>{label('Sell or let your property')}</Heading><Action label={t('home.sellLet')} onPress={()=>router.push('/owner-start' as Href)}/><Action secondary label={t('home.match')} onPress={()=>router.push('/buyer-requirement' as Href)}/></Panel>}/></>;
}
