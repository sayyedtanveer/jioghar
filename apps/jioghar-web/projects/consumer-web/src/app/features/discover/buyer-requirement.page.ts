import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import {confirmsProfile,profileLocalities,validProfileRows} from './requirement-profiles';
import type {RequirementProfileRecord,RequirementProfileRequest} from 'models';
import { confirmsRequirement, pricePaise } from './discovery-refinements';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthStateService } from 'auth';
import { BuyerRequirementRecord, BuyerRequirementRequest, SmartMatchCriterion, SmartMatchResponse, MatchChoiceState, matchChoiceGroups, matchChoiceCriteria } from 'models';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { JioGharApiClient } from 'api-client';
import {ApprovedPropertyPhoto} from './premium-discover.page';
import {ProfileEditorComponent} from './profile-editor.component';
@Component({standalone:true,imports:[CurrencyPipe,ReactiveFormsModule,RouterLink,ApprovedPropertyPhoto,ProfileEditorComponent],template:`
<div class="jg-page ideal-page"><a routerLink="/discover">{{i18n.t('property.back')}}</a><header class="ideal-hero"><h1>{{i18n.t('preferences.title')}}</h1><p>{{i18n.t('req.intro')}}</p></header>
<section class="jg-panel"><h2>{{i18n.t('preferences.locationBudget')}}</h2><form [formGroup]="form" (ngSubmit)="submit()" class="jg-page"><fieldset [disabled]="busy()||!!receipt()||uncertain()" class="requirement-fields"><label class="jg-field">{{i18n.t('profile.intent')}}<select formControlName="transactionType"><option [ngValue]="1">{{i18n.t('home.buy')}}</option><option [ngValue]="2">{{i18n.t('home.rent')}}</option></select></label><label class="jg-field">{{i18n.t('preferences.locality')}}<input maxlength="120" formControlName="locality"/></label><label class="jg-field">{{i18n.t(form.controls.transactionType.value===2?'req.maxRent':'req.maxBuy')}}<input type="number" min="0.01" step="0.01" formControlName="budget"/></label><label class="jg-field">{{i18n.t('preferences.bedrooms')}}<select formControlName="bedrooms">@for(n of bedrooms;track n){<option [ngValue]="n">{{n===0?i18n.t('common.any'):n}}</option>}</select></label></fieldset>
@if(!publicMode){@if(error()){<p role="alert" class="jg-state-error">{{i18n.label(error())}}</p>}
@if(receipt()){<div class="jg-state-success" role="status">{{i18n.t('req.recorded',{reference:receipt()})}} {{i18n.t('req.next')}}</div><div class="jg-actions"><button type="button" class="jg-action-secondary" (click)="newRequirement()">{{i18n.t('preferences.another')}}</button><a class="jg-action-secondary" routerLink="/discover">{{i18n.t('preferences.continueExplore')}}</a></div>}
@else{<button class="jg-action" [disabled]="form.invalid||busy()||uncertain()">{{busy()?i18n.t('common.saving'):i18n.t('preferences.saveBasic')}}</button>}
} @else {<a class="jg-action-secondary" routerLink="/buyer/requirements">{{signedIn()?i18n.t('preferences.requirements'):i18n.t('req.signIn')}}</a>}</form></section>
<section class="jg-panel"><h2>{{i18n.label('Request home sourcing')}}</h2><p>{{i18n.label('Ask JioGhar to source homes, separately from your saved preferences.')}}</p><a class="jg-action-secondary" routerLink="/buyer/sourcing">{{i18n.label('My home sourcing requests')}}</a></section><section class="jg-panel preferences" aria-labelledby="preferences-title">
  <h2 id="preferences-title">{{i18n.t('preferences.lifestyle')}}</h2>
  <p class="jg-copy">{{i18n.t('req.choosePrefs')}}</p>
  <div class="preference-grid">
    @for(item of options;track item.key){
      <div class="preference-choice">
        <label><input type="checkbox" [checked]="(importance()[item.key]??0)>0" (change)="toggle(item.key,$event)" [disabled]="matchLoading()"/> {{i18n.label(item.label)}}</label>
        @if((importance()[item.key]??0)>0){<label class="jg-field">{{i18n.t('preferences.priority')}}<select [value]="importance()[item.key]" [disabled]="matchLoading()" (change)="priority(item.key,$event)"><option value="1">{{i18n.t('preferences.nice')}}</option><option value="2">{{i18n.t('preferences.must')}}</option></select></label>}
      </div>
    }
    @for(g of visibleChoiceGroups();track g.key){<div class="preference-choice"><label class="jg-field">{{i18n.label(g.label)}}<select [value]="choiceFor(g.key)?.value||''" (change)="choiceValue(g.key,$event)" [disabled]="matchLoading()"><option value="">{{i18n.t('common.any')}}</option>@for(o of g.options;track o[0]){<option [value]="o[0]">{{i18n.label(o[1])}}</option>}</select></label>@if(choiceFor(g.key)?.value){<label class="jg-field">{{i18n.t('preferences.priority')}}<select [value]="choiceFor(g.key)?.importance??1" (change)="choicePriority(g.key,$event)" [disabled]="matchLoading()"><option value="1">{{i18n.t('preferences.nice')}}</option><option value="2">{{i18n.t('preferences.must')}}</option></select></label>}</div>}
    <div class="preference-choice">
      <label class="jg-field">{{i18n.t('filters.furnishing')}}<select [value]="furnishing()" (change)="setFurnishing($event)" [disabled]="matchLoading()"><option value="">{{i18n.t('req.anyFurnishing')}}</option><option value="Unfurnished">{{i18n.t('filters.unfurnished')}}</option><option value="SemiFurnished">{{i18n.t('filters.semi')}}</option><option value="FullyFurnished">{{i18n.t('filters.full')}}</option></select></label>
      @if(furnishing()){<label class="jg-field">{{i18n.t('preferences.priority')}}<select [value]="furnishingPriority()" [disabled]="matchLoading()" (change)="setFurnishingPriority($event)"><option value="1">{{i18n.t('preferences.nice')}}</option><option value="2">{{i18n.t('preferences.must')}}</option></select></label>}
    </div>
  </div>
  <button type="button" class="jg-action" [disabled]="form.invalid||matchLoading()" (click)="findMatches()">{{matchLoading()?i18n.t('preferences.finding'):i18n.t('preferences.find')}}</button>
  @if(matchError()){<p class="jg-state-error" role="alert">{{i18n.label(matchError())}}</p>}
  @if(matches();as response){
    <h2>{{i18n.t('home.searchResults')}}</h2>@if(matchProfileName()){<p class="jg-copy">{{i18n.t('req.usingProfile',{name:matchProfileName()})}}</p>}
    @for(home of response.results;track home.id){
      <article class="match-card"><div class="match-photo"><jg-approved-property-photo [listingId]="home.id" [probe]="true"/></div>
        @if(home.scoreStatus==='Scored' && home.matchScorePercent!==null){<strong class="match-score">{{i18n.t('req.matchScore',{score:home.matchScorePercent})}}</strong>}@else{<span class="jg-copy">{{home.scoreStatus==='NoSoftPreferences'?i18n.t('req.requiredMatch'):i18n.t('preferences.unknown')}}</span>}
        <h3><a [routerLink]="['/property',home.id]">{{home.headline}}</a></h3><strong>{{home.askingAmountPaise/100|currency:'INR':'symbol':'1.0-2'}}</strong><p>{{home.locality}}</p>
        @if(home.matchedReasons.length){<p>{{i18n.t('preferences.matches')}}: {{readableReasons(home.matchedReasons)}}</p>}
        @if(home.unmatchedReasons.length){<p>{{i18n.t('preferences.notMatched')}}: {{readableReasons(home.unmatchedReasons)}}</p>}
        @if(home.unknownFacts.length){<p>{{i18n.t('preferences.unconfirmed')}}: {{readableReasons(home.unknownFacts)}}</p>}
      </article>
    }@empty{<p>{{i18n.t('req.noMatches')}}</p>}
    @if(response.needsConfirmation.length){<h3>{{i18n.t('preferences.confirmation')}}</h3>@for(home of response.needsConfirmation;track home.id){<p><a [routerLink]="['/property',home.id]">{{home.headline}}</a> · {{readableReasons(home.unknownFacts)}}</p>}}
  }
</section>
@if(!publicMode){<section class="jg-panel" aria-labelledby="lifestyle-profiles-heading">
  <h2 id="lifestyle-profiles-heading">{{i18n.t('preferences.savedProfiles')}}</h2>
  <a routerLink="/buyer/search-alerts" class="jg-action-secondary">{{i18n.t('alerts.title')}}</a>
  <p class="jg-copy">{{i18n.t('req.saveIntro')}}</p>
  @if(editConfirmed()){<p class="jg-state-success" role="status">{{i18n.t('profile.confirmed')}}</p>} @if(profileError()){<p class="jg-state-error" role="alert">{{i18n.label(profileError())}}</p>}
  @if(profileReceipt()){<p class="jg-state-success" role="status">{{i18n.t('req.savedConfirmed',{name:profileReceipt()})}}</p>}
  @if(profileLoading()){<p role="status">{{i18n.t('req.loadingProfiles')}}</p>}
  <div class="jg-actions"><button type="button" class="jg-action-secondary" (click)="loadProfiles()" [disabled]="profileLoading()||profileBusy()||!!editingProfile()">{{i18n.t('preferences.refresh')}}</button></div>
  @if(profileReady()){
    @for(profile of profiles();track profile.id){
      <article class="jg-property-card"><h3>{{profile.name}}</h3><p>{{profileLocalities(profile).join(', ')}} · {{profile.transactionType===2||profile.transactionType==='Rent'?i18n.t('home.rent'):i18n.t('home.buy')}}</p>
        @if(profile.maxBudgetPaise!==null){<p>{{i18n.t('req.maximumBudget',{amount:(profile.maxBudgetPaise/100|currency:'INR':'symbol':'1.0-2')||''})}}</p>}
        <button type="button" class="jg-action-secondary" [disabled]="matchLoading()" (click)="findMatches(profile.id)">{{i18n.t('preferences.findForProfile')}}</button><button type="button" class="jg-action-secondary" [disabled]="profileBusy()||profileLoading()||!!editingProfile()" (click)="editingProfile.set(profile.id)">{{i18n.t('profile.edit')}}</button>
      </article>
    }@empty{<p>{{i18n.t('preferences.noneProfiles')}}</p>}
    @if(editingProfile();as id){<jg-profile-editor [id]="id" [saleCriteria]="selectedCriteria(1)" [rentCriteria]="selectedCriteria(2)" (closed)="closeEditor($event)"/>}
    <label class="jg-field">{{i18n.t('preferences.name')}}<input [formControl]="profileName" maxlength="80"/></label>
    <label><input type="checkbox" [formControl]="profileConsent"/> {{i18n.t('req.saveConsent')}}</label>
    <button type="button" class="jg-action" [disabled]="form.invalid||profileName.invalid||!profileConsent.value||profileBusy()||profileUncertain()||profileLoading()||!!editingProfile()" (click)="saveProfile()">{{profileBusy()?i18n.t('common.saving'):i18n.t('preferences.save')}}</button>
  }
</section>}
@if(!publicMode){<section class="jg-panel" aria-labelledby="saved-requirements-heading">
  <div class="jg-actions">
    <h2 id="saved-requirements-heading">{{i18n.t('preferences.savedRequirements')}}</h2>
    <button class="jg-action-secondary" type="button" [disabled]="historyLoading()" (click)="loadHistory()">{{i18n.t('common.refresh')}}</button>
  </div>
  @if (historyLoading()) {
    <p role="status">{{i18n.t('req.loadingHistory')}}</p>
  } @else if (historyError()) {
    <p role="alert" class="jg-state-error">{{i18n.label(historyError())}}</p>
  } @else {
    @for (item of history(); track item.id) {
      <article class="jg-property-card">
        <h3>{{item.preferredLocality}}</h3>
        <dl class="jg-key-value">
          <div><dt>{{i18n.t('owner.transaction')}}</dt><dd>{{item.transactionType === 'Rent' ?i18n.t('home.rent') :i18n.t('home.buy')}}</dd></div>
          <div><dt>{{i18n.t(item.transactionType === 'Rent' ? 'req.maxRentPlain' : 'req.maxBuyPlain')}}</dt>
            <dd>{{item.maxBudgetPaise / 100 | currency:'INR':'symbol':'1.2-2'}}</dd></div>
          <div><dt>{{i18n.t('preferences.bedrooms')}}</dt><dd>{{item.minBedrooms || i18n.t('common.any')}}</dd></div>
        </dl>
        <p class="jg-copy">{{i18n.t('req.reference',{id:item.id})}}</p>
      </article>
    } @empty {<p>{{i18n.t('preferences.noneRequirements')}}</p>}
  }
</section>}</div>`,styles:[`.requirement-fields{border:0;padding:0;display:grid;gap:16px;min-width:0;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}.ideal-page{max-width:1000px}.ideal-hero{border-radius:32px;background:radial-gradient(ellipse at 100% 120%,#337a61,transparent 65%),linear-gradient(135deg,#103b38,#1a5649);color:white;padding:clamp(28px,5vw,52px);display:grid;gap:12px;box-shadow:0 16px 35px #173c311c;border:1px solid #286453}.ideal-hero h1{font-size:clamp(30px,4vw,46px);letter-spacing:-.045em;line-height:1.1}.ideal-hero p{color:#d8ebe3}.preferences{display:grid;gap:16px}.preference-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:12px}.preference-choice{border:1px solid #d9e7db;border-radius:20px;background:linear-gradient(150deg,#fff,#f6faf5);padding:16px;display:grid;gap:10px;align-content:start;transition:border-color .15s,background .15s}.preference-choice:has(input:checked){border-color:#8db9a5;background:#ebf5ec}.preference-choice>label:first-child{display:flex;gap:10px;align-items:center;min-height:44px;font-weight:600}.preference-choice input[type=checkbox]{width:20px;height:20px;accent-color:#136b60}.match-photo{aspect-ratio:1.6;border-radius:20px;overflow:hidden;background:#e8eee8}.match-card{border:1px solid #dce7e2;border-radius:26px;padding:12px;display:grid;gap:12px;box-shadow:var(--jg-shadow-soft);background:#fff}.match-score{color:#136b60;background:#e5f2e6;border-radius:999px;justify-self:start;padding:7px 12px}.match-card h3 a{color:inherit}`]})
export class BuyerRequirementPage implements OnInit {
 readonly i18n=injectLocale(LocaleService);

