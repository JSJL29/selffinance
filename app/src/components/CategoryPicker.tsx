// Corriger la catégorie d'une dépense (diagramme « Où part l'argent ») : feuille en bas de l'écran.
// On y crée aussi ses catégories, supprime celles qu'on a créées et masque les catégories fixes.
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { type Tx, txTitle } from '@/lib/data';
import { type Catalog, type Category, GROUPS, OTHER, groupLabel, isCustom } from '@/lib/categories';
import { money } from '@/lib/format';
import { RADIUS, TEXT, useTheme } from '@/lib/theme';
import { Chip } from '@/components/ui';
import { Sheet, SheetRow } from '@/components/surface';
import { PressScale } from '@/components/motion';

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
    <Sheet visible={!!tx} onClose={close} title="Catégorie" maxHeight="84%">
      {tx && (
        <View style={{ paddingHorizontal: 20, paddingBottom: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Text style={[TEXT.bodyMedium, { color: t.text, flex: 1 }]} numberOfLines={1}>{txTitle(tx)}</Text>
            <Text style={[TEXT.amount, { color: t.text }]}>{money(tx.amount, tx.currency, { sign: true })}</Text>
          </View>
          <Text style={[TEXT.small, { color: t.faint, marginTop: 2 }]}>
            {tx.rule_key ? 'Ce choix sera mémorisé pour les opérations semblables' : 'Libellé trop générique : cette opération seulement'}
          </Text>
        </View>
      )}
      <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: t.hairline, marginVertical: 6 }} />
      <SheetRow label="C'est un virement interne…" icon="swap-horizontal" onPress={onTransfer} />
      {manual && (
        <SheetRow label="Automatique" sub="D'après le libellé de l'opération" icon="refresh" onPress={() => onPick(null)} />
      )}
      {catalog.all.map((c) => (
        <SheetRow
          key={c.key} on={c.key === current} color={c.color} onPress={() => onPick(c.key)}
          label={groupLabel(c.group) === c.label ? c.label : `${groupLabel(c.group)} › ${c.label}`}
          onRemove={c.key === OTHER.key ? undefined : () => onRemove(c)}
          removeIcon={isCustom(c.key) ? 'trash-outline' : 'eye-off-outline'}
          removeLabel={isCustom(c.key) ? `Supprimer ${c.label}` : `Masquer ${c.label}`}
        />
      ))}
      {creating ? (
        <View style={{ paddingHorizontal: 20, gap: 12, paddingTop: 10 }}>
          <TextInput
            value={name} onChangeText={setName} placeholder="Nom de la catégorie" placeholderTextColor={t.faint}
            maxLength={40} autoFocus onSubmitEditing={create} accessibilityLabel="Nom de la catégorie"
            style={[TEXT.body, {
              color: t.text, backgroundColor: t.surfaceAlt, borderColor: t.border, borderWidth: StyleSheet.hairlineWidth,
              borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12,
            }]}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
            {GROUPS.map((g) => <Chip key={g.key} label={g.label} on={group === g.key} onPress={() => setGroup(g.key)} />)}
          </View>
          <PressScale onPress={create} disabled={!name.trim()}>
            <View style={{ backgroundColor: t.accent, borderRadius: RADIUS.md, paddingVertical: 13, alignItems: 'center', opacity: name.trim() ? 1 : 0.4 }}>
              <Text style={[TEXT.bodyMedium, { color: t.primaryText }]}>Créer la catégorie</Text>
            </View>
          </PressScale>
        </View>
      ) : (
        <SheetRow label="Nouvelle catégorie" icon="add" onPress={() => setCreating(true)} />
      )}
      {catalog.hidden.size > 0 && (
        <SheetRow label="Réafficher les catégories masquées" sub={`${catalog.hidden.size} masquée${catalog.hidden.size > 1 ? 's' : ''}`} icon="eye-outline" onPress={onUnhide} />
      )}
    </Sheet>
  );
}
