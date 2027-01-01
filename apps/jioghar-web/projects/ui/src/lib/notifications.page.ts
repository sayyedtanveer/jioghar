import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import { Component, DestroyRef, inject, OnInit, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JioGharApiClient } from 'api-client';
import { NotificationDto } from 'models';
@Component({standalone:true,imports:[DatePipe,RouterLink],template:`
<div class="jg-page" style="max-width:800px"><header><h1>{{i18n.t('nav.notifications')}}</h1><p class="jg-copy">Updates for your account.</p><a class="jg-action-secondary" routerLink="/account/settings">Communication preferences</a></header>
<section class="jg-panel"><div class="jg-actions"><button class="jg-action-secondary" [attr.aria-pressed]="!unreadOnly()" (click)="unreadOnly.set(false)">All</button><button class="jg-action-secondary" [attr.aria-pressed]="unreadOnly()" (click)="unreadOnly.set(true)">Unread</button><button class="jg-action-secondary" [disabled]="loading()||pending().size>0" (click)="reload()">{{i18n.t('common.refresh')}}</button></div>
@if(loading()){<p role="status">Loading notifications…</p>}
@else if(error()){<div class="jg-state-error" role="alert">{{error()}}<button class="jg-action-secondary" (click)="reload()">{{i18n.t('common.retry')}}</button></div>}
@else if(!visible().length){<p>{{unreadOnly()?'You have no unread updates.':'No notifications have been returned.'}}</p>}
@else{@for(item of visible();track item.id){<article class="jg-property-card"><div class="jg-actions"><strong>{{item.title}}</strong>@if(!item.isRead){<span class="jg-muted-label">Unread</span>}</div><p>{{item.body}}</p><p class="jg-copy">{{item.createdAt|date:'d MMM yyyy, h:mm a':'+0530'}} IST</p>@if(item.deepLinkRoute){<p class="jg-copy">The related destination is not supported by this version. Return to your home screen to find the relevant activity safely.</p><a routerLink="/" class="jg-action-secondary">Return home</a>}@if(!item.isRead){<button class="jg-action-secondary" [disabled]="pending().has(item.id)" (click)="read(item.id)">{{pending().has(item.id)?'Updating…':'Mark as read'}}</button>}</article>}}
@if(actionError()){<p class="jg-state-error" role="alert">{{actionError()}}</p>}
</section></div>`})
export class NotificationsPage implements OnInit {
 readonly i18n=injectLocale(LocaleService);

 private api=inject(JioGharApiClient);private destroy=inject(DestroyRef);
 readonly rows=signal<NotificationDto[]>([]);readonly loading=signal(true);readonly error=signal('');
 readonly actionError=signal('');readonly pending=signal(new Set<string>());readonly unreadOnly=signal(false);
 readonly visible=computed(()=>this.rows().filter(x=>!this.unreadOnly()||!x.isRead));
 ngOnInit(){this.reload();}
 reload(){if(this.pending().size)return;this.loading.set(true);this.error.set('');this.api.notifications().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{this.rows.set(r);this.loading.set(false);},error:()=>{this.rows.set([]);this.error.set('Notifications could not be loaded. Check your session and connection.');this.loading.set(false);}});}
 read(id:string){if(this.pending().has(id)||this.loading())return;this.actionError.set('');this.pending.update(v=>new Set([...v,id]));const done=()=>this.pending.update(v=>new Set([...v].filter(x=>x!==id)));this.api.markNotificationRead(id).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:()=>{this.rows.update(rows=>rows.map(x=>x.id===id?{...x,isRead:true}:x));done();},error:()=>{done();this.actionError.set('Could not confirm the update. Please retry.');}});}
}

