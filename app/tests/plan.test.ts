// Lancer : node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { type Account, type Holdable, type Line, type PlanItem, extraTax, groupLines, planOrders, sellOrder } from '../src/lib/plan.ts';

const PEA: Account = { id: 'pea', name: 'PEA', envelope: 'pea', cash: 0 };
const CTO: Account = { id: 'cto', name: 'CTO', envelope: 'cto', cash: 0 };
const pos = (over: Partial<Holdable>): Holdable => ({
  positionId: 'p', account: 'cto', name: 'Titre', quantity: 10, value: 1000, pnl: 0, symbol: 'X', index: null, leveraged: false, underlying: null, ...over,
});
const line = (key: string, ...lots: Partial<Holdable>[]): Line =>
  ({ ...groupLines((lots.length ? lots : [{}]).map((l) => pos({ symbol: key, ...l })))[0], key });
const item = (l: Line, delta: number, verdict = 0, vol: number | null = 0.3): PlanItem =>
  ({ line: l, verdict, vol, decision: { action: delta > 0 ? 'Renforcer' : 'Alléger', band: { min: 0, max: 1 }, weight: 0.1, delta, why: '' } });
const plan = (items: PlanItem[], accounts: Account[], realized = 0) => planOrders(items, accounts, { taxRate: 0.3, minOrder: 100, realized });

test('groupLines : un titre dans deux comptes, ou deux ETF du même indice, font une seule ligne', () => {
  const lines = groupLines([
    pos({ positionId: 'a', symbol: 'AAPL', value: 1000, account: 'cto' }),
    pos({ positionId: 'b', symbol: 'AAPL', value: 3000, account: 'pea', name: 'Apple' }),
    pos({ positionId: 'c', symbol: 'SPY5.DE', index: 'S&P 500', value: 500 }),
    pos({ positionId: 'd', symbol: 'P500.DE', index: 'S&P 500', value: 900, name: 'Invesco S&P 500' }),
    pos({ positionId: 'e', symbol: null, value: null }), pos({ positionId: 'f', symbol: null, value: 10 }),
  ]);
  assert.deepEqual(lines.map((l) => [l.name, l.value, l.lots.length]), [
    ['Apple', 4000, 2], ['Invesco S&P 500', 1400, 2], ['Titre', 10, 1], ['Titre', null, 1], // sans cotation : jamais regroupés
  ]);
  assert.equal(lines[1].symbol, 'P500.DE'); // noté sur la plus grosse des deux
});

test('groupLines : un levier ne se mélange pas à l’ETF simple du même indice', () => {
  const lines = groupLines([pos({ symbol: 'LQQ.PA', index: 'Nasdaq-100', leveraged: true }), pos({ symbol: 'PANX.PA', index: 'Nasdaq-100' })]);
  assert.equal(lines.length, 2);
});

test('vente : d’abord là où elle coûte le moins d’impôt', () => {
  const cto2 = { ...CTO, id: 'cto2' };
  const l = line('X', { account: 'cto', value: 1000, pnl: 500 }, { account: 'pea', value: 1000, pnl: 800 }, { account: 'cto2', value: 1000, pnl: -200 });
  const o = sellOrder(l, 2500, [PEA, CTO, cto2]);
  assert.deepEqual(o.parts.map((p) => [p.account, p.amount]), [['cto2', 1000], ['pea', 1000], ['cto', 500]]);
  assert.equal(o.gain, -200 + 0.5 * 500); // la plus-value du PEA ne compte pas
  assert.equal(o.parts[2].quantity, 5);
  assert.equal(sellOrder(l, 9999, [PEA, CTO, cto2]).amount, 3000); // jamais plus que ce qu'on a
});

test('les ventes d’un compte paient ses achats, impôt mis de côté', () => {
  const sold = line('A', { account: 'cto', value: 2000, pnl: 1000 }), bought = line('B', { account: 'cto', value: 500 });
  const p = plan([item(bought, 5000, 1), item(sold, -2000, -2)], [CTO]);
  assert.equal(p.sell, 2000);
  assert.equal(p.tax, 300); // 30 % de 1 000 € de plus-value
  assert.equal(p.buy, 1700);
  assert.equal(p.missing, 3300);
  assert.equal(p.cashAfter, 300); // de quoi payer l'impôt
  assert.deepEqual([...p.orders.keys()], ['A', 'B']); // la vente d'abord
});

test('l’impôt se garde sur le CTO seul, et sur la plus-value nette de toutes les ventes', () => {
  const sold = line('A', { account: 'pea', value: 1000, pnl: 500 }, { account: 'cto', value: 1000, pnl: 400 });
  const lost = line('B', { account: 'cto', value: 1000, pnl: -100 });
  const p = plan([item(sold, -2000, -2), item(lost, -1000, -2), item(line('C', { account: 'pea' }), 9000, 2), item(line('D', { account: 'cto' }), 9000, 1)],
    [{ ...PEA, cash: 0 }, { ...CTO, cash: 0 }]);
  assert.equal(p.tax, 0.3 * (400 - 100));
  assert.equal(p.orders.get('C')!.amount, 1000); // tout le produit du PEA est disponible
  assert.equal(p.orders.get('D')!.amount, 2000 - 90);
  assert.equal(p.cashAfter, 90); // il reste de quoi payer l'impôt, pas plus
});

