import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planOffset, type OffsetPosition } from '../src/lib/offset.ts';

const pos = (id: string, pnl_eur: number | null, extra: Partial<OffsetPosition> = {}): OffsetPosition => ({
  id, account_name: 'CTO', instrument_name: id, quantity: 10, avg_cost: 100,
  cost_currency: 'EUR', last_price: 90, pnl_eur, ...extra,
});

test('planOffset : net négatif, rien à effacer', () => {
  const p = planOffset(-200, 0, [pos('A', -50)]);
  assert.equal(p.remaining, 0);
  assert.deepEqual(p.picks, []);
  assert.equal(p.pending, 0);
});

test('planOffset : les moins-values reportées réduisent le reste à effacer', () => {
  const p = planOffset(100, 40, []);
  assert.equal(p.remaining, 60);
  assert.equal(p.pending, 60);
});

test('planOffset : report supérieur au net, objectif déjà atteint', () => {
  const p = planOffset(100, 250, [pos('A', -50)]);
  assert.equal(p.remaining, 0);
  assert.deepEqual(p.picks, []);
});

test('planOffset : prend les plus grosses moins-values d’abord', () => {
  const p = planOffset(100, 0, [pos('petite', -10), pos('grosse', -60), pos('moyenne', -50)]);
  assert.deepEqual(p.picks.map((x) => [x.position.id, x.quantity, x.loss_eur]), [
    ['grosse', 10, 60],
    ['moyenne', 8, 40],
  ]);
  assert.equal(p.pending, 0);
});

test('planOffset : vente partielle au centième de titre', () => {
  const p = planOffset(30, 0, [pos('A', -60, { quantity: 3 })]);
  assert.deepEqual(p.picks.map((x) => [x.quantity, x.loss_eur]), [[1.5, 30]]);
  assert.equal(p.pending, 0);
});

test('planOffset : ne vend jamais plus que détenu', () => {
  const p = planOffset(1000, 0, [pos('A', -60, { quantity: 3 })]);
  assert.deepEqual(p.picks.map((x) => [x.quantity, x.loss_eur]), [[3, 60]]);
  assert.equal(p.pending, 940);
});

test('planOffset : ignore les lignes sans prix et les plus-values latentes', () => {
  const p = planOffset(50, 0, [pos('sans-prix', -80, { last_price: null }), pos('gagnante', 30), pos('A', -50)]);
  assert.deepEqual(p.picks.map((x) => x.position.id), ['A']);
  assert.equal(p.pending, 0);
});

test('planOffset : les frais ne sont pas comptés, le net non plus', () => {
  const p = planOffset(0, 0, [pos('A', -50)]);
  assert.equal(p.remaining, 0);
  assert.deepEqual(p.picks, []);
  assert.equal(p.net, 0);
});
