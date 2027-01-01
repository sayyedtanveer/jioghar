import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { DOCUMENT,NgTemplateOutlet } from '@angular/common';
import { Component, DestroyRef, ElementRef, Injectable, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute,Router,RouterLink } from '@angular/router';
import { JioGharApiClient } from 'api-client';
import { ComparableListingDto,PublicListingSummaryDto, ServiceZoneDto } from 'models';
import { JgStatusPillComponent } from 'ui';
import { AuthStateService } from 'auth';
import { FavoritesState } from './favorites.state';
import {Subscription} from 'rxjs';
import {LegacyRefinements,refineReturnedHomes,validRange,validComparison,areaBases,validArea} from './discovery-refinements';

interface DiscoveryReturnState {
  form: { locality: string; pincode: string };
  mode: number; sort: string; min: string; max: string; category: string; areaBasis?:string;minArea?:string;maxArea?:string;
  filtersOpen: boolean; mapView: boolean; listView?:boolean; selected: string[]; scrollY: number;
}

@Injectable({providedIn:'root'})
export class DiscoveryNavigationState {
  private saved?: DiscoveryReturnState;
  remember(state:DiscoveryReturnState){this.saved=state;}
  take(){const state=this.saved;this.saved=undefined;return state;}
}

@Component({
  selector:'app-discover-page', standalone:true, providers:[FavoritesState], imports:[ReactiveFormsModule,RouterLink,JgStatusPillComponent,NgTemplateOutlet],
  template:`
    <div class="jg-page discovery">
      <section class="hero" aria-labelledby="discovery-title">
        <div class="hero-content">
          <div class="hero-location"><span aria-hidden="true">⌖</span> Mumbai &amp; enabled service areas</div>
          <h1 id="discovery-title">Find a home that <em>matches your life.</em></h1>
          <p>Buy or rent directly from owners, with one accountable team from discovery to possession.</p>
          <a routerLink="/discover/ideal-home" class="ideal-home-link"><span><strong>{{i18n.t('more.preferences.title')}}</strong><small>Location, budget, lifestyle...</small></span><span aria-hidden="true">→</span></a>
        </div>
        <div class="hero-aside">
          <span class="aside-label">{{i18n.t('home.owners')}}</span>
          <h2>Selling or letting?</h2>
          <p>Prepare a listing and manage it from your account.</p>
          <a class="sell-link" routerLink="/owner/list-property">{{i18n.t('owner.title')}} <span aria-hidden="true">↗</span></a>
        </div>
        <form class="search-panel" [formGroup]="form" (ngSubmit)="search()">
          <div class="search-mode" aria-label="Transaction type">
            <button type="button" [attr.aria-pressed]="mode()===1" [class.active]="mode()===1" (click)="switchMode(1)">{{i18n.t('home.buy')}}</button>
            <button type="button" [attr.aria-pressed]="mode()===2" [class.active]="mode()===2" (click)="switchMode(2)">{{i18n.t('home.rent')}}</button>
            <a routerLink="/owner/list-property">{{i18n.t('home.sellLet')}}</a>
          </div>
          <div class="search-fields">
            <label class="jg-field search-location">{{i18n.t('home.location')}}<input formControlName="locality" placeholder="Search Kurla, Panvel, Andheri…" /></label>
            <label class="jg-field"><span>{{i18n.t('owner.pincode')}} <small>(optional)</small></span><input formControlName="pincode" inputmode="numeric" maxlength="6" [placeholder]="i18n.t('home.pinHint')" /></label>
            <button class="jg-action search-submit" type="submit" [disabled]="loading()"><span aria-hidden="true">⌕</span> {{loading()?'Searching…':i18n.t('home.searchHomes')}}</button>
          </div>
        </form>
      </section>

      <section class="explore-ways"><h2>{{i18n.t('home.ways')}}</h2>
      <div class="discovery-shortcuts">
        <a routerLink="/saved"><span aria-hidden="true">♡</span><div><strong>{{i18n.t('nav.saved')}}</strong><small>Return to your shortlist</small></div><b aria-hidden="true">→</b></a>
        <a routerLink="/buyer/requirements"><span aria-hidden="true">⌕</span><div><strong>{{i18n.t('preferences.need')}}</strong><small>Share your property requirements</small></div><b aria-hidden="true">→</b></a>
      </div>

      </section>
      <section class="results-area" aria-labelledby="results-title">
        <div class="results-heading">
          <div><h2 id="results-title">{{mode()===1?'Homes for sale':'Homes for rent'}}</h2>
            <p class="jg-copy" aria-live="polite">{{loading()?'Finding available homes…':error()?i18n.t('home.searchUnavailable'):ordered().length+' of '+listings().length+' returned homes'}}</p></div>
          <div class="result-tools"><button class="jg-action-secondary filter-toggle" type="button" [attr.aria-expanded]="filtersOpen()" aria-haspopup="dialog" (click)="openFilters()"><span aria-hidden="true">☷</span> Filters @if(filterCount()){({{filterCount()}})}</button>
          <button class="jg-action-secondary" type="button" [attr.aria-pressed]="listView()" (click)="listView.set(!listView())">{{listView()?i18n.t('property.grid'):i18n.t('property.list')}}</button><button class="jg-action-secondary" type="button" [attr.aria-pressed]="mapView()" (click)="mapView.set(!mapView())">{{mapView()?i18n.t('property.cards'):i18n.t('property.map')}}</button>
          <label class="jg-field sort"><span class="sr-only">Sort results</span><select [value]="sort()" (change)="setSort($event)"><option value="recent">Default order</option><option value="low">{{i18n.t('filters.low')}}</option><option value="high">{{i18n.t('filters.high')}}</option></select></label></div>
        </div>
        <ng-template #filterControls>
          <div class="jg-heading-row"><h3>{{i18n.t('filters.title')}}</h3><button class="clear-link" type="button" (click)="clearDraft()">{{i18n.t('common.clear')}}</button></div>
          <p class="jg-copy">Refine the homes returned by the current search.</p>
          <div class="filter-fields">
            <label class="jg-field">{{mode()===2?'Minimum monthly rent (INR)':'Minimum asking price (INR)'}}<input inputmode="decimal" [value]="draftMin()" (input)="setDraftPrice('min',$event)" [placeholder]="i18n.t('filters.noMin')"/></label>
            <label class="jg-field">{{mode()===2?'Maximum monthly rent (INR)':'Maximum asking price (INR)'}}<input inputmode="decimal" [value]="draftMax()" (input)="setDraftPrice('max',$event)" [placeholder]="i18n.t('filters.noMax')"/></label>
            <label class="jg-field">{{i18n.t('home.propertyType')}}<select [value]="draftCategory()" (change)="draftCategory.set($any($event.target).value)"><option value="">All types</option>@for(c of categories();track c){<option [value]="c">{{readable(c)}} ({{categoryCount(c)}})</option>}</select></label>
            <label class="jg-field">{{i18n.t('filters.areaMeasurement')}}<select [value]="draftAreaBasis()" (change)="setDraftAreaBasis($event)"><option value="">{{i18n.t('filters.anyMeasurement')}}</option>@for(b of areaBases;track b){<option [value]="b">{{readable(b)}} area</option>}</select></label>
            @if(draftAreaBasis()){<label class="jg-field">Minimum {{readable(draftAreaBasis())}} area (sq ft)<input inputmode="decimal" [value]="draftMinArea()" (input)="draftMinArea.set($any($event.target).value)" [placeholder]="i18n.t('filters.noMin')"/></label><label class="jg-field">Maximum {{readable(draftAreaBasis())}} area (sq ft)<input inputmode="decimal" [value]="draftMaxArea()" (input)="draftMaxArea.set($any($event.target).value)" [placeholder]="i18n.t('filters.noMax')"/></label>}
          </div>
          @if(!validDraftArea()){<p class="jg-state-error" role="alert">{{i18n.t('filters.areaRangeInvalid')}}</p>}
          @if(!validDraftPrice()){<p class="jg-state-error" role="alert">{{i18n.t('filters.priceRangeInvalid')}}</p>}
          <button type="button" class="jg-action" [disabled]="draftInvalid()||loading()" (click)="applyRefinements()">{{error()||loading()?i18n.t('filters.apply'):'Show '+draftCount()+' returned homes'}}</button>
          <a class="jg-action-secondary" routerLink="/discover/ideal-home">Lifestyle &amp; matching filters</a><p class="jg-copy">Server-wide facets are awaiting the V3.1 data setup.</p>
        </ng-template>
        <dialog #filterDialog class="mobile-filter-dialog" (close)="filtersOpen.set(false)" aria-label="Refine property results"><div class="jg-actions sheet-top"><button type="button" class="jg-action-secondary" (click)="closeFilters()">{{i18n.t('common.cancel')}}</button></div><ng-container *ngTemplateOutlet="filterControls"/></dialog>
        <div class="active-filters" [attr.aria-label]="i18n.t('filters.applied')">
          @if(minPrice()){<button type="button" class="filter-chip" (click)="removeFilter('min')">From {{minPrice()}} INR <span aria-hidden="true">×</span></button>}
          @if(maxPrice()){<button type="button" class="filter-chip" (click)="removeFilter('max')">Up to {{maxPrice()}} INR <span aria-hidden="true">×</span></button>}
          @if(category()){<button type="button" class="filter-chip" (click)="removeFilter('category')">{{readable(category())}} <span aria-hidden="true">×</span></button>}
          @if(areaBasis()){<button type="button" class="filter-chip" (click)="removeFilter('areaBasis')">{{readable(areaBasis())}} area <span aria-hidden="true">x</span></button>}
          @if(minArea()){<button type="button" class="filter-chip" (click)="removeFilter('minArea')">From {{minArea()}} sq ft <span aria-hidden="true">x</span></button>}
          @if(maxArea()){<button type="button" class="filter-chip" (click)="removeFilter('maxArea')">Up to {{maxArea()}} sq ft <span aria-hidden="true">x</span></button>}
          @if(filterCount()){<button class="clear-link" (click)="clearRefinements()">{{i18n.t('common.clearAll')}}</button>}
        </div>
        <div class="result-layout"><aside class="filter-rail" aria-label="Property search filters"><ng-container *ngTemplateOutlet="filterControls"/></aside><div class="result-column">
        @if(auth.isAuthenticated()&&favorites.error()){<p class="jg-state-error" role="alert">{{favorites.error()}} <button class="jg-action-secondary" (click)="favorites.load()">{{i18n.t('property.refreshSaved')}}</button></p>}
        @if(loading()){<div class="property-grid" role="status" aria-label="Loading available properties"><div class="jg-skeleton"></div><div class="jg-skeleton"></div><div class="jg-skeleton"></div></div>}
        @else if(error()){<div class="jg-state-error" role="alert"><p>{{i18n.label(error())}}</p><button class="jg-action-secondary" (click)="search()">Retry search</button></div>}
        @else if(!ordered().length){<div class="empty-state"><div class="empty-symbol" aria-hidden="true">⌕</div><div><h3>No published homes found</h3><p class="jg-copy">Try another locality or remove filters to expand your search.</p></div><button class="jg-action-secondary" (click)="clear()">Clear search</button></div>}
        @else {<div class="property-grid" [class.list-mode]="listView()">
          @for(home of ordered();track home.listingId){
            <article class="listing-card">
              <div class="listing-top"><span class="category">{{readable(home.category)}}</span><jg-status-pill [label]="home.status" tone="neutral"/>
              @if(auth.isAuthenticated()){<button type="button" class="heart" [attr.aria-label]="favorites.has(home.listingId)?'Remove '+home.headline+' from saved homes':'Save '+home.headline" [attr.aria-pressed]="favorites.has(home.listingId)" [disabled]="!favorites.ready()||favorites.busy()" (click)="favorites.toggle(home.listingId)">{{favorites.has(home.listingId)?'♥':'♡'}}</button>}
              </div>
              <a class="listing-title" (click)="rememberDiscovery()" [routerLink]="['/property',home.listingId]" [queryParams]="{locality:home.locality,pincode:home.pincode,mode:mode(),from:'basic'}"><h3>{{home.headline}}</h3></a>
              <p class="listing-location"><span aria-hidden="true">⌖</span> {{home.locality}} · {{home.pincode}}</p>
              <p class="listing-price">{{money(home.askingAmountPaise)}} @if(home.transactionType==='Rent'){<small>{{i18n.t('property.month')}}</small>}</p>
              <div class="listing-facts"><span>{{home.areaValue}} {{readable(home.areaUnit)}}</span><span>{{readable(home.areaBasis)}}</span></div><p class="jg-copy unavailable-media">{{i18n.t('property.approvedUnavailable')}}</p>
              @if(mapView()&&hasLocation(home)){<a class="jg-action-secondary" [href]="mapLink(home)" target="_blank" rel="noopener noreferrer">Approximate locality map ↗</a>}
              <div class="card-actions"><a class="jg-action" (click)="rememberDiscovery()" [routerLink]="['/property',home.listingId]" [queryParams]="{locality:home.locality,pincode:home.pincode,mode:mode(),from:'basic'}">{{i18n.t('property.view')}} <span aria-hidden="true">→</span></a><button class="jg-action-secondary" [attr.aria-pressed]="selected().includes(home.listingId)" [disabled]="selected().length>=3&&!selected().includes(home.listingId)" (click)="toggleCompare(home.listingId)">{{selected().includes(home.listingId)?'Selected ✓':i18n.t('property.compare')}}</button></div>
            </article>
          }
        </div>}
        </div></div>
      </section>

      @if (comparison().length) {
        <section class="jg-panel" aria-labelledby="compare-properties-heading">
          <div class="jg-actions"><h2 id="compare-properties-heading">Compare homes ({{comparison().length}}/3)</h2><button class="jg-action-secondary" type="button" (click)="clearComparison()">{{i18n.t('property.clearComparison')}}</button><button class="jg-action-secondary" type="button" [disabled]="compareLoading()" (click)="loadComparison()">Refresh current facts</button></div>
          @if(compareLoading()){<p role="status">Checking current published properties.</p>}
          @else if(compareError()){<p class="jg-state-error" role="alert">{{i18n.label(compareError())}}</p>}
          @else if(compared().length){
            @if(compared().length!==comparison().length){<p role="status">One or more selected homes are no longer available for comparison.</p>}
            <p class="jg-copy">Asking amounts only. Unreturned costs are unknown, not zero. Compare areas with the same basis and unit.</p>
            <div class="comparison-scroll" tabindex="0" role="region" aria-label="Side-by-side property comparison"><table class="comparison-table"><thead><tr><th scope="col">Property details</th>@for(item of compared();track item.id){<th scope="col"><a (click)="rememberDiscovery()" [routerLink]="['/property',item.id]" [queryParams]="{from:'basic'}">{{item.headline}}</a></th>}</tr></thead><tbody>
              <tr><th scope="row">{{i18n.t('property.asking')}}</th>@for(item of compared();track item.id){<td>{{money(item.askingAmountPaise)}} @if(item.transactionType==='Rent'){/ month}</td>}</tr>
              <tr><th scope="row">{{i18n.t('filters.area')}}</th>@for(item of compared();track item.id){<td>{{item.areaValue}} {{readable(item.areaUnit)}} · {{readable(item.areaBasis)}}</td>}</tr>
              <tr><th scope="row">Type</th>@for(item of compared();track item.id){<td>{{readable(item.category)}}</td>}</tr>
              <tr><th scope="row">{{i18n.t('owner.location')}}</th>@for(item of compared();track item.id){<td>{{item.locality}} {{item.pincode}}</td>}</tr>
              <tr><th scope="row">{{i18n.t('owner.securityDeposit')}}</th>@for(item of compared();track item.id){<td>{{item.transactionType==='Rent'?cost(item.securityDepositPaise):i18n.t('common.notApplicable')}}</td>}</tr>
              <tr><th scope="row">{{i18n.t('owner.monthlyMaintenance')}}</th>@for(item of compared();track item.id){<td>{{cost(item.monthlyMaintenancePaise)}}</td>}</tr>
              <tr><th scope="row">BHK / furnishing</th>@for(item of compared();track item.id){<td>{{i18n.t('common.notReported')}}</td>}</tr>
              <tr><th scope="row">Selection</th>@for(item of compared();track item.id){<td><button class="jg-action-secondary" (click)="toggleCompare(item.id)" [attr.aria-label]="'Remove '+item.headline">{{i18n.t('common.remove')}}</button></td>}</tr>
            </tbody></table></div>
          }@else{<p>No selected homes are currently available for comparison. Refresh or return to results.</p>}
        </section>
      }
      <section class="jg-panel"><h2>{{i18n.t('home.allAreas')}}</h2>
        @if(zonesError()){<div class="jg-state-error"><p>Service zones could not be loaded.</p><button class="jg-action-secondary" (click)="loadZones()">{{i18n.t('common.retry')}}</button></div>}
        @else if(zonesLoading()){<p>Loading service areas…</p>}
        @else if(!zones().length){<p class="jg-copy">There are no enabled service zones to display.</p>}
        @else {<div class="jg-actions">@for(zone of zones();track zone.id){<button class="jg-action-secondary" (click)="chooseZone(zone)">{{zone.name}}</button>}</div>}
      </section>
    </div>
  `,
  styles:[`
    .discovery{gap:26px}.explore-ways{display:grid;gap:12px}.explore-ways h2{font-size:clamp(24px,2.5vw,30px)}.ideal-home-link{background:white;color:#142d35;text-decoration:none;display:flex;justify-content:space-between;align-items:center;gap:10px;border-radius:18px;padding:12px 14px;max-width:440px;min-height:56px}.ideal-home-link strong,.ideal-home-link small{display:block}.ideal-home-link small{color:#63777c;font-size:12px;margin-top:2px}.ideal-home-link>span:last-child{color:#136b60;font-size:24px;font-weight:700}
    .hero{position:relative;border-radius:30px;background:var(--jg-gradient-emerald);color:#fff;padding:clamp(18px,3vw,34px);display:grid;grid-template-columns:1fr;gap:22px;overflow:hidden}
    .hero::before{content:'';position:absolute;height:420px;width:420px;border:1px solid #ffffff15;border-radius:50%;top:-210px;right:-70px;box-shadow:0 0 0 60px #ffffff05,0 0 0 120px #ffffff04;pointer-events:none}
    .hero-content{position:relative;display:grid;gap:13px;max-width:700px}.hero h1{font-size:clamp(32px,4vw,52px);font-weight:750;letter-spacing:-.054em;line-height:1.08}.hero h1 em{font-style:normal;color:#b6ead4}.hero-content p{color:#d8ebe3;max-width:560px;font-size:clamp(14px,1.5vw,16px)}.hero-location{font-size:12px;font-weight:650;letter-spacing:.01em;color:#d1e8df}
    .hero-aside{position:relative;border-left:2px solid #66b399;padding:4px 0 5px 18px;display:grid;gap:8px;align-self:center}.hero-aside h2{font-size:22px;color:white;max-width:240px}.hero-aside p{font-size:13px;color:#d8ebe3}.aside-label{font-size:12px;color:#b6ead4}.sell-link{display:inline-flex;gap:14px;align-items:center;color:white;font-weight:650;text-decoration:none;min-height:44px}.sell-link span{font-size:19px}
    .search-panel{position:relative;background:white;color:#142d35;border-radius:24px;padding:12px 16px 16px;box-shadow:0 8px 24px #0002;display:grid;gap:10px}.search-mode{display:flex;gap:4px;align-items:center;border-bottom:1px solid #e0e8e1}.search-mode button,.search-mode a{font:inherit;font-weight:700;background:none;color:#52666b;border:0;text-decoration:none;min-height:44px;padding:8px 20px;cursor:pointer;border-bottom:3px solid transparent}.search-mode button.active{color:#0c5148;border-bottom-color:#136b60}.search-fields{display:grid;gap:9px;grid-template-columns:1fr 1fr;align-items:end}.search-location{grid-column:1/-1}.search-fields .jg-field small{font-size:11px;font-weight:400;color:#52666b}.search-submit{min-height:46px;gap:6px}.search-submit span{font-size:20px}
    .apartment-preview{display:grid;gap:12px;min-width:0}.apartment-photo-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.apartment-photo{margin:0;background:white;border:1px solid var(--jg-border-subtle);border-radius:22px;overflow:hidden;box-shadow:var(--jg-shadow-soft)}.apartment-photo a{display:block;overflow:hidden}.apartment-photo img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;transition:transform .2s ease}.apartment-photo a:hover img{transform:scale(1.025)}.apartment-photo figcaption{padding:10px 13px;font-weight:650;color:var(--jg-text-primary)}@media(max-width:640px){.apartment-photo-grid{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;padding-bottom:6px}.apartment-photo{flex:0 0 78%;scroll-snap-align:start}}
    .listing-photo{position:relative;margin:-17px -17px 2px;overflow:hidden;border-radius:24px 24px 0 0;background:#e8ede6}.listing-photo img{width:100%;height:auto;display:block;aspect-ratio:4/3;object-fit:cover}.photo-disclosure{position:absolute;bottom:10px;left:10px;background:#fff;color:#142d35;border-radius:5px;font-size:12px;font-weight:650;padding:4px 8px;box-shadow:0 1px 5px #0002}.preview-disclosure{flex-basis:100%;font-size:12px}
    .results-area{display:grid;gap:13px}.results-heading{display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap}.results-heading h2{font-size:clamp(23px,2.7vw,29px)}.results-heading p{margin-top:3px}.result-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0}.sort{width:155px}.sort select{min-height:44px}.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
    .filters{background:#fff;padding:16px;border-radius:22px;border:1px solid #dce5df;display:grid;gap:12px}.clear-link{border:0;background:transparent;color:#136b60;font-weight:650;cursor:pointer;min-height:44px}.filter-toggle{gap:6px}
    .property-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,285px),1fr));gap:15px}.listing-card{border:1px solid #dce5df;border-radius:16px;background:#fff;padding:17px;display:grid;gap:10px;min-width:0;box-shadow:var(--jg-shadow-soft);transition:box-shadow .16s}.listing-card:hover{box-shadow:var(--jg-shadow-raised)}.listing-top{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.category{font-size:12px;font-weight:650;color:#52666b;flex:1}.heart{width:44px;height:44px;flex-shrink:0;background:#f0f6f2;color:#136b60;border:0;border-radius:50%;font-size:23px;cursor:pointer}.heart:disabled{opacity:.55;cursor:not-allowed}.listing-title{color:#142d35;text-decoration:none}.listing-title h3{font-size:19px}.listing-location{color:#52666b;font-size:13px}.listing-price{font-size:25px;font-weight:750;letter-spacing:-.035em;color:#123e3c}.listing-price small{font-size:14px;font-weight:400}.listing-facts{display:flex;gap:12px;font-size:13px;color:#42625b;padding:9px 0;border-top:1px solid #e4ebe5;border-bottom:1px solid #e4ebe5;flex-wrap:wrap}.listing-facts span+span::before{content:'·';margin-right:12px}.card-actions{display:flex;gap:8px;flex-wrap:wrap}.card-actions .jg-action{flex:1;gap:8px}.empty-state{display:flex;align-items:center;gap:15px;border-radius:16px;background:white;border:1px solid #dce5df;padding:20px;flex-wrap:wrap}.empty-state>div:nth-child(2){flex:1;min-width:150px}.empty-symbol{height:48px;width:48px;border-radius:12px;background:#eaf2ec;color:#136b60;display:grid;place-items:center;font-size:28px}
    .discovery-shortcuts{display:grid;grid-template-columns:1fr;gap:10px}.discovery-shortcuts a{display:flex;align-items:center;gap:12px;padding:14px;background:#eaf2ec;border:1px solid #dce5df;border-radius:12px;color:#142d35;text-decoration:none;min-height:68px}.discovery-shortcuts a>span{font-size:23px;color:#136b60}.discovery-shortcuts div{flex:1}.discovery-shortcuts small{display:block;color:#52666b;font-size:12px}.discovery-shortcuts b{color:#136b60;font-size:18px}
    .comparison-scroll{overflow-x:auto}.comparison-table{width:100%;border-collapse:collapse;text-align:left}.comparison-table th,.comparison-table td{min-width:136px;padding:12px;border-bottom:1px solid #dde4df;vertical-align:top}
    @media(min-width:768px){.hero{grid-template-columns:1.8fr 1fr;gap:22px}.hero-aside{padding-left:24px}.search-panel{grid-column:1/-1;padding:12px 20px 18px}.search-fields{grid-template-columns:2fr 1fr auto;gap:12px}.search-location{grid-column:auto}.search-submit{min-width:160px}.discovery-shortcuts{grid-template-columns:1fr 1fr}}
    @media(max-width:480px){.hero{border-radius:18px;padding:19px 15px}.hero-aside{display:none}.hero h1{font-size:32px}.search-panel{padding:9px 11px 12px;border-radius:13px}.search-mode button,.search-mode a{padding:8px 14px}.result-tools{width:100%}.sort{flex:1;min-width:136px}.search-submit{padding:9px}.search-fields .jg-field{font-size:12px}.result-tools .jg-action-secondary{padding:9px 12px}.discovery{gap:19px}}
    .hero{border-radius:20px;background:linear-gradient(112deg,#123e3c,#136b60);padding:clamp(18px,2.6vw,30px)}.hero h1{font-size:clamp(30px,3.4vw,45px);max-width:630px}.hero::before{display:none}
    .result-layout{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;align-items:start}.result-column{min-width:0;display:grid;gap:12px}.filter-rail{display:none}.filter-fields{display:grid;gap:14px}.active-filters{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.active-filters:empty{display:none}.filter-chip{min-height:40px;border:1px solid #c6dbce;background:#e8f3ed;color:#123e3c;border-radius:999px;padding:6px 12px;font-weight:650;cursor:pointer}.filter-chip span{margin-left:6px}.mobile-filter-dialog{border:0;margin:auto auto 0;width:min(100%,560px);max-width:100%;max-height:85vh;overflow-y:auto;padding:20px;border-radius:20px 20px 0 0;color:#142d35;background:#fff;box-shadow:0 -8px 35px #142d3530}.mobile-filter-dialog[open]{display:grid;gap:14px}.mobile-filter-dialog::backdrop{background:#142d3570}.sheet-top{justify-content:flex-end}.property-grid.list-mode{grid-template-columns:1fr}.unavailable-media{font-size:12px}.listing-card .listing-price{order:0}
    @media(min-width:900px){.result-layout{grid-template-columns:265px minmax(0,1fr)}.filter-rail{display:grid;gap:14px;padding:17px 15px;background:#fff;border:1px solid #dce5df;border-radius:15px;position:sticky;top:84px;max-height:calc(100dvh - 100px);overflow:auto;overscroll-behavior:contain}.filter-toggle{display:none}.results-heading{position:relative;padding:9px 0}.property-grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,255px),1fr))}}
    @media(max-width:640px){.mobile-filter-dialog{padding:17px 16px max(20px,env(safe-area-inset-bottom))}.hero h1{font-size:30px}.card-actions{align-items:center}.result-tools{gap:6px}}
  `]
})
export class DiscoverPageComponent implements OnInit{
 readonly i18n=injectLocale(LocaleService);

