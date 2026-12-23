# Notes de version

Comment récupérer une mise à jour : [docs/MISE-A-JOUR.md](docs/MISE-A-JOUR.md) (`node scripts/maj.mjs` te dit quoi faire).
Chaque version indique ce qu'il faut faire après le `git pull`. **« Action manuelle »** = quelque chose que le script ne peut pas deviner.

## 1.4.0 (mise à jour du 23/12/2026)

- **Analyse des titres : un plan d'ordres à suivre.** En haut de l'écran, ce qu'il faut vendre puis acheter, dans l'ordre, avec les montants. Les achats s'arrêtent à l'argent disponible, compte par compte (le liquide d'un PEA ne paie pas un achat sur un CTO), ventes comprises et impôt mis de côté. Le reste attend dans « Quand tu auras des liquidités ».
- **Des conseils qui ne se contredisent plus.** Chaque note donne une fourchette de taille : dessous on renforce, au-dessus on allège, dedans on garde. Un titre bien noté ne s'allège plus que s'il pèse trop lourd (plus de 10 % de tes comptes titres pour une action), et « Alléger » ne vend plus jamais toute la ligne. Un titre mal noté mais petit se garde ; un fonds diversifié (monde, S&P 500, fonds prudent) ne s'allège jamais pour une mauvaise passe.
- **Des conseils plus stables.** Le verdict ne change que si l'écart est net ou s'il tient deux semaines : 2 à 3 fois par an et par action, au lieu de 9.
- **Valorisation rétablie.** Yahoo ne donne plus le chiffre d'affaires, l'EBITDA, le nombre d'actions ni le BPA dans les comptes : aucune action n'avait plus de note de valorisation. Ces postes viennent maintenant de champs voisins. Comptes dans une autre devise que le cours (TotalEnergies, Alibaba) : jugés sur le P/E seul.
- **Une exposition = une ligne** : le même titre dans deux comptes, ou deux ETF du même indice, sont pesés ensemble.
- **Cours corrigés** : un ETF dont Yahoo change l'échelle du jour au lendemain n'est plus vu comme un krach.
- **Écrans** : la note en une phrase, la taille de ta ligne dans sa fourchette, le compte où passer l'ordre, l'impôt estimé d'une vente. Revenir à la liste ne relance plus toutes les analyses (tirer vers le bas pour les refaire).
- **À faire** : `npx supabase functions deploy quotes --use-api` (comptes complétés : note de qualité entière, sociétés déficitaires valorisées). APK : mise à jour automatique.
- Action manuelle : aucune.

## 1.4.0 — 14/12/2026

Refonte visuelle complète : le langage « Encre ».

- **Nouvelle identité** : papier chaud en clair, encre profonde en sombre, un seul accent champagne, chiffres en serif. Les polices Inter et Instrument Serif sont embarquées dans l'app — même rendu sur Android, iOS et le web.
- **Carte héros** : le total du patrimoine (et la trésorerie des comptes) s'affiche sur une carte d'encre, avec sa variation, une étincelle de courbe et des chiffres qui montent à l'ouverture.
- **Composition** : barre d'allocation Banques / Épargne / Placements avec les pourcentages (la somme fait toujours 100 %).
- **Courbes** : lissées, aire dégradée, graduations lisibles, dernier point marqué ; la bulle de valeur au doigt et la comparaison à deux doigts sont conservées.
- **Transactions** : recherche plein texte, total par jour, icône de catégorie par opération, mois en grand avec flèches. « Où part l'argent » est replié par défaut : la barre de répartition reste visible, le diagramme de flux s'ouvre d'un toucher (choix mémorisé).
- **Navigation** : barre d'onglets flottante, l'onglet actif s'élargit en pastille champagne.
- **États** : squelettes de chargement au lieu des roues, états vides illustrés, hors connexion et feuilles du bas (catégories, virements) redessinés, filet de sécurité si un écran casse.
- **Nouvelle icône et nouvel écran de démarrage** assortis.
- **Analyse des titres : l'action devient un plan chiffré** (moteur remplacé le 23/12, voir plus haut). Au lieu d'une matrice à seuils fixes (5 %/10 %), chaque titre a un poids visé dans la poche actions, ajusté à sa volatilité (1/σ) et plafonné (10 % pour une action, 20 % pour un ETF, 10 % pour un ETF à levier). L'écran affiche la cible, le montant en euros à acheter ou vendre, et la raison du signal (« pourquoi »). Zone morte anti aller-retour, « Vendre » réservé au verdict très défavorable, les ETF indiciels peuvent s'ouvrir dès « Favorable » et gagnent un signal de momentum relatif à l'indice mondial ; les ETF à levier peuvent recommander « Renforcer » quand le sous-jacent est favorable et la ligne sous sa cible (jamais d'ouverture).
- **À faire** : rien côté serveur pour cette partie (la mise à jour du 23/12 demande de déployer `quotes`). **Recompiler l'APK** (l'icône et l'écran de démarrage sont des ressources natives) : `cd app && npx eas-cli build -p android --profile preview`, puis installer le nouvel APK.
- Action manuelle : réinstaller l'APK ; les mises à jour JavaScript suivantes repasseront par `eas update`.

## 1.3.0 (mise à jour du 05/12/2026)

