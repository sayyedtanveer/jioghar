import {useI18n} from '../../shared/ui/locale';
import {router,Href} from 'expo-router';
import {mergePreparation} from './draftPreparation';
import React,{useState} from 'react';
import { ScrollView,Text,TextInput,View } from 'react-native';
import { Controller,useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { apiFetch,CreateListingDraftRequest,jiogharMobileApi,RepresentativeCapacityDto,ApiError } from '../../shared/api/jiogharApi';
import { Action,baseStyles as s,Copy,Heading,money,Panel } from '../../shared/ui/components';
import { ListingMediaPreparation, ListingMediaSelection } from './ListingMediaPreparation';

const required=z.string().trim().min(1,'Required');
const numberField=(min:number,max:number)=>z.string().trim().refine(v=>v.length>0&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max,'Enter a valid number');
const optionalAmount=z.string().trim().refine(v=>!v||(Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=Number.MAX_SAFE_INTEGER/100),'Enter a valid amount');
const schema=z.object({
 transactionType:z.number().min(1).max(2),society:required,locality:required,pincode:z.string().regex(/^\d{6}$/,'Enter six digits'),
 latitude:numberField(-90,90),longitude:numberField(-180,180),unit:required,category:z.number().min(1).max(3),
 area:numberField(.01,Number.MAX_SAFE_INTEGER),areaBasis:z.number().min(1).max(3),areaUnit:z.number().min(1).max(2),
 headline:required,asking:numberField(.01,Number.MAX_SAFE_INTEGER/100),deposit:optionalAmount,maintenance:optionalAmount,capacity:z.string(),occupancy:z.string(),mortgage:z.string(),dispute:z.string(),availability:z.string()
});
type Values=z.infer<typeof schema>;
const stages=['Transaction and location','Property facts','Pricing and charges','Ownership capacity','Property disclosures','Media and privacy','Document checklist','Service quote and mandate','Listing preview','Review and submit'];
const ownershipGuidance: Record<string, string> = {
  'Sole owner': 'Identity and ownership evidence will be reviewed separately.',
  'Joint owner': 'Each required title holder must be recorded and the applicable co-owner approvals reviewed.',
  'Authorized representative': 'The owner must confirm the representation. The mandate requires independent legal review.',
  'Inherited property': 'The verification team will determine the applicable succession and title evidence.',
  'Company owner': 'The company and the signatory’s authority require review.',
  'NRI owner': 'The verification team will identify any additional identity or representation evidence.',
  'MHADA / SRA': 'The verification team will check any transfer restrictions and applicable approvals.'
};
const capacities = Object.keys(ownershipGuidance);
const propertyCategories: [number, string][] = [[1,'Residential apartment'], [2,'Independent house'], [3,'Commercial office or shop']];
const areaBases: [number, string][] = [[1,'Carpet'], [2,'Built-up'], [3,'Super built-up']];

type TextField='society'|'locality'|'pincode'|'latitude'|'longitude'|'unit'|'area'|'headline'|'asking'|'deposit'|'maintenance'|'availability';
type SelectField='transactionType'|'category'|'areaBasis'|'areaUnit';
const requiredByStep:Array<Array<keyof Values>>=[['transactionType','society','locality','pincode','latitude','longitude'],['unit','category','area','areaBasis','areaUnit'],['headline','asking','deposit','maintenance']];

export function OwnerWizardScreen({onClose,onRecordChanged}:{onClose?:()=>void;onRecordChanged?:()=>void}){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const [zoneResult,setZoneResult]=useState('');const [checkedPin,setCheckedPin]=useState('');const [zoneLoading,setZoneLoading]=useState(false);
 const [capacityResult,setCapacityResult]=useState<RepresentativeCapacityDto|null>(null);const [capacityLoading,setCapacityLoading]=useState(false);const [capacityError,setCapacityError]=useState('');
 async function checkCapacity(){if(capacityLoading)return;setCapacityLoading(true);setCapacityResult(null);setCapacityError('');try{setCapacityResult(await jiogharMobileApi.representativeCapacity());}catch{setCapacityError('Could not retrieve representative capacity. Check your session and retry.');}finally{setCapacityLoading(false);}}
 const [step,setStep]=useState(1);const [busy,setBusy]=useState(false);const [saved,setSaved]=useState(false);const [uncertain,setUncertain]=useState(false);const [receipt,setReceipt]=useState<string|null>(null);const [error,setError]=useState('');
 const [mediaLocked,setMediaLocked]=useState(false);const [mediaMessage,setMediaMessage]=useState('');
 const [version,setVersion]=useState(0);const [payload,setPayload]=useState<string|null>(null);const [progressLocked,setProgressLocked]=useState(false);const [progressMessage,setProgressMessage]=useState('');
 const [returnToReview, setReturnToReview] = useState<9 | 10 | null>(null);
 const [listingMedia, setListingMedia] = useState<ListingMediaSelection>({items: [], coverUri: null});
 const form=useForm<Values>({resolver:zodResolver(schema),defaultValues:{transactionType:1,society:'',locality:'',pincode:'',latitude:'',longitude:'',unit:'',category:1,area:'',areaBasis:1,areaUnit:1,headline:'',asking:'',deposit:'',maintenance:'',capacity:'',occupancy:'',mortgage:'',dispute:'',availability:''}});
 const v=form.watch();
 async function checkPincode(){const pin=v.pincode;if(!/^\d{6}$/.test(pin)||zoneLoading)return;setZoneLoading(true);setCheckedPin(pin);setZoneResult('');try{const zones=await jiogharMobileApi.getServiceZones();setZoneResult(zones.some(z=>z.isEnabled&&z.pincodes.includes(pin))?'Pincode appears in the enabled service areas. Final eligibility is checked when saving.':'Pincode is not in the returned enabled service areas. Contact support before proceeding.');}catch{setZoneResult('Could not check service coverage. Retry before saving details.');}finally{setZoneLoading(false);}}
 const localChoices=(name:'capacity'|'occupancy'|'mortgage'|'dispute',label:string,options:string[])=><View style={{gap:6}}><Text style={s.label}>{label}</Text><View style={s.row}>{options.map(option=><Action key={option} label={option} secondary={v[name]!==option} onPress={()=>form.setValue(name,option)}/>)}</View></View>;
 const input=(name:TextField,label:string,numeric=false)=><Controller key={name} control={form.control} name={name} render={({field,fieldState})=><View style={{gap:6}}><Text style={s.label}>{label}</Text><TextInput style={s.input} accessibilityLabel={label} value={field.value} editable={!busy&&(!saved||step>3)} keyboardType={name==='pincode'?'number-pad':numeric?'decimal-pad':'default'} maxLength={name==='pincode'?6:undefined} onBlur={field.onBlur} onChangeText={field.onChange}/>{fieldState.error?<Text style={s.error} accessibilityRole="alert">{fieldState.error.message}</Text>:null}</View>}/>;
 const choices=(name:SelectField,label:string,items:[number,string][]) => <View style={{gap:6}}><Text style={s.label}>{label}</Text><View style={s.row}>{items.map(([value,text])=><Action key={value} label={text} secondary={v[name]!==value} disabled={saved||busy} onPress={()=>form.setValue(name,value,{shouldValidate:true})}/>)}</View></View>;
 async function next() {
   if (step >= 10 || busy) return;
   if (step <= 3 && !await form.trigger(requiredByStep[step - 1])) {
     setError('Complete the required fields before continuing.');
     return;
   }
   if (step === 4 && !v.capacity) {
     setError('Choose your ownership capacity.');
     return;
   }
   if (step === 5 && (!v.occupancy || !v.mortgage || !v.dispute)) {
     setError('Select an occupancy, mortgage and dispute answer.');
     return;
   }
   if (step === 5 && v.availability) {
     const date = new Date(v.availability + 'T00:00:00.000Z');
     if (!/^\d{4}-\d{2}-\d{2}$/.test(v.availability) ||
         Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== v.availability) {
       setError('Enter a valid availability date in YYYY-MM-DD format.');
       return;
     }
   }
   setError('');
   setStep(current => current === step ? (returnToReview ?? current + 1) : current);
   setReturnToReview(null);
 }

 function reviewStep(target: 1 | 2 | 3 | 4 | 5) {
   if ((step !== 9 && step !== 10) || busy || (target <= 3 && (saved || uncertain))) return;
   setError('');
   setReturnToReview(step);
   setStep(target);
 }

 const save=form.handleSubmit(async data=>{
  if(busy||saved||uncertain||step<3)return;setBusy(true);setError('');
  const amounts=[data.asking,data.transactionType===2?data.deposit:'',data.maintenance].filter(Boolean);if(amounts.some(a=>!Number.isSafeInteger(Math.round(Number(a)*100))||Math.abs(Number(a)*100-Math.round(Number(a)*100))>1e-6)){setError('Enter prices in rupees with at most two decimal places.');setBusy(false);return;}
  const payload:CreateListingDraftRequest={transactionType:data.transactionType,buildingOrSocietyName:data.society,locality:data.locality,pincode:data.pincode,privateUnitNumber:data.unit,category:data.category,areaValue:Number(data.area),areaBasis:data.areaBasis,areaUnit:data.areaUnit,approxLatitude:Number(data.latitude),approxLongitude:Number(data.longitude),headline:data.headline,askingAmountPaise:Math.round(Number(data.asking)*100),securityDepositPaise:data.transactionType===2&&data.deposit?Math.round(Number(data.deposit)*100):null,monthlyMaintenancePaise:data.maintenance?Math.round(Number(data.maintenance)*100):null};
  try{const result=await apiFetch<{id:string;propertyId:string;status:string}>('/api/v1/listings',{method:'POST',body:JSON.stringify(payload)},true);if(!result?.id||!result.propertyId){setUncertain(true);onRecordChanged?.();setError('Draft receipt could not be verified. Check My properties.');return;}setReceipt(result.id);setSaved(true);onRecordChanged?.();const row=(await jiogharMobileApi.myListings()).find(x=>x.id===result.id);const snapshot=await jiogharMobileApi.ownerDraftSnapshot(result.id);if(!row||snapshot.id!==result.id){setProgressLocked(true);return;}setVersion(row.version);setPayload(snapshot.draftPayloadJson);}
  catch(e){onRecordChanged?.();setUncertain(!(e instanceof ApiError)||e.status>=500||e.status===409||e.status===412);setError('Draft save could not be confirmed. Check My properties before retrying.');}finally{setBusy(false);}
 });
 async function uploadMedia(){if(!receipt||!version||busy||mediaLocked||!listingMedia.items.length)return;setBusy(true);setError('');setMediaMessage('');const selected=[...listingMedia.items];try{const prior=await jiogharMobileApi.listingMedia(receipt);let order=prior.length;for(const item of selected){const body=new FormData();body.append('file',{uri:item.uri,name:item.name,type:item.mimeType} as unknown as Blob);body.append('mediaKind',item.kind);body.append('caption',item.caption);body.append('sortOrder',String(order++));body.append('isCover',String(item.uri===listingMedia.coverUri));const r=await jiogharMobileApi.uploadListingMedia(receipt,version,body);const actual=await jiogharMobileApi.listingMedia(receipt);if(!r?.id||!actual.some(x=>x.id===r.id))throw Error('unconfirmed');setListingMedia(old=>({...old,items:old.items.filter(x=>x.uri!==item.uri),coverUri:old.coverUri===item.uri?null:old.coverUri}));setMediaMessage('Server received '+(order-prior.length)+' of '+selected.length+' images. Review and publication are separate.');}}catch{setMediaLocked(true);setError('Upload outcome uncertain. Check saved listing before retrying.');}finally{setBusy(false);}}
 async function saveProgress(exit=false){if(!receipt||!version||progressLocked||busy)return;setBusy(true);setError('');setProgressMessage('');try{const data=form.getValues();const next=mergePreparation(payload,data);const r=await jiogharMobileApi.updateListingDraft(receipt,version,{draftStep:step,draftPayloadJson:next,headline:data.headline.trim(),askingAmountPaise:Math.round(Number(data.asking)*100),changeSummary:'Saved listing preparation step '+step});const snapshot=await jiogharMobileApi.ownerDraftSnapshot(receipt);const row=(await jiogharMobileApi.myListings()).find(x=>x.id===receipt);if(r.id!==receipt||!row||row.version<=version||snapshot.id!==receipt||snapshot.draftStep!==step||snapshot.draftPayloadJson!==next)throw Error('unconfirmed');setVersion(row.version);setPayload(next);setProgressMessage('Preparation step '+step+' saved on server.');onRecordChanged?.();if(exit)onClose?.();}catch(e){setProgressLocked(true);setError(e instanceof ApiError&&e.status===412?'Draft changed on another device. Resume the latest saved revision.':'Save not confirmed. Resume the saved revision before retrying.');}finally{setBusy(false);}}
 return <ScrollView style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
 <Action label="Back to my properties" secondary disabled={busy} onPress={()=>onClose?.()}/>
 <View style={{backgroundColor:"#123e3c",padding:18,borderRadius:24,gap:8}}><Text style={{color:"#b6ead4",fontWeight:"700",fontSize:13}}>Listing preparation · Step {step} of 10</Text><Text accessibilityRole="header" style={{color:"white",fontSize:26,fontWeight:"700",letterSpacing:-.6}}>{uiText("owner.title")}</Text><Text style={{color:"#d8ebe3",fontSize:13,lineHeight:20}}>Save initial property facts and preparation progress to resume on another device.</Text><View accessibilityRole="progressbar" accessibilityValue={{min:0,max:10,now:step}} style={{flexDirection:"row",gap:4}}>{stages.map((_,i)=><View key={i} style={{flex:1,height:5,borderRadius:4,backgroundColor:i<step?"#b6ead4":"#426a61"}}/>)}</View></View><Panel>
 {saved?<Text style={s.status} accessibilityLiveRegion="polite">Property draft created. Reference: {receipt}. Save progress to persist preparation answers.</Text>:null}
 
 <Heading>{stages[step-1]}</Heading>
 {step===1?<>{choices('transactionType','Transaction',[[1,'Sell'],[2,'Rent']])}{input('society','Building or society')}{input('locality','Locality')}{input('pincode','Pincode',true)}<Action label={zoneLoading?'Checking…':uiText("owner.checkArea")} secondary disabled={zoneLoading||!/^\d{6}$/.test(v.pincode)} onPress={()=>void checkPincode()}/>{zoneResult&&checkedPin===v.pincode?<Copy>{zoneResult}</Copy>:null}<Copy>Provide broad locality coordinates, not your exact property location. Guided map selection is pending.</Copy>{input('latitude','Approximate latitude',true)}{input('longitude','Approximate longitude',true)}</>:null}
 {step===2?<>{input('unit','Private flat / unit number')}{choices('category','Property category',propertyCategories)}{input('area','Area',true)}{choices('areaBasis','Area basis',areaBases)}{choices('areaUnit','Area unit',[[1,'Sq ft'],[2,'Sq m']])}</>:null}
 {step===3?<>{input('headline','Public listing headline')}{input('asking',v.transactionType===2?'Monthly rent (₹)':'Asking price (₹)',true)}{v.transactionType===2?input('deposit','Deposit (₹, optional)',true):null}{input('maintenance','Monthly maintenance (₹, optional)',true)}</>:null}
 {step===4?<><Copy>Identity, ownership authority and legal title are separate checks. Brokers cannot register as owners.</Copy><Copy>Representative review capacity is a screening indicator, not ownership approval.</Copy><Action label={capacityLoading?uiText("common.checking"):'Check representative capacity'} secondary disabled={capacityLoading} onPress={()=>void checkCapacity()}/>{capacityResult?<><Copy>{capacityResult.activeRepresentedProperties} active represented properties | Default limit {capacityResult.defaultLimit}</Copy><Copy>{capacityResult.requiresManualReview?'Manual review required.':'No capacity flag returned; authority still needs approval.'}</Copy></>:null}{capacityError?<Text accessibilityRole="alert">{capacityError}</Text>:null}{localChoices('capacity','Ownership capacity',capacities)}{v.capacity ? <Copy>{ownershipGuidance[v.capacity]}</Copy> : null}<Copy>The verification team uses your selection to determine the applicable evidence.</Copy></>:null}
 {step===5?<>{localChoices('occupancy','Occupancy',['Vacant','Owner occupied','Tenant occupied','Unknown'])}{localChoices('mortgage','Mortgage or charge',['Declared present','Declared absent','Unknown'])}{localChoices('dispute','Dispute or restriction',['Declared present','Declared absent','Unknown'])}{input('availability','Available from (YYYY-MM-DD, optional)')}<Copy>These preparation answers can be saved but are not verified facts.</Copy></>:null}
 {step === 6 ? <><ListingMediaPreparation selection={listingMedia} onChange={setListingMedia} disabled={busy}/>{saved?<Action label={msg("owner.uploadSelected")} disabled={busy||mediaLocked||!version||!listingMedia.items.length} onPress={()=>void uploadMedia()}/>:<Copy>{msg("owner.saveBeforeUpload")}</Copy>}{mediaMessage?<Copy>{mediaMessage}</Copy>:null}</>:null}
 {step===7?<><Copy>G0 covers identity and G1 covers authority. The server determines applicable requirements.</Copy>{receipt?<Action label={msg("owner.openChecklist")} onPress={()=>router.push(('/listing-documents/'+encodeURIComponent(receipt)) as Href)}/>:<Copy>Save the initial draft before uploading evidence.</Copy>}</>:null}
 {step===8?<><Copy>Company service fees are separate from property price, rent and deposit. Review the specific quote, exclusions and mandate version before accepting.</Copy><Copy>No approved quote or agreement version has been returned.</Copy></>:null}
 {step === 9 ? <>
   <Panel>
     <Text style={s.status}>{msg("owner.unpublishedPreview")}</Text>
     <Heading>{v.headline}</Heading>
     <Text style={s.price}>{money(Math.round(Number(v.asking) * 100))}{v.transactionType === 2 ? ' per month' : ''}</Text>
     <Copy>{v.locality}, {v.pincode}</Copy>
     <Copy>{propertyCategories.find(([value]) => value === v.category)?.[1]}</Copy>
     <Copy>Area: {v.area} {v.areaUnit === 1 ? 'sq ft' : 'sq m'} ({areaBases.find(([value]) => value === v.areaBasis)?.[1]})</Copy>
     {v.transactionType === 2 && v.deposit.trim() ? <Copy>{uiText("owner.securityDeposit")}{money(Math.round(Number(v.deposit) * 100))}</Copy> : null}
     {v.maintenance.trim() ? <Copy>{uiText("owner.monthlyMaintenance")}{money(Math.round(Number(v.maintenance) * 100))}</Copy> : null}
   </Panel>
   {!saved && !uncertain ? <View style={s.row}>
     <Action label="Edit location" secondary onPress={() => reviewStep(1)}/>
     <Action label="Edit property facts" secondary onPress={() => reviewStep(2)}/>
     <Action label="Edit pricing" secondary onPress={() => reviewStep(3)}/>
   </View> : null}
 </> : null}
 {step === 10 ? <>{receipt?<Action label={uiText("owner.reviewRevision")} secondary onPress={()=>router.push(('/listing-history/'+encodeURIComponent(receipt)) as Href)}/>:null}
   <Panel>
     <Heading>Private owner declarations</Heading>
     <Copy>These declarations are kept in this wizard session. They require verification before submission.</Copy>
     <Copy>Ownership capacity: {v.capacity}</Copy>
     <Copy>Occupancy: {v.occupancy}</Copy>
     <Copy>Mortgage or charge: {v.mortgage}</Copy>
     <Copy>Dispute or restriction: {v.dispute}</Copy>
     {v.availability ? <Copy>Available from: {v.availability}</Copy> : null}
     <View style={s.row}>
       <Action label="Edit ownership capacity" secondary onPress={() => reviewStep(4)}/>
       <Action label="Edit disclosures" secondary onPress={() => reviewStep(5)}/>
     </View>
   </Panel>
   <Panel>
     <Heading>Before you submit for review</Heading>
     <Copy>Initial facts: {saved ? msg("nav.savedShort") : 'Save initial details to create a draft'}</Copy>
     <Copy>Identity and authority (G0/G1): Awaiting the applicable checklist</Copy>
     <Copy>Media: {listingMedia.items.length} selected locally. Awaiting upload and review.</Copy>
     <Copy>Quote and mandate: Awaiting an approved quote and mandate</Copy>
     <Copy>Publication revision: Awaiting owner approval and broker-risk clearance</Copy>
     <Copy>Submission becomes available when the server confirms the required approvals.</Copy>
   </Panel>
 </> : null}
 {uncertain?<Panel><Heading>Check for an existing draft</Heading><Copy>We could not confirm the outcome. Check My properties before creating another draft.</Copy><Action label={msg("owner.checkMyProperties")} onPress={()=>onClose?.()}/></Panel>:null}
 {error?<Text style={s.error} accessibilityRole="alert">{error}</Text>:null}
 <View style={[s.row,{borderTopWidth:1,borderTopColor:"#dce5df",paddingTop:14}]}>{step>1?<Action label={uiText("common.back")} secondary disabled={busy} onPress={()=>{setReturnToReview(null);setStep(step-1);setError('');}}/>:null}{step<10?<Action label={returnToReview?'Return to review':uiText("common.next")} disabled={busy} onPress={()=>void next()}/>:null}{step>=3&&!saved&&!uncertain?<Action label={busy?'Saving…':uiText("owner.saveInitial")} disabled={busy} secondary onPress={()=>void save()}/>:null}{saved?<><Action label={uiText("owner.saveProgress")} secondary disabled={busy||progressLocked||!version} onPress={()=>void saveProgress()}/><Action label={uiText("owner.saveExit")} secondary disabled={busy||progressLocked||!version} onPress={()=>void saveProgress(true)}/><Action label={msg("owner.exit")} secondary onPress={()=>onClose?.()}/></>:null}</View>
 </Panel></ScrollView>
}

