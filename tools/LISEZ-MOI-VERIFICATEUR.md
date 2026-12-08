# Vérificateur du catalogue

`tools/verifier_catalogue.py` relit `data/recettes.json` et signale ce qui casserait l'app ou les numéros des recettes. Il sert de garde-fou à la relecture en masse : chaque lot corrigé doit passer sans erreur avant d'être publié.

## Le lancer

Depuis le dossier du site (Windows : `py` à la place de `python3`) :

```
python3 tools/verifier_catalogue.py --reference ancien-recettes.json --rapport rapport.md
```

- `--reference` : la version d'avant (une sauvegarde). Sans elle, les contrôles « lignes » et « numéros » ne sont pas faits.
- `--git origin/main` : même chose, en prenant l'ancienne version dans git.
- `--rapport rapport.md` : tableau lisible de toutes les remarques.
- `--json rapport.json` : les mêmes remarques pour un script ou un fil de relecture.

Il finit par `Bilan : X erreur(s), Y avertissement(s).` Une **erreur** bloque (code de sortie 1). Un **avertissement** est à regarder, sans bloquer.

Sur GitHub, il tourne tout seul (onglet Actions) à chaque envoi ou PR qui touche `data/recettes.json` ou `data/ingredients.json`, en comparant à la version précédente.

## Ce qui est une erreur

| Règle | Ce qui est vérifié |
|---|---|
| lignes | le nombre de lignes ne baisse jamais |
| numeros | une recette ne change jamais de ligne (pour retirer une recette : `méta.quarantaine`, jamais supprimer la ligne) |
| structure | chaque ligne a 12 champs, le dernier est un objet |
| champs | emoji, titre, temps, tags, ingrédients, étapes, nutrition présents et bien typés |
| ingredients | chaque ingrédient existe dans `ingredients.json`, avec une unité convertible en grammes |
| nutrition | kcal, protéines, glucides, lipides = le calcul de l'app (tolérance : 15 kcal ou 8 %, 3 g ou 15 %) |
| doublon | deux recettes actives n'ont pas le même titre (majuscules, accents, ponctuation ignorés) |
| sauces | chaque sauce de `méta.sauces` existe et est active |
| substitutions | chaque composant de `data/substitutions.json` existe et est actif ; chaque place d'un plat type (`méta.plat_type`) renvoie à un groupe de la table |

Les recettes en quarantaine ne sont contrôlées que pour leur place et leur structure.

## Ce qui est un avertissement

Kcal par portion hors 60 à 1 100 pour un plat, temps hors 3 à 300 min, `portions` différent de 4 sans `entier` (l'app lit alors les quantités comme pour 4), étapes très courtes, mêmes ingrédients qu'une autre recette active (quasi-doublon ; pas pour deux composants du même groupe de substitution, comme les potatoes au four et au air fryer), recette sortie de quarantaine.

## Tests

```
python3 -m unittest tools/test_verifier_catalogue.py
```

## Vérification du site

`tools/verifier_site.py` contrôle le reste du site, à chaque envoi sur GitHub (action « Vérifier le site ») :

- **erreur** : un fichier cité par `index.html`, `admin.html`, les pages légales ou `service-worker.js` est absent (fichier oublié lors d'un « Upload files ») ; un JavaScript chargé par l'app a une erreur de syntaxe ; un JSON de `data/` ou le manifeste est illisible ;
- **avertissement** : un script ou une feuille de style d'`index.html` manque dans la liste hors ligne du service worker, ou y figure avec un autre `?v=`.

```
python3 tools/verifier_site.py
python3 -m unittest tools/test_verifier_site.py
```
