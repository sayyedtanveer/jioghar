import {router,Href} from 'expo-router';
import {Activity,ActivityParams,rememberActivity,consumeActivity} from './activity';
export function requestActivitySignIn(activity:Activity,params?:ActivityParams){rememberActivity(activity,params);router.push('/(tabs)/two' as Href);}
export function resumeActivity(){const next=consumeActivity();if(next)router.replace(next as Href);}
