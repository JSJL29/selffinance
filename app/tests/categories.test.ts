import { test } from 'node:test';
import assert from 'node:assert/strict';
import { budgetFlow as flow, catalog, categorize, choiceKeys, choiceOf, incomeLabel, txKey } from '../src/lib/categories.ts';
import { pairTransfers } from '../src/lib/transfers.ts';
import type { Tx } from '../src/lib/data.ts';

let n = 0;
const tx = (amount: number, counterparty: string | null, extra: Partial<Tx> = {}): Tx => ({
  id: ++n, account_uid: 'sg', booking_date: '2026-11-05', amount, currency: 'EUR', counterparty, description: null,
  status: 'BOOK', is_internal: false, internal_label: null, bank: 'Société Générale', iban: null, amount_eur: amount, ...extra,
});
const internal = (amount: number, label: string, uid = 'sg') => tx(amount, null, { is_internal: true, internal_label: label, account_uid: uid });

test('catégorie devinée sur le libellé, sans accents ni casse', () => {
  assert.equal(categorize(tx(-500, 'VIR LOYER NOVEMBRE')).key, 'loyer');
  assert.equal(categorize(tx(-30, 'CARREFOUR CITY PARIS')).group, 'quotidien');
  assert.equal(categorize(tx(-9, null, { description: 'CB Pharmacie du Marché' })).key, 'sante');
  assert.equal(categorize(tx(-12, 'Impôts DGFIP')).key, 'impots');
  assert.equal(categorize(tx(-3, 'Europa-park Gmbh & Co.')).key, 'loisirs');
  assert.equal(categorize(tx(-5, 'Inconnu SARL')).key, 'autres');
  assert.equal(incomeLabel(tx(2500, 'VIR SALAIRE ACME')), 'Salaire');
});

test('mot entier seulement : « bureau » ne contient pas « eau », « barbecue » pas « bar »', () => {
  assert.equal(categorize(tx(-20, 'BUREAU VALLEE')).key, 'autres');
  assert.equal(categorize(tx(-20, 'BARBECUE STORE')).key, 'autres');
});

const month = [
  tx(2500, 'SALAIRE'),
  tx(-500, 'LOYER'), tx(-100, 'EDF'),
  tx(-10, 'LIDL'), tx(-20, 'LIDL'),
  tx(-40, 'SNCF'),
  internal(-400, 'Livret A'),
  internal(-1000, 'BNP'), internal(1000, 'SG', 'bnp'), // virement entre ses banques : apparié, ignoré
  tx(-50, 'LIDL', { currency: 'XYZ', amount_eur: null }),
];

test('flux : rentrées → budget → postes (épargne d’abord, disponible à la fin) → détail', () => {
  const b = flow(pairTransfers(month));
  assert.deepEqual([b.income, b.spent, b.saved], [2500, 670, 400]);
  const v = Object.fromEntries(b.nodes.map((x) => [x.id, [x.col, x.value]]));
  assert.deepEqual(v, {
    'in:Salaire': [0, 2500], budget: [1, 2500],
    'g:epargne': [2, 400], 's:Livret A': [3, 400],
    'g:logement': [2, 600], 'c:loyer': [3, 500], 'c:energie': [3, 100],
    'g:quotidien': [2, 30], 'c:courses': [3, 30],
    'g:transport': [2, 40], // un seul détail au même nom : pas de 4e colonne
    reste: [2, 1430],
  });
  assert.deepEqual(b.nodes.filter((x) => x.col === 2).map((x) => x.id), ['g:epargne', 'g:logement', 'g:transport', 'g:quotidien', 'reste']);
  // Chaque bloc reçoit exactement sa valeur.
  for (const node of b.nodes.filter((x) => x.col > 0)) {
    assert.equal(b.links.filter((l) => l.to === node.id).reduce((a, l) => a + l.value, 0), node.value, node.id);
  }
});

test('épargne en net par destination : plus repris qu’envoyé → « Repris » à gauche', () => {
  const b = flow(pairTransfers([
    tx(100, 'SALAIRE'),
    internal(-400, 'Fonds monétaires', 'rev'), internal(500, 'Fonds monétaires', 'rev'), internal(250, 'Fonds monétaires', 'rev'),
    internal(-30, 'Robo', 'rev'),
    tx(-300, 'LOYER'),
  ]));
  assert.equal(b.saved, 30);
  assert.deepEqual(b.nodes.filter((x) => x.col <= 1).map((x) => [x.id, x.value]),
    [['in:Salaire', 100], ['r:Fonds monétaires', 350], ['budget', 450]]);
  assert.equal(b.nodes.find((x) => x.id === 'reste')?.value, 120);
});

