import {ManagementActionsComponent} from './management-actions';
import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import {Component,DestroyRef,OnInit,computed,inject,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {JioGharApiClient} from 'api-client';
import {AuthStateService} from 'auth';
import {PrivacyRequestDto} from 'models';
import {JgStatusPillComponent} from 'ui';
@Component({standalone:true,imports:[ManagementActionsComponent,DatePipe,RouterLink,JgStatusPillComponent],template:`
<div class="jg-page admin-workspace"><header class="admin-hero"><div><h1>Privacy request queue</h1><p>Review account deletion requests, deadlines and recorded status. A request is not evidence of completed deletion.</p></div><button class="jg-action-secondary" [disabled]="loading()" (click)="load()">{{i18n.t('common.refresh')}}</button></header>
@if(loading()){<section class="jg-panel" role="status">Loading privacy cases.</section>}@else if(error()){<section class="jg-state-error" role="alert">{{i18n.label(error())}} <button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></section>}@else{
<section class="jg-panel"><div class="jg-fields"><label class="jg-field">Search reference or status<input [value]="search()" (input)="search.set($any($event.target).value)" placeholder="Request reference or status"/></label><label class="jg-field">{{i18n.t('common.status')}}<select [value]="status()" (change)="status.set($any($event.target).value)"><option value="">All statuses</option>@for(s of statuses();track s){<option [value]="s">{{s}}</option>}</select></label></div><p>{{filtered().length}} matching requests</p></section>
<div class="jg-grid-responsive">@for(r of filtered();track r.id){<article class="jg-panel"><jg-status-pill [label]="r.status"/><h3>{{r.id}}</h3><p>Requested {{r.requestedAtUtc|date:'d MMM yyyy':'+0530'}} IST</p><p>Due {{r.dueAtUtc|date:'d MMM yyyy':'+0530'}} IST</p><button class="jg-action-secondary" [attr.aria-expanded]="selected()?.id===r.id" (click)="select(r.id)">Review request</button></article>}@empty{<section class="jg-panel"><h2>No matching cases</h2><p>No requests match your current filter.</p><button class="jg-action-secondary" (click)="clear()">{{i18n.t('filters.clear')}}</button></section>}</div>
@if(selected();as r){<section class="jg-panel"><header class="jg-actions"><h2>Request details</h2><jg-management-actions area="privacy" [record]="r" (refreshed)="load()"/><button class="jg-action-secondary" (click)="select(null)">{{i18n.t('common.closeDetails')}}</button></header><jg-status-pill [label]="r.status"/><dl class="jg-key-value"><div><dt>Request reference</dt><dd>{{r.id}}</dd></div><div><dt>Account reference</dt><dd>{{r.userId}}</dd></div><div><dt>Due date</dt><dd>{{r.dueAtUtc|date:'d MMM yyyy':'+0530'}} IST</dd></div></dl><h3>Submitted reason</h3><p>{{r.reason||'No reason supplied.'}}</p><p class="jg-copy">Decision and retention processing require an authorized case-transition contract. No deletion is performed here.</p><a class="jg-action-secondary" routerLink="/audit">Review audit activity</a></section>}
}
</div>`})
export class PrivacyQueuePage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 private api=inject(JioGharApiClient);private auth=inject(AuthStateService);private destroy=inject(DestroyRef);private record=signal<{user:string;generation:number;rows:PrivacyRequestDto[]}|null>(null);private seq=0;
 readonly rows=computed(()=>{const r=this.record();return r&&r.user===this.auth.user()?.id&&r.generation===this.auth.sessionGeneration()?r.rows:[];});
 readonly search=signal('');readonly status=signal('');readonly selectedId=signal<string|null>(null);readonly loading=signal(false);readonly error=signal('');
 readonly statuses=computed(()=>[...new Set(this.rows().map(r=>r.status))].sort());readonly filtered=computed(()=>{const text=this.search().trim().toLowerCase();return this.rows().filter(r=>(!this.status()||r.status===this.status())&&(!text||r.id.toLowerCase().includes(text)||r.status.toLowerCase().includes(text)));});readonly selected=computed(()=>this.rows().find(r=>r.id===this.selectedId())??null);
 ngOnInit(){this.load();}select(id:string|null){this.selectedId.set(id);}clear(){this.search.set('');this.status.set('');}
 load(){const user=this.auth.user()?.id;const generation=this.auth.sessionGeneration();const seq=++this.seq;this.record.set(null);this.selectedId.set(null);this.loading.set(false);this.error.set('');if(!user||!this.auth.hasAnyRole(['Administrator','OperationsManager'])){this.error.set('Access denied.');return;}this.loading.set(true);const active=()=>seq===this.seq&&this.auth.user()?.id===user&&this.auth.sessionGeneration()===generation;this.api.privacyRequests().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:rows=>{if(!active())return;this.loading.set(false);if(!Array.isArray(rows)||rows.some(r=>!r||!r.id||!r.userId||!r.status||Number.isNaN(Date.parse(r.requestedAtUtc))||Number.isNaN(Date.parse(r.dueAtUtc)))){this.error.set('Returned requests could not be confirmed.');return;}this.record.set({user,generation,rows});},error:e=>{if(!active())return;this.loading.set(false);this.error.set(e?.status===403?'Privacy request access denied.':'Could not load privacy requests.');}});}
}

