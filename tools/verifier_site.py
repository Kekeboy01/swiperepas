#!/usr/bin/env python3
"""Vérifie le site avant publication (sans rien modifier).

Erreurs (code de sortie 1) :
  - fichier local cité par une page (index.html, admin.html…) ou par service-worker.js, mais absent ;
  - JavaScript chargé par une page avec une erreur de syntaxe (si Node est installé) ;
  - fichier JSON de data/ ou manifeste illisible.
Avertissements :
  - script ou feuille de style d'index.html absent de la liste hors ligne du service worker,
    ou présent avec un autre ?v= (le téléphone garderait l'ancienne version hors ligne).

Usage : python3 tools/verifier_site.py [--racine DOSSIER]
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

PAGES = ["index.html", "admin.html", "conditions.html", "confidentialite.html", "fonctionnalites.html", "404.html"]
REF_HTML = re.compile(r'''(?:src|href)\s*=\s*["']([^"'#]+)["']''', re.I)
REF_SW = re.compile(r"""['"](\./[^'"]*)['"]""")


def local(ref):
    """Chemin local d'une référence, ou None si elle pointe ailleurs."""
    if re.match(r"^(?:[a-z]+:|//)", ref, re.I):
        return None
    chemin, _, version = ref.partition("?")
    chemin = chemin.lstrip("/")
    if chemin.startswith("./"):
        chemin = chemin[2:]
    return chemin, version


def verifier(racine):
    erreurs, avert = [], []
    scripts_index = {}  # chemin -> ?v d'index.html (js et css)

    for page in PAGES:
        p = racine / page
        if not p.exists():
            continue
        for ref in REF_HTML.findall(p.read_text(encoding="utf-8")):
            loc = local(ref)
            if not loc or not loc[0]:
                continue
            chemin, version = loc
            if not (racine / chemin).is_file():
                erreurs.append(f"{page} : fichier absent « {chemin} »")
            elif page == "index.html" and chemin.endswith((".js", ".css")):
                scripts_index[chemin] = version

    sw = racine / "service-worker.js"
    hors_ligne = {}
    if sw.exists():
        for ref in REF_SW.findall(sw.read_text(encoding="utf-8")):
            chemin, version = local(ref)
            if chemin and not (racine / chemin).is_file():
                erreurs.append(f"service-worker.js : fichier absent « {chemin} »")
            hors_ligne[chemin] = version
        for chemin, version in sorted(scripts_index.items()):
            if chemin not in hors_ligne:
                avert.append(f"service-worker.js : « {chemin} » chargé par index.html mais pas gardé hors ligne")
            elif hors_ligne[chemin] != version:
                avert.append(f"service-worker.js : « {chemin} » en ?{hors_ligne[chemin]} au lieu de ?{version} (index.html)")

    node = shutil.which("node")
    if node:
        for chemin in sorted(c for c in scripts_index if c.endswith(".js")):
            if not (racine / chemin).is_file():
                continue
            r = subprocess.run([node, "--check", str(racine / chemin)], capture_output=True, text=True)
            if r.returncode:
                detail = (r.stderr.strip().splitlines() or ["?"])[-1]
                erreurs.append(f"{chemin} : erreur de syntaxe JavaScript ({detail})")
    else:
        avert.append("Node absent : syntaxe JavaScript non vérifiée")

    for p in sorted((racine / "data").glob("*.json")) + [racine / "manifest.webmanifest"]:
        if p.exists():
            try:
                json.loads(p.read_text(encoding="utf-8"))
            except (ValueError, UnicodeDecodeError) as e:
                erreurs.append(f"{p.relative_to(racine)} : JSON illisible ({e})")

    return erreurs, avert


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--racine", default=str(Path(__file__).resolve().parent.parent))
    a = ap.parse_args()
    erreurs, avert = verifier(Path(a.racine))
    for e in erreurs:
        print("ERREUR", e)
    for w in avert:
        print("AVERTISSEMENT", w)
    print(f"Bilan : {len(erreurs)} erreur(s), {len(avert)} avertissement(s).")
    sys.exit(1 if erreurs else 0)


if __name__ == "__main__":
    main()
