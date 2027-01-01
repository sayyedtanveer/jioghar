import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import {Component,DestroyRef,inject,input,signal,OnInit,output} from '@angular/core';
import {DatePipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {switchMap,of,Observable} from 'rxjs';
import {AuthStateService} from 'auth';
import {JioGharApiClient} from 'api-client';
import {VisitDto,VisitSlotDto,CreatedRecordDto} from 'models';
export function futureSlots(rows:VisitSlotDto[]):VisitSlotDto[]{return Array.isArray(rows)?rows.filter(x=>!!x&&Date.parse(x.slotStartUtc)>Date.now()&&Date.parse(x.slotEndUtc)>Date.parse(x.slotStartUtc)):[];}
@Component({selector:'jg-visit-actions',standalone:true,imports:[DatePipe,RouterLink],template:`
<section class="jg-panel"><h2>{{visit()?'Manage your visit':'Plan a visit'}}</h2><p class="jg-copy">Select a server-returned time in IST. A requested visit is not confirmed until the service team confirms it.</p>
@if(loading()){<p role="status">Checking availability...</p>}@else{@if(slots().length){<label class="jg-field">Available time<select [disabled]="busy()||locked()" (change)="selected.set(+$any($event.target).value)" [value]="selected()"><option value="-1">Choose a slot</option>@for(s of slots();track s.slotStartUtc;let i=$index){<option [value]="i">{{s.slotStartUtc|date:'EEE, d MMM, h:mm a':'+0530'}} - {{s.slotEndUtc|date:'h:mm a':'+0530'}} IST</option>}</select></label>}@else{<p>No available times returned. Check again later.</p>}<button class="jg-action-secondary" [disabled]="busy()||locked()" (click)="load()">Refresh availability</button>}
@if(error()){<p role="alert" class="jg-state-error">{{i18n.label(error())}}</p>}@if(message()){<p role="status" class="jg-state-success">{{message()}}</p>}
@if(!locked()){<div class="jg-actions"><button class="jg-action" [disabled]="busy()||selected()<0||!slots()[selected()]||(!visit()&&!propertyId())" (click)="send(false)">{{busy()?'Working...':visit()?'Confirm new visit time':'Request selected visit'}}</button>@if(visit()){<button class="jg-action-secondary" [disabled]="busy()" (click)="cancelOpen.set(!cancelOpen())">Cancel visit</button>}</div>}
@if(cancelOpen()&&!locked()){<label class="jg-field">Cancellation reason (optional)<input maxlength="300" [value]="reason()" (input)="reason.set($any($event.target).value)"/></label><button class="jg-action" [disabled]="busy()" (click)="send(true)">Confirm cancellation</button>}
@if(locked()){<a routerLink="/visits" class="jg-action-secondary">Check my visits</a>}
</section>`})
export class VisitActionsComponent implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 readonly listingId=input.required<string>();readonly propertyId=input<string|undefined>();readonly visit=input<VisitDto|null>(null);readonly changed=output<void>();
 private api=inject(JioGharApiClient);private auth=inject(AuthStateService);private destroy=inject(DestroyRef);
 readonly slots=signal<VisitSlotDto[]>([]);readonly selected=signal(-1);readonly loading=signal(false);readonly busy=signal(false);readonly locked=signal(false);readonly message=signal('');readonly error=signal('');readonly cancelOpen=signal(false);readonly reason=signal('');
 ngOnInit(){this.load();}
 load(){if(this.busy()||this.locked())return;this.loading.set(true);this.error.set('');this.selected.set(-1);this.slots.set([]);this.api.visitSlots(this.listingId()).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{this.slots.set(futureSlots(r));this.loading.set(false);},error:()=>{this.loading.set(false);this.error.set('Availability could not be retrieved. Refresh to try again.');}});}
 send(cancel:boolean){const v=this.visit(),slot=this.slots()[this.selected()],id=this.listingId(),propertyId=this.propertyId(),generation=this.auth.sessionGeneration(),account=this.auth.user()?.id;if(!account||this.busy()||this.locked()||(!cancel&&(!slot||!futureSlots([slot]).length))||(cancel&&!v)||(!v&&!propertyId))return;this.busy.set(true);this.error.set('');this.message.set('');
 const normalized=slot?{slotStartUtc:new Date(slot.slotStartUtc).toISOString(),slotEndUtc:new Date(slot.slotEndUtc).toISOString()}:slot;
 const request:Observable<void|CreatedRecordDto>=v?(cancel?this.api.cancelVisit(v.id,this.reason().trim()):this.api.rescheduleVisit(v.id,normalized)):this.api.requestVisit({...normalized,listingId:id,propertyId:propertyId!});
 request.pipe(switchMap(r=>this.auth.sessionGeneration()===generation?this.api.myVisits().pipe(switchMap(rows=>of(rows.find(x=>x.id===(v?.id||r?.id)&&x.listingId===id)??null))):of(null)),takeUntilDestroyed(this.destroy)).subscribe({next:r=>{if(generation!==this.auth.sessionGeneration())return;this.busy.set(false);this.locked.set(true);if(r&&(cancel?r.status==='Cancelled':Date.parse(r.slotStartUtc)===Date.parse(slot.slotStartUtc)&&Date.parse(r.slotEndUtc)===Date.parse(slot.slotEndUtc))){this.message.set('Server recorded visit: '+r.status+'.');this.changed.emit();}else this.error.set('Request could not be verified. Check My visits before making another request.');},error:e=>{if(generation!==this.auth.sessionGeneration())return;this.busy.set(false);this.locked.set(e?.status!==409);this.error.set(e?.status===409?'Slot conflict. Refresh availability and select another time.':'Request not confirmed. Check My visits before retrying.');if(e?.status===409){this.slots.set([]);this.selected.set(-1);}}});}
}
