import {ManagementActionsComponent} from './management-actions';
import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { ScopedRead } from './scoped-read';
import { JioGharApiClient } from 'api-client';
import { AuditEventDto, MasterLookupDto, ServicePlanDto } from 'models';
import { ActivatedRoute,RouterLink } from '@angular/router';
type Page='masters'|'audit'|'plans';
@Component({standalone:true,imports:[DatePipe,CurrencyPipe,RouterLink,ManagementActionsComponent],template: `
<div class="jg-page">
<header class="jg-actions" style="justify-content:space-between"><h1>{{i18n.label(title())}}</h1>@if(page!=='audit'){<jg-management-actions [area]="page" (refreshed)="reload()"/>}<button class="jg-action-secondary" [disabled]="loading()" (click)="reload()">{{i18n.t('common.refresh')}}</button></header>@if(page==='audit'){<section class="jg-panel"><label class="jg-field">{{i18n.label('Latest records to retrieve')}}<select [value]="limit()" (change)="setLimit($event)"><option value="25">25</option><option value="50">50</option><option value="100">100</option></select></label><p class="jg-copy">{{i18n.label('Server returns a bounded recent snapshot; older records and audited export require a separate contract.')}}</p></section>}
<p class="jg-copy">{{i18n.label(description())}}</p>@if(page==='masters'){<section class="jg-grid-responsive"><a class="jg-panel" routerLink="/configuration/property-attributes">{{i18n.t('staff.attributeStudio')}}</a><a class="jg-panel" routerLink="/configuration/service-zones">{{i18n.label('Service areas and hours')}}</a></section>}
@if(loading()){<section class="jg-panel" role="status">{{i18n.label('Retrieving server records.')}}</section>}
@else if(error()){<section class="jg-state-error" role="alert">{{i18n.label(error())}} <button class="jg-action-secondary" (click)="reload()">{{i18n.t('common.retry')}}</button></section>}
@else {
<section class="jg-panel"><div class="jg-fields"><label class="jg-field">{{i18n.label('Filter current results')}}<input type="search" [value]="search()" (input)="search.set(input($event))" [placeholder]="i18n.label('Search name, reference or category')"/></label><label class="jg-field">{{page==='audit'?i18n.label('Resource type'):page==='masters'?i18n.t('common.category'):i18n.t('owner.transaction')}}<select [value]="category()" (change)="category.set(input($event))"><option value="">{{i18n.label('All returned groups')}}</option>@for(c of categories();track c){<option [value]="c">{{i18n.status(c)}}</option>}</select></label></div></section>
@if(page==='masters'){
 @for(item of filteredMasters();track item.id){<article class="jg-panel"><div class="jg-actions"><h2>{{item.displayName}}</h2><span class="jg-status-pill">{{masterStatus(item)}}</span><span>{{item.code}}</span></div><p class="jg-copy">{{i18n.status(item.category)}} | {{i18n.label('Effective from')}} {{item.effectiveFrom}}</p><jg-management-actions area="masters" [record]="item" (refreshed)="reload()"/></article>} @empty{<p class="jg-copy">{{i18n.label('No matching configuration records.')}}</p>}
} @else if(page==='plans'){
 @for(item of filteredPlans();track item.id){<article class="jg-panel"><h2>{{item.name}}</h2><p class="jg-copy">{{item.code}} | {{i18n.status(item.transactionType)}} | {{item.payerRole}}</p><strong>{{item.baseFeePaise/100 | currency:'INR':'symbol':'1.2-2'}}</strong><p class="jg-copy">Tax rate {{item.taxRatePercent}}% | Fee trigger {{item.feeTriggerMilestone}}</p><details><summary>{{i18n.label('Service package terms')}}</summary><dl class="terms">
<div><dt>{{i18n.label('Approval status')}}</dt><dd>{{item.isApprovedForProduction===undefined?i18n.t('common.unavailable'):i18n.label(item.isApprovedForProduction?'Approved':'Unapproved')}}</dd></div>
<div><dt>{{i18n.label('Free tier')}}</dt><dd>{{item.isFreeTier===undefined?i18n.t('common.unavailable'):i18n.label(item.isFreeTier?'Yes':'No')}}</dd></div>
<div><dt>{{i18n.label('Included visits')}}</dt><dd>{{item.visitAllowance??i18n.t('common.unavailable')}}</dd></div>
<div><dt>{{i18n.label('Fee payer')}}</dt><dd>{{i18n.status(item.payerRole)}}</dd></div>
<div><dt>{{i18n.label('Tax rate')}}</dt><dd>{{item.taxRatePercent}}%</dd></div>
<div><dt>{{i18n.label('Payment milestone')}}</dt><dd>{{i18n.status(item.feeTriggerMilestone)}}</dd></div>
<div><dt>{{i18n.label('Effective from')}}</dt><dd>{{validDate(item.effectiveFromUtc)?(item.effectiveFromUtc|date:'d MMM yyyy, h:mm a':'+0530'):i18n.t('common.unavailable')}}</dd></div>
<div><dt>{{i18n.label('Effective to')}}</dt><dd>{{validDate(item.effectiveToUtc)?(item.effectiveToUtc|date:'d MMM yyyy, h:mm a':'+0530'):i18n.t('common.unavailable')}}</dd></div>
<div><dt>{{i18n.label('Entitlements')}}</dt><dd>@for(t of terms(item.entitlementsJson);track $index){<p>{{t}}</p>}@empty{ {{i18n.t('common.unavailable')}} }</dd></div>
<div><dt>{{i18n.label('Additional charges')}}</dt><dd>@for(t of terms(item.additionalChargesJson);track $index){<p>{{t}}</p>}@empty{ {{i18n.t('common.unavailable')}} }</dd></div>
<div><dt>{{i18n.label('Cancellation policy')}}</dt><dd>{{item.cancellationPolicy||i18n.t('common.unavailable')}}</dd></div>
<div><dt>{{i18n.label('Refund policy')}}</dt><dd>{{item.refundPolicy||i18n.t('common.unavailable')}}</dd></div>
</dl><p class="jg-copy">{{i18n.label('Server-reported approval; not an offerable quote.')}}</p></details><jg-management-actions area="plans" [record]="item" (refreshed)="reload()"/></article>} @empty{<p class="jg-copy">{{i18n.label('No matching service plans.')}}</p>}
} @else {
 @for(item of filteredAudit();track item.id){<article class="jg-panel"><h2>{{item.action}}</h2><p class="jg-copy">{{item.occurredAtUtc | date:'medium':'+0530'}} IST | {{item.resourceType}}</p><p>{{item.sanitizedSummary}}</p><details><summary>{{i18n.label('Trace references')}}</summary><p class="trace">{{i18n.label('Resource')}}: {{item.resourceId}}</p><p class="trace">{{i18n.label('Correlation')}}: {{item.correlationId}}</p><p class="trace">{{i18n.label('Actor')}}: {{item.actorUserId || i18n.label('System / unavailable')}}</p></details></article>} @empty{<p class="jg-copy">{{i18n.label('No matching audit events in the latest results.')}}</p>}
}
}
</div>`,styles:[`h2{font-size:1.1rem;margin:0}.trace{overflow-wrap:anywhere}input{width:100%;box-sizing:border-box;padding:12px;margin-top:8px;border-radius:15px;border:1px solid #9daeb0;font:inherit}.jg-panel{margin-bottom:12px} .terms{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:12px}.terms dt{font-size:12px;color:#52666b}.terms dd{margin:5px 0 0;overflow-wrap:anywhere}.terms p{margin:0}summary{cursor:pointer;min-height:44px;display:flex;align-items:center}`]})
export class GovernancePage implements OnInit {
 readonly i18n=injectLocale(LocaleService);

