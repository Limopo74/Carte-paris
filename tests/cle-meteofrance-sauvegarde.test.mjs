// v620 (mon choix A du 1er déc.) : ma clé Météo-France part dans ma sauvegarde avec sa case, comme la clé CARTO ;
// elle revient seulement sur un téléphone qui n'en a pas, jamais depuis le fichier d'un proche.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const fn = (name) => { const i = app.indexOf(`function ${name}(`); return app.slice(i, app.indexOf('\n}\n', i)); };

test('dans le fichier seulement avec la case cochée', () => {
  assert.match(fn('backupText'), /if \(withVigi && validVigiKey\(vigiKey\(\)\)\) obj\.meteofrance = vigiKey\(\);/);
  assert.match(app, /'Avec ma clé Météo-France'/);
  assert.match(app, /saveBackup\(withPhotos\.checked, withTtb\.checked, withKey\.checked, withPdf\.checked, withVigi\.checked\)/);
  assert.doesNotMatch(fn('openVigiKey'), /ni dans ta sauvegarde/);
});

test('au retour : jamais une clé déjà là remplacée, jamais celle d\'un proche', () => {
  const imp = fn('importVigiKey');
  assert.match(imp, /if \(!validVigiKey\(k\) \|\| vigiKey\(\)\) return false;/);
  assert.match(app, /if \(!owner\) importVigiKey\(text\);/);
  // le fichier pour un proche et « Envoyer mes réglages » ne la portent pas
  assert.ok(!/meteofrance/.test(fn('sendSettings') || ''));
});
