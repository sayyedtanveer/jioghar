import {ManagementActionsComponent} from './management-actions';
import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { DatePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ScopedRead } from './scoped-read';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import {switchMap} from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JioGharApiClient } from 'api-client';
import { AuthStateService } from 'auth';
import { LeadQueueItem, LeadActivityDto, EligibleStaffDto } from 'models';
import { JgStatusPillComponent } from 'ui';

type AssignmentFilter = 'all' | 'mine' | 'unassigned';

@Component({
  standalone: true,
  imports:[ManagementActionsComponent,DatePipe,JgStatusPillComponent],
  template: `
    <div class="jg-page">
      <header class="jg-heading-row">
        <div><h1>{{i18n.t('staff.leads')}}</h1><p class="jg-copy">{{i18n.label('Review incoming enquiries, assignments and service deadlines.')}}</p></div>
        <button class="jg-action-secondary" [disabled]="loading()" (click)="load()">{{i18n.t('common.refresh')}}</button>
      </header>
      @if(!loading()&&!error()&&queueRows().length){<div class="jg-grid-responsive"><button class="queue-metric" [attr.aria-pressed]="assignment()==='all'" (click)="selectAssignment('all')"><small>{{i18n.label('Returned leads')}}</small><strong>{{queueRows().length}}</strong></button><button class="queue-metric" [attr.aria-pressed]="assignment()==='mine'" (click)="selectAssignment('mine')"><small>{{i18n.t('common.assignedMe')}}</small><strong>{{mineCount()}}</strong></button><button class="queue-metric" [attr.aria-pressed]="assignment()==='unassigned'" (click)="selectAssignment('unassigned')"><small>{{i18n.t('common.unassigned')}}</small><strong>{{unassignedCount()}}</strong></button></div>}
      <div class="queue-layout" [class.with-selection]="!!selected()">
      <section class="jg-panel">
        <div class="jg-fields">
          <label class="jg-field">{{i18n.label('Search by status, lead or listing reference')}}
            <input [placeholder]="i18n.label('Search queue')" [value]="filter()" (input)="updateFilter($event)"/>
          </label>
          <label class="jg-field">{{i18n.label('Assignment')}}
            <select [value]="assignment()" (change)="updateAssignment($event)">
              <option value="all">{{i18n.label('All leads')}}</option>
              <option value="mine">{{i18n.t('common.assignedMe')}}</option>
              <option value="unassigned">{{i18n.t('common.unassigned')}}</option>
            </select>
          </label>
          <label class="jg-field">{{i18n.t('common.status')}}<select [value]="status()" (change)="updateStatus($event)"><option value="">{{i18n.label('All statuses')}}</option>@for(x of statuses;track x){<option [value]="x">{{i18n.status(x)}}</option>}</select></label>
          <label class="jg-field">{{i18n.label('Sort by')}}<select [value]="sort()" (change)="updateSort($event)"><option value="deadline">{{i18n.label('Earliest deadline')}}</option><option value="latestDeadline">{{i18n.label('Latest deadline')}}</option></select></label>
        </div>
        <p class="jg-copy">{{i18n.label('Filters and pages apply to the returned queue of up to 50 leads.')}}</p>
        @if (loading()) {
          <div class="jg-skeleton" role="status" [attr.aria-label]="i18n.t('common.loading')"></div>
        } @else if (error()) {
          <div class="jg-state-error" role="alert">{{i18n.label(error())}} <button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button></div>
        } @else if (!visible().length) {
          <div class="jg-empty"><p>{{i18n.label(filter().trim() || assignment() !== 'all' || status() ? 'No leads match these filters.' : 'No leads currently returned.')}}</p>@if(filter().trim()||assignment()!=='all'||status()){<button class="jg-action-secondary" (click)="resetFilters()">{{i18n.t('filters.clear')}}</button>}</div>
        } @else {
          <div class="jg-table-wrap">
            <table class="jg-table">
              <thead><tr><th scope="col">{{i18n.label('Listing')}}</th><th scope="col">{{i18n.t('common.status')}}</th><th scope="col">{{i18n.t('common.assignment')}}</th><th scope="col">{{i18n.label('SLA due (IST)')}}</th><th scope="col">{{i18n.label('Review')}}</th></tr></thead>
              <tbody>
                @for (item of pageRows(); track item.id) {
                  <tr [class.active-row]="selectedId()===item.id">
                    <td [attr.data-label]="i18n.label('Listing')"><span class="ref">{{item.listingId}}</span></td>
                    <td [attr.data-label]="i18n.label('Status')"><jg-status-pill [label]="i18n.status(item.status)"/></td>
                    <td [attr.data-label]="i18n.label('Assignment')">{{i18n.label(assignmentLabel(item))}}</td>
                    <td [attr.data-label]="i18n.label('SLA due (IST)')">{{item.slaDueAtUtc | date:'d MMM yyyy, h:mm a':'+0530'}}</td>
                    <td [attr.data-label]="i18n.label('Review')">
                      <button type="button" class="jg-action-secondary" [attr.aria-expanded]="selectedId() === item.id"
                        [attr.aria-label]="i18n.label('Review lead') + ' ' + item.id" (click)="toggleDetail(item.id)">{{i18n.t('common.details')}}</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <div class="jg-actions"><button type="button" class="jg-action-secondary" [disabled]="currentPage()<=1" (click)="move(-1)">{{i18n.label('Previous page')}}</button><span aria-live="polite">{{i18n.t('admin.page',{page:currentPage(),total:pages()})}}</span><button type="button" class="jg-action-secondary" [disabled]="currentPage()>=pages()" (click)="move(1)">{{i18n.label('Next page')}}</button></div>

        }
      </section>
      @if (selected(); as lead) {
        <section class="jg-panel queue-detail" aria-labelledby="lead-detail-heading">
          <div class="jg-heading-row">
            <h2 id="lead-detail-heading">{{i18n.label('Lead details')}}</h2>
            <button type="button" class="jg-action-secondary" (click)="selectedId.set(null)">{{i18n.t('common.closeDetails')}}</button>
          </div>
          <dl class="jg-key-value">
            <div><dt>{{i18n.label('Reference')}}</dt><dd>{{lead.id}}</dd></div>
            <div><dt>{{i18n.t('staff.listingRef')}}</dt><dd>{{lead.listingId}}</dd></div>
            <div><dt>{{i18n.t('common.status')}}</dt><dd>{{i18n.status(lead.status)}}</dd></div>
            <div><dt>{{i18n.t('common.assignment')}}</dt><dd>{{i18n.label(assignmentLabel(lead))}}</dd></div>
            <div><dt>{{i18n.label('Service deadline')}}</dt><dd>{{lead.slaDueAtUtc | date:'d MMM yyyy, h:mm a':'+0530'}} IST</dd></div>
          </dl>@if(auth.hasAnyRole(['OperationsManager'])||!lead.assignedRmUserId){<h3>{{i18n.label('Assign relationship manager')}}</h3><button class="jg-action-secondary" [disabled]="assignBusy()" (click)="loadStaff()">{{i18n.label('Load eligible managers')}}</button>@if(staff.loading()){<p role="status">{{i18n.label('Loading eligible managers.')}}</p>}@else if(staff.error()){<p role="alert">{{i18n.label(staff.error())}}</p>}@else if(staff.data()){<label class="jg-field">{{i18n.label('Relationship manager')}}<select [value]="assignee()" (change)="assignee.set($any($event.target).value)"><option value="">{{i18n.t('common.select')}}</option>@for(m of eligible();track m.id){<option [value]="m.id">{{m.fullName}} {{m.serviceZoneCode||''}}</option>}</select></label><button type="button" class="jg-action" [disabled]="assignBusy()||!assignee()" (click)="assign(lead)">{{i18n.label('Confirm assignment')}}</button>}@if(assignMessage()){<p role="status">{{i18n.label(assignMessage())}}</p>}}@if(lead.assignedRmUserId===auth.user()?.id||auth.hasAnyRole(['OperationsManager'])){<h3>{{i18n.label('Communication and activity history')}}</h3><jg-management-actions area="leads" [record]="lead" (refreshed)="load()"/><button class="jg-action-secondary" (click)="loadActivities(lead.id)">{{i18n.label('Refresh activities')}}</button>@if(activities.loading()){<p role="status">{{i18n.label('Loading activity history.')}}</p>}@else if(activities.error()){<p role="alert">{{i18n.label(activities.error())}}</p>}@else if(activityLead()===lead.id){@for(a of activities.data()??[];track a.id){<article class="jg-fact-strip"><strong>{{i18n.status(a.activityType)}}</strong><p>{{a.notes}}</p><p>{{a.occurredAtUtc|date:'d MMM yyyy, h:mm a':'+0530'}} IST</p></article>}@empty{<p>{{i18n.label('No activity recorded.')}}</p>}}}
        </section>
      }
      </div>
    </div>
  `,
  styles:[`
  .queue-layout{display:grid;gap:16px;align-items:start;min-width:0}.queue-metric{border:1px solid var(--jg-border-subtle);background:white;border-radius:22px;text-align:left;padding:15px;display:grid;gap:4px;color:var(--jg-text-primary);cursor:pointer}.queue-metric[aria-pressed=true]{border-color:var(--jg-color-primary);background:#eaf2ec}.queue-metric small{color:var(--jg-text-secondary);font-size:13px}.queue-metric strong{font-size:27px;line-height:1.1;color:var(--jg-color-primary)}.active-row{background:#eaf2ec}.ref{font-size:13px;overflow-wrap:anywhere}.queue-detail{min-width:0}
  @media(min-width:1100px){.queue-layout.with-selection{grid-template-columns:minmax(0,1.65fr) minmax(260px,1fr)}.queue-detail{position:sticky;top:82px}}
  `]
})
export class LeadInboxPage implements OnInit {
 readonly i18n=injectLocale(LocaleService);

