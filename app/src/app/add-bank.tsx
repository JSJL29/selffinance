import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Aspsp, fetchAccounts, fetchAspsps, useLoad } from '@/lib/data';
import { RADIUS, TEXT, useTheme } from '@/lib/theme';
import { ErrorBox, Loading } from '@/components/ui';
import { useConnectBank } from '@/components/connect';
import { Press, Reveal } from '@/components/motion';
import { Title, TopBar } from '@/components/page';
import { showAlert } from '@/lib/dialog';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Liste des banques françaises disponibles chez Enable Banking, avec recherche. */
export default function AddBank() {
  const t = useTheme();
  const aspsps = useLoad(() => fetchAspsps('FR'), []);
  const accounts = useLoad(fetchAccounts, []);
  const [q, setQ] = useState('');
  const { busy, connect } = useConnectBank();

  const connected = useMemo(() => new Set((accounts.data ?? []).map((a) => a.bank)), [accounts.data]);
  const list = useMemo(() => {
    const all = aspsps.data ?? [];
    const n = norm(q.trim());
    return n ? all.filter((a) => norm(a.name).includes(n)) : all;
  }, [aspsps.data, q]);

  function pick(a: Aspsp) {
    const again = connected.has(a.name);
    showAlert(
      again ? `Reconnecter ${a.name} ?` : `Connecter ${a.name} ?`,
      `Tu vas te connecter sur le site de ta banque puis valider dans son app. L'accès est valable ${Math.min(a.max_days, 180)} jours.`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Continuer', onPress: () => { connect(a.name); } },
      ],
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[s.flex, { backgroundColor: t.bg }]}>
      <Reveal>
        <TopBar backLabel="Comptes" />
        <Title sub="Lecture seule · DSP2" style={{ paddingHorizontal: 20, marginTop: 14 }}>Ajouter une banque</Title>
        <Text style={[TEXT.small, { color: t.muted, paddingHorizontal: 20, marginTop: 6, lineHeight: 19 }]}>
          La connexion se fait chez ta banque, dans son app. SelfFinance ne voit jamais tes identifiants.
        </Text>
      </Reveal>

      <View style={[s.search, { backgroundColor: t.surfaceAlt, borderColor: t.border }]}>
        <Ionicons name="search" size={16} color={t.faint} />
        <TextInput
          value={q} onChangeText={setQ} placeholder="Rechercher une banque…" placeholderTextColor={t.faint}
          autoCorrect={false} autoCapitalize="none" returnKeyType="search"
          style={[TEXT.body, { flex: 1, color: t.text, paddingVertical: 0 }]}
          accessibilityLabel="Rechercher une banque"
        />
        {q.length > 0 && (
          <Text onPress={() => setQ('')} accessibilityRole="button">
            <Ionicons name="close-circle" size={17} color={t.faint} />
          </Text>
        )}
      </View>

      {aspsps.error ? <ErrorBox message={aspsps.error} onRetry={aspsps.reload} />
        : !aspsps.data ? <Loading compact />
        : (
          <FlatList
            data={list}
            keyExtractor={(a) => a.name}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 40, paddingTop: 6 }}
            ListEmptyComponent={<Text style={[TEXT.small, { color: t.faint, textAlign: 'center', padding: 30 }]}>Aucune banque ne correspond.</Text>}
            renderItem={({ item }) => (
              <Press onPress={() => pick(item)} disabled={!!busy} accessibilityLabel={`Connecter ${item.name}`}>
                {(pressed) => (
                  <View style={[s.row, { backgroundColor: pressed ? t.surfaceAlt : 'transparent', borderColor: t.hairline }]}>
                    <View style={[s.logoBox, { backgroundColor: t.scheme === 'dark' ? '#FFFFFF' : t.card, borderColor: t.hairline }]}>
                      {item.logo
                        ? <Image source={{ uri: item.logo }} style={s.logo} resizeMode="contain" />
                        : <Ionicons name="business-outline" size={17} color={t.muted} />}
                    </View>
                    <Text style={[TEXT.bodyMedium, { color: t.text, flex: 1 }]} numberOfLines={1}>{item.name}</Text>
                    {busy === item.name
                      ? <ActivityIndicator color={t.accent} />
                      : connected.has(item.name)
                        ? <Text style={[TEXT.micro, { color: t.success }]}>connectée</Text>
                        : <Ionicons name="add" size={19} color={t.accent} />}
                  </View>
                )}
              </Press>
            )}
          />
        )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 20, marginTop: 16,
    paddingHorizontal: 13, paddingVertical: 11, borderRadius: RADIUS.md, borderWidth: StyleSheet.hairlineWidth,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  logoBox: { width: 40, height: 40, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: 6 },
  logo: { width: '100%', height: '100%' },
});
