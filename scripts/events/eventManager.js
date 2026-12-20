// Gestionnaire d’événements saisonniers : chaque événement est un module indépendant (un groupe 3D) chargé et retiré à la demande,
// sans dépendre de la date réelle et sans toucher au monde permanent. Le contenu des événements viendra dans une mission ultérieure.
import * as THREE from 'three';
import {SLOTS} from './eventSlots.js';
import {GLOW} from '../environment/scatter.js';
const COL={christmas:0xff5a5a,halloween:0xff9a3a,spring:0xff8fc8,light:0x66e0ff};
const DEFS=[
 {id:'christmas',label:'Noël',slots:['plaza.tree','plaza.stalls','plaza.lights','plaza.gifts','plaza.stage','plaza.banners','village.tree','village.lights','village.stalls']},
 {id:'halloween',label:'Halloween',slots:['plaza.stage','plaza.stalls','plaza.lights','plaza.activity','village.lights']},
 {id:'spring',label:'Festival de printemps',slots:['plaza.stalls','plaza.activity','plaza.gifts','plaza.banners','sanctuary.ceremony']},
 {id:'light',label:'Festival de lumière',slots:['plaza.lights','plaza.banners','plaza.tree','village.lights','sanctuary.ceremony']}];
const markerGeo=new THREE.CylinderGeometry(.18,.18,1.6,6).translate(0,.8,0);
function markers(group,names,color){for(const n of names)for(const s of SLOTS[n]||[]){const m=new THREE.Mesh(markerGeo,new THREE.MeshBasicMaterial({color}));m.position.set(s.x,(s.y??0)+.05,s.z);m.userData.slot=s.id;group.add(m)}}
export const EventManager={scene:null,defs:new Map(),active:new Map(),debug:null,
 init(scene){this.scene=scene;for(const d of DEFS)this.register(d);return this},
 register(def){this.defs.set(def.id,def)},
 // un événement = {id, label, slots, build(group, ctx)} ; build ajoute le contenu au groupe (vide pour l’instant : seuls des repères d’emplacement s’affichent)
 activate(id){const d=this.defs.get(id);if(!d||this.active.has(id))return false;const g=new THREE.Group();g.name='event:'+id;
  if(d.build)d.build(g,{slots:SLOTS});else markers(g,d.slots,COL[id]||0xffffff);this.scene.add(g);this.active.set(id,g);return true},
 deactivate(id){const g=this.active.get(id);if(!g)return false;this.scene.remove(g);g.traverse(o=>{o.material?.dispose?.()});this.active.delete(id);return true},
 toggle(id){return this.active.has(id)?(this.deactivate(id),false):this.activate(id)},
 isActive(id){return this.active.has(id)},
 showSlots(on){if(this.debug){this.scene.remove(this.debug);this.debug=null}if(on){const g=new THREE.Group();markers(g,Object.keys(SLOTS),0xffe08a);this.debug=g;this.scene.add(g)}return on},
 toggleSlots(){return this.showSlots(!this.debug)}};
