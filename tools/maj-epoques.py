#!/usr/bin/env python3
"""Fabrique data/epoques.json : l'époque de construction des immeubles, par carreaux de 50 m (v714, mon choix 3A du 3 déc. 2026).

Usage, depuis la racine du dépôt (le robot le lance ; il lit lui-même la source, environ 130 pages) :
  python3 -I tools/maj-epoques.py AAAA-MM-JJ

Source : Apur, « Emprise bâtie Paris » (ODbL), service carto2.apur.org, champs c_perconst (période, 11 postes, légende du
géocatalogue de l'Apur lue le 3 déc. 2026) et an_const (année, souvent arrondie : jamais affichée).
L'Apur prévient que la donnée convient à un usage statistique, pas à un bâtiment pris seul : on ne dit donc jamais l'époque
d'un immeuble, seulement celle des immeubles autour, et seulement quand elle est nette :
  - un bâtiment compte si sa période est connue et si son année (quand elle existe) tombe dans cette période ;
  - pour chaque carreau de 50 m, on regarde le carreau et ses 8 voisins (environ 75 m autour) ;
  - on n'écrit le carreau que si 8 bâtiments au moins y comptent et qu'une même période en fait 60 % au moins.
Si la source a changé (moins de 50 000 bâtiments lus ou moins de 2 000 carreaux), rien n'est écrit : le fichier d'avant reste.
"""
import json, sys, time
from urllib.parse import urlencode
from urllib.request import urlopen, Request

TODAY = sys.argv[1]
URL = 'https://carto2.apur.org/apur/rest/services/OPENDATA/EMPRISE_BATIE_PARIS/MapServer/0/query'
SOURCE = '« Emprise bâtie Paris » (Apur, licence ODbL), période de construction'
# Légende de c_perconst (géocatalogue de l'Apur) : code → (première année, dernière année, mots affichés)
PERIODS = {1: (0, 1800, 'avant 1800'), 2: (1801, 1850, 'entre 1801 et 1850'), 3: (1851, 1914, 'entre 1851 et 1914'),
           5: (1915, 1939, 'entre 1915 et 1939'), 6: (1940, 1967, 'entre 1940 et 1967'), 7: (1968, 1975, 'entre 1968 et 1975'),
           8: (1976, 1981, 'entre 1976 et 1981'), 9: (1982, 1989, 'entre 1982 et 1989'), 10: (1990, 1999, 'entre 1990 et 1999'),
           11: (2000, 2007, 'entre 2000 et 2007'), 12: (2008, 2100, 'depuis 2008')}
LAT0, LNG0, DLAT, DLNG = 48.80, 2.20, 0.00045, 0.00068  # carreaux d'environ 50 m sur 50 m (doit rester égal à js/epoques.js)
MIN_N, MIN_SHARE = 8, 0.6

def page(last):
    q = urlencode({'where': f'OBJECTID > {last}', 'outFields': 'OBJECTID,c_perconst,an_const', 'orderByFields': 'OBJECTID',
                   'returnGeometry': 'true', 'outSR': '4326', 'geometryPrecision': '5', 'resultRecordCount': '1000', 'f': 'json'})
    for essai in range(4):
        try:
            with urlopen(Request(f'{URL}?{q}', headers={'User-Agent': 'carte-paris-robot'}), timeout=120) as r:
                return json.load(r)
        except Exception as e:  # noqa: BLE001 - on réessaie, puis on abandonne sans rien écrire
            print(f'Époques : page après {last}, essai {essai + 1} : {e}')
            time.sleep(15)
    sys.exit('Époques : la source ne répond plus, rien écrit')

counts, last, n = {}, 0, 0
while True:
    d = page(last)
    feats = d.get('features') or []
    if not feats: break
    for f in feats:
        a = f.get('attributes') or {}
        last = max(last, int(a.get('OBJECTID') or 0))
        c, y = a.get('c_perconst'), a.get('an_const')
        if c not in PERIODS: continue
        lo, hi, _ = PERIODS[c]
        if isinstance(y, int) and not lo <= y <= hi: continue  # l'année contredit la période : on ne compte pas ce bâtiment
        pts = [p for ring in (f.get('geometry') or {}).get('rings') or [] for p in ring]
        if not pts: continue
        lng, lat = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
        cell = (int((lat - LAT0) // DLAT), int((lng - LNG0) // DLNG))
        counts.setdefault(cell, {}); counts[cell][c] = counts[cell].get(c, 0) + 1
        n += 1
    if not d.get('exceededTransferLimit') and len(feats) < 1000: break

out = {}
for (i, j) in counts:
    tot = {}
    for di in (-1, 0, 1):
        for dj in (-1, 0, 1):
            for c, k in counts.get((i + di, j + dj), {}).items(): tot[c] = tot.get(c, 0) + k
    s = sum(tot.values())
    if s < MIN_N: continue
    c, k = max(tot.items(), key=lambda kv: kv[1])
    if k / s >= MIN_SHARE: out[f'{i}_{j}'] = c
print(f'Époques : {n} bâtiments comptés, {len(out)} carreaux nets sur {len(counts)}')
if n < 50000 or len(out) < 2000:
    sys.exit('Époques : trop peu de données, rien écrit (source changée ?)')
json.dump({'source': SOURCE, 'updated': TODAY, 'grid': [LAT0, LNG0, DLAT, DLNG], 'p': {str(k): v[2] for k, v in PERIODS.items()},
           'c': dict(sorted(out.items()))}, open('data/epoques.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
