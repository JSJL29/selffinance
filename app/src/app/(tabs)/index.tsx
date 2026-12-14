import { useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  AccountGroup, CONSENT_WARN_DAYS, consentDaysLeft, fetchAccounts, fetchSyncBudget, groupAccounts, syncNow, useLoad,
} from '@/lib/data';
import { ago, isoDay, money } from '@/lib/format';
import { variation } from '@/lib/chart';
import { accountSeries } from '@/lib/history';
import { fetchWealthHistory } from '@/lib/patrimoine';
import { supabase } from '@/lib/supabase';
import { GOLD, RADIUS, TEXT, useTheme } from '@/lib/theme';
import { BankDot, Empty, ErrorBox, Loading } from '@/components/ui';
import { Delta, GradientSurface, HeroCard, Sparkline } from '@/components/surface';
import { Press, PressScale, Reveal, useAnimatedNumber } from '@/components/motion';
import { showAlert } from '@/lib/dialog';

export default function Accounts() {
  const t = useTheme();
  const { data, error, refreshing, refresh, reload } = useLoad(fetchAccounts, [], 'accounts');
  const groups = useMemo(() => (data ? groupAccounts(data) : []), [data]);

  const total = groups.reduce((sum, g) => sum + (g.balanceEur ?? 0), 0);
  const lastSync = groups.reduce<string | null>((m, g) => (g.lastSyncAt && (!m || g.lastSyncAt > m) ? g.lastSyncAt : m), null);
  const missing = groups.filter((g) => g.balanceEur == null).length;

  // Courbe des comptes bancaires sur un mois : la variation donne vie au total.
  const history = useLoad(() => fetchWealthHistory(periodStartMonth()), [], 'wealth:bank1M');
  const curve = useMemo(() => {
    const uids = new Set((data ?? []).filter((a) => !a.hidden).map((a) => a.uid));
    if (!uids.size) return null;
    const pts = accountSeries(history.data ?? [], (r) => !!r.bank_uid && uids.has(r.bank_uid), 'value_eur');
    const known = pts.filter((p): p is { date: string; value: number; doubtful: boolean } => p.value != null);
    return { values: known.map((p) => p.value), change: variation(pts) };
  }, [history.data, data]);

  if (!data && !error) return <Loading />;

  return (
    <SafeAreaView edges={['top']} style={[s.flex, { backgroundColor: t.bg }]}>
      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={t.accent} colors={[t.accent]} progressBackgroundColor={t.card} />}
      >
        <Reveal>
          <View style={s.titleRow}>
            <View style={s.grow}>
              <Text style={[TEXT.label, { color: t.faint }]}>{todayLabel()}</Text>
              <Text style={[TEXT.h1, { color: t.text, marginTop: 2 }]}>Comptes</Text>
            </View>
            <Press
              onPress={() => router.push('/settings')}
              accessibilityLabel="Réglages de synchronisation"
              style={[s.iconBtn, { borderColor: t.border, backgroundColor: t.card }]}
            >
              <Ionicons name="options-outline" size={19} color={t.text} />
            </Press>
          </View>
        </Reveal>

        <Reveal delay={60}>
          <TotalHero
            total={total}
            change={curve?.change ?? null}
            values={curve?.values ?? []}
            lastSync={lastSync}
            missing={missing}
            onDone={reload}
          />
        </Reveal>

        {error && <ErrorBox message={error} onRetry={reload} />}

        <Reveal delay={120} style={{ marginTop: 26 }}>
          <View style={s.sectionHead}>
            <Text style={[TEXT.label, { color: t.faint }]}>Banques</Text>
            <View style={s.grow} />
            <Text style={[TEXT.small, { color: t.faint }]}>
              {groups.length} banque{groups.length > 1 ? 's' : ''}
            </Text>
          </View>
        </Reveal>

        {groups.length === 0 && !error && (
          <Empty
            icon="link-outline"
            text="Aucune banque connectée pour l'instant. Relie ton premier compte : tes opérations arriveront toutes seules."
            action={{ label: 'Ajouter une banque', onPress: () => router.push('/add-bank') }}
          />
        )}

        {groups.map((g, i) => (
          <Reveal key={g.key} delay={140 + Math.min(i, 6) * 40}>
            <BankCard g={g} />
          </Reveal>
        ))}

        <Reveal delay={200}>
          <Press
            onPress={() => router.push('/add-bank')}
            style={[s.addBank, { borderColor: t.accentBorder, backgroundColor: t.accentSoft }]}
          >
            <Ionicons name="add" size={18} color={t.accent} />
            <Text style={[TEXT.bodyMedium, { color: t.accent }]}>Ajouter une banque</Text>
          </Press>
        </Reveal>

        <Press onPress={() => supabase.auth.signOut()} style={s.signOut} accessibilityLabel="Se déconnecter">
          <Text style={[TEXT.small, { color: t.faint, textAlign: 'center' }]}>Se déconnecter</Text>
        </Press>
      </ScrollView>
    </SafeAreaView>
  );
}

