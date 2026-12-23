import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  type AnalysisData, type Block, type Mark, accounts, analyse, crashState, fscore, headline, impliedGrowth, leveragedUnderlying,
  normIndustry, perfVsIndex, redFlags, repair, sectorOf, settle, trackedIndex, verdictOf,
} from '../src/lib/analysis.ts';

const DAY = 86400;
/** Série de cours : prix(i) pour n séances consécutives. */
const series = (n: number, price: (i: number) => number) => ({
  t: Array.from({ length: n }, (_, i) => 1_600_000_000 + i * DAY),
  c: Array.from({ length: n }, (_, i) => price(i)),
});
// petit bruit déterministe pour que les volatilités ne soient pas nulles
const wiggle = (i: number) => 1 + 0.01 * Math.sin(i * 1.7);

const data = (over: Partial<AnalysisData>): AnalysisData => ({
  symbol: 'TEST', name: 'Test', type: 'EQUITY', currency: 'USD',
  prices: series(800, (i) => 100 * wiggle(i)), bench: { symbol: 'URTH', prices: series(800, (i) => 100 * wiggle(i + 3)) },
  underlying: null, ts: {}, summary: null, summaryError: null, ...over,
});
const yearly = (vals: number[]) => vals.map((v, i) => ({ d: `${2022 + i}-12-31`, v, cur: 'USD' }));

// Société rentable, à 100 $ : 10 $ de BPA, soit un P/E de 10 contre 29 pour le marché. Les comptes n'ont ni nombre d'actions,
// ni BPA, ni chiffre d'affaires, comme chez Yahoo depuis fin 2026 : ils viennent des statistiques de cotation.
const cheap = {
  ts: {
    annualTotalAssets: yearly([900, 1000]), annualNetIncome: yearly([90, 100]), annualEBIT: yearly([120, 130]),
    annualOperatingCashFlow: yearly([100, 110]),
  },
  summary: { defaultKeyStatistics: { impliedSharesOutstanding: { raw: 10 }, trailingEps: { raw: 10 } } },
};
const valuationOf = (over: Partial<AnalysisData>) => analyse(data(over)).blocks.find((b) => b.key === 'V')!;

test('verdictOf : bandes du barème', () => {
  assert.deepEqual([6, 3, 2, -2, -3, -5, -6].map(verdictOf), [2, 1, 0, 0, -1, -1, -2]);
});

test('impliedGrowth retrouve la croissance qui a servi à construire la valeur', () => {
  const fcf = 100, coc = 0.09, gT = 0.0395, g = 0.12;
  let pv = 0, f = fcf;
  for (let y = 1; y <= 10; y++) { f *= 1 + g; pv += f / (1 + coc) ** y; }
  pv += (f * (1 + gT)) / (coc - gT) / (1 + coc) ** 10;
  assert.ok(Math.abs(impliedGrowth(fcf, pv, coc)! - g) < 1e-6);
  assert.equal(impliedGrowth(-5, pv, coc), null);
});

test('secteur : industrie Yahoo → Damodaran, repli sur le marché', () => {
  assert.equal(normIndustry('Software—Application'), 'software-application');
  assert.equal(sectorOf('NVDA', 'USD', { sector: 'Technology', industry: 'Semiconductors' }).name, 'Semiconductor');
  assert.equal(sectorOf('GOOGL', 'USD', { industry: 'Internet Content & Information' }).name, 'Software (Entertainment)');
  // Retail (General) Europe est une ligne aberrante : repli sur le marché européen
  assert.equal(sectorOf('X.PA', 'EUR', { industry: 'Internet Retail' }).name, 'Marché (hors financières)');
  assert.equal(sectorOf('BNP.PA', 'EUR', { sector: 'Financial Services' }).financial, true);
});

test('F-score : société qui s’améliore sur tous les critères = 9/9', () => {
  const a = accounts({
    annualTotalAssets: yearly([100, 100]), annualNetIncome: yearly([5, 10]), annualOperatingCashFlow: yearly([8, 15]),
    annualLongTermDebt: yearly([30, 20]), annualCurrentAssets: yearly([50, 60]), annualCurrentLiabilities: yearly([40, 40]),
    annualDilutedAverageShares: yearly([100, 98]), annualGrossProfit: yearly([40, 50]), annualTotalRevenue: yearly([80, 90]),
  });
  assert.deepEqual(fscore(a, 0), { f: 9, n: 9 });
});

