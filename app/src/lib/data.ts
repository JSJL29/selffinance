import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useFocusEffect, useIsFocused } from 'expo-router';
import * as Linking from 'expo-linking';
import { AppState, Platform } from 'react-native';
import type { CustomRow } from './categories';
import { supabase } from './supabase';
import { makeLogoLookup } from './logos';
import { isoDay } from './format';
import { createCache } from './cache';
import { createStaleStore } from './stale';
import { isNetworkError } from './loader';

export type AccountRow = {
  uid: string;
  bank: string;
  name: string | null;
  iban: string | null;
  currency: string | null;
  hidden: boolean;
  last_sync_at: string | null;
  last_error: string | null;
  balance: number | null;
  balance_at: string | null;
  manual_balance: number | null;
  manual_balance_date: string | null;
  current_balance: number | null;
  balance_source: 'bank' | 'manual' | null;
  balance_eur: number | null;
  consent_until: string | null;
};

export type Tx = {
  id: number;
  account_uid: string;
  booking_date: string;
  amount: number;
  currency: string;
  counterparty: string | null;
  description: string | null;
  status: string | null;
  is_internal: boolean;
  internal_label: string | null;
  bank: string;
  iban: string | null;
  /** null si le taux de change de la devise est inconnu. */
  amount_eur: number | null;
  /** Clé « opérations semblables » calculée par la base ; null si le libellé est trop générique. */
  rule_key?: string | null;
};

/** Un « compte » affiché : Revolut EUR/USD/GBP partagent le même IBAN et sont regroupés. */
export type AccountGroup = {
  key: string;
  bank: string;
  name: string;
  iban: string | null;
  members: AccountRow[];
  balanceEur: number | null;
  lastSyncAt: string | null;
  error: string | null;
  /** Fin du consentement bancaire (le plus proche des comptes du groupe). */
  consentUntil: string | null;
};

/** Nombre de jours avant lequel on propose de reconnecter la banque. */
export const CONSENT_WARN_DAYS = 15;

export function consentDaysLeft(until: string | null): number | null {
  if (!until) return null;
  return Math.floor((new Date(until).getTime() - Date.now()) / 86_400_000);
}

export function groupAccounts(rows: AccountRow[]): AccountGroup[] {
  const map = new Map<string, AccountGroup>();
  for (const r of rows) {
    if (r.hidden) continue;
    const key = r.iban ?? r.uid;
    let g = map.get(key);
    if (!g) {
      g = { key, bank: r.bank, name: r.name ?? 'Compte courant', iban: r.iban, members: [], balanceEur: null, lastSyncAt: null, error: null, consentUntil: null };
      map.set(key, g);
    }
    g.members.push(r);
    if (r.consent_until && (!g.consentUntil || r.consent_until < g.consentUntil)) g.consentUntil = r.consent_until;
    if (r.balance_eur != null) g.balanceEur = (g.balanceEur ?? 0) + Number(r.balance_eur);
    if (r.last_sync_at && (!g.lastSyncAt || r.last_sync_at > g.lastSyncAt)) g.lastSyncAt = r.last_sync_at;
    if (r.last_error) g.error = r.last_error;
  }
  // La devise principale (EUR) en premier, les comptes vides en dernier.
  for (const g of map.values()) {
    g.members.sort((a, b) => (a.currency === 'EUR' ? -1 : b.currency === 'EUR' ? 1 : Number(b.balance_eur ?? 0) - Number(a.balance_eur ?? 0)));
  }
  return [...map.values()].sort((a, b) => a.bank.localeCompare(b.bank, 'fr'));
}

export async function fetchAccounts(): Promise<AccountRow[]> {
  const { data, error } = await supabase.from('account_view').select('*');
  if (error) throw error;
  return (data ?? []).map((r) => ({
    ...r,
    balance: r.balance == null ? null : Number(r.balance),
    current_balance: r.current_balance == null ? null : Number(r.current_balance),
    balance_eur: r.balance_eur == null ? null : Number(r.balance_eur),
    manual_balance: r.manual_balance == null ? null : Number(r.manual_balance),
  })) as AccountRow[];
}

const TX_COLS = 'id, account_uid, booking_date, amount, currency, counterparty, description, status, is_internal, internal_label, bank, iban, amount_eur, rule_key';

const normTx = (r: Record<string, unknown>) => ({ ...r, amount: Number(r.amount), amount_eur: r.amount_eur == null ? null : Number(r.amount_eur) }) as Tx;

export async function fetchAccountTx(uids: string[]): Promise<Tx[]> {
  const { data, error } = await supabase
    .from('transaction_view')
    .select(TX_COLS)
    .in('account_uid', uids)
    .order('booking_date', { ascending: false })
    .order('id', { ascending: true })
    .limit(500);
  if (error) throw error;
  return (data ?? []).map(normTx);
}

