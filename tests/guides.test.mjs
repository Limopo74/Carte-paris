// v704 (mon choix 2A du 3 déc. 2026) : les articles de la Ville sans horaire ne sont pas des sorties de Ce week-end.
// Vrais titres de l'agenda « Que faire à Paris » du week-end du 5-6 déc. 2026.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isGuide } from '../js/events.js';

const ARTICLES = ['Toutes les expositions gratuites de la Ville', 'Saison Cabaret : découvrez le programme parisien',
  'Paris-Roma : et si on célébrait les 70 ans du jumelage ?', 'Que faire à Paris quand on aime la mode',
  'André Malraux : le programme à l\'occasion du cinquantenaire de sa disparition', 'Journée de lutte contre les violences faites aux femmes : programme dans le 14e',
  'Marchés de Noël 2026 : le calendrier complet', 'Tous les concerts de Noël 2026', 'Où faire du football gratuitement à Paris ?',
  'Gagnez des places pour les World Championships Breaking & Hip-Hop Freestyle', 'Jazz & goûter : toute la programmation', 'Festival d\'Automne 2026 : tout le programme'];
const VRAIES = ['Toutes les colonnes n\'ont pas un coeur de pierre. Céleste Richard-Zimmermann', 'Là où le sol pousse',
  'Exposition « Kerry James Marshall. The Histories »', 'Combattre sur tous les fronts, les aviateurs de la France Libre (1940-1945)',
  '«5e étage», ou les vues de Paris de Paul Duru, à découvrir à la SLOW Galerie', 'On a vu, on a aimé… l’expo « Bruxelles 1900 », au Petit Palais',
  'Visites tout-petits de l’expo « Semons nos résistances »', '« Sur les traces des dinosaures » à la Grande Galerie de l\'Évolution'];

test('un article sans horaire est reconnu ; une vraie expo ne l\'est pas', () => {
  for (const title of ARTICLES) assert.ok(isGuide({ title }), title);
  for (const title of VRAIES) assert.ok(!isGuide({ title }), title);
});
test('une séance à une heure n\'est jamais un article', () => {
  assert.ok(!isGuide({ title: 'Saison Cabaret : découvrez le programme parisien', slots: [{ start: new Date(), end: new Date() }] }));
});
test('Ce week-end ne garde pas les articles sans horaire (Sorties ne change pas)', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /eventsOfDay\(d\.date, \(e\) => isExpo\(e\) && !isGuide\(e\)\)/);
});
