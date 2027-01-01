import {parseCsv,validateImport,mapImportRow,verifyDryRun,mapTemplateHeaders,IMPORT_COLUMNS} from './authorized-import.page';
describe('authorized local CSV preflight',()=>{
 it('handles quoted commas, escaped quotes and CRLF',()=>expect(parseCsv('PIN,Building,Unit\r\n410206,"Home, ""A""",7\r\n')).toEqual([['PIN','Building','Unit'],['410206','Home, "A"','7']]));
 it('rejects malformed quoted fields',()=>expect(()=>parseCsv('PIN,"building')).toThrow());
 it('reports duplicate and malformed rows without sending data',()=>{
 const rows=parseCsv('PIN,Building,Unit\n410206,Home,7\n410206,home,7\ninvalid,Home,\n410206,Home');
 const result=validateImport(rows,[0,1,2]);
 expect(result[0].issues).toEqual([]);expect(result[1].issues).toContain('Duplicate within file');expect(result[2].issues).toContain('Six-digit PIN required');expect(result[3].issues).toContain('Column count differs from header');
 });
});

describe('authorized server preflight',()=>{
 const map=Array.from({length:10},(_,i)=>i);
 const row=['410206','Building A','Unit 1','11111111-1111-4111-8111-111111111111','Panvel','1','650.5','1','100000000','Home'];
 it('maps exact integer paise and rejects invalid amounts and enum values',()=>{
  expect(mapImportRow(row,map)?.askingAmountPaise).toBe(100000000);
  expect(mapImportRow(row.map((v,i)=>i===8?'12.34':v),map)).toBeNull();
  expect(mapImportRow(row.map((v,i)=>i===5?'4':v),map)).toBeNull();
 });
 it('rejects stale or mismatched server validation receipts',()=>{
  const r=mapImportRow(row,map)!;const receipt={sourceName:'QA',totalRows:1,results:[{rowIndex:0,pincode:r.pincode,buildingOrSocietyName:r.buildingOrSocietyName,valid:true,status:'VALID'}]};
  expect(verifyDryRun(receipt,'QA',[r])).toBeTrue();
  expect(verifyDryRun(receipt,'Other',[r])).toBeFalse();
  expect(verifyDryRun({...receipt,results:[{...receipt.results[0],rowIndex:1}]},'QA',[r])).toBeFalse();
 });
});
describe('authorized CSV template',()=>{
 it('maps exact template columns including reordered headers',()=>{expect(mapTemplateHeaders(IMPORT_COLUMNS)).toEqual(Array.from({length:10},(_,i)=>i));expect(mapTemplateHeaders([...IMPORT_COLUMNS].reverse())).toEqual(Array.from({length:10},(_,i)=>9-i));expect(mapTemplateHeaders(['pincode'])[1]).toBe(-1);});
});