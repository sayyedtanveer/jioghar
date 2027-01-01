import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JioGharApiClient } from 'api-client';
import { UtilityGuideDto } from 'models';
@Component({standalone:true,imports:[RouterLink],template:`
<div class="jg-page"><a routerLink="/workspace">{{i18n.t('nav.backWorkspace')}}</a><h1>{{i18n.t('transaction.afterPossession')}}</h1><p class="jg-copy">Utility and address transfer guidance. This is not a completed handover or confirmation that any provider has changed ownership.</p>
@if(loading()){<section class="jg-panel" role="status">Loading utility guidance…</section>}
@else if(error()){<section class="jg-state-error" role="alert">{{i18n.label(error())}}<button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></section>}
@else {@if(guide();as g){<h2>{{g.city}} utility guide</h2><section class="jg-grid-responsive">@for(item of g.utilities;track item.service){<article class="jg-panel"><h2>{{item.service}}</h2><p class="jg-copy">{{item.providers}}</p><p>{{item.action}}</p></article>}</section>}}
<section class="jg-panel"><h2>Need help after moving in?</h2><p>Raise a post-possession grievance and track its response deadline.</p><a class="jg-action" routerLink="/support">{{i18n.t('transaction.support')}}</a></section></div>`})
export class UtilityGuidePage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 private api=inject(JioGharApiClient);private destroy=inject(DestroyRef);
 readonly guide=signal<UtilityGuideDto|null>(null);readonly loading=signal(true);readonly error=signal('');
 ngOnInit(){this.load();}
 load(){this.loading.set(true);this.error.set('');this.api.utilityGuide().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{this.guide.set(r);this.loading.set(false);},error:()=>{this.loading.set(false);this.error.set('Utility transfer guidance is unavailable. Check your connection.');}});}
}
