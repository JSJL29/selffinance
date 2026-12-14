import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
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
import { bankShortName, RADIUS, TEXT, useTheme } from '@/lib/theme';
import { type Category, budgetFlow, catalog, categorize, choiceKeys, choiceOf, isCustom, isSpending, nextColor } from '@/lib/categories';
import { SpendingFlow } from '@/components/SpendingFlow';
import { CategoryPicker } from '@/components/CategoryPicker';
import { TransferPicker } from '@/components/TransferPicker';
import { Chip, DayHeader, Empty, ErrorBox, Loading, TransferRow, TxRow } from '@/components/ui';
import { Card } from '@/components/surface';
import { Press, PressScale, Reveal } from '@/components/motion';

// Choix « masquer les virements internes », gardé sur l'appareil (stockage local, peut être indisponible).
const HIDE_KEY = 'transactions.hideInternal';
const FLOW_KEY = 'transactions.flowOpen';
const readFlow = () => { try { return localStorage.getItem(FLOW_KEY) === '1'; } catch { return false; } };
const writeFlow = (v: boolean) => { try { localStorage.setItem(FLOW_KEY, v ? '1' : '0'); } catch { /* sans effet */ } };
const readHide = () => { try { return localStorage.getItem(HIDE_KEY) === '1'; } catch { return false; } };
const writeHide = (v: boolean) => { try { localStorage.setItem(HIDE_KEY, v ? '1' : '0'); } catch { /* sans effet */ } };

const itemKey = (i: ListItem) => (i.kind === 'tx' ? String(i.tx.id) : `v${i.out.id}-${i.in.id}`);

const ALL = 'Tous';

/** Somme d'une journée (hors virements internes), pour l'en-tête de section. */
function dayTotal(items: ListItem[]): number | undefined {
  let total = 0;
  let any = false;
  for (const i of items) {
    if (i.kind !== 'tx' || i.tx.is_internal || i.tx.amount_eur == null) continue;
    total += i.tx.amount_eur;
    any = true;
  }
  return any ? total : undefined;
}

export default function Transactions() {
  const t = useTheme();
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [bank, setBank] = useState(ALL);
  const [query, setQuery] = useState('');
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
  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return byBank;
    const num = q.replace(/\s/g, '').replace(',', '.');
    return byBank.filter((x) => {
      const hay = [x.counterparty, x.description, x.bank, x.currency].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q) || String(x.amount).replace('.', ',').includes(num) || String(x.amount).includes(num);
    });
  }, [byBank, query]);
  const shown = useMemo(() => {
    const ids = node ? budget.members.get(node) : null;
    return ids ? searched.filter((x) => ids.has(x.id)) : searched;
  }, [searched, node, budget]);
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
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={t.accent} colors={[t.accent]} progressBackgroundColor={t.card} />}
        ListHeaderComponent={
          <View>
            <Reveal>
              <View style={s.header}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={[TEXT.label, { color: t.faint }]}>Transactions</Text>
                  <View style={s.grow} />
                  <Press
                    onPress={toggleHide} hitSlop={8}
                    accessibilityLabel={hideInternal ? 'Afficher les virements internes' : 'Masquer les virements internes'}
                    accessibilityRole="switch"
                    accessibilityState={{ checked: hideInternal }}
                  >
                    <View style={[s.eye, { borderColor: hideInternal ? t.accentBorder : t.border, backgroundColor: hideInternal ? t.accentSoft : 'transparent' }]}>
                      <Ionicons name={hideInternal ? 'eye-off-outline' : 'eye-outline'} size={14} color={hideInternal ? t.accent : t.muted} />
                      <Text style={[TEXT.micro, { color: hideInternal ? t.accent : t.muted }]}>
                        {hideInternal ? 'internes masqués' : 'internes visibles'}
                      </Text>
                    </View>
                  </Press>
                </View>

                <View style={s.monthRow}>
                  <PressScale onPress={() => shift(-1)} accessibilityLabel="Mois précédent">
                    <View style={[s.arrow, { borderColor: t.border, backgroundColor: t.card }]}>
                      <Ionicons name="chevron-back" size={17} color={t.text} />
                    </View>
                  </PressScale>
                  <Text style={[TEXT.h1, { color: t.text, fontSize: 28, flex: 1, textAlign: 'center' }]} numberOfLines={1}>
                    {monthLabel(month)}
                  </Text>
                  <PressScale onPress={() => shift(1)} disabled={isCurrent} accessibilityLabel="Mois suivant">
                    <View style={[s.arrow, { borderColor: t.border, backgroundColor: t.card, opacity: isCurrent ? 0.4 : 1 }]}>
                      <Ionicons name="chevron-forward" size={17} color={t.text} />
                    </View>
                  </PressScale>
                </View>

                <View style={s.totalRow}>
                  <View style={s.grow}>
                    <Text style={[TEXT.label, { color: t.faint }]}>Dépenses</Text>
                    <Text style={[TEXT.displaySmall, { color: t.text, marginTop: 2 }]} numberOfLines={1} adjustsFontSizeToFit>
                      {money(Math.abs(spent))}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 3 }}>
                    <Text style={[TEXT.label, { color: t.faint }]}>Rentrées</Text>
                    <Text style={[TEXT.amount, { color: received > 0 ? t.success : t.muted }]}>
                      {money(received, 'EUR', { sign: true })}
                    </Text>
                  </View>
                </View>
              </View>
            </Reveal>

            <Reveal delay={50}>
              <View style={[s.search, { backgroundColor: t.surfaceAlt, borderColor: t.border }]}>
                <Ionicons name="search" size={16} color={t.faint} />
                <TextInput
                  value={query} onChangeText={setQuery} placeholder="Rechercher une opération, une banque…"
                  placeholderTextColor={t.faint}
                  style={[TEXT.body, { flex: 1, color: t.text, paddingVertical: 0 }]}
                  autoCorrect={false} autoCapitalize="none" returnKeyType="search"
                  accessibilityLabel="Rechercher une opération"
                />
                {query.length > 0 && (
                  <Press onPress={() => setQuery('')} accessibilityLabel="Effacer la recherche">
                    <Ionicons name="close-circle" size={17} color={t.faint} />
                  </Press>
                )}
              </View>
            </Reveal>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
              <Chip label={ALL} on={bank === ALL} onPress={() => setBank(ALL)} />
              {banks.map((b) => (
                <Chip key={b} label={bankShortName(b)} on={bank === b} onPress={() => setBank(b)} />
              ))}
            </ScrollView>

            {budget.nodes.length > 0 && (
              <Reveal delay={90}>
                <BudgetCard budget={budget} node={node} onSelect={setSel} />
              </Reveal>
            )}

            {error && <ErrorBox message={error} onRetry={reload} />}
            {query.trim() !== '' && (
              <View style={{ paddingHorizontal: 20, paddingTop: 14 }}>
                <Text style={[TEXT.small, { color: t.faint }]}>
                  {shown.length} résultat{shown.length > 1 ? 's' : ''} pour « {query.trim()} »
                </Text>
              </View>
            )}
          </View>
        }
        renderSectionHeader={({ section }) => <DayHeader iso={section.title} total={dayTotal(section.data)} />}
        renderItem={({ item, index, section }) => (item.kind === 'tx'
          ? (
            <Press
              onPress={() => (isSpending(item.tx) ? setEditing(item.tx) : setTransferring(item.tx))}
              accessibilityHint={isSpending(item.tx) ? 'Changer la catégorie ou classer en virement interne' : 'Classer en virement interne'}
            >
              {(pressed) => (
                <View style={{ backgroundColor: pressed ? t.surfaceAlt : 'transparent' }}>
                  <TxRow
                    tx={item.tx}
                    showBank
                    category={categorize(item.tx, manualCats, cat)}
                    last={index === section.data.length - 1}
                  />
                </View>
              )}
            </Press>
          )
          : (
            <View>
              <TransferRow out={item.out} in={item.in} last={index === section.data.length - 1} />
            </View>
          ))}
        ListEmptyComponent={data
          ? (
            <Empty
              icon={query ? 'search-outline' : 'receipt-outline'}
              text={query
                ? `Rien ne correspond à « ${query.trim()} » ce mois-ci.`
                : 'Aucune opération ce mois-ci.'}
            />
          )
          : error ? undefined : <Loading compact />}
        contentContainerStyle={{ paddingBottom: 130 }}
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

