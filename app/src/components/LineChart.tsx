// Courbe de l'historique (react-native-svg). Toute la géométrie vient de src/lib/chart.ts (testé).
import { useId, useMemo, useState } from 'react';
import { ActivityIndicator, type GestureResponderEvent, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { chartState, linePath, nearestIndex, niceTicks, scale, tickLabel, variation, yDomain } from '@/lib/chart';
import { ErrorBox } from '@/components/ui';
import { money, pct, shortDate } from '@/lib/format';
import { PERIODS, type Period, type Point } from '@/lib/history';
import { useTheme } from '@/lib/theme';

export type Series = { points: Point[]; dashed?: boolean; label: string };

const PAD = { left: 48, right: 8, top: 10, bottom: 22 };

/** `loading` : données en cours de chargement ; `error` : échec de lecture (affiché avec « Réessayer »). */
export function LineChart({ series, height = 180, loading = false, error = null, onRetry }: {
  series: Series[]; height?: number; loading?: boolean; error?: string | null; onRetry?: () => void;
}) {
  const t = useTheme();
  const [width, setWidth] = useState(0);
  // 1 doigt : un point ; 2 doigts : deux dates à comparer (indices triés).
  const [active, setActive] = useState<number[]>([]);

  // Axe X : les dates de la 1re série ; les autres séries s'alignent sur ces dates.
  const dates = useMemo(() => series[0]?.points.map((p) => p.date) ?? [], [series]);
  const state = chartState(loading ? null : series[0]?.points ?? [], error);

  // Échelle calée sur la 1re série seule (la valeur) : ses variations remplissent la hauteur. Les autres
  // (montant investi, souvent loin en dessous) sont coupées au cadre ; leur valeur reste dans la bulle.
  const clipId = `plot${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const change = useMemo(() => variation(series[0]?.points ?? []), [series]);
  const geo = useMemo(() => {
    const [lo, hi] = yDomain(series[0]?.points.map((p) => p.value) ?? []);
    const x = scale([0, Math.max(dates.length - 1, 1)], [PAD.left, Math.max(width - PAD.right, PAD.left + 1)]);
    const y = scale([lo, hi], [height - PAD.bottom, PAD.top]);
    const xs = dates.map((_, i) => x(i));
    const paths = series.map((s) => {
      const byDate = new Map(s.points.map((p) => [p.date, p.value]));
      return linePath(dates.map((d, i) => {
        const v = byDate.get(d);
        return { x: xs[i], y: v == null ? null : y(v) };
      }));
    });
    const ticks = niceTicks(lo, hi);
    const step = ticks.length > 1 ? ticks[1] - ticks[0] : Math.abs(hi - lo);
    return { xs, y, paths, ticks, labels: ticks.map((v) => tickLabel(v, step)) };
  }, [series, dates, width, height]);

  // Le doigt sur la courbe : point le plus proche (sans bloquer le défilement vertical de l'écran).
  // Deux doigts : les deux points les plus proches, pour comparer deux dates.
  const xs = geo.xs;
  const responder = useMemo(() => {
    const pick = (e: GestureResponderEvent) => {
      const touches = e.nativeEvent.touches.length >= 2 ? e.nativeEvent.touches.slice(0, 2) : [e.nativeEvent];
      const idx = [...new Set(touches.map((tc) => nearestIndex(xs, tc.locationX)))].filter((i) => i >= 0);
      setActive(idx.sort((a, b) => a - b));
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => g.numberActiveTouches >= 2 || Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderTerminationRequest: (_, g) => g.numberActiveTouches < 2, // l'écran ne défile pas pendant une comparaison
      onPanResponderGrant: pick,
      onPanResponderMove: pick,
      onPanResponderRelease: () => setActive([]),
      onPanResponderTerminate: () => setActive([]),
    });
  }, [xs]);

  if (state === 'error') return <ErrorBox message={error ?? 'Historique indisponible.'} onRetry={onRetry} />;
  if (state === 'loading') {
    return (
      <View style={[s.empty, { height: height / 2, borderColor: 'transparent' }]}>
        <ActivityIndicator color={t.primary} />
      </View>
    );
  }
  if (state === 'empty') {
    return (
      <View style={[s.empty, { height: height / 2, borderColor: t.border }]}>
        <Text style={{ color: t.muted, fontSize: 13 }}>La courbe se remplit chaque soir à 22 h.</Text>
      </View>
    );
  }

  const colors = [t.primary, t.muted];
  const changeColor = !change || change.abs === 0 ? t.muted : change.abs > 0 ? t.success : t.danger;

  return (
    <View>
      {change && (
        <Text style={[s.change, { color: changeColor }]}>
          {money(change.abs, 'EUR', { sign: true })}{change.pct != null ? ` (${pct(change.pct)})` : ''}
          <Text style={{ color: t.muted, fontWeight: '400' }}> depuis le {shortDate(change.from)}</Text>
        </Text>
      )}
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} {...responder.panHandlers}>
      {width > 0 && (
        <Svg width={width} height={height}>
          <Defs>
            <ClipPath id={clipId}>
              <Rect x={PAD.left} y={PAD.top} width={Math.max(width - PAD.left - PAD.right, 1)} height={height - PAD.top - PAD.bottom} />
            </ClipPath>
          </Defs>
          {geo.ticks.map((v) => (
            <Line key={`g${v}`} x1={PAD.left} x2={width - PAD.right} y1={geo.y(v)} y2={geo.y(v)} stroke={t.border} strokeWidth={1} />
          ))}
          {geo.ticks.map((v, i) => (
            <SvgText key={`l${v}`} x={PAD.left - 6} y={geo.y(v) + 4} fontSize={10} fill={t.muted} textAnchor="end">
              {geo.labels[i]}
            </SvgText>
          ))}
          <SvgText x={PAD.left} y={height - 6} fontSize={10} fill={t.muted}>{shortDate(dates[0])}</SvgText>
          <SvgText x={width - PAD.right} y={height - 6} fontSize={10} fill={t.muted} textAnchor="end">
            {shortDate(dates[dates.length - 1])}
          </SvgText>
          {geo.paths.map((d, i) => (
            <Path key={series[i].label} d={d} fill="none" stroke={colors[i % colors.length]} strokeWidth={2}
              clipPath={i > 0 ? `url(#${clipId})` : undefined}
              strokeDasharray={series[i].dashed ? '5 4' : undefined} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {active.length === 2 && (
            <Rect x={geo.xs[active[0]]} y={PAD.top} width={geo.xs[active[1]] - geo.xs[active[0]]}
              height={height - PAD.top - PAD.bottom} fill={t.primary} opacity={0.12} />
          )}
          {active.map((i) => (
            <Line key={`a${i}`} x1={geo.xs[i]} x2={geo.xs[i]} y1={PAD.top} y2={height - PAD.bottom} stroke={t.text} strokeWidth={1} />
          ))}
        </Svg>
      )}
      {active.length > 0 && (
        <View pointerEvents="none" style={[s.bubble, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[s.bubbleText, { color: t.text }]}>
            {active.length === 2 ? compare(series, dates[active[0]], dates[active[1]]) : bubble(series, dates[active[0]])}
          </Text>
        </View>
      )}
    </View>
    </View>
  );
}

