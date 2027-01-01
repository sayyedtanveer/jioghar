import {LocaleService} from 'utilities';
import {inject as injectLocale} from '@angular/core';
import { Component, input } from '@angular/core';

@Component({
  selector: 'jg-compliance-banner',
  standalone: true,
  template: `
    <div class="jg-compliance-bar" role="region" aria-label="Regulatory disclosure">
      <span class="jg-compliance-badge">{{ reraNumber() ? "JioGhar · Registered Real Estate Agent" : "JioGhar · Registration information unavailable" }}</span>
      <span class="jg-compliance-text">
        Direct owner-buyer connection • Company-managed E2E service
        @if (reraNumber()) {
          • MahaRERA: <strong>{{ reraNumber() }}</strong>
        }
        • Grievance: grievance&#64;jioghar.in
      </span>
    </div>
  `,
  styles: [`
    .jg-compliance-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 12px;
      align-items: center;
      padding: 8px 16px;
      background: #e8f3ed;
      color: #142d35;
      border-bottom: 1px solid #dde4df;
      font-size: 12px;
      line-height: 1.4;
    }
    .jg-compliance-badge {
      font-weight: 700;
      color: #136b60;
    }
  `]
})
export class JgComplianceBannerComponent {
  readonly reraNumber = input<string | null>(null);
}

@Component({
  selector: 'jg-status-pill',
  standalone: true,
  template: `
    <span class="jg-pill" [class]="'jg-pill jg-pill--' + tone()">
      {{i18n.status(label())}}
    </span>
  `,
  styles: [`
    .jg-pill {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      border: 1px solid #dde4df;
    }
    .jg-pill--success { background: #e8f3ed; color: #136b60; }
    .jg-pill--warning { background: #fff6de; color: #855d13; }
    .jg-pill--error { background: #fdecec; color: #ad3636; }
    .jg-pill--neutral { background: #f7f7f2; color: #142d35; }
  `]
})
export class JgStatusPillComponent {
  readonly i18n=injectLocale(LocaleService);
  readonly label = input.required<string>();
  readonly tone = input<'success' | 'warning' | 'error' | 'neutral'>('neutral');
}


export * from './lib/notifications.page';

export * from './lib/deal-readiness.page';
export * from './lib/account-settings.page';

export * from './lib/public-gallery.component';
