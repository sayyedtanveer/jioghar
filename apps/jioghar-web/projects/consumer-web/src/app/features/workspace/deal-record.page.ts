import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import {Component,DestroyRef,OnInit,computed,inject,signal} from '@angular/core';
import {CurrencyPipe,DatePipe} from '@angular/common';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {catchError,forkJoin,of,switchMap} from 'rxjs';
import {JioGharApiClient} from 'api-client';
import {AuthStateService} from 'auth';
import {DealSummaryDto,DealWorkspaceDto,DocumentGateResultDto} from 'models';
import {JgStatusPillComponent} from 'ui';
import {documentGates,validGate} from './case-gates';
export const restrictedDealRoles=['Administrator','RelationshipManager','OperationsManager','LegalReviewer','FinanceUser'];
export function validWorkspace(w:DealWorkspaceDto,id:string):boolean{
 return !!w?.deal&&w.deal.id===id&&!!w.deal.caseReference&&!!w.deal.stage&&Number.isSafeInteger(w.deal.agreedAmountPaise)&&w.deal.agreedAmountPaise>=0&&Array.isArray(w.legalReviewCases)&&w.legalReviewCases.every(l=>!!l&&typeof l.id==='string'&&typeof l.conclusion==='string')&&Array.isArray(w.agreementVersions)&&w.agreementVersions.every(a=>!!a&&typeof a.id==='string'&&Number.isInteger(a.revisionNumber)&&typeof a.ownerApproved==='boolean'&&typeof a.counterpartyApproved==='boolean')&&Array.isArray(w.externalFundsRecords)&&w.externalFundsRecords.every(f=>!!f&&typeof f.id==='string'&&typeof f.status==='string'&&Number.isSafeInteger(f.amountPaise)&&f.amountPaise>=0)&&Array.isArray(w.handoverRecords)&&w.handoverRecords.every(h=>!!h&&typeof h.id==='string'&&typeof h.possessionDate==='string')&&Array.isArray(w.rentalRenewals)&&w.rentalRenewals.every(r=>!!r&&typeof r.id==='string'&&Number.isInteger(r.renewalSequence)&&r.renewalSequence>0&&Number.isSafeInteger(r.newMonthlyRentPaise)&&r.newMonthlyRentPaise>0)&&typeof w.deal.handoverChecklistSigned==='boolean'&&typeof w.deal.societyTransferCompletedOrAcknowledged==='boolean';
}
@Component({standalone:true,imports:[CurrencyPipe,DatePipe,RouterLink,JgStatusPillComponent],template:`
<div class="jg-page"><a routerLink="/deals">Back to my deals</a>
@if(!auth.isAuthenticated()){<section class="jg-empty"><h1>My deal workspace</h1><a class="jg-action" routerLink="/auth/sign-in">{{i18n.t('nav.signIn')}}</a></section>}
@else if(loading()){<div class="jg-skeleton" role="status" aria-label="Confirming access to your deal record"></div>}
@else if(error()){<section class="jg-state-error" role="alert">{{i18n.label(error())}} <button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button><a routerLink="/workspace">View my workspace</a></section>}
@else {@if(deal();as d){
<header class="jg-workspace-banner"><div class="jg-heading-row"><div><p>My deal workspace</p><h1>{{d.caseReference}}</h1></div><jg-status-pill [label]="d.stage"/></div><div class="jg-heading-row"><div><p>{{i18n.t('transaction.consideration')}}</p><strong style="font-size:clamp(26px,4vw,36px);letter-spacing:-.04em">{{d.agreedAmountPaise/100|currency:'INR':'symbol':'1.2-2'}}</strong><p class="jg-copy">Separate from company service fees and deposits.</p></div><button class="jg-action-secondary" (click)="load()">Refresh deal</button></div></header>
<div class="jg-detail-grid"><div>
<section class="jg-panel"><h2>Next action</h2><div class="jg-fact-strip"><strong>{{workspace()?.nextAction||d.nextAction}}</strong></div>@if(workspace()?.requiredDocuments;as requirements){<p>{{requirements.length}} document requirements recorded.</p>}<p class="jg-copy">Assigned staff, task due dates and registration appointment evidence are not returned.</p></section>
<section class="jg-panel"><div class="jg-heading-row"><div><h2>{{i18n.t('transaction.gates')}}</h2><p class="jg-copy">Server-returned evidence checks, not overall transaction approval.</p></div><a class="jg-action" [routerLink]="['/deals',d.id,'documents']">{{i18n.t('transaction.documents')}}</a></div>
@if(gatesLoading()){<p role="status">Checking document gate results.</p>}
@else{<div class="jg-gate-strip">@for(g of gates;track g;let i=$index){<a class="jg-gate-cell" style="text-decoration:none;color:inherit" [attr.data-state]="gateResults()[i]?(gateResults()[i]?.passed?'passed':'blocked'):'unknown'" [routerLink]="['/deals',d.id,'documents']" [queryParams]="{gate:g}"><strong>{{g}}</strong><small>{{gateResults()[i]?(gateResults()[i]?.passed?'Passed':i18n.t('status.blocked')):i18n.t('status.unavailable')}}</small></a>}</div>}
@if(gateResults().length){<div class="jg-details-note">@for(g of gateResults();track $index){@if(g&&!g.passed&&g.blockers.length){<h3>{{g.gate}} blockers</h3><ul>@for(b of g.blockers;track b.documentCode+$index){<li>{{b.title}} - {{i18n.status(b.status)}}</li>}</ul>}}</div>}
</section>
<section class="jg-panel">
<h2>Transaction evidence</h2><div class="jg-filter-rail" aria-label="Transaction evidence sections">@for(t of sections;track t){<button type="button" [attr.aria-pressed]="section()===t" (click)="section.set(t)">{{t}}</button>}</div>
@if(workspaceLoading()){<p role="status">Loading transaction evidence.</p>}
@else if(workspaceError()){<div class="jg-state-error" role="alert">{{workspaceError()}} <button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></div>}
@else {@if(workspace();as w){
 @if(section()==='Legal and agreements'){
 <div class="jg-detail-section"><h3>Legal review</h3>@for(l of w.legalReviewCases;track l.id){<article class="jg-fact-strip"><jg-status-pill [label]="l.conclusion"/>@if(l.reviewedAtUtc){<p>Reviewed {{l.reviewedAtUtc|date:'d MMM yyyy':'+0530'}} IST</p>}</article>}@empty{<p class="jg-copy">No legal review recorded.</p>}<p class="jg-details-note">Review status is not a title guarantee.</p></div>
 <div class="jg-detail-section"><h3>Agreement revisions</h3>@for(a of w.agreementVersions;track a.id){<article class="jg-fact-strip"><strong>Revision {{a.revisionNumber}}</strong><dl class="jg-key-value"><div><dt>Owner approval</dt><dd>{{a.ownerApproved?'Recorded':'Not recorded'}}</dd></div><div><dt>Counterparty approval</dt><dd>{{a.counterpartyApproved?'Recorded':'Not recorded'}}</dd></div></dl></article>}@empty{<p class="jg-copy">No agreement revisions recorded.</p>}<p class="jg-details-note">Approval is recorded separately from signature and registration evidence.</p></div>
 }@else if(section()==='Property funds'){
 <div class="jg-detail-section"><h3>Property consideration records</h3>@for(f of w.externalFundsRecords;track f.id){<article class="jg-fact-strip"><jg-status-pill [label]="f.status"/><strong>{{f.amountPaise/100|currency:'INR':'symbol':'1.2-2'}}</strong></article>}@empty{<p class="jg-copy">No external funds recorded.</p>}<p class="jg-details-note">These are external funds records, not JioGhar payment receipts.</p></div>
 }@else{
 <div class="jg-detail-section"><h3>Possession and society transfer</h3><dl class="jg-key-value"><div><dt>Signed handover checklist</dt><dd>{{w.deal.handoverChecklistSigned?'Recorded':'Not recorded'}}</dd></div><div><dt>Society transfer or pending-item acknowledgement</dt><dd>{{w.deal.societyTransferCompletedOrAcknowledged?'Recorded':'Not recorded'}}</dd></div></dl>@for(h of w.handoverRecords;track h.id){<p>Possession date recorded: {{h.possessionDate}}</p>}@empty{<p class="jg-copy">No handover evidence recorded.</p>}<a class="jg-action" [routerLink]="['/deals',d.id,'closing']">View handover and society transfer</a></div>
 @if(w.rentalRenewals.length){<div class="jg-detail-section"><h3>Recorded rental renewals</h3>@for(r of w.rentalRenewals;track r.id){<p>Renewal {{r.renewalSequence}} - Monthly rent {{r.newMonthlyRentPaise/100|currency:'INR':'symbol':'1.2-2'}}</p>}<p class="jg-copy">Recorded terms only. Renewal and exit need an authorized case workflow.</p></div>}
 }
}}
</section>
</div><aside><section class="jg-panel"><h2>{{i18n.t('staff.caseActions')}}</h2><nav class="jg-menu" [attr.aria-label]="i18n.t('staff.caseActions')"><a [routerLink]="['/property',d.listingId]">Published property</a><a [routerLink]="['/deals',d.id,'documents']">Documents and gates</a><a routerLink="/deals/readiness">Transaction requirements</a><a [routerLink]="['/deals',d.id,'closing']">{{i18n.t('transaction.handover')}}</a><a routerLink="/workspace">Service invoices</a><a routerLink="/custody-support" [queryParams]="{record:d.id}">Keys and documents</a><a routerLink="/loans/tracker" [queryParams]="{record:d.id}">Loan application update</a></nav><a class="jg-action" routerLink="/support">Get case assistance</a></section></aside></div>
}@else{<section class="jg-empty"><h2>{{i18n.t('transaction.dealUnavailable')}}</h2><p>This record is not present in your account's deal list.</p><a class="jg-action-secondary" routerLink="/deals">View my deals</a></section>}}
</div>`})
export class DealRecordPage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 readonly auth=inject(AuthStateService);private api=inject(JioGharApiClient);private route=inject(ActivatedRoute);private destroy=inject(DestroyRef);
 private record=signal<DealSummaryDto|null>(null);private snapshot=signal<DealWorkspaceDto|null>(null);private owner=signal<string|null>(null);private generation=signal(-1);readonly loading=signal(true);readonly error=signal('');readonly workspaceLoading=signal(false);readonly workspaceError=signal('');private seq=0;
 readonly sections=['Legal and agreements','Property funds','Handover'] as const;readonly section=signal<(typeof this.sections)[number]>('Legal and agreements');
 readonly gates=documentGates;private gateSnapshot=signal<(DocumentGateResultDto|null)[]>([]);readonly gateResults=computed(()=>this.current()?this.gateSnapshot():[]);readonly gatesLoading=signal(false);
 private current=()=>this.owner()===this.auth.user()?.id&&this.generation()===this.auth.sessionGeneration();
 readonly deal=computed(()=>this.current()?this.record():null);readonly workspace=computed(()=>this.current()?this.snapshot():null);
 ngOnInit(){this.route.paramMap.pipe(takeUntilDestroyed(this.destroy)).subscribe(()=>this.load());}
 load(){const id=this.route.snapshot.paramMap.get('id');const user=this.auth.user()?.id;const session=this.auth.sessionGeneration();const current=++this.seq;this.record.set(null);this.snapshot.set(null);this.gateSnapshot.set([]);this.gatesLoading.set(false);this.owner.set(user??null);this.generation.set(session);this.loading.set(false);this.workspaceLoading.set(false);this.error.set('');this.workspaceError.set('');
 if(!id||!user)return;
 if(this.auth.hasAnyRole(restrictedDealRoles)){this.error.set('Staff case access requires the assigned-case workspace.');return;}
 this.loading.set(true);const active=()=>current===this.seq&&this.current();
 this.api.myDeals().pipe(switchMap(rows=>active()&&rows.some(i=>i.id===id)?this.api.dealRecord(id):of(null)),takeUntilDestroyed(this.destroy)).subscribe({next:r=>{if(!active())return;this.loading.set(false);if(!r)return;if(r.id!==id||!r.caseReference||!r.stage||!r.nextAction||!Number.isSafeInteger(r.agreedAmountPaise)||r.agreedAmountPaise<0){this.error.set('The returned deal record could not be verified.');return;}this.record.set(r);this.workspaceLoading.set(true);this.gatesLoading.set(true);
 forkJoin(this.gates.map(g=>this.api.documentGate(id,g).pipe(catchError(()=>of(null))))).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:values=>{if(!active())return;this.gateSnapshot.set(values.map((v,i)=>validGate(v,id,this.gates[i])?v:null));this.gatesLoading.set(false);},error:()=>{if(active())this.gatesLoading.set(false);}});
 this.api.dealWorkspace(id).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:w=>{if(!active())return;this.workspaceLoading.set(false);if(!validWorkspace(w,id)||w.deal.caseReference!==r.caseReference){this.workspaceError.set('The returned transaction evidence could not be verified.');return;}this.snapshot.set(w);},error:e=>{if(!active())return;this.workspaceLoading.set(false);this.workspaceError.set(e?.status===403?'Transaction evidence access is denied.':e?.status===404?'Transaction evidence is unavailable on the current API. Retry when it is deployed.':'Could not retrieve transaction evidence.');}});},error:e=>{if(!active())return;this.loading.set(false);this.error.set(e?.status===404||e?.status===403?'Deal access could not be confirmed for this account.':'Could not retrieve the deal record.');}});
 }
}







