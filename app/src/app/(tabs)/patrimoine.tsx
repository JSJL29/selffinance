import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { fetchAccounts, useLoad } from '@/lib/data';
import {
  ManualAccount, envelopeLabel, fetchManualAccounts, fetchQuotesUpdatedAt, fetchSp500Eur, fetchWealthHistory, refreshHeldQuotes, syncIbkr,
} from '@/lib/patrimoine';
import { netWorth } from '@/lib/networth';
import { type Period, indexSeries, periodStart, totalSeries } from '@/lib/history';
import { ago, isoDay, money, pct } from '@/lib/format';
import { variation } from '@/lib/chart';
import { LineChart, PeriodPicker } from '@/components/LineChart';
import { RADIUS, TEXT, useTheme } from '@/lib/theme';
import { BankDot, ErrorBox, Loading } from '@/components/ui';
import { AllocationBar, Card, Delta, Divider, HeroCard, Section, Tile } from '@/components/surface';
import { Press, Reveal, Segmented, useAnimatedNumber } from '@/components/motion';
import { showAlert } from '@/lib/dialog';

/** Couleurs de la barre d'allocation, lisibles sur la carte d'encre. */
const ALLOC = { bank: '#F1EDE4', savings: '#E3C089', invest: '#9BB8AC' } as const;

