import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { API_BASE_URL } from 'api-client';
import { NotificationsPage } from 'ui';
describe('Notification confirmation',()=>{
 beforeEach(async()=>TestBed.configureTestingModule({imports:[NotificationsPage],providers:[provideHttpClient(),provideHttpClientTesting(),{provide:API_BASE_URL,useValue:''}]}).compileComponents());
 it('does not mark read on a rejected update',()=>{const c=TestBed.createComponent(NotificationsPage).componentInstance;const http=TestBed.inject(HttpTestingController);c.reload();http.expectOne('/api/v1/notifications').flush([{id:'a',title:'Test',body:'Test body',deepLinkRoute:null,isRead:false,createdAt:'2026-12-30T00:00:00Z'}]);c.read('a');http.expectOne('/api/v1/notifications/a/read').flush({}, {status:403,statusText:'Forbidden'});expect(c.rows()[0].isRead).toBeFalse();expect(c.actionError()).toBeTruthy();c.read('a');http.expectOne('/api/v1/notifications/a/read').flush(null,{status:204,statusText:'No Content'});expect(c.rows()[0].isRead).toBeTrue();http.verify();});
});
