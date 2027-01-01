import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import {Component,OnInit,inject,signal} from '@angular/core';
import {FormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {DatePipe} from '@angular/common';
import {Router,RouterLink} from '@angular/router';
import {AuthStateService} from 'auth';
import {JioGharApiClient} from 'api-client';
import {AccountProfileDto,DeletionRequestResult} from 'models';
@Component({standalone:true,imports:[RouterLink,ReactiveFormsModule,DatePipe],template:`
<div class="jg-page" style="max-width:850px"><h1>{{i18n.t('auth.yourAccount')}}</h1>
@if(loading()){<section class="jg-panel" role="status">Loading account…</section>}
@else if(error()){<section class="jg-state-error" role="alert">{{i18n.label(error())}} <button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></section>}
@else {@if(profile();as p){<section class="jg-panel"><h2>{{p.fullName}}</h2><dl class="jg-key-value"><div><dt>Mobile</dt><dd>{{p.maskedMobile}}</dd></div><div><dt>{{i18n.t('common.language')}}</dt><dd>{{p.preferredLanguage}}</dd></div><div><dt>{{i18n.t('common.status')}}</dt><dd>{{i18n.status(p.status)}}</dd></div></dl><div class="jg-actions"><a routerLink="/account/settings" class="jg-action">Edit profile and preferences</a><a routerLink="/saved" class="jg-action-secondary">{{i18n.t('nav.saved')}}</a><a routerLink="/account/access" class="jg-action-secondary">Access restrictions and appeals</a><a routerLink="/workspace" class="jg-action-secondary">{{i18n.t('nav.deals')}}</a></div></section>
<section class="jg-panel"><h2>Consent history</h2>@if(!p.consents.length){<p>No consent records returned.</p>}@else{@for(c of p.consents;track $index){<article class="jg-property-card"><strong>{{c.purpose}}</strong><p>{{c.granted?'Granted':'Not granted'}} · Policy {{c.policyVersion}}</p><p class="jg-copy">{{c.recordedAtUtc|date:'d MMM yyyy, h:mm a':'+0530'}} IST</p></article>}}<p class="jg-copy">Consent changes and profile corrections require a supported account workflow; contact support for help.</p><a routerLink="/support" class="jg-action-secondary">{{i18n.t('transaction.support')}}</a></section>
<section class="jg-panel"><h2>Privacy rights — account deletion request</h2><p>This submits a request for review. It does not immediately delete your account or prove that retained records have been removed.</p>
@if(receipt();as r){<div class="jg-state-success" role="status">Request {{i18n.status(r.status)}}. Reference: {{r.id}}. Due date: {{r.dueAtUtc|date:'d MMM yyyy':'+0530'}}. This is a request receipt, not completed deletion.</div>}
@else{<form [formGroup]="form" (ngSubmit)="submitDeletion()" class="jg-page"><label class="jg-field">Reason (optional)<textarea rows="3" maxlength="500" formControlName="reason"></textarea></label><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" formControlName="confirm"/> I understand I am requesting account deletion review.</label>@if(requestError()){<p class="jg-state-error" role="alert">{{requestError()}}</p>}<button class="jg-action-secondary" [disabled]="!form.controls.confirm.value||submitting()||uncertain()">{{submitting()?'Submitting…':'Submit deletion request'}}</button></form>}
</section>}}
<section class="jg-panel">@if(logoutError()){<p role="alert" class="jg-state-error">{{logoutError()}}</p>}<button class="jg-action-secondary" [disabled]="loggingOut()||submitting()" (click)="logout()">{{i18n.t('nav.signOut')}}</button></section>
</div>`})
export class AccountProfilePage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 private api=inject(JioGharApiClient);private auth=inject(AuthStateService);private router=inject(Router);private fb=inject(FormBuilder);
 readonly profile=signal<AccountProfileDto|null>(null);readonly loading=signal(true);readonly error=signal('');readonly receipt=signal<DeletionRequestResult|null>(null);readonly submitting=signal(false);readonly requestError=signal('');readonly uncertain=signal(false);readonly loggingOut=signal(false);readonly logoutError=signal('');
 readonly form=this.fb.nonNullable.group({reason:['',Validators.maxLength(500)],confirm:false});
 ngOnInit(){this.load();}
 load(){this.loading.set(true);this.profile.set(null);this.error.set('');const owner=this.auth.user()?.id;this.api.profile().subscribe({next:r=>{this.loading.set(false);if(owner===this.auth.user()?.id&&owner===r.id)this.profile.set(r);else this.error.set('Account could not be confirmed. Sign in again.');},error:()=>{this.loading.set(false);this.error.set('Account details could not be loaded.');}});}
 submitDeletion(){if(!this.auth.isAuthenticated()||!this.form.controls.confirm.value||this.form.invalid||this.submitting()||this.receipt()||this.uncertain())return;this.submitting.set(true);this.requestError.set('');this.api.requestDeletion(this.form.controls.reason.value.trim()).subscribe({next:r=>{this.submitting.set(false);this.receipt.set(r);},error:e=>{this.submitting.set(false);this.uncertain.set(!e?.status||e.status>=500);this.requestError.set(this.uncertain()?'Submission could not be confirmed. Contact support before sending another request.':'Request was not accepted. Check your session and retry.');}});}
 logout(){if(this.loggingOut()||this.submitting())return;this.loggingOut.set(true);this.logoutError.set('');this.auth.logout().subscribe({next:()=>{this.profile.set(null);void this.router.navigate(['/discover']);},error:()=>{this.loggingOut.set(false);this.logoutError.set('Sign-out could not be confirmed. Retry.');}});}
}