/** Onglet Patrimoine : total général, composition, courbe, puis les comptes par famille. */
export default function Patrimoine() {
  const t = useTheme();
  const bank = useLoad(fetchAccounts, [], 'accounts');
  const manual = useLoad(fetchManualAccounts, [], 'manualAccounts');
  const quotedAt = useLoad(() => fetchQuotesUpdatedAt(), [], 'quotesAt');

  // Cours en direct à l'ouverture de l'onglet, puis recalcul des montants.
  useEffect(() => {
    refreshHeldQuotes().then(() => Promise.all([manual.reload(), quotedAt.reload()]), () => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nw = useMemo(() => netWorth(bank.data ?? [], manual.data ?? []), [bank.data, manual.data]);
  const visible = (manual.data ?? []).filter((m) => !m.hidden);
  const savings = visible.filter((m) => m.kind === 'savings');
  const investments = visible.filter((m) => m.kind === 'investment');
  const bankCount = (bank.data ?? []).filter((a) => !a.hidden).length;

  // Historique (photo de 22 h) : comptes non masqués aujourd'hui, comme le total affiché.
  const [period, setPeriod] = useState<Period>('3M');
  const [quoting, setQuoting] = useState(false);
  const history = useLoad(() => fetchWealthHistory(periodStart(period, isoDay(new Date()))), [period], `wealth:${period}`);
  const sp500 = useLoad(fetchSp500Eur, [], 'sp500eur');
  // Bourse : sans comptes bancaires ni épargne (livrets) ; S&P 500 : les placements comparés à l'indice.
  const [mode, setMode] = useState<'total' | 'bourse' | 'sp'>('total');
  const marketOnly = mode === 'bourse';
  const totalCurve = useMemo(() => totalSeries(history.data ?? [], {
    bank: new Set(marketOnly ? [] : (bank.data ?? []).filter((a) => !a.hidden).map((a) => a.uid)),
    manual: new Set((manual.data ?? []).filter((m) => !m.hidden && (!marketOnly || m.kind === 'investment')).map((m) => m.id)),
  }), [history.data, bank.data, manual.data, marketOnly]);
  // Placements (comptes de placement visibles) face au S&P 500, mêmes apports.
  const vsSp = useMemo(() => {
    const ids = new Set((manual.data ?? []).filter((m) => !m.hidden && m.kind === 'investment').map((m) => m.id));
    return sp500.data && ids.size ? indexSeries(history.data ?? [], (r) => ids.has(r.manual_id ?? ''), sp500.data) : null;
  }, [history.data, manual.data, sp500.data]);
  const lastMine = vsSp?.actual.at(-1)?.value, lastSp = vsSp?.index.at(-1)?.value;
  const periodChange = useMemo(() => variation(totalCurve), [totalCurve]);

  if ((!bank.data && !bank.error) || (!manual.data && !manual.error)) return <Loading />;

  const refresh = async () => {
    setQuoting(true);
    await refreshHeldQuotes().catch(() => undefined); // cours en direct ; en cas d'échec on garde les derniers
    setQuoting(false);
    await Promise.all([bank.refresh(), manual.refresh(), quotedAt.refresh(), history.refresh()]);
  };

  return (
    <SafeAreaView edges={['top']} style={[s.flex, { backgroundColor: t.bg }]}>
      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={quoting || bank.refreshing || manual.refreshing} onRefresh={refresh} tintColor={t.accent} colors={[t.accent]} progressBackgroundColor={t.card} />}
      >
        <Reveal>
          <View style={s.header}>
            <Text style={[TEXT.h1, { color: t.text }]}>Patrimoine</Text>
            <Text style={[TEXT.small, { color: t.faint, marginTop: 2 }]} numberOfLines={1}>
              {quotedAt.data ? `Cours mis à jour ${ago(quotedAt.data)}` : 'Tout ce que tu possèdes, au même endroit'}
            </Text>
          </View>
        </Reveal>

        <Reveal delay={60}>
          <WealthHero nw={nw} change={periodChange} period={period} />
        </Reveal>

        {(bank.error || manual.error) && (
          <ErrorBox message={(bank.error ?? manual.error)!} onRetry={() => { bank.reload(); manual.reload(); }} />
        )}

        <Reveal delay={110} style={{ marginTop: 14 }}>
          <EvolutionCard
            period={period} setPeriod={setPeriod} mode={mode} setMode={setMode}
            totalCurve={totalCurve} vsSp={vsSp}
            loading={!history.data} error={history.error} onRetry={history.reload}
            lastMine={lastMine} lastSp={lastSp}
          />
        </Reveal>

        <Reveal delay={150} style={{ marginTop: 14, paddingHorizontal: 20 }}>
          <Card>
            <ToolRow icon="receipt-outline" label={`Bilan fiscal ${new Date().getFullYear()}`} sub="Plus-values, dividendes, impôt estimé" onPress={() => router.push('/patrimoine/tax')} />
            <Divider inset={62} />
            <ToolRow icon="analytics-outline" label="Analyse des titres" sub="Quoi renforcer, alléger ou vendre" onPress={() => router.push('/patrimoine/analyses')} />
          </Card>
        </Reveal>

        <Reveal delay={190}>
          <Section label="Épargne" amount={nw.savings} />
          {savings.length > 0
            ? <AccountGroupCard rows={savings} />
            : <Hint text="Livret A, LDDS, LEP… ajoute ton épargne de précaution pour la voir ici." />}
        </Reveal>

        <Reveal delay={230}>
          <Section label="Placements" amount={nw.investments} />
          {investments.length > 0
            ? <AccountGroupCard rows={investments} />
            : <Hint text="PEA, CTO, assurance-vie… ajoute tes placements pour suivre leur performance." />}
        </Reveal>

        <Reveal delay={270}>
          <Section label="Comptes bancaires" amount={nw.bank} />
          <View style={{ paddingHorizontal: 20 }}>
            <Card>
              <Press onPress={() => router.navigate('/')}>
                {(pressed) => (
                  <View style={[s.row, { backgroundColor: pressed ? t.surfaceAlt : 'transparent' }]}>
                    <Tile name="wallet-outline" color={t.accent} size={40} />
                    <View style={[s.grow, { marginLeft: 13 }]}>
                      <Text style={[TEXT.bodyMedium, { color: t.text }]}>Comptes courants</Text>
                      <Text style={[TEXT.small, { color: t.muted, marginTop: 1 }]}>
                        {bankCount} compte{bankCount > 1 ? 's' : ''} synchronisé{bankCount > 1 ? 's' : ''}
                      </Text>
                    </View>
                    <Text style={[TEXT.amount, { color: t.text }]}>{money(nw.bank)}</Text>
                    <Ionicons name="chevron-forward" size={16} color={t.faint} style={{ marginLeft: 6 }} />
                  </View>
                )}
              </Press>
            </Card>
          </View>
        </Reveal>

        {manual.data && !manual.data.some((m) => m.sync_source === 'ibkr') && (
          <Reveal delay={300}><ConnectIbkr onDone={manual.reload} /></Reveal>
        )}

        <Reveal delay={320}>
          <Press
            onPress={() => router.push('/patrimoine/account-edit')}
            style={[s.add, { borderColor: t.accentBorder, backgroundColor: t.accentSoft }]}
          >
            <Ionicons name="add" size={18} color={t.accent} />
            <Text style={[TEXT.bodyMedium, { color: t.accent }]}>Ajouter un compte</Text>
          </Press>
        </Reveal>
      </ScrollView>
    </SafeAreaView>
  );
}

/** Total, composition et variation : la carte d'encre du patrimoine. */
function WealthHero({ nw, change, period }: {
  nw: ReturnType<typeof netWorth>; change: { abs: number; pct: number | null } | null; period: Period;
}) {
  const t = useTheme();
  const animated = useAnimatedNumber(nw.total);
  return (
    <HeroCard style={{ marginHorizontal: 20 }} padding={22}>
      <Text style={[TEXT.label, { color: t.heroMuted }]}>Patrimoine total</Text>
      <Text style={[TEXT.display, { color: t.heroText, marginTop: 6, fontVariant: ['tabular-nums'] }]} numberOfLines={1} adjustsFontSizeToFit>
        {money(animated ?? nw.total)}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, marginBottom: 20 }}>
        {change && (
          <>
            <Delta value={change.abs} rate={change.pct} />
            <Text style={[TEXT.micro, { color: t.heroMuted }]}>
              {period === 'Tout' ? 'depuis le début' : `sur ${period.toLowerCase()}`}
            </Text>
          </>
        )}
      </View>
      <AllocationBar
        height={8}
        tone="hero"
        variant="stacked"
        parts={[
          { value: nw.bank, color: ALLOC.bank, label: 'Banques' },
          { value: nw.savings, color: ALLOC.savings, label: 'Épargne' },
          { value: nw.investments, color: ALLOC.invest, label: 'Placements' },
        ]}
      />
      <View style={{ flexDirection: 'row', gap: 18, marginTop: 14 }}>
        <HeroStat label="Épargne" value={money(nw.savings)} />
        <HeroStat label="Placements" value={money(nw.investments)} />
        {nw.pnlPct != null && <HeroStat label="Perf." value={pct(nw.pnlPct)} tint={nw.pnl >= 0 ? t.success : t.danger} />}
      </View>
    </HeroCard>
  );
}

