import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { JioGharApiClient } from 'api-client';
import { PublicListingSummaryDto } from 'models';
import { FavoritesState } from './favorites.state';
@Component({standalone:true,imports:[RouterLink,DatePipe],providers:[FavoritesState],template:`
<div class="jg-page"><header class="jg-heading-row"><div><h1>{{i18n.t('nav.saved')}}</h1><p class="jg-copy">{{i18n.t('short.savedIntro')}}</p></div><a class="jg-action" routerLink="/discover">{{i18n.t('short.explore')}}</a></header><div class="jg-actions"><a class="jg-action-secondary" routerLink="/shared-shortlists">{{i18n.t('short.title')}}</a></div>
@if(favorites.loading()){<section class="jg-panel" role="status">Loading saved homes…</section>}
@else if(favorites.error()){<section class="jg-state-error" role="alert">{{i18n.label(favorites.error())}}<button class="jg-action-secondary" (click)="favorites.load()">{{i18n.t('property.refreshSaved')}}</button></section>}
@else if(favorites.ready()&&!favorites.rows().length){<section class="jg-empty"><h2>{{i18n.t('property.emptyShortlist')}}</h2><p>{{i18n.t('short.saveHome')}}</p><a class="jg-action" routerLink="/discover">{{i18n.t('nav.home')}}</a></section>}
@if(favorites.ready()&&favorites.rows().length){<div class="jg-actions"><button class="jg-action-secondary" [disabled]="favorites.busy()" (click)="reload()">{{i18n.t('common.refresh')}}</button><a class="jg-action-secondary" routerLink="/buyer/requirements">{{i18n.t('preferences.need')}}</a></div>
@if(detailsError()){<p class="jg-state-error" role="alert">{{i18n.t('short.loadError')}}</p>}
<div class="jg-heading-row"><h2>{{i18n.t('short.savedCount',{count:favorites.rows().length})}}</h2></div><div class="jg-grid-responsive">@for(row of favorites.rows();track row.listingId){<article class="jg-property-card">
@if(summary(row.listingId);as home){<div class="jg-actions"><span class="jg-section-title">{{i18n.status(home.transactionType)}} · {{home.category}}</span></div><h2>{{home.headline}}</h2><p>{{home.locality}} · {{home.pincode}}</p><p class="price">{{money(home.askingAmountPaise)}} {{home.transactionType==='Rent'?i18n.t('property.month'):''}}</p><p>{{home.areaValue}} {{home.areaUnit}} · {{home.areaBasis}}</p><a class="jg-action" [routerLink]="['/property',home.listingId]" [queryParams]="{locality:home.locality,pincode:home.pincode,mode:home.transactionType==='Rent'?2:1}">{{i18n.t('property.view')}}</a>}
@else {<h2>{{i18n.t('property.savedProperty')}}</h2><p class="jg-copy">{{detailsLoading()?'Checking current published details…':'Details are not in the returned published results. Availability is unconfirmed.'}}</p><p class="jg-copy" style="overflow-wrap:anywhere">{{i18n.t('req.reference',{id:row.listingId})}}</p>}
<p class="jg-copy">{{i18n.t('short.savedDate',{date:(row.savedAtUtc|date:'d MMM yyyy':'+0530')||''})}}</p><button class="jg-action-secondary" [disabled]="favorites.busy()" (click)="favorites.toggle(row.listingId)">{{i18n.t('more.property.removeSaved')}}</button></article>}</div>}
</div>`})
export class SavedHomesPage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 readonly favorites=inject(FavoritesState);private api=inject(JioGharApiClient);
 readonly listings=signal<PublicListingSummaryDto[]>([]);readonly detailsLoading=signal(false);readonly detailsError=signal(false);
 ngOnInit(){this.favorites.connect();this.loadDetails();}
 reload(){this.favorites.load();this.loadDetails();}
 loadDetails(){if(this.detailsLoading())return;this.detailsLoading.set(true);this.detailsError.set(false);this.api.searchPublishedListings().subscribe({next:r=>{this.listings.set(r);this.detailsLoading.set(false);},error:()=>{this.listings.set([]);this.detailsError.set(true);this.detailsLoading.set(false);}});}
 summary(id:string){return this.listings().find(x=>x.listingId===id);}
 money(p:number){return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(p/100);}
}
