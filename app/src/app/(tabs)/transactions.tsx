import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  type Tx, addCategory, deleteCategory, fetchCustomCategories, fetchMonthTx, fetchTxCategories, fetchTxTransfers,
  hideCategory, setTxCategory, setTxTransfer, unhideCategories, useLoad,
} from '@/lib/data';
import { showAlert } from '@/lib/dialog';
import { type ListItem, groupByDay, pairTransfers, withoutInternal } from '@/lib/transfers';
import { fetchManualAccounts } from '@/lib/patrimoine';
import { money, monthLabel } from '@/lib/format';
import { bankShortName, useTheme } from '@/lib/theme';
import { type Category, budgetFlow, catalog, categorize, choiceKeys, choiceOf, isCustom, isSpending, nextColor } from '@/lib/categories';
import { SpendingFlow } from '@/components/SpendingFlow';
import { CategoryPicker } from '@/components/CategoryPicker';
import { TransferPicker } from '@/components/TransferPicker';
import { Chip, DayHeader, Empty, ErrorBox, Loading, TransferRow, TxRow } from '@/components/ui';

// Choix « masquer les virements internes », gardé sur l'appareil (stockage local, peut être indisponible).
const HIDE_KEY = 'transactions.hideInternal';
const readHide = () => { try { return localStorage.getItem(HIDE_KEY) === '1'; } catch { return false; } };
const writeHide = (v: boolean) => { try { localStorage.setItem(HIDE_KEY, v ? '1' : '0'); } catch { /* sans effet */ } };

const itemKey = (i: ListItem) => (i.kind === 'tx' ? String(i.tx.id) : `v${i.out.id}-${i.in.id}`);

const ALL = 'Tous';

