import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/lib/theme';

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
  const t = useTheme();
  const [busy, setBusy] = useState(true); // la demande part dès l'ouverture
  const [error, setError] = useState<string | null>(null);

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

  return (
    <SafeAreaView style={[s.flex, s.center, { backgroundColor: t.bg }]}>
      <View style={s.box}>
        <Ionicons name="lock-closed" size={40} color={t.primary} />
        <Text style={[s.title, { color: t.text }]}>SelfFinance verrouillé</Text>
        <Text style={[s.sub, { color: t.muted }]}>Pose ton doigt ou saisis le code du téléphone.</Text>
        {error && <Text style={{ color: t.danger }}>{error}</Text>}
        <Pressable onPress={unlock} disabled={busy}
          style={[s.button, { backgroundColor: t.primary, opacity: busy ? 0.5 : 1 }]}>
          <Ionicons name="finger-print" size={20} color={t.primaryText} />
          <Text style={[s.buttonText, { color: t.primaryText }]}>Déverrouiller</Text>
        </Pressable>
        <Text onPress={() => supabase.auth.signOut()} style={[s.signOut, { color: t.muted }]}>Se déconnecter</Text>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  center: { justifyContent: 'center' },
  box: { alignItems: 'center', paddingHorizontal: 24, gap: 12 },
  title: { fontSize: 22, fontWeight: '700', marginTop: 8 },
  sub: { fontSize: 15, textAlign: 'center', marginBottom: 12 },
  button: { flexDirection: 'row', gap: 8, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 28, alignItems: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600' },
  signOut: { padding: 16, fontSize: 13 },
});
