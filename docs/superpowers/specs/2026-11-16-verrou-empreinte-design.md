# Verrou par empreinte au lancement — conception courte

## Pourquoi
La session Supabase reste ouverte sur le téléphone : quiconque prend le téléphone déverrouillé ouvre l'app et voit les comptes. On veut un verrou à l'ouverture.

## Décidé avec l'utilisateur
- **Quand** : seulement au **lancement à froid** de l'app (après fermeture ou redémarrage), pas au retour d'arrière-plan (choix A).
- **Quoi** : empreinte (biométrie Android) ; le code / schéma du téléphone sert de secours.
- Le mot de passe Supabase ne change pas ; la connexion e-mail/mot de passe ne déclenche pas d'empreinte juste après.

## Approches
1. **Écran de verrou dans `_layout.tsx` avec `expo-local-authentication`** — retenu : un seul point d'entrée, rien n'est chargé derrière.
2. Stocker la session dans `expo-secure-store` protégée par biométrie — plus lourd (migration de la session), sans gain pour l'usage visé.
3. Verrou côté serveur — sans objet : c'est l'accès au téléphone qu'on protège.

## Comportement
- Web : jamais de verrou.
- Lancement avec une session déjà enregistrée → écran « SelfFinance verrouillé », la demande d'empreinte s'ouvre seule ; bouton « Déverrouiller » pour réessayer, lien « Se déconnecter ».
- Téléphone sans aucun verrouillage (ni empreinte ni code) → pas de verrou (impossible de vérifier).
- Tant que c'est verrouillé : ni écrans, ni requêtes, ni pastille hors connexion.

## Livraison
Module natif → `version` 1.2.0 → 1.3.0, nouveau build EAS `preview`, APK à réinstaller une fois.

## Laissé au constructeur
Textes exacts, mise en page de l'écran de verrou (logo SF statique).
