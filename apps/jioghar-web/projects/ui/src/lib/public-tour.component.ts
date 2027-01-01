import {Component,ElementRef,ViewChild,computed,effect,inject,input,signal,DestroyRef} from '@angular/core';
import {forkJoin,Subscription} from 'rxjs';
import {JioGharApiClient} from 'api-client';
import {LocaleService} from 'utilities';
import {parseGalleryManifest,parsePublicTour,publicTourAvailability,validGalleryListingId,VerifiedTour} from 'models';
import {PanoramaRenderer} from './panorama-renderer';

@Component({selector:'jg-public-tour',standalone:true,template:`
<section class="tour-summary" [attr.aria-label]="i18n.label('360° tour')">
 @if(state()==='ready'){<button type="button" class="tour-action" #openButton (click)="open()">{{i18n.label('Open 360° tour')}}</button>}
 @else if(state()==='none'){<small>{{i18n.label('No approved 360° tour is available for this listing.')}}</small>}
 @else if(state()==='error'){<small>{{i18n.label('Tour availability could not be verified. Browse approved photos and floor plans.')}}</small><button type="button" class="tour-action" (click)="reload()">{{i18n.t('common.retry')}}</button>}
</section>
<dialog #dialog class="tour-dialog" [attr.aria-label]="i18n.label('360° tour')" (close)="closed()">
 <header><strong>{{i18n.label('360° tour')}} @if(loaded()){ · {{i18n.t('gallery.position',{current:sceneIndex()+1,total:tour()?.scenes?.length??0})}}}</strong><button type="button" class="tour-action" autofocus (click)="close()">{{i18n.t('common.close')}}</button></header>
 <div class="tour-stage">
  <canvas #canvas [class.hidden]="!loaded()" tabindex="0" [attr.aria-label]="i18n.label('Drag to look around or use arrow keys')" (pointerdown)="startDrag($event)" (pointermove)="drag($event)" (pointerup)="endDrag()" (pointercancel)="endDrag()" (keydown)="key($event)" (webglcontextlost)="contextLost()"></canvas>
  @if(!loaded()){<div class="tour-message" role="status">{{i18n.label(sceneFailed()?'Tour scene could not be loaded.':'Loading approved panorama.')}} @if(sceneFailed()){<button type="button" class="tour-action" (click)="select(sceneIndex())">{{i18n.t('common.retry')}}</button>}</div>}
 </div>
 <div class="tour-controls">
  <button type="button" class="tour-action" [disabled]="sceneIndex()<=0" (click)="select(sceneIndex()-1)">{{i18n.label('Previous scene')}}</button>
  <button type="button" class="tour-action" [disabled]="!loaded()" (click)="rotate(-25,0)">{{i18n.label('Look left')}}</button>
  <button type="button" class="tour-action" [disabled]="!loaded()" (click)="rotate(25,0)">{{i18n.label('Look right')}}</button>
  <button type="button" class="tour-action" [disabled]="!loaded()" (click)="rotate(0,15)">{{i18n.label('Look up')}}</button>
  <button type="button" class="tour-action" [disabled]="!loaded()" (click)="rotate(0,-15)">{{i18n.label('Look down')}}</button>
  <button type="button" class="tour-action" [disabled]="!loaded()" (click)="zoom(-10)">{{i18n.t('gallery.zoomIn')}}</button>
  <button type="button" class="tour-action" [disabled]="!loaded()" (click)="zoom(10)">{{i18n.t('gallery.zoomOut')}}</button>
  <button type="button" class="tour-action" [disabled]="!loaded()" (click)="resetView()">{{i18n.label('Reset view')}}</button>
  <button type="button" class="tour-action" [disabled]="sceneIndex()>=(tour()?.scenes?.length??1)-1" (click)="select(sceneIndex()+1)">{{i18n.label('Next scene')}}</button>
 </div>
 @if(loaded()&&links().length){<div class="tour-controls"><strong>{{i18n.label('Connected scenes')}}</strong>@for(l of links();track l.id){<button type="button" class="tour-action" (click)="follow(l.target)">{{i18n.t('gallery.position',{current:sceneNumber(l.target),total:tour()?.scenes?.length??0})}}</button>}</div>}
</dialog>`,styles:[`
.tour-summary{display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0;color:#52666b;font-size:12px}.tour-action{background:#fff;border:1px solid #cfded4;color:#17574d;border-radius:10px;padding:8px 13px;min-height:40px;font:inherit;font-weight:650;cursor:pointer}.tour-action:disabled{opacity:.5;cursor:default}.tour-action:focus-visible,canvas:focus-visible{outline:2px solid #136b60;outline-offset:2px}.tour-dialog{width:min(96vw,1000px);max-height:90dvh;border:0;border-radius:18px;background:#fafbf7;padding:15px;overflow:auto}.tour-dialog::backdrop{background:#122a2cdd}.tour-dialog header{display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;gap:12px}.tour-stage{position:relative;height:clamp(220px,53vh,520px);background:#16342e;border-radius:12px;overflow:hidden}.tour-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}.tour-stage canvas:active{cursor:grabbing}.tour-stage canvas.hidden{visibility:hidden}.tour-message{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;gap:12px;text-align:center;color:#fff;padding:12px}.tour-controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}.tour-controls strong{font-size:13px}
`]})
export class JgPublicTourComponent{
 readonly listingId=input.required<string>();readonly i18n=inject(LocaleService);private api=inject(JioGharApiClient);private destroy=inject(DestroyRef);
 readonly state=signal<'loading'|'ready'|'none'|'error'>('loading');readonly tour=signal<VerifiedTour|null>(null);readonly sceneIndex=signal(0);readonly loaded=signal(false);readonly sceneFailed=signal(false);
 readonly scene=computed(()=>this.tour()?.scenes[this.sceneIndex()]);readonly links=computed(()=>this.tour()?.links.filter(x=>x.from===this.scene()?.id)??[]);
 private reloadVersion=signal(0);private listingRevision=0;private sceneSub?:Subscription;private serial=0;private renderer?:PanoramaRenderer;private observer?:ResizeObserver;private camera={yaw:0,pitch:0,fov:90};private touch?:{x:number;y:number};private activeListing='';
 @ViewChild('dialog') private dialog?:ElementRef<HTMLDialogElement>;@ViewChild('canvas') private canvas?:ElementRef<HTMLCanvasElement>;@ViewChild('openButton') private openButton?:ElementRef<HTMLButtonElement>;
 constructor(){
  this.destroy.onDestroy(()=>this.dispose());
  effect(cleanup=>{
   const id=this.listingId();this.reloadVersion();this.close();this.activeListing=id;this.state.set('loading');this.tour.set(null);
   if(!validGalleryListingId(id)){this.state.set('error');return;}
   let more:Subscription|undefined;
   const sub=this.api.publicTourMetadata(id).subscribe({next:r=>{try{
    if(publicTourAvailability(id,r)==='none'){this.state.set('none');return;}
    more=forkJoin({version:this.api.publicListingRevision(id),media:this.api.approvedMedia(id)}).subscribe({next:v=>{try{const t=parsePublicTour(id,r,v.version,parseGalleryManifest(v.media));if(!t)throw Error('Tour unavailable');this.listingRevision=v.version;this.tour.set(t);this.state.set('ready');}catch{this.state.set('error');}},error:()=>this.state.set('error')});
   }catch{this.state.set('error');}},error:()=>this.state.set('error')});
   cleanup(()=>{sub.unsubscribe();more?.unsubscribe();this.dispose();});
  });
 }
 reload(){this.reloadVersion.update(x=>x+1);}
 open(){if(this.state()!=='ready'||!this.dialog?.nativeElement||!this.canvas?.nativeElement)return;this.dialog.nativeElement.showModal();this.select(0);}
 close(){this.dispose();if(this.dialog?.nativeElement.open)this.dialog.nativeElement.close();}
 closed(){this.dispose();this.openButton?.nativeElement.focus();}
 private dispose(){++this.serial;this.sceneSub?.unsubscribe();this.observer?.disconnect();this.renderer?.dispose();this.renderer=undefined;this.touch=undefined;this.loaded.set(false);}
 select(index:number){
  const scene=this.tour()?.scenes[index],canvas=this.canvas?.nativeElement,id=this.activeListing,version=this.listingRevision;
  if(!scene||!canvas||!this.dialog?.nativeElement.open)return;
  this.dispose();const seq=this.serial;this.sceneIndex.set(index);this.sceneFailed.set(false);this.camera={yaw:scene.yaw,pitch:scene.pitch,fov:scene.fov};
  this.sceneSub=forkJoin({version:this.api.publicListingRevision(id),blob:this.api.approvedPhotoBlob(scene.mediaId)}).subscribe({next:async v=>{
   if(seq!==this.serial)return;
   if(v.version!==version){this.sceneFailed.set(true);return;}
   let bitmap:ImageBitmap|undefined;
   try{bitmap=await createImageBitmap(v.blob);if(seq!==this.serial)return;if(bitmap.width!==scene.width||bitmap.height!==scene.height||Math.abs(bitmap.width/bitmap.height-2)>.02)throw Error('Invalid decoded panorama');this.renderer=new PanoramaRenderer(canvas);this.renderer.load(bitmap);this.loaded.set(true);this.render();if(typeof ResizeObserver!=='undefined'){this.observer=new ResizeObserver(()=>this.render());this.observer.observe(canvas);}}
   catch{if(seq===this.serial){this.loaded.set(false);this.sceneFailed.set(true);}}
   finally{bitmap?.close();}
  },error:()=>{if(seq===this.serial)this.sceneFailed.set(true);}});
 }
 private render(){try{this.renderer?.draw(this.camera.yaw,this.camera.pitch,this.camera.fov);}catch{this.loaded.set(false);this.sceneFailed.set(true);}}
 rotate(yaw:number,pitch:number){if(!this.loaded())return;this.camera.yaw=(this.camera.yaw+yaw+360)%360;this.camera.pitch=Math.max(-89,Math.min(89,this.camera.pitch+pitch));this.render();}
 zoom(delta:number){if(!this.loaded())return;this.camera.fov=Math.max(30,Math.min(120,this.camera.fov+delta));this.render();}
 resetView(){const s=this.scene();if(s){this.camera={yaw:s.yaw,pitch:s.pitch,fov:s.fov};this.render();}}
 startDrag(e:PointerEvent){if(!this.loaded())return;this.touch={x:e.clientX,y:e.clientY};(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);}
 drag(e:PointerEvent){if(!this.touch)return;const x=e.clientX,y=e.clientY;this.rotate((this.touch.x-x)*.25,(y-this.touch.y)*.25);this.touch={x,y};}
 contextLost(){this.loaded.set(false);this.sceneFailed.set(true);}
 endDrag(){this.touch=undefined;}
 key(e:KeyboardEvent){const directions:Record<string,[number,number]>={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,15],ArrowDown:[0,-15]};const d=directions[e.key];if(d){e.preventDefault();e.stopPropagation();this.rotate(...d);}}
 sceneNumber(id:string){return (this.tour()?.scenes.findIndex(s=>s.id===id)??-1)+1;}
 follow(id:string){const n=this.sceneNumber(id);if(n>0)this.select(n-1);}
}

