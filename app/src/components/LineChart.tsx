// Courbe de l'historique (react-native-svg). Toute la géométrie vient de src/lib/chart.ts (testé).
import { useId, useMemo, useState } from 'react';
import { type GestureResponderEvent, PanResponder, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { chartState, nearestIndex, niceTicks, scale, smoothArea, smoothPath, tickLabel, variation, yDomain } from '@/lib/chart';
import { ErrorBox } from '@/components/ui';
import { Segmented, Skeleton } from '@/components/motion';
import { money, pct, shortDate } from '@/lib/format';
import { PERIODS, type Period, type Point } from '@/lib/history';
import { FONT, RADIUS, TEXT, useTheme } from '@/lib/theme';

export type Series = { points: Point[]; dashed?: boolean; label: string };

const PAD = { left: 46, right: 10, top: 12, bottom: 22 };

/** `loading` : données en cours de chargement ; `error` : échec de lecture (affiché avec « Réessayer »). */
export function LineChart({ series, height = 176, loading = false, error = null, onRetry, compact = false }: {
  series: Series[]; height?: number; loading?: boolean; error?: string | null; onRetry?: () => void; compact?: boolean;
}) {
  const t = useTheme();
  const [width, setWidth] = useState(0);
  // 1 doigt : un point ; 2 doigts : deux dates à comparer (indices triés).
  const [active, setActive] = useState<number[]>([]);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  // Axe X : les dates de la 1re série ; les autres séries s'alignent sur ces dates.
  const dates = useMemo(() => series[0]?.points.map((p) => p.date) ?? [], [series]);
  const state = chartState(loading ? null : series[0]?.points ?? [], error);

  // Échelle calée sur la 1re série seule (la valeur) : ses variations remplissent la hauteur. L'indice de
  // comparaison est coupé au cadre ; sa valeur reste dans la bulle.
  const change = useMemo(() => variation(series[0]?.points ?? []), [series]);
  const geo = useMemo(() => {
    const [lo, hi] = yDomain(series[0]?.points.map((p) => p.value) ?? []);
    const x = scale([0, Math.max(dates.length - 1, 1)], [PAD.left, Math.max(width - PAD.right, PAD.left + 1)]);
    const y = scale([lo, hi], [height - PAD.bottom, PAD.top]);
    const xs = dates.map((_, i) => x(i));
    const paths = series.map((s) => {
      const byDate = new Map(s.points.map((p) => [p.date, p.value]));
      return dates.map((d, i) => {
        const v = byDate.get(d);
        return { x: xs[i], y: v == null ? null : y(v) };
      });
    });
    const ticks = niceTicks(lo, hi, 3);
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
      <View style={{ gap: 10, paddingTop: 4 }}>
        <Skeleton width={150} height={16} radius={6} />
        <Skeleton width="100%" height={height - 40} radius={RADIUS.md} />
      </View>
    );
  }
  if (state === 'empty') {
    return (
      <View style={[s.empty, { height: height * 0.7, borderColor: t.border }]}>
        <Text style={[TEXT.small, { color: t.faint, textAlign: 'center' }]}>
          La courbe se remplit chaque soir à 22 h.
        </Text>
      </View>
    );
  }

  const changeColor = !change || change.abs === 0 ? t.muted : change.abs > 0 ? t.success : t.danger;
  const lineColors = [t.chart, t.muted];
  const last = geo.paths[0]?.filter((p) => p.y != null).at(-1);

  return (
    <View>
      {change && !compact && (
        <View style={s.changeRow}>
          <Text style={[TEXT.amountSmall, { color: changeColor }]}>
            {money(change.abs, 'EUR', { sign: true })}
            {change.pct != null ? `  ${pct(change.pct)}` : ''}
          </Text>
          <Text style={[TEXT.small, { color: t.faint }]}>depuis le {shortDate(change.from)}</Text>
        </View>
      )}
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} {...responder.panHandlers}>
        {width > 0 && (
          <Svg width={width} height={height}>
            <Defs>
              <LinearGradient id={`a${uid}`} x1="0" y1="0" x2="92%" y2="100%">
                <Stop offset="0" stopColor={t.chart} stopOpacity="0.20" />
                <Stop offset="0.62" stopColor={t.chart} stopOpacity="0.09" />
                <Stop offset="1" stopColor={t.chart} stopOpacity="0" />
              </LinearGradient>
              <ClipPath id={`c${uid}`}>
                <Rect x={PAD.left} y={PAD.top} width={Math.max(width - PAD.left - PAD.right, 1)} height={height - PAD.top - PAD.bottom} />
              </ClipPath>
            </Defs>
            {geo.ticks.map((v) => (
              <Line key={`g${v}`} x1={PAD.left} x2={width - PAD.right} y1={geo.y(v)} y2={geo.y(v)}
                stroke={t.hairline} strokeWidth={1} strokeDasharray="2 5" />
            ))}
            {geo.ticks.map((v, i) => (
              <SvgText key={`l${v}`} x={PAD.left - 10} y={geo.y(v) + 3.5} fontSize={10} fontFamily={FONT.medium} fill={t.muted} textAnchor="end">
                {geo.labels[i]}
              </SvgText>
            ))}
            <Path d={smoothArea(geo.paths[0] ?? [], height - PAD.bottom)} fill={`url(#a${uid})`} clipPath={`url(#c${uid})`} />
            {geo.paths.map((pts, i) => (
              <Path
                key={series[i].label} d={smoothPath(pts)} fill="none" stroke={lineColors[i % lineColors.length]}
                strokeWidth={i === 0 ? 2.2 : 1.6} strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={series[i].dashed ? '4 4' : undefined}
                clipPath={i > 0 ? `url(#c${uid})` : undefined}
                opacity={i === 0 ? 1 : 0.55}
              />
            ))}
            {last?.y != null && <Circle cx={last.x} cy={last.y} r={7} fill={t.chart} opacity={0.16} />}
            {last?.y != null && <Circle cx={last.x} cy={last.y} r={3} fill={t.chart} />}
            {active.length === 2 && (
              <Rect x={geo.xs[active[0]]} y={PAD.top} width={geo.xs[active[1]] - geo.xs[active[0]]}
                height={height - PAD.top - PAD.bottom} fill={t.chart} opacity={0.1} rx={4} />
            )}
            {active.map((i) => (
              <Line key={`a${i}`} x1={geo.xs[i]} x2={geo.xs[i]} y1={PAD.top} y2={height - PAD.bottom}
                stroke={t.muted} strokeWidth={1} strokeDasharray="3 3" />
            ))}
            {active.map((i) => {
              const p = geo.paths[0]?.[i];
              return p?.y != null ? <Circle key={`d${i}`} cx={p.x} cy={p.y} r={4.5} fill={t.bg} stroke={t.chart} strokeWidth={2} /> : null;
            })}
            <SvgText x={PAD.left} y={height - 4} fontSize={10} fontFamily={FONT.medium} fill={t.muted}>
              {shortDate(dates[0])}
            </SvgText>
            <SvgText x={width - PAD.right} y={height - 4} fontSize={10} fontFamily={FONT.medium} fill={t.muted} textAnchor="end">
              {shortDate(dates[dates.length - 1])}
            </SvgText>
          </Svg>
        )}
        {active.length > 0 && (
          <View
            pointerEvents="none"
            style={[
              s.bubble,
              { backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : t.text, borderColor: t.border },
              { left: Math.min(Math.max(geo.xs[active[0]] - 80, 4), Math.max(width - 168, 4)) },
            ]}
          >
            <Text style={[TEXT.smallMedium, { color: t.scheme === 'dark' ? t.text : '#FFFFFF', textAlign: 'center' }]}>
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
  return `${shortDate(date)} · ${lines.join('\n')}`;
}

/** Deux doigts : « 12 nov. → 3 déc. : +1 234 € (+2,6 %) » par série, du premier au dernier point connu de l'intervalle. */
function compare(series: Series[], from: string, to: string): string {
  const lines = series.map((sr) => {
    const v = variation(sr.points.filter((p) => p.date >= from && p.date <= to));
    const amount = v ? `${money(v.abs, 'EUR', { sign: true })}${v.pct != null ? ` (${pct(v.pct)})` : ''}` : '—';
    return `${series.length > 1 ? `${sr.label} ` : ''}${amount}`;
  });
  return `${shortDate(from)} → ${shortDate(to)}\n${lines.join('\n')}`;
}

/** Période affichée : pastille qui glisse d'un cran à l'autre. */
export function PeriodPicker({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  const t = useTheme();
  return (
    <Segmented
      style={{ marginTop: 10, backgroundColor: t.tag }}
      options={PERIODS.map((p) => ({ value: p, label: p }))}
      value={value}
      onChange={onChange}
    />
  );
}

const s = StyleSheet.create({
  empty: { alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: RADIUS.md, borderStyle: 'dashed' },
  bubble: {
    position: 'absolute', top: 0, minWidth: 120, maxWidth: 200, paddingHorizontal: 10, paddingVertical: 7,
    borderRadius: 10, borderWidth: StyleSheet.hairlineWidth,
  },
  changeRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 4 },
});
