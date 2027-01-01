import {ManagementActionsComponent} from './management-actions';
import {Component,OnInit,computed,inject,signal} from '@angular/core';
import {CurrencyPipe,DatePipe} from '@angular/common';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {map,Observable} from 'rxjs';
import {JioGharApiClient} from 'api-client';
import {StaffUserDetailDto} from 'models';
import {AuthStateService} from 'auth';
import {LocaleService} from 'utilities';
import {ScopedRead} from './scoped-read';
import {AdminMode,AdminRow,Cell,CustomerSummary,adminRows,validCustomerSummary,filterAdminRows,launchWorkspaces,acquisitionStatuses,acquisitionDetail,AcquisitionMode,adminPageSize,adminServerPage} from './admin-launch-data';

@Component({standalone:true,imports:[CurrencyPipe,DatePipe,RouterLink,ManagementActionsComponent],template:`
<div class="jg-page admin-workspace launch-workspace">
 <header class="admin-hero"><div><h1>{{i18n.label(config.label)}}</h1><p>{{i18n.label(config.description)}}</p></div><button type="button" class="jg-action-secondary" [disabled]="read.loading()" (click)="reload()">{{i18n.t('common.refresh')}}</button></header>
 <jg-management-actions [area]="mode" (refreshed)="reload()"/>
 @if(read.loading()){<div class="jg-skeleton" role="status" [attr.aria-label]="i18n.t('common.loading')"></div>}
 @else if(read.error()){<section class="jg-state-error" role="alert">{{i18n.label(read.error())}} <button type="button" class="jg-action-secondary" (click)="reload()">{{i18n.t('common.retry')}}</button></section>}
 @else if(read.active()&&read.data()){
 <section class="jg-panel launch-toolbar" [attr.aria-label]="i18n.label('Filter current results')">
  <label class="jg-field">{{i18n.label(serverPaged && !serverAccounts ? 'Search this page' : 'Search records')}}<input type="search" [value]="query()" (input)="setQuery($event)" [placeholder]="i18n.label(serverPaged && !serverAccounts ? 'Search this page' : 'Search records')"/></label>
  <label class="jg-field">{{i18n.label(mode === 'costs' ? 'Status on this page' : 'Status')}}<select [value]="status()" (change)="setStatus($event)"><option value="">{{i18n.label('All statuses')}}</option>@for(s of statuses();track s){<option [value]="s">{{i18n.status(s)}}</option>}</select></label>
  <label class="jg-field">{{i18n.label('Sort by')}}<select [value]="sort()" (change)="setSort($event)"><option value="recent">{{i18n.label('Server order')}}</option><option value="title">{{i18n.label('Name / reference')}}</option><option value="status">{{i18n.label('Status')}}</option></select></label>
  @if(serverAccounts){<button class="jg-action-secondary" type="button" (click)="applyAccountFilters()">{{i18n.label('Search all accounts')}}</button>} </section>
 <section class="jg-panel table-panel">
  <header class="jg-actions"><h2>{{i18n.label('Records')}}</h2><span class="jg-copy">@if(serverPaged){ {{i18n.t('admin.recordCount',{shown:visible().length,total:accountTotal()})}} }@else{ {{i18n.t('admin.recordCount',{shown:filtered().length,total:read.data()!.length})}} }</span></header>
  <div class="table-scroll"><table><thead><tr><th scope="col">{{i18n.label('Name / reference')}}</th><th scope="col">{{i18n.label('Status')}}</th><th scope="col">{{i18n.label('Details')}}</th></tr></thead><tbody>
   @for(row of visible();track row.id){<tr [class.selected]="selectedId()===row.id"><td><strong>{{row.title}}</strong>@if(row.subtitle){<small>{{row.subtitle}}</small>}</td><td><span class="record-status">{{i18n.status(row.status)}}</span></td><td><button class="jg-action-secondary compact" type="button" (click)="select(row)" [attr.aria-pressed]="selectedId()===row.id">{{i18n.label('View details')}}</button></td></tr>}
   @empty{<tr><td colspan="3">{{i18n.label('No matching records.')}}</td></tr>}
  </tbody></table></div>
  <div class="pager"><button class="jg-action-secondary compact" type="button" [disabled]="page()<=1" (click)="movePage(-1)">{{i18n.label('Previous page')}}</button><span aria-live="polite">{{i18n.t('admin.page',{page:page(),total:pages()})}}</span><button class="jg-action-secondary compact" type="button" [disabled]="page()>=pages()" (click)="movePage(1)">{{i18n.label('Next page')}}</button></div>
 </section>
 @if(selected();as row){<section class="jg-panel detail-panel" [attr.aria-label]="i18n.label('Record details')"><header class="jg-actions"><div><h2>{{row.title}}</h2><p class="jg-copy trace">{{row.id}}</p></div><button type="button" class="jg-action-secondary" (click)="selectedId.set('')">{{i18n.t('common.close')}}</button></header>
  <dl class="record-grid">@for(c of displayCells(row);track c.label){<div><dt>{{i18n.label(c.label)}}</dt><dd>
    @if(c.value===null){ {{i18n.t('common.unavailable')}} }
    @else if(c.kind==='money'){ {{asNumber(c.value)/100 | currency:'INR':'symbol':'1.2-2'}} }
    @else if(c.kind==='date'&&validDate(c.value)){ {{asString(c.value)|date:'d MMM yyyy, h:mm a':'+0530'}} IST }
    @else if(c.kind==='status'){ {{i18n.status(c.value)}} }
    @else if(c.kind==='boolean'){ {{i18n.label(c.value===true?'Yes':'No')}} }
    @else{ {{c.value}} }
  </dd></div>}</dl>
  @if(mode==='customers'||mode==='owners'){
   @if(summary.loading()){<p role="status">{{i18n.t('common.loading')}}</p>}
   @else if(summary.error()){<p role="alert" class="jg-state-error">{{i18n.label(summary.error())}} <button class="jg-action-secondary" type="button" (click)="select(row)">{{i18n.t('common.retry')}}</button></p>}
   @else {@if(summary.data();as s){<h3>{{i18n.label('Customer activity')}}</h3><p class="jg-copy">{{i18n.label('Missing acquisition schema may be reported as zero by the service.')}}</p><dl class="record-grid"><div><dt>{{i18n.label('Owned listings')}}</dt><dd>{{s.ownedListingsCount}}</dd></div><div><dt>{{i18n.label('Owner intakes')}}</dt><dd>{{s.ownerIntakesCount}}</dd></div><div><dt>{{i18n.label('Sourcing cases')}}</dt><dd>{{s.sourcingCasesCount}}</dd></div><div><dt>{{i18n.label('Deals')}}</dt><dd>{{s.dealsCount}}</dd></div></dl>}}
  }
   @if(acquisitionMode){
   @if(acquisitionRead.loading()){<p role="status">{{i18n.t('common.loading')}}</p>}
   @else if(acquisitionRead.error()){<p role="alert" class="jg-state-error">{{i18n.label(acquisitionRead.error())}} <button type="button" class="jg-action-secondary" (click)="retryRecord(row)">{{i18n.t('common.retry')}}</button></p>}
  }
  @if(mode==='inventory'){<a class="jg-action-secondary" routerLink="/media-review/public">{{i18n.label('Published media QA')}}</a>}
  <div class="jg-actions">
   @if((mode==='customers'||mode==='owners')&&auth.hasAnyRole(['Administrator'])){<a class="jg-action-secondary" routerLink="/admin/users" [queryParams]="{account:row.id}">{{i18n.label('Review account access')}}</a>}
   @if(auth.hasAnyRole(['Administrator','OperationsManager','LegalReviewer'])){<a class="jg-action-secondary" routerLink="/audit" [queryParams]="{resource:row.id}">{{i18n.label('Review recent record audit')}}</a>}
   @if(mode==='refunds'&&auth.hasAnyRole(['Administrator','OperationsManager','FinanceUser'])){<a class="jg-action-secondary" routerLink="/finance/refunds">{{i18n.label('Payment dispute and refund review')}}</a>}
  </div>
  @if(mode==='customers'||mode==='owners'){@if(accountDetail.loading()){<p role="status">Loading editable account details.</p>}@else if(accountDetail.error()){<p role="alert" class="jg-state-error">{{accountDetail.error()}}</p><button class="jg-action-secondary" type="button" (click)="select(row)">Retry account detail</button>}}<jg-management-actions [area]="mode" [record]="actionRecord(row)" (refreshed)="refreshRecord(row)"/>
 </section>}
 }
</div>`,styles:[`
.launch-workspace .launch-toolbar{display:grid;grid-template-columns:minmax(180px,2fr) minmax(130px,1fr) minmax(130px,1fr);gap:12px;align-items:end}
.table-panel,.detail-panel{min-width:0}.table-panel h2,.detail-panel h2{margin:0;font-size:1.2rem}.table-scroll{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:14px}thead{text-align:left;background:#edf4ed;color:#365c50}th,td{padding:11px 13px;border-bottom:1px solid #e2eae2;vertical-align:middle}td:first-child{min-width:160px;max-width:460px;overflow-wrap:anywhere}td small{display:block;margin-top:4px;color:#647771}tr.selected{background:#f0f7ef}.record-status{display:inline-block;padding:5px 9px;background:#e8f2ea;color:#315e50;border:1px solid #dbe8db;border-radius:99px;font-size:12px;white-space:normal}.compact{min-height:36px;padding:6px 12px;border-radius:10px;font-size:13px;white-space:nowrap}.pager{display:flex;align-items:center;justify-content:flex-end;gap:12px;margin-top:15px;font-size:13px;color:#52666b}.record-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:12px;margin:14px 0}.record-grid div{border-bottom:1px solid #e2eae2;padding:8px 0;min-width:0}.record-grid dt{font-size:12px;color:#52666b;margin-bottom:4px}.record-grid dd{margin:0;color:#142d35;font-weight:600;overflow-wrap:anywhere}.trace{overflow-wrap:anywhere}
@media(max-width:640px){.launch-workspace .launch-toolbar{grid-template-columns:1fr}.pager{justify-content:space-between}.table-panel{padding:12px}th,td{padding:9px}.record-status{font-size:11px}}
`]})
export class AdminLaunchPage implements OnInit{
 readonly i18n=inject(LocaleService);readonly auth=inject(AuthStateService);private readonly api=inject(JioGharApiClient);private readonly route=inject(ActivatedRoute);
 readonly mode=this.route.snapshot.data['mode'] as AdminMode;readonly config=launchWorkspaces[this.mode];readonly serverAccounts=this.mode==='customers'||this.mode==='owners';readonly accountTotal=signal(0);private readonly appliedSearch=signal('');private readonly appliedStatus=signal('');private accountRequest=0;
 readonly acquisitionMode: AcquisitionMode | null = this.mode === 'intakes' || this.mode === 'sourcing' ? this.mode : null;
 readonly serverPaged = this.serverAccounts || this.acquisitionMode !== null || this.mode === 'costs';
 readonly acquisitionRead = new ScopedRead<AdminRow | null>();
 readonly read=new ScopedRead<AdminRow[]|null>();readonly summary=new ScopedRead<CustomerSummary|null>();readonly accountDetail=new ScopedRead<StaffUserDetailDto>();
 readonly query=signal('');readonly status=signal('');readonly sort=signal<'title'|'status'|'recent'>('recent');readonly page=signal(1);readonly selectedId=signal('');
 readonly statuses=computed(()=>this.serverAccounts?['Active','Restricted','Deleted']:this.acquisitionMode?acquisitionStatuses[this.acquisitionMode]:this.mode==='costs'?['Recorded','Approved','Corrected','Withdrawn']:[...new Set((this.read.data()??[]).map(r=>r.status))].sort());
 readonly filtered=computed(()=>filterAdminRows(this.read.data()??[],this.serverAccounts?'':this.query(),this.serverAccounts||this.acquisitionMode?'':this.status(),this.sort()));
 readonly pages=computed(()=>Math.max(1,Math.ceil((this.serverPaged?this.accountTotal():this.filtered().length)/adminPageSize)));
 readonly visible=computed(()=>this.serverPaged?this.filtered():this.filtered().slice((this.page()-1)*adminPageSize,this.page()*adminPageSize));
 readonly selected=computed(()=>{const id=this.selectedId(),detail=this.acquisitionRead.data();return this.read.data()?.find(r=>r.id===id)??(this.acquisitionMode&&detail?.id===id?detail:null);});
 ngOnInit(){this.reload();}
 private load():Observable<unknown>{switch(this.mode){
  case 'customers':case 'owners':return this.api.staffUsers();
  case 'inventory':return this.api.searchPublishedListings();
  case 'intakes':return this.api.adminOwnerIntakes();
  case 'sourcing':return this.api.adminSourcingCases();
  case 'campaigns':return this.api.adminOutreachCampaigns();
  case 'referrals':return this.api.adminReferrals();
  case 'promos':return this.api.adminPromotions();
  case 'refunds':return this.api.adminRefunds();
  case 'documents':return this.api.documentReviewQueue();
  case 'costs':return this.api.adminOperatingCosts();
 }}
 reload(preserveSelection=false){if(!preserveSelection)this.selectedId.set('');if(this.serverPaged){if(this.acquisitionMode&&!preserveSelection)this.page.set(1);this.loadServerPage(preserveSelection);return;}if(!preserveSelection){this.page.set(1);this.status.set('');}this.read.load(()=>this.load().pipe(map(raw=>adminRows(this.mode,Array.isArray(raw)?raw:(raw&&typeof raw==='object'&&'items' in raw?raw.items:raw)))),this.config.roles,v=>Array.isArray(v));}
 applyAccountFilters(){this.appliedSearch.set(this.query().trim());this.appliedStatus.set(this.status());this.page.set(1);this.loadServerPage();}
 movePage(delta:number){this.page.update(p=>Math.max(1,Math.min(this.pages(),p+delta)));this.selectedId.set('');if(this.serverPaged)this.loadServerPage();}
 private loadServerPage(preserveSelection=false): void {
  const page = this.page(), request = ++this.accountRequest;
  const user = this.auth.user()?.id, generation = this.auth.sessionGeneration();
  const params = {page, pageSize: adminPageSize, status: this.appliedStatus()};
  if(!preserveSelection)this.selectedId.set('');
  this.read.load(() => {
    const source = this.acquisitionMode === 'intakes' ? this.api.adminOwnerIntakes(params)
      : this.acquisitionMode === 'sourcing' ? this.api.adminSourcingCases(params)
      : this.mode === 'costs' ? this.api.adminOperatingCosts({page, pageSize:adminPageSize})
      : this.api.staffUsersPage({...params, ...(this.mode === 'owners' ? {role:'Owner'} : {userKind:'CustomerOwner'}), search:this.appliedSearch()});
    return source.pipe(map(data => {
      const envelope = adminServerPage(this.mode, data, page,this.acquisitionMode?params.status:'');
      if (!envelope) return null;
      if (request === this.accountRequest && user === this.auth.user()?.id && generation === this.auth.sessionGeneration()) {
        this.accountTotal.set(envelope.total);
      }
      return envelope.rows;
    }));
  }, this.config.roles, Array.isArray);
 }