export async function fetchMonthTx(month: Date): Promise<Tx[]> {
  const from = new Date(month.getFullYear(), month.getMonth(), 1);
  const to = new Date(month.getFullYear(), month.getMonth() + 1, 1);
  const { data, error } = await supabase
    .from('transaction_view')
    .select(TX_COLS)
    .gte('booking_date', isoDay(from))
    .lt('booking_date', isoDay(to))
    .order('booking_date', { ascending: false })
    .order('id', { ascending: true })
    .limit(1000);
  if (error) throw error;
  return (data ?? []).map(normTx);
}

/** Catégories choisies à la main : empreinte de l'opération (txKey) → clé de catégorie. */
export async function fetchTxCategories(): Promise<[string, string][]> {
  const { data, error } = await supabase.from('tx_categories').select('tx_key, category');
  if (error) throw error;
  return (data ?? []).map((r) => [r.tx_key, r.category]);
}

/** keys : empreinte exacte et règle (choiceKeys). category null : revenir à la catégorie devinée. */
export async function setTxCategory(keys: string[], category: string | null) {
  const updated_at = new Date().toISOString();
  const { error } = category
    ? await supabase.from('tx_categories').upsert(keys.map((tx_key) => ({ tx_key, category, updated_at })))
    : await supabase.from('tx_categories').delete().in('tx_key', keys);
  if (error) throw error;
}

/** Catégories créées et catégories fixes masquées. */
export async function fetchCustomCategories(): Promise<CustomRow[]> {
  const { data, error } = await supabase.from('custom_categories').select('key, label, grp, color, hidden').order('created_at');
  if (error) throw error;
  return (data ?? []) as CustomRow[];
}

export async function addCategory(label: string, grp: string, color: string) {
  const { error } = await supabase.from('custom_categories').insert({ key: `c:${Date.now().toString(36)}`, label: label.trim(), grp, color });
  if (error) throw error;
}

/** Supprime une catégorie créée ; ses opérations repassent en automatique. */
export async function deleteCategory(key: string) {
  const r1 = await supabase.from('tx_categories').delete().eq('category', key);
  if (r1.error) throw r1.error;
  const r2 = await supabase.from('custom_categories').delete().eq('key', key);
  if (r2.error) throw r2.error;
}

/** Masque une catégorie fixe (plus proposée, mots-clés ignorés). */
export async function hideCategory(key: string) {
  const { error } = await supabase.from('custom_categories').upsert({ key, hidden: true });
  if (error) throw error;
}

export async function unhideCategories() {
  const { error } = await supabase.from('custom_categories').delete().eq('hidden', true);
  if (error) throw error;
}

/** Opérations classées « virement interne » à la main : empreinte (txKey) → id du compte manuel, null = entre mes banques. */
export async function fetchTxTransfers(): Promise<[string, string | null][]> {
  const { data, error } = await supabase.from('tx_transfers').select('tx_key, manual_account_id');
  if (error) throw error;
  return (data ?? []).map((r) => [r.tx_key, r.manual_account_id]);
}

/** keys : empreinte exacte et règle (choiceKeys). target undefined : retirer ; null : entre mes banques ; id : vers ce compte manuel. */
export async function setTxTransfer(keys: string[], target: string | null | undefined) {
  const updated_at = new Date().toISOString();
  const { error } = target === undefined
    ? await supabase.from('tx_transfers').delete().in('tx_key', keys)
    : await supabase.from('tx_transfers').upsert(keys.map((tx_key) => ({ tx_key, manual_account_id: target, updated_at })));
  if (error) throw error;
}

export async function setManualBalance(uid: string, amount: number | null) {
  const { error } = await supabase
    .from('accounts')
    .update({ manual_balance: amount, manual_balance_date: amount == null ? null : isoDay(new Date()) })
    .eq('uid', uid);
  if (error) throw error;
}

/** Budget de synchro du jour : 4 accès bancaires (DSP2), automatiques + manuels. */
export type SyncBudget = {
  daily_limit: number;
  used: number;
  auto_left: number;
  manual_left: number;
  next_auto: number | null;
};

export async function fetchSyncBudget(): Promise<SyncBudget> {
  const { data, error } = await supabase.rpc('sync_budget').single();
  if (error) throw error;
  return data as SyncBudget;
}

/** Heures (heure de Paris) des synchros automatiques, 0 à 4 par jour. */
export const MAX_AUTO_SYNCS = 4;

export async function fetchAutoHours(): Promise<number[]> {
  const { data, error } = await supabase.from('sync_settings').select('auto_hours').single();
  if (error) throw error;
  return (data.auto_hours as number[]) ?? [];
}

