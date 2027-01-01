import { HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthUser } from 'models';
import { API_BASE_URL, JioGharApiClient } from 'api-client';
import { Observable, catchError, finalize, map, of, shareReplay, switchMap, tap } from 'rxjs';

export type SessionState = 'unknown' | 'authenticated' | 'guest' | 'unavailable';

export function safeReturnUrl(value: string | null, fallback = '/discover'): string {
  return value && /^\/(?![/\\])/.test(value) && !/[\\\u0000-\u001f]/.test(value) &&
    !/^\/auth\/sign-in(?:[/?#]|$)/.test(value) ? value : fallback;
}

@Injectable({ providedIn: 'root' })
export class AuthStateService {
  private readonly api = inject(JioGharApiClient);
  private readonly _user = signal<AuthUser | null>(null);
  private readonly _state = signal<SessionState>('unknown');
  private pending?: Observable<boolean>;
  private generation = 0;
  sessionGeneration(): number { return this.generation; }
  readonly user = this._user.asReadonly();
  readonly state = this._state.asReadonly();
  readonly isAuthenticated = computed(() => this._state() === 'authenticated' && this._user() !== null);
  readonly roles = computed(() => this._user()?.roles ?? []);

  setUser(user: AuthUser | null): void {
    this.generation++;
    this._user.set(user);
    this._state.set(user ? 'authenticated' : 'guest');
  }

  ensureSession(force = false): Observable<boolean> {
    if (this.pending) return this.pending;
    if (!force && this._state() !== 'unknown' && this._state() !== 'unavailable') return of(this.isAuthenticated());
    const generation = this.generation;
    const request = this.api.me().pipe(
      map(response => {
        if (generation !== this.generation) return this.isAuthenticated();
        if (!response.isAuthenticated || !response.userId) {
          this.setUser(null);
          return false;
        }
        this.setUser({
          id: response.userId,
          fullName: this._user()?.id === response.userId ? this._user()?.fullName ?? '' : '',
          roles: response.roles
        });
        return true;
      }),
      catchError((error: HttpErrorResponse) => {
        if (generation !== this.generation) return of(this.isAuthenticated());
        this.setUser(null);
        if (error.status !== 401 && error.status !== 403) this._state.set('unavailable');
        return of(false);
      }),
      finalize(() => { this.pending = undefined; }),
      shareReplay({ bufferSize: 1, refCount: false })
    );
    this.pending = request;
    return request;
  }

  logout(): Observable<void> {
    const generation = this.generation;
    return this.api.logout().pipe(tap(() => { if (generation === this.generation) this.setUser(null); }));
  }

  hasAnyRole(allowedRoles: string[]): boolean {
    return allowedRoles.some(role => this.roles().includes(role));
  }
}

interface CsrfToken {headerName:string;requestToken:string}
@Injectable({providedIn:'root'})
export class CsrfTokenService{
 private http=inject(HttpClient);private base=inject(API_BASE_URL);
 private cached?:{generation:number;token:CsrfToken};
 private pending?:{generation:number;request:Observable<CsrfToken>};
 clear(generation:number){if(this.cached?.generation===generation)this.cached=undefined;}
 token(generation:number):Observable<CsrfToken>{
  if(this.cached?.generation===generation)return of(this.cached.token);
  if(this.pending?.generation===generation)return this.pending.request;
  const request=this.http.get<CsrfToken>(this.base+'/api/v1/auth/csrf',{withCredentials:true,headers:{'Cache-Control':'no-cache, no-store'}}).pipe(map(token=>{
   if(!token||typeof token.headerName!=='string'||!(/^(?:RequestVerificationToken|X-[A-Za-z0-9-]*(?:CSRF|XSRF)[A-Za-z0-9-]*)$/i.test(token.headerName))||typeof token.requestToken!=='string'||!token.requestToken.trim()||token.requestToken.length>8192||/[\r\n]/.test(token.requestToken))throw new HttpErrorResponse({status:502,statusText:'Invalid CSRF token response'});
   if(this.pending?.generation===generation)this.cached={generation,token};
   return token;
  }),finalize(()=>{if(this.pending?.request===request)this.pending=undefined;}),shareReplay({bufferSize:1,refCount:false}));
  this.pending={generation,request};return request;
 }
}

// Credentialed JioGhar requests only. Unsafe methods require the canonical server-issued token;
// it remains in memory and is never attached to external origins.
export const credentialsInterceptor: HttpInterceptorFn = (req, next) => {
  const base = inject(API_BASE_URL);
  if (!req.url.startsWith(base + '/api/v1/')) return next(req);
  const auth = inject(AuthStateService);
  const router = inject(Router);
  const generation = auth.sessionGeneration();
  const wasAuthenticated = auth.isAuthenticated();
  const credentialed=req.clone({withCredentials:true});
  const isWrite=!['GET','HEAD','OPTIONS'].includes(req.method.toUpperCase());
  const csrf=isWrite?inject(CsrfTokenService):null;
  const request=csrf?csrf.token(generation).pipe(switchMap(token=>{
    if(generation!==auth.sessionGeneration())throw new HttpErrorResponse({status:401,statusText:'Session changed before request'});
    return next(credentialed.clone({setHeaders:{[token.headerName]:token.requestToken}}));
  })):next(credentialed);
  return request.pipe(
    catchError((error: HttpErrorResponse) => {
      if(csrf&&(error.status===400||error.status===401||error.status===403))csrf.clear(generation);
      if (error.status === 401 && wasAuthenticated && generation === auth.sessionGeneration() && !req.url.includes('/auth/otp/') && !req.url.endsWith('/auth/me')) {
        const returnUrl = safeReturnUrl(router.url);
        auth.setUser(null);
        if (!router.url.startsWith('/auth/sign-in')) void router.navigate(['/auth/sign-in'], {queryParams:{returnUrl,expired:'1'},replaceUrl:true});
      }
      throw error;
    })
  );
};

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthStateService);
  const router = inject(Router);
  return auth.ensureSession().pipe(map(authenticated => authenticated || router.createUrlTree(
    ['/auth/sign-in'], { queryParams: { returnUrl: state.url } }
  )));
};

export function roleGuard(allowedRoles: string[]): CanActivateFn {
  return (_route, state) => {
    const auth = inject(AuthStateService);
    const router = inject(Router);
    return auth.ensureSession().pipe(map(authenticated => {
      if (!authenticated) return router.createUrlTree(['/auth/sign-in'], { queryParams: { returnUrl: state.url } });
      return auth.hasAnyRole(allowedRoles) || router.createUrlTree(['/restricted']);
    }));
  };
}