  readonly auth=inject(AuthStateService);readonly favorites=inject(FavoritesState);
  private readonly api=inject(JioGharApiClient); private readonly fb=inject(FormBuilder);private readonly route=inject(ActivatedRoute);private readonly router=inject(Router);
  readonly mode=signal(1); readonly listings=signal<PublicListingSummaryDto[]>([]); readonly loading=signal(false); readonly error=signal('');
  readonly zones=signal<ServiceZoneDto[]>([]); readonly zonesLoading=signal(true); readonly zonesError=signal(false); readonly sort=signal('recent');
  readonly form=this.fb.nonNullable.group({locality:'',pincode:''});
  private searchSequence=0; private searchRequest?:Subscription;private compareRequest?:Subscription;private compareSequence=0;
  private appliedSearch={locality:'',pincode:''};
  private readonly navigation=inject(DiscoveryNavigationState);
  private readonly document=inject(DOCUMENT);
  private readonly destroyRef=inject(DestroyRef);
  private restoreY:number|null=null;
  private destroyed=false;
  rememberDiscovery(){
    this.navigation.remember({form:{...this.appliedSearch},mode:this.mode(),sort:this.sort(),min:this.minPrice(),max:this.maxPrice(),category:this.category(),areaBasis:this.areaBasis(),minArea:this.minArea(),maxArea:this.maxArea(),filtersOpen:this.filtersOpen(),mapView:this.mapView(),listView:this.listView(),selected:[...this.selected()],scrollY:this.document.defaultView?.scrollY??0});
  }
  private restoreScroll(){
    if(this.restoreY===null)return;
    const y=this.restoreY;this.restoreY=null;
    const win=this.document.defaultView;
    win?.requestAnimationFrame(()=>win.requestAnimationFrame(()=>{if(!this.destroyed)win.scrollTo({top:y,behavior:'auto'});}));
  }
  readonly filtersOpen=signal(false);readonly filterCount=computed(()=>[this.minPrice(),this.maxPrice(),this.category(),this.areaBasis(),this.minArea(),this.maxArea()].filter(Boolean).length);readonly minPrice=signal('');readonly maxPrice=signal('');readonly category=signal('');readonly areaBases=areaBases;readonly areaBasis=signal('');readonly minArea=signal('');readonly maxArea=signal('');readonly mapView=signal(false);readonly listView=signal(false);readonly selected=signal<string[]>([]);
  readonly categories=computed(()=>Array.from(new Set(this.listings().map(x=>x.category))));
  readonly rangeInvalid=computed(()=>!validRange(this.minPrice(),this.maxPrice()));
  readonly comparison = computed(() => {
    const homes = new Map(this.listings().map(home => [home.listingId, home]));
    return this.selected().flatMap(id => {
      const home = homes.get(id);
      return home ? [home] : [];
    });
  });
  readonly comparisonUsesDifferentAreaBases = computed(() => new Set(this.comparison().map(home => home.areaBasis)).size > 1);
  @ViewChild('filterDialog') private filterDialog?:ElementRef<HTMLDialogElement>;
  readonly draftMin=signal('');readonly draftMax=signal('');readonly draftCategory=signal('');readonly draftAreaBasis=signal('');readonly draftMinArea=signal('');readonly draftMaxArea=signal('');
  readonly validDraftPrice=computed(()=>validRange(this.draftMin(),this.draftMax()));readonly validDraftArea=computed(()=>validArea(this.draftAreaBasis(),this.draftMinArea(),this.draftMaxArea()));
  readonly draftInvalid=computed(()=>!this.validDraftPrice()||!this.validDraftArea());
  private readonly draftFilters=computed<LegacyRefinements>(()=>({min:this.draftMin(),max:this.draftMax(),category:this.draftCategory(),areaBasis:this.draftAreaBasis(),minArea:this.draftMinArea(),maxArea:this.draftMaxArea()}));
  readonly draftCount=computed(()=>refineReturnedHomes(this.listings(),this.draftFilters(),this.sort()).length);
  readonly compared=signal<ComparableListingDto[]>([]);readonly compareLoading=signal(false);readonly compareError=signal('');
  private syncDraft(){this.draftMin.set(this.minPrice());this.draftMax.set(this.maxPrice());this.draftCategory.set(this.category());this.draftAreaBasis.set(this.areaBasis());this.draftMinArea.set(this.minArea());this.draftMaxArea.set(this.maxArea());}
  openFilters(){this.syncDraft();this.filtersOpen.set(true);this.filterDialog?.nativeElement.showModal();}
  closeFilters(){this.filtersOpen.set(false);this.filterDialog?.nativeElement.close();}
  setDraftPrice(which:'min'|'max',event:Event){(which==='min'?this.draftMin:this.draftMax).set((event.target as HTMLInputElement).value);}
  setDraftAreaBasis(event:Event){const basis=(event.target as HTMLSelectElement).value;this.draftAreaBasis.set(basis);if(!basis){this.draftMinArea.set('');this.draftMaxArea.set('');}}
  clearDraft(){this.draftMin.set('');this.draftMax.set('');this.draftCategory.set('');this.draftAreaBasis.set('');this.draftMinArea.set('');this.draftMaxArea.set('');}
  categoryCount(category:string){return refineReturnedHomes(this.listings(),{...this.draftFilters(),category},'recent').length;}
  applyRefinements(){if(this.draftInvalid())return;this.minPrice.set(this.draftMin().trim());this.maxPrice.set(this.draftMax().trim());this.category.set(this.draftCategory());this.areaBasis.set(this.draftAreaBasis());this.minArea.set(this.draftMinArea().trim());this.maxArea.set(this.draftMaxArea().trim());this.closeFilters();this.rememberPublicFilters();}
  removeFilter(key:keyof LegacyRefinements){if(key==='min')this.minPrice.set('');else if(key==='max')this.maxPrice.set('');else if(key==='category')this.category.set('');else if(key==='areaBasis'){this.areaBasis.set('');this.minArea.set('');this.maxArea.set('');}else if(key==='minArea')this.minArea.set('');else if(key==='maxArea')this.maxArea.set('');this.syncDraft();this.rememberPublicFilters();}
  clearRefinements(){this.minPrice.set('');this.maxPrice.set('');this.category.set('');this.areaBasis.set('');this.minArea.set('');this.maxArea.set('');this.syncDraft();this.rememberPublicFilters();}
  toggleCompare(id:string){if(!this.listings().some(x=>x.listingId===id&&x.status==='Published'))return;this.selected.update(ids=>ids.includes(id)?ids.filter(x=>x!==id):ids.length<3?[...ids,id]:ids);this.loadComparison();}
  clearComparison(){this.selected.set([]);this.loadComparison();}
  loadComparison(){this.compareRequest?.unsubscribe();const ids=[...this.selected()],seq=++this.compareSequence;this.compared.set([]);this.compareError.set('');this.compareLoading.set(false);if(!ids.length)return;this.compareLoading.set(true);this.compareRequest=this.api.compareListings(ids).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({next:r=>{if(seq!==this.compareSequence)return;this.compareLoading.set(false);if(!validComparison(r,ids)){this.compareError.set('Comparison data could not be verified. Refresh to retry.');return;}this.compared.set(ids.flatMap(id=>r.filter(x=>x.id===id)));},error:()=>{if(seq!==this.compareSequence)return;this.compareLoading.set(false);this.compareError.set('Current comparison is unavailable. Refresh to retry.');}});}
  cost(paise:number|null){return paise===null?'Not reported':this.money(paise);}
  hasLocation(home:PublicListingSummaryDto){return Number.isFinite(home.approxLatitude)&&Number.isFinite(home.approxLongitude)&&Math.abs(home.approxLatitude)<=90&&Math.abs(home.approxLongitude)<=180;}
  mapLink(home:PublicListingSummaryDto){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(home.approxLatitude.toFixed(2)+','+home.approxLongitude.toFixed(2));}
  readonly ordered=computed(()=>refineReturnedHomes(this.listings(),{min:this.minPrice(),max:this.maxPrice(),category:this.category(),areaBasis:this.areaBasis(),minArea:this.minArea(),maxArea:this.maxArea()},this.sort()));
  private rememberPublicFilters(){const f=this.appliedSearch;void this.router.navigate([],{relativeTo:this.route,replaceUrl:true,queryParams:{intent:this.mode()===2?'rent':'buy',locality:f.locality||null,pin:f.pincode||null,min:this.minPrice()||null,max:this.maxPrice()||null,type:this.category()||null,basis:this.areaBasis()||null,areaMin:this.minArea()||null,areaMax:this.maxArea()||null,sort:this.sort()==='recent'?null:this.sort()}});}
  private restoreArea(basis='',min='',max=''){if(validArea(basis,min,max)){this.areaBasis.set(basis);this.minArea.set(min);this.maxArea.set(max);}}
  ngOnInit(){
    this.destroyRef.onDestroy(()=>{this.destroyed=true;});
    const saved=this.navigation.take();
    if(saved){this.form.patchValue(saved.form);this.mode.set(saved.mode);this.sort.set(saved.sort);this.minPrice.set(saved.min);this.maxPrice.set(saved.max);this.category.set(saved.category);this.filtersOpen.set(false);this.mapView.set(saved.mapView);this.listView.set(saved.listView??false);this.selected.set(saved.selected);this.restoreY=saved.scrollY;}
    else{const q=this.route.snapshot.queryParamMap;const min=q.get('min')??'',max=q.get('max')??'';this.mode.set(q.get('intent')==='rent'?2:1);this.form.patchValue({locality:(q.get('locality')??'').slice(0,120),pincode:(q.get('pin')??'').slice(0,6)});if(validRange(min,max)){this.minPrice.set(min);this.maxPrice.set(max);}this.category.set((q.get('type')??'').slice(0,80));this.sort.set(['low','high'].includes(q.get('sort')??'')?q.get('sort')!:'recent');}
    if(saved)this.restoreArea(saved.areaBasis,saved.minArea,saved.maxArea);else{const q=this.route.snapshot.queryParamMap;this.restoreArea(q.get('basis')??'',q.get('areaMin')??'',q.get('areaMax')??'');}
    this.syncDraft();this.search();this.loadZones();this.favorites.connect();
  }
  search(){this.searchRequest?.unsubscribe();this.compareRequest?.unsubscribe();this.compareSequence++;this.compared.set([]);this.compareLoading.set(false);this.compareError.set('');const {locality,pincode}=this.form.getRawValue(); const seq=++this.searchSequence;this.error.set('');
    if(pincode.trim()&&!/^\d{6}$/.test(pincode.trim())){this.listings.set([]);this.selected.set([]);this.loading.set(false);this.error.set('Enter a six-digit pincode or leave it blank.');return;}
    this.appliedSearch={locality:locality.trim(),pincode:pincode.trim()};this.loading.set(true);this.rememberPublicFilters();this.searchRequest=this.api.searchPublishedListings({transactionType:this.mode(),...this.appliedSearch}).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next:res=>{if(seq===this.searchSequence){const published=res.filter(x=>x.status==="Published"&&Number.isSafeInteger(x.askingAmountPaise)&&x.askingAmountPaise>=0);this.listings.set(published);this.selected.update(ids=>ids.filter(id=>published.some(x=>x.listingId===id)));this.loading.set(false);this.loadComparison();this.restoreScroll();}},
      error:()=>{if(seq===this.searchSequence){this.listings.set([]);this.error.set('Could not load published homes. Check your connection and try again.');this.loading.set(false);}}
    });
  }
  switchMode(mode:number){if(mode!==this.mode()){this.mode.set(mode);this.selected.set([]);this.clearRefinements();this.search();}}
  clear(){this.form.reset();this.clearRefinements();this.search();}
  chooseZone(zone:ServiceZoneDto){this.form.patchValue({locality:zone.name,pincode:''});this.search();}
  loadZones(){this.zonesLoading.set(true);this.zonesError.set(false);this.api.getServiceZones().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({next:r=>{this.zones.set(r);this.zonesLoading.set(false);},error:()=>{this.zonesError.set(true);this.zonesLoading.set(false);}});}
  setSort(event:Event){this.sort.set((event.target as HTMLSelectElement).value);this.rememberPublicFilters();}
  money(paise:number){return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(paise/100);}
  readable(value:string){return value.replace(/([a-z])([A-Z])/g,'$1 $2');}
}


