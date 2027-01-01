const fs=require('node:fs'),path=require('node:path'),test=require('node:test'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const web=path.join(root,'jioghar-web/projects/utilities/src/lib/locale-messages.ts');
const mobile=path.join(root,'jioghar-mobile/src/shared/ui/locale-messages.ts');
test('cross-platform locale resources are identical and three-way complete',()=>{
 const a=fs.readFileSync(web,'utf8').replace(/\r\n/g,'\n');const b=fs.readFileSync(mobile,'utf8').replace(/\r\n/g,'\n');
 assert.equal(a,b);const start=a.indexOf('={',a.indexOf('export const messages'))+1;const end=a.indexOf('};\nexport function normalizeLocale')+1;const rows=JSON.parse(a.slice(start,end));assert.ok(Object.keys(rows).length>250);
 const tokens=s=>[...s.matchAll(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g)].map(x=>x[1]).sort();
 for(const [k,v] of Object.entries(rows)){assert.equal(v.length,3,k);assert.ok(v.every(x=>typeof x==='string'&&x.trim()),k);assert.deepEqual(tokens(v[0]),tokens(v[1]),k);assert.deepEqual(tokens(v[0]),tokens(v[2]),k);assert.ok(/[\u0900-\u097f]/.test(v[2])||v[2]===v[0],k);}
});


test('admin static management labels, form fields and sidebar entries exist in locale resources',()=>{
 const a=fs.readFileSync(web,'utf8');const start=a.indexOf('={',a.indexOf('export const messages'))+1;const end=a.indexOf('};\nexport function normalizeLocale')+1;
 const entries=JSON.parse(a.slice(start,end));const labels=new Set(Object.values(entries).map(v=>v[0]));
 const feature=path.join(root,'jioghar-web/projects/staff-web/src/app');
 const contract=fs.readFileSync(path.join(feature,'features/management-action-contract.ts'),'utf8');
 const nav=fs.readFileSync(path.join(feature,'app.component.ts'),'utf8');
 const support=fs.readFileSync(path.join(feature,'features/support-queue.page.ts'),'utf8')+fs.readFileSync(path.join(feature,'features/lead-inbox.page.ts'),'utf8');
 const required=new Set([...contract.matchAll(/\baction\('([^']+)'/g),...contract.matchAll(/\b(?:f|choose|staff)\('[^']+','([^']+)'/g),...nav.matchAll(/label:'([^']+)'/g),...support.matchAll(/i18n\.label\('([^']+)'\)/g)].map(m=>m[1]));
 assert.ok(required.size>150);assert.deepEqual([...required].filter(s=>!labels.has(s)).sort(),[]);
});
test('every support enum is localized in Marathi while English machine values stay out of user-facing status labels',()=>{
 const {localizeStatus}=require(web);
 for(const v of ['Open','Assigned','Resolved','Closed','General','DocumentDispute','PaymentDispute','PostPossessionGrievance','PrivacyRights','New','Qualified','VisitPlanned','OfferRaised','Converted','Lost'])assert.match(localizeStatus('mr-IN',v),/[\u0900-\u097f]/,v);
});
