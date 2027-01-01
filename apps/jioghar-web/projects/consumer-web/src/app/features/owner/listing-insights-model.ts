/** Owner insight receipt: do not synthesize missing counts or cross-property data. */
export const insightId=(value:unknown):value is string=>typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
export const insightKeys=['deduplicatedViews','saves','enquiries','visits','offers'] as const;
export type InsightKey=typeof insightKeys[number];
export type ListingInsights=Record<InsightKey,number>&{listingId:string;freshnessUtc:string};
export function listingInsights(value:unknown,id:string):ListingInsights|null{
 if(!insightId(id)||!value||typeof value!=='object')return null;
 const r=value as Record<string,unknown>;
 if(r['listingId']!==id||typeof r['freshnessUtc']!=='string'||!Number.isFinite(Date.parse(r['freshnessUtc']))||insightKeys.some(k=>typeof r[k]!=='number'||!Number.isSafeInteger(r[k])||Number(r[k])<0))return null;
 return {listingId:id,freshnessUtc:r['freshnessUtc'],deduplicatedViews:r['deduplicatedViews'] as number,saves:r['saves'] as number,enquiries:r['enquiries'] as number,visits:r['visits'] as number,offers:r['offers'] as number};
}
