export interface DraftPreparation {capacity:string;occupancy:string;mortgage:string;dispute:string;availability:string}
export const emptyPreparation:DraftPreparation={capacity:'',occupancy:'',mortgage:'',dispute:'',availability:''};
export function readPreparation(payload:string|null):DraftPreparation{
 try{const o=payload?JSON.parse(payload):null;const v=o?.jiogharPreparation;if(v?.version!==1)return {...emptyPreparation};return {
 capacity:typeof v.capacity==='string'?v.capacity:'',occupancy:typeof v.occupancy==='string'?v.occupancy:'',mortgage:typeof v.mortgage==='string'?v.mortgage:'',dispute:typeof v.dispute==='string'?v.dispute:'',availability:typeof v.availability==='string'?v.availability:''};}catch{return {...emptyPreparation};}
}
export function mergePreparation(payload:string|null,values:DraftPreparation):string{
 const original=payload?JSON.parse(payload):{};if(!original||typeof original!=='object'||Array.isArray(original))throw Error('Unsupported draft payload');if(original.jiogharPreparation&&original.jiogharPreparation.version!==1)throw Error('Unsupported preparation version');return JSON.stringify({...original,jiogharPreparation:{...(original.jiogharPreparation??{}),version:1,capacity:values.capacity,occupancy:values.occupancy,mortgage:values.mortgage,dispute:values.dispute,availability:values.availability}});
}
