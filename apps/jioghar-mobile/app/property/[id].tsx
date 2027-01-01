import {PublicGallery} from '../../src/features/discovery/PublicGallery';
import {useI18n} from '../../src/shared/ui/locale';
import {requestActivitySignIn} from '../../src/shared/auth/activityNavigation';
import {VisitActions} from '../../src/features/workspace/VisitActions';
import React,{useState,useRef} from 'react';
import { Platform, ScrollView, Share, Switch, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams, Href } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {useFavorites} from '../../src/features/discovery/useFavorites';
import {validComparison} from '../../src/features/discovery/discoveryRefinements';
import { jiogharMobileApi } from '../../src/shared/api/jiogharApi';
import { useMobileSession } from '../../src/shared/auth/mobileAuth';
import { JIOGHAR_CONSUMER_WEB_URL } from '../../src/shared/platform/config';
import { Action,baseStyles as s,Copy,Failure,Heading,Loading,money,Panel } from '../../src/shared/ui/components';

type PropertyRouteParams = { id: string; mode?: string; locality?: string; pincode?: string };
const fundingOptions = ['Funds available', 'Financing needed', 'Financing in progress', 'Prefer to discuss'];

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function exactPositivePaise(value: string): number | null {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return null;
  const paise = Math.round(Number(value) * 100);
  return Number.isSafeInteger(paise) && paise > 0 ? paise : null;
}

export default function PropertyScreen(){
 const params = useLocalSearchParams<PropertyRouteParams>();
 const session = useMobileSession();
 return <PropertyContent key={params.id + ':' + (session.user?.userId ?? 'guest')} {...params}/>;
}

