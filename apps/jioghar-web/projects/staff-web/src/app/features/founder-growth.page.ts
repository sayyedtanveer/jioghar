import {Component,OnInit,computed,inject} from '@angular/core';
import {CurrencyPipe,DatePipe} from '@angular/common';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {LocaleService} from 'utilities';
import {JioGharApiClient} from 'api-client';
import {ScopedRead} from './scoped-read';
import {finance,promoRoles} from './admin-launch-data';
type Mode='growth'|'conversion'|'contribution';
type Metric={label:string;value:number};
type Report={freshnessUtc:string;groups:{label:string;metrics:Metric[]}[]};
const count=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
const integer=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v);
const dict=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
function metrics(r:Record<string,unknown>,fields:readonly (readonly [string,string])[],signed=false):Metric[]|null{
 if(!fields.every(([k])=>(signed?integer:count)(r[k])))return null;
 return fields.map(([key,label])=>({label,value:r[key] as number}));
}
export function founderReport(mode:Mode,raw:unknown):Report|null{
 if(!dict(raw)||typeof raw['freshnessUtc']!=='string'||!Number.isFinite(Date.parse(raw['freshnessUtc'])))return null;
 const freshnessUtc=raw['freshnessUtc'];
 if(mode==='growth'){
  const m=metrics(raw,[['activeVerifiedInventory','Published listings'],['activeDemandProfiles','Active demand profiles'],['ownerIntakes','Owner intakes'],['sourcingCases','Sourcing cases'],['completedVisits','Completed visits'],['closedDeals','Closed deals']]);
  return m?{freshnessUtc,groups:[{label:'Growth overview',metrics:m}]}:null;
 }
 if(mode==='conversion'){
  const supply=raw['supplyFunnel'],customer=raw['customerFunnel'],channel=raw['channelAttributions'];
  if(!dict(supply)||!dict(customer)||!Array.isArray(channel)||!channel.every(x=>dict(x)&&typeof x['channel']==='string'&&count(x['count'])))return null;
  const a=metrics(supply,[['intakes','Owner intakes'],['publishedListings','Published listings']]),b=metrics(customer,[['leads','Leads'],['completedVisits','Completed visits'],['offers','Offers'],['closedDeals','Closed deals']]);
  return a&&b?{freshnessUtc,groups:[{label:'Supply funnel',metrics:a},{label:'Customer funnel',metrics:b},{label:'Channel attribution',metrics:channel.map(x=>({label:x['channel'] as string,value:x['count'] as number}))}]}:null;
 }
 if(raw['currency']!=='INR')return null;
 const m=metrics(raw,[['capturedServiceRevenuePaise','Captured service revenue'],['refundedPaise','Refund records'],['netServiceRevenuePaise','Net service revenue'],['variableCostPaise','Variable cost'],['contributionPaise','Contribution'],['fixedCostPaise','Fixed cost'],['illustrativeOperatingResultPaise','Illustrative operating result']],true);
 if(!m||![0,1,3,5].every(i=>m[i].value>=0)||m[0].value-m[1].value!==m[2].value||m[2].value-m[3].value!==m[4].value||m[4].value-m[5].value!==m[6].value)return null;
 return {freshnessUtc,groups:[{label:'Company contribution',metrics:m}]};
}
@Component({standalone:true,imports:[CurrencyPipe,DatePipe,RouterLink],template:`
<div class="jg-page admin-workspace"><header class="admin-hero"><div><h1>{{i18n.label(title)}}</h1><p>{{i18n.label(description)}}</p></div><button type="button" class="jg-action-secondary" [disabled]="read.loading()" (click)="reload()">{{i18n.t('common.refresh')}}</button></header>
 @if(read.loading()){<div class="jg-skeleton" role="status" [attr.aria-label]="i18n.t('common.loading')"></div>}
 @else if(read.error()){<p class="jg-state-error" role="alert">{{i18n.label(read.error())}} <button class="jg-action-secondary" (click)="reload()">{{i18n.t('common.retry')}}</button></p>}
 @else {@if(report();as data){<p class="jg-copy">{{i18n.label('As of')}} {{data.freshnessUtc|date:'d MMM yyyy, h:mm a':'+0530'}} IST</p>
  @for(group of data.groups;track group.label){<section class="jg-panel"><h2>{{i18n.label(group.label)}}</h2><div class="metric-grid">@for(metric of group.metrics;track $index){<article><p>{{i18n.label(metric.label)}}</p><strong>@if(mode==='contribution'){ {{metric.value/100|currency:'INR':'symbol':'1.2-2'}} }@else{ {{metric.value}} }</strong></article>}@empty{<p>{{i18n.label('No matching records.')}}</p>}</div></section>}
 }
 }
 @if(mode==='contribution'){<p class="jg-copy">{{i18n.label('Management report only; excludes property consideration and statutory tax. Costs are reported by the server; approval-only accounting is not confirmed.')}}</p><a class="jg-action-secondary" routerLink="/growth/costs">{{i18n.label('Operating costs')}}</a>}
 @if(mode==='conversion'){<p class="jg-copy">{{i18n.label('Independent stage totals, not a linked cohort conversion rate.')}}</p>}
</div>`,styles:[`.metric-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));gap:13px}.metric-grid article{padding:15px;background:#f3f8f2;border:1px solid #dfeae0;border-radius:15px}.metric-grid p{font-size:13px;color:#52666b;margin:0 0 8px}.metric-grid strong{font-size:clamp(20px,2.3vw,30px);color:#153b35;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}h2{font-size:1.16rem;margin:0 0 15px}`]})
export class FounderGrowthPage implements OnInit{
 readonly i18n=inject(LocaleService);private api=inject(JioGharApiClient);private route=inject(ActivatedRoute);
 readonly mode=this.route.snapshot.data['mode'] as Mode;
 readonly title=this.mode==='growth'?'Business growth':this.mode==='conversion'?'Conversion funnel':'Revenue & profitability';
 readonly description=this.mode==='growth'?'Current acquisition and transaction totals.':this.mode==='conversion'?'Supply, customer activity and acquisition attribution.':'Service revenue, refunds and operating costs.';
 readonly read=new ScopedRead<unknown>();readonly report=computed(()=>founderReport(this.mode,this.read.data()));
 ngOnInit(){this.reload();}
 reload(){this.read.load(()=>this.mode==='growth'?this.api.founderGrowth():this.mode==='conversion'?this.api.founderConversion():this.api.founderContribution(),this.mode==='contribution'?finance:promoRoles,v=>founderReport(this.mode,v)!==null);}
}

