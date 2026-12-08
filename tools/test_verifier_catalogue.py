"""Tests du vérificateur : python3 -m unittest tools/test_verifier_catalogue.py"""
import copy
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import verifier_catalogue as v  # noqa: E402

TABLE = {
    "riz": {"n": [350, 7, 77, 1]},
    "poulet": {"n": [120, 22, 0, 3], "u": {"pce": 150}},
    "sel": {"n": [0, 0, 0, 0], "u": {"pincée": 1}},
}


def recette(titre, ings="riz;400;g;E|poulet;4;pce;E|sel;1;pincée;F", meta=None):
    ligne = ["🍚", titre, 30, "diner,poulet", ings,
             "Fais cuire le riz 12 min. Fais dorer le poulet 8 min de chaque côté. Sers chaud.",
             "", 0, 0, 0, 0, meta or {}]
    calc, _ = v.calculer_nutrition(ligne, TABLE)
    if calc:
        ligne[7:11] = calc
    return ligne


def quarantaine(titre):
    return ["🍚", titre, 30, "diner", "riz;400;g;E", "Cette recette a été retirée du catalogue.",
            "", 0, 0, 0, 0, {"quarantaine": "doublon_exact"}]


def regles(rap, niveau="ERREUR"):
    return sorted({r["regle"] for r in rap.remarques if r["niveau"] == niveau})


class Tests(unittest.TestCase):
    def setUp(self):
        self.cat = [recette("Poulet riz"), quarantaine("Ancien plat"), recette("Poulet riz curry",
                    ings="riz;300;g;E|poulet;4;pce;E")]

    def test_catalogue_propre(self):
        rap, resume = v.verifier(self.cat, TABLE, copy.deepcopy(self.cat))
        self.assertEqual(regles(rap), [])
        self.assertEqual(resume["modifiees"], 0)

    def test_ligne_supprimee(self):
        nouveau = [self.cat[0], self.cat[2]]
        rap, _ = v.verifier(nouveau, TABLE, self.cat)
        self.assertIn("lignes", regles(rap))
        self.assertIn("numeros", regles(rap))

    def test_insertion_au_milieu(self):
        nouveau = [self.cat[0], recette("Nouveau plat", ings="riz;200;g;E|poulet;2;pce;E")] + self.cat[1:]
        rap, _ = v.verifier(nouveau, TABLE, self.cat)
        self.assertIn("numeros", regles(rap))

    def test_ajout_en_fin_et_quarantaine_ok(self):
        nouveau = copy.deepcopy(self.cat)
        nouveau[0][11]["quarantaine"] = "relecture"
        nouveau.append(recette("Nouveau plat", ings="riz;200;g;E|poulet;2;pce;E"))
        rap, resume = v.verifier(nouveau, TABLE, self.cat)
        self.assertEqual(regles(rap), [])
        self.assertEqual(resume["mises_en_quarantaine"], 1)
        self.assertEqual(resume["ajoutees"], 1)

    def test_titre_retouche_ok(self):
        nouveau = copy.deepcopy(self.cat)
        nouveau[0][1] = "Poulet rôti et riz"
        rap, resume = v.verifier(nouveau, TABLE, self.cat)
        self.assertEqual(regles(rap), [])
        self.assertEqual(resume["titres_changes"], 1)

    def test_nutrition_incoherente(self):
        self.cat[0][7] += 200
        rap, _ = v.verifier(self.cat, TABLE)
        self.assertEqual(regles(rap), ["nutrition"])

    def test_arrondi_tolere(self):
        self.cat[0][7] += 3
        rap, _ = v.verifier(self.cat, TABLE)
        self.assertEqual(regles(rap), [])

    def test_entier_divise_par_portions(self):
        ligne = recette("Gâteau", ings="riz;600;g;E", meta={"entier": True, "portions": 6})
        self.assertEqual(ligne[7], 350)  # 600 g × 3,5 kcal / 6 parts
        rap, _ = v.verifier([ligne], TABLE)
        self.assertEqual(regles(rap), [])

    def test_ingredient_inconnu_et_unite(self):
        self.cat[0][4] += "|truffe;10;g;E|riz;2;bol;E"
        rap, _ = v.verifier(self.cat, TABLE)
        msgs = " ".join(r["message"] for r in rap.remarques)
        self.assertIn("truffe", msgs)
        self.assertIn("bol", msgs)
        self.assertEqual(regles(rap), ["ingredients"])

    def test_doublon_titre_accents(self):
        self.cat[2][1] = "POULET  riz !"
        rap, _ = v.verifier(self.cat, TABLE)
        self.assertIn("doublon", regles(rap))

    def test_doublon_avec_quarantaine_ok(self):
        self.cat[1][1] = "Poulet riz"
        rap, _ = v.verifier(self.cat, TABLE)
        self.assertNotIn("doublon", regles(rap))

    def test_champs_requis(self):
        self.cat[0][1] = ""
        self.cat[2][2] = None
        rap, _ = v.verifier(self.cat, TABLE)
        self.assertIn("champs", regles(rap))

    def test_structure(self):
        self.cat[1] = self.cat[1][:11]
        rap, _ = v.verifier(self.cat, TABLE)
        self.assertIn("structure", regles(rap))

    def test_sauce_absente(self):
        self.cat[0][11]["sauces"] = ["Sauce fantôme"]
        rap, _ = v.verifier(self.cat, TABLE)
        self.assertEqual(regles(rap), ["sauces"])

    def _plat_type(self, groupe="g1", titre="{acc} maison"):
        self.cat.append(recette("Plat type", ings="riz;200;g;E|poulet;2;pce;E|sel;2;pincée;F",
                                meta={"plat_type": {"titre": titre, "places": [{"role": "acc", "groupe": groupe}]}}))
        return {"groupes": {"g1": {"options": [{"titre": "Poulet riz", "equip": []},
                                               {"titre": "Poulet riz curry", "equip": ["four"]}]}}}

    def test_substitutions_ok(self):
        subs = self._plat_type()
        rap, _ = v.verifier(self.cat, TABLE, None, subs)
        self.assertEqual(regles(rap), [])

    def test_substitutions_composant_absent(self):
        subs = self._plat_type()
        subs["groupes"]["g1"]["options"].append({"titre": "Ancien plat"})  # en quarantaine
        rap, _ = v.verifier(self.cat, TABLE, None, subs)
        self.assertEqual(regles(rap), ["substitutions"])

    def test_substitutions_groupe_ou_place_inconnus(self):
        subs = self._plat_type(groupe="g9", titre="{acc} et {sauce}")
        rap, _ = v.verifier(self.cat, TABLE, None, subs)
        msgs = [r["message"] for r in rap.remarques if r["regle"] == "substitutions"]
        self.assertEqual(len(msgs), 2)

    def test_quasi_doublon_meme_groupe_tolere(self):
        a = recette("Potatoes four", ings="riz;100;g;E")
        b = recette("Potatoes air fryer", ings="riz;120;g;E")
        self.cat += [a, b]
        rap, _ = v.verifier(self.cat, TABLE)
        self.assertIn("quasi-doublon", regles(rap, "AVERTISSEMENT"))
        subs = {"groupes": {"frites": {"options": [{"titre": "Potatoes four"}, {"titre": "Potatoes air fryer"}]}}}
        rap, _ = v.verifier(self.cat, TABLE, None, subs)
        self.assertNotIn("quasi-doublon", regles(rap, "AVERTISSEMENT"))


if __name__ == "__main__":
    unittest.main()
