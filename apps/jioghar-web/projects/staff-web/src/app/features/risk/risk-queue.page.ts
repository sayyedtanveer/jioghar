import {ManagementActionsComponent} from '../management-actions';
import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component, OnInit, DestroyRef, inject, signal, computed } from '@angular/core';
import {RouterLink} from '@angular/router';
import {CurrencyPipe} from '@angular/common';
import {forkJoin} from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JioGharApiClient } from 'api-client';
import { RiskQueueItemDto, ListingReviewQueueItemDto, ChecklistRequirementDto, DocumentGateResultDto } from 'models';
import { JgStatusPillComponent } from 'ui';
import { ScopedRead } from '../scoped-read';
@Component({standalone:true,imports:[JgStatusPillComponent,RouterLink,ManagementActionsComponent,CurrencyPipe],template:`
<div class="jg-page"><header class="jg-actions" style="justify-content:space-between"><div><h1>Broker-risk review</h1><p class="jg-copy">Evaluate signals and appeals before publication. A risk score alone is not proof of brokerage.</p></div><button class="jg-action-secondary" [disabled]="loading()||submitted.loading()" (click)="load()">{{i18n.t('common.refresh')}}</button></header>
<section class="jg-panel"><h2>Submitted listings</h2><p class="jg-copy">Actual Sale and Rent submissions, including those awaiting risk assessment. Document clearance is separate from broker-risk decisions.</p>
@if(submitted.loading()){<p role="status">Loading submitted listings…</p>}@else if(submitted.error()){<p role="alert" class="jg-state-error">{{submitted.error()}}</p><button class="jg-action-secondary" (click)="loadSubmitted()">Retry listings</button>}@else{<div class="jg-record-list">@for(listing of submitted.data()??[];track listing.listingId){<article class="jg-record-row"><div><strong>{{listing.headline}}</strong><p>{{listing.transactionType}} · {{listing.locality}} · {{listing.askingAmountPaise/100|currency:'INR'}}</p><jg-status-pill [label]="listing.status"/></div><button class="jg-action-secondary" [attr.aria-pressed]="submittedId()===listing.listingId" (click)="inspectSubmitted(listing)">Inspect G0/G1</button></article>}@empty{<p>No submitted listings returned.</p>}</div>}
@if(activeSubmitted();as listing){<div class="jg-panel"><header class="jg-actions"><h3>{{listing.headline}} — checklist</h3><button class="jg-action-secondary" (click)="submittedId.set(null)">Close</button></header>
@if(submittedEvidence.loading()){<p role="status">Loading gates…</p>}@else if(submittedEvidence.error()){<p role="alert" class="jg-state-error">{{submittedEvidence.error()}}</p><button class="jg-action-secondary" (click)="inspectSubmitted(listing)">Retry gates</button>}@else{@if(submittedEvidence.data();as d){<div class="jg-gate-strip">@for(g of [d.g0,d.g1];track g.gate){<article class="jg-gate-cell" [attr.data-state]="g.passed?'passed':'blocked'"><strong>{{g.gate}}</strong><jg-status-pill [label]="g.passed?'Document gate passed':'Blocked'"/>@for(b of g.blockers;track b.documentCode){<p>{{b.title}} — {{b.status}}</p>}</article>}</div><h4>Checklist requirements</h4>@for(r of d.requirements;track r.id){<p>{{r.gate}} · {{r.title}} · {{r.status}}</p>}@empty{<p>No requirements generated for this case.</p>}<a class="jg-action-secondary" routerLink="/documents/queue">Open document review</a>}}</div>}
</section>
<div [class]="selected()?'jg-two-column':'jg-page'"><section class="jg-panel"><label class="jg-field">Filter by case, listing or decision<input [value]="filter()" (input)="setFilter($event)" /></label><div class="jg-actions"><button class="jg-action-secondary" [attr.aria-pressed]="!appealsOnly()" (click)="appealsOnly.set(false)">All returned cases</button><button class="jg-action-secondary" [attr.aria-pressed]="appealsOnly()" (click)="appealsOnly.set(true)">With appeal</button></div>
@if(loading()){<p role="status">Loading review queue…</p>}
@else if(error()){<div class="jg-state-error" role="alert">{{i18n.label(error())}}<button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></div>}
@else if(!visible().length){<p>No matching cases returned.</p>}
@else {<div class="jg-record-list">@for(item of visible();track item.id){<article class="jg-record-row"><div><jg-status-pill [label]="item.decision" tone="neutral"/><h3>Risk score {{item.riskScore}} / 100</h3><p class="jg-copy" style="overflow-wrap:anywhere">Listing {{item.listingId}}</p><p>{{item.riskFactors.length}} returned risk factors · {{item.appealReason?'Appeal raised':'No appeal returned'}}</p></div><button class="jg-action-secondary" [attr.aria-pressed]="selected()?.id===item.id" (click)="selectedId.set(item.id)">Review case details</button></article>}</div>}
</section>
@if(selected();as item){<section class="jg-panel"><div class="jg-actions" style="justify-content:space-between"><h2>Case review</h2><button class="jg-action-secondary" (click)="selectedId.set(null)">{{i18n.t('common.closeDetails')}}</button></div><dl class="jg-key-value"><div><dt>Case ID</dt><dd>{{item.id}}</dd></div><div><dt>Current decision</dt><dd>{{item.decision}}</dd></div><div><dt>Risk score</dt><dd>{{item.riskScore}} / 100</dd></div></dl><a class="jg-action-secondary" [routerLink]="['/reviews',item.id]">Open evidence and revision history</a><h3>Returned factors</h3>@if(!item.riskFactors.length){<p>No factors returned.</p>}@else{<ul>@for(factor of item.riskFactors;track $index){<li>{{factor}}</li>}</ul>}<h3>Appeal submitted</h3><p>{{item.appealReason||'No appeal reason returned.'}}</p><jg-management-actions area="risk" [record]="item" (refreshed)="load()"/>@if(item.appealReason){<p class="jg-copy">Independent appeal disposition is unavailable until the server returns current reviewer and pending-appeal state. Open evidence and revision history before making any decision.</p>}</section>}</div>
</div>`})
export class RiskQueuePageComponent implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 private api=inject(JioGharApiClient);private destroy=inject(DestroyRef);
 readonly reviewRoles=['VerificationReviewer','OperationsManager'];
 readonly submitted=new ScopedRead<ListingReviewQueueItemDto[]>();
 readonly submittedId=signal<string|null>(null);
 readonly activeSubmitted=computed(()=>this.submitted.data()?.find(x=>x.listingId===this.submittedId())??null);
 readonly submittedEvidence=new ScopedRead<{requirements:ChecklistRequirementDto[];g0:DocumentGateResultDto;g1:DocumentGateResultDto}>();
 loadSubmitted(){this.submittedId.set(null);this.submitted.load(()=>this.api.getListingReviewQueue(),this.reviewRoles,rows=>Array.isArray(rows)&&rows.every(x=>!!x.listingId&&['Verification','ReadyForOwnerApproval'].includes(x.status)));}
 inspectSubmitted(listing:ListingReviewQueueItemDto){if(!this.submitted.data()?.some(x=>x.listingId===listing.listingId))return;const id=listing.listingId;this.submittedId.set(id);this.submittedEvidence.load(()=>forkJoin({requirements:this.api.caseChecklist(id),g0:this.api.documentGate(id,'G0'),g1:this.api.documentGate(id,'G1')}),this.reviewRoles,d=>Array.isArray(d.requirements)&&d.g0.caseId===id&&d.g1.caseId===id);}
 readonly read=new ScopedRead<RiskQueueItemDto[]>();readonly items=computed(()=>this.read.data()??[]);readonly loading=this.read.loading;readonly error=this.read.error;
 readonly selectedId=signal<string|null>(null);readonly selected=computed(()=>this.visible().find(item=>item.id===this.selectedId())??null);readonly filter=signal('');readonly appealsOnly=signal(false);
 readonly visible=computed(()=>{const q=this.filter().trim().toLowerCase();return this.items().filter(x=>(!this.appealsOnly()||!!x.appealReason)&&[x.id,x.listingId,x.decision].some(v=>v.toLowerCase().includes(q)));});
 setFilter(e:Event){this.filter.set((e.target as HTMLInputElement).value);}
 ngOnInit(){this.load();}
 load(){this.selectedId.set(null);this.loadSubmitted();this.read.load(()=>this.api.getRiskQueue(),['VerificationReviewer','OperationsManager'],rows=>Array.isArray(rows)&&rows.every(r=>!!r.id&&!!r.listingId&&Array.isArray(r.riskFactors)));}
}

