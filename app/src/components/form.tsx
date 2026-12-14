import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';
import { Href } from 'expo-router';
import { goBack } from '@/lib/nav';
import { Ionicons } from '@expo/vector-icons';
import { GOLD, RADIUS, TEXT, useTheme } from '@/lib/theme';
import { GradientSurface } from '@/components/surface';
import { PressScale } from '@/components/motion';

/** Retour discret : rond de chevron, puis le nom de l'écran précédent. */
export function BackLink({ label, fallback = '/' }: { label: string; fallback?: Href }) {
  const t = useTheme();
  return (
    <Pressable onPress={() => goBack(fallback)} hitSlop={12} style={s.back} accessibilityLabel={`Retour à ${label}`}>
      <View style={[s.backCircle, { borderColor: t.border, backgroundColor: t.card }]}>
        <Ionicons name="chevron-back" size={19} color={t.text} />
      </View>
      <Text style={[TEXT.small, { color: t.muted }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, hint, ...input }: TextInputProps & { label: string; hint?: string }) {
  const t = useTheme();
  return (
    <View style={s.field}>
      <Text style={[TEXT.label, { color: t.faint }]}>{label}</Text>
      <TextInput
        placeholderTextColor={t.faint}
        selectionColor={t.accent}
        {...input}
        style={[TEXT.body, s.input, { color: t.text, backgroundColor: t.surfaceAlt, borderColor: t.border }, input.style]}
      />
      {hint && <Text style={[TEXT.small, { color: t.muted, lineHeight: 17 }]}>{hint}</Text>}
    </View>
  );
}

export function PrimaryButton({ label, onPress, disabled, busy }: {
  label: string; onPress: () => void; disabled?: boolean; busy?: boolean;
}) {
  const t = useTheme();
  const off = disabled || busy;
  if (off) {
    return (
      <View style={[s.button, { borderWidth: 1, borderColor: t.border }]}>
        {busy
          ? <ActivityIndicator color={t.muted} />
          : <Text style={[TEXT.bodyMedium, { color: t.muted, fontSize: 16 }]}>{label}</Text>}
      </View>
    );
  }
  return (
    <PressScale onPress={onPress}>
      <GradientSurface colors={GOLD} radius={RADIUS.md}>
        <View style={s.button}>
          <Text style={[TEXT.bodyMedium, { color: '#20180C', fontSize: 16 }]}>{label}</Text>
        </View>
      </GradientSurface>
    </PressScale>
  );
}

export const CURRENCIES = [
  { value: 'EUR', label: '€ Euro' },
  { value: 'USD', label: '$ Dollar' },
] as const;
export type Currency = (typeof CURRENCIES)[number]['value'];

/** Choix de la devise d'un montant saisi à la main. */
export function CurrencyPicker({ value, onChange, label = 'Devise' }: {
  value: string; onChange: (c: Currency) => void; label?: string;
}) {
  const t = useTheme();
  return (
    <View style={s.field}>
      <Text style={[TEXT.label, { color: t.faint }]}>{label}</Text>
      <View style={s.row}>
        {CURRENCIES.map((c) => {
          const on = value === c.value;
          return (
            <Pressable
              key={c.value} onPress={() => onChange(c.value)}
              accessibilityRole="button" accessibilityState={{ selected: on }}
              style={[s.choice, {
                borderColor: on ? t.accentBorder : t.border,
                backgroundColor: on ? t.accentSoft : 'transparent',
              }]}>
              <Text style={[TEXT.bodyMedium, { color: on ? t.accent : t.muted }]}>{c.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export const currencySymbol = (c: string) => (c === 'USD' ? '$' : c === 'EUR' ? '€' : c);

export function DangerLink({ label, onPress }: { label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Text onPress={onPress} accessibilityRole="button" style={[TEXT.smallMedium, { color: t.danger, textAlign: 'center', paddingVertical: 14 }]}>
      {label}
    </Text>
  );
}

const s = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 9, alignSelf: 'flex-start' },
  backCircle: { width: 40, height: 40, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  field: { gap: 6 },
  input: { borderWidth: StyleSheet.hairlineWidth, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 13 },
  button: { height: 52, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 8 },
  choice: { flex: 1, alignItems: 'center', borderWidth: 1, borderRadius: RADIUS.md, paddingVertical: 12 },
});
