#!/usr/bin/env python3
"""Relecture des recettes « catalogue-test-synthetique », par lots.

Ce script NE MODIFIE PAS data/recettes.json. Il produit un fichier de
corrections (JSON) pour un lot ; seul tools/relecture/appliquer_corrections.py
écrit dans le catalogue.

    python3 tools/relecture/relire_synthetiques.py --lot 1 \
        --sortie tools/relecture/corrections/lot-01.json --rapport lot-01.md

Un lot = 200 recettes synthétiques actives, dans l'ordre des numéros
(lot 1 = les 200 premières, etc.). La liste est figée au premier passage
dans tools/relecture/lots-synthetiques.json pour que les lots ne bougent
pas quand des recettes partent en quarantaine.
"""
import argparse, json, os, re, sys, datetime, collections

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, os.path.dirname(ICI))
from verifier_catalogue import calculer_nutrition  # noqa: E402

TAILLE_LOT = 200
SOURCE = "catalogue-test-synthetique"
FICHIER_LOTS = os.path.join(ICI, "lots-synthetiques.json")

SAUCE_TOMATE_DANS_POELE = (" Verse ensuite les tomates concassées, sale un peu et laisse mijoter 15 min "
                           "à feu doux, en remuant de temps en temps : la sauce épaissit et perd son acidité.")
ETAPE_SAUCE_TOMATE = ("Prépare la sauce tomate dans une petite casserole : chauffe un filet d’huile, verse les tomates "
                      "concassées, sale un peu et laisse mijoter 15 min à feu doux en remuant de temps en temps : "
                      "la sauce épaissit et perd son acidité. Garde-la au chaud sur feu très doux.")
MOUTARDE_POELE = ("Hors du feu, ajoute la moutarde avec 2 ou 3 cuillères d’eau (ou d’eau de cuisson) et "
                  "mélange pour faire une petite sauce qui nappe.")
PAPRIKA_POELE = "Baisse le feu et saupoudre le paprika la dernière minute (il devient amer s’il brûle)."
CURRY_FROTTE = "rotte la viande avec le curry et un filet d’huile."
AIL_POELE = "Ajoute l’ail haché la dernière minute, sans le laisser brûler."

# Légumes : portions trop petites pour 4 (75 à 90 g par personne)
LEGUMES_PLUS = {("épinards", "300", "g"): "600", ("haricots verts", "350", "g"): "600",
                ("courgettes", "2", "pce"): "3"}

REMPLACEMENTS = [  # (code, ancien, nouveau)
    ("accord", "la dinde hachée et émiette-le", "la dinde hachée et émiette-la"),
    ("accord", "Signe que c’est prêt : translucide et dorée, encore un peu ferme.",
     "Signe que c’est prêt : translucides et dorées, encore un peu fermes."),
    ("accord", "Signe que c’est prêt : fondant et légèrement caramélisé.",
     "Signe que c’est prêt : fondants et légèrement caramélisés."),
    ("tomates_rôties", "Signe que c’est prêt : rôtie : peau plissée et légèrement colorée.",
     "Signe que c’est prêt : peau plissée et légèrement colorée."),
    ("parenthèses", "les poivrons dans une autre poêle (en lanières, feu moyen-vif)",
     "les poivrons dans une autre poêle à feu moyen-vif"),
    ("parenthèses", "à la poêle les poivrons (en lanières, feu moyen-vif)", "à la poêle les poivrons à feu moyen-vif"),
    ("parenthèses", "les courgettes dans une autre poêle (à feu vif sans couvrir)",
     "les courgettes dans une autre poêle à feu vif, sans couvrir"),
    ("parenthèses", "à la poêle les courgettes (à feu vif sans couvrir)", "à la poêle les courgettes à feu vif, sans couvrir"),
    ("parenthèses", "les épinards dans une autre poêle (frais : à la poêle jusqu’à ce qu’ils tombent ; surgelés : "
     "laisser décongeler et bien presser)", "les épinards dans une autre poêle jusqu’à ce qu’ils tombent"),
    ("parenthèses", "à la poêle les épinards (frais : à la poêle jusqu’à ce qu’ils tombent ; surgelés : laisser "
     "décongeler et bien presser)", "à la poêle les épinards jusqu’à ce qu’ils tombent"),
    ("parenthèses", "jus clair (couper au plus épais) (70 °C au centre)", "jus clair en coupant au plus épais (70 °C au centre)"),
    ("quinoa", "Couvre et laisse cuire à feu doux 12 à 15 min", "Porte à ébullition, couvre et laisse cuire à feu doux 12 à 15 min"),
    ("curry_poêle", "Fais revenir le curry 30 secondes dans l’huile chaude à feu moyen (sans le brûler)",
     "Chauffe un filet d’huile dans une poêle et fais-y revenir le curry 30 secondes à feu moyen (sans le brûler)"),
    ("curry_poêle", "fais revenir le curry 30 secondes dans l’huile chaude à feu moyen (sans le brûler)",
     "chauffe un filet d’huile dans une poêle et fais-y revenir le curry 30 secondes à feu moyen (sans le brûler)"),
    ("saucisses_cuisson", "fermes, plus rosées au centre", "fermes, plus du tout rosées au centre"),
]
FOUR_LEGUME = re.compile(r"([Mm])ets au four sur une plaque, avec un filet d’huile, à 200 °C (les?) ([^(]+?) \([^)]*\) :")