 readonly publicMode=inject(ActivatedRoute).snapshot.data["publicMatch"]===true;
 readonly options=[{key:'pet_friendly',label:'Pet friendly'},{key:'smoke_free',label:'Smoke-free home'},{key:'has_lift',label:'Lift access'},{key:'parking_car',label:'Car parking'},{key:'ev_charging',label:'EV charging'},{key:'step_free_access',label:'Step-free entry'},{key:'has_ramp',label:'Ramp'},{key:'power_backup',label:'Power backup'}] as const;
 readonly importance=signal<Record<string,0|1|2|undefined>>({});
 visibleChoiceGroups(){return matchChoiceGroups.filter(g=>!('rentOnly' in g)||this.form.controls.transactionType.value===2);}readonly choices=signal<MatchChoiceState>({});readonly furnishing=signal('');
 readonly furnishingPriority=signal<1|2>(1);
 readonly matches=signal<SmartMatchResponse|null>(null);readonly matchProfileName=signal('');
 readonly matchLoading=signal(false);
 readonly matchError=signal('');
 private matchGeneration=0;
 private invalidateMatches(){this.matchGeneration++;this.matchLoading.set(false);this.matches.set(null);this.matchError.set('');this.matchProfileName.set('');}
 toggle(key:string,event:Event){this.invalidateMatches();this.importance.update(v=>({...v,[key]:(event.target as HTMLInputElement).checked?1:0}));}
 priority(key:string,event:Event){this.invalidateMatches();this.importance.update(v=>({...v,[key]:(event.target as HTMLSelectElement).value==='2'?2:1}));}
 choiceFor(key:string):{value:string;importance:1|2}|undefined{return this.choices()[key];} choiceValue(key:string,event:Event){this.invalidateMatches();const value=(event.target as HTMLSelectElement).value;this.choices.update(s=>({...s,[key]:{value,importance:s[key]?.importance??1}}));} choicePriority(key:string,event:Event){this.invalidateMatches();this.choices.update(s=>({...s,[key]:{value:s[key]?.value??'',importance:(event.target as HTMLSelectElement).value==='2'?2:1}}));} setFurnishing(event:Event){this.invalidateMatches();this.furnishing.set((event.target as HTMLSelectElement).value);}
 setFurnishingPriority(event:Event){this.invalidateMatches();this.furnishingPriority.set((event.target as HTMLSelectElement).value==='2'?2:1);}
 readableReasons(values:string[]){return values.map(v=>this.i18n.catalogueLabel('matchingReasons',v,v.toLowerCase().replace(/_/g,' '))).join(', ');}
 selectedCriteria(transactionType:1|2):SmartMatchCriterion[]{
   const criteria:SmartMatchCriterion[]=this.options.flatMap(({key})=>{const importance=this.importance()[key];return importance?[{key,importance,weight:10,...(key==='parking_car'?{minNumeric:1}:{desiredBool:true})}]:[];});
   criteria.push(...matchChoiceCriteria(this.choices(),transactionType===2)); if(this.furnishing())criteria.push({key:'furnishing',importance:this.furnishingPriority(),weight:10,desiredString:this.furnishing()});
   return criteria;
 }
 findMatches(profileId?:string){
   if(this.matchLoading()||profileId&&!this.profiles().some(p=>p.id===profileId)||!profileId&&this.form.invalid)return;
   const {transactionType,locality,budget,bedrooms}=this.form.getRawValue();
   const paise=pricePaise(String(budget??''));if(!profileId&&(paise===null||paise<1))return;
   this.invalidateMatches();this.matchProfileName.set(profileId?this.profiles().find(p=>p.id===profileId)?.name??'':'');const sequence=this.matchGeneration;const session=this.auth.sessionGeneration();this.matchLoading.set(true);
   (profileId?this.api.smartMatchesForProfile(profileId):this.api.smartMatches({transactionType,localities:[locality.trim()],maxBudgetPaise:paise!,minBedrooms:bedrooms||null,criteria:this.selectedCriteria(transactionType),includeNeedsConfirmation:true})).pipe(takeUntilDestroyed(this.destroy)).subscribe({
     next:r=>{if(sequence!==this.matchGeneration||session!==this.auth.sessionGeneration())return;this.matchLoading.set(false);if(!Array.isArray(r?.results)||!Array.isArray(r?.needsConfirmation)||r.results.some(h=>!Array.isArray(h.matchedReasons)||!Array.isArray(h.unmatchedReasons)||!Array.isArray(h.unknownFacts)||!Number.isSafeInteger(h.askingAmountPaise)||h.askingAmountPaise<0||h.matchScorePercent!==null&&(!Number.isFinite(h.matchScorePercent)||h.matchScorePercent<0||h.matchScorePercent>100))||r.needsConfirmation.some(h=>!Array.isArray(h.unknownFacts))){this.matchError.set('Matching data could not be verified. Please retry.');return;}this.matches.set(r);},
     error:()=>{if(sequence!==this.matchGeneration||session!==this.auth.sessionGeneration())return;this.matchLoading.set(false);this.matchError.set('Smart matching is temporarily unavailable. Your inputs are retained; try again when the service is available.');}
   });
 }
 private fb=inject(FormBuilder);private api=inject(JioGharApiClient);
 readonly form=this.fb.group({transactionType:this.fb.nonNullable.control<1|2>(1),locality:this.fb.nonNullable.control('',[Validators.required,Validators.pattern(/\S/),Validators.maxLength(120)]),budget:this.fb.control<number|null>(null,[Validators.required,Validators.min(.01),Validators.max(Number.MAX_SAFE_INTEGER/100)]),bedrooms:this.fb.nonNullable.control(0)});
 readonly bedrooms=[0,1,2,3,4,5,6];readonly busy=signal(false);readonly error=signal('');readonly receipt=signal('');readonly uncertain=signal(false);
 private readonly auth = inject(AuthStateService);
 readonly signedIn=this.auth.isAuthenticated;
 private readonly destroy = inject(DestroyRef);
 private readonly historyResult = signal<{ account: string; rows: BuyerRequirementRecord[] } | null>(null);
 private historyRequest = 0;
 private pending?:{account:string;generation:number;id:string;payload:BuyerRequirementRequest};
 readonly historyLoading = signal(false);
 readonly historyError = signal('');
 readonly history = computed(() => {
   const result = this.historyResult();
   return result && result.account === this.auth.user()?.id ? result.rows : [];
 });

