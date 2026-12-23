import { useMemo } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useLoad } from '@/lib/data';
import { type Pocket, fetchAnalysisInputs, forgetRatings, planPocket } from '@/lib/patrimoine';
import { type Analysis, type Block, type PerfRow, VERDICT_LABEL } from '@/lib/analysis';
import { type Band, decide, share } from '@/lib/decision';
import { type Line, type Order, extraTax } from '@/lib/plan';
import { HERO, TEXT, amountColor, useTheme } from '@/lib/theme';
import { euros, money, pct } from '@/lib/format';
import { ErrorBox, Loading } from '@/components/ui';
import { Card, HeroCard, withAlpha } from '@/components/surface';
import { Reveal } from '@/components/motion';
import { Title, TopBar } from '@/components/page';

const points = (n: number) => (n > 0 ? `+${n}` : String(n).replace('-', '−'));

/** Que faire d'un titre : l'action et son montant, comment la passer, puis d'où vient la note. */
export default function AnalysisScreen() {
  const t = useTheme();
  const { positionId } = useLocalSearchParams<{ positionId: string }>();
  const load = useLoad(() => fetchAnalysisInputs(positionId), [positionId]);
  const plan = useMemo(() => load.data && planPocket(load.data.pocket, load.data.ratings), [load.data]);

  if (load.error) return <ErrorBox message={load.error} onRetry={load.reload} />;
  if (!load.data || !plan) return <Loading />;
  const { position: p, pocket, line, quoted, ratings, data, rating, perf } = load.data;
  const decision = (line && plan.decisions.get(line.key)) ?? decide(rating, { held: false, value: null, base: pocket.base });
  const order = line ? plan.plan.orders.get(line.key) : undefined;
  // Ce qu'on peut passer maintenant ; à défaut, ce qu'on visera quand il y aura de l'argent (ou pour ouvrir une ligne).
  const amount = Math.abs(order ? order.amount || order.missing : decision.delta);
  const later = order?.kind === 'buy' && order.amount === 0;

  return (
    <SafeAreaView edges={['top']} style={[s.flex, { backgroundColor: t.bg }]}>
      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={load.refreshing} onRefresh={() => { forgetRatings(quoted); void load.refresh(); }} tintColor={t.accent} colors={[t.accent]} progressBackgroundColor={t.card} />}>
        <Reveal>
          <TopBar backLabel="Retour" fallback="/patrimoine/analyses" />
          <Title size="h2" sub={[data.symbol, rating.sector].filter(Boolean).join(' · ')} style={s.title}>{p.instrument_name}</Title>
        </Reveal>

        <Reveal delay={60}>
          <HeroCard style={s.block} padding={22}>
            <Text style={[TEXT.label, { color: t.heroMuted }]}>{line ? 'Que faire de ta ligne' : 'Tu n’en détiens plus'}</Text>
            <Text style={[TEXT.display, { color: t.heroText, marginTop: 6 }]}>{decision.action}</Text>
            {decision.delta !== 0 && (
              <Text style={[TEXT.title, { color: HERO.glow, marginTop: 2 }]}>
                Environ {euros(amount)}{later ? ', quand tu auras des liquidités' : order && order.missing > 0 ? ` sur ${euros(order.amount + order.missing)} visés` : ''}
              </Text>
            )}
            <Text style={[TEXT.body, { color: t.heroText, marginTop: 8 }]}>{decision.why}</Text>
            {decision.weight != null && decision.band.max > 0 && <Gauge band={decision.band} weight={decision.weight} />}
            {line && line.lots.length > 1 && (
              <View style={{ marginTop: 8 }}>
                <Text style={[TEXT.micro, { color: t.heroMuted }]}>{line.lots.length} positions comptées ensemble :</Text>
                {line.lots.map((l) => (
                  <Text key={l.positionId} style={[TEXT.micro, { color: t.heroMuted }]} numberOfLines={1}>
                    {[l.value != null && euros(l.value), pocket.accounts.find((a) => a.id === l.account)?.name, l.name !== p.instrument_name && l.name].filter(Boolean).join(' · ')}
                  </Text>
                ))}
              </View>
            )}
          </HeroCard>
        </Reveal>

        {order && <OrderCard order={order} line={line!} pocket={pocket} alone={pocket.lines.some((l) => l.symbol && !ratings.has(l.key))} />}
        <RatingCard rating={rating} price={p.last_price != null ? money(p.last_price, p.instrument_currency) : null} />
        {rating.blocks.map((b) => <BlockCard key={b.key} b={b} />)}
        {perf.length > 0 && <IndexCard rows={perf} symbol={data.sp500!.symbol} />}

        <Text style={[TEXT.micro, s.footer, { color: t.faint }]}>
          Règles fixes tirées de la recherche (momentum, qualité, valorisation par secteur, révisions d’analystes). Le sens des
          effets est établi ; les seuils et les tailles de ligne sont des réglages. Une aide à la décision, pas un conseil financier.
          Ton prix d’achat et l’impôt ne changent jamais la note.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const bandLabel = ({ min, max }: Band) =>
  (max >= 1 ? (min ? `au moins ${share(min)}` : 'pas de plafond') : min >= max ? share(max) : min ? `${share(min)} à ${share(max)}` : `${share(max)} au plus`);

/** Poids de la ligne (trait clair) dans la fourchette que sa note autorise (bande dorée). */
function Gauge({ band, weight }: { band: Band; weight: number }) {
  const t = useTheme();
  const top = Math.max(weight, band.max < 1 ? band.max : band.min, 0.05) * 1.25;
  const x = (v: number) => Math.min(100, (v / top) * 100);
  const from = Math.min(x(band.min), 98);
  return (
    <View style={{ marginTop: 18 }} accessible accessibilityLabel={`Ta ligne pèse ${share(weight)}, taille visée : ${bandLabel(band)}`}>
      <View style={[s.track, { backgroundColor: withAlpha(t.heroText, 0.14) }]}>
        <View style={[s.band, { left: `${from}%`, width: `${Math.max(2, x(band.max) - from)}%` }]} />
        <View style={[s.mark, { left: `${x(weight)}%`, backgroundColor: t.heroText }]} />
      </View>
      <View style={s.between}>
        <Text style={[TEXT.micro, { color: t.heroText }]}>Ta ligne : {share(weight)}</Text>
        <Text style={[TEXT.micro, { color: HERO.glow }]}>Taille visée : {bandLabel(band)}</Text>
      </View>
      <Text style={[TEXT.micro, { color: t.heroMuted, marginTop: 2 }]}>En part de tous tes titres notés, liquidités comprises.</Text>
    </View>
  );
}

const units = (q: number) => {
  const n = q.toFixed(q < 1 ? 2 : q < 10 ? 1 : 0).replace('.', ',').replace(/,0+$/, '');
  return `≈ ${n} titre${q >= 2 ? 's' : ''}`;
};

/** Impôt d'une vente prise seule, en clair. `gain` : sa plus-value sur un CTO. */
function taxNote(gain: number, { realized, taxRate }: Pocket): string {
  if (gain <= -5) return `Moins-value d’environ ${euros(-gain)} : à déduire de tes plus-values.`;
  if (gain < 5) return '';
  const tax = extraTax(gain, realized, taxRate);
  return `Plus-value d’environ ${euros(gain)} : ${tax === 0 ? 'tes pertes déjà réalisées la couvrent, pas d’impôt'
    : tax < 5 ? 'presque pas d’impôt' : `au plus ${euros(tax)} d’impôt à prévoir`}.`;
}

/** Comment passer l'ordre, compte par compte ; l'impôt d'une vente est affiché mais ne change pas la décision. */
function OrderCard({ order, line, pocket, alone }: { order: Order; line: Line; pocket: Pocket; alone: boolean }) {
  const t = useTheme();
  const account = (id: string) => pocket.accounts.find((a) => a.id === id);
  const sell = order.kind === 'sell';
  const homes = [...new Set(line.lots.map((l) => l.account))].map((id) => account(id)?.name).filter(Boolean).join(' ni sur ');
  const notes = sell ? [
    taxNote(order.gain, pocket),
    order.parts.every((p) => account(p.account)?.envelope !== 'cto') ? 'Pas d’impôt tant que l’argent reste sur le compte.' : '',
  ] : [
    order.parts.length === 0 ? `Pas assez de liquidités sur ${homes} pour l’instant.`
      : order.missing > 0 ? `Il manque ${euros(order.missing)} : les liquidités d’un compte ne paient pas un achat sur un autre.` : '',
    alone ? 'Tes autres lignes ne sont pas encore notées : ouvre « Analyse des titres » pour savoir par quoi commencer.' : '',
  ];
  return (
    <Card padded style={s.block}>
      <Text style={[TEXT.title, { color: t.text }]}>{sell ? 'Où vendre' : 'Où acheter'}</Text>
      {order.parts.map((p) => {
        const whole = sell && line.lots.some((l) => l.account === p.account && l.name === p.name && l.quantity <= p.quantity * 1.001);
        return (
          <View key={p.account + p.name} style={[s.between, { marginTop: 8 }]}>
            <View style={s.grow}>
              <Text style={[TEXT.bodyMedium, { color: t.text }]} numberOfLines={1}>{account(p.account)?.name}</Text>
              <Text style={[TEXT.small, { color: t.muted }]} numberOfLines={1}>
                {[whole ? 'tous tes titres' : units(p.quantity), p.name !== line.name && p.name].filter(Boolean).join(' · ')}
              </Text>
            </View>
            <Text style={[TEXT.amount, { color: t.text }]}>{euros(sell ? -p.amount : p.amount, { sign: true })}</Text>
          </View>
        );
      })}
      {notes.filter(Boolean).map((n) => <Text key={n} style={[TEXT.small, { color: t.muted, marginTop: 8 }]}>{n}</Text>)}
    </Card>
  );
}

function RatingCard({ rating: r, price }: { rating: Analysis; price: string | null }) {
  const t = useTheme();
  return (
    <Card padded style={s.block}>
      <View style={s.between}>
        <Text style={[TEXT.title, { color: t.text }]}>La note du titre</Text>
        <Text style={[TEXT.amountSmall, { color: amountColor(t, r.verdict) }]}>
          {VERDICT_LABEL[r.verdict]}{r.score != null ? ` · ${points(r.score)}` : ''}
        </Text>
      </View>
      <Text style={[TEXT.body, { color: t.text, marginTop: 4 }]}>{r.headline}</Text>
      {r.flags.map((f) => <Text key={f} style={[TEXT.small, { color: t.danger, marginTop: 6 }]}>⚠ {f}</Text>)}
      {r.missing.length > 0 && (
        <Text style={[TEXT.small, { color: t.warning, marginTop: 6 }]}>Note partielle : {r.missing.join(', ').toLowerCase()} indisponible.</Text>
      )}
      {[...r.caps, ...r.notes, ...(price ? [`Dernier cours : ${price}.`] : [])].map((n) => (
        <Text key={n} style={[TEXT.small, { color: t.muted, marginTop: 6 }]}>{n}</Text>
      ))}
    </Card>
  );
}

function BlockCard({ b }: { b: Block }) {
  const t = useTheme();
  return (
    <Card padded style={s.block}>
      <View style={s.between}>
        <Text style={[TEXT.title, { color: t.text }]}>{b.label}</Text>
        <Text style={[TEXT.amount, { color: amountColor(t, b.points) }]}>
          {b.points == null ? '—' : points(b.points)}
          <Text style={[TEXT.small, { color: t.faint }]}>  de {points(b.min)} à {points(b.max)}</Text>
        </Text>
      </View>
      {!!b.note && <Text style={[TEXT.small, { color: t.muted, marginTop: 4 }]}>{b.note}</Text>}
      {b.signals.map((sg) => (
        <View key={sg.label} style={s.signal}>
          <Text style={[TEXT.amountSmall, s.points, { color: amountColor(t, sg.points) }]}>{sg.points == null ? '·' : points(sg.points)}</Text>
          <Text style={[TEXT.small, s.grow, { color: t.text }]}>{sg.label}</Text>
          <Text style={[TEXT.small, s.value, { color: t.muted }]}>{sg.value}</Text>
        </View>
      ))}
    </Card>
  );
}

function IndexCard({ rows, symbol }: { rows: PerfRow[]; symbol: string }) {
  const t = useTheme();
  return (
    <Card padded style={s.block}>
      <Text style={[TEXT.title, { color: t.text }]}>Et si c’était le S&P 500 ?</Text>
      <Text style={[TEXT.small, { color: t.muted, marginTop: 4 }]}>Même somme placée dans le S&P 500 ({symbol}, dividendes réinvestis), sur chaque période.</Text>
      {rows.map((r) => (
        <View key={r.label} style={s.signal}>
          <Text style={[TEXT.small, s.grow, { color: t.text }]}>{r.label}</Text>
          <Text style={[TEXT.small, s.value, { color: t.text }]}>{pct(r.mine)}</Text>
          <Text style={[TEXT.small, s.value, { color: t.muted }]}>S&P {pct(r.index)}</Text>
          <Text style={[TEXT.smallMedium, s.value, { color: amountColor(t, r.mine - r.index), minWidth: 74 }]}>{pct(r.mine - r.index).replace('%', 'pts')}</Text>
        </View>
      ))}
    </Card>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: 40 },
  grow: { flex: 1, minWidth: 0 },
  title: { paddingHorizontal: 20, marginTop: 14, marginBottom: 14 },
  block: { marginHorizontal: 20, marginBottom: 12 },
  footer: { marginHorizontal: 24, marginTop: 6, lineHeight: 16 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 },
  track: { height: 8, borderRadius: 4, marginBottom: 10 },
  band: { position: 'absolute', top: 0, bottom: 0, borderRadius: 4, backgroundColor: HERO.glow, opacity: 0.6 },
  mark: { position: 'absolute', top: -4, bottom: -4, width: 3, marginLeft: -1.5, borderRadius: 2 },
  signal: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 6 },
  points: { width: 24, textAlign: 'center', lineHeight: 18 },
  value: { fontVariant: ['tabular-nums'], maxWidth: 140, textAlign: 'right' },
});
