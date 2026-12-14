import { useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLoad } from '@/lib/data';
import {
  ManualAccount, Operation, PositionRow, canAnalyse, currentCash, deleteOperation, envelopeLabel, fetchManualAccount, fetchOperations,
  fetchPositions, fetchQuotesUpdatedAt, fetchWealthHistory, refreshHeldQuotes, syncIbkr,
} from '@/lib/patrimoine';
import { ago, frDate, isoDay, money, pct, shortDate } from '@/lib/format';
import { type Period, accountSeries, periodStart } from '@/lib/history';
import { LineChart, PeriodPicker, type Series } from '@/components/LineChart';
import { RADIUS, TEXT, useTheme } from '@/lib/theme';
import { Empty, ErrorBox, Loading } from '@/components/ui';
import { Card, Divider, Tile } from '@/components/surface';
import { Press, PressScale, Reveal, useAnimatedNumber } from '@/components/motion';
import { IconCircle, TopBar } from '@/components/page';
import { showAlert } from '@/lib/dialog';

/** Détail d'un compte manuel : solde (épargne) ou liquidités + positions (placements). */
export default function ManualAccountDetail() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const account = useLoad(() => fetchManualAccount(id), [id], `manual:${id}`);
  const positions = useLoad(() => fetchPositions(id), [id], `positions:${id}`);
  const operations = useLoad(() => fetchOperations(id), [id], `operations:${id}`);
  const quotedAt = useLoad(() => fetchQuotesUpdatedAt(id), [id], `quotesAt:${id}`);
  const [quoting, setQuoting] = useState(false);

  // Historique (photo de 22 h) : valeur, et montant investi en pointillés pour un placement.
  const [period, setPeriod] = useState<Period>('3M');
  const history = useLoad(() => fetchWealthHistory(periodStart(period, isoDay(new Date())), { manualId: id }), [period, id], `wealth:${period}:${id}`);
  const isInvestment = account.data?.kind === 'investment';
  const curves = useMemo<Series[]>(() => {
    const mine = (r: { manual_id: string | null }) => r.manual_id === id;
    const rows = history.data ?? [];
    const value: Series = { points: accountSeries(rows, mine, 'value_eur'), label: 'Valeur' };
    return isInvestment
      ? [value, { points: accountSeries(rows, mine, 'invested_eur'), label: 'Investi', dashed: true }]
      : [value];
  }, [history.data, id, isInvestment]);

  if (!account.data && !account.error) return <Loading />;
  const a = account.data;
  const reload = async () => {
    await Promise.all([account.refresh(), positions.refresh(), operations.refresh(), quotedAt.refresh(), history.refresh()]);
  };
  const refresh = async () => {
    if (a?.kind === 'investment') {
      setQuoting(true);
      await refreshHeldQuotes().catch(() => undefined); // cours en direct ; en cas d'échec on garde les derniers
      setQuoting(false);
    }
    await reload();
  };
  const color = a && a.pnl_eur > 0 ? t.success : a && a.pnl_eur < 0 ? t.danger : t.muted;
  const edit = () => router.push({ pathname: '/patrimoine/account-edit', params: { id } });
  const synced = !!a?.sync_source;

  return (
    <SafeAreaView edges={['top']} style={[s.flex, { backgroundColor: t.bg }]}>
      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={quoting || account.refreshing || positions.refreshing} onRefresh={refresh} tintColor={t.accent} colors={[t.accent]} progressBackgroundColor={t.card} />}>
        <Reveal>
          <TopBar backLabel="Patrimoine" fallback="/patrimoine" right={a ? <IconCircle icon="create-outline" label="Modifier le compte" onPress={edit} /> : undefined} />
        </Reveal>
        {account.error && <ErrorBox message={account.error} onRetry={account.reload} />}
        {a && (
          <>
            <Reveal delay={50}>
              <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
                <Text style={[TEXT.h2, { color: t.text }]}>{a.name}</Text>
                <Text style={[TEXT.small, { color: t.muted, marginTop: 2 }]}>
                  {[envelopeLabel(a.envelope), a.institution].filter(Boolean).join(' · ')}
                </Text>
                <Balance value={a.value_eur} />
                {a.kind === 'investment' && a.invested_eur > 0 && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
                    <Text style={[TEXT.amountSmall, { color }]}>{money(a.pnl_eur, 'EUR', { sign: true })}</Text>
                    <Text style={[TEXT.small, { color: t.muted }]}>
                      {pct(a.pnl_pct)} · {money(a.invested_eur)} investis
                    </Text>
                  </View>
                )}
              </View>
            </Reveal>

            <Reveal delay={90} style={{ marginTop: 16, paddingHorizontal: 20 }}>
              <Card padded>
                <LineChart series={curves} loading={!history.data} error={history.error} onRetry={history.reload} height={160} compact />
                <PeriodPicker value={period} onChange={setPeriod} />
                {a.kind === 'investment' && quotedAt.data && (
                  <Text style={[TEXT.micro, { color: t.faint, marginTop: 10 }]}>
                    Cours mis à jour {ago(quotedAt.data)} · tire pour rafraîchir
                  </Text>
                )}
              </Card>
            </Reveal>

            {synced && <Reveal delay={120}><IbkrSyncBox account={a} onDone={reload} /></Reveal>}

            <Reveal delay={130} style={{ marginTop: 12, paddingHorizontal: 20 }}>
              <Press onPress={edit} disabled={synced} accessibilityLabel={synced ? 'Liquidités issues du relevé IBKR' : 'Modifier le solde'}>
                <Card>
                  <View style={s.cash}>
                    <Tile name={a.kind === 'savings' ? 'wallet-outline' : 'cash-outline'} color={t.accent} size={38} />
                    <View style={[s.grow, { marginLeft: 12 }]}>
                      <Text style={[TEXT.bodyMedium, { color: t.text }]}>{a.kind === 'savings' ? 'Solde' : 'Liquidités'}</Text>
                      <Text style={[TEXT.small, { color: t.muted, marginTop: 1 }]}>
                        {synced ? `Relevé IBKR${a.cash_updated_at ? ` du ${shortDate(a.cash_updated_at)}` : ''}, converti en €`
                          : a.cash_updated_at ? `Mis à jour le ${shortDate(a.cash_updated_at)}` : 'Saisi à la main'}
                      </Text>
                      {!synced && a.transfers == null && (
                        <Text style={[TEXT.small, { color: t.danger, marginTop: 2 }]}>Virements non comptés : taux manquant</Text>
                      )}
                      {!synced && !!a.transfers && (
                        <Text style={[TEXT.micro, { color: t.faint, marginTop: 2 }]}>
                          dont {money(a.transfers, a.currency, { sign: true })} de virements depuis le {shortDate(a.transfers_from)}
                        </Text>
                      )}
                    </View>
                    <Text style={[TEXT.amount, { color: t.text }]}>{money(currentCash(a), a.currency)}</Text>
                    {!synced && <Ionicons name="chevron-forward" size={16} color={t.faint} style={{ marginLeft: 6 }} />}
                  </View>
                </Card>
              </Press>
            </Reveal>

            {a.kind === 'investment' && (
              <>
                <SectionLabel label="Positions" count={positions.data?.length} />
                {positions.error && <ErrorBox message={positions.error} onRetry={positions.reload} />}
                {!!positions.data?.length && (
                  <View style={{ paddingHorizontal: 20 }}>
                    <Card>
                      {positions.data.map((p, i) => (
                        <View key={p.id}>
                          {i > 0 && <Divider inset={16} />}
                          <PositionLine p={p} readOnly={synced} />
                        </View>
                      ))}
                    </Card>
                  </View>
                )}
                {positions.data?.length === 0 && (
                  <Empty text={synced ? 'Aucune position : lance une synchronisation.' : 'Aucune position pour l’instant.'} />
                )}
                {!synced && (
                  <AddAction icon="add" label="Ajouter une position"
                    onPress={() => router.push({ pathname: '/patrimoine/position-edit', params: { accountId: id } })} />
                )}

                <SectionLabel label="Opérations" count={operations.data?.length} />
                {operations.error && <ErrorBox message={operations.error} onRetry={operations.reload} />}
                {!!operations.data?.length && (
                  <View style={{ paddingHorizontal: 20 }}>
                    <Card>
                      {operations.data.map((o, i) => (
                        <View key={o.id}>
                          {i > 0 && <Divider inset={16} />}
                          <OperationLine o={o} onDeleted={reload} />
                        </View>
                      ))}
                    </Card>
                  </View>
                )}
                {operations.data?.length === 0 && (
                  <Empty text={synced ? 'Les achats, ventes et dividendes arrivent avec la synchro IBKR.' : 'Aucune vente ni dividende.'} />
                )}
                {!synced && (
                  <AddAction icon="cash-outline" label="Ajouter un dividende"
                    onPress={() => router.push({ pathname: '/patrimoine/dividend', params: { accountId: id } })} />
                )}
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Balance({ value }: { value: number | null }) {
  const t = useTheme();
  const animated = useAnimatedNumber(value);
  return (
    <Text style={[TEXT.display, { color: t.text, marginTop: 14, fontVariant: ['tabular-nums'] }]} numberOfLines={1} adjustsFontSizeToFit>
      {animated == null ? '— €' : money(animated)}
    </Text>
  );
}

function SectionLabel({ label, count }: { label: string; count?: number }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', paddingHorizontal: 20, paddingTop: 26, paddingBottom: 10 }}>
      <Text style={[TEXT.label, { color: t.faint }]}>{label}</Text>
      <View style={s.grow} />
      {count != null && count > 0 && <Text style={[TEXT.micro, { color: t.faint }]}>{count}</Text>}
    </View>
  );
}

function AddAction({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Press onPress={onPress} style={{ marginHorizontal: 20, marginTop: 10 }}>
      <View style={[s.add, { borderColor: t.accentBorder, backgroundColor: t.accentSoft }]}>
        <Ionicons name={icon} size={17} color={t.accent} />
        <Text style={[TEXT.bodyMedium, { color: t.accent }]}>{label}</Text>
      </View>
    </Press>
  );
}

/**
 * Achat (IBKR), vente, dividende ou retenue à la source ; les opérations manuelles se suppriment (appui long).
 * « provisoire » : ordre du jour, remplacé le lendemain par le relevé IBKR (plus-value calculée par IBKR).
 */
function OperationLine({ o, onDeleted }: { o: Operation; onDeleted: () => Promise<void> }) {
  const t = useTheme();
  const sell = o.kind === 'sell';
  const buy = o.kind === 'buy';
  const title = sell ? `Vente · ${o.instrument_name ?? 'titre'}`
    : buy ? `Achat · ${o.instrument_name ?? 'titre'}`
    : o.kind === 'dividend' ? `Dividende${o.instrument_name ? ` · ${o.instrument_name}` : ''}`
    : `Retenue à la source${o.instrument_name ? ` · ${o.instrument_name}` : ''}`;
  const qtyPrice = `${String(o.quantity).replace('.', ',')} × ${money(o.price ?? 0, o.currency)}`;
  const detail = sell ? `${qtyPrice}${o.avg_cost != null ? ` · PRU ${money(o.avg_cost, o.currency)}` : ''}`
    : buy ? `${qtyPrice}${o.fees > 0 ? ` · frais ${money(o.fees, o.currency)}` : ''}`
    : o.tax_withheld > 0 ? `brut · ${money(o.tax_withheld, o.currency)} déjà prélevés` : o.note ?? '';
  // Achat : montant investi (neutre) ; vente : plus-value ; dividende / retenue : montant.
  const value = sell ? o.realized : buy ? (o.quantity ?? 0) * (o.price ?? 0) + o.fees : o.amount;
  const valueEur = sell ? o.realized_eur : buy ? (value == null ? null : value / o.fx_per_eur) : o.amount_eur;
  const color = buy ? t.text : (value ?? 0) > 0 ? t.success : (value ?? 0) < 0 ? t.danger : t.muted;

  function remove() {
    if (o.source !== 'manual') return;
    showAlert(sell ? 'Annuler cette vente ?' : 'Supprimer ce dividende ?',
      sell ? 'Les titres reviennent dans la position et le montant est retiré des liquidités.'
        : 'Le montant est retiré des liquidités.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer', style: 'destructive',
          onPress: async () => {
            try {
              await deleteOperation(o.id);
              await onDeleted();
            } catch (e) {
              showAlert('Opération', e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e));
            }
          },
        },
      ]);
  }

  return (
    <Press onLongPress={remove} delayLongPress={400} accessibilityHint="Appui long pour supprimer">
      {(pressed) => (
        <View style={[s.position, { backgroundColor: pressed && o.source === 'manual' ? t.surfaceAlt : 'transparent' }]}>
          <Tile name={buy ? 'arrow-down' : sell ? 'arrow-up' : 'cash-outline'}
            color={buy ? t.muted : (value ?? 0) >= 0 ? t.success : t.danger} size={34} />
          <View style={[s.grow, { marginLeft: 12 }]}>
            <Text style={[TEXT.bodyMedium, { color: t.text }]} numberOfLines={1}>{title}</Text>
            {!!detail && <Text style={[TEXT.small, { color: t.muted, marginTop: 1 }]} numberOfLines={1}>{detail}</Text>}
            <Text style={[TEXT.micro, { color: t.faint, marginTop: 2 }]}>
              {frDate(o.date)}{o.source === 'ibkr' ? ` · IBKR${o.provisional ? ' · provisoire' : ''}` : ' · appui long pour supprimer'}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[TEXT.amountSmall, { color }]}>{value == null ? '—' : money(value, o.currency, { sign: !buy })}</Text>
            {o.currency !== 'EUR' && valueEur != null && (
              <Text style={[TEXT.micro, { color: t.faint }]}>≈ {money(valueEur, 'EUR', { sign: !buy })}</Text>
            )}
          </View>
        </View>
      )}
    </Press>
  );
}

