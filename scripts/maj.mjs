#!/usr/bin/env node
// Dit quoi faire pour récupérer une mise à jour de SelfFinance (guide complet : docs/MISE-A-JOUR.md).
//
//   node scripts/maj.mjs            avant le pull : compare ta copie à la dernière version publiée
//   node scripts/maj.mjs ORIG_HEAD  après le pull : liste ce qu'il reste à faire depuis ton ancienne version
//
// Ne modifie rien : il lit l'historique git et affiche les étapes.
import { execFileSync } from 'node:child_process';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

function upstreamRef() {
  const remotes = git('remote').split('\n');
  const remote = remotes.includes('upstream') ? 'upstream' : 'origin';
  try {
    git('fetch', '--quiet', remote);
  } catch {
    console.error(`⚠️  Impossible de joindre « ${remote} » : comparaison avec la dernière version déjà téléchargée.`);
  }
  return `${remote}/main`;
}

function appVersion(ref) {
  try {
    return JSON.parse(git('show', `${ref}:app/app.json`)).expo.version;
  } catch {
    return null;
  }
}

/** Fichiers changés → étapes à faire, dans l'ordre. */
export function actionsFor(files, oldVersion, newVersion, range = 'ORIG_HEAD HEAD') {
  const has = (re) => files.some((f) => re.test(f));
  const steps = [];

  if (has(/^app\/package(-lock)?\.json$/)) {
    steps.push(['Installer les nouvelles dépendances', 'cd app && npm install']);
  }
  if (has(/^supabase\/migrations\//)) {
    steps.push(['Mettre à jour la base de données', 'npx supabase db push']);
  }
  const fns = new Set(
    files
      .filter((f) => /^supabase\/functions\/[^/]+\//.test(f) && !/\.test\.ts$/.test(f))
      .map((f) => f.split('/')[2]),
  );
  if (has(/^supabase\/config\.toml$/)) {
    steps.push(['Redéployer toutes les fonctions (leur réglage a changé)', 'npx supabase functions deploy --use-api']);
  } else if (fns.size) {
    for (const fn of [...fns].sort()) {
      steps.push([`Redéployer la fonction « ${fn} »`, `npx supabase functions deploy ${fn} --use-api`]);
    }
  }
  if (has(/^supabase\/setup\/secrets\.example\.sql$/)) {
    steps.push([
      'Un secret a été ajouté ou modifié : compare supabase/setup/secrets.example.sql à ton secrets.sql et ajoute ce qui manque dans le coffre (Vault)',
      `git diff ${range} -- supabase/setup/secrets.example.sql`,
    ]);
  }

  const appChanged = has(/^app\/(?!tests\/|AGENTS\.md|README\.md)/);
  if (oldVersion && newVersion && oldVersion !== newVersion) {
    steps.push([
      `Nouvelle version de l'app (${oldVersion} → ${newVersion}) : recompiler l'APK puis le réinstaller par-dessus l'ancien (tes données restent)`,
      'cd app && npx eas-cli build --platform android --profile preview',
    ]);
  } else if (appChanged) {
    steps.push([
      "Envoyer la nouvelle version à l'app installée (elle la prend au 2ᵉ lancement)",
      'cd app && npx eas-cli update --channel preview --environment preview --message "Mise à jour"',
    ]);
  }
  return steps;
}

const since = process.argv[2];
const [from, to] = since ? [since, 'HEAD'] : ['HEAD', upstreamRef()];

const commits = git('log', '--format=  • %s', `${from}..${to}`);
if (!commits) {
  console.log(since ? 'Rien de nouveau depuis cette version.' : '✅ Ta copie est à jour : rien à faire.');
  process.exit(0);
}

const files = git('diff', '--name-only', from, to).split('\n').filter(Boolean);
const steps = actionsFor(files, appVersion(from), appVersion(to), `${from} ${to}`);

console.log(`Nouveautés (${commits.split('\n').length}) :\n${commits}\n`);
if (!since) {
  console.log('1. Récupérer le code\n     git pull upstream main   (ou « Sync fork » sur GitHub, puis git pull)\n');
}
if (!steps.length) {
  console.log(since ? '✅ Rien d\'autre à faire (documentation ou tests seulement).' : '✅ Ensuite, rien d\'autre à faire (documentation ou tests seulement).');
} else {
  steps.forEach(([what, cmd], i) => {
    console.log(`${i + (since ? 1 : 2)}. ${what}\n     ${cmd}\n`);
  });
}
console.log('Notes de version (actions manuelles éventuelles) : CHANGELOG.md');
