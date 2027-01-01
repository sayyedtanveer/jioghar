import {Locale} from './locale-messages';
export type ServerLocale='en'|'hi-latn'|'mr';
export type LanguageSyncState='idle'|'loading'|'saving'|'failed';
export function toServerLocale(locale:Locale):ServerLocale{return locale==='mr-IN'?'mr':locale==='hi-Latn-IN'?'hi-latn':'en';}
export function fromServerLocale(value:unknown):Locale|null{return value==='en'?'en-IN':value==='hi-latn'?'hi-Latn-IN':value==='mr'?'mr-IN':null;}
export function readLanguagePreference(value:unknown):Locale{
 if(!value||typeof value!=='object')throw Error('Invalid language response');const r=value as Record<string,unknown>,locale=fromServerLocale(r['preferredLanguage']);
 if(!locale||!Array.isArray(r['supportedLanguages'])||!['en','hi-latn','mr'].every(x=>(r['supportedLanguages'] as unknown[]).includes(x)))throw Error('Invalid language response');
 return locale;
}
interface Transport{read():Promise<unknown>;write(value:ServerLocale):Promise<unknown>;}
/** Account identity and local selection revision guard all async completions. Writes are serialized and read back. */
export class AccountLanguageSync {
 private account:string|null=null;private epoch=0;private choice=0;private desired:Locale|null=null;private busy=false;private needsRead=false;private failed=false;
 constructor(private transport:Transport,private apply:(locale:Locale)=>void,private publish:(state:LanguageSyncState)=>void){}
 observe(account:string|null,revision:number,locale:Locale){
  if(account!==this.account){this.account=account;this.epoch++;this.choice=revision;this.desired=null;this.busy=false;this.needsRead=!!account;this.failed=false;this.publish('idle');if(account)void this.pump();return;}
  if(account&&revision!==this.choice){this.choice=revision;this.desired=locale;this.failed=false;void this.pump();}
 }
 retry(){if(!this.account)return;this.failed=false;void this.pump();}
 private async pump(){
  if(!this.account||this.busy||this.failed)return;
  const epoch=this.epoch;this.busy=true;
  let sent:Locale|null=null;
  try{
   if(this.needsRead){this.publish('loading');const remote=readLanguagePreference(await this.transport.read());if(epoch!==this.epoch)return;this.needsRead=false;if(this.desired===null)this.apply(remote);}
   if(epoch!==this.epoch)return;
   if(this.desired!==null){sent=this.desired;this.desired=null;this.publish('saving');const response=readLanguagePreference(await this.transport.write(toServerLocale(sent)));if(epoch!==this.epoch)return;if(response!==sent)throw Error('Language write mismatch');const persisted=readLanguagePreference(await this.transport.read());if(epoch!==this.epoch)return;if(persisted!==sent)throw Error('Language readback mismatch');}
   if(epoch===this.epoch)this.publish('idle');
  }catch{if(epoch===this.epoch){if(sent&&this.desired===null)this.desired=sent;this.failed=true;this.publish('failed');}}
  finally{if(epoch===this.epoch){this.busy=false;if(!this.failed&&(this.desired!==null||this.needsRead))void this.pump();}}
 }
}

export type CatalogueSection='filters'|'matchingReasons'|'errorCodes'|'servicePlans';
export interface LocalizedCatalogue {language:ServerLocale;filters:Readonly<Record<string,string>>;matchingReasons:Readonly<Record<string,string>>;errorCodes:Readonly<Record<string,string>>;servicePlans:Readonly<Record<string,string>>;}
export function parseLocalizedCatalogue(value:unknown,expected:ServerLocale):LocalizedCatalogue{
 if(!value||typeof value!=='object')throw Error('Invalid catalogue');const r=value as Record<string,unknown>;if(r['language']!==expected||r['fallbackLanguage']!=='en'||!Array.isArray(r['supportedLanguages'])||!['en','hi-latn','mr'].every(x=>(r['supportedLanguages'] as unknown[]).includes(x)))throw Error('Unexpected catalogue language');
 const read=(key:CatalogueSection):Readonly<Record<string,string>>=>{const v=r[key];if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid catalogue section');const entries=Object.entries(v);if(entries.length>500||entries.some(([k,x])=>!(/^[a-zA-Z0-9_-]{1,120}$/.test(k))||typeof x!=='string'||!x.trim()||x.length>3000))throw Error('Invalid catalogue text');return Object.fromEntries(entries) as Record<string,string>};
 return {language:expected,filters:read('filters'),matchingReasons:read('matchingReasons'),errorCodes:read('errorCodes'),servicePlans:read('servicePlans')};
}
export function catalogueText(catalogue:LocalizedCatalogue|null,locale:Locale,section:CatalogueSection,key:string,fallback:string){if(!catalogue||catalogue.language!==toServerLocale(locale)||!Object.prototype.hasOwnProperty.call(catalogue[section],key))return fallback;return catalogue[section][key]??fallback;}
