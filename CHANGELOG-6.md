# SwipeRepas 6.0.0 (version de test, dossier /v6/)

Date : 24/11/2026. Version précédente : 5.60.0, qui reste en ligne à la racine. Elle est sauvegardée dans la branche `sauvegarde-5.60.0` et dans le zip sur le PC.

## Principe
- Nouvelle interface posée **par-dessus** le code 5.60.0, dans `js/ui6.js` et `css/ui6.css`.
- `js/app.js` est identique à la 5.60.0, à deux changements près : le chemin des données (`../data/`, partagé avec la racine) et le numéro de version.
- Aucune fonction supprimée. Chaque écran remplacé reste disponible : « Vue complète de la semaine », « Tous les réglages (ancienne page) », « Plus d'actions » sur la fiche.
- Mêmes données que la 5.60.0 : mêmes recettes, même dictionnaire, Ciqual 2020. Le moteur n'a pas été reconstruit.

## Ajouté
- **Palette Terracotta** : #D8613F, #BD4D31, #C94C3B, #FFF8F1, #E5B94B, #68705A, #DFF2F7, #29231F.
- **Accueil** avec 3 actions : Préparer ma semaine, Cuisiner maintenant, Reprendre · Ma semaine. Daily dit « Que faisons-nous aujourd'hui ? ».
- **Navigation** en 5 onglets : Accueil, Semaine, Cuisiner, Courses, Profil. La recherche est dans la loupe en haut, le garde-manger dans le Profil.
- **Profil** en 6 sections repliables : Mon foyer, Mes goûts, Ma semaine habituelle, Mon organisation, Ma cuisine, Mes objectifs · modes.
  - Les réponses de la présentation de Daily (meal prep, objectif) remplissent le profil.
  - « Préparer ma semaine » ne repose plus les questions déjà connues : on arrive directement au récapitulatif.
- **Modes** (règles nouvelles, **à valider**) :
  - Normal : les recettes classiques restent classiques. Rien n'est remplacé, la friteuse est permise.
  - Équilibré : une salade verte est ajoutée aux plats sans légume.
  - Allégé : la version allégée de la recette est appliquée par défaut quand elle existe.
  - Plus protéiné : +25 % sur la protéine principale des plats. Combinable avec les autres modes.
- **Prep meal 6.0** : c'est une option d'organisation, pas un mode. Le parcours :
  1. Swipe d'une grande base, avec 3 idées de plats.
  2. ♥ → « Pour combien de repas veux-tu utiliser cette base ? » : 2 ou 3, rien n'est imposé.
  3. Deuxième base (ou « Pas de deuxième base »).
  4. Swipe des plats des bases.
  5. Swipe des autres plats (libres).
  6. Planning.
  - Si le profil dit Prep meal = NON, aucune question n'est posée.
- **Planning** :
  - Semaine 1 | Semaine 2 : deux plannings séparés, tous les deux enregistrés.
  - Un jour à la fois, avec des onglets Lun…Dim et les vraies dates.
  - Lignes : Midi, Soupe du midi, Soir, Soupe du soir, Dessert, Smoothie, Eau aromatisée, avec ❄️ si le plat se congèle.
  - Une ligne touchée affiche : Ouvrir, Cuisiner, Changer, Déplacer, Supprimer, plus les infos (prep, restes, anti-gaspi, accompagnement, sauce).
- **Fiche recette** :
  - Photo, nom, temps, difficulté, mode.
  - Onglets Ingrédients / Étapes / Nutrition. Les ingrédients sont des lignes « nom · quantité › », et la ligne « Sauce › » permet de la changer.
  - Barre ❄️ Conservation · 📤 Partager · ＋ Ajouter, puis « Commencer à cuisiner ».
- **Substitutions** : les meilleures alternatives sont classées dans l'ordre du moteur, avec un pourcentage d'affichage. Le calcul reste interne.
- **❄️ Conservation** propre à chaque recette : réfrigérateur, congélation, décongélation, réchauffage, priorité.
- **Swipe** : nom, accompagnement, temps, difficulté, mode et « Voir la recette ». La fiche technique (kcal, macros) est déplacée dans la recette.
- **Rappels de Daily**, calculés sur les vraies dates. La semaine préparée commence le lundi qui vient.
  - Jour 1 : rien.
  - Lendemain de la session : « Ton repas est prêt… pense à congeler ».
  - Veille d'un repas congelé : « place ton repas au réfrigérateur ».
  - Avant-dernier jour : « On prépare la suite ? », avec le bouton PRÉPARER LA PROCHAINE SEMAINE.
- **Partage de la semaine** en texte. Les partages de la recette et de la liste sont conservés.
- **Daily** :
  - Nouvelle bibliothèque d'images dans `assets/daily/` : master, 12 tenues, 5 poses.
  - Il ne parle que s'il est utile : il se tait dans la recherche, le garde-manger, le swipe, les courses et le profil, sauf pour une alerte utile.
  - Les thèmes saisonniers ne sont **pas activés**.
- **Service worker** propre à /v6/ (cache `swipe-repas-v6-6000`). Il ne supprime que ses propres caches.

## Corrigé pendant les tests
- La sélection « meal prep : oui » de la présentation n'arrivait pas dans le profil.
- La bulle de la présentation était écrasée (conflit de style). Corrigé.
- L'étiquette « Autres poses utiles » apparaissait sur l'image de Daily qui salue. Corrigé.
- Le nombre de plats de base dépassait le nombre de soirs. Le surplus va maintenant sur les midis.
- Le texte d'accompagnement était redondant (« riz » sous « … riz et poulet ») ou montrait la farine ou la chapelure. Corrigé.

