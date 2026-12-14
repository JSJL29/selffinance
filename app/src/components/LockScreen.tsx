import { useCallback, useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import { supabase } from '@/lib/supabase';
import { GOLD, TEXT } from '@/lib/theme';
import { GradientSurface, InkBackdrop } from '@/components/surface';
import { PressScale, Reveal, useReduceMotion } from '@/components/motion';

type Outcome = 'ok' | 'cancel' | 'fail' | 'error';

async function ask(): Promise<Outcome> {
  try {
    const r = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Déverrouiller SelfFinance',
      cancelLabel: 'Annuler',
      disableDeviceFallback: false, // le code du téléphone reste possible
    });
    if (r.success) return 'ok';
    return r.error === 'user_cancel' || r.error === 'system_cancel' || r.error === 'app_cancel' ? 'cancel' : 'fail';
  } catch {
    return 'error';
  }
}

/** Écran affiché au lancement tant que l'empreinte (ou le code du téléphone) n'a pas été donnée. */
export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [busy, setBusy] = useState(true); // la demande part dès l'ouverture
  const [error, setError] = useState<string | null>(null);
  const reduce = useReduceMotion();
  const [pulse] = useState(() => new Animated.Value(0));

  const apply = useCallback((r: Outcome) => {
    if (r === 'ok') return onUnlock();
    if (r === 'fail') setError('Empreinte non reconnue. Réessaie.');
    if (r === 'error') setError('Vérification impossible. Réessaie.');
    setBusy(false);
  }, [onUnlock]);

  function unlock() {
    setBusy(true);
    setError(null);
    ask().then(apply);
  }

  // La demande s'ouvre d'elle-même au lancement.
  useEffect(() => { ask().then(apply); }, [apply]);

  // Halo qui respire autour de l'empreinte.
  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [pulse, reduce]);

  return (
    <InkBackdrop>
      <SafeAreaView style={[s.flex, s.center]}>
        <Reveal>
          <View style={s.ringWrap}>
            <Animated.View style={[s.halo, {
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.3] }),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.06] }) }],
            }]} />
            <View style={s.ring}>
              <Ionicons name="finger-print" size={44} color="#F4E1BC" />
            </View>
          </View>
        </Reveal>
        <Reveal delay={90}>
          <Text style={[TEXT.h1, { color: '#F8F5EF', marginTop: 26, textAlign: 'center' }]}>SelfFinance</Text>
          <Text style={[TEXT.body, { color: 'rgba(248,245,239,0.58)', textAlign: 'center', marginTop: 6, maxWidth: 280 }]}>
            {busy ? 'Vérification en cours…' : 'Verrouillé. Pose ton doigt ou saisis le code du téléphone.'}
          </Text>
        </Reveal>
        {!!error && (
          <Reveal delay={120}>
            <Text style={[TEXT.small, { color: '#FF8A94', textAlign: 'center', marginTop: 12 }]}>{error}</Text>
          </Reveal>
        )}
        <Reveal delay={160} style={{ marginTop: 28, alignSelf: 'stretch', paddingHorizontal: 40 }}>
          <PressScale onPress={unlock} disabled={busy}>
            <GradientSurface colors={GOLD} radius={16} style={{ opacity: busy ? 0.55 : 1 }}>
              <View style={s.button}>
                <Ionicons name="finger-print" size={18} color="#20180C" />
                <Text style={[TEXT.bodyMedium, { color: '#20180C', fontSize: 16 }]}>Déverrouiller</Text>
              </View>
            </GradientSurface>
          </PressScale>
        </Reveal>
        <Reveal delay={220}>
          <Pressable onPress={() => supabase.auth.signOut()} style={{ padding: 18 }} accessibilityRole="button">
            <Text style={[TEXT.small, { color: 'rgba(248,245,239,0.42)', textAlign: 'center' }]}>Se déconnecter</Text>
          </Pressable>
        </Reveal>
      </SafeAreaView>
    </InkBackdrop>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  ringWrap: { width: 150, height: 150, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  halo: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: '#E7C99B' },
  ring: {
    width: 104, height: 104, borderRadius: 52, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(244,225,188,0.45)', backgroundColor: 'rgba(244,225,188,0.08)',
  },
  button: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
});
