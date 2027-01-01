import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import {Component,DestroyRef,OnInit,computed,inject,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {FormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {JioGharApiClient} from 'api-client';
import {AuthStateService} from 'auth';
import {StaffVisitDto} from 'models';
import {ScopedRead} from './scoped-read';
import {switchMap,throwError} from 'rxjs';
export const visitOutcomePayload=(outcome:number,notes:string,key:string)=>(outcome===4||outcome===5||outcome===6)&&['none','held','returned'].includes(key)&&notes.trim().length<=1000?{outcome:outcome as 4|5|6,notes:notes.trim(),keyIssued:key!=='none',keyReturned:key==='returned'}:null;
@Component({standalone:true,imports:[RouterLink,DatePipe,ReactiveFormsModule],template:`
<div class="jg-page" style="max-width:850px"><a routerLink="/visits/dispatch">Back to calendar</a>
<header class="jg-heading-row"><div><h1>Record visit outcome</h1><p class="jg-copy">Confirm the actual appointment outcome and physical key status.</p></div><a class="jg-action-secondary" routerLink="/field-agenda">My field agenda</a></header>
@if(read.loading()){<div class="jg-skeleton" role="status" aria-label="Verifying assignment"></div>}
@else if(read.error()){<div class="jg-state-error" role="alert">{{read.error()}}<button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></div>}
@else {
  @if(selected();as v){
    <header class="jg-workspace-banner"><h2>Confirmed appointment</h2><p>{{v.slotStartUtc|date:'EEE, d MMM yyyy, h:mm a':'+0530'}} IST</p><p class="jg-copy">Visit reference {{v.id}}</p></header>
    <section class="jg-panel"><form [formGroup]="form" (ngSubmit)="submit()" class="jg-page">
      <div class="jg-detail-section"><h2>Visit outcome</h2><label class="jg-field">Actual outcome<select formControlName="outcome"><option [ngValue]="0">Select outcome</option><option [ngValue]="4">{{i18n.t('status.completed')}}</option><option [ngValue]="6">No show</option><option [ngValue]="5">{{i18n.t('status.cancelled')}}</option></select></label><label class="jg-field">Visit notes<textarea formControlName="notes" rows="4" maxlength="1000"></textarea></label><p class="jg-copy">{{form.controls.notes.value.length}} / 1000 characters</p></div>
      <div class="jg-detail-section"><h2>Physical key custody</h2><label class="jg-field">Physical key status<select formControlName="key"><option value="">Select actual custody status</option><option value="none">No key issued</option><option value="held">Key issued, not returned</option><option value="returned">Key issued and physically returned</option></select></label><p class="jg-details-note">This records the visit outcome only. Separately issued custody records are not automatically cleared.</p></div>
      <label class="jg-actions"><input type="checkbox" formControlName="confirm"/> I confirm this outcome and key status are factual.</label>
      <button class="jg-action" [disabled]="form.invalid||busy()||locked()">{{busy()?'Recording...':'Record confirmed outcome'}}</button>
    </form></section>
  } @else if(!message()){<section class="jg-empty"><h2>No assigned confirmed appointment</h2><p>Only the assigned field executive may record an outcome on the current agenda.</p><button class="jg-action-secondary" (click)="load()">Refresh agenda</button></section>}
}
@if(error()){<p class="jg-state-error" role="alert">{{i18n.label(error())}}</p>}
@if(message()){<p class="jg-state-success" role="status">{{message()}}</p>}
</div>`})
export class FieldVisitCompletionPage implements OnInit{
 readonly i18n=injectLocale(LocaleService);
private api=inject(JioGharApiClient);private auth=inject(AuthStateService);private route=inject(ActivatedRoute);private destroy=inject(DestroyRef);private fb=inject(FormBuilder);readonly id=this.route.snapshot.paramMap.get('id')??'';readonly read=new ScopedRead<StaffVisitDto[]>();readonly selected=computed(()=>this.read.data()?.find(v=>v.id===this.id&&v.assignedFieldExecUserId===this.auth.user()?.id&&v.status==='Confirmed')??null);readonly form=this.fb.nonNullable.group({outcome:[0,Validators.min(4)],notes:['',Validators.maxLength(1000)],key:['',Validators.required],confirm:[false,Validators.requiredTrue]});readonly busy=signal(false);readonly locked=signal(false);readonly message=signal('');readonly error=signal('');ngOnInit(){this.load();}load(){if(!this.busy())this.read.load(()=>this.api.staffFieldAgenda(),['FieldExecutive'],Array.isArray);}
 submit(){const v=this.selected(),f=this.form.getRawValue();if(!v||this.form.invalid||this.busy()||this.locked())return;const payload=visitOutcomePayload(f.outcome,f.notes,f.key);if(!payload)return;const user=this.auth.user()?.id,gen=this.auth.sessionGeneration();const active=()=>user===this.auth.user()?.id&&gen===this.auth.sessionGeneration();this.busy.set(true);this.error.set('');this.api.staffFieldAgenda().pipe(switchMap(rows=>active()&&rows.some(r=>r.id===v.id&&r.status==='Confirmed'&&r.assignedFieldExecUserId===user)?this.api.visitOutcome(v.id,payload):throwError(()=>Error('Assignment changed'))),takeUntilDestroyed(this.destroy)).subscribe({next:()=>{if(!active())return;this.busy.set(false);this.locked.set(true);this.message.set('Visit outcome accepted by the service. Check the refreshed agenda.');this.load();},error:()=>{if(!active())return;this.busy.set(false);this.locked.set(true);this.error.set('Outcome could not be confirmed. Refresh the agenda and verify with operations before repeating a submission.');}});}
}

