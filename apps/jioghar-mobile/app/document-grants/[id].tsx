import {useI18n} from '../../src/shared/ui/locale';
import React,{useEffect,useState} from 'react';
import {ScrollView,Text} from 'react-native';
import {Stack,router,Href,useLocalSearchParams} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi} from '../../src/shared/api/jiogharApi';
import {useMobileSession} from '../../src/shared/auth/mobileAuth';
import {requestActivitySignIn} from '../../src/shared/auth/activityNavigation';
import {Action,baseStyles as s,Copy,Heading,ist,Loading,Panel} from '../../src/shared/ui/components';
export default function DocumentGrant(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const {id}=useLocalSearchParams<{id:string}>();const user=useMobileSession().user;const eligible=!!user&&!user.roles.some(r=>['Administrator','LegalReviewer'].includes(r))&&typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
 const query=useQuery({queryKey:['private-document-grant',user?.userId,id],queryFn:()=>jiogharMobileApi.documentGrantMetadata(id),enabled:eligible,retry:false,gcTime:0,staleTime:0});
 const [expired,setExpired]=useState(false);const g=query.data;const remaining=g?Date.parse(g.expiresAtUtc)-Date.now():0;
 useEffect(()=>{setExpired(remaining<=0);if(remaining<=0)return;const timer=setTimeout(()=>setExpired(true),Math.min(remaining,2147483647));return()=>clearTimeout(timer);},[g?.grantId,g?.expiresAtUtc,query.dataUpdatedAt]);
 const valid=eligible&&!query.isError&&!query.isFetching&&g&&typeof g.grantId==='string'&&g.grantId.toLowerCase()===id.toLowerCase()&&g.documentCode&&Number.isInteger(g.versionNumber)&&remaining>0&&!expired;
 return <ScrollView style={s.scroll} contentContainerStyle={s.content}><Stack.Screen options={{title:'Shared document access'}}/>
 {!user?<Panel><Heading>Sign in to check your access</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('documentGrant',{id})}/></Panel>:!eligible?<Panel><Heading>{msg("transaction.docAccessUnavailable")}</Heading><Copy>Use an eligible consumer account and an authorized grant link.</Copy></Panel>:query.isPending||query.isFetching?<Loading/>:valid?<Panel><Heading>{g.documentCode}</Heading><Text style={s.status}>{uiStatus(g.status)}</Text><Copy>Version {g.versionNumber}</Copy><Copy>Sharing purpose: {g.purpose}</Copy><Copy>Grant expires {ist(g.expiresAtUtc)}</Copy><Copy>Access metadata was returned. No document file or delivery URL was returned. Upload, approval and legal-title clearance are separate.</Copy><Action label={msg("common.recheckAccess")} secondary onPress={()=>void query.refetch()}/></Panel>:<Panel><Heading>{msg("transaction.docAccessUnavailable")}</Heading><Copy>The grant may be expired, revoked, unavailable to this account or not confirmed by the service.</Copy><Action label={msg("common.recheckAccess")} secondary onPress={()=>void query.refetch()}/></Panel>}
 <Panel><Action label="Document Room requirements" secondary onPress={()=>router.push('/deal-readiness' as Href)}/><Action label="Get help with access" onPress={()=>router.push('/support' as Href)}/></Panel>
 </ScrollView>;
}
