// Emplacements nommés réservés aux installations temporaires (scènes, stands, sapin, guirlandes...). Remplis par la planification des lieux.
export const SLOTS={};
export function addSlot(name,o){const a=SLOTS[name]||(SLOTS[name]=[]);a.push({id:`${name}#${a.length}`,...o});return a[a.length-1]}
