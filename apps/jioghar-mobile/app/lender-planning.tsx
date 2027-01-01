import {useI18n} from '../src/shared/ui/locale';
import {requestActivitySignIn} from '../src/shared/auth/activityNavigation';
import React,{useState} from 'react';
import {ScrollView,Switch,Text,View} from 'react-native';
import {Stack,router,Href} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi,LenderDto} from '../src/shared/api/jiogharApi';
import {useMobileSession} from '../src/shared/auth/mobileAuth';
import {Action,baseStyles as s,Copy,Failure,Heading,Loading,Panel} from '../src/shared/ui/components';
export default function LenderPlanning() {
 const session = useMobileSession();
 return <LenderPlanningContent key={session.user?.userId ?? 'guest'}/>;
}

function LenderPlanningContent(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const session=useMobileSession();const [selected,setSelected]=useState<LenderDto|null>(null);
 const [comparisonIds, setComparisonIds] = useState<string[]>([]);
 const [preparedCodes, setPreparedCodes] = useState<string[]>([]);

 function toggleComparison(id: string) {
   setComparisonIds(ids => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]);
 }

 function selectChecklist(lender: LenderDto) {
   setPreparedCodes([]);
   setSelected(lender);
 }

 const directory=useQuery({queryKey:['lender-directory'],queryFn:jiogharMobileApi.lenders,enabled:!!session.user,retry:false});
 const checklist=useQuery({queryKey:['private-lender-checklist',session.user?.userId,selected?.lenderId],queryFn:()=>jiogharMobileApi.lenderChecklist(selected!.lenderId),enabled:!!session.user&&!!selected,retry:false,gcTime:0});
 const comparison = directory.isError ? [] : comparisonIds.flatMap(id => {
   const lender = directory.data?.find(item => item.lenderId === id);
   return lender ? [lender] : [];
 });
 return <ScrollView style={s.scroll} contentContainerStyle={s.content}><Stack.Screen options={{title:msg("transaction.lenderPlan")}}/><Text style={s.title}>{msg("transaction.planLoan")}</Text><Action label={msg("transaction.loanUpdates")} secondary onPress={()=>router.push("/loan-tracker" as Href)}/>
 {!session.user?<Panel><Heading>Sign in to view lender checklists</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('lenders')}/></Panel>:<>
 <Copy>JioGhar facilitates introductions and is not a lender. Rates and fees are indicative; final sanction is determined by the lender.</Copy><Action label={msg("transaction.loanEstimate")} secondary onPress={()=>router.push('/loan-eligibility' as Href)}/>
 {directory.isPending ? <Loading/> : directory.isError ? (
   <Failure message="Lender information unavailable." retry={() => void directory.refetch()}/>
 ) : !directory.data.length ? <Panel><Copy>No lender information returned.</Copy></Panel> : directory.data.map(lender =>
   <Panel key={lender.lenderId}>
     <Heading>{lender.name}</Heading>
     {lender.lenderId.endsWith('-DEV') ? <Copy>Development terms</Copy> : null}
     <Text style={s.price}>{lender.indicativeRatePercent}% indicative annual rate</Text>
     <Copy>{lender.effectiveFrom} to {lender.expiresOn}</Copy>
     <Copy>{lender.processingFeeNote}</Copy>
     <Copy>{lender.referralFeeDisclosed ? lender.referralDisclosureText : 'Referral fee disclosure unavailable.'}</Copy>
     <View style={s.row}>
       <Action label={comparisonIds.includes(lender.lenderId) ? 'Remove from comparison' : 'Compare lender'}
         secondary onPress={() => toggleComparison(lender.lenderId)}/>
       <Action label={msg("common.viewChecklist")} secondary onPress={() => selectChecklist(lender)}/>
     </View>
   </Panel>
 )}
 {comparison.length ? <Panel>
   <Heading>Compare lenders</Heading>
   {comparison.map(lender => <View key={lender.lenderId} style={{gap: 4}}>
     <Text style={s.label}>{lender.name}{lender.lenderId.endsWith('-DEV') ? ' (development)' : ''}</Text>
     <Copy>Indicative annual rate: {lender.indicativeRatePercent}%</Copy>
     <Copy>Processing fee: {lender.processingFeeNote}</Copy>
     <Copy>Effective period: {lender.effectiveFrom} to {lender.expiresOn}</Copy>
     <Copy>Referral fee disclosure: {lender.referralFeeDisclosed ? lender.referralDisclosureText : msg("status.unavailable")}</Copy>
   </View>)}
   <Action label={msg("property.clearComparison")} secondary onPress={() => setComparisonIds([])}/>
 </Panel> : null}
 {selected ? <Panel>
   <Heading>Checklist — {selected.name}</Heading>
   {checklist.isPending ? <Loading/> : checklist.isError || checklist.data.lenderId !== selected.lenderId ? (
     <Failure message="Could not confirm this lender's checklist." retry={() => void checklist.refetch()}/>
   ) : <>
     <Text style={s.status} accessibilityLiveRegion="polite">{preparedCodes.length} of {checklist.data.items.length} items marked prepared in this session.</Text>
     {!checklist.data.items.length ? <Copy>No checklist items were returned for this lender.</Copy> : null}
     {checklist.data.items.map(item => <View key={item.code} style={s.row}>
       <Switch accessibilityLabel={'Mark ' + item.title + ' prepared'} value={preparedCodes.includes(item.code)}
         onValueChange={checked => setPreparedCodes(codes => checked ? [...codes.filter(code => code !== item.code), item.code] : codes.filter(code => code !== item.code))}/>
       <View style={{flex:1}}>
         <Text style={s.label}>{item.title}</Text>
         <Copy>{item.required ? 'Required by lender checklist' : 'Conditional or later milestone'}</Copy>
       </View>
     </View>)}
   </>}
   <Copy>Readiness marks are for your own review. Provide documents through the authorized loan application workflow.</Copy>
 </Panel> : null}
 </>}</ScrollView>;
}

