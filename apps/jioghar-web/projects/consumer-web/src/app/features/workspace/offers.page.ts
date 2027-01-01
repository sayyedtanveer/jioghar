import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { FormsModule } from '@angular/forms';
import {switchMap,of,Observable,forkJoin} from 'rxjs';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { JioGharApiClient } from 'api-client';
import { AuthStateService } from 'auth';
import { OfferSummaryDto,permitsOfferAction,confirmsOfferAction } from 'models';
import { JgStatusPillComponent } from 'ui';

@Component({
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, JgStatusPillComponent,FormsModule],
  template: `
    <div class="jg-page">
      <a routerLink="/workspace">{{i18n.t('nav.backWorkspace')}}</a>
      <header class="jg-heading-row">
        <div><h1>{{i18n.t('transaction.offers')}}</h1><p class="jg-copy">Latest offers made or received on your properties.</p></div>
        <button class="jg-action-secondary" [disabled]="loading()" (click)="load()">{{i18n.t('common.refresh')}}</button>
      </header>

      @if (!auth.isAuthenticated()) {
        <a class="jg-action" routerLink="/auth/sign-in" [queryParams]="{returnUrl:'/offers'}">{{i18n.t('nav.signIn')}}</a>
      } @else if (loading()) {
        <div class="jg-skeleton" role="status" aria-label="Loading offers"></div>
      } @else if (error()) {
        <div class="jg-state-error" role="alert">{{i18n.label(error())}}<button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></div>
      } @else if (!offers().length) {
        <div class="jg-empty"><h2>No offers recorded yet</h2><p class="jg-copy">Your offer history will appear once an offer is recorded.</p><a routerLink="/discover" class="jg-action">{{i18n.t('nav.home')}}</a></div>
      } @else {
        @if(feedback()){<p role="status" class="jg-state-success">{{feedback()}}</p>}@if(actionError()){<p role="alert" class="jg-state-error">{{actionError()}}</p>}@if(dealId()){<a class="jg-action" [routerLink]="['/deals',dealId()]">Open agreed deal</a>}
        <div class="jg-record-list">
          @for (offer of offers(); track offer.id) {
            <article class="jg-record-row"><div>
              <jg-status-pill [label]="offer.status" />
              <p class="jg-record-amount">{{ offer.amountPaise / 100 | currency:'INR' }}</p>
              <p>Revision {{ offer.revisionNumber }} · Expires {{ offer.expiresAtUtc | date:'d MMM yyyy, h:mm a':'+0530' }} IST</p>
              <p class="jg-copy">Offer reference {{ offer.id }}</p>
              @if(actionable(offer)){<div class="jg-actions">@if(isBuyer(offer)){<button class="jg-action-secondary" (click)="choose(offer,'withdraw')" [disabled]="actionBusy()">Withdraw offer</button>}@else if(isOwner(offer)){<button class="jg-action-secondary" (click)="choose(offer,'reject')" [disabled]="actionBusy()">Reject offer</button>@if(offer.status==='Submitted'){<button class="jg-action-secondary" (click)="choose(offer,'counter')" [disabled]="actionBusy()">{{i18n.t('transaction.offerPrice')}}</button><button class="jg-action" (click)="choose(offer,'accept')" [disabled]="actionBusy()">Accept offer</button>}@else{<p class="jg-copy">Negotiation is awaiting the counterparty workflow.</p>}}</div>}
              @if(target()?.id===offer.id){<section class="jg-panel"><h3>Confirm {{action()}}</h3><p>Revision {{offer.revisionNumber}} · {{offer.amountPaise/100|currency:'INR'}}</p>@if(action()==='counter'){<label class="jg-field">Counter amount (INR)<input type="number" min=".01" step=".01" [(ngModel)]="counterAmount"/></label><label class="jg-field">Valid through IST<input type="date" [(ngModel)]="counterExpiry"/></label>}@if(action()==='accept'){<p>This records agreement of the offer and creates a deal; it does not transfer title or collect property consideration.</p>}<button class="jg-action" [disabled]="actionBusy()||(action()==='counter'&&!validCounter())" (click)="act()">Confirm {{action()}}</button><button class="jg-action-secondary" [disabled]="actionBusy()" (click)="target.set(null)">{{i18n.t('common.back')}}</button></section>}
              </div><a class="jg-action-secondary" [routerLink]="['/property', offer.listingId]">{{i18n.t('nav.viewProperty')}}</a>
            </article>
          }
        </div>
      }
    </div>
  `
})
export class OffersPage implements OnInit {
 readonly i18n=injectLocale(LocaleService);

  private readonly api = inject(JioGharApiClient);
  private readonly destroy = inject(DestroyRef);
  readonly auth = inject(AuthStateService);
  private readonly result = signal<{ account: string; generation:number; offers: OfferSummaryDto[] } | null>(null);
  readonly offers = computed(() => {
    const result = this.result();
    return result && result.account === this.auth.user()?.id && result.generation===this.auth.sessionGeneration() ? result.offers : [];
  });
  readonly loading = signal(false);
  readonly error = signal('');

