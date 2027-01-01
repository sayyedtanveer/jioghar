import React,{useState} from 'react';
import {Modal,Pressable,StyleSheet,Text,View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {LOCALES,localeNames} from './locale-messages';
import {useI18n} from './locale';
import {JioGharColors as C} from './tokens';

export function LanguageSelector(){
 const {locale,t,setLocale,accountSyncState,retryAccountSync}=useI18n();const [open,setOpen]=useState(false);const insets=useSafeAreaInsets();
 return <><Pressable accessibilityRole="button" accessibilityLabel={t('common.language')+': '+localeNames[locale]} onPress={()=>setOpen(true)} style={s.trigger}><Text style={s.triggerText}>◎ {localeNames[locale]}{accountSyncState==='failed'?' !':''}</Text></Pressable>
 <Modal visible={open} transparent animationType="slide" onRequestClose={()=>setOpen(false)}><View style={s.overlay}><Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={t('common.cancel')} onPress={()=>setOpen(false)}/><View accessibilityViewIsModal style={[s.sheet,{paddingBottom:Math.max(insets.bottom,16)+12}]}><Text accessibilityRole="header" style={s.title}>{t('common.language')}</Text>{accountSyncState==='failed'&&<Pressable accessibilityRole="button" onPress={retryAccountSync} style={s.option}><Text style={s.label}>{t('locale.syncFailed')} {t('locale.syncRetry')}</Text></Pressable>}{LOCALES.map(value=><Pressable key={value} accessibilityRole="radio" accessibilityLanguage={value} accessibilityState={{checked:locale===value}} onPress={()=>{setLocale(value);setOpen(false);}} style={[s.option,locale===value&&s.active]}><Text style={s.label}>{localeNames[value]}</Text>{locale===value&&<Text style={s.label}>✓</Text>}</Pressable>)}<Pressable accessibilityRole="button" onPress={()=>setOpen(false)} style={s.option}><Text style={s.label}>{t('common.cancel')}</Text></Pressable></View></View></Modal></>;
}
const s=StyleSheet.create({trigger:{minHeight:44,paddingHorizontal:10,justifyContent:'center'},triggerText:{fontSize:13,fontWeight:'600',color:C.primary},overlay:{flex:1,justifyContent:'flex-end',backgroundColor:'#142D3566'},sheet:{backgroundColor:C.surface,padding:20,borderTopLeftRadius:20,borderTopRightRadius:20,gap:10},title:{fontSize:20,fontWeight:'700',color:C.inkPrimary},option:{minHeight:48,padding:12,borderRadius:8,borderWidth:1,borderColor:C.border,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},active:{backgroundColor:C.successSurface,borderColor:C.primary},label:{color:C.inkPrimary,fontSize:16,fontWeight:'600'}});
