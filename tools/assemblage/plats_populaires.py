"""Lot 2 de l'assemblage (6.11.0) : les plats populaires servis avec des potatoes deviennent des plats types.

Chaque plat est coupé en deux : le plat lui-même (un composant, repris mot pour mot de la recette relue,
sans les pommes de terre) et l'accompagnement (groupe « frites » : frites maison, potatoes au four ou au
air fryer). La recette figée d'origine passe en quarantaine « remplacee_par_plat_type ».
Les 4 burgers maison (bœuf, porc, poulet, dinde) deviennent un seul plat type, avec la viande au choix.
"""

SOURCE = "claude-creation-2026-12-08"
CREATION = "ASSEMBLAGE_COMPOSANTS_0.2"
RESTES = "Restes : au frigo dans l’heure, à manger dans les 48 h, réchauffés une seule fois et bien chauds."


def _comp(emoji, titre, temps, tags, ings, steps, equip, depuis, statut="valide_personne"):
    meta = {"source": SOURCE, "creation": CREATION, "type": "brique", "brique": "plat", "statut": statut,
            "portions": 4, "entier": False, "equipement": equip, "issu_de": depuis,
            "steps": [{"text": t, "timer": m} for t, m in steps]}
    return [emoji, titre, temps, tags, ings, " ".join(t for t, _ in steps), "", 0, 0, 0, 0, meta]


def _burger(viande, ings_viande, cuisson, depuis):
    return _comp("🍔", f"Burgers maison {viande}", 25, "brique,plat,burger",
                 f"{ings_viande};500;g;E|pain;280;g;E|tomates;2;pce;E|oignons rouges;60;g;E|mesclun;60;g;E|"
                 "gruyère râpé;60;g;E|ketchup;40;g;E|moutarde;1;c. à café;E|sel;1;pincée;F|poivre;1;pincée;F",
                 [("Forme 4 steaks un peu plus larges que le pain (ils rétrécissent) ; sale et poivre juste avant "
                   "de cuire.", 0),
                  (f"Cuis-les à la poêle bien chaude 4 à 5 minutes de chaque côté. {cuisson}", 10),
                  ("Pose le fromage sur les steaks la dernière minute. Coupe les tomates et l’oignon rouge en "
                   "rondelles.", 1),
                  ("Garnis les pains : ketchup et moutarde, salade, steak, tomate, oignon.", 0)],
                 ["plaques"], depuis)


ROSE = "Signe de cuisson : plus du tout rose au centre (70 °C à cœur)."
BLANC = "Signe de cuisson : blanc au centre, jus clair (70 °C à cœur)."

