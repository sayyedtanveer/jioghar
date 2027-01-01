import {LocaleService,toServerLocale} from 'utilities';
import {AfterViewInit,Component,OnInit,DestroyRef,effect,untracked,ElementRef,ViewChild,computed,inject,input,signal} from '@angular/core';
import {DOCUMENT,NgTemplateOutlet} from '@angular/common';
import {ActivatedRoute,Router,RouterLink} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {Subscription,catchError,map,throwError,of,switchMap,skip} from 'rxjs';
import {JioGharApiClient} from 'api-client';
import {AuthStateService} from 'auth';
import {AdvancedPage,ComparableListingDto,FilterOption,LiveHome,PublishedAttribute,SearchFilters,ServiceZoneDto,advancedQuery,changeIntent,hasAttributes,optionAvailable,parseExtras,chosen,chips,coverPhoto,emptySearch,needsAdvanced,readLegacyHomes,searchGroups,toggle,validSearch,validateAdvancedPage} from 'models';
import {FavoritesState} from './favorites.state';
import {validComparison} from './discovery-refinements';

@Component({selector:'jg-approved-property-photo',standalone:true,template:`@if(src()&&!failed()){<img [src]="src()" [alt]="caption()||i18n.label('Approved property photograph')" loading="lazy" decoding="async" (error)="failed.set(true)"/>}@else{<div class="photo-placeholder" role="img" [attr.aria-label]="i18n.label('Approved photograph unavailable')"><span aria-hidden="true">⌂</span><small>{{i18n.label('Approved photograph unavailable')}}</small></div>}`,styles:[':host{display:block;width:100%;height:100%}img{display:block;width:100%;height:100%;object-fit:cover}.photo-placeholder{display:grid;place-content:center;justify-items:center;gap:8px;background:#e8eee8;color:#52666b;width:100%;height:100%;text-align:center;padding:8px}.photo-placeholder span{font-size:42px;color:#6c8b7c}.photo-placeholder small{font-size:12px}']})
export class ApprovedPropertyPhoto implements AfterViewInit {
 readonly i18n=inject(LocaleService);
 readonly listingId=input.required<string>(); readonly count=input<number|undefined>(undefined);readonly probe=input(false);
 private readonly api=inject(JioGharApiClient);private readonly host=inject(ElementRef<HTMLElement>);private readonly destroy=inject(DestroyRef);
 readonly src=signal('');readonly failed=signal(false);readonly caption=signal('');
 ngAfterViewInit(){if(!this.count()&&!this.probe())return;this.destroy.onDestroy(()=>{if(this.src())URL.revokeObjectURL(this.src());});const request=()=>this.api.approvedMedia(this.listingId()).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:rows=>{const cover=coverPhoto(rows);if(cover){this.caption.set(cover.caption||'');this.api.approvedPhotoBlob(cover.id).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:blob=>this.src.set(URL.createObjectURL(blob)),error:()=>this.failed.set(true)});}},error:()=>this.failed.set(true)});
 if(typeof IntersectionObserver==='undefined'){request();return;}const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();request();}},{rootMargin:'180px'});observer.observe(this.host.nativeElement);this.destroy.onDestroy(()=>observer.disconnect());}
}
type Result={rows:LiveHome[];total:number|null;basic:boolean;facets:AdvancedPage['facets']};
let backState:{f:SearchFilters;page:number;y:number}|null=null;
@Component({standalone:true,providers:[FavoritesState],imports:[RouterLink,NgTemplateOutlet,ApprovedPropertyPhoto],templateUrl:'./premium-discover.page.html',styleUrl:'./premium-discover.page.css'})
export class PremiumDiscoverPage implements OnInit {
 private readonly api=inject(JioGharApiClient);private readonly destroy=inject(DestroyRef);private readonly route=inject(ActivatedRoute);private readonly router=inject(Router);private readonly doc=inject(DOCUMENT);
 readonly auth=inject(AuthStateService);readonly favorites=inject(FavoritesState);
 readonly i18n=inject(LocaleService);readonly showResults=signal(false);
 private definitionLocale=toServerLocale(this.i18n.locale());
 constructor(){effect(()=>{const lang=toServerLocale(this.i18n.locale());if(lang!==this.definitionLocale){this.definitionLocale=lang;untracked(()=>this.loadDefinitions());}});}
 zoneValue(){return this.zones().some(z=>z.name===this.draft().locality)?this.draft().locality:'';}
 chooseZone(e:Event){const val=(e.target as HTMLSelectElement).value;if(val&&!this.zones().some(z=>z.name===val))return;this.draft.update(f=>({...f,locality:val,pin:''}));}
 chooseType(e:Event){const val=(e.target as HTMLSelectElement).value;if(!['','ResidentialApartment','IndependentHouse','CommercialOfficeShop'].includes(val))return;this.draft.update(f=>({...f,types:val?[val]:[]}));}
 quickBhk(){const f=this.draft();return f.extra['attr:bhk_config']||f.exactBhk.length>1?'custom':f.bedrooms||f.exactBhk[0]||'';}
 chooseBhk(e:Event){const val=(e.target as HTMLSelectElement).value;if(!['','1','2','3','4'].includes(val))return;this.draft.update(f=>{const extra={...f.extra};delete extra['attr:bhk_config'];return {...f,bedrooms:val==='4'?'4':'',exactBhk:['1','2','3'].includes(val)?[val]:[],extra};});}
 budgetOptions(){return this.draft().intent==='Rent'?['15000','25000','35000','50000']:['5000000','7500000','10000000','20000000'];}
 quickBudget(){const f=this.draft();return f.min||f.max&&!this.budgetOptions().includes(f.max)?'custom':f.max;}
 chooseBudget(e:Event){const val=(e.target as HTMLSelectElement).value;if(val&&!this.budgetOptions().includes(val))return;this.draft.update(f=>({...f,min:'',max:val}));}
 changeSearchIntent(e:Event){const val=(e.target as HTMLSelectElement).value;if(val==='Sale'||val==='Rent')this.mode(val);}
 browse(intent:'Sale'|'Rent'){this.mode(intent);if(!this.showResults())this.apply();}
 returnHome(){this.showResults.set(false);this.dialog?.nativeElement.close();void this.router.navigate(['/discover'],{replaceUrl:true});this.doc.defaultView?.scrollTo(0,0);}

