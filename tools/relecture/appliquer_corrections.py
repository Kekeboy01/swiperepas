#!/usr/bin/env python3
"""Applique un ou plusieurs fichiers de corrections à data/recettes.json.

C'est le seul script qui écrit le catalogue. Il refuse un fichier si une
recette a changé de titre depuis la relecture (numéro décalé ou recette déjà
modifiée par ailleurs), et il ne retire jamais de ligne.

    python3 tools/relecture/appliquer_corrections.py tools/relecture/corrections/lot-01.json
"""
import argparse, json, os, sys

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def appliquer(cat, corr):
    n_modif = 0
    for num, c in corr["recettes"].items():
        i = int(num)
        if i >= len(cat):
            raise SystemExit(f"n° {i} hors du catalogue")
        if cat[i][1] != c["titre"]:
            raise SystemExit(f"n° {i} : titre « {cat[i][1]} » au lieu de « {c['titre']} », fichier refusé")
        for k, v in c["champs"].items():
            k = int(k)
            if not 0 <= k < 12:
                raise SystemExit(f"n° {i} : champ {k} invalide")
            if cat[i][k] != v:
                cat[i][k] = v
                n_modif += 1
    return n_modif


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("fichiers", nargs="+")
    ap.add_argument("--catalogue", default=os.path.join(RACINE, "data", "recettes.json"))
    a = ap.parse_args(argv)
    with open(a.catalogue, encoding="utf-8") as f:
        cat = json.load(f)
    avant = len(cat)
    total = 0
    for chemin in a.fichiers:
        with open(chemin, encoding="utf-8") as f:
            corr = json.load(f)
        n = appliquer(cat, corr)
        total += n
        print(f"{chemin} : {len(corr['recettes'])} recettes, {n} champs modifiés")
    assert len(cat) == avant
    with open(a.catalogue, "w", encoding="utf-8") as f:
        f.write(json.dumps(cat, ensure_ascii=False, separators=(",", ":")))
    print(f"Catalogue écrit : {len(cat)} lignes, {total} champs modifiés.")


if __name__ == "__main__":
    main()
