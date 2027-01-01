import {useI18n} from '../../src/shared/ui/locale';
import {requestActivitySignIn} from '../../src/shared/auth/activityNavigation';
import React from 'react';
import {ScrollView,Text} from 'react-native';
import {router,Href} from 'expo-router';
import {useMobileSession} from '../../src/shared/auth/mobileAuth';
import {Action,baseStyles as s,Copy,Heading,Hero,JourneyGroup,Panel} from '../../src/shared/ui/components';
const open=(path:Href)=>router.push(path);
export default function WorkspaceTab(){
 const {t:msg,status:uiStatus}=useI18n();

 const {t:uiText}=useI18n();

 const session=useMobileSession();
 return <ScrollView style={s.scroll} contentContainerStyle={s.content}>
 <Hero title={msg("nav.myWorkspace")} description="Your property journey, paperwork and service payments in one place.">{session.user?<Action label="Open my deals" onPress={()=>open('/deals' as Href)}/>:null}</Hero>
 {!session.user?<Panel><Heading>{msg("common.signInContinue")}</Heading><Copy>See your visits, invoices and property activity.</Copy><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('workspace')}/></Panel>:<>
 <JourneyGroup title={msg("nav.propertyActivity")} items={[{label:'My visits',onPress:()=>open('/visits' as Href)},{label:'Saved homes',onPress:()=>open('/saved-homes' as Href)},{label:'My offers',onPress:()=>open('/offers' as Href)},{label:'Buyer requirements',onPress:()=>open('/buyer-requirement' as Href)},{label:'My properties',onPress:()=>open('/(tabs)/owner' as Href)}]}/>
 <JourneyGroup title={msg("nav.transactionSupport")} items={[{label:'Uploads and corrections',onPress:()=>open('/upload-recovery' as Href)},{label:'Transaction requirements',onPress:()=>open('/deal-readiness' as Href)},{label:'My activity and verification',onPress:()=>open('/transaction-history' as Href)},{label:'Owner confirmation',onPress:()=>open('/representative-confirmation' as Href)},{label:'Keys and documents',onPress:()=>open('/custody-support' as Href)}]}/>
 <JourneyGroup title={msg("nav.financeAfter")} items={[{label:'Service invoices',onPress:()=>open('/service-invoices' as Href)},{label:'Loan eligibility',onPress:()=>open('/loan-eligibility' as Href)},{label:'Lender planning',onPress:()=>open('/lender-planning' as Href)},{label:'Loan tracker',onPress:()=>open('/loan-tracker' as Href)},{label:'Utility transfer guide',onPress:()=>open('/utility-guide' as Href)},{label:'Specialist services',onPress:()=>open('/specialist-services' as Href)}]}/>
 <JourneyGroup title={msg("nav.accountSupport")} items={[{label:'Account access and appeals',onPress:()=>open('/account-access' as Href)},{label:'My profile',onPress:()=>open('/account-profile' as Href)},{label:'Notifications',onPress:()=>open('/notifications' as Href)},{label:'Support and grievances',onPress:()=>open('/support' as Href)}]}/>
 </>}
 {!session.user?<Action label={msg("transaction.loanEligibility")} secondary onPress={()=>open('/loan-eligibility' as Href)}/>:null}
 </ScrollView>
}





