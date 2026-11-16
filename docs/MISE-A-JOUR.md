# Récupérer les mises à jour de SelfFinance

Pour qui : tu as **ta propre copie** (fork + installation via [SETUP.md](SETUP.md)) et l'auteur a publié des nouveautés.

**En bref** : un `git pull` récupère le code, mais selon ce qui a changé il faut **aussi** mettre à jour ta base, tes fonctions ou ton app. La commande `node scripts/maj.mjs` te dit exactement quoi faire — ou que tu n'as rien à faire.

---

## 1. Une seule fois : relier ta copie au dépôt d'origine

```bash
git remote add upstream https://github.com/JSJL29/selffinance.git
```

(Si tu préfères GitHub : sur la page de ton fork, le bouton **Sync fork** fait la même chose que l'étape 3 ; il faut quand même `git pull` sur ton ordinateur ensuite.)

## 2. Avant de mettre à jour : est-ce que ça me concerne ?

```bash
node scripts/maj.mjs
```

Il compare ta copie à la dernière version publiée et affiche :

- **« ✅ Ta copie est à jour : rien à faire. »** → c'est fini ;
- sinon, la liste des nouveautés **et les étapes numérotées** à suivre, avec les commandes.

Il ne modifie rien, tu peux le lancer autant que tu veux.

## 3. Récupérer le code

```bash
git pull upstream main
```

Conflit sur `app/app.json` ? C'est normal : ce fichier contient **tes** réglages (voir plus bas).

## 4. Faire ce que le script a demandé

Rappel du sens de chaque étape (le script ne propose que celles qui sont nécessaires) :

| Ce qui a changé | Ce que tu fais | Pourquoi |
|---|---|---|
| Seulement des docs ou des tests | **rien** | rien ne tourne différemment |
| `app/package.json` | `cd app && npm install` | nouvelles bibliothèques |
| `supabase/migrations/` | `npx supabase db push` | la base doit avoir les nouvelles tables / colonnes, sinon l'app plante sur les écrans concernés |
| `supabase/functions/<nom>/` | `npx supabase functions deploy <nom> --use-api` | le serveur garde l'ancienne version tant que tu ne redéploies pas |
| `supabase/setup/secrets.example.sql` | ajouter le nouveau secret dans le coffre (Vault) | une fonction en a besoin |
| Code de l'app, **même version** | `cd app && npx eas-cli update --channel preview --environment preview --message "Mise à jour"` | l'APK installé la télécharge (appliquée au 2ᵉ lancement) |
| **Version de l'app changée** (`version` dans `app/app.json`) | `cd app && npx eas-cli build --platform android --profile preview`, puis installer le nouvel APK par-dessus l'ancien | un module natif a été ajouté : une mise à jour à distance ne suffit pas. Tes données ne sont pas touchées (elles sont dans ta base) |

**Dans quel ordre ?** Toujours la base et les fonctions **avant** l'app : une app neuve sur une base ancienne peut afficher des erreurs.

Tu as oublié de lancer le script avant le pull ? Après coup :

```bash
node scripts/maj.mjs ORIG_HEAD   # ce qu'il fallait faire depuis ta version précédente
```

## 5. Lire les notes de version

[`CHANGELOG.md`](../CHANGELOG.md) liste chaque version avec, quand il y en a, les **actions manuelles** que le script ne peut pas deviner (ex. ajouter un champ dans ta Flex Query IBKR, régler quelque chose dans le dashboard Supabase).

---

## Conflit sur `app/app.json`

Ce fichier mélange du commun (version, plugins) et **tes** identifiants (étape 12 de SETUP). Pour résoudre :

1. Ouvre `app/app.json` : git a marqué les zones `<<<<<<<` / `>>>>>>>`.
2. Garde **tes** valeurs pour : `android.package`, `owner`, `extra.eas.projectId`, `updates.url`.
3. Prends **celles de l'auteur** pour tout le reste (surtout `version` et `plugins`).
4. `git add app/app.json && git commit`

## Ce qu'une mise à jour ne touche jamais

Tes données (comptes, opérations, patrimoine), tes secrets (Vault, `EB_PRIVATE_KEY`, `.env.local`), tes banques connectées, tes règles perso (`supabase/private/`). Tout ça vit dans **ta** base Supabase ou dans des fichiers non versionnés.

## Problèmes courants

| Symptôme | Cause probable | Solution |
|---|---|---|
| L'app ne montre pas les nouveautés | mise à jour à distance pas encore appliquée | ferme complètement l'app et relance-la deux fois |
| L'app ne montre toujours rien après plusieurs lancements | la version a changé : ton APK n'accepte plus les mises à jour | recompiler l'APK (ligne « Version de l'app changée ») |
| Erreur « column … does not exist » / « function … does not exist » | base pas mise à jour | `npx supabase db push` |
| Synchro ou cours en erreur juste après la mise à jour | fonction pas redéployée ou secret manquant | relancer `node scripts/maj.mjs ORIG_HEAD` et refaire les étapes |
