// Micro-animations partagées : apparition, appui, chiffres qui montent, squelettes.
// Tout passe par l'API Animated de React Native (aucun module natif ajouté), donc livrable en OTA.
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, Animated, Easing, Pressable, type StyleProp,
  type ViewStyle, type ViewProps, View,
} from 'react-native';
import { FONT, useTheme } from '@/lib/theme';

const NATIVE = { useNativeDriver: true } as const;

/** Vrai si le système demande moins d'animations. */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (alive) setReduce(v); }).catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => { alive = false; sub.remove(); };
  }, []);
  return reduce;
}

/** Apparition en fondu + léger glissement, décalée dans le temps. */
export function Reveal({ children, delay = 0, distance = 10, style }: {
  children: React.ReactNode; delay?: number; distance?: number; style?: StyleProp<ViewStyle>;
}) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(reduce ? 1 : 0));
  useEffect(() => {
    if (reduce) { v.setValue(1); return; }
    Animated.timing(v, {
      toValue: 1, duration: 460, delay, easing: Easing.out(Easing.cubic), ...NATIVE,
    }).start();
  }, [v, delay, reduce]);
  return (
    <Animated.View style={[style, {
      opacity: v,
      transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }],
    }]}>
      {children}
    </Animated.View>
  );
}

/**
 * Zone cliquable : le fond s'éclaircit à l'appui (pas de ressort sur les listes, pour rester fluide
 * avec 500 lignes). `children` peut être une fonction pour connaître l'état appuyé.
 */
export function Press({ children, onPress, onLongPress, style, disabled, accessibilityLabel, accessibilityHint, accessibilityRole = 'button' }: {
  children: React.ReactNode | ((pressed: boolean) => React.ReactNode);
  onPress?: () => void; onLongPress?: () => void; style?: StyleProp<ViewStyle>; disabled?: boolean;
  accessibilityLabel?: string; accessibilityHint?: string; accessibilityRole?: 'button' | 'link' | 'none';
}) {
  return (
    <Pressable
      onPress={onPress} onLongPress={onLongPress} disabled={disabled}
      accessibilityLabel={accessibilityLabel} accessibilityHint={accessibilityHint}
      accessibilityRole={accessibilityRole} accessibilityState={disabled ? { disabled: true } : undefined}
      style={({ pressed }) => [style, disabled ? { opacity: 0.45 } : null]}
    >
      {(state) => (typeof children === 'function' ? children(state.pressed) : children)}
    </Pressable>
  );
}

/** Bouton à ressort : se rétracte doucement sous le doigt. */
export function PressScale({ children, onPress, style, disabled, accessibilityLabel, scale = 0.965 }: {
  children: React.ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle>; disabled?: boolean;
  accessibilityLabel?: string; scale?: number;
}) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(0));
  const to = useCallback((value: number) => {
    if (reduce) return;
    Animated.spring(v, { toValue: value, speed: 40, bounciness: 0, ...NATIVE }).start();
  }, [v, reduce]);
  return (
    <Animated.View style={[style, { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, scale] }) }] }]}>
      <Pressable
        onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={accessibilityLabel}
        accessibilityState={disabled ? { disabled: true } : undefined}
        onPressIn={() => to(1)} onPressOut={() => to(0)}
        style={disabled ? { opacity: 0.45 } : undefined}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

const easeOutCubic = (x: number) => 1 - (1 - x) ** 3;

/**
 * Chiffre animé : rejoint la valeur en douceur quand elle change (ou au premier affichage).
 * On met à jour ~30 fois par seconde, assez pour l'œil et léger pour un téléphone modeste.
 */
export function useAnimatedNumber(target: number | null, duration = 750): number | null {
  const reduce = useReduceMotion();
  const [shown, setShown] = useState(target);
  const from = useRef(target ?? 0);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    // Toutes les mises à jour passent par une image d'animation (jamais de setState synchrone dans l'effet).
    if (target == null) {
      raf.current = requestAnimationFrame(() => setShown(null));
    } else if (reduce || duration <= 0) {
      from.current = target;
      raf.current = requestAnimationFrame(() => setShown(target));
    } else {
      const start = from.current;
      if (Math.abs(target - start) < 0.01) {
        raf.current = requestAnimationFrame(() => setShown(target));
      } else {
        const t0 = Date.now();
        const step = () => {
          const k = Math.min((Date.now() - t0) / duration, 1);
          const v = start + (target - start) * easeOutCubic(k);
          from.current = v;
          setShown(v);
          if (k < 1) raf.current = requestAnimationFrame(step);
          else from.current = target;
        };
        raf.current = requestAnimationFrame(step);
      }
    }
    return () => { if (raf.current != null) cancelAnimationFrame(raf.current); };
  }, [target, duration, reduce]);

  return shown;
}

