import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import {mergePreparation} from './draft-preparation';
import {AuthStateService} from 'auth';
import {switchMap,of,firstValueFrom} from 'rxjs';
import { CurrencyPipe } from '@angular/common';
import { RepresentativeCapacityDto } from 'models';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router,RouterLink } from '@angular/router';
import { JioGharApiClient } from 'api-client';
import { ListingMediaPreparationComponent } from './listing-media-preparation.component';

@Component({standalone:true,imports:[CurrencyPipe,ReactiveFormsModule,RouterLink,ListingMediaPreparationComponent],template:`
<div class="jg-page listing-wizard">
 <a routerLink="/owner/properties">← My properties</a>
 <header class="wizard-heading"><div><h1>{{i18n.t('owner.title')}}</h1><p class="jg-copy">{{i18n.t('owner.draftHeading')}}</p></div><a class="jg-action-secondary" routerLink="/owner/properties">{{i18n.t('owner.savedProperties')}}</a></header><div class="wizard-layout"><aside class="wizard-rail"><h2>{{i18n.t('owner.steps')}}</h2><ol>@for(stage of stages;track $index;let i=$index){<li [class.current]="step()===i+1" [class.visited]="step()>i+1" [attr.aria-current]="step()===i+1?'step':null"><span>{{i+1}}</span><strong>{{i18n.label(stage)}}</strong></li>}</ol><p class="jg-copy">Save the initial property facts, then save your preparation progress to resume on another device.</p></aside><section class="jg-panel wizard-body">
 @if(created()){<p class="jg-state-success" role="status">Property draft created. Reference: {{receipt()}}. Save progress to persist preparation answers; verification is separate.</p>}
 <p class="wizard-step">Listing preparation · Step {{step()}} of 10</p><progress class="wizard-progress" [value]="step()" max="10" [attr.aria-label]="'Step '+step()+' of 10'"></progress><h2 class="step-title">{{i18n.label(stages[step()-1])}}</h2>
 @if(uncertain()){<div class="jg-panel"><h3>Check the saved draft before trying again</h3><p>We could not verify the outcome of this request. Check My properties for an existing draft instead of creating a duplicate.</p><a class="jg-action-secondary" routerLink="/owner/properties">{{i18n.t('owner.checkMyProperties')}}</a></div>}
 @if(error()){<div class="jg-state-error" role="alert">{{i18n.label(error())}}</div>}
 <form [formGroup]="form" (ngSubmit)="save()" class="jg-page"><fieldset [disabled]="busy()||(created()&&step()<=3)" style="display:grid;gap:14px;border:0;padding:0;margin:0;min-width:0">
 @if(step()===1){
 <label class="jg-field">{{i18n.t('owner.transaction')}}<select formControlName="transactionType"><option [ngValue]="1">{{i18n.t('home.sell')}}</option><option [ngValue]="2">{{i18n.t('home.rent')}}</option></select></label>
 <div class="jg-fields"><label class="jg-field">{{i18n.t('owner.building')}}<input formControlName="buildingOrSocietyName"/></label><label class="jg-field">{{i18n.t('home.location')}}<input formControlName="locality"/></label><label class="jg-field">{{i18n.t('owner.pincode')}}<input formControlName="pincode" inputmode="numeric" maxlength="6"/></label></div>
 <div class="jg-actions"><button class="jg-action-secondary" type="button" [disabled]="zoneLoading()||form.controls.pincode.invalid" (click)="checkPincode()">{{zoneLoading()?'Checking…':i18n.t('owner.checkArea')}}</button></div>
 @if(zoneResult()&&checkedPin()===form.controls.pincode.value){<p class="jg-copy" role="status">{{zoneResult()}}</p>}
 <p class="jg-copy">Enter a broad locality location, not your property's exact coordinates. A guided map selector is pending.</p>
 <div class="jg-fields"><label class="jg-field">Approximate latitude<input type="number" step="any" formControlName="approxLatitude"/></label><label class="jg-field">Approximate longitude<input type="number" step="any" formControlName="approxLongitude"/></label></div>}
 @if(step()===2){<label class="jg-field">{{i18n.t('owner.privateUnit')}}<input formControlName="privateUnitNumber"/></label>
 <label class="jg-field">{{i18n.t('owner.category')}}<select formControlName="category"><option [ngValue]="1">Residential apartment</option><option [ngValue]="2">{{i18n.t('property.house')}}</option><option [ngValue]="3">{{i18n.t('property.commercial')}}</option></select></label>
 <div class="jg-fields"><label class="jg-field">{{i18n.t('filters.area')}}<input type="number" step="any" formControlName="areaValue"/></label><label class="jg-field">{{i18n.t('filters.areaBasis')}}<select formControlName="areaBasis"><option [ngValue]="1">{{i18n.t('filters.carpet')}}</option><option [ngValue]="2">{{i18n.t('filters.builtUp')}}</option><option [ngValue]="3">{{i18n.t('filters.superBuilt')}}</option></select></label><label class="jg-field">Area unit<select formControlName="areaUnit"><option [ngValue]="1">{{i18n.t('filters.sqft')}}</option><option [ngValue]="2">{{i18n.t('filters.sqm')}}</option></select></label></div>}
 @if(step()===3){<label class="jg-field">{{i18n.t('owner.headline')}}<input formControlName="headline"/></label><label class="jg-field">{{form.controls.transactionType.value===2?'Monthly rent (₹)':'Asking price (₹)'}}<input type="number" step="0.01" formControlName="askingRupees"/></label>
 @if(form.controls.transactionType.value===2){<label class="jg-field">Security deposit (₹, optional)<input type="number" step="0.01" formControlName="securityDepositRupees"/></label>}
 <label class="jg-field">Monthly maintenance (₹, optional)<input type="number" step="0.01" formControlName="maintenanceRupees"/></label>}
 @if(step()===4){<p class="jg-copy">Declare the capacity in which you are listing. Brokers cannot register as owners. Identity, authority and legal title are separate checks.</p><div class="jg-panel"><p class="jg-copy">Representative review capacity is a screening indicator, not ownership approval.</p><button type="button" class="jg-action-secondary" (click)="checkCapacity()" [disabled]="capacityLoading()">{{capacityLoading()?i18n.t('common.checking'):'Check representative capacity'}}</button>@if(capacityResult();as cap){<p>{{cap.activeRepresentedProperties}} active represented properties | Default limit {{cap.defaultLimit}}</p><p class="jg-copy">{{cap.requiresManualReview?'Manual review required.':'No capacity flag returned; authority still needs approval.'}}</p>}@if(capacityError()){<p role="alert">{{i18n.label(capacityError())}}</p>}</div>
 <label class="jg-field">{{i18n.t('owner.capacity')}}<select formControlName="capacity"><option value="">Choose capacity</option>@for(capacity of capacities;track capacity){<option>{{capacity}}</option>}</select></label>
 @if(authorityGuidance(); as guidance) {<p class="jg-copy">{{guidance}}</p>}
 <p class="jg-copy">The verification team uses your selection to determine the applicable evidence.</p>}
 @if(step()===5){<div class="jg-fields"><label class="jg-field">{{i18n.t('owner.occupancy')}}<select formControlName="occupancy"><option value="">{{i18n.t('common.select')}}</option><option>Vacant</option><option>Owner occupied</option><option>Tenant occupied</option><option value="Unknown">{{i18n.t('common.unknown')}}</option></select></label><label class="jg-field">{{i18n.t('owner.mortgage')}}<select formControlName="mortgage"><option value="">{{i18n.t('common.select')}}</option><option value="Declared present">{{i18n.t('owner.declaredPresent')}}</option><option value="Declared absent">{{i18n.t('owner.declaredAbsent')}}</option><option value="Unknown">{{i18n.t('common.unknown')}}</option></select></label><label class="jg-field">{{i18n.t('owner.dispute')}}<select formControlName="dispute"><option value="">{{i18n.t('common.select')}}</option><option value="Declared present">{{i18n.t('owner.declaredPresent')}}</option><option value="Declared absent">{{i18n.t('owner.declaredAbsent')}}</option><option value="Unknown">{{i18n.t('common.unknown')}}</option></select></label></div><label class="jg-field">{{i18n.t('owner.availableFrom')}}<input type="date" formControlName="availability"/></label><p class="jg-copy">Declarations are not verified facts. These answers remain in this session until a revision API is available.</p>}
 <jg-listing-media-preparation #preparedMedia [hidden]="step() !== 6"/>
 @if(step()===6){@if(created()){<button type="button" class="jg-action" [disabled]="busy()||mediaLocked()||!version()||!preparedMedia.count()" (click)="uploadMedia(preparedMedia)">{{i18n.t('owner.uploadSelected')}}</button>@if(mediaMessage()){<p role="status">{{mediaMessage()}}</p>}}@else{<p>{{i18n.t('owner.saveBeforeUpload')}}</p>}}

 @if(step()===7){<div class="jg-panel"><h3>Identity and authority evidence</h3><p>G0 covers identity; G1 covers ownership and authority. Your actual requirements depend on the reviewed ownership capacity and property type.</p><p class="jg-copy">Use your saved listing checklist to upload private evidence securely.</p>@if(created()){<a class="jg-action" [routerLink]="['/owner/properties',receipt(),'documents']">{{i18n.t('owner.openChecklist')}}</a>}<p class="jg-copy">Upload does not establish ownership.</p></div>}
 @if(step()===8){<div class="jg-panel"><h3>Service scope and fees</h3><p>JioGhar service fees are separate from property price, rent and deposit. Review the applicable quote, scope, exclusions and mandate version before accepting.</p><p class="jg-copy">No approved quote or agreement version has been returned. Acceptance is unavailable.</p></div>}
 @if(step()===9){
  <article class="jg-property-card" aria-labelledby="listing-preview-title">
    <p class="jg-copy">{{i18n.t('owner.unpublishedPreview')}}</p>
    <h3 id="listing-preview-title">{{form.controls.headline.value}}</h3>
    <p class="price">{{form.controls.askingRupees.value | currency:'INR':'symbol':'1.2-2'}}
      @if(form.controls.transactionType.value===2){<small>per month</small>}
    </p>
    <dl class="jg-key-value">
      <div><dt>{{i18n.t('owner.location')}}</dt><dd>{{form.controls.locality.value}}, {{form.controls.pincode.value}}</dd></div>
      <div><dt>{{i18n.t('common.category')}}</dt><dd>{{propertyCategories[form.controls.category.value - 1]}}</dd></div>
      <div><dt>{{i18n.t('filters.area')}}</dt><dd>{{form.controls.areaValue.value}} {{form.controls.areaUnit.value===1?'sq ft':'sq m'}} ({{areaBases[form.controls.areaBasis.value - 1]}})</dd></div>
      @if(form.controls.transactionType.value === 2 && form.controls.securityDepositRupees.value !== null) {
        <div><dt>{{i18n.t('owner.securityDeposit')}}</dt><dd>{{form.controls.securityDepositRupees.value | currency:'INR':'symbol':'1.2-2'}}</dd></div>
      }
      @if(form.controls.maintenanceRupees.value !== null) {
        <div><dt>{{i18n.t('owner.monthlyMaintenance')}}</dt><dd>{{form.controls.maintenanceRupees.value | currency:'INR':'symbol':'1.2-2'}}</dd></div>
      }
    </dl>
  </article>
  @if(!created() && !uncertain()) {
    <div class="jg-actions">
      <button type="button" class="jg-action-secondary" (click)="reviewStep(1)">Edit location</button>
      <button type="button" class="jg-action-secondary" (click)="reviewStep(2)">Edit property facts</button>
      <button type="button" class="jg-action-secondary" (click)="reviewStep(3)">Edit pricing</button>
    </div>
  }
 }
 @if(step()===10){
  <section class="jg-panel" aria-labelledby="owner-review-title">
    <h3 id="owner-review-title">Private owner declarations</h3>
    <p class="jg-copy">These declarations are kept in this wizard session. They require verification before submission.</p>
    <dl class="jg-key-value">
      <div><dt>{{i18n.t('owner.capacity')}}</dt><dd>{{form.controls.capacity.value}}</dd></div>
      <div><dt>{{i18n.t('owner.occupancy')}}</dt><dd>{{form.controls.occupancy.value}}</dd></div>
      <div><dt>{{i18n.t('owner.mortgage')}}</dt><dd>{{form.controls.mortgage.value}}</dd></div>
      <div><dt>{{i18n.t('owner.dispute')}}</dt><dd>{{form.controls.dispute.value}}</dd></div>
      @if(form.controls.availability.value) {
        <div><dt>Available from</dt><dd>{{form.controls.availability.value}}</dd></div>
      }
    </dl>
    <div class="jg-actions">
      <button type="button" class="jg-action-secondary" (click)="reviewStep(4)">Edit ownership capacity</button>
      <button type="button" class="jg-action-secondary" (click)="reviewStep(5)">Edit disclosures</button>
    </div>
  </section>
  <section class="jg-panel" aria-labelledby="listing-readiness-title">
    <h3 id="listing-readiness-title">Before you submit for review</h3>
    <dl class="jg-key-value">
      <div><dt>Initial facts</dt><dd>{{created()?i18n.t('nav.savedShort'):'Save initial details to create a draft'}}</dd></div>
      <div><dt>Identity and authority (G0/G1)</dt><dd>Awaiting the applicable checklist</dd></div>
      <div><dt>Media</dt><dd>{{preparedMedia.count()}} selected locally. Awaiting upload and review.</dd></div>
      <div><dt>Quote and mandate</dt><dd>Awaiting an approved quote and mandate</dd></div>
      <div><dt>Publication revision</dt><dd>Awaiting owner approval and broker-risk clearance</dd></div>
    </dl>
    <p>Submission becomes available when the server confirms the required approvals.</p>
  </section>
 }
 </fieldset>
 <div class="wizard-actions jg-actions">@if(step()>1){<button class="jg-action-secondary" type="button" [disabled]="busy()" (click)="back()">{{i18n.t('common.back')}}</button>}
 @if(step()<10){<button class="jg-action" type="button" [disabled]="busy()" (click)="next()">{{returningToReview ? 'Return to review' :i18n.t('common.next')}}</button>}
 @if(step()>=3&&!created()&&!uncertain()){<button class="jg-action-secondary" type="submit" [disabled]="busy()||form.invalid">{{busy()?'Saving…':i18n.t('owner.saveInitial')}}</button>}
 @if(created()){<button type="button" class="jg-action-secondary" [disabled]="busy()||progressLocked()||!version()" (click)="saveProgress()">{{i18n.t('owner.saveProgress')}}</button><button type="button" class="jg-action-secondary" [disabled]="busy()||progressLocked()||!version()" (click)="saveProgress(true)">{{i18n.t('owner.saveExit')}}</button><a class="jg-action-secondary" [routerLink]="['/owner/properties',receipt(),'history']">{{i18n.t('owner.reviewRevision')}}</a><a class="jg-action-secondary" routerLink="/owner/properties">{{i18n.t('owner.exit')}}</a>}@if(progressMessage()){<p class="jg-state-success" role="status">{{i18n.label(progressMessage())}}</p>}@if(progressLocked()){<a class="jg-action" [routerLink]="['/owner/properties',receipt(),'resume']">Resume latest saved revision</a>}</div>
 </form>
 </section></div>
</div>`,styles:[`.listing-wizard{max-width:1120px}.wizard-heading{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.wizard-heading p{margin-top:5px}.wizard-layout{display:grid;gap:16px;align-items:start}.wizard-rail{display:none}.wizard-body{gap:16px;padding:clamp(18px,3vw,30px)}.wizard-step{color:#136b60;font-size:13px;font-weight:700}.wizard-progress{width:100%;height:7px;accent-color:var(--jg-color-primary)}.step-title{font-size:27px!important}.wizard-actions{padding-top:15px;border-top:1px solid #dce5df}.wizard-actions .jg-action{min-width:125px}fieldset:disabled{opacity:1}.wizard-body fieldset{gap:16px!important}
@media(min-width:900px){.wizard-layout{grid-template-columns:260px minmax(0,1fr)}.wizard-rail{display:grid;position:sticky;top:84px;gap:10px;background:var(--jg-surface-glass);padding:17px;border-radius:24px;border:1px solid #dce5df;box-shadow:var(--jg-shadow-raised)}.wizard-rail h2{font-size:17px}.wizard-rail ol{list-style:none;padding:0;margin:0;display:grid;gap:4px}.wizard-rail li{display:flex;align-items:center;gap:10px;padding:9px;border-radius:14px;color:#52666b;font-size:12px}.wizard-rail li span{width:25px;height:25px;border-radius:50%;background:#eff3ef;display:grid;place-items:center;font-weight:650;flex-shrink:0}.wizard-rail li strong{font-weight:550}.wizard-rail li.current{background:#e8f3ed;color:#0c5148}.wizard-rail li.current span{background:#136b60;color:#fff}.wizard-rail li.visited span{background:#dce9e1;color:#136b60}.wizard-rail li.current strong{font-weight:750}.wizard-rail p{font-size:12px}}.listing-wizard{max-width:980px}.wizard-body{border-radius:13px;box-shadow:none}.wizard-heading h1{font-size:30px}.wizard-rail li{border-radius:9px}@media(min-width:900px){.wizard-layout{grid-template-columns:255px minmax(0,650px);gap:22px}.wizard-rail{background:transparent;border:0;border-radius:0;box-shadow:none;padding:4px}.wizard-body{padding:24px}}`]})
export class ListPropertyPageComponent{
 readonly i18n=injectLocale(LocaleService);