/** « cours du 11/11 », « cours manuel du 11/11 » ou « cours introuvable ». */
function priceLabel(p: Pick<PositionRow, 'last_price' | 'last_price_date' | 'price_source' | 'price_error'>): string {
  if (p.last_price == null) return 'cours introuvable';
  const when = p.last_price_date ? ` du ${shortDate(p.last_price_date)}` : '';
  return p.price_source === 'manual' ? `valeur saisie${when}` : `cours${when}`;
}

/** État de la synchro IBKR + bouton pour la relancer. */
function IbkrSyncBox({ account, onDone }: { account: ManualAccount; onDone: () => Promise<void> }) {
  const t = useTheme();
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const r = await syncIbkr();
      await onDone();
      const today = r.today ? ` + ${r.today} ordre${r.today > 1 ? 's' : ''} du jour` : '';
      showAlert('IBKR synchronisé', `${r.positions} position${r.positions > 1 ? 's' : ''} · relevé du ${shortDate(r.date)}${today}`);
    } catch (e) {
      await onDone();
      showAlert('Synchro IBKR', e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ paddingHorizontal: 20, marginTop: 12 }}>
      <Card padded>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Tile name="sync-outline" color={account.sync_error ? t.danger : t.success} size={38} />
          <View style={s.grow}>
            <Text style={[TEXT.bodyMedium, { color: t.text }]}>Synchronisé avec IBKR</Text>
            <Text style={[TEXT.small, { color: t.muted, marginTop: 1 }]}>
              {busy ? 'Récupération du relevé (jusqu’à 1 min)…'
                : `${account.last_synced_at ? `Dernière synchro ${ago(account.last_synced_at)}` : 'Jamais synchronisé'} · auto chaque jour à 7 h`}
            </Text>
          </View>
        </View>
        {!!account.sync_error && !busy && (
          <Text style={[TEXT.small, { color: t.danger, marginTop: 8 }]}>{account.sync_error}</Text>
        )}
        <PressScale onPress={run} disabled={busy}>
          <View style={[s.syncButton, { borderColor: t.accentBorder, backgroundColor: t.accentSoft, marginTop: 12 }]}>
            {busy
              ? <ActivityIndicator size="small" color={t.accent} />
              : <Text style={[TEXT.smallMedium, { color: t.accent }]}>Synchroniser maintenant</Text>}
          </View>
        </PressScale>
      </Card>
    </View>
  );
}

