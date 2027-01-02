import {useI18n} from './locale';
import React, { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { JioGharColors as C, JioGharRadii as R, JioGharSpacing as S, JioGharTypography as T, JioGharTouchTarget as touch } from './tokens';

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
const j=StyleSheet.create({group:{gap:8},groupTitle:{fontSize:T.heading,fontWeight:'700',color:C.inkPrimary},menu:{backgroundColor:C.surface,borderWidth:1,borderColor:C.border,borderRadius:R.card,borderCurve:'continuous',overflow:'hidden'},menuRow:{minHeight:touch,paddingHorizontal:S.component,paddingVertical:S.related,flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8},divider:{borderTopWidth:StyleSheet.hairlineWidth,borderColor:C.border},menuLabel:{color:C.inkPrimary,fontSize:T.body,fontWeight:'600',flexShrink:1},chevron:{fontSize:24,lineHeight:24,color:C.primary},hero:{backgroundColor:'#16483f',padding:S.separation,borderRadius:R.hero,borderCurve:'continuous',gap:S.related,borderLeftWidth:4,borderLeftColor:C.brandGold},heroTitle:{fontSize:T.display,fontWeight:'700',color:'white'},heroCopy:{color:'#d8ebe3',fontSize:T.caption,lineHeight:21},chip:{minHeight:touch,borderRadius:R.pill,paddingHorizontal:S.component,paddingVertical:S.related,backgroundColor:'#f0f3ef',justifyContent:'center'},chipSelected:{backgroundColor:'#dcece0',borderWidth:1,borderColor:'#83b7a2'},chipText:{color:C.inkSecondary,fontWeight:'600',fontSize:T.caption},gate:{minWidth:86,minHeight:60,padding:10,borderRadius:16,borderCurve:'continuous',borderWidth:1,borderColor:C.border,backgroundColor:'white',gap:4},gatePassed:{backgroundColor:'#e8f3ed',borderColor:'#83b7a2'},gateBlocked:{backgroundColor:'#fff6de',borderColor:'#dabf7b'},gateSelected:{borderWidth:2,borderColor:C.primary},gateTitle:{fontSize:T.heading,fontWeight:'700',color:C.inkPrimary},gateCopy:{color:C.inkSecondary,fontSize:T.caption}});
export function Loading(){return <Panel><ActivityIndicator color={C.primary}/><Copy>Loading…</Copy></Panel>;}
export function Failure({message,retry}:{message:string;retry:()=>void}){
 const {t:uiText}=useI18n();
return <Panel><Text style={s.error} accessibilityRole="alert">{message}</Text><Action label={uiText("common.retry")} secondary onPress={retry}/></Panel>;}
export const money=(paise:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(paise/100);
export const ist=(utc:string)=>new Date(utc).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})+' IST';
export const baseStyles=StyleSheet.create({
 scroll:{flex:1,backgroundColor:C.canvas}, content:{padding:S.component,paddingBottom:S.section,gap:S.component}, input:{minHeight:touch,borderWidth:1,borderColor:C.controlBorder,borderRadius:R.control,borderCurve:'continuous',paddingHorizontal:S.component,paddingVertical:S.related,fontSize:T.body,color:C.inkPrimary,backgroundColor:C.surface},
 label:{color:C.inkPrimary,fontWeight:'600',fontSize:T.caption}, row:{flexDirection:'row',flexWrap:'wrap',gap:8,alignItems:'center'}, price:{fontSize:T.heading,fontWeight:'700',color:C.inkPrimary}, title:{fontSize:T.display,fontWeight:'700',color:C.inkPrimary}, error:{color:C.errorInk}, status:{fontSize:T.caption,fontWeight:'600',color:C.primary}
});
const s=StyleSheet.create({panel:{backgroundColor:C.surface,borderWidth:1,borderColor:C.border,borderRadius:R.card,borderCurve:'continuous',padding:S.component,gap:S.component},heading:{fontWeight:'700',color:C.inkPrimary,fontSize:T.heading},copy:{color:C.inkSecondary,fontSize:T.caption,lineHeight:21},action:{minHeight:touch,paddingHorizontal:S.component,paddingVertical:S.related,backgroundColor:C.primary,borderRadius:R.control,borderCurve:'continuous',overflow:'hidden',alignItems:'center',justifyContent:'center'},secondary:{backgroundColor:C.softSurface,borderWidth:1,borderColor:C.controlBorder},actionText:{color:'white',fontSize:T.body,fontWeight:'600',textAlign:'center'},disabled:{opacity:.55},error:{color:C.errorInk,fontSize:14}});



