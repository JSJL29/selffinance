// Note d'un titre (Acheter … Vendre), calculée ici à partir des données brutes de `quotes/analysis`.
// Barème et sources : reports/Règles de notation des actions.md. Tous les seuils sont des calibrages
// non testés ; seul le sens des effets est établi par la recherche.

type Json = any;
export type Prices = { t: number[]; c: number[] };
export type TsPoint = { d: string; v: number; cur: string | null };
export type AnalysisData = {
  symbol: string;
  name: string;
  type: string; // EQUITY | ETF | MUTUALFUND
  currency: string;
  prices: Prices;
  bench: { symbol: string; prices: Prices };
  sp500?: { symbol: string; prices: Prices } | null;
  underlying: { symbol: string; prices: Prices } | null;
  ts: Record<string, TsPoint[]>;
  summary: Json | null;
  summaryError: string | null;
};
/** weight : part de la ligne dans la poche actions (0-1), null si inconnue. value/pocket en € pour chiffrer le plan. */
export type Holding = { held: boolean; weight: number | null; leveraged: boolean; value?: number | null; pocket?: number | null };

export type Signal = { label: string; value: string; points: number | null };
export type BlockKey = 'V' | 'Q' | 'M' | 'A' | 'RK' | 'T';
export type Block = { key: BlockKey; label: string; points: number | null; min: number; max: number; signals: Signal[]; note?: string };
export type Verdict = -2 | -1 | 0 | 1 | 2;
export type Action = 'Acheter' | 'Renforcer' | 'Garder' | 'Alléger' | 'Vendre' | 'À surveiller' | 'Éviter' | 'Aucune action';
/** Plan chiffré : poids visé dans la poche actions, montant à acheter (+) / vendre (−) en €, et d'où vient le signal. */
export type Plan = { target: number | null; delta: number | null; why: string };
export type Analysis = {
  grid: 'stock' | 'etf' | 'leveraged';
  score: number | null;
  verdict: Verdict;
  action: Action;
  plan: Plan;
  blocks: Block[];
  flags: string[]; // drapeaux rouges
  caps: string[]; // plafonds appliqués
  notes: string[];
  sector: string | null;
};

export const VERDICT_LABEL: Record<Verdict, string> = {
  2: 'Très favorable', 1: 'Favorable', 0: 'Neutre', [-1]: 'Défavorable', [-2]: 'Très défavorable',
};

// ---------- Références sectorielles : Damodaran, janvier 2026 ----------
// [P/E agrégé, EV/EBIT, EV/CA, croissance attendue 5 ans, coût du capital] ; null = non publié.
// Lignes aberrantes ou de moins de 10 sociétés retirées : on retombe alors sur le marché.
type Bench = [number, number | null, number | null, number | null, number | null];
const MARKET = 'Marché (hors financières)';
const SECTORS: Record<'US' | 'EU', Record<string, Bench>> = {
  US: {
    [MARKET]: [28.9, 25.7, 3.46, 0.137, 0.0772],
    'Semiconductor': [48.8, 44.3, 15.7, 0.229, 0.1055],
    'Semiconductor Equip': [34.2, 28.8, 7.61, 0.187, 0.0989],
    'Software (System & Application)': [37.5, 32.4, 11.41, 0.228, 0.0934],
    'Software (Entertainment)': [29.6, 27.0, 9.13, 0.206, 0.0845],
    'Computers/Peripherals': [34.3, 29.4, 6.63, 0.254, 0.0971],
    'Computer Services': [26.1, 19.3, 1.48, 0.123, 0.0783],
    'Information Services': [23.6, 17.8, 2.21, 0.101, 0.07],
    'Advertising': [25.5, 20.9, 2.13, 0.023, null],
    'Entertainment': [32.5, 38.9, 4.33, 0.058, 0.0713],
    'Retail (General)': [33.5, 32.4, 2.11, 0.117, 0.0727],
    'Retail (Grocery and Food)': [25.2, 26.5, 0.49, 0.111, null],
    'Telecom (Wireless)': [19.5, 18.8, 3.72, 0.151, null],
    'Telecom. Equipment': [35.1, 30.9, 6.52, 0.403, null],
    'Drugs (Pharmaceutical)': [25.0, 20.3, 6.24, 0.178, 0.0785],
    'Oil/Gas (Production & Exploration)': [12.7, 10.3, 2.68, 0.049, null],
    'Utility (General)': [20.5, 22.6, 5.25, 0.069, 0.0436],
    'Power': [21.0, 21.9, 4.7, 0.096, null],
    'Food Processing': [16.5, 13.6, 1.47, 0.027, null],
    'Household Products': [19.7, 16.3, 3.06, 0.08, 0.0703],
    'Beverage (Soft)': [26.3, 20.1, 4.16, 0.154, null],
    'Tobacco': [19.8, 14.6, 6.4, 0.061, null],
    'Hotel/Gaming': [24.7, 25.7, 4.33, null, null],
    'Restaurant/Dining': [32.8, 30.2, 4.17, null, null],
    'Transportation': [13.4, 21.5, 1.64, null, null],
    'Apparel': [27.1, 16.1, 1.59, null, null],
    'Financial Svcs.': [22.1, null, null, 0.22, null],
    'Bank (Money Center)': [14.2, null, null, 0.137, null],
    'Banks (Regional)': [12.6, null, null, 0.14, null],
  },
  EU: {
    [MARKET]: [19.2, 15.1, 1.86, null, 0.0659],
    'Semiconductor': [35.1, 23.0, 3.43, 0.128, 0.0876],
    'Semiconductor Equip': [38.2, 31.5, 10.02, 0.159, 0.1156],
    'Software (System & Application)': [32.0, 25.3, 5.31, 0.2, 0.0764],
    'Software (Entertainment)': [21.7, 21.1, 5.41, 0.133, 0.0805],
    'Computers/Peripherals': [25.8, 19.9, 2.35, 0.347, null],
    'Computer Services': [18.0, 14.9, 1.29, 0.132, 0.072],
    'Advertising': [16.1, 11.1, 1.27, 0.095, null],
    'Entertainment': [28.1, 39.5, 3.59, 0.178, null],
    'Retail (Grocery and Food)': [18.7, 15.3, 0.54, 0.149, null],
    'Telecom. Services': [14.6, 13.7, 2.27, 0.151, 0.0488],
    'Drugs (Pharmaceutical)': [20.6, 14.9, 3.95, 0.171, 0.0827],
    'Oil/Gas (Integrated)': [15.2, 7.8, 1.66, 0.062, 0.0482],
    'Utility (General)': [14.0, 11.1, 1.3, 0.047, 0.0462],
    'Power': [17.5, 13.3, 1.92, 0.066, null],
    'Food Processing': [19.5, 16.4, 1.56, 0.072, null],
    'Household Products': [25.8, 16.6, 2.94, 0.086, 0.0645],
    'Beverage (Soft)': [20.5, 15.6, 1.93, 0.14, null],
    'Financial Svcs.': [22.1, null, null, null, null],
    'Bank (Money Center)': [10.9, null, null, 0.149, null],
    'Banks (Regional)': [12.3, null, null, null, null],
  },
};
// Industrie Yahoo (normalisée) → industrie Damodaran.
const INDUSTRY: Record<string, string> = {
  'semiconductors': 'Semiconductor',
  'semiconductor-equipment-&-materials': 'Semiconductor Equip',
  'software-infrastructure': 'Software (System & Application)',
  'software-application': 'Software (System & Application)',
  'consumer-electronics': 'Computers/Peripherals',
  'computer-hardware': 'Computers/Peripherals',
  'information-technology-services': 'Computer Services',
  'communication-equipment': 'Telecom. Equipment',
  'internet-content-&-information': 'Software (Entertainment)',
  'entertainment': 'Entertainment',
  'advertising-agencies': 'Advertising',
  'telecom-services': 'Telecom. Services',
  'internet-retail': 'Retail (General)',
  'discount-stores': 'Retail (General)',
  'grocery-stores': 'Retail (Grocery and Food)',
  'travel-services': 'Hotel/Gaming',
  'restaurants': 'Restaurant/Dining',
  'luxury-goods': 'Apparel',
  'apparel-manufacturing': 'Apparel',
  'household-&-personal-products': 'Household Products',
  'packaged-foods': 'Food Processing',
  'beverages-non-alcoholic': 'Beverage (Soft)',
  'tobacco': 'Tobacco',
  'drug-manufacturers-general': 'Drugs (Pharmaceutical)',
  'oil-&-gas-integrated': 'Oil/Gas (Integrated)',
  'oil-&-gas-e&p': 'Oil/Gas (Production & Exploration)',
  'utilities-regulated-electric': 'Power',
  'credit-services': 'Financial Svcs.',
  'banks-diversified': 'Bank (Money Center)',
  'banks-regional': 'Banks (Regional)',
};
const TICKER: Record<string, string> = {
  UBER: 'Transportation', SPOT: 'Entertainment', 'ADYEN.AS': 'Financial Svcs.', 'BNP.PA': 'Bank (Money Center)',
};
const SECTOR_DEFAULT: Record<string, string> = {
  'Technology': 'Software (System & Application)',
  'Communication Services': 'Software (Entertainment)',
  'Consumer Cyclical': 'Retail (General)',
};
export const normIndustry = (s: string) => s.toLowerCase().trim().replace(/[\s—–-]+/g, '-');

