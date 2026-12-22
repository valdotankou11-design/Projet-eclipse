// Ambiances par zone : chaque lieu (et chaque milieu naturel) colore légèrement la lumière et le brouillard ; les transitions sont progressives.
import * as THREE from 'three';
import {SITES,riverX} from '../world/worldData.js';
import {sample} from '../environment/scatter.js';
import {ENV,ZONE_STYLE} from './settings.js';
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const D={fogW:0,sunW:0,hemiW:0,sunMul:1,hemiMul:1,near:1,far:1,mist:1,windMul:1,precip:1,shelter:0};
const mk=()=>({fog:new THREE.Color(1,1,1),sun:new THREE.Color(1,1,1),hemi:new THREE.Color(1,1,1),fogW:0,sunW:0,hemiW:0,sunMul:1,hemiMul:1,near:1,far:1,mist:1,windMul:1,precip:1,shelter:0});
export function createZones(){const list=[],bio={forest:0,alt:0,my:0,wet:0},st=mk(),tg=mk();let frame=0;
 const add=(style,x,z,r)=>{const s=ZONE_STYLE[style];if(!s)return;list.push({x,z,r,s:{...D,...s,fog:new THREE.Color(s.fog??0xffffff),sun:new THREE.Color(s.sun??0xffffff),hemi:new THREE.Color(s.hemi??0xffffff)}})};
 return{bio,state:st,add,count:()=>list.length,
  plan({PLACES,POIS,TELEPORTERS}){const m={'Village central':'village','Campement':'camp','Château':'castle','Donjon':'dungeon','Aire d’événements':'events','Relais de voyage':'relay','Avant-poste':'castle','Sanctuaire':'sanctuary','Monolithe':'mystic','Point de téléportation':'mystic'};
   for(const s of SITES){if(s.hidden)continue;const k=m[s.n];if(k)add(k,s.x,s.z,s.r*2.2)}
   for(const p of POIS){if(p.t==='cave')add('cave',p.x,p.z,24);else if(p.t==='glade'||p.t==='vale'||p.t==='finger')add('mystic',p.x,p.z,32);else if(p.t==='view')add('view',p.x,p.z,50)}
   for(const t of TELEPORTERS)add('mystic',t.x,t.z,22);const d=PLACES.find(p=>p.id==='dungeon_ancient');if(d)add('dungeon',d.x,d.z,42)},
  update(f){if(frame++%8===0){const s=sample(f.x,f.z,riverX);bio.forest=s.forest;bio.alt=s.alt;bio.my=s.my;bio.wet=s.wet}
   const act=[];for(const z of list){const w=1-sm(z.r*.4,z.r,Math.hypot(f.x-z.x,f.z-z.z));if(w>.001)act.push([z.s,w])}
   for(const[k,w]of[['forest',bio.forest*.9],['mountain',bio.alt],['mystic',bio.my*.8]])if(w>.001)act.push([{...D,...ZONE_STYLE[k],fog:new THREE.Color(ZONE_STYLE[k].fog),sun:new THREE.Color(ZONE_STYLE[k].sun),hemi:new THREE.Color(ZONE_STYLE[k].hemi)},w]);
   let sw=0;for(const[,w]of act)sw+=w;const k=Math.max(1,sw);const acc=(f2)=>{let s=0;for(const[z,w]of act)s+=w*f2(z);return s/k};
   const col=(name,wn)=>{let r=0,g=0,b=0,t=0;for(const[z,w]of act){const a=w*z[wn];r+=a*z[name].r;g+=a*z[name].g;b+=a*z[name].b;t+=a}if(t>1e-4)tg[name].setRGB(r/t,g/t,b/t)};
   for(const n of['sunMul','hemiMul','near','far','mist','windMul','precip'])tg[n]=1+acc(z=>z[n]-1);tg.shelter=acc(z=>z.shelter);for(const n of['fogW','sunW','hemiW'])tg[n]=acc(z=>z[n]);
   col('fog','fogW');col('sun','sunW');col('hemi','hemiW');
   const b=ENV.zoneBlend;for(const n of['sunMul','hemiMul','near','far','mist','windMul','precip','shelter','fogW','sunW','hemiW'])st[n]+=(tg[n]-st[n])*b;for(const n of['fog','sun','hemi'])st[n].lerp(tg[n],b);return st}}}
