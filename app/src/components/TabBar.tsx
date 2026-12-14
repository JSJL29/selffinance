// Barre d'onglets flottante : une capsule posée sur la page, l'onglet actif s'élargit en pastille champagne.
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { RADIUS, TEXT, useTheme } from '@/lib/theme';
import { useReduceMotion } from '@/components/motion';

const H = 60;

/** Ce que la barre reçoit du navigateur (sous-ensemble suffisant, évite un import interne). */
type TabBarProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  navigateToTab: (routeKey: string) => void;
};

const ICONS: Record<string, { on: keyof typeof Ionicons.glyphMap; off: keyof typeof Ionicons.glyphMap }> = {
  index: { on: 'wallet', off: 'wallet-outline' },
  patrimoine: { on: 'pie-chart', off: 'pie-chart-outline' },
  transactions: { on: 'swap-vertical', off: 'swap-vertical-outline' },
};

const LABELS: Record<string, string> = { index: 'Comptes', patrimoine: 'Patrimoine', transactions: 'Transactions' };

export function TabBar({ state, navigateToTab }: TabBarProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingHorizontal: 12, paddingTop: 6, paddingBottom: Math.max(insets.bottom, 10), backgroundColor: 'transparent' }}>
      <View style={[s.bar, {
        backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : t.card,
        borderColor: t.scheme === 'dark' ? t.border : t.hairline,
        shadowColor: t.shadow,
        shadowOpacity: t.scheme === 'dark' ? 0.5 : 0.1,
      }]}>
        {state.routes.map((route, i) => {
          const focused = state.index === i;
          const icon = ICONS[route.name] ?? { on: 'ellipse', off: 'ellipse-outline' };
          const label = LABELS[route.name] ?? route.name;
          const onPress = () => { if (!focused) navigateToTab(route.key); };
          return (
            <TabItem
              key={route.key}
              focused={focused}
              label={label}
              icon={focused ? icon.on : icon.off}
              onPress={onPress}
              accent={t.accent}
              accentSoft={t.accentSoft}
              border={t.accentBorder}
              muted={t.muted}
              onAccessibilityLabel={label}
            />
          );
        })}
      </View>
    </View>
  );
}

function TabItem({ focused, label, icon, onPress, accent, accentSoft, border, muted, onAccessibilityLabel }: {
  focused: boolean; label: string; icon: keyof typeof Ionicons.glyphMap; onPress: () => void;
  accent: string; accentSoft: string; border: string; muted: string; onAccessibilityLabel: string;
}) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(focused ? 1 : 0));
  useEffect(() => {
    if (reduce) { v.setValue(focused ? 1 : 0); return; }
    Animated.timing(v, { toValue: focused ? 1 : 0, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [focused, v, reduce]);

  return (
    <Pressable
      onPress={onPress} style={s.item} accessibilityRole="tab" accessibilityState={{ selected: focused }}
      accessibilityLabel={onAccessibilityLabel}
    >
      <Animated.View style={[s.pill, {
        backgroundColor: focused ? accentSoft : 'rgba(0,0,0,0)',
        borderColor: focused ? border : 'rgba(0,0,0,0)',
        paddingHorizontal: v.interpolate({ inputRange: [0, 1], outputRange: [7, 10] }),
      }]}>
        <Ionicons name={icon} size={19} color={focused ? accent : muted} />
        <Animated.View style={{
          maxWidth: v.interpolate({ inputRange: [0, 1], outputRange: [0, 76] }),
          opacity: v,
          overflow: 'hidden',
          flexShrink: 1,
        }}>
          <Text numberOfLines={1} style={[TEXT.smallMedium, { color: accent, fontSize: 11.5, marginLeft: 5 }]}>{label}</Text>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  bar: {
    flexDirection: 'row', alignItems: 'center', height: H,
    borderRadius: RADIUS.xl, borderWidth: StyleSheet.hairlineWidth,
    shadowRadius: 22, shadowOffset: { width: 0, height: 10 }, elevation: 12,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', height: H },
  pill: {
    flexDirection: 'row', alignItems: 'center', height: 40, borderRadius: RADIUS.pill,
    borderWidth: StyleSheet.hairlineWidth, justifyContent: 'center', maxWidth: '100%',
  },
});
