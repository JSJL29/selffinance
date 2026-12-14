import { useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  AccountRow, CONSENT_WARN_DAYS, byDay, consentDaysLeft, fetchAccounts, fetchAccountTx, groupAccounts, setManualBalance, useLoad,
} from '@/lib/data';
import { useConnectBank } from '@/components/connect';
import { ago, isoDay, maskIban, money, shortDate } from '@/lib/format';
import { fetchWealthHistory } from '@/lib/patrimoine';
import { type Period, accountSeries, periodStart } from '@/lib/history';
import { LineChart, PeriodPicker } from '@/components/LineChart';
import { RADIUS, TEXT, useTheme } from '@/lib/theme';
import { BankDot, DayHeader, Empty, ErrorBox, Loading, TxRow } from '@/components/ui';
import { Card } from '@/components/surface';
import { Press, PressScale, Reveal, useAnimatedNumber } from '@/components/motion';
import { TopBar } from '@/components/page';
import { showAlert } from '@/lib/dialog';

/** Somme d'une journée, pour l'en-tête de section. */
function dayTotal(items: { amount_eur: number | null }[]): number | undefined {
  const known = items.filter((x) => x.amount_eur != null);
  if (!known.length) return undefined;
  return known.reduce((s, x) => s + (x.amount_eur ?? 0), 0);
}

