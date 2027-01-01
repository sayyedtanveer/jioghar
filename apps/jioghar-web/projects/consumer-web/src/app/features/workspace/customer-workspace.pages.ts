import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Observable } from 'rxjs';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import { JioGharApiClient } from 'api-client';
import { AuthStateService } from 'auth';
import { OwnerListingDto, VisitDto, InvoiceDto } from 'models';
import { JgStatusPillComponent } from 'ui';

class RemoteList<T> {
  private auth=inject(AuthStateService);private destroy=inject(DestroyRef);private seq=0;
  private scope=signal<{user:string;generation:number}|null>(null);private data=signal<T[]>([]);
  private pending=signal(false);private failure=signal('');
  private current=()=>{const s=this.scope();return !!s&&s.user===this.auth.user()?.id&&s.generation===this.auth.sessionGeneration();};
  readonly rows=computed(()=>this.current()?this.data():[]);readonly loading=computed(()=>this.current()&&this.pending());readonly error=computed(()=>this.current()?this.failure():'');
  load(source:Observable<T[]>){
    const user=this.auth.user()?.id;const generation=this.auth.sessionGeneration();const seq=++this.seq;
    this.scope.set(user?{user,generation}:null);this.data.set([]);this.failure.set('');this.pending.set(false);
    if(!user)return;this.pending.set(true);
    const active=()=>seq===this.seq&&this.current();
    source.pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next:items=>{if(!active())return;this.pending.set(false);if(!Array.isArray(items)){this.failure.set('The returned records could not be verified.');return;}this.data.set(items);},
      error:e=>{if(!active())return;this.pending.set(false);this.failure.set(e?.status===403?'You do not have permission to view these records.':e?.status===401?'Your session has expired. Sign in again.':'Could not load records. Check your connection and retry.');}
    });
  }
}
function money(paise:number){return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(paise/100);}

@Component({standalone:true,imports:[RouterLink,JgStatusPillComponent],template:`
<div class="jg-page">
 <header class="jg-workspace-banner"><div class="jg-heading-row"><div><h1>{{i18n.t('nav.myHomes')}}</h1><p>Manage listings and resume saved drafts on any device.</p></div><a class="jg-action" routerLink="/owner/list-property">List a property</a></div></header>
 @if(list.loading()){<div class="jg-skeleton" role="status" aria-label="Loading properties"></div>}
 @else if(list.error()){<div class="jg-state-error" role="alert">{{list.error()}}<div class="jg-actions"><button class="jg-action-secondary" (click)="reload()">{{i18n.t('common.retry')}}</button><a routerLink="/auth/sign-in">{{i18n.t('nav.signIn')}}</a></div></div>}
 @else if(!list.rows().length){<section class="jg-empty"><h2>No properties yet</h2><p class="jg-copy">Start a listing to save your property details.</p><a class="jg-action" routerLink="/owner/list-property">{{i18n.t('owner.start')}}</a></section>}
 @else {
 <div class="jg-heading-row"><h2>{{list.rows().length}} saved listing{{list.rows().length===1?'':'s'}}</h2><button type="button" class="jg-action-secondary" (click)="reload()">{{i18n.t('common.refresh')}}</button></div>
 <div class="jg-filter-rail" aria-label="Filter properties">@for(f of filters;track f){<button type="button" [attr.aria-pressed]="filter()===f" (click)="filter.set(f)">{{f}}</button>}</div>
 <div class="jg-grid-responsive">@for(item of visible();track item.id){<article class="jg-property-card"><div class="jg-heading-row"><p class="jg-section-title">{{i18n.status(item.transactionType)}}</p><jg-status-pill [label]="item.status" /></div><h2>{{item.headline}}</h2><p class="jg-copy">{{item.buildingOrSocietyName}} · {{item.locality}}</p><strong class="price">{{money(item.askingAmountPaise)}}</strong><dl class="jg-key-value"><div><dt>Revision</dt><dd>{{item.version}}</dd></div><div><dt>Owner approval</dt><dd>{{item.ownerApprovedCurrentRevision?'Recorded':'Not recorded'}}</dd></div></dl><div class="jg-actions">@if(item.status==='Draft'){<a class="jg-action" [routerLink]="['/owner/properties',item.id,'resume']">Resume draft</a>}<a [class]="item.status==='Draft'?'jg-action-secondary':'jg-action'" [routerLink]="['/owner/properties',item.id]">View record</a></div></article>}@empty{<section class="jg-empty"><h2>No matching listings</h2><button class="jg-action-secondary" (click)="filter.set('All')">Show all properties</button></section>}</div>
 }
 </div>`})
export class OwnerPropertiesPage implements OnInit {
 readonly i18n=injectLocale(LocaleService);

