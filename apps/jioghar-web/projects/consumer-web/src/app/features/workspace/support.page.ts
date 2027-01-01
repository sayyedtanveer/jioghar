import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { JioGharApiClient } from 'api-client';
import { SupportTicketDto, OwnTicketDetail, ownTicketDetail } from 'models';
import {AuthStateService} from 'auth';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
@Component({standalone:true,imports:[DatePipe,RouterLink,ReactiveFormsModule],template:`
<div class="jg-page"><a routerLink="/workspace">{{i18n.t('nav.backWorkspace')}}</a><h1>{{i18n.t('nav.supportGrievances')}}</h1><section class="jg-panel"><h2>My support cases</h2>
@if(loading()){<p role="status">Loading your cases…</p>}
@else if(error()){<div class="jg-state-error" role="alert">{{i18n.label(error())}}<button class="jg-action-secondary" (click)="reload()">{{i18n.t('common.retry')}}</button></div>}
@else if(!tickets().length){<p>No support tickets returned for your account.</p>}
@else {@for(ticket of tickets();track ticket.id){<article class="jg-property-card"><h3>{{ticket.subject}}</h3><p>{{ticket.category}} · {{i18n.status(ticket.status)}}</p><p class="jg-copy">SLA due {{ticket.slaDueAtUtc|date:'d MMM yyyy, h:mm a':'+0530'}} IST</p><button type="button" class="jg-action-secondary" (click)="openDetail(ticket.id)" [disabled]="detailLoading()&&selected()===ticket.id">{{i18n.label('View details')}}</button>
@if(selected()===ticket.id){@if(detailLoading()){<p role="status">{{i18n.t('common.loading')}}</p>}@else if(detailError()){<p role="alert" class="jg-state-error">{{i18n.label(detailError())}}</p>}
@if(activeDetail();as d){<section class="jg-panel"><h3>{{i18n.label('Issue description')}}</h3><p style="white-space:pre-wrap;overflow-wrap:anywhere">{{d.description}}</p>@if(d.resolutionNotes){<h3>{{i18n.label('Resolution notes')}}</h3><p style="white-space:pre-wrap;overflow-wrap:anywhere">{{d.resolutionNotes}}</p>}</section>}}</article>}}
</section><section class="jg-panel"><h2>Raise a support case</h2><p class="jg-copy">Describe the concern without uploading identity documents, payment details or passwords. For a specific deal, the team can follow up securely.</p>
<form [formGroup]="form" (ngSubmit)="submit()" class="jg-page">
<label class="jg-field">{{i18n.t('common.category')}}<select formControlName="category">@for(c of categories;track c.value){<option [ngValue]="c.value">{{c.label}}</option>}</select></label>
<label class="jg-field">{{i18n.t('common.subject')}}<input maxlength="120" formControlName="subject"/></label><label class="jg-field">{{i18n.t('common.description')}}<textarea rows="5" maxlength="2000" formControlName="description"></textarea></label>
@if(submitError()){<p class="jg-state-error" role="alert">{{submitError()}}</p>}
@if(receipt()){<p class="jg-state-success" role="status">{{receipt()}}</p>}
<button class="jg-action" [disabled]="form.invalid||busy()">{{busy()?'Submitting…':'Submit support case'}}</button></form>
</section></div>`})
export class SupportPage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 private api=inject(JioGharApiClient);private auth=inject(AuthStateService);private fb=inject(FormBuilder);private destroy=inject(DestroyRef);
 readonly categories=[{value:1,label:'General help'},{value:2,label:'Document dispute'},{value:3,label:'Payment dispute'},{value:4,label:'Post-possession grievance'},{value:5,label:'Privacy rights'}];
 readonly form=this.fb.nonNullable.group({category:1,subject:['',[Validators.required,Validators.pattern(/\S/),Validators.maxLength(120)]],description:['',[Validators.required,Validators.pattern(/\S/),Validators.maxLength(2000)]]});
 readonly busy=signal(false);readonly submitError=signal('');readonly receipt=signal('');
 submit(){const v=this.form.getRawValue();if(this.busy()||this.form.invalid||!v.subject.trim()||!v.description.trim())return;this.busy.set(true);this.receipt.set('');this.submitError.set('');this.api.createSupportTicket(v.category,v.subject.trim(),v.description.trim()).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{this.busy.set(false);this.receipt.set('Support case recorded: '+r.status+'. Check your case list for the response deadline.');this.form.reset();this.reload();},error:()=>{this.busy.set(false);this.submitError.set('Submission could not be confirmed. Refresh your support cases before retrying.');}});}
 readonly selected=signal('');readonly detail=signal<OwnTicketDetail|null>(null);readonly detailLoading=signal(false);readonly detailError=signal('');private seq=0;private detailActor='';private detailGeneration=0;
 activeDetail(){return this.detailActor===this.auth.user()?.id&&this.detailGeneration===this.auth.sessionGeneration()?this.detail():null;}
 openDetail(id:string){const actor=this.auth.user()?.id;if(!actor||!this.tickets().some(t=>t.id===id))return;const seq=++this.seq,generation=this.auth.sessionGeneration();this.detailActor=actor;this.detailGeneration=generation;this.selected.set(id);this.detail.set(null);this.detailError.set('');this.detailLoading.set(true);const active=()=>seq===this.seq&&actor===this.auth.user()?.id&&generation===this.auth.sessionGeneration();this.api.supportTicketDetail(id).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:raw=>{if(!active())return;this.detailLoading.set(false);const d=ownTicketDetail(raw,id,actor);if(d)this.detail.set(d);else this.detailError.set('Could not verify this support case.');},error:()=>{if(!active())return;this.detailLoading.set(false);this.detailError.set('Could not verify this support case.');}});}
 readonly tickets=signal<SupportTicketDto[]>([]);readonly loading=signal(true);readonly error=signal('');
 ngOnInit(){this.reload();}
 reload(){this.seq++;this.selected.set('');this.detail.set(null);this.detailLoading.set(false);this.detailError.set('');this.loading.set(true);this.error.set('');this.api.mySupportTickets().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:rows=>{this.tickets.set(rows);this.loading.set(false);},error:()=>{this.tickets.set([]);this.error.set('Could not load support tickets. Check your session and connection.');this.loading.set(false);}});}
}
