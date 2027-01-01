import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import {Component,DestroyRef,OnInit,computed,inject,signal} from '@angular/core';
import {CurrencyPipe,DatePipe} from '@angular/common';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {of,switchMap} from 'rxjs';
import {JioGharApiClient} from 'api-client';
import {AuthStateService} from 'auth';
import {InvoiceReceiptDto} from 'models';
import {JgStatusPillComponent} from 'ui';
@Component({standalone:true,imports:[CurrencyPipe,DatePipe,RouterLink,JgStatusPillComponent],template:`
<div class="jg-page" style="max-width:800px"><a [routerLink]="['/billing/invoices',id]">Back to invoice</a><h1>Payment status and receipt</h1><p class="jg-copy">Only the backend can confirm payment capture. Never rely on a payment return screen alone.</p>
@if(loading()){<div class="jg-skeleton" role="status" aria-label="Checking payment records"></div>}@else if(error()){<section class="jg-state-error" role="alert">{{i18n.label(error())}}<button class="jg-action-secondary" (click)="load()">Check again</button></section>}@else{@if(receipt();as r){<section class="jg-panel"><div class="jg-heading-row"><div><p class="jg-copy">Company service invoice</p><h2>{{r.invoiceNumber}}</h2></div><jg-status-pill [label]="r.status"/></div><div class="jg-fact-strip"><p class="jg-copy">Service invoice total</p><strong class="jg-record-amount">{{r.totalAmountPaise/100|currency:'INR':'symbol':'1.2-2'}}</strong></div><dl class="jg-key-value"><div><dt>Captured payment records</dt><dd>{{r.capturedPaise/100|currency:'INR':'symbol':'1.2-2'}}</dd></div><div><dt>Invoice issued</dt><dd>{{r.issuedAtUtc|date:'d MMM yyyy':'+0530'}} IST</dd></div></dl>@if(r.status==='Paid'&&r.capturedPaise>=r.totalAmountPaise){<p class="jg-state-success">Invoice is marked paid by the server, with captured payment records. Refunds and official tax-receipt evidence are separate.</p>}@else{<p class="jg-details-note">Full payment is not confirmed by this record. Do not make another payment until the previous payment attempt is reconciled.</p>}<button class="jg-action" (click)="load()">Refresh payment status</button></section>}@else{<section class="jg-panel"><h2>{{i18n.t('transaction.invoiceUnavailable')}}</h2><a routerLink="/workspace" class="jg-action-secondary">View my invoices</a></section>}}
<section class="jg-panel"><h2>Service fees only</h2><p>Property consideration, rent and deposits are not collected here. Payment initiation, official tax receipt and refund detail require the verified provider workflow.</p><a class="jg-action-secondary" routerLink="/support">{{i18n.t('transaction.getBillingHelp')}}</a></section></div>`})
export class PaymentStatusPage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 private api=inject(JioGharApiClient);private route=inject(ActivatedRoute);private auth=inject(AuthStateService);private destroy=inject(DestroyRef);
 readonly id=this.route.snapshot.paramMap.get('id')??'';private data=signal<InvoiceReceiptDto|null>(null);private scope=signal<{user:string;generation:number}|null>(null);private seq=0;
 private current=()=>{const s=this.scope();return !!s&&s.user===this.auth.user()?.id&&s.generation===this.auth.sessionGeneration();};
 readonly receipt=computed(()=>this.current()?this.data():null);readonly loading=signal(false);readonly error=signal('');
 ngOnInit(){this.load();}load(){const user=this.auth.user()?.id;const seq=++this.seq;this.scope.set(user?{user,generation:this.auth.sessionGeneration()}:null);this.data.set(null);this.error.set('');this.loading.set(false);if(!user||!this.id||this.auth.hasAnyRole(['Administrator','FinanceUser'])){this.error.set('Payer access is required.');return;}this.loading.set(true);const active=()=>seq===this.seq&&this.current();
 this.api.myInvoices().pipe(switchMap(rows=>active()&&Array.isArray(rows)&&rows.some(r=>r.id===this.id)?this.api.invoiceReceipt(this.id):of(null)),takeUntilDestroyed(this.destroy)).subscribe({next:r=>{if(!active())return;this.loading.set(false);if(!r)return;if(r.id!==this.id||!r.invoiceNumber||!r.status||!Number.isSafeInteger(r.totalAmountPaise)||r.totalAmountPaise<0||!Number.isSafeInteger(r.capturedPaise)||r.capturedPaise<0){this.error.set('Payment record could not be confirmed.');return;}this.data.set(r);},error:()=>{if(!active())return;this.loading.set(false);this.error.set('Could not verify payment records. Retry or contact support.');}});}
}