export function sectorOf(symbol: string, currency: string, profile: Json) {
  const region: 'US' | 'EU' = currency === 'USD' ? 'US' : 'EU'; // shortcut: hors USD = Europe
  const name = TICKER[symbol] ?? INDUSTRY[normIndustry(profile?.industry ?? '')] ?? SECTOR_DEFAULT[profile?.sector ?? ''] ?? MARKET;
  const row = SECTORS[region][name];
  const financial = profile?.sector === 'Financial Services' || /bank|insurance/i.test(profile?.industry ?? '');
  return {
    region, financial,
    reit: profile?.sector === 'Real Estate',
    name: row ? name : MARKET,
    ref: row ?? SECTORS[region][MARKET],
    market: SECTORS[region][MARKET],
  };
}

// ---------- Calculs de base ----------
const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);
const mean = (a: number[]) => sum(a) / a.length;
const std = (a: number[]) => { const m = mean(a); return Math.sqrt(sum(a.map((v) => (v - m) ** 2)) / (a.length - 1)); };
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const logRets = (c: number[]) => c.slice(1).map((v, i) => Math.log(v / c[i]));
export const sma = (c: number[], n: number) => (c.length < n ? null : mean(c.slice(-n)));
export const annVol = (c: number[], n: number) => (c.length <= n ? null : std(logRets(c.slice(-n - 1))) * Math.sqrt(252));
const fmtPct = (x: number, d = 0) => `${x >= 0 ? '+' : '−'}${Math.abs(x * 100).toFixed(d).replace('.', ',')} %`;
const fmtNum = (x: number, d = 1) => x.toFixed(d).replace('.', ',');

/** Cours du titre et de l'indice aux mêmes séances (jour UTC). */
export function align(a: Prices, b: Prices): [number[], number[]] {
  const m = new Map(b.t.map((t, i) => [Math.floor(t / 86400), b.c[i]]));
  const x: number[] = [], y: number[] = [];
  a.t.forEach((t, i) => {
    const v = m.get(Math.floor(t / 86400));
    if (v != null) { x.push(a.c[i]); y.push(v); }
  });
  return [x, y];
}

function beta(rs: number[], rb: number[]) {
  const ms = mean(rs), mb = mean(rb);
  let cov = 0, vb = 0;
  rs.forEach((r, i) => { cov += (r - ms) * (rb[i] - mb); vb += (rb[i] - mb) ** 2; });
  return cov / vb;
}

function corr(a: number[], b: number[]) {
  const ma = mean(a), mb = mean(b);
  let c = 0, va = 0, vb = 0;
  a.forEach((x, i) => { c += (x - ma) * (b[i] - mb); va += (x - ma) ** 2; vb += (b[i] - mb) ** 2; });
  return c / Math.sqrt(va * vb);
}

