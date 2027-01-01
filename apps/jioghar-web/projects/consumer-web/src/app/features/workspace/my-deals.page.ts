import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import {Component,DestroyRef,OnInit,computed,inject,signal} from '@angular/core';
import {CurrencyPipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {JioGharApiClient} from 'api-client';
import {AuthStateService} from 'auth';
import {DealListItemDto} from 'models';
import {JgStatusPillComponent} from 'ui';
import {restrictedDealRoles} from './deal-record.page';
@Component({standalone:true,imports:[CurrencyPipe,RouterLink,JgStatusPillComponent],template:`
<div class="jg-page"><a routerLink="/workspace">Back to my workspace</a><header class="jg-heading-row"><div><h1>{{i18n.t('nav.deals')}}</h1><p class="jg-copy">Your property transactions, from accepted offer through closure.</p></div><button class="jg-action-secondary" [disabled]="loading()" (click)="load()">{{i18n.t('common.refresh')}}</button></header>

@if(!auth.isAuthenticated()){<a class="jg-action" routerLink="/auth/sign-in">{{i18n.t('nav.signIn')}}</a>}
@else if(loading()){<div class="jg-skeleton" role="status" aria-label="Loading your deals"></div>}
@else if(error()){<section class="jg-state-error" role="alert">{{i18n.label(error())}} <button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></section>}
@else if(!deals().length){<section class="jg-empty"><h2>No deals recorded yet</h2><p>Your deals appear after an accepted offer creates a transaction.</p><a class="jg-action" routerLink="/offers">{{i18n.t('transaction.offers')}}</a><a class="jg-action-secondary" routerLink="/discover">{{i18n.t('nav.discoverProperties')}}</a></section>}
@else{<div class="jg-record-list">@for(d of deals();track d.id){<article class="jg-record-row"><div><div class="jg-actions"><jg-status-pill [label]="d.stage"/></div><h3>{{d.caseReference}}</h3><p class="jg-copy">{{i18n.t('transaction.consideration')}}</p><p class="jg-record-amount">{{d.agreedAmountPaise/100|currency:'INR':'symbol':'1.2-2'}}</p></div><a class="jg-action" [routerLink]="['/deals',d.id]">Open workspace</a></article>}</div>}
</div>`})
export class MyDealsPage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 readonly auth=inject(AuthStateService);private api=inject(JioGharApiClient);private destroy=inject(DestroyRef);private result=signal<{user:string;generation:number;rows:DealListItemDto[]}|null>(null);
 readonly deals=computed(()=>{const r=this.result();return r&&r.user===this.auth.user()?.id&&r.generation===this.auth.sessionGeneration()?r.rows:[];});readonly loading=signal(false);readonly error=signal('');private sequence=0;
 ngOnInit(){this.load();}
 load(){const user=this.auth.user()?.id;const generation=this.auth.sessionGeneration();const seq=++this.sequence;this.result.set(null);this.error.set('');this.loading.set(false);if(!user)return;if(this.auth.hasAnyRole(restrictedDealRoles)){this.error.set('Staff access requires the assigned-case workspace.');return;}this.loading.set(true);const active=()=>seq===this.sequence&&generation===this.auth.sessionGeneration()&&user===this.auth.user()?.id;this.api.myDeals().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:rows=>{if(!active())return;this.loading.set(false);if(!Array.isArray(rows)||rows.some(r=>!r.id||!r.caseReference||!r.stage||!Number.isSafeInteger(r.agreedAmountPaise)||r.agreedAmountPaise<0)){this.error.set('The returned deals could not be verified.');return;}this.result.set({user,generation,rows});},error:e=>{if(!active())return;this.loading.set(false);this.error.set(e?.status===403?'Deal access denied.':'Could not load your deals.');}});}
}