function PropertyContent({id,mode,locality,pincode}:PropertyRouteParams){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText,label:feedbackLabel}=useI18n();

 const saved=useFavorites();const session=useMobileSession();const [timeline,setTimeline]=useState('');const [busy,setBusy]=useState(false);const [status,setStatus]=useState('');const [error,setError]=useState('');
 const [visitDate,setVisitDate]=useState('');const [visitTime,setVisitTime]=useState('');const [offer,setOffer]=useState('');const [expiry,setExpiry]=useState('');const [terms,setTerms]=useState('');
 const [intendedDate,setIntendedDate]=useState('');
 const [funding,setFunding]=useState('');
 const [conditional,setConditional]=useState(false);const [offerBusy,setOfferBusy]=useState(false);const [offerLocked,setOfferLocked]=useState(false);const [offerFeedback,setOfferFeedback]=useState('');const offerGuard=useRef(false);
 const todayIst = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
 const validVisit = isCalendarDate(visitDate) && /^([01]\d|2[0-3]):[0-5]\d$/.test(visitTime) &&
   Date.parse(visitDate + 'T' + visitTime + ':00+05:30') > Date.now();
 const datesInvalid = [expiry, intendedDate].some(value => value !== '' && (!isCalendarDate(value) || value < todayIst));
 const offerPaise = exactPositivePaise(offer);
 const offerReady = offerPaise !== null && !!expiry && !datesInvalid && !!funding && conditional;
 const validId = typeof id === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
 const search=useQuery({
  queryKey:['public-property-detail',id],
  queryFn:()=>jiogharMobileApi.publicListing(id),
  enabled:validId,
  retry:false
 });
 const item=search.data;
 const [manualShareId, setManualShareId] = useState<string>();
 const publicLink = item && JIOGHAR_CONSUMER_WEB_URL ?
   new URL('property/' + encodeURIComponent(item.listingId), JIOGHAR_CONSUMER_WEB_URL).href : null;

 async function shareProperty() {
   if (!item || item.status !== 'Published' || !publicLink) return;
   const listingId = item.listingId;
   try {
     if (Platform.OS === 'web') {
       if (navigator.share) await navigator.share({title: item.headline, url: publicLink});
       else setManualShareId(listingId);
     } else {
       await Share.share({message: item.headline + '\n' + publicLink});
     }
   } catch (error) {
     if (!(error instanceof Error && error.name === 'AbortError')) setManualShareId(listingId);
   }
 }
 async function enquire(){if(!item||!timeline.trim()||busy||!session.user)return;setBusy(true);setStatus('');setError('');try{const r=await jiogharMobileApi.createEnquiry(item.listingId,timeline.trim());setStatus((r.deduplicated?'Existing enquiry: ':'Enquiry received: ')+r.status);}catch{setError('Enquiry could not be confirmed. Check your session and retry.');}finally{setBusy(false);}}
 async function sendOffer(){if(!item||!session.user?.roles.includes('BuyerTenant')||!offerReady||offerPaise===null||offerLocked||offerGuard.current)return;offerGuard.current=true;setOfferBusy(true);setOfferFeedback('');try{const r=await jiogharMobileApi.submitOffer({listingId:item.listingId,amountPaise:offerPaise,expiresAtUtc:new Date(expiry+'T23:59:59+05:30').toISOString(),nonFinalTermsAcknowledged:conditional});const actual=(await jiogharMobileApi.myOffers()).find(o=>o.id===r.id&&o.listingId===item.listingId&&o.amountPaise===offerPaise);setOfferFeedback(actual?'Offer recorded: '+actual.status:'Offer not confirmed. Check My offers before retrying.');}catch{setOfferFeedback('Offer could not be confirmed. Check My offers before retrying.');}finally{setOfferLocked(true);setOfferBusy(false);offerGuard.current=false;}}
 return <ScrollView style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
 {validId&&search.isPending?<Loading/>:search.isError?<Failure message="Could not load this home." retry={()=>void search.refetch()}/>:!item?<Panel><Heading>{uiText("property.unavailable")}</Heading><Copy>{msg("property.publicUnavailable")}</Copy><Action label={msg("nav.discoverHomes")} onPress={()=>router.replace('/(tabs)' as Href)}/></Panel>:<>
 <Panel style={{borderTopWidth:4,borderTopColor:"#136b60"}}><Text style={s.status}>{uiStatus(item.transactionType)} · {uiStatus(item.status)}</Text><Heading>{item.headline}</Heading><Copy>{item.locality} · {item.pincode}</Copy><Text style={[s.price,{fontSize:31,letterSpacing:-.9}]}>{money(item.askingAmountPaise)}{item.transactionType==="Rent"?msg("property.month"):""}</Text><Copy>{uiText("property.asking")}</Copy><Copy>{item.category} · {item.areaValue} {item.areaUnit} · {item.areaBasis}</Copy>{saved.userId?<Action label={saved.has(item.listingId)?msg("property.savedRemove"):uiText("property.saveHome")} secondary disabled={!saved.ready} onPress={()=>saved.toggle(item.listingId)}/>:<Action label={uiText("property.signSave")} secondary onPress={()=>requestActivitySignIn('property',{id,mode,locality,pincode})}/>}
 {saved.error?<Failure message="Saved homes could not be confirmed." retry={saved.refresh}/>:null}<Copy>Publication does not certify legal title or guarantee availability. Private unit details and evidence are not displayed.</Copy></Panel>
 {publicLink ? <Panel>
   <Action label={uiText("property.share")} secondary onPress={() => void shareProperty()}/>
   {manualShareId === item.listingId ? <Text selectable accessibilityLabel={uiText("property.link")}>{publicLink}</Text> : null}
 </Panel> : null}
 <PublicGallery key={item.listingId} listingId={item.listingId}/>
 <KnownCosts key={item.listingId} listingId={item.listingId} transactionType={item.transactionType}/>
 {session.user?.roles.includes('BuyerTenant') ? <>
   {session.user.roles.includes('BuyerTenant')?<VisitActions key={item.listingId} listingId={item.listingId} propertyId={item.propertyId}/>:null}
   <Panel>
     <Heading>{uiText("property.offer")}</Heading>
     <Copy>Send a non-final price and validity to the owner. Optional notes, funding and intended dates are for your own preparation only.</Copy>
     <Text style={s.label}>Proposed {item.transactionType === 'Rent' ? 'monthly rent' : 'price'} (INR)</Text>
     <TextInput style={s.input} accessibilityLabel={msg("property.proposedAmount")} keyboardType="decimal-pad" value={offer} onChangeText={setOffer}/>
     {offer && offerPaise === null
       ? <Text style={s.error} accessibilityRole="alert">{msg("property.amountValidation")}</Text> : null}
     <Text style={s.label}>{msg("property.expiryDate")}</Text>
     <TextInput style={s.input} accessibilityLabel={msg("property.offerValidity")} placeholder="YYYY-MM-DD" value={expiry} onChangeText={setExpiry}/>
     <Text style={s.label}>Intended {item.transactionType === 'Rent' ? 'move-in' : 'completion'} date (optional)</Text>
     <TextInput style={s.input} accessibilityLabel={msg("property.intendedDate")} placeholder="YYYY-MM-DD" value={intendedDate} onChangeText={setIntendedDate}/>
     {datesInvalid ? <Text style={s.error} accessibilityRole="alert">{msg("property.dateValidation")}</Text> : null}
     <Text style={s.label}>{uiText("property.funding")}</Text>
     <View style={s.row}>{fundingOptions.map(option =>
       <Action key={option} label={feedbackLabel(option)} secondary={funding !== option} onPress={() => setFunding(option)}/>
     )}</View>
     <Text style={s.label}>{uiText("property.offerTerms")}</Text>
     <TextInput style={[s.input,{minHeight:90,textAlignVertical:'top'}]} accessibilityLabel="Proposed terms"
       multiline maxLength={500} value={terms} onChangeText={setTerms}/>
     <View style={s.row}>
       <Switch accessibilityLabel="I acknowledge this is non-final and does not itself transfer property" value={conditional} onValueChange={setConditional}/>
       <Copy>I acknowledge this is non-final and does not itself transfer property.</Copy>
     </View>
     {offerReady ? <Copy>Review: {money(offerPaise)} through {expiry} IST.</Copy> : null}
     {session.user.roles.includes('BuyerTenant')?<Action label={offerBusy?'Sending...':msg("property.submitOffer")} disabled={!offerReady||offerBusy||offerLocked} onPress={()=>void sendOffer()}/>:null}
     {offerFeedback?<Text accessibilityLiveRegion="polite" style={s.status}>{feedbackLabel(offerFeedback)}</Text>:null}<Action label={uiText("transaction.offers")} secondary onPress={()=>router.push('/offers' as Href)}/>
   </Panel>
 </> : null}
 <Panel><Heading>{msg("property.enquiryHeading")}</Heading><Copy>{msg("property.enquiryHelp")}</Copy>
 {session.user?<><TextInput style={s.input} value={timeline} onChangeText={setTimeline} accessibilityLabel="Intended timeline" placeholder={msg("property.timelineHint")}/><Action label={busy?'Sending…':uiText("property.sendEnquiry")} onPress={()=>void enquire()} disabled={!timeline.trim()||busy}/></>:<Action label={uiText("property.signEnquiry")} onPress={()=>requestActivitySignIn('property',{id,mode,locality,pincode})}/>}
 {status?<Text style={s.status} accessibilityLiveRegion="polite">{feedbackLabel(status)}</Text>:null}{error?<Text style={s.error} accessibilityRole="alert">{feedbackLabel(error)}</Text>:null}</Panel></>}
 </ScrollView>
}




