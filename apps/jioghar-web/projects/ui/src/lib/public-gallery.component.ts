import {Component,ElementRef,ViewChild,computed,effect,inject,input,signal} from '@angular/core';
import {JioGharApiClient} from 'api-client';
import {JgPublicTourComponent} from './public-tour.component';
import {LocaleService} from 'utilities';
import {GalleryAsset,FloorPlanInfo,parseGalleryManifest,parseFloorPlans,validGalleryListingId} from 'models';

@Component({selector:'jg-public-gallery',standalone:true,imports:[JgPublicTourComponent],template:`
<section class="gallery" [attr.aria-label]="i18n.t('gallery.title')" (keydown)="navigateKey($event)">
 @if(loading()){<div class="gallery-stage gallery-placeholder" role="status"><span class="spinner" aria-hidden="true"></span>{{i18n.t('gallery.loading')}}</div>}
 @else if(failed()){<div class="gallery-stage gallery-placeholder" role="alert"><p>{{i18n.t('gallery.unavailable')}}</p><button type="button" class="secondary" (click)="reload()">{{i18n.t('common.retry')}}</button></div>}
 @else{
  @if(active();as asset){
   <div class="gallery-stage" [class.plan]="asset.kind==='floor_plan'">
    @if(imageSrc()&&!imageFailed()){<img [src]="imageSrc()" [alt]="asset.caption||i18n.t(asset.kind==='photo'?'gallery.photo':'gallery.plan')" decoding="async" (error)="imageFailed.set(true)"/>}
    @else{<div class="gallery-placeholder" [attr.role]="imageFailed()?'alert':'status'">{{i18n.t(imageFailed()?'gallery.imageError':'gallery.loading')}} @if(imageFailed()){<button type="button" class="secondary" (click)="retryImage()">{{i18n.t('common.retry')}}</button>}</div>}
    @if(items().length>1){<button type="button" class="arrow previous" [attr.aria-label]="i18n.t('gallery.previous')" (click)="move(-1)" [disabled]="index()===0">‹</button><button type="button" class="arrow next" [attr.aria-label]="i18n.t('gallery.next')" (click)="move(1)" [disabled]="index()===items().length-1">›</button>}
    <span class="count" aria-live="polite">{{i18n.t('gallery.position',{current:index()+1,total:items().length})}}</span>
    @if(imageSrc()&&!imageFailed()){<button #fullButton type="button" class="expand" [attr.aria-label]="i18n.t('gallery.fullscreen')" (click)="openViewer()">⤢</button>}
   </div>
   @if(imageSrc()&&!imageFailed()){<div class="caption" aria-live="polite">@if(asset.caption){<span>{{asset.caption}}</span>}@if(asset.isCover&&asset.kind==='photo'){<small>{{i18n.t('gallery.cover')}}</small>}</div>}
   @if(asset.kind==='floor_plan'&&imageSrc()&&!imageFailed()){<p class="disclaimer">{{planInfo()?.scaleDisclaimer}}</p><p class="disclaimer">{{i18n.t('gallery.noScale')}}</p>}
  }@else{<div class="gallery-stage gallery-placeholder">{{i18n.t('gallery.empty')}}</div>}
  <div class="media-actions">
   @if(photos().length){<button type="button" class="secondary" [class.active]="tab()==='photo'" [attr.aria-pressed]="tab()==='photo'" (click)="changeTab('photo')">{{i18n.t('gallery.photos')}} · {{photos().length}}</button>}
   @if(plans().length){<button type="button" class="secondary" [class.active]="tab()==='floor_plan'" [attr.aria-pressed]="tab()==='floor_plan'" (click)="changeTab('floor_plan')">{{i18n.t('gallery.plans')}} · {{plans().length}}</button>}
   @if(plansFailed()){<button type="button" class="secondary" (click)="reload()">{{i18n.t('staff.planUnavailable')}} · {{i18n.t('common.retry')}}</button>}
   @if(!active()){<button type="button" class="secondary" (click)="reload()">{{i18n.t('gallery.refresh')}}</button>}
  </div>
 }
 <jg-public-tour [listingId]="listingId()"/>
 <dialog #viewer class="viewer" [attr.aria-label]="i18n.t('gallery.fullscreen')" (close)="onViewerClose()" (keydown)="navigateKey($event)">
  <div class="viewer-top"><strong>{{i18n.t('gallery.position',{current:index()+1,total:items().length})}}</strong><button type="button" class="secondary" (click)="closeViewer()" autofocus>{{i18n.t('common.close')}}</button></div>
  <div class="viewer-body">@if(active();as asset){@if(imageSrc()&&!imageFailed()){<img [src]="imageSrc()" [alt]="asset.caption||i18n.t(asset.kind==='photo'?'gallery.photo':'gallery.plan')" [style.width.%]="zoom()*100" (error)="imageFailed.set(true)"/>}@else{<p role="status">{{i18n.t(imageFailed()?'gallery.imageError':'gallery.loading')}}</p>}}</div>
  <div class="viewer-actions"><button type="button" class="secondary" [disabled]="index()===0" (click)="move(-1)">{{i18n.t('gallery.previous')}}</button><button type="button" class="secondary" [disabled]="zoom()<=1" (click)="changeZoom(-.5)">{{i18n.t('gallery.zoomOut')}}</button><button type="button" class="secondary" (click)="zoom.set(1)">{{i18n.t('gallery.resetZoom')}}</button><button type="button" class="secondary" [disabled]="zoom()>=3" (click)="changeZoom(.5)">{{i18n.t('gallery.zoomIn')}}</button><button type="button" class="secondary" [disabled]="index()>=items().length-1" (click)="move(1)">{{i18n.t('gallery.next')}}</button></div>
 </dialog>
</section>`,styles:[`
:host{display:block;min-width:0}.gallery{display:grid;gap:12px}.gallery-stage{height:clamp(230px,31vw,330px);position:relative;border-radius:13px;overflow:hidden;background:#e8eee5;display:grid;place-items:center}.gallery-stage>img{width:100%;height:100%;object-fit:cover;display:block}.gallery-stage.plan>img{object-fit:contain;background:white}.gallery-placeholder{display:grid;place-content:center;justify-items:center;text-align:center;padding:20px;gap:10px;min-height:180px;color:#53676a}.gallery-stage .gallery-placeholder{position:absolute;inset:0}.secondary,.arrow,.expand{font:inherit;font-size:14px;font-weight:600;cursor:pointer;border:1px solid #e1e5de;background:white;color:#142d35;border-radius:8px;min-height:44px;padding:8px 14px}.secondary.active{background:#dcece6;border-color:#a3c9be;color:#136b60}.secondary:disabled,.arrow:disabled{opacity:.45;cursor:not-allowed}.arrow,.expand{position:absolute;display:grid;place-items:center;width:44px;padding:0;background:#fffffff1;font-size:25px;box-shadow:0 2px 10px #142d3515}.arrow.previous{left:12px}.arrow.next{right:12px}.expand{right:12px;top:12px}.count{position:absolute;bottom:12px;right:12px;border-radius:8px;padding:8px 11px;background:#142d35df;color:white;font-size:12px;font-variant-numeric:tabular-nums}.caption{display:flex;justify-content:space-between;gap:8px;align-items:center;color:#53676a;font-size:13px;overflow-wrap:anywhere}.caption:empty{display:none}.media-actions,.viewer-actions{display:flex;flex-wrap:wrap;gap:8px}.disclaimer{margin:0;color:#53676a;font-size:13px}.viewer{width:min(1080px,calc(100vw - 32px));max-width:unset;max-height:calc(100dvh - 32px);padding:16px;border:none;border-radius:13px;background:#fff;color:#142d35;overflow:auto}.viewer::backdrop{background:#142d35d9}.viewer-top{display:flex;justify-content:space-between;align-items:center;gap:10px}.viewer-body{height:min(68dvh,680px);background:#f7f7f2;overflow:auto;margin:12px 0;display:block}.viewer-body>img{display:block;min-height:0;height:auto;max-width:none;object-fit:contain;margin:auto}.viewer-actions{justify-content:center}.spinner{width:20px;height:20px;border:2px solid #c6d8ce;border-top-color:#136b60;border-radius:50%;animation:spin .7s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.spinner{animation:none}}@media(max-width:650px){.gallery-stage{height:240px}.viewer{width:100vw;max-height:100dvh;border-radius:0;margin:0;position:fixed;inset:0}.viewer-actions .secondary{flex:1}}
`]})
export class JgPublicGalleryComponent {
 readonly listingId=input.required<string>();
 readonly i18n=inject(LocaleService);private readonly api=inject(JioGharApiClient);
 readonly photos=signal<GalleryAsset[]>([]);readonly plans=signal<GalleryAsset[]>([]);private readonly planMetadata=signal<FloorPlanInfo[]>([]);
 readonly tab=signal<'photo'|'floor_plan'>('photo');readonly index=signal(0);readonly loading=signal(true);readonly failed=signal(false);readonly plansFailed=signal(false);
 readonly imageSrc=signal('');readonly imageFailed=signal(false);readonly zoom=signal(1);private readonly revision=signal(0);private readonly imageRevision=signal(0);
 readonly items=computed(()=>this.tab()==='photo'?this.photos():this.plans());readonly active=computed(()=>this.items()[this.index()]??null);readonly planInfo=computed(()=>this.planMetadata().find(x=>x.id===this.active()?.id));
 @ViewChild('viewer') private viewer?:ElementRef<HTMLDialogElement>;@ViewChild('fullButton') private fullButton?:ElementRef<HTMLButtonElement>;
 constructor(){
  effect(cleanup=>{const listingId=this.listingId();this.revision();this.loading.set(true);this.failed.set(false);this.plansFailed.set(false);this.photos.set([]);this.plans.set([]);this.planMetadata.set([]);this.tab.set('photo');this.index.set(0);let plansSub:{unsubscribe():void}|undefined;
   if(!validGalleryListingId(listingId)){this.loading.set(false);this.failed.set(true);return;}
   const sub=this.api.approvedMedia(listingId).subscribe({next:value=>{try{const manifest=parseGalleryManifest(value);this.photos.set(manifest.photos);if(manifest.plans.length){plansSub=this.api.publicFloorPlanMetadata(listingId).subscribe({next:rows=>{try{const metadata=parseFloorPlans(rows,manifest);this.planMetadata.set(metadata);this.plans.set(manifest.plans.filter(a=>metadata.some(x=>x.id===a.id)));if(!manifest.photos.length&&this.plans().length)this.tab.set('floor_plan');}catch{this.plansFailed.set(true);}finally{this.loading.set(false);}},error:()=>{this.plansFailed.set(true);this.loading.set(false);}});}else this.loading.set(false);}catch{this.failed.set(true);this.loading.set(false);}},error:()=>{this.failed.set(true);this.loading.set(false);}});
   cleanup(()=>{sub.unsubscribe();plansSub?.unsubscribe();});
  });
  effect(cleanup=>{const asset=this.active();this.imageRevision();this.imageSrc.set('');this.imageFailed.set(false);this.zoom.set(1);let url='';if(!asset)return;const sub=this.api.approvedPhotoBlob(asset.id).subscribe({next:blob=>{if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);this.imageSrc.set(url);},error:()=>this.imageFailed.set(true)});cleanup(()=>{sub.unsubscribe();if(url)URL.revokeObjectURL(url);});});
 }
 reload(){this.closeViewer();this.revision.update(x=>x+1);}
 retryImage(){this.imageRevision.update(x=>x+1);}
 changeTab(tab:'photo'|'floor_plan'){if((tab==='photo'?this.photos():this.plans()).length){this.tab.set(tab);this.index.set(0);}}
 move(delta:number){this.index.update(x=>Math.max(0,Math.min(this.items().length-1,x+delta)));}
 navigateKey(e:KeyboardEvent){if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();e.stopPropagation();this.move(e.key==='ArrowLeft'?-1:1);}
 openViewer(){if(this.imageSrc()&&!this.imageFailed()&&this.viewer?.nativeElement&&!this.viewer.nativeElement.open){this.zoom.set(1);this.viewer.nativeElement.showModal();}}
 closeViewer(){if(this.viewer?.nativeElement.open)this.viewer.nativeElement.close();}
 onViewerClose(){this.zoom.set(1);this.fullButton?.nativeElement.focus();}
 changeZoom(delta:number){this.zoom.update(x=>Math.max(1,Math.min(3,x+delta)));}
}