test('drapeaux rouges : dette lourde et couverture des intérêts', () => {
  const a = accounts({
    annualTotalAssets: yearly([1000, 1000]), annualTotalDebt: yearly([700, 700]),
    annualCashCashEquivalentsAndShortTermInvestments: yearly([10, 10]),
    trailingEBIT: yearly([0, 60]), trailingEBITDA: yearly([0, 100]), trailingInterestExpense: yearly([0, 50]),
  });
  const flags = redFlags(a);
  assert.ok(flags.some((f) => f.startsWith('Dette nette lourde')));
  assert.ok(flags.some((f) => f.startsWith('Couverture des intérêts')));
});

test('momentum : un titre en forte hausse face à un indice plat gagne des points', () => {
  const r = analyse(data({ prices: series(800, (i) => 100 * 1.002 ** i * wiggle(i)) }));
  const m = r.blocks.find((b) => b.key === 'M')!;
  assert.ok(m.points! >= 2, `M = ${m.points}`);
});

test('pas d’achat d’un titre en chute : plafond « au mieux Neutre »', () => {
  // Bon marché, mais le cours s'effondre.
  const r = analyse(data({ prices: series(800, (i) => 100 * 0.998 ** i * wiggle(i)), ts: cheap.ts, summary: cheap.summary }));
  assert.equal(r.blocks.find((b) => b.key === 'V')!.points, 3);
  assert.ok(r.verdict <= 0, `verdict = ${r.verdict}`);
});

test('sans comptes ni analystes : 1 pilier sur 3, neutre par défaut', () => {
  const r = analyse(data({}));
  assert.equal(r.verdict, 0);
  assert.equal(r.score, null);
  assert.deepEqual(r.missing, ['Valorisation', 'Qualité']);
});

test('ETF à levier : noté sur son indice, du plus favorable au pire cas', () => {
  const up = series(400, (i) => 100 * 1.001 ** i * wiggle(i));
  assert.equal(analyse(data({ type: 'ETF', underlying: { symbol: '^NDX', prices: up } }), true).verdict, 1);
  const crash = series(400, (i) => (i < 300 ? 100 : 100 * 0.99 ** (i - 300)) * (1 + 0.05 * Math.sin(i * 2.1)));
  const r = analyse(data({ type: 'ETF', underlying: { symbol: '^NDX', prices: crash } }), true);
  assert.equal(r.grid, 'leveraged');
  assert.equal(r.verdict, -2);
});

test('ETF ordinaire : au pire défavorable, même en chute libre', () => {
  const r = analyse(data({ type: 'ETF', prices: series(800, (i) => 100 * 0.997 ** i * wiggle(i)) }));
  assert.equal(r.grid, 'etf');
  assert.equal(r.verdict, -1);
});

test('détection des ETF à levier par le nom', () => {
  assert.deepEqual(leveragedUnderlying('Amundi Nasdaq-100 Daily (2x) Leveraged UCITS ETF Acc'), { leveraged: true, underlying: '^NDX' });
  assert.deepEqual(leveragedUnderlying('Vanguard S&P 500 UCITS ETF'), { leveraged: false, underlying: null });
});

test('perfVsIndex : mêmes séances, périodes disponibles seulement', () => {
  const rows = perfVsIndex(series(300, (i) => 100 + i), series(300, () => 50));
  assert.deepEqual(rows.map((r) => r.label), ['1 mois', '6 mois', '1 an']);
  const year = rows[2];
  assert.ok(Math.abs(year.mine - (399 / 147 - 1)) < 1e-12);
  assert.equal(year.index, 0);
});

test('état de krach : indice en baisse sur 2 ans et volatil', () => {
  const down = series(600, (i) => 100 * 0.999 ** i * (1 + 0.03 * Math.sin(i * 2.3))).c;
  assert.equal(crashState(down), true);
  assert.equal(crashState(series(600, (i) => 100 * 1.001 ** i).c), false);
});

test('valorisation : nombre d’actions et BPA viennent des statistiques quand les comptes ne les ont pas', () => {
  assert.equal(valuationOf(cheap).points, 3);
  assert.equal(valuationOf({ ...cheap, summary: null }).points, null); // ni l'un ni l'autre : on ne note pas
});