export async function saveAutoHours(hours: number[]) {
  const clean = [...new Set(hours)].sort((a, b) => a - b).slice(0, MAX_AUTO_SYNCS);
  const { error } = await supabase
    .from('sync_settings')
    .update({ auto_hours: clean, updated_at: new Date().toISOString() })
    .eq('id', true);
  if (error) throw error;
}

/** Lance une synchro des banques maintenant. Renvoie un message d'erreur, ou null si tout est OK. */
export async function syncNow(): Promise<string | null> {
  const { data, error } = await supabase.functions.invoke('sync', { body: {} });
  if (error) return functionError(error);
  if (data && data.ok === false) return 'Certaines banques n\'ont pas pu être synchronisées.';
  return null;
}

// ---------- Connexion des banques (fonction `bank`) ----------

export type Aspsp = { name: string; country: string; logo: string | null; max_days: number };

/** Lit le message d'erreur JSON renvoyé par une fonction Supabase. */
export async function functionError(error: unknown): Promise<string> {
  const res = (error as { context?: Response }).context;
  const body = res ? await res.json().catch(() => null) : null;
  return body?.error ?? (error as Error).message ?? String(error);
}

// Logos officiels des banques : liste Enable Banking chargée une fois, partagée par toutes les pastilles
// (normalisée une seule fois). Échec (hors ligne…) → pastilles à initiales, nouvel essai au plus toutes
// les 2 minutes ; les pastilles déjà affichées se mettent à jour quand la liste arrive.
let logoLookup: ((name: string) => string | null) | null = null;
let logosLoading = false;
let logosFailedAt = 0;
const LOGO_RETRY_MS = 2 * 60_000;
const logoListeners = new Set<() => void>();

function ensureBankLogos() {
  if (logoLookup || logosLoading || Date.now() - logosFailedAt < LOGO_RETRY_MS) return;
  logosLoading = true;
  fetchAspsps('FR').then(
    (list) => {
      logoLookup = makeLogoLookup(list.map((a) => ({ name: a.name, logo: a.logo })));
      logoListeners.forEach((notify) => notify());
    },
    () => { logosFailedAt = Date.now(); },
  ).finally(() => { logosLoading = false; });
}

function subscribeBankLogos(notify: () => void) {
  logoListeners.add(notify);
  ensureBankLogos();
  return () => { logoListeners.delete(notify); };
}

/** Logo officiel de la banque (null tant qu'il n'est pas connu, ou s'il n'existe pas). */
export function useBankLogo(name: string): string | null {
  const lookup = useSyncExternalStore(subscribeBankLogos, () => logoLookup);
  return lookup ? lookup(name) : null;
}

export async function fetchAspsps(country = 'FR'): Promise<Aspsp[]> {
  const { data, error } = await supabase.functions.invoke(`bank/aspsps?country=${country}`, { method: 'GET' });
  if (error) throw new Error(await functionError(error));
  return data.aspsps as Aspsp[];
}

export type ConnectResult =
  | { status: 'ok'; accounts: number; newAccounts: number }
  | { status: 'cancel' }
  | { status: 'error'; message: string };

/**
 * Connecte (ou reconnecte) une banque : ouvre la page de la banque dans le navigateur du téléphone.
 * Le résultat arrive par l'adresse de retour (selffinance://…) si le navigateur rouvre l'app, sinon il est
 * relu sur le serveur dès qu'on revient dans l'app : l'app de la banque (Revolut…) renvoie souvent vers
 * le navigateur, qui ne rouvre pas toujours l'app, et Android ne sait pas refermer un onglet intégré.
 */
export async function connectBank(bank: string, country = 'FR'): Promise<ConnectResult> {
  if (Platform.OS === 'web') {
    return { status: 'error', message: 'La connexion d’une banque se fait depuis l’app sur ton téléphone.' };
  }
  const returnTo = Linking.createURL('bank-connected');
  const { data, error } = await supabase.functions.invoke('bank/start', {
    body: { bank, country, return_to: returnTo },
  });
  if (error) return { status: 'error', message: await functionError(error) };

  const q = await new Promise<Record<string, unknown>>((resolve) => {
    let settled = false;
    const done = (r: Record<string, unknown>) => {
      if (settled) return;
      settled = true;
      urlSub.remove();
      stateSub.remove();
      resolve(r);
    };
    const urlSub = Linking.addEventListener('url', ({ url }) => {
      if (url.startsWith(returnTo)) done(Linking.parse(url).queryParams ?? {});
    });
    // Retour dans l'app : connexion finie (ok / erreur) ou abandonnée (« pending » → annulé).
    const stateSub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void fetchConnectResult(data.state as string).then(done);
    });
    Linking.openURL(data.url as string).catch((e) => done({ status: 'error', message: String(e) }));
  });
  if (q.status === 'ok') {
    return { status: 'ok', accounts: Number(q.accounts ?? 0), newAccounts: Number(q.new ?? 0) };
  }
  if (q.status === 'error') return { status: 'error', message: String(q.message ?? 'Connexion échouée.') };
  return { status: 'cancel' };
}