COMPOSANTS = [
    _burger("au bœuf", "bœuf haché", "Pour les enfants et les personnes sensibles : plus du tout rose au centre "
            "(70 °C à cœur).", 5340),
    _burger("au porc", "porc haché", ROSE, 5360),
    _burger("au poulet", "poulet haché", BLANC, 5361),
    _burger("à la dinde", "dinde hachée", BLANC, 5362),
    _comp("🍔", "Burger classique au cheddar", 20, "brique,plat,burger",
          "bœuf haché;500;g;E|petits pains;300;g;E|cheddar;80;g;E|tomates;2;pce;E|laitue;80;g;E|"
          "oignons rouges;60;g;F|cornichons;40;g;F|ketchup;40;g;F|moutarde;1;c. à café;F|sel;1;pincée;F|poivre;1;pincée;F",
          [("Forme 4 steaks un peu plus larges que les pains, sale et poivre. Coupe les tomates et l’oignon en "
            "rondelles.", 0),
           ("Cuis les steaks 3 à 4 min de chaque côté dans une poêle chaude : plus de rose à cœur. Pose le cheddar "
            "dessus la dernière minute, couvre pour qu’il fonde.", 8),
           ("Toaste les pains coupés en deux 1 à 2 min à la poêle.", 2),
           ("Monte : pain, ketchup et moutarde, laitue, steak au cheddar, tomate, oignon, cornichons, pain.", 0)],
          ["plaques"], 5484),
    _comp("🍲", "Carbonnade flamande", 145, "brique,plat,mijote",
          "bœuf à braiser;800;g;E|oignon;3;pce;E|bière brune;500;ml;E|pain;60;g;E|moutarde;2;c. à soupe;E|"
          "sucre roux;20;g;E|vinaigre de cidre;1;c. à soupe;F|thym;3;g;F|laurier;2;feuille;F|beurre;30;g;E|"
          "farine;20;g;E|sel;1;pincée;F|poivre;1;pincée;F",
          [("Coupe le bœuf en gros cubes, sale, poivre et farine-les légèrement. Fais-les dorer dans le beurre en "
            "2 fois, réserve.", 10),
           ("Dans la même cocotte, fais fondre les oignons émincés 10 min à feu doux. Ajoute le sucre roux et "
            "laisse caraméliser 2 min.", 12),
           ("Remets la viande, verse la bière, ajoute thym, laurier et le vinaigre. Pose dessus les tranches de "
            "pain tartinées de moutarde, côté moutarde vers le bas.", 0),
           ("Couvre et laisse mijoter 2 h à feu très doux en remuant de temps en temps : le pain fond et épaissit "
            "la sauce, la viande se défait à la fourchette.", 120)],
          ["plaques"], 5527),
    _comp("🥧", "Vol-au-vent maison", 45, "brique,plat",
          "filets de poulet;500;g;E|porc haché;200;g;E|champignons de Paris;250;g;E|bouillon de volaille;1;cube;E|"
          "beurre;40;g;E|farine;40;g;E|crème fraîche;100;ml;E|citron;1;pce;F|pâte feuilletée;230;g;E|"
          "persil;5;g;F|sel;1;pincée;F|poivre;1;pincée;F",
          [("Préchauffe le four à 200 °C. Découpe 4 grands ronds dans la pâte feuilletée, pose-les sur une plaque "
            "et enfourne 15 min : ce seront les couvercles croustillants.", 15),
           ("Porte 600 ml d’eau à frémissement avec le cube de bouillon. Ajoute le poulet entier 12 à 15 min : "
            "plus de rose à cœur et le jus est clair. Forme de petites boulettes avec le porc haché, ajoute-les "
            "les 6 dernières minutes : plus de rose à cœur.", 15),
           ("Coupe le poulet en morceaux et garde le bouillon. Fais revenir les champignons émincés 5 min dans "
            "un peu de beurre.", 5),
           ("Sauce : fais fondre le reste du beurre, ajoute la farine 1 min, puis verse 500 ml de bouillon chaud "
            "en fouettant jusqu’à ce que ça nappe. Ajoute la crème, un trait de citron, sel et poivre.", 6),
           ("Mets poulet, boulettes et champignons dans la sauce et chauffe 2 min. Pose un couvercle feuilleté sur "
            "chaque assiette.", 2)],
          ["four"], 5528),
    _comp("🍗", "Poulet rôti et compote", 55, "brique,plat,four",
          "cuisses de poulet;4;pce;E|compote de pommes;400;g;E|thym;3;g;F|ail;3;gousse;F|huile d’olive;1;c. à soupe;E|"
          "sel;1;pincée;F|poivre;1;pincée;F",
          [("Préchauffe le four à 200 °C. Frotte les cuisses avec l’huile, le thym, sel et poivre, pose-les dans "
            "un plat avec l’ail en chemise.", 0),
           ("Enfourne 45 à 50 min en arrosant à mi-cuisson : la peau est dorée, plus de rose à cœur et le jus est "
            "clair quand on pique près de l’os.", 48)],
          ["four"], 5529),
    _comp("🍖", "Boulets sauce liégeoise maison", 50, "brique,plat,mijote",
          "bœuf haché;300;g;E|porc haché;300;g;E|chapelure;50;g;E|œufs;1;pce;E|oignon;3;pce;E|pommes;1;pce;E|"
          "raisins secs;30;g;F|sucre roux;30;g;E|vinaigre de cidre;2;c. à soupe;E|bouillon de bœuf;10;g;E|"
          "thym;2;g;F|laurier;2;feuille;F|beurre;30;g;E|farine;15;g;E|sel;1;pincée;F|poivre;1;pincée;F",
          [("Mélange les viandes, la chapelure, l’œuf, sel et poivre, forme 8 gros boulets et fais-les dorer dans "
            "le beurre 6 min.", 6),
           ("Retire-les, fais fondre les oignons émincés 10 min dans la même cocotte, ajoute la farine 1 min, puis "
            "le sucre roux, le vinaigre, la pomme râpée, les raisins, le bouillon délayé dans 400 ml d’eau chaude, "
            "thym et laurier.", 12),
           ("Remets les boulets, couvre et laisse mijoter 25 min : plus de rose à cœur et la sauce est brillante, "
            "sucrée-acidulée (version maison sans sirop de Liège).", 25)],
          ["plaques"], 5531),
    _comp("🦪", "Moules marinières", 20, "brique,plat,poisson",
          "moules;4000;g;E|vin blanc;200;ml;E|échalote;3;pce;E|beurre;30;g;E|persil;15;g;F|ail;1;gousse;F|"
          "sel;1;pincée;F|poivre;1;pincée;F",
          [("Rince les moules (1 kg par personne, poids avec coquilles) à l’eau froide. Jette celles qui sont "
            "cassées ou qui restent ouvertes quand on les tapote.", 0),
           ("Dans une grande casserole (ou 2 si besoin), fais fondre les échalotes et l’ail dans le beurre 3 min, "
            "verse le vin blanc et porte à ébullition.", 4),
           ("Ajoute les moules, couvre et cuis 5 à 7 min à feu vif en secouant 2 fois, jusqu’à ce qu’elles soient "
            "toutes bien ouvertes. Jette celles qui restent fermées. Parsème de persil.", 6)],
          ["plaques"], 5533),
    _comp("🍗", "Nuggets de poulet maison au four", 30, "brique,plat,four,enfants",
          "filets de poulet;500;g;E|chapelure;100;g;E|œufs;2;pce;E|farine;40;g;E|ketchup;60;g;F|"
          "salade romaine;150;g;E|sel;1;pincée;F|poivre;1;pincée;F",
          [("Préchauffe le four à 200 °C. Lave et coupe la salade. Coupe le poulet en gros morceaux. Passe-les "
            "dans la farine, puis dans les œufs battus salés, puis dans la chapelure.", 0),
           ("Pose-les sur une plaque huilée et enfourne 15 à 18 min en les retournant à mi-cuisson : dorés dehors, "
            "plus de rose à cœur et le jus est clair.", 17)],
          ["four"], 5537),
]

