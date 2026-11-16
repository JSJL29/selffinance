<div align="center">

<img src="assets/icon.svg" width="80" height="80" alt="SelfFinance">

# SelfFinance

**Tous mes comptes, au même endroit.**
Une app perso Android qui regroupe comptes bancaires, épargne et placements, avec les plus-values, grâce à l'Open Banking.

![Plateforme](https://img.shields.io/badge/plateforme-Android-3DDC84?logo=android&logoColor=white)
![Expo](https://img.shields.io/badge/app-Expo%20SDK%2058-000020?logo=expo&logoColor=white)
![Supabase](https://img.shields.io/badge/serveur-Supabase-3ECF8E?logo=supabase&logoColor=white)
![Open Banking](https://img.shields.io/badge/Open%20Banking-Enable%20Banking-1f6feb)
![Privé](https://img.shields.io/badge/usage-perso-lightgrey)

**[📘 Installer ta propre copie → docs/SETUP.md](docs/SETUP.md)** · **[🔄 Récupérer les mises à jour → docs/MISE-A-JOUR.md](docs/MISE-A-JOUR.md)**

</div>

---

## ✨ Ce que fait l'app

| | Écran | Description |
|---|---|---|
| 🏦 | **Comptes** | Tous les comptes bancaires, leur solde et le total. Bouton de synchro, réglages des synchros automatiques, ajout et reconnexion des banques. |
| 📄 | **Détail d'un compte** | Les opérations jour par jour, l'état de l'accès bancaire, et un solde saisi à la main si la banque n'en donne pas. |
| 🥧 | **Patrimoine** | Total général (banques + épargne + placements) et plus-value globale. Livrets, PEA, CTO, assurance-vie, PER, épargne salariale, IBKR. Ventes, dividendes et **bilan fiscal** de l'année (impôt estimé sur les CTO). |
| 📈 | **Courbes** | Évolution du patrimoine total et de chaque compte (1S, 1M, 3M, 1A, Tout), d'après une photo prise chaque soir à 22 h. Pour un placement : valeur et montant investi. |
| 🏷️ | **Logos** | Logos officiels des banques (fournis par Enable Banking), icône et écran de chargement de l'app. |
| 🔀 | **Transactions** | Toutes les banques mélangées, mois par mois, avec un filtre par banque. Les dépenses sont totalisées **hors virements internes**. |

Les virements entre mes propres comptes (SG → IBKR, SG → Revolut…) sont détectés et grisés : le même argent n'est jamais compté deux fois.

## 🔌 Sources de données

| Source | Méthode | Mise à jour |
|---|---|---|
| Comptes courants (SG, Revolut, BNP…) | Open Banking via **Enable Banking** | Auto aux heures choisies (max 4 accès/jour, limite DSP2) + bouton |
| IBKR | API officielle **Flex Web Service** (lecture seule) | Auto chaque jour à 7 h + bouton |
| Actions et ETF (PEA, CTO…) | Positions saisies (quantité + PRU), cours **Yahoo Finance** | Auto chaque jour ouvré à 19 h |
| Fonds d'épargne salariale (FCPE) | Positions saisies, valeur de part à la main | Manuelle |
| Livret A, LDDS, fonds euros… | Solde ou valeur saisis | Manuelle |

> L'Open Banking (DSP2) ne couvre que les **comptes de paiement** : l'épargne et l'investissement passent par d'autres moyens. Détails et décisions dans [`docs/open-banking.md`](docs/open-banking.md).

## 🧭 Architecture

```mermaid
flowchart LR
    B[🏦 Banques] -- DSP2 --> EB[Enable Banking]
    EB --> SYNC
    IB[IBKR Flex] --> IBKR
    Y[Yahoo Finance] --> Q
    subgraph Supabase
      SYNC[fonction sync] --> DB[(Postgres<br/>RLS)]
      BANK[fonction bank] --> DB
      IBKR[fonction ibkr] --> DB
      Q[fonction quotes] --> DB
      CRON[pg_cron] --> SYNC & IBKR & Q
    end
    DB -- API authentifiée --> A[📱 App Expo]
    A -- connexion d'une banque --> BANK
```

- La **clé privée Enable Banking et tous les secrets restent sur le serveur** (Vault + secrets de fonctions), jamais dans le téléphone.
- L'app ne parle qu'à Supabase, avec le compte du propriétaire ; chaque table est protégée par des règles d'accès (RLS).
- Les tâches automatiques tournent dans la base (`pg_cron`), même quand le téléphone et le PC sont éteints.

**📐 Tous les schémas (flux de synchro, connexion d'une banque, modèle de données, sécurité, tests et livraison) : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).**

## 🚀 Installer ta propre SelfFinance

> ⚠️ **Ne partage pas ton APK.** Un APK contient l'adresse de **ta** base Supabase : la personne qui l'installe se connecterait à ta base (sans voir tes données, réservées au propriétaire, mais ce n'est pas son app). **Chacun crée sa propre copie** : sa base Supabase, son app Enable Banking, son projet Expo et son APK. Rien n'est partagé, et ça reste gratuit.

🤖 **Avec un assistant IA** (Claude Code, Codex, Cursor…) : ouvre le dépôt et demande-lui « installe ma copie de SelfFinance ». Il suivra **[AGENTS.md](AGENTS.md)**, qui lui dit quoi faire seul, quoi te demander (comptes, secrets, connexion des banques) et comment vérifier chaque étape.

Tout est expliqué de A à Z dans **[docs/SETUP.md](docs/SETUP.md)** (environ 1 h) : comptes à créer, base et fonctions, secrets, app sur le téléphone, connexion des banques, Patrimoine, IBKR, APK, mises à jour et dépannage. La section [« Ce qui est propre à chaque copie »](docs/SETUP.md#ce-qui-est-propre-à-chaque-copie) liste tout ce qu'il faut remplacer.

## 🗺️ Feuille de route

- [x] Open Banking validé en sandbox, puis en production (SG, Revolut, BNP)
- [x] App Expo + backend Supabase
- [x] Synchro automatique côté serveur (heures réglables, bouton manuel, budget DSP2)
- [x] Écrans : comptes, détail, transactions globales
- [x] Détection des virements internes
- [x] Connexion et reconnexion des banques depuis l'app
- [x] Patrimoine : comptes manuels, positions, cours, plus-values, € ou $
- [x] IBKR via le Flex Web Service
- [x] Ventes, dividendes et bilan fiscal annuel estimé (IBKR automatique, le reste manuel)
- [x] Historique des achats (IBKR, ordres du jour provisoires)
- [x] Courbe du patrimoine et de chaque compte (photo quotidienne)
- [x] Logos des banques, icône et écran de chargement
- [ ] Catégorisation des dépenses, abonnements, budgets
- [ ] Version iPhone

## 📁 Structure

```
selffinance/
├── app/                      app Expo (Expo Router)
│   ├── src/app/              écrans : (tabs)/, account/, patrimoine/, settings, add-bank…
│   ├── src/lib/              accès aux données, calculs (patrimoine, courbes, logos), formatage
│   ├── src/components/       UI partagée (courbe, pastilles de banque…)
│   └── tests/                tests unitaires (npm test)
├── supabase/
│   ├── migrations/           schéma, sécurité, tâches automatiques
│   ├── functions/            sync · bank · quotes · ibkr
│   ├── setup/                modèle des secrets (secrets.example.sql)
│   └── tests/                vérifications SQL
├── docs/
│   ├── SETUP.md              guide d'installation complet
│   ├── MISE-A-JOUR.md        récupérer les nouveautés dans sa copie
│   ├── ARCHITECTURE.md       schémas : flux, modèle de données, sécurité, livraison
│   ├── open-banking.md       recherche, couverture des banques, décisions
│   └── superpowers/          conception et plans
└── scripts/
    ├── maj.mjs               dit quoi faire pour récupérer une mise à jour
    ├── make-icons.mjs        icône et écran de chargement (depuis le logo SF)
    └── eb.ps1                client Enable Banking en ligne de commande (tests, facultatif)
```

## 🧪 Tests

```bash
cd app && npm test                         # calculs, courbes, logos, formatage
node --test supabase/functions/            # relevés IBKR, cotations, période de synchro bancaire
```

Les fichiers de `supabase/tests/` se lancent dans le SQL Editor de Supabase : ils annulent tout ce qu'ils créent et renvoient `OK`.

## 🔒 Sécurité

- Exclus de git : clés (`*.pem`), `.env*`, sessions bancaires, `supabase/setup/secrets.sql`, `supabase/private/`, exports de données.
- Accès aux banques et à IBKR en **lecture seule**.
- Seul le **premier compte créé** (le propriétaire) a accès aux données.
- Les accès bancaires expirent au bout de 90 à 180 jours selon la banque ; l'app prévient 15 jours avant.
