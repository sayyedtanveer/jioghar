import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, Subscription } from 'rxjs';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { JioGharApiClient } from 'api-client';
import { AuthStateService } from 'auth';
import { ComparableListingDto,PublicListingSummaryDto } from 'models';
import { JgStatusPillComponent } from 'ui';
import { VisitActionsComponent } from '../workspace/visit-actions.component';
import {JgPublicGalleryComponent} from 'ui';
import { FavoritesState } from './favorites.state';
import { validComparison } from './discovery-refinements';

@Component({standalone:true,providers:[FavoritesState],imports:[RouterLink,ReactiveFormsModule,JgStatusPillComponent,VisitActionsComponent,JgPublicGalleryComponent],template:`
<div class="jg-page property-detail">
  <a [routerLink]="backRoute" class="jg-copy">← Back to discovery</a>
  @if(loading()){<section class="jg-panel" aria-live="polite">{{i18n.t('common.loadingProperty')}}</section>}
  @else if(error()){<section class="jg-state-error" role="alert"><p>{{i18n.label(error())}}</p><button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></section>}
  @else { @if(home();as item){<div class="detail-layout"><div class="detail-main">
    <section class="jg-panel detail-overview"><div class="jg-actions"><jg-status-pill [label]="item.transactionType" /><jg-status-pill [label]="item.status" /></div>
      <h1>{{item.headline}}</h1><p class="jg-copy">{{item.locality}} · {{item.pincode}}</p><div class="detail-price"><strong>{{money(item.askingAmountPaise)}}</strong>@if(item.transactionType==="Rent"){<span> {{i18n.t('property.month')}}</span>}<small>{{i18n.t('property.asking')}}</small></div>
      <button type="button" class="jg-action mobile-enquiry" (click)="scrollToEnquiry()">{{i18n.t('property.enquire')}}</button>

    </section>
    <section class="detail-gallery" aria-labelledby="property-gallery-title"><h2 id="property-gallery-title">{{i18n.t('property.gallery')}}</h2><jg-public-gallery [listingId]="item.listingId"/></section>
    <section class="jg-panel detail-facts"><h2>{{i18n.t('property.featuresHeading')}}</h2>      <dl class="jg-key-value"><div><dt>{{i18n.t('home.propertyType')}}</dt><dd>{{item.category}}</dd></div><div><dt>{{i18n.t('filters.area')}}</dt><dd>{{item.areaValue}} {{item.areaUnit}}</dd></div><div><dt>{{i18n.t('filters.areaBasis')}}</dt><dd>{{item.areaBasis}}</dd></div></dl>
      <div class="jg-actions">@if(auth.isAuthenticated()){<button class="jg-action-secondary" [disabled]="!favorites.ready()||favorites.busy()" [attr.aria-pressed]="favorites.has(item.listingId)" (click)="favorites.toggle(item.listingId)">{{favorites.has(item.listingId)?i18n.t('property.savedRemove'):i18n.t('property.saveHome')}}</button><a routerLink="/saved" class="jg-action-secondary">{{i18n.t('nav.saved')}}</a>}@else{<button class="jg-action-secondary" (click)="signIn()">{{i18n.t('property.signSave')}}</button>}</div>
      @if(favorites.error()){<p class="jg-state-error" role="alert">{{favorites.error()}} <button class="jg-action-secondary" (click)="favorites.load()">{{i18n.t('property.refreshSaved')}}</button></p>}
      <button type="button" class="jg-action-secondary" (click)="shareProperty(item)">{{i18n.t('property.share')}}</button>
      @if(shareLink()){
        <label class="jg-field">{{i18n.t('property.link')}}<input type="url" readonly [value]="shareLink()"/></label>
      }
      @if(shareStatus()){<p role="status" class="jg-copy">{{i18n.label(shareStatus())}}</p>}
      <p class="jg-copy">Publication does not certify legal title or guarantee availability. Exact unit details and private documents are not displayed.</p>
    </section>
    <section class="jg-panel"><div class="jg-heading-row"><div><h2>{{i18n.t('property.costs')}}</h2><p class="jg-copy">{{i18n.t('property.costIntro')}}</p></div><button class="jg-action-secondary" [disabled]="costLoading()" (click)="loadCost(item.listingId)">{{costLoading()?i18n.t('common.checking'):i18n.t('property.costCheck')}}</button></div>
    @if(costError()){<p class="jg-state-error" role="alert">{{costError()}}</p>}@else {@if(costData();as c){<dl class="jg-key-value"><div><dt>{{c.transactionType==='Rent'?i18n.t('owner.monthlyRent'):i18n.t('owner.salePrice')}}</dt><dd>{{money(c.askingAmountPaise)}}</dd></div>@if(c.transactionType==='Rent'){<div><dt>{{i18n.t('owner.securityDeposit')}}</dt><dd>{{costLabel(c.securityDepositPaise)}}</dd></div>}<div><dt>{{i18n.t('owner.monthlyMaintenance')}}</dt><dd>{{costLabel(c.monthlyMaintenancePaise)}}</dd></div><div><dt>{{i18n.t('property.fees')}}</dt><dd>{{i18n.t('property.quote')}}</dd></div><div><dt>{{c.transactionType==='Rent'?'Estimated move-in total':'Estimated acquisition total'}}</dt><dd>{{i18n.t('common.notAvailableYet')}}</dd></div></dl><p class="jg-copy">Missing amounts and whether maintenance is included are not confirmed. No total, payment or invoice has been calculated.</p>}}
    @if(item.transactionType==='Sale'){<a routerLink="/loans/eligibility" class="jg-action-secondary">{{i18n.t('transaction.estimateLoan')}}</a>}
    </section>
    @if(auth.isAuthenticated()&&auth.hasAnyRole(['BuyerTenant'])){
    @if(auth.hasAnyRole(['BuyerTenant'])){<jg-visit-actions [listingId]="item.listingId" [propertyId]="item.propertyId"/>}
    <section class="jg-panel">
      <h2>{{i18n.t('property.offer')}}</h2>
      <p class="jg-copy">Submit a non-final price and validity to the owner. Funding, optional notes and intended dates are for your own preparation only; the service currently records only price and expiry.</p>
      <div [formGroup]="offerForm" class="jg-page">
        <div class="jg-fields">
          <label class="jg-field">Proposed {{item.transactionType === 'Rent' ? 'monthly rent' : 'price'}} (INR)
            <input type="number" min="0.01" step="0.01" formControlName="amount"/>
          </label>
          <label class="jg-field">Valid through (IST date)
            <input type="date" [min]="todayIst()" formControlName="expiry"/>
          </label>
          <label class="jg-field">Intended {{item.transactionType === 'Rent' ? 'move-in' : 'completion'}} date (optional)
            <input type="date" [min]="todayIst()" formControlName="intendedDate"/>
          </label>
          <label class="jg-field">{{i18n.t('property.funding')}}
            <select formControlName="funding">
              <option value="">{{i18n.t('property.chooseFunding')}}</option>
              @for (option of fundingOptions; track option) { <option>{{option}}</option> }
            </select>
          </label>
        </div>
        <label class="jg-field">{{i18n.t('property.offerTerms')}}<textarea rows="3" maxlength="500" formControlName="terms"></textarea></label>
        <label><input type="checkbox" formControlName="conditional"/> I acknowledge that this offer is non-final and does not itself transfer property.</label>
      </div>
      @if (offerForm.controls.amount.touched && offerForm.controls.amount.value !== null && offerAmountPaise() === null) {
        <p class="jg-state-error" role="alert">{{i18n.t('property.amountValidation')}}</p>
      }
      @if (offerDatesInvalid()) {
        <p class="jg-state-error" role="alert">{{i18n.t('property.dateValidation')}}</p>
      }
      @if (offerForm.valid && !offerDatesInvalid()) {
        @if (offerAmountPaise(); as amount) {
          <p>Review: <strong>{{money(amount)}}</strong> through {{offerForm.controls.expiry.value}} IST.</p>@if(auth.hasAnyRole(['BuyerTenant'])){<button class="jg-action" [disabled]="offerBusy()||offerLocked()" (click)="sendOffer(item.listingId)">{{offerBusy()?'Sending...':i18n.t('property.submitOffer')}}</button>}
        }
      }
      @if(offerMessage()){<p role="status" class="jg-state-success">{{i18n.label(offerMessage())}}</p>}@if(offerError()){<p role="alert" class="jg-state-error">{{i18n.label(offerError())}}</p>}<a routerLink="/offers" class="jg-action-secondary">{{i18n.t('transaction.offers')}}</a>
    </section>
    }
    </div><aside class="detail-aside"><section class="jg-panel enquiry-card" id="enquiry"><div class="detail-price"><strong>{{money(item.askingAmountPaise)}}</strong>@if(item.transactionType==="Rent"){<span>{{i18n.t('property.month')}}</span>}<small>{{i18n.t('property.asking')}}</small></div><h2>{{i18n.t('property.enquire')}}</h2><p>Tell our team when you are looking to move or buy. A visit is arranged through the service team.</p>
      @if(!auth.isAuthenticated()){<button class="jg-action" (click)="signIn()">{{i18n.t('property.signEnquiry')}}</button>}
      @else {<form [formGroup]="form" (ngSubmit)="submit(item.listingId)" class="jg-page">
        <label class="jg-field">{{i18n.t('property.timeline')}}<select formControlName="timeline"><option value="">{{i18n.t('property.chooseTime')}}</option><option value="Within 30 days">{{i18n.t('filters.within30')}}</option><option>1–3 months</option><option>3–6 months</option><option>Exploring options</option></select></label>
        <button class="jg-action" [disabled]="form.invalid||busy()">{{busy()?'Sending…':i18n.t('property.sendEnquiry')}}</button></form>}
      @if(enquiryStatus()){<p class="jg-state-success" role="status">{{i18n.label(enquiryStatus())}}</p>}
      @if(enquiryError()){<p class="jg-state-error" role="alert">{{i18n.label(enquiryError())}}</p>}
    </section>
</aside></div>  } @else {<section class="jg-panel"><h1>{{i18n.t('property.unavailable')}}</h1><p>{{i18n.t('property.publicUnavailable')}}</p><a routerLink="/discover" class="jg-action">{{i18n.t('property.otherHomes')}}</a></section>} }
</div>`,styles:[`
.detail-layout{display:grid;gap:18px;align-items:start}.detail-main{display:grid;gap:16px;min-width:0}.detail-overview{padding:clamp(18px,3vw,30px);gap:14px;border-top:4px solid var(--jg-color-primary)}.detail-overview h1{font-size:clamp(26px,3vw,38px);max-width:720px}.detail-price{display:flex;align-items:baseline;gap:5px;flex-wrap:wrap;color:#123e3c}.detail-price strong{font-size:clamp(27px,3.5vw,40px);letter-spacing:-.05em}.detail-price small{display:block;flex-basis:100%;font-size:13px;color:#52666b}.detail-overview dl{padding:13px;background:#f1f6f2;border-radius:18px}.gallery-state{display:flex;align-items:center;gap:12px;background:#eaf2ec;border:1px solid #dce5df;border-radius:22px;padding:15px}.gallery-symbol{background:#fff;border-radius:16px;width:44px;height:44px;display:grid;place-items:center;font-size:28px;color:#136b60;flex-shrink:0}.gallery-state h2{font-size:18px}.detail-aside{min-width:0}.mobile-enquiry{display:inline-flex}.enquiry-card{scroll-margin-top:90px;box-shadow:var(--jg-shadow-raised);border-color:#cbded2}.enquiry-card .jg-action{width:100%}.property-detail>a{font-weight:650;text-decoration:none;min-height:32px;display:flex;align-items:center}
.detail-facts{border-radius:13px;box-shadow:none}.detail-gallery{display:grid;gap:10px}.detail-photo{height:clamp(220px,31vw,390px);border-radius:13px;overflow:hidden;background:#e8eee8}.detail-overview{border:0;border-radius:13px;box-shadow:none;padding:12px 0;background:transparent}.enquiry-card{border-radius:13px;box-shadow:0 6px 20px #223c3010}.property-detail{max-width:1160px}.detail-overview dl{border-radius:10px}.detail-layout{gap:24px}
@media(min-width:900px){.detail-overview .detail-price{display:none}.mobile-enquiry{display:none}.detail-layout{grid-template-columns:minmax(0,1fr) minmax(295px,340px)}.detail-aside{position:sticky;top:86px}}
`]})
export class PropertyPageComponent implements OnInit {
 readonly i18n=injectLocale(LocaleService);

