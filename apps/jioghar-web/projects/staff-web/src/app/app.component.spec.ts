import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { AppComponent } from './app.component';
import { API_BASE_URL } from 'api-client';

describe('JioGhar staff shell',()=>{
 beforeEach(async()=>TestBed.configureTestingModule({imports:[AppComponent],providers:[provideRouter([]),provideHttpClient(),provideHttpClientTesting(),{provide:API_BASE_URL,useValue:''}]}).compileComponents());
 it('does not expose restricted queue navigation to a guest',()=>{
   const fixture=TestBed.createComponent(AppComponent);fixture.detectChanges();
   const http=TestBed.inject(HttpTestingController);
   http.expectOne('/api/v1/auth/me').flush({}, {status:401,statusText:'Unauthorized'});
   fixture.detectChanges();
   expect(fixture.nativeElement.textContent).toContain('Sign in');
   expect(fixture.nativeElement.textContent).not.toContain('Broker-risk reviews');
   http.verify();
 });
 it('exposes only the role-specific lead queue',()=>{
   const fixture=TestBed.createComponent(AppComponent);fixture.detectChanges();
   const http=TestBed.inject(HttpTestingController);
   http.expectOne('/api/v1/auth/me').flush({userId:'test',roles:['RelationshipManager'],isAuthenticated:true});
   fixture.detectChanges();
   expect(fixture.nativeElement.textContent).toContain('Lead inbox');
   expect(fixture.nativeElement.textContent).not.toContain('Company compliance');
   expect(fixture.nativeElement.textContent).not.toContain('Property attributes');
   expect(fixture.nativeElement.textContent).not.toContain('Demand insights');
   http.verify();
 });
 it('keeps administrative navigation scoped to administrators',()=>{
   const fixture=TestBed.createComponent(AppComponent);fixture.detectChanges();
   const http=TestBed.inject(HttpTestingController);
   http.expectOne('/api/v1/auth/me').flush({userId:'test',roles:['Administrator'],isAuthenticated:true});
   fixture.detectChanges();
   const visible=fixture.nativeElement.textContent;
   for(const label of ['Staff permissions','Configuration','Authorized import','Integration health','Operational reports','Property attributes','Media review','Demand insights','Service areas'])expect(visible).toContain(label);
   http.verify();
 });
});

