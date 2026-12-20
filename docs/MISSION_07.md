# Mission 7 — ambiance visuelle et atmosphérique

## Architecture (scripts/atmosphere/, un module par effet)
| Fichier | Rôle |
|---|---|
| `settings.js` | **Tous les réglages** : ambiances (jour/crépuscule/nuit), brouillard, ombres, brume, vent, lueurs, particules, style de chaque zone, réserve météo / cycle jour-nuit |
| `sky.js` | Ciel fantastique : dégradé, halo, nuages doux, étoiles, **éclipse** (emblème du monde) |
| `zones.js` | Ambiance par zone (village, forêt, montagne, grotte, donjon, sanctuaire, aire événementielle…) avec transitions progressives |
| `shadows.js` | Ombres du soleil autour de la caméra (désactivées la nuit et soleil bas) |
| `mist.js` | Brume de vallée + balancement du feuillage, greffés sur les matériaux existants |
| `lightPools.js` | Lueurs au sol sous les sources de lumière logiques (1 objet 3D, 0 lumière dynamique) |
| `particles.js` | Poussières, lucioles, braises, étincelles, brillances magiques (visibles près de la caméra seulement) |
`scripts/world/atmosphere.js` orchestre le tout. Touche **O** (ou menu) : ombres ; bouton Ambiance : jour/crépuscule/nuit.

## Performances
- Aucune lumière dynamique ajoutée ; une seule lumière projette des ombres (carte 2048 PC / 1024 tactile).
- Arbres, buissons et rochers sont découpés en blocs de 200 m : le rendu et les ombres ignorent ce qui est hors champ.
- Particules : environ 480 points, uniquement près de la caméra. Lueurs : 1 objet 3D.
- Réglages d'économie : `ENV.shadows.on`, `ENV.particles.on`, `ENV.wind`, `ENV.mist.amount`.
