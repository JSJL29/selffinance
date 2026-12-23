// Lancer : node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { type Rating, MIN_ORDER, bandFor, decide, share } from '../src/lib/decision.ts';

const BASE = 50_000;
const rating = (over: Partial<Rating>): Rating => ({ grid: 'stock', verdict: 0, vol: 0.35, core: false, flags: [], caps: [], ...over });
const hold = (weight: number) => ({ held: true, value: weight * BASE, base: BASE });

/** Toutes les notes possibles, croisées avec toutes les tailles de ligne : ce qui est vrai ici est vrai partout. */
const VERDICTS = { stock: [-2, -1, 0, 1, 2], etf: [-1, 0, 1], leveraged: [-2, -1, 0, 1] } as const;
const ratings: Rating[] = (['stock', 'etf', 'leveraged'] as const).flatMap((grid) => VERDICTS[grid].flatMap((verdict) =>
  [null, 0.05, 0.2, 0.35, 0.6, 1.2].flatMap((vol) => (grid === 'etf' ? [false, true] : [false]).flatMap((core) =>
    (grid === 'stock' && verdict <= 0 ? [[], ['Dette nette lourde']] : [[]]).map((flags) => rating({ grid, verdict, vol, core, flags }))))));
const weights = [0.0005, 0.004, 0.012, 0.03, 0.045, 0.05, 0.08, 0.1, 0.13, 0.2, 0.25, 0.6];
const everyCase = (check: (a: Rating, w: number, label: string) => void) => {
  for (const a of ratings) for (const w of weights) check(a, w, `${JSON.stringify(a)} à ${share(w)}`);
};

test('l’action, le sens et le montant disent toujours la même chose', () => {
  const sign = { Renforcer: 1, Garder: 0, Alléger: -1, Vendre: -1 } as Record<string, number>;
  everyCase((a, w, label) => {
    const d = decide(a, hold(w));
    assert.ok(d.action in sign, `${label} : ${d.action}`);
    assert.equal(Math.sign(d.delta), sign[d.action], label);
    assert.ok(d.delta === 0 || Math.abs(d.delta) >= MIN_ORDER, `${label} : ordre de ${d.delta} €`);
    if (d.action === 'Vendre') assert.ok(Math.abs(d.delta + w * BASE) < 1e-6, `${label} : vendre, c’est tout vendre`);
    else assert.ok(-d.delta < w * BASE, `${label} : alléger laisse une ligne`);
    assert.ok(d.why.length > 0);
  });
});

test('une fois l’ordre passé, il n’y a plus rien à faire', () => {
  everyCase((a, w, label) => {
    const d = decide(a, hold(w)), value = w * BASE + d.delta;
    if (d.action === 'Vendre') return;
    assert.equal(decide(a, { held: true, value, base: BASE }).action, 'Garder', label);
  });
});

test('une meilleure note n’appelle jamais une ligne plus petite', () => {
  for (const a of ratings) {
    const better = ratings.find((b) => b.verdict === a.verdict + 1 && b.grid === a.grid && b.vol === a.vol && b.core === a.core && b.flags.length === a.flags.length);
    if (!better) continue;
    const lo = bandFor(a), hi = bandFor(better);
    assert.ok(hi.min >= lo.min && hi.max >= lo.max, JSON.stringify({ a, lo, hi }));
    assert.ok(lo.min <= lo.max);
  }
});

test('un titre plus volatil a droit à une ligne plus petite', () => {
  const min = (vol: number) => bandFor(rating({ verdict: 1, vol })).min;
  assert.ok(min(0.2) > min(0.35) && min(0.35) > min(0.6));
  assert.equal(min(0.35), 0.05);
});

test('actions : les cas de tous les jours', () => {
  const act = (verdict: Rating['verdict'], w: number, over: Partial<Rating> = {}) => decide(rating({ verdict, ...over }), hold(w)).action;
  assert.equal(act(1, 0.03), 'Renforcer');
  assert.equal(act(1, 0.045), 'Garder'); // à moins d'un point de la taille visée
  assert.equal(act(1, 0.09), 'Garder'); // bien noté : on laisse courir jusqu'au plafond
  assert.equal(act(2, 0.13), 'Alléger'); // même très bien noté, pas plus de 10 % sur un titre
  assert.equal(act(0, 0.07), 'Garder'); // neutre : ni achat ni vente
  assert.equal(act(0, 0.07, { flags: ['Dette nette lourde'] }), 'Alléger'); // drapeau rouge : 5 % au plus
  assert.equal(act(-1, 0.08), 'Alléger');
  assert.equal(act(-1, 0.02), 'Garder'); // assez petite pour attendre
  assert.equal(act(-2, 0.02), 'Vendre');
  assert.equal(act(1, 0.004), 'Garder'); // « Favorable » ne suffit pas pour bâtir une ligne depuis presque rien…
  assert.equal(act(2, 0.004), 'Renforcer'); // … « Très favorable », si
});

test('ETF : jamais « Vendre », et un fonds diversifié ne s’allège jamais', () => {
  everyCase((a, w, label) => {
    if (a.grid !== 'etf') return;
    const { action } = decide(a, hold(w));
    assert.notEqual(action, 'Vendre', label);
    if (a.core) assert.notEqual(action, 'Alléger', label);
  });
  assert.equal(decide(rating({ grid: 'etf', verdict: 0, vol: 0.3 }), hold(0.3)).action, 'Alléger'); // un thème, 20 % au plus
});

test('levier : jamais ouvert, ramené à sa taille normale quand il a trop grossi', () => {
  for (const verdict of VERDICTS.leveraged) assert.equal(decide(rating({ grid: 'leveraged', verdict }), { held: false, value: null, base: BASE }).action, 'Aucune action');
  const d = decide(rating({ grid: 'leveraged', verdict: 1 }), hold(0.2));
  assert.equal(d.action, 'Alléger');
  assert.ok(Math.abs(d.delta + 0.12 * BASE) < 1e-6); // de 20 % à 8 %
});

test('titre non détenu : ouvrir demande une meilleure note que garder', () => {
  const none = { held: false, value: null, base: BASE };
  const buy = decide(rating({ verdict: 2 }), none);
  assert.equal(buy.action, 'Acheter');
  assert.ok(Math.abs(buy.delta - 0.08 * BASE) < 1e-6);
  assert.equal(decide(rating({ verdict: 1 }), none).action, 'À surveiller');
  assert.equal(decide(rating({ verdict: 0 }), none).action, 'Aucune action');
  assert.equal(decide(rating({ verdict: -1 }), none).action, 'Éviter');
  assert.equal(decide(rating({ grid: 'etf', verdict: 1, vol: 0.15 }), none).action, 'Acheter');
});

test('cours manquant ou ordre minuscule : on ne bouge pas', () => {
  const lost = decide(rating({ verdict: -2 }), { held: true, value: null, base: BASE });
  assert.deepEqual([lost.action, lost.delta, lost.weight], ['Garder', 0, null]);
  assert.equal(decide(rating({ verdict: -2 }), { held: true, value: 60, base: BASE }).action, 'Garder');
  assert.equal(decide(rating({ verdict: 1 }), { held: true, value: 30, base: 1500 }).action, 'Garder'); // il manque 45 €
});

test('share : une décimale sous 10 %', () => {
  assert.deepEqual([0.046, 0.05, 0.0996, 0.12, 0.234].map(share), ['4,6 %', '5 %', '10 %', '12 %', '23 %']);
});