 private readonly profileResult=signal<{account:string;rows:RequirementProfileRecord[]}|null>(null);
 readonly profiles=computed(()=>{const result=this.profileResult();return result?.account===this.auth.user()?.id?result?.rows??[]:[];});
 readonly profileName=this.fb.nonNullable.control('',[Validators.required,Validators.pattern(/\S/),Validators.maxLength(80)]);
 readonly profileConsent=this.fb.nonNullable.control(false);
 readonly profileLoading=signal(false);readonly profileReady=computed(()=>{const r=this.profileResult();return !!r&&r.account===this.auth.user()?.id;});readonly profileBusy=signal(false);
 readonly profileUncertain=signal(false);readonly profileError=signal('');readonly profileReceipt=signal('');
 readonly profileLocalities=profileLocalities;
 readonly editingProfile=signal<string|null>(null);readonly editConfirmed=signal(false);
 closeEditor(changed:boolean){this.editingProfile.set(null);this.invalidateMatches();this.loadProfiles();this.editConfirmed.set(changed);}
 private profileRequest=0;
 private profilePending?:{account:string;generation:number;id:string;payload:RequirementProfileRequest};
 loadProfiles():void{
   const account=this.auth.user()?.id;if(!account||this.publicMode)return;
   const generation=this.auth.sessionGeneration(),request=++this.profileRequest;
   this.profileLoading.set(true);this.profileResult.set(null);this.profileError.set('');
   this.api.requirementProfiles().pipe(takeUntilDestroyed(this.destroy)).subscribe({
     next:rows=>{
       if(request!==this.profileRequest)return;
       this.profileLoading.set(false);
       if(generation!==this.auth.sessionGeneration())return;
       if(!validProfileRows(rows,account)){this.profileError.set('Saved profiles could not be verified.');return;}
       this.profileResult.set({account,rows});
       const pending=this.profilePending;
       if(pending&&pending.account===account&&pending.generation===generation&&confirmsProfile(rows,pending.id,pending.payload)){
         this.profileReceipt.set(pending.payload.name);this.profilePending=undefined;this.profileUncertain.set(false);this.profileName.reset();this.profileConsent.reset();
       } else if(this.profileUncertain())this.profileError.set('Save could not be confirmed. Review the server records before creating another profile.');
     },
     error:()=>{if(request===this.profileRequest){this.profileLoading.set(false);if(generation===this.auth.sessionGeneration())this.profileError.set('Saved lifestyle profiles are unavailable. Refresh to check again.');}}
   });
 }
 saveProfile():void{
   const account=this.auth.user()?.id;
   if(!account||this.publicMode||!this.profileReady()||this.profileBusy()||!!this.editingProfile()||this.profileUncertain()||this.form.invalid||this.profileName.invalid||!this.profileConsent.value)return;
   const {transactionType,locality,budget,bedrooms}=this.form.getRawValue();const paise=pricePaise(String(budget??''));
   if(paise===null||paise<1)return;
   const payload:RequirementProfileRequest={name:this.profileName.value.trim(),transactionType,localities:[locality.trim()],minBudgetPaise:null,maxBudgetPaise:paise,minAreaSqFt:null,minBedrooms:bedrooms||null,criteria:this.selectedCriteria(transactionType),alertsEnabled:false,alertChannel:'InApp',alertFrequency:'Daily',consentRecorded:true};
   const generation=this.auth.sessionGeneration();
   this.profileBusy.set(true);this.profileError.set('');this.profileReceipt.set('');
   this.api.createRequirementProfile(payload).pipe(takeUntilDestroyed(this.destroy)).subscribe({
     next:result=>{
       this.profileBusy.set(false);if(generation!==this.auth.sessionGeneration())return;
       if(result?.id)this.profilePending={account,generation,id:result.id,payload};
       this.profileUncertain.set(true);this.loadProfiles();
     },
     error:error=>{
       this.profileBusy.set(false);if(generation!==this.auth.sessionGeneration())return;
       const unknown=!error?.status||error.status>=500||[408,409].includes(error.status);
       this.profileUncertain.set(unknown);
       this.profileError.set(unknown?'Save could not be confirmed. Refresh and review profiles before trying again.':'Profile save was rejected. Check your inputs and session.');
       if(unknown)this.loadProfiles();
     }
   });
 }

