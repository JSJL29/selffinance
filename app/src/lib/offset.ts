// Objectif « 0 € de plus-value imposable » : ce qu'il reste à effacer, et quelles ventes en
// moins-value latente le font (module pur, testé dans tests/offset.test.ts).
// Montants en EUR, PRU moyen, frais de courtage exclus : estimation, comme le reste du bilan.

export type OffsetPosition = {
  id: string;
  account_name: string;
  instrument_name: string;
  quantity: number;
  avg_cost: number;
  cost_currency: string;
  last_price: number | null;
  /** Valeur − prix de revient, en EUR : négatif = moins-value latente. */
  pnl_eur: number | null;
};

export type OffsetPick = {
  position: OffsetPosition;
  /** Quantité à vendre, éventuellement partielle, au centième de titre. */
  quantity: number;
  /** Moins-value réalisée par cette vente, en EUR, positive. */
  loss_eur: number;
};

export type OffsetPlan = {
  /** Net réalisé de l'année, tel que le bilan le calcule (gains + moins-values constatées). */
  net: number;
  /** Moins-values des années passées, saisies dans les réglages de l'année. */
  carried: number;
  /** Reste à effacer : max(0, net − carried). */
  remaining: number;
  /** Ventes à faire, de la plus grosse moins-value latente à la plus petite. */
  picks: OffsetPick[];
  /** Reste à effacer quand les positions ne suffisent pas (0 si l'objectif est atteignable). */
  pending: number;
};

const round2 = (n: number) => Math.round(n * 100) / 100;
/** En dessous, on considère l'objectif atteint : inutile de vendre pour un centime. */
const EPSILON = 0.01;

export function planOffset(net: number, carried: number, positions: OffsetPosition[]): OffsetPlan {
  const remaining = round2(Math.max(0, net - Math.max(0, carried)));
  let left = remaining;
  const picks: OffsetPick[] = [];

  // Les plus grosses moins-values d'abord : moins de lignes à vendre pour le même résultat.
  // Sans cours connu, impossible de chiffrer la moins-value d'une vente : la ligne est écartée.
  const usable = positions
    .filter((p) => p.pnl_eur != null && p.pnl_eur < -EPSILON && p.quantity > 0
      && p.last_price != null && p.last_price > 0)
    .sort((a, b) => (a.pnl_eur ?? 0) - (b.pnl_eur ?? 0));

  for (const p of usable) {
    if (left <= EPSILON) break;
    const total = -(p.pnl_eur ?? 0);
    if (total <= left + EPSILON / 2) {
      picks.push({ position: p, quantity: p.quantity, loss_eur: round2(total) });
      left = round2(left - total);
      continue;
    }
    // Vente partielle : juste ce qu'il faut. Au centième supérieur, pour ne pas laisser un
    // reliquat de quelques centimes sous prétexte d'arrondi.
    const perUnit = total / p.quantity;
    const quantity = Math.min(p.quantity, Math.ceil((left / perUnit) * 100) / 100);
    if (!(quantity > 0)) continue;
    const loss = round2(quantity * perUnit);
    picks.push({ position: p, quantity, loss_eur: loss });
    left = round2(left - loss);
  }

  return {
    net: round2(net),
    carried: round2(Math.max(0, carried)),
    remaining,
    picks,
    pending: round2(Math.max(0, left)),
  };
}