 private fb=inject(FormBuilder);private api=inject(JioGharApiClient);private auth=inject(AuthStateService);private router=inject(Router);
 readonly mediaLocked=signal(false);readonly mediaMessage=signal('');
 async uploadMedia(selected:ListingMediaPreparationComponent){const id=this.receipt(),v=this.version(),gen=this.auth.sessionGeneration();if(!id||!v||this.busy()||this.mediaLocked()||!selected.count())return;this.busy.set(true);this.mediaMessage.set('');this.error.set('');const files=[...selected.items()];try{const cover=selected.coverId();const prior=await firstValueFrom(this.api.listingMedia(id));let ordinal=prior.length;for(const item of files){if(gen!==this.auth.sessionGeneration())throw Error('session changed');const r=await firstValueFrom(this.api.uploadListingMedia(id,v,item.file,item.kind,item.caption,ordinal++,item.id===cover));if(!r?.id)throw Error('unconfirmed');const rows=await firstValueFrom(this.api.listingMedia(id));if(!rows.some(x=>x.id===r.id))throw Error('unconfirmed');selected.remove(item.id);this.mediaMessage.set('Server received '+(ordinal-prior.length)+' of '+files.length+' selected images. Review and publication are separate.');}}catch{this.mediaLocked.set(true);this.error.set('Upload outcome uncertain. Check saved listing before retrying.');}finally{this.busy.set(false);}}
 readonly version=signal(0);readonly progressLocked=signal(false);readonly progressMessage=signal('');private payload:string|null=null;
 saveProgress(exit=false){const id=this.receipt(),version=this.version(),v=this.form.getRawValue(),step=this.step(),gen=this.auth.sessionGeneration();if(!id||!version||this.busy()||this.progressLocked())return;let payload:string;try{payload=mergePreparation(this.payload,v);}catch{this.error.set('Saved draft format needs recovery. Open the saved record.');this.progressLocked.set(true);return;}this.busy.set(true);this.error.set('');this.progressMessage.set('');this.api.updateListingDraft(id,version,{draftStep:step,draftPayloadJson:payload,headline:v.headline.trim(),askingAmountPaise:Math.round(v.askingRupees!*100),changeSummary:'Saved listing preparation step '+step}).pipe(switchMap(r=>r.id===id&&gen===this.auth.sessionGeneration()?this.api.ownerDraftSnapshot(id):of(null)),switchMap(snapshot=>snapshot?this.api.myListings().pipe(switchMap(rows=>of({snapshot,listing:rows.find(l=>l.id===id)}))):of(null))).subscribe({next:r=>{if(gen!==this.auth.sessionGeneration())return;this.busy.set(false);if(!r?.listing||r.listing.version<=version||r.snapshot.id!==id||r.snapshot.draftStep!==step||r.snapshot.draftPayloadJson!==payload){this.error.set('Save outcome uncertain. Resume the saved revision before retrying.');this.progressLocked.set(true);return;}this.version.set(r.listing.version);this.payload=payload;this.progressMessage.set('Preparation step '+step+' saved on the server.');if(exit)void this.router.navigate(['/owner/properties']);},error:e=>{if(gen!==this.auth.sessionGeneration())return;this.busy.set(false);this.progressLocked.set(true);this.error.set(e?.status===412?'Draft changed on another device. Resume the latest revision.':'Save not confirmed. Resume the latest revision before retrying.');}});}

