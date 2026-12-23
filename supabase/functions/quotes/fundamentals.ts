// Comptes d'une société : comble les postes que Yahoo laisse vides (module pur, testé dans fundamentals.test.ts).

export type Point = { d: string; v: number; cur: string | null };
export type Series = Record<string, Point[]>;

/** Postes voisins, demandés en plus de ceux que lit l'app. */
export const SPARE_FLOWS = ['OperatingRevenue', 'NormalizedEBITDA', 'ReconciledDepreciation', 'DilutedNIAvailtoComStockholders'];
export const SPARE_BALANCES = ['OrdinarySharesNumber', 'ShareIssued'];

/** Additionne ou divise deux séries aux dates qu'elles ont en commun. */
const both = (a: Point[] = [], b: Point[] = [], f: (x: number, y: number) => number): Point[] =>
  a.flatMap((p) => {
    const q = b.find((x) => x.d === p.d);
    return q ? [{ ...p, v: f(p.v, q.v) }] : [];
  });

/**
 * Constaté le 23/12/2026 : Yahoo renvoie vides le chiffre d'affaires, l'EBITDA, le nombre d'actions et le BPA de toutes les
 * sociétés. Sans eux, ni valorisation ni F-score : on les déduit des postes voisins, sans jamais remplacer une série donnée.
 */
export function fillGaps(ts: Series): Series {
  const out: Series = { ...ts };
  const fill = (key: string, ...sources: (Point[] | undefined)[]) => {
    const found = out[key]?.length ? undefined : sources.find((s) => s?.length);
    if (found) out[key] = found;
  };
  for (const p of ['annual', 'trailing']) {
    fill(`${p}TotalRevenue`, ts[`${p}OperatingRevenue`]);
    fill(`${p}EBITDA`, ts[`${p}NormalizedEBITDA`], both(ts[`${p}EBIT`], ts[`${p}ReconciledDepreciation`], (x, y) => x + y));
  }
  fill('annualDilutedAverageShares', ts.annualOrdinarySharesNumber, ts.annualShareIssued);
  const shares = out.annualDilutedAverageShares ?? [];
  // Le nombre d'actions n'existe pas sur 12 mois glissants : on prend celui du dernier exercice clos.
  const perShare = (income: Point[] = []) => income.flatMap((p) => {
    const n = shares.filter((x) => x.d <= p.d).at(-1)?.v;
    return n ? [{ ...p, v: p.v / n }] : [];
  });
  fill('annualDilutedEPS', perShare(ts.annualDilutedNIAvailtoComStockholders));
  fill('trailingDilutedEPS', perShare(ts.trailingDilutedNIAvailtoComStockholders));
  return out;
}