/** Résultat enregistré par le serveur ; attend quelques secondes s'il est en cours de traitement. */
async function fetchConnectResult(state: string): Promise<Record<string, unknown>> {
  for (let i = 0; i < 8; i++) {
    const { data, error } = await supabase.functions.invoke(`bank/status?state=${state}`, { method: 'GET' });
    if (error) return {};
    const r = (data?.result ?? {}) as Record<string, unknown>;
    if (r.status !== 'processing') return r;
    await new Promise((ok) => setTimeout(ok, 1000));
  }
  return {};
}

/** Libellé principal d'une transaction. */
export function txTitle(t: Tx): string {
  if (t.is_internal && t.internal_label) return t.internal_label;
  return t.counterparty || t.description || 'Opération';
}

export function txSubtitle(t: Tx): string {
  if (t.counterparty && t.description) return t.description;
  return '';
}

/** Regroupe une liste triée par date en sections pour SectionList. */
export function byDay(txs: Tx[]) {
  const sections: { title: string; data: Tx[] }[] = [];
  for (const t of txs) {
    const last = sections[sections.length - 1];
    if (last && last.title === t.booking_date) last.data.push(t);
    else sections.push({ title: t.booking_date, data: [t] });
  }
  return sections;
}

/** Dernières données des écrans de consultation, sur le téléphone (effacées à la déconnexion). */
export const appCache = createCache(localStorage);
/** Chargements qui montrent une copie faute de réseau (pastille « Hors connexion »). */
export const staleStore = createStaleStore();
let nextLoadId = 0;

/**
 * Charge des données, recharge à chaque retour sur l'écran et sur « tirer pour rafraîchir ».
 * `key` (écrans de consultation) : la dernière copie s'affiche aussitôt, puis les données fraîches ; sans réseau,
 * la copie reste affichée (pas d'erreur) et la pastille donne sa date. Une erreur serveur s'affiche toujours.
 */
export function useLoad<T>(fn: () => Promise<T>, deps: unknown[], key?: string) {
  const [initial] = useState(() => (key ? appCache.read<T>(key) : null));
  const [data, setData] = useState<T | null>(initial?.data ?? null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [id] = useState(() => ++nextLoadId);
  const fnRef = useRef(fn);
  const keyRef = useRef(key);
  useLayoutEffect(() => { fnRef.current = fn; keyRef.current = key; });
  // Date des données affichées (copie ou dernier succès) ; null si rien n'est affiché.
  const shownAt = useRef<string | null>(initial?.at ?? null);

  // Seule la dernière requête lancée compte : une réponse lente (ex. mois précédent) n'écrase pas la suivante.
  const lastRequest = useRef(0);
  const load = useCallback(async () => {
    const req = ++lastRequest.current;
    // Clé et génération relevées au départ : la réponse s'écrit sous la clé demandée, et pas après une déconnexion.
    const key = keyRef.current;
    const gen = appCache.generation();
    try {
      const result = await fnRef.current();
      if (req !== lastRequest.current) return;
      setData(result);
      setError(null);
      shownAt.current = new Date().toISOString();
      if (key) appCache.write(key, result, gen);
      staleStore.setStale(id, null);
    } catch (e) {
      if (req !== lastRequest.current) return;
      const message = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e);
      if (shownAt.current && isNetworkError(message)) {
        setError(null); // on garde ce qui est affiché ; la pastille dit de quand ça date
        staleStore.setStale(id, shownAt.current);
      } else {
        setError(message);
        staleStore.setStale(id, null);
      }
    }
  }, [id]);

  // Le premier chargement vient de useFocusEffect ; ici seulement quand les paramètres changent.
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    const cached = keyRef.current ? appCache.read<T>(keyRef.current) : null;
    setData(cached?.data ?? null);
    shownAt.current = cached?.at ?? null;
    staleStore.setStale(id, null);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  // Pastille : seuls les chargements de la page affichée comptent.
  const focused = useIsFocused();
  useEffect(() => {
    staleStore.register(id, load);
    return () => staleStore.remove(id);
  }, [id, load]);
  useEffect(() => { staleStore.setFocused(id, focused); }, [id, focused, load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  return { data, error, refreshing, refresh, reload: load };
}
