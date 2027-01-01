import {useI18n} from '../src/shared/ui/locale';
import {requestActivitySignIn} from '../src/shared/auth/activityNavigation';
import React,{useState} from 'react';
import {Pressable,ScrollView,Text,TextInput} from 'react-native';
import {Stack,router,Href} from 'expo-router';
import {useQuery} from '@tanstack/react-query';
import {jiogharMobileApi,ApiError,DeletionRequestResult} from '../src/shared/api/jiogharApi';
import {useMobileSession} from '../src/shared/auth/mobileAuth';
import {Action,baseStyles as s,Copy,Heading,Panel,Loading,Failure,ist} from '../src/shared/ui/components';
export default function AccountProfile(){
 const {t:uiText}=useI18n();

 const session=useMobileSession();
 return <ScrollView style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled"><Stack.Screen options={{title:uiText("auth.privacy")}}/>{session.user?<Profile key={session.user.userId} userId={session.user.userId}/>:<Panel><Heading>Sign in to view your profile</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('profile')}/></Panel>}</ScrollView>;
}
function Profile({userId}:{userId:string}){
 const {t:msg,status:uiStatus}=useI18n();

 const query=useQuery({queryKey:['private-profile',userId],queryFn:()=>jiogharMobileApi.profile(),retry:false});
 const [reason,setReason]=useState('');const [confirmed,setConfirmed]=useState(false);const [busy,setBusy]=useState(false);const [receipt,setReceipt]=useState<DeletionRequestResult|null>(null);const [error,setError]=useState('');const [uncertain,setUncertain]=useState(false);
 const locked=busy||!!receipt||uncertain;const profile=query.data;
 async function submit(){if(locked||!confirmed||profile?.id!==userId)return;setBusy(true);setError('');try{setReceipt(await jiogharMobileApi.requestDeletion(reason.trim()));}catch(e){const unknown=!(e instanceof ApiError)||e.status>=500;setUncertain(unknown);setError(unknown?'Request outcome is uncertain. Contact support before submitting again.':'Request was rejected. Check your session and try again.');}finally{setBusy(false);}}
 if(query.isPending)return <Loading/>;
 if(query.isError||!profile||profile.id!==userId)return <Failure message="Your account profile could not be confirmed." retry={()=>void query.refetch()}/>;
 return <><Panel><Heading>{profile.fullName}</Heading><Copy>{profile.maskedMobile}</Copy><Copy>Account status: {uiStatus(profile.status)}</Copy><Copy>Language: {profile.preferredLanguage}</Copy><Action label="Edit profile and preferences" onPress={()=>router.push('/account-settings' as Href)}/><Action label="Account access and appeals" secondary onPress={()=>router.push("/account-access" as Href)}/><Action label="Refresh profile" secondary disabled={query.isFetching} onPress={()=>void query.refetch()}/></Panel>
 <Panel><Heading>Consent history</Heading>{profile.consents.length===0?<Copy>No recorded consent history returned.</Copy>:profile.consents.map((c,i)=><React.Fragment key={c.purpose+c.recordedAtUtc+i}><Text style={s.label}>{c.purpose} - {c.granted?'Granted':'Not granted'}</Text><Copy>Policy {c.policyVersion} | {ist(c.recordedAtUtc)}</Copy></React.Fragment>)}</Panel>
 <Panel><Heading>Account deletion request</Heading><Copy>Submitting a request records it for review. Your account and associated data are not deleted immediately.</Copy><Text style={s.label}>Reason for request (optional)</Text><TextInput style={s.input} accessibilityLabel="Reason for deletion request" value={reason} onChangeText={setReason} editable={!locked} maxLength={500} multiline/><Pressable accessibilityRole="checkbox" accessibilityState={{checked:confirmed,disabled:locked}} disabled={locked} onPress={()=>setConfirmed(v=>!v)} style={s.row}><Text style={s.label}>{confirmed?'[x]':'[ ]'} I confirm this request</Text></Pressable>{error?<Text style={s.error} accessibilityRole="alert">{error}</Text>:null}{receipt?<><Text style={s.status} accessibilityLiveRegion="polite">Request recorded: {receipt.id}</Text><Copy>Status: {uiStatus(receipt.status)}</Copy><Copy>Review due: {ist(receipt.dueAtUtc)}</Copy></>:<Action label={busy?'Submitting...':'Submit deletion request'} disabled={locked||!confirmed} onPress={()=>void submit()}/>}</Panel></>;
}


