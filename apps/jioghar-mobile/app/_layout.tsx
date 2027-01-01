import {observeAccountLocale,loadLocalizedCatalogue} from '../src/shared/ui/account-language';
import {useI18n} from '../src/shared/ui/locale';
import {LanguageSelector} from '../src/shared/ui/LanguageSelector';
import {restoreLocale} from '../src/shared/ui/locale';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';
import { restoreMobileSession, useMobileSession } from '../src/shared/auth/mobileAuth';
import { OfflineBanner } from '../src/shared/ui/OfflineBanner';
import { JioGharColors as C } from '../src/shared/ui/tokens';

import { useColorScheme } from '@/components/useColorScheme';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  anchor: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  useEffect(() => { void restoreLocale(); void restoreMobileSession(); }, []);
  const colorScheme = useColorScheme();
  const navigationTheme = colorScheme === 'dark' ? {...DarkTheme, colors:{...DarkTheme.colors,primary:C.primary}} : {...DefaultTheme,colors:{...DefaultTheme.colors,primary:C.primary,background:C.canvas,card:C.surface,text:C.inkPrimary,border:C.border}};
  const [queryClient] = useState(() => new QueryClient());
  const session = useMobileSession();
  const {locale,choiceRevision}=useI18n();
  useEffect(()=>loadLocalizedCatalogue(locale),[locale]);
  useEffect(()=>{observeAccountLocale(session.status==='authenticated'?session.user?.userId??null:null,choiceRevision,locale);},[session.status,session.user?.userId,choiceRevision,locale]);
  useEffect(() => { queryClient.removeQueries({ predicate: query => String(query.queryKey[0]).startsWith("private-") && query.queryKey[1] !== session.user?.userId }); }, [queryClient, session.user?.userId]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={navigationTheme}>
        <OfflineBanner />
        <Stack screenOptions={{headerRight:()=> <LanguageSelector/>,headerShadowVisible:false,headerTitleStyle:{fontWeight:'700'},headerStyle:{backgroundColor:navigationTheme.colors.card},headerTintColor:navigationTheme.colors.text,contentStyle:{backgroundColor:navigationTheme.colors.background}}}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        </Stack>
      </ThemeProvider>
    </QueryClientProvider>
  );
}


