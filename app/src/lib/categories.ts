// Où part l'argent : catégorie de chaque opération, devinée sur le libellé, et flux du mois
// rentrées → budget → postes → détail (module pur, testé dans tests/categories.test.ts).
import type { Tx } from './data';
import type { FlowLink, FlowNode } from './sankey';
import type { ListItem } from './transfers';

export type Group = { key: string; label: string; color: string };
export type Category = { key: string; label: string; color: string; group: string };

export const GROUPS: Group[] = [
  { key: 'logement', label: 'Logement', color: '#8B5CF6' },
  { key: 'quotidien', label: 'Vie quotidienne', color: '#22C55E' },
  { key: 'transport', label: 'Transports', color: '#0EA5E9' },
  { key: 'abonnements', label: 'Abonnements', color: '#EC4899' },
  { key: 'loisirs', label: 'Loisirs', color: '#6366F1' },
  { key: 'impots', label: 'Impôts et frais', color: '#EF4444' },
  { key: 'retraits', label: 'Retraits', color: '#78716C' },
  { key: 'autres', label: 'Autres', color: '#9CA3AF' },
];
const EPARGNE: Group = { key: 'epargne', label: 'Épargne et placements', color: '#F59E0B' };
const groupOf = (key: string) => GROUPS.find((g) => g.key === key) ?? EPARGNE;

// Une catégorie au même nom que son poste n'est pas détaillée (Transports → Transports).
// shortcut: mots-clés fixes sur le libellé, sans réglage dans l'app ; passer à des règles en base si les erreurs gênent.
const RULES: (Category & { words: RegExp })[] = [
  { key: 'loyer', label: 'Loyer', color: '#7C3AED', group: 'logement', words: /\b(loyer|foncia|nexity|syndic|charges copro)\b/ },
  { key: 'energie', label: 'Énergie et eau', color: '#A78BFA', group: 'logement', words: /\b(edf|engie|veolia|suez|eau de paris|ekwateur|ohm energie)\b/ },
  { key: 'assurances', label: 'Assurances', color: '#C4B5FD', group: 'logement', words: /\b(assurance|maif|macif|matmut|maaf|axa|allianz|gmf|groupama)\b/ },
  { key: 'courses', label: 'Courses', color: '#16A34A', group: 'quotidien', words: /\b(carrefour|leclerc|auchan|lidl|aldi|monoprix|monop|franprix|intermarche|casino|picard|super u|hyper u|systeme u|g20|naturalia|biocoop|grand frais|cora|netto|spar|proxi|tgtg|too good to go)\b/ },
  { key: 'resto', label: 'Restaurants', color: '#F97316', group: 'quotidien', words: /\b(restaurant|resto|mcdonald|mcdonalds|mcdo|burger king|kfc|subway|uber ?eats|deliveroo|just eat|starbucks|boulangerie|brasserie|cafe|bar|pizza|sushi|kebab|five guys|o tacos)\b/ },
  { key: 'shopping', label: 'Shopping', color: '#EAB308', group: 'quotidien', words: /\b(amazon|amzn|fnac|darty|boulanger|cdiscount|zara|uniqlo|primark|kiabi|decathlon|ikea|leroy merlin|castorama|action|sephora|nocibe|shein|aliexpress|temu|vinted|zalando|asos)\b/ },
  { key: 'sante', label: 'Santé', color: '#14B8A6', group: 'quotidien', words: /\b(pharmacie|doctolib|medecin|docteur|dentiste|opticien|kine|laboratoire|hopital|clinique|mutuelle)\b/ },
  { key: 'transport', label: 'Transports', color: '#0EA5E9', group: 'transport', words: /\b(sncf|ouigo|ratp|navigo|transilien|uber|bolt|heetch|blablacar|lime|dott|total|totalenergies|esso|shell|bp|avia|essence|carburant|peage|vinci autoroutes|sanef|aprr|parking|indigo|air france|easyjet|ryanair|transavia)\b/ },
  { key: 'telecom', label: 'Internet / Téléphone', color: '#F472B6', group: 'abonnements', words: /\b(free mobile|free telecom|freebox|orange|sfr|bouygues|sosh)\b/ },
  { key: 'streaming', label: 'Services en ligne', color: '#DB2777', group: 'abonnements', words: /\b(netflix|spotify|deezer|disney|canal|prime video|amazon prime|apple\.com|icloud|youtube|openai|chatgpt)\b/ },
  { key: 'sport', label: 'Sport', color: '#BE185D', group: 'abonnements', words: /\b(basic fit|fitness park|keepcool|on air|salle de sport)\b/ },
  { key: 'loisirs', label: 'Loisirs', color: '#6366F1', group: 'loisirs', words: /\b(cinema|ugc|pathe|gaumont|mk2|steam|playstation|nintendo|xbox|ticketmaster|airbnb|booking|hotel|musee|concert|europa.park|disneyland|parc asterix|billard|bowling|poker|laser game|escape game)\b/ },
  { key: 'retraits', label: 'Retraits', color: '#78716C', group: 'retraits', words: /\b(retrait|dab|withdrawal)\b/ },
  { key: 'impots', label: 'Impôts et frais', color: '#EF4444', group: 'impots', words: /\b(dgfip|impot|impots|tresor public|amende|urssaf|frais|commission|cotisation|agios)\b/ },
];

