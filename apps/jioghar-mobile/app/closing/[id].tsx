import {useI18n} from '../../src/shared/ui/locale';
import React,{useState} from 'react';
import {ScrollView,Share,Text} from 'react-native';
import {Stack,router,Href,useLocalSearchParams} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi,CompletionSummaryDto,DealListItemDto} from '../../src/shared/api/jiogharApi';
import {useMobileSession} from '../../src/shared/auth/mobileAuth';
import {requestActivitySignIn} from '../../src/shared/auth/activityNavigation';
import {Action,baseStyles as s,Copy,Failure,Heading,Hero,JourneyGroup,Loading,money,Panel} from '../../src/shared/ui/components';
import {restrictedDealRoles,validDealList} from '../../src/features/workspace/deals';
export const validCompletion=(v:CompletionSummaryDto|undefined,d:DealListItemDto|undefined):v is CompletionSummaryDto=>!!v&&!!d&&v.caseReference===d.caseReference&&v.propertyId===d.propertyId&&v.documentCode==='D-064'&&v.isOfficialTitleCertificate===false&&Number.isSafeInteger(v.agreedAmountPaise)&&v.agreedAmountPaise>=0&&typeof v.stage==='string'&&typeof v.notice==='string'&&typeof v.handoverChecklistSigned==='boolean'&&typeof v.societyTransferCompletedOrAcknowledged==='boolean';
export default function Closing(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();
const {id}=useLocalSearchParams<{id:string}>();const user=useMobileSession().user;const staff=user?.roles.some(r=>restrictedDealRoles.includes(r))??false;
 const list=useQuery({queryKey:['private-deals',user?.userId],queryFn:jiogharMobileApi.myDeals,enabled:!!user&&!staff,retry:false,gcTime:0});
 const deal=!!user&&!staff&&!list.isError&&validDealList(list.data)?list.data.find(x=>x.id===id):undefined;
 const transfer=useQuery({queryKey:['private-society-transfer',user?.userId,id],queryFn:()=>jiogharMobileApi.societyTransferStatus(id),enabled:!!deal,retry:false,gcTime:0});
 const items=useQuery({queryKey:['private-society-checklist',user?.userId,id],queryFn:()=>jiogharMobileApi.societyChecklist(id),enabled:!!deal,retry:false,gcTime:0});
 const completion=useQuery({queryKey:['private-completion',user?.userId,id],queryFn:()=>jiogharMobileApi.completionSummary(id),enabled:!!deal,retry:false,gcTime:0});
 const [shareIssue,setShareIssue]=useState('');const tr=transfer.data;const c=!completion.isError&&validCompletion(completion.data,deal)?completion.data:null;
 async function share(){if(!c||c.stage!=='Closed'||deal?.stage!=='Closed'||!c.handoverChecklistSigned||!c.societyTransferCompletedOrAcknowledged)return;setShareIssue('');try{await Share.share({message:'JioGhar operational completion summary\n'+c.caseReference+'\n'+c.stage+'\nProperty consideration: '+money(c.agreedAmountPaise)+'\n'+c.notice});}catch{setShareIssue('Could not open the device share sheet. Please try again.');}}
 return <ScrollView style={s.scroll} contentContainerStyle={s.content}><Stack.Screen options={{title:msg("transaction.handover")}}/><Text style={s.title}>{msg("transaction.handover")}</Text>
 {!user?<Panel><Heading>Sign in to view the case</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('closing',{id})}/></Panel>:staff?<Panel><Heading>Participant access required</Heading><Copy>Use the assigned Staff Portal workspace.</Copy></Panel>:list.isPending?<Loading/>:list.isError?<Failure message="Could not verify your deals." retry={()=>void list.refetch()}/>:!deal?<Panel><Heading>{msg("transaction.dealUnavailable")}</Heading><Action label={uiText("nav.deals")} onPress={()=>router.replace('/deals' as Href)}/></Panel>:<>
 <Hero title={deal.caseReference} description={deal.stage}><Text style={{color:'#d8ebe3',fontSize:14}}>Possession and transfer depend on signed evidence and server verification.</Text><Action label="Refresh case" secondary onPress={()=>void list.refetch()}/></Hero>
 <Panel><Heading>Society transfer status</Heading>{transfer.isPending?<Loading/>:transfer.isError||!tr||tr.id!==id||typeof tr.societyTransferCompletedOrAcknowledged!=='boolean'?<Failure message="Could not verify society status." retry={()=>void transfer.refetch()}/>:<><Copy>Deal stage: {tr.stage}</Copy><Copy>Transfer or pending-item acknowledgement: {tr.societyTransferCompletedOrAcknowledged?'Recorded':'Not recorded'}</Copy><Copy>This does not establish that society transfer is complete.</Copy><Action label="Refresh transfer" secondary onPress={()=>void transfer.refetch()}/></>}<Heading>Society preparation</Heading>{items.isPending?<Loading/>:items.isError||!Array.isArray(items.data)||items.data.some(x=>x.dealId!==id)?<Failure message="Could not confirm transfer checklist." retry={()=>void items.refetch()}/>:items.data.length?items.data.map(i=><Panel key={i.id}><Copy>{i.title}</Copy><Text style={s.status}>{uiStatus(i.status)}</Text>{i.rejectionReason?<Copy>{i.rejectionReason}</Copy>:null}</Panel>):<Copy>No item-level transfer checklist recorded.</Copy>}<Action label="Ask the case team" secondary onPress={()=>router.push('/support' as Href)}/></Panel>
 <Panel><Heading>Operational completion summary</Heading>{completion.isPending?<Loading/>:!c?<Failure message="Could not verify completion record." retry={()=>void completion.refetch()}/>:<><Text style={s.status}>{c.stage}</Text><Copy>{c.notice}</Copy><Copy>Property consideration: {money(c.agreedAmountPaise)}</Copy><Copy>Signed handover checklist: {c.handoverChecklistSigned?'Recorded':'Not recorded'}</Copy><Copy>Society transfer or acknowledgement: {c.societyTransferCompletedOrAcknowledged?'Recorded':'Not recorded'}</Copy>{c.stage==='Closed'&&deal.stage==='Closed'&&c.handoverChecklistSigned&&c.societyTransferCompletedOrAcknowledged?<Action label="Share operational summary" onPress={()=>void share()}/>:<Copy>Closure has not been confirmed. Completion sharing remains unavailable.</Copy>}{shareIssue?<Text accessibilityRole="alert" style={s.error}>{shareIssue}</Text>:null}<Action label="Refresh summary" secondary onPress={()=>void completion.refetch()}/></>}</Panel>
 <JourneyGroup title={msg("transaction.afterPossession")} items={[{label:'Utility transfer guide',onPress:()=>router.push('/utility-guide' as Href)},{label:'Post-possession support',onPress:()=>router.push('/support' as Href)}]}/>
 </>}</ScrollView>;
}


