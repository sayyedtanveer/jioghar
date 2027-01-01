import {TestBed} from '@angular/core/testing';
import {signal} from '@angular/core';
import {ActivatedRoute,convertToParamMap,provideRouter} from '@angular/router';
import {of,Subject,throwError} from 'rxjs';
import {AuthStateService} from 'auth';
import {JioGharApiClient} from 'api-client';
import {DealRecordPage} from './deal-record.page';
import {DealSummaryDto,DealWorkspaceDto,DealListItemDto} from 'models';
describe('Consumer deal record access',()=>{
 const account=signal({id:'account'});let generation:number;
 const deal:DealSummaryDto={id:'own-deal',caseReference:'JG-D-test',propertyId:'property',listingId:'home',agreedAmountPaise:12345678,stage:'HandoverPending',handoverChecklistSigned:false,societyTransferCompletedOrAcknowledged:false,nextAction:'Complete evidence'};
 const {nextAction,...listItem}=deal;
 const snapshot:DealWorkspaceDto={deal,legalReviewCases:[],agreementVersions:[],externalFundsRecords:[],handoverRecords:[],rentalRenewals:[]};
 let api:jasmine.SpyObj<JioGharApiClient>;let staff:boolean;
 beforeEach(()=>{account.set({id:'account'});generation=1;staff=false;api=jasmine.createSpyObj('JioGharApiClient',['myDeals','dealRecord','dealWorkspace','documentGate']);api.myDeals.and.returnValue(of([]));api.dealRecord.and.returnValue(of(deal));api.dealWorkspace.and.returnValue(of(snapshot));api.documentGate.and.callFake((id,gate)=>of({caseId:id,gate,passed:true,blockers:[]}));TestBed.configureTestingModule({imports:[DealRecordPage],providers:[provideRouter([]),{provide:AuthStateService,useValue:{user:account,isAuthenticated:()=>true,hasAnyRole:()=>staff,sessionGeneration:()=>generation}},{provide:ActivatedRoute,useValue:{snapshot:{paramMap:convertToParamMap({id:'own-deal'})},paramMap:of(convertToParamMap({id:'own-deal'}))}},{provide:JioGharApiClient,useValue:api}]});});
 it('never queries a deal absent from the current account list',()=>{const c=TestBed.createComponent(DealRecordPage).componentInstance;c.load();expect(api.dealRecord).not.toHaveBeenCalled();expect(api.dealWorkspace).not.toHaveBeenCalled();expect(api.documentGate).not.toHaveBeenCalled();expect(c.deal()).toBeNull();});
 it('loads participant record before invoice exists and uses only the returned evidence',()=>{api.myDeals.and.returnValue(of([listItem]));const c=TestBed.createComponent(DealRecordPage).componentInstance;c.load();expect(api.dealRecord).toHaveBeenCalledWith('own-deal');expect(c.deal()?.stage).toBe('HandoverPending');expect(c.workspace()?.deal.id).toBe('own-deal');expect(api.documentGate).toHaveBeenCalledTimes(7);expect(c.gateResults().every(g=>g?.passed)).toBeTrue();});
 it('does not use broad staff roles to fetch a consumer deal',()=>{staff=true;const c=TestBed.createComponent(DealRecordPage).componentInstance;c.load();expect(api.myDeals).not.toHaveBeenCalled();expect(api.dealRecord).not.toHaveBeenCalled();});
 it('retains the permitted summary if the workspace endpoint is not deployed',()=>{api.myDeals.and.returnValue(of([listItem]));api.dealWorkspace.and.returnValue(throwError(()=>({status:404})));const c=TestBed.createComponent(DealRecordPage).componentInstance;c.load();expect(c.deal()?.id).toBe('own-deal');expect(c.workspace()).toBeNull();expect(c.workspaceError()).toContain('unavailable');});
 it('discards mismatched case evidence',()=>{api.myDeals.and.returnValue(of([listItem]));api.dealWorkspace.and.returnValue(of({...snapshot,deal:{...deal,id:'other'}}));const c=TestBed.createComponent(DealRecordPage).componentInstance;c.load();expect(c.workspace()).toBeNull();expect(c.workspaceError()).toContain('verified');});
 it('does not request detail after a session changes while the list is pending',()=>{const response=new Subject<DealListItemDto[]>();api.myDeals.and.returnValue(response);const c=TestBed.createComponent(DealRecordPage).componentInstance;c.load();generation=2;account.set({id:'other'});response.next([listItem]);expect(api.dealRecord).not.toHaveBeenCalled();expect(c.deal()).toBeNull();});
});

