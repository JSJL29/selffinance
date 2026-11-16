// Verrou par empreinte au lancement (module pur, testé dans tests/lock.test.ts).

/** Niveaux de `expo-local-authentication` : 0 = aucun verrouillage sur le téléphone. */
export const NO_SECURITY = 0;

/**
 * Verrouille seulement au lancement à froid, sur téléphone, si une session était déjà enregistrée
 * et que le téléphone a un moyen de vérifier son propriétaire (empreinte ou code).
 * `level` null = niveau inconnu (erreur) : on verrouille, « Se déconnecter » reste possible.
 */
export function needsLock(opts: { web: boolean; hadSession: boolean; level: number | null }): boolean {
  if (opts.web || !opts.hadSession) return false;
  return opts.level !== NO_SECURITY;
}
