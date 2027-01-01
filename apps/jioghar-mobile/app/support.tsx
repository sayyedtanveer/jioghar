import {useI18n} from '../src/shared/ui/locale';
import {requestActivitySignIn} from '../src/shared/auth/activityNavigation';
import React,{useState} from 'react';
import {FlatList,Text,TextInput,View} from 'react-native';
import {useQuery,useMutation} from '@tanstack/react-query';
import {Stack,router,Href} from 'expo-router';
import {jiogharMobileApi} from '../src/shared/api/jiogharApi';
import {ownTicketDetail} from '../src/shared/api/own-ticket-detail';
import {useMobileSession} from '../src/shared/auth/mobileAuth';
import {Action,baseStyles as s,Copy,Failure,Heading,ist,Loading,Panel} from '../src/shared/ui/components';
const categories=['General help','Document dispute','Payment dispute','Post-possession grievance','Privacy rights'];
export default function SupportScreen(){
 const {t:msg,status:uiStatus,label}=useI18n(); const [selected,setSelected]=useState('');

 const {t:uiText}=useI18n();

 const [category,setCategory]=useState(1);const [subject,setSubject]=useState('');const [description,setDescription]=useState('');const [receipt,setReceipt]=useState('');

 const session=useMobileSession();const query=useQuery({queryKey:['private-support',session.user?.userId],queryFn:jiogharMobileApi.mySupportTickets,enabled:!!session.user,retry:false,gcTime:0});
 const actor=session.user?.userId??'';
 const detail=useQuery({queryKey:['private-support-detail',actor,selected],enabled:!!actor&&!!selected&&query.isSuccess&&!!query.data?.some(t=>t.id===selected),queryFn:async()=>{const d=ownTicketDetail(await jiogharMobileApi.supportTicketDetail(selected),selected,actor);if(!d)throw Error('Unverified support case');return d;},gcTime:0,retry:false});
 const mutation=useMutation({mutationFn:()=>jiogharMobileApi.createSupportTicket(category,subject.trim(),description.trim()),onSuccess:r=>{setReceipt('Support case recorded: '+r.status);setSubject('');setDescription('');void query.refetch();},onError:()=>setReceipt('')});
 if(!session.user)return <View style={s.content}><Stack.Screen options={{title:uiText("nav.support")}}/><Panel><Heading>Sign in to access your support cases</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('support')}/></Panel></View>;
 return <><Stack.Screen options={{title:uiText("nav.support")}}/><FlatList style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" data={query.isError?[]:query.data??[]} keyExtractor={item=>item.id} refreshing={query.isFetching&&!query.isPending} onRefresh={()=>void query.refetch()}
 ListHeaderComponent={<View style={{gap:10}}><Text style={s.title}>{msg("nav.supportGrievances")}</Text><Copy>Track your support cases and response deadlines. Use the case form below to ask for support.</Copy></View>}
 ListEmptyComponent={query.isPending?<Loading/>:query.isError?<Failure message="Support cases are unavailable." retry={()=>void query.refetch()}/>:<Panel><Copy>No support cases returned for your account.</Copy></Panel>}
 ListFooterComponent={<Panel><Heading>Raise a support case</Heading><Copy>Do not enter passwords, banking details or identity document numbers.</Copy><Text style={s.label}>{msg("common.category")}</Text><View style={s.row}>{categories.map((c,i)=><Action key={c} label={c} secondary={category!==i+1} disabled={mutation.isPending} onPress={()=>setCategory(i+1)}/>)}</View><Text style={s.label}>{msg("common.subject")}</Text><TextInput style={s.input} accessibilityLabel={msg("common.subject")} maxLength={120} value={subject} editable={!mutation.isPending} onChangeText={setSubject}/><Text style={s.label}>{msg("common.description")}</Text><TextInput style={[s.input,{minHeight:120,textAlignVertical:'top'}]} accessibilityLabel={msg("common.description")} multiline maxLength={2000} value={description} editable={!mutation.isPending} onChangeText={setDescription}/>{receipt?<Text accessibilityLiveRegion="polite" style={s.status}>{receipt}</Text>:null}{mutation.isError?<Text style={s.error} accessibilityRole="alert">Submission could not be confirmed. Refresh your cases before retrying.</Text>:null}<Action label={mutation.isPending?'Submitting…':'Submit support case'} disabled={mutation.isPending||!subject.trim()||!description.trim()} onPress={()=>{setReceipt('');mutation.mutate();}}/></Panel>}
 renderItem={({item})=><Panel><Text style={s.status}>{uiStatus(item.status)}</Text><Heading>{item.subject}</Heading><Copy>{item.category}</Copy><Copy>SLA due {ist(item.slaDueAtUtc)}</Copy><Action secondary label={label('View details')} onPress={()=>{if(selected===item.id){void detail.refetch();}else setSelected(item.id);}}/>{selected===item.id?(detail.isPending?<Loading/>:detail.isError?<Failure message={label('Could not verify this support case.')} retry={()=>void detail.refetch()}/>:detail.data?<Panel><Heading>{label('Issue description')}</Heading><Copy>{detail.data.description}</Copy>{detail.data.resolutionNotes?<><Heading>{label('Resolution notes')}</Heading><Copy>{detail.data.resolutionNotes}</Copy></>:null}</Panel>:null):null}</Panel>}/></>;
}