# groupes à ajouter dans data/substitutions.json
GROUPES = {
    "burger_maison": {"label": "Burger", "options": [
        {"titre": "Burgers maison au bœuf", "nom": "Burgers maison au bœuf", "article": "les burgers", "equip": ["plaques"]},
        {"titre": "Burgers maison au porc", "nom": "Burgers maison au porc", "article": "les burgers", "equip": ["plaques"]},
        {"titre": "Burgers maison au poulet", "nom": "Burgers maison au poulet", "article": "les burgers", "equip": ["plaques"], "leger": True},
        {"titre": "Burgers maison à la dinde", "nom": "Burgers maison à la dinde", "article": "les burgers", "equip": ["plaques"], "leger": True}]},
    "burger_cheddar": {"label": "Burger", "options": [
        {"titre": "Burger classique au cheddar", "nom": "Burger classique au cheddar", "article": "les burgers", "equip": ["plaques"]}]},
    "carbonnade": {"label": "Plat", "options": [
        {"titre": "Carbonnade flamande", "nom": "Carbonnade flamande", "article": "la carbonnade", "equip": ["plaques"]}]},
    "vol_au_vent": {"label": "Plat", "options": [
        {"titre": "Vol-au-vent maison", "nom": "Vol-au-vent maison", "article": "le vol-au-vent", "equip": ["four"]}]},
    "poulet_compote": {"label": "Plat", "options": [
        {"titre": "Poulet rôti et compote", "nom": "Poulet rôti, compote", "article": "le poulet", "equip": ["four"]}]},
    "boulets_liegeoise": {"label": "Plat", "options": [
        {"titre": "Boulets sauce liégeoise maison", "nom": "Boulets sauce liégeoise maison", "article": "les boulets", "equip": ["plaques"]}]},
    "moules": {"label": "Plat", "options": [
        {"titre": "Moules marinières", "nom": "Moules marinières", "article": "les moules", "equip": ["plaques"]}]},
    "nuggets": {"label": "Plat", "options": [
        {"titre": "Nuggets de poulet maison au four", "nom": "Nuggets de poulet maison", "article": "les nuggets", "equip": ["four"]}]},
}