test('valorisation : comptes dans une autre devise → P/E seul, jamais un mélange de monnaies', () => {
  const cny = Object.fromEntries(Object.entries(cheap.ts).map(([k, v]) => [k, v.map((p) => ({ ...p, cur: 'CNY' }))]));
  const v = valuationOf({ ...cheap, ts: cny });
  assert.equal(v.points, 2); // P/E de 10 contre 29 ; pas de DCF inversé
  assert.match(v.note!, /P\/E seul/);
  assert.equal(valuationOf({ ts: cny, summary: { defaultKeyStatistics: { impliedSharesOutstanding: { raw: 10 } } } }).points, null);
});

test('repair : un changement d’échelle est corrigé, une vraie chute est gardée et signalée', () => {
  const jump = (at: number, k: number) => series(800, (i) => 100 * wiggle(i) * (i < at ? 1 : k));
  // ETF divisé par 79 en une séance, comme observé en octobre 2026.
  const etf = repair(data({ type: 'ETF', prices: jump(700, 1 / 79) }));
  assert.ok(Math.abs(etf.prices.c[0] / etf.prices.c[799] - 1) < 0.03, 'le passé est ramené à l’échelle du présent');
  assert.match(etf.warnings![0], /Cours corrigé/);
  // Action : −50 % ou −90 % en une séance peut être un vrai krach (essai clinique raté, fraude).
  for (const k of [0.5, 0.1]) {
    const crash = repair(data({ prices: jump(700, k) }));
    assert.ok(Math.abs((crash.prices.c[0] / crash.prices.c[799]) * k - 1) < 0.03, `×${k} est gardé`);
    assert.match(crash.warnings![0], /en une séance/);
  }
  // … sauf si Yahoo déclare ce jour-là une division dans ce rapport.
  const prices = jump(700, 0.1);
  const split = (lastSplitFactor: string, at: number) =>
    repair(data({ prices, summary: { defaultKeyStatistics: { lastSplitFactor, lastSplitDate: { raw: prices.t[at] } } } }));
  assert.ok(Math.abs(split('10:1', 700).prices.c[0] - 10) < 0.2);
  assert.match(split('10:1', 700).warnings![0], /Cours corrigé/);
  assert.equal(split('2:1', 700).prices.c[0], prices.c[0]); // pas le bon rapport
  assert.equal(split('10:1', 400).prices.c[0], prices.c[0]); // pas la bonne date
  // Un levier ×2 peut perdre 45 % en une séance, pas 90 %.
  assert.deepEqual(repair(data({ type: 'ETF', prices: jump(700, 0.55) }), true).warnings, []);
  assert.match(repair(data({ type: 'ETF', prices: jump(700, 0.1) }), true).warnings![0], /Cours corrigé/);
  // Un cours à zéro est un trou, pas un krach.
  const hole = series(800, (i) => (i === 500 ? 0 : 100 * wiggle(i)));
  assert.equal(repair(data({ prices: hole })).prices.c.length, 799);
  assert.deepEqual(repair(data({ prices: hole })).warnings, []);
  assert.throws(() => analyse(repair(data({ prices: series(3, () => 0) }))), /Aucun cours/);
});

test('une action qui s’effondre en une séance n’est pas à renforcer, même bon marché', () => {
  // Les comptes datent d'avant le krach : au nouveau cours, le P/E paraît donné.
  const prices = series(800, (i) => 100 * 1.001 ** i * wiggle(i) * (i < 797 ? 1 : 0.15));
  const a = analyse(repair(data({ ...cheap, prices })));
  assert.equal(a.blocks.find((b) => b.key === 'V')!.points, 3);
  assert.ok(a.verdict <= 0);
  assert.match(a.caps.join(), /titre en chute/);
});

