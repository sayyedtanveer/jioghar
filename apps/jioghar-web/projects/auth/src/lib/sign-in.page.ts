import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { JioGharApiClient } from 'api-client';
import { AuthStateService, safeReturnUrl } from './session';

@Component({
  selector: 'jg-sign-in',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="auth-layout"><aside class="auth-intro"><div class="auth-mark" aria-hidden="true">JG</div><h2>{{staffPortal?i18n.t('auth.staffIntro'):i18n.t('auth.move')}}</h2><p>{{staffPortal?i18n.t('auth.staffCopy'):i18n.t('auth.copy')}}</p></aside><section class="card" aria-labelledby="signin-title"><div class="auth-step"><span [class.current]="!challengeId()">{{i18n.t('auth.contact')}}</span><span aria-hidden="true">·</span><span [class.current]="!!challengeId()">{{i18n.t('auth.verification')}}</span></div>
      <h1 id="signin-title">{{staffPortal?i18n.t('auth.staffSignIn'):i18n.t('auth.welcome')}}</h1>
      <p>{{staffPortal?i18n.t('auth.staffHelp'):i18n.t('auth.help')}}</p>
      @if (expiredSession) { <p role="status">{{i18n.t('auth.expiredSession')}}</p> }
      @if (error()) { <p class="error" role="alert">{{i18n.label(error())}}</p> }
      @if (!challengeId()) {
        <form [formGroup]="challengeForm" (ngSubmit)="sendOtp()">
          <label for="target">{{i18n.t('auth.phone')}}</label>
          <input id="target" formControlName="target" autocomplete="username" placeholder="+91…" />
          @if (challengeForm.controls.target.touched && challengeForm.controls.target.invalid) {
            <p class="error">{{i18n.t('auth.invalidContact')}}</p>
          }
          <button [disabled]="challengeForm.invalid || busy()">{{ busy() ? 'Sending…' :i18n.t('auth.send') }}</button>
        </form>
      } @else {
        <form [formGroup]="verifyForm" (ngSubmit)="verifyOtp()">
          <p>{{i18n.t('auth.requested',{target:maskedTarget()})}} @if (devHint()) { <strong>Development code: {{ devHint() }}</strong> }</p>
          @if (challengeExpired()) { <p class="error" role="status">{{i18n.t('auth.otpExpired')}}</p> }
          <label for="otp">{{i18n.t('auth.sixCode')}}</label>
          <input id="otp" formControlName="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" />
          @if (verifyForm.controls.code.touched && verifyForm.controls.code.invalid) { <p class="error">{{i18n.t('auth.sixDigits')}}</p> }
          @if(!staffPortal){<label for="name">{{i18n.t('auth.name')}}</label>
          <input id="name" formControlName="fullName" autocomplete="name" />}
          <label class="checkbox"><input type="checkbox" formControlName="adultDeclared" /> I confirm I am 18 or older and eligible to contract.</label>
          <button [disabled]="verifyForm.invalid || busy() || challengeExpired()">{{ busy() ? 'Verifying…' :i18n.t('auth.verify') }}</button>
          <button class="secondary" type="button" [disabled]="busy()" (click)="resetChallenge()">{{i18n.t('auth.change')}}</button>
        </form>
      }
    </section></div>
  `,
  styles: [`
    :host{display:block}.auth-layout{max-width:970px;margin:clamp(12px,4vw,42px) auto;display:grid;grid-template-columns:1fr;gap:0;min-width:0;border-radius:var(--jg-radius-dialog,30px);overflow:hidden;background:#fff;border:1px solid #d6e4d8;box-shadow:0 18px 50px #142d3515}
    .auth-intro{padding:26px;background:var(--jg-gradient-emerald,linear-gradient(135deg,#103b38,#1a5649));color:#fff;display:grid;gap:14px;align-content:center}.auth-mark{width:46px;height:46px;display:grid;place-items:center;background:#e8f3ed;color:#136b60;border-radius:16px;font-weight:800;letter-spacing:-.04em}.auth-intro h2{font-size:clamp(26px,4vw,38px);line-height:1.15;letter-spacing:-.04em;margin:0;max-width:330px}.auth-intro p{color:#d8ebe3;max-width:330px;margin:0}
    .card{padding:clamp(20px,4vw,38px);color:#142d35;display:grid;align-content:center;gap:12px;min-width:0}.auth-step{display:flex;gap:10px;align-items:center;font-size:13px;font-weight:600;color:#52666b}.auth-step .current{color:#0c5148;background:#e8f3ed;border-radius:999px;padding:5px 10px}
    h1{font-size:clamp(25px,3.5vw,32px);margin:0;letter-spacing:-.04em;line-height:1.2}p{color:#52666b;line-height:1.55;margin:0}form{display:grid;gap:11px;margin-top:6px}
    label{font-weight:650;font-size:14px}input:not([type=checkbox]){box-sizing:border-box;min-height:48px;width:100%;border:1px solid #c4d4ca;border-radius:var(--jg-radius-control,15px);padding:12px;font:inherit;background:#f8faf7;color:#142d35}input#otp{font-size:22px;letter-spacing:.18em;font-variant-numeric:tabular-nums}
    button{min-height:46px;background:linear-gradient(145deg,#13796b,#105b52);border:1px solid #136b60;color:white;border-radius:var(--jg-radius-control,15px);font:inherit;font-weight:650;padding:10px;cursor:pointer}button:hover{background:#0c5148}button:disabled{opacity:.6;cursor:not-allowed}.secondary{background:#f0f6f2;color:#136b60;border-color:#dce5df}.secondary:hover{background:#e8f3ed}.checkbox{display:flex;align-items:flex-start;gap:10px;min-height:44px;font-weight:400}
    input[type=checkbox]{width:20px;height:20px;flex-shrink:0}.error{color:#ad3636;background:#fbecec;padding:10px;border-radius:14px}button:focus-visible,input:focus-visible{outline:3px solid #bd5738;outline-offset:2px}
    @media(min-width:820px){.auth-layout{grid-template-columns:.85fr 1fr;min-height:395px}.auth-intro{padding:40px}.card{padding:40px}}@media(max-width:819px){.auth-intro{padding:19px 22px;gap:10px}.auth-intro h2{font-size:23px}.auth-intro .auth-mark{display:none}.auth-intro p{font-size:13px}}
  `],
})
export class SignInPageComponent {
 readonly i18n=injectLocale(LocaleService);

  private readonly fb = inject(FormBuilder);
  private readonly api = inject(JioGharApiClient);
  private readonly auth = inject(AuthStateService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroy = inject(DestroyRef);
  readonly staffPortal=this.route.snapshot.data?.['staffPortal']===true;
  readonly expiredSession = this.route.snapshot.queryParamMap.get('expired') === '1';
  readonly challengeExpired = signal(false);
  private expiryTimer?: ReturnType<typeof setTimeout>;
  private expiresAt = 0;
  constructor(){this.destroy.onDestroy(()=>clearTimeout(this.expiryTimer));}
  private setExpiry(value:string){clearTimeout(this.expiryTimer);this.expiresAt=Date.parse(value);const remaining=this.expiresAt-Date.now();this.challengeExpired.set(!Number.isFinite(remaining)||remaining<=0);if(!this.challengeExpired())this.expiryTimer=setTimeout(()=>{this.challengeExpired.set(true);this.devHint.set(null);},Math.min(remaining,2147483647));}
  private failure(error:HttpErrorResponse,verification:boolean):string{const code=error.error?.detail;if(['OTP_EXPIRED','OTP_ALREADY_USED','OTP_MAX_ATTEMPTS'].includes(code)||verification&&error.status===404){this.challengeExpired.set(true);this.devHint.set(null);return 'This code is no longer usable. Request a new code.';}if(code==='OTP_INVALID')return 'The code is incorrect. Check it and try again.';if(error.status===429)return 'Too many requests. Please wait before trying again.';if(error.status===0||error.status>=500)return 'The service is temporarily unavailable. Check your connection and recover safely.';return verification?'Verification was not accepted. Check the code or request a new one.':'Code request was not accepted. Check your contact details.';}
  readonly busy = signal(false);
  readonly error = signal('');
  readonly challengeId = signal<string | null>(null);
  readonly maskedTarget = signal('');
  readonly devHint = signal<string | null>(null);
  readonly challengeForm = this.fb.nonNullable.group({
    target: ['', [Validators.required, Validators.maxLength(254), Validators.pattern(/^(?:\+?\d{10,15}|[^\s@]+@[^\s@]+\.[^\s@]+)$/)]]
  });
  readonly verifyForm = this.fb.nonNullable.group({
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    fullName: [''],
    adultDeclared: [false, Validators.requiredTrue]
  });

  sendOtp(): void {
    if (this.challengeForm.invalid || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    const target = this.challengeForm.getRawValue().target.trim();
    this.api.challengeOtp(target, target.includes('@') ? 'email' : 'sms').pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: res => {
        if(!res.challengeId||!res.maskedTarget||!Number.isFinite(Date.parse(res.expiresAtUtc))){this.error.set('The server did not return a valid code challenge. Request a new code.');this.busy.set(false);return;}
        this.challengeId.set(res.challengeId);
        this.setExpiry(res.expiresAtUtc);
        this.maskedTarget.set(res.maskedTarget);
        this.devHint.set(this.challengeExpired()?null:res.devOnlyOtpHint ?? null);
        this.busy.set(false);
      },
      error: (e:HttpErrorResponse) => { this.error.set(this.failure(e,false)); this.busy.set(false); }
    });
  }

  resetChallenge(): void {
    clearTimeout(this.expiryTimer);this.expiresAt=0;this.challengeExpired.set(false);
    this.challengeId.set(null);
    this.devHint.set(null);
    this.verifyForm.reset();
    this.error.set('');
  }

  verifyOtp(): void {
    const challengeId = this.challengeId();
    if (!challengeId || this.verifyForm.invalid || this.busy() || this.challengeExpired() || Date.now()>=this.expiresAt) {if(challengeId&&Date.now()>=this.expiresAt)this.challengeExpired.set(true);return;}
    this.busy.set(true);
    this.error.set('');
    const { code, fullName, adultDeclared } = this.verifyForm.getRawValue();
    this.api.verifyOtp({ challengeId, code, fullName: fullName.trim() || undefined, adultDeclared }).pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: user => {
        if(!user?.id||!Array.isArray(user.roles)){this.error.set('Your account could not be confirmed. Start a new sign-in.');this.challengeExpired.set(true);this.busy.set(false);return;}
        clearTimeout(this.expiryTimer);
        this.auth.setUser(user);
        this.busy.set(false);
        const fallback = String(this.route.snapshot.data['returnUrl'] ?? '/discover');
        void this.router.navigateByUrl(safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'), fallback));
      },
      error: (e:HttpErrorResponse) => { this.error.set(this.failure(e,true)); this.busy.set(false); }
    });
  }
}




