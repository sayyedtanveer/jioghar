import {TestBed} from '@angular/core/testing';
import {signal} from '@angular/core';
import {provideRouter} from '@angular/router';
import {Subject,of} from 'rxjs';
import {JioGharApiClient} from 'api-client';
import {AuthStateService} from 'auth';
import {InvoiceDto} from 'models';
import {WorkspacePage} from './customer-workspace.pages';
describe('Account-scoped workspace list',()=>{
 const account=signal<{id:string}|null>({id:'owner'});let generation=1;
 const invoice:InvoiceDto={id:'invoice',invoiceNumber:'INV',dealId:'case',totalAmountPaise:100,status:'Issued',issuedAtUtc:'2026-12-30T00:00:00Z'};
 let api:jasmine.SpyObj<JioGharApiClient>;
 beforeEach(()=>{account.set({id:'owner'});generation=1;api=jasmine.createSpyObj('JioGharApiClient',['myInvoices']);api.myInvoices.and.returnValue(of([invoice]));TestBed.configureTestingModule({imports:[WorkspacePage],providers:[provideRouter([]),{provide:AuthStateService,useValue:{user:account,sessionGeneration:()=>generation}},{provide:JioGharApiClient,useValue:api}]});});
 it('hides an already-loaded invoice list immediately on account change',()=>{const page=TestBed.createComponent(WorkspacePage).componentInstance;page.reload();expect(page.list.rows()).toEqual([invoice]);generation++;account.set({id:'buyer'});expect(page.list.rows()).toEqual([]);});
 it('drops a response from an earlier account session',()=>{const late=new Subject<InvoiceDto[]>();api.myInvoices.and.returnValue(late);const page=TestBed.createComponent(WorkspacePage).componentInstance;page.reload();generation++;account.set({id:'buyer'});late.next([invoice]);expect(page.list.rows()).toEqual([]);});
});

