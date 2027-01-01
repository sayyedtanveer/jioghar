import {Component,DestroyRef,OnInit,inject,signal} from '@angular/core';
import {DatePipe,DecimalPipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {JioGharApiClient} from 'api-client';
import {LocaleService} from 'utilities';
import {projectDemandBoard,DemandBoardView} from 'models';
@Component({standalone:true,imports:[DatePipe,DecimalPipe,RouterLink],template:`
<div class="jg-page" style="max-width:960px">
 <header class="jg-heading-row"><div><a routerLink="/owner/start">{{i18n.label('Sell or let your property')}}</a><h1>{{i18n.label('Live Demand Board')}}</h1><p class="jg-copy">{{i18n.label('Aggregate interests from saved home preferences, not verified enquiries or guaranteed customers.')}}</p></div><button type="button" class="jg-action-secondary" [disabled]="loading()" (click)="load()">{{i18n.t('common.refresh')}}</button></header>
 @if(loading()){<div class="jg-skeleton" role="status" [attr.aria-label]="i18n.t('common.loading')"></div>}
 @else if(error()){<section class="jg-panel"><p class="jg-state-error" role="alert">{{i18n.label('Demand information is temporarily unavailable. Please refresh.') }}</p></section>}
 @else { @if(board();as b){<section class="jg-panel"><p class="jg-copy">{{i18n.label('Last updated (IST)')}}: {{b.freshnessUtc|date:'d MMM yyyy, h:mm a':'+0530'}}</p>
 <p class="jg-copy">{{i18n.label('Only groups above the privacy threshold are shown. People may appear in more than one group.')}}</p>
 @if(b.cells.length){<div class="demand-grid">@for(c of b.cells;track c.intent+':'+c.bedrooms){<article class="jg-property-card"><h2>{{c.intent==='Sale'?i18n.t('home.buy'):i18n.t('home.rent')}}</h2><p>{{i18n.label('Minimum bedrooms')}}: {{c.bedrooms===null||c.bedrooms===0?i18n.t('common.any'):c.bedrooms}}</p><strong class="demand-number">{{c.count|number:'1.0-0'}}</strong><p>{{i18n.label('Distinct members in this group')}}</p></article>}</div>}
 @else{<p>{{i18n.label('No public demand groups are available to display yet. This does not mean there is no demand.')}}</p>}
 </section>} }
 <section class="jg-panel"><h2>{{i18n.label('Sell or let your property')}}</h2><a class="jg-action" routerLink="/owner/start">{{i18n.t('home.sellLet')}}</a><a class="jg-action-secondary" routerLink="/discover/ideal-home">{{i18n.t('home.match')}}</a></section>
</div>`,styles:[`.demand-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))}.demand-number{font-size:2rem;color:var(--jg-primary,#14645a);font-variant-numeric:tabular-nums}.jg-heading-row{flex-wrap:wrap}`]})
export class DemandBoardPage implements OnInit{
 readonly i18n=inject(LocaleService);private api=inject(JioGharApiClient);private destroy=inject(DestroyRef);
 readonly board=signal<DemandBoardView|null>(null);readonly loading=signal(false);readonly error=signal(false);
 ngOnInit(){this.load();}
 load(){if(this.loading())return;this.loading.set(true);this.error.set(false);this.board.set(null);this.api.publicDemandBoard().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:raw=>{const view=projectDemandBoard(raw);this.board.set(view);this.error.set(!view);this.loading.set(false);},error:()=>{this.loading.set(false);this.error.set(true);}});}
}
