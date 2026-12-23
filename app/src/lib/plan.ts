// De toutes les lignes à une liste d'ordres réalisable : ce qu'il faut vendre, puis ce que l'argent disponible permet
// d'acheter, compte par compte (module pur, testé dans tests/plan.test.ts). Le liquide d'un PEA ne paie pas un achat sur un CTO.
import type { Decision } from './decision';

export type Account = { id: string; name: string; envelope: string; cash: number };
/** Une position : la part d'une ligne logée dans un compte. value et pnl en €, null si le cours manque. */
export type Lot = { positionId: string; account: string; name: string; quantity: number; value: number | null; pnl: number | null };
export type Holdable = Lot & { symbol: string | null; index: string | null; leveraged: boolean; underlying: string | null };
/** Une ligne = une exposition : le même titre dans deux comptes, ou deux ETF du même indice, comptent ensemble. */
export type Line = {
  key: string; name: string; symbol: string | null; leveraged: boolean; underlying: string | null; value: number | null; lots: Lot[];
};

const total = (a: (number | null)[]) => (a.every((x) => x == null) ? null : a.reduce<number>((s, x) => s + (x ?? 0), 0));

/** Regroupe les positions en lignes, la plus grosse en tête. Nom et cotation sont ceux de la plus grosse position. */
export function groupLines(positions: Holdable[]): Line[] {
  const groups = new Map<string, Holdable[]>();
  for (const p of positions) {
    const key = p.index && !p.leveraged ? `indice:${p.index}` : p.symbol ?? p.positionId;
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  return [...groups].map(([key, g]) => {
    const lots = [...g].sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
    const main = lots.find((p) => p.symbol) ?? lots[0];
    return {
      key, name: main.name, symbol: main.symbol, leveraged: main.leveraged, underlying: main.underlying, value: total(lots.map((p) => p.value)),
      lots: lots.map(({ positionId, account, name, quantity, value, pnl }) => ({ positionId, account, name, quantity, value, pnl })),
    };
  }).sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
}

/** Part d'un ordre à passer dans un compte. `quantity` : nombre de titres correspondant, au cours actuel ; `gain` : voir Order. */
export type Part = { account: string; name: string; amount: number; quantity: number; gain: number };
export type Order = {
  kind: 'buy' | 'sell';
  /** Montant réalisable, en €. */
  amount: number;
  parts: Part[];
  /** Plus ou moins-value que la vente dégage sur un CTO, en € (0 dans une enveloppe : rien à déclarer). */
  gain: number;
  /** Achat souhaité mais que les liquidités ne couvrent pas, en €. */
  missing: number;
};

const part = (l: Lot, amount: number, gain = 0): Part =>
  ({ account: l.account, name: l.name, amount, quantity: l.value ? (amount / l.value) * l.quantity : 0, gain });

/** Vente répartie entre les comptes : d'abord là où elle coûte le moins d'impôt (moins-values, puis PEA, puis plus-values). */
export function sellOrder(line: Line, amount: number, accounts: Account[]): Order {
  const cto = new Set(accounts.filter((a) => a.envelope === 'cto').map((a) => a.id));
  const rate = (l: Lot) => (cto.has(l.account) && l.value ? (l.pnl ?? 0) / l.value : 0);
  const order: Order = { kind: 'sell', amount: 0, parts: [], gain: 0, missing: 0 };
  for (const l of line.lots.filter((x) => (x.value ?? 0) > 0).sort((a, b) => rate(a) - rate(b))) {
    const take = Math.min(amount - order.amount, l.value!);
    if (take <= 0.005) break;
    order.parts.push(part(l, take, take * rate(l)));
    order.amount += take;
    order.gain += take * rate(l);
  }
  return order;
}

/**
 * Achat financé par les liquidités des comptes où la ligne est déjà logée ; `cash` est débité au passage.
 * Un PEA passe en premier (les gains n'y sont pas imposés), puis le compte le mieux garni.
 */
function buyOrder(line: Line, amount: number, accounts: Account[], cash: Map<string, number>, min: number): Order {
  const order: Order = { kind: 'buy', amount: 0, parts: [], gain: 0, missing: amount };
  const pea = new Set(accounts.filter((a) => a.envelope.startsWith('pea')).map((a) => a.id)), left = (l: Lot) => cash.get(l.account) ?? 0;
  const homes = [...new Map(line.lots.map((l) => [l.account, l])).values()]
    .sort((a, b) => Number(pea.has(b.account)) - Number(pea.has(a.account)) || left(b) - left(a));
  for (const l of homes) {
    const take = Math.min(order.missing, left(l));
    if (take < min) continue;
    order.parts.push(part(l, take));
    order.amount += take;
    order.missing -= take;
    cash.set(l.account, left(l) - take);
  }
  if (order.missing < min) order.missing = 0;
  return order;
}

/** Impôt qu'une plus-value ajoute à l'année, sachant le net déjà réalisé : rien tant que des pertes la couvrent. */
export const extraTax = (gain: number, realized: number, rate: number) =>
  rate * Math.max(0, Math.max(0, realized + gain) - Math.max(0, realized));

export type PlanItem = { line: Line; decision: Decision; verdict: number; vol: number | null };
export type Plan = {
  orders: Map<string, Order>;
  sell: number; buy: number; missing: number;
  /** Impôt que les ventes proposées ajoutent à celui de l'année, en €. */
  tax: number;
  /** Plus-value nette de l'année sur les CTO une fois ces ventes passées (< 0 : perte) ; null si aucune n'est sur un CTO. */
  yearGain: number | null;
  /** Liquidités de tous les comptes, avant et après les ordres. L'impôt à garder est encore dans `cashAfter`. */
  cashBefore: number; cashAfter: number;
};

/**
 * Les ventes d'abord : leur produit s'ajoute aux liquidités du compte. L'impôt porte sur la plus-value nette de toutes les
 * ventes, moins les pertes déjà réalisées (`realized` < 0) ; chaque CTO en garde sa part, au prorata de ses gains. Puis les
 * achats, du mieux noté au moins bien noté et, à note égale, du moins volatil au plus volatil, tant qu'il reste de l'argent.
 */
export function planOrders(items: PlanItem[], accounts: Account[], opts: { taxRate: number; minOrder: number; realized: number }): Plan {
  const cash = new Map(accounts.map((a) => [a.id, a.cash]));
  const cashBefore = accounts.reduce((s, a) => s + a.cash, 0);
  const orders = new Map<string, Order>();
  let sell = 0, buy = 0, missing = 0;
  for (const { line, decision } of items.filter((x) => x.decision.delta < 0)) {
    const o = sellOrder(line, -decision.delta, accounts);
    orders.set(line.key, o);
    sell += o.amount;
  }
  const sold = [...orders.values()].flatMap((o) => o.parts);
  const gains = sold.reduce((s, p) => s + Math.max(0, p.gain), 0), net = sold.reduce((s, p) => s + p.gain, 0);
  const tax = extraTax(net, opts.realized, opts.taxRate);
  const cto = new Set(accounts.filter((a) => a.envelope === 'cto').map((a) => a.id));
  for (const p of sold) {
    const kept = gains > 0 ? (tax * Math.max(0, p.gain)) / gains : 0;
    cash.set(p.account, (cash.get(p.account) ?? 0) + p.amount - kept);
  }
  const buys = items.filter((x) => x.decision.delta > 0).sort((a, b) => b.verdict - a.verdict || (a.vol ?? 9) - (b.vol ?? 9));
  for (const { line, decision } of buys) {
    const o = buyOrder(line, decision.delta, accounts, cash, opts.minOrder);
    orders.set(line.key, o);
    buy += o.amount;
    missing += o.missing;
  }
  const yearGain = sold.some((p) => cto.has(p.account)) ? opts.realized + net : null;
  return { orders, sell, buy, missing, tax, yearGain, cashBefore, cashAfter: cashBefore + sell - buy };
}
