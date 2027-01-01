import {useI18n} from '../src/shared/ui/locale';
import {matchChoiceGroups,matchChoiceCriteria,type MatchChoiceState} from '../src/shared/api/smartDiscovery';
import {ApprovedPhoto} from '../src/features/discovery/PremiumDiscoverScreen';
import {requestActivitySignIn} from '../src/shared/auth/activityNavigation';
import React,{useEffect,useRef,useState} from 'react';
import {Pressable,ScrollView,Text,TextInput,View} from 'react-native';
import {Stack,router,Href} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi,ApiError,type BuyerRequirementRequest,type SmartMatchCriterion,type SmartMatchResponse} from '../src/shared/api/jiogharApi';
import {ProfileEditor} from '../src/features/discovery/ProfileEditor';
import {confirmsProfile,profileLocalities,validProfileRows} from '../src/features/discovery/requirementProfiles';
import type {RequirementProfileRequest} from '../src/shared/api/jiogharApi';
import {confirmsRequirement,exactPricePaise} from '../src/features/discovery/discoveryRefinements';
import {useMobileSession} from '../src/shared/auth/mobileAuth';
import {Action,baseStyles as s,Copy,Failure,Heading,Hero,Loading,money,Panel} from '../src/shared/ui/components';
export default function BuyerRequirement(){const session=useMobileSession();return <RequirementForm key={session.user?.userId??'guest'}/>;}
function RequirementForm(){
 const {t:msg,status:uiStatus,label,catalogueLabel}=useI18n();

 const {t:uiText}=useI18n();

 const session=useMobileSession();const [mode,setMode]=useState<1|2>(1);const [locality,setLocality]=useState('');const [budget,setBudget]=useState('');const [bedrooms,setBedrooms]=useState(0);const [busy,setBusy]=useState(false);const [receipt,setReceipt]=useState('');const [error,setError]=useState('');const [uncertain,setUncertain]=useState(false);
 const [pending,setPending]=useState<{id:string;payload:BuyerRequirementRequest}|null>(null);
 const paise=exactPricePaise(budget);const valid=!!locality.trim()&&paise!==null&&paise>0;
 const history = useQuery({
   queryKey: ['private-buyer-requirements', session.user?.userId],
   queryFn: jiogharMobileApi.myRequirements,
   enabled: !!session.user,
   retry: false,
   gcTime: 0
 });
 useEffect(()=>{if(pending&&history.isSuccess&&!history.isFetching&&confirmsRequirement(history.data,pending.id,pending.payload)){setReceipt(pending.id);setPending(null);setUncertain(false);setError('');}},[pending,history.data,history.isSuccess,history.isFetching]);
 function newRequirement(){if(!receipt||busy)return;setReceipt('');setError('');setUncertain(false);setPending(null);setMode(1);setLocality('');setBudget('');setBedrooms(0);}
 async function submit() {
   if (!session.user || !valid || paise===null || busy || receipt || uncertain) return;
   setBusy(true);
   setError('');
   const uncertainMessage = 'Save could not be confirmed. Check your saved requirements before submitting again.';
   try {
     const payload:BuyerRequirementRequest={transactionType:mode,preferredLocality:locality.trim(),maxBudgetPaise:paise,minBedrooms:bedrooms};
     const result = await jiogharMobileApi.saveRequirement(payload);
     if (result?.id) {
       setPending({id:result.id,payload});setUncertain(true);setError('Save acknowledged; confirming against your saved requirements. Refresh if needed.');
     } else {
       setUncertain(true);
       setError(uncertainMessage);
     }
     void history.refetch();
   } catch (e) {
     const unknown = !(e instanceof ApiError) || e.status >= 500 || e.status === 408 || e.status === 409;
     setUncertain(unknown);
     setError(unknown ? uncertainMessage : 'Requirement was rejected. Check your inputs and session.');
     if (unknown) void history.refetch();
   } finally {
     setBusy(false);
   }
 }
 const options=[{key:'pet_friendly',label:'Pet friendly'},{key:'smoke_free',label:'Smoke-free home'},{key:'has_lift',label:'Lift access'},{key:'parking_car',label:'Car parking'},{key:'ev_charging',label:'EV charging'},{key:'step_free_access',label:'Step-free entry'},{key:'has_ramp',label:'Ramp'},{key:'power_backup',label:'Power backup'}] as const;
 const [preferences,setPreferences]=useState<Record<string,0|1|2>>({});
 const [choices,setChoices]=useState<MatchChoiceState>({}); const [furnish,setFurnish]=useState('');const [furnishPriority,setFurnishPriority]=useState<1|2>(1);
 const [matchResult,setMatchResult]=useState<SmartMatchResponse|null>(null);const [matchProfileId,setMatchProfileId]=useState<string|undefined>();const [matchBusy,setMatchBusy]=useState(false);const [matchError,setMatchError]=useState('');
 const generation=useRef(0);
 useEffect(()=>{generation.current++;setMatchResult(null);setMatchBusy(false);setMatchError('');setMatchProfileId(undefined);return ()=>{generation.current++;};},[mode,locality,budget,bedrooms,preferences,furnish,furnishPriority,choices]);
 function selectedCriteria(transactionType:1|2=mode):SmartMatchCriterion[]{
   const criteria:SmartMatchCriterion[]=options.flatMap(({key})=>{const importance=preferences[key];return importance?[{key,importance,weight:10,...(key==='parking_car'?{minNumeric:1}:{desiredBool:true})}]:[];});
   criteria.push(...matchChoiceCriteria(choices,transactionType===2)); if(furnish)criteria.push({key:'furnishing',importance:furnishPriority,weight:10,desiredString:furnish});
   return criteria;
 }
 const [profileName,setProfileName]=useState(''),[profileConsent,setProfileConsent]=useState(false);
 const [profileBusy,setProfileBusy]=useState(false),[profileUncertain,setProfileUncertain]=useState(false),[profileError,setProfileError]=useState(''),[profileReceipt,setProfileReceipt]=useState('');
 const [profilePending,setProfilePending]=useState<{id:string;payload:RequirementProfileRequest}|null>(null);
 const [editingProfile,setEditingProfile]=useState<string|null>(null);const [editConfirmed,setEditConfirmed]=useState(false);
 const profileLock=useRef(false);
 const profiles=useQuery({queryKey:['private-requirement-profiles',session.user?.userId],queryFn:async()=>{
   const rows=await jiogharMobileApi.requirementProfiles();
   if(!session.user||!validProfileRows(rows,session.user.userId))throw new Error('Unverified profile response');
   return rows;
 },enabled:!!session.user,retry:false,gcTime:0});
 useEffect(()=>{
   if(profilePending&&profiles.isSuccess&&!profiles.isFetching&&confirmsProfile(profiles.data,profilePending.id,profilePending.payload)){
     setProfileReceipt(profilePending.payload.name);setProfilePending(null);setProfileUncertain(false);setProfileError('');setProfileName('');setProfileConsent(false);
   }
 },[profiles.data,profiles.isSuccess,profiles.isFetching,profilePending]);
 async function saveProfile(){
   if(!session.user||!profiles.isSuccess||profiles.isFetching||!valid||paise===null||!profileName.trim()||!profileConsent||profileUncertain||!!editingProfile||profileLock.current)return;
   const payload:RequirementProfileRequest={name:profileName.trim(),transactionType:mode,localities:[locality.trim()],minBudgetPaise:null,maxBudgetPaise:paise,minAreaSqFt:null,minBedrooms:bedrooms||null,criteria:selectedCriteria(),alertsEnabled:false,alertChannel:'InApp',alertFrequency:'Daily',consentRecorded:true};
   profileLock.current=true;setProfileBusy(true);setProfileError('');setProfileReceipt('');
   try{
     const result=await jiogharMobileApi.createRequirementProfile(payload);
     if(result?.id)setProfilePending({id:result.id,payload});
     setProfileUncertain(true);
     setProfileError('Save acknowledged. Checking your server records.');
     await profiles.refetch();
   }catch(e){
     const unknown=!(e instanceof ApiError)||e.status>=500||e.status===408||e.status===409;
     setProfileUncertain(unknown);setProfileError(unknown?'Save could not be confirmed. Review your server records before attempting another save.':'Profile save was rejected. Check your inputs and session.');
     if(unknown)await profiles.refetch();
   }finally{profileLock.current=false;setProfileBusy(false);}
 }
 async function findMatches(profileId?:string){
   if(matchBusy||profileId&&!profiles.data?.some(p=>p.id===profileId)||!profileId&&(!valid||paise===null))return;
   const seq=++generation.current;setMatchProfileId(profileId);setMatchBusy(true);setMatchResult(null);setMatchError('');
   try {
     const result=await (profileId?jiogharMobileApi.smartMatchesForProfile(profileId):jiogharMobileApi.smartMatches({transactionType:mode,localities:[locality.trim()],maxBudgetPaise:paise!,minBedrooms:bedrooms||null,criteria:selectedCriteria(),includeNeedsConfirmation:true}));
     if(seq!==generation.current)return;
     if(!Array.isArray(result?.results)||!Array.isArray(result.needsConfirmation)||result.results.some(h=>!Array.isArray(h.matchedReasons)||!Array.isArray(h.unmatchedReasons)||!Array.isArray(h.unknownFacts)||!Number.isSafeInteger(h.askingAmountPaise)||h.askingAmountPaise<0||h.matchScorePercent!==null&&(!Number.isFinite(h.matchScorePercent)||h.matchScorePercent<0||h.matchScorePercent>100))||result.needsConfirmation.some(h=>!Array.isArray(h.unknownFacts)))throw new Error('Invalid response');
     setMatchResult(result);
   } catch{if(seq===generation.current)setMatchError('Smart matching is temporarily unavailable. Your preferences are retained; try again.');}
   finally{if(seq===generation.current)setMatchBusy(false);}
 }
 const reasons=(values:string[])=>values.map(v=>catalogueLabel('matchingReasons',v,v.toLowerCase().replace(/_/g,' '))).join(', ');
 const locked=busy||!!receipt||uncertain;
 return <ScrollView style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled"><Stack.Screen options={{title:msg('preferences.title')}}/><Hero title={msg("more.preferences.title")} description={msg('req.intro')}/>{session.user?<Panel><Action secondary label={msg("alerts.title")} onPress={()=>router.push("/search-alerts" as Href)}/></Panel>:null}<Panel><Heading>{label('Request home sourcing')}</Heading><Copy>{label('Ask JioGhar to source homes, separately from your saved preferences.')}</Copy><Action secondary label={label('My home sourcing requests')} onPress={()=>session.user?router.push('/sourcing' as Href):requestActivitySignIn('sourcing')}/></Panel>
 <Panel><Copy>{msg('req.basicIntro')}</Copy><Text style={s.label}>{msg('profile.intent')}</Text><View style={s.row}><Action label={uiText("home.buy")} secondary={mode!==1} disabled={locked} onPress={()=>setMode(1)}/><Action label={uiText("home.rent")} secondary={mode!==2} disabled={locked} onPress={()=>setMode(2)}/></View>
 <Text style={s.label}>{uiText("preferences.locality")}</Text><TextInput style={s.input} accessibilityLabel={uiText("preferences.locality")} maxLength={120} value={locality} onChangeText={setLocality} editable={!locked}/>
 <Text style={s.label}>{msg(mode===2?'req.maxRent':'req.maxBuy')}</Text><TextInput style={s.input} accessibilityLabel={msg(mode===2?'req.maxRent':'req.maxBuy')} keyboardType="decimal-pad" value={budget} onChangeText={setBudget} editable={!locked}/>
 <Text style={s.label}>{uiText("preferences.bedrooms")}</Text><View style={s.row}>{[0,1,2,3,4,5,6].map(n=><Action key={n} label={n===0?uiText("common.any"):String(n)} secondary={bedrooms!==n} disabled={locked} onPress={()=>setBedrooms(n)}/>)}</View>
 {error?<Text style={s.error} accessibilityRole="alert">{label(error)}</Text>:null}{receipt?<><Text style={s.status} accessibilityLiveRegion="polite">{msg('req.recorded',{reference:receipt})}</Text><Copy>{msg('req.next')}</Copy><Action label={msg("preferences.another")} secondary onPress={newRequirement}/><Action label={uiText("preferences.continueExplore")} onPress={()=>router.push('/(tabs)' as Href)}/></>:session.user?<Action label={busy?msg('common.saving'):uiText("preferences.saveBasic")} disabled={!valid||locked} onPress={()=>void submit()}/>:<Action label={msg('req.signIn')} secondary onPress={()=>requestActivitySignIn('requirement')}/>}</Panel>
 <Panel><Heading>{msg('preferences.lifestyle')}</Heading><Copy>{msg('req.choosePrefs')}</Copy>
   {options.map(item=><View key={item.key} style={{gap:8}}>
     <Pressable accessibilityRole="checkbox" accessibilityState={{checked:!!preferences[item.key],disabled:matchBusy}} disabled={matchBusy} onPress={()=>setPreferences(prev=>({...prev,[item.key]:prev[item.key]?0:1}))} style={{minHeight:44,flexDirection:'row',gap:12,alignItems:'center'}}><Text style={s.label}>{preferences[item.key]?'☑':'☐'}</Text><Text style={s.label}>{label(item.label)}</Text></Pressable>
     {!!preferences[item.key]&&<View style={s.row}><Action label={uiText("preferences.nice")} secondary={preferences[item.key]!==1} disabled={matchBusy} onPress={()=>setPreferences(prev=>({...prev,[item.key]:1}))}/><Action label={uiText("preferences.must")} secondary={preferences[item.key]!==2} disabled={matchBusy} onPress={()=>setPreferences(prev=>({...prev,[item.key]:2}))}/></View>}
   </View>)}
   {matchChoiceGroups.filter(g=>!('rentOnly' in g)||mode===2).map(g=><View key={g.key} style={{gap:8,backgroundColor:"#f8faf7",borderRadius:18,padding:12}}><Text style={s.label}>{label(g.label)}</Text><View style={s.row}><Action label={uiText("common.any")} secondary={!!choices[g.key]?.value} disabled={matchBusy} onPress={()=>setChoices(v=>({...v,[g.key]:{value:'',importance:1}}))}/>{g.options.map(([value,caption])=><Action key={value} label={label(caption)} secondary={choices[g.key]?.value!==value} disabled={matchBusy} onPress={()=>setChoices(v=>({...v,[g.key]:{value,importance:v[g.key]?.importance??1}}))}/>)}</View>{!!choices[g.key]?.value&&<View style={s.row}><Action label={uiText("preferences.nice")} secondary={choices[g.key].importance!==1} disabled={matchBusy} onPress={()=>setChoices(v=>({...v,[g.key]:{...v[g.key],importance:1}}))}/><Action label={uiText("preferences.must")} secondary={choices[g.key].importance!==2} disabled={matchBusy} onPress={()=>setChoices(v=>({...v,[g.key]:{...v[g.key],importance:2}}))}/></View>}</View>)}
      <Text style={s.label}>{uiText("filters.furnishing")}</Text><View style={s.row}>{[['','Any'],['Unfurnished','Unfurnished'],['SemiFurnished','Semi furnished'],['FullyFurnished','Fully furnished']].map(([value,caption])=><Action key={caption} label={label(caption)} secondary={furnish!==value} disabled={matchBusy} onPress={()=>setFurnish(value)}/>)}</View>
   {!!furnish&&<View style={s.row}><Action label={uiText("preferences.nice")} secondary={furnishPriority!==1} disabled={matchBusy} onPress={()=>setFurnishPriority(1)}/><Action label={uiText("preferences.must")} secondary={furnishPriority!==2} disabled={matchBusy} onPress={()=>setFurnishPriority(2)}/></View>}
   <Action label={matchBusy?msg('preferences.finding'):uiText("preferences.find")} disabled={!valid||matchBusy} onPress={()=>void findMatches()}/>
   {!!matchError&&<Failure message={label(matchError)} retry={()=>void findMatches(matchProfileId)}/>}
   {matchResult&&<><Heading>{uiText("home.searchResults")}</Heading>{matchProfileId&&<Copy>{msg('req.usingProfile',{name:profiles.data?.find(p=>p.id===matchProfileId)?.name??msg('req.savedProfile')})}</Copy>}{matchResult.results.length===0&&<Copy>{msg('req.noMatches')}</Copy>}{matchResult.results.map(home=><View key={home.id} style={{gap:6}}><View style={{height:210,borderRadius:20,overflow:'hidden'}}><ApprovedPhoto listingId={home.id} probe/></View><Text style={s.label}>{home.headline}</Text><Copy>{home.locality} · {money(home.askingAmountPaise)}</Copy><Copy>{home.scoreStatus==='Scored'&&home.matchScorePercent!==null?msg('req.matchScore',{score:home.matchScorePercent}):home.scoreStatus==='NoSoftPreferences'?msg('req.requiredMatch'):msg("preferences.unknown")}</Copy>{!!home.matchedReasons.length&&<Copy>{msg('preferences.matches')}: {reasons(home.matchedReasons)}</Copy>}{!!home.unmatchedReasons.length&&<Copy>{msg('preferences.notMatched')}: {reasons(home.unmatchedReasons)}</Copy>}{!!home.unknownFacts.length&&<Copy>{msg('preferences.unconfirmed')}: {reasons(home.unknownFacts)}</Copy>}<Action label={uiText("property.view")} secondary onPress={()=>router.push(('/property/'+home.id) as Href)}/></View>)}{!!matchResult.needsConfirmation.length&&<Heading>{uiText("preferences.confirmation")}</Heading>}{matchResult.needsConfirmation.map(home=><View key={home.id}><Copy>{home.headline}: {reasons(home.unknownFacts)}</Copy></View>)}</>}
 </Panel>
 {session.user?<Panel>
   <Heading>{uiText("preferences.savedProfiles")}</Heading>
   <Copy>{msg('req.saveIntro')}</Copy>
   {editConfirmed&&<Text style={s.status} accessibilityLiveRegion="polite">{msg('profile.confirmed')}</Text>}{!!profileReceipt&&<Text style={s.status} accessibilityLiveRegion="polite">{msg('req.savedConfirmed',{name:profileReceipt})}</Text>}
   {!!profileError&&<Text style={s.error} accessibilityRole="alert">{label(profileError)}</Text>}
   {profileUncertain&&!profiles.isFetching&&<Copy>{msg('req.reviewRecords')}</Copy>}
   {profiles.isPending?<Loading/>:profiles.isError?<Failure message={msg('req.profileUnavailable')} retry={()=>void profiles.refetch()}/>:<>
     {!profiles.data?.length&&<Copy>{msg("preferences.noneProfiles")}</Copy>}
     {profiles.data?.map(profile=><View key={profile.id} style={{gap:4}}><Text style={s.label}>{profile.name}</Text><Copy>{profileLocalities(profile).join(', ')} | {profile.transactionType===2||profile.transactionType==='Rent'?msg("status.rent"):msg("home.buy")}</Copy>{profile.maxBudgetPaise!==null&&<Copy>{msg('req.maximumBudget',{amount:money(profile.maxBudgetPaise)})}</Copy>}<Action label={uiText("preferences.findForProfile")} secondary disabled={matchBusy} onPress={()=>void findMatches(profile.id)}/><Action label={msg("profile.edit")} secondary disabled={profileBusy||profiles.isFetching||!!editingProfile} onPress={()=>setEditingProfile(profile.id)}/></View>)}
     {editingProfile&&session.user&&<ProfileEditor key={editingProfile} id={editingProfile} account={session.user.userId} saleCriteria={selectedCriteria(1)} rentCriteria={selectedCriteria(2)} onClose={changed=>{setEditingProfile(null);generation.current++;setMatchBusy(false);setMatchResult(null);setMatchProfileId(undefined);setEditConfirmed(changed);if(changed)setProfileReceipt("");void profiles.refetch();}}/>}
     <Text style={s.label}>{uiText("preferences.name")}</Text><TextInput style={s.input} accessibilityLabel={uiText("preferences.name")} maxLength={80} value={profileName} onChangeText={setProfileName} editable={!profileBusy&&!profileUncertain}/>
     <Pressable accessibilityRole="checkbox" accessibilityState={{checked:profileConsent,disabled:profileBusy||profileUncertain}} disabled={profileBusy||profileUncertain} onPress={()=>setProfileConsent(v=>!v)} style={{minHeight:44,flexDirection:'row',alignItems:'center',gap:12}}><Text style={s.label}>{profileConsent?'✓':'□'}</Text><Copy>{msg('req.saveConsent')}</Copy></Pressable>
     <Action label={profileBusy?msg('common.saving'):uiText("preferences.save")} disabled={!valid||!profileName.trim()||!profileConsent||profileBusy||profileUncertain||profiles.isFetching||!!editingProfile} onPress={()=>void saveProfile()}/>
   </>}
   <Action label={uiText("preferences.refresh")} secondary disabled={profiles.isFetching||profileBusy||!!editingProfile} onPress={()=>void profiles.refetch()}/>
 </Panel>:null}
 {session.user ? <Panel>
   <Heading>{uiText("preferences.savedRequirements")}</Heading>
   {history.isPending ? <Loading/> : history.isError ? (
     <Failure message={msg('req.historyUnavailable')} retry={() => void history.refetch()}/>
   ) : <>
     {!history.data.length ? <Copy>{msg("preferences.noneRequirements")}</Copy> : null}
     {history.data.map(item => <View key={item.id} style={{gap: 4}}>
       <Text style={s.label}>{item.preferredLocality}</Text>
       <Copy>{msg(item.transactionType === 'Rent' ? 'req.maxRentPlain' : 'req.maxBuyPlain')} {money(item.maxBudgetPaise)}</Copy>
       <Copy>{uiText("preferences.bedrooms")}{item.minBedrooms || msg('common.any')}</Copy>
       <Copy>{msg('req.reference',{id:item.id})}</Copy>
     </View>)}
     <Action label={msg('preferences.refresh')} secondary disabled={history.isFetching} onPress={() => void history.refetch()}/>
   </>}
 </Panel> : null}
 </ScrollView>;
}