export const OTHER: Category = { key: 'autres', label: 'Autres', color: '#9CA3AF', group: 'autres' };

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const text = (t: Tx) => norm(`${t.counterparty ?? ''} ${t.description ?? ''}`);

/** Catégories fixes (mots-clés ci-dessus), « Autres » en dernier. */
export const CATEGORIES: Category[] = [...RULES.map(({ key, label, color, group }) => ({ key, label, color, group })), OTHER];

/** Ligne de custom_categories : catégorie créée (clé « c:… ») ou catégorie fixe masquée (hidden seul). */
export type CustomRow = { key: string; label: string | null; grp: string | null; color: string | null; hidden: boolean };
/** Catégories proposées (fixes non masquées + créées, « Autres » en dernier) et clés masquées. */
export type Catalog = { all: Category[]; hidden: Set<string> };

export function catalog(rows: CustomRow[] = []): Catalog {
  const hidden = new Set(rows.filter((r) => r.hidden && r.key !== OTHER.key).map((r) => r.key));
  const custom = rows
    .filter((r) => !r.hidden && r.label && r.grp && GROUPS.some((g) => g.key === r.grp))
    .map((r) => ({ key: r.key, label: r.label!, color: r.color ?? OTHER.color, group: r.grp! }));
  return { all: [...CATEGORIES.filter((c) => c !== OTHER && !hidden.has(c.key)), ...custom, OTHER], hidden };
}
export const DEFAULT_CATALOG = catalog();
export const isCustom = (key: string) => key.startsWith('c:');

const PALETTE = ['#0D9488', '#D946EF', '#84CC16', '#F43F5E', '#3B82F6', '#A16207', '#06B6D4', '#9333EA'];
/** Couleur d'une nouvelle catégorie, d'après le nombre de catégories déjà créées. */
export const nextColor = (n: number) => PALETTE[n % PALETTE.length];
export const groupLabel = (key: string) => groupOf(key).label;

/** Empreinte stable d'une opération : la synchro la réinsère avec un nouvel id. */
export const txKey = (t: Tx) => [t.account_uid, t.booking_date, t.amount, t.counterparty ?? '', t.description ?? ''].join('|');

/** Clé de la règle « opérations semblables » (calculée par la base), null si le libellé est trop générique. */
export const ruleKey = (t: Tx) => (t.rule_key ? `r:${t.rule_key}` : null);

/** Clés sous lesquelles enregistrer un choix à la main : l'opération exacte, et la règle s'il y en a une. */
export const choiceKeys = (t: Tx) => { const r = ruleKey(t); return r ? [txKey(t), r] : [txKey(t)]; };

/** Choix à la main : l'opération exacte d'abord, puis la règle (valeur null possible, d'où has). */
export function choiceOf<V>(t: Tx, m: Map<string, V> | undefined): V | undefined {
  for (const k of choiceKeys(t)) if (m?.has(k)) return m.get(k);
  return undefined;
}

/** Catégorie choisie à la main (exacte ou par règle), sinon devinée sur le libellé. */
export function categorize(t: Tx, manual?: Map<string, string>, cat: Catalog = DEFAULT_CATALOG): Category {
  const forced = choiceOf(t, manual);
  const c = forced && cat.all.find((x) => x.key === forced);
  if (c) return c;
  const s = text(t);
  return RULES.find((r) => !cat.hidden.has(r.key) && r.words.test(s)) ?? OTHER;
}

/** Nom de la source d'une rentrée. */
export function incomeLabel(t: Tx): string {
  const s = text(t);
  if (/\b(salaire|paie|remuneration|payroll|traitement)\b/.test(s)) return 'Salaire';
  if (/\b(caf|pole emploi|france travail|cpam|ameli|remboursement|rembt)\b/.test(s)) return 'Aides';
  return 'Autres rentrées';
}

/** Dépense comptée dans le total « Dépenses » : ni interne, ni rentrée, taux de change connu. */
export const isSpending = (t: Tx) => !t.is_internal && t.amount < 0 && t.amount_eur != null;
export const isIncome = (t: Tx) => !t.is_internal && t.amount > 0 && t.amount_eur != null;

export type Budget = {
  income: number; spent: number; saved: number; nodes: FlowNode[]; links: FlowLink[];
  /** Opérations de chaque bloc (pour filtrer la liste) ; « Budget » et « Disponible » n'en ont pas. */
  members: Map<string, Set<number>>;
};