  private readonly api = inject(JioGharApiClient);
  readonly auth = inject(AuthStateService);
  private route=inject(ActivatedRoute);
  readonly staff=new ScopedRead<EligibleStaffDto[]>();readonly assignee=signal('');readonly assignBusy=signal(false);readonly assignMessage=signal('');
  readonly eligible=computed(()=>(this.staff.data()??[]).filter(r=>r.role==='RelationshipManager'&&(this.auth.hasAnyRole(['OperationsManager'])||r.id===this.auth.user()?.id)));
  loadStaff(){this.assignee.set(this.selected()?.assignedRmUserId??'');this.staff.load(()=>this.api.eligibleStaff('RelationshipManager'),['OperationsManager','RelationshipManager'],Array.isArray);}
  assign(lead:LeadQueueItem){const id=this.assignee(),gen=this.auth.sessionGeneration();if(this.assignBusy()||this.selected()?.id!==lead.id||!this.eligible().some(r=>r.id===id)||(!this.auth.hasAnyRole(['OperationsManager'])&&lead.assignedRmUserId))return;this.assignBusy.set(true);this.assignMessage.set('');this.api.getLeadQueue().pipe(switchMap(rows=>{const latest=rows.find(r=>r.id===lead.id);if(gen!==this.auth.sessionGeneration()||!latest||latest.assignedRmUserId!==lead.assignedRmUserId)throw Error('stale');return this.api.assignLead(lead.id,id);}),switchMap(()=>this.api.getLeadQueue()),takeUntilDestroyed(this.destroy)).subscribe({next:rows=>{this.assignBusy.set(false);if(gen!==this.auth.sessionGeneration())return;this.assignMessage.set(rows.some(r=>r.id===lead.id&&r.assignedRmUserId===id)?'Assignment confirmed by server.':'Assignment outcome uncertain. Refresh before retrying.');this.load();},error:()=>{this.assignBusy.set(false);if(gen!==this.auth.sessionGeneration())return;this.assignMessage.set('Assignment could not be confirmed. Refresh current lead.');this.load();}});}
  readonly activities=new ScopedRead<LeadActivityDto[]>();readonly activityLead=signal<string|null>(null);
  loadActivities(id:string){this.activityLead.set(id);this.activities.load(()=>this.api.leadActivities(id),['RelationshipManager','OperationsManager'],Array.isArray);}
  private readonly destroy = inject(DestroyRef);
  private readonly result = signal<{ account: string; generation:number; items: LeadQueueItem[] } | null>(null);

