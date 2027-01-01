import {useI18n} from '../src/shared/ui/locale';
import React,{useState} from 'react';
import {ScrollView,Text,View} from 'react-native';
import {Stack,router,Href} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi} from '../src/shared/api/jiogharApi';
import {useMobileSession} from '../src/shared/auth/mobileAuth';
import {requestActivitySignIn} from '../src/shared/auth/activityNavigation';
import {Action,baseStyles as s,Copy,Failure,FilterChip,Heading,Loading,money,Panel} from '../src/shared/ui/components';
function ist(value:string){const date=new Date(value);return Number.isNaN(date.getTime())?'Date unavailable':date.toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST';}
export default function TransactionHistory(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const user=useMobileSession().user;const sections=['Identity','Enquiries','Service quotes'] as const;const [section,setSection]=useState<(typeof sections)[number]>('Identity');
 const identity=useQuery({queryKey:['private-identity-cases',user?.userId],queryFn:jiogharMobileApi.myIdentityCases,enabled:!!user,retry:false,gcTime:0});
 const enquiries=useQuery({queryKey:['private-enquiries',user?.userId],queryFn:jiogharMobileApi.myEnquiries,enabled:!!user,retry:false,gcTime:0});
 const quotes=useQuery({queryKey:['private-quotes',user?.userId],queryFn:jiogharMobileApi.myQuotes,enabled:!!user,retry:false,gcTime:0});
 return <ScrollView style={s.scroll} contentContainerStyle={s.content}><Stack.Screen options={{title:'Enquiries and quotes'}}/><Text style={s.title}>{msg("nav.activity")}</Text>
 {!user?<Panel><Heading>Sign in to view your records</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('history')}/></Panel>:<>
 <View style={s.row}>{sections.map(t=><FilterChip key={t} label={t} selected={section===t} onPress={()=>setSection(t)}/>)}</View>
 {section==='Identity'?<Panel><Heading>Identity verification</Heading><Copy>Identity is separate from property ownership authority, broker-risk clearance and legal title.</Copy>{identity.isPending?<Loading/>:identity.isError||!Array.isArray(identity.data)||identity.data.some(i=>!i||typeof i.id!=='string'||typeof i.status!=='string')?<Failure message="Could not load verification history. Retry when the API is available." retry={()=>void identity.refetch()}/>:<><Action secondary label="Refresh verification" disabled={identity.isFetching} onPress={()=>void identity.refetch()}/>{identity.data.length?identity.data.map(i=><React.Fragment key={i.id}><Text style={s.status}>{uiStatus(i.status)}</Text>{i.reviewedAtUtc?<Copy>Reviewed {ist(i.reviewedAtUtc)}</Copy>:null}<Copy>Verification reference: {i.id}</Copy></React.Fragment>):<Copy>No identity verification cases recorded.</Copy>}</>}<Action label="Get verification help" secondary onPress={()=>router.push('/support' as Href)}/></Panel>
 :section==='Enquiries'?<Panel><Heading>Property enquiries</Heading>{enquiries.isPending?<Loading/>:enquiries.isError||!Array.isArray(enquiries.data)||enquiries.data.some(e=>!e||typeof e.id!=='string'||typeof e.listingId!=='string'||typeof e.status!=='string')?<Failure message="Could not load enquiry history. The endpoint may not be deployed yet." retry={()=>void enquiries.refetch()}/>:<><Action secondary label="Refresh enquiries" disabled={enquiries.isFetching} onPress={()=>void enquiries.refetch()}/>{enquiries.data.length?enquiries.data.map(e=><React.Fragment key={e.id}><Text style={s.status}>{uiStatus(e.status)}</Text><Copy>Requested timeline: {e.intendedTimeline}</Copy><Copy>{msg("status.submitted")}{ist(e.createdAt)}</Copy><Copy>Relationship manager: {e.assignedRmUserId?'Assigned':'Awaiting assignment'}</Copy><Action label={msg("nav.viewProperty")} secondary onPress={()=>router.push({pathname:'/property/[id]',params:{id:e.listingId}} as Href)}/></React.Fragment>):<><Copy>No enquiries recorded.</Copy><Action label={msg("nav.discoverProperties")} onPress={()=>router.push('/(tabs)' as Href)}/></>}</>}</Panel>
 :<Panel><Heading>Company service quotes</Heading><Copy>Service fees only; separate from property consideration, rent and deposits.</Copy>{quotes.isPending?<Loading/>:quotes.isError||!Array.isArray(quotes.data)||quotes.data.some(q=>!q||!Number.isSafeInteger(q.baseFeePaise)||q.baseFeePaise<0||!Number.isSafeInteger(q.taxPaise)||q.taxPaise<0)?<Failure message="Could not verify quote history. Retry when the API is available." retry={()=>void quotes.refetch()}/>:<><Action secondary label="Refresh quotes" disabled={quotes.isFetching} onPress={()=>void quotes.refetch()}/>{quotes.data.length?quotes.data.map(q=><React.Fragment key={q.id}><Text style={s.status}>{uiStatus(q.status)}</Text><Copy>Base fee: {money(q.baseFeePaise)}</Copy><Copy>Tax: {money(q.taxPaise)}</Copy><Copy>Quote expiry: {ist(q.expiresAtUtc)}</Copy><Action label="My property records" secondary onPress={()=>router.push('/(tabs)/owner' as Href)}/><Action label="Ask about this quote" secondary onPress={()=>router.push('/support' as Href)}/></React.Fragment>):<Copy>No service quotes recorded.</Copy>}</>}</Panel>
}
 </>}</ScrollView>;
}