  readonly target=signal<OfferSummaryDto|null>(null);readonly action=signal<'withdraw'|'reject'|'accept'|'counter'>('withdraw');readonly actionBusy=signal(false);readonly actionError=signal('');readonly feedback=signal('');readonly dealId=signal('');counterAmount:number|null=null;counterExpiry='';private uncertain=new Set<string>();
  isBuyer(o:OfferSummaryDto){return !!o.buyerUserId&&o.buyerUserId===this.auth.user()?.id&&this.auth.hasAnyRole(['BuyerTenant']);}
  isOwner(o:OfferSummaryDto){return !!o.buyerUserId&&o.buyerUserId!==this.auth.user()?.id&&this.auth.hasAnyRole(['Owner']);}
  actionable(o:OfferSummaryDto){return ['Submitted','Countered'].includes(o.status)&&Date.parse(o.expiresAtUtc)>Date.now()&&!this.uncertain.has(o.id);}
  choose(o:OfferSummaryDto,a:'withdraw'|'reject'|'accept'|'counter'){if(!this.actionable(o)||this.actionBusy())return;this.target.set(o);this.action.set(a);this.counterAmount=o.amountPaise/100;this.counterExpiry='';this.feedback.set('');this.actionError.set('');}
  validCounter(){const n=this.counterAmount,p=n===null?0:Math.round(n*100);return n!==null&&p>0&&Number.isSafeInteger(p)&&Math.abs(n*100-p)<1e-6&&/^\d{4}-\d{2}-\d{2}$/.test(this.counterExpiry)&&Date.parse(this.counterExpiry+'T23:59:59+05:30')>Date.now();}
  act(){const o=this.target(),a=this.action(),gen=this.auth.sessionGeneration();if(!o||this.actionBusy()||!this.actionable(o)|| (a==='withdraw'?!this.isBuyer(o):!this.isOwner(o)) || (['accept','counter'].includes(a)&&o.status!=='Submitted')||(a==='counter'&&!this.validCounter()))return;this.actionBusy.set(true);this.actionError.set('');this.feedback.set('');
  const counterPaise=a==='counter'?Math.round(this.counterAmount!*100):undefined,counterExpiry=a==='counter'?new Date(this.counterExpiry+'T23:59:59+05:30').toISOString():undefined;
  forkJoin({rows:this.api.myOffers(),detail:this.api.offerDetail(o.id)}).pipe(switchMap(({rows,detail})=>{const fresh=rows.find(x=>x.id===o.id),actor=this.auth.user()?.id;const roles=['Owner','BuyerTenant'].filter(role=>this.auth.hasAnyRole([role]));if(gen!==this.auth.sessionGeneration()||!actor||!fresh||!permitsOfferAction(o,fresh,detail,a,actor,roles))throw Error('stale');const req:Observable<unknown>=a==='accept'?this.api.acceptOffer(o.id,o.revisionNumber):a==='reject'?this.api.rejectOffer(o.id):a==='withdraw'?this.api.withdrawOffer(o.id):this.api.counterOffer(o.id,counterPaise!,counterExpiry!);return req;}),switchMap(result=>gen===this.auth.sessionGeneration()?forkJoin({rows:this.api.myOffers(),detail:this.api.offerDetail(o.id)}).pipe(switchMap(({rows,detail})=>of({rows,detail,result}))):of(null)),takeUntilDestroyed(this.destroy)).subscribe({next:r=>{this.actionBusy.set(false);if(gen!==this.auth.sessionGeneration()||!r)return;this.target.set(null);const current=r.rows.find(x=>x.id===o.id);const expected={accept:'Accepted',reject:'Rejected',withdraw:'Withdrawn',counter:'Countered'}[a];if(current&&confirmsOfferAction(o,current,r.detail,a,counterPaise,counterExpiry)){this.feedback.set('Offer status confirmed: '+expected);if(a==='accept'){const receipt=r.result as {dealId?:string};if(receipt?.dealId)this.dealId.set(receipt.dealId);}}else{this.uncertain.add(o.id);this.actionError.set('Outcome uncertain. Check offers and deals before retrying.');}this.load();},error:()=>{this.actionBusy.set(false);if(gen!==this.auth.sessionGeneration())return;this.uncertain.add(o.id);this.target.set(null);this.actionError.set('Offer changed or the outcome could not be confirmed. Check offers and deals before attempting another action.');this.load();}});}
  ngOnInit(): void { this.load(); }

  load(): void {
    const account = this.auth.user()?.id;
    if (!account || this.loading()) return;

    const generation = this.auth.sessionGeneration();
    this.loading.set(true);
    this.error.set('');
    this.result.set(null);
    this.api.myOffers().pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: offers => {
        this.loading.set(false);
        if (generation === this.auth.sessionGeneration()) this.result.set({ account, generation, offers });
      },
      error: () => {
        this.loading.set(false);
        if (generation === this.auth.sessionGeneration()) this.error.set('Could not load offers. Try again.');
      }
    });
  }
}
