import {TestBed} from '@angular/core/testing';
import {signal,computed} from '@angular/core';
import {ActivatedRoute,convertToParamMap,provideRouter} from '@angular/router';
import {of,Subject} from 'rxjs';
import {JioGharApiClient} from 'api-client';
import {AuthStateService} from 'auth';
import {VisitDto} from 'models';
import {OwnedRecordPage} from './owned-record.page';
describe('Account-owned records',()=>{
 let account=signal<{id:string}|null>({id:'one'});let source:Subject<VisitDto[]>;
 const visit:VisitDto={id:'own',listingId:'listing',slotStartUtc:'2026-12-30T08:00:00Z',slotEndUtc:'2026-12-30T09:00:00Z',status:'AwaitingOwner'};
 beforeEach(()=>{account.set({id:'one'});source=new Subject();TestBed.configureTestingModule({imports:[OwnedRecordPage],providers:[provideRouter([]),{provide:ActivatedRoute,useValue:{snapshot:{data:{kind:'visit'},paramMap:convertToParamMap({id:'own'})},paramMap:of(convertToParamMap({id:'own'}))}},{provide:AuthStateService,useValue:{user:account,isAuthenticated:computed(()=>!!account())}},{provide:JioGharApiClient,useValue:{myVisits:()=>source}}]});});
 it('reads only from the authorized account list',()=>{const c=TestBed.createComponent(OwnedRecordPage).componentInstance;c.load();source.next([{...visit,id:'different'}]);expect(c.visit()).toBeNull();});
 it('discards a delayed response after account changes',()=>{const c=TestBed.createComponent(OwnedRecordPage).componentInstance;c.load();account.set({id:'two'});source.next([visit]);expect(c.visit()).toBeNull();});
 it('does not describe an awaiting-owner visit as confirmed',()=>{const c=TestBed.createComponent(OwnedRecordPage).componentInstance;c.load();source.next([visit]);expect(c.visit()?.id).toBe('own');expect(c.visitGuidance(visit.status)).toContain('not confirmed');});
});
