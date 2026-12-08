# Relecture en masse des recettes synthétiques

Les 2 803 recettes `catalogue-test-synthetique` sont fabriquées à partir d'environ 1 080 phrases de modèle (25 protéines × 5 féculents × 7 légumes × 5 assaisonnements). Leurs défauts viennent donc des modèles, pas de chaque recette : la relecture corrige les modèles fautifs partout où ils apparaissent, puis vérifie le résultat.

## Les trois étapes

1. **Relire un lot** (ne touche pas au catalogue) :
   ```
   python3 tools/relecture/relire_synthetiques.py --lot 2 --sortie tools/relecture/corrections/lot-02.json --rapport tools/relecture/corrections/lot-02.md
   ```
   Un lot = 200 recettes, dans l'ordre des numéros. La liste des lots est figée dans `lots-synthetiques.json` (les lots ne bougent pas quand des recettes partent en quarantaine).
2. **Appliquer** (le seul script qui écrit `data/recettes.json`) :
   ```
   python3 tools/relecture/appliquer_corrections.py tools/relecture/corrections/lot-02.json
   ```
   Il refuse le fichier si une recette a changé de titre depuis la relecture, et ne retire jamais de ligne.
3. **Vérifier** : `python3 tools/verifier_catalogue.py --git origin/main` doit finir sur 0 erreur.

Chaque recette relue garde une trace dans sa méta : `relecture: {lot, date, resultat, corrections}`. Statut : `relue_auto` (décision de Jérémy, 08/12/2026) — distinct de `valide_personne`, donc une recette relue par le script ne passe pas devant les recettes validées à la main dans le swipe.

## Ce que le relecteur corrige

Voir le rapport de chaque lot (`corrections/lot-XX.md`). En bref : accords (« émiette-la »), parenthèses de modèle laissées dans les phrases, températures contradictoires des légumes au four, quinoa sans ébullition, sauce tomate qui mijotait 15 min sur un steak ou un poisson déjà cuit (maintenant faite à part), « baisse le feu » / « hors du feu » / « frotte la viande » sur des plats au four ou des pois chiches, ail haché jamais utilisé, portions de légumes trop petites (nutrition recalculée), boissons. Les combinaisons « … et tomates à la sauce tomate » partent en quarantaine (`combinaison_redondante`).

## Tests

```
python3 -m unittest tools/relecture/test_relecture.py
```
