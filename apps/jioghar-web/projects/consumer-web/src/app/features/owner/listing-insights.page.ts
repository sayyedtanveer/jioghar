import {Component,DestroyRef,OnInit,inject,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {firstValueFrom} from 'rxjs';
import {AuthStateService} from 'auth';
import {JioGharApiClient} from 'api-client';
import {LocaleService} from 'utilities';
import {insightId,insightKeys,listingInsights,type ListingInsights} from './listing-insights-model';
@Component({standalone:true,imports:[DatePipe,RouterLink],template:`
<div class="jg-page" style="max-width:880px">
<a class="jg-action-secondary" [routerLink]="['/owner/properties',id]">{{i18n.t('insights.back')}}</a>
<header class="jg-heading-row"><div><h1>{{i18n.t('insights.title')}}</h1><p class="jg-copy">{{i18n.t('insights.intro')}}</p></div><button class="jg-action-secondary" [disabled]="loading()" (click)="load()">{{i18n.t('common.refresh')}}</button></header>
@if(current()){ @if(loading()){<div class="jg-skeleton" role="status" [attr.aria-label]="i18n.t('common.loading')"></div>}@else if(error()){<section class="jg-panel" role="alert"><p>{{i18n.t('insights.error')}}</p><button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></section>}@else{@if(data();as r){<section class="jg-panel"><h2>{{headline()}}</h2><p>{{i18n.t('insights.asOf')}} {{r.freshnessUtc|date:'d MMM yyyy, h:mm a':'+0530'}} IST</p><dl class="jg-key-value">@for(key of keys;track key){<div><dt>{{i18n.t('insights.'+key)}}</dt><dd><strong>{{formatCount(r[key])}}</strong></dd></div>}</dl><p class="jg-copy">{{i18n.t('insights.note')}}</p></section><a class="jg-action-secondary" [routerLink]="['/owner/properties',id,'visits']">{{i18n.t('transaction.propertyVisits')}}</a>}} }
</div>`})
export class ListingInsightsPage implements OnInit{
 readonly i18n=inject(LocaleService);private api=inject(JioGharApiClient);private auth=inject(AuthStateService);private route=inject(ActivatedRoute);private destroy=inject(DestroyRef);
 readonly keys=insightKeys;readonly id=this.route.snapshot.paramMap.get('id')??'';private actor='';private generation=-1;readonly loading=signal(false);readonly error=signal(false);readonly headline=signal('');readonly data=signal<ListingInsights|null>(null);
 formatCount(n:number){return n.toLocaleString('en-IN');}
 current(){return !!this.actor&&this.actor===this.auth.user()?.id&&this.generation===this.auth.sessionGeneration();}
 ngOnInit(){this.actor=this.auth.user()?.id??'';this.generation=this.auth.sessionGeneration();void this.load();}
 async load(){if(!this.current()||this.loading())return;this.data.set(null);this.headline.set('');this.error.set(false);this.loading.set(true);
 try{if(!insightId(this.id))throw Error();const rows=await firstValueFrom(this.api.myListings().pipe(takeUntilDestroyed(this.destroy)));const own=rows.find(r=>r.id===this.id);if(!own||!this.current())throw Error();const value=await firstValueFrom(this.api.ownerListingInsights(this.id).pipe(takeUntilDestroyed(this.destroy)));const row=listingInsights(value,this.id);if(!row||!this.current())throw Error();this.headline.set(own.headline);this.data.set(row);}catch{if(this.current())this.error.set(true);}finally{this.loading.set(false);}}
}