/**
 * Flux du mois : rentrées → budget → postes (épargne d'abord, « Disponible » à la fin) → détail.
 * Épargne : virements internes sans contrepartie dans une autre banque suivie (vers Fonds monétaires, IBKR, Livret…),
 * en net par destination. Plus envoyé que repris → « Épargne et placements » ; plus repris qu'envoyé → « Repris » à gauche.
 * Un virement SG → BNP (apparié) n'est ni dépense ni épargne. `items` : sortie de pairTransfers.
 */
export function budgetFlow(items: ListItem[], manual?: Map<string, string>, cat: Catalog = DEFAULT_CATALOG): Budget {
  const add = (m: Map<string, number>, k: string, v: number) => m.set(k, (m.get(k) ?? 0) + v);
  const members = new Map<string, Set<number>>();
  const tag = (id: string, t: Tx) => members.set(id, (members.get(id) ?? new Set()).add(t.id));
  const incomes = new Map<string, number>();
  const groups = new Map<string, number>();
  const cats = new Map<string, number>();
  const moves = new Map<string, number>(); // net envoyé par destination interne (négatif = repris)
  for (const item of items) {
    if (item.kind !== 'tx') continue;
    const t = item.tx;
    if (t.amount_eur == null) continue;
    if (isIncome(t)) { const l = incomeLabel(t); add(incomes, l, t.amount_eur); tag(`in:${l}`, t); }
    else if (isSpending(t)) {
      const c = categorize(t, manual, cat);
      add(groups, c.group, -t.amount_eur); add(cats, c.key, -t.amount_eur);
      tag(`g:${c.group}`, t); tag(`c:${c.key}`, t);
    } else if (t.is_internal) {
      const l = t.internal_label ?? 'Autre compte';
      add(moves, l, -t.amount_eur);
      tag(`s:${l}`, t); tag(`r:${l}`, t); tag(`g:${EPARGNE.key}`, t);
    }
  }
  const desc = (m: Map<string, number>) => [...m.entries()].sort((a, b) => b[1] - a[1]);
  const savings = new Map(desc(moves).filter(([, v]) => v >= 0.005));
  const taken = new Map(desc(moves).filter(([, v]) => v <= -0.005).map(([k, v]) => [k, -v]));
  const sum = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0);
  const income = sum(incomes);
  const saved = sum(savings);
  const spent = sum(groups);
  const inflow = income + sum(taken);
  const out = spent + saved;
  if (savings.size) groups.set(EPARGNE.key, saved);
  if (inflow + out <= 0) return { income, spent, saved, nodes: [], links: [], members };

  const nodes: FlowNode[] = [];
  const links: FlowLink[] = [];
  const source = (id: string, label: string, color: string, v: number) => {
    nodes.push({ id, label, color, col: 0, value: v });
    links.push({ from: id, to: 'budget', value: v });
  };
  for (const [label, v] of desc(incomes)) source(`in:${label}`, label, '#0F8F6F', v);
  for (const [label, v] of taken) source(`r:${label}`, `Repris : ${label}`, '#94A3B8', v);
  if (out > inflow) source('manque', 'Pris sur les comptes', '#94A3B8', out - inflow);
  nodes.push({ id: 'budget', label: 'Budget', color: '#C79A5C', col: 1, value: Math.max(inflow, out) });

  const rank = (k: string) => (k === EPARGNE.key ? -1 : k === 'autres' ? 1 : 0);
  const order = desc(groups).sort((a, b) => rank(a[0]) - rank(b[0]));
  for (const [key, v] of order) {
    const g = groupOf(key);
    // Libellé court dans le diagramme (les feuilles de choix gardent le nom complet).
    nodes.push({ id: `g:${key}`, label: key === EPARGNE.key ? 'Épargne' : g.label, color: g.color, col: 2, value: v });
    links.push({ from: 'budget', to: `g:${key}`, value: v });
    const children = key === EPARGNE.key
      ? [...savings].map(([name, cv]) => ({ id: `s:${name}`, label: name, color: '#E3C089', value: cv }))
      : desc(cats).map(([k, cv]) => ({ c: cat.all.find((r) => r.key === k) ?? OTHER, cv }))
        .filter(({ c }) => c.group === key && c.label !== g.label)
        .map(({ c, cv }) => ({ id: `c:${c.key}`, label: c.label, color: c.color, value: cv }));
    for (const ch of children) {
      nodes.push({ ...ch, col: 3 });
      links.push({ from: `g:${key}`, to: ch.id, value: ch.value });
    }
  }
  if (inflow > out) {
    nodes.push({ id: 'reste', label: 'Disponible', color: '#10B981', col: 2, value: inflow - out });
    links.push({ from: 'budget', to: 'reste', value: inflow - out });
  }
  return { income, spent, saved, nodes, links, members };
}
