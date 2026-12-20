# Mission 6 — agrandissement, espacement, grottes, routes

## Dimensions
| | Avant | Après |
|---|---|---|
| Zone jouable | 450 × 450 m | 640 × 640 m (rayon 225 → 320 m) |
| Maillage du terrain | 450 × 450 m, bord coupé net | 900 × 900 m : 3,2 m de résolution dans la zone jouable, plus grossier au large |
| Bassin habitable (avant les montagnes) | rayon ≈ 130 m | rayon ≈ 185 m (surface ×2) |
| Limites | murs verticaux visibles en vue aérienne | anneau de montagnes → côte → mer jusqu’au brouillard |

Raisons : l’audit montrait un bassin trop petit pour son contenu (donjon et château posés sur la crête, sanctuaire à 15 m du point de téléportation,
lieux à moins de 30 m les uns des autres). Le relief intérieur (collines, rivière) est conservé : seule la couronne de montagnes recule.

## Audit (avant) → résultat (après)
- Intersections réelles hors ruines groupées : 51 → 0
- Paires de maisons à moins de 3 m : 20 → 0
- Lieux dont les zones sont à moins de 30 m : 4 → 0 (à moins de 40 m : 0)
- Téléportation chevauchant l’avant-poste : corrigé
- Segments de chemin plus raides que 0,55 : 4 → 2
- Lieux sans chemin à moins de 9 m : raccords ajoutés automatiquement (`ensureAccess`)

## Outils
`scripts/tools/audit.js` : emprise réelle (boîte orientée issue des modèles 3D) de chaque pièce, détection d’intersections. Le placement
(`structures.js`, fonction `add`) refuse désormais tout élément qui touche un autre (3 m d’écart minimum entre bâtiments).
