/** Public aggregate only; never return suppressed cell dimensions or unrecognized data. */
export type DemandBoardView={threshold:number;freshnessUtc:string;cells:{intent:'Sale'|'Rent';bedrooms:number|null;count:number}[]};
export function projectDemandBoard(raw:unknown):DemandBoardView|null{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
 const r=raw as Record<string,unknown>,threshold=r['minCellThreshold'],fresh=r['freshnessUtc'];
 if(typeof threshold!=='number'||!Number.isSafeInteger(threshold)||threshold<5||typeof fresh!=='string'||!Number.isFinite(Date.parse(fresh))||!Array.isArray(r['cells'])||r['cells'].length>200)return null;
 const cells:DemandBoardView['cells']=[],seen=new Set<string>();
 for(const rawCell of r['cells']){
  if(!rawCell||typeof rawCell!=='object'||Array.isArray(rawCell))return null;
  const c=rawCell as Record<string,unknown>;
  if(c['suppressed']===true){if(c['demandCount']!==null)return null;continue;}
  const intent=c['transactionType'],bedrooms=c['minBedrooms'],count=c['demandCount'];
  if(c['suppressed']!==false||(intent!=='Sale'&&intent!=='Rent')||(bedrooms!==null&&(typeof bedrooms!=='number'||!Number.isInteger(bedrooms)||bedrooms<0||bedrooms>100))||typeof count!=='number'||!Number.isSafeInteger(count)||count<threshold)return null;
  const key=intent+':'+bedrooms;if(seen.has(key))return null;seen.add(key);cells.push({intent,bedrooms,count});
 }
 return {threshold,freshnessUtc:fresh,cells};
}
