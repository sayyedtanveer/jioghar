import {useI18n} from '../../src/shared/ui/locale';
import React from 'react';
import {ScrollView,Text} from 'react-native';
import {Stack,router,Href,useLocalSearchParams} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi} from '../../src/shared/api/jiogharApi';
import {useMobileSession} from '../../src/shared/auth/mobileAuth';
import {requestActivitySignIn} from '../../src/shared/auth/activityNavigation';
import {Action,baseStyles as s,Copy,Failure,Heading,ist,Loading,Panel} from '../../src/shared/ui/components';
export default function OwnerVisits(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();
const {id}=useLocalSearchParams<{id:string}>();const user=useMobileSession().user;const owner=user?.roles.includes('Owner')??false;
 const list=useQuery({queryKey:['private-owner-listings',user?.userId],queryFn:jiogharMobileApi.myListings,enabled:!!user&&owner,retry:false,gcTime:0});const allowed=!!user&&owner&&!list.isError&&Array.isArray(list.data)&&list.data.some(r=>r.id===id);
 const visits=useQuery({queryKey:['private-listing-visits',user?.userId,id],queryFn:()=>jiogharMobileApi.ownerVisits(id),enabled:allowed,retry:false,gcTime:0});const rows=Array.isArray(visits.data)&&visits.data.every(v=>!!v&&typeof v.id==='string'&&typeof v.status==='string'&&Number.isFinite(Date.parse(v.slotStartUtc))&&Number.isFinite(Date.parse(v.slotEndUtc))&&Date.parse(v.slotEndUtc)>Date.parse(v.slotStartUtc))?visits.data:null;
 return <ScrollView style={s.scroll} contentContainerStyle={s.content}><Stack.Screen options={{title:msg("transaction.propertyVisits")}}/><Text style={s.title}>{msg("transaction.propertyVisits")}</Text><Copy>Recorded appointments for your own property.</Copy>{!user?<Panel><Heading>Sign in as owner</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('ownerVisits',{id})}/></Panel>:!owner?<Panel><Heading>Owner access required</Heading></Panel>:list.isPending?<Loading/>:list.isError?<Failure message="Could not verify property access." retry={()=>void list.refetch()}/>:!allowed?<Panel><Heading>{uiText("property.unavailable")}</Heading><Action label={uiText("nav.myHomes")} onPress={()=>router.replace('/(tabs)/owner' as Href)}/></Panel>:visits.isPending?<Loading/>:visits.isError||!rows?<Failure message="Could not confirm visit records." retry={()=>void visits.refetch()}/>:<>{rows.length?rows.map(v=><Panel key={v.id}><Text style={s.status}>{uiStatus(v.status)}</Text><Heading>{ist(v.slotStartUtc)}</Heading><Copy>Ends {ist(v.slotEndUtc)}</Copy><Copy>Field executive: {v.assignedFieldExecUserId?'Assigned':'Not assigned'}</Copy><Copy>Reference: {v.id}</Copy></Panel>):<Panel><Heading>No recorded visits</Heading><Copy>Appointments will appear here once recorded.</Copy></Panel>}<Action label="Refresh visits" secondary onPress={()=>void visits.refetch()}/><Panel><Heading>Need to change an appointment?</Heading><Copy>Contact your assigned service team. Owner approval and availability controls require the authorized workflow.</Copy><Action label="Contact JioGhar support" onPress={()=>router.push('/support' as Href)}/></Panel></>}</ScrollView>;
}
