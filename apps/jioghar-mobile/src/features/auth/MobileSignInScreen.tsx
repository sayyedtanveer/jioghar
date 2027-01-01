import {useI18n} from '../../shared/ui/locale';
import {resumeActivity} from '../../shared/auth/activityNavigation';
import {clearActivity} from '../../shared/auth/activity';
import React, { useEffect, useState } from 'react';
import { router, Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { jiogharMobileApi, ApiError } from '../../shared/api/jiogharApi';
import { establishMobileSession, logoutMobile, restoreMobileSession, useMobileSession } from '../../shared/auth/mobileAuth';
import { JioGharColors as C } from '../../shared/ui/tokens';

const contactSchema = z.object({ target: z.string().trim().max(254).regex(/^(?:\+?\d{10,15}|[^\s@]+@[^\s@]+\.[^\s@]+)$/, 'Enter a valid mobile number or email') });

export function MobileSignInScreen() {
 const {t:uiText,label}=useI18n();

  const session = useMobileSession();
  const queries = useQueryClient();
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [challengeTarget,setChallengeTarget]=useState('');const [devHint,setDevHint]=useState('');
  const [expiresAt,setExpiresAt]=useState(0);const [expired,setExpired]=useState(false);
  useEffect(()=>{if(!expiresAt)return;const remaining=expiresAt-Date.now();if(remaining<=0){setExpired(true);setNotice('');return;}const timer=setTimeout(()=>{setExpired(true);setNotice('');},Math.min(remaining,2147483647));return ()=>clearTimeout(timer);},[expiresAt]);
  function failure(error:unknown,verification:boolean){if(error instanceof ApiError){if(['OTP_EXPIRED','OTP_ALREADY_USED','OTP_MAX_ATTEMPTS'].includes(error.problemCode??'')||verification&&error.status===404){setExpired(true);setNotice('');return 'This code is no longer usable. Request a new code.';}if(error.problemCode==='OTP_INVALID')return 'The code is incorrect. Check it and try again.';if(error.status===429)return 'Too many requests. Please wait before trying again.';if(error.status>=500)return 'The service is temporarily unavailable. Try again after checking your connection.';}return verification?'Verification could not be confirmed. Check the code or request a new one.':'Code request could not be confirmed. Check your connection.';}
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { control, handleSubmit, formState: { errors } } = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema), defaultValues: { target: '' }
  });

  const onSend = handleSubmit(async ({ target }) => {
    if (busy) return;
    setBusy(true); setError('');
    try {
      const result = await jiogharMobileApi.challengeOtp(target);
      if(!result.challengeId||!result.maskedTarget||!Number.isFinite(Date.parse(result.expiresAtUtc))){setError('The server did not return a valid code challenge. Request a new code.');return;}
      setExpired(false);setExpiresAt(Date.parse(result.expiresAtUtc));setChallengeId(result.challengeId);
      setNotice('');setChallengeTarget(result.maskedTarget);setDevHint(result.devOnlyOtpHint||'');
    } catch (e) { setError(failure(e,false)); }
    finally { setBusy(false); }
  });

  async function verify() {
    if (!challengeId || !/^\d{6}$/.test(code) || !adult || busy || expired || Date.now()>=expiresAt){if(challengeId&&Date.now()>=expiresAt)setExpired(true);return;}
    setBusy(true); setError('');
    try {
      const result = await jiogharMobileApi.verifyMobileOtp({ challengeId, code, fullName: name.trim() || undefined, adultDeclared: adult });
      queries.clear();
      await establishMobileSession(result);
      setChallengeId(null); setExpiresAt(0);setExpired(false);setCode(''); setAdult(false); setName(''); setNotice('');
      resumeActivity();
    } catch (e) { setError(failure(e,true)); }
    finally { setBusy(false); }
  }

  async function logout() {
    if (busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      clearActivity();
      const revoked = await logoutMobile();
      queries.clear();
      if (!revoked) setNotice('Signed out on this device. Server revocation could not be confirmed.');
    } catch { setError('Could not safely clear this device session. Please retry.'); }
    finally { setBusy(false); }
  }

  return (
    <ScrollView style={{backgroundColor:C.canvas}} keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>{!session.user&&session.status!=='restoring'?<View style={s.intro}><Text style={s.mark}>JG</Text><Text style={s.introTitle}>{uiText('auth.move')}</Text><Text style={s.introCopy}>{uiText('auth.copy')}</Text></View>:null}
      <View style={s.card}>
        {!session.user?<Text style={s.step}>{challengeId?'2 - '+uiText('auth.verification'):'1 - '+uiText('auth.contact')}</Text>:null}<Text style={s.title}>{session.status === 'authenticated' ? uiText('auth.yourAccount') : uiText('auth.welcome')}</Text>
        {error ? <Text accessibilityRole="alert" style={s.error}>{label(error)}</Text> : null}
        {challengeId&&!expired&&challengeTarget?<Text style={s.sub} accessibilityLiveRegion="polite">{uiText('auth.requested',{target:challengeTarget})}{devHint?' '+uiText('auth.devCode')+' '+devHint:''}</Text>:null}
        {notice ? <Text style={s.sub} accessibilityLiveRegion="polite">{label(notice)}</Text> : null}
        {session.status === 'restoring' ? <Text style={s.sub}>Restoring your secure session…</Text>
          : session.status === 'unavailable' ? <>
            <Text style={s.sub}>{uiText("auth.restoreFailed")}</Text>
            <Pressable style={s.button} accessibilityRole="button" disabled={busy} onPress={async () => {
              setBusy(true); const recovered=await restoreMobileSession(); setBusy(false); if(recovered)resumeActivity();
            }}><Text style={s.buttonText}>{busy ? 'Reconnecting…' : uiText('auth.recover')}</Text></Pressable>
            <Pressable style={s.secondary} accessibilityRole="button" disabled={busy} onPress={() => void logout()}><Text style={s.secondaryText}>{uiText("auth.deviceSignout")}</Text></Pressable>
          </> : session.user ? <>
            <Text style={s.name}>{session.user.fullName}</Text>
            <Text style={s.sub}>{uiText("auth.accountConnected")}</Text>
            <Pressable style={s.button} accessibilityRole="button" onPress={()=>router.push('/account-profile' as Href)}><Text style={s.buttonText}>{uiText("auth.privacy")}</Text></Pressable>
            <Pressable style={s.secondary} accessibilityRole="button" disabled={busy} onPress={() => void logout()}><Text style={s.secondaryText}>{busy ? 'Signing out…' : uiText('nav.signOut')}</Text></Pressable>
          </> : !challengeId ? <>
            <Text style={s.sub}>{uiText("auth.help")}</Text>
            <Text style={s.label}>{uiText("auth.phone")}</Text>
            <Controller control={control} name="target" render={({ field: { onChange, value } }) =>
              <TextInput style={s.input} value={value} onChangeText={onChange} autoCapitalize="none" accessibilityLabel={uiText("auth.phone")} placeholder="+91…" />
            } />
            {errors.target && <Text style={s.error}>{uiText('auth.invalidContact')}</Text>}
            <Pressable style={[s.button, busy && s.disabled]} accessibilityRole="button" disabled={busy} onPress={() => void onSend()}><Text style={s.buttonText}>{busy ? 'Sending…' : uiText('auth.send')}</Text></Pressable>
          </> : <>
            {expired?<Text style={s.error} accessibilityLiveRegion="polite">{uiText("auth.otpExpired")}</Text>:null}
            <Text style={s.label}>{uiText("auth.sixCode")}</Text>
            <TextInput style={s.input} value={code} onChangeText={setCode} maxLength={6} keyboardType="number-pad" textContentType="oneTimeCode" accessibilityLabel={uiText("auth.sixCode")} />
            <Text style={s.label}>{uiText("auth.name")}</Text>
            <TextInput style={s.input} value={name} onChangeText={setName} accessibilityLabel={uiText("auth.name")} />
            <Pressable style={s.checkbox} accessibilityRole="checkbox" accessibilityState={{ checked: adult }} onPress={() => setAdult(!adult)}>
              <Text style={[s.check, adult && { backgroundColor: C.primary, color: '#fff' }]}>{adult ? '✓' : ' '}</Text>
              <Text style={[s.sub, { flex: 1 }]}>I confirm I am 18 or older and eligible to contract.</Text>
            </Pressable>
            <Pressable style={[s.button, (!adult || !/^\d{6}$/.test(code) || busy || expired) && s.disabled]} accessibilityRole="button" disabled={!adult || !/^\d{6}$/.test(code) || busy || expired} onPress={() => void verify()}><Text style={s.buttonText}>{busy ? 'Verifying…' : uiText('auth.verify')}</Text></Pressable>
            <Pressable style={s.secondary} accessibilityRole="button" disabled={busy} onPress={() => { setChallengeId(null); setExpiresAt(0);setExpired(false);setCode(''); setNotice(''); setAdult(false); setError(''); }}><Text style={s.secondaryText}>{uiText('auth.change')}</Text></Pressable>
          </>}
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  content: { padding: 16, gap:16, maxWidth:560,width:'100%',alignSelf:'center' },
  intro:{backgroundColor:'#123e3c',borderRadius:30,borderCurve:"continuous",padding:20,gap:9},mark:{color:'#123e3c',backgroundColor:'#e8f3ed',fontSize:16,fontWeight:'800',alignSelf:'flex-start',padding:10,borderRadius:16},introTitle:{color:'white',fontSize:29,fontWeight:'700',letterSpacing:-.8},introCopy:{color:'#d7eae1',fontSize:14,lineHeight:21},step:{color:C.primary,fontSize:13,fontWeight:'700'},
  card: { backgroundColor: C.surface, borderColor: C.border, borderWidth: 1, borderRadius: 24, borderCurve:"continuous", padding: 20, gap: 12 },
  title: { fontSize: 24, fontWeight: '700', color: C.inkPrimary },
  name: { fontSize: 18, fontWeight: '600', color: C.inkPrimary },
  sub: { color: C.inkSecondary, fontSize: 14, lineHeight: 21 },
  label: { fontWeight: '600', color: C.inkPrimary },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#a9bbb1', borderRadius: 15, paddingHorizontal: 12, fontSize: 16, color: C.inkPrimary },
  button: { minHeight: 48, backgroundColor: C.primary, borderRadius: 15, alignItems: 'center', justifyContent: 'center', padding: 12 },
  buttonText: { color: 'white', fontWeight: '700', fontSize: 15 },
  secondary: { backgroundColor:'#edf5ef',minHeight: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border, borderRadius: 15, padding: 8 },
  secondaryText: { color: C.primary, textAlign: 'center', fontWeight: '600' },
  error: { color: C.errorInk, fontSize: 14 }, disabled: { opacity: .55 },
  checkbox: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  check: { borderWidth: 1, borderColor: C.primary, minWidth: 25, height: 25, textAlign: 'center', borderRadius: 7 }
});


