// Classer une opération en virement interne (vers un compte manuel : Livret A, PEA…, ou entre ses banques) : feuille en bas de l'écran.
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { type Tx, txTitle } from '@/lib/data';
import { money } from '@/lib/format';
import { useTheme } from '@/lib/theme';

type Props = {
  tx: Tx | null;
  /** Comptes manuels qui reçoivent des virements (hors comptes synchronisés comme IBKR). */
  accounts: { id: string; name: string }[];
  /** Classement actuel : undefined = aucun, null = entre mes banques, sinon id du compte manuel. */
  current: string | null | undefined;
  onPick: (target: string | null | undefined) => void;
  onClose: () => void;
};

export function TransferPicker({ tx, accounts, current, onPick, onClose }: Props) {
  const t = useTheme();
  return (
    <Modal visible={!!tx} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} accessibilityLabel="Fermer" />
      <View style={[s.sheet, { backgroundColor: t.card, borderColor: t.border }]}>
        {tx && (
          <View style={s.headBox}>
            <Text style={[s.head, { color: t.text }]} numberOfLines={1}>
              Virement interne · {txTitle(tx)} · {money(tx.amount, tx.currency, { sign: true })}
            </Text>
            <Text style={[s.memo, { color: t.muted }]}>
              {tx.rule_key ? 'Mémorisé pour les opérations comme celle-ci' : 'Libellé trop générique : cette opération seulement'}
            </Text>
          </View>
        )}
        <ScrollView>
          {current !== undefined && <Row label="Retirer (opération normale)" on={false} icon="refresh" onPress={() => onPick(undefined)} />}
          <Row label="Entre mes banques (SG → Fortuneo…)" on={current === null} icon="swap-horizontal" onPress={() => onPick(null)} />
          {accounts.map((a) => (
            <Row key={a.id} label={a.name} on={current === a.id} icon="wallet-outline" onPress={() => onPick(a.id)} />
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

function Row({ label, on, icon, onPress }: { label: string; on: boolean; icon: 'refresh' | 'swap-horizontal' | 'wallet-outline'; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }} style={[s.row, { borderColor: t.border }]}>
      <Ionicons name={icon} size={16} color={t.muted} />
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
  label: { flex: 1, fontSize: 15 },
  bold: { fontWeight: '700' },
});