/** « Où part l'argent » : la répartition toujours lisible, le diagramme de flux sur demande. */
function BudgetCard({ budget, node, onSelect }: {
  budget: ReturnType<typeof budgetFlow>; node: string | null; onSelect: (id: string | null) => void;
}) {
  const t = useTheme();
  const [open, setOpen] = useState(readFlow);
  const toggle = () => setOpen((v) => { writeFlow(!v); return !v; });
  const groups = budget.nodes
    .filter((n) => n.col === 2 && n.id !== 'reste')
    .sort((a, b) => b.value - a.value);

  const reste = budget.nodes.find((n) => n.id === 'reste')?.value ?? 0;
  const parts = [...groups.map((g) => ({ value: g.value, color: g.color, label: g.label }))];
  if (reste > 0) parts.push({ value: reste, color: t.success, label: 'Disponible' });
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 8 }}>
      <Card>
        <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text style={[TEXT.title, { color: t.text }]}>{'Où part l\'argent'}</Text>
            <View style={s.grow} />
            <Text style={[TEXT.micro, { color: t.faint }]} numberOfLines={1}>
              {money(budget.income)} rentrés
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 3, height: 9, borderRadius: 5, overflow: 'hidden', marginTop: 12 }}>
            {parts.map((p) => (
              <View key={p.label} style={{ flex: Math.max(p.value, 0.0001), backgroundColor: p.color, borderRadius: 5 }} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
            {parts.slice(0, 5).map((p) => (
              <View key={p.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: p.color }} />
                <Text style={[TEXT.micro, { color: t.muted, fontSize: 11 }]} numberOfLines={1}>{p.label}</Text>
                <Text style={[TEXT.amountSmall, { color: t.text, fontSize: 11 }]}>{money(p.value)}</Text>
              </View>
            ))}
          </View>
        </View>

        <Press onPress={toggle} style={{ marginTop: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10 }}>
            <Ionicons name={open ? 'chevron-up' : 'analytics-outline'} size={14} color={t.accent} />
            <Text style={[TEXT.smallMedium, { color: t.accent }]}>
              {open ? 'Réduire le diagramme' : 'Voir le diagramme de flux'}
            </Text>
          </View>
        </Press>

        {open && <SpendingFlow budget={budget} selected={node} onSelect={onSelect} />}
      </Card>
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 14 },
  grow: { flex: 1 },
  eye: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: RADIUS.pill, paddingHorizontal: 10, paddingVertical: 5 },
  monthRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  arrow: { width: 34, height: 34, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  totalRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 14, gap: 12 },
  chips: { gap: 7, paddingHorizontal: 20, paddingVertical: 2 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 20, marginTop: 16, paddingHorizontal: 13, paddingVertical: 11, borderRadius: RADIUS.md, borderWidth: StyleSheet.hairlineWidth },
});