 readonly stages=['Transaction and location','Property facts','Pricing and charges','Ownership capacity','Property disclosures','Media and privacy','Document checklist','Service quote and mandate','Listing preview','Review and submit'];
 readonly capacityResult=signal<RepresentativeCapacityDto|null>(null);readonly capacityLoading=signal(false);readonly capacityError=signal('');
 checkCapacity(){if(this.capacityLoading())return;this.capacityLoading.set(true);this.capacityResult.set(null);this.capacityError.set('');this.api.representativeCapacity().subscribe({next:v=>{this.capacityResult.set(v);this.capacityLoading.set(false);},error:()=>{this.capacityError.set('Could not retrieve representative capacity. Retry after checking your session.');this.capacityLoading.set(false);}});}
 readonly capacities=['Sole owner','Joint owner','Authorized representative','Inherited property','Company owner','NRI owner','MHADA / SRA'];
 private returnToReview: 9 | 10 | null = null;
 readonly propertyCategories = ['Residential apartment', 'Independent house', 'Commercial office or shop'];
 readonly areaBases = ['Carpet', 'Built-up', 'Super built-up'];

 private readonly ownershipGuidance: Record<string, string> = {
     'Sole owner': 'Identity and ownership evidence will be reviewed separately.',
     'Joint owner': 'Each required title holder must be recorded and the applicable co-owner approvals reviewed.',
     'Authorized representative': 'The owner must confirm the representation. The mandate requires independent legal review.',
     'Inherited property': 'The verification team will determine the applicable succession and title evidence.',
     'Company owner': 'The company and the signatory’s authority require review.',
     'NRI owner': 'The verification team will identify any additional identity or representation evidence.',
     'MHADA / SRA': 'The verification team will check any transfer restrictions and applicable approvals.'
 };

