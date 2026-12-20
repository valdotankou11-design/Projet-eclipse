// Géographie du monde : relief, rivière, emplacements libres, chemins.
import {clamp,mix,sm,fbm} from './noise.js';
export const SIZE=640,HALF=320,MESH=900; // zone jouable 640 m ; le maillage s’étend jusqu’à 900 m (côte et mer)
export const riverX=z=>Math.sin(z*.012)*50-40+Math.sin(z*.035)*6;
// Emplacements plats réservés (AUCUN bâtiment). l = surélévation, k = étendue du raccord au relief (1,7 par défaut).
export const SITES=[
{n:'Zone de départ',x:60,z:110,r:12,l:0,c:0x7dff9a},
{n:'Village central',x:60,z:15,r:30,l:0,c:0xffd27a},
{n:'Campement',x:-90,z:70,r:15,l:0,c:0xffa66b},
{n:'Point de téléportation',x:10,z:-65,r:11,l:3,tr:1.3,c:0xb48cff},
{n:'Château',x:-175,z:-110,r:32,l:9,c:0xff7b8a},
{n:'Donjon',x:168,z:-130,r:18,l:2,k:3.4,c:0x6fd6ff},
{n:'Aire d’événements',x:-60,z:150,r:26,l:0,tr:.72,c:0xf2e27a},
{n:'Relais de voyage',x:-20,z:-150,r:13,l:1,k:3,tr:.7,c:0x9fe3d0},
{n:'Avant-poste',x:102,z:-66,r:18,l:0,k:2.2,c:0xff9a6b},
{n:'Sanctuaire',x:-95,z:-30,r:20,l:0,tr:.95,c:0x9fd8ff},
{n:'Monolithe',x:150,z:45,r:9,l:0,tr:1.2,c:0xe6c3ff}];
function rawH(x,z){const r=Math.hypot(x,z)/HALF;
const n=fbm(x*.012,z*.012,4),hills=n*18*(.45+.55*sm(.1,.6,r));
const ridge=1-Math.abs(2*fbm(x*.02+9,z*.02,3)-1),mt=sm(.58,1.02,r)*(60+ridge*70)*(1-sm(1,1.3,r));
const base=3+hills+mt-sm(1,1.32,r)*18,w=Math.exp(-Math.pow(x-riverX(z),2)/121)*(1-sm(.6,.78,r));
return mix(base,-1.2,w)}
SITES.forEach(s=>s.y=rawH(s.x,s.z)+s.l);
let _gr=null;export const usePathGrade=f=>{_gr=f}; // terrassement le long des chemins (branché par scripts/paths/network.js)
export function H(x,z){let h=rawH(x,z);for(const s of SITES){const d=Math.hypot(x-s.x,z-s.z),b=1-sm(s.r*.75,s.r*(s.k||1.7),d);if(b>0)h=mix(h,s.y,b)}
 if(_gr){const g=_gr(x,z);if(g)h=mix(h,g.h,g.w)}return h}
export function slope(x,z){const e=.6;return Math.hypot(H(x+e,z)-H(x-e,z),H(x,z+e)-H(x,z-e))/(2*e)}
// Chemins : branchés par scripts/paths/network.js (évite une dépendance circulaire)
let _pd=()=>1e9;export const pathD=(x,z)=>_pd(x,z);export const usePathField=f=>{_pd=f};
// Clairières naturelles (points d’intérêt) : zones sans végétation, sans aplanissement du terrain
export const CLEARINGS=[];
export function siteD(x,z){let m=1e9;for(const s of SITES)m=Math.min(m,Math.hypot(x-s.x,z-s.z)-s.r);for(const c of CLEARINGS)m=Math.min(m,Math.hypot(x-c.x,z-c.z)-c.r);return m}
