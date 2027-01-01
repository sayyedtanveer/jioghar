import {useI18n} from './locale';
import React, { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { JioGharColors as C, JioGharRadii as R } from './tokens';

export function Panel({children,style}:{children:ReactNode;style?:ViewStyle}){return <View style={[s.panel,style]}>{children}</View>;}
export function Heading({children}:{children:ReactNode}){return <Text accessibilityRole="header" style={s.heading}>{children}</Text>;}
export function Copy({children}:{children:ReactNode}){return <Text style={s.copy}>{children}</Text>;}
export function Action({label,onPress,secondary=false,disabled=false}:{label:string;onPress:()=>void;secondary?:boolean;disabled?:boolean}){
 return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress}
 android_ripple={{color:secondary?'#136b6014':'#ffffff22'}} style={({pressed})=>[s.action,secondary&&s.secondary,disabled&&s.disabled,pressed&&!disabled&&{opacity:.88}]}><Text style={[s.actionText,secondary&&{color:C.primary}]}>{label}</Text></Pressable>;
}
export function JourneyGroup({title,items}:{title:string;items:ReadonlyArray<{label:string;onPress:()=>void}>}){
 return <View style={j.group}><Text accessibilityRole="header" style={j.groupTitle}>{title}</Text><View style={j.menu}>{items.map((item,index)=><Pressable key={item.label} accessibilityRole="button" onPress={item.onPress} style={({pressed})=>[j.menuRow,index>0&&j.divider,pressed&&{backgroundColor:'#edf5ef'}]}><Text style={j.menuLabel}>{item.label}</Text><Text importantForAccessibility="no" accessibilityElementsHidden style={j.chevron}>{'›'}</Text></Pressable>)}</View></View>;
}
export function Hero({title,description,children}:{title:string;description?:string;children?:ReactNode}){
 return <View style={j.hero}><Text accessibilityRole="header" style={j.heroTitle}>{title}</Text>{description?<Text style={j.heroCopy}>{description}</Text>:null}{children}</View>;
}
export function FilterChip({label,selected,onPress}:{label:string;selected:boolean;onPress:()=>void}){
 return <Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={onPress} style={({pressed})=>[j.chip,selected&&j.chipSelected,pressed&&{opacity:.8}]}><Text style={[j.chipText,selected&&{color:C.primary}]}>{label}</Text></Pressable>;
}
export function GateTile({gate,state,selected=false,onPress}:{gate:string;state:'Passed'|'Blocked'|'Unavailable';selected?:boolean;onPress:()=>void}){
 return <Pressable accessibilityRole="button" accessibilityLabel={gate+' document gate: '+state} accessibilityState={{selected}} onPress={onPress} style={({pressed})=>[j.gate,state==='Passed'&&j.gatePassed,state==='Blocked'&&j.gateBlocked,selected&&j.gateSelected,pressed&&{opacity:.8}]}><Text style={j.gateTitle}>{gate}</Text><Text style={j.gateCopy}>{state}</Text></Pressable>;
}
const j=StyleSheet.create({group:{gap:8},groupTitle:{fontSize:16,fontWeight:'700',color:C.inkPrimary},menu:{backgroundColor:C.surface,borderWidth:1,borderColor:C.border,borderRadius:R.card,borderCurve:'continuous',overflow:'hidden'},menuRow:{minHeight:48,paddingHorizontal:14,paddingVertical:12,flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8},divider:{borderTopWidth:StyleSheet.hairlineWidth,borderColor:C.border},menuLabel:{color:C.inkPrimary,fontSize:15,fontWeight:'600',flexShrink:1},chevron:{fontSize:24,lineHeight:24,color:C.primary},hero:{backgroundColor:'#16483f',padding:22,borderRadius:R.hero,borderCurve:'continuous',gap:13},heroTitle:{fontSize:27,fontWeight:'700',color:'white'},heroCopy:{color:'#d8ebe3',fontSize:14,lineHeight:21},chip:{minHeight:44,borderRadius:R.pill,paddingHorizontal:12,paddingVertical:10,backgroundColor:'#f0f3ef',justifyContent:'center'},chipSelected:{backgroundColor:'#dcece0',borderWidth:1,borderColor:'#83b7a2'},chipText:{color:C.inkSecondary,fontWeight:'600',fontSize:13},gate:{minWidth:86,minHeight:60,padding:10,borderRadius:16,borderCurve:'continuous',borderWidth:1,borderColor:C.border,backgroundColor:'white',gap:4},gatePassed:{backgroundColor:'#e8f3ed',borderColor:'#83b7a2'},gateBlocked:{backgroundColor:'#fff6de',borderColor:'#dabf7b'},gateSelected:{borderWidth:2,borderColor:C.primary},gateTitle:{fontSize:17,fontWeight:'700',color:C.inkPrimary},gateCopy:{color:C.inkSecondary,fontSize:12}});
export function Loading(){return <Panel><ActivityIndicator color={C.primary}/><Copy>Loading…</Copy></Panel>;}
export function Failure({message,retry}:{message:string;retry:()=>void}){
 const {t:uiText}=useI18n();
return <Panel><Text style={s.error} accessibilityRole="alert">{message}</Text><Action label={uiText("common.retry")} secondary onPress={retry}/></Panel>;}
export const money=(paise:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(paise/100);
export const ist=(utc:string)=>new Date(utc).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})+' IST';
export const baseStyles=StyleSheet.create({
 scroll:{flex:1,backgroundColor:C.canvas}, content:{padding:16,paddingBottom:28,gap:18}, input:{minHeight:46,borderWidth:1,borderColor:'#c4d4ca',borderRadius:R.control,borderCurve:'continuous',paddingHorizontal:14,fontSize:16,color:C.inkPrimary,backgroundColor:'#f8faf7'},
 label:{color:C.inkPrimary,fontWeight:'600'}, row:{flexDirection:'row',flexWrap:'wrap',gap:8,alignItems:'center'}, price:{fontSize:24,fontWeight:'700',color:C.inkPrimary}, title:{fontSize:29,fontWeight:'700',color:C.inkPrimary}, error:{color:C.errorInk}, status:{fontSize:13,fontWeight:'600',color:C.primary}
});
const s=StyleSheet.create({panel:{backgroundColor:C.surface,borderWidth:1,borderColor:C.border,borderRadius:R.card,borderCurve:'continuous',padding:18,gap:13},heading:{fontWeight:'700',color:C.inkPrimary,fontSize:20},copy:{color:C.inkSecondary,fontSize:14,lineHeight:21},action:{minHeight:44,paddingHorizontal:14,paddingVertical:10,backgroundColor:C.primary,borderRadius:R.control,borderCurve:'continuous',overflow:'hidden',alignItems:'center',justifyContent:'center'},secondary:{backgroundColor:'#edf5ef',borderWidth:1,borderColor:'#d8e6dc'},actionText:{color:'white',fontSize:15,fontWeight:'600',textAlign:'center'},disabled:{opacity:.55},error:{color:C.errorInk,fontSize:14}});



