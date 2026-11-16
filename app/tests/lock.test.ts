import { test } from 'node:test';
import assert from 'node:assert/strict';
import { needsLock } from '../src/lib/lock.ts';

test('verrouille au lancement avec une session enregistrée', () => {
  assert.equal(needsLock({ web: false, hadSession: true, level: 3 }), true);
  assert.equal(needsLock({ web: false, hadSession: true, level: 1 }), true); // code seul
});
test('pas de verrou sur le web ni sans session', () => {
  assert.equal(needsLock({ web: true, hadSession: true, level: 3 }), false);
  assert.equal(needsLock({ web: false, hadSession: false, level: 3 }), false);
});
test('pas de verrou si le téléphone n’a aucun verrouillage ; verrou si niveau inconnu', () => {
  assert.equal(needsLock({ web: false, hadSession: true, level: 0 }), false);
  assert.equal(needsLock({ web: false, hadSession: true, level: null }), true);
});
