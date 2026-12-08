"""Tests du relecteur : python3 -m unittest tools/relecture/test_relecture.py"""
import json, os, sys, unittest

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import relire_synthetiques as rs  # noqa: E402
import appliquer_corrections as ac  # noqa: E402

RACINE = os.path.dirname(os.path.dirname(ICI))
CAT = json.load(open(os.path.join(RACINE, "data", "recettes.json"), encoding="utf-8"))
TABLE = json.load(open(os.path.join(RACINE, "data", "ingredients.json"), encoding="utf-8"))["ingredients"]


def ligne(titre_contient, *mots):
    for i, r in enumerate(CAT):
        m = r[11] if isinstance(r[11], dict) else {}
        if m.get("source") == rs.SOURCE and not m.get("quarantaine") and titre_contient in r[1] \
                and all(w in r[5] for w in mots):
            return i, r
    raise unittest.SkipTest("pas d'exemple")


class Relecture(unittest.TestCase):
    def test_relire_deux_fois_ne_change_rien(self):
        for i in rs.liste_lots(CAT)[:400]:
            if CAT[i][11].get("quarantaine"):
                continue
            r1, _, _ = rs.relire(i, CAT[i], TABLE)
            r2, codes, verdict = rs.relire(i, r1, TABLE)
            self.assertEqual(r1, r2, i)
            self.assertEqual(codes, [], i)

    def test_champ_etapes_suit_meta(self):
        for i in rs.liste_lots(CAT)[:400]:
            r, _, _ = rs.relire(i, CAT[i], TABLE)
            self.assertEqual(r[5], " ".join(s["text"] for s in r[11]["steps"]))

    def test_sauce_tomate_jamais_apres_un_steak(self):
        i, r = ligne("Steak de bœuf", "Verse ensuite les tomates concassées")
        out, codes, _ = rs.relire(i, r, TABLE)
        self.assertIn("sauce_tomate_a_part", codes)
        self.assertNotIn("Verse ensuite les tomates concassées", out[5])
        self.assertIn("Verse la sauce tomate sur le steak de bœuf", out[5])

    def test_appliquer_refuse_un_titre_different(self):
        cat = [list(CAT[0])]
        corr = {"recettes": {"0": {"titre": "autre", "champs": {"2": 10}}}}
        with self.assertRaises(SystemExit):
            ac.appliquer(cat, corr)


if __name__ == "__main__":
    unittest.main()
