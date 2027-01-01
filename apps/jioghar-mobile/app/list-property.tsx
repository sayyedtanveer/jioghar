import {useI18n} from '../src/shared/ui/locale';
import {requestActivitySignIn} from '../src/shared/auth/activityNavigation';
import React from 'react';
import {View} from 'react-native';
import {Stack,router,Href} from 'expo-router';
import {useQueryClient} from '@tanstack/react-query';
import {OwnerWizardScreen} from '../src/features/owner/OwnerWizardScreen';
import {useMobileSession} from '../src/shared/auth/mobileAuth';
import {Action,baseStyles as s,Heading,Panel} from '../src/shared/ui/components';
export default function ListProperty(){
 const {t:uiText}=useI18n();

 const session=useMobileSession();const queries=useQueryClient();const id=session.user?.userId;
 const refresh=()=>{void queries.invalidateQueries({queryKey:['private-owner-listings',id]});};
 const close=()=>{refresh();if(router.canGoBack())router.back();else router.replace('/(tabs)/owner' as Href);};
 return <><Stack.Screen options={{title:uiText("owner.title")}}/>{id?<OwnerWizardScreen key={id} onClose={close} onRecordChanged={refresh}/>:<View style={s.content}><Panel><Heading>Sign in to list a property</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('listing')}/></Panel></View>}</>;
}
