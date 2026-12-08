import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from verifier_site import verifier  # noqa: E402


def site(fichiers):
    d = Path(tempfile.mkdtemp())
    for nom, texte in fichiers.items():
        (d / nom).parent.mkdir(parents=True, exist_ok=True)
        (d / nom).write_text(texte, encoding="utf-8")
    return d


class TestVerifierSite(unittest.TestCase):
    def test_site_propre(self):
        d = site({
            "index.html": '<script src="./js/a.js?v=2"></script><a href="https://x.fr/">x</a>',
            "js/a.js": "let a = 1;",
            "service-worker.js": "const CORE=['./','./index.html','./js/a.js?v=2'];",
            "data/r.json": "[1]",
        })
        erreurs, avert = verifier(d)
        self.assertEqual(erreurs, [])
        self.assertFalse([w for w in avert if "service-worker" in w])

    def test_fichier_absent(self):
        d = site({"index.html": '<script src="./js/absent.js"></script>'})
        self.assertTrue(any("absent.js" in e for e in verifier(d)[0]))

    def test_json_illisible(self):
        d = site({"index.html": "", "data/r.json": "[1,"})
        self.assertTrue(any("JSON" in e for e in verifier(d)[0]))

    def test_service_worker_pas_a_jour(self):
        d = site({
            "index.html": '<script src="./js/a.js?v=3"></script><script src="./js/b.js?v=1"></script>',
            "js/a.js": "", "js/b.js": "",
            "service-worker.js": "const CORE=['./js/a.js?v=2'];",
        })
        av = verifier(d)[1]
        self.assertTrue(any("a.js" in w and "v=2" in w for w in av))
        self.assertTrue(any("b.js" in w and "hors ligne" in w for w in av))


if __name__ == "__main__":
    unittest.main()
