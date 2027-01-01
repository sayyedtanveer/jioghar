import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import {Component,DestroyRef,OnInit,computed,inject,signal} from '@angular/core';
import {CurrencyPipe,DatePipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {Observable} from 'rxjs';
import {AuthStateService} from 'auth';
import {JioGharApiClient} from 'api-client';
import {MyEnquiryDto,MyQuoteDto,IdentityCaseStatusDto} from 'models';
import {JgStatusPillComponent} from 'ui';
@Component({standalone:true,imports:[CurrencyPipe,DatePipe,RouterLink,JgStatusPillComponent],template:`
<div class="jg-page"><a routerLink="/workspace">Back to my workspace</a><header class="jg-heading-row"><div><h1>{{i18n.t('nav.activity')}}</h1><p class="jg-copy">Your account activity, enquiries and service quotes.</p></div></header>
@if(!auth.isAuthenticated()){<a class="jg-action" routerLink="/auth/sign-in">{{i18n.t('nav.signIn')}}</a>}
@else{<div class="jg-filter-rail" aria-label="Activity sections">@for(t of sections;track t){<button type="button" [attr.aria-pressed]="section()===t" (click)="section.set(t)">{{t}}</button>}</div>
@if(section()==='Identity'){<section class="jg-panel"><header class="jg-actions"><h2>Identity verification</h2><button [disabled]="identity.loading()" class="jg-action-secondary" (click)="loadIdentity()">{{i18n.t('common.refresh')}}</button></header><p class="jg-copy">Identity verification is separate from property ownership authority, broker-risk clearance and legal title.</p>
@if(identity.loading()){<p role="status">Loading verification history.</p>}@else if(identity.error()){<p class="jg-state-error" role="alert">{{identity.error()}}</p><button class="jg-action-secondary" (click)="loadIdentity()">{{i18n.t('common.retry')}}</button>}@else{@for(i of identity.rows();track i.id){<article class="jg-property-card"><jg-status-pill [label]="i.status"/>@if(i.reviewedAtUtc){<p>Reviewed {{i.reviewedAtUtc|date:'d MMM yyyy, h:mm a':'+0530'}} IST</p>}<p class="jg-copy">Verification reference: {{i.id}}</p></article>}@empty{<p>No identity verification cases recorded.</p>}}
<a class="jg-action-secondary" routerLink="/support">Get verification help</a></section>
}@else if(section()==='Enquiries'){<section class="jg-panel"><header class="jg-heading-row"><h2>Property enquiries</h2><button [disabled]="enquiries.loading()" class="jg-action-secondary" (click)="loadEnquiries()">{{i18n.t('common.refresh')}}</button></header>
@if(enquiries.loading()){<p role="status">Loading enquiries.</p>}@else if(enquiries.error()){<p class="jg-state-error" role="alert">{{enquiries.error()}}</p><button class="jg-action-secondary" (click)="loadEnquiries()">{{i18n.t('common.retry')}}</button>}@else{@for(e of enquiries.rows();track e.id){<article class="jg-property-card"><jg-status-pill [label]="e.status"/><p>Requested timeline: {{e.intendedTimeline}}</p><p>Submitted {{e.createdAt|date:'d MMM yyyy, h:mm a':'+0530'}} IST</p><p>Relationship manager: {{e.assignedRmUserId?'Assigned':'Awaiting assignment'}}</p><a class="jg-action-secondary" [routerLink]="['/property',e.listingId]">{{i18n.t('nav.viewProperty')}}</a></article>}@empty{<p>No enquiries recorded for this account.</p><a class="jg-action" routerLink="/discover">{{i18n.t('nav.discoverProperties')}}</a>}}
</section>
}@else{<section class="jg-panel"><header class="jg-heading-row"><h2>Company service quotes</h2><button [disabled]="quotes.loading()" class="jg-action-secondary" (click)="loadQuotes()">{{i18n.t('common.refresh')}}</button></header><p class="jg-copy">Service fees only; not property consideration, rent or deposits.</p>
@if(quotes.loading()){<p role="status">Loading service quotes.</p>}@else if(quotes.error()){<p class="jg-state-error" role="alert">{{quotes.error()}}</p><button class="jg-action-secondary" (click)="loadQuotes()">{{i18n.t('common.retry')}}</button>}@else{@for(q of quotes.rows();track q.id){<article class="jg-property-card"><jg-status-pill [label]="q.status"/><p>Base fee: {{q.baseFeePaise/100|currency:'INR':'symbol':'1.2-2'}}</p><p>Tax: {{q.taxPaise/100|currency:'INR':'symbol':'1.2-2'}}</p><p>Quote expiry: {{q.expiresAtUtc|date:'d MMM yyyy, h:mm a':'+0530'}} IST</p><a class="jg-action-secondary" routerLink="/owner/properties">My property records</a><a class="jg-action-secondary" routerLink="/support">Ask about this quote</a></article>}@empty{<p>No service quotes recorded for this account.</p>}}
</section>}}
</div>`})
export class TransactionHistoryPage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 readonly auth=inject(AuthStateService);private api=inject(JioGharApiClient);private destroy=inject(DestroyRef);
 private state<T>(){const result=signal<{user:string;generation:number;rows:T[]}|null>(null);return {result,loading:signal(false),error:signal(''),seq:0,rows:computed(()=>{const r=result();return r&&r.user===this.auth.user()?.id&&r.generation===this.auth.sessionGeneration()?r.rows:[];})};}
 readonly sections=['Identity','Enquiries','Service quotes'] as const;readonly section=signal<(typeof this.sections)[number]>('Identity');
 readonly identity=this.state<IdentityCaseStatusDto>();readonly enquiries=this.state<MyEnquiryDto>();readonly quotes=this.state<MyQuoteDto>();
 ngOnInit(){this.loadIdentity();this.loadEnquiries();this.loadQuotes();}
 loadIdentity(){this.load(this.identity,this.api.myIdentityCases(),r=>typeof r.id==='string'&&typeof r.status==='string');}
 loadEnquiries(){this.load(this.enquiries,this.api.myEnquiries(),r=>typeof r.id==='string'&&!!r.listingId&&!!r.status);}
 loadQuotes(){this.load(this.quotes,this.api.myQuotes(),r=>typeof r.id==='string'&&!!r.status&&Number.isSafeInteger(r.baseFeePaise)&&r.baseFeePaise>=0&&Number.isSafeInteger(r.taxPaise)&&r.taxPaise>=0);}
 private load<T>(state:{result:ReturnType<typeof signal<{user:string;generation:number;rows:T[]}|null>>;loading:ReturnType<typeof signal<boolean>>;error:ReturnType<typeof signal<string>>;seq:number},source:Observable<T[]>,valid:(r:T)=>boolean){const user=this.auth.user()?.id;const generation=this.auth.sessionGeneration();const seq=++state.seq;state.result.set(null);state.error.set('');state.loading.set(false);if(!user)return;state.loading.set(true);const active=()=>seq===state.seq&&user===this.auth.user()?.id&&generation===this.auth.sessionGeneration();
 source.pipe(takeUntilDestroyed(this.destroy)).subscribe({next:rows=>{if(!active())return;state.loading.set(false);if(!Array.isArray(rows)||rows.some(r=>!r||!valid(r))){state.error.set('Returned records could not be verified.');return;}state.result.set({user,generation,rows});},error:e=>{if(!active())return;state.loading.set(false);state.error.set(e?.status===403?'Access denied.':e?.status===404?'History is not available on the running API yet.':'Could not load records. Check your connection and retry.');}});}
}



