import {inject as injectLocale} from '@angular/core';
import {LocaleService} from 'utilities';
import {Component,inject,signal} from '@angular/core';
import {ReactiveFormsModule,FormBuilder,Validators} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {AuthStateService} from 'auth';
import {JioGharApiClient} from 'api-client';
import {PropertyImportRowDto,PropertyImportDryRunDto} from 'models';
import {ScopedRead} from './scoped-read';

export const IMPORT_COLUMNS=['pincode','buildingOrSocietyName','privateUnitNumber','ownerUserId','locality','category','areaValue','transactionType','askingAmountPaise','headline'];
export function mapTemplateHeaders(headers:string[]):number[]{const normalized=headers.map(h=>h.trim().toLowerCase());return IMPORT_COLUMNS.map(name=>normalized.indexOf(name.toLowerCase()));}
export function parseCsv(text:string):string[][]{
 const result:string[][]=[];let fields:string[]=[],field='',quoted=false,closed=false;
 for(let i=0;i<text.length;i++){const ch=text[i];
  if(quoted){if(ch==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=ch;continue;}
  if(ch===','||ch==='\r'||ch==='\n'){fields.push(field);field='';closed=false;if(ch!==','){if(ch==='\r'&&text[i+1]==='\n')i++;if(fields.some(v=>v.trim()))result.push(fields);fields=[];}continue;}
  if(closed)throw Error('Unexpected text after quoted field.');
  if(ch==='"'){if(field.length)throw Error('Unexpected quote in CSV.');quoted=true;}else field+=ch;
 }
 if(quoted)throw Error('Unclosed quoted field.');
 fields.push(field);if(fields.some(v=>v.trim()))result.push(fields);return result;
}
export function validateImport(rows:string[][],mapping:number[]):{row:number;issues:string[]}[]{
 const seen=new Set<string>();return rows.slice(1).map((r,i)=>{const issues:string[]=[];const [pin,building,unit]=mapping.map(n=>(r[n]??'').trim());if(r.length!==rows[0].length)issues.push('Column count differs from header');if(!/^\d{6}$/.test(pin))issues.push('Six-digit PIN required');if(!building)issues.push('Building required');if(!unit)issues.push('Unit reference required');if(pin&&building&&unit){const key=[pin,building,unit].map(v=>v.toLowerCase()).join('|');if(seen.has(key))issues.push('Duplicate within file');seen.add(key);}return {row:i+2,issues};});
}
export function mapImportRow(row:string[],mapping:number[]):PropertyImportRowDto|null{
 const [pincode,buildingOrSocietyName,privateUnitNumber,ownerUserId,locality,category,area,transaction,amount,headline]=mapping.map(i=>(row[i]??'').trim());
 const areaValue=Number(area),askingAmountPaise=Number(amount);
 if(!/^\d{6}$/.test(pincode)||!buildingOrSocietyName||!privateUnitNumber||!locality||!headline||!(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ownerUserId))||!['1','2','3'].includes(category)||!['1','2'].includes(transaction)||!/^\d+(\.\d+)?$/.test(area)||!Number.isFinite(areaValue)||areaValue<=0||!/^\d+$/.test(amount)||!Number.isSafeInteger(askingAmountPaise)||askingAmountPaise<=0)return null;
 return {pincode,buildingOrSocietyName,privateUnitNumber,ownerUserId,locality,category:Number(category),areaValue,transactionType:Number(transaction),askingAmountPaise,headline};
}
export function verifyDryRun(receipt:PropertyImportDryRunDto,source:string,rows:PropertyImportRowDto[]):boolean{
 return receipt?.sourceName===source&&receipt.totalRows===rows.length&&Array.isArray(receipt.results)&&receipt.results.length===rows.length&&new Set(receipt.results.map(r=>r.rowIndex)).size===rows.length&&receipt.results.every(r=>Number.isInteger(r.rowIndex)&&r.rowIndex>=0&&r.rowIndex<rows.length&&r.pincode===rows[r.rowIndex].pincode&&r.buildingOrSocietyName===rows[r.rowIndex].buildingOrSocietyName&&typeof r.valid==='boolean'&&typeof r.status==='string');
}
@Component({standalone:true,imports:[RouterLink,ReactiveFormsModule],template:`
 <div class="jg-page"><div class="jg-actions"><a class="jg-action-secondary" routerLink="/admin/import/history">View persisted import history</a></div><a routerLink="/configuration">{{i18n.t('staff.configuration')}}</a><h1>Authorized property data import</h1>
 <section class="jg-panel"><h2>Source and permission</h2><div class="jg-actions"><button type="button" class="jg-action-secondary" (click)="downloadTemplate()">Download CSV template</button><span class="jg-copy">10 required property fields; no personal documents.</span></div><p>Only use owner-authorized property inventory. Local validation does not transmit data. Server dry-run sends only the mapped authorized rows to JioGhar for validation; it does not create or publish records. Do not include identity documents, mobile numbers or bank data.</p>
 <form [formGroup]="form" class="jg-page"><label class="jg-field">Source reference<input formControlName="source" maxlength="120"/></label><label><input type="checkbox" formControlName="authorized"/> I have authority to use this source.</label>
 <label class="jg-field">CSV file (up to 1 MB)<input type="file" accept=".csv,text/csv" [disabled]="form.invalid||busy()" (change)="choose($event)"/></label></form>
 @if(busy()){<p role="status">Reading local file…</p>}@if(error()){<p role="alert" class="jg-state-error">{{i18n.label(error())}}</p>}</section>
 @if(fileActive()&&headers().length){<section class="jg-panel"><h2>Map property columns</h2><div class="jg-grid-responsive">@for(label of labels;track $index;let i=$index){<label class="jg-field">{{label}}<select [value]="mapping()[i]" (change)="map(i,$event)"><option value="-1">Select column</option>@for(h of headers();track $index;let j=$index){<option [value]="j">{{h}}</option>}</select></label>}</div><div class="jg-actions"><button class="jg-action" [disabled]="form.invalid||!validMapping()" (click)="validate()">Run local preflight</button><button class="jg-action-secondary" (click)="reset()">Clear file</button></div></section>}
 @if(fileActive()?results():null;as data){<section class="jg-panel"><h2>Preflight results</h2><p>{{data.length}} rows checked · {{passed()}} locally valid · {{data.length-passed()}} need correction</p>@if(data.length===passed()){<p>No local checks failed. Server validation is still required.</p>}@else{<ul>@for(r of failures().slice(0,100);track r.row){<li>Row {{r.row}}: {{r.issues.join('; ')}}</li>}</ul>@if(failures().length>100){<p>Showing first 100 failing rows.</p>}}</section>}
 <section class="jg-panel"><h2>Server import</h2><p>Run the server duplicate and service-zone validation after all local checks pass. Import execution remains unavailable until the server supplies an approved batch reference and idempotency safeguards. No records are created by dry-run.</p><button class="jg-action" [disabled]="!canDryRun()||server.loading()" (click)="dryRun()">{{server.loading()?'Checking records...':'Run server dry-run'}}</button>
@if(server.loading()){<p role="status">Validating authorized rows against the database.</p>}@else if(server.error()){<p class="jg-state-error" role="alert">{{server.error()}}</p>}@else {@if(server.data();as receipt){@if(canDryRun()&&receipt.sourceName===form.controls.source.value.trim()&&serverKey()===batchKey()){<h3>Server validation</h3><p>{{receipt.totalRows}} rows checked. No records were imported.</p>@for(r of receipt.results;track r.rowIndex){<article class="jg-record-row"><strong>CSV row {{r.rowIndex+2}}</strong><p>{{r.valid?'Server checks passed':'Needs correction'}} · {{i18n.status(r.status)}}</p></article>}}}}
<a routerLink="/configuration" class="jg-action-secondary">Return to configurations</a></section></div>
 `})
