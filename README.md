# PROJECT ECLIPSE (version web)
Monde 3D fantasy en JavaScript + three.js, sans outil de build. Mission 01 : le monde (aucun bâtiment, aucun personnage).

## Lancer en local
Dans VS Code : installer l’extension « Live Server », clic droit sur `index.html` → « Open with Live Server ».
(Double-cliquer sur index.html ne marche pas : les modules JS exigent un serveur.)

## Déployer
Voir `docs/DEPLOIEMENT.md`.

## Structure
- `index.html` : page + boutons
- `scripts/main.js` : assemble la scène (équivalent de World_Main.tscn)
- `scripts/world/` : relief, végétation, atmosphère, repères
- `scripts/environment/` : Mission 2 — modèles (models.js), répartition (scatter.js), végétation, nature et plans d’eau
- `scripts/paths/` : Mission 3 — réseau de chemins (network.js), ponts et décor des bords (pathBuilder.js)
- `scripts/poi/` : Mission 3 — points d’intérêt (pointsOfInterest.js)
- `scripts/buildings/` : Mission 4 — kit d’architecture (kit.js) et implantation village, camps, ruines, château, avant-poste, sanctuaire, monolithe (structures.js ; `COLLIDERS` = boîtes de collision simples)
- `scripts/teleportation/` : Mission 5 — installations de téléportation (registre `TELEPORTERS`)
- `scripts/events/` : Mission 5 — gestionnaire d’événements saisonniers et emplacements (E = afficher les emplacements, `?event=christmas`)
- `scripts/atmosphere/` : Mission 7 — ambiance (réglages dans settings.js, voir `docs/MISSION_07.md`)
- `scripts/tools/` : Mission 6 — audit géométrique (audit.js)
- `scripts/ui/` : menu discret (hud.js), plein écran et paysage (screen.js)
- `styles/main.css` : apparence de l’interface
- `scripts/camera/` : caméra de visualisation temporaire
- `docs/` : documentation
Les emplacements libres (village, château, campement, donjon, téléportation, départ) sont dans `scripts/world/worldData.js`, tableau `SITES`.

## Raccourcis clavier
V : menu · 1 à 4 : points de vue · T : ambiance · M : emplacements · F : plein écran · WASD : déplacement

Mission 5 : `scripts/buildings/specialPlaces.js` (aire événementielle, donjons, relais, sanctuaire, observatoire ; registres `PLACES` et `DOORS`).

Mission 8 : météo avancée, sol, neige, foudre et feu (docs/MISSION_08.md).
Mission 7 : atmosphère, cycle jour/nuit et météo (docs/MISSION_07.md ; touches de test P , . G L N Q B J).
Mission 6 : monde 640 m (voir `docs/MISSION_06.md`), grottes et tunnels (`scripts/buildings/caves.js`).
