// Classer une opération en virement interne (vers un compte manuel : Livret A, PEA…, ou entre ses banques) : feuille en bas de l'écran.
import { Text, View } from 'react-native';
import { type Tx, txTitle } from '@/lib/data';
import { money } from '@/lib/format';
import { TEXT, useTheme } from '@/lib/theme';
import { Sheet, SheetRow } from '@/components/surface';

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
    <Sheet visible={!!tx} onClose={onClose} title="Virement interne" maxHeight="76%">
      {tx && (
        <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Text style={[TEXT.bodyMedium, { color: t.text, flex: 1 }]} numberOfLines={1}>{txTitle(tx)}</Text>
            <Text style={[TEXT.amount, { color: t.text }]}>{money(tx.amount, tx.currency, { sign: true })}</Text>
          </View>
          <Text style={[TEXT.small, { color: t.faint, marginTop: 2 }]}>
            {tx.rule_key ? 'Ce choix sera mémorisé pour les opérations semblables' : 'Libellé trop générique : cette opération seulement'}
          </Text>
        </View>
      )}
      <View style={{ height: 0.5, backgroundColor: t.hairline, marginVertical: 6 }} />
      {current !== undefined && (
        <SheetRow label="Retirer le classement" sub="Revenir à une opération normale" icon="refresh" onPress={() => onPick(undefined)} />
      )}
      <SheetRow label="Entre mes banques" sub="SG → Fortuneo, Revolut → BNP…" icon="swap-horizontal" on={current === null} onPress={() => onPick(null)} />
      {accounts.map((a) => (
        <SheetRow key={a.id} label={a.name} icon="wallet-outline" on={current === a.id} onPress={() => onPick(a.id)} />
      ))}
    </Sheet>
  );
}