# 6.0.1 (25/11/2026) — version officielle
- Validée par la personne et publiée à la racine. La 5.60.0 est sauvegardée dans la branche `sauvegarde-5.60.0`.
- **Courses, rayon Surgelés** : les surgelés se vendent en paquets, pas à la pièce. Tout est donc converti en **grammes**, arrondis à 10 g au-dessus, avec le poids moyen du produit pris dans le dictionnaire (poids d'une pièce, ou poids du paquet ou de la barquette). Exemple : « carottes (surgelés) 200 g » au lieu de « 2 carottes ».
- L'adresse /v6/ renvoie vers la version officielle et retire son service worker.

## 6.1.0 (26/11/2026) — nouvelle Daily + fiche « Santé & tolérances »
- **Daily** : nouvelles images (sans nom commercial ni slogan) dans `assets/daily/master`, `poses`, `conseils`.
- **Santé & tolérances** (Profil → Santé & tolérances) : couche `js/health.js` + `css/health.css`, posée par-dessus app.js et ui6.js, sans fonction supprimée.
  - Recherche de situation (17 noms), toutes **MANUAL_ONLY** : aucun aliment n'est ajouté automatiquement, aucun profil médical inventé.
  - Aliments = identifiants existants de `data/ingredients.json`. Statuts UNKNOWN / TOLERATED / LIMIT / AVOID / STRICT_EXCLUSION, 6 origines, fréquences (jamais, max 1/2/3 par semaine, occasionnellement, espacer, personnaliser).
  - Tri par swipe (droite = je tolère, gauche = je préfère éviter, haut = exclure, boutons visibles, toucher = détail).
  - Moteur : exclusion stricte partout (via `allergyHit`), fréquences et « à éviter » dans le swipe des repas (`phasePool`, `swipe`), avertissement sur la carte.
  - Apprentissage : après 3 plats acceptés malgré « à éviter / à limiter », Daily pose la question (oui / non / plus tard) — jamais de modification seule.
  - Données dans le profil sur l'appareil (localStorage) ; bouton « Supprimer toutes mes informations santé ».
- Correctif : minuteurs de cuisine `60010` → `60000` ms par minute (reste d'un ancien remplacement de version).
- Tests : `tests6/t8_sante_noyau.js` (49), `t9_sante_app.js` (37) puis `t10_sante_rechargement.js` (10) avec le même STORE, `t11_sante_chrome.py` (7, vrai Chrome). Anciens tests : 80/80.

## 6.2.0 (26/11/2026) — recommandations générales par maladie (sources officielles)
- Nouveau fichier `js/health-templates.js` : 15 profils sourcés (reflux, diabète 1, diabète 2, prédiabète, Crohn, RCH, autre MICI, intestin irritable, maladie cœliaque, intolérance au lactose, hypertension, cholestérol, goutte, ulcère, dyspepsie). Chaque aliment = un identifiant de `data/ingredients.json` + la phrase de la source qui le justifie. Sources : ameli.fr, Santé.fr, SNFGE, SFHGL, AFDIAG, Afa Crohn RCH, Fédération Française des Diabétiques.
- 5 situations sans liste d'aliments, avec une information honnête : endométriose (HAS : pas de régime recommandé), allergie alimentaire (renvoi vers Mes allergies), intolérance au fructose, autre intolérance, maladie rénale chronique (consignes individuelles).
- Les recommandations restent consultables à tout moment (« Voir les recommandations ») avec les liens des sources.
- Les aliments proposés arrivent en « À vérifier pour moi » ; la recommandation est affichée (« à limiter », « à exclure »…) et ne s'applique que si l'utilisateur appuie sur « Suivre la recommandation ».
- « Mettre en pause » une situation (ex. Crohn hors poussée) suspend les aliments venus de son profil, sauf ceux dont l'utilisateur a fait sa propre règle.
- Retirer une situation enlève seulement les aliments proposés jamais triés ; les choix de l'utilisateur restent.
- Tests : t8 (66), t9 (38) + t10 (10), t12 (19), t11 Chrome (8). Anciens tests 80/80.

## 6.3.0 (27/11/2026) — endométriose : alimentation anti-inflammatoire + recettes adaptées
- Nouveau statut **FAVOR — « J’en veux plus souvent »** : rien n'est retiré ; les plats riches en aliments favorisés remontent dans la pile du swipe (tirage pondéré selon la part d'aliments favorisés). Badge 🌿 sur la carte du plat. Tri des aliments : **swipe vers le bas = J'en veux plus** (+ bouton, + flèche bas).
- **Endométriose** (niveau de preuve **limité** affiché) :
  - 44 aliments anti-inflammatoires **à favoriser** (poissons, huile d'olive, noix, légumes, fruits, légumineuses, céréales complètes, herbes et épices). Crucifères non mis en avant (étude NHS II).
  - 26 aliments pro-inflammatoires **à éviter, sans suppression** : viande rouge (2×/sem. max), charcuterie (1×/sem.), beurre et crèmes (2×/sem.), huile de tournesol (1×/sem.), sucres (2×/sem.), alcool (1×/sem.). Aucune exclusion stricte.
  - Sources : HAS 2017, ARS Hauts-de-France/EndoFrance, méta-analyse 2022 (viande rouge, graisses saturées et trans), revues Nutrients 2022, IJFS 2025, Frontiers 2026, Current Obesity Reports 2025, étude JOGOH 2026, Inserm (Quotidien du Médecin).
- **Cuisine anti-inflammatoire** (réglage « Adapter mes recettes », activé en chargeant le profil endométriose, modifiable) : dans les plats salés, beurre et huile de tournesol → huile d'olive, crème fraîche/liquide → crème légère, mêmes quantités ; ingrédients, étapes, courses suivent. Desserts, sauces, bases, et beurre de pâte (quiche, tarte…) inchangés. Note 🌿 sur la fiche recette. Endométriose en pause → recettes d'origine.
- « Appliquer d'un coup » : seulement les recommandations qui ne suppriment rien (à favoriser, à éviter/limiter avec fréquence).
- Les fréquences recommandées (« 2 fois par semaine maximum ») sont appliquées avec la recommandation.
- Tests : t8 89, t9 38 + t10 10, t12 33, t11 Chrome 8. Anciens tests 80/80.

## 7.5.0 (12/12/2026) — Daily fait visiter les menus après le premier parcours

Demande de Jérémy : après le premier plat (ou la première semaine), le nouvel utilisateur n'est plus lâché sur la page.
- **La visite des menus** (`js/visite7.js`) : une fois le premier parcours fini et la page du menu du bas affichée, Daily montre chaque menu, l'un après l'autre. Un rond lumineux entoure le bouton du menu, qui est grossi (il bat doucement), et une bulle de Daily explique, juste au-dessus. La page correspondante s'affiche derrière.
  1. **Accueil** : tu retrouves tout ici.
  2. **Découvrir** : toutes les recettes.
  3. **Semaine** : modifie ta semaine.
  4. **Courses** : tes courses à faire, et celles de la famille.
  5. Retour à l'**Accueil**, le menu **Profil** allumé : « remplis Profil → Mes repas pour que je comprenne mieux ta famille », et « crée ton compte, tout est enregistré » (cette phrase change si on est déjà connecté). Boutons : Remplir Mes repas (ouvre Mes goûts), Créer mon compte (ouvre Connexion), Plus tard.
- Elle attend 2 secondes pour laisser lire le petit message de fin (« C'est noté pour ce soir ! »), et attend aussi qu'une autre fenêtre (avertissement santé) soit fermée.
- **Une seule fois** : mémorisée sur le téléphone (`sr517_visite7`) et dans le profil (`visite7Vu`, qui suit le compte). « Passer la visite » à chaque étape, Échap au clavier. On peut la refaire : Profil → Aide → « La visite des menus avec Daily ».
- La dernière étape invitant déjà au profil, le panneau « Compléter mon profil » du planning n'apparaît plus en double.
- Les personnes qui avaient déjà fait le nouveau parcours (depuis le 11/12) verront la visite une fois, à leur prochain passage.
- Test `t32_visite.js`, ajouté à l'action « Vérifier le site ». Cache `swipe-repas-7350-beta`.

## 7.4.0 (12/12/2026) — Daily apprend de toutes les familles, la nuit

Étape 4 du plan d'évolution de Daily. Rien de nouveau à l'écran.
- **« Les familles qui gardent X gardent aussi Y »** : chaque nuit à 3 h 37 (UTC), Supabase calcule, à partir du journal anonyme des 90 derniers jours, les plats gardés ensemble (oui, cuisiné, favori). Une association n'est publiée que si au moins 5 familles différentes ont gardé les deux plats. Aucun identifiant ne sort, et le journal ne contient ni allergie, ni santé, ni régime. SQL : `tools/supabase/collectif_associations.sql` (table `moteur_collectif`, fonctions `calculer_associations` et `associations_collectives`, tâche de nuit `collectif_associations`). Le PC n'est pas nécessaire.
- **Le site lit le dernier résultat une fois par jour** (`js/collectif.js`) et le garde sur le téléphone : serveur ou PC éteint, Daily continue avec le dernier calcul.
- **Le moteur s'en sert sans écraser chaque famille** (`js/gout.js`, `bonusCollectif`) : un plat souvent gardé avec ceux que la famille a gardés ces dernières semaines gagne un peu. Plafonné, réglage `poids_collectif` (0,6) dans `data/moteur.json` (`gout-7.4.0`). 0 ou ancien fichier = éteint.
- Avec les 5 appareils actuels, aucune association n'atteint encore 5 familles : le calcul tourne, l'effet viendra avec les nouveaux utilisateurs.
- Allergies, régime, grossesse, matériel : toujours retirés avant le moteur ; vérifié avec une association très forte vers un plat interdit (t31).
- Test `t31_collectif.js`, ajouté à l'action « Vérifier le site ». Cache `swipe-repas-7340-beta`.

## 7.3.0 (12/12/2026) — Daily comprend pourquoi un plat plaît, et fait découvrir 3 cartes sur 10

Étapes 2 et 3 du plan d'évolution de Daily. Rien de nouveau à l'écran pendant le swipe.
- **Caractéristiques des plats** (`g:`) : croustillant, fondant, crémeux, croquant, fromagé, acidulé, fumé, copieux, léger, réconfortant. Lues dans le titre (croustillant, fondant, acidulé : titre seulement, la chapelure d'une boulette ne la rend pas croustillante) et les ingrédients, et reprises des étiquettes d'envie du Desire Engine du PC (`data/desire.json`, confiance ≥ 6/10), qui ne servaient jusqu'ici qu'à Daily Désir. 63 % des plats en ont au moins une. Elles apprennent moitié moins vite que les traits principaux et ne touchent ni les zones, ni la ressemblance, ni le goût collectif. Une famille qui garde du croustillant voit remonter des plats croustillants qu'elle n'a jamais vus.
- **« Ce que Daily a compris de mes goûts »** affiche aussi ces caractéristiques (🟢 le croustillant…), avec le ✕ « ce n'est pas vrai ».
- **Découverte ~3 cartes sur 10** (décision de Jérémy, 12/12) : chaque place du paquet est « découverte » ou « familière ». Une découverte = plat jamais vu qui apporte une protéine, un féculent, une cuisson ou une cuisine encore peu connue (vue moins de 3 fois). Sur une place découverte, la meilleure découverte selon les goûts appris passe devant ; sur une place familière, les découvertes reculent. Pas pendant une série de refus, ni pendant les 12 plats repères du début. Aucun badge, aucune mention. Mesuré : 3, 3 et 3 découvertes par série de 10 (sans quota : 4 à 6).
- **Réglages** : `data/moteur.json` passe en `gout-7.3.0` (4 réglages de plus). Sans ces réglages (fichier 7.2.0 remis), quota et caractéristiques sont éteints, même pour les goûts déjà appris sur le téléphone : le retour en arrière est complet.
- Repéré pour plus tard : le plafond du goût appris (`plafond_gout`) sature vite chez une famille qui a beaucoup swipé (les plats aimés finissent tous vers le même score). À régler avec le Bilan Daily quand il y aura des mesures.
- Allergies, régime, grossesse, matériel : toujours retirés avant le moteur ; vérifié avec le quota de découverte (t30) et par le bot 60 foyers.
- Test `t30_gouts_decouverte.js`, ajouté à l'action « Vérifier le site ». Cache `swipe-repas-7330-beta`.

## 7.2.0 (12/12/2026) — Daily prévoit, puis vérifie

Étape 1 du plan d'évolution de Daily (doc « Daily : état des lieux et plan d'évolution »). Rien ne change à l'écran ni dans le choix des cartes.
- **Prévision avant chaque oui/non** : le moteur de goût note la chance que le plat soit gardé (`p`), son score (`s`) et si la carte était une découverte (`d` : plat jamais vu dont la protéine ou la cuisine est encore peu connue). La prévision est prise avant que Daily apprenne du geste. Le journal anonyme l'envoie avec le geste, seulement si la personne a accepté les statistiques.
- **Version réelle du moteur** dans le journal : la colonne `moteur` portait toujours « gout-6.8.4 », elle porte maintenant la version de `data/moteur.json` (`gout-7.2.0`).
- **Réglages versionnés** : `data/moteur.json` (9 réglages expliqués en français, mêmes valeurs qu'avant), copie dans `archives/moteur/`. Revenir en arrière = remettre l'ancien fichier. Sans le fichier, le moteur garde ses valeurs par défaut. Mode d'emploi : `tools/moteur/LISEZ-MOI.md`.
- **Admin → 📏 Bilan Daily** : prévisions comparées aux gestes réels, par version et par semaine (classement AUC, erreur, bonnes prévisions, découvertes gardées). Fonction SQL `tools/supabase/admin_bilan_daily.sql`.
- Test `t29_previsions.js` (16 vérifications), ajouté à l'action « Vérifier le site ». Cache `swipe-repas-7320-beta`.

## 7.1.1 (11/12/2026) — « ce soir » : courses ou placard, et on swipe

- « Que manger ce soir », après « qui mange ce soir » : **🛒 Je vais faire les courses** ou **🥕 Avec ce que j’ai (frigo, placard)**.
- Courses : l’envie (léger, gourmand, rapide, réconfort) lance un **swipe pour 1 repas**, aux portions des personnes à table. Ce que la personne n’aime pas, les allergies, la grossesse et les goûts appris s’appliquent comme pour la semaine ; chaque oui/non nourrit le moteur. Le plat choisi va ce soir au planning et on arrive sur la liste de courses (un plat déjà prévu ce soir est remplacé, la notification le dit).
- Premières cartes d’un nouveau profil : des plats qui changent de l’ordinaire, choisis à la main pour chaque envie (smash burger, tikka masala, flammekueche, tacos, pad thaï, bo bun, dahl…). Plus de « poulet compote frites » en tête. Les plats de plus de 75 min (30 min pour « rapide ») passent en fin de paquet.
- Avec ce que j’ai : inchangé (viande, féculent, légumes → 3 idées).
- Swipe : « Favori » et « Ajouter les ingrédients aux courses » ne sont plus collés ; le second disparaît dans « ce soir » (le oui le fait déjà).

## 7.1.0 — étape 2 (11/12/2026) — qui mange à chaque repas, « ce soir » par envie, rappel étiquettes

- **Qui mange à chaque repas** (semaine et meal prep, dès qu'on est plusieurs) :
  - chaque personne coche « Le midi » et/ou « Le soir », avec un résumé par repas (« Le midi : 1 personne · Rien que toi, sans restriction ») ;
  - pendant le swipe du midi, seules les personnes qui mangent le midi comptent (allergies, grossesse) ; pareil le soir ;
  - les portions suivent : 1 personne le midi, 3 le soir… ;
  - hors d'un repas précis (planning, courses), tout le monde compte : c'est le plus prudent.
  - Liste de courses : chaque plat est vérifié pour les personnes à table à SON repas, et la ligne est surlignée avec le même contrôle. Corrige au passage un ancien défaut : l'alerte ne se déclenchait pas quand seuls les membres de la famille avaient des allergies.
- **Que manger ce soir** : « Qui mange ce soir ? », puis « Tu as envie de quoi ? » (Léger, Gourmand, Rapide, Réconfort) → 3 idées tout de suite. Ou bien la carte « Avec ce que j'ai dans le frigo » → « Je cuisine maintenant ».
- **Allergies « Je ne sais pas »** : rappel « vérifie les étiquettes, les sauces et les traces » sur le swipe, les idées du soir et chaque recette, pour les personnes à table. Un bouton « Préciser » mène au Profil.
- **Vitrine** : retirée de l'écran d'accueil (doublon). Les 3 captures sont maintenant dans le texte que Google lit avant le chargement de l'app, avec une description pour chacune, et dans les données structurées (`screenshot`).
- **Premiers plats d'un nouveau profil** : tant que Daily a vu moins de 15 réponses, les premières cartes sont des classiques populaires (pizza, poulet teriyaki, curry de pois chiches, omelette, croque-monsieur, pâtes au saumon…), avec une protéine différente à chaque fois. Chaque oui ou non apprend ainsi un maximum au moteur. Régime, allergies et famille s'appliquent avant.
- **Après le swipe**, sur le planning, une seule fois et seulement si le profil est encore léger : Daily invite à compléter le profil (niveau, matériel, temps, plats préférés), en expliquant que **le moteur s'en sert à chaque proposition**. Boutons « Compléter mon profil (1 min) » / « Plus tard ».
- 17 vérifications ajoutées à t28. Cache `swipe-repas-7311-beta`.

## 7.0.0 — étape 1 (11/12/2026) — nouveau parcours : choix du mode, « Ta famille », protection grossesse

Parcours validé par Jérémy (doc projet 32), après relecture par deux IA.
- **Premier lancement**, et « Refaire la présentation » :
  - Daily se présente, puis on choisit **Que manger ce soir / Planifier ma semaine / Meal prep** ;
  - ensuite, le régime de la maison ;
  - puis **« Ta famille »** : une carte par personne (prénom facultatif, âge), avec deux réponses obligatoires : allergies (**Aucune connue / Oui / Je ne sais pas**) et santé (**Rien à signaler / Oui**). On ne peut pas continuer tant qu'une personne n'a pas répondu.
  - Le mode choisi se lance tout de suite : semaine (avec « 5 ou 7 jours »), meal prep, ou « Je cuisine maintenant » pour ce soir.
- Les anciens écrans « ce que tu n'aimes pas », « habitudes » et récapitulatif ne sont plus demandés au départ. Les goûts s'apprennent au swipe, le reste se règle dans le Profil.
- **Ce que la famille règle tout seul** : le nombre de personnes et les portions (enfants, bébés), les allergies du groupe (déjà gérées par famille.js), « enfants » et « enceinte » dans les personnes à protéger, et les soucis de santé ajoutés à la fiche Santé (recommandations « à vérifier », la personne décide).
- **Grossesse : protection ACTIVÉE PAR DÉFAUT.**
  - Exclus : fromages au lait cru, à pâte molle ou pressée non cuite ; charcuterie cuite à la coupe ; poisson fumé, mariné ou cru ; coquillages crus ; viande ou poisson crus (tartare, carpaccio, sushi).
  - Gardés avec un conseil : le fromage râpé en sachet (« râpe toi-même »), les crevettes vendues cuites (« achète-les crues »).
  - La protection peut être **désactivée**, depuis la famille ou le Profil, après une **fenêtre d'avertissement** à confirmer (listériose, toxoplasmose, conseil d'en parler à la sage-femme ou au médecin). Elle se réactive d'un geste.
- Les utilisateurs déjà inscrits gardent leur accueil habituel.
- Test `t28_parcours7.js` (20 vérifications). Cache `swipe-repas-7300-beta`.
- Comprend aussi la 6.19.3, jamais publiée seule : vider un jour ou la semaine, budget arrondi au-dessus, vigilance listeria.

## 6.19.3 (11/12/2026) — femme enceinte : vigilance listeria automatique

Demandé par Jérémy : « la listeria doit être considérée comme un risque dès qu'une femme enceinte est ajoutée ».
- Dès que « femme enceinte » est cochée, sans réglage, les plats à risque listeria reculent nettement dans les propositions, sans être interdits.
- Plats concernés : fromages au lait cru, à pâte molle ou pressée non cuite (camembert, brie, munster, reblochon, morbier…), fromage râpé en sachet, charcuterie cuite à la coupe (jambon blanc, pâtés, rillettes), poisson fumé, mariné ou cru, crevettes vendues cuites décortiquées, coquillages crus.
- Chaque recette concernée explique quoi faire : quel fromage prendre à la place, râper soi-même, acheter les crevettes crues, enlever la croûte, bien réchauffer les restes et ne pas les garder plus de 3 jours.
- Le bloc « Femme enceinte » l'annonce : « Vigilance listeria : déjà active ».
- Source : Santé publique France (sante.fr).
- **Planning** : sous les boutons, deux liens discrets, « 🗑️ Vider ce jour » et « 🗑️ Vider la semaine ». Une confirmation est demandée avant (« Vider le lundi ? 3 repas seront retirés »), et « ↩️ Annuler » est proposé après.
- **Budget des courses arrondi au-dessus** : à la dizaine (112 € → 120 €), et à 5 € près sous 60 € (43 € → 45 €). Le texte devient « Budget à prévoir : 120 € environ ».
- 16 vérifications ajoutées à t27. Cache `swipe-repas-7293-beta`.

## 6.19.2 (11/12/2026) — foyer plus simple, reflux proposé

Demandé par Jérémy.
- **Qui mange à la maison** (présentation et Profil) :
  - on démarre à 1 adulte, et chaque enfant ou bébé ajouté compte une personne de plus (2, puis 3…) ;
  - avant, il fallait d'abord augmenter le total, sinon « Il faut au moins 1 adulte » ;
  - le total est affiché (« 3 personnes en tout »), et le compteur des adultes ne descend jamais sous 1.
- **Santé** :
  - la case s'appelle « Un souci de santé (reflux, diabète…) ou une personne fragile » ;
  - le reflux est écrit en clair : « Reflux, brûlures d'estomac (RGO) » ;
  - pour une femme enceinte, Daily demande directement « Brûlures d'estomac, remontées acides ? » et ajoute le reflux à la fiche Santé en un geste.
- Test `t27_foyer.js` (13 vérifications). Cache `swipe-repas-7292-beta`.

## 6.19.1 (10/12/2026) — « Je cuisine maintenant » : on part de ce qu'on a

Signalé par Jérémy : avec des médaillons de dinde, des petits pois, des carottes et des pommes de terre, l'app ne proposait que des plats à la semoule.
- **Cause 1** : « pommes de terre » n'était jamais reconnu dans les recettes (le singulier n'était appliqué que d'un côté de la comparaison).
- **Cause 2** : le classement mettait en tête les recettes qui demandaient le PLUS de remplacements (semoule → riz…).
- **Cause 3** : la viande qu'on a était comptée comme « il te manque escalopes de dinde ».
- **Corrections** :
  - les recettes avec le féculent qu'on a passent devant, et un autre féculent est pénalisé ;
  - jusqu'à 10 minutes de plus sont acceptées si la recette colle mieux, et c'est dit (« les meilleures idées prennent un peu plus de 30 minutes ») ;
  - les remplacements proposent d'abord ce qu'on a dit avoir ;
  - les « médaillons » sont reconnus (« Des escalopes ou médaillons »).
- Test `t26_cuisine_maintenant.js` (12 vérifications). Sur 210 combinaisons viande × féculent × légume, le féculent choisi est dans les 3 idées dès que le catalogue a des recettes avec (les 12 cas restants viennent du manque de recettes aux lentilles). Cache `swipe-repas-7291-beta`.

## 6.19.0 (10/12/2026) — vitrine

Suite à l'avis du 10/12 : « vos deux meilleurs arguments sont cachés derrière l'usage ».
- **Premier écran** : sous le « Salut, moi c'est Daily ! », 3 cartes à faire défiler, avec de vraies captures de l'app (données d'exemple, c'est indiqué) :
  - « Toute la famille à table » ;
  - « Daily t'explique ce qu'il a compris » ;
  - « La liste de courses rangée par rayon ».
  Images en `assets/vitrine/` (webp, 13 à 28 Ko), chargement différé pour les cartes 2 et 3.
- **Google et réseaux sociaux** :
  - la description cite la famille et la transparence de Daily (balises description, Open Graph, Twitter, schema.org) ;
  - le texte d'accueil lisible sans JavaScript a deux nouveaux paragraphes : « Toute la famille à table » et « Daily t'explique ce qu'il a compris ».
- Cache `swipe-repas-7290-beta`.

## 6.18.2 (10/12/2026) — description de l'app pour les IA et les moteurs

La page d'accueil publique ne montre que l'entrée de l'app : une IA qui la lit (test avec Gemini) ne voit ni le mode Famille, ni l'anti-gaspi, ni la liste de courses. Rien ne change à l'écran.
- **/llms.txt** : description en français, fonction par fonction, vérifiée dans le code (planning, famille, anti-gaspi, courses, goûts et santé, recettes, Daily).
- **fonctionnalites.html** : la même description en page web simple, présente dans le sitemap, sans lien depuis l'accueil.
- **index.html** : données structurées enrichies (featureList, isAccessibleForFree), invisibles à l'écran.
- Vérificateur du site : fonctionnalites.html ajoutée aux pages contrôlées.

## 6.18.2 (10/12/2026) — liste de courses fiable

Suite à l'avis du 10/12 sur les captures de la liste de courses. Aucune nouvelle fonction.
- **Rayons** :
  - chacun des 255 ingrédients de la base a son rayon, vérifié un par un (`RAYON_DE`) ; des règles de secours couvrent les autres noms, avec ou sans accents ;
  - corrigés : emmental râpé, œufs, tofu (Crèmerie & frais) ; jambon, lardons, merguez, chorizo (Viandes & charcuterie) ; haricots verts (Fruits & légumes, ou Surgelés si le sachet est surgelé) ; semoule et nouilles (Pâtes, riz & légumineuses) ;
  - nouveaux rayons : Poissons & fruits de mer, Boissons ; un seul rayon Épicerie.
- **Placard unifié** : ce qui est coché au garde-manger, les produits de placard (sel, épices…) et les quantités en unités de recette (cuillère, pincée, feuille…) ne sont plus à acheter. Ils sont regroupés en bas, dans « À vérifier au placard », sans « 3 pincée ». Avant, les ingrédients ajoutés depuis une recette ne tenaient pas compte du garde-manger.
- **Doublons** :
  - lait et lait demi-écrémé, thon et thon en conserve, crème fraîche et crème épaisse, banane et bananes ;
  - « huile d'olive » écrite avec deux apostrophes différentes ;
  - un même article compté en grammes et à la pièce : une seule ligne, en unité d'achat.
- **Unités d'achat** arrondies au-dessus : 1,25 L de lait → 2 briques (avant : 1).
- **Accords et noms** : « 6 gousses », « 2 pincées », « 4 tranches » ; vrais noms avec accents (« emmental râpé », pas « emmental rape »).
- **Mobile** : le nom de l'article prend toute la ligne, la quantité passe dessous (plus de « concentré de toma… »), le ✕ fait 44 px. La bulle de Daily est masquée dans les courses (elle cachait les ✕).
- **Allergies** : sous les allergies, « Ingrédients exclus des recettes ; vérifie toujours étiquettes, sauces et traces ». La promesse « jamais » est retirée.
- **Famille** :
  - si quelqu'un « aime » un aliment auquel un invité coché est allergique (fruits de mer et allergie au poisson ou aux crustacés), un avertissement le dit, aussi dans « Ce que Daily a compris » ;
  - phrase d'accueil réécrite.
- **Bot testeur** : il contrôle aussi la liste de courses (rayon des viandes, poissons et fromages, unités de recette, garde-manger, doublons, noms abîmés). Sur 120 foyers : 0 erreur.
- Test `t25_courses_fiables.js` (20 vérifications). Cache `swipe-repas-7282-beta`.

## 6.18.1 (10/12/2026) — avertissement santé et responsabilité

- **Écran bloquant à la première ouverture** : « Avant de commencer ». L'application reste inaccessible tant qu'on n'a pas touché « J'ai compris, OK ». L'écran dit que :
  - DeliSwipe n'est pas un avis médical ;
  - les informations de santé sont des recommandations générales reprises de sources officielles (sante.fr, service public d'information en santé du ministère français de la Santé ; Santé publique France ; ameli.fr) ;
  - elles ne remplacent pas un médecin, une sage-femme, un pharmacien ou un diététicien ;
  - l'absence d'allergènes ne peut pas être garantie (vérifier les étiquettes) ;
  - dans toute la mesure permise par la loi, DeliSwipe ne peut être tenu responsable d'un problème lié à l'utilisation de l'app.
- Il est montré une fois par appareil, puis de nouveau si le texte change. On peut le relire dans le Profil (« Avertissement santé et responsabilité ») et depuis le bloc « Femme enceinte ».
- **Personne fragile** (demande de Jérémy) : quand « Une personne fragile » est cochée, une fenêtre demande ce que c'est.
  - Choix proposés : diabète, tension élevée, cholestérol, maladie des reins, reflux, maladie cœliaque, maladie de Crohn, goutte, intolérance au lactose, défenses immunitaires affaiblies, ou texte libre.
  - Le choix est noté dans la fiche Santé. Les recommandations officielles y arrivent en « à vérifier pour moi » : rien n'est imposé.
  - Toucher à nouveau un choix le retire.
  - Pour des défenses immunitaires affaiblies, l'app conseille de demander au médecin quels aliments éviter.
- Conditions d'utilisation (sections 4 et 8) complétées avec le même texte, à jour au 10/12/2026.
- Fichier `js/avertissement.js`. Test Chrome : `tests6/t24_avertissement.py` (7 vérifications). Cache `swipe-repas-7281-beta`.

## 6.18.0 (10/12/2026) — sécurité allergies, nombre de jours, fiche Grossesse, bot testeur

Suite au second test utilisateur du 10/12 (allergie aux agrumes, femme enceinte, week-end vide).
- **Autre allergie ou aliment à exclure** (présentation de Daily et Profil) :
  - texte libre, plusieurs aliments séparés par des virgules, chacun retirable ;
  - une famille est dépliée : « agrumes » exclut citron, citron vert, orange, pamplemousse, clémentine, mandarine, yuzu, bergamote, kumquat, cédrat, combava ; aussi « fruits de mer », « fruits rouges », « porc », « cacahuète » ;
  - recherche par mot entier : « citron » attrape « jus de citron », pas « citronnelle » ; la puce « lait » n'exclut plus la laitue (le lait reste détecté par le dictionnaire des allergènes).
- **Faille corrigée** : à 5 endroits (choix des sauces, ingrédients de sauce dans les courses, sauces du moteur, jeu de Daily), le filtre allergies ne filtrait rien. Une sauce avec un allergène pouvait être proposée. C'est corrigé.
- **Liste de courses** : si une allergie est ajoutée après le planning, une alerte nomme les plats et les lignes concernés.
- **Nombre de jours** : « Préparer ma semaine » demande clairement 5 jours, 7 jours ou un autre nombre (une seule fois, puis retenu). Il reste visible et modifiable juste avant le swipe et dans le récapitulatif. Avant, 5 jours étaient choisis sans le dire, et le week-end restait vide.
- **Fiche Santé : profil « Grossesse »**, repères généraux de Santé publique France (sante.fr) : alcool, fromages au lait cru ou à pâte molle, fromage râpé en sachet, poisson fumé, charcuterie, soja à éviter ; crustacés à cuire soi-même ; thon, bar, dorade à limiter ; poisson bien cuit conseillé. Rien n'est imposé : comme les autres profils, tout arrive en « À vérifier pour moi ».
- **Femme enceinte** (demande de Jérémy) : quand « Une femme enceinte » est cochée, Daily propose :
  - d'activer la fiche « Grossesse » en un geste : les aliments déconseillés passent en « à éviter », donc beaucoup moins proposés, rien n'est interdit ;
  - la **protection contre la toxoplasmose** (« Es-tu immunisée ? Oui / Non ou je ne sais pas »). Si elle est active :
    - les plats de viande ou de poisson crus (tartare, carpaccio, sushi…) sont retirés ;
    - chaque recette rappelle de laver à grande eau fruits, légumes et herbes, même les salades en sachet « prêtes à l'emploi » ;
    - la viande doit être bien cuite à cœur : bœuf plus du tout rouge ; agneau, porc, gibier à 67 °C minimum ;
    - se laver les mains et laver la planche et les couteaux après la viande crue ;
    - le moteur réécrit « saignant / rosé / à point » en « bien cuit à cœur » dans les étapes.
  - Source : sante.fr (Santé publique France ; « La toxoplasmose enceinte, comment l'éviter ? »).
- **Messages de sécurité jamais masqués** : les conseils de cuisson 🛡️, grossesse 🤰 et allergie 🚫 étaient coupés sur l'écran du swipe et en mode cuisine (Daily y est discret). Ils s'affichent maintenant partout.
- **Bot testeur** (`tests6/t23_bot_personas.js`) : simule 60 foyers (régimes, allergies, enfants, femme enceinte, 5 ou 7 jours, dégoûts) qui préparent leur semaine dans la vraie app, puis vérifie plats, sauces et courses avec des contrôles écrits à part. Il tourne à chaque mise à jour et bloque la publication en cas d'allergène ou d'écart de régime. Rapport dans le résumé GitHub.
- Tests : t22 (33 vérifications), t23 (60 foyers en CI ; sur 200 foyers : 0 erreur, et 0 plat déconseillé pour les foyers « enceinte » avec la fiche, contre 44 sans). Cache `swipe-repas-7280-beta`.

## 6.17.2 (10/12/2026) — mobile, finitions et Google

Suite à l'audit technique du 10/12 (desktop et mobile, SEO, accessibilité).
- **Google** :
  - vrai titre (« DeliSwipe — tes repas de la semaine en quelques swipes, liste de courses prête ») ;
  - description, adresse canonique, aperçu pour les réseaux sociaux (`assets/og-deliswipe.jpg`, 1200×630), fiche schema.org « WebApplication » gratuite ;
  - texte d'accueil en HTML lisible sans JavaScript (titre H1 + présentation), remplacé par l'app au chargement ;
  - `favicon.ico`, `sitemap.xml` ;
  - `robots.txt` : `/data/` n'est plus interdit. Google ne pouvait pas lire les recettes, donc il voyait une app vide ou en erreur. `admin.html` est désormais exclu.
- **Mobile** :
  - la bulle « Parler à Daily » n'apparaît plus pendant la présentation ni sur l'écran de connexion (elle cachait les liens CGU / vie privée) ;
  - le bouton « Installer » passe à gauche (il était sous la bulle) ;
  - le bandeau « Aider DeliSwipe à s'améliorer ? » n'apparaît plus sur l'écran de connexion (il cachait « Recevoir le lien ») ; quand il est affiché, la page se décale et la bulle se cache ;
  - le message de confirmation descend sous l'en-tête (il recouvrait le logo).
- **Vie privée** : le compteur de visites et tous les compteurs anonymes attendent ton accord, comme le promet la politique de confidentialité. La visite est comptée après « D'accord ».
- **Serveur** : une erreur 500 passagère de Supabase donne un nouvel essai 1,5 s plus tard. Les « appels en double » relevés par l'audit sont en réalité 4 documents différents et une liste de photos lue par pages de 1 000 : rien à supprimer.
- **Accessibilité** :
  - champs e-mail reliés à leur étiquette ;
  - « J'ai déjà un compte » et les autres liens-boutons plus contrastés et hauts de 44 px ;
  - récapitulatif de l'accueil sans tirets bruts (« rien de précisé », « pas d'objectif particulier »).
- **Images de Daily** : 21 images ramenées à 320 px et 256 couleurs, de 2,3 Mo à 0,4 Mo.
- Cache `swipe-repas-7272-beta`.

## 6.17.1 (10/12/2026) — liste de courses et soupes du midi

Suite au 2e test utilisateur du 10/12 (famille de 4, soupe chaque midi, budget 5 € par personne et par repas).
- **Quantité « infinie »** : 7 aliments achetés à la pièce n'avaient pas de poids moyen (céleri-rave, chou blanc, chou rouge, fenouil, butternut, magret, filet mignon). Poids repris de l'étiquette déjà écrite dans les données (céleri-rave ≈ 800 g, magret ≈ 350 g, filet mignon ≈ 500 g, fenouil ≈ 250 g, butternut ≈ 1 kg). Pour les choux, sans poids connu, la liste garde les grammes. Pluriel corrigé (« bulbes (≈ 250 g) » au lieu de « bulbe (≈ 250 g)s »).
- **Doublons** : un aliment au pluriel et au singulier (escalopes / escalope de dinde, citrons, bananes, raisins secs) n'occupe plus qu'une ligne. Un même aliment dans deux unités (cannelle en pincées et en cuillères) est regroupé.
- **Coût estimé** en haut de la liste de courses : total des repas prévus et prix par personne et par repas (même calcul que le 💶 des fiches, prix moyens Open Prices). Les repas sans prix connu sont signalés.
- **Soupes du midi** : avec la séance de prep, les soupes demandées à midi partaient le soir. Elles vont désormais où la personne les a demandées (midi et/ou soir).
- Test `tests6/t21_courses_soupes.js` ajouté à la vérification (avant la correction : 8 échecs ; après : 0).
- Cache `swipe-repas-7271-beta`.

## 6.17.0 (10/12/2026) — profil flexitarien, jeu de présentation, première semaine directe

Suite au test utilisateur du 10/12 (doc projet 30 : homme 32 ans, couple, flexitarien, n'aime pas coriandre / olives / aubergine) : 7 cartes de viande rouge sur 10 dans le jeu, dont deux carbonnades, puis l'écran « Ta semaine n'est pas encore prête ».
- **Flexitarien** (`js/gout.js`) : n'était traité que comme « je mange de tout ». Désormais, le bœuf, le veau et l'agneau reculent nettement dans le classement (−1,6), sans être interdits.
- **Jeu de présentation** (`js/jeu-daily.js`) :
  - au plus 1 plat de viande rouge par partie pour un flexitarien ;
  - jamais deux fois le même plat (mot du titre en commun ou plats trop ressemblants) ;
  - plus aucun plat avec un aliment que la personne a dit ne pas aimer (comme dans le swipe).
- **Fin du jeu** (`js/app.js`) : « C'est parti » enchaîne directement sur la préparation de la première semaine (dernière question, puis swipe), au lieu de l'accueil vide.
- Tests : nouveau `tests6/t20_flexitarien.js` (5 parties : 10 plats, ≤ 1 viande rouge, aucun doublon, aucun aliment refusé ; swipe de la semaine ≤ 15 % de viande rouge), ajouté à la vérification automatique ; `t17_jeu_demo.js` mis à jour (fin du jeu → semaine).
- Cache `swipe-repas-7270-beta`.

## 6.16.1 (10/12/2026) — chargement du catalogue sécurisé

- Signalé par Jérémy : « Erreur de catalogue — Failed to execute 'json' on 'Response': Unexpected end of JSON input ». Cette erreur veut dire que `data/recettes.json` (11,5 Mo, 0,9 Mo compressé) est arrivé **vide**. Vérifié le 10/12 à 0 h 40 depuis son PC : les 5 fichiers de données répondent 200, JSON complets. La panne était donc passagère : coupure réseau pendant le téléchargement, ou réponse vide de l'hébergeur pendant une mise en ligne.
- `js/app.js` : nouvelle fonction `chargerJSON()` pour les 5 fichiers de démarrage. Elle vérifie le statut HTTP, lit le texte avant de le décoder, et en cas de réponse vide ou coupée fait un nouvel essai sans cache, jusqu'à 3 essais pour les recettes. Si tout échoue, un écran clair s'affiche : « Le catalogue n'a pas pu se charger », avec un bouton 🔄 Réessayer et un détail technique repliable. Les erreurs d'affichage ne sont plus confondues avec les erreurs de téléchargement.
- `service-worker.js` : seules les réponses 200 non vides sont mises en cache. Hors ligne, un fichier JSON absent du cache renvoie une vraie erreur réseau au lieu de la page d'accueil en HTML. Cache `swipe-repas-7261-beta`.
- Tests : 5 cas simulés (normal ; vide une fois → rattrapé au 2e essai ; toujours vide, coupé, HTTP 503 → message + bouton) ; app avant / après : 11 contrôles identiques, 0 erreur JS.

## 6.16.0 (09/12/2026) — Prix des plats (€ / €€ / €€€) et petit budget

- Doc 26, étape 3. Prix tirés du veilleur de Jérémy lancé le 09/12 (Open Prices + Open Food Facts, ODbL). Nouveau fichier `data/prix.json` : prix moyen €/kg pour les 255 ingrédients. 166 viennent du veilleur. 89 sont des repères estimés, utilisés quand le prix manque, repose sur moins de 3 relevés ou sort d'une fourchette plausible : pâtes à 13 €/kg, œufs à 26 €/kg, viandes hachées et émincés absents, bouillon compté au prix du cube au kilo, eau du robinet à 0 €.
- Prix par portion calculé dans l'app à partir des ingrédients, donc il suit les échanges d'ingrédients et le « tout fait ». Il n'apparaît que si au moins 80 % du poids a un prix.
- Classes € / €€ / €€€ à seuils fixes (choix de Jérémy) : € jusqu'à 5 € par portion, €€ de 5 à 7,50 €, €€€ au-delà. Au 09/12 : 2 761 repas €, 145 €€, aucun €€€. Elles apparaissent sur la carte de swipe, dans la recherche et sur la fiche (« 💶 ≈ 2,40 € · € »). Le détail et la source sont dans l'onglet Nutrition.
- Profil → « 💶 Petit budget » : les plats € passent devant au swipe, et rien n'est interdit. Recherche (demande de Jérémy) : filtre « 💶 Prix par portion » avec les boutons Tous / € (jusqu'à 5 €) / €€ / €€€ (plus de 7,50 €).
- Correctif 6.15.0 : l'astuce « ça existe tout fait » n'apparaissait pas sur la fiche, parce que l'affichage 6 remplace la fiche d'origine. Elle est maintenant sous les onglets.
- Mention Open Prices / Open Food Facts (ODbL) dans les conditions.
- Nouveau test `tests6/t19_prix.js`, ajouté à « Vérifier le site ». t18 vérifie aussi l'astuce sur la vraie fiche.
- app/ui6/prix `?v=7260`, cache `swipe-repas-7260-beta`. Générateur : `/mnt/project-files/propositions/prix/gen_prix.py`.

## 6.15.1 (09/12/2026) — Le jeu de la présentation se joue en swipant

- Demande de Jérémy : la présentation est validée, mais le jeu doit se jouer au vrai geste, pour l'apprendre à ceux qui le connaissent moins.
- La carte du plat se glisse au doigt (ou à la souris) : à droite = garder, à gauche = passer. Tampons « GARDÉ 👍 » / « 👎 PASSÉ » pendant le geste, la carte part sur le côté. Un petit glissement (moins de 60 px) remet la carte en place.
- Sur les 2 premiers plats : « 👉 Glisse la carte avec ton doigt : à droite pour garder, à gauche pour passer. C'est le geste de toute l'app ! ». Sur le 1er plat, la carte se balance seule à droite puis à gauche pour montrer le geste.
- Les boutons « Je passe » / « Je garde » restent (« ou glisse »), pour qui ne peut pas faire le geste. Même chose dans « Jouer avec des plats » du profil.
- Testé sur un téléphone simulé (vrais gestes tactiles) ; t17 vérifie la carte, l'explication et l'animation.
- jeu-daily `?v=7250`, cache `swipe-repas-7250-beta`.

## 6.15.0 (09/12/2026) — Daily astuce « ça existe tout fait »

- Doc 26 de Jérémy, étape 1. Sur la fiche, Daily rappelle que le fait maison reste le mieux, puis : « Pas le temps ? … fait très bien l'affaire ». Bouton **🛒 Je le prends tout fait** : le produit remplace les ingrédients de la brique (courses comprises), les étapes de la brique sont remplacées, le temps est recalculé. « 🏠 Revenir au fait maison » annule. Le choix est gardé par recette.
- Règles : proposé seulement si on gagne au moins 15 min, si la technique est délicate, ou s'il manque un appareil (pesto sans mixeur). Mis en avant pour les débutants ou quand le plat dépasse le temps choisi, sinon replié sous « 💡 Ça existe tout fait ». Toujours « produit plutôt transformé » et « ⚠️ Vérifie toujours l'étiquette ». Jamais de marque, jamais « meilleur ». Jamais proposé si le produit contient un allergène déclaré ou ne va pas avec le régime.
- Nouveau fichier `data/tout-fait.json` (9 cas) : sauce tomate maison, béarnaise, mayonnaise, béchamel, Mornay, sauce aux champignons, pesto (sans mixeur), pâte brisée de la tarte aux pommes et de la quiche lorraine. 6 produits ajoutés au dictionnaire (valeurs moyennes, `tout_fait`, `nova: 4`) ; les kcal sont recalculées, jamais 0.
- Pas de viande toute prête (boulettes…) : on garde la règle déjà en place dans l'astuce « Pour gagner du temps ». La « Sauce tomate express » des plats (tomates en boîte, 15 min en parallèle) ne gagne pas 15 min : pas proposée.
- Journal : `modif` avec `quoi: tout_fait_vu` (astuce montrée, une fois par session), `quoi: tout_fait` (pris ou `maison`), et `tout_fait` dans l'événement `cuisine` : la chaîne vue → prise → cuisiné.
- Nouveau test `tests6/t18_tout_fait.js` (19 vérifications), ajouté à « Vérifier le site ».
- app/journal/ingredients/tout-fait `?v=7240`, cache `swipe-repas-7240-beta`.

## 6.14.4 (09/12/2026) — Le jeu de Daily dans la présentation

- Idée de Jérémy : à la fin de la présentation de Daily, « voyons si j'ai bien compris ». Après « C'est parti », une partie de 10 plats : Daily parie « tu le gardes » ou « tu le passes », la personne répond, Daily marque un point s'il a deviné.
- Les 6 premiers plats sont des plats repères du profil moyen (une grande famille chacun : brasserie, belge mijoté, volaille, italien…, jamais un allergène ni un plat incompatible avec le régime) ; ensuite Daily enquête sur ce qui a été passé, comme dans le mode « Jouer avec des plats ».
- Fin : score, ce que Daily a trouvé (à confirmer), bouton « 🍳 C'est parti ! ». Lien « Passer le jeu » à chaque plat. Les réponses nourrissent Daily Prédit et le goût appris dès le premier jour.
- Si le profil moyen n'est pas encore chargé, la présentation se termine comme avant.
- Nouveau test `tests6/t17_jeu_demo.js`.
- app/jeu-daily `?v=7230`, cache `swipe-repas-7230-beta`.

## 6.14.3 (09/12/2026) — Lot 6 (entrées, boissons) et meilleure étude des goûts

- **Bug signalé par Jérémy** : une tartine au fromage blanc proposée au petit-déj alors que « fromage » est dans « Je n'aime pas ». Cause : quand il restait moins de plats « sûrs » que de jours à remplir (7 petits-déj), le filtre lâchait tout et les plats détestés se mélangeaient aux autres. Désormais : un seul plat sûr suffit pour les créneaux qui couvrent plusieurs jours (petit-déj, collation), et sinon les plats détestés passent tous en fin de paquet, jamais au milieu.
- « Je n'aime pas » = le profil **et** ce que tu as dit à Daily (jeu, bande « C'est ça qui te gêne ? » : états `naime` / `evite`) — `degoutsTous()`.
- Le goût appris par `gout.js` (ingrédients, familles, cuissons gardés ou passés, vitesse de swipe) classe maintenant le paquet de swipe (`SRGout.score` dans `phasePool`), en plus de « J'aime », des limites et du statut relu. Avant, il ne servait qu'aux envies et à l'assistant.
- `gout.js` apprend aussi des petits-déj, collations, entrées, desserts et soupes (poids moitié de celui d'un repas).
- **Lot 6** (n° 5730-5754, validé par Jérémy le 09/12 : `valide_personne`) : 15 entrées (crudités, salades de légumineuses, melon-jambon cru, œufs mayonnaise, cocktail de crevettes, asperges à la flamande…) et 10 boissons (5 eaux aromatisées, 5 smoothies). 6 ingrédients ajoutés (radis, melon, jambon cru, chèvre frais, mangue, ananas). Fiche : `/propositions/lot6-entrees-boissons/lot6-a-relire.md`.
- Nouveau test `tests6/t16_degouts.js`.
- recettes/ingredients/app/gout `?v=7220`, cache `swipe-repas-7220-beta`.

## 6.14.2 (09/12/2026) — Lot 5 validé

- Jérémy valide le lot 5 (n° 5705-5729, 15 petits-déjeuners et 10 collations) : statut `valide_personne`.
- `recettes.json?v=7211`, cache `swipe-repas-7211-beta`.

## 6.14.1 (09/12/2026) — Les plats relus automatiquement sont validés

- Demande de Jérémy : passer les 2 743 plats « relue_auto » au vérificateur, relire ce qui ressort, mettre de côté ce qui est étrange, valider le reste.
- Vérificateur du catalogue : 0 erreur. Contrôles en plus (`/propositions/validation-synthetiques/audit.py` : ingrédients et unités connus, kcal recalculées, portions, ingrédient absent des étapes, titre sans ingrédient, sucré dans un plat salé, minuteurs, étapes en double) : seules les 2 boissons ressortent (peu caloriques, c'est normal).
- Relecture des associations protéine × assaisonnement : 233 plats mis de côté (quarantaine `combinaison_etrange`, `meta.quarantaine_detail`, réversible) : saucisses et chipolatas au citron (65), bœuf au citron (72), steak de bœuf ou de veau au curry (56), tofu (21) et pois chiches (19) à la moutarde. Liste : `/propositions/validation-synthetiques/mises-de-cote.json`.
- Les 2 510 autres passent en `valide_personne` (`validation.note` : validées en bloc après contrôles) : elles passent devant au swipe comme les autres recettes validées.
- `recettes.json?v=7210`, cache `swipe-repas-7210-beta`.

## 6.14.0 (09/12/2026) — Journée complète sous kcal

- Idée de Jérémy : composer une journée entière dans un total de kcal.
- **Lot 5** (n° 5705-5729, statut `propose`, à relire) : 15 petits-déjeuners (tartines, porridges, flocons de la veille, Bircher, œufs, omelette, pancakes, crêpes, pain perdu) et 10 collations (fruits, laitages, bâtonnets de légumes, boules d'énergie, muffins). Recettes du quotidien écrites par Claude, pour 4. 4 ingrédients ajoutés (confiture, pain complet, kiwis, beurre de cacahuète ; Ciqual approché). Générateur : `/propositions/lot5-journee/`.
- Tags `petit_dejeuner` / `collation` : jamais proposés comme midi ou soir, ni avec une sauce ; filtres « Petit-déj » et « Collations » dans la recherche.
- « Préparer ma semaine » : options « Les petits-déj » (7 jours) et « Des collations » (5), aussi dans « Un petit plus » et dans le profil. Phases de swipe 🥐 et 🍎, avec « Pour combien de jours ? » (un même petit-déj peut couvrir la semaine).
- Planning : créneaux `8` (petit-déj, en tête de journée) et `9` (collation, après le midi) ; « + », Changer, Déplacer, Programmer et le partage les connaissent.
- **Objectif de kcal par jour** (profil → Mes objectifs, facultatif). Le budget d'un midi ou d'un soir = objectif − part moyenne du petit-déj (330), de la collation (160), de l'entrée (150) et du dessert (280) prévus, divisé par le nombre de repas principaux par jour (`kcalMaxRepas`). Le « maximum par repas » reste prioritaire s'il est plus strict. Chaque jour du planning affiche « 🔥 Journée : ≈ X kcal par personne sur Y » : au-dessus de 10 % → changer un plat ou version légère ; très en dessous → place pour une entrée, un dessert ou une collation.
- Nouveau test `tests6/t15_journee.js` dans l'action « Vérifier le site ».
- recettes/ingredients/app/ui6/ui7/programmer `?v=7200`, cache `swipe-repas-7200-beta`.

## 6.13.4 (09/12/2026) — Moteur : un créneau « Entrée » dans la semaine

- Point 6 de l'analyse du moteur. Les 17 entrées du catalogue (carottes râpées, poireaux vinaigrette, œufs mimosa, céleri rémoulade…) n'étaient jamais proposées : les repas les excluent et aucune phase ne les prenait.
- « Préparer ma semaine » : nouvelle option « Des entrées » (3 par défaut), aussi dans la question « Un petit plus » et dans le profil (« Ma semaine habituelle » → Entrées).
- Nouvelle phase de swipe « 🥗 Entrée » : seulement les plats tagués `entree`, hors soupes (elles gardent leur créneau « Soupe »), sauces, bases et desserts (`isEntree`).
- Planning : créneau `7` affiché juste avant le soir, « + Entrée » dans les cases libres, « Changer », « Déplacer » et « Programmer » le connaissent ; le partage de la semaine le liste.
- Desserts (59) et soupes (41) avaient déjà leur créneau : rien à changer. Toujours pas de petit-déjeuner (à faire avec la journée complète).
- Nouveau test `tests6/t14_entrees.js` dans l'action « Vérifier le site ».
- app/ui6/ui7/programmer.js `?v=7190`, cache `swipe-repas-7190-beta`.

## 6.13.3 (09/12/2026) — Moteur : le gibier entre dans les remplacements

- Point 7 de l'analyse du moteur. 9 ingrédients ajoutés (valeurs approchées Ciqual) : sauté, haché et saucisses de sanglier, sauté et pavé de chevreuil, pavé de biche, magret et cuisses de canard, cuisses de pintade.
- `data/cuisine.json` : ces viandes et celles des lots 3-4 (agneau, lapin, poitrine demi-sel, saucisses fumées, sole, haricots blancs) ont leur groupe de cuisson et leur consigne de sécurité ; elles s'échangent donc comme les autres (porc en morceaux → sauté de sanglier, porc haché → haché de sanglier, steak → pavé de chevreuil ou magret, cuisses de poulet → cuisses de canard ou de pintade). Le sanglier est toujours cuit à cœur.
- `NP` (espèces) complété pour que deux gibiers différents ne se masquent pas dans la liste des remplacements.
- Nouveau test `tests6/t13_gibier.js` (dans l'action « Vérifier le site ») : remplacements proposés, régimes sans porc et végétarien respectés.
- ingredients/cuisine/app.js `?v=7180`, cache `swipe-repas-7180-beta`.

## 6.13.2 (09/12/2026) — Lots 3 et 4 validés

- Décision de Jérémy (09/12) : les 54 recettes du corpus libre (n° 5651 à 5704) passent en `valide_personne` (méta.validation : date, par). Elles passent devant à profil égal au swipe.
- recettes.json et app.js `?v=7171`, cache `swipe-repas-7171-beta`.

## 6.13.1 (09/12/2026) — 12 soupes et 12 desserts tirés du corpus libre

- Numéros 5681 à 5704 (statut « propose », à relire par Jérémy).
- Soupes (tag « potage », créneau « Soupe du midi/soir » : 29 → 41) : soupe tomates boulettes, potage au cerfeuil, veloutés de chou-fleur et d'asperges, soupe julienne, soupe de bœuf aux légumes, bouillon aux œufs pochés…
- Desserts (47 → 59) : tarte au riz, beignets aux pommes, pommes en chausson, charlotte aux pommes, blanc-manger, gâteau de Savoie, gâteau de riz, poires au vin, pets-de-nonne, riz au lait aux pruneaux…
- Adaptés de recettes anciennes du domaine public (Open Recipe Archive), source dans `méta.inspiration`. 3 ingrédients ajoutés : cerfeuil, vermicelles, prunes.
- Vérificateur catalogue : 0 erreur, 0 avertissement. recettes/ingredients/app.js `?v=7170`, cache `swipe-repas-7170-beta`.

## 6.13.0 (09/12/2026) — 30 plats franco-belges tirés du corpus libre

- Numéros 5651 à 5680 (statut « propose », à relire par Jérémy) : stoemps (chou frisé, chicorée, choucroute), écrasé aux pommes et lardons, purées de carottes et oignons, asperges à la flamande, waterzooi de poisson, lapin aux pruneaux, bœuf à la mode, pot-au-feu, potée, lentilles au petit salé, sole meunière, truite aux amandes, chou farci…
- Chaque plat est adapté d'une recette ancienne libre de droits (Open Recipe Archive, domaine public ; METRO France, CC BY 4.0) : quantités pour 4, cuissons et sécurité d'aujourd'hui. La source est gardée dans `méta.inspiration`.
- 13 ingrédients ajoutés à `data/ingredients.json` (agneau, lapin, sole, chou frisé, choux de Bruxelles, chou-fleur, asperges blanches, choucroute, pruneaux, haricots blancs, poitrine demi-sel, saucisses fumées, chicorée frisée ; valeurs approchées Ciqual, à vérifier).
- conditions.html : mention des sources des recettes et de Ciqual.
- Générateur et fiche de relecture : `/mnt/project-files/propositions/lot3-corpus/` (hors dépôt).
- Vérificateur catalogue : 0 erreur, 0 avertissement. recettes/ingredients `?v=7160`, app.js `?v=7160`, cache `swipe-repas-7160-beta`.

## 6.12.13 (09/12/2026) — Les tests de l'app repassent au vert, et tournent à chaque modification

- Les 5 échecs connus de tests6 (t3, t4) et 2 de t6 venaient surtout de tests restés sur d'anciennes règles :
  - depuis 6.5.6, les midis sont à 0 par défaut : t2 règle maintenant 5 midis pour que t3/t4 testent 4 soirs + 5 midis ;
  - depuis 6.9.7, on partage un lien seul : t4 vérifie titre + lien, et l'absence du texte des repas ;
  - depuis l'écran « envies », le bouton qui lance le swipe est dans js/envies.js : t6 le charge.
- Vrai défaut corrigé (ui6.js) : le rappel « Voir ma session prep » restait affiché après être passé en Prep meal NON.
- L'action « Vérifier le site » lance maintenant les tests de l'app (t2 à t10, t12) à chaque push et PR.
- ui6.js `?v=7150`, cache `swipe-repas-7150-beta`.

## 6.12.12 (09/12/2026) — Bouton « Réinitialiser les données du jeu »

- Demande de Jérémy : pouvoir recommencer le jeu à zéro.
- Dans « 🎯 Entraîne Daily » : lien « 🗑️ Réinitialiser les données du jeu » (accueil, tableau, fin de partie). Il faut toucher deux fois (« Sûr ? Touche encore »), sans fenêtre de confirmation ; le second toucher doit venir dans les 5 s.
- Efface les réponses données dans le jeu (aliments et corrections du tableau), les plats swipés en jouant (Daily Prédit : trace `jt` ; goûts : épisodes `jeu` retirés de l'apprentissage), le record et le nombre de parties. Ce qui vient des vrais swipes reste.
- Les réponses anonymes déjà envoyées au journal ne sont pas retirées.
- predit.js/gout.js/jeu-daily.js `?v=7140`, cache `swipe-repas-7140-beta`.

## 6.12.11 (09/12/2026) — Fin de partie du jeu avec des plats : les pistes ne disparaissent plus

- Après la première partie de Jérémy (9/10), Daily avait deux bonnes pistes après 2 refus, mais la fin affichait « Pas encore de piste nette ».
- Une piste compte maintenant dès 2 plats passés, même si un plat contenant l'ingrédient a été gardé (il faut au moins deux fois plus de passés que de gardés). Le nombre de plats gardés est affiché.
- Ce que tu avais déjà dit à Daily dans le jeu des aliments n'est plus caché : « 🎯 Daily a retrouvé ce que tu lui avais dit ».
- Sans conclusion, la fin nomme les pistes suivies pendant la partie.
- Cache `swipe-repas-7130-beta`, jeu-daily.js `?v=7130`.

## 6.12.10 (09/12/2026) — « Entraîne Daily » avec de vrais plats
- Demande de Jérémy (6/10 à sa première partie d'aliments) : il imaginait le jeu en swipant des recettes, Daily cherchant lui-même ce qu'il aime ou pas.
- Nouveau mode « 🍽️ Jouer avec des plats » (js/jeu-daily.js), mis en avant dans le jeu :
  - 10 plats autorisés pour la personne (allergies, régime, matériel), avec photo et aliments principaux. Avant chaque plat, Daily parie « tu le gardes » ou « tu le passes » (goûts appris + ce qu'il croit des aliments).
  - **Enquête** : après un refus, Daily choisit un plat qui garde UN aliment du plat refusé et change le reste (« Je teste les champignons : tu as passé un plat qui en contenait »). Refusé encore, le suspect est trouvé ; gardé, il est innocenté. Les aliments souvent pas aimés sont testés en premier, et un refus déjà expliqué par un aliment trouvé ne rend pas suspects les autres aliments du plat.
  - Sans suspect, Daily explore une autre famille de plats et des aliments clivants qu'il connaît mal chez la personne.
  - Fin : score, record, puis « 🔎 Ce que Daily a trouvé » (aliments passés 2 fois et jamais gardés) à confirmer par Oui / Non, et le tableau J'aime / Je n'aime pas.
- Chaque swipe du jeu nourrit le moteur de goût et Daily Prédit comme un swipe normal. Le journal anonyme reçoit seulement le résultat du pari (predit p=jeu_plat). Admin : la carte 🎮 montre aussi le taux sur les plats.
- Test avec un joueur simulé qui n'aime pas les champignons : trouvés en 5 à 9 plats sur 3 parties.
- Cache `swipe-repas-7120-beta`, jeu-daily.js `?v=7120`.

## 6.12.9 (09/12/2026) — jeu « Entraîne Daily » dans le profil
- Demande de Jérémy : un jeu dans le profil pour entraîner le moteur (Daily prédit si on aime un aliment), avec à la fin un tableau J'aime / Je n'aime pas de tous les aliments, où l'on corrige ce qui est faux. Anonyme, ça aide seulement le moteur.
- Règles (js/jeu-daily.js) :
  - partie de 10 aliments ; Daily annonce son pari et sa confiance, puis on répond J'aime, Je n'aime pas ou Ça dépend ; Daily marque un point s'il a vu juste ;
  - les aliments dont Daily est le moins sûr d'abord (ceux qu'il soupçonne d'après les swipes, puis les plus clivants) ; jamais d'allergène ; un aliment répondu n'est plus reposé ;
  - « Daily chauffe 🔥 » après 3 bonnes réponses d'affilée ; record gardé sur le téléphone.
- Tableau : deux colonnes J'aime / Je n'aime pas avec les 75 aliments du jeu (liste dans data/profil-moyen.json, clé « jeu »). ✓ = réponse donnée, italique = supposition. Toucher un aliment le change de colonne.
- Les réponses alimentent Daily Prédit (SRPredit.reponseJeu, croyance) : un « Je n'aime pas » fait reconstruire les plats sans cet aliment, un « J'aime » efface les soupçons. Seul le résultat du pari part dans le journal anonyme (predit p=jeu), si les statistiques sont acceptées. Admin : carte « 🎮 Jeu » dans l'onglet Daily Prédit.
- Pour aider tout le monde (accord de Jérémy) : la réponse elle-même (aimé / pas aimé) part aussi dans le journal anonyme, si les statistiques sont acceptées. Le serveur additionne les réponses par aliment (fonction gouts_ingredients, publique mais agrégée, 5 personnes au moins par aliment ; SQL dans tools/supabase/gouts_ingredients.sql, appliqué le 09/12). L'app sait recalculer le profil moyen (taux = (estimation × 10 + aimé) / (10 + aimé + pas aimé)), mais sur décision de Jérémy elle reste pour l'instant sur le profil de base : réglage regles.appliquer_communaute = false dans data/profil-moyen.json, à passer à true plus tard. Admin : tableau « 🎮 Goûts mesurés par le jeu ».
- Cache `swipe-repas-7111-beta`, gout.js `?v=7111`, predit.js `?v=7110`, jeu-daily.js `?v=7100`, profil-moyen.json `?v=7111`.

## 6.12.8 (08/12/2026) — vitesse de swipe et suivi de Daily Prédit
- Demande de Jérémy (« mets en place les outils ») : les deux pièces qui manquaient au parcours.
- Vitesse de swipe (js/gout.js) : un geste net (moins de 1,5 s) compte 1,3 fois plus dans les goûts, une longue hésitation (plus de 8 s) 0,7 fois. Si la fiche a été ouverte avant de décider, ou au-delà de 60 s, la vitesse ne compte pas. Tout reste sur le téléphone ; compteur M.vit.
- Admin, onglet « 🔮 Daily Prédit » : taux de paris justes (objectif 8 sur 10), plats reconstruits gardés, réponses (confirmé, « J'évite », Daily s'est trompé), vitesse de swipe médiane, et le détail par aliment. Fonction Supabase admin_predit (lecture seule du journal anonyme, réservée au staff), SQL dans tools/supabase/admin_predit.sql, appliquée le 08/12.
- Cache `swipe-repas-7090-beta`, gout.js `?v=7090`.

## 6.12.7 (08/12/2026) — profil moyen franco-belge et plats repères pour démarrer
- Demande de Jérémy : un nouvel utilisateur part d'un fichier commun « ce qu'aime un Européen moyen, franco-belge d'abord ». Les premiers swipes passent par les grandes familles de cuisine, puis on approfondit et Daily Prédit entre en jeu.
- data/profil-moyen.json (nouveau) :
  - goûts moyens par trait (protéines, féculents, cuissons, sauces, cuisines), sur 20 avis fictifs pour s'effacer vite devant les vrais swipes ;
  - taux d'appréciation estimé des aliments clivants (champignons, chicons, olives, abats…) ;
  - 16 plats repères, un par famille (belge mijoté, brasserie, volaille, italien, pizza, mer, poisson, oriental, crème, fromage, asiatique, indien, tex-mex, végétarien, œuf, gratin belge), plus 8 versions rapides. Chaque repère a ses règles : ce qu'il teste et les aliments à soupçonner s'il est refusé (si_refus).
  - Les valeurs sont **estimées**, pas mesurées. Le profil type du journal anonyme s'additionne déjà et prendra le dessus avec les données.
- js/gout.js : le profil moyen est additionné au profil type du serveur. Pendant la découverte (12 premiers plats jugés), le paquet commence par un repère de chaque famille pas encore vue ; si le plat principal ne passe pas (temps, matériel, régime), sa version rapide le remplace.
- js/predit.js : un repère refusé pointe ses aliments si_refus. Seuil de soupçon selon le profil moyen : 4 refus pour un aliment souvent pas aimé, 5 normalement, 6 pour un aliment que presque tout le monde aime.
- js/compte.js : la mémoire de Daily Prédit, les refus et les plats « recette d'origine » suivent le compte (changement de téléphone).
- Cache `swipe-repas-7080-beta`, gout.js, predit.js, compte.js et profil-moyen.json `?v=7080`.

## 6.12.6 (08/12/2026) — Daily Prédit reconstruit le plat avant la carte
- Demande de Jérémy : Daily Prédit devine le swipe, et si un refus est prévu à cause d'un ingrédient, le moteur de substitution reconstruit le plat avant de le montrer.
- Ingrédients concernés : ceux que Prédit tient pour sûrs, soit une hypothèse vérifiée (2 prédictions justes, état « demander »), soit une confirmation de la personne (« Je n'aime pas », « J'évite », ou « Oui » à la bande). Une simple hypothèse (« à éviter ») passe d'abord par la bande de vérification.
- Dans tous les plats, l'ingrédient est remplacé avec la même table que « Changer » (swapCands), titre compris (« … et haricots verts au paprika »). Les choix manuels passent avant. Si le nouveau titre existe déjà au catalogue, on garde le plat existant et on met la copie de côté (quarantaine runtime doublon_predit).
- Vérification : un plat reconstruit gardé compte +1, refusé −1. Refusé 2 fois et plus souvent que gardé : Daily arrête de remplacer cet ingrédient (autoStop), et le plat revient tel quel. Journal : predit p=auto.
- « ↩️ Recette d'origine » dans la fenêtre « Changer » désactive aussi la reconstruction pour ce plat (localStorage sr517_autoOff).
- Test : épinards sûrs → 574 plats reconstruits, 0 doublon actif, adaptAll en 126 ms ; 2 refus de plats reconstruits → épinards rendus.
- Après « Oui » à la bande, c'est la reconstruction qui remplace l'ingrédient (titre compris), plus un échange manuel.
- Cache `swipe-repas-7070-beta`, app.js, predit.js et refus-ingredient.js `?v=7070`.

## 6.12.5 (08/12/2026) — la bande ne vient que pour vérifier une prédiction de Daily
- Demande de Jérémy : pas à chaque swipe. La bande « Juste un ingrédient qui te gêne ? » de la 6.12.4 ne s'affiche plus après chaque refus.
- Elle vient seulement quand le plat refusé contient un ingrédient que Daily Prédit soupçonne (état « à éviter » ou « à demander ») : « Daily soupçonne X. C'est ça qui te gêne ? ».
- Oui : la prédiction est confirmée (X noté « je n'aime pas » pour Daily, journal predit_confirme), X est remplacé et le plat revient juste après. « Jamais de X, nulle part » reste proposé.
- Non : la prédiction est comptée fausse pour ce plat (ce refus ne compte plus contre X, journal predit_infirme) ; on ne redemande pas pour X pendant la session.
- La question de Daily Prédit attend que la bande soit fermée. La liste complète des ingrédients reste accessible par « Un ingrédient » dans « Pas pour toi parce que… ».
- Cache `swipe-repas-7060-beta`, predit.js et refus-ingredient.js `?v=7060`.

## 6.12.4 (08/12/2026) — « Juste un ingrédient qui te gêne ? » après un refus
- Demande de Jérémy : si l'utilisateur refuse un plat pour un seul aliment, on le change au lieu de cacher le plat.
- Après ✕ au swipe (repas), une petite bande propose les 5 ingrédients principaux du plat, ceux qu'on sait remplacer d'abord (js/refus-ingredient.js). Elle part seule après 7 s ; ignorée 4 fois de suite, elle ne revient plus de la session.
- On touche l'ingrédient : le refus est annulé (refusAnnuler dans js/app.js), l'ingrédient est remplacé avec la même table que « Changer » (swapCands, state.swaps) et le plat revient juste après la carte en cours.
- Puis « Jamais de X, nulle part » l'ajoute aux aliments non aimés du profil. Sans remplaçant sûr, on le dit et le refus reste.
- La réponse « Un ingrédient » de la bande « Pas pour toi parce que… » (js/raisons.js) ouvre aussi ce choix. Journal : raison r=ingredient avec ing et par.
- Cache `swipe-repas-7050-beta`, app.js, raisons.js et refus-ingredient.js `?v=7050`.

## 6.12.3 (08/12/2026) — les refus sont retenus d'une semaine à l'autre
- Point 3 de l'analyse du moteur : un refus ne comptait que pendant la semaine en cours (au journal, le même plat était refusé jusqu'à 3 fois).
- Chaque refus est gardé sur le téléphone (localStorage sr517_refus, par titre, 500 au plus) : un plat refusé ne revient pas avant 7 jours, refusé 2 fois pas avant 30 jours. S'il ne reste pas assez de plats, les refusés reviennent en fin de paquet.
- Les quasi-jumeaux d'un plat refusé dans les 14 derniers jours (même famille, même protéine) passent derrière.
- Cache `swipe-repas-7040-beta`, app.js `?v=7040`.

## 6.12.2 (08/12/2026) — le matériel filtre tout le catalogue
- Point 2 de l'analyse du moteur : le matériel ne servait qu'aux plats assemblés. Il filtre maintenant toutes les recettes (allowedBase → equipOk dans js/app.js), comme décidé par Jérémy (matériel = filtre dur).
- Sans four ni air fryer : plus aucun plat qui se cuit au four (504 plats retirés du swipe, des idées de Daily et de la recherche).
- Sans four avec air fryer : les plats en morceaux restent (cuisses, pois chiches rôtis, papillotes…), avec un encadré « Sans four ? À l'air fryer » sur la fiche (js/materiel.js) ; gratins, tartes, gâteaux, rôtis entiers, lasagnes sont retirés (51 plats).
- Profil sans matériel renseigné : rien ne change (four supposé).
- Cache `swipe-repas-7030-beta`, app.js et materiel.js `?v=7030`.

## 6.12.1 (08/12/2026) — règles de régime complétées
- Analyse du moteur : des recettes passaient les filtres de régime. Végétarien : chorizo, bacon, magret de canard, bouillon de volaille, poissons (truite, colin, lieu noir, merlu, maquereau, dorade, bar), moules, gélatine. Sans porc : bacon, boudin noir, tout jambon sauf de dinde/poulet/volaille. Vegan : nouilles aux œufs, cheddar, emmental, raclette, sauce yaourt, pâtes brisée et feuilletée, mayonnaise.
- DIET_RULES (js/app.js) complétées : viande, porc, poisson, animal. Végétarien 566 → 529 recettes possibles (0 fuite), vegan 421 → 404, sans porc 3 039 → 3 035 ; profil classique inchangé (3 282).
- Cache `swipe-repas-7020-beta`, app.js `?v=7020`.

## 6.12.0 (08/12/2026) — Suggestions de la communauté
- Demande de Jérémy : dans la fenêtre « Changer <ingrédient> », sous les alternatives, une partie « 👥 Suggestions de la communauté » (ex. sanglier à la place du porc dans la carbonade) et un champ « Proposer » (js/communaute.js).
- Serveur : tables suggestions_communaute et suggestions_votes, fonctions suggerer_ingredient, suggestions_recette, admin_suggestions, admin_suggestion_decider, réglage suggestions_mode (tools/supabase/suggestions_communaute.sql). Aucune donnée personnelle : la recette, les deux ingrédients et l'identifiant d'appareil tiré au hasard. Limites : 2 à 40 lettres, 20 propositions par appareil et par jour.
- Admin : onglet « 👥 Suggestions » (accepter / refuser, choix de l'affichage : après validation, dès 3 personnes, ou tout de suite).
- Un ingrédient proposé absent du dictionnaire reprend les valeurs nutritionnelles de celui qu'il remplace (approximation).
- Cache `swipe-repas-7010-beta`, communaute.js `?v=7010`.

## 6.11.3 (08/12/2026) — plus de bloc « Remplacer un ingrédient », « Mes notes » sur chaque recette
- Décision de Jérémy : le bloc « 🔄 Remplacer un ingrédient » (pilote serveur, ~50 recettes) n'apparaît plus sur les fiches. On change un ingrédient en le touchant dans la liste (fenêtre « Changer … », déjà là) ; sur un plat assemblé, toucher l'ingrédient principal d'un élément ouvre son choix.
- Tutoriel mis à jour. L'écran Bêta moteur reste inchangé.
- Nouveau : « 📝 Mes notes » sur chaque fiche (js/notes-recette.js), pour noter soi-même ce qu'on a changé (ex. sanglier à la place du porc). Gardé sur le téléphone (sr517_notesRecettes), rien n'est envoyé ; un plat assemblé garde sa note quel que soit l'accompagnement.
- Cache `swipe-repas-7000-beta`, ui6.js, tuto.js, assemblage.js et notes-recette.js `?v=7000`.

## 6.11.2 (08/12/2026) — assemblage en coulisses, bouton « Ne vous convient pas ? »
- Décision de Jérémy : l'utilisateur ne voit plus ce que fait le moteur. Plus de carte « Assemblé pour toi », plus de liste « Adaptée pour toi par le moteur » ni de ligne « Adapté pour toi » au swipe, sur toutes les recettes (seul l'avertissement allergie reste).
- Lien discret « Voir la recette originale » sur toute recette modifiée (et « Revenir à ma version »). Pour un plat assemblé, l'originale = le plat tel qu'écrit (choix classiques, sans profil).
- Un lien discret « Ne vous convient pas ? » sous le titre : on choisit ce qui ne convient pas (viande, accompagnement, légume, sauce), puis une option parmi les vignettes ; la fiche, les kcal, les étapes et les courses se mettent à jour. « Revenir à la recette de départ » annule les choix.
- Toucher l'ingrédient principal d'un élément (ex. pommes de terre) ouvre directement ce choix.
- Partage : l'ancien bouton « Copier » de app.js copie maintenant le lien (plus jamais le texte complet de la recette, même si partages.js ne passe pas en premier).
- Cache `swipe-repas-6999-beta`, fichiers `?v=6999` (app.js inclus).

## 6.11.1 (08/12/2026) — versions sans four, plus d'accompagnements, choix en vignettes
- Sans four, les plats assemblés ne disparaissent pas : vol-au-vent en garniture seule (sans couvercle feuilleté), poulet à la cocotte et compote, nuggets à la poêle ou au air fryer (n° 5644 à 5647). Un plat qui n'aurait vraiment aucune version faisable avec le matériel est retiré du swipe (aucun aujourd'hui).
- Accompagnements en plus : frites au four, frites au air fryer, purée maison (n° 5648 à 5650). En « plus léger », les potatoes restent prioritaires (à 10 kcal près, l'ordre de la table décide).
- Fiche : chaque élément se change avec une rangée de vignettes à faire glisser (emoji, nom, kcal, 🪶 pour les options légères, grisées s'il manque l'appareil), sans ouvrir de fenêtre. Toucher l'ingrédient principal d'un élément (ex. pommes de terre) amène à sa rangée au lieu d'ouvrir « Changer ».
- « Touche un ingrédient pour le changer » marche aussi sur les plats assemblés (l'échange est gardé après réassemblage). Le bloc pilote « 🔄 Remplacer un ingrédient » (50 recettes calculées sur le serveur) n'affiche plus « pas encore disponible » sur un plat assemblé : il montre les remplacements de ses composants quand le serveur en a.
- Vérificateur : 0 erreur, 0 avertissement. Tests du moteur : 16/16. Cache `swipe-repas-6998-beta`, `js/assemblage.js?v=6998`.

## 6.11.0 (08/12/2026) — plats populaires en plats types
- 8 plats populaires servis avec des potatoes deviennent des plats types « plat + accompagnement » : burgers maison, burger au cheddar, carbonnade, vol-au-vent, poulet rôti compote, boulets liégeoise, moules, nuggets. Version classique : avec des frites maison. En « plus léger » : potatoes au four ou au air fryer, selon le matériel.
- Les 4 burgers maison (bœuf, porc, poulet, dinde) ne font plus qu'un plat type, avec la viande au choix : bœuf par défaut, volaille en « plus léger », jamais de porc pour un profil sans porc.
- Composants n° 5625 à 5635, repris mot pour mot des recettes relues, sans les pommes de terre. Plats types n° 5636 à 5643. Les 11 recettes figées d'origine (5340, 5360, 5361, 5362, 5484, 5527, 5528, 5529, 5531, 5533, 5537) passent en quarantaine `remplacee_par_plat_type`. 5 644 lignes, aucune retirée.
- Moteur : la préparation d'un élément qui démarre tard (les frites d'une carbonnade) arrive juste avant sa cuisson, et plus au tout début. Les plats types peuvent finir par une phrase « Restes ». Un régime (sans porc…) s'applique aussi aux plats assemblés : l'app assemble avec les composants adaptés.
- Vérificateur : 0 erreur, 0 avertissement. Tests du moteur : 15/15. Cache `swipe-repas-6997-beta`, `js/assemblage.js?v=6997`.

## 6.10.1 (08/12/2026) — deux quasi-doublons reliés comme variantes
- N° 5426 « Pâtes à la bolognaise maison » devient une variante de n° 5157 « Spaghetti bolognaise », et n° 1043 « Pavés de saumon, riz et courgettes au citron » une variante de n° 5178 « Saumon en papillote, courgettes et riz » (`méta.variante_de`, mécanisme existant : la fiche affiche « Aussi possible avec »). Aucune ligne retirée, aucune quarantaine. Repris de l'ancienne PR 12, fermée ; le lien entre les deux potatoes est abandonné (ce sont deux composants du même groupe depuis 6.10.0).
- Vérificateur : 0 erreur, 0 avertissement. Cache `swipe-repas-6996-beta`.

## 6.10.0 (08/12/2026) — plats assemblés à partir de composants
- Idée de Jérémy : un plat type (« Steak frites salade ») est rempli par des recettes de composants, choisies selon le profil au lieu d'être figées. Moteur dans `js/assemblage.js`, table de substitution dans `data/substitutions.json`, mode d'emploi dans `tools/assemblage/LISEZ-MOI.md`.
- L'ordre du choix : d'abord le matériel (jamais de potatoes au four sans four, ni au air fryer sans air fryer), puis le choix fait à la main sur la fiche, puis l'objectif « plus léger » (steak sans matière grasse, potatoes, sauce au poivre allégée, vinaigrette légère), puis les goûts et les allergies.
- Le plafond de kcal du profil : l'accompagnement et la sauce sont réduits (jusqu'à 50 %). Si ça ne suffit pas, l'app passe aux options légères. La viande ne bouge pas.
- La fiche affiche « 🧩 Assemblé pour toi » : chaque élément choisi, la raison, et les autres possibilités (grisées s'il manque l'appareil). Ingrédients, kcal, étapes et courses suivent le choix.
- Catalogue : n° 5619 Frites maison, 5620 Steak de bœuf sans matière grasse, 5621 Sauce au poivre allégée, 5622 Salade verte vinaigrette, 5623 Salade verte vinaigrette légère (statut `propose`), 5624 Steak frites salade (plat type). N° 5532 (steak, sauce au poivre, potatoes, salade, figée) en quarantaine `remplacee_par_plat_type` : c'est maintenant la version légère du plat type. 5 625 lignes, aucune retirée.
- Vérificateur : nouvelle règle « substitutions ». Deux composants du même groupe (potatoes four / air fryer) ne sont plus signalés comme quasi-doublons. Tests du moteur (`tools/assemblage/test_assemblage.js`) lancés par l'action « Vérifier le catalogue ».
- Cache `swipe-repas-6995-beta`, `js/assemblage.js?v=6995`, `data/substitutions.json?v=6995`.

## 6.9.12 (08/12/2026) — rangement du dépôt, vérification du site
- Anciens fichiers plus chargés par l'app (scripts de patch 5.x, rapports, consignes d'envoi, `app5134.js`, `app584.css`, copies `.bak5191`…) rangés dans `archives/`. Rien n'est supprimé ; voir `archives/LISEZ-MOI.md`. `README.md` décrit le dépôt.
- `js/predit.js` (Daily Prédit, 6.9.1) ajouté au cache hors ligne : il était chargé par `index.html` mais absent de la liste du service worker. Cache `swipe-repas-6993-beta`.
- Nouvelle vérification automatique du site (`tools/verifier_site.py`, onglet Actions) : fichiers cités par les pages présents, JavaScript sans erreur de syntaxe, JSON lisibles, liste du service worker à jour.
- Historique : versions 6.4.0 à 6.9.1 ajoutées ci-dessous (reconstituées depuis l'historique GitHub). `data/recettes.json` inchangé.

## 6.9.11 (08/12/2026) — relecture des desserts, midis et entrées (n° 5558 à 5618)
- 61 recettes relues une par une : 55 bonnes, 6 phrases retouchées (« plus du tout rose à cœur » ×4, onigiris, salade thaïe). Détail : `tools/relecture/corrections/propositions-5558-5618.md`.
- Les 61 passent de `propose` à `valide_personne`. Plus aucune recette active au statut `propose`.
- Vérificateur : 0 erreur. Cache `swipe-repas-6992-beta`.

## 6.9.10 (08/12/2026) — recettes relues à la main validées
- Les 123 recettes n° 5435 à 5557 (relues une par une et corrigées en 6.9.5) passent de `propose` à `valide_personne`, sur décision de Jérémy : elles passent devant les recettes non relues au swipe, à profil égal. Les n° 5558 à 5618 (lots desserts, midis, entrées) restent `propose`.
- Seul le champ statut change. Vérificateur : 0 erreur. Cache `swipe-repas-6991-beta`.

## 6.9.9 (08/12/2026) — relecture des recettes synthétiques : lots 2 à 15 (fin)
- Les 2 603 dernières recettes synthétiques relues avec `tools/relecture/` (mêmes règles que le lot 1) : 2 227 corrigées, 321 bonnes telles quelles, 55 en quarantaine (« … et tomates à la sauce tomate »). Aucune ligne retirée, aucun numéro déplacé (5 619 lignes).
- Avec le lot 1, les 2 803 synthétiques sont toutes relues : 2 743 au statut `relue_auto`, 60 en quarantaine.
- Corrections : portions de légumes (1 120, nutrition et version allégée recalculées), parenthèses de modèle (1 051), accords (767), quinoa (525), poêle mise à chauffer avant le curry (379), sauce tomate faite à part (364), ail oublié (269), légumes au four (243), saucisses (164), consignes de poêle sur des plats au four (175), tomates rôties (43).
- Boissons (n° 4500, 4750) réécrites : l'eau détox s'infuse en carafe au lieu d'être mixée, le smoothie ne demande plus de « laver le yaourt ».
- Vérificateur : 0 erreur. Cache `swipe-repas-6990-beta`. Un rapport par lot dans `tools/relecture/corrections/`.

## 6.9.8 (08/12/2026) — relecture des recettes synthétiques : lot 1 (n° 0 à 202)
- Nouvel outil `tools/relecture/` : le relecteur produit un fichier de corrections par lot de 200 recettes, un seul script l'applique au catalogue, le vérificateur contrôle. Voir `tools/relecture/LISEZ-MOI.md`.
- Lot 1 : 200 recettes relues, 170 corrigées, 25 bonnes telles quelles, 5 en quarantaine (« … et tomates à la sauce tomate », redondant). Aucune ligne retirée, aucun numéro déplacé (5 619 lignes).
- Sauce tomate faite à part en petite casserole (25 recettes) : avant, elle mijotait 15 min sur un steak, un poisson ou des escalopes déjà cuits, et décalait tout le minutage.
- Plats au four (cuisses, pois chiches) : plus de « baisse le feu » pour le paprika, de « hors du feu » pour la moutarde, ni de « frotte la viande » sur des pois chiches (21 recettes). Ail haché mais jamais utilisé : étape ajoutée (16).
- Portions de légumes relevées pour 4 : épinards 300 → 600 g, haricots verts 350 → 600 g, courgettes 2 → 3 (84 recettes, nutrition et version allégée recalculées).
- Phrases : accords (« émiette-la », signes de cuisson au pluriel), parenthèses de modèle retirées, températures 200/210 °C contradictoires des légumes au four, « porte à ébullition » pour le quinoa, « plus du tout rosées » pour les saucisses, poêle enfin mise à chauffer avant le curry (26).
- Les 195 recettes relues passent au statut `relue_auto` (distinct de `valide_personne` : elles ne passent pas devant les recettes validées à la main). Vérificateur : 0 erreur. Cache `swipe-repas-6980-beta`.

## 6.9.7 (08/12/2026) — partager une recette = lien seul
- Le bouton 📤 Partager de la fiche recette envoyait tout le texte (titre, ingrédients, étapes) puis le lien. La cause : `js/ui6.js` attrapait le clic avant `js/partages.js` (6.5.5), qui devait déjà n'envoyer que le lien.
- Maintenant `ui6.js` laisse `partages.js` faire : le message contient seulement « 🍽️ Titre — à découvrir sur DeliSwipe : » et le lien (court `/r/…` si le serveur répond, sinon `/#r=n°`). Même chose pour « Partager ma semaine » : plus la liste des plats, juste le lien.
- Si `partages.js` n'est pas chargé : titre + lien, jamais le texte complet (fiche ui6 et ancien bouton de `app.js`).
- Cache `swipe-repas-6970-beta`, `js/app.js?v=6970`, `js/ui6.js?v=6970`. `data/recettes.json` inchangé.

## 6.9.6 (08/12/2026) — statut des recettes : priorité aux recettes relues
- L'app lit enfin le statut des recettes. Relue = `valide_personne` ou `valide` (315 au 08/12). Non relue = `propose` (184) ou synthétique sans statut (2 803).
- Rien n'est masqué, aucun badge : au swipe, à profil égal, une recette relue passe devant une non relue. Les goûts (« J'aime »), le temps et les kcal restent prioritaires. Mesuré sur un profil neutre : 75 % de recettes relues dans les 20 premières cartes du soir, contre 37 % avant.
- Dès qu'un lot relu passe en `valide_personne`, ses recettes remontent toutes seules, sans autre changement de code.
- `data/recettes.json` inchangé. Cache `swipe-repas-6960-beta`, `js/app.js?v=6960`.

## 6.9.5 (08/12/2026) — relecture des recettes de poisson, plats et fêtes (n° 5434 à 5557)
- Relecture des 124 recettes proposées entre le 29/11 et le 01/12 : 34 lignes corrigées, aucune ligne retirée, aucun numéro déplacé (5 619 lignes).
- Moules marinières (5533) : 1 kg de moules par personne. Dans `data/ingredients.json`, les valeurs des moules sont ramenées au poids avec coquilles (part comestible ≈ 25 %) : 520 kcal par portion au lieu de 700 (seule recette avec des moules).
- Pizza margherita (5508) : le basilic s'ajoute à la sortie du four (l'étape était placée avant la cuisson).
- Cabillaud au four, citron et pommes de terre rôties (5434) : quasi-doublon de la n° 5177, mise en quarantaine à sa place (`doublon_proche`, allégée comme en 6.9.2).
- Restes à 24 h pour le poisson et les crevettes (8 recettes) ; plats froids sans « réchauffés » (4 recettes).
- Ingrédients notés deux fois fusionnés (huile d'olive ×5, beurre ×1) ; huile retirée de la pizza jambon (5509), ajoutée au cordon bleu (5538) ; cuisses de poulet comptées à la pièce (5550 : 610 kcal au lieu de 802, les os ne comptent plus).
- Tag `leger` retiré de 5486 et 5518. Trois titres ajustés pour coller à la recette : 5442 (tomates), 5468 (rillettes de maquereau), 5526 (thym). Phrases reprises : 5450, 5495, 5529, 5535, 5538, 5542, 5550.
- Feuilletés apéro (5524), mini-quiches (5525), cake salé (5579) et muffins salés (5608) : `entier` à vrai, comme les autres recettes en parts ; l'app affichait 1,5 fois les kcal (calcul sur 4 portions au lieu de 6 parts).
- Non corrigé : 5444 (lait de pochage) et 5534 (graisse du magret jetée) gardent des calories un peu hautes, la table ne sait pas compter ce qu'on jette.
- Tests t8 89/89 et t12 inchangés. Cache `swipe-repas-6950-beta`.

## 6.9.4 (08/12/2026) — desserts, midis, entrées : lot 2
- 29 recettes ajoutées en fin de catalogue (n° 5590 à 5618, statut propose, à relire) : 12 desserts (dont galette des rois, crème caramel, tarte aux fraises), 7 midis, 10 entrées dont 4 soupes taguées `potage` (le créneau soupe passe de 25 à 29 recettes). Uniquement des ingrédients déjà dans `data/ingredients.json` ; aucun doublon de titre actif.
- Aucune ligne retirée, aucun numéro déplacé. Cache `swipe-repas-6940-beta`.

## 6.9.3 (08/12/2026) — desserts, midis, entrées : lot 1 et tags
- 32 recettes ajoutées en fin de catalogue (n° 5558 à 5589, statut propose, à relire) : 12 desserts, 10 midis (boîte à lunch, froids ou rapides), 10 entrées dont 6 soupes. Uniquement des ingrédients déjà dans `data/ingredients.json` : nutrition et liste de courses calculées par l'app. Aucun doublon de titre actif.
- Tag `potage` ajouté aux 18 soupes actives qui ne l'avaient pas : le créneau « Soupe du midi / du soir » ne trouvait qu'une recette, il en trouve maintenant 25.
- Tag `midi` ajouté à 22 plats actifs adaptés au midi (quiches, frittatas, omelettes, wraps, salades composées, croque, galettes) : recherche et préférence du midi. Les midis piochent toujours dans tous les plats, comme avant.
- Aucune ligne retirée, aucun numéro déplacé. Cache `swipe-repas-6930-beta`.

## 6.9.2 (08/12/2026) — catalogue allégé (−3,9 Mo)
- Les 2 316 recettes en quarantaine (1 697 doublons exacts, 500 desserts « modèle absurde », 65 modèles génériques, 47 « incontournables », 7 coquilles vides) ne transportent plus leurs étapes : `data/recettes.json` passe de 14,3 à 10,4 Mo.
- Elles restent **à leur place** dans le fichier (mêmes numéros), avec titre, ingrédients, temps et calories : les plannings, favoris et historiques déjà enregistrés sur les téléphones (qui gardent le numéro de la recette) ne changent pas. Leurs étapes sont remplacées par « Cette recette a été retirée du catalogue. »
- 27 anciennes versions portaient le même titre qu'une recette active placée après elles (Spaghetti bolognaise, Hachis parmentier, Blanquette de veau…) : elles prennent le suffixe « (ancienne version) ». Les favoris et partages, retrouvés par le titre, ouvrent désormais la bonne recette (avant : l'ancienne).
- ⚠️ Pour qui régénère `data/recettes.json` : ne jamais retirer une ligne (les numéros bougeraient) ; une recette mise en quarantaine garde sa place, allégée de la même façon. Copie complète d'avant : PC, `99_SAUVEGARDE\recettes_complet_avant_6.9.2.json`.
- Vérifié : app.js + ui6.js avant / après, 11 contrôles identiques (nombre de recettes, titres de chaque recette active, recettes autorisées, ingrédients, nutrition, prep meal, bases, sauces, planning enregistré, planning auto, liste de courses), 0 erreur JS ; tests t2 à t5 : mêmes résultats qu'avant.
- Cache `swipe-repas-6920-beta`.

## Versions 6.4.0 à 6.9.1 (02/12 au 07/12/2026)
Reconstituées le 08/12/2026 à partir des messages de l'historique GitHub (le changelog n'avait pas été tenu pendant ces envois). Le détail de chaque version est dans le commit indiqué.

### 6.9.1 (07/12/2026) — Daily Désir, Daily Prédit en mode ombre, favori visible (`7535e1c`)
- Daily Désir remplace Daily devine : temps en ordre d'idée (+50 %), questions de sensations, double vérification, départage des envies contradictoires, « Poursuivre » jusqu'à 9 questions, mots mal compris appris dans le téléphone.
- Daily Prédit (mode ombre) : ingrédients principaux, 5 refus sur 2 familles, 2 bonnes prédictions, question J'aime / Je n'aime pas / J'évite, section dans le profil.
- Favori : cœur en haut de la fiche et sur la carte, section « Mes favoris » toujours visible dans Découvrir.
- `data/desire.json` : étiquettes d'envie du Desire Engine (export partiel).

### 6.9.0 (07/12/2026) — confidentialité (`01f7b1d`)
- Accord demandé avant les statistiques, polices hébergées chez nous, responsable du traitement et âge minimum (16 ans).
- 06/12 : recettes intégrées à l'app (wraps, burritos…) publiées pour le script des photos (`eefdf87`).

### 6.8.6 (05/12/2026) (`f47a3ff`)
- « Envoyer un essai » envoie la notification tout de suite ; vibration (montres connectées).

### 6.8.5 (05/12/2026) (`f189ac5`)
- Envois du journal et du goût collectif plus fiables (keepalive, toutes les 20 s, dès 15 lignes).

### 6.8.4 (04/12/2026) (`be5fa9c`)
- Recherche tolérante aux fautes (steack → steak), suites des recherches (ouvert, programmé, cuisiné, favori), fautes de frappe repérées dans l'admin.

### 6.8.3 (04/12/2026) (`a8d0e03`)
- Temps de décision, substitutions détaillées (de → vers), « pourquoi » demandé rarement ; onglet admin Substitutions (tableur, export CSV, raisons, temps de décision).

### 6.8.2 (04/12/2026) (`9b3edef`)
- Favoris (fiche, Découvrir, profil, synchro compte).
- Journal d'événements pseudonyme (impressions, gestes, recherches, version du moteur), effacé à 90 jours, avec interrupteur ; entonnoir par plat et recherches dans l'admin.

### 6.8.1 (04/12/2026) (`004e26e`)
- « Retour » annule vraiment le swipe (semaine, goûts, envies, file anonyme).
- Goûts appris par épisodes : un plat = une observation sur 10 jours, plus de double comptage.

### 6.8.0 (04/12/2026) (`9227dde`)
- Goût collectif anonyme (oui, non, vue, cuisiné, modifié, retour), profil type utilisé par le moteur de goût, onglet admin « Ce qui plaît » avec pistes, « J'ai déjà un compte » au démarrage.

### 6.7.2 (04/12/2026) (`8401064`)
- « Programmer » en boutons (jour, repas, personnes) partout, sans double ajout aux courses.

### 6.7.1 (04/12/2026) (`46e20c4`)
- Daily devine : « Voir la recette » ouvre bien la fiche, et on revient sur la réponse.

### 6.7.0 (04/12/2026) (`eb6da78`)
- Zones verte, orange, rouge et combinaisons repérées dans le moteur de goût ; écran « Ce que Daily a compris ».

### 6.6.1 (04/12/2026) (`e6fa1f7`)
- Le goût apprend aussi des plats cuisinés et de leur note.

### 6.6.0 (04/12/2026) (`68d91b0`)
- Fonctions réglables (gratuit, pub, premium, éteint), limite de Daily devine, notes de courses, inviter, dissocier un compte, modérateurs, liens courts recette et semaine.

### 6.5.7 (04/12/2026) (`0ab68c9`)
- Interrupteurs des fonctions dans l'admin (gratuit, premium, éteint).

### 6.5.6 (04/12/2026) (`b8e0657`)
- Présentation en 5 questions, compte proposé après la 1re semaine, soirs par défaut, garde allergènes de Daily, entonnoir des testeurs.

### 6.5.5 (04/12/2026) (`3fc954e`)
- Liens courts pour les recettes (`/r/`) et la semaine (`/s/`), sans le contenu dans le message ; ouverture d'une semaine partagée.

### 6.5.4 (04/12/2026) (`0939c30`, `0c40406`)
- Installation : bouton « Installer maintenant » retiré (faux « installée » sur tablettes Lenovo et Samsung), on guide vers le menu ⋮ de Chrome. Manifeste à adresse fixe pour reconnaître l'app déjà installée.

### 6.5.3 (04/12/2026) (`a90e9b2`)
- Installation : identité de l'app fixée (id, scope), détection « déjà installée sur ce téléphone », aide Samsung et Chrome.

### 6.5.2 (04/12/2026) (`1278ee1`)
- Vie privée à jour, bouton « Signaler un souci » (et onglet admin), nouveau swipe, liste de courses épurée, accueil : prochain repas prévu.

### 6.5.1 (04/12/2026) (`b93e638`)
- Rappels par notification (heure de cuisiner, sortir la viande, préparer la semaine, courses) par Web Push et Supabase.

### 6.5.0 (04/12/2026) (`a735c8e`)
- Présentation 7 « carnet de cuisine » : nouvel accueil (ce soir, semaine, idées), menu Découvrir, profil rangé en groupes, recherche en grille de photos.

### 6.4.9 (04/12/2026) (`9cde9a9`)
- Daily devine (façon jeu de devinettes), semaine partagée en famille sans doublons dans la liste, correction du lien photo.

### 6.4.8 (04/12/2026) (`2461a73`)
- Synchro de la semaine et des courses entre appareils, avertissement pour les allergies propres à l'appareil, liste familiale et notes partagées.

### 6.4.7 (03/12/2026) (`fc03ca2`)
- Fin du tuto : écran « Crée ton compte » (Google, e-mail ou invité).
- Conditions : protection de la base de recettes (extraction, réutilisation, IA, copie du code) et `robots.txt` (`d5ca700`).

### 6.4.6 (03/12/2026) (`f934150`)
- Recherche : signale une recette rangée dans une autre catégorie (ex. crêpes en Dessert).

### 6.4.5 (03/12/2026) (`3e41b7a`)
- Recherche : dit quelles recettes sont cachées par le profil et pourquoi (allergie, santé, régime, calories).

### 6.4.4 (03/12/2026) (`843f1b5`)
- Lien court pour la liste de courses (deliswipe.com/l/xxxx), sans la liste dans le message.
- 02/12 : l'onglet Mon profil ne plante plus avec un profil incomplet (`e0a625b`, cache v6447).

### 6.4.3 (02/12/2026) (`01753ef`)
- Photos des plats faites par l'IA d'OVH (Supabase) dans les cartes.
- Page conditions d'utilisation (`conditions.html`) et lien dans Mon compte (`8fbc1a7`, `39d0bf7`).

### 6.4.2 (02/12/2026) (`88bb4d8`)
- Nouvelle mascotte Daily (toque DeliSwipe) : cuillère, basilic, livre de recettes.

### 6.4.1 (02/12/2026) (`e47784e`)
- « Installer l'application » en haut du profil (bouton direct ou gestes selon le téléphone) et page dédiée dans la visite guidée de Daily.

### 6.4.0 (02/12/2026) (`8a6213d`)
- Fin du mode bêta pour les utilisateurs : écran de test réservé aux testeurs (`?beta=1`), remplacements d'ingrédients pour tous, plus de mention TEST.
- Juste avant : 6.4.0-beta.41, connexion Google en priorité, lien e-mail en option (`a43934c`) ; 6.4.0-beta.40, branches de basilic discrètes dans le fond de l'app (`73346ae`). Les bêtas 9 à 39 ne sont pas dans l'historique GitHub (envoyées avant le premier commit conservé).

## 6.4.0-beta.8 (29/11/2026)
- 50 recettes de poisson (lot 1, statut propose, nutrition calculée par l'app) ; poissons ajoutés à data/ingredients.json depuis DICT_1.1 / Ciqual 2020.
- js/tuto.js : tutoriel Daily (11 écrans), carte d'accueil tant que non vu, bouton Profil.
- js/serveur.js : lien Supabase (clé publique) — compteur anonyme (rpc compter), réglages (fête forcée), retours testeurs, remplacements par recette (rpc remplacements_recette), document moteur_beta (rpc document_moteur) ; premium/pubs prévus, éteints ; hors ligne : rien ne bloque.
- Base Supabase : tables admins, profils, abonnements (gratuit), reglages, retours, stats_jour, moteur_resultats, moteur_recettes, moteur_documents ; RLS partout ; fonctions avec contrôle des droits.
- Moteur 0.5 sur tout le catalogue : 4 904 recettes, 2 260 résultats uniques, 0 erreur de contrôle.
- Comptes facultatifs : js/compte.js (chargé avant app.js) — lien magique par e-mail et Google (Supabase Auth), bloc « 👤 Mon compte » dans le profil ; serveur.js envoie le jeton quand on est connecté.
- admin.html : administration (téléphone et PC), connexion Google / lien magique, contrôle est_admin côté serveur ; tableau de bord (visites, utilisation), comptes (suspendre, premium manuel +1 mois / +1 an / retirer), réglages (fête forcée, message d'accueil, modules, premium/pubs éteints), retours, recettes proposées. Message d'accueil et modules respectés par l'app.
- Tests t21 (6/6), t22 (7/7), t23 (6/6), t24 (8/8) ; admin et app vérifiés dans Chrome (serveur simulé, 0 erreur JS), t19 (13/13), t13-t20 et app OK. Harnais : fetch simulé avec ok/status, journal réseau.

## 6.4.0-beta.7 (29/11/2026) — PACKAGE DE TEST, NON PUBLIÉ
- Moteur 0.5 = 0.4 + brique USAGE_AROMATIQUES (PROPOSED, C : usage sucré/salé observé dans data/recettes.json, seuil 5 recettes à 100 %) ; aromate SUCRÉ rejeté dans un plat/entrée, SALÉ rejeté dans un dessert ; sauces non vérifiées ; MIXTE/UNKNOWN sans conclusion. Pilote régénéré (0.2) : vanille dans un plat salé 36 → 0. Non-régression 9/9, crash-test pré-bêta v0_3 OK, contrôles pilote 0 erreur.

## 6.4.0-beta.6 (29/11/2026) — PACKAGE DE TEST, NON PUBLIÉ
- Pilote « moteur hors Low Kcal » : 50 recettes de l'app, 4 profils, précalcul par le moteur 0.4 non modifié + règle de rôle générique du pilote (PROPOSED). Contrôles : 0 erreur (allergènes, végétarien, inconnu ≠ 0). Bloc « 🔄 Remplacer un ingrédient » dans la fiche recette (ui6), onglet « 📖 Recettes test ». Données data/pilote_recettes.json.
- Parcours de départ : plusieurs objectifs (profile.goals) ; profile.goal reste l'objectif principal (compatibilité) ; mode et proteine dérivés (léger/équilibré exclusifs, plaisir seul). Réglages du profil synchronisés.
- Cache `swipe-repas-6406-beta`, ?v=6406. Tests t13-t17 OK, t19 12/12, t20 11/11, app t2-t12 OK.

## 6.4.0-beta.5 (29/11/2026) — PACKAGE DE TEST, NON PUBLIÉ
- Avertissement « fonction principale non prouvée » (REVIEW + FUNCTION_MATCH partiel + capacité inconnue) : 28 propositions de farine pour émulsionner (mayo, béarnaise). Affichage seulement ; diagnostic moteur dans DIAGNOSTIC_LIANT_EMULSIFIANT_v0_1.md (décision I).
- Affichage après pesée prêt : frites pesées, objectif « Décidé par toi » (badge DECIDE_PAR_LA_PERSONNE). Données : completer_beta_v0_5.py (non appliqué : pas encore de pesée).
- Cache `swipe-repas-6405-beta`, ?v=6405. Tests t13 15/15, t14 12/12, t15 8/8, t16 8/8, t17 4/4, t18 6/6 (données fictives).

## 6.4.0-beta.4 (29/11/2026) — PACKAGE DE TEST, NON PUBLIÉ
- Repas test ajusté (PROPOSED) : steak inchangé, sauce légère × 0,9 (72 g, 125,7 kcal), salade nature 150 g (Ciqual 25604, 13,54 kcal/100 g calculé UE 1169/2011, 20,3 kcal), potatoes maison 225 / 200 / 180 g crues → 718,3 / 691,9 / 670,8 kcal ; 180 g atteint l'objectif provisoire 674,5. Assaisonnement UNKNOWN, avertissement vinaigrette.
- Cache `swipe-repas-6404-beta`, ?v=6404. Tests t13 15/15, t14 12/12, t15 8/8, t16 8/8.

## 6.4.0-beta.3 (29/11/2026) — PACKAGE DE TEST, NON PUBLIÉ
- Repas test : potatoes au four à la place des frites (PROPOSED, demande de la personne) : maison 264,2 kcal (DICT_1.1 + conversion 14 g, C), surgelées 261 kcal (Ciqual 4025, B) ; gain ≈ 142 / 145 kcal par rapport à l'estimation provisoire des frites (406,5 kcal, D) ; total steak + sauce légère + potatoes 738,4 / 735,2 kcal, salade non comptée.
- Cache `swipe-repas-6403-beta`, ?v=6403. Tests t13 15/15, t14 12/12, t15 8/8.

## 6.4.0-beta.2 (29/11/2026) — PACKAGE DE TEST, NON PUBLIÉ
- Retours terrain : onglet « Repas test » steak/frites/sauce au poivre/salade (frites REVIEW, salade quantité inconnue, total inconnu) ; version légère de la portion de sauce 222,46 → 139,7 kcal (R1, PROVISOIRE).
- Daily explique le gain de chaque remplacement (kcal_delta_100g, estimation) et, dans « Version plus légère », le gain par portion et le pourquoi de chaque changement.
- Cache `swipe-repas-6402-beta`, fichiers en ?v=6402. Test t14_beta_retours.js 12/12 ; t13 15/15.

## 6.4.0-beta.1 (29/11/2026) — PACKAGE DE TEST, NON PUBLIÉ
- Module « 🧪 Bêta moteur » caché par défaut (?beta=1 ou interrupteur du profil) : remplacements d'ingrédients des 14 sauces validées et des protéines, calculés à l'avance par le moteur culinaire 0.4 (data/moteur_beta.json), avec statut visible (règle validée / proposition / estimation provisoire / à vérifier / inconnu / refusé), filtres allergie lait, allergie œufs, végétarien, et retours testeurs 👍 👎 🤔.
- Low Kcal du repas complet désactivé pendant le test. Aucune modification des recettes. Cache séparé (swipe-repas-6401-beta).
