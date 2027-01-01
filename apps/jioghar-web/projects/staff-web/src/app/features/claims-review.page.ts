import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JioGharApiClient } from 'api-client';
import { MarketingClaimsPolicyDto, MarketingClaimsCheckDto } from 'models';
@Component({standalone:true,template:`
<div class="jg-page" style="max-width:900px"><h1>Content claims review</h1><p class="jg-copy">Check draft public copy against the current server policy before editorial and legal review.</p>
@if(loading()){<section class="jg-panel" role="status">Loading policy.</section>}
@else {@if(policy();as p){<section class="jg-panel"><h2>Current policy</h2><p>{{p.requiredPositioning}}</p><p class="jg-copy">Version {{p.policyVersion}}</p><h3>Prohibited claims</h3><ul>@for(claim of p.prohibitedClaims;track claim){<li>{{claim}}</li>}</ul></section>
<section class="jg-panel"><label for="copy" class="jg-field">Draft public copy</label><textarea id="copy" rows="7" maxlength="5000" [disabled]="checking()" [value]="copy()" (input)="edit($any($event.target).value)" placeholder="Paste the proposed marketing text"></textarea><button class="jg-action" [disabled]="checking()||!copy().trim()" (click)="check()">{{checking()?i18n.t('common.checking'):'Check claims'}}</button>
@if(result();as r){<p role="status" [class]="r.passed?'jg-state-success':'jg-state-error'">{{r.passed?'No policy violations returned. This is not publishing or legal approval.':'Policy violations found. Revise the copy and recheck.'}}</p>@if(!r.passed){<ul>@for(reason of r.violations;track reason){<li>{{reason}}</li>}</ul>}}
</section>}}
@if(error()){<section class="jg-state-error" role="alert">{{i18n.label(error())}} @if(!policy()){<button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button>}</section>}</div>`,styles:[`textarea{box-sizing:border-box;width:100%;padding:12px;border-radius:15px;border:1px solid #9daeb0;resize:vertical;font:inherit}.jg-panel{margin-bottom:12px}li{margin:6px 0}`]})
export class ClaimsReviewPage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 private api=inject(JioGharApiClient);private destroy=inject(DestroyRef);
 readonly policy=signal<MarketingClaimsPolicyDto|null>(null);readonly result=signal<MarketingClaimsCheckDto|null>(null);readonly copy=signal('');readonly loading=signal(true);readonly checking=signal(false);readonly error=signal('');
 ngOnInit(){this.load();}
 load(){this.loading.set(true);this.error.set('');this.api.claimsPolicy().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:p=>{this.policy.set(p);this.loading.set(false);},error:()=>{this.error.set('Current policy could not be retrieved.');this.loading.set(false);}});}
 edit(value:string){this.copy.set(value);this.result.set(null);this.error.set('');}
 check(){if(this.checking()||!this.copy().trim()||!this.policy())return;this.checking.set(true);this.result.set(null);this.error.set('');this.api.checkClaims(this.copy().trim()).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{this.result.set(r);this.checking.set(false);},error:()=>{this.error.set('Claims check could not be completed. Check permissions and retry.');this.checking.set(false);}});}
}
