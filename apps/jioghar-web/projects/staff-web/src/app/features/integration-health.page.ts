import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import {Component,DestroyRef,OnInit,inject,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {JioGharApiClient} from 'api-client';
import {RouterLink} from '@angular/router';
type Probe={kind:'live'|'ready';label:string;state:'Checking'|'Available'|'Unreachable';checkedAt:string|null;status:number|null};
@Component({standalone:true,imports:[DatePipe,RouterLink],template:`
<div class="jg-page"><header class="jg-actions"><h1>{{i18n.t('staff.integration')}}</h1><button class="jg-action-secondary" [disabled]="checking()" (click)="check()">Run checks</button></header><p class="jg-copy">Read-only checks of the actual API health endpoints. This does not establish individual worker, payment-provider or notification-provider health.</p><section class="jg-grid-responsive">@for(p of probes();track p.kind){<article class="jg-panel"><h2>{{p.label}}</h2><strong role="status">{{i18n.status(p.state)}}</strong>@if(p.status){<p>HTTP {{i18n.status(p.status)}}</p>}@if(p.checkedAt){<p class="jg-copy">Checked {{p.checkedAt|date:'d MMM yyyy, h:mm:ss a':'+0530'}} IST</p>}@if(p.state==='Unreachable'){<p>Check connectivity or ask the operations team to investigate.</p>}</article>}</section><section class="jg-panel"><h2>Recovery</h2><p>Provider-specific health, retry queues and replay controls require an authorized integration operations API. Do not replay payments or document operations manually.</p><a class="jg-action-secondary" routerLink="/support/queue">{{i18n.t('staff.supportQueue')}}</a><button class="jg-action-secondary" [disabled]="checking()" (click)="check()">Retry health checks</button></section></div>`})
export class IntegrationHealthPage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 private api=inject(JioGharApiClient);private destroy=inject(DestroyRef);private seq=0;
 readonly probes=signal<Probe[]>([{kind:'live',label:'API liveness',state:'Checking',checkedAt:null,status:null},{kind:'ready',label:'API readiness',state:'Checking',checkedAt:null,status:null}]);
 checking(){return this.probes().some(p=>p.state==='Checking');}
 ngOnInit(){this.check();}check(){const seq=++this.seq;this.probes.update(rows=>rows.map(p=>({...p,state:'Checking',status:null,checkedAt:null})));for(const p of this.probes()){const done=(ok:boolean,status:number|null)=>{if(seq!==this.seq)return;this.probes.update(rows=>rows.map(row=>row.kind===p.kind?{...row,state:ok?'Available':'Unreachable',status,checkedAt:new Date().toISOString()}:row));};this.api.healthProbe(p.kind).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>done(r>=200&&r<300,r),error:e=>done(false,typeof e?.status==='number'&&e.status>0?e.status:null)});}}
}