  private api=inject(JioGharApiClient);
  readonly list=new RemoteList<OwnerListingDto>();readonly money=money;
  readonly filters=['All','Drafts','Published','Other'] as const;readonly filter=signal<(typeof this.filters)[number]>('All');
  readonly visible=computed(()=>this.list.rows().filter(row=>this.filter()==='All'||this.filter()==='Drafts'&&row.status==='Draft'||this.filter()==='Published'&&row.status==='Published'||this.filter()==='Other'&&!['Draft','Published'].includes(row.status)));
  ngOnInit(){this.reload();}reload(){this.list.load(this.api.myListings());}
}

@Component({standalone:true,imports:[DatePipe,RouterLink,JgStatusPillComponent],template:`
<div class="jg-page"><header class="jg-heading-row"><div><h1>{{i18n.t('nav.myVisits')}}</h1><p class="jg-copy">Track your appointments and their confirmed outcomes.</p></div><button class="jg-action-secondary" (click)="reload()" [disabled]="list.loading()">{{i18n.t('common.refresh')}}</button></header>
 @if(list.loading()){<div class="jg-skeleton" role="status" aria-label="Loading visits"></div>}
 @else if(list.error()){<div class="jg-state-error" role="alert">{{list.error()}}<button class="jg-action-secondary" (click)="reload()">{{i18n.t('common.retry')}}</button></div>}
 @else if(!list.rows().length){<section class="jg-empty"><h2>No visits yet</h2><p class="jg-copy">Find a property and send an enquiry to begin arranging a visit.</p><a class="jg-action" routerLink="/discover">{{i18n.t('nav.discoverProperties')}}</a></section>}
 @else {
 <div class="jg-filter-rail" aria-label="Visit filters">@for(f of filters;track f){<button type="button" [attr.aria-pressed]="filter()===f" (click)="filter.set(f)">{{f}}</button>}</div>
 <div class="jg-record-list">@for(item of visible();track item.id){<article class="jg-record-row"><div><div class="jg-actions"><jg-status-pill [label]="item.status"/></div><h3>{{item.slotStartUtc|date:'EEEE, d MMM yyyy':'+0530'}}</h3><p class="jg-copy">{{item.slotStartUtc|date:'h:mm a':'+0530'}} – {{item.slotEndUtc|date:'h:mm a':'+0530'}} IST</p></div><div class="jg-actions"><a class="jg-action" [routerLink]="['/visits',item.id]">View visit</a></div></article>}@empty{<div class="jg-empty"><p>No visits match this filter.</p><button class="jg-action-secondary" (click)="filter.set('All')">Show all visits</button></div>}</div>
 }
 </div>`})
export class VisitsPage implements OnInit {
 readonly i18n=injectLocale(LocaleService);

  private api=inject(JioGharApiClient);readonly list=new RemoteList<VisitDto>();readonly filters=['All','Awaiting confirmation','Confirmed','Outcomes'] as const;readonly filter=signal<(typeof this.filters)[number]>('All');readonly visible=computed(()=>this.list.rows().filter(v=>this.filter()==='All'||this.filter()==='Awaiting confirmation'&&['Requested','AwaitingOwner'].includes(v.status)||this.filter()==='Confirmed'&&v.status==='Confirmed'||this.filter()==='Outcomes'&&['Completed','Cancelled','NoShow'].includes(v.status)));
  ngOnInit(){this.reload();}reload(){this.list.load(this.api.myVisits());}
}