 authorityGuidance(): string | undefined {
   return this.ownershipGuidance[this.form.controls.capacity.value];
 }

 readonly checkedPin=signal('');readonly zoneResult=signal('');readonly zoneLoading=signal(false);
 checkPincode(){const pin=this.form.controls.pincode.value;if(!/^\d{6}$/.test(pin)||this.zoneLoading())return;this.checkedPin.set(pin);this.zoneLoading.set(true);this.zoneResult.set('');this.api.getServiceZones().subscribe({next:zones=>{this.zoneLoading.set(false);this.zoneResult.set(zones.some(z=>z.isEnabled&&z.pincodes.includes(pin))?'This pincode appears in the enabled service areas. Final service eligibility is checked when saving.':'This pincode is not in the returned enabled service areas. Contact support before proceeding.');},error:()=>{this.zoneLoading.set(false);this.zoneResult.set('Could not check service coverage. Retry before saving details.');}});}
 readonly step=signal(1);readonly error=signal('');readonly busy=signal(false);readonly created=signal(false);readonly uncertain=signal(false);readonly receipt=signal<string|null>(null);
 readonly form=this.fb.group({
 transactionType:this.fb.nonNullable.control(1),buildingOrSocietyName:this.fb.nonNullable.control('',[Validators.required,Validators.pattern(/\S/)]),locality:this.fb.nonNullable.control('',[Validators.required,Validators.pattern(/\S/)]),
 pincode:this.fb.nonNullable.control('',[Validators.required,Validators.pattern(/^\d{6}$/)]),privateUnitNumber:this.fb.nonNullable.control('',[Validators.required,Validators.pattern(/\S/)]),
 category:this.fb.nonNullable.control(1),areaValue:this.fb.control<number|null>(null,[Validators.required,Validators.min(.01)]),areaBasis:this.fb.nonNullable.control(1),areaUnit:this.fb.nonNullable.control(1),
 approxLatitude:this.fb.control<number|null>(null,[Validators.required,Validators.min(-90),Validators.max(90)]),approxLongitude:this.fb.control<number|null>(null,[Validators.required,Validators.min(-180),Validators.max(180)]),
 headline:this.fb.nonNullable.control('',[Validators.required,Validators.pattern(/\S/)]),askingRupees:this.fb.control<number|null>(null,[Validators.required,Validators.min(.01),Validators.max(Number.MAX_SAFE_INTEGER/100)]),
 capacity:this.fb.nonNullable.control(''),occupancy:this.fb.nonNullable.control(''),mortgage:this.fb.nonNullable.control(''),dispute:this.fb.nonNullable.control(''),availability:this.fb.nonNullable.control(''),
 securityDepositRupees:this.fb.control<number|null>(null,[Validators.min(0),Validators.max(Number.MAX_SAFE_INTEGER/100)]),maintenanceRupees:this.fb.control<number|null>(null,[Validators.min(0),Validators.max(Number.MAX_SAFE_INTEGER/100)])
 });
 next(): void {
   const step = this.step();
   if (step >= 10 || this.busy()) return;

   const c = this.form.controls;
   const required = [
     [c.transactionType, c.buildingOrSocietyName, c.locality, c.pincode, c.approxLatitude, c.approxLongitude],
     [c.privateUnitNumber, c.category, c.areaValue, c.areaBasis, c.areaUnit],
     [c.headline, c.askingRupees, c.securityDepositRupees, c.maintenanceRupees],
     [c.capacity],
     [c.occupancy, c.mortgage, c.dispute]
   ][step - 1] ?? [];
   if (required.some(field => field.invalid || (typeof field.value === 'string' && !field.value.trim()))) {
     this.error.set(step === 4 ? 'Choose your ownership capacity.' : step === 5
       ? 'Select an occupancy, mortgage and dispute answer.' : 'Complete the required fields and check numeric values before continuing.');
     required.forEach(field => field.markAsTouched());
     return;
   }

   this.error.set('');
   const nextStep = this.returnToReview ?? step + 1;
   this.returnToReview = null;
   this.step.set(nextStep);
 }