export class AuthorizedImportPage{
 readonly i18n=injectLocale(LocaleService);

 private auth=inject(AuthStateService);private api=inject(JioGharApiClient);private fb=inject(FormBuilder);readonly server=new ScopedRead<PropertyImportDryRunDto>();readonly serverKey=signal('');private rows:string[][]=[];private seq=0;private fileGeneration=signal<number|null>(null);fileActive(){return this.fileGeneration()===this.auth.sessionGeneration()&&this.auth.hasAnyRole(['Administrator']);}
 readonly form=this.fb.nonNullable.group({source:['',[Validators.required,Validators.pattern(/\S/),Validators.maxLength(120)]],authorized:[false,Validators.requiredTrue]});
 readonly headers=signal<string[]>([]);readonly labels=['PIN code','Building / society','Private unit reference','Owner account UUID','Locality','Category (1 apartment, 2 house, 3 commercial)','Carpet area (sq ft)','Transaction (1 sale, 2 rent)','Asking amount (integer paise)','Headline'];readonly mapping=signal(Array<number>(10).fill(-1));readonly results=signal<ReturnType<typeof validateImport>|null>(null);readonly busy=signal(false);readonly error=signal('');
 downloadTemplate(){if(!this.auth.hasAnyRole(['Administrator']))return;const url=URL.createObjectURL(new Blob([IMPORT_COLUMNS.join(',')+'\r\n'],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='jioghar-property-import-template.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 passed(){return (this.results()??[]).filter(r=>!r.issues.length).length;}failures(){return (this.results()??[]).filter(r=>r.issues.length);}
 validMapping(){return this.mapping().every(v=>v>=0)&&new Set(this.mapping()).size===this.labels.length;}
 map(i:number,event:Event){this.mapping.update(v=>v.map((old,j)=>i===j?Number((event.target as HTMLSelectElement).value):old));this.results.set(null);this.serverKey.set('');}
 reset(){this.seq++;this.fileGeneration.set(null);this.rows=[];this.headers.set([]);this.mapping.set(Array<number>(10).fill(-1));this.serverKey.set('');this.results.set(null);this.busy.set(false);this.error.set('');}
 async choose(event:Event){const input=event.target as HTMLInputElement,file=input.files?.[0];this.reset();input.value='';if(!file||this.form.invalid||!this.auth.hasAnyRole(['Administrator']))return;if(!/\.csv$/i.test(file.name)||file.size>1024*1024){this.error.set('Choose a CSV file under 1 MB.');return;}const current=++this.seq,gen=this.auth.sessionGeneration();this.busy.set(true);try{const rows=parseCsv((await file.text()).replace(/^\uFEFF/,''));if(current!==this.seq||gen!==this.auth.sessionGeneration())return;if(rows.length<2||rows.length>101)throw Error('Supply a header and 1–100 rows.');const headers=rows[0].map(v=>v.trim());if(headers.some(v=>!v)||new Set(headers.map(v=>v.toLowerCase())).size!==headers.length)throw Error('Headers must be distinct and non-empty.');this.rows=rows;this.fileGeneration.set(gen);this.headers.set(headers);this.mapping.set(mapTemplateHeaders(headers));}catch(e){if(current===this.seq)this.error.set(e instanceof Error?e.message:'Unable to read CSV.');}finally{if(current===this.seq)this.busy.set(false);}}
 batchKey(){return JSON.stringify([this.seq,this.mapping(),this.form.controls.source.value.trim()]);}
 canDryRun(){return this.fileActive()&&this.form.valid&&this.validMapping()&&!!this.results()?.length&&this.failures().length===0;}
 dryRun(){if(!this.canDryRun())return;const rows=this.rows.slice(1).map(r=>mapImportRow(r,this.mapping()));if(rows.some(r=>r===null))return;const payload=rows as PropertyImportRowDto[],source=this.form.controls.source.value.trim();this.serverKey.set(this.batchKey());this.server.load(()=>this.api.propertyImportDryRun(source,payload),['Administrator'],r=>verifyDryRun(r,source,payload));}
 validate(){if(this.fileActive()&&!this.form.invalid&&this.validMapping()&&this.rows.length){this.serverKey.set('');this.results.set(validateImport(this.rows,this.mapping()).map((r,i)=>({...r,issues:mapImportRow(this.rows[i+1],this.mapping())?r.issues:[...r.issues,'Required property fields, owner UUID, category, transaction, area or paise amount invalid']})));}}
}
