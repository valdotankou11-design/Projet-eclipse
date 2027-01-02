# Mission 8 — météo avancée, transformations de l'environnement, foudre et feu

## Audit des défauts de la Mission 7 (corrigés)
| Défaut | Cause réelle | Correction |
|---|---|---|
| Pluie/neige seulement au centre | une seule couche centrée sur le point regardé, rayon 40 à 110 m (77 m en panorama, soit ~6 % de la carte) | 3 couches (proche, moyenne, lointaine) : rayon jusqu'à 430 m, longueur de trait et taille de flocon garanties à l'écran |
| Neige presque invisible | flocon de 10 cm = 1 px et transparent à plus de 80 m | taille minimale 2,4 à 3,2 px, tailles variées, brillance renforcée |
| Effets visuels de la météo plus étendus que les précipitations | le ciel et le brouillard étaient globaux, les gouttes locales | même point de référence ; la couche lointaine suit la zone visible |

## Architecture (scripts/atmosphere/, un module par responsabilité)
| Module | Rôle |
|---|---|
| `weather.js` | 11 météos, transitions, modes manuel / automatique / neutre, calendrier automatique, éclairs |
| `precipitation.js` | pluie, neige, éclaboussures, éclair visible (3 couches) |
| `groundState.js` | grille du sol (128 x 128, 5 m) : humidité, boue, flaques, neige au sol, neige sur toits/arbres, feuillage mouillé ; fonte, séchage ; rivières |
| `mist.js` | rend l'état du sol : matières (terre, herbe, pierre, pavés), boue, flaques, ondulations, ruissellement, neige, brume, vent |
| `fire.js` | foudre, arbres frappés, feu, propagation limitée (5 arbres/incident), états et repousse |
| `vegetationFx.js` | gouttes des feuilles et des toits, feuilles qui tombent |
| `persistence.js` | sauvegarde/rechargement de l'état du sol et des arbres (navigateur), progression hors ligne |
| `audio.js` | pluie selon la surface (herbe, toit, forêt), vent, feu, tonnerre (sons générés, aucun fichier) |
`scripts/world/atmosphere.js` orchestre. Tous les réglages sont dans `settings.js` (`ENV.ground`, `ENV.fire`, `ENV.weather`, `ENV.temp`, `ENV.sim`, `ENV.persist`, `WEATHER`).

## Météo
Bruine, pluie légère, pluie, pluie forte, pluie torrentielle, orage, brouillard, neige, dégagé, nuageux, couvert.
Automatique : parts de temps visées (dégagé 55 %, nuageux 18 %, couvert 10 %, pluies 9 %, pluie forte 3 %, brouillard 3 %, neige 1 %, orage 1 %), durées variables, enchaînements plausibles,
orage seulement l'après-midi/soir et espacé de 18 h de jeu, brouillard le matin, neige par temps froid. Mesuré par simulation de 6 000 jours : écart de ±0,5 point.
Les conséquences (sol, neige, arbres) ne sont jamais réinitialisées par un changement de météo ou de mode.

## Le sol réagit
Pluie → humidité → flaques (dans les creux plats) et boue (chemins de terre, berges) ; séchage selon soleil, ombre, vent, matière ; les grosses flaques durent plus longtemps.
Neige → accumulation selon température (heure, météo, altitude), canopée, matière ; fonte selon température, soleil, ombre, pluie ; l'eau de fonte humidifie le sol.
Neige → pluie : la neige fond progressivement (la température évolue pendant la transition). Rivières : niveau jusqu'à +34 cm, plus trouble, retour progressif (pas de débordement).

## Foudre et feu
Éclair visé vers un arbre plausible (hauts et exposés favorisés, jamais le joueur ni les bâtiments). Ignition selon humidité/pluie (0,65 au sec). États : intact → frappé/roussi ou en feu → brûlé → souche et cendres → espace libéré → pousse → adulte.
Un incident brûle au plus 5 arbres (arbre initial compris). Propagation probabiliste (distance, vent, humidité), la pluie peut éteindre. Repousse différée (15 min de simulation puis 8 min de croissance).

## Outils de test (menu → Outils de test, ou clavier)
Foudre sur un arbre (feu forcé) · Vitesse du monde ×1/×5/×20 · Infos de simulation · Réinitialiser le monde · Mode météo.
Clavier : X foudre · Y mode · U vitesse · G météo · B infos. Adresse : `?weather=orage&mode=auto&sim=20&reset=1&debug=1`.

## Limites connues
Pas de pluie verglaçante dédiée (le mélange neige/pluie vient de la température pendant la transition) ; sons générés, à remplacer par des fichiers plus tard ; les cascades n'existent pas dans ce monde.

## Correctif pluie (2 janv. 2027)
- Retour terrain : la pluie n'était visible qu'autour de la rivière. Cause : les gouttes 3D ne couvraient qu'un disque de 160 m autour du point regardé, avec seulement 1200 gouttes au plus en qualité « low » (le jeu bascule seul en « low » sur téléphone sous 28 images/s).
- Ajout d'un voile de pluie en espace écran (trois couches de traînées, plein écran) : visible partout où la caméra regarde, quelle que soit la distance, et indépendant de la qualité. Son intensité suit la pluie (bruine faible, pluie torrentielle dense).
- Couche 3D lointaine : rayon minimal porté de 160 à 300 m.
