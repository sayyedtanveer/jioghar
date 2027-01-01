import {jiogharMobileApi} from '../api/jiogharApi';
import {Locale} from './locale-messages';
import {AccountLanguageSync,toServerLocale,parseLocalizedCatalogue} from './language-sync';
import {applyAccountLocale,setAccountSyncState,setAccountSyncRetry,setLocalizedCatalogue} from './locale';
const coordinator=new AccountLanguageSync({read:jiogharMobileApi.accountLanguage,write:jiogharMobileApi.updateAccountLanguage},applyAccountLocale,setAccountSyncState);
setAccountSyncRetry(()=>coordinator.retry());
export function observeAccountLocale(userId:string|null,revision:number,locale:Locale){coordinator.observe(userId,revision,locale);}

export function loadLocalizedCatalogue(locale:Locale){let current=true;setLocalizedCatalogue(null);const lang=toServerLocale(locale);void jiogharMobileApi.localizedCatalogue(lang).then(value=>{if(current){try{setLocalizedCatalogue(parseLocalizedCatalogue(value,lang));}catch{}}},()=>{});return ()=>{current=false;};}
