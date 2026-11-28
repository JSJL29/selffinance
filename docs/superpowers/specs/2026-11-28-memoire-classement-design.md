# Mémoire des classements et catégories personnalisées — design court

Validé le 28/11/2026.

## Pourquoi
Classer une opération (virement interne ou catégorie) ne vaut aujourd'hui que pour cette opération (empreinte exacte compte|jour|montant|libellé). Le mois suivant, la même opération revient non classée. L'utilisateur veut aussi créer et supprimer ses propres catégories.

## Approches
- **Clé de ressemblance calculée en SQL, lue par l'app** (retenue) : une seule définition de la règle, utilisée par le trigger de classement (virements) et par l'app (catégories).
- Normalisation dupliquée en TS et en SQL : écartée, deux versions qui finiraient par diverger.
- Proposer la règle à valider à chaque fois (« 6 opérations semblables, les classer ? ») : écartée par l'utilisateur, il veut l'automatique.

## Mémoire
- `tx_rule_key(compte, montant, contrepartie, libellé)` → `compte|out|libellé simplifié` (minuscules, sans accents, nombres → `#`, espaces réduits), ou **null** si, sans les mots génériques (vir, virement, sepa, prlv, cb, carte, de, vers, inst…) et sans `#`, il reste moins de 4 lettres. Exposée dans `transaction_view.rule_key`.
- Classer enregistre l'empreinte exacte **et**, si la clé existe, la règle (même table, la clé de règle commence par `r:`). L'exact passe avant la règle.
- Virements : `classify_transaction` cherche l'exact puis la règle ; `manual_account_view` compte pareil. Catégories : `categorize` cherche l'exact puis `rule_key`.
- Retirer supprime l'exact et la règle.
- La feuille indique « Mémorisé pour les opérations comme celle-ci » ou « Libellé trop générique : cette opération seulement ».
- Non-objectif : apprendre tout seul sans action de l'utilisateur, éditer les règles dans une liste.

## Catégories personnalisées
- Table `custom_categories (key, label, grp, color, hidden)`. Une catégorie créée a une clé `c:<uuid>`, un nom, un poste existant, une couleur tirée d'une palette.
- Les catégories créées se suppriment (leurs choix dans `tx_categories` aussi → retour à « Automatique »).
- Les 14 catégories fixes se **masquent** (ligne `hidden = true` à leur clé) : plus proposées, et leurs mots-clés ne s'appliquent plus (l'opération passe en « Autres »).
- Non-objectif : créer des postes, renommer les catégories fixes, éditer les mots-clés.
