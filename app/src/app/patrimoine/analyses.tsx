import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useLoad } from '@/lib/data';
import { fetchAnalysableHoldings, fetchAnalysisInputs } from '@/lib/patrimoine';
import { type Action, type PerfRow, type Verdict, analyse, perfVsIndex } from '@/lib/analysis';
import { useTheme } from '@/lib/theme';
import { money, pct } from '@/lib/format';
import { ErrorBox, Loading } from '@/components/ui';
import { BackLink } from '@/components/form';

type Row = { action: Action; verdict: Verdict; score: number | null; year: PerfRow | null } | { error: string };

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
        }, (e) => ({ error: e instanceof Error ? e.message : String(e) }));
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
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => { setRows({}); setRun((n) => n + 1); }} tintColor={t.primary} colors={[t.primary]} />}>
        <BackLink label="Patrimoine" fallback="/patrimoine" />
        <Text style={[s.title, { color: t.text }]}>Analyse des titres</Text>
        <Text style={[s.small, { color: t.muted }]}>
          {done < list.data.length ? `Analyse en cours… ${done}/${list.data.length}` : `${list.data.length} titres, tous comptes confondus`}
          {' · '}performance sur 1 an face au S&P 500 (dividendes réinvestis)
        </Text>
        {list.data.map((h) => {
          const r = rows[h.positionId];
          return (
            <Pressable
              key={h.positionId}
              onPress={() => router.push({ pathname: '/patrimoine/analysis', params: { positionId: h.positionId } })}
              style={({ pressed }) => [s.row, { backgroundColor: pressed ? t.border : t.card, borderColor: t.border }]}>
              <View style={s.grow}>
                <Text style={[s.name, { color: t.text }]} numberOfLines={1}>{h.name}</Text>
                <Text style={[s.small, { color: t.muted }]} numberOfLines={1}>
                  {money(h.value)}
                  {r && 'year' in r && r.year ? ` · 1 an ${pct(r.year.mine)} (S&P ${pct(r.year.index)})` : ''}
                </Text>
                {r && 'error' in r && <Text style={[s.tiny, { color: t.danger }]} numberOfLines={2}>{r.error}</Text>}
              </View>
              {!r ? <ActivityIndicator size="small" color={t.primary} />
                : 'action' in r ? (
                  <View style={s.right}>
                    <Text style={[s.action, { color: tone(r.verdict) }]}>{r.action}</Text>
                    {r.score != null && <Text style={[s.tiny, { color: t.muted }]}>score {r.score > 0 ? '+' : ''}{r.score}</Text>}
                    {r.year && (
                      <Text style={[s.tiny, { color: r.year.mine >= r.year.index ? t.success : t.danger }]}>
                        {pct(r.year.mine - r.year.index).replace('%', 'pts')} vs S&P
                      </Text>
                    )}
                  </View>
                ) : null}
            </Pressable>
          );
        })}
        <Text style={[s.small, { color: t.muted, marginTop: 8 }]}>
          Aide à la décision, pas un conseil financier. Toucher un titre pour le détail des règles.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 40, gap: 8 },
  title: { fontSize: 26, fontWeight: '700', marginTop: 8 },
  small: { fontSize: 13 },
  tiny: { fontSize: 11, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth },
  grow: { flex: 1, minWidth: 0 },
  name: { fontSize: 15, fontWeight: '600' },
  right: { alignItems: 'flex-end' },
  action: { fontSize: 15, fontWeight: '700' },
});
