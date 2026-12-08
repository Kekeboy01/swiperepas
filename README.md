# DeliSwipe (SwipeRepas)

Site statique publié par GitHub Pages sur deliswipe.com. Pas de compilation : les fichiers du dépôt sont servis tels quels.

| Où | Quoi |
|---|---|
| `index.html`, `js/`, `css/`, `assets/` | l'app |
| `service-worker.js` | cache hors ligne (changer le nom du cache à chaque version) |
| `sw.js` | ancien service worker des notifications, plus enregistré par l'app (gardé pour les anciens téléphones) |
| `admin.html` | administration |
| `data/recettes.json` | catalogue (le numéro d'une recette = sa ligne : ne jamais retirer une ligne) |
| `data/ingredients.json` | valeurs nutritionnelles des ingrédients |
| `data/substitutions.json` | table de substitution des composants des plats types (voir `tools/assemblage/LISEZ-MOI.md`) |
| `tools/` | vérificateurs et outil de relecture (voir leurs LISEZ-MOI) |
| `tests6/` | tests de l'app (Node + Chrome) |
| `v6/` | ancienne version de test 6.0 |
| `archives/` | anciens fichiers rangés, plus chargés par l'app |
| `CHANGELOG-6.md` | historique des versions 6.x |

À chaque envoi sur GitHub, deux vérifications tournent seules (onglet Actions) : le catalogue (`tools/verifier_catalogue.py`) et le site (`tools/verifier_site.py`).
