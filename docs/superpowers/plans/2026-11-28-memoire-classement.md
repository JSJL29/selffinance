# Mémoire des classements et catégories personnalisées — plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** un classement (virement interne ou catégorie) s'applique aussi aux opérations semblables, passées et futures ; l'utilisateur crée, supprime ou masque des catégories.

**Architecture:** une fonction SQL `tx_rule_key` donne la clé de ressemblance, exposée dans `transaction_view.rule_key`. Les choix sont stockés dans `tx_transfers` / `tx_categories` sous l'empreinte exacte et sous `'r:' || rule_key`. L'exact passe avant la règle. Catégories créées : table `custom_categories`, fusionnées dans un `Catalog` pur côté app.

**Tech Stack:** Postgres (Supabase), Expo / React Native, TypeScript, `node --test`.

**Spec:** `docs/superpowers/specs/2026-11-28-memoire-classement-design.md`

## Global Constraints
- Textes en français. RLS `public.is_app_user()` sur toute nouvelle table ; fonctions `security invoker`.
- Pas d'`UPDATE` sans `WHERE` (pg-safeupdate sur les requêtes de l'API).
- Mots génériques : vir, virement, virements, sepa, prlv, prelevement, cb, carte, de, du, des, vers, a, au, inst, instantane, recu, emis, ref, motif, le, la, les, pour, par, faveur, en, sct, nr, x. Moins de 4 lettres restantes → clé null.
- Avant commit : `cd app && npx tsc --noEmit && npx eslint src tests && npm test`.

## Review Focus
- Libellé générique (« VIR 38972423 ») : clé null, seul l'exact est classé. → test Task 1.
- Même libellé, sens opposé (envoi vs retour du Livret) : clés différentes. → test Task 1.
- Opération classée en exact vers X, règle ensuite redirigée vers Y : l'exact garde X. → test Task 1 (virements) et Task 2 (catégories).
- Catégorie créée puis supprimée : les opérations qui la portaient repassent en automatique, sans plantage. → test Task 3.
- Catégorie fixe masquée : plus proposée, mots-clés ignorés (« CARREFOUR » → Autres). → test Task 3.

---

### Task 1: clé de ressemblance en SQL

**Files:**
- Create: `supabase/migrations/20261128210000_tx_rule_key.sql`
- Test: `supabase/tests/manual_transfers.sql` (nouveau bloc avant `select 'OK'`)

**Interfaces:**
- Produces: `public.tx_rule_key(p_uid text, p_amount numeric, p_cp text, p_desc text) returns text` (immutable) ; `transaction_view.rule_key` (dernière colonne) ; dans `classify_transaction` et `manual_account_view`, recherche `tx_transfers` par exact puis par `'r:' || tx_rule_key(...)`.

- [ ] Step 1 : tests SQL : `tx_rule_key('sg', -10, null, 'VIR 38972423')` is null ; `tx_rule_key('sg', -10, null, 'PRLV FREE MOBILE 0425') = tx_rule_key('sg', -12, null, 'PRLV FREE MOBILE 0526')` ; sens opposé ≠ ; règle `r:` vers le livret classe une 2ᵉ opération semblable insérée ensuite et la compte dans `transfers` ; une entrée exacte vers null garde « Virement interne » malgré la règle.
- [ ] Step 2 : migration. Simplification : `lower` → `translate` des accents (àâäáãåçéèêëíìîïñóòôöõúùûüýÿ → aaaaaaceeeeiiiinooooouuuuyy) → nombres `[0-9]+` → `#` → `[^a-z#]+` → espace → trim. Clé = `uid|out|texte` (`in` si montant > 0). `create or replace` de `classify_transaction`, `transaction_view` (colonne ajoutée à la fin), `manual_account_view` (jointure `f` exacte puis `fr` règle : `coalesce`).
- [ ] Step 3 : appliquer dans une transaction annulée avec le test (MCP `execute_sql`) → `OK`, puis `apply_migration`.
- [ ] Step 4 : commit.

### Task 2: mémoire côté app

**Files:**
- Modify: `app/src/lib/data.ts` (`Tx.rule_key`, `TX_COLS`, `setTxCategory`, `setTxTransfer`)
- Modify: `app/src/lib/categories.ts` (`categorize`, `ruleKey`)
- Modify: `app/src/components/CategoryPicker.tsx`, `TransferPicker.tsx`, `app/src/app/(tabs)/transactions.tsx`
- Test: `app/tests/categories.test.ts`

**Interfaces:**
- Produces: `Tx.rule_key: string | null` ; `ruleKey(t: Tx): string | null` → `'r:' + t.rule_key` ou null ; `choiceOf(t: Tx, m: Map<string, V>): V | undefined` (exact puis règle) ; `setTxCategory(t: Tx, category: string | null)` et `setTxTransfer(t: Tx, target)` écrivent / suppriment l'exact **et** la règle.
- [ ] Step 1 : tests : une opération avec `rule_key: 'sg|out|paul'` hérite de la catégorie posée sous `r:sg|out|paul` ; l'exact prime sur la règle ; `rule_key: null` → seulement l'exact.
- [ ] Step 2 : implémenter, puis les pickers : `current` via `choiceOf`, ligne d'info « Mémorisé pour les opérations comme celle-ci » / « Libellé trop générique : cette opération seulement ».
- [ ] Step 3 : tsc, eslint, tests → verts ; commit.

### Task 3: catégories personnalisées

**Files:**
- Create: `supabase/migrations/20261128220000_custom_categories.sql`
- Modify: `app/src/lib/categories.ts` (`Catalog`, `catalog`, `categorize`, `budgetFlow`, `GROUP_CHOICES`)
- Modify: `app/src/lib/data.ts` (`fetchCustomCategories`, `addCategory`, `deleteCategory`, `setCategoryHidden`, `unhideAll`)
- Modify: `app/src/components/CategoryPicker.tsx`, `transactions.tsx`
- Test: `app/tests/categories.test.ts`

**Interfaces:**
- Table `custom_categories (key text pk, label text, grp text, color text, hidden boolean not null default false)` ; ligne `hidden` seule pour masquer une catégorie fixe.
- `type Catalog = { all: Category[]; hidden: Set<string> }` ; `catalog(rows: CustomRow[]): Catalog` ; `DEFAULT_CATALOG` ; `categorize(t, manual?, cat = DEFAULT_CATALOG)` ; `budgetFlow(items, manual?, cat = DEFAULT_CATALOG)`.
- `deleteCategory(key)` supprime la ligne et les `tx_categories` qui la portent.
- [ ] Step 1 : tests : catégorie `c:1` créée choisie à la main → comptée dans son poste et dans le flux ; clé inconnue (supprimée) → automatique ; `courses` masquée → « CARREFOUR » donne `autres` et `courses` absent de `cat.all`.
- [ ] Step 2 : migration + implémentation ; picker : « + Nouvelle catégorie » (nom + poste en puces), icône poubelle (créée) ou œil barré (fixe) par ligne, « Réafficher les catégories masquées (N) ».
- [ ] Step 3 : appliquer la migration, tsc/eslint/tests, commit.

### Task 4: livraison
- [ ] CHANGELOG (« À faire » : `npx supabase db push`), `npx expo export` de contrôle, commit, push, `eas update` (jeton Expo à redemander).
