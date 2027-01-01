import {Component,DestroyRef,OnInit,computed,inject,signal} from '@angular/core';
import {CurrencyPipe,DatePipe} from '@angular/common';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {FormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {switchMap,of,map} from 'rxjs';
import {AuthStateService} from 'auth';
import {JioGharApiClient} from 'api-client';
import {LocaleService} from 'utilities';
import {activeIntake,activeDuplicate,activeSourcing,acquisitionId,confirmsSourcing,createSourcingPayload,ownerIntakes,sourcingCases,OwnerIntakeView,SourcingView,SourcingRequest} from 'models';
import {OwnerAssistanceFormComponent} from './owner-assistance-form.component';
import {pricePaise} from '../discover/discovery-refinements';

@Component({standalone:true,imports:[RouterLink,ReactiveFormsModule,CurrencyPipe,DatePipe,OwnerAssistanceFormComponent],template:`
<div class="jg-page acquisition-page">
 <header class="jg-heading-row"><div><a [routerLink]="owner?'/owner/start':'/buyer/requirements'">{{i18n.label(owner?'Sell or let your property':'Find My Home')}}</a><h1>{{i18n.label(owner?'My assisted listings':'My home sourcing requests')}}</h1><p class="jg-copy">{{i18n.label(owner?'Track recorded owner assistance and appointments.':'Ask JioGhar to source homes, separately from your saved preferences.')}}</p></div><button type="button" class="jg-action-secondary" (click)="load()" [disabled]="loading()||busy()">{{i18n.t('common.refresh')}}</button></header>
 @if(!active()){<section class="jg-panel"><p>{{i18n.label('Sign in again to continue.')}}</p><a routerLink="/auth/sign-in">{{i18n.t('nav.signIn')}}</a></section>}
 @else{
 @if(loading()){<div class="jg-skeleton" role="status" [attr.aria-label]="i18n.t('common.loading')"></div>}
 @if(error()){<p class="jg-state-error" role="alert">{{i18n.label(error())}}</p>}
 @if(owner&&auth.hasAnyRole(['Owner'])){<jg-owner-assistance-form (changed)="load()"/>}
 @if(!owner&&ready()&&auth.hasAnyRole(['BuyerTenant'])){
 <section class="jg-panel"><h2>{{i18n.label('Request home sourcing')}}</h2><p class="jg-copy">{{i18n.label('This sends a request to JioGhar staff; it does not reserve a property or create an offer.')}}</p>
 <form [formGroup]="form" (ngSubmit)="create()" class="jg-page"><fieldset [disabled]="busy()||uncertain()" class="acq-fields">
 <label class="jg-field">{{i18n.t('owner.transaction')}}<select formControlName="intent"><option value="Sale">{{i18n.t('home.buy')}}</option><option value="Rent">{{i18n.t('home.rent')}}</option></select></label>
 <label class="jg-field">{{i18n.t('preferences.locality')}}<input formControlName="locality" maxlength="120"/></label>
 <label class="jg-field">{{i18n.label(form.controls.intent.value==='Rent'?'Maximum monthly rent (₹)':'Maximum purchase budget (₹)')}}<input formControlName="budget" type="number" min="0.01" step="0.01"/></label>
 <label class="jg-field">{{i18n.t('preferences.bedrooms')}}<select formControlName="bhk">@for(n of bedrooms;track n){<option [ngValue]="n">{{n===0?i18n.t('common.any'):n}}</option>}</select></label>
 <label class="jg-field">{{i18n.label('Desired timing')}}<select formControlName="timing">@for(t of timings;track t){<option [value]="t">{{i18n.status(t)}}</option>}</select></label>
 <label class="consent"><input type="checkbox" formControlName="consent"/>{{i18n.label('I consent to JioGhar using these requirements to find homes and contact me in the app.')}}</label>
 </fieldset><button class="jg-action" [disabled]="!canCreate()||busy()||uncertain()">{{busy()?i18n.t('common.saving'):i18n.label('Request home sourcing')}}</button></form>
 @if(duplicate()){<p class="jg-copy">{{i18n.label('A matching active request already exists. Review your requests below.')}}</p>}
 </section>}
 @if(!owner&&ready()&&!auth.hasAnyRole(['BuyerTenant'])){<p class="jg-copy">{{i18n.label('Home sourcing requires a buyer or tenant account.')}}</p>}
 @if(ready()){<section class="jg-panel"><h2>{{i18n.label('Recorded requests')}}</h2>
 @if(owner){@for(r of intakes();track r.id){<article class="jg-property-card"><div class="jg-heading-row"><h3>{{r.locality}} · {{r.configuration}}</h3><strong>{{i18n.status(r.status)}}</strong></div><p>{{i18n.status(r.transactionIntent)}} · {{r.pincode}} · {{r.amountPaise/100|currency:'INR':'symbol':'1.0-2'}}</p>
 @if(r.followUpAtUtc&&isActiveIntake(r.status)){<p>{{i18n.label(r.status==='AssistanceScheduled'?'Recorded appointment (IST)':'Recorded follow-up (IST)')}}: {{r.followUpAtUtc|date:'d MMM yyyy, h:mm a':'+0530'}}</p>}
 @if(r.listingId&&ownedIds().includes(r.listingId)){<a class="jg-action-secondary" [routerLink]="['/owner/properties',r.listingId]">{{i18n.label('View linked property')}}</a>}
 <small class="jg-copy">{{r.id}}</small></article>}@empty{<p>{{i18n.label('No recorded requests.')}}</p>}
 <p class="jg-copy">{{i18n.t('intake.cancelHelp')}}</p><a class="jg-action-secondary" routerLink="/support">{{i18n.t('transaction.support')}}</a>
 }@else{@for(r of sourcing();track r.id){<article class="jg-property-card"><div class="jg-heading-row"><h3>{{r.localities.join(', ')}} · {{r.configuration}}</h3><strong>{{i18n.status(r.status)}}</strong></div><p>{{i18n.status(r.transactionIntent)}} · {{r.maxBudgetPaise/100|currency:'INR':'symbol':'1.0-2'}}</p><p>{{i18n.label('Desired timing')}}: {{i18n.status(r.desiredTiming)}}</p>
 @if(r.followUpAtUtc&&isActiveSourcing(r.status)){<p>{{i18n.label('Recorded follow-up (IST)')}}: {{r.followUpAtUtc|date:'d MMM yyyy, h:mm a':'+0530'}}</p>}
 @if(r.linkedListingIds.length){<p>{{i18n.label('Staff-linked property references')}}</p><ul>@for(id of r.linkedListingIds;track id){<li><a [routerLink]="['/property',id]">{{i18n.label('View linked property')}} · {{id.slice(0,8)}}</a></li>}</ul><small>{{i18n.label('Availability is checked on the property page.')}}</small>}
 <small class="jg-copy">{{r.id}}</small>
 @if(isActiveSourcing(r.status)){<button type="button" class="jg-action-secondary" [disabled]="busy()||uncertain()" (click)="selected.set(r.id)">{{i18n.label('Withdraw request')}}</button>}
 @if(selected()===r.id&&isActiveSourcing(r.status)){<div class="jg-panel"><p>{{i18n.label('Withdraw this sourcing request? Your saved preferences and other activity remain unchanged.')}}</p><label class="jg-field">{{i18n.label('Reason (optional)')}}<textarea [formControl]="reason" maxlength="300"></textarea></label><div class="jg-actions"><button type="button" class="jg-action-secondary" (click)="selected.set('')" [disabled]="busy()">{{i18n.t('common.cancel')}}</button><button type="button" class="jg-action" [disabled]="busy()||uncertain()||reason.invalid" (click)="withdraw(r.id)">{{i18n.label('Confirm withdrawal')}}</button></div></div>}
 </article>}@empty{<p>{{i18n.label('No recorded requests.')}}</p>}}
 </section>}
 @if(notice()){<p role="status" class="jg-copy">{{i18n.label(notice())}}</p>}
 @if(uncertain()){<p role="alert" class="jg-state-error">{{i18n.label('The outcome is unconfirmed. Refresh your records before attempting another request.')}}</p>}
 }</div>`,styles:[`.acquisition-page{max-width:920px}.acq-fields{border:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:14px;min-width:0}.consent{display:flex;align-items:flex-start;gap:10px;grid-column:1/-1}.consent input{width:20px;height:20px;flex:none}.jg-property-card{margin:12px 0}.jg-property-card h3,.jg-property-card small{overflow-wrap:anywhere}.jg-property-card .jg-heading-row{flex-wrap:wrap}.jg-skeleton{min-height:90px}`]})
export class CustomerAcquisitionPage implements OnInit{
 readonly owner=inject(ActivatedRoute).snapshot.data['mode']==='owner';readonly i18n=inject(LocaleService);readonly auth=inject(AuthStateService);private api=inject(JioGharApiClient);private destroy=inject(DestroyRef);private fb=inject(FormBuilder);
 private scope=signal<{id:string;generation:number}|null>(null);readonly active=computed(()=>{const s=this.scope();return !!s&&s.id===this.auth.user()?.id&&s.generation===this.auth.sessionGeneration();});
 readonly loading=signal(false);readonly busy=signal(false);readonly ready=signal(false);readonly uncertain=signal(false);readonly error=signal('');readonly notice=signal('');
 readonly intakes=signal<OwnerIntakeView[]>([]);readonly sourcing=signal<SourcingView[]>([]);readonly ownedIds=signal<string[]>([]);readonly selected=signal('');readonly reason=this.fb.nonNullable.control('',Validators.maxLength(300));
 readonly bedrooms=[0,1,2,3,4,5,6];readonly timings=['Immediate','Within30Days','Within90Days','Flexible'];readonly isActiveIntake=activeIntake;readonly isActiveSourcing=activeSourcing;
 readonly form=this.fb.group({intent:this.fb.nonNullable.control<'Sale'|'Rent'>('Sale'),locality:this.fb.nonNullable.control('',[Validators.required,Validators.pattern(/\S/),Validators.maxLength(120)]),budget:this.fb.control<number|null>(null,[Validators.required,Validators.min(.01)]),bhk:this.fb.nonNullable.control(0),timing:this.fb.nonNullable.control('Immediate'),consent:this.fb.nonNullable.control(false,Validators.requiredTrue)});
 private seq=0;private pending:{id:string;payload?:SourcingRequest;withdraw?:true}|null=null;
 ngOnInit(){const id=this.auth.user()?.id;if(id)this.scope.set({id,generation:this.auth.sessionGeneration()});this.load();}
 private read(): import('rxjs').Observable<OwnerIntakeView[]|SourcingView[]> {const id=this.scope()?.id??'';return this.owner?this.api.myOwnerIntakes().pipe(map(raw=>{const rows=ownerIntakes(raw,id);if(!rows)throw Error('Invalid owner records');return rows;})):this.api.mySourcingCases().pipe(map(raw=>{const rows=sourcingCases(raw,id);if(!rows)throw Error('Invalid sourcing records');return rows;}));}
 load(){if(!this.active()||this.loading()||this.busy())return;const seq=++this.seq;this.loading.set(true);this.error.set('');this.read().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:rows=>{if(!this.active()||seq!==this.seq)return;this.loading.set(false);this.ready.set(true);if(this.owner){this.intakes.set(rows as OwnerIntakeView[]);this.api.myListings().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{if(this.active()&&seq===this.seq&&Array.isArray(r))this.ownedIds.set(r.filter(x=>acquisitionId(x.id)).map(x=>x.id));},error:()=>{}});}else{this.sourcing.set(rows as SourcingView[]);this.confirm();}},error:()=>{if(this.active()&&seq===this.seq){this.loading.set(false);this.ready.set(false);this.error.set('Could not load your requests. Refresh to retry.');}}});}
 private payload(){const f=this.form.getRawValue();return createSourcingPayload(f.intent,f.locality,pricePaise(String(f.budget??'')),f.bhk,f.timing,f.consent);}
 duplicate(){const p=this.payload();return !!p&&activeDuplicate(this.sourcing(),p);}
 canCreate(){return !this.owner&&this.active()&&this.ready()&&this.auth.hasAnyRole(['BuyerTenant'])&&this.form.valid&&!!this.payload()&&!this.duplicate();}
 create(){const p=this.payload();if(!p||!this.canCreate()||this.busy()||this.uncertain())return;const actor=this.scope()!.id;this.begin();
  this.api.mySourcingCases().pipe(switchMap(raw=>{const own=sourcingCases(raw,actor);if(!this.active()||!own)throw Error('Unverified records');if(activeDuplicate(own,p)){this.sourcing.set(own);return of(null);}return this.api.createSourcingCase(p,actor+':sourcing:'+crypto.randomUUID());}),takeUntilDestroyed(this.destroy)).subscribe({next:raw=>{if(!this.active())return;this.busy.set(false);if(raw===null){this.notice.set('A matching active request already exists. Review your requests below.');return;}const r=sourcingCases([raw],actor);if(r?.length)this.pending={id:r[0]!.id,payload:p};this.uncertain.set(true);this.load();},error:e=>this.failed(e)});
 }
 withdraw(id:string){if(this.owner||!this.active()||this.busy()||this.uncertain()||this.selected()!==id||this.reason.invalid||!this.sourcing().some(r=>r.id===id&&activeSourcing(r.status)))return;const actor=this.scope()!.id;this.begin();this.api.mySourcingCases().pipe(switchMap(raw=>{const own=sourcingCases(raw,actor);if(!this.active()||!own?.some(r=>r.id===id&&activeSourcing(r.status)))throw Error('Stale case');return this.api.withdrawSourcingCase(id,this.reason.value.trim()||'Customer requested withdrawal');}),takeUntilDestroyed(this.destroy)).subscribe({next:()=>{if(!this.active())return;this.busy.set(false);this.pending={id,withdraw:true};this.uncertain.set(true);this.load();},error:e=>this.failed(e)});}
 private begin(){this.busy.set(true);this.notice.set('');this.error.set('');}
 private confirm(){const p=this.pending;if(!p)return;if(p.withdraw?this.sourcing().some(r=>r.id===p.id&&r.status==='Withdrawn'):!!p.payload&&confirmsSourcing(this.sourcing(),p.id,p.payload)){this.notice.set(p.withdraw?'Withdrawal confirmed by server.':'Sourcing request recorded and confirmed.');this.pending=null;this.uncertain.set(false);this.selected.set('');this.reason.reset();this.form.controls.consent.setValue(false);}}
 private failed(e:{status?:number}){if(!this.active())return;this.busy.set(false);this.uncertain.set(!e?.status||e.status>=500||[408,409].includes(e.status));this.error.set(this.uncertain()?'The outcome is unconfirmed. Refresh your records before attempting another request.':'Request was not accepted. Review your details and retry.');if(this.uncertain())this.load();}
}
