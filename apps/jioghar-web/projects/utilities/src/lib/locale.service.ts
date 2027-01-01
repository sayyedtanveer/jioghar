import {LanguageSyncState,CatalogueSection,LocalizedCatalogue,catalogueText} from './language-sync';
import {DOCUMENT} from '@angular/common';
import {Component,Injectable,signal,inject} from '@angular/core';
import {DEFAULT_LOCALE,LOCALE_STORAGE_KEY,Locale,normalizeLocale,translate,localizeLabel,localizeStatus,localizeWorkflowFeedback,LOCALES,localeNames} from './locale-messages';
@Injectable({providedIn:'root'})
export class LocaleService{
 private readonly document=inject(DOCUMENT);
 private readonly state=signal<Locale>(DEFAULT_LOCALE);
 readonly locale=this.state.asReadonly();
 private readonly revision=signal(0);readonly choiceRevision=this.revision.asReadonly();
 readonly syncState=signal<LanguageSyncState>('idle');readonly catalogue=signal<LocalizedCatalogue|null>(null);private retrySync:()=>void=()=>{};
 constructor(){let saved:unknown;try{saved=this.document.defaultView?.localStorage.getItem(LOCALE_STORAGE_KEY);}catch{} this.update(normalizeLocale(saved));}
 private update(locale:Locale){this.state.set(locale);this.document.documentElement.lang=locale;}
 private remember(locale:Locale){this.update(locale);try{this.document.defaultView?.localStorage.setItem(LOCALE_STORAGE_KEY,locale);}catch{}}
 setLocale(value:unknown){this.remember(normalizeLocale(value));this.revision.update(x=>x+1);}
 applyAccountLocale(locale:Locale){this.remember(locale);}
 setSyncRetry(retry:()=>void){this.retrySync=retry;}
 retryAccountSync(){this.retrySync();}
 t(key:string,params:Readonly<Record<string,string|number>>={}):string{return translate(this.locale(),key,params);}
 label(value:string):string{return localizeWorkflowFeedback(this.locale(),value);}
 status(value:unknown):string{return localizeStatus(this.locale(),value);}
 catalogueLabel(section:CatalogueSection,key:string,fallback:string):string{return catalogueText(this.catalogue(),this.locale(),section,key,fallback);}
}
@Component({selector:'jg-language-selector',standalone:true,template:`
<div class="locale-wrap"><label class="locale-control"><span aria-hidden="true">◎</span><select [attr.aria-label]="i18n.t('common.language')" [value]="i18n.locale()" (change)="i18n.setLocale($any($event.target).value)">@for(item of locales;track item){<option [value]="item" [attr.lang]="item">{{names[item]}}</option>}</select></label>@if(i18n.syncState()==='failed'){<button type="button" class="locale-retry" [attr.aria-label]="i18n.t('locale.syncRetry')" [title]="i18n.t('locale.syncFailed')" (click)="i18n.retryAccountSync()">↻</button>}</div>`,styles:[`
.locale-wrap{display:flex;align-items:center;gap:4px}.locale-retry{border:1px solid #c49b63;background:#fff8ef;color:#82531c;border-radius:8px;min-height:40px;min-width:36px;font-size:19px;cursor:pointer}.locale-control{display:flex;align-items:center;gap:3px;border:1px solid #e1e5de;background:#fff;border-radius:8px;padding:0 6px;color:#136b60;min-height:42px;max-width:140px}.locale-control span{font-size:18px}.locale-control select{border:0;background:transparent;color:#142d35;padding:4px;font-size:13px;min-height:40px;max-width:100px;font-family:inherit}.locale-control:focus-within{outline:2px solid #136b60;outline-offset:2px}@media(max-width:650px){.locale-control{padding:0 4px;min-height:36px}.locale-control span{display:none}.locale-control select{font-size:12px;min-height:36px;max-width:82px}}
`]})
export class LanguageSelectorComponent{readonly i18n=inject(LocaleService);readonly locales=LOCALES;readonly names=localeNames;}