 readonly groups=searchGroups;readonly applied=signal(emptySearch());readonly draft=signal(emptySearch());
 readonly page=signal(1);readonly result=signal<Result|null>(null);readonly loading=signal(false);readonly error=signal('');
 readonly definitions=signal<PublishedAttribute[]>([]);readonly definitionError=signal(false);
 readonly zones=signal<ServiceZoneDto[]>([]);readonly zonesError=signal(false);
 readonly active=computed(()=>chips(this.applied()));readonly count=computed(()=>this.active().length+Number(!!(this.applied().min||this.applied().max))+Number(!!(this.applied().areaMin||this.applied().areaMax||this.applied().areaBasis))+Number(!!this.applied().depositMax));
 readonly valid=computed(()=>validSearch(this.draft()));readonly mapView=signal(false);readonly listView=signal(false);
 readonly selected=signal<string[]>([]);readonly compared=signal<ComparableListingDto[]>([]);readonly compareError=signal('');readonly compareLoading=signal(false);
 readonly displayed=computed(()=>this.result()?.rows??[]);
 @ViewChild('filterDialog') dialog?:ElementRef<HTMLDialogElement>;@ViewChild('results') results?:ElementRef<HTMLElement>;
 private request?:Subscription;private definitionRequest?:Subscription;private comparisonRequest?:Subscription;private restoreY=0;
 ngOnInit(){const q=this.route.snapshot.queryParamMap; if(!q.has('smart')&&(q.has('basis')||q.has('areaMin')||q.has('areaMax'))){void this.router.navigate(['/search'],{queryParams:this.route.snapshot.queryParams,replaceUrl:true});return;}
  const f=emptySearch(q.get('intent')==='rent'?'Rent':'Sale');const types=q.get('types')??q.get('type')??'';
  const restored:SearchFilters={...f,locality:(q.get('locality')??'').slice(0,120),pin:q.get('pin')??'',min:q.get('min')??'',max:q.get('max')??'',bedrooms:q.get('bedrooms')??'',types:types.split(',').filter(Boolean),furnishing:q.get('furnishing')??'',flags:(q.get('flags')??'').split(',').filter(Boolean),sort:q.get('sort')==='low'?'price_asc':q.get('sort')==='high'?'price_desc':q.get('sort')==='area'?'area_desc':'newest',exactBhk:(q.get('bhk')??'').split(',').filter(Boolean),areaMin:q.get('areaMin')??'',areaMax:q.get('areaMax')??'',areaBasis:q.get('basis')??'',areaUnit:q.get('unit')==='SqM'?'SqM':'SqFt',depositMax:q.get('depositMax')??'',extra:parseExtras(q.get('extra'))};
  const previous=backState;backState=null;const chosenState=previous&&!q.keys.length?previous.f:validSearch(restored)?restored:f;
  const parsedPage=Number(q.get('page')??1);this.page.set(previous&&!q.keys.length?previous.page:Number.isSafeInteger(parsedPage)&&parsedPage>0&&parsedPage<10000?parsedPage:1);this.restoreY=previous&&!q.keys.length?previous.y:0;
  this.applied.set(chosenState);this.draft.set({...chosenState});this.showResults.set(q.keys.length>0||!!previous);if(this.showResults())this.load();this.loadDefinitions();this.loadZones();this.favorites.connect();this.route.queryParamMap.pipe(skip(1),takeUntilDestroyed(this.destroy)).subscribe(params=>{if(!params.keys.length)this.showResults.set(false);});
 }
 private syncUrl(){const f=this.applied();void this.router.navigate([],{relativeTo:this.route,replaceUrl:true,queryParams:{smart:1,intent:f.intent==='Rent'?'rent':'buy',locality:f.locality||null,pin:f.pin||null,min:f.min||null,max:f.max||null,types:f.types.join(',')||null,bedrooms:f.bedrooms||null,furnishing:f.furnishing||null,flags:f.flags.join(',')||null,bhk:f.exactBhk.join(',')||null,areaMin:f.areaMin||null,areaMax:f.areaMax||null,basis:f.areaBasis||null,unit:f.areaUnit==='SqM'?'SqM':null,depositMax:f.depositMax||null,extra:Object.keys(f.extra).length?JSON.stringify(f.extra):null,sort:f.sort==='price_asc'?'low':f.sort==='price_desc'?'high':f.sort==='area_desc'?'area':null,page:this.page()>1?this.page():null}})}
 load(){this.request?.unsubscribe();this.comparisonRequest?.unsubscribe();this.compared.set([]);this.compareError.set('');this.compareLoading.set(false);this.selected.set([]);const f=this.applied(),page=this.page();this.loading.set(true);this.result.set(null);this.error.set('');
  this.request=(hasAttributes(f)?this.api.attributeDefinitions(f.intent,toServerLocale(this.i18n.locale())):of([] as PublishedAttribute[])).pipe(switchMap(defs=>this.api.advancedSearch(advancedQuery(f,page,defs))),map(raw=>{const r=validateAdvancedPage(raw,f,page);return {rows:r.items,total:r.totalCount,basic:false,facets:r.facets} as Result;}),catchError(err=>{
   if(needsAdvanced(f)||page!==1||f.locality.includes(','))return throwError(()=>err);
   return this.api.searchPublishedListings({transactionType:f.intent==='Rent'?2:1,locality:f.locality,pincode:f.pin}).pipe(map(rows=>({rows:readLegacyHomes(rows,f),total:null,basic:true,facets:{}} as Result)));
  }),takeUntilDestroyed(this.destroy)).subscribe({next:r=>{this.result.set(r);this.loading.set(false);if(this.restoreY){const y=this.restoreY;this.restoreY=0;this.doc.defaultView?.requestAnimationFrame(()=>this.doc.defaultView?.scrollTo(0,y));}},error:()=>{this.loading.set(false);this.error.set('Smart search is temporarily unavailable. Your filters are retained. Retry or switch to basic search.');}});
 }
 loadDefinitions(){this.definitionRequest?.unsubscribe();this.definitions.set([]);this.definitionError.set(false);this.definitionRequest=this.api.attributeDefinitions(this.applied().intent,toServerLocale(this.i18n.locale())).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:rows=>{if(!Array.isArray(rows)){this.definitionError.set(true);return;}this.definitions.set(rows.filter(x=>x&&typeof x.attributeKey==='string'&&typeof x.displayName==='string'&&x.isSearchable===true&&x.isFacetable===true));},error:()=>this.definitionError.set(true)});}
 loadZones(){this.zonesError.set(false);this.api.getServiceZones().pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>this.zones.set(r),error:()=>this.zonesError.set(true)});}
 change(k:'locality'|'pin'|'min'|'max'|'areaMin'|'areaMax'|'areaBasis'|'areaUnit'|'depositMax',e:Event){this.draft.update(f=>({...f,[k]:(e.target as HTMLInputElement).value}));}
 checked(o:FilterOption){return chosen(this.draft(),o);}
 pendingReason(o:FilterOption){return ['arrangement','minLeaseMonths','maxLockInMonths'].includes(o.key??'')&&this.draft().intent!=='Rent'?'Rent only':o.key==='attr'?'Metadata pending':'Pending';} available(o:FilterOption){return optionAvailable(o,this.definitions())&&this.pendingReason(o)!=='Rent only';} choose(o:FilterOption){if(this.available(o))this.draft.update(f=>toggle(f,o));}
 resetDraft(){const f=this.draft();this.draft.set({...emptySearch(f.intent),locality:f.locality,pin:f.pin,sort:f.sort});}
 showFilters(){this.draft.set({...this.applied()});if((this.doc.defaultView?.innerWidth??1024)<650)this.dialog?.nativeElement.showModal();else this.results?.nativeElement.scrollIntoView({behavior:'smooth',block:'start'});}
 close(){this.dialog?.nativeElement.close();this.draft.set({...this.applied()});}
 apply(){if(!this.valid())return;const wasHome=!this.showResults();this.showResults.set(true);const old=this.applied().intent;const f=this.draft();this.applied.set({...f,locality:f.locality.trim(),min:f.min.trim(),max:f.max.trim()});this.page.set(1);this.dialog?.nativeElement.close();this.syncUrl();this.load();if(old!==f.intent)this.loadDefinitions();if(wasHome)this.doc.defaultView?.scrollTo(0,0);}
 mode(intent:'Sale'|'Rent'){if(this.draft().intent===intent)return;this.draft.update(f=>({...changeIntent(f,intent),min:'',max:''}));if(this.showResults())this.apply();}
 clearAll(){this.draft.set({...emptySearch(this.applied().intent),locality:this.applied().locality,pin:this.applied().pin});this.apply();}
 remove(o:FilterOption){this.draft.set(toggle(this.applied(),o));this.apply();}
 clearArea(){this.draft.set({...this.applied(),areaMin:'',areaMax:'',areaBasis:''});this.apply();} clearDeposit(){this.draft.set({...this.applied(),depositMax:''});this.apply();} clearBudget(){this.draft.set({...this.applied(),min:'',max:''});this.apply();}
 changeSort(e:Event){const sort=(e.target as HTMLSelectElement).value;if(sort!=='newest'&&sort!=='price_asc'&&sort!=='price_desc'&&sort!=='area_desc')return;this.draft.set({...this.applied(),sort});this.apply();}
 nextPage(delta:number){const page=this.page()+delta;if(page<1)return;this.page.set(page);this.syncUrl();this.load();this.results?.nativeElement.scrollIntoView({block:'start'});}
 zone(z:ServiceZoneDto){this.draft.set({...this.applied(),locality:z.name,pin:''});this.apply();}
 money(paise:number){return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2}).format(paise/100);}
 budget(min:string,max:string){return min&&max&&validSearch(this.draft())?this.money(Number(min)*100)+' – '+this.money(Number(max)*100):min||max?'Custom budget':'Any budget';}
 readable(v:string){const known:Record<string,string>={ResidentialApartment:'property.apartment',IndependentHouse:'property.house',CommercialOfficeShop:'property.commercial',Unfurnished:'filters.unfurnished',SemiFurnished:'filters.semi',FullyFurnished:'filters.full',Carpet:'filters.carpet',BuiltUp:'filters.builtUp',SuperBuiltUp:'filters.superBuilt'};return known[v]?this.i18n.t(known[v]):v.replace(/([a-z])([A-Z])/g,'$1 $2');}
 features(h:LiveHome){return [h.furnishing&&h.furnishing!=='Unknown'?this.readable(h.furnishing):'',h.petFriendly===true?'Pet friendly':'',h.parkingType&&h.parkingType!=='Unknown'?h.parkingType+' parking':'',h.hasEvCharging===true?'EV charging':'',h.hasStepFreeAccess===true?'Step-free access':'',h.has360Tour===true?'360° tour':'',h.hasVideo===true?'Video':'',h.hasFloorPlan===true?'Floor plan':''].filter(Boolean);}
 facetCount(o:FilterOption):number|null{const keys=o.key==='types'?'byCategory':o.key==='furnishing'?'byFurnishing':o.key==='exactBhk'?'byBedrooms':null;if(!keys)return null;const counts=this.result()?.facets[keys];return counts?.find(c=>c.key===o.value)?.count??null;}
 remember(){backState={f:this.applied(),page:this.page(),y:this.doc.defaultView?.scrollY??0};}
 basicQuery(){const f=this.applied();return {intent:f.intent==='Rent'?'rent':'buy',locality:f.locality||null,pin:f.pin||null,min:f.min||null,max:f.max||null,type:f.types.length===1?f.types[0]:null,basis:f.areaBasis||null,areaMin:f.areaMin?String(Math.ceil(Number(f.areaMin)*(f.areaUnit==='SqM'?10.7639:1)*100)/100):null,areaMax:f.areaMax?String(Math.floor(Number(f.areaMax)*(f.areaUnit==='SqM'?10.7639:1)*100)/100):null,sort:f.sort==='price_asc'?'low':f.sort==='price_desc'?'high':null};}
 hasLocation(h:LiveHome){return Number.isFinite(h.approxLatitude)&&Number.isFinite(h.approxLongitude)&&Math.abs(h.approxLatitude)<=90&&Math.abs(h.approxLongitude)<=180;}
 mapLink(h:LiveHome){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(h.approxLatitude.toFixed(2)+','+h.approxLongitude.toFixed(2));}
 toggleCompare(id:string){if(!this.displayed().some(h=>h.id===id))return;const selected=this.selected();this.selected.set(selected.includes(id)?selected.filter(x=>x!==id):selected.length<3?[...selected,id]:selected);this.loadCompare();}
 clearCompare(){this.selected.set([]);this.loadCompare();}
 loadCompare(){this.comparisonRequest?.unsubscribe();this.compared.set([]);this.compareError.set('');const ids=this.selected();this.compareLoading.set(!!ids.length);if(!ids.length)return;this.comparisonRequest=this.api.compareListings(ids).pipe(takeUntilDestroyed(this.destroy)).subscribe({next:r=>{this.compareLoading.set(false);if(!validComparison(r,ids)){this.compareError.set('Comparison could not be verified.');return;}this.compared.set(ids.flatMap(id=>r.filter(x=>x.id===id)));},error:()=>{this.compareLoading.set(false);this.compareError.set('Comparison unavailable.');}});}
}
