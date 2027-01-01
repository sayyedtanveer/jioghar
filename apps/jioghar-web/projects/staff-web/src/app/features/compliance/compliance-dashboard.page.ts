import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { JioGharApiClient } from 'api-client';
import { ComplianceStatusResponse } from 'models';
import { JgStatusPillComponent } from 'ui';
import { ScopedRead } from '../scoped-read';

@Component({
  selector:'app-compliance-dashboard-page',standalone:true,imports:[JgStatusPillComponent,RouterLink],
  template:`
  <div class="jg-page">
    <header class="jg-heading-row"><div><h1>{{i18n.t('staff.compliance')}}</h1><p class="jg-copy">MahaRERA registration, statutory evidence and paid transaction eligibility.</p></div><div class="jg-actions"><button class="jg-action-secondary" [disabled]="loading()" (click)="load()">{{i18n.t('common.refresh')}}</button><a class="jg-action" routerLink="/compliance/vault">{{i18n.t('staff.vault')}}</a></div></header>
    @if(loading()){<div class="jg-skeleton" role="status" aria-label="Loading compliance status"></div>}
    @else if(error()){<div class="jg-state-error" role="alert">{{i18n.label(error())}}<button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></div>}
    @else { @if(status();as record){
      <section class="jg-panel"><div class="jg-heading-row"><div><h2>Paid transaction eligibility</h2><p class="jg-copy">Eligibility is assessed by the backend, not by the number of uploaded records.</p></div><jg-status-pill [label]="record.canAcceptPaidTransactions?'Compliant':'Blocked for paid deals'" [tone]="record.canAcceptPaidTransactions?'success':'error'"/></div>
      @if(record.blockingReasons.length){<div class="jg-state-error"><strong>Active blockers</strong><ul>@for(b of record.blockingReasons;track b){<li>{{b}}</li>}</ul></div>}@else{<p>No blocking reasons returned.</p>}</section>
      <section class="jg-panel"><div class="jg-heading-row"><h2>Registration records</h2><p class="jg-copy">{{record.items.length}} returned records</p></div><div class="jg-record-list">@for(item of record.items;track item.id){<article class="jg-record-row"><div><h3>{{item.kind}}</h3><p class="jg-copy">{{item.legalEntityName}} · {{item.registrationNumber||'No number recorded'}}</p></div><jg-status-pill [label]="item.status" [tone]="item.status==='Verified'?'success':'warning'"/></article>}@empty{<p style="padding:14px">No compliance records returned.</p>}</div></section>
    }}
  </div>`
})
export class ComplianceDashboardPageComponent implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 private api=inject(JioGharApiClient);
 readonly read=new ScopedRead<ComplianceStatusResponse>();
 readonly loading=this.read.loading;readonly error=this.read.error;readonly status=this.read.data;
 ngOnInit(){this.load();}
 load(){this.read.load(()=>this.api.getComplianceStatus(),['Administrator','OperationsManager'],r=>!!r&&typeof r.canAcceptPaidTransactions==='boolean'&&Array.isArray(r.blockingReasons)&&Array.isArray(r.items));}
}