export default function Transactions() {
  const t = useTheme();
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [bank, setBank] = useState(ALL);
  const { data, error, refreshing, refresh, reload } = useLoad(() => fetchMonthTx(month), [month.getTime()], `tx:${month.getFullYear()}-${month.getMonth() + 1}`);

  const banks = useMemo(() => [...new Set((data ?? []).map((x) => x.bank))].sort((a, b) => a.localeCompare(b, 'fr')), [data]);
  const byBank = useMemo(() => (data ?? []).filter((x) => bank === ALL || x.bank === bank), [data, bank]);
  // Les virements vers un compte manuel (Livret A, PEA…) : épargne dans le diagramme ; sans contrepartie
  // bancaire, ils ne sont jamais appariés dans la liste.
  const manual = useLoad(fetchManualAccounts, [], 'manualAccounts');
  const manualNames = useMemo(() => new Set((manual.data ?? []).map((m) => m.name)), [manual.data]);
  const [hideInternal, setHideInternal] = useState(readHide);
  const toggleHide = () => setHideInternal((v) => { writeHide(!v); return !v; });
  // Où part l'argent : toucher un bloc ne garde que ses opérations (filtre oublié si le bloc disparaît du mois).
  // Internes masqués : ni épargne ni « Repris », seulement rentrées → dépenses → disponible.
  // Catégories corrigées à la main : toucher une dépense de la liste ouvre le choix.
  const txCats = useLoad(fetchTxCategories, [], 'txCategories');
  const manualCats = useMemo(() => new Map(txCats.data ?? []), [txCats.data]);
  const [editing, setEditing] = useState<Tx | null>(null);
  const pick = async (category: string | null) => {
    const tx = editing;
    setEditing(null);
    if (!tx) return;
    try { await setTxCategory(choiceKeys(tx), category); txCats.reload(); }
    catch (e) { showAlert('Catégorie non enregistrée', e instanceof Error ? e.message : String(e)); }
  };
  // Classer une opération en virement interne (vers Livret A, PEA… ou entre banques) : le solde du compte suit.
  const txTransfers = useLoad(fetchTxTransfers, [], 'txTransfers');
  const manualTransfers = useMemo(() => new Map(txTransfers.data ?? []), [txTransfers.data]);
  const transferTargets = useMemo(() => (manual.data ?? []).filter((m) => !m.sync_source), [manual.data]);
  const [transferring, setTransferring] = useState<Tx | null>(null);
  const pickTransfer = async (target: string | null | undefined) => {
    const tx = transferring;
    setTransferring(null);
    if (!tx) return;
    try { await setTxTransfer(choiceKeys(tx), target); txTransfers.reload(); reload(); manual.reload(); }
    catch (e) { showAlert('Virement non classé', e instanceof Error ? e.message : String(e)); }
  };
  // Catégories créées / masquées par l'utilisateur.
  const customCats = useLoad(fetchCustomCategories, [], 'customCategories');
  const cat = useMemo(() => catalog(customCats.data ?? []), [customCats.data]);
  const run = async (title: string, f: () => Promise<void>) => {
    try { await f(); customCats.reload(); txCats.reload(); }
    catch (e) { showAlert(title, e instanceof Error ? e.message : String(e)); }
  };
  const createCat = (label: string, group: string) => run('Catégorie non créée', () =>
    addCategory(label, group, nextColor((customCats.data ?? []).filter((r) => isCustom(r.key)).length)));
  const removeCat = (c: Category) => (isCustom(c.key)
    ? showAlert(`Supprimer « ${c.label} » ?`, 'Ses opérations repasseront en catégorie automatique.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => run('Catégorie non supprimée', () => deleteCategory(c.key)) },
    ])
    : run('Catégorie non masquée', () => hideCategory(c.key)));
  const budget = useMemo(() => {
    const items = pairTransfers(byBank, manualNames);
    return budgetFlow(hideInternal ? withoutInternal(items) : items, manualCats, cat);
  }, [byBank, manualNames, hideInternal, manualCats, cat]);
  const [sel, setSel] = useState<string | null>(null);
  const node = budget.nodes.some((n) => n.id === sel) ? sel : null;
  const shown = useMemo(() => {
    const ids = node ? budget.members.get(node) : null;
    return ids ? byBank.filter((x) => ids.has(x.id)) : byBank;
  }, [byBank, node, budget]);
  // Virement SG → BNP : les deux opérations réunies en une ligne (totaux inchangés, les internes en sont exclus).
  const sections = useMemo(() => {
    const items = pairTransfers(shown, manualNames);
    return groupByDay(hideInternal ? withoutInternal(items) : items);
  }, [shown, manualNames, hideInternal]);

  // Opération sans taux de change connu : exclue des totaux plutôt que comptée en euros.
  const spent = byBank.filter((x) => !x.is_internal && x.amount < 0).reduce((sum, x) => sum + (x.amount_eur ?? 0), 0);
  const received = byBank.filter((x) => !x.is_internal && x.amount > 0).reduce((sum, x) => sum + (x.amount_eur ?? 0), 0);

  const now = new Date();
  const isCurrent = month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth();
  const shift = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  return (
    <SafeAreaView edges={['top']} style={[s.flex, { backgroundColor: t.bg }]}>
      <SectionList
        sections={sections}
        keyExtractor={itemKey}
        stickySectionHeadersEnabled
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={t.primary} colors={[t.primary]} />}
        ListHeaderComponent={
          <View>
            <View style={s.header}>
              <Text style={[s.title, { color: t.text }]}>Toutes les transactions</Text>
              <View style={s.monthRow}>
                <Pressable onPress={() => shift(-1)} hitSlop={12}><Ionicons name="chevron-back" size={20} color={t.primary} /></Pressable>
                <Text style={[s.month, { color: t.text }]}>{monthLabel(month)}</Text>
                <Pressable onPress={() => shift(1)} disabled={isCurrent} hitSlop={12}>
                  <Ionicons name="chevron-forward" size={20} color={isCurrent ? t.border : t.primary} />
                </Pressable>
              </View>
              <Text style={[s.small, { color: t.muted }]}>Dépenses hors virements internes</Text>
              <View style={s.totalRow}>
                <Text style={[s.big, { color: t.text }]}>{money(spent)}</Text>
                <Pressable
                  onPress={toggleHide} hitSlop={8}
                  accessibilityRole="switch" accessibilityState={{ checked: hideInternal }}
                  accessibilityLabel="Masquer les virements internes"
                  style={[s.hideBtn, { borderColor: hideInternal ? t.primary : t.border, backgroundColor: hideInternal ? t.tag : 'transparent' }]}>
                  <Ionicons name={hideInternal ? 'eye-off-outline' : 'eye-outline'} size={16} color={hideInternal ? t.primary : t.muted} />
                  <Text style={{ color: hideInternal ? t.primary : t.muted, fontSize: 13, fontWeight: '600' }}>
                    {hideInternal ? 'Internes masqués' : 'Internes visibles'}
                  </Text>
                </Pressable>
              </View>
              {received > 0 && <Text style={[s.small, { color: t.success }]}>Rentrées : {money(received, 'EUR', { sign: true })}</Text>}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
              {[ALL, ...banks].map((b) => (
                <Chip key={b} label={b === ALL ? b : bankShortName(b)} on={bank === b} onPress={() => setBank(b)} />
              ))}
            </ScrollView>
            <SpendingFlow budget={budget} selected={node} onSelect={setSel} />
            {error && <ErrorBox message={error} onRetry={reload} />}
          </View>
        }
        renderSectionHeader={({ section }) => <DayHeader iso={section.title} />}
        renderItem={({ item }) => (item.kind === 'tx'
          ? (
            <Pressable
              onPress={() => (isSpending(item.tx) ? setEditing(item.tx) : setTransferring(item.tx))}
              accessibilityHint={isSpending(item.tx) ? 'Changer la catégorie ou classer en virement interne' : 'Classer en virement interne'}>
              <TxRow tx={item.tx} showBank />
            </Pressable>
          )
          : <TransferRow out={item.out} in={item.in} />)}
        ListEmptyComponent={data ? <Empty text="Aucune opération ce mois-ci." /> : error ? undefined : <Loading compact />}
        contentContainerStyle={{ paddingBottom: 32 }}
      />
      <CategoryPicker
        tx={editing} current={editing && categorize(editing, manualCats, cat).key} catalog={cat}
        manual={!!editing && choiceOf(editing, manualCats) !== undefined} onPick={pick} onClose={() => setEditing(null)}
        onTransfer={() => { setTransferring(editing); setEditing(null); }}
        onCreate={createCat} onRemove={removeCat} onUnhide={() => run('Catégories non réaffichées', unhideCategories)}
      />
      <TransferPicker
        tx={transferring} accounts={transferTargets} onPick={pickTransfer} onClose={() => setTransferring(null)}
        current={transferring ? choiceOf(transferring, manualTransfers) : undefined}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 8 },
  title: { fontSize: 22, fontWeight: '700' },
  monthRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10, marginBottom: 6 },
  month: { fontSize: 16, fontWeight: '600', minWidth: 130, textAlign: 'center' },
  small: { fontSize: 13 },
  big: { fontSize: 34, fontWeight: '700', marginVertical: 2, fontVariant: ['tabular-nums'] },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  hideBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  chips: { gap: 8, paddingHorizontal: 20, paddingVertical: 8 },
});