# 6.11.1 : versions sans four (demande de Jérémy : « t'es pas obligé de le mettre au four »)
VOL_SANS_FOUR = _comp("🥧", "Vol-au-vent maison, garniture seule", 30, "brique,plat",
    "filets de poulet;500;g;E|porc haché;200;g;E|champignons de Paris;250;g;E|bouillon de volaille;1;cube;E|"
    "beurre;40;g;E|farine;40;g;E|crème fraîche;100;ml;E|citron;1;pce;F|persil;5;g;F|sel;1;pincée;F|poivre;1;pincée;F",
    [("Porte 600 ml d’eau à frémissement avec le cube de bouillon. Ajoute le poulet entier 12 à 15 min : "
      "plus de rose à cœur et le jus est clair. Forme de petites boulettes avec le porc haché, ajoute-les "
      "les 6 dernières minutes : plus de rose à cœur.", 15),
     ("Coupe le poulet en morceaux et garde le bouillon. Fais revenir les champignons émincés 5 min dans "
      "un peu de beurre.", 5),
     ("Sauce : fais fondre le reste du beurre, ajoute la farine 1 min, puis verse 500 ml de bouillon chaud "
      "en fouettant jusqu’à ce que ça nappe. Ajoute la crème, un trait de citron, sel et poivre.", 6),
     ("Mets poulet, boulettes et champignons dans la sauce et chauffe 2 min. Sans four, pas de couvercle "
      "feuilleté : la garniture se sert telle quelle, comme dans beaucoup de friteries.", 2)],
    ["plaques"], 5528, statut="propose")
POULET_COCOTTE = _comp("🍗", "Poulet à la cocotte et compote", 55, "brique,plat,mijote",
    "cuisses de poulet;4;pce;E|compote de pommes;400;g;E|thym;3;g;F|ail;3;gousse;F|huile d’olive;1;c. à soupe;E|"
    "eau;100;ml;E|sel;1;pincée;F|poivre;1;pincée;F",
    [("Frotte les cuisses avec le thym, sel et poivre.", 0),
     ("Chauffe l’huile dans une cocotte et fais dorer les cuisses 5 min côté peau, puis 5 min de l’autre côté.", 10),
     ("Ajoute l’ail en chemise et 100 ml d’eau, couvre et laisse cuire 30 à 35 min à feu doux en les "
      "retournant à mi-cuisson : plus de rose à cœur et le jus est clair quand on pique près de l’os.", 32),
     ("Retire le couvercle et laisse 5 min de plus à feu moyen pour que la peau sèche et dore un peu.", 5)],
    ["plaques"], 5529, statut="propose")
NUGGETS_POELE = _comp("🍗", "Nuggets de poulet maison à la poêle", 25, "brique,plat,enfants",
    "filets de poulet;500;g;E|chapelure;100;g;E|œufs;2;pce;E|farine;40;g;E|huile de tournesol;3;c. à soupe;E|"
    "ketchup;60;g;F|salade romaine;150;g;E|sel;1;pincée;F|poivre;1;pincée;F",
    [("Lave et coupe la salade. Coupe le poulet en gros morceaux. Passe-les dans la farine, puis dans les "
      "œufs battus salés, puis dans la chapelure.", 0),
     ("Chauffe l’huile dans une grande poêle à feu moyen et cuis les nuggets en 2 fois, 4 à 5 min de chaque "
      "côté : dorés dehors, plus de rose à cœur et le jus est clair. Égoutte-les sur du papier absorbant.", 10)],
    ["plaques"], 5537, statut="propose")
