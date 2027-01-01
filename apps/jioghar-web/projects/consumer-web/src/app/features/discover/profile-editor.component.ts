import {Component,DestroyRef,EventEmitter,Input,OnInit,Output,inject,signal} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {firstValueFrom} from 'rxjs';
import {AuthStateService} from 'auth';
import {JioGharApiClient} from 'api-client';
import {LocaleService} from 'utilities';
import type {RequirementProfileRecord,SmartMatchCriterion} from 'models';
import {editableCriteria,profileEditDraft,profileEditPayload,validProfileRows,verifiesUpdatedProfile,type ProfileEditDraft} from './requirement-profiles';

@Component({selector:'jg-profile-editor',standalone:true,template:`
<section class="jg-panel" aria-labelledby="profile-editor-heading">
  <h3 id="profile-editor-heading">{{i18n.t('profile.edit')}}</h3>
  @if(busy()){<p role="status">{{i18n.t('profile.checking')}}</p>}
  @if(error()){<p role="alert" class="jg-state-error">{{i18n.t(error())}}</p>}
  @if(record();as row){
    @if(draft();as form){
      <fieldset [disabled]="busy()||locked()" class="profile-edit-fields">
        <label class="jg-field">{{i18n.t('preferences.name')}}<input maxlength="80" [value]="form.name" (input)="set('name',$any($event.target).value)"/></label>
        <label class="jg-field">{{i18n.t('profile.intent')}}<select [value]="form.transactionType" (change)="set('transactionType',+$any($event.target).value===2?2:1)"><option value="1">{{i18n.t('home.buy')}}</option><option value="2">{{i18n.t('home.rent')}}</option></select></label>
        <label class="jg-field">{{i18n.t('profile.localities')}}<textarea rows="3" [value]="form.localities" (input)="set('localities',$any($event.target).value)"></textarea></label>
        <label class="jg-field">{{i18n.t('profile.minBudget')}}<input inputmode="decimal" [value]="form.minBudget" (input)="set('minBudget',$any($event.target).value)"/></label>
        <label class="jg-field">{{i18n.t('profile.maxBudget')}}<input inputmode="decimal" [value]="form.maxBudget" (input)="set('maxBudget',$any($event.target).value)"/></label>
        <label class="jg-field">{{i18n.t('profile.minArea')}}<input inputmode="decimal" [value]="form.minArea" (input)="set('minArea',$any($event.target).value)"/></label>
        <label class="jg-field">{{i18n.t('preferences.bedrooms')}}<input inputmode="numeric" [value]="form.bedrooms" (input)="set('bedrooms',$any($event.target).value)"/></label>
        <div class="jg-field"><p>{{i18n.t('profile.criteriaCount',{count:criteriaCount()})}}</p>
          <button type="button" class="jg-action-secondary" (click)="useSelections(form.transactionType)">{{i18n.t('profile.replaceCriteria')}}</button>
          @if(replacement()!==undefined){<button type="button" class="jg-action-secondary" (click)="replacement.set(undefined)">{{i18n.t('profile.keepCriteria')}}</button>}
        </div>
        <label><input type="checkbox" [checked]="form.alertsEnabled" (change)="set('alertsEnabled',$any($event.target).checked)"/> {{i18n.t('profile.alerts')}}</label>
        @if(form.alertsEnabled&&!row.alertsEnabled){<label><input type="checkbox" [checked]="alertOptIn()" (change)="alertOptIn.set($any($event.target).checked)"/> {{i18n.t('profile.alertConsent')}}</label>}
        <p class="jg-copy">{{i18n.t('profile.alertNotice')}}</p>
      </fieldset>
      <div class="jg-actions"><button type="button" class="jg-action" [disabled]="busy()||locked()" (click)="save()">{{i18n.t('profile.saveChanges')}}</button>
      <button type="button" class="jg-action-secondary" [disabled]="busy()||locked()" (click)="confirmDelete.set(!confirmDelete())">{{i18n.t('profile.remove')}}</button></div>
      @if(confirmDelete()){<div class="jg-state-error"><p>{{i18n.t('profile.removeConfirm',{name:row.name})}}</p><div class="jg-actions"><button type="button" class="jg-action-secondary" [disabled]="busy()||locked()" (click)="remove()">{{i18n.t('profile.removePermanently')}}</button><button type="button" class="jg-action-secondary" (click)="confirmDelete.set(false)">{{i18n.t('common.cancel')}}</button></div></div>}
    }
  }
  <button type="button" class="jg-action-secondary" [disabled]="busy()" (click)="closed.emit(false)">{{i18n.t('profile.close')}}</button>
</section>`,styles:[`.profile-edit-fields{border:0;padding:0;min-width:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px}.profile-edit-fields textarea{font:inherit;resize:vertical}.profile-edit-fields[disabled]{opacity:.7}`]})
export class ProfileEditorComponent implements OnInit{
  @Input({required:true}) id!:string;
  @Input() saleCriteria:SmartMatchCriterion[]=[];
  @Input() rentCriteria:SmartMatchCriterion[]=[];
  @Output() closed=new EventEmitter<boolean>();
  readonly i18n=inject(LocaleService);
  private readonly api=inject(JioGharApiClient);
  private readonly auth=inject(AuthStateService);
  private readonly destroy=inject(DestroyRef);
  readonly record=signal<RequirementProfileRecord|null>(null);
  readonly draft=signal<ProfileEditDraft|null>(null);
  readonly replacement=signal<SmartMatchCriterion[]|undefined>(undefined);
  readonly confirmDelete=signal(false);
  readonly alertOptIn=signal(false);
  readonly locked=signal(false);readonly error=signal('');readonly busy=signal(false);
  private account='';private generation=-1;
  private current(){return !!this.account&&this.auth.user()?.id===this.account&&this.auth.sessionGeneration()===this.generation;}
  private read(){return firstValueFrom(this.api.requirementProfile(this.id).pipe(takeUntilDestroyed(this.destroy)));}
  async ngOnInit(){
    this.account=this.auth.user()?.id??'';this.generation=this.auth.sessionGeneration();this.busy.set(true);
    try{const row=await this.read();if(!this.current()||row.id!==this.id||!validProfileRows([row],this.account))throw Error();this.record.set(row);this.draft.set(profileEditDraft(row));}
    catch{this.error.set('profile.unavailable');this.locked.set(true);}
    finally{this.busy.set(false);}
  }
  set<K extends keyof ProfileEditDraft>(key:K,value:ProfileEditDraft[K]){if(this.busy()||this.locked())return;this.draft.update(d=>d?{...d,[key]:value}:null);if(key==='alertsEnabled')this.alertOptIn.set(false);}
  criteriaCount(){return this.replacement()?.length??editableCriteria(this.record()?.criteriaJson??'[]')?.length??0;}
  useSelections(mode:1|2){this.replacement.set((mode===2?this.rentCriteria:this.saleCriteria).map(x=>({...x})));}
  private fail(e:unknown){this.error.set((e as {status?:number})?.status===412?'profile.conflict':'profile.unconfirmed');this.locked.set(true);}
  async save(){
    const row=this.record(),draft=this.draft();if(!row||!draft||!this.current()||this.busy()||this.locked())return;
    const payload=profileEditPayload(row,draft,this.replacement(),this.alertOptIn());
    if(!payload){this.error.set('profile.invalid');return;}this.busy.set(true);this.error.set('');
    try{await firstValueFrom(this.api.updateRequirementProfile(row.id,row.version,payload).pipe(takeUntilDestroyed(this.destroy)));const persisted=await this.read();if(!this.current()||!verifiesUpdatedProfile(persisted,row.id,this.account,row.version,payload))throw Error();this.closed.emit(true);}
    catch(e){this.fail(e);}finally{this.busy.set(false);}
  }
  async remove(){
    const row=this.record();if(!row||!this.current()||!this.confirmDelete()||this.busy()||this.locked())return;
    this.busy.set(true);this.error.set('');
    try{const fresh=await this.read();if(!this.current()||!validProfileRows([fresh],this.account)||fresh.id!==row.id||fresh.version!==row.version){this.error.set('profile.conflict');this.locked.set(true);return;}
      await firstValueFrom(this.api.deleteRequirementProfile(row.id,row.version).pipe(takeUntilDestroyed(this.destroy)));
      const rows=await firstValueFrom(this.api.requirementProfiles().pipe(takeUntilDestroyed(this.destroy)));
      if(!this.current()||!validProfileRows(rows,this.account)||rows.some(r=>r.id===row.id))throw Error();
      this.closed.emit(true);
    }catch(e){this.fail(e);}finally{this.busy.set(false);}
  }
}
