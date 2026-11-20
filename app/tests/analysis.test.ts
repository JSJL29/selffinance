import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  type AnalysisData, accounts, actionFor, analyse, crashState, fscore, impliedGrowth, leveragedUnderlying, normIndustry,
  perfVsIndex, redFlags, sectorOf, verdictOf,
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

test('verdictOf : bandes du barème', () => {
  assert.deepEqual([6, 3, 2, -2, -3, -5, -6].map(verdictOf), [2, 1, 0, 0, -1, -1, -2]);
});

test('actionFor : détention et poids de la ligne', () => {
  assert.equal(actionFor(2, { held: false, weight: null, leveraged: false }), 'Acheter');
  assert.equal(actionFor(1, { held: true, weight: 0.03, leveraged: false }), 'Renforcer');
  assert.equal(actionFor(1, { held: true, weight: 0.07, leveraged: false }), 'Garder');
  assert.equal(actionFor(0, { held: true, weight: 0.12, leveraged: false }), 'Alléger');
  assert.equal(actionFor(-2, { held: true, weight: 0.01, leveraged: false }), 'Vendre');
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
  const r = analyse(data({ prices: series(800, (i) => 100 * 1.002 ** i * wiggle(i)) }), { held: true, weight: 0.02, leveraged: false });
  const m = r.blocks.find((b) => b.key === 'M')!;
  assert.ok(m.points! >= 2, `M = ${m.points}`);
});

test('pas d’achat d’un titre en chute : plafond « au mieux Neutre »', () => {
  const r = analyse(data({ prices: series(800, (i) => 100 * 0.998 ** i * wiggle(i)) }), { held: false, weight: null, leveraged: false });
  assert.ok(r.verdict <= 0);
  assert.notEqual(r.action, 'Acheter');
});

test('sans comptes ni analystes : 1 pilier sur 3, neutre par défaut', () => {
  const r = analyse(data({}), { held: true, weight: 0.02, leveraged: false });
  assert.equal(r.verdict, 0);
  assert.equal(r.score, null);
});

test('ETF à levier : indice sous sa moyenne 200 j et très volatil → Vendre', () => {
  const crash = series(400, (i) => (i < 300 ? 100 : 100 * 0.99 ** (i - 300)) * (1 + 0.05 * Math.sin(i * 2.1)));
  const r = analyse(data({ type: 'ETF', underlying: { symbol: '^NDX', prices: crash } }), { held: true, weight: 0.1, leveraged: true });
  assert.equal(r.grid, 'leveraged');
  assert.equal(r.action, 'Vendre');
});

test('ETF ordinaire : jamais Vendre', () => {
  const r = analyse(data({ type: 'ETF', prices: series(800, (i) => 100 * 0.997 ** i * wiggle(i)) }), { held: true, weight: 0.3, leveraged: false });
  assert.equal(r.grid, 'etf');
  assert.equal(r.action, 'Alléger');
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