NUGGETS_AIR = _comp("🍗", "Nuggets de poulet maison au air fryer", 25, "brique,plat,enfants",
    "filets de poulet;500;g;E|chapelure;100;g;E|œufs;2;pce;E|farine;40;g;E|huile de tournesol;1;c. à soupe;E|"
    "ketchup;60;g;F|salade romaine;150;g;E|sel;1;pincée;F|poivre;1;pincée;F",
    [("Lave et coupe la salade. Coupe le poulet en gros morceaux. Passe-les dans la farine, puis dans les "
      "œufs battus salés, puis dans la chapelure.", 0),
     ("Badigeonne-les d’un peu d’huile et fais-les cuire au air fryer à 200 °C, 10 à 12 min, en les "
      "retournant à mi-cuisson (en 2 fois si le panier est plein) : dorés dehors, plus de rose à cœur et "
      "le jus est clair.", 11)],
    ["air fryer"], 5537, statut="propose")
COMPOSANTS += [VOL_SANS_FOUR, POULET_COCOTTE, NUGGETS_POELE, NUGGETS_AIR]
GROUPES["vol_au_vent"]["options"].append({"titre": "Vol-au-vent maison, garniture seule", "nom": "Vol-au-vent maison", "article": "le vol-au-vent", "equip": ["plaques"]})
GROUPES["poulet_compote"]["options"].append({"titre": "Poulet à la cocotte et compote", "nom": "Poulet à la cocotte, compote", "article": "le poulet", "equip": ["plaques"]})
GROUPES["nuggets"]["options"][0]["leger"] = True
GROUPES["nuggets"]["options"] += [
    {"titre": "Nuggets de poulet maison au air fryer", "nom": "Nuggets de poulet maison", "article": "les nuggets", "equip": ["air fryer"], "leger": True},
    {"titre": "Nuggets de poulet maison à la poêle", "nom": "Nuggets de poulet maison", "article": "les nuggets", "equip": ["plaques"]}]

# 6.11.1 : plus d'accompagnements dans le groupe « frites » (demande de Jérémy : frites au four, purée…)
def _acc(emoji, titre, temps, tags, ings, steps, equip):
    m = {"source": SOURCE, "creation": CREATION, "type": "brique", "brique": "fec", "statut": "propose",
         "portions": 4, "entier": False, "equipement": equip, "steps": [{"text": t, "timer": n} for t, n in steps]}
    return [emoji, titre, temps, tags, ings, " ".join(t for t, _ in steps), "", 0, 0, 0, 0, m]


ACCOMPAGNEMENTS = [
    _acc("🍟", "Frites au four", 45, "brique,fec,accompagnement,frites,leger",
         "pommes de terre;1000;g;E|huile de tournesol;2;c. à soupe;E|sel;1;pincée;F",
         [("Préchauffe le four à 220 °C. Épluche les pommes de terre ; retire les parties vertes et les germes. "
           "Coupe-les en bâtonnets d’environ 1 cm, rince-les et sèche-les bien dans un torchon propre.", 0),
          ("Mélange-les avec l’huile, étale-les en une seule couche sur une plaque couverte de papier cuisson et "
           "enfourne 30 à 35 min, en les retournant à mi-cuisson. Signe que c’est prêt : dorées et croustillantes. "
           "Sale à la sortie du four.", 30)], ["four"]),
    _acc("🍟", "Frites au air fryer", 35, "brique,fec,accompagnement,frites,leger",
         "pommes de terre;1000;g;E|huile de tournesol;1;c. à soupe;E|sel;1;pincée;F",
         [("Épluche les pommes de terre ; retire les parties vertes et les germes. Coupe-les en bâtonnets "
           "d’environ 1 cm, rince-les et sèche-les bien dans un torchon propre.", 0),
          ("Mélange-les avec l’huile et fais-les cuire au air fryer à 200 °C, 18 à 22 min, en secouant le panier "
           "2 fois (en 2 fois si le panier est trop plein). Signe que c’est prêt : dorées et croustillantes. "
           "Sale aussitôt.", 20)], ["air fryer"]),
    _acc("🥔", "Purée maison", 35, "brique,fec,accompagnement,puree",
         "pommes de terre;1000;g;E|lait demi-écrémé;250;ml;E|beurre;40;g;E|muscade;1;pincée;F|sel;1;pincée;F",
         [("Épluche les pommes de terre ; retire les parties vertes et les germes. Coupe-les en morceaux de même "
           "taille.", 0),
          ("Mets-les dans une casserole d’eau froide salée et porte à ébullition ; compte 15 à 25 min. Signe que "
           "c’est cuit : la lame d’un couteau entre et ressort sans résistance.", 20),
          ("Égoutte-les, écrase-les au presse-purée, puis ajoute le beurre et le lait chaud petit à petit en "
           "mélangeant. Sale et ajoute un peu de muscade.", 5)], ["plaques"]),
]
COMPOSANTS += ACCOMPAGNEMENTS
GROUPE_FRITES = [
    {"titre": "Frites maison", "nom": "frites", "article": "les frites", "equip": ["friteuse", "plaques"]},
    {"titre": "Potatoes maison au four", "nom": "potatoes", "article": "les potatoes", "equip": ["four"], "leger": True, "emoji": "🥔"},
    {"titre": "Potatoes maison au air fryer", "nom": "potatoes", "article": "les potatoes", "equip": ["air fryer"], "leger": True, "emoji": "🥔"},
    {"titre": "Frites au four", "nom": "frites au four", "article": "les frites", "equip": ["four"], "leger": True},
    {"titre": "Frites au air fryer", "nom": "frites au air fryer", "article": "les frites", "equip": ["air fryer"], "leger": True},
    {"titre": "Purée maison", "nom": "purée", "article": "la purée", "equip": ["plaques"], "emoji": "🥣"},
]

