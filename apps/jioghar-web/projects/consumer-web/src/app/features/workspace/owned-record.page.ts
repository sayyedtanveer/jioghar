import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import {VisitActionsComponent} from './visit-actions.component';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JioGharApiClient } from 'api-client';
import { AuthStateService } from 'auth';
import { InvoiceDto, VisitDto, OwnerListingDto, OwnerDraftProgress } from 'models';
import { JgStatusPillComponent } from 'ui';
type Kind='visit'|'invoice'|'listing';
@Component({standalone:true,imports:[CurrencyPipe,DatePipe,RouterLink,JgStatusPillComponent,VisitActionsComponent],template:`
<div class="jg-page" style="max-width:780px">
<a [routerLink]="kind==='visit'?'/visits':kind==='listing'?'/owner/properties':'/workspace'">Back to {{kind==='visit'?'my visits':kind==='listing'?'my properties':'workspace'}}</a>
<h1>{{kind==='visit'?'Property visit':kind==='listing'?'My listing record':'Service invoice'}}</h1>
@if(!auth.isAuthenticated()){<section class="jg-panel"><h2>{{i18n.t('common.signInContinue')}}</h2><a class="jg-action" routerLink="/auth/sign-in">{{i18n.t('nav.signIn')}}</a></section>}
@else if(loading()){<section class="jg-panel" role="status">Retrieving your record.</section>}
@else if(error()){<section class="jg-state-error" role="alert">{{i18n.label(error())}} <button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></section>}
@else {
 @if(visit();as v){<section class="jg-panel"><jg-status-pill [label]="v.status"/><h2>{{v.slotStartUtc|date:'EEEE, d MMM yyyy':'+0530'}}</h2><p>{{v.slotStartUtc|date:'h:mm a':'+0530'}} - {{v.slotEndUtc|date:'h:mm a':'+0530'}} IST</p><p class="jg-copy">Visit reference: {{v.id}}</p><p>{{visitGuidance(v.status)}}</p><div class="jg-actions"><a class="jg-action-secondary" [routerLink]="['/property',v.listingId]">{{i18n.t('nav.viewProperty')}}</a><button class="jg-action-secondary" (click)="load()">{{i18n.t('common.refreshStatus')}}</button></div></section>
 @if(['Requested','AwaitingOwner','Confirmed'].includes(v.status)){<jg-visit-actions [listingId]="v.listingId" [visit]="v" (changed)="load()"/>}
 <section class="jg-panel"><h2>Visit assistance</h2><p>Use the available controls for visit changes. Outcome feedback can be raised with the visit coordination service. If you need help or dispute the recorded outcome, contact support with the visit reference above.</p><a class="jg-action" routerLink="/support">{{i18n.t('transaction.support')}}</a></section>}
 @else if(kind==='visit'){<section class="jg-panel"><h2>Visit unavailable</h2><p>This visit was not returned for your account. It may no longer be accessible.</p><a class="jg-action-secondary" routerLink="/visits">View my visits</a></section>}
 @if(invoice();as i){<section class="jg-panel"><jg-status-pill [label]="i.status"/><h2>{{i.invoiceNumber}}</h2><strong class="price">{{i.totalAmountPaise/100|currency:'INR':'symbol':'1.2-2'}}</strong><p>Issued {{i.issuedAtUtc|date:'d MMM yyyy':'+0530'}} IST</p><p class="jg-copy">Reference: {{i.id}}</p><p>Company service fees only. Property price, rent and deposit are not collected here.</p><button class="jg-action-secondary" (click)="load()">{{i18n.t('common.refreshStatus')}}</button></section>
 <section class="jg-panel"><h2>Payment and receipts</h2><p>Check captured payment records directly from the server.</p><a class="jg-action" [routerLink]="['/billing/invoices',i.id,'payment-status']">Check payment and receipt</a><div class="jg-actions"><a class="jg-action-secondary" [routerLink]="['/deals',i.dealId]">View associated deal</a><a class="jg-action" routerLink="/support">{{i18n.t('transaction.getBillingHelp')}}</a></div></section>}
 @else if(kind==='invoice'){<section class="jg-panel"><h2>{{i18n.t('transaction.invoiceUnavailable')}}</h2><p>This invoice was not returned for your account.</p><a class="jg-action-secondary" routerLink="/workspace">View my workspace</a></section>}
 @if(listing();as l){<section class="jg-panel"><jg-status-pill [label]="l.status"/><h2>{{l.headline}}</h2><p>{{l.buildingOrSocietyName}}, {{l.locality}} {{l.pincode}}</p><strong class="price">{{l.askingAmountPaise/100|currency:'INR':'symbol':'1.2-2'}}</strong><dl class="jg-key-value"><div><dt>{{i18n.t('owner.transaction')}}</dt><dd>{{i18n.status(l.transactionType)}}</dd></div><div><dt>Revision</dt><dd>{{l.version}}</dd></div><div><dt>Current revision owner approval</dt><dd>{{l.ownerApprovedCurrentRevision?'Recorded':'Not recorded'}}</dd></div></dl><p class="jg-copy">Listing reference: {{l.id}}</p><button class="jg-action-secondary" (click)="load()">Refresh record</button></section>
 <section class="jg-panel"><h2>Saved draft progress</h2>
 @if(progress();as draft){<p>Saved wizard step {{draft.draftStep}} of 10</p><p>Area: {{draft.areaValue}} {{draft.areaUnit}} ({{draft.areaBasis}})</p>}
 @else {<p role="status">{{i18n.label(progressMessage())}}</p>}
 @if(['Draft','ChangesRequested','Paused'].includes(l.status)){<p>Resume the saved preparation using the latest server revision.</p><a class="jg-action" [routerLink]="['/owner/properties',l.id,'resume']">{{i18n.t('owner.resume')}}</a>}<a class="jg-action-secondary" [routerLink]="['/owner/properties',l.id,'documents']">{{i18n.t('common.viewChecklist')}}</a><a class="jg-action-secondary" [routerLink]="['/owner/properties',l.id,'visits']">{{i18n.t('transaction.propertyVisits')}}</a><a class="jg-action-secondary" [routerLink]="['/owner/properties',l.id,'insights']">{{i18n.t('insights.title')}}</a><a class="jg-action-secondary" [routerLink]="['/owner/properties',l.id,'history']">Preview and changes</a><a class="jg-action" routerLink="/support">Get help with this listing</a></section>}
 @else if(kind==='listing'){<section class="jg-panel"><h2>Listing unavailable</h2><p>This record was not returned for your owner account.</p><a class="jg-action-secondary" routerLink="/owner/properties">View my properties</a></section>}
}
</div>`})
export class OwnedRecordPage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 readonly auth=inject(AuthStateService);private api=inject(JioGharApiClient);private route=inject(ActivatedRoute);private destroy=inject(DestroyRef);
 readonly kind=this.route.snapshot.data['kind'] as Kind;readonly loading=signal(true);readonly error=signal('');private owner=signal<string|null>(null);
 private readonly draftProgress = signal<OwnerDraftProgress | null>(null);
 readonly progress = computed(() => this.owner() === this.auth.user()?.id ? this.draftProgress() : null);
 readonly progressMessage = signal('');
 private v=signal<VisitDto|null>(null);private i=signal<InvoiceDto|null>(null);private l=signal<OwnerListingDto|null>(null);private request=0;
 readonly visit=computed(()=>this.owner()===this.auth.user()?.id?this.v():null);readonly invoice=computed(()=>this.owner()===this.auth.user()?.id?this.i():null);readonly listing=computed(()=>this.owner()===this.auth.user()?.id?this.l():null);
 ngOnInit(){this.route.paramMap.pipe(takeUntilDestroyed(this.destroy)).subscribe(()=>this.load());}
 load(){const account=this.auth.user()?.id;const id=this.route.snapshot.paramMap.get('id');const seq=++this.request;this.v.set(null);this.i.set(null);this.l.set(null);this.draftProgress.set(null);this.progressMessage.set('');this.owner.set(account??null);this.error.set('');this.loading.set(!!account);if(!account)return;
 const current=()=>seq===this.request&&account===this.auth.user()?.id;
 const done=()=>{if(current())this.loading.set(false);};const fail=(e:{status?:number})=>{if(current()){this.loading.set(false);this.error.set(e.status===401?'Your session needs recovery.':e.status===403?'Access is unavailable.':'Record could not be retrieved. Retry.');}};
 if(this.kind==='visit')this.api.myVisits().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:rows=>{if(current()){this.v.set(rows.find(x=>x.id===id)??null);done();}},error:fail});
 else if(this.kind==='invoice')this.api.myInvoices().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:rows=>{if(current()){this.i.set(rows.find(x=>x.id===id)??null);done();}},error:fail});
 else this.api.myListings().pipe(takeUntilDestroyed(this.destroy)).subscribe({
   next: rows => {
     if (!current()) return;
     const listing = rows.find(row => row.id === id) ?? null;
     this.l.set(listing);
     done();
     if (!listing) return;
     this.progressMessage.set('Loading saved draft progress.');
     this.api.ownerDraftProgress(listing).pipe(takeUntilDestroyed(this.destroy)).subscribe({
       next: progress => {
         if (!current()) return;
         this.draftProgress.set(progress);
         this.progressMessage.set(progress ? '' : 'Saved wizard step is unavailable.');
       },
       error: () => {
         if (current()) this.progressMessage.set('Could not load draft progress. Refresh the record to retry.');
       }
     });
   },
   error: fail
 });
 }
 visitGuidance(status:string){switch(status){case 'Requested':case 'AwaitingOwner':return 'Your slot is not confirmed. Wait for coordination before travelling.';case 'Confirmed':return 'The server has recorded a confirmed visit. Meeting access and coordinator details are not yet provided here.';case 'Cancelled':return 'This visit is recorded as cancelled.';case 'Completed':return 'The server records this visit as completed.';case 'NoShow':return 'The server records a no-show. Contact support if the record is incorrect.';default:return 'The status shown is the latest record returned by JioGhar.';}}
}