function PositionLine({ p, readOnly }: { p: PositionRow; readOnly?: boolean }) {
  const t = useTheme();
  const color = (p.pnl_eur ?? 0) > 0 ? t.success : (p.pnl_eur ?? 0) < 0 ? t.danger : t.muted;
  const valueLine = p.type === 'fonds_euros';
  const detail = valueLine
    ? `versé ${money(p.avg_cost, p.cost_currency)}`
    : `${String(p.quantity).replace('.', ',')} × ${p.last_price == null ? '—' : money(p.last_price, p.instrument_currency)}`;
  const missing = p.value_eur == null;
  return (
    <Press
      disabled={readOnly && !canAnalyse(p)}
      onPress={() => router.push(readOnly
        ? { pathname: '/patrimoine/analysis', params: { positionId: p.id } }
        : { pathname: '/patrimoine/position-edit', params: { accountId: p.account_id, id: p.id } })}
    >
      {(pressed) => (
        <View style={[s.position, { backgroundColor: pressed ? t.surfaceAlt : 'transparent' }]}>
          <Tile name="analytics-outline" color={t.accent} size={34} />
          <View style={[s.grow, { marginLeft: 12 }]}>
            <Text style={[TEXT.bodyMedium, { color: t.text }]} numberOfLines={2}>{p.instrument_name}</Text>
            {!!p.isin && (
              <Text style={[TEXT.micro, { color: t.faint, fontVariant: ['tabular-nums'] }]} numberOfLines={1} selectable>
                ISIN {p.isin}
              </Text>
            )}
            <Text style={[TEXT.small, { color: t.muted, marginTop: 1 }]} numberOfLines={1}>{detail}</Text>
            <Text style={[TEXT.micro, { color: missing || p.price_error ? t.danger : t.faint, marginTop: 2 }]} numberOfLines={1}>
              {missing && p.last_price != null ? 'taux de change indisponible' : priceLabel(p)}
              {!missing && p.cost_currency !== 'EUR' ? ' · hors effet de change' : ''}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[TEXT.amountSmall, { color: t.text }]}>{p.value_eur == null ? '— €' : money(p.value_eur)}</Text>
            {p.pnl_eur != null && (
              <Text style={[TEXT.micro, { color, marginTop: 1 }]}>{money(p.pnl_eur, 'EUR', { sign: true })} · {pct(p.pnl_pct)}</Text>
            )}
          </View>
          <Ionicons name="chevron-forward" size={15} color={t.faint} style={{ marginLeft: 6 }} />
        </View>
      )}
    </Press>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: 50 },
  grow: { flex: 1, minWidth: 0 },
  cash: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  syncButton: { borderWidth: 1, borderRadius: RADIUS.pill, paddingHorizontal: 16, paddingVertical: 10, alignItems: 'center' },
  position: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12 },
  add: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
    paddingVertical: 14, borderRadius: RADIUS.md, borderWidth: 1, borderStyle: 'dashed',
  },
});
