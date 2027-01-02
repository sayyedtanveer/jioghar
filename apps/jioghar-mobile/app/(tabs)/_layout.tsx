import {useI18n} from '../../src/shared/ui/locale';
import {LanguageSelector} from '../../src/shared/ui/LanguageSelector';
import { SymbolView } from 'expo-symbols';
import { Tabs } from 'expo-router';
import { JioGharColors as C, JioGharTypography as T, JioGharTouchTarget as touch } from '../../src/shared/ui/tokens';

export default function TabLayout(){
 const {t}=useI18n();
 return <Tabs screenOptions={{headerRight:()=> <LanguageSelector/>,tabBarActiveTintColor:C.primary,tabBarInactiveTintColor:C.inkSecondary,tabBarStyle:{backgroundColor:C.surface,borderTopColor:C.border,paddingTop:5},tabBarItemStyle:{minHeight:touch,borderRadius:10,marginHorizontal:2,marginVertical:2},tabBarActiveBackgroundColor:C.surface,tabBarLabelStyle:{fontSize:T.caption,fontWeight:'600'},tabBarAllowFontScaling:true,headerStyle:{backgroundColor:C.surface},headerShadowVisible:false,headerTintColor:C.inkPrimary,headerTitleStyle:{fontWeight:'700'}}}>
 <Tabs.Screen name="index" options={{title:t('nav.home'),headerTitle:'JioGhar',tabBarIcon:({color})=><SymbolView size={24} tintColor={color} name={{ios:'magnifyingglass',android:'search',web:'search'}}/>}}/>
 <Tabs.Screen name="saved" options={{title:t('nav.saved'),tabBarIcon:({color})=><SymbolView size={24} tintColor={color} name={{ios:'heart',android:'favorite',web:'favorite'}}/>}}/>
 <Tabs.Screen name="workspace" options={{title:t('nav.deals'),tabBarIcon:({color})=><SymbolView size={24} tintColor={color} name={{ios:'folder',android:'folder',web:'folder'}}/>}}/>
 <Tabs.Screen name="owner" options={{href:null,title:t('nav.myHomes'),tabBarIcon:({color})=><SymbolView size={24} tintColor={color} name={{ios:'house',android:'home',web:'home'}}/>}}/>
 <Tabs.Screen name="two" options={{title:t('nav.account'),tabBarIcon:({color})=><SymbolView size={24} tintColor={color} name={{ios:'person.crop.circle',android:'person',web:'person'}}/>}}/>
 </Tabs>
}


