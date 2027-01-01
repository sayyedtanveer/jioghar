import {useI18n} from '../../src/shared/ui/locale';
import React from 'react';
import {ScrollView,Text} from 'react-native';
import {Stack,router,Href} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi} from '../../src/shared/api/jiogharApi';
import {useMobileSession} from '../../src/shared/auth/mobileAuth';
import {requestActivitySignIn} from '../../src/shared/auth/activityNavigation';
import {Action,baseStyles as s,Copy,Failure,Heading,Loading,money,Panel} from '../../src/shared/ui/components';
import {restrictedDealRoles,validDealList} from '../../src/features/workspace/deals';
export default function MyDeals(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const user=useMobileSession().user;const staff=user?.roles.some(r=>restrictedDealRoles.includes(r))??false;
 const query=useQuery({queryKey:['private-deals',user?.userId],queryFn:jiogharMobileApi.myDeals,enabled:!!user&&!staff,retry:false,gcTime:0});
 return <ScrollView style={s.scroll} contentContainerStyle={s.content}><Stack.Screen options={{title:uiText("nav.deals")}}/><Text style={s.title}>{uiText("nav.deals")}</Text><Copy>Track your property transactions, even before an invoice is issued.</Copy>
 {!user?<Panel><Heading>Sign in to view your deals</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('deals')}/></Panel>:staff?<Panel><Heading>Assigned case workspace required</Heading><Copy>Use the Staff Portal for your assigned cases.</Copy></Panel>:query.isPending?<Loading/>:query.isError||!validDealList(query.data)?<Failure message="Could not confirm your deal records." retry={()=>void query.refetch()}/>:!query.data.length?<Panel><Heading>No deals recorded yet</Heading><Copy>Your deals appear after an accepted offer creates a transaction.</Copy><Action label={uiText("transaction.offers")} onPress={()=>router.push('/offers' as Href)}/><Action label={msg("nav.discoverProperties")} secondary onPress={()=>router.push('/(tabs)' as Href)}/></Panel>:<><Action label={uiText("common.refresh")} secondary disabled={query.isFetching} onPress={()=>void query.refetch()}/>{query.data.map(d=><Panel key={d.id}><Text style={s.status}>{d.stage}</Text><Heading>{d.caseReference}</Heading><Copy>{msg("transaction.consideration")}</Copy><Text style={s.price}>{money(d.agreedAmountPaise)}</Text><Action label="Open deal workspace" onPress={()=>router.push({pathname:'/deals/[id]',params:{id:d.id}} as Href)}/></Panel>)}</>}
 </ScrollView>;
}

