#!/usr/bin/env python3
"""Fabrique data/stations-noms.json : la voie qui a donné son nom à chaque station de métro (v714, mon choix 3A du 3 déc. 2026).

Usage, depuis la racine du dépôt :
  python3 -I tools/maj-stations-noms.py reponse-sparql.json AAAA-MM-JJ

Entrée : la réponse JSON de Wikidata (CC0) à la requête du robot : stations du réseau du métro de Paris (P16 = Q50716)
avec « nommé d'après » (P138) vers une voie, une place, une porte ou un pont (libellés français ?sL et ?xL).
L'appli n'affiche une voie que si data/voies.json (Ville de Paris) en donne l'origine : la phrase vient toujours de la Ville.
Si la source a changé (moins de 100 stations lisibles), rien n'est écrit : le fichier d'avant reste.
"""
import json, re, sys, unicodedata

SRC, TODAY = sys.argv[1], sys.argv[2]
SOURCE = "Wikidata (« nommé d'après », stations du métro de Paris, CC0) ; l'origine du nom vient de data/voies.json (Ville de Paris)"

def skey(s):
    """La même clé que js/noms-stations.js (stationKey) : sans accents, minuscules, tirets, tirets longs et espaces réunis."""
    s = ''.join(c for c in unicodedata.normalize('NFD', str(s or '')) if not '̀' <= c <= 'ͯ').lower()
    s = re.sub("[’`´]", "'", s)
    return re.sub(r'[\s\-‐‑–—]+', ' ', s).strip()

rows = json.load(open(SRC, encoding='utf8')).get('results', {}).get('bindings', [])
out = {}
for r in rows:
    st, voie = r.get('sL', {}).get('value', ''), r.get('xL', {}).get('value', '')
    k = skey(st)
    if k and voie and voie not in out.setdefault(k, []): out[k].append(voie)
if len(out) < 100:
    sys.exit(f'Noms des stations : seulement {len(out)} stations lisibles, rien écrit (source changée ?)')
json.dump({'source': SOURCE, 'updated': TODAY, 's': dict(sorted(out.items()))}, open('data/stations-noms.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(f'{len(out)} stations avec la voie qui leur a donné leur nom écrites dans data/stations-noms.json')
