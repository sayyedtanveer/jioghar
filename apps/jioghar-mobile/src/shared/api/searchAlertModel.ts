export interface SearchAlert {id:string;userId:string;requirementProfileId:string;channel:string;frequency:string;isEnabled:boolean;quietStartHourIst:number;quietEndHourIst:number}
export interface AlertProfile {id:string;userId:string;name:string;consentRecorded:boolean;alertsEnabled:boolean;alertChannel:string;alertFrequency:string}
export type AlertRequest=Omit<SearchAlert,'id'|'userId'>;
const id=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const hour=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=23;
export function alertRows(value:unknown,actor:string):SearchAlert[]|null{
 if(!id(actor)||!Array.isArray(value))return null;const rows:SearchAlert[]=[];
 for(const r of value){if(!r||!id(r.id)||r.userId!==actor||!id(r.requirementProfileId)||typeof r.channel!=='string'||!r.channel.trim()||typeof r.frequency!=='string'||!r.frequency.trim()||typeof r.isEnabled!=='boolean'||!hour(r.quietStartHourIst)||!hour(r.quietEndHourIst)||rows.some(x=>x.id===r.id||x.requirementProfileId===r.requirementProfileId))return null;rows.push({id:r.id,userId:r.userId,requirementProfileId:r.requirementProfileId,channel:r.channel,frequency:r.frequency,isEnabled:r.isEnabled,quietStartHourIst:r.quietStartHourIst,quietEndHourIst:r.quietEndHourIst});}
 return rows;
}
export function mayEnable(p:AlertProfile):boolean{return p.consentRecorded&&p.alertsEnabled&&p.alertChannel==='InApp'&&p.alertFrequency==='Daily';}
export function alertRequest(p:AlertProfile,current:SearchAlert|undefined,enabled:boolean,start:number,end:number):AlertRequest|null{
 if(!id(p.id)||!id(p.userId)||current&&(current.userId!==p.userId||current.requirementProfileId!==p.id) )return null;
 if(enabled){if(!hour(start)||!hour(end)||start===end||!mayEnable(p)||current?.isEnabled&&(current.channel!=='InApp'||current.frequency!=='Daily'))return null;return {requirementProfileId:p.id,channel:'InApp',frequency:'Daily',isEnabled:true,quietStartHourIst:start,quietEndHourIst:end};}
 if(!current?.isEnabled)return null;return {requirementProfileId:p.id,channel:current.channel,frequency:current.frequency,isEnabled:false,quietStartHourIst:current.quietStartHourIst,quietEndHourIst:current.quietEndHourIst};
}
export function confirmsAlert(row:SearchAlert|undefined,req:AlertRequest):boolean{return !!row&&Object.entries(req).every(([k,v])=>row[k as keyof SearchAlert]===v);}
