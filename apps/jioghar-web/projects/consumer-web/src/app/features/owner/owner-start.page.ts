import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Functional entry point; presentation uses existing approved components. */
@Component({standalone:true,imports:[RouterLink],template:`
<div class="jg-page">
  <a routerLink="/discover">{{i18n.t('property.back')}}</a>
  <header><h1>Sell or let your property</h1><p class="jg-copy">{{i18n.t('owner.choose')}}</p></header>
  <section class="jg-panel"><h2>{{i18n.t('owner.self')}}</h2><p>Prepare your property details, save a draft and submit it for owner verification.</p>
    <div class="jg-actions"><a class="jg-action" routerLink="/owner/list-property">{{i18n.t('owner.start')}}</a><a class="jg-action-secondary" routerLink="/owner/properties">{{i18n.t('owner.drafts')}}</a></div>
  </section>
  <section class="jg-panel"><h2>{{i18n.label('Live Demand Board')}}</h2><p class="jg-copy">{{i18n.label('Aggregate interests from saved home preferences, not verified enquiries or guaranteed customers.')}}</p><a class="jg-action-secondary" routerLink="/owner/demand-board">{{i18n.label('Live Demand Board')}}</a></section><section class="jg-panel"><h2>{{i18n.t('owner.assistance')}}</h2><p>{{i18n.t('intake.landing')}}</p>
    <a class="jg-action" routerLink="/owner/intakes">{{i18n.label('My assisted listings')}}</a> <a class="jg-action-secondary" routerLink="/support">{{i18n.t('transaction.support')}}</a>
  </section>
</div>`})
export class OwnerStartPage {
 readonly i18n=injectLocale(LocaleService);
}
