import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from 'api-client';
import { PublicListingSummaryDto } from 'models';
import { DiscoverPageComponent } from './discover.page';
describe('Discovery refinements',()=>{
 beforeEach(async()=>TestBed.configureTestingModule({imports:[DiscoverPageComponent],providers:[provideRouter([]),provideHttpClient(),provideHttpClientTesting(),{provide:API_BASE_URL,useValue:''}]}).compileComponents());
 function listing(id:string,amount:number,category:string):PublicListingSummaryDto{return {listingId:id,askingAmountPaise:amount,category,transactionType:'Sale',locality:'Test locality',pincode:'400001',headline:'Test '+id,areaValue:500,areaUnit:'SquareFeet',areaBasis:'Carpet',approxLatitude:19.015,approxLongitude:72.902,status:'Published'};}
 it('refines only returned homes and rejects reversed price ranges',()=>{const c=TestBed.createComponent(DiscoverPageComponent).componentInstance;c.listings.set([listing('a',10000,'Apartment'),listing('b',20000,'House')]);c.minPrice.set('150');expect(c.ordered().map(x=>x.listingId)).toEqual(['b']);c.maxPrice.set('100');expect(c.rangeInvalid()).toBeTrue();expect(c.ordered()).toEqual([]);});
 it('caps comparison at three and permits deselection',()=>{const c=TestBed.createComponent(DiscoverPageComponent).componentInstance;c.listings.set(['a','b','c','d'].map(x=>listing(x,10000,'Apartment')));['a','b','c','d'].forEach(x=>c.toggleCompare(x));expect(c.comparison().length).toBe(3);c.toggleCompare('a');c.toggleCompare('d');expect(c.comparison().map(x=>x.listingId)).toEqual(['b','c','d']);});
 it('requests selected published IDs and displays only the confirmed comparison projection',()=>{
  const c=TestBed.createComponent(DiscoverPageComponent).componentInstance;const http=TestBed.inject(HttpTestingController);
  c.listings.set([listing('a',10000,'Apartment'),listing('b',20000,'House')]);c.toggleCompare('a');
  const first=http.expectOne(r=>r.url==='/api/v1/catalogue/compare'&&r.params.getAll('ids')?.join(',')==='a');
  c.toggleCompare('b');expect(first.cancelled).toBeTrue();
  const current=http.expectOne(r=>r.url==='/api/v1/catalogue/compare'&&r.params.getAll('ids')?.join(',')==='a,b');
  current.flush([{id:'a',transactionType:'Sale',category:'Apartment',locality:'Test locality',pincode:'400001',headline:'Test a',askingAmountPaise:10000,securityDepositPaise:null,monthlyMaintenancePaise:null,areaValue:500,areaUnit:'SquareFeet',areaBasis:'Carpet'}]);
  expect(c.compared().map(x=>x.id)).toEqual(['a']);expect(c.compareLoading()).toBeFalse();http.verify();
 });
});