  readonly loading = signal(false);
  readonly error = signal('');
  readonly filter = signal('');
  readonly assignment = signal<AssignmentFilter>('all');
  readonly selectedId = signal<string | null>(null);
  readonly statuses=['New','Assigned','Qualified','VisitPlanned','OfferRaised','Converted','Lost'];
  readonly status=signal('');readonly sort=signal('deadline');readonly page=signal(1);
  readonly pages=computed(()=>Math.max(1,Math.ceil(this.visible().length/12)));
  readonly currentPage=computed(()=>Math.min(this.page(),this.pages()));
  readonly pageRows=computed(()=>this.visible().slice((this.currentPage()-1)*12,this.currentPage()*12));
  move(delta:number){this.page.set(Math.max(1,Math.min(this.pages(),this.currentPage()+delta)));this.selectedId.set(null);}
  updateStatus(e:Event){this.status.set((e.target as HTMLSelectElement).value);this.page.set(1);this.selectedId.set(null);}
  updateSort(e:Event){this.sort.set((e.target as HTMLSelectElement).value);this.page.set(1);this.selectedId.set(null);}

  readonly queueRows=computed(()=>{const r=this.result();return r&&r.account===this.auth.user()?.id&&r.generation===this.auth.sessionGeneration()&&this.auth.hasAnyRole(['RelationshipManager','OperationsManager'])?r.items:[];});
  readonly mineCount=computed(()=>this.queueRows().filter(l=>l.assignedRmUserId===this.auth.user()?.id).length);
  readonly unassignedCount=computed(()=>this.queueRows().filter(l=>!l.assignedRmUserId).length);
  readonly visible=computed(()=>{const q=this.filter().trim().toLowerCase(),assignment=this.assignment(),account=this.auth.user()?.id;return this.queueRows().filter(lead=>(assignment==='all'||assignment==='mine'&&lead.assignedRmUserId===account||assignment==='unassigned'&&!lead.assignedRmUserId)&&[lead.id,lead.status,lead.listingId].some(v=>v.toLowerCase().includes(q))&&(!this.status()||lead.status===this.status())).sort((a,b)=>(this.sort()==='latestDeadline'?-1:1)*(Date.parse(a.slaDueAtUtc)-Date.parse(b.slaDueAtUtc))||a.id.localeCompare(b.id));});
  selectAssignment(value:AssignmentFilter){this.selectedId.set(null);this.assignment.set(value);this.page.set(1);}
  resetFilters(){this.filter.set('');this.status.set('');this.sort.set('deadline');this.selectAssignment('all');}
  readonly selected = computed(() => this.visible().find(lead => lead.id === this.selectedId()));

