// Où part l'argent, façon Finary : rentrées → budget → postes → détail. Géométrie dans src/lib/sankey.ts (testé).
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import type { Budget } from '@/lib/categories';
import { layoutSankey } from '@/lib/sankey';
import { money } from '@/lib/format';
import { useTheme } from '@/lib/theme';

const NODE_W = 8;
const SLOT = 30; // hauteur d'un libellé (nom + montant)
const GAP = 6;
const CHART_H = 300; // hauteur visée pour le budget complet
const MIN_W = 640; // en dessous, le diagramme défile de côté pour garder les libellés lisibles

/** Toucher un bloc filtre la liste dessous ; le toucher à nouveau enlève le filtre. */
export function SpendingFlow({ budget, selected, onSelect }: {
  budget: Budget; selected: string | null; onSelect: (id: string | null) => void;
}) {
  const t = useTheme();
  const [boxW, setBoxW] = useState(0);
  const width = Math.max(boxW, MIN_W);
  const max = Math.max(0, ...budget.nodes.map((n) => n.value));
  const lay = useMemo(
    () => layoutSankey(budget.nodes, budget.links, { width, nodeW: NODE_W, scale: max > 0 ? CHART_H / max : 0, minSlot: SLOT, gap: GAP }),
    [budget, width, max],
  );
  if (!budget.nodes.length) return null;

  const { income, spent, saved } = budget;
  const left = budget.nodes.find((n) => n.id === 'reste')?.value ?? 0;
  const lit = (id: string, to?: string) => selected == null || selected === id || selected === to;

  return (
    <View style={s.wrap} onLayout={(e) => setBoxW(e.nativeEvent.layout.width - 40)}>
      <Text style={[s.summary, { color: t.muted }]}>
        Rentrées <Text style={{ color: t.text, fontWeight: '600' }}>{money(income)}</Text>, dépenses{' '}
        <Text style={{ color: t.text, fontWeight: '600' }}>{money(spent)}</Text>
        {saved > 0 && <>, mis de côté <Text style={{ color: t.text, fontWeight: '600' }}>{money(saved)}</Text>
          {income > 0 && ` (${Math.round((saved / income) * 100)} % des rentrées)`}</>}
        {left > 0 ? <>, il reste <Text style={{ color: t.success, fontWeight: '600' }}>{money(left)}</Text>.</> : '.'}
      </Text>
      {boxW > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={boxW < MIN_W} contentContainerStyle={{ paddingHorizontal: 20 }}>
          <View style={{ width, height: lay.height }}>
            <Svg width={width} height={lay.height}>
              {lay.links.map((l) => (
                <Path key={`${l.from}>${l.to}`} d={l.d} fill={l.color} opacity={lit(l.to, l.from) ? 0.3 : 0.07} />
              ))}
              {lay.nodes.map((n) => (
                <Rect key={n.id} x={n.x} y={n.y} width={NODE_W} height={n.h} rx={2} fill={n.color} opacity={lit(n.id) ? 1 : 0.3} />
              ))}
            </Svg>
            {lay.nodes.map((n) => {
              const side = n.col === 0 ? { left: n.x + NODE_W + 4 } : { right: width - n.x + 4 };
              const can = budget.members.has(n.id);
              return (
                <Pressable
                  key={n.id}
                  disabled={!can}
                  onPress={() => onSelect(selected === n.id ? null : n.id)}
                  accessibilityRole={can ? 'button' : 'text'}
                  accessibilityState={can ? { selected: selected === n.id } : undefined}
                  accessibilityLabel={`${n.label} : ${money(n.value)}`}
                  style={[s.pill, side, { top: n.y + n.h / 2 - SLOT / 2, backgroundColor: t.card, opacity: lit(n.id) ? 1 : 0.45,
                    borderColor: selected === n.id ? n.color : 'transparent' }]}>
                  <Text numberOfLines={1} style={{ color: t.text, fontSize: 11, fontWeight: '600' }}>{n.label}</Text>
                  <Text numberOfLines={1} style={{ color: t.muted, fontSize: 11, fontVariant: ['tabular-nums'] }}>{money(n.value)}</Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { paddingVertical: 12 },
  summary: { fontSize: 13, lineHeight: 19, paddingHorizontal: 20, marginBottom: 12 },
  pill: { position: 'absolute', height: SLOT, maxWidth: 140, justifyContent: 'center', paddingHorizontal: 6, borderRadius: 6, borderWidth: 1 },
});
