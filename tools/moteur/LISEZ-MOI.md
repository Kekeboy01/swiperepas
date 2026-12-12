# Réglages du moteur de goût Daily (7.2.0, puis 7.3.0)

Le moteur de goût (`js/gout.js`) lit ses réglages dans `data/moteur.json`. Chaque réglage a aussi une valeur par défaut dans le code : sans le fichier (hors connexion, fichier absent), Daily tourne exactement comme en 6.x.

## Prévoir puis vérifier

Avant chaque oui/non du swipe, Daily note sa prévision : `p` (chance que le plat soit gardé), `s` (score brut) et `d` (1 = carte découverte : plat jamais vu dont la protéine ou la cuisine est encore peu connue). Le journal anonyme (seulement si la personne a accepté les statistiques) l'envoie avec le geste, et la colonne `moteur` porte la `version` de `data/moteur.json`.

L'onglet admin **📏 Bilan Daily** (fonction SQL `tools/supabase/admin_bilan_daily.sql`) compare prévisions et gestes réels, par version et par semaine :
- **Classement** (AUC) : 0,5 = hasard, 0,7 = bien, 1 = parfait. C'est le chiffre principal.
- **Erreur** (Brier) : plus bas = mieux, 0,25 = pile ou face.
- **Bonnes prévisions** : p ≥ 0,5 et gardé, ou p < 0,5 et refusé.
- **Découvertes gardées** : part des cartes découverte gardées.

## 7.3.0 : caractéristiques et découverte

- `poids_caracteristiques` (0,5) : vitesse d'apprentissage des caractéristiques (`g:` croustillant, fromagé…). 0 = éteint, et les caractéristiques déjà apprises ne comptent plus.
- `part_decouverte` (0,3) : part de cartes découverte visée (décision de Jérémy). 0 = pas de quota.
- `bonus_decouverte` / `malus_decouverte` (2,5) : poussée donnée aux découvertes sur une place découverte, recul sur une place familière.

Les valeurs par défaut du code sont celles de la 7.2.0 (quota et caractéristiques éteints) : un réglage absent du fichier = comportement d'avant.

## 7.4.0 : intelligence collective

- `poids_collectif` (0,6) : poids des associations « les familles qui gardent X gardent aussi Y ». Calculées chaque nuit par Supabase (`tools/supabase/collectif_associations.sql`, au moins 5 familles par association), lues une fois par jour par l'app et gardées sur le téléphone. 0 = éteint.
- Recalcul à la main (admin, éditeur SQL de Supabase) : `select public.calculer_associations();`

## Changer de version

1. Copier `data/moteur.json`, changer `version` (ex. `gout-7.3.0`) et les réglages voulus.
2. Garder une copie dans `archives/moteur/moteur-<version>.json`.
3. Monter le `?v=` de `data/moteur.json` dans `js/gout.js` et le cache du service worker.
4. Après une centaine de décisions, comparer les deux versions dans le Bilan Daily.

## Revenir en arrière

Remettre dans `data/moteur.json` le contenu de `archives/moteur/moteur-<ancienne version>.json`. Rien d'autre à toucher : les goûts appris sur les téléphones sont gardés.

## Sécurité

Les réglages ne touchent que le **rangement** des cartes. Allergies, grossesse, santé, régime et matériel sont retirés avant (`allowed` / `allowedBase` dans `js/app.js`) : aucun réglage ne peut remettre un plat retiré. Le bot `tests6/t23_bot_personas.js` le vérifie sur 60 foyers à chaque envoi.
