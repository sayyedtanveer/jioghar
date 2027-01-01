import React,{useRef,useState} from 'react';
import {FlatList,View,TextInput,Text,Switch} from 'react-native';
import {Stack,router,Href} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {useMobileSession} from '../../shared/auth/mobileAuth';
import {requestActivitySignIn} from '../../shared/auth/activityNavigation';
import {useI18n} from '../../shared/ui/locale';
import {Action,Copy,Heading,Hero,Panel,Loading,Failure,FilterChip,baseStyles as s,money} from '../../shared/ui/components';
import {jiogharMobileApi,ApiError} from '../../shared/api/jiogharApi';
import {activeIntake,activeSourcing,activeDuplicate,confirmsSourcing,createSourcingPayload,ownerIntakes,sourcingCases,SourcingRequest,SourcingView,OwnerIntakeView} from '../../shared/api/customer-acquisition';
import {OwnerAssistanceForm} from './OwnerAssistanceForm';
import {exactPricePaise} from '../discovery/discoveryRefinements';

const date=(value:string)=>new Date(value).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'});
const unknownOutcome=(e:unknown)=>!(e instanceof ApiError)||e.status>=500||[408,409].includes(e.status);
export function CustomerAcquisition({owner}:{owner:boolean}){
 const session=useMobileSession();const {label,t}=useI18n();
 const title=label(owner?'My assisted listings':'My home sourcing requests');
 if(!session.user)return <View style={s.content}><Stack.Screen options={{title}}/><Hero title={title}/><Action label={t('nav.signIn')} onPress={()=>requestActivitySignIn(owner?'ownerIntakes':'sourcing')}/></View>;
 return owner?<OwnerIntakeList key={session.user.userId} actor={session.user.userId} canRequest={session.user.roles.includes('Owner')}/>:<SourcingPanel key={session.user.userId} actor={session.user.userId} canRequest={session.user.roles.includes('BuyerTenant')}/>;
}
function OwnerIntakeList({actor,canRequest}:{actor:string;canRequest:boolean}){
 const {label,t,status}=useI18n();
 const rows=useQuery({queryKey:['private-owner-intakes',actor],queryFn:async()=>{const parsed=ownerIntakes(await jiogharMobileApi.myOwnerIntakes(),actor);if(!parsed)throw Error('Unverified owner intake records');return parsed;},gcTime:0,retry:false});
 const owned=useQuery({queryKey:['private-owner-intake-listings',actor],queryFn:jiogharMobileApi.myListings,gcTime:0,retry:false});
 const title=label('My assisted listings');
 return <><Stack.Screen options={{title}}/><FlatList style={s.scroll} contentContainerStyle={s.content} data={rows.data??[]} keyExtractor={r=>r.id} refreshing={rows.isFetching&&!rows.isPending} onRefresh={()=>{void rows.refetch();void owned.refetch();}}
 ListHeaderComponent={<><Hero title={title} description={label('Track recorded owner assistance and appointments.')}/>{canRequest?<OwnerAssistanceForm actor={actor} changed={()=>{void rows.refetch();void owned.refetch();}}/>:null}{rows.isPending?<Loading/>:rows.isError?<Failure message={label('Could not load your requests. Refresh to retry.')} retry={()=>void rows.refetch()}/>:<Heading>{label('Recorded requests')}</Heading>}</>}
 ListEmptyComponent={rows.isSuccess?<Panel><Copy>{label('No recorded requests.')}</Copy></Panel>:undefined}
 renderItem={({item:r}: {item:OwnerIntakeView})=><Panel><Heading>{r.locality} · {r.configuration}</Heading><Copy>{status(r.status)} · {status(r.transactionIntent)}</Copy><Copy>{r.pincode} · {money(r.amountPaise)}</Copy>{r.followUpAtUtc&&activeIntake(r.status)?<Copy>{label(r.status==='AssistanceScheduled'?'Recorded appointment (IST)':'Recorded follow-up (IST)')}: {date(r.followUpAtUtc)}</Copy>:null}{r.listingId&&owned.data?.some(x=>x.id===r.listingId)?<Action secondary label={label('View linked property')} onPress={()=>router.push({pathname:'/owner-record/[id]',params:{id:r.listingId!}} as Href)}/>:null}<Copy>{r.id}</Copy></Panel>}
 ListFooterComponent={<Panel><Copy>{t('intake.cancelHelp')}</Copy><Action secondary label={t('transaction.support')} onPress={()=>router.push('/support' as Href)}/></Panel>}/></>;
}
function SourcingPanel({actor,canRequest}:{actor:string;canRequest:boolean}){
 const {label,t,status}=useI18n();
 const rows=useQuery({queryKey:['private-sourcing-cases',actor],queryFn:async()=>{const parsed=sourcingCases(await jiogharMobileApi.mySourcingCases(),actor);if(!parsed)throw Error('Unverified sourcing records');return parsed;},gcTime:0,retry:false});
 const [intent,setIntent]=useState<'Sale'|'Rent'>('Sale'),[locality,setLocality]=useState(''),[budget,setBudget]=useState(''),[bhk,setBhk]=useState(0),[timing,setTiming]=useState('Immediate'),[consent,setConsent]=useState(false);
 const [busy,setBusy]=useState(false),[uncertain,setUncertain]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState(''),[selected,setSelected]=useState(''),[reason,setReason]=useState('');
 const lock=useRef(false),pending=useRef<{id:string;payload?:SourcingRequest;withdraw?:true}|null>(null);
 const payload=createSourcingPayload(intent,locality,exactPricePaise(budget),bhk,timing,consent);
 const duplicate=!!payload&&activeDuplicate(rows.data??[],payload);
 async function refresh(){const fresh=await rows.refetch();const p=pending.current;if(fresh.isSuccess&&p&&(p.withdraw?fresh.data?.some(r=>r.id===p.id&&r.status==='Withdrawn'):p.payload&&confirmsSourcing(fresh.data??[],p.id,p.payload))){pending.current=null;setUncertain(false);setMessage(p.withdraw?'Withdrawal confirmed by server.':'Sourcing request recorded and confirmed.');setSelected('');setReason('');setConsent(false);setError('');}}
 function start(){lock.current=true;setBusy(true);setError('');setMessage('');}
 function failed(e:unknown){const uncertain=unknownOutcome(e);setUncertain(uncertain);setError(uncertain?'The outcome is unconfirmed. Refresh your records before attempting another request.':'Request was not accepted. Review your details and retry.');}
 async function create(){if(lock.current||uncertain||!payload||!canRequest||!rows.isSuccess||duplicate)return;start();try{const fresh=await rows.refetch();if(!fresh.isSuccess||!fresh.data)throw Error('Unverified records');if(activeDuplicate(fresh.data,payload)){setMessage('A matching active request already exists. Review your requests below.');return;}const key=actor+':sourcing:'+Date.now()+':'+Math.random().toString(36).slice(2);const raw=await jiogharMobileApi.createSourcingCase(payload,key);const data=sourcingCases([raw],actor);if(data?.length)pending.current={id:data[0]!.id,payload};setUncertain(true);await refresh();}catch(e){failed(e);}finally{lock.current=false;setBusy(false);}}
 async function withdraw(id:string){if(lock.current||uncertain||id!==selected||!rows.data?.some(r=>r.id===id&&activeSourcing(r.status)))return;start();try{const fresh=await rows.refetch();if(!fresh.isSuccess||!fresh.data?.some(r=>r.id===id&&activeSourcing(r.status)))throw Error('Stale case');await jiogharMobileApi.withdrawSourcingCase(id,reason.trim()||'Customer requested withdrawal');pending.current={id,withdraw:true};setUncertain(true);await refresh();}catch(e){failed(e);}finally{lock.current=false;setBusy(false);}}
 const title=label('My home sourcing requests'),disabled=busy||uncertain;
 return <><Stack.Screen options={{title}}/><FlatList style={s.scroll} contentContainerStyle={s.content} data={rows.data??[]} keyExtractor={r=>r.id} refreshing={rows.isFetching&&!rows.isPending} onRefresh={()=>void refresh()} keyboardShouldPersistTaps="handled"
 ListHeaderComponent={<><Hero title={title} description={label('Ask JioGhar to source homes, separately from your saved preferences.')}/>{rows.isPending?<Loading/>:rows.isError?<Failure message={label('Could not load your requests. Refresh to retry.')} retry={()=>void refresh()}/>:null}
 {rows.isSuccess&&canRequest?<Panel><Heading>{label('Request home sourcing')}</Heading><Copy>{label('This sends a request to JioGhar staff; it does not reserve a property or create an offer.')}</Copy>
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{(['Sale','Rent'] as const).map(x=><FilterChip key={x} label={t(x==='Rent'?'home.rent':'home.buy')} selected={intent===x} onPress={()=>{if(!disabled)setIntent(x);}}/>)}</View>
 <Copy>{t('preferences.locality')}</Copy><TextInput style={s.input} accessibilityLabel={t('preferences.locality')} value={locality} onChangeText={setLocality} maxLength={120} editable={!disabled}/>
 <Copy>{label(intent==='Rent'?'Maximum monthly rent (₹)':'Maximum purchase budget (₹)')}</Copy><TextInput style={s.input} accessibilityLabel={label(intent==='Rent'?'Maximum monthly rent (₹)':'Maximum purchase budget (₹)')} keyboardType="decimal-pad" value={budget} onChangeText={setBudget} editable={!disabled}/>
 <Copy>{t('preferences.bedrooms')}</Copy><View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>{[0,1,2,3,4,5,6].map(n=><FilterChip key={n} label={n?String(n):t('common.any')} selected={bhk===n} onPress={()=>{if(!disabled)setBhk(n);}}/>)}</View>
 <Copy>{label('Desired timing')}</Copy><View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>{['Immediate','Within30Days','Within90Days','Flexible'].map(x=><FilterChip key={x} label={status(x)} selected={timing===x} onPress={()=>{if(!disabled)setTiming(x);}}/>)}</View>
 <View style={{flexDirection:'row',gap:12,alignItems:'center'}}><Switch value={consent} disabled={disabled} onValueChange={setConsent} accessibilityLabel={label('I consent to JioGhar using these requirements to find homes and contact me in the app.')}/><View style={{flex:1}}><Copy>{label('I consent to JioGhar using these requirements to find homes and contact me in the app.')}</Copy></View></View>
 <Action disabled={disabled||!payload||duplicate} label={busy?t('common.saving'):label('Request home sourcing')} onPress={()=>void create()}/>{duplicate?<Copy>{label('A matching active request already exists. Review your requests below.')}</Copy>:null}</Panel>:rows.isSuccess?<Copy>{label('Home sourcing requires a buyer or tenant account.')}</Copy>:null}
 {message?<Copy>{label(message)}</Copy>:null}{error?<Text accessibilityRole="alert" style={{color:'#a13c31'}}>{label(error)}</Text>:null}{uncertain?<Copy>{label('The outcome is unconfirmed. Refresh your records before attempting another request.')}</Copy>:null}<Heading>{label('Recorded requests')}</Heading></>}
 ListEmptyComponent={rows.isSuccess?<Panel><Copy>{label('No recorded requests.')}</Copy></Panel>:undefined}
 renderItem={({item:r}: {item:SourcingView})=><Panel><Heading>{r.localities.join(', ')} · {r.configuration}</Heading><Copy>{status(r.status)} · {status(r.transactionIntent)} · {money(r.maxBudgetPaise)}</Copy><Copy>{label('Desired timing')}: {status(r.desiredTiming)}</Copy>{r.followUpAtUtc&&activeSourcing(r.status)?<Copy>{label('Recorded follow-up (IST)')}: {date(r.followUpAtUtc)}</Copy>:null}{r.linkedListingIds.length?<><Copy>{label('Staff-linked property references')}</Copy>{r.linkedListingIds.map(id=><Action secondary key={id} label={label('View linked property')+' · '+id.slice(0,8)} onPress={()=>router.push({pathname:'/property/[id]',params:{id}} as Href)}/>) }<Copy>{label('Availability is checked on the property page.')}</Copy></>:null}<Copy>{r.id}</Copy>
 {activeSourcing(r.status)?<Action secondary disabled={disabled} label={label('Withdraw request')} onPress={()=>{setSelected(r.id);setReason('');}}/>:null}
 {selected===r.id&&activeSourcing(r.status)?<><Copy>{label('Withdraw this sourcing request? Your saved preferences and other activity remain unchanged.')}</Copy><TextInput style={s.input} multiline maxLength={300} value={reason} onChangeText={setReason} accessibilityLabel={label('Reason (optional)')} editable={!disabled}/><Action secondary disabled={busy} label={t('common.cancel')} onPress={()=>setSelected('')}/><Action disabled={disabled} label={label('Confirm withdrawal')} onPress={()=>void withdraw(r.id)}/></>:null}</Panel>}/></>;
}