def charger(chemin):
    with open(chemin, encoding="utf-8") as f:
        return json.load(f)


def liste_lots(cat):
    if os.path.exists(FICHIER_LOTS):
        return charger(FICHIER_LOTS)["numeros"]
    nums = [i for i, r in enumerate(cat) if isinstance(r[11], dict) and r[11].get("source") == SOURCE
            and not r[11].get("quarantaine")]
    with open(FICHIER_LOTS, "w", encoding="utf-8") as f:
        json.dump({"source": SOURCE, "taille_lot": TAILLE_LOT, "fige_le": str(datetime.date.today()),
                   "numeros": nums}, f, ensure_ascii=False)
    return nums


def premier_temps(texte):
    m = re.search(r"(\d+) à \d+ min", texte)
    return int(m.group(1)) if m else None


def plat_principal(steps):
    for s in steps:
        m = re.search(r"Sers (.+?) avec ", s["text"])
        if m:
            return m.group(1)
    return None


def etape_four_proteine(steps):
    for k, s in enumerate(steps):
        if re.search(r"[Mm]ets les (cuisses de \w+|pois chiches) dans un plat", s["text"]):
            return k
    return None


def etape_poele_proteine(steps):
    for k, s in enumerate(steps):
        t = s["text"]
        if ("dans une poêle, puis ajoute" in t or "revenir le curry 30 secondes à feu moyen (sans le brûler), puis" in t
                or "réchauffe les lentilles" in t):
            return k
    return None


def etape_service(steps):
    for k, s in enumerate(steps):
        if "Goûte et rectifie" in s["text"]:
            return k
    return len(steps) - 1


def avant_goute(steps, phrase):
    k = etape_service(steps)
    t = steps[k]["text"]
    i = t.find("Goûte et rectifie")
    steps[k]["text"] = (t[:i] + phrase + " " + t[i:]) if i >= 0 else (t + " " + phrase)


def cle_minutage(s):
    t = s["text"]
    m = re.match(r"Quand il reste environ (\d+) min", t) or re.match(r"(\d+) min avant la fin", t)
    if m:
        return -int(m.group(1))
    return -1000 if t.startswith("Pendant ce temps") else -10000


def reordonner(steps):
    """Remet les étapes de cuisson dans l'ordre du minutage (la 1re et le service restent en place)."""
    fin = etape_service(steps)
    milieu = sorted(steps[1:fin], key=cle_minutage)
    steps[1:fin] = milieu