function KnownCosts({listingId,transactionType}:{listingId:string;transactionType:string}){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const [requested,setRequested]=useState(false);
 const q=useQuery({queryKey:['public-compare',[listingId]],queryFn:async()=>{const rows=await jiogharMobileApi.compareListings([listingId]);if(!validComparison(rows,[listingId])||rows.length!==1)throw Error('Current property detail unavailable');return rows;},enabled:requested,retry:false,staleTime:0});
 const c=q.data?.[0];
 const check=()=>{if(!requested)setRequested(true);else void q.refetch();};
 return <Panel><Heading>{uiText("property.costs")}</Heading><Copy>{msg("property.costIntro")}</Copy><Action label={q.isFetching?uiText("common.checking"):uiText("property.costCheck")} disabled={q.isFetching} secondary onPress={check}/>{requested&&q.isFetching?<Loading/>:requested&&q.isError?<Failure message="Current published cost details unavailable." retry={()=>void q.refetch()}/>:requested&&c?<><Copy>{c.transactionType==='Rent'?msg("owner.monthlyRent"):msg("owner.salePrice")}</Copy><Text style={s.price}>{money(c.askingAmountPaise)}</Text>{c.transactionType==='Rent'?<Copy>Security deposit: {c.securityDepositPaise===null?msg("common.notReported"):money(c.securityDepositPaise)}</Copy>:null}<Copy>Monthly maintenance: {c.monthlyMaintenancePaise===null?msg("common.notReported"):money(c.monthlyMaintenancePaise)}</Copy><Copy>Company service fees: quote required</Copy><Copy>{c.transactionType==='Rent'?'Estimated move-in total':'Estimated acquisition total'}: not yet available</Copy><Copy>Missing amounts and whether maintenance is included are not confirmed. No total or invoice has been calculated.</Copy></>:null}{transactionType==='Sale'?<Action label={msg("transaction.estimateLoan")} secondary onPress={()=>router.push('/loan-eligibility' as Href)}/>:null}</Panel>;
}