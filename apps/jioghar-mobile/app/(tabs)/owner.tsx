import {useI18n} from '../../src/shared/ui/locale';
import {requestActivitySignIn} from '../../src/shared/auth/activityNavigation';
import React,{useState} from 'react';
import {FlatList,Text,View} from 'react-native';
import {useQuery} from '@tanstack/react-query';
import {router,Href} from 'expo-router';
import {useMobileSession} from '../../src/shared/auth/mobileAuth';
import {jiogharMobileApi} from '../../src/shared/api/jiogharApi';
import {Action,baseStyles as s,Copy,Failure,FilterChip,Heading,Hero,Loading,money,Panel} from '../../src/shared/ui/components';
export default function OwnerTab(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const session=useMobileSession();const id=session.user?.userId;
 const [filter,setFilter]=useState<'All'|'Drafts'|'Published'|'Other'>('All');
 const list=useQuery({queryKey:['private-owner-listings',id],queryFn:jiogharMobileApi.myListings,enabled:!!id,retry:false,staleTime:15000,gcTime:0});
 if(!id)return <View style={s.content}><Text style={s.title}>{uiText("nav.myHomes")}</Text><Panel><Heading>Owner workspace</Heading><Copy>Sign in to list a property or see drafts saved to your account.</Copy><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('owner')}/><Action label="Sell or let a property" secondary onPress={()=>router.push('/owner-start' as Href)}/></Panel></View>;
 return <FlatList style={s.scroll} contentContainerStyle={s.content} data={list.isError?[]:(list.data??[]).filter(row=>filter==='All'||filter==='Drafts'&&row.status==='Draft'||filter==='Published'&&row.status==='Published'||filter==='Other'&&!['Draft','Published'].includes(row.status))} keyExtractor={item=>item.id}
 refreshing={list.isFetching&&!list.isPending} onRefresh={()=>void list.refetch()}
 ListHeaderComponent={<View style={{gap:12}}><Hero title={uiText("nav.myHomes")} description="Manage your listings and resume saved drafts on any device."><Action label="List a property" onPress={()=>router.push('/list-property' as Href)}/><Action label="Other listing options" secondary onPress={()=>router.push('/owner-start' as Href)}/></Hero>{!list.isPending&&!list.isError&&list.data?.length?<View style={s.row}>{(['All','Drafts','Published','Other'] as const).map(f=><FilterChip key={f} label={f} selected={filter===f} onPress={()=>setFilter(f)}/>)}</View>:null}</View>}
 ListEmptyComponent={list.isPending?<Loading/>:list.isError?<Failure message="Your properties could not be retrieved." retry={()=>void list.refetch()}/>:<Panel><Heading>{list.data?.length?'No matching listings':'No properties yet'}</Heading>{list.data?.length?<Action label="Show all" secondary onPress={()=>setFilter('All')}/>:<Copy>Start a listing and save it to your JioGhar account.</Copy>}</Panel>}
 renderItem={({item})=><Panel><Text style={s.status}>{uiStatus(item.status)}</Text><Heading>{item.headline}</Heading><Copy>{item.locality} | {item.buildingOrSocietyName}</Copy><Text style={s.price}>{money(item.askingAmountPaise)}</Text><Copy>{uiStatus(item.transactionType)} | Revision {item.version}</Copy><Copy>Owner approval: {item.ownerApprovedCurrentRevision?'Recorded':'Not recorded'}</Copy>{item.status==='Draft'?<Action label={msg("owner.resume")} onPress={()=>router.push(('/resume-draft/'+encodeURIComponent(item.id)) as Href)}/>:null}<Action label="View saved record" secondary onPress={()=>router.push({pathname:'/owner-record/[id]',params:{id:item.id}} as Href)}/></Panel>}/>;
}