 private api=inject(JioGharApiClient);private route=inject(ActivatedRoute);
 readonly page=this.route.snapshot.data['page'] as Page;
 private masterRead=new ScopedRead<MasterLookupDto[]>();private planRead=new ScopedRead<ServicePlanDto[]>();private auditRead=new ScopedRead<AuditEventDto[]>();
 readonly activeRead=this.page==='masters'?this.masterRead:this.page==='plans'?this.planRead:this.auditRead;
 readonly loading=this.activeRead.loading;readonly error=this.activeRead.error;readonly search=signal('');readonly category=signal('');readonly limit=signal(50);
 readonly masters=computed(()=>this.masterRead.data()??[]);readonly plans=computed(()=>this.planRead.data()??[]);readonly audit=computed(()=>this.auditRead.data()??[]);
 masterStatus(item:MasterLookupDto):string{return item.isActive===true?this.i18n.t('status.active'):item.isActive===false?this.i18n.t('status.inactive'):this.i18n.t('common.unavailable');}
 validDate(v:unknown){return typeof v==='string'&&Number.isFinite(Date.parse(v));}
 terms(raw:unknown):string[]{try{if(typeof raw!=='string'||raw.length>10000)return [];const r:unknown=JSON.parse(raw);return Array.isArray(r)&&r.length<=50&&r.every(x=>typeof x==='string'&&x.length<=300)?r:[];}catch{return [];}}
 readonly title=computed(()=>this.page==='masters'?'Configuration directory':this.page==='plans'?'Service plan directory':'Audit activity');
 readonly description=computed(()=>this.page==='masters'?'Manage active configuration records and their lifecycle.':this.page==='plans'?'Manage registered service packages. Fees are separate from property consideration.':this.i18n.t('gov.auditSummary',{count:this.limit()}));
 readonly categories=computed(()=>[...new Set(this.page==='masters'?this.masters().map(v=>v.category):this.page==='plans'?this.plans().map(v=>v.transactionType):this.audit().map(v=>v.resourceType))].sort());
 private matches(...values:string[]){const term=this.search().trim().toLowerCase();return !term||values.some(v=>typeof v==='string'&&v.toLowerCase().includes(term));}
 readonly filteredMasters=computed(()=>this.masters().filter(v=>(!this.category()||v.category===this.category())&&this.matches(v.displayName,v.code,v.category)));
 readonly filteredPlans=computed(()=>this.plans().filter(v=>(!this.category()||v.transactionType===this.category())&&this.matches(v.name,v.code,v.transactionType,v.payerRole)));
 readonly filteredAudit=computed(()=>this.audit().filter(v=>(!this.category()||v.resourceType===this.category())&&this.matches(v.action,v.resourceType,v.resourceId,v.correlationId,v.sanitizedSummary)));
 input(e:Event){return (e.target as HTMLInputElement).value;}setLimit(e:Event){const n=Number(this.input(e));if([25,50,100].includes(n)){this.limit.set(n);this.reload();}}
 ngOnInit(){this.reload();}
 reload(){this.category.set('');
  if(this.page==='masters')this.masterRead.load(()=>this.api.masters(true),['Administrator','OperationsManager'],r=>Array.isArray(r)&&r.every(v=>!!v&&typeof v.id==='string'&&typeof v.displayName==='string'&&typeof v.code==='string'&&typeof v.category==='string'));
  else if(this.page==='plans')this.planRead.load(()=>this.api.staffServicePlans(),['Administrator','FinanceUser'],r=>Array.isArray(r)&&r.every(v=>!!v&&typeof v.name==='string'&&typeof v.transactionType==='string'&&Number.isSafeInteger(v.baseFeePaise)&&v.baseFeePaise>=0));
  else this.auditRead.load(()=>this.api.auditEvents(this.limit()),['Administrator','OperationsManager','LegalReviewer'],r=>Array.isArray(r)&&r.every(v=>!!v&&typeof v.id==='string'&&typeof v.action==='string'&&typeof v.resourceType==='string'));
 }
}