function periodStartMonth(): string {
  const d = new Date();
  const t = new Date(d.getFullYear(), d.getMonth(), 1);
  return isoDay(t);
}

function todayLabel(): string {
  const s = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Le grand total, en chiffres serif animés, sa variation du mois, l'étincelle et la synchro. */
function TotalHero({ total, change, values, lastSync, missing, onDone }: {
  total: number; change: { abs: number; pct: number | null } | null; values: number[];
  lastSync: string | null; missing: number; onDone: () => Promise<void>;
}) {
  const t = useTheme();
  const animated = useAnimatedNumber(total);
  const budget = useLoad(fetchSyncBudget, []);
  const [busy, setBusy] = useState(false);
  const left = budget.data?.manual_left ?? null;
  const next = budget.data?.next_auto;
  const disabled = busy || !left;

  async function run() {
    setBusy(true);
    const err = await syncNow();
    await Promise.all([onDone(), budget.reload()]);
    setBusy(false);
    if (err) showAlert('Synchronisation', err);
  }

  function confirm() {
    showAlert(
      'Synchroniser maintenant ?',
      `Les banques limitent les accès à 4 par jour, synchros automatiques comprises. Il te restera ${left! - 1} synchro${left! - 1 > 1 ? 's' : ''} manuelle${left! - 1 > 1 ? 's' : ''} aujourd'hui.`,
      [{ text: 'Annuler', style: 'cancel' }, { text: 'Synchroniser', onPress: run }],
    );
  }

  const caption = busy
    ? 'Environ 20 secondes'
    : left == null
      ? 'Budget de synchro indisponible'
      : left === 0
        ? `Plus de synchro manuelle aujourd'hui${next != null ? ` · prochaine auto ${next} h` : ''}`
        : `${left} synchro${left > 1 ? 's' : ''} restante${left > 1 ? 's' : ''}${next != null ? ` · auto ${next} h` : ''}`;

  return (
    <HeroCard style={{ marginTop: 18 }}>
      <View style={s.heroTop}>
        <View style={[s.grow, { paddingRight: 8 }]}>
          <Text style={[TEXT.label, { color: t.heroMuted }]}>Comptes bancaires</Text>
          <Text style={[TEXT.display, { color: t.heroText, marginTop: 6, fontVariant: ['tabular-nums'] }]} numberOfLines={1} adjustsFontSizeToFit>
            {money(animated ?? total)}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
            {change ? (
              <>
                <Delta value={change.abs} rate={change.pct} />
                <Text style={[TEXT.micro, { color: t.heroMuted }]}>sur 1 mois</Text>
              </>
            ) : null}
          </View>
        </View>
        {values.length > 1 && (
          <View style={{ marginTop: 6, marginRight: 2 }}>
            <Sparkline values={values} width={80} height={46} color={t.heroLine} />
          </View>
        )}
      </View>

      <View style={[s.heroDivider, { backgroundColor: 'rgba(248,245,239,0.12)' }]} />

      <View style={s.heroBottom}>
        <View style={[s.grow, { paddingRight: 12 }]}>
          <Text style={[TEXT.small, { color: t.heroMuted }]} numberOfLines={1}>
            Mis à jour {ago(lastSync)}
          </Text>
          <Text style={[TEXT.micro, { color: 'rgba(248,245,239,0.44)', marginTop: 2, fontSize: 10.5 }]} numberOfLines={1}>
            {missing > 0 ? `${missing} solde${missing > 1 ? 's' : ''} à saisir · ${caption}` : caption}
          </Text>
        </View>
        <PressScale onPress={confirm} disabled={disabled} accessibilityLabel="Synchroniser maintenant">
          <GradientSurface colors={GOLD} radius={RADIUS.pill} style={{ opacity: disabled && !busy ? 0.45 : 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 15, paddingVertical: 10 }}>
              {busy
                ? <ActivityIndicator size="small" color="#20180C" />
                : <Ionicons name="sync" size={14} color="#20180C" />}
              <Text style={[TEXT.smallMedium, { color: '#20180C' }]}>{busy ? 'En cours…' : 'Synchroniser'}</Text>
            </View>
          </GradientSurface>
        </PressScale>
      </View>
    </HeroCard>
  );
}

function BankCard({ g }: { g: AccountGroup }) {
  const t = useTheme();
  const others = g.members.filter((m) => m.currency && m.currency !== 'EUR' && (m.current_balance ?? 0) !== 0);
  const sub = [g.name, ...others.map((m) => money(m.current_balance ?? 0, m.currency ?? 'EUR'))].join(' · ');
  const manual = g.members.some((m) => m.balance_source === 'manual');
  const consentLeft = consentDaysLeft(g.consentUntil);
  const warn = consentLeft != null && consentLeft <= CONSENT_WARN_DAYS;
  return (
    <Press
      onPress={() => router.push({ pathname: '/account/[id]', params: { id: g.key } })}
      accessibilityLabel={`${g.bank}, ${money(g.balanceEur ?? 0)}`}
    >
      {(pressed) => (
        <View style={[s.bank, {
          backgroundColor: pressed ? t.surfaceAlt : t.card,
          borderColor: t.hairline,
        }]}>
          <View style={s.bankTop}>
            <BankDot bank={g.bank} size={44} />
            <View style={[s.grow, { marginLeft: 13 }]}>
              <Text style={[TEXT.title, { color: t.text }]} numberOfLines={1}>{g.bank}</Text>
              <Text style={[TEXT.small, { color: t.muted, marginTop: 1 }]} numberOfLines={1}>{sub}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[TEXT.amount, { color: t.text }]}>
                {g.balanceEur == null ? '— €' : money(g.balanceEur)}
              </Text>
              {manual && <Text style={[TEXT.micro, { color: t.faint, marginTop: 2, fontSize: 10.5 }]}>saisi + opérations</Text>}
            </View>
          </View>
          {(warn || g.error) && (
            <View style={[s.bankWarn, { backgroundColor: warn ? t.warnSoft : t.lossSoft, marginTop: 12 }]}>
              <Ionicons name={warn ? 'link-outline' : 'warning-outline'} size={13} color={warn ? t.warning : t.danger} />
              <Text style={[TEXT.micro, { color: warn ? t.warning : t.danger }]} numberOfLines={1}>
                {warn
                  ? consentLeft! < 0 ? 'Accès expiré · à reconnecter' : `Accès expire dans ${consentLeft} j · à reconnecter`
                  : 'Synchro en erreur'}
              </Text>
            </View>
          )}
        </View>
      )}
    </Press>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: 130 },
  titleRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 14 },
  grow: { flex: 1, minWidth: 0 },
  iconBtn: { width: 40, height: 40, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start' },
  heroDivider: { height: StyleSheet.hairlineWidth, marginVertical: 16 },
  heroBottom: { flexDirection: 'row', alignItems: 'flex-end' },
  sectionHead: { flexDirection: 'row', alignItems: 'baseline', paddingHorizontal: 20, paddingBottom: 10 },
  bank: { marginHorizontal: 20, marginBottom: 10, borderRadius: RADIUS.lg, borderWidth: StyleSheet.hairlineWidth, padding: 14 },
  bankTop: { flexDirection: 'row', alignItems: 'center' },
  bankWarn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 9, paddingHorizontal: 9, paddingVertical: 6 },
  addBank: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginHorizontal: 20, marginTop: 12, paddingVertical: 15, borderRadius: RADIUS.lg,
    borderWidth: 1, borderStyle: 'dashed',
  },
  signOut: { paddingVertical: 26 },
});