function HeroStat({ label, value, tint }: { label: string; value: string; tint?: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 2 }}>
      <Text style={[TEXT.micro, { color: t.heroMuted, fontSize: 10.5 }]}>{label}</Text>
      <Text style={[TEXT.amountSmall, { color: tint ?? t.heroText, fontSize: 13 }]}>{value}</Text>
    </View>
  );
}

function EvolutionCard({ period, setPeriod, mode, setMode, totalCurve, vsSp, loading, error, onRetry, lastMine, lastSp }: {
  period: Period; setPeriod: (p: Period) => void;
  mode: 'total' | 'bourse' | 'sp'; setMode: (m: 'total' | 'bourse' | 'sp') => void;
  totalCurve: { date: string; value: number | null; doubtful: boolean }[];
  vsSp: { actual: { date: string; value: number | null; doubtful: boolean }[]; index: { date: string; value: number | null; doubtful: boolean }[] } | null;
  loading: boolean; error: string | null; onRetry: () => void;
  lastMine?: number | null; lastSp?: number | null;
}) {
  const t = useTheme();
  const showSp = mode === 'sp' && !!vsSp;
  const options = vsSp
    ? [{ value: 'total' as const, label: 'Total' }, { value: 'bourse' as const, label: 'Bourse' }, { value: 'sp' as const, label: 'S&P 500' }]
    : [{ value: 'total' as const, label: 'Total' }, { value: 'bourse' as const, label: 'Bourse' }];
  return (
    <View style={{ paddingHorizontal: 20 }}>
      <Card padded>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 10 }}>
          <Text style={[TEXT.title, { color: t.text }]}>Évolution</Text>
          <View style={s.grow} />
          <Text style={[TEXT.micro, { color: t.faint }]}>photo de 22 h</Text>
        </View>
        <Segmented options={options} value={mode} onChange={setMode} />
        <View style={{ height: 12 }} />
        {showSp ? (
          <LineChart
            compact
            series={[{ points: vsSp!.actual, label: 'Tes placements' }, { points: vsSp!.index, label: 'S&P 500', dashed: true }]}
            loading={loading} error={error} onRetry={onRetry} height={160}
          />
        ) : (
          <LineChart compact series={[{ points: totalCurve, label: mode === 'bourse' ? 'Placements' : 'Total' }]}
            loading={loading} error={error} onRetry={onRetry} height={160} />
        )}
        {showSp && (
          <View style={{ flexDirection: 'row', gap: 14, marginTop: 8 }}>
            <Legend color={t.chart} label="Tes placements" />
            <Legend color={t.muted} label="S&P 500" dashed />
          </View>
        )}
        <PeriodPicker value={period} onChange={setPeriod} />
        {showSp && lastMine != null && lastSp != null && (
          <Text style={[TEXT.small, { color: t.muted, marginTop: 10, lineHeight: 19 }]}>
            Les mêmes apports placés dans le S&P 500 (dividendes réinvestis, en euros) donneraient {money(lastSp)}.{' '}
            <Text style={{ color: lastMine >= lastSp ? t.success : t.danger, fontFamily: TEXT.smallMedium.fontFamily }}>
              {money(lastMine - lastSp, 'EUR', { sign: true })}
            </Text>{' '}pour tes placements.
          </Text>
        )}
      </Card>
    </View>
  );
}

