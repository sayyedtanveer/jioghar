import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { API_BASE_URL } from 'api-client';
import { ListPropertyPageComponent } from './list-property.page';
describe('Owner ten-stage intake',()=>{
 beforeEach(async()=>TestBed.configureTestingModule({imports:[ListPropertyPageComponent],providers:[provideRouter([]),provideHttpClient(),provideHttpClientTesting(),{provide:API_BASE_URL,useValue:''}]}).compileComponents());
 it('blocks advancing with missing facts and does not issue a request',()=>{
  const c=TestBed.createComponent(ListPropertyPageComponent).componentInstance;c.next();
  expect(c.step()).toBe(1);expect(c.error()).toBeTruthy();TestBed.inject(HttpTestingController).expectNone('/api/v1/listings');
 });
 it('uses the exact entered coordinates and rental amounts in paise',()=>{
  const c=TestBed.createComponent(ListPropertyPageComponent).componentInstance;
  c.form.patchValue({transactionType:2,buildingOrSocietyName:'Test building',locality:'Test locality',pincode:'400001',privateUnitNumber:'T1',approxLatitude:19.01,approxLongitude:72.9,areaValue:500,headline:'Test home',askingRupees:25000,securityDepositRupees:75000,maintenanceRupees:2000});
  c.next();c.next();c.next();expect(c.step()).toBe(4);c.save();
  const http=TestBed.inject(HttpTestingController);const req=http.expectOne('/api/v1/listings');
  expect(req.request.body.approxLatitude).toBe(19.01);expect(req.request.body.askingAmountPaise).toBe(2500000);expect(req.request.body.securityDepositPaise).toBe(7500000);
  req.flush({id:'listing',propertyId:'property',status:'Draft'});expect(c.created()).toBeTrue();http.expectOne('/api/v1/listings/my').flush([{id:'listing',version:1}]);http.expectOne('/api/v1/listings/listing').flush({id:'listing',draftPayloadJson:null});c.save();http.expectNone('/api/v1/listings');
  c.next();expect(c.step()).toBe(4);
  c.form.controls.capacity.setValue('Sole owner');c.next();expect(c.step()).toBe(5);
  c.next();expect(c.step()).toBe(5);
  c.form.patchValue({occupancy:'Vacant',mortgage:'Declared absent',dispute:'Unknown'});
  for(let i=5;i<10;i++)c.next();expect(c.step()).toBe(10);
  c.reviewStep(3);expect(c.step()).toBe(10);
  c.reviewStep(5);expect(c.step()).toBe(5);c.next();expect(c.step()).toBe(10);
  c.next();expect(c.step()).toBe(10);http.verify();
 });
 it('blocks another create when the initial draft outcome is uncertain',()=>{
  const c=TestBed.createComponent(ListPropertyPageComponent).componentInstance;
  c.form.patchValue({buildingOrSocietyName:'Test building',locality:'Test locality',pincode:'400001',privateUnitNumber:'T1',approxLatitude:19.01,approxLongitude:72.9,areaValue:500,headline:'Test home',askingRupees:25000});
  c.next();c.next();c.save();const http=TestBed.inject(HttpTestingController);http.expectOne('/api/v1/listings').flush({}, {status:503,statusText:'Unavailable'});expect(c.uncertain()).toBeTrue();expect(c.created()).toBeFalse();c.save();http.expectNone('/api/v1/listings');http.verify();
 });
});

