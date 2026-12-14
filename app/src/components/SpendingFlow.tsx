// Où part l'argent, façon Finary : rentrées → budget → postes → détail. Géométrie dans src/lib/sankey.ts (testé).
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import type { Budget } from '@/lib/categories';
import { layoutSankey } from '@/lib/sankey';
import { money } from '@/lib/format';
import { RADIUS, TEXT, useTheme } from '@/lib/theme';

const NODE_W = 9;
const SLOT = 30; // hauteur d'un libellé (nom + montant)
const GAP = 6;
const CHART_H = 210; // hauteur visée pour le budget complet
const MIN_W = 540; // en dessous, le diagramme défile de côté pour garder les libellés lisibles

/** Toucher un bloc filtre la liste dessous ; le toucher à nouveau enlève le filtre. */
export function SpendingFlow({ budget, selected, onSelect }: {
  budget: Budget; selected: string | null; onSelect: (id: string | null) => void;
}) {
  const t = useTheme();
  const dark = t.scheme === 'dark';
  const [boxW, setBoxW] = useState(0);
  const width = Math.max(boxW, MIN_W);
  const max = Math.max(0, ...budget.nodes.map((n) => n.value));
  const lay = useMemo(
    () => layoutSankey(budget.nodes, budget.links, { width, nodeW: NODE_W, scale: max > 0 ? CHART_H / max : 0, minSlot: SLOT, gap: GAP }),
    [budget, width, max],
  );
  if (!budget.nodes.length) return null;

  const lit = (id: string, to?: string) => selected == null || selected === id || selected === to;

  return (
    <View style={s.wrap} onLayout={(e) => setBoxW(e.nativeEvent.layout.width - 40)}>
      {boxW > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={boxW < MIN_W} contentContainerStyle={{ paddingHorizontal: 20 }}>
          <View style={{ width, height: lay.height }}>
            <Svg width={width} height={lay.height}>
              {lay.links.map((l) => (
                <Path key={`${l.from}>${l.to}`} d={l.d} fill={l.color} opacity={lit(l.to, l.from) ? (dark ? 0.5 : 0.34) : dark ? 0.16 : 0.08} />
              ))}
              {lay.nodes.map((n) => (
                <Rect key={n.id} x={n.x} y={n.y} width={NODE_W} height={n.h} rx={NODE_W / 2} fill={n.color} opacity={lit(n.id) ? 1 : 0.3} />
              ))}
            </Svg>
            {lay.nodes.map((n) => {
              const side = n.col === 0 ? { left: n.x + NODE_W + 6 } : { right: width - n.x + 6 };
              const can = budget.members.has(n.id);
              const on = selected === n.id;
              return (
                <Pressable
                  key={n.id}
                  disabled={!can}
                  onPress={() => onSelect(on ? null : n.id)}
                  accessibilityRole={can ? 'button' : 'text'}
                  accessibilityState={can ? { selected: on } : undefined}
                  accessibilityLabel={`${n.label} : ${money(n.value)}`}
                  style={[s.pill, side, {
                    top: n.y + n.h / 2 - SLOT / 2,
                    backgroundColor: on ? n.color : t.scheme === 'dark' ? t.surfaceAlt : t.card,
                    borderColor: on ? n.color : t.hairline,
                    opacity: lit(n.id) ? 1 : 0.4,
                  }]}
                >
                  <Text numberOfLines={1} ellipsizeMode="tail" style={[TEXT.smallMedium, { color: on ? '#FFFFFF' : t.text, fontSize: 11.5, flexShrink: 1 }]}>
                    {n.label}
                  </Text>
                  <Text numberOfLines={1} style={[TEXT.amountSmall, { color: on ? 'rgba(255,255,255,0.9)' : t.muted, fontSize: 11, flexShrink: 1 }]}>
                    {money(n.value)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      )}
      {selected != null && (
        <Pressable onPress={() => onSelect(null)} style={{ alignSelf: 'center', marginTop: 8 }} accessibilityLabel="Enlever le filtre">
          <Text style={[TEXT.smallMedium, { color: t.accent }]}>Retirer le filtre</Text>
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { paddingVertical: 4 },
  pill: {
    position: 'absolute', height: SLOT, maxWidth: 136, justifyContent: 'center', paddingHorizontal: 8, overflow: 'hidden',
    borderRadius: RADIUS.sm, borderWidth: StyleSheet.hairlineWidth,
  },
});
