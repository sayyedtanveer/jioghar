import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { AppComponent } from './app.component';
import { API_BASE_URL } from 'api-client';
import { safeReturnUrl } from 'auth';

describe('JioGhar consumer shell', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports:[AppComponent], providers:[
      provideRouter([]),provideHttpClient(),provideHttpClientTesting(),{provide:API_BASE_URL,useValue:''}
    ] }).compileComponents();
  });
  it('renders guest navigation after an unauthenticated session response',()=>{
    const fixture=TestBed.createComponent(AppComponent);fixture.detectChanges();
    const http=TestBed.inject(HttpTestingController);
    http.expectOne('/api/v1/auth/me').flush({}, {status:401,statusText:'Unauthorized'});
    http.expectOne('/api/v1/company/compliance/status').flush({canAcceptPaidTransactions:false,blockingReasons:[],items:[]});
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Discover');
    expect(fixture.nativeElement.textContent).toContain('Sign in');
    http.verify();
  });
  it('preserves a safe internal intended action but rejects external redirects',()=>{
    expect(safeReturnUrl('/property/123?mode=2')).toBe('/property/123?mode=2');
    expect(safeReturnUrl('//evil.example')).toBe('/discover');
    expect(safeReturnUrl('https://evil.example')).toBe('/discover');
    expect(safeReturnUrl('/auth/sign-in')).toBe('/discover');
  });
});

