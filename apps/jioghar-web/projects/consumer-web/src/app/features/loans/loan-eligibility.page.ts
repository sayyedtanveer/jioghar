import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoanEligibilityResult } from 'models';
import { JioGharApiClient } from 'api-client';
import { formatInrCompactFromPaise, formatInrFromPaise } from 'utilities';

@Component({
  selector: 'app-loan-eligibility-page',
  standalone: true,
  imports: [ReactiveFormsModule,RouterLink],
  template: `
    <div class="jg-page" style="max-width:970px">
      <header class="jg-heading-row"><div><h1>{{i18n.t('transaction.loanEligibility')}}</h1><p class="jg-copy">Estimate a possible loan and monthly EMI. JioGhar is not a lender.</p></div><a class="jg-action-secondary" routerLink="/loans/planning">{{i18n.t('transaction.lenderPlan')}}</a></header>
      <div class="jg-two-column">
        <section class="jg-panel"><h2>{{i18n.t('transaction.financialDetails')}}</h2><form [formGroup]="form" (ngSubmit)="calculate()" class="jg-page">
          <label class="jg-field">Monthly net income (INR)<input type="number" min="1" step="0.01" formControlName="monthlyIncome" [readonly]="busy()"/></label>
          @if(form.controls.monthlyIncome.touched&&form.controls.monthlyIncome.invalid){<p class="jg-state-error">Enter a positive monthly income.</p>}
          <label class="jg-field">Existing monthly obligations (INR)<input type="number" min="0" step="0.01" formControlName="obligations" [readonly]="busy()"/></label>
          @if(form.controls.obligations.touched&&form.controls.obligations.invalid){<p class="jg-state-error">Enter zero or a positive amount.</p>}
          <label class="jg-field">Property price (INR)<input type="number" min="1" step="0.01" formControlName="propertyPrice" [readonly]="busy()"/></label>
          @if(form.controls.propertyPrice.touched&&form.controls.propertyPrice.invalid){<p class="jg-state-error">Enter a positive property price.</p>}
          <button class="jg-action" type="submit" [disabled]="form.invalid||busy()">{{busy()?'Calculating...':i18n.t('transaction.loanEstimate')}}</button>
        </form>@if(error()){<p role="alert" class="jg-state-error">{{i18n.label(error())}}</p>}</section>
        <section class="jg-panel"><h2>Indicative estimate</h2>@if(result();as r){
          <div class="jg-fact-strip"><p class="jg-copy">{{i18n.t('transaction.maxLoan')}}</p><strong class="jg-record-amount">{{formatCompact(r.indicativeMaxLoanPaise)}}</strong></div>
          <div class="jg-fact-strip"><p class="jg-copy">{{i18n.t('transaction.emi')}}</p><strong class="jg-record-amount">{{formatInr(r.estimatedMonthlyEmiPaise)}}</strong></div>
          <p class="jg-details-note">{{r.disclaimer}}</p>
        }@else if(busy()){<div class="jg-skeleton" role="status" aria-label="Calculating eligibility"></div>}@else{<p class="jg-copy">Enter your details and calculate to receive an estimate from the service.</p>}<p class="jg-details-note">Indicative only. This is not loan approval or a lender's offer.</p></section>
      </div>
    </div>
  `

})
export class LoanEligibilityPageComponent {
 readonly i18n=injectLocale(LocaleService);

  private readonly fb = inject(FormBuilder);
  private readonly destroy=inject(DestroyRef);
  private readonly api = inject(JioGharApiClient);
  readonly error = signal('');

  readonly busy = signal(false);
  readonly result = signal<LoanEligibilityResult | null>(null);
  readonly formatCompact = formatInrCompactFromPaise;
  readonly formatInr = formatInrFromPaise;

  readonly form = this.fb.nonNullable.group({
    monthlyIncome: [0, [Validators.required, Validators.min(1)]],
    obligations: [0, [Validators.required, Validators.min(0)]],
    propertyPrice: [0, [Validators.required, Validators.min(1)]]
  });

  constructor(){this.form.valueChanges.pipe(takeUntilDestroyed(this.destroy)).subscribe(()=>{this.result.set(null);this.error.set('');});}
  calculate(): void {
    if (this.form.invalid || this.busy()) return;
    this.busy.set(true); this.error.set(''); this.result.set(null);
    const v = this.form.getRawValue();
    const safe=[v.monthlyIncome,v.obligations,v.propertyPrice].every(n=>Number.isFinite(n)&&Number.isSafeInteger(Math.round(n*100)));
    if(!safe){this.busy.set(false);this.error.set('Enter valid amounts within the supported range.');return;}
    this.api.calculateLoanEligibility({
      monthlyNetIncomePaise: Math.round(v.monthlyIncome * 100),
      existingMonthlyObligationsPaise: Math.round(v.obligations * 100),
      propertyPricePaise: Math.round(v.propertyPrice * 100)
    }).pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: (res) => { this.busy.set(false);if(!res?.isIndicativeOnly||!Number.isSafeInteger(res.indicativeMaxLoanPaise)||res.indicativeMaxLoanPaise<0||!Number.isSafeInteger(res.estimatedMonthlyEmiPaise)||res.estimatedMonthlyEmiPaise<0||!res.disclaimer){this.error.set('Estimate could not be verified.');return;}this.result.set(res); },
      error: () => { this.error.set('Estimate unavailable. Check your connection and retry.'); this.busy.set(false); }
    });
  }
}


