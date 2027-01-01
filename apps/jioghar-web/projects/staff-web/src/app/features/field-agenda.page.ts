import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JioGharApiClient } from 'api-client';
import { AuthStateService } from 'auth';
import { VisitDto } from 'models';
import { JgStatusPillComponent } from 'ui';

@Component({
  standalone: true,
  imports: [DatePipe, RouterLink, JgStatusPillComponent],
  template: `
    <div class="jg-page">
      <header class="jg-heading-row">
        <div><h1>{{i18n.t('staff.fieldAgenda')}}</h1><p class="jg-copy">Review confirmed appointments and recorded visit times.</p></div><div class="jg-actions"><a class="jg-action-secondary" routerLink="/visits/dispatch">Visit calendar and completion</a>
        <button class="jg-action-secondary" [disabled]="loading()" (click)="load()">{{i18n.t('common.refresh')}}</button></div>
      </header>
      @if (loading()) {
        <div class="jg-skeleton" role="status" aria-label="Loading confirmed visits"></div>
      } @else if (error()) {
        <div class="jg-state-error" role="alert">
          {{i18n.label(error())}} <button class="jg-action-secondary" (click)="load()">{{i18n.t('common.retry')}}</button>
        </div>
      } @else if (!visits().length) {
        <div class="jg-empty"><h2>No confirmed visits</h2><p class="jg-copy">Check the visit calendar for the latest assignments.</p><a class="jg-action-secondary" routerLink="/visits/dispatch">Open calendar</a></div>
      } @else {
        <div class="jg-record-list">
          @for (visit of orderedVisits(); track visit.id) {
            <article class="jg-record-row"><div>
              <jg-status-pill [label]="visit.status" />
              <h3>{{ visit.slotStartUtc | date:'EEE, d MMM yyyy':'+0530' }}</h3>
              <p>{{ visit.slotStartUtc | date:'h:mm a':'+0530' }} to
                 {{ visit.slotEndUtc | date:'d MMM, h:mm a':'+0530' }} IST</p>
              <dl class="jg-key-value">
                <div><dt>Visit reference</dt><dd>{{ visit.id }}</dd></div>
                <div><dt>{{i18n.t('staff.listingRef')}}</dt><dd>{{ visit.listingId }}</dd></div>
              </dl></div><a class="jg-action-secondary" routerLink="/visits/dispatch">{{i18n.t('staff.visitCalendar')}}</a>
            </article>
          }
        </div>
      }
    </div>
  `
})
export class FieldAgendaPage implements OnInit {
 readonly i18n=injectLocale(LocaleService);

  private readonly api = inject(JioGharApiClient);
  private readonly auth = inject(AuthStateService);
  private readonly destroy = inject(DestroyRef);
  private readonly result = signal<{ account: string; generation:number; visits: VisitDto[] } | null>(null);
  readonly visits = computed(() => {
    const result = this.result();
    return result && result.account === this.auth.user()?.id && result.generation===this.auth.sessionGeneration() &&
      this.auth.hasAnyRole(['FieldExecutive', 'OperationsManager']) ? result.visits : [];
  });
  readonly orderedVisits=computed(()=>[...this.visits()].sort((a,b)=>a.slotStartUtc.localeCompare(b.slotStartUtc)));
  readonly loading = signal(false);
  readonly error = signal('');

  ngOnInit(): void { this.load(); }

  load(): void {
    const account = this.auth.user()?.id;
    if (!account || this.loading()) return;

    const generation = this.auth.sessionGeneration();
    this.loading.set(true);
    this.error.set('');
    this.result.set(null);
    this.api.fieldAgenda().pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: visits => {
        this.loading.set(false);
        if (generation === this.auth.sessionGeneration()) this.result.set({ account, generation, visits });
      },
      error: error => {
        this.loading.set(false);
        if (generation !== this.auth.sessionGeneration()) return;
        this.error.set(error.status === 403 ? 'You do not have access to this agenda.' :
          'Could not load the field agenda. Try again.');
      }
    });
  }
}

