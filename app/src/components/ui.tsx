// Petites briques partagées : pastille de banque, ligne d'opération, en-tête de jour, puces, états vides.
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useIsFocused } from 'expo-router';
import { isNetworkError, RETRY_SECONDS } from '@/lib/loader';
import { createOfflineStore } from '@/lib/offline';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { bankMeta, bankShortName, RADIUS, TEXT, useTheme } from '@/lib/theme';
import { dayLabel, money } from '@/lib/format';
import { Tx, txSubtitle, txTitle, useBankLogo } from '@/lib/data';
import { LogoLoader } from '@/components/LogoLoader';
import { Skeleton } from '@/components/motion';
import { Tile } from '@/components/surface';

/** Logo officiel de la banque (Enable Banking), sinon pastille à initiales (logo absent ou en erreur). */
export function BankDot({ bank, size = 40 }: { bank: string; size?: number }) {
  const m = bankMeta(bank);
  const logo = useBankLogo(bank);
  const [broken, setBroken] = useState<string | null>(null);
  if (logo && broken !== logo) {
    // fond blanc : les logos transparents restent lisibles en mode sombre
    return (
      <View style={[s.logoBox, { width: size, height: size, borderRadius: size * 0.32, padding: size * 0.13 }]}>
        <Image source={{ uri: logo }} style={s.logoImg} resizeMode="contain" onError={() => setBroken(logo)}
          accessibilityLabel={bank} />
      </View>
    );
  }
  return (
    <View style={[s.dot, { width: size, height: size, borderRadius: size * 0.32, backgroundColor: m.color }]}>
      <Text style={[s.dotText, { fontSize: m.short.length > 2 ? size * 0.3 : size * 0.36 }]}>{m.short}</Text>
    </View>
  );
}

/** Icône d'une catégorie, d'après sa clé puis son poste. */
export function categoryIcon(key: string, group?: string): keyof typeof Ionicons.glyphMap {
  const byKey: Record<string, keyof typeof Ionicons.glyphMap> = {
    loyer: 'key-outline', energie: 'flash-outline', assurances: 'shield-checkmark-outline',
    courses: 'basket-outline', resto: 'restaurant-outline', shopping: 'bag-handle-outline',
    sante: 'medkit-outline', transport: 'train-outline', telecom: 'phone-portrait-outline',
    streaming: 'play-circle-outline', sport: 'barbell-outline', loisirs: 'ticket-outline',
    retraits: 'cash-outline', impots: 'document-text-outline', autres: 'ellipsis-horizontal',
  };
  const byGroup: Record<string, keyof typeof Ionicons.glyphMap> = {
    logement: 'home-outline', quotidien: 'basket-outline', transport: 'train-outline',
    abonnements: 'repeat-outline', loisirs: 'ticket-outline', impots: 'document-text-outline',
    retraits: 'cash-outline', autres: 'ellipsis-horizontal', epargne: 'leaf-outline',
  };
  return byKey[key] ?? (group ? byGroup[group] : undefined) ?? 'ellipse-outline';
}

export type TxCategory = { key: string; label: string; color: string; group: string };

/** En-tête de jour : « Aujourd'hui » (ou la date) et le total du jour. */
export function DayHeader({ iso, total }: { iso: string; total?: number }) {
  const t = useTheme();
  return (
    <View style={[s.dayWrap, { backgroundColor: t.bg }]}>
      <Text style={[TEXT.label, { color: t.faint }]}>{dayLabel(iso)}</Text>
      <View style={s.grow} />
      {total != null && <Text style={[TEXT.amountSmall, { color: t.faint }]}>{money(total, 'EUR', { sign: true })}</Text>}
    </View>
  );
}

/**
 * Une opération. `showBank` affiche le logo de la banque à la place de l'icône de catégorie ;
 * `category` (facultatif) teinte la pastille et choisit le pictogramme.
 */