@Component({standalone:true,imports:[DatePipe,RouterLink,JgStatusPillComponent],template:`
<div class="jg-page">
<header class="jg-workspace-banner"><h1>{{i18n.t('nav.myWorkspace')}}</h1><p>Keep your property journey, paperwork and service payments together.</p><div class="jg-actions"><a class="jg-action" routerLink="/deals">Open my deals</a><a class="jg-action-secondary" routerLink="/transaction-history">{{i18n.t('nav.activity')}}</a></div></header>
<div class="jg-journey-grid">
 <section class="jg-journey-group"><h2>{{i18n.t('nav.propertyActivity')}}</h2><nav class="jg-menu" [attr.aria-label]="i18n.t('nav.propertyActivity')"><a routerLink="/visits">{{i18n.t('nav.myVisits')}}</a><a routerLink="/offers">{{i18n.t('transaction.offers')}}</a><a routerLink="/saved">{{i18n.t('nav.saved')}}</a><a routerLink="/owner/properties">{{i18n.t('nav.myHomes')}}</a><a routerLink="/buyer/requirements">Buyer requirements</a></nav></section>
 <section class="jg-journey-group"><h2>{{i18n.t('nav.transactionSupport')}}</h2><nav class="jg-menu" [attr.aria-label]="i18n.t('nav.transactionSupport')"><a routerLink="/documents/uploads">{{i18n.t('nav.uploadCorrections')}}</a><a routerLink="/deals/readiness">Transaction requirements</a><a routerLink="/owner/confirmation">Owner confirmation</a><a routerLink="/custody-support">Keys and documents</a></nav></section>
 <section class="jg-journey-group"><h2>{{i18n.t('nav.financeAfter')}}</h2><nav class="jg-menu" [attr.aria-label]="i18n.t('nav.financeAfter')"><a routerLink="/loans/eligibility">Loan eligibility</a><a routerLink="/loans/planning">{{i18n.t('transaction.lenderPlan')}}</a><a routerLink="/loans/tracker">Loan tracker</a><a routerLink="/post-possession/utilities">{{i18n.t('transaction.utilityGuide')}}</a><a routerLink="/specialist-services">Specialist services</a></nav></section>
 <section class="jg-journey-group"><h2>{{i18n.t('nav.accountSupport')}}</h2><nav class="jg-menu" [attr.aria-label]="i18n.t('nav.accountSupport')"><a routerLink="/account/access">Account access and appeals</a><a routerLink="/notifications">{{i18n.t('nav.notifications')}}</a><a routerLink="/account/profile">My profile</a><a routerLink="/support">{{i18n.t('nav.supportGrievances')}}</a></nav></section>
</div>
<section class="jg-panel"><div class="jg-heading-row"><div><h2>Company service invoices</h2><p class="jg-copy">Company service fees only. Property price, rent and deposits are separate.</p></div><button class="jg-action-secondary" (click)="reload()" [disabled]="list.loading()">{{i18n.t('common.refresh')}}</button></div>
@if(list.loading()){<p aria-live="polite">Loading invoices.</p>}
@else if(list.error()){<div class="jg-state-error" role="alert">{{list.error()}}<button class="jg-action-secondary" (click)="reload()">{{i18n.t('common.retry')}}</button></div>}
@else if(!list.rows().length){<p class="jg-copy">No service invoices recorded.</p>}
@else {<div class="jg-record-list">@for(item of list.rows();track item.id){<article class="jg-record-row"><div><div class="jg-actions"><strong>{{item.invoiceNumber}}</strong><jg-status-pill [label]="item.status"/></div><p class="jg-record-amount">{{money(item.totalAmountPaise)}}</p><p class="jg-copy">Issued {{item.issuedAtUtc|date:'d MMM yyyy':'+0530'}} IST</p></div><a class="jg-action-secondary" [routerLink]="['/billing/invoices',item.id]">View invoice</a></article>}</div>}
</section></div>`})
export class WorkspacePage implements OnInit {
 readonly i18n=injectLocale(LocaleService);

  private api=inject(JioGharApiClient);readonly list=new RemoteList<InvoiceDto>();readonly money=money;
  ngOnInit(){this.reload();}reload(){this.list.load(this.api.myInvoices());}
}

@Component({standalone:true,imports:[RouterLink],template:`
<div class="jg-page"><h1>{{i18n.t('nav.saved')}}</h1><section class="jg-panel"><h2>Account-synced saved properties</h2><p>Saving homes across web and mobile requires the saved-properties service. It is not connected yet, so we won't show a misleading empty saved list.</p><a class="jg-action" routerLink="/discover">{{i18n.t('nav.discoverHomes')}}</a></section></div>`})
export class SavedPage {
 readonly i18n=injectLocale(LocaleService);
}

@Component({standalone:true,imports:[RouterLink],template:`
<div class="jg-page"><h1>{{i18n.t('auth.yourAccount')}}</h1><section class="jg-panel">
@if(auth.user();as user){<h2>{{user.fullName||'Signed-in account'}}</h2><p>Manage your JioGhar activity across web and mobile.</p><div class="jg-actions"><a class="jg-action-secondary" routerLink="/owner/properties">{{i18n.t('nav.myHomes')}}</a><a class="jg-action-secondary" routerLink="/workspace">{{i18n.t('nav.deals')}}</a></div>}
<p class="jg-copy">Profile editing, consent management and deletion requests require the corresponding account service.</p>
@if(error()){<div class="jg-state-error" role="alert">{{i18n.label(error())}}</div>}
<button class="jg-action" [disabled]="busy()" (click)="logout()">{{busy()?'Signing out…':i18n.t('nav.signOut')}}</button></section></div>`})
export class AccountPage {
 readonly i18n=injectLocale(LocaleService);

  readonly auth=inject(AuthStateService);private router=inject(Router);readonly busy=signal(false);readonly error=signal('');
  logout(){if(this.busy())return; this.busy.set(true);this.error.set('');this.auth.logout().subscribe({next:()=>{this.busy.set(false);void this.router.navigate(['/discover']);},error:()=>{this.busy.set(false);this.error.set('Could not confirm sign-out. Check your connection and retry.');}});}
}







