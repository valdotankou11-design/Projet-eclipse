# Mission 7 (approfondie) — atmosphère, cycle jour/nuit, météo

## Cause du « soleil noir »
Le ciel de la première version ne dessinait **aucun disque solaire**. Le seul disque était l'**éclipse** (mélangée à 90 % avec une couleur quasi noire),
fixe à 19° d'élévation et visible en plein jour. Corrigé à la source : vrai soleil lumineux dont la position pilote aussi la lumière directionnelle et les ombres ;
l'éclipse n'existe plus que la nuit (couronne dorée) et disparaît de jour.

## Architecture (scripts/atmosphere/)
| Module | Responsabilité |
|---|---|
| `settings.js` | **Tous les réglages** : durée du jour, heure de départ, heures clés (couleurs/lumières), 11 périodes, 8 météos, qualités, styles de zones, audio |
| `timeOfDay.js` | Horloge continue, pause, vitesse, sauts doux, positions du soleil et de la lune |
| `weather.js` | États météo, transitions (durée configurable), humidité et neige accumulées, vent et rafales, éclairs |
| `sky.js` | Ciel : soleil (disque + halo), lune, étoiles, voie lactée, 2 couches de nuages éclairés, nuages bas, éclipse nocturne, éclair |
| `precipitation.js` | Pluie (traînées), neige, éclaboussures, foudre — tout se calcule dans le shader |
| `mist.js` | Brume de vallée, vent sur le feuillage, humidité, flaques, neige au sol |
| `zones.js` | Ambiance, abri (grottes), vent et pluie par zone |
| `shadows.js` | Ombres suivant la vraie position du soleil |
| `audio.js` | Pluie, vent, tonnerre décalé selon la distance (sons générés, aucun fichier) |
| `debug.js` | Outils de test |
`scripts/world/atmosphere.js` orchestre ; rien d'autre ne contient de réglages.

## Contrôles de test (pas d'interface joueur)
Touches : **P** pause · **,** et **.** heure −1 / +1 · **G** météo suivante (Maj+G précédente) · **L** éclair · **N** son · **Q** qualité · **B** affichage de contrôle · **J** visite de test automatique.
Adresse : `?time=18&weather=orage&speed=300&pause=1&quality=low&debug=1&test=1`
Console : `ECLIPSE.env.weather.set('pluieForte',8)`, `ECLIPSE.env.clock.setHour(6.2)`, `ECLIPSE.env.clock.jumpTo(20)`.
**Menu (téléphone)** : « Heure » saute à la période suivante (11 périodes), « Temps » fige ou relance le cycle, « Météo » ouvre la liste des 8 météos (choix direct).

## Configuration
`ENV.time` (durée du jour : 1440 s = 24 min, heure de départ, pause) · `ENV.weather` (durée de transition, enchaînement automatique **désactivé** par défaut) ·
`WEATHER` (une ligne par météo) · `KEYS` (heures clés) · `QUALITY` (low / medium / high ; ajustement automatique si la fluidité chute sous 28 images/s).