export const TxRow = memo(function TxRow({ tx, showBank, category, last }: {
  tx: Tx; showBank?: boolean; category?: TxCategory | null; last?: boolean;
}) {
  const t = useTheme();
  const sub = showBank ? [bankShortName(tx.bank), txSubtitle(tx)].filter(Boolean).join(' · ') : txSubtitle(tx);
  const positive = tx.amount > 0;
  const color = tx.is_internal ? t.faint : positive ? t.success : category?.color ?? t.muted;
  return (
    <View style={[s.row, { borderColor: t.hairline }, last && s.rowLast]}>
      {showBank && !category
        ? <BankDot bank={tx.bank} size={38} />
        : (
          <Tile
            name={tx.is_internal ? 'swap-horizontal' : positive ? 'arrow-down' : category ? categoryIcon(category.key, category.group) : 'arrow-up'}
            color={color}
            size={38}
          />
        )}
      <View style={[s.grow, { marginLeft: 12 }]}>
        <View style={s.titleLine}>
          <Text style={[TEXT.bodyMedium, { color: t.text, flexShrink: 1 }]} numberOfLines={1}>{txTitle(tx)}</Text>
          {tx.is_internal && <Pill label="interne" />}
          {tx.status === 'PDNG' && <Pill label="en cours" />}
        </View>
        {!!sub && <Text style={[TEXT.small, { color: t.muted, marginTop: 1 }]} numberOfLines={1}>{sub}</Text>}
      </View>
      <View style={s.amountBox}>
        <Text style={[TEXT.amount, { color: tx.is_internal ? t.muted : positive ? t.success : t.text }]}>
          {money(tx.amount, tx.currency, { sign: true })}
        </Text>
        {tx.currency !== 'EUR' && tx.amount_eur != null && (
          <Text style={[TEXT.small, { color: t.faint, marginTop: 1 }]}>≈ {money(tx.amount_eur, 'EUR', { sign: true })}</Text>
        )}
      </View>
    </View>
  );
});

/** Virement entre deux de mes banques, sur une ligne : « SG → BNP », montant sans signe. */
export const TransferRow = memo(function TransferRow({ out, in: inn, last }: { out: Tx; in: Tx; last?: boolean }) {
  const t = useTheme();
  const amount = Math.abs(out.amount);
  const late = inn.booking_date !== out.booking_date;
  return (
    <View style={[s.row, { borderColor: t.hairline }, last && s.rowLast]}>
      <BankDot bank={out.bank} size={38} />
      <View style={[s.grow, { marginLeft: 12 }]}>
        <View style={s.titleLine}>
          <Text style={[TEXT.bodyMedium, { color: t.text }]} numberOfLines={1}>
            {bankShortName(out.bank)} → {bankShortName(inn.bank)}
          </Text>
          <Pill label="interne" />
        </View>
        <Text style={[TEXT.small, { color: t.muted, marginTop: 1 }]} numberOfLines={1}>
          Virement entre mes comptes{late ? ` · reçu le ${dayLabel(inn.booking_date).toLowerCase()}` : ''}
        </Text>
      </View>
      <Text style={[TEXT.amount, { color: t.muted }]}>{money(amount, out.currency)}</Text>
    </View>
  );
});

function Pill({ label }: { label: string }) {
  const t = useTheme();
  return (
    <Text style={[TEXT.micro, { color: t.faint, backgroundColor: t.tag, borderRadius: 6, overflow: 'hidden', paddingHorizontal: 6, paddingVertical: 1, fontSize: 10 }]}>
      {label}
    </Text>
  );
}

export function Chip({ label, on, onPress, icon }: {
  label: string; on: boolean; onPress: () => void; icon?: keyof typeof Ionicons.glyphMap;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress} hitSlop={4} accessibilityRole="button" accessibilityState={{ selected: on }}
      style={[s.chip, {
        backgroundColor: on ? t.accentSoft : 'transparent',
        borderColor: on ? t.accentBorder : t.border,
      }]}>
      {!!icon && <Ionicons name={icon} size={13} color={on ? t.accent : t.muted} />}
      <Text style={[TEXT.smallMedium, { color: on ? t.accent : t.muted }]}>{label}</Text>
    </Pressable>
  );
}

