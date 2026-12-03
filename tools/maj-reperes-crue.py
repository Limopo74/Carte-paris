#!/usr/bin/env python3
"""Fabrique data/reperes-crue.json : les repères de crue de Paris (v717, mes choix 3A du 3 déc. 2026 : robot, toutes les crues).

Usage, depuis la racine du dépôt :
  python3 -I tools/maj-reperes-crue.py export.csv AAAA-MM-JJ

Entrée : l'export CSV de la plateforme nationale des repères de crues (département 75, licence Etalab 2.0),
séparé par des points-virgules : Description ; X (WGS84) ; Y (WGS84) ; … ; Expertise géolocalisation ; Nature du repère ; Année ; …
Gardés : les repères dont la position tombe dans un des 20 arrondissements (data/arrondissements.json ; l'export range
aussi sous « Paris » des repères de la Marne à Saint-Maurice), avec une année lisible, et dont la position n'est pas
jugée douteuse, approximative ou invraisemblable par la plateforme.
La hauteur de l'eau n'est jamais recopiée : les sources ne sont pas d'accord sur celle de 1910 (js/crue.js).
Si la source a changé (moins de 60 repères gardés), rien n'est écrit : le fichier d'avant reste.
"""
import csv, io, json, re, sys

SRC, TODAY = sys.argv[1], sys.argv[2]
SOURCE = 'Plateforme nationale collaborative des repères de crues (reperesdecrues.developpement-durable.gouv.fr), licence Etalab 2.0'
MIN_KEPT = 60
BAD_GEO = re.compile(r'douteu|invraisembl|approxim|fausse', re.I)


def rings():
    arr = json.load(open('data/arrondissements.json', encoding='utf8'))['arr']
    return [r for a in arr for r in a['rings']]


def inside(ring, x, y):
    c = False
    for i in range(len(ring)):
        x1, y1 = ring[i - 1]
        x2, y2 = ring[i]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            c = not c
    return c


def num(s):
    try:
        return float(str(s).replace(',', '.'))
    except ValueError:
        return None


def clean(s):
    s = re.sub(r'\s+', ' ', str(s or '')).strip().rstrip('.')
    return s[:1].upper() + s[1:] if s else ''


raw = open(SRC, 'rb').read().decode('utf-8-sig', errors='replace')
rows = list(csv.DictReader(io.StringIO(raw), delimiter=';'))
paris = rings()
out, seen = [], set()
for r in rows:
    x, y = num(r.get('X (WGS84)')), num(r.get('Y (WGS84)'))
    if x is None or y is None or not (2.2 < x < 2.5 and 48.8 < y < 48.91):
        continue
    if not any(inside(rg, x, y) for rg in paris):
        continue
    if BAD_GEO.search(r.get('Expertise géolocalisation') or ''):
        continue
    m = re.fullmatch(r'\s*(\d{4})\s*', r.get('Année') or '')
    year = int(m.group(1)) if m else 0
    if not 1500 <= year <= int(TODAY[:4]):
        continue
    desc = clean(r.get('Description'))
    if not desc:
        continue
    nature = clean(r.get('Nature du repère'))
    key = (round(y, 5), round(x, 5), year)
    if key in seen:
        continue
    seen.add(key)
    out.append([round(y, 6), round(x, 6), year, nature, desc])

if len(out) < MIN_KEPT:
    sys.exit(f'Repères de crue : seulement {len(out)} repères gardés sur {len(rows)}, rien écrit (source changée ?)')
out.sort(key=lambda e: (e[0], e[1], e[2]))
json.dump({'source': SOURCE, 'updated': TODAY, 'r': out}, open('data/reperes-crue.json', 'w', encoding='utf8'),
          ensure_ascii=False, separators=(',', ':'))
print(f'{len(out)} repères de crue dans Paris écrits dans data/reperes-crue.json ({len(rows)} lignes lues)')