/** « 12 nov. : 47 980 € » (+ libellé si plusieurs séries, « · incomplet » si un cours ou un taux manquait). */
function bubble(series: Series[], date: string): string {
  const lines = series.map((sr) => {
    const p = sr.points.find((x) => x.date === date);
    const amount = p?.value == null ? '—' : money(p.value);
    const label = series.length > 1 ? `${sr.label} ` : '';
    return `${label}${amount}${p?.doubtful ? ' · incomplet' : ''}`;
  });
  return `${shortDate(date)} : ${lines.join('\n')}`;
}

/** Deux doigts : « 12 nov. → 3 déc. : +1 234 € (+2,6 %) » par série, du premier au dernier point connu de l'intervalle. */
function compare(series: Series[], from: string, to: string): string {
  const lines = series.map((sr) => {
    const v = variation(sr.points.filter((p) => p.date >= from && p.date <= to));
    const amount = v ? `${money(v.abs, 'EUR', { sign: true })}${v.pct != null ? ` (${pct(v.pct)})` : ''}` : '—';
    return `${series.length > 1 ? `${sr.label} ` : ''}${amount}`;
  });
  return `${shortDate(from)} → ${shortDate(to)} : ${lines.join('\n')}`;
}

export function PeriodPicker({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  const t = useTheme();
  return (
    <View style={s.periods}>
      {PERIODS.map((p) => (
        <Pressable key={p} onPress={() => onChange(p)} hitSlop={6}
          style={[s.period, p === value && { backgroundColor: t.tag }]}>
          <Text style={{ color: p === value ? t.primary : t.muted, fontWeight: '600', fontSize: 13 }}>{p}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  empty: { alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, borderStyle: 'dashed' },
  bubble: { position: 'absolute', top: 0, alignSelf: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth },
  bubbleText: { fontSize: 13, fontWeight: '600' },
  change: { fontSize: 13, fontWeight: '600', marginBottom: 6, fontVariant: ['tabular-nums'] },
  periods: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  period: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8 },
});