test('l’impôt tient compte de ce qui est déjà réalisé dans l’année', () => {
  const sale = [item(line('A', { account: 'cto', value: 1000, pnl: 400 }), -1000, -2)];
  const after = [-1000, -400, -100, 0, 500].map((realized) => plan(sale, [CTO], realized));
  assert.deepEqual(after.map((p) => [p.tax, p.yearGain]), [[0, -600], [0, 0], [90, 300], [120, 400], [120, 900]]);
  // Une vente à perte efface une plus-value déjà réalisée : jamais d'impôt en plus, jamais d'impôt négatif à « garder ».
  const loss = plan([item(line('B', { account: 'cto', value: 1000, pnl: -300 }), -1000, -2)], [CTO], 200);
  assert.deepEqual([loss.tax, loss.yearGain], [0, -100]);
  // Rien à dire de l'impôt quand rien ne se vend sur un CTO.
  assert.equal(plan([item(line('C', { account: 'pea', value: 1000, pnl: 400 }), -1000, -2)], [PEA, CTO], -50).yearGain, null);
  assert.equal(plan([], [CTO], -50).yearGain, null);
});

test('une perte déjà réalisée libère l’argent que l’impôt aurait retenu', () => {
  const items = [item(line('A', { account: 'cto', value: 2000, pnl: 1000 }), -2000, -2), item(line('B', { account: 'cto', value: 500 }), 5000, 1)];
  assert.equal(plan(items, [CTO]).buy, 1700);
  assert.equal(plan(items, [CTO], -1000).buy, 2000);
});

test('extraTax : seulement la part de la plus-value que les pertes ne couvrent pas', () => {
  assert.deepEqual([[100, 0], [100, -40], [100, -100], [100, 50], [-100, 50], [-100, 0]].map(([g, r]) => extraTax(g, r, 0.5)), [50, 30, 0, 50, 0, 0]);
});

test('l’argent d’un PEA ne paie pas un achat sur un CTO', () => {
  const p = plan([item(line('B', { account: 'cto' }), 1000, 2)], [{ ...PEA, cash: 5000 }, { ...CTO, cash: 50 }]);
  assert.equal(p.buy, 0);
  assert.equal(p.missing, 1000);
  assert.equal(p.orders.get('B')!.amount, 0); // affiché « quand tu auras des liquidités »
});

test('achats : du mieux noté au moins bien noté puis du moins volatil au plus volatil', () => {
  const items = [
    item(line('favorable-agité'), 600, 1, 0.6), item(line('favorable-calme'), 600, 1, 0.2), item(line('très-favorable'), 600, 2, 0.9),
  ];
  const p = plan(items, [{ ...CTO, cash: 1250 }]);
  assert.deepEqual([...p.orders].map(([k, o]) => [k, o.amount, o.missing]), [
    ['très-favorable', 600, 0], ['favorable-calme', 600, 0], ['favorable-agité', 0, 600], // il reste 50 € : pas d'ordre
  ]);
});

test('un achat se répartit entre les comptes qui logent déjà la ligne, le PEA d’abord', () => {
  const l = line('X', { account: 'pea' }, { account: 'cto' });
  const o = plan([item(l, 1000, 1)], [{ ...PEA, cash: 700 }, { ...CTO, cash: 900 }]).orders.get('X')!;
  assert.deepEqual(o.parts.map((p) => [p.account, p.amount]), [['pea', 700], ['cto', 300]]);
  assert.equal(o.missing, 0);
});

test('jamais plus d’achats que d’argent, compte par compte, et rien ne se perd', () => {
  // Tirages reproductibles : 300 poches au hasard.
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 300; n++) {
    const accounts = [{ ...PEA, cash: rnd() * 2000 }, { ...CTO, cash: rnd() * 2000 }];
    const items = Array.from({ length: 6 }, (_, i) => {
      const lots = [{ account: 'pea', value: rnd() * 3000, pnl: (rnd() - 0.5) * 1000 }, { account: 'cto', value: rnd() * 3000, pnl: (rnd() - 0.5) * 1000 }];
      const l = line(`T${i}`, ...(rnd() < 0.5 ? lots : [lots[i % 2]]));
      return item(l, rnd() < 0.5 ? -rnd() * l.value! : rnd() * 4000, Math.floor(rnd() * 5) - 2, rnd());
    });
    const p = plan(items, accounts), cash = new Map(accounts.map((a) => [a.id, a.cash]));
    for (const o of p.orders.values()) {
      assert.ok(Math.abs(o.amount - o.parts.reduce((t, x) => t + x.amount, 0)) < 1e-6);
      for (const x of o.parts) cash.set(x.account, cash.get(x.account)! + (o.kind === 'sell' ? x.amount : -x.amount));
    }
    for (const [id, left] of cash) assert.ok(left >= -1e-6, `tirage ${n} : ${id} à ${left}`);
    assert.ok(Math.abs(p.cashAfter - [...cash.values()].reduce((a, b) => a + b, 0)) < 1e-6);
    assert.ok(p.cashAfter >= p.tax - 1e-6, `tirage ${n} : l’impôt reste payable`);
  }
});