function Legend({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 14, height: 2.5, borderRadius: 2, backgroundColor: color, opacity: dashed ? 0.55 : 1 }} />
      <Text style={[TEXT.micro, { color: t.muted }]}>{label}</Text>
    </View>
  );
}

function ToolRow({ icon, label, sub, onPress }: {
  icon: keyof typeof Ionicons.glyphMap; label: string; sub: string; onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Press onPress={onPress}>
      {(pressed) => (
        <View style={[s.row, { backgroundColor: pressed ? t.surfaceAlt : 'transparent' }]}>
          <Tile name={icon} color={t.accent} size={38} />
          <View style={[s.grow, { marginLeft: 12 }]}>
            <Text style={[TEXT.bodyMedium, { color: t.text }]}>{label}</Text>
            <Text style={[TEXT.small, { color: t.muted, marginTop: 1 }]} numberOfLines={1}>{sub}</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={t.faint} />
        </View>
      )}
    </Press>
  );
}

/** Les comptes d'une famille, réunis dans une seule carte. */
function AccountGroupCard({ rows }: { rows: ManualAccount[] }) {
  return (
    <View style={{ paddingHorizontal: 20 }}>
      <Card>
        {rows.map((a, i) => (
          <View key={a.id}>
            {i > 0 && <Divider inset={70} />}
            <ManualRow a={a} />
          </View>
        ))}
      </Card>
    </View>
  );
}