 get returningToReview(): boolean { return this.returnToReview !== null; }

 reviewStep(target: 1 | 2 | 3 | 4 | 5): void {
   const current = this.step();
   if ((current !== 9 && current !== 10) || this.busy() || (target <= 3 && (this.created() || this.uncertain()))) return;
   this.error.set('');
   this.returnToReview = current;
   this.step.set(target);
 }
 back(){if(this.step()>1&&!this.busy()){this.returnToReview=null;this.error.set('');this.step.update(x=>x-1);}}
 save(){if(this.form.invalid||this.step()<3||this.busy()||this.created()||this.uncertain())return;const v=this.form.getRawValue();const amounts=[v.askingRupees,v.transactionType===2?v.securityDepositRupees:null,v.maintenanceRupees];if(amounts.some(a=>a!==null&&(!Number.isSafeInteger(Math.round(a*100))||Math.abs(a*100-Math.round(a*100))>1e-6))){this.error.set('Enter prices in rupees with at most two decimal places.');return;}this.busy.set(true);this.error.set('');
 this.api.createListingDraft({buildingOrSocietyName:v.buildingOrSocietyName.trim(),locality:v.locality.trim(),pincode:v.pincode,privateUnitNumber:v.privateUnitNumber.trim(),category:v.category,areaValue:v.areaValue!,areaBasis:v.areaBasis,areaUnit:v.areaUnit,approxLatitude:v.approxLatitude!,approxLongitude:v.approxLongitude!,headline:v.headline.trim(),transactionType:v.transactionType,askingAmountPaise:Math.round(v.askingRupees!*100),securityDepositPaise:v.transactionType===2&&v.securityDepositRupees!==null?Math.round(v.securityDepositRupees*100):null,monthlyMaintenancePaise:v.maintenanceRupees!==null?Math.round(v.maintenanceRupees*100):null}).subscribe({next:r=>{this.busy.set(false);if(!r?.id||!r.propertyId){this.uncertain.set(true);this.error.set('Draft receipt could not be verified. Check My properties.');return;}this.receipt.set(r.id);this.created.set(true);this.busy.set(true);this.api.myListings().pipe(switchMap(rows=>{const row=rows.find(x=>x.id===r.id);return row?this.api.ownerDraftSnapshot(r.id).pipe(switchMap(snapshot=>of({row,snapshot}))):of(null);})).subscribe({next:x=>{this.busy.set(false);if(x&&x.snapshot.id===r.id&&x.row.version>0){this.version.set(x.row.version);this.payload=x.snapshot.draftPayloadJson;}else this.progressLocked.set(true);},error:()=>{this.busy.set(false);this.progressLocked.set(true);}});},error:e=>{this.busy.set(false);this.uncertain.set(!e?.status||e.status>=500||e.status===409||e.status===412);this.error.set(e?.status===422?'This pincode is not currently eligible for managed service. Check your location.':'Draft save could not be confirmed. Check My properties before retrying.');}});}
}


