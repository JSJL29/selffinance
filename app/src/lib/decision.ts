// Que faire d'une ligne, sachant la note du titre et ce qu'on détient (module pur, testé dans tests/decision.test.ts).
// Une seule règle : chaque note donne une fourchette de taille. Sous la fourchette on renforce, au-dessus on allège,
// dedans on ne touche à rien. Action, montant et raison sortent du même calcul : ils ne peuvent pas se contredire.
// Réglages expliqués dans reports/Règles de notation des actions.md ; le PRU et l'impôt n'entrent jamais ici.
import type { Analysis } from './analysis';

export type Action = 'Acheter' | 'Renforcer' | 'Garder' | 'Alléger' | 'Vendre' | 'À surveiller' | 'Éviter' | 'Aucune action';
/** Ce que la décision retient de la note. */
export type Rating = Pick<Analysis, 'grid' | 'verdict' | 'vol' | 'core' | 'flags' | 'caps'>;
/** value : valeur de la ligne en € (null : cours manquant) ; base : titres notés (assurance-vie comprise) et liquidités de leurs comptes, en €. */
export type Holding = { held: boolean; value: number | null; base: number };
/** Fourchette de taille, en part de la base (max = 1 : pas de plafond). */
export type Band = { min: number; max: number };
export type Decision = {
  action: Action;
  band: Band;
  /** Part de la ligne dans la base ; null si inconnue. */
  weight: number | null;
  /** À acheter (+) ou à vendre (−), en €. 0 quand il n'y a rien à faire. */
  delta: number;
  why: string;
};

// Tailles de ligne, en part de la base. Les plafonds s'inspirent de la règle 5/10/40 des OPCVM (directive 2009/65/CE,
// art. 52) ; tout est réglable, rien n'est prouvé. `vol` : volatilité pour laquelle la taille visée vaut `normal`.
const STOCK = { strong: 0.08, normal: 0.05, weak: 0.03, flagged: 0.05, cap: 0.1, vol: 0.35, tiny: 0.01 };
const ETF = { normal: 0.1, weak: 0.05, cap: 0.2, vol: 0.2 };
const LEVERAGED = { normal: 0.08, weak: 0.04, cap: 0.12 };
/** En dessous, en €, les frais de courtage mangent l'intérêt de l'ordre. */
export const MIN_ORDER = 100;

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
/** « 4,6 % », « 12 % », « 5 % ». */
export const share = (x: number) => `${(x * 100).toFixed(x < 0.0995 ? 1 : 0).replace('.', ',').replace(/,0$/, '')} %`;

/** Fourchette de taille pour une note. La taille visée est inversement proportionnelle à la volatilité du titre. */
export function bandFor({ grid, verdict: v, vol, core, flags }: Rating): Band {
  if (grid === 'leveraged') return { min: v > 0 ? LEVERAGED.normal : 0, max: v === -2 ? 0 : v < 0 ? LEVERAGED.weak : LEVERAGED.cap };
  if (grid === 'etf') {
    const size = core || !vol ? 1 : clamp(ETF.vol / vol, 0.5, 1);
    return { min: v > 0 ? ETF.normal * size : 0, max: core ? 1 : v < 0 ? ETF.weak : ETF.cap };
  }
  const size = vol ? clamp(STOCK.vol / vol, 0.5, 1.5) : 1;
  const max = v === -2 ? 0 : v < 0 ? STOCK.weak : flags.length ? STOCK.flagged : STOCK.cap;
  return { min: Math.min(max, v === 2 ? STOCK.strong * size : v === 1 ? STOCK.normal * size : 0), max };
}

/** Marge autour d'une borne avant d'agir : au moins un point de poche, contre les allers-retours. */
const slack = (x: number) => Math.max(0.01, 0.1 * x);

export function decide(a: Rating, h: Holding): Decision {
  const { grid, verdict: v, core, flags, caps } = a, band = bandFor(a);
  const w = h.value != null && h.base > 0 ? h.value / h.base : null;
  const say = (action: Action, why: string, delta = 0): Decision => ({ action, band, weight: w, delta, why });

  if (!h.held) {
    if (grid === 'leveraged') return say('Aucune action', 'L’app ne propose jamais d’ouvrir une position à levier.');
    // Ouvrir une ligne demande une meilleure note que la garder : moins d'allers-retours.
    if (v >= (grid === 'etf' ? 1 : 2)) {
      return say('Acheter', `Assez bien noté pour ouvrir une ligne, jusqu’à ${share(band.min)} de tes titres et liquidités.`, band.min * h.base);
    }
    if (v > 0) return say('À surveiller', 'Bien noté, mais pas assez pour ouvrir une nouvelle ligne.');
    return v < 0 ? say('Éviter', 'Mal noté : passe ton chemin.') : say('Aucune action', caps[0] ?? 'Rien qui justifie d’ouvrir une ligne.');
  }

  if (w == null) return say('Garder', 'Cours manquant : sans connaître le poids de la ligne, impossible de dire s’il faut bouger.');

  const move = (action: Action, to: number, why: string) => {
    const delta = (to - w) * h.base;
    return Math.abs(delta) < MIN_ORDER ? say('Garder', `Moins de ${MIN_ORDER} € à bouger : les frais de courtage mangeraient l’intérêt de l’ordre.`)
      : say(action, why, delta);
  };
  if (v === -2) {
    return move('Vendre', 0, grid === 'leveraged' ? 'Un levier perd sur tous les tableaux dans ce marché : mieux vaut sortir.'
      : 'Presque tout est au rouge : plus rien ne justifie de garder la ligne.');
  }
  if (w < band.min - slack(band.min)) {
    // Faire grossir une ligne minuscule revient à en ouvrir une : il faut la même note.
    if (grid === 'stock' && v < 2 && w < STOCK.tiny) return say('Garder', `Bien noté, mais pas assez pour faire une vraie ligne à partir de ${share(w)}.`);
    return move('Renforcer', band.min, `Bien noté, et la ligne ne pèse que ${share(w)} : elle peut monter à ${share(band.min)}.`);
  }
  if (w > band.max + slack(band.max)) {
    // Un levier dérive vite : on le ramène à sa taille normale plutôt qu'au plafond.
    const to = grid === 'leveraged' && v >= 0 ? LEVERAGED.normal : band.max;
    const trim = `Ramène la ligne à ${share(to)}.`;
    if (grid === 'leveraged') return move('Alléger', to, `${share(w)} sur un produit à levier, c’est trop${v < 0 ? ' dans ce marché' : ''}. ${trim}`);
    if (v < 0) return move('Alléger', to, `Mal noté, et la ligne pèse ${share(w)} : ramène-la à ${share(to)}.`);
    if (flags.length) return move('Alléger', to, `${share(w)} sur un titre qui porte un drapeau rouge, c’est trop. ${trim}`);
    return move('Alléger', to, `${share(w)} sur un seul ${grid === 'etf' ? 'thème' : 'titre'} : une mauvaise surprise coûterait trop cher. ${trim}`);
  }
  return say('Garder',
    v > 0 ? `Bien noté, et la ligne a déjà sa taille : laisse-la courir${band.max < 1 ? ` jusqu’à ${share(band.max)}` : ''}.`
      : v === 0 ? caps[0] ?? 'Pas d’avantage net, ni pour acheter ni pour vendre.'
        : core ? 'Mauvaise passe : attends avant de renforcer, mais un fonds diversifié ne se vend pas pour ça.'
          : `Mal noté : ne renforce pas. À ${share(w)}, la ligne est assez petite pour attendre.`);
}
