import {useI18n} from '../src/shared/ui/locale';
import React,{useState} from 'react';
import { ScrollView,Text,TextInput,View } from 'react-native';
import { Action,baseStyles as s,Copy,Heading,Hero,money,Panel } from '../src/shared/ui/components';
import { apiFetch } from '../src/shared/api/jiogharApi';

interface Result {isIndicativeOnly:boolean;disclaimer:string;indicativeMaxLoanPaise:number;estimatedMonthlyEmiPaise:number;tenureMonths:number;assumedAnnualRatePercent:number}
export default function LoanEligibilityScreen(){
 const {t:msg,status:uiStatus}=useI18n();

 const [income,setIncome]=useState('');const [obligations,setObligations]=useState('');const [price,setPrice]=useState('');
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [result,setResult]=useState<Result|null>(null);
 const valid=(value:string,allowZero=false)=>value.trim().length>0&&Number.isFinite(Number(value))&&Number(value)>=(allowZero?0:.01)&&Number(value)<=Number.MAX_SAFE_INTEGER/100;
 async function calculate(){
  if(!valid(income)||!valid(obligations,true)||!valid(price)||busy)return;
  setError('');setResult(null);setBusy(true);
  try{const r=await apiFetch<Result>('/api/v1/loan/eligibility',{method:'POST',body:JSON.stringify({monthlyNetIncomePaise:Math.round(Number(income)*100),existingMonthlyObligationsPaise:Math.round(Number(obligations)*100),propertyPricePaise:Math.round(Number(price)*100)})});if(!r?.isIndicativeOnly||!Number.isSafeInteger(r.indicativeMaxLoanPaise)||r.indicativeMaxLoanPaise<0||!Number.isSafeInteger(r.estimatedMonthlyEmiPaise)||r.estimatedMonthlyEmiPaise<0||!r.disclaimer)throw Error("Unverified estimate");setResult(r);}catch{setError('Estimate unavailable. Check your connection and retry.');}finally{setBusy(false);}
 }
 return <ScrollView style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
 <Hero title={msg("transaction.loanEligibility")} description="Indicative estimate only. JioGhar is not a lender."/><Panel><Heading>{msg("transaction.financialDetails")}</Heading>
 <Text style={s.label}>Monthly net income (₹)</Text><TextInput style={s.input} keyboardType="decimal-pad" editable={!busy} value={income} onChangeText={t=>{setIncome(t);setResult(null);}} accessibilityLabel="Monthly net income"/>
 <Text style={s.label}>Existing monthly obligations (₹)</Text><TextInput style={s.input} keyboardType="decimal-pad" editable={!busy} value={obligations} onChangeText={t=>{setObligations(t);setResult(null);}} accessibilityLabel="Existing monthly obligations"/>
 <Text style={s.label}>Property price (₹)</Text><TextInput style={s.input} keyboardType="decimal-pad" editable={!busy} value={price} onChangeText={t=>{setPrice(t);setResult(null);}} accessibilityLabel="Property price"/>
 <Action label={busy?'Calculating…':msg("transaction.loanEstimate")} disabled={busy||!valid(income)||!valid(obligations,true)||!valid(price)} onPress={()=>void calculate()}/>
 {error?<Text accessibilityRole="alert" style={s.error}>{error}</Text>:null}</Panel>
 {result?<Panel><Text style={s.status}>Indicative only · not a loan sanction</Text><View style={{backgroundColor:'#e8f3ed',padding:14,borderRadius:16,gap:5}}><Copy>{msg("transaction.maxLoan")}</Copy><Text style={s.price}>{money(result.indicativeMaxLoanPaise)}</Text></View><View style={{backgroundColor:'#e8f3ed',padding:14,borderRadius:16,gap:5}}><Copy>{msg("transaction.emi")}</Copy><Text style={s.price}>{money(result.estimatedMonthlyEmiPaise)}</Text></View>{Number.isFinite(result.tenureMonths)&&Number.isFinite(result.assumedAnnualRatePercent)?<Copy>Assumption: {result.tenureMonths} months, {result.assumedAnnualRatePercent}% annual rate</Copy>:null}<Copy>{result.disclaimer}</Copy></Panel>:null}
 </ScrollView>
}

