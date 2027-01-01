import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import {Component,DestroyRef,OnInit,inject,signal} from '@angular/core';
import {FormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {switchMap} from 'rxjs';
import {AuthStateService} from 'auth';
import {JioGharApiClient} from 'api-client';
import {NotificationPreferencesDto} from 'models';
export const validPreferences=(v:NotificationPreferencesDto)=>!!v&&typeof v.smsEnabled==='boolean'&&typeof v.emailEnabled==='boolean'&&typeof v.pushEnabled==='boolean';
@Component({standalone:true,imports:[ReactiveFormsModule,RouterLink],template:`
<div class="jg-page" style="max-width:800px"><a routerLink="/notifications">Back to notifications</a><h1>Account settings</h1>
@if(active()){<section class="jg-panel"><h2>Profile details</h2>
@if(profileLoading()){<p role="status">Loading your profile.</p>}@else if(profileError()&&!profileReady()){<p class="jg-state-error" role="alert">{{profileError()}}</p><button class="jg-action-secondary" (click)="loadProfile()">{{i18n.t('common.retry')}}</button>}@else if(profileReady()){
<form [formGroup]="profile" (ngSubmit)="saveProfile()" class="jg-page"><fieldset [disabled]="profileBusy()" style="border:0;padding:0;display:grid;gap:14px"><label class="jg-field">Full name<input formControlName="fullName" autocomplete="name" maxlength="150"/></label><label class="jg-field">Preferred language<select formControlName="preferredLanguage">@for(l of languages();track l.code){<option [value]="l.code">{{l.label}}</option>}</select></label></fieldset>
@if(profile.invalid&&profile.touched){<p role="alert" class="jg-state-error">Enter your name and select your preferred language.</p>}
@if(profileError()){<p role="alert" class="jg-state-error">{{profileError()}}</p>}@if(profileMessage()){<p role="status" class="jg-state-success">{{profileMessage()}}</p>}
<div class="jg-actions"><button class="jg-action" [disabled]="profile.invalid||profileBusy()||!profile.dirty">{{profileBusy()?'Saving…':'Save profile'}}</button><button type="button" class="jg-action-secondary" [disabled]="profileBusy()" (click)="loadProfile()">{{i18n.t('owner.reload')}}</button></div></form>
}
</section>
<section class="jg-panel"><h2>Communication preferences</h2><p class="jg-copy">Choose how you receive JioGhar updates. This setting does not grant your device permission to receive push notifications.</p>
@if(prefLoading()){<p role="status">Loading preferences.</p>}@else if(prefError()&&!prefReady()){<p class="jg-state-error" role="alert">{{prefError()}}</p><button class="jg-action-secondary" (click)="loadPrefs()">{{i18n.t('common.retry')}}</button>}@else if(prefReady()){
<form [formGroup]="prefs" (ngSubmit)="savePrefs()" class="jg-page"><fieldset [disabled]="prefBusy()" style="border:0;padding:0;display:grid;gap:14px"><label><input type="checkbox" formControlName="smsEnabled"/> SMS updates</label><label><input type="checkbox" formControlName="emailEnabled"/> Email updates</label><label><input type="checkbox" formControlName="pushEnabled"/> App push updates</label></fieldset>
@if(prefError()){<p role="alert" class="jg-state-error">{{prefError()}}</p>}@if(prefMessage()){<p role="status" class="jg-state-success">{{prefMessage()}}</p>}
<div class="jg-actions"><button class="jg-action" [disabled]="prefBusy()||!prefs.dirty">{{prefBusy()?'Saving…':'Save preferences'}}</button><button type="button" class="jg-action-secondary" [disabled]="prefBusy()" (click)="loadPrefs()">Reload preferences</button></div></form>
}
</section>}@else{<section class="jg-panel"><p>Sign in again to view account settings.</p></section>}</div>`})
export class AccountSettingsPage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 private api=inject(JioGharApiClient);private auth=inject(AuthStateService);private fb=inject(FormBuilder);private destroy=inject(DestroyRef);
 readonly profile=this.fb.nonNullable.group({fullName:['',[Validators.required,Validators.maxLength(150),Validators.pattern(/\S/)]],preferredLanguage:['en',Validators.required]});
 readonly prefs=this.fb.nonNullable.group({smsEnabled:false,emailEnabled:false,pushEnabled:false});
 readonly profileLoading=signal(false);readonly profileReady=signal(false);readonly profileBusy=signal(false);readonly profileError=signal('');readonly profileMessage=signal('');
 readonly prefLoading=signal(false);readonly prefReady=signal(false);readonly prefBusy=signal(false);readonly prefError=signal('');readonly prefMessage=signal('');
 readonly languages=signal([{code:'en',label:'English'},{code:'hi',label:'Hindi'},{code:'mr',label:'Marathi'}]);
 private owner=signal<string|null>(null);private session=-1;readonly active=()=>!!this.owner()&&this.owner()===this.auth.user()?.id&&this.session===this.auth.sessionGeneration();
 ngOnInit(){this.owner.set(this.auth.user()?.id??null);this.session=this.auth.sessionGeneration();this.loadProfile();this.loadPrefs();}
 loadProfile(){if(!this.active()||this.profileBusy())return;this.profileLoading.set(true);this.profileReady.set(false);this.profileError.set('');this.profileMessage.set('');this.api.profile().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:p=>{if(!this.active())return;this.profileLoading.set(false);if(p.id!==this.owner()||!p.fullName||!p.preferredLanguage){this.profileError.set('Could not verify your account.');return;}this.setProfile(p.fullName,p.preferredLanguage);this.profileReady.set(true);},error:()=>{if(!this.active())return;this.profileLoading.set(false);this.profileError.set('Could not load account settings. Sign in or retry.');}});}
 private setProfile(fullName:string,preferredLanguage:string){if(!this.languages().some(l=>l.code===preferredLanguage))this.languages.update(v=>[...v,{code:preferredLanguage,label:preferredLanguage}]);this.profile.reset({fullName,preferredLanguage});}
 loadPrefs(){if(!this.active()||this.prefBusy())return;this.prefLoading.set(true);this.prefReady.set(false);this.prefMessage.set('');this.prefError.set('');this.api.notificationPreferences().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:p=>{if(!this.active())return;this.prefLoading.set(false);if(!validPreferences(p)){this.prefError.set('Returned settings could not be verified.');return;}this.prefs.reset(p);this.prefReady.set(true);},error:()=>{if(!this.active())return;this.prefLoading.set(false);this.prefError.set('Could not load your communication preferences.');}});}
 saveProfile(){if(!this.active()||!this.profileReady()||this.profileBusy()||this.profile.invalid||!this.profile.dirty)return;const raw=this.profile.getRawValue();const value={fullName:raw.fullName.trim(),preferredLanguage:raw.preferredLanguage};this.profileBusy.set(true);this.profileError.set('');this.profileMessage.set('');
 this.api.updateProfile(value).pipe(switchMap(()=>this.api.profile()),takeUntilDestroyed(this.destroy)).subscribe({next:p=>{if(!this.active())return;this.profileBusy.set(false);if(p.id!==this.owner()||p.fullName!==value.fullName||p.preferredLanguage!==value.preferredLanguage){this.profileError.set('Saved values could not be confirmed. Reload before trying again.');this.profileReady.set(false);return;}this.setProfile(p.fullName,p.preferredLanguage);this.profileMessage.set('Profile saved.');},error:()=>{if(!this.active())return;this.profileBusy.set(false);this.profileReady.set(false);this.profileError.set('Update could not be confirmed. Reload saved details before retrying.');}});}
 savePrefs(){if(!this.active()||!this.prefReady()||this.prefBusy()||!this.prefs.dirty)return;const value=this.prefs.getRawValue();this.prefBusy.set(true);this.prefError.set('');this.prefMessage.set('');
 this.api.updateNotificationPreferences(value).pipe(switchMap(()=>this.api.notificationPreferences()),takeUntilDestroyed(this.destroy)).subscribe({next:p=>{if(!this.active())return;this.prefBusy.set(false);if(!validPreferences(p)||p.smsEnabled!==value.smsEnabled||p.emailEnabled!==value.emailEnabled||p.pushEnabled!==value.pushEnabled){this.prefReady.set(false);this.prefError.set('Saved preferences do not match. Reload before retrying.');return;}this.prefs.reset(p);this.prefMessage.set('Preferences saved.');},error:()=>{if(!this.active())return;this.prefBusy.set(false);this.prefReady.set(false);this.prefError.set('Update could not be confirmed. Reload preferences before retrying.');}});}
}