export function Centered({ children }: { children: React.ReactNode }) {
  return <View style={s.centered}>{children}</View>;
}

/** Chargement : blocs qui respirent, à la forme du contenu attendu. */
export function Loading({ compact = false }: { compact?: boolean }) {
  const t = useTheme();
  if (compact) {
    return (
      <View style={{ paddingTop: 8 }}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 14 }}>
            <Skeleton width={38} height={38} radius={12} delay={i * 90} />
            <View style={{ flex: 1, gap: 7 }}>
              <Skeleton width={`${62 - i * 8}%` as const} height={12} radius={6} delay={i * 90} />
              <Skeleton width={`${38 + i * 6}%` as const} height={9} radius={5} delay={i * 90} />
            </View>
            <Skeleton width={62} height={12} radius={6} delay={i * 90} />
          </View>
        ))}
      </View>
    );
  }
  return (
    <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 24, gap: 14 }}>
      <Skeleton width={110} height={10} radius={5} />
      <Skeleton width={230} height={40} radius={12} />
      <Skeleton width="100%" height={172} radius={RADIUS.xl} style={{ marginTop: 6 }} />
      <Skeleton width="100%" height={72} radius={RADIUS.lg} />
      <Skeleton width="100%" height={72} radius={RADIUS.lg} />
      <View style={{ alignItems: 'center', marginTop: 10 }}>
        <LogoLoader size={44} />
      </View>
      <Text style={{ color: t.faint, fontFamily: TEXT.small.fontFamily, fontSize: 12, textAlign: 'center' }}>
        On récupère tes comptes…
      </Text>
    </View>
  );
}

// Hors connexion : un seul écran par page (voir src/lib/offline.ts), les autres blocs en échec s'effacent.
const offlineStore = createOfflineStore();
let nextOfflineId = 0;

/** Coupure réseau : écran « Pas de connexion », nouvel essai toutes les 5 s, contenu de retour dès que ça passe. */
function Offline({ onRetry }: { onRetry?: () => unknown }) {
  const focused = useIsFocused();
  const [id] = useState(() => ++nextOfflineId);
  const retry = useRef(onRetry);
  useLayoutEffect(() => { retry.current = onRetry; });
  const hasRetry = !!onRetry;
  useEffect(() => {
    offlineStore.register(id, hasRetry ? () => retry.current?.() : null, false);
    return () => offlineStore.unregister(id);
  }, [id, hasRetry]);
  useEffect(() => { offlineStore.setFocused(id, focused); }, [id, focused, hasRetry]);
  const leader = useSyncExternalStore(offlineStore.subscribe, offlineStore.leader, offlineStore.leader);
  const canRetry = useSyncExternalStore(offlineStore.subscribe, offlineStore.canRetry, offlineStore.canRetry);
  return leader === id ? <OfflinePanel canRetry={canRetry} /> : null;
}

