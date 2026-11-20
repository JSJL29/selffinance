import { useCallback, useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/lib/theme';
import { appCache } from '@/lib/data';
import { StaleBanner } from '@/components/StaleBanner';
import { LockScreen } from '@/components/LockScreen';
import * as LocalAuthentication from 'expo-local-authentication';
import { needsLock } from '@/lib/lock';

export default function RootLayout() {
  const t = useTheme();
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  // Verrou par empreinte, décidé une seule fois au lancement (undefined = pas encore décidé).
  const [locked, setLocked] = useState<boolean | undefined>(undefined);
  const unlock = useCallback(() => setLocked(false), []);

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

  if (session === undefined || locked === undefined) return null; // l'écran de démarrage reste affiché
  if (locked && session) return <LockScreen onUnlock={unlock} />;

  return (
    // Version web (PC) : l'app reste dans une colonne de la largeur d'un téléphone, centrée.
    <View style={Platform.OS === 'web' ? [s.webPage, { backgroundColor: t.border }] : s.flex}>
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

const s = StyleSheet.create({
  flex: { flex: 1 },
  webPage: { flex: 1, alignItems: 'center' },
  webFrame: { flex: 1, width: '100%', maxWidth: 480, overflow: 'hidden' },
});
