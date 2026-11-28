#!/usr/bin/env python3
"""Récupère la population municipale de Paris et de ses 20 arrondissements."""
import argparse
import json
from pathlib import Path
import re
from urllib.parse import urlencode
from urllib.request import urlopen

MELODI = "https://api.insee.fr/melodi/data/DS_POPULATIONS_REFERENCE"
PARIS = "COM-75056"
TERRITORIES = {f"ARM-751{n:02d}": n for n in range(1, 21)}


def municipal_population():
    query = urlencode({"GEO": [PARIS, *TERRITORIES], "POPREF_MEASURE": "PMUN", "maxResult": 1000}, doseq=True)
    with urlopen(f"{MELODI}?{query}", timeout=60) as response:
        reply = json.load(response)
    if reply["paging"].get("next"):
        raise ValueError("Le jeu de populations continue sur une autre page.")
    years = {}
    for row in reply["observations"]:
        dims = row["dimensions"]
        if dims["POPREF_MEASURE"] != "PMUN":
            raise ValueError("Indicateur différent de la population municipale.")
        geo = re.sub(r"^[0-9]{4}-", "", dims["GEO"])
        period = int(dims["TIME_PERIOD"])
        value = row["measures"]["OBS_VALUE_NIVEAU"]["value"]
        places = years.setdefault(period, {})
        if geo in places or geo not in (PARIS, *TERRITORIES) or not (value > 0 and value == int(value)):
            raise ValueError(f"Population municipale non exploitable pour {geo}, {period}.")
        places[geo] = int(value)
    if not years:
        raise ValueError("Aucune population municipale reçue.")
    year = max(years)
    places = years[year]
    if set(places) != {PARIS, *TERRITORIES}:
        raise ValueError(f"Population municipale {year} incomplète.")
    arrs = {n: places[geo] for geo, n in TERRITORIES.items()}
    if sum(arrs.values()) != places[PARIS]:
        raise ValueError("Le total des 20 arrondissements doit correspondre à Paris.")
    return {"year": year, "paris": places[PARIS], "arrs": arrs}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=Path("data/sante-population.json"))
    args = parser.parse_args()
    data = municipal_population()
    if args.out.exists() and data["year"] < json.loads(args.out.read_text(encoding="utf-8"))["year"]:
        raise ValueError("La population municipale publiée est plus récente.")
    args.out.write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Population municipale {data['year']} : {data['paris']} habitants dans les 20 arrondissements.")


if __name__ == "__main__":
    main()