/** Bloc de chargement qui respire (remplace les roues d'attente). */
export function Skeleton({ width, height = 14, radius = 8, style, delay = 0 }: {
  width?: number | `${number}%`; height?: number; radius?: number; style?: StyleProp<ViewStyle>; delay?: number;
}) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(0.4));
  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 0.85, duration: 820, delay, easing: Easing.inOut(Easing.quad), ...NATIVE }),
      Animated.timing(v, { toValue: 0.4, duration: 820, easing: Easing.inOut(Easing.quad), ...NATIVE }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, reduce, delay]);
  return <Animated.View style={[{ width, height, borderRadius: radius, backgroundColor: '#8A8A8A', opacity: v }, style]} />;
}

/** Effet de fondu croisé quand le contenu est remplacé (ex. changement de mois). */
export function FadeSwap({ children, trigger, style }: { children: React.ReactNode; trigger: string | number; style?: StyleProp<ViewStyle> }) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(1));
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (reduce) return;
    v.setValue(0.35);
    Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), ...NATIVE }).start();
  }, [trigger, v, reduce]);
  return <Animated.View style={[style, { opacity: v }]}>{children}</Animated.View>;
}

/** Contrôle segmenté avec pastille qui glisse (périodes, modes d'affichage). */
export function Segmented<T extends string>({ options, value, onChange, style }: {
  options: readonly { value: T; label: string }[]; value: T; onChange: (v: T) => void; style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const reduce = useReduceMotion();
  const [slots, setSlots] = useState<Record<string, { x: number; w: number }>>({});
  const [x] = useState(() => new Animated.Value(0));
  const slot = slots[value];
  const ready = !!slot;

  useEffect(() => {
    if (!slot) return;
    if (reduce) { x.setValue(slot.x); return; }
    Animated.spring(x, { toValue: slot.x, speed: 24, bounciness: 2, ...NATIVE }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slot?.x, reduce]);

  return (
    <View style={[{ flexDirection: 'row', padding: 3, borderRadius: 999, backgroundColor: t.tag }, style]}>
      {ready && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute', top: 3, bottom: 3, left: 0, borderRadius: 999,
            backgroundColor: t.scheme === 'dark' ? t.accentSoft : t.card,
            borderWidth: t.scheme === 'dark' ? 1 : 0,
            borderColor: t.accentBorder,
            transform: [{ translateX: x }], width: slot.w,
          }}
        />
      )}
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Press
            key={o.value}
            onPress={() => onChange(o.value)}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 7, zIndex: 1 }}
            accessibilityLabel={o.label}
          >
            <Animated.Text style={{
              fontFamily: on ? FONT.semibold : FONT.medium,
              fontSize: 13,
              color: on ? t.text : t.muted,
            }}>
              {o.label}
            </Animated.Text>
          </Press>
        );
      })}
      <SlotMeasurer options={options} onMeasure={setSlots} />
    </View>
  );
}

/** Mesure invisible de chaque segment : la pastille se place au pixel près. */
function SlotMeasurer<T extends string>({ options, onMeasure }: {
  options: readonly { value: T }[]; onMeasure: (s: Record<string, { x: number; w: number }>) => void;
}) {
  const acc = useRef<Record<string, { x: number; w: number }>>({});
  const count = useRef(0);
  const push = (value: T, x: number, w: number) => {
    acc.current[value] = { x, w };
    count.current += 1;
    if (count.current >= options.length) { onMeasure({ ...acc.current }); count.current = 0; }
  };
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, opacity: 0, flexDirection: 'row' }}>
      {options.map((o) => (
        <View key={o.value} style={{ flex: 1 }} onLayout={(e) => push(o.value, e.nativeEvent.layout.x, e.nativeEvent.layout.width)} />
      ))}
    </View>
  );
}

/** Interrupteur maison : même rendu sur iOS, Android et web, pastille qui glisse. */
export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label?: string }) {
  const t = useTheme();
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(value ? 1 : 0));
  useEffect(() => {
    if (reduce) { v.setValue(value ? 1 : 0); return; }
    Animated.spring(v, { toValue: value ? 1 : 0, speed: 26, bounciness: 2, ...NATIVE }).start();
  }, [value, v, reduce]);
  return (
    <Press
      onPress={() => onChange(!value)}
      accessibilityLabel={label}
      style={{ width: 48, height: 29, borderRadius: 15, padding: 3, justifyContent: 'center',
        backgroundColor: value ? t.accent : t.scheme === 'dark' ? t.sunken : t.border }}
    >
      <Animated.View style={{
        width: 23, height: 23, borderRadius: 12,
        backgroundColor: value ? '#20180C' : t.scheme === 'dark' ? t.faint : '#FFFFFF',
        transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, 19] }) }],
      }} />
    </Press>
  );
}

/** Vue qui se soulève à l'apparition (feuilles du bas). */
export function SlideUp({ children, style, ...rest }: { children: React.ReactNode; style?: StyleProp<ViewStyle> } & ViewProps) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(reduce ? 1 : 0));
  useEffect(() => {
    if (reduce) return;
    Animated.timing(v, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), ...NATIVE }).start();
  }, [v, reduce]);
  return (
    <Animated.View {...rest} style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [26, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}