test('settle : le verdict ne bouge que si l’écart est net ou s’il tient deux semaines', () => {
  const at = (s: number, capped = false): Mark => ({ v: capped ? 0 : verdictOf(s), s, capped });
  assert.equal(settle([at(2), at(3)]), 0); // tout juste favorable : on attend
  assert.equal(settle([at(2), at(3), at(3)]), 1); // confirmé la semaine suivante
  assert.equal(settle([at(2), at(4)]), 1); // un point au-delà de la borne : tout de suite
  assert.equal(settle([at(3), at(3), at(2)]), 1); // et pareil dans l'autre sens
  assert.equal(settle([at(3), at(3), at(1)]), 0);
  assert.equal(settle([at(2), at(4)], true), 0); // semaine en cours : il faut deux points
  assert.equal(settle([at(2), at(5)], true), 1);
  assert.equal(settle([at(4), at(4), at(4, true)]), 0); // un garde-fou abaisse sans attendre…
  assert.equal(settle([at(4), at(4), at(4, true)], true), 0); // … même avant la fin de la semaine…
  assert.equal(settle([at(4), at(4, true), at(5)]), 0); // … et se relâche en deux semaines
  assert.equal(settle([at(4), at(4, true), at(5), at(5)]), 1);
  assert.equal(settle([at(-8), at(8)]), 2); // un vrai retournement passe d'un coup
});

test('ETF : un fonds diversifié n’a pas à battre le monde, un ETF sectoriel si', () => {
  const lagging = series(800, (i) => 100 * 1.0002 ** i * wiggle(i)); // monte moins que l'indice
  const bench = { symbol: 'URTH', prices: series(800, (i) => 100 * 1.001 ** i * wiggle(i + 3)) };
  const rate = (name: string) => analyse(data({ type: 'ETF', name, prices: lagging, bench }));
  const sp = rate('Vanguard S&P 500 UCITS ETF'), banks = rate('iShares STOXX Europe 600 Banks UCITS ETF (DE)');
  assert.equal(sp.core, true);
  assert.equal(banks.core, false);
  assert.equal(sp.blocks[0].signals.length, 2);
  assert.match(banks.blocks[0].signals[2].label, /Momentum 12-1 mois/);
  assert.ok(banks.score! < sp.score!);
});

test('ETF : un fonds prudent est diversifié même si son nom ne dit rien', () => {
  const calm = series(800, (i) => 100 * (1 + 0.002 * Math.sin(i * 1.3)));
  assert.equal(analyse(data({ type: 'MUTUALFUND', name: 'Fonds prudent', prices: calm })).core, true);
});

test('trackedIndex : deux ETF du même indice se reconnaissent, pas un secteur ni un levier', () => {
  const of = (name: string) => trackedIndex(name)?.index ?? null;
  assert.equal(of('SPDR S&P 500 UCITS ETF (Acc)'), of('Invesco S&P 500 UCITS ETF'));
  for (const name of ['iShares S&P 500 Information Technology Sector UCITS ETF', 'Amundi STOXX Europe 600 Insurance UCITS ETF Acc',
    'iShares STOXX Europe 600 Oil & Gas UCITS ETF (DE)', 'Xtrackers MSCI World ex USA UCITS ETF', 'Amundi CAC 40 Daily (-1x) Inverse UCITS ETF Acc',
    'iShares Edge MSCI World Value Factor UCITS ETF']) assert.equal(of(name), null, name);
  for (const name of ['Amundi MSCI World Swap UCITS ETF EUR Acc', 'Amundi PEA Monde (MSCI World) UCITS ETF', 'iShares Core MSCI World UCITS ETF USD (Acc)',
    'Xtrackers MSCI World UCITS ETF 1C']) assert.equal(of(name), 'MSCI World', name);
  assert.equal(of('Amundi Nasdaq-100 Daily (2x) Leveraged UCITS ETF Acc'), null);
  assert.equal(of('Un fonds Actions Monde'), null); // gestion active : sa propre ligne, sa propre note
  assert.equal(trackedIndex('Invesco MSCI World UCITS ETF')!.broad, true);
  assert.equal(trackedIndex('Xtrackers MSCI Emerging Markets UCITS ETF')!.broad, false);
});

test('headline : la note en une phrase, désaccord entre piliers compris', () => {
  const b = (key: Block['key'], points: number | null): Block => ({ key, label: key, points, min: -3, max: 3, signals: [] });
  assert.equal(headline([b('V', 3), b('Q', null), b('M', -2), b('A', 2), b('RK', -2)]),
    'Bon marché et attentes en hausse, mais cours en baisse et très volatil.');
  assert.equal(headline([b('V', 1), b('M', 1)]), 'Plutôt bon marché et cours plutôt en hausse.');
  assert.equal(headline([b('V', 0), b('RK', 0)]), 'Rien ne ressort, ni en bien ni en mal.');
});
