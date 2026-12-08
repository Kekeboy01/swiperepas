# Assemblage des plats par composants (6.10.0, 6.11.0)

Un **plat type** (ex. « Steak frites salade ») n'est pas une recette figée : il liste des **places** (viande, accompagnement, légume, sauce). Chaque place est remplie par un **composant**, c'est-à-dire une recette du catalogue (frites maison, potatoes au four, steak sans matière grasse, sauce au poivre allégée…). L'app choisit le composant au moment de l'affichage, selon le profil.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `data/substitutions.json` | la table de substitution : pour chaque groupe, les composants qui peuvent remplir la même place |
| `js/assemblage.js` | le moteur : choix des composants, fusion des ingrédients, kcal, étapes ; et la carte « 🧩 Assemblé pour toi » de la fiche |
| `tools/assemblage/generer_plats_types.py` | ajoute ou met à jour les composants et le plat type dans `data/recettes.json` |
| `tools/assemblage/plats_populaires.py` | lot 2 (6.11.0) : burgers, carbonnade, vol-au-vent, poulet compote, boulets, moules, nuggets |
| `tools/assemblage/assembler_defaut.js` | calcule la version classique enregistrée dans le catalogue (même moteur que l'app) |
| `tools/assemblage/test_assemblage.js` | tests du moteur sur le vrai catalogue |

## Comment l'app choisit

Pour chaque place, dans cet ordre :

1. **Le matériel.** Un composant qui demande un appareil que la personne n'a pas n'est jamais choisi (`equip` : il faut au moins un des appareils de la liste). Profil vide = cuisine standard (four + plaques). Les plaques sont toujours supposées.
2. **Le choix à la main** sur la fiche, s'il est faisable avec son matériel.
3. **Les objectifs.** « Plus léger » : les options `leger`, puis la moins calorique (à 10 kcal près, c'est pareil), puis celle qui utilise un appareil en plus (air fryer), puis l'ordre de la table.
4. **Les goûts et les allergies.** Un composant qu'elle n'aime pas, ou qui contient un de ses allergènes, est écarté.
5. **Le plafond de kcal** (`Profil → max kcal par repas`). Si le plat le dépasse, l'accompagnement et la sauce (places `ajustable`) sont réduits, jusqu'à 50 % au plus. Si ça ne suffit pas, l'app reprend les options légères, sauf si la personne a choisi à la main. La viande ne bouge jamais.

Un régime (sans porc, végétarien…) adapte d'abord les composants : l'app assemble avec les versions adaptées.

Ensuite, les ingrédients sont fusionnés (mêmes nom et unité additionnés). Les étapes suivent cet ordre : d'abord les préparations, puis les cuissons rangées par heure de départ (« Quand il reste environ 10 min : … »), puis ce qui se fait à froid, et enfin la phrase de service du plat type (et `apres`, par exemple les restes). La préparation d'un élément qui démarre plus de 20 min après le début arrive juste avant sa cuisson.

## Ajouter un plat type

1. Écrire les composants qui manquent (des recettes normales, `méta.type` « brique » ou « sauce », pour 4 portions).
2. Ajouter leur groupe dans `data/substitutions.json`. La première option est la version classique.
3. Ajouter le plat type dans `generer_plats_types.py`, avec `méta.plat_type` : `id`, `titre` et `service` (avec `{role}`), et la liste des `places` (`role`, `groupe`, `label`, `ajustable`).
4. Lancer `python3 tools/assemblage/generer_plats_types.py`, puis `node tools/assemblage/test_assemblage.js` et `python3 tools/verifier_catalogue.py --git origin/main`.

## Sur la fiche

La carte « 🧩 Assemblé pour toi » montre, pour chaque place qui a plusieurs options, une rangée de vignettes à faire glisser (champ `emoji` de la table, sinon celui de la recette). Un plat dont une place n'a aucune option faisable avec le matériel est mis en quarantaine dans l'app seulement (`sans_appareil`), donc retiré du swipe et de la recherche.
