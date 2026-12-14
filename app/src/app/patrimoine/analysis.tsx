import { useMemo } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useLoad } from '@/lib/data';
import { fetchAnalysisInputs } from '@/lib/patrimoine';
import { type Block, type Verdict, VERDICT_LABEL, analyse, perfVsIndex } from '@/lib/analysis';
import { FONT, useTheme } from '@/lib/theme';
import { money, pct } from '@/lib/format';
import { ErrorBox, Loading } from '@/components/ui';
import { BackLink } from '@/components/form';

/** Note d'un titre détenu : Acheter … Vendre, avec le détail de chaque règle. */
export default function Analysis() {
  const t = useTheme();
  const { positionId } = useLocalSearchParams<{ positionId: string }>();
  const load = useLoad(() => fetchAnalysisInputs(positionId), [positionId]);
  const result = useMemo(() => (load.data ? analyse(load.data.data, load.data.holding) : null), [load.data]);
  const sp = useMemo(() => {
    const idx = load.data?.data.sp500;
    return idx ? { symbol: idx.symbol, rows: perfVsIndex(load.data!.data.prices, idx.prices) } : null;
  }, [load.data]);

  if (load.error) return <ErrorBox message={load.error} onRetry={load.reload} />;
  if (!load.data || !result) return <Loading />;
  const { position: p, holding } = load.data;
  const tone = (v: Verdict) => (v > 0 ? t.success : v < 0 ? t.danger : t.muted);

  return (
    <SafeAreaView edges={['top']} style={[s.flex, { backgroundColor: t.bg }]}>
      <ScrollView
        contentContainerStyle={s.content}
        refreshControl={<RefreshControl refreshing={load.refreshing} onRefresh={load.refresh} tintColor={t.primary} colors={[t.primary]} />}>
        <BackLink label="Compte" fallback="/patrimoine" />
        <Text style={[s.title, { color: t.text }]} numberOfLines={2}>{p.instrument_name}</Text>
        <Text style={[s.small, { color: t.muted }]}>
          {[load.data.data.symbol, result.sector, p.last_price != null ? money(p.last_price, p.instrument_currency) : null,
            holding.weight != null ? `${pct(holding.weight).replace('+', '')} de la poche actions` : null].filter(Boolean).join(' · ')}
        </Text>

        <View style={[s.card, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[s.action, { color: tone(result.verdict) }]}>{result.action}</Text>
          <Text style={[s.small, { color: t.text }]}>
            {VERDICT_LABEL[result.verdict]}{result.score != null ? ` · score ${result.score > 0 ? '+' : ''}${result.score}` : ''}
          </Text>
          {result.plan.target != null && (
            <Text style={[s.small, { color: t.text, fontWeight: '600' }]}>
              Cible : {pct(result.plan.target).replace('+', '')} de la poche actions
              {result.plan.delta != null && ` · ${result.plan.delta >= 0 ? 'à acheter' : 'à vendre'} ${money(Math.abs(result.plan.delta))}`}
            </Text>
          )}
          <Text style={[s.small, { color: t.muted }]}>Pourquoi : {result.plan.why}</Text>
          {result.caps.map((c) => <Text key={c} style={[s.small, { color: t.muted }]}>Plafond : {c}</Text>)}
          {result.flags.map((f) => <Text key={f} style={[s.small, { color: t.danger }]}>⚠ {f}</Text>)}
        </View>

        {!!sp && sp.rows.length > 0 && (
          <View style={[s.card, { backgroundColor: t.card, borderColor: t.border }]}>
            <Text style={[s.blockTitle, { color: t.text }]}>Et si c’était le S&P 500 ?</Text>
            <Text style={[s.small, { color: t.muted }]}>Même somme placée dans le S&P 500 ({sp.symbol}, dividendes réinvestis), sur chaque période.</Text>
            {sp.rows.map((r) => {
              const diff = r.mine - r.index;
              return (
                <View key={r.label} style={s.signal}>
                  <Text style={[s.label, { color: t.text }]}>{r.label}</Text>
                  <Text style={[s.value, { color: t.text }]}>{pct(r.mine)}</Text>
                  <Text style={[s.value, { color: t.muted }]}>S&P {pct(r.index)}</Text>
                  <Text style={[s.value, { color: diff >= 0 ? t.success : t.danger, minWidth: 64 }]}>{pct(diff).replace('%', 'pts')}</Text>
                </View>
              );
            })}
          </View>
        )}

        {result.blocks.map((b) => <BlockCard key={b.key} b={b} />)}

        {result.notes.map((n) => <Text key={n} style={[s.small, { color: t.muted }]}>{n}</Text>)}
        <Text style={[s.small, { color: t.muted, marginTop: 8 }]}>
          Règles fixes tirées de la recherche (momentum, qualité, valorisation par secteur, révisions d’analystes). Le sens des
          effets est établi, les seuils ne sont que des réglages : une aide à la décision, pas un conseil financier. Le PRU et
          l’impôt n’entrent pas dans la note.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function BlockCard({ b }: { b: Block }) {
  const t = useTheme();
  const color = (n: number | null) => (n == null || n === 0 ? t.muted : n > 0 ? t.success : t.danger);
  const pts = (n: number) => (n > 0 ? `+${n}` : String(n));
  return (
    <View style={[s.card, { backgroundColor: t.card, borderColor: t.border }]}>
      <View style={s.row}>
        <Text style={[s.blockTitle, { color: t.text }]}>{b.label}</Text>
        <Text style={[s.blockPts, { color: color(b.points) }]}>
          {b.points == null ? '—' : pts(b.points)}
          <Text style={{ color: t.muted, fontWeight: '400' }}> ({pts(b.min)} à {pts(b.max)})</Text>
        </Text>
      </View>
      {!!b.note && <Text style={[s.small, { color: t.muted }]}>{b.note}</Text>}
      {b.signals.map((sg) => (
        <View key={sg.label} style={s.signal}>
          <Text style={[s.pts, { color: color(sg.points) }]}>{sg.points == null ? '·' : pts(sg.points)}</Text>
          <Text style={[s.label, { color: t.text }]}>{sg.label}</Text>
          <Text style={[s.value, { color: t.muted }]}>{sg.value}</Text>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 40, gap: 10 },
  title: { fontFamily: FONT.serif, fontSize: 30, lineHeight: 34, marginTop: 12 },
  small: { fontSize: 13 },
  card: { padding: 16, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, gap: 4 },
  action: { fontFamily: FONT.serif, fontSize: 38, lineHeight: 40 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  blockTitle: { fontSize: 15, fontWeight: '600' },
  blockPts: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  signal: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingVertical: 2 },
  pts: { width: 24, fontSize: 13, fontWeight: '700', textAlign: 'center', fontVariant: ['tabular-nums'] },
  label: { flex: 1, fontSize: 13 },
  value: { fontSize: 13, fontVariant: ['tabular-nums'], maxWidth: 140, textAlign: 'right' },
});
