// Corriger la catégorie d'une dépense (diagramme « Où part l'argent ») : feuille en bas de l'écran.
// On y crée aussi ses catégories, supprime celles qu'on a créées et masque les catégories fixes.
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { type Tx, txTitle } from '@/lib/data';
import { type Catalog, type Category, GROUPS, OTHER, groupLabel, isCustom } from '@/lib/categories';
import { money } from '@/lib/format';
import { useTheme } from '@/lib/theme';
import { Chip } from '@/components/ui';

type Props = {
  tx: Tx | null;
  current: string | null;
  /** Catégorie choisie à la main (sinon devinée) : propose « Automatique ». */
  manual: boolean;
  catalog: Catalog;
  onPick: (category: string | null) => void;
  /** Ouvre le classement « virement interne » de cette opération. */
  onTransfer: () => void;
  onCreate: (label: string, group: string) => void;
  /** Catégorie créée : supprimée ; catégorie fixe : masquée. */
  onRemove: (c: Category) => void;
  onUnhide: () => void;
  onClose: () => void;
};

export function CategoryPicker({ tx, current, manual, catalog, onPick, onTransfer, onCreate, onRemove, onUnhide, onClose }: Props) {
  const t = useTheme();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [group, setGroup] = useState('quotidien');
  const close = () => { setCreating(false); setName(''); onClose(); };
  const create = () => {
    if (!name.trim()) return;
    onCreate(name.trim(), group);
    setCreating(false);
    setName('');
  };
  return (
    <Modal visible={!!tx} transparent animationType="slide" onRequestClose={close}>
      <Pressable style={s.backdrop} onPress={close} accessibilityLabel="Fermer" />
      <View style={[s.sheet, { backgroundColor: t.card, borderColor: t.border }]}>
        {tx && (
          <View style={s.headBox}>
            <Text style={[s.head, { color: t.text }]} numberOfLines={1}>
              {txTitle(tx)} · {money(tx.amount, tx.currency, { sign: true })}
            </Text>
            <Text style={[s.memo, { color: t.muted }]}>
              {tx.rule_key ? 'Mémorisé pour les opérations comme celle-ci' : 'Libellé trop générique : cette opération seulement'}
            </Text>
          </View>
        )}
        <ScrollView keyboardShouldPersistTaps="handled">
          <Row label="C'est un virement interne…" on={false} onPress={onTransfer} icon="swap-horizontal" />
          {manual && (
            <Row label="Automatique (d'après le libellé)" on={false} onPress={() => onPick(null)} icon="refresh" />
          )}
          {catalog.all.map((c) => (
            <Row
              key={c.key} on={c.key === current} color={c.color} onPress={() => onPick(c.key)}
              label={groupLabel(c.group) === c.label ? c.label : `${groupLabel(c.group)} › ${c.label}`}
              onRemove={c.key === OTHER.key ? undefined : () => onRemove(c)} custom={isCustom(c.key)}
            />
          ))}
          {creating ? (
            <View style={[s.form, { borderColor: t.border }]}>
              <TextInput
                value={name} onChangeText={setName} placeholder="Nom de la catégorie" placeholderTextColor={t.muted}
                maxLength={40} autoFocus onSubmitEditing={create} accessibilityLabel="Nom de la catégorie"
                style={[s.input, { color: t.text, borderColor: t.border }]}
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
                {GROUPS.map((g) => <Chip key={g.key} label={g.label} on={group === g.key} onPress={() => setGroup(g.key)} />)}
              </ScrollView>
              <Pressable onPress={create} disabled={!name.trim()} style={[s.btn, { backgroundColor: name.trim() ? t.primary : t.border }]}>
                <Text style={s.btnText}>Créer</Text>
              </Pressable>
            </View>
          ) : (
            <Row label="Nouvelle catégorie" on={false} onPress={() => setCreating(true)} icon="add" />
          )}
          {catalog.hidden.size > 0 && (
            <Row label={`Réafficher les catégories masquées (${catalog.hidden.size})`} on={false} onPress={onUnhide} icon="eye-outline" />
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

type Icon = 'refresh' | 'swap-horizontal' | 'add' | 'eye-outline';

function Row({ label, on, color, icon, onPress, onRemove, custom }: {
  label: string; on: boolean; color?: string; icon?: Icon; onPress: () => void; onRemove?: () => void; custom?: boolean;
}) {
  const t = useTheme();
  return (
    <View style={[s.row, { borderColor: t.border }]}>
      <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }} style={s.main}>
        {icon ? <Ionicons name={icon} size={14} color={t.muted} /> : <View style={[s.dot, { backgroundColor: color }]} />}
        <Text style={[s.label, { color: t.text }, on && s.bold]}>{label}</Text>
        {on && <Ionicons name="checkmark" size={18} color={t.primary} />}
      </Pressable>
      {onRemove && (
        <Pressable onPress={onRemove} hitSlop={10} accessibilityLabel={custom ? `Supprimer ${label}` : `Masquer ${label}`}>
          <Ionicons name={custom ? 'trash-outline' : 'eye-off-outline'} size={16} color={t.muted} />
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { maxHeight: '75%', borderTopLeftRadius: 16, borderTopRightRadius: 16, borderWidth: 1, paddingBottom: 24 },
  headBox: { padding: 16, gap: 4 },
  head: { fontSize: 15, fontWeight: '700' },
  memo: { fontSize: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, borderTopWidth: StyleSheet.hairlineWidth },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  label: { flex: 1, fontSize: 15 },
  bold: { fontWeight: '700' },
  form: { padding: 16, gap: 10, borderTopWidth: StyleSheet.hairlineWidth },
  input: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  chips: { gap: 8 },
  btn: { borderRadius: 8, paddingVertical: 11, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
