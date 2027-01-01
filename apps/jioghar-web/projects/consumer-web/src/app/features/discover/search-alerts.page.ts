import {Component,DestroyRef,OnInit,inject,signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {firstValueFrom,Observable} from 'rxjs';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {AuthStateService} from 'auth';
import {JioGharApiClient} from 'api-client';
import {LocaleService} from 'utilities';
import {validProfileRows} from './requirement-profiles';
import {alertRows,alertRequest,mayEnable,confirmsAlert,type AlertProfile,type SearchAlert} from './search-alert-model';
@Component({standalone:true,imports:[FormsModule,RouterLink],template:`
<div class="jg-page" style="max-width:820px"><a routerLink="/buyer/requirements">{{i18n.t('preferences.requirements')}}</a><header class="jg-heading-row"><div><h1>{{i18n.t('alerts.title')}}</h1><p class="jg-copy">{{i18n.t('alerts.intro')}}</p></div><button class="jg-action-secondary" [disabled]="busy()" (click)="load()">{{i18n.t('common.refresh')}}</button></header>
@if(current()){
@if(busy()){<p role="status">{{i18n.t('common.loading')}}</p>}@if(error()){<p role="alert" class="jg-state-error">{{i18n.t(error())}}</p>}@if(notice()){<p role="status" class="jg-state-success">{{i18n.t(notice())}}</p>}
@if(ready()){ @for(p of profiles();track p.id){<section class="jg-panel"><h2>{{p.name}}</h2><p>{{i18n.t('alerts.consent')}}: {{i18n.t(canEnable(p)?'alerts.optIn':'alerts.optOut')}}</p><p>{{i18n.t('alerts.subscription')}}: {{i18n.t(row(p.id)?.isEnabled?'status.active':row(p.id)?'status.inactive':'alerts.none')}}</p>
@if(row(p.id);as a){<p>{{i18n.t('alerts.quiet')}}: {{hour(a.quietStartHourIst)}}–{{hour(a.quietEndHourIst)}} IST</p><p>{{i18n.status(a.channel)}} · {{i18n.status(a.frequency)}}</p>}
@if(!canEnable(p)&&row(p.id)?.isEnabled){<p class="jg-state-error">{{i18n.t('alerts.conflict')}}</p>}
@if(canEnable(p)&&(!row(p.id)?.isEnabled||(row(p.id)?.channel==='InApp'&&row(p.id)?.frequency==='Daily'))){<button type="button" class="jg-action-secondary" [disabled]="busy()||blocked()" (click)="choose(p,true)">{{i18n.t(row(p.id)?.isEnabled?'alerts.edit':'alerts.enable')}}</button>}
@if(row(p.id)?.isEnabled){<button type="button" class="jg-action-secondary" [disabled]="busy()||blocked()" (click)="choose(p,false)">{{i18n.t('alerts.disable')}}</button>}
@if(selected()===p.id){<div class="jg-panel"><h3>{{i18n.t(enable?'alerts.enable':'alerts.disable')}}</h3>@if(enable){<div class="jg-fields"><label class="jg-field">{{i18n.t('alerts.quietStart')}}<select [(ngModel)]="start" [disabled]="busy()">@for(n of hours;track n){<option [ngValue]="n">{{hour(n)}}</option>}</select></label><label class="jg-field">{{i18n.t('alerts.quietEnd')}}<select [(ngModel)]="end" [disabled]="busy()">@for(n of hours;track n){<option [ngValue]="n">{{hour(n)}}</option>}</select></label></div><p>{{i18n.t('alerts.confirmEnable')}}</p>}<button class="jg-action" [disabled]="busy()||blocked()||!request(p)" (click)="save(p)">{{i18n.t('common.confirm')}}</button><button class="jg-action-secondary" [disabled]="busy()" (click)="selected.set('')">{{i18n.t('common.cancel')}}</button></div>}
</section>}@empty{<section class="jg-panel"><p>{{i18n.t('alerts.empty')}}</p><a class="jg-action-secondary" routerLink="/buyer/requirements">{{i18n.t('preferences.requirements')}}</a></section>}}
}
</div>`})
export class SearchAlertsPage implements OnInit{
 readonly i18n=inject(LocaleService);private api=inject(JioGharApiClient);private auth=inject(AuthStateService);private destroy=inject(DestroyRef);
 readonly profiles=signal<AlertProfile[]>([]);readonly alerts=signal<SearchAlert[]>([]);readonly busy=signal(false);readonly ready=signal(false);readonly blocked=signal(false);readonly error=signal('');readonly notice=signal('');readonly selected=signal('');readonly hours=Array.from({length:24},(_,i)=>i);readonly canEnable=mayEnable;enable=true;start=22;end=7;private actor='';private generation=-1;
 hour(n:number){return String(n).padStart(2,'0')+':00';}
 current(){return !!this.actor&&this.actor===this.auth.user()?.id&&this.generation===this.auth.sessionGeneration();}
 ngOnInit(){this.actor=this.auth.user()?.id??'';this.generation=this.auth.sessionGeneration();void this.load();}
 private read<T>(x:Observable<T>){return firstValueFrom(x.pipe(takeUntilDestroyed(this.destroy)));}
 private async fresh(){const [p,a]=await Promise.all([this.read(this.api.requirementProfiles()),this.read(this.api.searchAlerts())]);const rows=alertRows(a,this.actor);if(!validProfileRows(p,this.actor)||!rows||!this.current())throw Error();return {profiles:p,alerts:rows};}
 row(id:string){return this.alerts().find(a=>a.requirementProfileId===id);}
 request(p:AlertProfile){return alertRequest(p,this.row(p.id),this.enable,this.start,this.end);}
 choose(p:AlertProfile,enable:boolean){if(this.busy()||this.blocked())return;this.selected.set(p.id);this.enable=enable;const a=this.row(p.id);this.start=a?.quietStartHourIst??22;this.end=a?.quietEndHourIst??7;this.notice.set('');}
 async load(){if(!this.current()||this.busy())return;this.busy.set(true);this.ready.set(false);this.error.set('');this.notice.set('');this.selected.set('');try{const result=await this.fresh();this.profiles.set(result.profiles);this.alerts.set(result.alerts);this.ready.set(true);this.blocked.set(false);}catch{if(this.current())this.error.set('alerts.loadError');}finally{this.busy.set(false);}}
 async save(p:AlertProfile){const req=this.request(p);if(!this.current()||!req||this.selected()!==p.id||this.busy()||this.blocked())return;this.busy.set(true);this.notice.set('');this.error.set('');try{const before=await this.fresh(),profile=before.profiles.find(x=>x.id===p.id),row=before.alerts.find(x=>x.requirementProfileId===p.id);if(!profile||JSON.stringify(row)!==JSON.stringify(this.row(p.id))||JSON.stringify(alertRequest(profile,row,this.enable,this.start,this.end))!==JSON.stringify(req))throw Error();await this.read(this.api.upsertSearchAlert(req));const after=await this.fresh();if(!confirmsAlert(after.alerts.find(x=>x.requirementProfileId===p.id),req))throw Error();this.profiles.set(after.profiles);this.alerts.set(after.alerts);this.selected.set('');this.notice.set('alerts.confirmed');}catch{if(this.current()){this.error.set('alerts.unconfirmed');this.blocked.set(true);}}finally{this.busy.set(false);}}
}
