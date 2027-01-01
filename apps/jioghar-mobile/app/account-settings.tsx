import {useI18n} from '../src/shared/ui/locale';
import React,{useEffect,useState} from 'react';
import Constants from 'expo-constants';
import {mobileVersionStatus,validAppPolicy} from '../src/shared/platform/appPolicy';
import {ScrollView,Switch,Text,TextInput,View,Linking} from 'react-native';
import {Stack,router,Href} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi,NotificationPreferencesDto} from '../src/shared/api/jiogharApi';
import {useMobileSession} from '../src/shared/auth/mobileAuth';
import {requestActivitySignIn} from '../src/shared/auth/activityNavigation';
import {Action,baseStyles as s,Copy,Failure,Heading,Loading,Panel} from '../src/shared/ui/components';
const languages=[{code:'en',label:'English'},{code:'hi',label:'Hindi'},{code:'mr',label:'Marathi'}];
const validPrefs=(v:NotificationPreferencesDto|undefined):v is NotificationPreferencesDto=>!!v&&typeof v.smsEnabled==='boolean'&&typeof v.emailEnabled==='boolean'&&typeof v.pushEnabled==='boolean';
export default function AccountSettings(){
 const {t:uiText}=useI18n();
const user=useMobileSession().user;return <ScrollView style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled"><Stack.Screen options={{title:'Account settings'}}/><Text style={s.title}>Account settings</Text><AppVersionPolicy/>{user?<Settings key={user.userId} userId={user.userId}/>:<Panel><Heading>Sign in to manage settings</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('settings')}/></Panel>}</ScrollView>;}
function Settings({userId}:{userId:string}){
 const {t:msg,status:uiStatus}=useI18n();

 const profile=useQuery({queryKey:['private-profile',userId],queryFn:jiogharMobileApi.profile,retry:false,gcTime:0});
 const remote=useQuery({queryKey:['private-notification-preferences',userId],queryFn:jiogharMobileApi.notificationPreferences,retry:false,gcTime:0});
 const [deviceIssue,setDeviceIssue]=useState('');const [name,setName]=useState('');const [language,setLanguage]=useState('en');const [prefs,setPrefs]=useState<NotificationPreferencesDto|null>(null);
 const [profileBusy,setProfileBusy]=useState(false);const [prefsBusy,setPrefsBusy]=useState(false);const [profileIssue,setProfileIssue]=useState('');const [prefIssue,setPrefIssue]=useState('');const [profileMessage,setProfileMessage]=useState('');const [prefMessage,setPrefMessage]=useState('');const [profileBlocked,setProfileBlocked]=useState(false);const [prefBlocked,setPrefBlocked]=useState(false);
 useEffect(()=>{if(profile.data?.id===userId){setName(profile.data.fullName);setLanguage(profile.data.preferredLanguage);}},[profile.data,userId]);
 useEffect(()=>{if(validPrefs(remote.data))setPrefs(remote.data);},[remote.data]);
 const profileReady=!profile.isError&&profile.data?.id===userId&&!profileBlocked;const prefReady=!remote.isError&&validPrefs(remote.data)&&!!prefs&&!prefBlocked;
 async function saveProfile(){if(!profileReady||profileBusy||!name.trim()||name.length>150)return;const value={fullName:name.trim(),preferredLanguage:language};setProfileBusy(true);setProfileIssue('');setProfileMessage('');try{await jiogharMobileApi.updateProfile(value);const r=await profile.refetch();if(r.isError||r.data?.id!==userId||r.data.fullName!==value.fullName||r.data.preferredLanguage!==value.preferredLanguage)throw Error('unconfirmed');setProfileMessage('Profile saved.');}catch{setProfileBlocked(true);setProfileIssue('Update could not be confirmed. Reload saved details before retrying.');}finally{setProfileBusy(false);}}
 async function savePrefs(){if(!prefReady||!prefs||prefsBusy)return;const value={...prefs};setPrefsBusy(true);setPrefIssue('');setPrefMessage('');try{await jiogharMobileApi.updateNotificationPreferences(value);const r=await remote.refetch();if(r.isError||!validPrefs(r.data)||r.data.smsEnabled!==value.smsEnabled||r.data.emailEnabled!==value.emailEnabled||r.data.pushEnabled!==value.pushEnabled)throw Error('unconfirmed');setPrefMessage('Preferences saved.');}catch{setPrefBlocked(true);setPrefIssue('Update could not be confirmed. Reload preferences before retrying.');}finally{setPrefsBusy(false);}}
 const reloadProfile=()=>{setProfileIssue('');setProfileMessage('');void profile.refetch().then(r=>{if(!r.isError&&r.data?.id===userId){setProfileBlocked(false);setName(r.data.fullName);setLanguage(r.data.preferredLanguage);}});};
 const reloadPrefs=()=>{setPrefIssue('');setPrefMessage('');void remote.refetch().then(r=>{if(!r.isError&&validPrefs(r.data)){setPrefBlocked(false);setPrefs(r.data);}});};
 return <>
 <Panel><Heading>Profile details</Heading>{profile.isPending?<Loading/>:!profileReady?<Failure message={profileIssue||'Could not confirm your account profile.'} retry={reloadProfile}/>:<><Text style={s.label}>Full name</Text><TextInput accessibilityLabel="Full name" style={s.input} value={name} onChangeText={setName} editable={!profileBusy} maxLength={150}/><Text style={s.label}>Preferred language</Text><View style={s.row}>{(languages.some(l=>l.code===language)?languages:[...languages,{code:language,label:language}]).map(l=><Action key={l.code} label={l.label} secondary={language!==l.code} disabled={profileBusy} onPress={()=>setLanguage(l.code)}/>)}</View>{profileMessage?<Text style={s.status} accessibilityLiveRegion="polite">{profileMessage}</Text>:null}<Action label={profileBusy?'Saving…':'Save profile'} disabled={profileBusy||!name.trim()||name.length>150||name===profile.data?.fullName&&language===profile.data?.preferredLanguage} onPress={()=>void saveProfile()}/><Action label={msg("owner.reload")} secondary disabled={profileBusy} onPress={reloadProfile}/></>}</Panel>
 <Panel><Heading>Communication preferences</Heading><Copy>Choose how you receive updates. Device permission for push notifications is separate.</Copy>{remote.isPending?<Loading/>:!prefReady||!prefs?<Failure message={prefIssue||'Could not load communication preferences.'} retry={reloadPrefs}/>:<>{([['smsEnabled','SMS updates'],['emailEnabled','Email updates'],['pushEnabled','App push updates']] as const).map(([key,label])=><View key={key} style={[s.row,{justifyContent:'space-between'}]}><Text style={s.label}>{label}</Text><Switch accessibilityLabel={label} value={prefs[key]} disabled={prefsBusy} onValueChange={value=>setPrefs(p=>p?{...p,[key]:value}:p)}/></View>)}{prefMessage?<Text style={s.status} accessibilityLiveRegion="polite">{prefMessage}</Text>:null}<Action label={prefsBusy?'Saving…':'Save preferences'} disabled={prefsBusy||prefs.smsEnabled===remote.data?.smsEnabled&&prefs.emailEnabled===remote.data?.emailEnabled&&prefs.pushEnabled===remote.data?.pushEnabled} onPress={()=>void savePrefs()}/><Action label="Reload preferences" secondary disabled={prefsBusy} onPress={reloadPrefs}/></>}</Panel>
 <Panel><Heading>Device permissions</Heading><Copy>Manage notification, camera and photo access in your phone settings. Changing an app preference does not grant device permission.</Copy>{deviceIssue?<Text style={s.error} accessibilityRole="alert">{deviceIssue}</Text>:null}<Action label="Open device settings" secondary onPress={()=>{setDeviceIssue('');void Linking.openSettings().catch(()=>setDeviceIssue('Could not open settings. Open the JioGhar app settings on your device.'));}}/></Panel>
 <Action label="Back to notifications" secondary onPress={()=>router.replace('/notifications' as Href)}/></>;
}



function AppVersionPolicy(){
 const current=Constants.expoConfig?.version;
 const policy=useQuery({queryKey:['public-app-policy'],queryFn:async()=>{const result=await jiogharMobileApi.appPolicy();if(!validAppPolicy(result))throw Error('Invalid version policy');return result;},staleTime:5*60*1000,retry:false});
 const status=mobileVersionStatus(current,policy.data?.minSupportedMobileVersion);
 return <Panel><Heading>App version and updates</Heading><Copy>App configuration version {current??'Unavailable'}</Copy>{policy.isPending?<Loading/>:policy.isError?<Failure message="Could not verify the current version policy." retry={()=>void policy.refetch()}/>:<><Copy>Minimum supported mobile version {policy.data.minSupportedMobileVersion}</Copy><Copy>API version {policy.data.latestApiVersion}</Copy>{policy.data.maintenanceMode?<Text style={s.error} accessibilityRole="alert">Maintenance is active. Some services may be unavailable.</Text>:<Copy>Maintenance mode is not active.</Copy>}{status==='below-minimum'?<Text style={s.error} accessibilityRole="alert">Update JioGhar through your authorized distribution channel before using transaction services.</Text>:status==='supported'?<Copy>Configured version meets the current minimum.</Copy>:<Copy>Version compatibility cannot be verified.</Copy>}<Action label="Check version policy" secondary onPress={()=>void policy.refetch()}/></>}</Panel>;
}