function ManualRow({ a }: { a: ManualAccount }) {
  const t = useTheme();
  const invest = a.kind === 'investment';
  const color = a.pnl_eur > 0 ? t.success : a.pnl_eur < 0 ? t.danger : t.muted;
  const sub = [envelopeLabel(a.envelope), a.institution].filter(Boolean).join(' · ');
  return (
    <Press onPress={() => router.push({ pathname: '/patrimoine/account/[id]', params: { id: a.id } })}>
      {(pressed) => (
        <View style={[s.row, { backgroundColor: pressed ? t.surfaceAlt : 'transparent' }]}>
          {a.institution
            ? <BankDot bank={a.institution} size={40} />
            : <Tile name={envelopeIcon(a)} color={t.accent} size={40} />}
          <View style={[s.grow, { marginLeft: 13 }]}>
            <Text style={[TEXT.bodyMedium, { color: t.text }]} numberOfLines={1}>{a.name}</Text>
            <Text style={[TEXT.small, { color: t.muted, marginTop: 1 }]} numberOfLines={1}>{sub}</Text>
            {a.missing_prices > 0 && (
              <Text style={[TEXT.micro, { color: t.danger, marginTop: 2 }]}>
                {a.missing_prices} cours manquant{a.missing_prices > 1 ? 's' : ''}
              </Text>
            )}
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[TEXT.amount, { color: t.text }]}>{a.value_eur == null ? '— €' : money(a.value_eur)}</Text>
            {invest && a.invested_eur > 0 && (
              <Text style={[TEXT.micro, { color, marginTop: 1 }]}>{money(a.pnl_eur, 'EUR', { sign: true })} · {pct(a.pnl_pct)}</Text>
            )}
          </View>
          <Ionicons name="chevron-forward" size={16} color={t.faint} style={{ marginLeft: 6 }} />
        </View>
      )}
    </Press>
  );
}

function envelopeIcon(a: ManualAccount): keyof typeof Ionicons.glyphMap {
  switch (a.envelope) {
    case 'pea': case 'pea_pme': case 'cto': return 'trending-up-outline';
    case 'assurance_vie': case 'per': return 'shield-checkmark-outline';
    case 'epargne_salariale': return 'briefcase-outline';
    case 'crypto': return 'logo-bitcoin';
    default: return 'leaf-outline';
  }
}

function Hint({ text }: { text: string }) {
  const t = useTheme();
  return (
    <View style={{ paddingHorizontal: 20 }}>
      <View style={[s.hint, { borderColor: t.border, backgroundColor: t.surfaceAlt }]}>
        <Text style={[TEXT.small, { color: t.muted }]}>{text}</Text>
      </View>
    </View>
  );
}

/** Première synchro IBKR : crée le compte « CTO IBKR » et le remplit. */
function ConnectIbkr({ onDone }: { onDone: () => Promise<void> }) {
  const t = useTheme();
  const [busy, setBusy] = useState(false);
  async function run() {
    setBusy(true);
    try {
      const r = await syncIbkr();
      showAlert('IBKR connecté', `${r.positions} position${r.positions > 1 ? 's' : ''} récupérée${r.positions > 1 ? 's' : ''}.`);
    } catch (e) {
      showAlert('IBKR', e instanceof Error ? e.message : String(e));
    } finally {
      await onDone();
      setBusy(false);
    }
  }
  return (
    <Press onPress={run} disabled={busy} style={{ marginHorizontal: 20, marginTop: 14 }}>
      <View style={[s.add, { borderColor: t.border, backgroundColor: 'transparent', marginHorizontal: 0, marginTop: 0 }]}>
        {busy ? <ActivityIndicator color={t.accent} size="small" /> : <Ionicons name="sync" size={17} color={t.accent} />}
        <Text style={[TEXT.bodyMedium, { color: t.accent }]}>
          {busy ? 'Récupération du relevé IBKR…' : 'Connecter IBKR'}
        </Text>
      </View>
    </Press>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: 130 },
  header: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 16 },
  grow: { flex: 1, minWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12 },
  add: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginHorizontal: 20, marginTop: 16, paddingVertical: 15, borderRadius: RADIUS.lg,
    borderWidth: 1, borderStyle: 'dashed',
  },
  hint: { borderWidth: StyleSheet.hairlineWidth, borderRadius: RADIUS.md, padding: 14, marginBottom: 4 },
});
