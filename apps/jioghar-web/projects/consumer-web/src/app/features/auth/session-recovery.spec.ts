import {TestBed} from '@angular/core/testing';
import {provideHttpClient,withInterceptors,HttpClient} from '@angular/common/http';
import {provideHttpClientTesting,HttpTestingController} from '@angular/common/http/testing';
import {provideRouter,Router} from '@angular/router';
import {Subject} from 'rxjs';
import {API_BASE_URL,JioGharApiClient} from 'api-client';
import {AuthStateService,credentialsInterceptor} from 'auth';
describe('Session recovery and isolation',()=>{
 const first={id:'account-a',fullName:'First',roles:['Consumer']};const second={id:'account-b',fullName:'Second',roles:['Consumer']};
 beforeEach(()=>TestBed.configureTestingModule({providers:[provideRouter([]),provideHttpClient(withInterceptors([credentialsInterceptor])),provideHttpClientTesting(),{provide:API_BASE_URL,useValue:''}]}));
 it('does not overwrite a newer identity with stale session recovery',()=>{const auth=TestBed.inject(AuthStateService);const api=TestBed.inject(JioGharApiClient);const old=new Subject<{userId:string;roles:string[];isAuthenticated:boolean}>();spyOn(api,'me').and.returnValue(old);auth.ensureSession(true).subscribe();auth.setUser(second);old.next({userId:first.id,roles:first.roles,isAuthenticated:true});old.complete();expect(auth.user()?.id).toBe(second.id);});
 it('does not clear the newer session when an older request returns 401',()=>{const auth=TestBed.inject(AuthStateService);auth.setUser(first);TestBed.inject(HttpClient).get('/api/v1/test').subscribe({error:()=>{}});const req=TestBed.inject(HttpTestingController).expectOne('/api/v1/test');auth.setUser(second);req.flush({}, {status:401,statusText:'Unauthorized'});expect(auth.user()?.id).toBe(second.id);});
 it('clears current authorization and routes to reauthentication on current 401',()=>{const auth=TestBed.inject(AuthStateService);const router=TestBed.inject(Router);const nav=spyOn(router,'navigate').and.resolveTo(true);auth.setUser(first);TestBed.inject(HttpClient).get('/api/v1/test').subscribe({error:()=>{}});const req=TestBed.inject(HttpTestingController).expectOne('/api/v1/test');expect(req.request.withCredentials).toBeTrue();req.flush({}, {status:401,statusText:'Unauthorized'});expect(auth.isAuthenticated()).toBeFalse();expect(nav).toHaveBeenCalled();});
 it('fetches the server CSRF token before writes, attaches it, and refreshes after identity changes',()=>{
  const auth=TestBed.inject(AuthStateService);const http=TestBed.inject(HttpClient);const requests=TestBed.inject(HttpTestingController);auth.setUser(first);
  http.post('/api/v1/test',{}).subscribe();const csrf=requests.expectOne('/api/v1/auth/csrf');expect(csrf.request.withCredentials).toBeTrue();requests.expectNone('/api/v1/test');csrf.flush({headerName:'X-CSRF-TOKEN',requestToken:'first-token'});const write=requests.expectOne('/api/v1/test');expect(write.request.headers.get('X-CSRF-TOKEN')).toBe('first-token');write.flush({});
  auth.setUser(second);http.post('/api/v1/test',{}).subscribe();requests.expectOne('/api/v1/auth/csrf').flush({headerName:'RequestVerificationToken',requestToken:'second-token'});const next=requests.expectOne('/api/v1/test');expect(next.request.headers.get('RequestVerificationToken')).toBe('second-token');next.flush({});requests.verify();
 });
 it('fails closed for a malformed CSRF response without transmitting a mutation',()=>{const http=TestBed.inject(HttpClient);const requests=TestBed.inject(HttpTestingController);http.post('/api/v1/test',{}).subscribe({error:()=>{}});requests.expectOne('/api/v1/auth/csrf').flush({headerName:'Authorization',requestToken:'invalid'});requests.expectNone('/api/v1/test');});
 it('does not forward credentials or a CSRF token to a third-party URL',()=>{const http=TestBed.inject(HttpClient);const requests=TestBed.inject(HttpTestingController);http.post('https://example.invalid/test',{}).subscribe();const request=requests.expectOne('https://example.invalid/test');expect(request.request.withCredentials).toBeFalse();expect(request.request.headers.has('X-CSRF-TOKEN')).toBeFalse();request.flush({});requests.expectNone('/api/v1/auth/csrf');});
});
