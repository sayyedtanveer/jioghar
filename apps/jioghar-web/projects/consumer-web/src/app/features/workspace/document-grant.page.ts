import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import {Component,DestroyRef,OnInit,computed,inject,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {AuthStateService} from 'auth';
import {JioGharApiClient} from 'api-client';
import {DocumentGrantMetadataDto} from 'models';
@Component({standalone:true,imports:[DatePipe,RouterLink],template:`
<div class="jg-page" style="max-width:760px"><h1>Shared document access</h1>
@if(!auth.isAuthenticated()){<section class="jg-panel"><p>Sign in to check your access.</p><a class="jg-action" routerLink="/auth/sign-in">{{i18n.t('nav.signIn')}}</a></section>}
@else if(loading()){<section class="jg-panel" role="status">Checking the access grant.</section>}
@else {@if(grant();as g){<section class="jg-panel"><h2>{{g.documentCode}}</h2><dl class="jg-key-value"><div><dt>Version</dt><dd>{{g.versionNumber}}</dd></div><div><dt>Recorded status</dt><dd>{{i18n.status(g.status)}}</dd></div><div><dt>Sharing purpose</dt><dd>{{g.purpose}}</dd></div><div><dt>Grant expires</dt><dd>{{g.expiresAtUtc|date:'d MMM yyyy, h:mm a':'+0530'}} IST</dd></div></dl><p>Access metadata was returned for this grant. No file or delivery URL was returned. Upload, approval and legal-title clearance are separate processes.</p><button class="jg-action-secondary" (click)="load()">{{i18n.t('common.recheckAccess')}}</button></section>}
@else{<section class="jg-panel"><h2>{{i18n.t('transaction.docAccessUnavailable')}}</h2><p role="status">{{message()}}</p><button class="jg-action-secondary" (click)="load()">{{i18n.t('common.recheckAccess')}}</button></section>}}
<section class="jg-panel"><a class="jg-action-secondary" routerLink="/deals/readiness">Document Room requirements</a><a class="jg-action-secondary" routerLink="/support">Get help with access</a></section></div>`})
export class DocumentGrantPage implements OnInit{
 readonly i18n=injectLocale(LocaleService);

 readonly auth=inject(AuthStateService);private api=inject(JioGharApiClient);private route=inject(ActivatedRoute);private destroy=inject(DestroyRef);
 private record=signal<DocumentGrantMetadataDto|null>(null);private owner=signal<string|null>(null);readonly grant=computed(()=>this.owner()===this.auth.user()?.id?this.record():null);
 readonly loading=signal(false);readonly message=signal('Use an active grant shared with your account.');private seq=0;private timer?:ReturnType<typeof setTimeout>;
 constructor(){this.destroy.onDestroy(()=>clearTimeout(this.timer));}
 ngOnInit(){this.route.paramMap.pipe(takeUntilDestroyed(this.destroy)).subscribe(()=>this.load());}
 load(){clearTimeout(this.timer);this.record.set(null);const id=this.route.snapshot.paramMap.get('id');const user=this.auth.user()?.id;const seq=++this.seq;this.owner.set(user??null);this.loading.set(false);
 if(!id||!user||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)||this.auth.hasAnyRole(['Administrator','LegalReviewer'])){this.message.set('Use an eligible consumer account and an authorized grant link.');return;}
 this.loading.set(true);const current=()=>seq===this.seq&&user===this.auth.user()?.id;
 this.api.documentGrantMetadata(id).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:g=>{if(!current())return;this.loading.set(false);const remaining=Date.parse(g?.expiresAtUtc)-Date.now();if(!g||typeof g.grantId!=='string'||g.grantId.toLowerCase()!==id.toLowerCase()||!g.documentCode||!Number.isInteger(g.versionNumber)||!Number.isFinite(remaining)||remaining<=0){this.message.set('The grant is not active or could not be verified.');return;}this.record.set(g);this.timer=setTimeout(()=>{this.record.set(null);this.message.set('This access grant has expired. Request new authorized access.');},Math.min(remaining,2147483647));},error:e=>{if(!current())return;this.loading.set(false);this.message.set(e?.status===403||e?.status===404?'No active grant is available for your account. It may have expired or been revoked.':'Could not verify access. Check your session and connection.');}});
 }
}
