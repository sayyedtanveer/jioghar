import {Component,DestroyRef,OnInit,inject,signal,output} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {firstValueFrom,Observable} from 'rxjs';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {AuthStateService} from 'auth';
import {JioGharApiClient} from 'api-client';
import {LocaleService} from 'utilities';
import {acquisitionId,ownerIntakes,intakeContactProof,intakePincodes,createIntakePayload,duplicateIntake,confirmsIntake,type OwnerIntakeRequest} from 'models';
import {pricePaise} from '../discover/discovery-refinements';
@Component({selector:'jg-owner-assistance-form',standalone:true,imports:[FormsModule,RouterLink],template:`
<section class="jg-panel">
<h2>{{i18n.t('intake.title')}}</h2><p class="jg-copy">{{i18n.t('intake.intro')}}</p>
@if(current()){
@if(loading()){<p role="status">{{i18n.t('common.loading')}}</p>}
@if(error()){<p class="jg-state-error" role="alert">{{i18n.t(error())}}</p>}@if(notice()){<p class="jg-state-success" role="status">{{i18n.t(notice())}}</p>}
@if(ready()){<p>{{i18n.t('intake.contact')}}: {{contact()}}</p><form (ngSubmit)="submit()" class="jg-page"><fieldset [disabled]="loading()||pending()" style="border:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:14px;min-width:0">
<label class="jg-field">{{i18n.t('owner.transaction')}}<select name="intent" [(ngModel)]="intent"><option value="Sale">{{i18n.t('status.sale')}}</option><option value="Rent">{{i18n.t('status.rent')}}</option></select></label>
<label class="jg-field">{{i18n.t('preferences.locality')}}<input name="locality" [(ngModel)]="locality" maxlength="120" required/></label>
<label class="jg-field">{{i18n.t('intake.pincode')}}<select name="pin" [(ngModel)]="pin" required><option value="">{{i18n.t('intake.selectPin')}}</option>@for(p of pins();track p){<option [value]="p">{{p}}</option>}</select></label>
<label class="jg-field">{{i18n.t('intake.configuration')}}<input name="configuration" [(ngModel)]="configuration" maxlength="80" placeholder="2 BHK" required/></label>
<label class="jg-field">{{i18n.t(intent==='Rent'?'intake.rent':'intake.price')}}<input name="price" [(ngModel)]="price" type="number" min="0.01" step="0.01" required/></label>
<label class="jg-field" style="grid-column:1/-1"><span><input type="checkbox" name="consent" [(ngModel)]="consent"/> {{i18n.t('intake.consent')}}</span></label>
</fieldset><button type="submit" class="jg-action" [disabled]="loading()||pending()||!payload()">{{i18n.t('intake.submit')}}</button></form>}
@if(pending()){<p role="alert">{{i18n.t('intake.uncertain')}}</p><button type="button" class="jg-action-secondary" [disabled]="loading()" (click)="reconcile()">{{i18n.t('common.refresh')}}</button><button type="button" class="jg-action-secondary" [disabled]="loading()" (click)="retry()">{{i18n.t('intake.retry')}}</button>}
@else if(!ready()&&!loading()){<button type="button" class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button>}
}
<a routerLink="/owner/list-property" class="jg-action-secondary">{{i18n.t('owner.self')}}</a>
</section>`})
export class OwnerAssistanceFormComponent implements OnInit{
 private api=inject(JioGharApiClient);private auth=inject(AuthStateService);private destroy=inject(DestroyRef);readonly i18n=inject(LocaleService);readonly changed=output<void>();
 readonly ready=signal(false);readonly loading=signal(false);readonly error=signal('');readonly notice=signal('');readonly contact=signal('');readonly pins=signal<string[]>([]);
 readonly pending=signal<{p:OwnerIntakeRequest;key:string;before:string[];id?:string}|null>(null);
 intent:'Sale'|'Rent'='Sale';locality='';pin='';configuration='';price:number|null=null;consent=false;private actor='';private generation=-1;
 current(){return !!this.actor&&this.actor===this.auth.user()?.id&&this.generation===this.auth.sessionGeneration()&&this.auth.hasAnyRole(['Owner']);}
 ngOnInit(){this.actor=this.auth.user()?.id??'';this.generation=this.auth.sessionGeneration();void this.load();}
 private read<T>(x:Observable<T>){return firstValueFrom(x.pipe(takeUntilDestroyed(this.destroy)));}
 private async context(){const [profile,zones,raw]=await Promise.all([this.read(this.api.profile()),this.read(this.api.getServiceZones()),this.read(this.api.myOwnerIntakes())]);const contact=intakeContactProof(profile,this.actor),pins=intakePincodes(zones),rows=ownerIntakes(raw,this.actor);if(!this.current()||!contact||!pins.length||!rows||!Array.isArray(raw))throw Error();return {contact,pins,raw,rows};}
 async load(){if(!this.current()||this.loading())return;this.loading.set(true);this.ready.set(false);this.error.set('');try{const c=await this.context();this.contact.set(c.contact);this.pins.set(c.pins);this.ready.set(true);}catch{if(this.current())this.error.set('intake.unavailable');}finally{this.loading.set(false);}}
 payload(){return createIntakePayload(this.intent,this.locality,this.pin,this.configuration,pricePaise(String(this.price??'')),this.consent,this.pins());}
 private confirm(c:Awaited<ReturnType<OwnerAssistanceFormComponent['context']>>){const p=this.pending();if(!p)return false;const matches=c.raw.filter(x=>{const id=(x as {id?:string})?.id;return acquisitionId(id)&&!p.before.includes(id)&&(!p.id||id===p.id)&&confirmsIntake(x,this.actor,id,p.p,c.contact);});if(matches.length!==1)return false;this.pending.set(null);this.notice.set('intake.confirmed');this.error.set('');this.locality='';this.pin='';this.configuration='';this.price=null;this.consent=false;this.changed.emit();return true;}
 async submit(){const p=this.payload();if(!p||!this.ready()||this.pending()||this.loading()||!this.current())return;this.loading.set(true);this.error.set('');this.notice.set('');try{const c=await this.context();if(!c.pins.includes(p.pincode)||c.contact!==this.contact())throw Error();if(duplicateIntake(c.rows,p)){this.error.set('intake.duplicate');this.changed.emit();return;}this.pending.set({p,key:'owner-intake:'+crypto.randomUUID(),before:c.rows.map(x=>x.id)});await this.send(c);}catch(e){await this.recover(e);}finally{this.loading.set(false);}}
 private async send(c:Awaited<ReturnType<OwnerAssistanceFormComponent['context']>>){const attempt=this.pending();if(!attempt||!this.current()||c.contact!==this.contact()||!c.pins.includes(attempt.p.pincode))throw Error();const raw=await this.read(this.api.createOwnerIntake(attempt.p,attempt.key));const id=(raw as {id?:string})?.id;if(!this.current()||!acquisitionId(id)||!confirmsIntake(raw,this.actor,id,attempt.p,c.contact))throw Error();this.pending.set({...attempt,id});const after=await this.context();if(!this.confirm(after))throw Error();}
 async reconcile(){if(!this.pending()||!this.current()||this.loading())return;this.loading.set(true);this.error.set('');try{if(!this.confirm(await this.context()))this.error.set('intake.uncertain');}catch{if(this.current())this.error.set('intake.uncertain');}finally{this.loading.set(false);}}
 async retry(){if(!this.pending()||!this.current()||this.loading())return;this.loading.set(true);this.error.set('');try{const c=await this.context();if(!this.confirm(c))await this.send(c);}catch(e){await this.recover(e);}finally{this.loading.set(false);}}
 private async recover(e:unknown){if(!this.current())return;const p=this.pending();if(p&&!p.id&&[400,422].includes((e as {status?:number})?.status??0)){try{const c=await this.context();if(this.confirm(c))return;if(!c.rows.some(x=>!p.before.includes(x.id))){this.pending.set(null);this.error.set('intake.rejected');return;}}catch{/* Uncertain: preserve original retry key. */}}this.error.set(p?'intake.uncertain':'intake.unavailable');}
}