def corriger_boisson(r):
    titre = r[1]
    if "concombre" in titre:
        steps = ["Lave le citron et le concombre, puis coupe-les en fines rondelles. Pèle le gingembre et coupe-le en lamelles.",
                 "Mets le citron, le concombre, le gingembre et les feuilles de menthe dans une carafe, puis verse l’eau fraîche.",
                 "Sers tout de suite avec des glaçons, ou laisse infuser 1 h au frigo pour plus de goût.",
                 "Se garde 24 h au frigo."]
        timers = [0, 0, 0, 0]
    else:
        steps = ["Épluche la banane et coupe-la en rondelles. Rince les fruits rouges (surgelés : pas besoin de les décongeler).",
                 "Mets la banane, les fruits rouges, les flocons d’avoine, le yaourt et l’eau dans le blender.",
                 "Mixe 1 min, jusqu’à ce que ce soit bien lisse. Ajoute un peu d’eau si c’est trop épais.",
                 "Sers tout de suite."]
        timers = [0, 0, 1, 0]
    return [{"text": t, "timer": n} for t, n in zip(steps, timers)]


def relire(numero, r, table):
    """Renvoie (ligne corrigée, codes de correction, verdict)."""
    r = json.loads(json.dumps(r, ensure_ascii=False))
    m = r[11]
    codes = []
    if m.get("form", "").startswith("boisson"):
        m["steps"] = corriger_boisson(r)
        codes.append("boisson_reecrite")
    else:
        steps = m["steps"]
        for s in steps:
            t0 = s["text"]
            s["text"] = s["text"].replace("'", "’")
            for code, a, b in REMPLACEMENTS:
                if a in s["text"]:
                    s["text"] = s["text"].replace(a, b)
                    codes.append(code)

            def four(mo):
                maj, art, leg = mo.group(1), mo.group(2), mo.group(3).strip()
                if leg == "tomates":
                    leg = "tomates coupées en deux"
                if leg == "brocoli":
                    leg = "brocoli en bouquets"
                return f"{'É' if maj == 'M' else 'é'}tale {art} {leg} sur une plaque avec un filet d’huile et enfourne à 200 °C :"
            nt = FOUR_LEGUME.sub(four, s["text"])
            if nt != s["text"]:
                s["text"] = nt
                codes.append("légume_four")
        plat = plat_principal(steps) or "le plat"
        kf = etape_four_proteine(steps)
        ings = r[4]

        # Sauce tomate : toujours à part, en petite casserole
        for k, s in enumerate(steps):
            if SAUCE_TOMATE_DANS_POELE in s["text"]:
                s["text"] = s["text"].replace(SAUCE_TOMATE_DANS_POELE, "")
                t = premier_temps(s["text"])
                if t is not None:
                    s["timer"] = t
                m2 = re.search(r"\d+ à (\d+) min", s["text"])
                haut = int(m2.group(1)) if m2 else 10
                principale = not re.match(r"(Pendant ce temps|Quand il reste|\d+ min avant)", s["text"])
                if principale and haut <= 20:
                    # La viande ouvrait le minutage (avec ses 15 min de mijotage) :
                    # la sauce ouvre maintenant, la viande se fait en fin de parcours.
                    fin = -(-haut // 5) * 5
                    s["text"] = f"Quand il reste environ {fin} min : " + s["text"][0].lower() + s["text"][1:]
                    steps.insert(1, {"text": ETAPE_SAUCE_TOMATE, "timer": 15})
                else:
                    steps.insert(1, {"text": "Quand il reste environ 20 min : " + ETAPE_SAUCE_TOMATE[0].lower()
                                     + ETAPE_SAUCE_TOMATE[1:], "timer": 15})
                reordonner(steps)
                avant_goute(steps, f"Verse la sauce tomate sur {plat}.")
                codes.append("sauce_tomate_a_part")
                break
        kf = etape_four_proteine(steps)
        if kf is not None:
            s = steps[kf]
            if MOUTARDE_POELE in s["text"]:
                s["text"] = s["text"].replace(" " + MOUTARDE_POELE, "").replace(MOUTARDE_POELE, "")
                avant_goute(steps, f"Dans un bol, délaie la moutarde avec 2 ou 3 cuillères d’eau chaude et nappe-en {plat}.")
                codes.append("moutarde_four")
            if PAPRIKA_POELE in s["text"]:
                s["text"] = s["text"].replace(" " + PAPRIKA_POELE, "").replace(PAPRIKA_POELE, "")
                avant_goute(steps, f"À la sortie du four, saupoudre le paprika sur {plat} (trop cuit, il devient amer).")
                codes.append("paprika_four")
            if CURRY_FROTTE in s["text"]:
                quoi = "élange les pois chiches avec le curry." if "pois chiches" in plat else f"rotte {plat} avec le curry."
                s["text"] = s["text"].replace("F" + CURRY_FROTTE, ("M" if "pois" in plat else "F") + quoi)
                s["text"] = s["text"].replace("f" + CURRY_FROTTE, ("m" if "pois" in plat else "f") + quoi)
                codes.append("curry_four")
        # Ail préparé mais jamais utilisé
        if re.search(r"(^|\|)ail;", ings) and not any(AIL_POELE in s["text"] or "l’ail haché sur" in s["text"] for s in steps):
            if kf is not None:
                steps[kf]["text"] += f" 10 min avant la fin, parsème l’ail haché sur {plat}."
                codes.append("ail_oublié")
            else:
                kp = etape_poele_proteine(steps)
                if kp is not None:
                    steps[kp]["text"] += " " + AIL_POELE
                    codes.append("ail_oublié")
                else:
                    codes.append("ail_non_place")
        if "sauce_tomate_a_part" in codes and r[2] < 25:
            r[2] = 25
            codes.append("temps")
        # Portions de légumes
        def plus(texte):
            out, ch = [], False
            for p in texte.split("|"):
                a = p.split(";")
                if len(a) == 4 and (a[0], a[1], a[2]) in LEGUMES_PLUS:
                    a[1] = LEGUMES_PLUS[(a[0], a[1], a[2])]
                    ch = True
                out.append(";".join(a))
            return "|".join(out), ch
        r[4], ch = plus(r[4])
        if ch:
            codes.append("légumes_portion")
            nut, pb = calculer_nutrition(r, table)
            if pb:
                raise SystemExit(f"{numero} : {pb}")
            r[7], r[8], r[9], r[10] = nut
            a = m.get("allege")
            if a and a.get("ings"):
                a["ings"], _ = plus(a["ings"])
                tmp = list(r); tmp[4] = a["ings"]
                na, pb = calculer_nutrition(tmp, table)
                a["kcal"] = na[0]
                a["gain"] = r[7] - na[0]
    r[5] = " ".join(s["text"] for s in m["steps"])
    verdict = "corrigee" if codes else "ok"
    # Combinaisons redondantes : légume « tomates » + sauce tomate
    tit = r[1]
    if re.search(r"et tomates à la sauce tomate$", tit):
        verdict = "quarantaine"
    return r, sorted(set(codes)), verdict


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--lot", type=int, required=True)
    ap.add_argument("--catalogue", default=os.path.join(RACINE, "data", "recettes.json"))
    ap.add_argument("--ingredients", default=os.path.join(RACINE, "data", "ingredients.json"))
    ap.add_argument("--sortie", required=True)
    ap.add_argument("--rapport")
    a = ap.parse_args(argv)
    cat = charger(a.catalogue)
    table = charger(a.ingredients).get("ingredients", {})
    nums = liste_lots(cat)
    lot = nums[(a.lot - 1) * TAILLE_LOT: a.lot * TAILLE_LOT]
    if not lot:
        raise SystemExit("lot vide")
    date = str(datetime.date.today())
    out = {"lot": a.lot, "date": date, "source": SOURCE, "recettes": {}}
    stats = collections.Counter()
    for n in lot:
        avant = cat[n]
        apres, codes, verdict = relire(n, avant, table)
        rel = {"lot": a.lot, "date": date, "resultat": verdict}
        if codes:
            rel["corrections"] = codes
        apres[11]["relecture"] = rel
        # Décision de Jérémy (08/12) : statut à part, ne passe pas devant les recettes validées à la main
        apres[11]["statut"] = "relue_auto"
        if verdict == "quarantaine":
            codes = []
            rel.pop("corrections", None)
            apres = json.loads(json.dumps(avant, ensure_ascii=False))
            apres[11]["quarantaine"] = "combinaison_redondante"
            apres[11]["relecture"] = rel
        stats[verdict] += 1
        for c in codes:
            stats["· " + c] += 1
        champs = {str(k): apres[k] for k in range(12) if apres[k] != avant[k] or k == 11}
        out["recettes"][str(n)] = {"titre": avant[1], "verdict": verdict, "corrections": codes, "champs": champs}
    os.makedirs(os.path.dirname(os.path.abspath(a.sortie)), exist_ok=True)
    with open(a.sortie, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print(f"Lot {a.lot} : {len(lot)} recettes (n° {lot[0]} à {lot[-1]})")
    for k, v in sorted(stats.items()):
        print(f"  {k} : {v}")
    if a.rapport:
        ecrire_rapport(a.rapport, a.lot, lot, out, stats)


LIBELLES = {
    "accord": "accords corrigés (« émiette-la », signes de cuisson au pluriel)",
    "parenthèses": "parenthèses de modèle retirées (« (frais : … ; surgelés : …) », « (en lanières, feu moyen-vif) »)",
    "légume_four": "légumes au four : phrase réécrite (températures 200/210 °C contradictoires retirées)",
    "tomates_rôties": "signe de cuisson des tomates rôties",
    "quinoa": "quinoa : « porte à ébullition » ajouté avant la cuisson à feu doux",
    "curry_poêle": "curry : la poêle n'était jamais mise à chauffer (« fais revenir le curry dans l'huile chaude »)",
    "saucisses_cuisson": "saucisses : « plus rosées » → « plus du tout rosées » (ambigu)",
    "sauce_tomate_a_part": "sauce tomate faite à part (avant : 15 min de mijotage après la viande, qui surcuisait steak/poisson et cassait le minutage)",
    "moutarde_four": "moutarde : « hors du feu » sur un plat au four remplacé par une sauce au bol",
    "paprika_four": "paprika : « baisse le feu » sur un plat au four remplacé par « à la sortie du four »",
    "curry_four": "curry : « frotte la viande » (y compris sur des pois chiches) corrigé",
    "ail_oublié": "ail épluché et haché mais jamais utilisé : étape ajoutée",
    "ail_non_place": "ail non placé (à revoir)",
    "légumes_portion": "portion de légumes relevée (épinards 300→600 g, haricots verts 350→600 g, courgettes 2→3), nutrition recalculée",
    "temps": "temps total relevé à 25 min (sauce tomate)",
    "boisson_reecrite": "boisson réécrite (on ne lave pas un yaourt, on ne mixe pas une eau détox)",
}


def ecrire_rapport(chemin, k, lot, out, stats):
    L = [f"# Relecture des recettes synthétiques : lot {k}", "",
         f"{len(lot)} recettes, n° {lot[0]} à {lot[-1]} (relu le {out['date']}).", "",
         f"- Sans correction : {stats['ok']}", f"- Corrigées : {stats['corrigee']}",
         f"- En quarantaine : {stats['quarantaine']}", "", "## Corrections appliquées", ""]
    for c, lib in LIBELLES.items():
        if stats["· " + c]:
            L.append(f"- {lib} : {stats['· ' + c]} recettes")
    q = [(n, v) for n, v in out["recettes"].items() if v["verdict"] == "quarantaine"]
    if q:
        L += ["", "## Quarantaine", ""]
        for n, v in q:
            L.append(f"- n° {n} « {v['titre']} » : légume « tomates » + sauce tomate (redondant)")
    L += ["", "## Détail", "", "| n° | titre | verdict | corrections |", "|---|---|---|---|"]
    for n, v in out["recettes"].items():
        L.append(f"| {n} | {v['titre']} | {v['verdict']} | {', '.join(v['corrections'])} |")
    with open(chemin, "w", encoding="utf-8") as f:
        f.write("\n".join(L) + "\n")


if __name__ == "__main__":
    main()
