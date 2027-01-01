import {useI18n} from '../src/shared/ui/locale';
import {requestActivitySignIn} from '../src/shared/auth/activityNavigation';
import React from 'react';
import {ScrollView,Text} from 'react-native';
import {Stack,router,Href} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi} from '../src/shared/api/jiogharApi';
import {useMobileSession} from '../src/shared/auth/mobileAuth';
import {Action,baseStyles as s,Copy,Failure,Heading,Loading,Panel} from '../src/shared/ui/components';
export default function UtilityGuide(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const session=useMobileSession();const query=useQuery({queryKey:['private-utility-guide',session.user?.userId],queryFn:jiogharMobileApi.utilityGuide,enabled:!!session.user,retry:false,gcTime:0});
 return <ScrollView style={s.scroll} contentContainerStyle={s.content}><Stack.Screen options={{title:msg("transaction.afterPossession")}}/><Text style={s.title}>{msg("transaction.afterPossession")}</Text>
 {!session.user?<Panel><Heading>Sign in to view utility guidance</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('utilities')}/></Panel>:<>
 <Copy>Utility transfer guidance only. This does not confirm handover or a completed provider transfer.</Copy>{query.isPending?<Loading/>:query.isError?<Failure message="Utility guidance unavailable." retry={()=>void query.refetch()}/>:<><Heading>{query.data.city} utility guide</Heading>{query.data.utilities.map(item=><Panel key={item.service}><Heading>{item.service}</Heading><Copy>{item.providers}</Copy><Copy>{item.action}</Copy></Panel>)}</>}
 <Panel><Heading>Need help after moving in?</Heading><Copy>Raise a post-possession grievance and track its response deadline.</Copy><Action label={uiText("transaction.support")} onPress={()=>router.push('/support' as Href)}/></Panel></>}
 </ScrollView>;
}
