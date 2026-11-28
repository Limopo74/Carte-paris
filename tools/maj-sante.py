#!/usr/bin/env python3
"""Agrège la BPE géolocalisée de l'Insee par arrondissement et quartier administratif."""
import argparse
from collections import Counter
import csv
from contextlib import contextmanager
import io
import json
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

QUARTIERS = "https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/quartier_paris/exports/geojson"
GROUPS = {
    "D1": "Hôpitaux, centres et services de santé",
    "D2": "Médecins et soins en cabinet",
    "D3": "Laboratoires, pharmacies et autres services",
    "D4": "Services pour personnes âgées",
    "D6": "Services pour personnes handicapées",
}
LABELS = {
    "D101": "Hôpitaux et cliniques de court séjour",
    "D115": "Protection maternelle et infantile (PMI)",
    "D265": "Médecins généralistes",
    "D277": "Chirurgiens-dentistes",
    "D279": "Kinésithérapeutes",
    "D302": "Laboratoires d’analyses (prises de sang)",
}


@contextmanager
def bpe_rows(path):
    if path.suffix.lower() == ".zip":
        with ZipFile(path) as archive:
            member, = (name for name in archive.namelist() if name.lower().endswith(".csv"))
            with archive.open(member) as data:
                yield csv.DictReader(io.TextIOWrapper(data, encoding="utf-8-sig"), delimiter=";")
    else:
        with path.open(encoding="utf-8-sig", newline="") as data:
            yield csv.DictReader(data, delimiter=";")


def inside_ring(lon, lat, ring):
    inside = False
    x0, y0 = ring[-1]
    for x1, y1 in ring:
        cross = (lon - x0) * (y1 - y0) - (lat - y0) * (x1 - x0)
        if cross == 0 and min(x0, x1) <= lon <= max(x0, x1) and min(y0, y1) <= lat <= max(y0, y1):
            return True
        if (y0 > lat) != (y1 > lat) and lon < x0 + (lat - y0) * (x1 - x0) / (y1 - y0):
            inside = not inside
        x0, y0 = x1, y1
    return inside


def inside_polygon(lon, lat, rings):
    return inside_ring(lon, lat, rings[0]) and not any(
        inside_ring(lon, lat, ring) for ring in rings[1:]
    )


def quartiers_geo(path):
    if path:
        data = json.loads(path.read_text(encoding="utf-8"))
    else:
        with urlopen(QUARTIERS, timeout=60) as response:
            data = json.load(response)
    districts = {n: {} for n in range(1, 21)}
    for feature in data["features"]:
        p = feature["properties"]
        n, identifier = int(p["c_ar"]), int(p["c_qu"])
        geom = feature["geometry"]
        if geom["type"] not in ("Polygon", "MultiPolygon"):
            raise ValueError(f"Géométrie inconnue pour le quartier {identifier}")
        polygons = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
        districts[n][identifier] = (p["l_qu"], polygons, Counter())
    if any(len(quarters) != 4 for quarters in districts.values()):
        raise ValueError("Les 80 quartiers administratifs sont requis.")
    return districts


def aggregate(bpe, types, quartiers, year):
    districts = quartiers_geo(quartiers)
    arr_counts = {n: Counter() for n in districts}
    exclusions = Counter()
    with types.open(encoding="utf-8-sig", newline="") as source:
        categories = {row["TYPEQU"]: (row["SDOM"], LABELS.get(row["TYPEQU"]) or
                      " ".join(row["LIBELLE_TYPEQU"].split()).capitalize())
                      for row in csv.DictReader(source) if row["SDOM"] in GROUPS}
    with bpe_rows(bpe) as rows:
        for row in rows:
            code, commune = row["TYPEQU"], row["DEPCOM"]
            if code not in categories or row["DEP"] != "75":
                continue
            n = int(commune) - 75100
            if n not in districts or int(row["AN"]) != year:
                raise ValueError(f"Millésime ou arrondissement inattendu : {row['AN']}, {commune}")
            arr_counts[n][code] += 1
            if row["QUALITE_XY"] not in ("A", "B"):
                exclusions["precision"] += 1
                continue
            lon, lat = float(row["LONGITUDE"]), float(row["LATITUDE"])
            matches = [counts for _, polygons, counts in districts[n].values() if
                       any(inside_polygon(lon, lat, polygon) for polygon in polygons)]
            if len(matches) == 1:
                matches[0][code] += 1
            else:
                exclusions["limites"] += 1

    paris = sum(arr_counts.values(), Counter())
    paris_quarters = sum((counts for q in districts.values() for _, _, counts in q.values()), Counter())
    if any(not counts for counts in arr_counts.values()) or any(
        not counts for q in districts.values() for _, _, counts in q.values()
    ):
        raise ValueError("Couverture incomplète des arrondissements ou des quartiers.")
    assert sum(paris.values()) == sum(paris_quarters.values()) + sum(exclusions.values())
    return {
        "year": year,
        "groups": [{"label": label, "types": {code: name for code, (key, name) in categories.items()
                    if key == group and paris[code]}} for group, label in GROUPS.items()],
        "paris": dict(sorted(paris.items())),
        "parisQuarters": dict(sorted(paris_quarters.items())),
        "excluded": dict(exclusions),
        "arrs": {n: {"counts": dict(sorted(arr_counts[n].items())), "quarters": {
            identifier: {"name": name, "counts": dict(sorted(counts.items()))}
            for identifier, (name, _, counts) in sorted(quarters.items())
        }} for n, quarters in districts.items()},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("bpe", type=Path, help="Fichier détail BPE géolocalisé (CSV ou ZIP)")
    parser.add_argument("types", type=Path, help="Table de passage TYPEQU / SDOM de l’Insee")
    parser.add_argument("--quartiers", type=Path, help="GeoJSON de Paris Data (API par défaut)")
    parser.add_argument("--year", type=int, default=2025)
    parser.add_argument("--out", type=Path, default=Path("data/sante-paris.json"))
    args = parser.parse_args()
    data = aggregate(args.bpe, args.types, args.quartiers, args.year)
    args.out.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{sum(data['paris'].values())} entrées à Paris, {sum(data['parisQuarters'].values())} par quartier.")


if __name__ == "__main__":
    main()