ACC = {"role": "accompagnement", "groupe": "frites", "label": "Accompagnement", "ajustable": True}

# (id, groupe du plat, service, après le service, recettes figées remplacées : la 1re donne emoji, tags et méta)
PLATS = [
    ("BURGERS_MAISON", "burger_maison", "Sers les burgers avec {accompagnement}.", [RESTES], [5340, 5360, 5361, 5362]),
    ("BURGER_CHEDDAR", "burger_cheddar", "Sers les burgers avec {accompagnement}.", [RESTES], [5484]),
    ("CARBONNADE", "carbonnade", "Sers la carbonnade bien chaude avec {accompagnement}.", [RESTES], [5527]),
    ("VOL_AU_VENT", "vol_au_vent", "Sers le vol-au-vent avec le persil et {accompagnement}.", [RESTES], [5528]),
    ("POULET_COMPOTE", "poulet_compote", "Sers le poulet avec la compote et {accompagnement}, comme dans une bonne brasserie belge.", [RESTES], [5529]),
    ("BOULETS_LIEGEOISE", "boulets_liegeoise", "Sers les boulets et leur sauce avec {accompagnement}.", [RESTES], [5531]),
    ("MOULES", "moules", "Sers les moules tout de suite avec {accompagnement}.", ["Restes : les moules se mangent le jour même, on ne les garde pas."], [5533]),
    ("NUGGETS", "nuggets", "Sers les nuggets avec {accompagnement}, la salade et un peu de ketchup.", [RESTES], [5537]),
]

GARDER = ("famille", "proteine_slot", "cible", "populaire", "species", "form", "statut", "fete", "fete_aussi", "attention")


def plats_types(cat):
    """Lignes des plats types (avant assemblage), avec la liste des recettes remplacées."""
    out = []
    for pid, groupe, service, apres, remplacees in PLATS:
        o = cat[remplacees[0]]
        mo = o[11] or {}
        meta = {"source": SOURCE, "creation": CREATION, "type": "plat", "portions": 4, "entier": False,
                "issu_de": remplacees}
        for k in GARDER:
            if k in mo:
                meta[k] = mo[k]
        meta["plat_type"] = {"id": pid, "titre": "{plat} et {accompagnement}", "service": service, "apres": apres,
                             "places": [{"role": "plat", "groupe": groupe, "label": GROUPES[groupe]["label"]}, ACC]}
        tags = ",".join([t for t in str(o[3]).split(",") if t and t != "potatoes"] + ["plat_type"])
        out.append(([o[0], o[1], 0, tags, "", "", "", 0, 0, 0, 0, meta], remplacees))
    return out
