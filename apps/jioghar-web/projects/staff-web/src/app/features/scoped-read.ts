import {DestroyRef,computed,inject,signal} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {Observable} from 'rxjs';
import {AuthStateService} from 'auth';
/** Every snapshot belongs to the requesting account and its session generation. */
export class ScopedRead<T>{
 private auth=inject(AuthStateService);private destroy=inject(DestroyRef);private scope=signal<{user:string;gen:number;roles:string[]}|null>(null);private value=signal<T|null>(null);private seq=0;readonly loading=signal(false);readonly error=signal('');
 readonly active=computed(()=>{const s=this.scope();return !!s&&s.user===this.auth.user()?.id&&s.gen===this.auth.sessionGeneration()&&this.auth.hasAnyRole(s.roles);});readonly data=computed(()=>this.active()?this.value():null);
 load(fn:()=>Observable<T>,roles:string[],valid:(data:T)=>boolean=()=>true){const user=this.auth.user()?.id,gen=this.auth.sessionGeneration(),seq=++this.seq;this.value.set(null);this.scope.set(user?{user,gen,roles:[...roles]}:null);this.loading.set(false);this.error.set('');if(!user||!this.auth.hasAnyRole(roles)){this.error.set('Permission denied.');return;}const active=()=>seq===this.seq&&this.active();this.loading.set(true);fn().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{if(!active())return;this.loading.set(false);if(!valid(r)){this.error.set('The returned record could not be verified.');return;}this.value.set(r);},error:e=>{if(!active())return;this.loading.set(false);this.error.set(e?.status===401?'Session expired. Sign in again.':e?.status===403?'Permission denied.':(e?.status===404||e?.status===405)?'This endpoint is not available on the running API. Refresh after deployment.':e?.status===503?'This service is awaiting database or provider readiness. Refresh when available.':'Unable to retrieve records. Refresh to retry.');}});}
}
