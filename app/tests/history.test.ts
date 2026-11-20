import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accountSeries, fetchAllPages, indexSeries, periodStart, totalSeries, type SnapshotRow } from '../src/lib/history.ts';

test('indexSeries : placements seuls, mêmes apports, performance de l’indice', () => {
  const row = (date: string, bank_uid: string | null, manual_id: string | null, value_eur: number, invested_eur: number | null): SnapshotRow =>
    ({ date, bank_uid, manual_id, value_eur, invested_eur, missing: 0 });
  const rows = [
    row('2026-01-01', 'b', null, 1000, null), row('2026-01-01', null, 'p', 1000, 1000),
    // compte courant ignoré ; placement : apport de 200 et +100 de plus-value
    row('2026-01-02', 'b', null, 1500, null), row('2026-01-02', null, 'p', 1300, 1200),
  ];
  // indice +10 % ; le 31/12 sert de dernière clôture connue pour le 01/01
  const r = indexSeries(rows, (x) => x.manual_id === 'p', [['2025-12-31', 100], ['2026-01-02', 110]]);
  assert.deepEqual(r.actual.map((p) => p.value), [1000, 1300]);
  assert.deepEqual(r.index.map((p) => p.value), [1000, 1000 * 1.1 + 200]);
});

test('fetchAllPages : lit toutes les pages au-delà de la limite de 1000 lignes du serveur', async () => {
  const all = Array.from({ length: 2500 }, (_, i) => i);
  const calls: [number, number][] = [];
  const got = await fetchAllPages(async (from, to) => { calls.push([from, to]); return all.slice(from, to + 1); }, 1000);
  assert.equal(got.length, 2500);
  assert.equal(got[2499], 2499, 'les jours les plus récents (fin de liste) sont présents');
  assert.deepEqual(calls, [[0, 999], [1000, 1999], [2000, 2999]]);
});

test('fetchAllPages : page pleine exacte → une requête de plus, vide', async () => {
  const all = Array.from({ length: 1000 }, (_, i) => i);
  let n = 0;
  const got = await fetchAllPages(async (from, to) => { n++; return all.slice(from, to + 1); }, 1000);
  assert.equal(got.length, 1000);
  assert.equal(n, 2);
});

const row = (date: string, ref: { bank?: string; manual?: string }, value: number | null, extra: Partial<SnapshotRow> = {}): SnapshotRow => ({
  date, bank_uid: ref.bank ?? null, manual_id: ref.manual ?? null, value_eur: value, invested_eur: null, missing: 0, ...extra,
});

test('periodStart : 3 mois, 1 semaine, fin de mois ramenée, Tout', () => {
  assert.equal(periodStart('3M', '2026-11-13'), '2026-08-13');
  assert.equal(periodStart('1S', '2026-03-01'), '2026-02-22');
  assert.equal(periodStart('1M', '2026-03-31'), '2026-02-28');
  assert.equal(periodStart('1A', '2026-11-13'), '2025-11-13');
  assert.equal(periodStart('Tout', '2026-11-13'), null);
});

test('totalSeries : somme par jour des comptes visibles, triée par date', () => {
  const rows = [
    row('2026-11-12', { bank: 'b1' }, 100),
    row('2026-11-11', { bank: 'b1' }, 90),
    row('2026-11-12', { manual: 'm1' }, 50),
    row('2026-11-12', { manual: 'masque' }, 1000),
  ];
  const s = totalSeries(rows, { bank: new Set(['b1']), manual: new Set(['m1']) });
  assert.deepEqual(s, [
    { date: '2026-11-11', value: 90, doubtful: false },
    { date: '2026-11-12', value: 150, doubtful: false },
  ]);
});

test('totalSeries : valeur inconnue ou cours manquant → somme des autres, point douteux', () => {
  const visible = { bank: new Set(['b1', 'b2']), manual: new Set(['m1']) };
  const s = totalSeries([
    row('2026-11-12', { bank: 'b1' }, 100),
    row('2026-11-12', { bank: 'b2' }, null),
    row('2026-11-13', { bank: 'b1' }, 100),
    row('2026-11-13', { manual: 'm1' }, 40, { missing: 2 }),
  ], visible);
  assert.deepEqual(s, [
    { date: '2026-11-12', value: 100, doubtful: true },
    { date: '2026-11-13', value: 140, doubtful: true },
  ]);
});

test('accountSeries : somme d’un groupe bancaire, toutes nulles → null, champ investi', () => {
  const rows = [
    row('2026-11-12', { bank: 'eur' }, 100),
    row('2026-11-12', { bank: 'usd' }, 20),
    row('2026-11-13', { bank: 'eur' }, null),
    row('2026-11-13', { bank: 'usd' }, null),
    row('2026-11-13', { bank: 'autre' }, 5),
  ];
  const inGroup = (r: SnapshotRow) => ['eur', 'usd'].includes(r.bank_uid ?? '');
  assert.deepEqual(accountSeries(rows, inGroup, 'value_eur'), [
    { date: '2026-11-12', value: 120, doubtful: false },
    { date: '2026-11-13', value: null, doubtful: true },
  ]);
  const pea = [row('2026-11-12', { manual: 'pea' }, 1200, { invested_eur: 1000 })];
  assert.deepEqual(accountSeries(pea, (r) => r.manual_id === 'pea', 'invested_eur'), [
    { date: '2026-11-12', value: 1000, doubtful: false },
  ]);
});
