#!/usr/bin/env python3
"""Fabrique data/seine.json : le contour de l'eau de la Seine dans Paris, pour qu'Où suis-je ? dise « Sur la Seine » sur un
bateau (v697, idée claude/idee-seine-bateau.md, mes choix du 3 déc.). Calculé une fois par le robot « Contour de la Seine » ;
le téléphone ne demande rien à l'IGN.

Usage, depuis la racine du dépôt :
  python3 -I tools/maj-seine.py surfaces.geojson AAAA-MM-JJ [sortie]

Entrée : la réponse GeoJSON du service WFS de l'IGN (Géoplateforme, BD TOPO, couche surface_hydrographique, Licence Ouverte),
pour le rectangle de Paris (coordonnées longitude, latitude ; voir .github/workflows/maj-seine.yml). Sont gardées les surfaces
de nature « Ecoulement naturel » ; réunies (bibliothèque shapely), coupées au rectangle du fleuve dans Paris (du pont du
Garigliano au pont National, avec 600 m de marge), puis seulement les morceaux qui contiennent le milieu d'un des huit ponts de
contrôle (CHECK, ci-dessous) : ni la Marne, ni les bassins. Contour simplifié à 2 m ; trous de plus de 200 m² gardés
(les îles), les plus petits retirés (piles de pont).
Si la source a changé (aucune surface, un pont de contrôle hors de l'eau, surface hors de 0,8 à 5 km²), rien n'est écrit.
"""
import json, math, sys

from shapely.geometry import shape, box, Point, Polygon, MultiPolygon
from shapely.ops import unary_union, transform

SRC, TODAY = sys.argv[1], sys.argv[2]
OUT = sys.argv[3] if len(sys.argv) > 3 else 'data/seine.json'
SOURCE = 'IGN, BD TOPO (surface hydrographique), Licence Ouverte'
R = 6371008.8
K = math.cos(math.radians(48.85))
# Le fleuve dans Paris, avec 600 m de marge (degrés : longitude, latitude)
BOX = (2.2600, 48.8220, 2.3950, 48.8700)
# Milieu de huit ponts qui ne touchent pas une île (plan des rues, 3 déc. 2026), de l'aval vers l'amont : chacun doit tomber
# dans l'eau gardée (un morceau du fleuve classé autrement par l'IGN ferait un trou : rien n'est écrit)
CHECK = {'pont du Garigliano': (2.26838, 48.83933), 'pont Mirabeau': (2.27571, 48.84658), 'pont d\'Iéna': (2.29208, 48.85981),
         'pont Alexandre-III': (2.31366, 48.86367), 'pont Royal': (2.32993, 48.86013), 'pont des Arts': (2.33758, 48.85845),
         'pont d\'Austerlitz': (2.36616, 48.84493), 'pont de Tolbiac': (2.38106, 48.83293)}

def to_m(x, y, z=None):
    return (math.radians(x) * R * K, math.radians(y) * R)

def to_deg(x, y, z=None):
    return (math.degrees(x / (R * K)), math.degrees(y / R))

def flat(g):
    return transform(lambda x, y, z=None: (x, y), g)

src = json.load(open(SRC, encoding='utf-8'))
parts = []
for f in src.get('features', []):
    if (f.get('properties') or {}).get('nature') != 'Ecoulement naturel' or not f.get('geometry'): continue
    try:
        g = transform(to_m, flat(shape(f['geometry'])))
    except Exception:
        continue
    if not g.is_valid: g = g.buffer(0)
    if not g.is_empty: parts.append(g)
if not parts:
    sys.exit('Seine : aucune surface « Ecoulement naturel » dans la réponse : fichier d\'avant gardé')

clip = transform(to_m, box(*BOX))
u = unary_union(parts).intersection(clip)
polys = list(u.geoms) if isinstance(u, MultiPolygon) else [u]
polys = [p for p in polys if isinstance(p, Polygon)]
checks = {n: transform(to_m, Point(*c)) for n, c in CHECK.items()}
keep = [p for p in polys if any(p.contains(c) for c in checks.values())]
missing = [n for n, c in checks.items() if not any(p.contains(c) for p in keep)]
if missing:
    sys.exit(f'Seine : {", ".join(missing)} hors de l\'eau, la source a peut-être changé : fichier d\'avant gardé')
keep = [p.simplify(2) for p in keep]
area = sum(p.area for p in keep) / 1e6
if not 0.8 <= area <= 5:
    sys.exit(f'Seine : surface de {area:.2f} km², hors de 0,8 à 5 : fichier d\'avant gardé')

def ring(r):
    pts = [to_deg(x, y) for x, y in r.coords][:-1]  # le dernier point répète le premier
    return [[round(lat, 5), round(lng, 5)] for lng, lat in pts]

zones = []
for p in sorted(keep, key=lambda p: -p.area):
    holes = [h for h in p.interiors if Polygon(h).area >= 200]
    zones.append([ring(p.exterior)] + [ring(h) for h in holes])

json.dump({'source': SOURCE, 'updated': TODAY, 'km2': round(area, 2), 'zones': zones}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'Seine : {len(parts)} surfaces, {len(zones)} morceau(x) gardé(s), {area:.2f} km², {sum(len(z) - 1 for z in zones)} île(s), {sum(len(r) for z in zones for r in z)} points')
