import {useI18n} from '../../shared/ui/locale';
import {OfferActions} from './OfferActions';
import {VisitActions} from './VisitActions';
import React,{useState} from 'react';
import {FlatList,ScrollView,Text,View} from 'react-native';
import {Stack,router,Href,useLocalSearchParams} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi} from '../../shared/api/jiogharApi';
import {useMobileSession} from '../../shared/auth/mobileAuth';
import {Action,baseStyles as s,Copy,Failure,FilterChip,Heading,ist,Loading,money,Panel} from '../../shared/ui/components';
import {filterVisits,ownRecord,visitFilters,VisitFilter,visitGuidance} from './records';
import {requestActivitySignIn} from '../../shared/auth/activityNavigation';
import {Activity} from '../../shared/auth/activity';
const support=()=>router.push('/support' as Href);
function Guest({activity,recordId}:{activity:Activity;recordId?:string}){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();
return <Panel><Heading>{msg("common.signInContinue")}</Heading><Copy>This record belongs to an authenticated account.</Copy><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn(activity,{id:recordId})}/></Panel>;}
function useRows<T>(name:string,fetcher:()=>Promise<T[]>){
 const session=useMobileSession();const id=session.user?.userId;const query=useQuery({queryKey:[name,id],queryFn:fetcher,enabled:!!id,retry:false,staleTime:15000,gcTime:0});return {id,query};
}
export function VisitsList(){
 const {t:msg,status:uiStatus}=useI18n();

 const {id,query}=useRows('private-visits',jiogharMobileApi.myVisits);const [filter,setFilter]=useState<VisitFilter>('All');
 if(!id)return <View style={s.content}><Stack.Screen options={{title:msg("nav.myVisits")}}/><Guest activity="visits"/></View>;
 return <><Stack.Screen options={{title:msg("nav.myVisits")}}/><FlatList style={s.scroll} contentContainerStyle={s.content} data={query.isError?[]:filterVisits(query.data??[],filter)} keyExtractor={v=>v.id}
 refreshing={query.isFetching&&!query.isPending} onRefresh={()=>void query.refetch()}
 ListHeaderComponent={<View style={{gap:10}}><Text style={s.title}>{msg("nav.myVisits")}</Text><Copy>Track your requested and confirmed visits.</Copy><View style={s.row}>{visitFilters.map(f=><FilterChip key={f} label={f} selected={filter===f} onPress={()=>setFilter(f)}/>)}</View></View>}
 ListEmptyComponent={query.isPending?<Loading/>:query.isError?<Failure message="Visit history could not be retrieved." retry={()=>void query.refetch()}/>:<Panel><Heading>{filter==='All'?'No visits recorded':'No matching visits'}</Heading>{filter==='All'?<Action label={msg("nav.discoverHomes")} onPress={()=>router.push('/(tabs)' as Href)}/>:<Action label="Show all" secondary onPress={()=>setFilter('All')}/>}</Panel>}
 renderItem={({item:v})=><Panel><Text style={s.status}>{uiStatus(v.status)}</Text><Heading>{ist(v.slotStartUtc)}</Heading><Copy>Until {ist(v.slotEndUtc)}</Copy><Action label="View visit" onPress={()=>router.push({pathname:'/visits/[id]',params:{id:v.id}} as Href)}/></Panel>}/></>;
}
export function VisitDetails(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const {id:routeId}=useLocalSearchParams<{id:string}>();const {id,query}=useRows('private-visits',jiogharMobileApi.myVisits);const v=ownRecord(query.data,routeId);
 return <ScrollView style={s.scroll} contentContainerStyle={s.content}><Stack.Screen options={{title:'Visit details'}}/>{!id?<Guest activity="visit" recordId={routeId}/>:query.isPending?<Loading/>:query.isError?<Failure message="Visit could not be retrieved." retry={()=>void query.refetch()}/>:!v?<Panel><Heading>Visit unavailable</Heading><Copy>This visit was not returned for your account.</Copy><Action label={msg("nav.myVisits")} onPress={()=>router.replace('/visits' as Href)}/></Panel>:<><Panel><Text style={s.status}>{uiStatus(v.status)}</Text><Heading>{ist(v.slotStartUtc)}</Heading><Copy>Until {ist(v.slotEndUtc)}</Copy><Copy>{visitGuidance(v.status)}</Copy><Copy>Visit reference: {v.id}</Copy><Action label={msg("nav.viewProperty")} secondary onPress={()=>router.push({pathname:'/property/[id]',params:{id:v.listingId}} as Href)}/><Action label={msg("common.refreshStatus")} secondary disabled={query.isFetching} onPress={()=>void query.refetch()}/></Panel> {['Requested','AwaitingOwner','Confirmed'].includes(v.status)?<VisitActions key={v.id+v.slotStartUtc+v.status} listingId={v.listingId} visit={v} onChanged={()=>void query.refetch()}/>:null}<Panel><Heading>Visit assistance</Heading><Copy>Use the visit controls above for changes. Outcome feedback can be raised with the coordination service. If you need help or dispute the recorded outcome, contact support with the visit reference.</Copy><Action label={uiText("transaction.support")} onPress={support}/></Panel></>}</ScrollView>;
}
export function OffersList() {
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const { id, query } = useRows('private-offers', jiogharMobileApi.myOffers);
 if (!id) return <View style={s.content}><Stack.Screen options={{title:uiText("transaction.offers")}}/><Guest activity="offers"/></View>;

 return <>
   <Stack.Screen options={{title:uiText("transaction.offers")}}/>
   <FlatList
     style={s.scroll}
     contentContainerStyle={s.content}
     data={query.isError ? [] : query.data ?? []}
     keyExtractor={offer => offer.id}
     refreshing={query.isFetching && !query.isPending}
     onRefresh={() => void query.refetch()}
     ListHeaderComponent={<Copy>Latest revisions of offers you made or received on your properties.</Copy>}
     ListEmptyComponent={query.isPending ? <Loading/> : query.isError
       ? <Failure message="Could not load offers." retry={() => void query.refetch()}/>
       : <Panel><Copy>No offers recorded for this account.</Copy></Panel>}
     renderItem={({item: offer}) => <Panel>
       <Text style={s.status}>{uiStatus(offer.status)}</Text>
       <Heading>{money(offer.amountPaise)}</Heading>
       <Copy>Revision {offer.revisionNumber} · Expires {ist(offer.expiresAtUtc)}</Copy>
       <Copy>Offer reference {offer.id}</Copy><OfferActions offer={offer} refresh={()=>void query.refetch()}/>
       <Action label={msg("nav.viewProperty")} secondary onPress={() => router.push({
         pathname:'/property/[id]', params:{id:offer.listingId}
       } as Href)}/>
     </Panel>}
   />
 </>;
}
export function InvoicesList(){
 const {t:msg,status:uiStatus}=useI18n();

 const {id,query}=useRows('private-invoices',jiogharMobileApi.myInvoices);
 if(!id)return <View style={s.content}><Stack.Screen options={{title:'Service invoices'}}/><Guest activity="invoices"/></View>;
 return <><Stack.Screen options={{title:'Service invoices'}}/><FlatList style={s.scroll} contentContainerStyle={s.content} data={query.isError?[]:query.data??[]} keyExtractor={i=>i.id}
 refreshing={query.isFetching&&!query.isPending} onRefresh={()=>void query.refetch()}
 ListHeaderComponent={<View style={{gap:8}}><Text style={s.title}>Service invoices</Text><Copy>Company service fees only. Property consideration and deposits are separate.</Copy></View>}
 ListEmptyComponent={query.isPending?<Loading/>:query.isError?<Failure message="Invoices could not be retrieved." retry={()=>void query.refetch()}/>:<Panel><Copy>No service invoices recorded.</Copy></Panel>}
 renderItem={({item:i})=><Panel><Text style={s.status}>{uiStatus(i.status)}</Text><Heading>{i.invoiceNumber}</Heading><Text style={s.price}>{money(i.totalAmountPaise)}</Text><Copy>Issued {ist(i.issuedAtUtc)}</Copy><Action label="View invoice" onPress={()=>router.push({pathname:'/service-invoices/[id]',params:{id:i.id}} as Href)}/></Panel>}/></>;
}
export function InvoiceDetails(){
 const {t:msg,status:uiStatus}=useI18n();

 const {id:routeId}=useLocalSearchParams<{id:string}>();const {id,query}=useRows('private-invoices',jiogharMobileApi.myInvoices);const i=ownRecord(query.data,routeId);
 return <ScrollView style={s.scroll} contentContainerStyle={s.content}><Stack.Screen options={{title:'Service invoice'}}/>{!id?<Guest activity="invoice" recordId={routeId}/>:query.isPending?<Loading/>:query.isError?<Failure message="Invoice could not be retrieved." retry={()=>void query.refetch()}/>:!i?<Panel><Heading>{msg("transaction.invoiceUnavailable")}</Heading><Copy>This invoice was not returned for your account.</Copy><Action label="My invoices" onPress={()=>router.replace('/service-invoices' as Href)}/></Panel>:<><Panel><Text style={s.status}>{uiStatus(i.status)}</Text><Heading>{i.invoiceNumber}</Heading><Text style={s.price}>{money(i.totalAmountPaise)}</Text><Copy>Issued {ist(i.issuedAtUtc)}</Copy><Copy>Reference: {i.id}</Copy><Copy>Company service fees only. Property price, rent and deposit are not collected here.</Copy><Action label={msg("common.refreshStatus")} secondary disabled={query.isFetching} onPress={()=>void query.refetch()}/></Panel><Panel><Heading>Payment and receipts</Heading><Copy>Check captured payment records directly from the server.</Copy><Action label="Check payment and receipt" onPress={()=>router.push(('/payment-status/'+encodeURIComponent(i.id)) as Href)}/><Action label="View associated deal" secondary onPress={()=>router.push({pathname:'/deals/[id]',params:{id:i.dealId}} as Href)}/><Action label={msg("transaction.getBillingHelp")} onPress={support}/></Panel></>}</ScrollView>;
}
export function OwnerRecord(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const { id: routeId } = useLocalSearchParams<{ id: string }>();
 const { id, query } = useRows('private-owner-listings', jiogharMobileApi.myListings);
 const l = query.isError ? undefined : ownRecord(query.data, routeId);
 const draft = useQuery({
   queryKey: ['private-owner-draft-progress', id, l?.id, l?.propertyId],
   enabled: !!id && !!l,
   queryFn: () => l ? jiogharMobileApi.ownerDraftProgress(l) : Promise.resolve(null),
   retry: false,
   gcTime: 0
 });
 return <ScrollView style={s.scroll} contentContainerStyle={s.content}><Stack.Screen options={{title:'My listing record'}}/>{!id?<Guest activity="ownerRecord" recordId={routeId}/>:query.isPending?<Loading/>:query.isError?<Failure message="Listing record could not be retrieved." retry={()=>void query.refetch()}/>:!l?<Panel><Heading>Listing unavailable</Heading><Copy>This record was not returned for your account.</Copy><Action label={uiText("nav.myHomes")} onPress={()=>router.replace('/(tabs)/owner' as Href)}/></Panel>:<><Panel><Text style={s.status}>{uiStatus(l.status)}</Text><Heading>{l.headline}</Heading><Copy>{l.buildingOrSocietyName}, {l.locality} {l.pincode}</Copy><Text style={s.price}>{money(l.askingAmountPaise)}</Text><Copy>{uiStatus(l.transactionType)} | Revision {l.version}</Copy><Copy>Current revision owner approval: {l.ownerApprovedCurrentRevision?'Recorded':'Not recorded'}</Copy><Copy>Listing reference: {l.id}</Copy><Action label="Refresh record" secondary disabled={query.isFetching || draft.isFetching} onPress={() => {
   void query.refetch().then(result => {
     if (ownRecord(result.data, routeId) && !result.isError) void draft.refetch();
   });
 }}/></Panel><Panel><Heading>Saved draft progress</Heading>{['Draft','ChangesRequested','Paused'].includes(l.status)?<Action label={msg("owner.resume")} onPress={()=>router.push(('/resume-draft/'+encodeURIComponent(l.id)) as Href)}/>:null}
 {draft.isPending ? <Loading/> : draft.isError
   ? <Failure message="Could not load draft progress." retry={() => void draft.refetch()}/>
   : draft.data
     ? <><Copy>Saved wizard step {draft.data.draftStep} of 10</Copy><Copy>Area: {draft.data.areaValue} {draft.data.areaUnit} ({draft.data.areaBasis})</Copy></>
     : <Copy>Saved wizard step is unavailable.</Copy>}
 <Action label={msg("insights.title")} secondary onPress={()=>router.push(("/owner-insights/"+encodeURIComponent(l.id)) as Href)}/><Action label="Preview and changes" secondary onPress={()=>router.push(('/listing-history/'+encodeURIComponent(l.id)) as Href)}/><Action label={msg("transaction.propertyVisits")} secondary onPress={()=>router.push(('/owner-visits/'+encodeURIComponent(l.id)) as Href)}/><Action label={msg("common.viewChecklist")} secondary onPress={()=>router.push(('/listing-documents/'+encodeURIComponent(l.id)) as Href)}/><Copy>Server-revision conflict protection applies to saved headline and price edits.</Copy><Action label="Get help with this listing" onPress={support}/></Panel></>}</ScrollView>;
}






