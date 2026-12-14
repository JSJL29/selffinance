// Briques visuelles du langage « Encre » : cartes en dégradé, étincelles de courbe, barres d'allocation,
// pastilles de variation, feuilles du bas. Les couleurs viennent toutes de src/lib/theme.ts.
import { useId, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { HERO, RADIUS, TEXT, useTheme, type Theme } from '@/lib/theme';
import { money, pct } from '@/lib/format';
import { SlideUp } from '@/components/motion';

/** Couleur hexadécimale + transparence (0 → 1). */
export function withAlpha(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

const svgId = (prefix: string, id: string) => `${prefix}${id.replace(/[^a-zA-Z0-9]/g, '')}`;

/** Aplat en dégradé (coins arrondis). Sert de fond aux boutons et aux cartes. */
export function GradientSurface({ colors, style, radius = RADIUS.lg, from = { x: 0, y: 0 }, to = { x: 1, y: 1 }, children }: {
  colors: readonly string[]; style?: StyleProp<ViewStyle>; radius?: number;
  from?: { x: number; y: number }; to?: { x: number; y: number }; children?: ReactNode;
}) {
  const id = svgId('gs', useId());
  return (
    <View style={[{ borderRadius: radius, overflow: 'hidden' }, style]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1={`${from.x * 100}%`} y1={`${from.y * 100}%`} x2={`${to.x * 100}%`} y2={`${to.y * 100}%`}>
            {colors.map((c, i) => <Stop key={c + i} offset={i / Math.max(colors.length - 1, 1)} stopColor={c} />)}
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
      {children}
    </View>
  );
}

/**
 * La carte héros : une plaque d'encre, éclairée en champagne depuis le coin haut-droit.
 * Identique dans les deux thèmes — c'est la signature de l'app.
 */
export function HeroCard({ children, style, padding = 20 }: { children: ReactNode; style?: StyleProp<ViewStyle>; padding?: number }) {
  const base = svgId('hb', useId());
  const glow = svgId('hg', useId());
  return (
    <View style={[{ borderRadius: RADIUS.xl, overflow: 'hidden' }, style]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient id={base} x1="0%" y1="0%" x2="70%" y2="100%">
            <Stop offset="0" stopColor={HERO.from} />
            <Stop offset="0.48" stopColor={HERO.via} />
            <Stop offset="1" stopColor={HERO.to} />
          </LinearGradient>
          <LinearGradient id={glow} x1="100%" y1="0%" x2="20%" y2="90%">
            <Stop offset="0" stopColor={HERO.glow} stopOpacity="0.30" />
            <Stop offset="0.35" stopColor={HERO.glow} stopOpacity="0.07" />
            <Stop offset="1" stopColor={HERO.glow} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${base})`} />
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${glow})`} />
      </Svg>
      <View style={{ padding }}>{children}</View>
    </View>
  );
}

/** Fond d'encre plein écran, avec deux lueurs (or en haut, sauge en bas) : l'écran d'entrée et le verrou. */
export function InkBackdrop({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const base = svgId('ib', useId());
  const gold = svgId('ig', useId());
  const sage = svgId('is', useId());
  return (
    <View style={[{ flex: 1, backgroundColor: '#06070A' }, style]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient id={base} x1="0%" y1="0%" x2="30%" y2="100%">
            <Stop offset="0" stopColor="#11141B" />
            <Stop offset="0.55" stopColor="#0A0C11" />
            <Stop offset="1" stopColor="#05060A" />
          </LinearGradient>
          <LinearGradient id={gold} x1="100%" y1="0%" x2="10%" y2="70%">
            <Stop offset="0" stopColor={HERO.glow} stopOpacity="0.22" />
            <Stop offset="0.5" stopColor={HERO.glow} stopOpacity="0.04" />
            <Stop offset="1" stopColor={HERO.glow} stopOpacity="0" />
          </LinearGradient>
          <LinearGradient id={sage} x1="0%" y1="100%" x2="70%" y2="40%">
            <Stop offset="0" stopColor="#9BB8AC" stopOpacity="0.16" />
            <Stop offset="1" stopColor="#9BB8AC" stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${base})`} />
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gold})`} />
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${sage})`} />
      </Svg>
      {children}
    </View>
  );
}

/** Fine ligne lumineuse au bord d'une carte d'encre. */
export function HeroEdge({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 18, right: 18, height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255,255,255,0.14)' }, style]} />;
}

/** Étincelle : la forme d'une série, sans axes ni libellés (héros, cartes de compte). */
export function Sparkline({ values, width = 120, height = 36, color, fill = true, strokeWidth = 1.8 }: {
  values: number[]; width?: number; height?: number; color: string; fill?: boolean; strokeWidth?: number;
}) {
  const t = useTheme();
  const id = svgId('sp', useId());
  const known = values.filter((v) => Number.isFinite(v));
  if (known.length < 2) return <View style={{ width, height }} />;
  const min = Math.min(...known);
  const max = Math.max(...known);
  const span = max - min || 1;
  const pad = 2;
  const pts = values.map((v, i) => ({
    x: 3 + (i / (values.length - 1)) * (width - 6),
    y: height - pad - ((v - min) / span) * (height - pad * 2),
  }));
  const d = smooth(pts);
  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity="0.22" />
          <Stop offset="1" stopColor={color} stopOpacity="0" />
        </LinearGradient>
      </Defs>
      {fill && <Path d={`${d} L${width - 3} ${height} L3 ${height} Z`} fill={`url(#${id})`} />}
      <Path d={d} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      {!fill && <Path d={d} fill="none" stroke={t.scheme === 'dark' ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.3)'} />}
    </Svg>
  );
}

/** Courbe lissée (Catmull-Rom → Bézier cubique). */
export function smooth(pts: { x: number; y: number }[]): string {
  if (pts.length < 2) return `M${pts[0]?.x ?? 0} ${pts[0]?.y ?? 0}`;
  const f = (n: number) => Math.round(n * 10) / 10;
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d;
}

/** Variation en pastille : « +1 234 € · +2,4 % ». */
export function Delta({ value, rate, size = 'md' }: {
  value: number | null; rate?: number | null; size?: 'sm' | 'md';
}) {
  const t = useTheme();
  if (value == null) return null;
  const up = value > 0;
  const flat = value === 0;
  const color = flat ? t.muted : up ? t.success : t.danger;
  const bg = flat ? t.tag : up ? t.gainSoft : t.lossSoft;
  const small = size === 'sm';
  return (
    <View style={[st.delta, { backgroundColor: bg, paddingVertical: small ? 2 : 4, paddingHorizontal: small ? 7 : 9 }]}>
      <Ionicons
        name={flat ? 'remove' : up ? 'trending-up' : 'trending-down'}
        size={small ? 11 : 13} color={color}
      />
      <Text style={{ fontFamily: TEXT.amountSmall.fontFamily, fontSize: small ? 11 : 12.5, color, fontVariant: ['tabular-nums'] }}>
        {money(value, 'EUR', { sign: true })}{rate != null ? `  ${pct(rate)}` : ''}
      </Text>
    </View>
  );
}

/** Titre de section avec son total à droite. */
export function Section({ label, amount, action }: { label: string; amount?: number | null; action?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={st.section}>
      <Text style={[TEXT.label, { color: t.faint }]}>{label}</Text>
      <View style={{ flex: 1 }} />
      {action}
      {amount != null && (
        <Text style={[TEXT.amountSmall, { color: t.muted, marginLeft: 10 }]}>{money(amount)}</Text>
      )}
    </View>
  );
}

/** Icône dans un carré arrondi teinté (catégories, types de compte). */
export function Tile({ name, color, size = 40, iconSize }: {
  name: keyof typeof Ionicons.glyphMap; color: string; size?: number; iconSize?: number;
}) {
  return (
    <View style={{
      width: size, height: size, borderRadius: size * 0.32,
      alignItems: 'center', justifyContent: 'center', backgroundColor: withAlpha(color, 0.16),
    }}>
      <Ionicons name={name} size={iconSize ?? Math.round(size * 0.47)} color={color} />
    </View>
  );
}

/** Carte standard de la page : surface, filet, coins généreux. */
export function Card({ children, style, padded = false }: { children: ReactNode; style?: StyleProp<ViewStyle>; padded?: boolean }) {
  const t = useTheme();
  return (
    <View style={[{ backgroundColor: t.card, borderColor: t.hairline, borderWidth: StyleSheet.hairlineWidth, borderRadius: RADIUS.lg, overflow: 'hidden' }, padded && { padding: 16 }, style]}>
      {children}
    </View>
  );
}

export function Divider({ inset = 0, style }: { inset?: number; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ height: StyleSheet.hairlineWidth, backgroundColor: t.hairline, marginLeft: inset }, style]} />;
}

/** Barre d'allocation : segments proportionnels et légende (en ligne ou en colonnes). */
export function AllocationBar({ parts, height = 10, tone = 'page', variant = 'inline' }: {
  parts: { value: number; color: string; label: string }[];
  height?: number;
  tone?: 'page' | 'hero';
  variant?: 'inline' | 'stacked';
}) {
  const t = useTheme();
  const total = parts.reduce((a, p) => a + Math.max(p.value, 0), 0);
  if (total <= 0) return null;
  const labelColor = tone === 'hero' ? t.heroMuted : t.muted;
  const valueColor = tone === 'hero' ? t.heroText : t.text;
  // Arrondi au plus juste : la somme des parts affichées fait toujours 100 %.
  const raw = parts.map((p) => (Math.max(p.value, 0) / total) * 100);
  const shares = raw.map(Math.floor);
  let rest = 100 - shares.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac);
  for (const { i } of order) { if (rest <= 0) break; shares[i] += 1; rest -= 1; }
  const shareOf = (p: { label: string }) => shares[parts.findIndex((x) => x.label === p.label)] ?? 0;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 3, height, borderRadius: height / 2, overflow: 'hidden' }}>
        {parts.map((p) => (
          <View key={p.label} style={{ flex: Math.max(p.value, 0.0001), backgroundColor: p.color, borderRadius: height / 2 }} />
        ))}
      </View>
      {variant === 'inline' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {parts.map((p) => (
            <View key={p.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: p.color }} />
              <Text style={[TEXT.small, { color: labelColor }]}>{p.label}</Text>
              <Text style={[TEXT.amountSmall, { color: valueColor }]}>{shareOf(p)} %</Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {parts.map((p) => (
            <View key={p.label} style={{ flex: 1, gap: 3 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: p.color }} />
                <Text style={[TEXT.micro, { color: labelColor, fontSize: 10.5 }]} numberOfLines={1}>{p.label}</Text>
              </View>
              <Text style={[TEXT.amountSmall, { color: valueColor, fontSize: 15 }]}>{shareOf(p)} %</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

/** Feuille du bas : fond assombri, panneau arrondi, poignée. */
export function Sheet({ visible, onClose, children, title, maxHeight = '86%' }: {
  visible: boolean; onClose: () => void; children: ReactNode; title?: string; maxHeight?: number | `${number}%`;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1 }}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: t.overlay }]} onPress={onClose} accessibilityLabel="Fermer" />
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <SlideUp style={{
            backgroundColor: t.card, borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl,
            borderTopWidth: StyleSheet.hairlineWidth, borderColor: t.border, maxHeight,
            paddingBottom: insets.bottom + 8,
          }}>
            <View style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 4 }}>
              <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: t.border }} />
            </View>
            {!!title && (
              <Text style={[TEXT.h2, { color: t.text, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 }]}>{title}</Text>
            )}
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
              {children}
            </ScrollView>
          </SlideUp>
        </View>
      </View>
    </Modal>
  );
}

