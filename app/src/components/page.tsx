// Ossature des écrans secondaires : barre de retour discrète, titre serif, sous-titre.
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { router, type Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { TEXT, useTheme } from '@/lib/theme';
import { goBack } from '@/lib/nav';
import { Press } from '@/components/motion';

/** Rangée du haut : rond de retour à gauche, actions à droite. */
export function TopBar({ backLabel, fallback = '/', right }: {
  backLabel?: string; fallback?: Href; right?: ReactNode;
}) {
  const t = useTheme();
  return (
    <View style={s.bar}>
      <Press
        onPress={() => goBack(fallback)}
        accessibilityLabel={backLabel ? `Retour à ${backLabel}` : 'Retour'}
        style={[s.circle, { borderColor: t.border, backgroundColor: t.card }]}
      >
        <Ionicons name="chevron-back" size={19} color={t.text} />
      </Press>
      {!!backLabel && (
        <Press onPress={() => goBack(fallback)}>
          <Text style={[TEXT.small, { color: t.muted }]}>{backLabel}</Text>
        </Press>
      )}
      <View style={{ flex: 1 }} />
      {right}
    </View>
  );
}

/** Titre d'écran, avec un sous-titre optionnel en petites capitales. */
export function Title({ children, sub, style, size = 'h1' }: {
  children: ReactNode; sub?: ReactNode; style?: StyleProp<ViewStyle>; size?: 'h1' | 'h2';
}) {
  const t = useTheme();
  return (
    <View style={[{ gap: 3 }, style]}>
      {!!sub && <Text style={[TEXT.label, { color: t.faint }]}>{sub}</Text>}
      <Text style={[TEXT[size], { color: t.text }]}>{children}</Text>
    </View>
  );
}

/** Rond d'action (réglages, partage…). */
export function IconCircle({ icon, onPress, label, color }: {
  icon: keyof typeof Ionicons.glyphMap; onPress: () => void; label: string; color?: string;
}) {
  const t = useTheme();
  return (
    <Press onPress={onPress} accessibilityLabel={label} style={[s.circle, { borderColor: t.border, backgroundColor: t.card }]}>
      <Ionicons name={icon} size={18} color={color ?? t.text} />
    </Press>
  );
}

/** Lien texte discret. */
export function TextLink({ label, onPress, color }: { label: string; onPress: () => void; color?: string }) {
  const t = useTheme();
  return (
    <Press onPress={onPress} accessibilityRole="link">
      <Text style={[TEXT.smallMedium, { color: color ?? t.accent }]}>{label}</Text>
    </Press>
  );
}

/** Ouvre un écran et remplace l'historique pour que le retour ne repasse pas par un formulaire. */
export const openScreen = (href: Href) => router.push(href);

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingTop: 10 },
  circle: { width: 40, height: 40, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
});