 select(row:AdminRow){if(!this.read.active()||!this.read.data()?.some(r=>r.id===row.id))return;this.selectedId.set(row.id);this.loadRecordDetail(row.id);}
 refreshRecord(row:AdminRow){if(this.selectedId()!==row.id)return;this.reload(true);this.loadRecordDetail(row.id);}
 private loadRecordDetail(id:string){
  const mode=this.acquisitionMode;
  if(mode){this.acquisitionRead.load(()=>(mode==='intakes'?this.api.adminOwnerIntakeDetail(id):this.api.adminSourcingCaseDetail(id)).pipe(map(raw=>acquisitionDetail(mode,raw,id))),this.config.roles,detail=>detail!==null);return;}
  if(this.serverAccounts){this.accountDetail.load(()=>this.api.staffUserDetail(id),this.config.roles,d=>d?.id===id&&typeof d.fullName==='string'&&typeof d.preferredLanguage==='string');this.summary.load(()=>this.api.adminCustomerSummary(id).pipe(map(r=>validCustomerSummary(r,id)?r:null)),this.config.roles,v=>v!==null);}
 }
 retryRecord(row:AdminRow){if(this.selectedId()===row.id)this.loadRecordDetail(row.id);}
 displayCells(row:AdminRow):Cell[]{const detail=this.acquisitionRead.data();return this.acquisitionMode&&detail?.id===row.id?[{label:'Status',value:detail.status,kind:'status'},...detail.cells]:row.cells;}
 event(e:Event){return(e.target as HTMLInputElement).value;}
 setQuery(e:Event){this.query.set(this.event(e));if(!this.serverPaged)this.page.set(1);}
 setStatus(e: Event): void {
  const status = this.event(e);
  this.status.set(status);
  if (this.acquisitionMode) {
    this.appliedStatus.set(status);
    this.page.set(1);
    this.loadServerPage();
  } else if (!this.serverPaged) {
    this.page.set(1);
  }
 }
 setSort(e:Event){const v=this.event(e);if(v==='title'||v==='status'||v==='recent'){this.sort.set(v);if(!this.serverPaged)this.page.set(1);}}
 actionRecord(row:AdminRow){if(this.mode==='customers'||this.mode==='owners'){const detail=this.accountDetail.data();return detail?.id===row.id?detail:null;}if(this.acquisitionMode){const detail=this.acquisitionRead.data();return detail?.id===row.id?{...detail,...detail.editor}:null;}return {...row,...row.editor};}
 asNumber(v:Cell['value']){return typeof v==='number'?v:0;}
 asString(v:Cell['value']){return typeof v==='string'?v:'';}
 validDate(v:Cell['value']){return typeof v==='string'&&Number.isFinite(Date.parse(v));}
}

