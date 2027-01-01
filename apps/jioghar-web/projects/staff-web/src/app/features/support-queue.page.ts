import {ManagementActionsComponent} from './management-actions';
import {LocaleService} from 'utilities';
import {DatePipe} from '@angular/common';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {Component,OnInit,computed,inject,signal} from '@angular/core';
import {map} from 'rxjs';
import {JioGharApiClient} from 'api-client';
import {AuthStateService} from 'auth';
import {ScopedRead} from './scoped-read';
import {SupportCase,SupportCaseDetail,supportCaseDetail,SupportFilters,SupportSort,supportCases,supportStatuses,supportCategories,activeSupportCase,supportPastDue,specialistEnquiry,filterSupportCases} from './support-workspace-data';

@Component({
 standalone:true,
 imports:[DatePipe,RouterLink,ManagementActionsComponent],
 template:`
 <div class="jg-page admin-workspace support-workspace">
  <header class="admin-hero"><div><h1>{{specialist?i18n.label('Specialist service requests'):i18n.t('staff.supportQueue')}}</h1><p>{{i18n.label(specialist?'Review specialist enquiries without treating them as service orders.':'Review customer support, grievances and service deadlines.')}}</p></div><button type="button" class="jg-action-secondary" [disabled]="read.loading()" (click)="load()">{{i18n.t('common.refresh')}}</button></header>
  @if(specialist){<p class="jg-copy">{{i18n.label('The actual specialist-order lifecycle is awaiting a dedicated backend queue. These records are customer support enquiries only.')}}</p>}
  @if(read.loading()){<div class="jg-skeleton" role="status" [attr.aria-label]="i18n.t('common.loading')"></div>}
  @else if(read.error()){<section class="jg-state-error" role="alert">{{i18n.label(read.error())}} <button type="button" class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></section>}
  @else if(read.active()&&read.data()){
   <section class="support-metrics" [attr.aria-label]="i18n.label('Returned support cases')">
    <button type="button" class="support-stat" [attr.aria-pressed]="metric()==='all'" (click)="setMetric('all')"><span>{{i18n.label('Returned support cases')}}</span><strong>{{cases().length}}</strong></button>
    <button type="button" class="support-stat" [attr.aria-pressed]="metric()==='active'" (click)="setMetric('active')"><span>{{i18n.label('Active cases')}}</span><strong>{{activeCount()}}</strong></button>
    <button type="button" class="support-stat" [attr.aria-pressed]="metric()==='overdue'" (click)="setMetric('overdue')"><span>{{i18n.label('Past service deadline')}}</span><strong>{{overdueCount()}}</strong></button>
   </section>
   <section class="jg-panel support-filters" [attr.aria-label]="i18n.label('Filter returned support cases')">
    <label class="jg-field">{{i18n.label('Search cases')}}<input type="search" [value]="filters().search" [placeholder]="i18n.label('Search subject or case reference')" (input)="filter('search',value($event))"/></label>
    <label class="jg-field">{{i18n.t('common.status')}}<select [value]="filters().status" (change)="filter('status',value($event))"><option value="">{{i18n.label('All statuses')}}</option>@for(s of statuses;track s){<option [value]="s">{{i18n.status(s)}}</option>}</select></label>
    <label class="jg-field">{{i18n.t('common.category')}}<select [value]="filters().category" (change)="filter('category',value($event))"><option value="">{{i18n.label('All categories')}}</option>@for(c of categories;track c){<option [value]="c">{{i18n.status(c)}}</option>}</select></label>
    <label class="jg-field">{{i18n.t('common.assignment')}}<select [value]="filters().assignment" (change)="filter('assignment',value($event))"><option value="all">{{i18n.label('All assignments')}}</option><option value="mine">{{i18n.t('common.assignedMe')}}</option><option value="unassigned">{{i18n.t('common.unassigned')}}</option></select></label>
    <label class="jg-field">{{i18n.label('Sort by')}}<select [value]="filters().sort" (change)="sort(value($event))"><option value="deadline">{{i18n.label('Earliest deadline')}}</option><option value="latestDeadline">{{i18n.label('Latest deadline')}}</option><option value="subject">{{i18n.label('Subject')}}</option></select></label>
    <button type="button" class="jg-action-secondary" (click)="reset()">{{i18n.t('filters.clear')}}</button>
   </section>
   <section class="jg-panel support-table">
    <header class="jg-actions"><h2>{{i18n.label('Cases')}}</h2><span class="jg-copy">{{i18n.t('admin.recordCount',{shown:filtered().length,total:cases().length})}}</span></header>
    <p class="jg-copy">{{i18n.label('Filters and pages apply to the returned queue of up to 100 cases.')}}</p>
    @if(readbackNotice()){<p role="status" class="jg-copy">{{i18n.label(readbackNotice())}}</p>}
    <div class="table-scroll"><table><thead><tr><th scope="col">{{i18n.label('Subject')}}</th><th scope="col">{{i18n.t('common.status')}}</th><th scope="col">{{i18n.label('Service deadline (IST)')}}</th><th scope="col">{{i18n.label('Details')}}</th></tr></thead><tbody>
     @for(row of visible();track row.id){<tr [class.selected]="selectedId()===row.id"><td><strong>{{row.subject}}</strong><small>{{i18n.status(row.category)}}</small></td><td><span class="case-status" [class.overdue]="isPastDue(row)">{{i18n.status(row.status)}}</span>@if(isPastDue(row)){<small class="attention">{{i18n.label('Past service deadline')}}</small>}</td><td>{{row.slaDueAtUtc|date:'d MMM, h:mm a':'+0530'}}</td><td><button type="button" class="jg-action-secondary compact" [attr.aria-pressed]="selectedId()===row.id" (click)="select(row)">{{i18n.label('View details')}}</button></td></tr>}
     @empty{<tr><td colspan="4">{{i18n.label('No matching support cases.')}}</td></tr>}
    </tbody></table></div>
    <div class="support-pager"><button type="button" class="jg-action-secondary compact" [disabled]="currentPage()<=1" (click)="move(-1)">{{i18n.label('Previous page')}}</button><span aria-live="polite">{{i18n.t('admin.page',{page:currentPage(),total:pages()})}}</span><button type="button" class="jg-action-secondary compact" [disabled]="currentPage()>=pages()" (click)="move(1)">{{i18n.label('Next page')}}</button></div>
   </section>
   @if(selected();as row){<section class="jg-panel support-detail" [attr.aria-label]="i18n.label('Case details')"><header class="jg-actions"><div><h2>{{row.subject}}</h2><p class="jg-copy ref">{{row.id}}</p></div><button class="jg-action-secondary" type="button" (click)="selectedId.set('')">{{i18n.t('common.close')}}</button></header>
    <dl class="support-grid"><div><dt>{{i18n.t('common.status')}}</dt><dd>{{i18n.status(row.status)}}</dd></div><div><dt>{{i18n.t('common.category')}}</dt><dd>{{i18n.status(row.category)}}</dd></div><div><dt>{{i18n.label('Service deadline (IST)')}}</dt><dd>{{row.slaDueAtUtc|date:'d MMM yyyy, h:mm a':'+0530'}}</dd></div><div><dt>{{i18n.t('common.assignment')}}</dt><dd>{{assignment(row)}}</dd></div>@if(row.assignedStaffUserId){<div><dt>{{i18n.label('Assigned staff reference')}}</dt><dd>{{row.assignedStaffUserId}}</dd></div>}@if(row.linkedDealId){<div><dt>{{i18n.label('Linked deal reference')}}</dt><dd>{{row.linkedDealId}}</dd></div>}</dl>
    @if(isPastDue(row)){<p class="deadline-warning" role="status">{{i18n.label('This active case is past its recorded service deadline.')}}</p>}
    <div class="jg-actions"><a class="jg-action-secondary" routerLink="/audit" [queryParams]="{resource:row.id}">{{i18n.label('Review recent record audit')}}</a></div>
    @if(detail.loading()){<p role="status">{{i18n.t('common.loading')}}</p>}
    @else if(detail.error()){<p class="jg-state-error" role="alert">{{i18n.label(detail.error())}}</p><button type="button" class="jg-action-secondary" (click)="select(row)">{{i18n.t('common.retry')}}</button>}
    @if(verifiedDetail();as d){<section class="jg-panel"><h3>{{i18n.label('Issue description')}}</h3><p class="case-text">{{d.description}}</p>@if(d.resolutionNotes){<h3>{{i18n.label('Resolution notes')}}</h3><p class="case-text">{{d.resolutionNotes}}</p>}</section><jg-management-actions area="support" [record]="d" (refreshed)="reloadSelected(row)"/>}
    <p class="jg-copy">{{i18n.label('The recorded description and resolution are shown for the selected case. Conversation and revision history are not supplied.')}}</p>
   </section>}
  }
 </div>`,
 styles:[`
 .support-workspace .support-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.support-stat{border:1px solid #dce7de;background:var(--jg-surface,#fffef9);border-radius:18px;text-align:left;padding:14px 16px;display:grid;gap:6px;cursor:pointer;color:#173b32;min-width:0;font:inherit}.support-stat[aria-pressed=true]{border-color:#17684e;background:#eaf4ed}.support-stat strong{font-size:25px;font-weight:750;line-height:1}.support-stat span{font-size:13px;overflow-wrap:anywhere}.support-filters{display:grid;grid-template-columns:minmax(180px,2fr) repeat(4,minmax(110px,1fr)) auto;gap:12px;align-items:end}.support-table,.support-detail{min-width:0}.support-table h2,.support-detail h2{margin:0;font-size:1.2rem;overflow-wrap:anywhere}.table-scroll{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:14px}thead{background:#edf4ed;color:#365c50;text-align:left}th,td{padding:11px 13px;border-bottom:1px solid #e2eae2;vertical-align:middle}td:first-child{min-width:180px;max-width:420px;overflow-wrap:anywhere}td small{display:block;margin-top:4px;color:#647771}tr.selected{background:#f0f7ef}.case-status{display:inline-block;padding:5px 9px;background:#e8f2ea;color:#315e50;border:1px solid #dbe8db;border-radius:99px;font-size:12px}.case-status.overdue,.deadline-warning{background:#fff0dd;border-color:#f0d4ac;color:#815218}.attention{color:#815218!important}.compact{min-height:36px;padding:6px 12px;border-radius:10px;font-size:13px;white-space:nowrap}.support-pager{display:flex;align-items:center;justify-content:flex-end;gap:12px;margin-top:15px;font-size:13px}.support-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;min-width:0}.support-grid>div{padding:8px 0;border-bottom:1px solid #e2eae2;min-width:0}.support-grid dt{font-size:12px;color:#647771}.support-grid dd{margin:6px 0 0;overflow-wrap:anywhere;font-weight:600}.ref,.case-text{overflow-wrap:anywhere}.case-text{white-space:pre-wrap}.deadline-warning{padding:10px;border:1px solid;border-radius:10px;font-size:13px}
 @media(max-width:1150px){.support-filters{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:640px){.support-filters{grid-template-columns:1fr}.support-metrics{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.support-stat{padding:10px 8px}.support-stat span{font-size:11px}.support-stat strong{font-size:21px}.support-pager{justify-content:space-between}.support-table{padding:12px}th,td{padding:9px}.support-grid{grid-template-columns:minmax(0,1fr)}}
 `]
})
export class SupportQueuePage implements OnInit{
 readonly i18n=inject(LocaleService);readonly specialist=inject(ActivatedRoute).snapshot.data['specialist']===true;
 private readonly api=inject(JioGharApiClient);private readonly auth=inject(AuthStateService);
 readonly read=new ScopedRead<SupportCase[]|null>(); readonly detail=new ScopedRead<SupportCaseDetail|null>();readonly statuses=supportStatuses;readonly categories=supportCategories;
 readonly now=signal(Date.now());readonly selectedId=signal('');readonly page=signal(1);
 readonly metric=signal<'all'|'active'|'overdue'>('all');
 readonly filters=signal<SupportFilters>({search:'',status:'',category:'',assignment:'all',deadline:'',sort:'deadline'});
 readonly cases=computed(()=>{const rows=this.read.data()??[];return this.specialist?rows.filter(specialistEnquiry):rows;});
 readonly activeCount=computed(()=>this.cases().filter(activeSupportCase).length);
 readonly overdueCount=computed(()=>this.cases().filter(row=>supportPastDue(row,this.now())).length);
 readonly filtered=computed(()=>filterSupportCases(this.metric()==='active'?this.cases().filter(activeSupportCase):this.cases(),this.filters(),this.auth.user()?.id,this.now()));
 readonly pages=computed(()=>Math.max(1,Math.ceil(this.filtered().length/12)));
 readonly currentPage=computed(()=>Math.min(this.page(),this.pages()));
 readonly visible=computed(()=>this.filtered().slice((this.currentPage()-1)*12,this.currentPage()*12));
 readonly selected=computed(()=>this.cases().find(row=>row.id===this.selectedId())??null); readonly verifiedDetail=computed(()=>{const d=this.detail.data(),r=this.selected();return d&&r&&d.id===r.id&&d.status===r.status&&d.assignedStaffUserId===r.assignedStaffUserId&&Date.parse(d.slaDueAtUtc)===Date.parse(r.slaDueAtUtc)?d:null;});
 readonly readbackNotice=computed(()=>this.selectedId()&&this.read.data()&&!this.selected()?'Selected case is no longer in the returned queue. Refresh before retrying.':'');
 ngOnInit(){this.load();}
 load(){this.fetch();const id=this.selectedId();if(id)this.fetchDetail(id);}
 private fetch(){this.now.set(Date.now());this.read.load(()=>this.api.supportQueue().pipe(map(raw=>supportCases(raw))),['Administrator','OperationsManager'],Array.isArray);}
 reloadSelected(row:SupportCase){if(this.selectedId()!==row.id)return;this.fetch();this.fetchDetail(row.id);}
 select(row:SupportCase){if(!this.cases().some(x=>x.id===row.id))return;this.selectedId.set(row.id);this.fetchDetail(row.id);} private fetchDetail(id:string){this.detail.load(()=>this.api.supportTicketDetail(id).pipe(map(raw=>supportCaseDetail(raw,id))),['Administrator','OperationsManager'],d=>!!d);}
 value(e:Event):string{return(e.target as HTMLInputElement).value;}
 filter(key:'search'|'status'|'category'|'assignment',value:string){if(key==='status'){this.metric.set('all');this.filters.update(f=>({...f,status:value,deadline:''}));}else this.filters.update(f=>({...f,[key]:value}));this.page.set(1);}
 sort(value:string){if(value==='deadline'||value==='latestDeadline'||value==='subject'){this.filters.update(f=>({...f,sort:value as SupportSort}));this.page.set(1);}}
 setMetric(value:'all'|'active'|'overdue'){this.metric.set(value);this.filters.update(f=>({...f,status:'',deadline:value==='overdue'?'overdue':''}));this.page.set(1);}
 reset(){this.metric.set('all');this.filters.set({search:'',status:'',category:'',assignment:'all',deadline:'',sort:'deadline'});this.page.set(1);}
 move(delta:number){this.page.set(Math.max(1,Math.min(this.pages(),this.currentPage()+delta)));}
 isPastDue(row:SupportCase){return supportPastDue(row,this.now());}
 assignment(row:SupportCase){return this.i18n.label(row.assignedStaffUserId?(row.assignedStaffUserId===this.auth.user()?.id?'Assigned to me':'Assigned'):'Unassigned');}
}
