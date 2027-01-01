import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of, Subject, throwError } from 'rxjs';
import { AuthStateService } from 'auth';
import { JioGharApiClient } from 'api-client';
import { SavedFavoriteDto } from 'models';
import { FavoritesState } from './favorites.state';
describe('Saved homes server confirmation',()=>{
 const account=signal<{id:string}|null>({id:'account-a'});
 const saved:SavedFavoriteDto={listingId:'home-a',savedAtUtc:'2026-12-30T03:00:00Z'};
 let api:jasmine.SpyObj<JioGharApiClient>;
 beforeEach(()=>{account.set({id:'account-a'});api=jasmine.createSpyObj('JioGharApiClient',['favorites','saveFavorite','removeFavorite']);api.favorites.and.returnValue(of([]));TestBed.configureTestingModule({providers:[FavoritesState,{provide:AuthStateService,useValue:{user:account,ensureSession:()=>of(true)}},{provide:JioGharApiClient,useValue:api}]});});
 it('does not present saved success until the refreshed server list confirms it',()=>{const state=TestBed.inject(FavoritesState);state.connect();const mutation=new Subject<void>();api.saveFavorite.and.returnValue(mutation);state.toggle('home-a');expect(state.has('home-a')).toBeFalse();api.favorites.and.returnValue(of([saved]));mutation.next();mutation.complete();expect(state.has('home-a')).toBeTrue();expect(api.favorites).toHaveBeenCalledTimes(2);});
 it('hides the previous account list immediately and does not mutate it',()=>{api.favorites.and.returnValue(of([saved]));const state=TestBed.inject(FavoritesState);state.connect();account.set({id:'account-b'});expect(state.rows()).toEqual([]);expect(state.ready()).toBeFalse();state.toggle('home-a');expect(api.removeFavorite).not.toHaveBeenCalled();expect(api.saveFavorite).not.toHaveBeenCalled();});
 it('requires a fresh list after a rejected mutation',()=>{const state=TestBed.inject(FavoritesState);state.connect();api.saveFavorite.and.returnValue(throwError(()=>({status:409})));state.toggle('home-a');expect(state.ready()).toBeFalse();expect(state.has('home-a')).toBeFalse();expect(state.error()).not.toBe('');});
});
