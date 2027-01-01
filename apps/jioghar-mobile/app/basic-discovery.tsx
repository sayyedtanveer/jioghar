import React from 'react';
import {Stack,useLocalSearchParams} from 'expo-router';
import {DiscoverScreen} from '../src/features/discovery/DiscoverScreen';
import {emptyRefinements,validRange} from '../src/features/discovery/discoveryRefinements';
export default function BasicDiscovery(){
 const p=useLocalSearchParams<{intent?:string;locality?:string;pin?:string;min?:string;max?:string;type?:string;sort?:string}>();
 const text=(v:unknown)=>typeof v==='string'?v:'';
 const min=text(p.min),max=text(p.max);const valid=validRange(min,max);
 const initialSearch={criteria:{mode:p.intent==='Rent'?2:1,locality:text(p.locality).slice(0,120),pincode:/^\d{6}$/.test(text(p.pin))?text(p.pin):''},filters:{...emptyRefinements,min:valid?min:'',max:valid?max:'',category:['ResidentialApartment','IndependentHouse','CommercialOfficeShop'].includes(text(p.type))?text(p.type):'',sort:p.sort==='price_asc'?'low' as const:p.sort==='price_desc'?'high' as const:'default' as const}};
 return <><Stack.Screen options={{title:'Basic search'}}/><DiscoverScreen initialSearch={initialSearch}/></>;
}