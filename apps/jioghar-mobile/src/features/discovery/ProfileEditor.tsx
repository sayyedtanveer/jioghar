import React,{useEffect,useRef,useState} from 'react';
import {Pressable,Text,TextInput,View} from 'react-native';
import {useI18n} from '../../shared/ui/locale';
import {Action,baseStyles as s,Copy,Heading,Panel} from '../../shared/ui/components';
import {ApiError,jiogharMobileApi,type RequirementProfileRecord,type SmartMatchCriterion} from '../../shared/api/jiogharApi';
import {editableCriteria,profileEditDraft,profileEditPayload,validProfileRows,verifiesUpdatedProfile,type ProfileEditDraft} from './requirementProfiles';

export function ProfileEditor({id,account,saleCriteria,rentCriteria,onClose}:{id:string;account:string;saleCriteria:SmartMatchCriterion[];rentCriteria:SmartMatchCriterion[];onClose:(changed:boolean)=>void}){
  const {t}=useI18n();
  const [record,setRecord]=useState<RequirementProfileRecord|null>(null),[draft,setDraft]=useState<ProfileEditDraft|null>(null);
  const [busy,setBusy]=useState(true),[locked,setLocked]=useState(false),[error,setError]=useState('');
  const [replacement,setReplacement]=useState<SmartMatchCriterion[]|undefined>();
  const [alertOptIn,setAlertOptIn]=useState(false),[confirmDelete,setConfirmDelete]=useState(false);
  const active=useRef(false),inFlight=useRef(true);
  useEffect(()=>{
    let current=true;active.current=true;inFlight.current=true;
    void jiogharMobileApi.requirementProfile(id).then(row=>{
      if(!current)return;
      if(row.id!==id||!validProfileRows([row],account))throw Error();
      setRecord(row);setDraft(profileEditDraft(row));
    }).catch(()=>{if(current){setError('profile.unavailable');setLocked(true);}}).finally(()=>{if(current){setBusy(false);inFlight.current=false;}});
    return()=>{current=false;active.current=false;};
  },[id,account]);
  function change<K extends keyof ProfileEditDraft>(key:K,value:ProfileEditDraft[K]){
    if(inFlight.current||locked)return;
    setDraft(old=>old?{...old,[key]:value}:null);if(key==='alertsEnabled')setAlertOptIn(false);
  }
  function fail(e:unknown){if(active.current){setError(e instanceof ApiError&&e.status===412?'profile.conflict':'profile.unconfirmed');setLocked(true);}}
  async function save(){
    if(!record||!draft||locked||inFlight.current||!active.current)return;
    const payload=profileEditPayload(record,draft,replacement,alertOptIn);
    if(!payload){setError('profile.invalid');return;}
    inFlight.current=true;setBusy(true);setError('');
    try{
      await jiogharMobileApi.updateRequirementProfile(record.id,record.version,payload);
      if(!active.current)return;
      const row=await jiogharMobileApi.requirementProfile(record.id);
      if(!active.current)return;
      if(!verifiesUpdatedProfile(row,record.id,account,record.version,payload))throw Error();
      onClose(true);
    }catch(e){fail(e);}finally{if(active.current){inFlight.current=false;setBusy(false);}}
  }
  async function remove(){
    if(!record||!confirmDelete||locked||inFlight.current||!active.current)return;
    inFlight.current=true;setBusy(true);setError('');
    try{
      const row=await jiogharMobileApi.requirementProfile(record.id);
      if(!active.current)return;
      if(!validProfileRows([row],account)||row.id!==record.id||row.version!==record.version){setError('profile.conflict');setLocked(true);return;}
      await jiogharMobileApi.deleteRequirementProfile(record.id,record.version);
      if(!active.current)return;
      const rows=await jiogharMobileApi.requirementProfiles();
      if(!active.current)return;
      if(!validProfileRows(rows,account)||rows.some(r=>r.id===record.id))throw Error();
      onClose(true);
    }catch(e){fail(e);}finally{if(active.current){inFlight.current=false;setBusy(false);}}
  }
  const disabled=busy||locked;
  const fields:[keyof Pick<ProfileEditDraft,'name'|'localities'|'minBudget'|'maxBudget'|'minArea'|'bedrooms'>,string][]=[['name','preferences.name'],['localities','profile.localities'],['minBudget','profile.minBudget'],['maxBudget','profile.maxBudget'],['minArea','profile.minArea'],['bedrooms','preferences.bedrooms']];
  const checkbox=(checked:boolean,caption:string,onPress:()=>void)=><Pressable accessibilityRole="checkbox" accessibilityState={{checked,disabled}} disabled={disabled} onPress={onPress} style={{minHeight:44,flexDirection:'row',alignItems:'center',gap:12}}><Text style={s.label}>{checked?'\u2611':'\u2610'}</Text><View style={{flex:1}}><Copy>{caption}</Copy></View></Pressable>;
  return <Panel><Heading>{t('profile.edit')}</Heading>{busy&&<Copy>{t('profile.checking')}</Copy>}{!!error&&<Text accessibilityRole="alert" style={s.error}>{t(error)}</Text>}
    {record&&draft&&<>
      <Text style={s.label}>{t('profile.intent')}</Text><View style={s.row}><Action label={t('home.buy')} secondary={draft.transactionType!==1} disabled={disabled} onPress={()=>change('transactionType',1)}/><Action label={t('home.rent')} secondary={draft.transactionType!==2} disabled={disabled} onPress={()=>change('transactionType',2)}/></View>
      {fields.map(([key,title])=><View key={key} style={{gap:4}}><Text style={s.label}>{t(title)}</Text><TextInput accessibilityLabel={t(title)} style={s.input} value={draft[key]} multiline={key==='localities'} maxLength={key==='name'?80:key==='localities'?2420:30} keyboardType={key==='name'||key==='localities'?'default':key==='bedrooms'?'number-pad':'decimal-pad'} editable={!disabled} onChangeText={value=>change(key,value)}/></View>)}
      <Copy>{t('profile.criteriaCount',{count:replacement?.length??editableCriteria(record.criteriaJson)?.length??0})}</Copy>
      <Action secondary label={t('profile.replaceCriteria')} disabled={disabled} onPress={()=>setReplacement((draft.transactionType===2?rentCriteria:saleCriteria).map(x=>({...x})))}/>
      {replacement!==undefined&&<Action secondary label={t('profile.keepCriteria')} disabled={disabled} onPress={()=>setReplacement(undefined)}/>}
      {checkbox(draft.alertsEnabled,t('profile.alerts'),()=>change('alertsEnabled',!draft.alertsEnabled))}
      {draft.alertsEnabled&&!record.alertsEnabled&&checkbox(alertOptIn,t('profile.alertConsent'),()=>setAlertOptIn(x=>!x))}
      <Copy>{t('profile.alertNotice')}</Copy>
      <Action label={t('profile.saveChanges')} disabled={disabled} onPress={()=>void save()}/>
      <Action label={t('profile.remove')} secondary disabled={disabled} onPress={()=>setConfirmDelete(x=>!x)}/>
      {confirmDelete&&<><Copy>{t('profile.removeConfirm',{name:record.name})}</Copy><Action label={t('profile.removePermanently')} secondary disabled={disabled} onPress={()=>void remove()}/><Action label={t('common.cancel')} secondary disabled={busy} onPress={()=>setConfirmDelete(false)}/></>}
    </>}
    <Action label={t('profile.close')} secondary disabled={busy} onPress={()=>onClose(false)}/>
  </Panel>;
}
