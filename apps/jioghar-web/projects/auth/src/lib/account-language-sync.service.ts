import {Injectable,effect,inject,untracked} from '@angular/core';
import {firstValueFrom} from 'rxjs';
import {JioGharApiClient} from 'api-client';
import {AccountLanguageSync,LocaleService,toServerLocale,parseLocalizedCatalogue} from 'utilities';
import {AuthStateService} from './session';
@Injectable({providedIn:'root'})
export class AccountLanguageSyncService {
 private readonly auth=inject(AuthStateService);private readonly api=inject(JioGharApiClient);private readonly i18n=inject(LocaleService);
 private readonly sync=new AccountLanguageSync({read:()=>firstValueFrom(this.api.accountLanguage()),write:value=>firstValueFrom(this.api.updateAccountLanguage(value))},value=>this.i18n.applyAccountLocale(value),state=>this.i18n.syncState.set(state));
 constructor(){this.i18n.setSyncRetry(()=>this.sync.retry());effect(()=>{const user=this.auth.isAuthenticated()?this.auth.user()?.id??null:null;const revision=this.i18n.choiceRevision();const locale=this.i18n.locale();untracked(()=>this.sync.observe(user,revision,locale));});effect(cleanup=>{const lang=toServerLocale(this.i18n.locale());this.i18n.catalogue.set(null);const sub=this.api.localizedCatalogue(lang).subscribe({next:value=>{try{this.i18n.catalogue.set(parseLocalizedCatalogue(value,lang));}catch{}},error:()=>{}});cleanup(()=>sub.unsubscribe());});}
}
