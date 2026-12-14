import { useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLoad } from '@/lib/data';
import { fetchAnalysableHoldings, fetchAnalysisInputs } from '@/lib/patrimoine';
import { type Action, type PerfRow, type Verdict, analyse, perfVsIndex } from '@/lib/analysis';
import { RADIUS, TEXT, useTheme } from '@/lib/theme';
import { money, pct } from '@/lib/format';
import { ErrorBox, Loading } from '@/components/ui';
import { Card, Divider, withAlpha } from '@/components/surface';
import { Press, Reveal } from '@/components/motion';
import { Title, TopBar } from '@/components/page';

type Row = { action: Action; verdict: Verdict; score: number | null; year: PerfRow | null } | { error: string };

/** Erreur lisible : Supabase renvoie parfois un objet { message } plutôt qu'une Error. */
const message = (e: unknown) =>
  (e instanceof Error ? e.message : (e as { message?: string })?.message ?? String(e));

/** Tous les titres détenus, tous comptes confondus, avec leur note et leur performance face au S&P 500. */
export default function Analyses() {
  const t = useTheme();
  const list = useLoad(fetchAnalysableHoldings, []);
  const [rows, setRows] = useState<Record<string, Row>>({});
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!list.data) return;
    let cancelled = false;
    const queue = [...list.data];
    // 3 titres à la fois : chaque analyse fait ~5 appels Yahoo, qui limite les rafales.
    const worker = async () => {
      for (let h = queue.shift(); h && !cancelled; h = queue.shift()) {
        const id = h.positionId;
        const row: Row = await fetchAnalysisInputs(id).then(({ data, holding }) => {
          const r = analyse(data, holding);
          const year = data.sp500 ? perfVsIndex(data.prices, data.sp500.prices).find((p) => p.label === '1 an') ?? null : null;
          return { action: r.action, verdict: r.verdict, score: r.score, year };
        }, (e) => ({ error: message(e) }));
        if (!cancelled) setRows((prev) => ({ ...prev, [id]: row }));
      }
    };
    void Promise.all([worker(), worker(), worker()]);
    return () => { cancelled = true; };
  }, [list.data, run]);

  if (list.error) return <ErrorBox message={list.error} onRetry={list.reload} />;
  if (!list.data) return <Loading />;
  const tone = (v: Verdict) => (v > 0 ? t.success : v < 0 ? t.danger : t.muted);
  const done = Object.keys(rows).length;

  return (
    <SafeAreaView edges={['top']} style={[s.flex, { backgroundColor: t.bg }]}>
      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => { setRows({}); setRun((n) => n + 1); }} tintColor={t.accent} colors={[t.accent]} progressBackgroundColor={t.card} />}>
        <Reveal>
          <TopBar backLabel="Patrimoine" fallback="/patrimoine" />
          <Title sub="Notes et tendances" style={{ paddingHorizontal: 20, marginTop: 14 }}>Analyse des titres</Title>
          <Text style={[TEXT.small, { color: t.muted, paddingHorizontal: 20, marginTop: 6, marginBottom: 16 }]}>
            {done < list.data.length ? `Analyse en cours… ${done}/${list.data.length}` : `${list.data.length} titre${list.data.length > 1 ? 's' : ''}, tous comptes confondus`}
            {' · '}performance sur 1 an face au S&P 500
          </Text>
        </Reveal>

        {list.data.length > 0 && (
          <View style={{ paddingHorizontal: 20 }}>
            <Card>
              {list.data.map((h, i) => {
                const r = rows[h.positionId];
                return (
                  <View key={h.positionId}>
                    {i > 0 && <Divider inset={14} />}
                    <Press onPress={() => router.push({ pathname: '/patrimoine/analysis', params: { positionId: h.positionId } })}>
                      {(pressed) => (
                        <View style={[s.row, { backgroundColor: pressed ? t.surfaceAlt : 'transparent' }]}>
                          <View style={s.grow}>
                            <Text style={[TEXT.bodyMedium, { color: t.text }]} numberOfLines={1}>{h.name}</Text>
                            <Text style={[TEXT.small, { color: t.muted, marginTop: 1 }]} numberOfLines={1}>
                              {money(h.value)}
                              {r && 'year' in r && r.year ? ` · 1 an ${pct(r.year.mine)} (S&P ${pct(r.year.index)})` : ''}
                            </Text>
                            {r && 'error' in r && <Text style={[TEXT.micro, { color: t.danger, marginTop: 2 }]} numberOfLines={2}>{r.error}</Text>}
                          </View>
                          {!r ? <ActivityIndicator size="small" color={t.accent} />
                            : 'action' in r ? (
                              <View style={{ alignItems: 'flex-end' }}>
                                <View style={[s.pill, { backgroundColor: withAlpha(tone(r.verdict), 0.14) }]}>
                                  <Text style={[TEXT.micro, { color: tone(r.verdict), fontFamily: TEXT.smallMedium.fontFamily }]}>{r.action}</Text>
                                </View>
                                {r.score != null && (
                                  <Text style={[TEXT.micro, { color: t.faint, marginTop: 3 }]}>score {r.score > 0 ? '+' : ''}{r.score}</Text>
                                )}
                                {r.year && (
                                  <Text style={[TEXT.micro, { color: r.year.mine >= r.year.index ? t.success : t.danger, marginTop: 1 }]}>
                                    {pct(r.year.mine - r.year.index).replace('%', ' pts')} vs S&P
                                  </Text>
                                )}
                              </View>
                            ) : <Ionicons name="chevron-forward" size={16} color={t.faint} />}
                        </View>
                      )}
                    </Press>
                  </View>
                );
              })}
            </Card>
          </View>
        )}
        <Text style={[TEXT.micro, { color: t.faint, paddingHorizontal: 24, marginTop: 18, lineHeight: 16 }]}>
          Aide à la décision, pas un conseil financier. Toucher un titre pour le détail des règles.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: 40 },
  grow: { flex: 1, minWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12 },
  pill: { borderRadius: RADIUS.pill, paddingHorizontal: 9, paddingVertical: 3 },
});