  readonly backRoute=inject(ActivatedRoute).snapshot.queryParamMap.get('from')==='basic'?'/search':'/discover';
  private api=inject(JioGharApiClient);private route=inject(ActivatedRoute);private router=inject(Router);private fb=inject(FormBuilder);
  readonly favorites=inject(FavoritesState);readonly auth=inject(AuthStateService);readonly home=signal<PublicListingSummaryDto|null>(null);readonly loading=signal(false);readonly error=signal('');readonly busy=signal(false);readonly enquiryStatus=signal('');readonly enquiryError=signal('');
  readonly offerBusy=signal(false);readonly offerLocked=signal(false);readonly offerMessage=signal('');readonly offerError=signal('');
  readonly visitForm=this.fb.nonNullable.group({date:['',Validators.required],time:['',Validators.required]});
  readonly fundingOptions = ['Funds available', 'Financing needed', 'Financing in progress', 'Prefer to discuss'];
  readonly offerForm = this.fb.group({
    amount: this.fb.control<number | null>(null, [Validators.required, Validators.min(.01), Validators.max(Number.MAX_SAFE_INTEGER / 100)]),
    expiry: this.fb.nonNullable.control('', Validators.required),
    intendedDate: this.fb.nonNullable.control(''),
    funding: this.fb.nonNullable.control('', Validators.required),
    terms: this.fb.nonNullable.control('', Validators.maxLength(500)),
    conditional: this.fb.nonNullable.control(false, Validators.requiredTrue)
  });
  readonly form=this.fb.nonNullable.group({timeline:['',Validators.required]});
  private readonly destroy = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  readonly shareLink = signal('');
  readonly shareStatus = signal('');
  private detailRequest?: Subscription;
  private costRequest?:Subscription;
  readonly costData=signal<ComparableListingDto|null>(null);readonly costLoading=signal(false);readonly costError=signal('');
  costLabel(paise:number|null){return paise===null?'Not reported':this.money(paise);}
  loadCost(id:string){if(this.home()?.listingId!==id||this.home()?.status!=='Published')return;this.costRequest?.unsubscribe();this.costData.set(null);this.costError.set('');this.costLoading.set(true);this.costRequest=this.api.compareListings([id]).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:rows=>{if(this.home()?.listingId!==id)return;this.costLoading.set(false);if(!validComparison(rows,[id])||rows.length!==1){this.costError.set('Current published cost details are unavailable.');return;}this.costData.set(rows[0]);},error:()=>{if(this.home()?.listingId!==id)return;this.costLoading.set(false);this.costError.set('Could not confirm current costs. Try again.');}});}
  ngOnInit() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => this.load());
    this.favorites.connect();
  }
  load() {
    this.detailRequest?.unsubscribe();this.costRequest?.unsubscribe();this.costData.set(null);this.costLoading.set(false);this.costError.set('');
    this.error.set('');
    this.home.set(null);
    this.form.reset();
    this.visitForm.reset();
    this.offerForm.reset(); this.offerLocked.set(false);this.offerMessage.set('');this.offerError.set('');
    this.enquiryStatus.set('');
    this.enquiryError.set('');
    this.shareLink.set('');
    this.shareStatus.set('');
    const id = this.route.snapshot.paramMap.get('id');
    if (!id || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) return;
    this.loading.set(true);
    this.detailRequest = this.api.publicListing(id).pipe(
      takeUntilDestroyed(this.destroy),
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: item => this.home.set(item),
      error: () => this.error.set('Could not load this property. Try again.')
    });
  }
  todayIst(): string {
    return new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
  }

  visitPreferenceIsFuture(): boolean {
    const { date, time } = this.visitForm.getRawValue();
    return this.isCalendarDate(date) && /^([01]\d|2[0-3]):[0-5]\d$/.test(time) &&
      Date.parse(date + 'T' + time + ':00+05:30') > Date.now();
  }

  offerAmountPaise(): number | null {
    const amount = this.offerForm.controls.amount.value;
    if (amount === null) return null;
    const rawPaise = amount * 100;
    const paise = Math.round(rawPaise);
    return paise > 0 && Number.isSafeInteger(paise) && Math.abs(rawPaise - paise) < 1e-6 ? paise : null;
  }

  offerDatesInvalid(): boolean {
    const { expiry, intendedDate } = this.offerForm.getRawValue();
    const today = this.todayIst();
    return [expiry, intendedDate].some(value => value !== '' && (!this.isCalendarDate(value) || value < today));
  }

  private isCalendarDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + 'T00:00:00.000Z');
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  async shareProperty(item: PublicListingSummaryDto): Promise<void> {
    const browser = this.document.defaultView?.navigator;
    if (!browser || item.status !== 'Published' || this.home()?.listingId !== item.listingId) return;

    const path = this.router.serializeUrl(this.router.createUrlTree(['/property', item.listingId]));
    const url = new URL(path.replace(/^\/+/, ''), this.document.baseURI).href;
    this.shareLink.set(url);
    this.shareStatus.set('');
    try {
      if (browser.share) {
        await browser.share({ title: item.headline, url });
      } else if (browser.clipboard) {
        await browser.clipboard.writeText(url);
        if (this.home()?.listingId === item.listingId) this.shareStatus.set('Property link copied.');
      }
    } catch (error) {
      if (this.home()?.listingId === item.listingId && !(error instanceof Error && error.name === 'AbortError')) {
        this.shareStatus.set('Select the property link above to copy it.');
      }
    }
  }
  scrollToEnquiry(){this.document.getElementById('enquiry')?.scrollIntoView({block:'start',behavior:'auto'});}
  signIn(){void this.router.navigate(['/auth/sign-in'],{queryParams:{returnUrl:this.router.url}});}
  submit(id:string){if(this.form.invalid||this.busy()||!this.auth.isAuthenticated())return;this.busy.set(true);this.enquiryError.set('');this.enquiryStatus.set('');this.api.createEnquiry(id,this.form.getRawValue().timeline).subscribe({next:r=>{this.busy.set(false);if(this.home()?.listingId!==id)return;this.enquiryStatus.set((r.deduplicated?'Existing enquiry: ':'Enquiry received: ')+r.status);},error:()=>{this.busy.set(false);if(this.home()?.listingId!==id)return;this.enquiryError.set('Enquiry could not be confirmed. Sign in if necessary and retry.');}});}
  sendOffer(id:string){const amount=this.offerAmountPaise(),v=this.offerForm.getRawValue(),generation=this.auth.sessionGeneration();if(!this.auth.hasAnyRole(['BuyerTenant'])||this.home()?.listingId!==id||this.offerForm.invalid||this.offerDatesInvalid()||amount===null||this.offerBusy()||this.offerLocked())return;const expiresAtUtc=new Date(v.expiry+'T23:59:59+05:30').toISOString();this.offerBusy.set(true);this.offerError.set('');this.api.submitOffer({listingId:id,amountPaise:amount,expiresAtUtc,nonFinalTermsAcknowledged:v.conditional}).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{this.offerBusy.set(false);if(generation!==this.auth.sessionGeneration()||this.home()?.listingId!==id)return;this.offerLocked.set(true);this.api.myOffers().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:rows=>{if(generation!==this.auth.sessionGeneration()||this.home()?.listingId!==id)return;const confirmed=rows.find(o=>o.id===r.id&&o.listingId===id&&o.amountPaise===amount);if(confirmed)this.offerMessage.set('Offer recorded: '+confirmed.status);else this.offerError.set('Offer not confirmed. Check My offers before retrying.');},error:()=>this.offerError.set('Check My offers before retrying.')});},error:()=>{this.offerBusy.set(false);if(generation!==this.auth.sessionGeneration())return;this.offerLocked.set(true);this.offerError.set('Offer could not be confirmed. Check My offers before resubmitting.');}});}
  money(paise:number){return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(paise/100);}
}



