"""Assemblage par composants (6.10.0) : ajoute les composants et le premier plat type au catalogue.

- Composants nouveaux : Frites maison, Steak de bœuf sans matière grasse, Sauce au poivre allégée,
  Salade verte vinaigrette, Salade verte vinaigrette légère (les potatoes, le steak à la poêle et la
  sauce au poivre existent déjà).
- Plat type : « Steak frites salade ». La ligne enregistrée contient la version classique, calculée
  par le même cœur que l'app (tools/assemblage/assembler_defaut.js) ; l'app la réassemble selon le profil.
- La recette figée n° 5532 (steak, sauce au poivre, potatoes, salade) passe en quarantaine : le plat type
  la remplace (c'est sa version légère).

Les lignes sont ajoutées à la fin (le numéro = la position). Relancer le script met à jour les mêmes lignes.
Usage : python3 tools/assemblage/generer_plats_types.py [--catalogue data/recettes.json]
"""
import argparse
import json
import os
import subprocess
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, os.path.dirname(ICI))
sys.path.insert(0, ICI)
from verifier_catalogue import calculer_nutrition  # noqa: E402

SOURCE = "claude-creation-2026-12-08"
CREATION = "ASSEMBLAGE_COMPOSANTS_0.1"


def meta_composant(brique, equip, **extra):
    m = {"source": SOURCE, "creation": CREATION, "type": "brique", "brique": brique, "statut": "propose",
         "portions": 4, "entier": False, "equipement": equip}
    m.update(extra)
    return m


def ligne(emoji, titre, temps, tags, ings, steps, meta):
    meta = dict(meta)
    meta["steps"] = [{"text": t, "timer": m} for t, m in steps]
    return [emoji, titre, temps, tags, ings, " ".join(t for t, _ in steps), "", 0, 0, 0, 0, meta]


COMPOSANTS = [
    ligne("🍟", "Frites maison", 45, "brique,fec,accompagnement,frites",
          "pommes de terre;1000;g;E|huile de tournesol;60;g;E|sel;1;pincée;F",
          [("Épluche les pommes de terre ; retire les parties vertes et les germes. Coupe-les en bâtonnets "
            "d’environ 1 cm, rince-les à l’eau froide et sèche-les bien dans un torchon propre.", 0),
           ("Chauffe l’huile à 150 °C, dans une friteuse ou une grande casserole remplie au plus à moitié "
            "(il faut environ 1 litre d’huile ; la recette ne compte que ce que les frites absorbent). Ne la "
            "laisse jamais sans surveillance. Plonge les frites par petites portions : 6 à 8 min, elles "
            "doivent rester pâles. Égoutte-les.", 7),
           ("Monte l’huile à 180 °C et replonge les frites 2 à 3 min. Signe que c’est prêt : bien dorées et "
            "croustillantes. Égoutte-les sur du papier absorbant et sale aussitôt.", 3)],
          meta_composant("fec", ["friteuse", "plaques"], accompagne=["un steak", "des moules", "une viande grillée"])),
    ligne("🥩", "Steak de bœuf sans matière grasse", 13, "brique,prot,accompagnement,leger",
          "steak de bœuf;600;g;E|sel;1;pincée;F|poivre;1;pincée;F",
          [("Sors les steaks du frigo 15 min avant pour une cuisson régulière. Éponge-les avec du papier "
            "absorbant : un steak bien sec dore mieux.", 0),
           ("Chauffe une poêle antiadhésive à sec, à feu vif, pendant 2 min. Pose les steaks sans matière "
            "grasse et ne les bouge pas au début, puis retourne-les une fois : 4 à 8 min en tout. Signe de "
            "cuisson : bien doré dehors ; au toucher, souple = saignant, ferme = bien cuit. Sale et poivre.", 4)],
          meta_composant("prot", ["plaques"])),
    ligne("🌶️", "Sauce au poivre allégée", 10, "sauce,maison,leger",
          "échalote;1;pce;E|poivre;1;c. à café;F|crème légère;150;ml;E|eau;50;ml;E|sel;1;pincée;F",
          [("Écrase grossièrement le poivre (au fond d’une casserole ou dans un mortier). Hache finement "
            "l’échalote.", 0),
           ("Mets l’échalote dans une petite casserole antiadhésive avec 2 c. à soupe d’eau, sans beurre, et "
            "laisse-la fondre à feu doux jusqu’à ce qu’elle soit tendre. Ajoute le poivre et remue 30 secondes.", 3),
           ("Verse la crème légère et le reste de l’eau, sale et laisse épaissir doucement, sans faire bouillir "
            "fort.", 5)],
          {"source": SOURCE, "creation": CREATION, "type": "sauce", "statut": "propose", "portions": 4,
           "entier": False, "equipement": ["plaques"], "accords": ["steak", "frites", "potatoes"]}),
    ligne("🥗", "Salade verte vinaigrette", 5, "brique,leg,accompagnement,salade",
          "laitue;200;g;E|huile d’olive;3;c. à soupe;E|vinaigre de vin;1;c. à soupe;E|moutarde;1;c. à café;E|"
          "sel;1;pincée;F|poivre;1;pincée;F",
          [("Lave la salade, essore-la bien et déchire les grandes feuilles.", 0),
           ("Dans un saladier, fouette la moutarde, le vinaigre, le sel et le poivre, puis ajoute l’huile en "
            "fouettant. Mets la salade et mélange au dernier moment, pour qu’elle reste croquante.", 0)],
          meta_composant("leg", [])),
    ligne("🥗", "Salade verte vinaigrette légère", 5, "brique,leg,accompagnement,salade,leger",
          "laitue;200;g;E|huile d’olive;1;c. à soupe;E|vinaigre de vin;1;c. à soupe;E|moutarde;1;c. à café;E|"
          "eau;30;ml;E|sel;1;pincée;F|poivre;1;pincée;F",
          [("Lave la salade, essore-la bien et déchire les grandes feuilles.", 0),
           ("Dans un saladier, fouette la moutarde, le vinaigre, le sel et le poivre, puis l’huile et l’eau : "
            "la vinaigrette garde son goût avec trois fois moins d’huile. Mets la salade et mélange au dernier "
            "moment.", 0)],
          meta_composant("leg", [])),
]