test('dépenses supérieures aux rentrées : « Pris sur les comptes » comble à gauche', () => {
  const b = flow(pairTransfers([tx(100, 'SALAIRE'), tx(-300, 'LOYER')]));
  assert.deepEqual(b.nodes.filter((x) => x.col <= 1).map((x) => [x.id, x.value]), [['in:Salaire', 100], ['manque', 200], ['budget', 300]]);
  assert.ok(!b.nodes.some((x) => x.id === 'reste'));
});

test('catégorie choisie à la main : prioritaire, gardée si la synchro change l’id, ignorée si inconnue', () => {
  const t = tx(-80, 'Inconnu SARL');
  const manual = new Map([[txKey(t), 'courses']]);
  assert.equal(categorize(t, manual).key, 'courses');
  assert.equal(categorize({ ...t, id: 999 }, manual).key, 'courses', 'réinsérée par la synchro');
  assert.equal(categorize(t, new Map([[txKey(t), 'disparue']])).key, 'autres');
  const b = flow(pairTransfers([tx(100, 'SALAIRE'), t]), manual);
  assert.deepEqual(b.nodes.filter((x) => x.col >= 2).map((x) => [x.id, x.value]), [['g:quotidien', 80], ['c:courses', 80], ['reste', 20]]);
  assert.deepEqual([...(b.members.get('c:courses') ?? [])], [t.id]);
});

test('opérations de chaque bloc, pour filtrer la liste', () => {
  const b = flow(pairTransfers(month));
  const ids = (id: string) => [...(b.members.get(id) ?? [])];
  assert.deepEqual(ids('g:logement'), [month[1].id, month[2].id]);
  assert.deepEqual(ids('c:courses'), [month[3].id, month[4].id]);
  assert.deepEqual(ids('g:epargne'), [month[6].id]); // pas le virement SG → BNP
  assert.ok(!b.members.has('reste') && !b.members.has('budget'));
});

test('mémoire : la règle classe les opérations semblables, l’exact passe avant, libellé générique = exact seulement', () => {
  const a = tx(-4.2, 'BOULANGERIE PAUL 12', { rule_key: 'sg|out|boulangerie paul #' });
  const b = tx(-3.9, 'BOULANGERIE PAUL 13', { rule_key: 'sg|out|boulangerie paul #', booking_date: '2026-11-20' });
  const manual = new Map(choiceKeys(a).map((k) => [k, 'loisirs']));
  assert.deepEqual(choiceKeys(a), [txKey(a), 'r:sg|out|boulangerie paul #']);
  assert.equal(categorize(b, manual).key, 'loisirs', 'opération semblable');
  manual.set(txKey(b), 'courses');
  assert.equal(categorize(b, manual).key, 'courses', 'exact prioritaire');
  assert.equal(categorize(a, manual).key, 'loisirs');
  const g = tx(-50, 'VIR 38972423', { rule_key: null });
  assert.deepEqual(choiceKeys(g), [txKey(g)]);
  assert.equal(choiceOf(g, new Map([['r:', 'x']])), undefined);
  assert.equal(choiceOf(a, new Map<string, string | null>([[txKey(a), null]])), null, 'valeur null gardée (entre banques)');
});

test('catégories créées et masquées', () => {
  const cat = catalog([
    { key: 'c:1', label: 'Chat', grp: 'quotidien', color: '#123456', hidden: false },
    { key: 'courses', label: null, grp: null, color: null, hidden: true },
    { key: 'autres', label: null, grp: null, color: null, hidden: true },
  ]);
  const t = tx(-40, 'CROQUETTES SARL');
  const manual = new Map([[txKey(t), 'c:1']]);
  assert.equal(categorize(t, manual, cat).key, 'c:1');
  const b = flow(pairTransfers([tx(100, 'SALAIRE'), t]), manual, cat);
  assert.deepEqual(b.nodes.filter((x) => x.col >= 2).map((x) => [x.id, x.value]), [['g:quotidien', 40], ['c:c:1', 40], ['reste', 60]]);
  assert.equal(categorize(t, manual).key, 'autres', 'catégorie supprimée : retour automatique');
  assert.equal(categorize(tx(-30, 'CARREFOUR CITY'), undefined, cat).key, 'autres', 'masquée : mots-clés ignorés');
  assert.ok(!cat.all.some((c) => c.key === 'courses'));
  assert.equal(cat.all[cat.all.length - 1].key, 'autres', '« Autres » jamais masquée, toujours en dernier');
});
