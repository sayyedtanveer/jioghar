import {LanguageSyncState,CatalogueSection,LocalizedCatalogue,catalogueText} from './language-sync';
import {useSyncExternalStore} from 'react';
import * as SecureStore from 'expo-secure-store';
import {DEFAULT_LOCALE,LOCALE_STORAGE_KEY,Locale,normalizeLocale,translate,localizeLabel,localizeStatus,localizeWorkflowFeedback} from './locale-messages';
let locale:Locale=DEFAULT_LOCALE;
let catalogue:LocalizedCatalogue|null=null;export function setLocalizedCatalogue(value:LocalizedCatalogue|null){catalogue=value;notify();}
let changed=false;let revision=0;let syncState:LanguageSyncState='idle';let retrySync:()=>void=()=>{};
let restore:Promise<void>|undefined;
let writes:Promise<void>=Promise.resolve();
const listeners=new Set<()=>void>();
function notify(){listeners.forEach(fn=>fn());}
function publish(value:Locale){if(value!==locale){locale=value;notify();}}
function remember(value:Locale){publish(value);writes=writes.catch(()=>{}).then(()=>SecureStore.setItemAsync(LOCALE_STORAGE_KEY,value)).catch(()=>{});}
export function applyAccountLocale(value:Locale){changed=true;remember(value);}
export function setAccountSyncState(value:LanguageSyncState){if(value!==syncState){syncState=value;notify();}}
export function setAccountSyncRetry(retry:()=>void){retrySync=retry;}
export function restoreLocale():Promise<void>{return restore??=SecureStore.getItemAsync(LOCALE_STORAGE_KEY).then(value=>{if(!changed)publish(normalizeLocale(value));}).catch(()=>{});}
export function setLocale(value:unknown):void{
 changed=true;revision++;remember(normalizeLocale(value));notify();
}
function subscribe(listener:()=>void){listeners.add(listener);return ()=>{listeners.delete(listener);};}
export function useI18n(){const current=useSyncExternalStore(subscribe,()=>locale,()=>DEFAULT_LOCALE);const choiceRevision=useSyncExternalStore(subscribe,()=>revision,()=>0);const accountSyncState=useSyncExternalStore(subscribe,()=>syncState,()=>'idle' as LanguageSyncState);const activeCatalogue=useSyncExternalStore(subscribe,()=>catalogue,()=>null);return {locale:current,choiceRevision,accountSyncState,retryAccountSync:()=>retrySync(),t:(key:string,params:Readonly<Record<string,string|number>>={})=>translate(current,key,params),label:(value:string)=>localizeWorkflowFeedback(current,value),status:(value:unknown)=>localizeStatus(current,value),catalogueLabel:(section:CatalogueSection,key:string,fallback:string)=>catalogueText(activeCatalogue,current,section,key,fallback),setLocale};}
