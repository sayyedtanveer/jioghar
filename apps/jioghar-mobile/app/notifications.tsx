import {useI18n} from '../src/shared/ui/locale';
import {requestActivitySignIn} from '../src/shared/auth/activityNavigation';
import React,{useState} from 'react';
import {FlatList,Text,View} from 'react-native';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {Stack,router,Href} from 'expo-router';
import {jiogharMobileApi} from '../src/shared/api/jiogharApi';
import {useMobileSession} from '../src/shared/auth/mobileAuth';
import {Action,baseStyles as s,Copy,Failure,Heading,ist,Loading,Panel} from '../src/shared/ui/components';
export default function NotificationsScreen(){
 const {t:uiText}=useI18n();

 const session=useMobileSession();const client=useQueryClient();const userId=session.user?.userId;
 const key=['private-notifications',userId] as const;
 const query=useQuery({queryKey:key,queryFn:jiogharMobileApi.notifications,enabled:!!userId,retry:false,gcTime:0});
 const [unread,setUnread]=useState(false);
 const mark=useMutation({mutationFn:jiogharMobileApi.markNotificationRead,onSuccess:()=>{void client.invalidateQueries({queryKey:key});}});
 if(!userId)return <View style={s.content}><Stack.Screen options={{title:uiText("nav.notifications")}}/><Panel><Heading>Sign in to view notifications</Heading><Action label={uiText("nav.signIn")} onPress={()=>requestActivitySignIn('notifications')}/></Panel></View>;
 return <><Stack.Screen options={{title:uiText("nav.notifications")}}/><FlatList style={s.scroll} contentContainerStyle={s.content}
 data={query.isError?[]:(query.data??[]).filter(n=>!unread||!n.isRead)} keyExtractor={item=>item.id}
 refreshing={query.isFetching&&!query.isPending} onRefresh={()=>void query.refetch()}
 ListHeaderComponent={<View style={{gap:12}}><Text style={s.title}>Your updates</Text><Action label="Communication preferences" secondary onPress={()=>router.push('/account-settings' as Href)}/><View style={s.row}><Action label="All" secondary={unread} onPress={()=>setUnread(false)}/><Action label="Unread" secondary={!unread} onPress={()=>setUnread(true)}/></View>{mark.isError?<Text style={s.error} accessibilityRole="alert">Update could not be confirmed. Try again.</Text>:null}</View>}
 ListEmptyComponent={query.isPending?<Loading/>:query.isError?<Failure message="Notifications could not be loaded." retry={()=>void query.refetch()}/>:<Panel><Copy>{unread?'No unread updates.':'No notifications returned for your account.'}</Copy></Panel>}
 renderItem={({item})=><Panel><Heading>{item.title}</Heading>{!item.isRead?<Text style={s.status}>Unread</Text>:null}<Copy>{item.body}</Copy><Copy>{ist(item.createdAt)}</Copy>{item.deepLinkRoute?<><Copy>This update's related destination is not supported by this version. Open your workspace to locate the relevant activity.</Copy><Action label="Open workspace" secondary onPress={()=>router.push('/(tabs)/workspace' as Href)}/></>:null}{!item.isRead?<Action label={mark.isPending&&mark.variables===item.id?'Updating…':'Mark as read'} secondary disabled={mark.isPending} onPress={()=>mark.mutate(item.id)}/>:null}</Panel>}/></>;
}

