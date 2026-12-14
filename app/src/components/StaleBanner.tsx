// Pastille « Hors connexion · données de 14:32 » : l'écran montre la dernière copie faute de réseau.
// Toucher relance ; nouvel essai toutes les 10 s ; disparaît au premier succès (src/lib/stale.ts).
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { staleStore } from '@/lib/data';
import { staleLabel } from '@/lib/stale';
import { RADIUS, TEXT, useTheme } from '@/lib/theme';

const RETRY_MS = 10_000;
const TAB_BAR = 84; // au-dessus de la barre d'onglets flottante

export function StaleBanner() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const at = useSyncExternalStore(staleStore.subscribe, staleStore.oldest, staleStore.oldest);
  const [trying, setTrying] = useState(false);
  const busy = useRef(false);

  const retry = useCallback(async () => {
    if (busy.current) return; // jamais deux essais en même temps
    busy.current = true;
    setTrying(true);
    try {
      await staleStore.retryAll();
    } finally {
      busy.current = false;
      setTrying(false);
    }
  }, []);

  useEffect(() => {
    if (!at) return;
    const timer = setInterval(retry, RETRY_MS);
    return () => clearInterval(timer);
  }, [at, retry]);

  if (!at) return null;
  return (
    <View pointerEvents="box-none" style={[s.wrap, { bottom: insets.bottom + TAB_BAR }]}>
      <Pressable
        onPress={retry} disabled={trying} accessibilityRole="button"
        accessibilityLabel={`${staleLabel(at)}. Toucher pour réessayer.`}
        style={[s.pill, { backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : t.card, borderColor: t.border }]}>
        <Ionicons name="cloud-offline-outline" size={14} color={t.accent} />
        <Text style={[TEXT.smallMedium, { color: t.text }]}>{staleLabel(at)}</Text>
        {trying ? <ActivityIndicator size="small" color={t.muted} /> : <Ionicons name="refresh" size={13} color={t.accent} />}
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 9, borderRadius: RADIUS.pill,
    borderWidth: StyleSheet.hairlineWidth, elevation: 6,
    shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
  },
});
