# Notes de version

Comment récupérer une mise à jour : [docs/MISE-A-JOUR.md](docs/MISE-A-JOUR.md) (`node scripts/maj.mjs` te dit quoi faire).
Chaque version indique ce qu'il faut faire après le `git pull`. **« Action manuelle »** = quelque chose que le script ne peut pas deviner.

## 1.3.0 — 16/11/2026

- **Verrou par empreinte** : au lancement de l'app, l'empreinte (ou le code du téléphone) est demandée. Pas au retour d'arrière-plan.
- **À faire** : `cd app && npm install`, puis **recompiler l'APK** et l'installer par-dessus l'ancien (nouveau module natif).
- Action manuelle : aucune.

## 1.2.x — jusqu'au 15/11/2026

- Courbes à échelle dynamique, chargement animé (logo SF), écran « Pas de connexion », dernières données affichées hors connexion, virements internes regroupés.
- **À faire** si tu viens d'une version plus ancienne : `node scripts/maj.mjs ORIG_HEAD` après le pull liste les migrations et fonctions à mettre à jour.