PLAT_TYPE = ["🥩", "Steak frites salade", 0, "diner,belge,brasserie,familial,populaire,plat_type", "", "", "", 0, 0, 0, 0, {
    "source": SOURCE, "creation": CREATION, "type": "plat", "statut": "propose", "portions": 4, "entier": False,
    "famille": "brasserie", "proteine_slot": "bœuf", "cible": "Bœuf", "populaire": 95,
    "species": "boeuf", "form": "steak",
    "plat_type": {
        "id": "STEAK_FRITES_SALADE",
        "titre": "{viande} {accompagnement} {legume}, {sauce}",
        "service": "Sers {viande} bien chaud avec {accompagnement} et {legume}, et {sauce} à part.",
        "places": [
            {"role": "viande", "groupe": "steak_boeuf", "label": "Viande"},
            {"role": "accompagnement", "groupe": "frites", "label": "Accompagnement", "ajustable": True},
            {"role": "legume", "groupe": "salade_verte", "label": "Légume"},
            {"role": "sauce", "groupe": "sauce_poivre", "label": "Sauce", "ajustable": True, "a_part": True},
        ],
    },
}]

REMPLACEE = 5532  # « Steak, sauce au poivre, potatoes au four et salade » : version figée du plat type


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--catalogue", default=os.path.join(RACINE, "data", "recettes.json"))
    ap.add_argument("--ingredients", default=os.path.join(RACINE, "data", "ingredients.json"))
    ap.add_argument("--substitutions", default=os.path.join(RACINE, "data", "substitutions.json"))
    a = ap.parse_args(argv)
    with open(a.catalogue, encoding="utf-8") as f:
        cat = json.load(f)
    with open(a.ingredients, encoding="utf-8") as f:
        table_ing = json.load(f)
    with open(a.substitutions, encoding="utf-8") as f:
        table_sub = json.load(f)
    ing = table_ing["ingredients"]

    def placer(row):
        for i, r in enumerate(cat):
            if r[1] == row[1] and not (r[11] or {}).get("quarantaine"):
                cat[i] = row
                return i
        cat.append(row)
        return len(cat) - 1

    def nutrition(row):
        n, problemes = calculer_nutrition(row, ing)
        if n is None:
            raise SystemExit(f"nutrition impossible : {row[1]} : {problemes}")
        row[7], row[8], row[9], row[10] = n

    import plats_populaires as pp
    nums = {}
    for row in COMPOSANTS + pp.COMPOSANTS:
        nutrition(row)
        nums[row[1]] = placer(row)

    titres = {o["titre"] for g in table_sub["groupes"].values() for o in g["options"]}
    composants = [r for r in cat if r[1] in titres and not (r[11] or {}).get("quarantaine")]
    manque = titres - {r[1] for r in composants}
    if manque:
        raise SystemExit(f"composants absents du catalogue : {sorted(manque)}")

    def assembler(plat_type, remplacees):
        entree = json.dumps({"plat": plat_type, "composants": composants, "table": table_sub, "ING": ing}, ensure_ascii=False)
        res = subprocess.run(["node", os.path.join(ICI, "assembler_defaut.js")], input=entree, capture_output=True,
                             text=True, check=True)
        plat = json.loads(res.stdout)
        nutrition(plat)
        pid = plat_type[11]["plat_type"]["id"]
        i_plat = None
        for i, r in enumerate(cat):
            if ((r[11] or {}).get("plat_type") or {}).get("id") == pid:
                cat[i] = plat
                i_plat = i
        if i_plat is None:
            cat.append(plat)
            i_plat = len(cat) - 1
        nums[plat[1]] = i_plat
        for n in remplacees:
            m = cat[n][11]
            if m.get("quarantaine") in (None, "remplacee_par_plat_type"):
                m["quarantaine"] = "remplacee_par_plat_type"
                m["remplace_par"] = i_plat
                print(f"n° {n} en quarantaine : {cat[n][1]} (remplacée par le plat type n° {i_plat})")

    if cat[REMPLACEE][1].startswith("Steak, sauce au poivre, potatoes"):
        assembler(PLAT_TYPE, [REMPLACEE])
    for plat_type, remplacees in pp.plats_types(cat):
        assembler(plat_type, remplacees)

    with open(a.catalogue, "w", encoding="utf-8") as f:
        f.write(json.dumps(cat, ensure_ascii=False, separators=(",", ":")))
    for t, n in nums.items():
        print(f"n° {n} : {t}")


if __name__ == "__main__":
    main()
