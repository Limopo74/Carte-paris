// v599 (mon choix 6A du 1er déc. 2026, repris de la V580) : Favoris vide ou plein ; catégories écartées grisées.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');

test('Favoris dans la barre : icône pleine seulement quand le filtre est allumé', () => {
  assert.match(app, /make: \(\) => chip\(glyph\(state\.fav\.icon, \{ filled: favOnly, size: 20 \}\), favOnly,/);
  assert.doesNotMatch(app, /chip\(glyph\(state\.fav\.icon, \{ filled: true, size: 20 \}\), favOnly/);
});

test('Catégorie écartée par le filtre : pictogramme grisé, sans sa couleur, par jetons', () => {
  assert.match(app, /if \(filterCats\.size && !filterCats\.has\(c\.id\)\) \{ dot\.classList\.add\('cat-ico-off'\); dot\.style\.background = ''; \}/);
  assert.match(css, /\.cat-ico\.cat-ico-off \{ background: var\(--btn\); color: var\(--muted\); border-color: currentColor; box-shadow: none; \}/);
});
