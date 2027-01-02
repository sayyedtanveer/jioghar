import {AccountLanguageSyncService} from 'auth';
import {LocaleService,LanguageSelectorComponent} from 'utilities';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { JioGharApiClient } from 'api-client';
import { AuthStateService } from 'auth';
import { JgComplianceBannerComponent } from 'ui';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, JgComplianceBannerComponent, LanguageSelectorComponent],
  template: `
    <a class="skip" href="#jg-content">{{i18n.t('common.skip')}}</a>
    <header class="jg-topbar">
      <div class="nav-inner">
        <a class="jg-brand" routerLink="/discover" aria-label="JioGhar home">
          <span class="jg-brand-mark" aria-hidden="true"><span></span></span><span>JioGhar <b class="brand-dot">.</b></span>
        </a>
        <nav class="jg-desktop-nav" aria-label="Primary navigation">
          <a routerLink="/discover" routerLinkActive="is-active" [routerLinkActiveOptions]="{exact:false}">{{i18n.t('nav.home')}}</a>
          
          <a routerLink="/saved" routerLinkActive="is-active">{{i18n.t('nav.saved')}}</a>
          
          <a routerLink="/workspace" routerLinkActive="is-active">{{i18n.t('nav.deals')}}</a>
        </nav>
        <div class="jg-auth-actions"><a class="owner-header" routerLink="/owner/start">{{i18n.t('nav.list')}}</a><jg-language-selector/>
          @if (auth.isAuthenticated()) {<a class="jg-btn-primary" routerLink="/account/profile">{{i18n.t('nav.myAccount')}}</a>}
          @else {<a class="jg-btn-primary" routerLink="/auth/sign-in">{{i18n.t('nav.signIn')}} <span aria-hidden="true">↗</span></a>}
        </div>
      </div>
    </header>
    <main id="jg-content" class="jg-main" tabindex="-1"><router-outlet /></main>
    <footer class="jg-footer"><div><strong>JioGhar</strong><nav aria-label="Footer navigation"><a routerLink="/discover">{{i18n.t('nav.home')}}</a><a routerLink="/owner/start">{{i18n.t('nav.list')}}</a><a routerLink="/support">{{i18n.t('nav.support')}}</a></nav></div><jg-compliance-banner [reraNumber]="reraNumber()" /></footer>
    <nav class="jg-mobile-bottom-nav" aria-label="Mobile navigation">
      <a routerLink="/discover" routerLinkActive="is-active"><span aria-hidden="true" class="nav-icon">⌕</span>{{i18n.t('nav.home')}}</a>
      <a routerLink="/saved" routerLinkActive="is-active"><span aria-hidden="true" class="nav-icon">♡</span>{{i18n.t('nav.savedShort')}}</a>
      <a routerLink="/workspace" routerLinkActive="is-active"><span aria-hidden="true" class="nav-icon">▣</span>{{i18n.t('nav.deals')}}</a>
      <a [routerLink]="auth.isAuthenticated()?'/account/profile':'/auth/sign-in'" routerLinkActive="is-active"><span aria-hidden="true" class="nav-icon">♙</span>{{i18n.t('nav.account')}}</a>
    </nav>`,
  styles:[`
    :host{display:flex;flex-direction:column;min-height:100dvh;background:radial-gradient(ellipse at 94% 4%,#e3eee3 0,transparent 27rem),var(--jg-bg-canvas);color:var(--jg-text-primary)}
    .skip{position:absolute;top:-100px;left:16px;z-index:100;background:white;padding:10px}.skip:focus{top:8px}
    .jg-topbar{position:sticky;top:0;z-index:30;background:rgba(249,252,248,.96);border-bottom:1px solid rgba(198,217,205,.7);box-shadow:0 4px 18px rgba(20,45,35,.035)}@supports(backdrop-filter:blur(12px)){.jg-topbar{background:rgba(249,252,248,.83);backdrop-filter:blur(12px) saturate(1.15)}}
    .nav-inner{max-width:1320px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:12px clamp(16px,3vw,36px)}
    .jg-brand{display:inline-flex;gap:10px;align-items:center;text-decoration:none;color:var(--jg-text-primary);font-weight:800;font-size:23px;letter-spacing:-.065em;flex-shrink:0}
    .jg-brand-mark{display:grid;place-items:center;width:36px;height:36px;border-radius:14px;background:linear-gradient(145deg,#178373,#0e524a);box-shadow:0 4px 12px #136b6034}
    .jg-brand-mark span{height:15px;width:17px;border:2px solid white;border-top:0;border-radius:2px;position:relative;margin-top:6px}.jg-brand-mark span::before{content:'';position:absolute;width:13px;height:13px;transform:rotate(45deg);border-top:2px solid white;border-left:2px solid white;top:-7px;left:0}.jg-brand-mark span::after{content:'';position:absolute;bottom:0;left:5px;width:4px;height:7px;background:white;border-radius:1px 1px 0 0}
    .jg-desktop-nav{display:none;gap:6px;align-items:center}.jg-desktop-nav a{padding:10px 14px;border-radius:999px;font-weight:650;font-size:14px;text-decoration:none;color:#52666b;white-space:nowrap}.jg-desktop-nav a:hover,.jg-desktop-nav a.is-active{background:#e4f0e7;color:#0c5148}
    .jg-btn-primary{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:0 15px;border-radius:999px;background:linear-gradient(145deg,#13796b,#105b52);box-shadow:0 4px 10px #136b6020;color:white;font-size:14px;text-decoration:none;font-weight:650;white-space:nowrap}
    .jg-main{flex:1;width:100%;max-width:1320px;margin:auto;padding:20px 16px 30px}.jg-footer{background:#fff;border-top:1px solid var(--jg-border-subtle);padding-bottom:74px}.jg-footer>div{max-width:1320px;margin:auto;padding:18px clamp(16px,3vw,36px);display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}.jg-footer nav{display:flex;gap:16px;flex-wrap:wrap}.jg-footer nav a{text-decoration:none;font-size:13px}
    .jg-mobile-bottom-nav{position:fixed;bottom:0;left:0;right:0;display:grid;grid-template-columns:repeat(4,1fr);background:rgba(252,254,251,.96);box-shadow:0 -5px 24px #142d350c;border-top:1px solid var(--jg-border-subtle);padding:5px 6px env(safe-area-inset-bottom);z-index:30}
    .jg-mobile-bottom-nav a{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:1px;min-height:52px;text-decoration:none;color:#52666b;font-size:11px;font-weight:650;border-radius:16px}.nav-icon{font-size:22px;line-height:1.1;font-weight:600}.jg-mobile-bottom-nav a.is-active{background:#e4f0e7;color:#0c5148}@supports(backdrop-filter:blur(10px)){.jg-mobile-bottom-nav{background:rgba(252,254,251,.88);backdrop-filter:blur(10px)}}
    @media(min-width:900px){.jg-desktop-nav{display:flex}.jg-mobile-bottom-nav{display:none}.jg-main{padding:26px 36px 48px}.jg-footer{padding-bottom:0}}

    /* 01/05 reference shell, with the explicitly requested language control. */
    :host{background:radial-gradient(ellipse at 72% 0%,#e9f2e8 0,transparent 42%),var(--jg-bg-canvas)}
    .jg-topbar{background:#fff;border-bottom:1px solid var(--jg-border-subtle);box-shadow:var(--jg-shadow-soft)}@supports(backdrop-filter:blur(12px)){.jg-topbar{background:var(--jg-surface-glass);backdrop-filter:blur(12px)}}
    .nav-inner{height:72px;max-width:1280px;padding:0 28px;gap:16px}
    .jg-brand{font-weight:750;letter-spacing:-1px;font-size:23px;gap:9px}.jg-brand-mark{border-radius:10px;background:var(--jg-color-primary);box-shadow:inset 0 -2px var(--jg-brand-gold);width:36px;height:36px}.brand-dot{color:#136b60}
    .jg-desktop-nav{gap:8px;flex-wrap:wrap;justify-content:center}.jg-desktop-nav a{color:#142d35;border-radius:9px;padding:10px 14px;border:1px solid transparent;font-size:14px;white-space:normal}.jg-desktop-nav a.is-active{background:#dcece6;color:#136b60;border-color:#adcfc2}
    .jg-auth-actions{display:flex;align-items:center;gap:10px;min-width:0}.owner-header{font-size:14px;font-weight:650;text-decoration:none;color:#142d35;white-space:nowrap}.jg-btn-primary{background:var(--jg-color-primary);border-radius:var(--jg-radius-control);box-shadow:none;min-height:44px;white-space:normal;text-align:center}
    .jg-main{max-width:1240px;padding:0 28px 36px}.jg-footer{background:#f7f7f2;border-top:1px solid #e1e5de}.jg-footer>div{max-width:1240px;padding:23px 28px}.jg-mobile-bottom-nav{height:auto;min-height:66px;background:#fff;box-shadow:none;border-color:#e1e5de;backdrop-filter:none}.jg-mobile-bottom-nav a{border-radius:0;padding:4px;font-size:var(--jg-type-caption);line-height:1.25;text-align:center;overflow-wrap:anywhere}.jg-mobile-bottom-nav a.is-active{background:transparent;color:#136b60}
    @media(max-width:1000px){.owner-header{display:none}.nav-inner{gap:12px}}
    @media(max-width:650px){.nav-inner{height:60px;padding:0 16px;gap:8px}.jg-brand{font-size:21px;gap:7px}.jg-brand-mark{width:32px;height:32px}.jg-btn-primary{min-height:44px;font-size:var(--jg-type-caption);padding:8px}.jg-main{padding:0 16px 28px}.jg-footer>div{padding:18px 16px}.jg-auth-actions{gap:6px}}
    @media(max-width:360px){.jg-brand{font-size:18px}.jg-brand-mark{width:29px;height:29px}.jg-auth-actions{gap:4px}.jg-btn-primary{padding:7px}}
    :host-context(html[lang="mr-IN"]){font-family:"Nirmala UI","Noto Sans Devanagari",system-ui,sans-serif}
  `]
})
export class AppComponent implements OnInit {
  readonly i18n=inject(LocaleService);private readonly accountLanguageSync=inject(AccountLanguageSyncService);
  readonly auth = inject(AuthStateService);
  private readonly api = inject(JioGharApiClient);
  readonly reraNumber = signal<string | null>(null);

  ngOnInit(): void {
    this.auth.ensureSession().subscribe();
    this.api.getComplianceStatus().subscribe({
      next: (res) => {
        const rera = res.items.find((i) => i.kind === 'CompanyReraCertificate');
        this.reraNumber.set(rera?.registrationNumber ?? null);
      },
      error: () => {
        // Non-blocking on initial shell load
      }
    });
  }
}


