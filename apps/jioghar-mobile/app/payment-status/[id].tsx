import {useI18n} from '../../src/shared/ui/locale';
import React from 'react';
import {ScrollView,Text,View} from 'react-native';
import {Stack,router,Href,useLocalSearchParams} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi} from '../../src/shared/api/jiogharApi';
import {useMobileSession} from '../../src/shared/auth/mobileAuth';
import {requestActivitySignIn} from '../../src/shared/auth/activityNavigation';
import {Action,baseStyles as s,Copy,Failure,Heading,Loading,money,ist,Panel} from '../../src/shared/ui/components';
export default function PaymentStatus(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();
const {id}=useLocalSearchParams<{id:string}>();const user=useMobileSession().user;const staff=user?.roles.some(r=>['Administrator','FinanceUser'].includes(r))??false;
const list=useQuery({queryKey:['private-invoices',user?.userId],queryFn:jiogharMobileApi.myInvoices,enabled:!!user&&!staff,retry:false,gcTime:0});
const allowed=!!user&&!staff&&!list.isError&&Array.isArray(list.data)&&list.data.some(i=>i.id===id);
const query=useQuery({queryKey:['private-invoice-receipt',user?.userId,id],queryFn:()=>jiogharMobileApi.invoiceReceipt(id),enabled:allowed,retry:false,gcTime:0});
const r=query.data;const valid=allowed&&!query.isError&&r?.id===id&&!!r.invoiceNumber&&!!r.status&&Number.isSafeInteger(r.totalAmountPaise)&&r.totalAmountPaise>=0&&Number.isSafeInteger(r.capturedPaise)&&r.capturedPaise>=0;
return <ScrollView style={s.scroll} contentContainerStyle={s.content}><Stack.Screen options={{title:'Payment status'}}/><Text style={s.title}>Payment status and receipt</Text>
<Copy>Only the backend can confirm payment capture. A payment return is not confirmation.</Copy>
{!user?<Panel><Heading>Sign in to view your invoice</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('paymentStatus',{id})}/></Panel>:staff?<Panel><Heading>Payer access required</Heading></Panel>:list.isPending?<Loading/>:list.isError?<Failure message="Could not confirm account invoices." retry={()=>void list.refetch()}/>:!allowed?<Panel><Heading>{msg("transaction.invoiceUnavailable")}</Heading><Action label="My invoices" onPress={()=>router.replace('/service-invoices' as Href)}/></Panel>:query.isPending?<Loading/>:!valid||!r?<Failure message="Payment record could not be verified." retry={()=>void query.refetch()}/>:<Panel><Text style={s.status}>{uiStatus(r.status)}</Text><Heading>{r.invoiceNumber}</Heading><View style={{backgroundColor:'#e8f3ed',borderRadius:16,padding:14,gap:5}}><Copy>Service invoice total</Copy><Text style={[s.price,{fontSize:30}]}>{money(r.totalAmountPaise)}</Text></View><Copy>Captured payment records: {money(r.capturedPaise)}</Copy><Copy>Invoice issued {ist(r.issuedAtUtc)}</Copy>{r.status==='Paid'&&r.capturedPaise>=r.totalAmountPaise?<View style={{backgroundColor:'#e8f3ed',padding:12,borderRadius:16}}><Text style={s.status}>Server-confirmed paid invoice</Text><Copy>Captured payment records are present. Refunds and official tax receipts are separate.</Copy></View>:<View style={{backgroundColor:'#fff6de',padding:12,borderRadius:16}}><Copy>Full payment is not confirmed. Do not repeat a previous payment until reconciled.</Copy></View>}<Action label="Refresh payment status" disabled={query.isFetching} onPress={()=>void query.refetch()}/></Panel>}
<Panel><Heading>Service fees only</Heading><Copy>Property consideration, rent and deposits are separate. Official tax-receipt and payment initiation require the verified provider workflow.</Copy><Action label={msg("transaction.getBillingHelp")} secondary onPress={()=>router.push('/support' as Href)}/></Panel></ScrollView>;}

