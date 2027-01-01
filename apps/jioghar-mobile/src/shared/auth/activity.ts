// One-shot, in-memory return intent. Never stores credentials or replays an action.
export const destinations={ownerIntakes:'/owner-intakes',sourcing:'/sourcing',representative:'/representative-confirmation',account:'/account-access',custody:'/custody-support',specialist:'/specialist-services',loan:'/loan-tracker',uploadRecovery:'/upload-recovery',profile:'/account-profile',settings:'/account-settings',requirement:'/buyer-requirement',deal:'/deal-readiness',deals:'/deals',history:'/transaction-history',lenders:'/lender-planning',listing:'/list-property',notifications:'/notifications',saved:'/saved-homes',support:'/support',utilities:'/utility-guide',owner:'/(tabs)/owner',workspace:'/(tabs)/workspace',visits:'/visits',invoices:'/service-invoices',offers:'/offers'} as const;
export type Activity=keyof typeof destinations|'property'|'visit'|'invoice'|'ownerRecord'|'dealRecord'|'documentGrant'|'closing'|'paymentStatus'|'resumeDraft'|'listingDocuments'|'dealDocuments'|'ownerVisits'|'listingHistory';
export type ActivityParams={id?:string;mode?:string;locality?:string;pincode?:string};
type Destination=string|{pathname:string;params:Record<string,string>};
const dynamic={property:'/property/[id]',visit:'/visits/[id]',invoice:'/service-invoices/[id]',ownerRecord:'/owner-record/[id]',dealRecord:'/deals/[id]',documentGrant:'/document-grants/[id]',closing:'/closing/[id]',paymentStatus:'/payment-status/[id]',resumeDraft:'/resume-draft/[id]',listingDocuments:'/listing-documents/[id]',dealDocuments:'/deal-documents/[id]',ownerVisits:'/owner-visits/[id]',listingHistory:'/listing-history/[id]'} as const;
export function resolveActivity(activity:Activity,params:ActivityParams={}):Destination|undefined{
 if(Object.prototype.hasOwnProperty.call(destinations,activity))return destinations[activity as keyof typeof destinations];
 if(!Object.prototype.hasOwnProperty.call(dynamic,activity)||!params.id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.id))return;
 const result:Record<string,string>={id:params.id};
 if(activity==='property'){if(params.mode==='1'||params.mode==='2')result.mode=params.mode;if(params.locality&&params.locality.length<=120)result.locality=params.locality;if(params.pincode&&/^\d{6}$/.test(params.pincode))result.pincode=params.pincode;}
 return {pathname:dynamic[activity as keyof typeof dynamic],params:result};
}
let pending:Destination|undefined;
export function rememberActivity(activity:Activity,params?:ActivityParams){pending=resolveActivity(activity,params);}
export function consumeActivity(){const value=pending;pending=undefined;return value;}
export function clearActivity(){pending=undefined;}











