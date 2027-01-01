import { Injectable, computed, inject, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthStateService } from 'auth';
import { JioGharApiClient } from 'api-client';
import { SavedFavoriteDto } from 'models';

/** Page-scoped server state. No optimistic success, persistent cache, or cross-account rows. */
@Injectable()
export class FavoritesState {
 private api=inject(JioGharApiClient);private auth=inject(AuthStateService);private destroy=inject(DestroyRef);
 private owner=signal<string|null>(null);private records=signal<SavedFavoriteDto[]>([]);
 readonly rows=computed(()=>this.owner()===this.auth.user()?.id?this.records():[]);
 readonly loading=signal(false);private confirmed=signal(false);readonly ready=computed(()=>this.confirmed()&&this.owner()===this.auth.user()?.id);readonly busy=signal(false);readonly error=signal('');
 private serial=0;
 connect(){this.auth.ensureSession().pipe(takeUntilDestroyed(this.destroy)).subscribe(ready=>{if(ready)this.load();});}
 load(){const user=this.auth.user()?.id;if(!user)return;const seq=++this.serial;this.owner.set(user);this.records.set([]);this.confirmed.set(false);this.loading.set(true);this.error.set('');
 this.api.favorites().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:rows=>{if(seq!==this.serial||user!==this.auth.user()?.id)return;this.records.set(rows);this.confirmed.set(true);this.loading.set(false);},error:()=>{if(seq!==this.serial)return;this.loading.set(false);this.error.set('Saved homes could not be loaded. Retry to confirm your list.');}});}
 has(id:string){return this.rows().some(x=>x.listingId===id);}
 toggle(id:string){const user=this.auth.user()?.id;if(!user||user!==this.owner()||!this.ready()||this.loading()||this.busy())return;this.busy.set(true);this.error.set('');
 const request=this.has(id)?this.api.removeFavorite(id):this.api.saveFavorite(id);
 request.pipe(takeUntilDestroyed(this.destroy)).subscribe({next:()=>{this.busy.set(false);if(user===this.auth.user()?.id)this.load();},error:()=>{this.busy.set(false);this.confirmed.set(false);this.error.set('Change could not be confirmed. Refresh your saved homes before retrying.');}});}
}
