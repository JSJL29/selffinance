import { useCallback, useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import type { Session } from '@supabase/supabase-js';
import * as LocalAuthentication from 'expo-local-authentication';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/lib/theme';
import { appCache } from '@/lib/data';
import { StaleBanner } from '@/components/StaleBanner';
import { LockScreen } from '@/components/LockScreen';
import { InkBackdrop } from '@/components/surface';
import { needsLock } from '@/lib/lock';

// L'écran de démarrage reste affiché tant que les polices et la session ne sont pas prêtes :
// pas de flash de texte en police système.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const t = useTheme();
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  // Verrou par empreinte, décidé une seule fois au lancement (undefined = pas encore décidé).
  const [locked, setLocked] = useState<boolean | undefined>(undefined);
  const unlock = useCallback(() => setLocked(false), []);
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular: require('../../assets/fonts/Inter-Regular.ttf'),
    Inter_500Medium: require('../../assets/fonts/Inter-Medium.ttf'),
    Inter_600SemiBold: require('../../assets/fonts/Inter-SemiBold.ttf'),
    InstrumentSerif_400Regular: require('../../assets/fonts/InstrumentSerif-Regular.ttf'),
    InstrumentSerif_400Italic: require('../../assets/fonts/InstrumentSerif-Italic.ttf'),
  });

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const hadSession = !!data.session;
      const web = Platform.OS === 'web';
      let level: number | null = null;
      if (hadSession && !web) {
        try { level = await LocalAuthentication.getEnrolledLevelAsync(); } catch { level = null; }
      }
      setLocked(needsLock({ web, hadSession, level }));
      setSession(data.session);
    });
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'SIGNED_OUT') { appCache.clear(); setLocked(false); } // les copies des données ne survivent pas à la déconnexion
      setSession(s);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const ready = (fontsLoaded || !!fontError) && session !== undefined && locked !== undefined;
  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => undefined); }, [ready]);

  if (!ready) return null;
  if (locked && session) return <LockScreen onUnlock={unlock} />;

  return (
    // Version web (PC) : l'app reste dans une colonne de la largeur d'un téléphone, centrée.
    <View style={Platform.OS === 'web' ? [s.webPage, { backgroundColor: t.sunken }] : s.flex}>
      <View style={Platform.OS === 'web' ? [s.webFrame, { backgroundColor: t.bg }] : s.flex}>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }}>
          <Stack.Protected guard={!!session}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="account/[id]" />
            <Stack.Screen name="settings" />
            <Stack.Screen name="add-bank" />
            <Stack.Screen name="bank-connected" />
            <Stack.Screen name="patrimoine/account/[id]" />
            <Stack.Screen name="patrimoine/account-edit" />
            <Stack.Screen name="patrimoine/position-edit" />
            <Stack.Screen name="patrimoine/sell" />
            <Stack.Screen name="patrimoine/analysis" />
            <Stack.Screen name="patrimoine/analyses" />
            <Stack.Screen name="patrimoine/dividend" />
            <Stack.Screen name="patrimoine/tax" />
          </Stack.Protected>
          <Stack.Protected guard={!session}>
            <Stack.Screen name="login" />
          </Stack.Protected>
        </Stack>
        {session && <StaleBanner />}
      </View>
    </View>
  );
}

/** Filet de sécurité : une erreur d'écran affiche un message clair au lieu d'un écran vide. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <InkBackdrop>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 10 }}>
        <Text style={{ fontFamily: 'InstrumentSerif_400Regular', fontSize: 30, color: '#F8F5EF', textAlign: 'center' }}>
          Quelque chose a cassé
        </Text>
        <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20, color: 'rgba(248,245,239,0.6)', textAlign: 'center' }}>
          {error.message || 'Erreur inattendue.'}
        </Text>
        <Text
          onPress={() => { retry(); }}
          accessibilityRole="button"
          style={{ fontFamily: 'Inter_600SemiBold', fontSize: 15, color: '#E7C99B', paddingVertical: 14 }}
        >
          Réessayer
        </Text>
      </View>
    </InkBackdrop>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  webPage: { flex: 1, alignItems: 'center' },
  webFrame: {
    flex: 1, width: '100%', maxWidth: 480, overflow: 'hidden',
    borderLeftWidth: StyleSheet.hairlineWidth, borderRightWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(128,128,128,0.18)',
  },
});
