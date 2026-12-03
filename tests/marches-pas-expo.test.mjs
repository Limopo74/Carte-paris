// v705 (mon choix 3A du 3 déc. 2026) : marchés, pop-up et sorties « Gourmand » ne sont pas des expos ; ils vont dans Autres sorties.
// Vrais cas de l'agenda du 5-6 déc. 2026, rangés en Expos avant.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isExpo } from '../js/art.js';
import { genreOf } from '../js/events.js';

const g = (title, tags) => { const e = { title, tags }; return genreOf(e, { expo: isExpo(e) }); };
test('vrais cas : plus dans Expos, dans Autres sorties', () => {
  assert.equal(g('Marché de Noël créatif & original aux Batignolles', 'Art contemporain;Loisirs;Peinture'), null);
  assert.equal(g('Marché de Noël de l’illustration', 'Art contemporain'), null);
  assert.equal(g('Ne manquez pas le pop-up de Noël à la Galerie des Ateliers de Paris', 'Balade urbaine;Gourmand;Loisirs'), null);
  assert.equal(g('La cuisine des Pouilles', 'Art contemporain;Gourmand;Littérature'), null);
});
test('les vraies expos restent des expos', () => {
  assert.equal(g('Exposition « Les marchés de Paris »', 'Expo;Histoire'), 'expo');
  assert.equal(g('Sport seniors en plein air : Gym douce et marche sportive par le KIOSQUE SPORTIF', 'Sport'), 'sport', 'la marche n\'est pas un marché');
  assert.equal(g('Le marché de l\'art contemporain', 'Art contemporain;Expo'), 'expo');
  assert.equal(g('Yu Nishimura Towards a Sea', 'Art contemporain;Nature'), 'expo');
  assert.equal(g('Exposition « Kerry James Marshall. The Histories »', 'Expo;Peinture'), 'expo');
});