 ngOnInit(): void {
   this.form.valueChanges.pipe(takeUntilDestroyed(this.destroy)).subscribe(()=>this.invalidateMatches());if(!this.publicMode){this.loadHistory();this.loadProfiles();}
 }

 loadHistory(): void {
   const account = this.auth.user()?.id;
   if (!account) return;
   const request = ++this.historyRequest;
   const generation = this.auth.sessionGeneration();
   this.historyLoading.set(true);
   this.historyError.set('');
   this.historyResult.set(null);
   this.api.myRequirements().pipe(takeUntilDestroyed(this.destroy)).subscribe({
     next: rows => {
       if (request !== this.historyRequest) return;
       this.historyLoading.set(false);
       if (generation === this.auth.sessionGeneration()) {
         this.historyResult.set({ account, rows });
         const p=this.pending;
         if(p&&p.account===account&&p.generation===generation&&confirmsRequirement(rows,p.id,p.payload)) {
           this.receipt.set(p.id);this.pending=undefined;this.uncertain.set(false);this.error.set('');
         }
       }
     },
     error: () => {
       if (request !== this.historyRequest) return;
       this.historyLoading.set(false);
       if (generation === this.auth.sessionGeneration()) this.historyError.set('Could not load saved requirements. Refresh to retry.');
     }
   });
 }