/** Croissance annuelle sur 10 ans que suppose la valeur d'entreprise (DCF inversé, croissance terminale 3,95 %). */
export function impliedGrowth(fcf: number, ev: number, coc: number, gT = 0.0395): number | null {
  if (fcf <= 0 || ev <= 0 || coc <= gT + 0.005) return null;
  const value = (g: number) => {
    let pv = 0, f = fcf;
    for (let y = 1; y <= 10; y++) { f *= 1 + g; pv += f / (1 + coc) ** y; }
    return pv + (f * (1 + gT)) / (coc - gT) / (1 + coc) ** 10;
  };
  let lo = -0.5, hi = 1.5;
  if (value(hi) < ev) return hi;
  if (value(lo) > ev) return lo;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (value(mid) < ev) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

// ---------- Comptes ----------
export type Accounts = {
  ttm: (k: string) => number | null;
  y: (k: string, i: number) => number | null;
  years: number;
  currency: string | null;
};
export function accounts(ts: Record<string, TsPoint[]>): Accounts {
  const dates = (ts.annualTotalAssets ?? ts.annualTotalRevenue ?? []).map((p) => p.d);
  const y = (k: string, i: number) => {
    const d = dates[dates.length - 1 - i];
    return d ? ts[`annual${k}`]?.find((p) => p.d === d)?.v ?? null : null;
  };
  const ttm = (k: string) => ts[`trailing${k}`]?.at(-1)?.v ?? y(k, 0);
  const cur = ts.annualTotalRevenue?.at(-1)?.cur ?? ts.annualTotalAssets?.at(-1)?.cur ?? null;
  return { ttm, y, years: dates.length, currency: cur };
}

/** F-score de Piotroski de l'exercice i contre i+1 (null si moins de 7 critères calculables). */
export function fscore(a: Accounts, i: number): { f: number; n: number } | null {
  const v = (k: string, j = i) => a.y(k, j);
  const ratio = (x: number | null, y: number | null) => (x != null && y ? x / y : null);
  const gt = (x: number | null, y: number | null) => (x == null || y == null ? null : x > y);
  const roa = ratio(v('NetIncome'), v('TotalAssets')), roa1 = ratio(v('NetIncome', i + 1), v('TotalAssets', i + 1));
  const ta = v('TotalAssets'), ta1 = v('TotalAssets', i + 1);
  const lev = ta ? (v('LongTermDebt') ?? 0) / ta : null, lev1 = ta1 ? (v('LongTermDebt', i + 1) ?? 0) / ta1 : null;
  const sh = v('DilutedAverageShares'), sh1 = v('DilutedAverageShares', i + 1);
  const cfo = v('OperatingCashFlow');
  const crit = [
    roa == null ? null : roa > 0,
    cfo == null ? null : cfo > 0,
    gt(roa, roa1),
    gt(cfo, v('NetIncome')),
    lev == null || lev1 == null ? null : lev < lev1 || lev === 0,
    gt(ratio(v('CurrentAssets'), v('CurrentLiabilities')), ratio(v('CurrentAssets', i + 1), v('CurrentLiabilities', i + 1))),
    sh == null || sh1 == null ? null : sh <= sh1,
    gt(ratio(v('GrossProfit'), v('TotalRevenue')), ratio(v('GrossProfit', i + 1), v('TotalRevenue', i + 1))),
    gt(ratio(v('TotalRevenue'), ta), ratio(v('TotalRevenue', i + 1), ta1)),
  ].filter((c): c is boolean => c !== null);
  return crit.length < 7 ? null : { f: crit.filter(Boolean).length, n: crit.length };
}

// ---------- Blocs ----------
type Ctx = { d: AnalysisData; a: Accounts; price: number; sector: ReturnType<typeof sectorOf>; flags: string[]; notes: string[] };

const BANDS = {
  faible: [0.8, 0.95, 1.05, 1.25], moyenne: [0.7, 0.9, 1.1, 1.35], 'élevée': [0.6, 0.85, 1.15, 1.55], 'très élevée': [0.5, 0.8, 1.25, 1.75],
} as const;
const bandPoints = (r: number, b: readonly number[]) => (r <= b[0] ? 2 : r <= b[1] ? 1 : r < b[2] ? 0 : r < b[3] ? -1 : -2);

function netDebt(a: Accounts) {
  return (a.y('TotalDebt', 0) ?? 0) - (a.y('CashCashEquivalentsAndShortTermInvestments', 0) ?? 0);
}

function fcfOf(a: Accounts) {
  const ocf = a.ttm('OperatingCashFlow');
  if (ocf == null) return null;
  return ocf + (a.ttm('CapitalExpenditure') ?? 0) - (a.ttm('StockBasedCompensation') ?? 0); // capex négatif chez Yahoo
}

/** Drapeaux rouges (sociétés non financières) : ne promettent rien, bloquent l'achat. */
export function redFlags(a: Accounts): string[] {
  const flags: string[] = [];
  const nd = netDebt(a), ebit = a.ttm('EBIT'), ebitda = a.ttm('EBITDA');
  const f = fscore(a, 0);
  if (f && (f.f * 9) / f.n <= 2) flags.push(`F-score effondré (${f.f}/${f.n})`);
  const fcf = fcfOf(a);
  if (ebit != null && ebit <= 0) {
    const cash = a.y('CashCashEquivalentsAndShortTermInvestments', 0);
    if (fcf != null && fcf < 0 && cash != null && cash / -fcf < 1) flags.push('Moins d’un an de trésorerie au rythme de pertes actuel');
  } else if (ebit != null) {
    const ie = Math.abs(a.ttm('InterestExpense') ?? 0);
    if (ie > 0 && ebit / ie < 1.5) flags.push(`Couverture des intérêts faible (${fmtNum(ebit / ie)}×)`);
    if (ebitda != null && ebitda > 0 && nd / ebitda > 5) flags.push(`Dette nette lourde (${fmtNum(nd / ebitda)}× l’EBITDA)`);
    if (ebitda != null && ebitda <= 0 && nd > 0) flags.push('Endetté sans EBITDA positif');
  }
  const ta = a.y('TotalAssets', 0), tl = a.y('TotalLiabilitiesNetMinorityInterest', 0);
  const wc = a.y('WorkingCapital', 0) ?? (a.y('CurrentAssets', 0) ?? NaN) - (a.y('CurrentLiabilities', 0) ?? NaN);
  const re = a.y('RetainedEarnings', 0), eq = a.y('StockholdersEquity', 0), ebitY = a.y('EBIT', 0);
  if (ta && tl && re != null && eq != null && ebitY != null && Number.isFinite(wc) && nd > 0) {
    const z = 6.56 * (wc / ta) + 3.26 * (re / ta) + 6.72 * (ebitY / ta) + 1.05 * (eq / tl);
    if (z < 1.1) flags.push(`Altman Z'' en zone de détresse (${fmtNum(z)})`);
  }
  return flags;
}

function valuation(c: Ctx): Block {
  const { a, price, sector } = c;
  const block: Block = { key: 'V', label: 'Valorisation', points: null, min: -3, max: 3, signals: [] };
  if (sector.reit) return { ...block, note: 'Foncière : non mesurable sans FFO.' };
  if (a.currency && a.currency !== c.d.currency) return { ...block, note: `Comptes en ${a.currency}, cotation en ${c.d.currency} : non comparé.` };
  const shares = a.ttm('DilutedAverageShares'), eps = a.ttm('DilutedEPS'), ebit = a.ttm('EBIT'), rev = a.ttm('TotalRevenue');
  if (!shares) return { ...block, note: 'Comptes indisponibles.' };
  const nd = netDebt(a);
  const [, , , g5, coc] = sector.ref;

  const fairValue = (ref: Bench) => {
    const fv: number[] = [];
    if (sector.financial) {
      if (eps && eps > 0) fv.push(ref[0] * eps);
    } else if (ebit != null && ebit > 0) {
      if (ref[1]) fv.push((ref[1] * ebit - nd) / shares);
      if (eps && eps > 0) fv.push(ref[0] * eps);
    } else if (rev && ref[2]) fv.push((ref[2] * rev - nd) / shares);
    const ok = fv.filter((x) => x > 0);
    return ok.length ? mean(ok) : null;
  };
  // Incertitude (calibrage) : fixe la largeur des bandes, comme Morningstar.
  const r0 = a.y('TotalRevenue', 0), r1 = a.y('TotalRevenue', 1);
  const revGrowth = r0 && r1 ? r0 / r1 - 1 : null;
  const alwaysProfitable = a.years >= 4 && [0, 1, 2, 3].every((i) => (a.y('NetIncome', i) ?? -1) > 0);
  const revNeverDown = [0, 1, 2].every((i) => (a.y('TotalRevenue', i) ?? 0) >= (a.y('TotalRevenue', i + 1) ?? Infinity));
  const unc: keyof typeof BANDS = ebit != null && ebit <= 0 && !sector.financial ? 'très élevée'
    : revGrowth != null && revGrowth > 0.2 ? 'élevée'
    : alwaysProfitable && revNeverDown && nd < 0 ? 'faible' : 'moyenne';

  const fv = fairValue(sector.ref);
  if (fv == null) return { ...block, note: 'Pas de bénéfice ni de chiffre d’affaires exploitable.' };
  let ratio = price / fv;
  const mcap = price * shares;
  if (mcap > 500e9) { // méga-cap : son secteur, c'est en partie elle-même (calibrage : 500 G)
    const fvm = fairValue(sector.market);
    if (fvm) ratio = (ratio + price / fvm) / 2;
  }
  let v1 = bandPoints(ratio, BANDS[unc]);
  if (unc === 'très élevée') v1 = Math.min(v1, 0);
  block.signals.push({ label: `Cours / valeur juste du secteur (incertitude ${unc})`, value: fmtNum(ratio, 2), points: v1 });

  let v2 = 0;
  const fcf = fcfOf(a);
  const g = fcf != null && coc && !sector.financial ? impliedGrowth(fcf, mcap + nd, coc) : null;
  if (g != null && g5 != null) {
    const ref = g5 / 2;
    v2 = g <= ref - 0.05 ? 1 : g >= ref + 0.05 ? -1 : 0;
    block.signals.push({ label: `Croissance que suppose le cours (repère ${fmtPct(ref)}/an)`, value: `${fmtPct(g)}/an`, points: v2 });
  } else block.signals.push({ label: 'DCF inversé', value: 'non mesurable', points: null });

  let v = clamp(v1 + v2, -3, 3);
  // Règle de 40 (logiciels) : tolère un multiple plus élevé, n'incite pas à acheter.
  if (/Software/.test(sector.name) && rev && rev > 50e6 && revGrowth != null && fcf != null) {
    const r40 = revGrowth + fcf / rev;
    block.signals.push({ label: 'Règle de 40 (croissance + marge de FCF)', value: fmtNum(r40 * 100, 0), points: null });
    if (r40 >= 0.4) v = Math.max(v, -1);
  }
  return { ...block, points: v };
}

function quality(c: Ctx): Block {
  const { a, sector } = c;
  const block: Block = { key: 'Q', label: 'Qualité', points: null, min: -3, max: 3, signals: [] };
  if (sector.financial) return { ...block, note: 'Banque ou assureur : ratios industriels non pertinents.' };
  if (a.years < 2) return { ...block, note: 'Moins de deux exercices disponibles.' };
  let q = 0;
  const gp = a.y('GrossProfit', 0), ta = a.y('TotalAssets', 0), sga = a.y('SellingGeneralAndAdministration', 0);
  if (gp != null && ta) {
    if (sga != null) {
      const cop = (gp - sga + (a.y('ChangeInWorkingCapital', 0) ?? 0)) / ta;
      const p = cop >= 0.15 ? 1 : cop < 0.05 ? -1 : 0;
      block.signals.push({ label: 'Rentabilité de trésorerie / actif', value: fmtPct(cop), points: p });
      q += p;
    } else {
      const gpa = gp / ta, p = gpa >= 0.4 ? 1 : gpa < 0.2 ? -1 : 0;
      block.signals.push({ label: 'Marge brute / actif', value: fmtPct(gpa), points: p });
      q += p;
    }
  }
  // Semi-conducteurs : le cycle fait tout basculer d'un coup, on moyenne deux exercices.
  const fs = [fscore(a, 0), /Semiconductor/.test(sector.name) ? fscore(a, 1) : null].filter((x): x is { f: number; n: number } => !!x);
  if (fs.length) {
    const f = Math.round(mean(fs.map((x) => (x.f * 9) / x.n)));
    const p = f >= 7 ? 1 : f <= 3 ? -1 : 0;
    block.signals.push({ label: 'F-score de Piotroski', value: `${f}/9`, points: p });
    q += p;
  }
  const sh0 = a.y('DilutedAverageShares', 0), sh1 = a.y('DilutedAverageShares', 1), ta1 = a.y('TotalAssets', 1);
  if (sh0 && sh1) {
    const dSh = sh0 / sh1 - 1;
    let p = dSh <= -0.02 ? 1 : dSh > 0.03 ? -1 : 0;
    block.signals.push({ label: 'Évolution du nombre d’actions sur un an', value: fmtPct(dSh, 1), points: p });
    if (ta && ta1 && ta / ta1 - 1 > 0.25) {
      block.signals.push({ label: 'Actif en forte hausse', value: fmtPct(ta / ta1 - 1), points: -1 });
      p -= 1;
    }
    q += clamp(p, -1, 1);
  }
  return block.signals.length ? { ...block, points: clamp(q, -3, 3) } : { ...block, note: 'Comptes incomplets.' };
}

type Momentum = { block: Block; pth: number | null; mad: number | null };
function momentum(d: AnalysisData): Momentum {
  const block: Block = { key: 'M', label: 'Momentum', points: null, min: -3, max: 3, signals: [] };
  const c = d.prices.c;
  if (c.length < 253) return { block: { ...block, note: 'Moins d’un an de cours.' }, pth: null, mad: null };
  const [s, b] = align(d.prices, d.bench.prices);
  let m = 0;
  if (s.length >= 757) {
    const rs = logRets(s), rb = logRets(b), n = rs.length;
    const be = beta(rs.slice(-756), rb.slice(-756));
    const e = rs.slice(n - 252, n - 21).map((r, i) => r - be * rb[n - 252 + i]);
    const res = sum(e) / (std(e) * Math.sqrt(231));
    const p = res >= 1 ? 2 : res >= 0.3 ? 1 : res > -0.3 ? 0 : res > -1 ? -1 : -2;
    block.signals.push({ label: `Momentum 12-1 mois hors effet marché (vs ${d.bench.symbol})`, value: fmtNum(res, 2), points: p });
    m += p;
  } else if (s.length >= 253) {
    const mom = (x: number[]) => x[x.length - 22] / x[x.length - 253] - 1;
    const r = (1 + mom(s)) / (1 + mom(b)) - 1;
    const p = r >= 0.2 ? 2 : r >= 0.05 ? 1 : r > -0.05 ? 0 : r > -0.2 ? -1 : -2;
    block.signals.push({ label: `Performance 12-1 mois vs ${d.bench.symbol}`, value: fmtPct(r), points: p });
    m += p;
  }
  const pth = c[c.length - 1] / Math.max(...c.slice(-252));
  const p2 = pth >= 0.95 ? 1 : pth < 0.8 ? -1 : 0;
  block.signals.push({ label: 'Cours / plus haut 52 semaines', value: fmtPct(pth - 1), points: p2 });
  m += p2;
  const mad = sma(c, 21)! / sma(c, 200)!;
  const p3 = mad >= 1.05 ? 1 : mad <= 0.95 ? -1 : 0;
  block.signals.push({ label: 'Moyenne 21 j / moyenne 200 j', value: fmtPct(mad - 1, 1), points: p3 });
  m += p3;
  return { block: { ...block, points: clamp(m, -3, 3) }, pth, mad };
}

/** État de krach de l'indice (Daniel & Moskowitz) : baisse sur 24 mois et volatilité élevée. */
export function crashState(bench: number[]) {
  if (bench.length < 505) return false;
  const down = bench[bench.length - 1] / bench[bench.length - 505] - 1 < 0;
  const vol = annVol(bench, 63)!;
  const hist: number[] = [];
  for (let end = bench.length - 504; end <= bench.length; end += 5) hist.push(annVol(bench.slice(0, end), 63)!);
  hist.sort((x, y) => x - y);
  return down && (vol > 0.25 || vol > hist[Math.floor(hist.length / 2)]);
}

function risk(d: AnalysisData): Block {
  const block: Block = { key: 'RK', label: 'Risque', points: null, min: -2, max: 0, signals: [] };
  const vol = annVol(d.prices.c, 252);
  if (vol == null) return { ...block, note: 'Moins d’un an de cours.' };
  const pv = vol > 0.65 ? -2 : vol > 0.45 ? -1 : 0;
  block.signals.push({ label: 'Volatilité sur un an', value: `${fmtNum(vol * 100, 0)} %`, points: pv });
  let pb = 0;
  const [s, b] = align(d.prices, d.bench.prices);
  if (s.length >= 504) {
    const r3 = (x: number[]) => x.slice(3).map((v, i) => Math.log(v / x[i]));
    const be = 0.6 * corr(r3(s), r3(b)) * (annVol(s, 252)! / annVol(b, 252)!) + 0.4;
    pb = be > 1.5 ? -1 : 0;
    block.signals.push({ label: `Bêta vs ${d.bench.symbol}`, value: fmtNum(be, 2), points: pb });
  }
  return { ...block, points: Math.min(pv, pb) };
}

function expectations(d: AnalysisData, price: number, notes: string[]): Block {
  const block: Block = { key: 'A', label: 'Attentes', points: null, min: -2, max: 2, signals: [] };
  const s = d.summary;
  if (!s) return { ...block, note: 'Attentes non évaluées (données analystes indisponibles).' };
  let a = 0;
  // Révisions du BPA attendu (exercice en cours et suivant).
  const trends: Json[] = (s.earningsTrend?.trend ?? []).filter((x: Json) => (x.period === '0y' || x.period === '+1y')
    && (x.earningsEstimate?.numberOfAnalysts?.raw ?? 0) >= 3);
  const chg = (x: Json, ago: string) => {
    const cur = x.epsTrend?.current?.raw, old = x.epsTrend?.[ago]?.raw;
    if (cur == null || old == null) return null;
    const small = Math.abs(old) < 0.01 * price; // BPA minuscule : variation rapportée au cours
    return { v: (cur - old) / (small ? price : Math.abs(old)), k: small ? 0.05 : 1 };
  };
  const m90 = trends.map((x) => chg(x, '90daysAgo')).filter((x): x is { v: number; k: number } => !!x);
  const m30 = trends.map((x) => chg(x, '30daysAgo')).filter((x): x is { v: number; k: number } => !!x);
  if (m90.length) {
    const k = Math.min(...m90.map((x) => x.k));
    const M = mean(m90.map((x) => x.v)), M30 = m30.length ? mean(m30.map((x) => x.v)) : 0;
    const up = sum(trends.map((x) => x.epsRevisions?.upLast30days?.raw ?? 0));
    const down = sum(trends.map((x) => x.epsRevisions?.downLast30days?.raw ?? 0));
    let p: number;
    if (up + down >= 3) {
      const B = (up - down) / (up + down);
      p = M >= 0.03 * k && B >= 0.3 && M30 >= 0 ? 2 : M <= -0.04 * k && B <= -0.3 && M30 <= 0 ? -2
        : M >= 0.01 * k && B >= 0 ? 1 : M <= -0.01 * k && B <= 0 ? -1 : 0;
    } else p = M >= 0.05 * k ? 2 : M >= 0.02 * k ? 1 : M <= -0.05 * k ? -2 : M <= -0.02 * k ? -1 : 0;
    block.signals.push({ label: `Révisions du BPA attendu sur 90 j (${up} ↑ / ${down} ↓ sur 30 j)`, value: fmtPct(M, 1), points: p });
    a += p;
  }
  // Changement de recommandation sur 3 mois (échelle 1 = achat fort … 5 = vente forte).
  const rec = (period: string) => {
    const r = (s.recommendationTrend?.trend ?? []).find((x: Json) => x.period === period);
    if (!r) return null;
    const n = r.strongBuy + r.buy + r.hold + r.sell + r.strongSell;
    return n >= 5 ? (r.strongBuy + 2 * r.buy + 3 * r.hold + 4 * r.sell + 5 * r.strongSell) / n : null;
  };
  const rNow = rec('0m'), rBefore = rec('-3m');
  const hist: Json[] = s.upgradeDowngradeHistory?.history ?? [];
  const since = Date.now() / 1000 - 90 * 86400;
  const net = sum(hist.filter((h) => h.epochGradeDate >= since).map((h) => (h.action === 'up' ? 1 : h.action === 'down' ? -1 : 0)));
  if (rNow != null && rBefore != null) {
    const dlt = rNow - rBefore;
    const p = dlt <= -0.2 ? 1 : dlt >= 0.35 && net <= -2 ? -2 : dlt >= 0.2 || net <= -2 ? -1 : 0;
    block.signals.push({ label: `Recommandations : ${fmtNum(rBefore, 2)} → ${fmtNum(rNow, 2)} sur 3 mois (1 = achat)`, value: `${net >= 0 ? '+' : ''}${net} relèvements nets`, points: p });
    a += p;
  }
  // Ventes à découvert et initiés : données américaines seulement.
  const ks = s.defaultKeyStatistics;
  if (d.currency === 'USD' && ks?.sharesShort?.raw && ks?.floatShares?.raw) {
    const si = ks.sharesShort.raw / ks.floatShares.raw, days = ks.shortRatio?.raw ?? 0, inst = ks.heldPercentInstitutions?.raw ?? 1;
    let p = si >= 0.1 || days >= 8 ? -2 : si >= 0.05 || days >= 5 ? -1 : 0;
    if (si >= 0.05 && inst < 0.3) p -= 1;
    block.signals.push({ label: `Vente à découvert (${fmtNum(days)} j pour couvrir)`, value: `${fmtNum(si * 100)} % du flottant`, points: p });
    a += p;
  }
  if (d.currency === 'USD' && s.insiderTransactions?.transactions) {
    const since6m = Date.now() / 1000 - 182 * 86400;
    const buys = (s.insiderTransactions.transactions as Json[]).filter((x) => (x.startDate?.raw ?? 0) >= since6m
      && /purchase/i.test(x.transactionText ?? '') && !/sale/i.test(x.transactionText ?? ''));
    const big = buys.some((x) => (x.value?.raw ?? 0) >= 100_000 && /officer|chief|president|director/i.test(x.filerRelation ?? ''));
    const p = big || new Set(buys.map((x) => x.filerName)).size >= 2 ? 1 : 0;
    block.signals.push({ label: 'Achats d’initiés en bourse sur 6 mois', value: String(buys.length), points: p });
    a += p;
  }
  // Résultats imminents : la note d'attentes ne bouge pas. shortcut: pas d'historique stocké, on la met à 0.
  const next = s.calendarEvents?.earnings?.earningsDate?.[0]?.raw;
  if (next != null) {
    const days = (next - Date.now() / 1000) / 86400;
    if (days > -7 && days <= 10) {
      notes.push('Résultats publiés dans moins de 10 jours (ou à l’instant) : attentes neutralisées.');
      return { ...block, points: 0 };
    }
  }
  return block.signals.length ? { ...block, points: clamp(a, -2, 2) } : { ...block, note: 'Pas assez d’analystes.' };
}

// ---------- Assemblage ----------
// Plafond de concentration d'une ligne : règle 5/10/40 des OPCVM (directive 2009/65/CE, art. 52), réglage modifiable.
export const CAP_WEIGHT = 0.1;
const CAP_ETF = 0.2; // un ETF diversifié peut concentrer plus qu'une action isolée
const CAP_LEVERAGED = 0.1;
// Poids visé selon le verdict (calibrage). Un verdict neutre ne vise rien : on conserve la ligne telle quelle.
const BASE_TARGET: Record<Verdict, number | null> = { 2: 0.08, 1: 0.05, 0: null, [-1]: 0, [-2]: 0 };
const BASE_TARGET_ETF: Record<Verdict, number | null> = { 2: 0.1, 1: 0.1, 0: null, [-1]: 0, [-2]: 0 };
// Dimensionnement ajusté du risque : poids ∝ 1/σ (σ de référence 20 %/an, borné ×0,5 à ×1,5).
const SIGMA_REF = 0.2;

/** Poids visé dans la poche actions pour un verdict, ajusté de la volatilité et plafonné. */
export function targetWeight(v: Verdict, vol: number | null, opts: { flags?: number; cap?: number; base?: Record<Verdict, number | null> } = {}): number | null {
  const base = (opts.base ?? BASE_TARGET)[v];
  if (base == null) return null;
  const cap = opts.cap ?? CAP_WEIGHT;
  let t = base;
  if (vol != null && vol > 0) t *= clamp(SIGMA_REF / vol, 0.5, 1.5);
  t = Math.min(t, cap);
  const flags = opts.flags ?? 0;
  if (flags >= 2) return 0;
  if (flags === 1) t = Math.min(t, Math.min(cap, 0.05));
  return t;
}

export type ActionOpts = { vol?: number | null; flags?: number; cap?: number; openAt?: Verdict; base?: Record<Verdict, number | null> };
/**
 * Action selon le verdict, la détention et le poids de la ligne. Au lieu d'un tableau à seuils fixes (5 %/10 %),
 * on compare le poids actuel au poids visé (targetWeight) : on agit seulement au-delà d'une zone morte, pour ne
 * pas acheter/vendre en boucle à coups de frais. Ouvrir une ligne demande un verdict plus fort (openAt) que
 * renforcer une ligne existante, ce qui limite la rotation.
 */
export function actionFor(v: Verdict, h: Holding, opts: ActionOpts = {}): Action {
  const cap = opts.cap ?? (h.leveraged ? CAP_LEVERAGED : CAP_WEIGHT);
  if (h.leveraged) {
    // Par choix de conception, l'app ne propose jamais d'ouvrir une position à levier.
    if (!h.held) return 'Aucune action';
    if (v === -2) return 'Vendre';
    if (v === -1) return 'Alléger';
    const w = h.weight ?? 0;
    if (w > cap * 1.5) return 'Alléger'; // ramenée à sa cible dès qu'elle la dépasse de 50 %
    if (v === 1 && w < 0.08) return 'Renforcer';
    return 'Garder';
  }
  const openAt = opts.openAt ?? 2;
  if (!h.held) {
    if (v >= openAt) return 'Acheter';
    if (v > 0) return 'À surveiller';
    if (v === 0) return 'Aucune action';
    return 'Éviter';
  }
  if (v === -2) return 'Vendre';
  const w = h.weight;
  if (w != null && w > cap) return 'Alléger'; // concentration, quel que soit le verdict
  const target = targetWeight(v, opts.vol ?? null, { flags: opts.flags ?? 0, cap, base: opts.base });
  if (target == null) return 'Garder'; // neutre : on conserve
  if (w == null) return v > 0 ? 'Renforcer' : 'Alléger';
  if (v < 0) return w > target ? 'Alléger' : 'Garder';
  const dz = Math.max(0.01, 0.15 * target); // zone morte anti aller-retour
  if (w < target - dz) return 'Renforcer';
  if (w > target + dz) return 'Alléger';
  return 'Garder';
}

const fmtPts = (n: number | null) => (n == null ? '—' : n > 0 ? `+${n}` : String(n));

/** « Pourquoi » : le signal dominant (pilier le plus fort/faible), les drapeaux et la cible visée. */
export function whyFor(action: Action, v: Verdict, score: number | null, blocks: Block[], flags: string[], caps: string[], target: number | null, w: number | null): string {
  const scored = blocks.filter((b) => b.points != null);
  const worst = scored.length ? scored.reduce((a, b) => (b.points! < a.points! ? b : a)) : null;
  const best = scored.length ? scored.reduce((a, b) => (b.points! > a.points! ? b : a)) : null;
  const vTxt = `verdict ${VERDICT_LABEL[v].toLowerCase()}${score != null ? ` (score ${score > 0 ? '+' : ''}${score})` : ''}`;
  const tgt = target != null ? `cible ${Math.round(target * 100)} % de la poche` : null;
  const wTxt = w != null ? `ligne à ${Math.round(w * 100)} %` : null;
  const parts: (string | null)[] = [vTxt];
  if (flags.length) parts.push(`${flags.length} drapeau${flags.length > 1 ? 'x rouges' : ' rouge'}`);
  if (caps.length) parts.push(caps[0]);
  switch (action) {
    case 'Acheter':
      return [...parts, best ? `${best.label.toLowerCase()} ${fmtPts(best.points)}` : null, tgt].filter(Boolean).join(' · ') + '.';
    case 'Renforcer':
      return [...parts, wTxt, tgt, best ? `${best.label.toLowerCase()} ${fmtPts(best.points)}` : null].filter(Boolean).join(' · ') + '.';
    case 'Garder':
      return (wTxt && tgt ? `${wTxt}, proche de la ${tgt}` : `${vTxt} : on conserve la ligne telle quelle`).trim() + '.';
    case 'Alléger':
      if (w != null && w > CAP_WEIGHT && target != null && w > target) return `${wTxt} : au-dessus du plafond de ${Math.round(CAP_WEIGHT * 100)} %${tgt ? `, ${tgt}` : ''}.`;
      return [...parts, worst ? `${worst.label.toLowerCase()} ${fmtPts(worst.points)}` : null, tgt].filter(Boolean).join(' · ') + '.';
    case 'Vendre':
      return [...parts, worst ? `${worst.label.toLowerCase()} ${fmtPts(worst.points)}` : null].filter(Boolean).join(' · ') + '.';
    default:
      return [...parts, action === 'Éviter' && worst ? `${worst.label.toLowerCase()} ${fmtPts(worst.points)}` : null].filter(Boolean).join(' · ') + '.';
  }
}

/** Plan chiffré : delta en € = (cible − poids actuel) × valeur de la poche actions. */
export function planFor(action: Action, v: Verdict, score: number | null, blocks: Block[], flags: string[], caps: string[], h: Holding, target: number | null): Plan {
  const pocket = h.pocket ?? null;
  const w = h.weight ?? null;
  let delta: number | null = null;
  if (pocket != null && pocket > 0) {
    if (action === 'Vendre') delta = -(h.value ?? (w != null ? w * pocket : 0));
    else if (!h.held) delta = target != null ? target * pocket : null; // ouverture de ligne : la cible en €
    else if (target != null && w != null) delta = (target - w) * pocket;
  }
  return { target, delta, why: whyFor(action, v, score, blocks, flags, caps, target, w) };
}

export function verdictOf(score: number): Verdict {
  return score >= 6 ? 2 : score >= 3 ? 1 : score >= -2 ? 0 : score >= -5 ? -1 : -2;
}

function analyseStock(d: AnalysisData, h: Holding): Analysis {
  const notes: string[] = [], caps: string[] = [];
  const price = d.prices.c[d.prices.c.length - 1];
  const sector = sectorOf(d.symbol, d.currency, d.summary?.assetProfile);
  const a = accounts(d.ts);
  const flags = !sector.financial && !sector.reit && a.years >= 2 ? redFlags(a) : [];
  const ctx: Ctx = { d, a, price, sector, flags, notes };

  const V = valuation(ctx), Q = quality(ctx), mo = momentum(d), M = mo.block, RK = risk(d), A = expectations(d, price, notes);
  if (flags.length && V.points != null && V.points > 0) { V.points = 0; V.note = 'Ramenée à 0 : drapeau rouge (incertitude extrême).'; }
  if (M.points != null && crashState(d.bench.prices.c)) {
    M.points = M.points < 0 ? Math.max(M.points, -1) : Math.floor(M.points / 2);
    notes.push(`Marché en état de krach (${d.bench.symbol}) : momentum adouci.`);
  }
  const known = [V.points, Q.points, M.points].filter((x): x is number => x != null);
  const blocks = [V, Q, M, A, RK];
  if (!d.summary && d.summaryError) notes.push('Données analystes indisponibles (Yahoo) : attentes à 0.');
  if (known.length < 2) {
    const action = actionFor(0, h);
    return { grid: 'stock', score: null, verdict: 0, action, plan: planFor(action, 0, null, blocks, flags, [], h, null), blocks, flags, caps,
      notes: [...notes, 'Données insuffisantes : neutre par défaut.'], sector: sector.name };
  }
  const core = known.length === 3 ? sum(known) : Math.trunc(sum(known) * 1.5);
  if (known.length === 2) notes.push('2/3 piliers évalués : verdicts extrêmes exclus.');
  const score = core + (A.points ?? 0) + (RK.points ?? 0);

  let v = verdictOf(score);
  if (v === 2 && known.filter((x) => x >= 1).length < 2) v = 1;
  if (v === -2 && !(known.filter((x) => x <= -1).length >= 2 && ((V.points ?? 0) <= -1 || (Q.points ?? 0) <= -1))) v = -1;
  if (known.length === 2) v = clamp(v, -1, 1) as Verdict;

  let cap: Verdict = 2;
  const capTo = (c: Verdict, why: string) => { if (v > c) caps.push(why); cap = Math.min(cap, c) as Verdict; };
  if ((M.points ?? 0) <= -2 || (A.points ?? 0) <= -2 || (mo.pth != null && mo.mad != null && mo.pth < 0.7 && mo.mad < 1)) {
    capTo(0, 'Tendance ou attentes dégradées : pas d’achat d’un titre en chute.');
  }
  if (V.points === -3 || Q.points === -3) capTo(0, 'Un pilier fondamental au plus bas.');
  if (flags.length === 1) capTo(0, 'Un drapeau rouge.');
  if (flags.length >= 2) capTo(-1, 'Plusieurs drapeaux rouges.');
  v = Math.min(v, cap) as Verdict;
  const vol = annVol(d.prices.c, 252);
  const target = targetWeight(v, vol, { flags: flags.length });
  const action = actionFor(v, h, { vol, flags: flags.length });
  return { grid: 'stock', score, verdict: v, action, plan: planFor(action, v, score, blocks, flags, caps, h, target),
    blocks, flags, caps, notes, sector: sector.name };
}

// shortcut: taux court fixe par devise (fin 2026), à mettre à jour si les taux bougent beaucoup.
const SHORT_RATE: Record<string, number> = { EUR: 0.02, USD: 0.039 };

function analyseEtf(d: AnalysisData, h: Holding): Analysis {
  const c = d.prices.c;
  const block: Block = { key: 'T', label: 'Tendance', points: null, min: -2, max: 2, signals: [] };
  const RK = risk(d);
  if (c.length < 253) {
    const action: Action = h.held ? 'Garder' : 'Aucune action';
    return { grid: 'etf', score: null, verdict: 0, action, plan: planFor(action, 0, null, [block, RK], [], [], h, null),
      blocks: [{ ...block, note: 'Moins d’un an de cours.' }, RK], flags: [], caps: [], notes: [], sector: null };
  }
  const tr = c[c.length - 1] / sma(c, 200)! - 1;
  const p1 = tr > 0.02 ? 1 : tr < -0.02 ? -1 : 0;
  block.signals.push({ label: 'Cours / moyenne 200 jours', value: fmtPct(tr, 1), points: p1 });
  const r12 = c[c.length - 1] / c[c.length - 253] - 1 - (SHORT_RATE[d.currency] ?? 0.03);
  const p2 = r12 > 0 ? 1 : -1;
  block.signals.push({ label: 'Performance 12 mois au-delà du taux court', value: fmtPct(r12), points: p2 });
  let m = p1 + p2;
  // Momentum relatif 12-1 mois contre l'indice mondial : un ETF sectoriel/pays qui sous-performe le monde est pénalisé.
  const [s, b] = align(d.prices, d.bench.prices);
  if (s.length >= 274) {
    const mom = (x: number[]) => x[x.length - 22] / x[x.length - 253] - 1;
    const rr = (1 + mom(s)) / (1 + mom(b)) - 1;
    const p3 = rr >= 0.05 ? 1 : rr <= -0.05 ? -1 : 0;
    block.signals.push({ label: `Momentum 12-1 mois vs ${d.bench.symbol}`, value: fmtPct(rr), points: p3 });
    m += p3;
  }
  block.points = clamp(m, -2, 2);
  const score = block.points + (RK.points ?? 0);
  const v: Verdict = score >= 2 ? 1 : score <= -2 ? -1 : 0;
  const vol = annVol(c, 252);
  const target = targetWeight(v, vol, { cap: CAP_ETF, base: BASE_TARGET_ETF });
  const action = actionFor(v, h, { vol, cap: CAP_ETF, openAt: 1, base: BASE_TARGET_ETF });
  return { grid: 'etf', score, verdict: v, action, plan: planFor(action, v, score, [block, RK], [], [], h, target),
    blocks: [block, RK], flags: [], caps: [],
    notes: ['ETF ou fonds : noté sur la tendance et le risque seulement, jamais « Vendre » automatique.'], sector: null };
}

/** ETF à levier quotidien : noté sur son indice (sa propre moyenne mobile intègre déjà l'érosion). */
function analyseLeveraged(d: AnalysisData, h: Holding): Analysis {
  const u = d.underlying;
  if (!u || u.prices.c.length < 253) {
    const etf = analyseEtf(d, h);
    return { ...etf, notes: [...etf.notes, 'Indice sous-jacent inconnu : noté comme un ETF ordinaire.'] };
  }
  const block: Block = { key: 'T', label: `Indice sous-jacent (${u.symbol})`, points: null, min: -2, max: 2, signals: [] };
  const c = u.prices.c;
  const tr = c[c.length - 1] / sma(c, 200)! - 1, sig = annVol(c, 63)!, sig1y = annVol(c, 252)!;
  block.signals.push({ label: 'Indice / moyenne 200 jours', value: fmtPct(tr, 1), points: null });
  block.signals.push({ label: 'Volatilité de l’indice sur 3 mois', value: `${fmtNum(sig * 100, 0)} %`, points: null });
  block.signals.push({ label: 'Érosion du levier ×2 estimée (σ² sur un an, hors frais)', value: `${fmtPct(-(sig1y ** 2), 1)}/an`, points: null });
  const v: Verdict = tr < -0.02 && sig > 0.35 ? -2 : tr < -0.02 || sig > 0.3 ? -1 : tr > 0.02 && sig < 0.25 ? 1 : 0;
  const base: Record<Verdict, number | null> = { 2: 0.08, 1: 0.08, 0: null, [-1]: 0, [-2]: 0 };
  const target = targetWeight(v, null, { cap: CAP_LEVERAGED, base });
  const action = actionFor(v, h, { cap: CAP_LEVERAGED, base });
  return { grid: 'leveraged', score: null, verdict: v, action, plan: planFor(action, v, null, [block], [], [], h, target),
    blocks: [block], flags: [], caps: [],
    notes: ['Levier quotidien : perd environ σ² par an en marché heurté. L’app ne propose jamais d’ouvrir une position à levier.'],
    sector: null };
}

export function analyse(d: AnalysisData, h: Holding): Analysis {
  if (h.leveraged) return analyseLeveraged(d, h);
  return d.type === 'EQUITY' ? analyseStock(d, h) : analyseEtf(d, h);
}

export type PerfRow = { label: string; mine: number; index: number };
const PERIODS: [string, number][] = [['1 mois', 21], ['6 mois', 126], ['1 an', 252], ['3 ans', 756], ['5 ans', 1250]];
/**
 * Performance du titre et de l'indice sur les mêmes séances (cours ajustés des dividendes) :
 * « si la même somme avait été dans le S&P 500 » sur chaque période. Périodes trop longues omises.
 */
export function perfVsIndex(prices: Prices, index: Prices): PerfRow[] {
  const [s, b] = align(prices, index);
  return PERIODS.filter(([, n]) => s.length > n).map(([label, n]) => ({
    label,
    mine: s[s.length - 1] / s[s.length - 1 - n] - 1,
    index: b[b.length - 1] / b[b.length - 1 - n] - 1,
  }));
}

/** Indice d'un ETF à levier d'après son nom (shortcut: pas de marquage manuel, on devine par le nom). */
export function leveragedUnderlying(name: string): { leveraged: boolean; underlying: string | null } {
  if (!/(leverag|levier|\b2x\b|\bx2\b)/i.test(name)) return { leveraged: false, underlying: null };
  const underlying = /nasdaq/i.test(name) ? '^NDX' : /s&p ?500/i.test(name) ? '^GSPC' : /msci world/i.test(name) ? 'URTH' : null;
  return { leveraged: true, underlying };
}
