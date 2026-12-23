import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useLoad } from '@/lib/data';
import { type Pocket, type Rated, fetchPocket, fetchRated, forgetRatings, planPocket } from '@/lib/patrimoine';
import { VERDICT_LABEL } from '@/lib/analysis';
import { type Decision, share } from '@/lib/decision';
import type { Line, Order, Plan } from '@/lib/plan';
import { RADIUS, TEXT, amountColor, useTheme } from '@/lib/theme';
import { euros, pct } from '@/lib/format';
import { Empty, ErrorBox, Loading } from '@/components/ui';
import { Card, Divider, HeroCard, Section, withAlpha } from '@/components/surface';
import { Press, Reveal } from '@/components/motion';
import { Title, TopBar } from '@/components/page';

type Row = Rated | { error: string };

/** Erreur lisible : Supabase renvoie parfois un objet { message } plutôt qu'une Error. */
const message = (e: unknown) =>
  (e instanceof Error ? e.message : (e as { message?: string })?.message ?? String(e));

/** Que faire de tes titres : les ordres à passer, dans l'ordre, puis tout ce qu'il ne faut pas toucher. */
export default function Analyses() {
  const t = useTheme();
  const load = useLoad(fetchPocket, []);
  const pocket = load.data;
  const [rows, setRows] = useState<Record<string, Row>>({});
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!pocket) return;
    let cancelled = false;
    const queue = [...pocket.lines];
    // 3 titres à la fois : chaque analyse fait ~5 appels Yahoo, qui limite les rafales.
    const worker = async () => {
      for (let l = queue.shift(); l && !cancelled; l = queue.shift()) {
        const { key } = l;
        const row: Row = await fetchRated(l).catch((e) => ({ error: message(e) }));
        if (!cancelled) setRows((prev) => ({ ...prev, [key]: row }));
      }
    };
    void Promise.all([worker(), worker(), worker()]);
    return () => { cancelled = true; };
  }, [pocket, run]);

  const { decisions, plan } = useMemo(() => {
    const ratings = new Map(Object.entries(rows).flatMap(([key, r]) => ('rating' in r ? [[key, r.rating] as const] : [])));
    return pocket ? planPocket(pocket, ratings) : { decisions: new Map<string, Decision>(), plan: null };
  }, [pocket, rows]);

  if (load.error) return <ErrorBox message={load.error} onRetry={load.reload} />;
  if (!pocket || !plan) return <Loading />;
  const done = pocket.lines.filter((l) => rows[l.key]).length;
  // `run` relance les notes même si la poche ne se recharge pas (hors connexion) : jamais bloqué sur « en cours ».
  const refresh = () => { forgetRatings(); setRows({}); setRun((n) => n + 1); void load.refresh(); };

  // Les ordres dépendent les uns des autres (même argent) : on ne les montre qu'une fois toutes les lignes notées.
  const ready = done === pocket.lines.length;
  const byKey = new Map(pocket.lines.map((l) => [l.key, l]));
  const ordered = [...plan.orders].map(([key, order]) => ({ line: byKey.get(key)!, order }));
  const sections: [string, Line[]][] = ready ? [
    ['À faire', ordered.filter((x) => x.order.amount > 0).map((x) => x.line)],
    ['Quand tu auras des liquidités', ordered.filter((x) => x.order.amount === 0).map((x) => x.line)],
    ['À garder', pocket.lines.filter((l) => decisions.has(l.key) && !plan.orders.has(l.key))],
    ['Sans note', pocket.lines.filter((l) => !decisions.has(l.key))],
  ] : [['Tes lignes', pocket.lines]];

  return (
    <SafeAreaView edges={['top']} style={[s.flex, { backgroundColor: t.bg }]}>
      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={load.refreshing} onRefresh={refresh} tintColor={t.accent} colors={[t.accent]} progressBackgroundColor={t.card} />}>
        <Reveal>
          <TopBar backLabel="Patrimoine" fallback="/patrimoine" />
          <Title sub="Acheter, alléger, vendre" style={{ paddingHorizontal: 20, marginTop: 14, marginBottom: 16 }}>Analyse des titres</Title>
        </Reveal>

        {pocket.lines.length === 0 ? <Empty text="Ajoute des actions, des ETF ou des fonds à tes comptes pour savoir quoi en faire." icon="analytics-outline" /> : (
          <>
            <Reveal delay={60}>
              {ready ? <PlanHero plan={plan} rated={decisions.size} failed={pocket.lines.length - decisions.size} /> : <Progress done={done} total={pocket.lines.length} />}
            </Reveal>
            {sections.map(([label, lines]) => lines.length > 0 && (
              <View key={label}>
                <Section label={label} />
                <LineCard lines={lines} pocket={pocket} rows={rows} decisions={decisions} plan={ready ? plan : null} />
              </View>
            ))}
            <Text style={[TEXT.micro, { color: t.faint, paddingHorizontal: 24, marginTop: 18, lineHeight: 16 }]}>
              Les pourcentages sont la part de chaque ligne dans le total de cette liste, liquidités des comptes comprises. Aide à la
              décision, pas un conseil financier : touche un titre pour voir d’où vient la note.
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Progress({ done, total }: { done: number; total: number }) {
  const t = useTheme();
  return (
    <HeroCard style={s.hero} padding={22}>
      <Text style={[TEXT.label, { color: t.heroMuted }]}>Ton plan</Text>
      <Text style={[TEXT.displaySmall, { color: t.heroText, marginTop: 6 }]}>Analyse en cours…</Text>
      <Text style={[TEXT.small, { color: t.heroMuted, marginTop: 4, marginBottom: 14 }]}>{done} titre{done > 1 ? 's' : ''} sur {total}</Text>
      <View style={[s.track, { backgroundColor: withAlpha(t.heroText, 0.14) }]}>
        <View style={{ height: 6, borderRadius: 3, width: `${(done / total) * 100}%`, backgroundColor: t.heroLine }} />
      </View>
    </HeroCard>
  );
}

/** Le plan en une phrase et trois chiffres. Une panne ne doit pas se lire « Rien à faire » : `rated`, `failed` le disent. */
function PlanHero({ plan, rated, failed }: { plan: Plan; rated: number; failed: number }) {
  const t = useTheme();
  const n = [...plan.orders.values()].filter((o) => o.amount > 0).length;
  const text = rated === 0 ? 'Aucun titre n’a pu être noté. Tire vers le bas pour réessayer.'
    : plan.sell > 0 && plan.buy > 0 ? 'Vends d’abord : l’argent dégagé paie les achats du même compte.'
      : n > 0 ? 'Dans l’ordre de la liste, du plus utile au moins utile.'
        : plan.missing > 0 ? 'Des lignes méritent de grossir, mais il n’y a pas assez de liquidités sur leurs comptes.'
          : 'Chaque ligne est à sa taille. Reviens voir dans une semaine.';
  return (
    <HeroCard style={s.hero} padding={22}>
      <Text style={[TEXT.label, { color: t.heroMuted }]}>Ton plan</Text>
      <Text style={[TEXT.displaySmall, { color: t.heroText, marginTop: 6 }]}>
        {rated === 0 ? 'Pas de note' : n > 0 ? `${n} ordre${n > 1 ? 's' : ''} à passer` : 'Rien à faire'}
      </Text>
      <Text style={[TEXT.small, { color: t.heroMuted, marginTop: 4 }]}>{text}</Text>
      {n > 0 && (
        <View style={s.stats}>
          {plan.sell > 0 && <Stat label="À vendre" value={euros(plan.sell)} />}
          {plan.buy > 0 && <Stat label="À acheter" value={euros(plan.buy)} />}
          <Stat label="Liquidités après" value={euros(plan.cashAfter)} />
        </View>
      )}
      {plan.yearGain != null && (
        <Text style={[TEXT.small, { color: t.heroMuted, marginTop: 14 }]}>
          {plan.tax >= 5
            ? `Sur ces liquidités, garde environ ${euros(plan.tax)} pour l’impôt : tes plus-values de l’année sur CTO atteindraient ${euros(plan.yearGain)}.`
            : `Ces ventes n’ajoutent ${plan.tax > 0 ? 'presque ' : ''}pas d’impôt : ton résultat de l’année sur CTO serait d’environ ${euros(plan.yearGain, { sign: true })}.`}
        </Text>
      )}
      {rated > 0 && failed > 0 && (
        <Text style={[TEXT.small, { color: t.heroMuted, marginTop: 6 }]}>{failed} titre{failed > 1 ? 's' : ''} sans note, laissé{failed > 1 ? 's' : ''} de côté.</Text>
      )}
    </HeroCard>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 2 }}>
      <Text style={[TEXT.micro, { color: t.heroMuted, fontSize: 10.5 }]}>{label}</Text>
      <Text style={[TEXT.amountSmall, { color: t.heroText }]}>{value}</Text>
    </View>
  );
}