 newRequirement():void {if(!this.receipt()||this.busy())return;this.receipt.set('');this.error.set('');this.uncertain.set(false);this.pending=undefined;this.form.reset({transactionType:1,locality:'',budget:null,bedrooms:0});}
 submit(): void {
   if (this.publicMode || !this.auth.user() || this.form.invalid || this.busy() || this.receipt() || this.uncertain()) return;
   const { transactionType, locality, budget, bedrooms } = this.form.getRawValue();
   const paise = pricePaise(String(budget??''));
   if (paise === null || paise < 1) {
     this.error.set('Enter a valid budget with at most two decimal places.');
     return;
   }
   const generation = this.auth.sessionGeneration();
   this.busy.set(true);
   this.error.set('');
   const payload:BuyerRequirementRequest={transactionType,preferredLocality:locality.trim(),maxBudgetPaise:paise,minBedrooms:bedrooms};
   this.api.saveRequirement(payload).pipe(takeUntilDestroyed(this.destroy)).subscribe({
     next: result => {
       this.busy.set(false);
       if (generation !== this.auth.sessionGeneration()) return;
       if (result?.id) {
         this.pending={account:this.auth.user()!.id,generation,id:result.id,payload};
         this.uncertain.set(true);
         this.error.set('Save acknowledged; confirming against your saved requirements. Refresh if needed.');
       } else {
         this.uncertain.set(true);
         this.error.set('Save could not be confirmed. Check your saved requirements before submitting again.');
       }
       this.loadHistory();
     },
     error: error => {
       this.busy.set(false);
       if (generation !== this.auth.sessionGeneration()) return;
       const unknown = !error?.status || error.status >= 500 || error.status === 408 || error.status === 409;
       this.uncertain.set(unknown);
       this.error.set(unknown
         ? 'Save could not be confirmed. Check your saved requirements before submitting again.'
         : 'Requirement was rejected. Check your inputs and session.');
       if (unknown) this.loadHistory();
     }
   });
 }
}
