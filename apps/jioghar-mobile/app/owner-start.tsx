import {useI18n} from '../src/shared/ui/locale';
import React from 'react';
import {ScrollView} from 'react-native';
import {Href,Stack,router} from 'expo-router';
import {Action,baseStyles as s,Copy,Heading,Hero,Panel} from '../src/shared/ui/components';
import {useMobileSession} from '../src/shared/auth/mobileAuth';
import {requestActivitySignIn} from '../src/shared/auth/activityNavigation';

export default function OwnerStart(){
 const {t:uiText,label}=useI18n();

  const session=useMobileSession();
  return <ScrollView style={s.scroll} contentContainerStyle={s.content}>
    <Stack.Screen options={{title:'Sell or let'}}/>
    <Hero title="Sell or let your property" description={uiText("owner.choose")}/>
    <Panel><Heading>{uiText("owner.self")}</Heading><Copy>Prepare your property details, save a draft and submit it for owner verification.</Copy>
      <Action label={uiText("owner.start")} onPress={()=>session.user?router.push('/list-property' as Href):requestActivitySignIn('listing')}/>
      <Action label={uiText("owner.drafts")} secondary onPress={()=>router.push('/(tabs)/owner' as Href)}/>
    </Panel>
    <Panel><Heading>{label('Live Demand Board')}</Heading><Copy>{label('Aggregate interests from saved home preferences, not verified enquiries or guaranteed customers.')}</Copy><Action secondary label={label('Live Demand Board')} onPress={()=>router.push('/demand-board' as Href)}/></Panel><Panel><Heading>{uiText("owner.assistance")}</Heading><Copy>{uiText('intake.landing')}</Copy>
      <Action label={label('My assisted listings')} onPress={()=>session.user?router.push('/owner-intakes' as Href):requestActivitySignIn('ownerIntakes')}/><Action label={uiText("transaction.support")} secondary onPress={()=>session.user?router.push('/support' as Href):requestActivitySignIn('support')}/>
    </Panel>
  </ScrollView>;
}
