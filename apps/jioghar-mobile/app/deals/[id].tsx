import {useI18n} from '../../src/shared/ui/locale';
import React,{useState} from 'react';
import {ScrollView,Text,View} from 'react-native';
import {Stack,router,Href,useLocalSearchParams} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi} from '../../src/shared/api/jiogharApi';
import {useMobileSession} from '../../src/shared/auth/mobileAuth';
import {requestActivitySignIn} from '../../src/shared/auth/activityNavigation';
import {Action,baseStyles as s,Copy,Failure,FilterChip,GateTile,Heading,Hero,JourneyGroup,Loading,money,Panel,ist} from '../../src/shared/ui/components';
import {documentGates,restrictedDealRoles,validDealList,validWorkspace,validGate} from '../../src/features/workspace/deals';
export default function DealRecord(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const {id}=useLocalSearchParams<{id:string}>();const user=useMobileSession().user;const staff=user?.roles.some(r=>restrictedDealRoles.includes(r))??false;
 const list=useQuery({queryKey:['private-deals',user?.userId],queryFn:jiogharMobileApi.myDeals,enabled:!!user&&!staff,retry:false,gcTime:0});
 const allowed=!!user&&!staff&&!list.isError&&validDealList(list.data)&&list.data.some(i=>i.id===id);
 const query=useQuery({queryKey:['private-deal',user?.userId,id],queryFn:()=>jiogharMobileApi.dealRecord(id),enabled:allowed,retry:false,gcTime:0});
 const result=query.data;const deal=allowed&&!query.isError&&result&&result.id===id&&result.caseReference&&result.stage&&result.nextAction&&Number.isSafeInteger(result.agreedAmountPaise)&&result.agreedAmountPaise>=0?result:null;
 const evidence=useQuery({queryKey:['private-deal-workspace',user?.userId,id],queryFn:()=>jiogharMobileApi.dealWorkspace(id),enabled:!!deal,retry:false,gcTime:0});
 const gates=useQuery({queryKey:['private-case-gates',user?.userId,id,'deal'],queryFn:()=>Promise.all(documentGates.map(g=>jiogharMobileApi.documentGate(id,g).catch(()=>null))),enabled:!!deal,retry:false,gcTime:0});
 const sections=['Legal and agreements','Property funds','Handover'] as const;
 const [section,setSection]=useState<(typeof sections)[number]>('Legal and agreements');
 const workspace=deal&&!evidence.isError&&validWorkspace(evidence.data,id,deal.caseReference)?evidence.data:null;
 function refresh(){void list.refetch().then(async r=>{if(!r.isError&&validDealList(r.data)&&r.data.some(i=>i.id===id)){const detail=await query.refetch();if(!detail.isError&&detail.data?.id===id){void evidence.refetch();void gates.refetch();}}});}
 return <ScrollView style={s.scroll} contentContainerStyle={s.content}><Stack.Screen options={{title:'My deal workspace'}}/>
 {!user?<Panel><Heading>Sign in to view your deal</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('dealRecord',{id})}/></Panel>:staff?<Panel><Heading>Assigned case workspace required</Heading><Copy>Staff case access must use the Staff Portal.</Copy></Panel>:list.isPending?<Loading/>:list.isError||!validDealList(list.data)?<Failure message="Could not confirm your account's deal records." retry={()=>void list.refetch()}/>:!allowed?<Panel><Heading>{msg("transaction.dealUnavailable")}</Heading><Copy>This deal was not found in your account's deal list.</Copy><Action label={uiText("nav.deals")} onPress={()=>router.replace('/deals' as Href)}/></Panel>:query.isPending?<Loading/>:query.isError||!deal?<Failure message="Deal access or returned record could not be confirmed." retry={refresh}/>:<>
 <Hero title={deal.caseReference} description={deal.stage}><Text style={{color:'#d8ebe3',fontSize:13}}>{msg("transaction.consideration")}</Text><Text style={{color:'white',fontSize:32,fontWeight:'700'}}>{money(deal.agreedAmountPaise)}</Text><Text style={{color:'#d8ebe3',fontSize:13}}>Separate from company service fees and deposits.</Text><Action label="Refresh deal" secondary disabled={query.isFetching||list.isFetching||evidence.isFetching||gates.isFetching} onPress={refresh}/></Hero>
 <Panel><Heading>Next action</Heading><View style={{backgroundColor:'#e8f3ed',padding:12,borderRadius:16}}><Heading>{workspace?.nextAction||deal.nextAction}</Heading></View>{workspace?.requiredDocuments?<Copy>{workspace.requiredDocuments.length} document requirements recorded.</Copy>:null}<Copy>Assigned staff, task due dates and registration appointment evidence are not returned.</Copy></Panel>
 <Panel><Heading>{msg("transaction.gates")}</Heading><Copy>Server-returned evidence checks, not overall transaction approval.</Copy>
 {gates.isPending?<Loading/>:<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{documentGates.map((g,i)=>{const result=gates.isError?null:gates.data?.[i]??null;return <GateTile key={g} gate={g} state={validGate(result,id,g)?result.passed?'Passed':'Blocked':'Unavailable'} onPress={()=>router.push(('/deal-documents/'+encodeURIComponent(deal.id)+'?gate='+g) as Href)}/>;})}</ScrollView>}
 {gates.data?.map((r,i)=>r&&validGate(r,id,documentGates[i])&&!r.passed&&r.blockers.length?<View key={r.gate} style={{gap:4}}><Heading>{r.gate} blockers</Heading>{r.blockers.map((b,j)=><Copy key={b.documentCode+j}>{b.title}: {uiStatus(b.status)}</Copy>)}</View>:null)}
 <Action label="Open Document Room" onPress={()=>router.push(('/deal-documents/'+encodeURIComponent(deal.id)) as Href)}/></Panel>
 <Panel><Heading>Transaction evidence</Heading><View style={s.row}>{sections.map(t=><FilterChip key={t} label={t} selected={section===t} onPress={()=>setSection(t)}/>)}</View></Panel>
 {evidence.isPending?<Loading/>:!workspace?<Failure message="Transaction evidence is unavailable or access could not be verified. Retry when the API is available." retry={refresh}/>:<>
 {section==='Legal and agreements'?<>
 <Panel><Heading>Legal review</Heading>{workspace.legalReviewCases.length?workspace.legalReviewCases.map(l=><View key={l.id} style={{gap:4}}><Text style={s.status}>{l.conclusion}</Text>{l.reviewedAtUtc?<Copy>Reviewed {ist(l.reviewedAtUtc)}</Copy>:null}</View>):<Copy>No legal review recorded.</Copy>}<Copy>Review status is not a title guarantee.</Copy></Panel>
 <Panel><Heading>Agreement revisions</Heading>{workspace.agreementVersions.length?workspace.agreementVersions.map(a=><View key={a.id} style={{padding:12,backgroundColor:'#f0f6f2',borderRadius:16,gap:5}}><Text style={s.status}>Revision {a.revisionNumber}</Text><Copy>Owner approval: {a.ownerApproved?'Recorded':'Not recorded'}</Copy><Copy>Counterparty approval: {a.counterpartyApproved?'Recorded':'Not recorded'}</Copy></View>):<Copy>No agreement revisions recorded.</Copy>}<Copy>Approval is distinct from signing and registration.</Copy></Panel></>:section==='Property funds'?<Panel><Heading>Property consideration records</Heading>{workspace.externalFundsRecords.length?workspace.externalFundsRecords.map(f=><View key={f.id} style={{padding:12,backgroundColor:'#f0f6f2',borderRadius:16,gap:5}}><Text style={s.status}>{uiStatus(f.status)}</Text><Text style={s.price}>{money(f.amountPaise)}</Text></View>):<Copy>No external funds records recorded.</Copy>}<Copy>External records are not JioGhar payment receipts.</Copy></Panel>:<>
 <Panel><Heading>Possession and society transfer</Heading><Copy>Signed handover checklist: {workspace.deal.handoverChecklistSigned?'Recorded':'Not recorded'}</Copy><Copy>Society transfer or acknowledgement: {workspace.deal.societyTransferCompletedOrAcknowledged?'Recorded':'Not recorded'}</Copy>{workspace.handoverRecords.length?workspace.handoverRecords.map(h=><Copy key={h.id}>Possession date recorded: {h.possessionDate}</Copy>):<Copy>No handover evidence record.</Copy>}<Action label="View handover and society transfer" onPress={()=>router.push(('/closing/'+encodeURIComponent(deal.id)) as Href)}/></Panel>
 {workspace.rentalRenewals.length?<Panel><Heading>Recorded rental renewals</Heading>{workspace.rentalRenewals.map(r=><Copy key={r.id}>Renewal {r.renewalSequence}: Monthly rent {money(r.newMonthlyRentPaise)}</Copy>)}<Copy>Recorded terms only; new renewal and exit require the authorized case workflow.</Copy></Panel>:null}
 </>}
 </>}
 <JourneyGroup title={msg("staff.caseActions")} items={[{label:'Published property',onPress:()=>router.push({pathname:'/property/[id]',params:{id:deal.listingId}} as Href)},{label:'Transaction requirements',onPress:()=>router.push('/deal-readiness' as Href)},{label:'Handover and society transfer',onPress:()=>router.push(('/closing/'+encodeURIComponent(deal.id)) as Href)},{label:'Service invoices',onPress:()=>router.push('/service-invoices' as Href)},{label:'Keys and documents',onPress:()=>router.push(('/custody-support?record='+encodeURIComponent(deal.id)) as Href)},{label:'Loan application update',onPress:()=>router.push(('/loan-tracker?record='+encodeURIComponent(deal.id)) as Href)},{label:'Get case assistance',onPress:()=>router.push('/support' as Href)}]}/>
 </>}
 </ScrollView>;
}







