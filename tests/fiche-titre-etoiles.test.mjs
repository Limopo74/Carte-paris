// v666 (mes choix 1A 2A 3A 4A du 2 déc.) : mes étoiles en « ★5 » et « Abrité » en parapluie dans le surtitre de la fiche ;
// la rangée d'étoiles à toucher quitte la fiche (Modifier et l'impression la gardent).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const i = app.indexOf('function openDetail(');
const detail = app.slice(i, app.indexOf('\nfunction ', i + 20));

test('surtitre : parapluie si abrité, « ★N » si noté et réglage allumé', () => {
  assert.match(detail, /p\.covered \? el\('span', \{ class: 'kick-cov' \}, ' · ', ico\('umbrella'\)\)/);
  // v667 (mon choix A) : la rangée ★★★☆☆ d'abord, « ★N » seulement si elle ne tient pas
  assert.match(detail, /el\('span', \{ class: 'kick-full' \}, '★'\.repeat\(p\.stars\), el\('span', \{ class: 'off' \}, '☆'\.repeat\(5 - p\.stars\)\)\)/);
  assert.match(detail, /el\('span', \{ class: 'kick-short', hidden: true \}, `★\$\{p\.stars\}`\)/);
  assert.match(detail, /, abrité/, 'la lecture d\'écran dit « abrité »');
  assert.match(detail, /étoile\$\{p\.stars > 1 \? 's' : ''\} sur 5/, 'la lecture d\'écran dit les étoiles');
});

test('la fiche n\'a plus la rangée d\'étoiles ni la ligne « Abrité » ; Modifier et l\'impression gardent leurs étoiles', () => {
  assert.ok(!detail.includes('starPicker('), 'plus de rangée à toucher dans la fiche');
  assert.ok(!/p\.covered \? 'Abrité'/.test(detail), 'plus de mot « Abrité » dans les lignes');
  assert.ok((app.match(/starPicker\(stars/g) ?? []).length >= 3, 'formulaire, impression et sortie gardent leurs étoiles');
});

test('surtitre trop long : le genre part d\'abord, puis les étoiles', () => {
  const f = detail.slice(detail.indexOf('const fitKick'), detail.indexOf('const title ='));
  assert.ok(f.indexOf('kickShort') > 0 && f.indexOf('starsKick.hidden = true') > f.indexOf('kickShort'));
  assert.match(f, /const one = kickEl\.offsetHeight \* 1\.4;/, 'une vraie ligne de plus, pas les 2 px de la police de l\'étoile');
  assert.ok(f.indexOf('coverKick.hidden = false') < f.indexOf('starsKick.hidden = false'), 'le parapluie passe avant les étoiles');
  assert.ok(f.indexOf('starsShort.hidden = false') < f.lastIndexOf('starsKick.hidden = true'), 'la rangée, puis « ★N », puis plus rien');
  assert.match(f, /coverLine\.hidden = false/, 'un parapluie qui ne tient pas redevient la ligne « Abrité »');
});