- **Historique des placements** : un virement vers le cash d'un compte de placement (PEA, CTO…) compte comme un apport, plus comme une plus-value, dans « Face au S&P 500 » et la ligne « Investi ». Investi = titres au PRU + liquidités − gains encaissés (ventes, dividendes). Photos déjà prises rattrapées.
- **Reconnexion d'une banque** : un compte du même IBAN que la banque ne partage plus (ex. sous-compte GBP Revolut) est masqué au lieu de rester en erreur ; repartagé plus tard, il réapparaît. La synchro ignore les comptes masqués.
- **Connexion d'une banque plus fluide** : la page de la banque s'ouvre dans le navigateur du téléphone (là où l'app Revolut renvoie) ; en revenant dans SelfFinance, le résultat s'affiche tout seul. Après une reconnexion, les comptes se synchronisent aussitôt.
- **Classement gardé quand la banque réécrit une opération** : SG change parfois le libellé d'un virement déjà reçu (« VIREMENT EN LIGNE… » → « VIR EUROPEEN EMIS… »). Le virement interne ou la catégorie choisi à la main suit maintenant l'opération (même compte, même montant, à 5 jours près), au lieu de disparaître quelques jours du compte manuel.
- **À faire** : `npx supabase db push` (migrations `snapshot_invested_cash`, `adopt_hide_unshared`, `keep_choices_on_rewrite`), `npx supabase functions deploy sync bank --use-api`. APK : mise à jour automatique.
- Action manuelle : aucune.

## 1.3.0 (mise à jour du 02/12/2026)

- **Patrimoine : une seule courbe** avec des boutons « Total » / « Face au S&P 500 », et « Bourse seulement » pour retirer comptes bancaires et épargne (livrets) du total.
- **À faire** : rien côté serveur. APK : mise à jour automatique.
- Action manuelle : aucune.

## 1.3.0 (mise à jour du 28/11/2026)

- **Classer un virement en « interne » à la main** : dans Transactions, toucher une opération → « C'est un virement interne… » (ou directement pour une rentrée / un virement déjà interne). Choix : un compte manuel (Livret A, PEA Fortuneo…) dont le cash suit aussitôt, ou « Entre mes banques » (SG → Fortuneo). Gardé en base, même quand la synchro réécrit l'opération.
- **Mémoire des classements** : un virement interne ou une catégorie choisi à la main s'applique aussi aux opérations semblables (même compte, même sens, même libellé aux nombres près), passées et futures. Libellé trop générique (« VIR 38972423 ») : seulement cette opération.
- **Catégories personnalisées** : « Nouvelle catégorie » (nom + poste) dans la feuille de choix ; poubelle pour supprimer celles qu'on a créées ; œil barré pour masquer une catégorie fixe (« Réafficher » les ramène).
- **À faire** : `npx supabase db push` (tables `tx_transfers`, `custom_categories`, fonction `tx_rule_key`, correctif `reclassify_all`). APK : mise à jour automatique.
- Action manuelle : aucune.

## 1.3.0 (mise à jour du 19/11/2026)

- **Analyse d'un titre** : toucher une action ou un ETF (IBKR), ou « Analyser » sur une position, donne Acheter / Renforcer / Garder / Alléger / Vendre avec le détail des règles : valorisation face au secteur (Damodaran janv. 2026), qualité (F-score, rentabilité, rachats), momentum, révisions d'analystes, risque, drapeaux rouges. ETF notés sur la tendance ; ETF à levier sur leur indice. Barème et sources : `reports/Règles de notation des actions.md`.
- **Analyse des titres** (Patrimoine) : tous les titres, tous comptes confondus, avec leur note et leur performance sur 1 an face au S&P 500. Sur chaque titre, « Et si c'était le S&P 500 ? » de 1 mois à 5 ans.
- **Placements face au S&P 500** (Patrimoine) : courbe des placements et, en pointillés, les mêmes apports placés dans le S&P 500 (dividendes réinvestis, en euros).
- **À faire** : `npx supabase functions deploy quotes --use-api` (route `quotes/analysis`). APK : mise à jour automatique (même version 1.3.0).
- Action manuelle : aucune. Tables sectorielles à rafraîchir chaque fin janvier (`app/src/lib/analysis.ts`, `SECTORS`).

## 1.3.0 (mise à jour du 17/11/2026)

- **Où part l'argent** : dans Transactions, diagramme de flux façon Finary : rentrées → budget → postes (épargne, logement, vie quotidienne…, disponible) → détail. Catégories devinées sur le libellé ; toucher un bloc filtre la liste ; « Internes masqués » retire l'épargne du diagramme.
- **Catégorie corrigée à la main** : toucher une dépense dans la liste des transactions permet de choisir son bloc (ou de revenir à « Automatique »). Choix gardé en base, même quand la synchro réécrit l'opération.
- **Virements internes** : un virement est réuni avec le crédit le plus proche en date dans toute la liste (corrige un virement IBKR affiché comme « SG → Revolut »).
- **À faire** : `npx supabase db push` (table `tx_categories`). APK : arrive par mise à jour automatique (même version 1.3.0, pas de réinstallation).
- Action manuelle : aucune.

## 1.3.0 — 16/11/2026

- **Verrou par empreinte** : au lancement de l'app, l'empreinte (ou le code du téléphone) est demandée. Pas au retour d'arrière-plan.
- **À faire** : `cd app && npm install`, puis **recompiler l'APK** et l'installer par-dessus l'ancien (nouveau module natif).
- Action manuelle : aucune.

## 1.2.x — jusqu'au 15/11/2026

- Courbes à échelle dynamique, chargement animé (logo SF), écran « Pas de connexion », dernières données affichées hors connexion, virements internes regroupés.
- **À faire** si tu viens d'une version plus ancienne : `node scripts/maj.mjs ORIG_HEAD` après le pull liste les migrations et fonctions à mettre à jour.
