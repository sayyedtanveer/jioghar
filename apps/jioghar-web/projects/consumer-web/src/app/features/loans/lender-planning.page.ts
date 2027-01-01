import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JioGharApiClient } from 'api-client';
import { LenderChecklistDto, LenderDto } from 'models';
@Component({standalone:true,imports:[RouterLink],template:`
<div class="jg-page"><a routerLink="/workspace">{{i18n.t('nav.backWorkspace')}}</a><header><h1>{{i18n.t('transaction.planLoan')}}</h1><p class="jg-copy">JioGhar facilitates introductions; it is not a lender. Rates and fees are indicative and sanction is determined by the lender.</p><a routerLink="/loans/eligibility" class="jg-action-secondary">{{i18n.t('transaction.loanEstimate')}}</a><a routerLink="/loans/tracker" class="jg-action-secondary">{{i18n.t('transaction.loanUpdates')}}</a></header>
@if(loading()){<section class="jg-panel" role="status">Loading lender information…</section>}
@else if(error()){<section class="jg-state-error" role="alert">{{i18n.label(error())}}<button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></section>}
@else if(!lenders().length){<section class="jg-panel">No lender information returned.</section>}
@else {
 <section class="jg-grid-responsive">
   @for(lender of lenders(); track lender.lenderId){
     <article class="jg-panel">
       <h2>{{lender.name}}</h2>
       @if(lender.lenderId.endsWith('-DEV')){<p class="jg-copy">Development terms</p>}
       <dl class="jg-key-value">
         <div><dt>Indicative annual rate</dt><dd>{{lender.indicativeRatePercent}}%</dd></div>
         <div><dt>Effective period</dt><dd>{{lender.effectiveFrom}} to {{lender.expiresOn}}</dd></div>
       </dl>
       <p>{{lender.processingFeeNote}}</p>
       <p class="jg-copy">{{lender.referralFeeDisclosed ? lender.referralDisclosureText : 'Referral fee disclosure unavailable.'}}</p>
       <div class="jg-actions">
         <button class="jg-action-secondary" [attr.aria-pressed]="comparisonIds().includes(lender.lenderId)"
           (click)="toggleComparison(lender.lenderId)">
           {{comparisonIds().includes(lender.lenderId) ? 'Remove from comparison' : 'Compare lender'}}
         </button>
         <button class="jg-action-secondary" [disabled]="checkLoading()" (click)="select(lender)">{{i18n.t('common.viewChecklist')}}</button>
       </div>
     </article>
   }
 </section>
 @if(comparison().length){
  <section class="jg-panel" aria-labelledby="lender-comparison-title">
    <div class="jg-actions">
      <h2 id="lender-comparison-title">Compare lenders</h2>
      <button class="jg-action-secondary" (click)="comparisonIds.set([])">{{i18n.t('property.clearComparison')}}</button>
    </div>
    <div style="overflow-x:auto" tabindex="0" role="region" aria-label="Side-by-side lender comparison">
      <table style="width:100%;text-align:left;border-spacing:12px">
        <thead><tr><th scope="col">Term</th>
          @for(lender of comparison();track lender.lenderId){
            <th scope="col">{{lender.name}} @if(lender.lenderId.endsWith('-DEV')) { (development) }</th>
          }
        </tr></thead>
        <tbody>
          <tr><th scope="row">Indicative annual rate</th>@for(lender of comparison();track lender.lenderId){<td>{{lender.indicativeRatePercent}}%</td>}</tr>
          <tr><th scope="row">Processing fee</th>@for(lender of comparison();track lender.lenderId){<td>{{lender.processingFeeNote}}</td>}</tr>
          <tr><th scope="row">Effective period</th>@for(lender of comparison();track lender.lenderId){<td>{{lender.effectiveFrom}} to {{lender.expiresOn}}</td>}</tr>
          <tr><th scope="row">Referral fee disclosure</th>@for(lender of comparison();track lender.lenderId){<td>{{lender.referralFeeDisclosed ? lender.referralDisclosureText : i18n.t('status.unavailable')}}</td>}</tr>
        </tbody>
      </table>
    </div>
  </section>
 }
}
@if(selected();as lender){
  <section class="jg-panel" aria-labelledby="lender-checklist-title">
    <h2 id="lender-checklist-title">Checklist — {{lender.name}}</h2>
    @if(checkLoading()){<p role="status">Loading checklist.</p>}
    @else if(checkError()){<p class="jg-state-error" role="alert">{{checkError()}}</p><button class="jg-action-secondary" (click)="select(lender)">{{i18n.t('common.retry')}}</button>}
    @else { @if(checklist(); as list){
      <p role="status">{{preparedCodes().length}} of {{list.items.length}} items marked prepared in this session.</p>
      @for(item of list.items;track item.code){
        <div class="jg-property-card">
          <label><input type="checkbox" [checked]="preparedCodes().includes(item.code)" (change)="togglePrepared(item.code)"/> {{item.title}}</label>
          <p class="jg-copy">{{item.required ? 'Required by lender checklist' : 'Conditional or later milestone'}}</p>
        </div>
      } @empty {<p>No checklist items were returned for this lender.</p>}
    }}
    <p class="jg-copy">Readiness marks are for your own review. Provide documents through the authorized loan application workflow.</p>
  </section>
}
</div>`})
export class LenderPlanningPage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 private api=inject(JioGharApiClient);private destroy=inject(DestroyRef);
 readonly lenders=signal<LenderDto[]>([]);readonly loading=signal(true);readonly error=signal('');
 readonly selected=signal<LenderDto|null>(null);readonly checklist=signal<LenderChecklistDto|null>(null);readonly checkLoading=signal(false);readonly checkError=signal('');
 readonly comparisonIds = signal<string[]>([]);
 readonly preparedCodes = signal<string[]>([]);
 readonly comparison = computed(() => this.comparisonIds().flatMap(id => {
   const lender = this.lenders().find(item => item.lenderId === id);
   return lender ? [lender] : [];
 }));

 toggleComparison(id: string): void {
   this.comparisonIds.update(ids => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]);
 }

 togglePrepared(code: string): void {
   if (!this.checklist()?.items.some(item => item.code === code)) return;
   this.preparedCodes.update(codes => codes.includes(code) ? codes.filter(item => item !== code) : [...codes, code]);
 }

 ngOnInit(){this.load();}
 load(){this.loading.set(true);this.error.set('');this.api.lenders().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{this.lenders.set(r);this.loading.set(false);},error:()=>{this.loading.set(false);this.error.set('Lender information is unavailable.');}});}
 select(lender:LenderDto){if(this.checkLoading())return;this.selected.set(lender);this.preparedCodes.set([]);this.checklist.set(null);this.checkError.set('');this.checkLoading.set(true);this.api.lenderChecklist(lender.lenderId).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{this.checkLoading.set(false);if(r.lenderId===lender.lenderId)this.checklist.set(r);else this.checkError.set('The checklist did not match the selected lender.');},error:()=>{this.checkLoading.set(false);this.checkError.set('Could not load the checklist. Check your session and try again.');}});}
}