export default function AccountDetail() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();

  const accounts = useLoad(fetchAccounts, [], 'accounts');
  const group = useMemo(() => groupAccounts(accounts.data ?? []).find((g) => g.key === id), [accounts.data, id]);
  const uids = group?.members.map((m) => m.uid) ?? [];
  const txs = useLoad(() => (uids.length ? fetchAccountTx(uids) : Promise.resolve([])), [uids.join(',')], `accountTx:${uids.join(',')}`);
  const sections = useMemo(() => byDay(txs.data ?? []), [txs.data]);

  // Historique (photo de 22 h) du groupe : somme de ses comptes (ex. Revolut EUR + USD).
  const [period, setPeriod] = useState<Period>('3M');
  const uidKey = uids.join(',');
  const history = useLoad(
    () => fetchWealthHistory(periodStart(period, isoDay(new Date())), { bankUids: uidKey ? uidKey.split(',') : [] }),
    [period, uidKey],
    `wealth:${period}:${uidKey}`,
  );
  const curve = useMemo(() => {
    const mine = new Set(uidKey.split(','));
    return accountSeries(history.data ?? [], (r) => mine.has(r.bank_uid ?? ''), 'value_eur');
  }, [history.data, uidKey]);

  if (!accounts.data && !accounts.error) return <Loading />;

  const refresh = async () => { await Promise.all([accounts.refresh(), txs.refresh(), history.refresh()]); };

  return (
    <SafeAreaView edges={['top']} style={[s.flex, { backgroundColor: t.bg }]}>
      <SectionList
        sections={sections}
        keyExtractor={(x) => String(x.id)}
        stickySectionHeadersEnabled
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={accounts.refreshing || txs.refreshing} onRefresh={refresh} tintColor={t.accent} colors={[t.accent]} progressBackgroundColor={t.card} />}
        ListHeaderComponent={
          <View>
            <Reveal>
              <TopBar backLabel="Comptes" />
            </Reveal>
            {accounts.error && <ErrorBox message={accounts.error} onRetry={accounts.reload} />}
            {accounts.data && !group && (
              <Empty icon="help-circle-outline" text="Ce compte n'existe plus (banque retirée ou compte masqué)." />
            )}

            {group && (
              <>
                <Reveal delay={40}>
                  <View style={s.head}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <BankDot bank={group.bank} size={48} />
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={[TEXT.h2, { color: t.text }]} numberOfLines={1}>{group.bank}</Text>
                        <Text style={[TEXT.small, { color: t.muted, marginTop: 1 }]} numberOfLines={1}>
                          {[group.name, maskIban(group.iban)].filter(Boolean).join(' · ')}
                        </Text>
                      </View>
                    </View>
                    <Balance amount={group.balanceEur} />
                    {group.members.length > 1 && (
                      <View style={s.currencies}>
                        {group.members.map((m) => (
                          <View key={m.uid} style={[s.currency, { borderColor: t.border, backgroundColor: t.surfaceAlt }]}>
                            <Text style={[TEXT.micro, { color: t.faint }]}>{m.currency}</Text>
                            <Text style={[TEXT.amountSmall, { color: t.text, fontSize: 12.5 }]}>
                              {money(m.current_balance ?? 0, m.currency ?? 'EUR')}
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                </Reveal>

                <Reveal delay={90} style={{ marginTop: 14, paddingHorizontal: 20 }}>
                  <Card padded>
                    <LineChart compact series={[{ points: curve, label: 'Solde' }]}
                      loading={!history.data} error={history.error} onRetry={history.reload} height={150} />
                    <PeriodPicker value={period} onChange={setPeriod} />
                  </Card>
                </Reveal>

                <Reveal delay={130} style={{ marginTop: 12, paddingHorizontal: 20 }}>
                  <BalanceEditor account={group.members[0]} onSaved={accounts.reload} />
                </Reveal>

                {group.error && (
                  <View style={{ paddingHorizontal: 20, marginTop: 12 }}>
                    <Text style={[TEXT.small, { color: t.danger }]}>{group.error}</Text>
                  </View>
                )}

                <Reveal delay={170} style={{ marginTop: 12, paddingHorizontal: 20 }}>
                  <ConsentBox bank={group.bank} until={group.consentUntil} onDone={refresh} />
                </Reveal>
              </>
            )}
            {txs.error && <ErrorBox message={txs.error} onRetry={txs.reload} />}
            {(txs.data?.length ?? 0) > 0 && (
              <Text style={[TEXT.label, { color: t.faint, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 4 }]}>Opérations</Text>
            )}
          </View>
        }
        renderSectionHeader={({ section }) => <DayHeader iso={section.title} total={dayTotal(section.data)} />}
        renderItem={({ item, index, section }) => (
          <TxRow tx={item} last={index === section.data.length - 1} />
        )}
        ListEmptyComponent={txs.data ? <Empty icon="receipt-outline" text="Aucune opération sur ce compte." /> : txs.error ? undefined : <Loading compact />}
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </SafeAreaView>
  );
}

/** Le solde en grand, animé à l'arrivée. */
function Balance({ amount }: { amount: number | null }) {
  const t = useTheme();
  const animated = useAnimatedNumber(amount);
  return (
    <Text style={[TEXT.display, { color: t.text, marginTop: 20, fontVariant: ['tabular-nums'] }]} numberOfLines={1} adjustsFontSizeToFit>
      {animated == null ? '— €' : money(animated)}
    </Text>
  );
}

/** Durée de l'accès bancaire et bouton pour le renouveler depuis l'app. */
function ConsentBox({ bank, until, onDone }: { bank: string; until: string | null; onDone: () => Promise<void> }) {
  const t = useTheme();
  const { busy, connect } = useConnectBank(onDone);
  const left = consentDaysLeft(until);
  const urgent = left != null && left <= CONSENT_WARN_DAYS;

  function confirm() {
    showAlert(
      `Reconnecter ${bank} ?`,
      'Tu vas te connecter sur le site de ta banque puis valider dans son app. Ton historique est conservé.',
      [{ text: 'Annuler', style: 'cancel' }, { text: 'Continuer', onPress: () => connect(bank) }],
    );
  }

  return (
    <Card>
      <View style={s.consent}>
        <View style={[s.consentIcon, { backgroundColor: urgent ? t.warnSoft : t.gainSoft }]}>
          <Ionicons name={urgent ? 'link-outline' : 'shield-checkmark-outline'} size={18} color={urgent ? t.warning : t.success} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[TEXT.bodyMedium, { color: t.text }]}>Accès bancaire</Text>
          <Text style={[TEXT.small, { color: urgent ? t.warning : t.muted, marginTop: 1 }]}>
            {left == null ? 'Date d’expiration inconnue'
              : left < 0 ? `Expiré le ${shortDate(until!)} · à reconnecter`
              : `Valable jusqu’au ${shortDate(until!)} (${left} j)`}
          </Text>
        </View>
        <PressScale onPress={confirm} disabled={!!busy}>
          <View style={[s.consentBtn, { borderColor: urgent ? t.accent : t.border, backgroundColor: urgent ? t.accentSoft : 'transparent' }]}>
            {busy
              ? <ActivityIndicator size="small" color={t.accent} />
              : <Text style={[TEXT.smallMedium, { color: t.accent }]}>Reconnecter</Text>}
          </View>
        </PressScale>
      </View>
    </Card>
  );
}

/** Explique d'où vient le solde, et permet de le corriger à la main si la banque en renvoie un faux. */
function BalanceEditor({ account, onSaved }: { account: AccountRow; onSaved: () => void }) {
  const t = useTheme();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');

  const info =
    account.balance_source === 'manual'
      ? `Solde saisi le ${shortDate(account.manual_balance_date!)} + opérations depuis`
      : account.balance_source === 'bank'
        ? `Solde donné par la banque · ${ago(account.balance_at)}`
        : 'La banque ne donne pas le solde : saisis-le une fois.';

  async function save(amount: number | null) {
    try {
      await setManualBalance(account.uid, amount);
      setEditing(false);
      onSaved();
    } catch (e) {
      showAlert('Erreur', e instanceof Error ? e.message : String(e));
    }
  }

  if (editing) {
    const parsed = Number(value.replace(/\s/g, '').replace(',', '.'));
    const valid = value.trim() !== '' && Number.isFinite(parsed);
    return (
      <Card padded>
        <Text style={[TEXT.small, { color: t.muted }]}>Solde actuel du compte (aujourd&apos;hui) :</Text>
        <View style={s.editRow}>
          <TextInput
            autoFocus keyboardType="decimal-pad" value={value} onChangeText={setValue}
            placeholder="0,00" placeholderTextColor={t.faint}
            style={[TEXT.body, s.input, { color: t.text, borderColor: t.border, backgroundColor: t.surfaceAlt }]}
          />
          <PressScale onPress={() => save(parsed)} disabled={!valid}>
            <View style={[s.btn, { backgroundColor: t.accent, opacity: valid ? 1 : 0.45 }]}>
              <Text style={[TEXT.smallMedium, { color: t.primaryText }]}>OK</Text>
            </View>
          </PressScale>
          <Press onPress={() => setEditing(false)} style={s.btn}>
            <Text style={[TEXT.smallMedium, { color: t.muted }]}>Annuler</Text>
          </Press>
        </View>
      </Card>
    );
  }

  return (
    <Card padded>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Ionicons name="information-circle-outline" size={15} color={t.faint} />
        <Text style={[TEXT.small, { color: t.muted, flex: 1 }]}>{info}</Text>
      </View>
      <View style={s.links}>
        <Press onPress={() => { setValue(''); setEditing(true); }} accessibilityRole="link">
          <Text style={[TEXT.smallMedium, { color: t.accent }]}>
            {account.balance_source == null ? 'Saisir le solde' : 'Corriger le solde'}
          </Text>
        </Press>
        {account.balance_source === 'manual' && account.balance != null && (
          <Press onPress={() => save(null)} accessibilityRole="link">
            <Text style={[TEXT.small, { color: t.muted }]}>Revenir au solde de la banque</Text>
          </Press>
        )}
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  head: { paddingHorizontal: 20, paddingTop: 18 },
  currencies: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 14 },
  currency: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: StyleSheet.hairlineWidth, borderRadius: RADIUS.pill, paddingHorizontal: 10, paddingVertical: 5 },
  consent: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  consentIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  consentBtn: { borderWidth: 1, borderRadius: RADIUS.pill, paddingHorizontal: 13, paddingVertical: 7, minWidth: 98, alignItems: 'center' },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  input: { flex: 1, borderWidth: 1, borderRadius: RADIUS.sm, paddingHorizontal: 12, paddingVertical: 10 },
  btn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: RADIUS.sm },
  links: { flexDirection: 'row', gap: 16, marginTop: 10, flexWrap: 'wrap' },
});
