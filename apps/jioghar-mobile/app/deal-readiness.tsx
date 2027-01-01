import {useI18n} from '../src/shared/ui/locale';
import {requestActivitySignIn} from '../src/shared/auth/activityNavigation';
import React from 'react';
import {ScrollView,Text,View} from 'react-native';
import {Stack,router,Href} from 'expo-router';
import {useMobileSession} from '../src/shared/auth/mobileAuth';
import {Action,baseStyles as s,Copy,Heading,Panel} from '../src/shared/ui/components';
const gates=[
 ['G0','Intake','Establish identity, authority and case profile; unresolved capacity must remain visible.'],
 ['G1','Publication','Verify authority evidence, approved revision, owner approval and service terms.'],
 ['G2','Restricted sharing','Check recipient, purpose, redaction, consent, expiry and scope before sharing private evidence.'],
 ['G3','Agreement readiness','Record advocate findings, evidence queries and legal conditions.'],
 ['G4','Registration readiness','Confirm applicable legal prerequisites, approved instrument, parties and execution requirements.'],
 ['G5','Handover readiness','Review official registration evidence, settlement acknowledgements and the possession checklist.'],
 ['G6','Completion and archive','Confirm permitted closing pack, retention/access rules, unresolved tasks and ongoing support.']
] as const;
export default function DealReadiness(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const session=useMobileSession();
 return <ScrollView style={s.scroll} contentContainerStyle={s.content}><Stack.Screen options={{title:'Deal workspace'}}/><Text style={s.title}>Your deal and documents</Text>
 {!session.user?<Panel><Heading>Sign in to access your workspace</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('deal')}/></Panel>:<>
 <Panel><Heading>Case overview</Heading><Copy>Case reference: Not loaded</Copy><Copy>Current stage: Not returned</Copy><Copy>Next actor and due date: Awaiting case service</Copy><Copy>No status or completion is inferred from visits or invoices. An authorized case is required.</Copy></Panel>
 <Panel><Heading>Transaction readiness</Heading><Copy>Required review guide, not the status of a specific transaction.</Copy>{gates.map(([code,title,description])=><View key={code} style={{flexDirection:'row',gap:12,alignItems:'flex-start',paddingVertical:8}}><View style={{minWidth:44,minHeight:44,borderRadius:16,backgroundColor:'#e8f3ed',alignItems:'center',justifyContent:'center'}}><Text style={s.status}>{code}</Text></View><View style={{flex:1,gap:4}}><Text style={s.label}>{title}</Text><Copy>{description}</Copy></View></View>)}</Panel>
 <Panel><Heading>Document Room</Heading><Copy>Needed now, in review, completed and needed later will be organized by the server checklist.</Copy><Copy>No private uploads or sharing until an authorized case, checklist item, viewer permissions, scan and review workflow are available.</Copy></Panel>
 <Panel><Heading>Service fees</Heading><Copy>Keep company quotes, invoices, receipts and refunds separate from property consideration and deposits. No payment or refund status is inferred.</Copy></Panel>
 <Panel><Heading>Registration and possession</Heading><Copy>Official registration evidence, society requirements, handover and custody acknowledgements must be reviewed separately.</Copy><Action label={msg("transaction.utilityGuide")} secondary onPress={()=>router.push('/utility-guide' as Href)}/></Panel>
 <Panel><Heading>Rental renewal and exit</Heading><Copy>Renewal terms, notice, inventory, dues and deposit disputes require an authorized rental case.</Copy></Panel>
 </>}</ScrollView>;
}
