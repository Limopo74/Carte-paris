// v665 (mon « Tout conseillé » du 2 déc.) : Mode crise rangé dans ⋯ Plus dit s'il est allumé :
// le mot « allumé » à droite et la bande jaune et noir à gauche, liée à html[data-crise] (donc absente en Abri). Jamais de rouge.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');

test('la ligne Mode crise de ⋯ Plus dit « allumé » et porte la bande, seulement mode allumé', () => {
  const more = app.slice(app.indexOf('function openMore('), app.indexOf('function closeMore('));
  assert.match(more, /const crisisOn = t === 'crise' && Boolean\(crisis\);/);
  assert.match(more, /crisisOn \? 'allumé' : ''/);
  assert.match(more, /\$\{crisisOn \? ' crisis-on' : ''\}`/);
});

test('la bande suit les bandes de l\'écran (jaune et noir, pas en Abri), sans rouge', () => {
  const r = css.slice(css.indexOf('html[data-crise] .more-item.crisis-on::before'));
  const rule = r.slice(0, r.indexOf('}') + 1);
  assert.match(rule, /var\(--crisis-a\)/);
  assert.match(rule, /var\(--crisis-b\)/);
  assert.doesNotMatch(rule, /--danger/);
  assert.match(app, /function markCrisis\(\) \{ const r = document\.documentElement; if \(crisis && crisis\.k !== 'abri'\) r\.dataset\.crise/);
});

// v668 (ma demande du 2 déc.) : la ligne Mode crise de ⋯ Plus est toujours en rouge (texte et icône), exception écrite dans CHARTE.md.
test('Mode crise en rouge dans ⋯ Plus, allumé ou non', () => {
  const more = app.slice(app.indexOf('function openMore('), app.indexOf('function closeMore('));
  assert.match(more, /\$\{t === 'crise' \? ' more-crise' : ''\}/);
  assert.match(css, /\.more-item\.more-crise, \.more-item\.more-crise \.more-ico \{ color: var\(--danger\); \}/);
  const charte = readFileSync(new URL('../CHARTE.md', import.meta.url), 'utf8');
  assert.match(charte, /ligne Mode crise du panneau ⋯ Plus s'écrit en rouge/);
});
