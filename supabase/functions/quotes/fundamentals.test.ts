// Lancer : node --test supabase/functions/quotes/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { type Point, fillGaps } from './fundamentals.ts';

const at = (d: string, v: number): Point => ({ d, v, cur: 'USD' });

test('fillGaps déduit les postes vides de leurs voisins, en annuel et sur 12 mois', () => {
  const ts = fillGaps({
    annualOperatingRevenue: [at('2024-12-31', 90), at('2025-12-31', 100)], trailingOperatingRevenue: [at('2026-09-30', 110)],
    annualNormalizedEBITDA: [at('2025-12-31', 40)],
    annualOrdinarySharesNumber: [at('2024-12-31', 11), at('2025-12-31', 10)],
    annualDilutedNIAvailtoComStockholders: [at('2024-12-31', 22), at('2025-12-31', 30)],
    trailingDilutedNIAvailtoComStockholders: [at('2026-09-30', 35)],
  });
  assert.deepEqual(ts.annualTotalRevenue, [at('2024-12-31', 90), at('2025-12-31', 100)]);
  assert.deepEqual(ts.trailingTotalRevenue, [at('2026-09-30', 110)]);
  assert.deepEqual(ts.annualEBITDA, [at('2025-12-31', 40)]);
  assert.deepEqual(ts.annualDilutedAverageShares, [at('2024-12-31', 11), at('2025-12-31', 10)]);
  assert.deepEqual(ts.annualDilutedEPS, [at('2024-12-31', 2), at('2025-12-31', 3)]);
  assert.deepEqual(ts.trailingDilutedEPS, [at('2026-09-30', 3.5)]); // actions du dernier exercice clos
});

test('fillGaps ne remplace jamais une série donnée par Yahoo', () => {
  const ts = fillGaps({
    annualTotalRevenue: [at('2025-12-31', 100)], annualOperatingRevenue: [at('2025-12-31', 95)],
    annualDilutedAverageShares: [at('2025-12-31', 12)], annualOrdinarySharesNumber: [at('2025-12-31', 10)],
    annualDilutedEPS: [at('2025-12-31', 1.9)], annualDilutedNIAvailtoComStockholders: [at('2025-12-31', 24)],
  });
  assert.equal(ts.annualTotalRevenue[0].v, 100);
  assert.equal(ts.annualDilutedAverageShares[0].v, 12);
  assert.equal(ts.annualDilutedEPS[0].v, 1.9);
});

test('fillGaps : une société déficitaire a un BPA négatif, et pas de BPA avant le premier nombre d’actions connu', () => {
  const ts = fillGaps({
    annualOrdinarySharesNumber: [at('2025-12-31', 10)],
    annualDilutedNIAvailtoComStockholders: [at('2024-12-31', 30), at('2025-12-31', -20)],
  });
  assert.deepEqual(ts.annualDilutedEPS, [at('2025-12-31', -2)]);
});

test('fillGaps : EBITDA = EBIT + amortissements aux dates communes, à défaut de l’EBITDA normalisé', () => {
  const ts = fillGaps({
    annualEBIT: [at('2024-12-31', 20), at('2025-12-31', 25)], annualReconciledDepreciation: [at('2025-12-31', 5)],
  });
  assert.deepEqual(ts.annualEBITDA, [at('2025-12-31', 30)]);
});

test('fillGaps : rien pour déduire → la série reste absente', () => {
  const ts = fillGaps({ annualTotalAssets: [at('2025-12-31', 500)] });
  assert.deepEqual(Object.keys(ts), ['annualTotalAssets']);
});