  ngOnInit(): void { this.selectedId.set(this.route.snapshot.queryParamMap.get('lead'));this.load(); }

  load(): void {
    const account = this.auth.user()?.id;
    if (!account || this.loading()) return;

    const generation = this.auth.sessionGeneration();
    this.loading.set(true);
    this.error.set('');
    this.result.set(null);
    this.api.getLeadQueue().pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: items => {
        this.loading.set(false);
        if (generation !== this.auth.sessionGeneration()) return;
        if (!items.some(item => item.id === this.selectedId())) this.selectedId.set(null);
        this.result.set({ account, generation, items });const lead=this.selected();if(lead&&(lead.assignedRmUserId===account||this.auth.hasAnyRole(['OperationsManager'])))this.loadActivities(lead.id);
      },
      error: error => {
        this.loading.set(false);
        if (generation !== this.auth.sessionGeneration()) return;
        this.error.set(error.status === 403 ? 'You do not have access to this queue.' : 'Could not load the lead queue. Try again.');
      }
    });
  }

  updateFilter(event: Event): void {
    this.selectedId.set(null);
    this.filter.set((event.target as HTMLInputElement).value);this.page.set(1);
  }

  updateAssignment(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedId.set(null);
    this.assignment.set(value === 'mine' || value === 'unassigned' ? value : 'all');this.page.set(1);
  }

  toggleDetail(id: string): void {
    this.selectedId.update(current => current === id ? null : id);const lead=this.selected();this.assignee.set(lead?.assignedRmUserId??'');this.assignMessage.set('');if(lead&&(lead.assignedRmUserId===this.auth.user()?.id||this.auth.hasAnyRole(['OperationsManager'])))this.loadActivities(lead.id);
  }

  assignmentLabel(lead: LeadQueueItem): string {
    if (!lead.assignedRmUserId) return 'Unassigned';
    return lead.assignedRmUserId === this.auth.user()?.id ? 'Assigned to you' : 'Assigned';
  }
}

