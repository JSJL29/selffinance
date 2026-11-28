// Corriger la catégorie d'une dépense (diagramme « Où part l'argent ») : feuille en bas de l'écran.
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { type Tx, txTitle } from '@/lib/data';
import { CATEGORIES, groupLabel } from '@/lib/categories';
import { money } from '@/lib/format';
import { useTheme } from '@/lib/theme';

type Props = {
  tx: Tx | null;
  current: string | null;
  /** Catégorie choisie à la main (sinon devinée) : propose « Automatique ». */
  manual: boolean;
  onPick: (category: string | null) => void;
  /** Ouvre le classement « virement interne » de cette opération. */
  onTransfer: () => void;
  onClose: () => void;
};

export function CategoryPicker({ tx, current, manual, onPick, onTransfer, onClose }: Props) {
  const t = useTheme();
  return (
    <Modal visible={!!tx} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} accessibilityLabel="Fermer" />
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
        <ScrollView>
          <Row label="C'est un virement interne…" on={false} onPress={onTransfer} icon="swap-horizontal" />
          {manual && (
            <Row label="Automatique (d'après le libellé)" on={false} onPress={() => onPick(null)} icon="refresh" />
          )}
          {CATEGORIES.map((c) => (
            <Row
              key={c.key} on={c.key === current} color={c.color} onPress={() => onPick(c.key)}
              label={groupLabel(c.group) === c.label ? c.label : `${groupLabel(c.group)} › ${c.label}`}
            />
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

function Row({ label, on, color, icon, onPress }: { label: string; on: boolean; color?: string; icon?: 'refresh' | 'swap-horizontal'; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }} style={[s.row, { borderColor: t.border }]}>
      {icon ? <Ionicons name={icon} size={14} color={t.muted} /> : <View style={[s.dot, { backgroundColor: color }]} />}
      <Text style={[s.label, { color: t.text }, on && s.bold]}>{label}</Text>
      {on && <Ionicons name="checkmark" size={18} color={t.primary} />}
    </Pressable>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { maxHeight: '70%', borderTopLeftRadius: 16, borderTopRightRadius: 16, borderWidth: 1, paddingBottom: 24 },
  headBox: { padding: 16, gap: 4 },
  head: { fontSize: 15, fontWeight: '700' },
  memo: { fontSize: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 13, borderTopWidth: StyleSheet.hairlineWidth },
  dot: { width: 12, height: 12, borderRadius: 6 },
  label: { flex: 1, fontSize: 15 },
  bold: { fontWeight: '700' },
});