function OfflinePanel({ canRetry }: { canRetry: boolean }) {
  const t = useTheme();
  const [left, setLeft] = useState(RETRY_SECONDS);
  const [trying, setTrying] = useState(false);
  const busy = useRef(false);
  const remaining = useRef(RETRY_SECONDS);
  const alive = useRef(true);

  const run = useCallback(async () => {
    if (busy.current) return; // jamais deux essais en même temps
    busy.current = true;
    setTrying(true);
    try {
      await offlineStore.retryAll();
    } finally {
      busy.current = false;
      remaining.current = RETRY_SECONDS;
      if (alive.current) { setTrying(false); setLeft(RETRY_SECONDS); }
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    if (!canRetry) return () => { alive.current = false; };
    const timer = setInterval(() => {
      if (busy.current) return;
      remaining.current -= 1;
      if (remaining.current <= 0) run();
      else setLeft(remaining.current);
    }, 1000);
    return () => { alive.current = false; clearInterval(timer); };
  }, [run, canRetry]);

  return (
    <View style={s.offline}>
      <View style={[s.offlineRing, { borderColor: t.border, backgroundColor: t.card }]}>
        <Ionicons name="cloud-offline-outline" size={34} color={t.accent} />
      </View>
      <Text style={[TEXT.h2, { color: t.text, marginTop: 14 }]}>Pas de connexion</Text>
      {canRetry ? (
        <>
          <Text style={[TEXT.small, { color: t.muted, textAlign: 'center' }]}>
            {trying ? 'Nouvel essai…' : `Nouvel essai automatique dans ${left} s`}
          </Text>
          <Pressable onPress={run} disabled={trying} hitSlop={8} style={[s.retry, { backgroundColor: t.tag, borderColor: t.border }]}>
            <Ionicons name="refresh" size={14} color={t.accent} />
            <Text style={[TEXT.smallMedium, { color: t.accent }]}>Réessayer</Text>
          </Pressable>
        </>
      ) : (
        <Text style={[TEXT.small, { color: t.muted, textAlign: 'center' }]}>Vérifie ta connexion puis reviens sur cet écran.</Text>
      )}
    </View>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => unknown }) {
  const t = useTheme();
  if (isNetworkError(message)) return <Offline onRetry={onRetry} />;
  return (
    <View style={[s.error, { backgroundColor: t.lossSoft, borderColor: t.danger }]}>
      <Ionicons name="alert-circle-outline" size={18} color={t.danger} />
      <View style={s.grow}>
        <Text style={[TEXT.small, { color: t.danger }]}>{message}</Text>
        {onRetry && (
          <Text onPress={() => { onRetry(); }} style={[TEXT.smallMedium, { color: t.danger, marginTop: 6, textDecorationLine: 'underline' }]}>
            Réessayer
          </Text>
        )}
      </View>
    </View>
  );
}

/** État vide : une icône, une phrase, un geste possible. */
export function Empty({ text, icon = 'sparkles-outline', action }: {
  text: string; icon?: keyof typeof Ionicons.glyphMap; action?: { label: string; onPress: () => void };
}) {
  const t = useTheme();
  return (
    <View style={s.empty}>
      <Tile name={icon} color={t.accent} size={46} />
      <Text style={[TEXT.body, { color: t.muted, textAlign: 'center', marginTop: 12, maxWidth: 280 }]}>{text}</Text>
      {action && (
        <Pressable onPress={action.onPress} style={[s.retry, { backgroundColor: t.accentSoft, borderColor: t.accentBorder, marginTop: 14 }]}>
          <Text style={[TEXT.smallMedium, { color: t.accent }]}>{action.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  dot: { alignItems: 'center', justifyContent: 'center' },
  logoBox: { backgroundColor: '#FFFFFF', overflow: 'hidden' },
  logoImg: { width: '100%', height: '100%' },
  dotText: { color: '#fff', fontFamily: TEXT.title.fontFamily },
  dayWrap: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 22, paddingBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 13, borderBottomWidth: StyleSheet.hairlineWidth },
  rowLast: { borderBottomWidth: 0 },
  grow: { flex: 1, minWidth: 0 },
  titleLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  amountBox: { alignItems: 'flex-end', marginLeft: 10 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1,
    borderRadius: RADIUS.pill, paddingHorizontal: 13, paddingVertical: 7,
  },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  offline: { alignItems: 'center', gap: 6, paddingVertical: 36, paddingHorizontal: 24 },
  offlineRing: {
    width: 76, height: 76, borderRadius: 38, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  retry: {
    flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12,
    borderWidth: 1, borderRadius: RADIUS.pill, paddingHorizontal: 18, paddingVertical: 9,
  },
  error: {
    flexDirection: 'row', gap: 10, borderWidth: 1, borderRadius: RADIUS.md,
    padding: 14, marginHorizontal: 20, marginTop: 12,
  },
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: 44, paddingHorizontal: 32 },
});