/** Ligne d'une feuille / d'un choix : icône, libellé, coche. */
export function SheetRow({ label, sub, icon, color, on, onPress, onRemove, removeIcon = 'trash-outline', removeLabel }: {
  label: string; sub?: string; icon?: keyof typeof Ionicons.glyphMap; color?: string;
  on?: boolean; onPress: () => void; onRemove?: () => void;
  removeIcon?: keyof typeof Ionicons.glyphMap; removeLabel?: string;
}) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20 }}>
      <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: !!on }} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 }}>
        {icon
          ? <Tile name={icon} color={color ?? t.accent} size={36} />
          : color ? <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color, marginHorizontal: 12 }} /> : null}
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[TEXT.bodyMedium, { color: t.text }]} numberOfLines={1}>{label}</Text>
          {!!sub && <Text style={[TEXT.small, { color: t.muted, marginTop: 1 }]} numberOfLines={1}>{sub}</Text>}
        </View>
        {on && <Ionicons name="checkmark-circle" size={20} color={t.accent} />}
      </Pressable>
      {onRemove && (
        <Pressable onPress={onRemove} hitSlop={12} accessibilityLabel={removeLabel ?? `Retirer ${label}`} style={{ padding: 8 }}>
          <Ionicons name={removeIcon} size={17} color={t.muted} />
        </Pressable>
      )}
    </View>
  );
}

/** Grand nombre héros (serif, chiffres tabulaires). */
export function HeroAmount({ value, color, style, size = 'display' }: {
  value: string; color?: string; style?: StyleProp<ViewStyle>; size?: 'display' | 'displaySmall';
}) {
  const t = useTheme();
  return <Text style={[TEXT[size], { color: color ?? t.heroText, fontVariant: ['tabular-nums'] }, style]}>{value}</Text>;
}

const st = StyleSheet.create({
  delta: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: RADIUS.pill, alignSelf: 'flex-start' },
  section: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 26, paddingBottom: 10 },
});

/** Palette d'accent pour les graphiques, dérivée du thème. */
export function chartColors(t: Theme) {
  return { line: t.chart, soft: t.chartSoft, grid: t.hairline, axis: t.faint };
}