function LineCard({ lines, pocket, rows, decisions, plan }: {
  lines: Line[]; pocket: Pocket; rows: Record<string, Row>; decisions: Map<string, Decision>; plan: Plan | null;
}) {
  return (
    <View style={{ paddingHorizontal: 20 }}>
      <Card>
        {lines.map((l, i) => (
          <View key={l.key}>
            {i > 0 && <Divider inset={14} />}
            <LineRow line={l} pocket={pocket} row={rows[l.key]} decision={decisions.get(l.key)} order={plan?.orders.get(l.key)} />
          </View>
        ))}
      </Card>
    </View>
  );
}

function LineRow({ line, pocket, row, decision, order }: {
  line: Line; pocket: Pocket; row: Row | undefined; decision: Decision | undefined; order: Order | undefined;
}) {
  const t = useTheme();
  const rated = row && 'rating' in row ? row : null;
  const year = rated?.perf.find((p) => p.label === '1 an');
  const names = [...new Set((order?.parts.length ? order.parts : line.lots).map((p) => p.account))]
    .map((id) => pocket.accounts.find((a) => a.id === id)?.name).filter(Boolean).join(' + ');
  const tone = amountColor(t, decision?.delta);
  return (
    <Press onPress={() => router.push({ pathname: '/patrimoine/analysis', params: { positionId: line.lots[0].positionId } })}>
      {(pressed) => (
        <View style={[s.row, { backgroundColor: pressed ? t.surfaceAlt : 'transparent' }]}>
          <View style={s.grow}>
            <Text style={[TEXT.bodyMedium, { color: t.text }]} numberOfLines={1}>{line.name}</Text>
            <Text style={[TEXT.small, { color: t.muted, marginTop: 1 }]} numberOfLines={1}>
              {[line.value == null ? 'cours manquant' : euros(line.value), decision?.weight != null && share(decision.weight), names].filter(Boolean).join(' · ')}
            </Text>
            {rated && <Text style={[TEXT.small, { color: t.text, marginTop: 4 }]} numberOfLines={2}>{rated.rating.headline}</Text>}
            {rated && rated.rating.missing.length > 0 && (
              <Text style={[TEXT.micro, { color: t.warning, marginTop: 2 }]} numberOfLines={1}>Note partielle : {rated.rating.missing.join(', ').toLowerCase()} indisponible</Text>
            )}
            {year && (
              <Text style={[TEXT.micro, { color: t.faint, marginTop: 3 }]} numberOfLines={1}>
                1 an : {pct(year.mine)},{' '}
                <Text style={{ color: amountColor(t, year.mine - year.index) }}>{pct(year.mine - year.index).replace('%', 'pts')}</Text> vs S&P 500
              </Text>
            )}
            {row && 'error' in row && <Text style={[TEXT.micro, { color: t.danger, marginTop: 2 }]} numberOfLines={2}>{row.error}</Text>}
          </View>
          {!row ? <ActivityIndicator size="small" color={t.accent} /> : decision && rated && (
            <View style={{ alignItems: 'flex-end' }}>
              <View style={[s.pill, { backgroundColor: decision.delta > 0 ? t.gainSoft : decision.delta < 0 ? t.lossSoft : t.tag }]}>
                <Text style={[TEXT.micro, { color: tone, fontFamily: TEXT.smallMedium.fontFamily }]}>{decision.action}</Text>
              </View>
              {order && (
                <Text style={[TEXT.amountSmall, { color: order.amount > 0 ? t.text : t.muted, marginTop: 4 }]}>
                  {euros(order.kind === 'sell' ? -order.amount : order.amount || order.missing, { sign: true })}
                </Text>
              )}
              {order && order.kind === 'buy' && order.amount > 0 && order.missing > 0 && (
                <Text style={[TEXT.micro, { color: t.faint }]}>sur {euros(order.amount + order.missing)}</Text>
              )}
              <Text style={[TEXT.micro, { color: amountColor(t, rated.rating.verdict), marginTop: 3 }]}>{VERDICT_LABEL[rated.rating.verdict]}</Text>
            </View>
          )}
        </View>
      )}
    </Press>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: 40 },
  grow: { flex: 1, minWidth: 0 },
  hero: { marginHorizontal: 20 },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 10, marginTop: 16 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingHorizontal: 14, paddingVertical: 12 },
  pill: { borderRadius: RADIUS.pill, paddingHorizontal: 9, paddingVertical: 3 },
});
