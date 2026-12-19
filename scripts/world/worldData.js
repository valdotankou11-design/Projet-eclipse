// Géographie du monde : relief, rivière, emplacements libres, chemins.
import {clamp,mix,sm,fbm} from './noise.js';
export const SIZE=450,HALF=225;
export const riverX=z=>Math.sin(z*.012)*50-40+Math.sin(z*.035)*6;
// Emplacements plats réservés (AUCUN bâtiment). l = surélévation.
export const SITES=[
{n:'Zone de départ',x:60,z:110,r:12,l:0,c:0x7dff9a},
{n:'Village central',x:60,z:15,r:30,l:0,c:0xffd27a},
{n:'Campement',x:-90,z:70,r:15,l:0,c:0xffa66b},
{n:'Point de téléportation',x:10,z:-65,r:11,l:3,c:0xb48cff},
{n:'Château',x:-140,z:-90,r:32,l:9,c:0xff7b8a},
{n:'Donjon',x:150,z:-115,r:18,l:2,c:0x6fd6ff}];
const LINKS=[[0,1,8],[1,3,-14],[1,2,12],[2,4,-10],[3,4,16],[1,5,-12],[3,5,10]];
function rawH(x,z){const r=Math.hypot(x,z)/HALF;
const n=fbm(x*.012,z*.012,4),hills=n*16*(.45+.55*sm(.1,.6,r));
const ridge=1-Math.abs(2*fbm(x*.02+9,z*.02,3)-1),mt=sm(.58,1.02,r)*(60+ridge*70);
const base=3+hills+mt,w=Math.exp(-Math.pow(x-riverX(z),2)/121)*(1-sm(.6,.78,r));
return mix(base,-1.2,w)}
SITES.forEach(s=>s.y=rawH(s.x,s.z)+s.l);
export function H(x,z){let h=rawH(x,z);for(const s of SITES){const d=Math.hypot(x-s.x,z-s.z),b=1-sm(s.r*.75,s.r*1.7,d);if(b>0)h=mix(h,s.y,b)}return h}
export function slope(x,z){const e=.6;return Math.hypot(H(x+e,z)-H(x-e,z),H(x,z+e)-H(x,z-e))/(2*e)}
const PATH=LINKS.map(([a,b,o])=>{const A=SITES[a],B=SITES[b],dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz),
cx=(A.x+B.x)/2-dz/L*o*3,cz=(A.z+B.z)/2+dx/L*o*3,p=[];
for(let i=0;i<=18;i++){const t=i/18;p.push([(1-t)*(1-t)*A.x+2*t*(1-t)*cx+t*t*B.x,(1-t)*(1-t)*A.z+2*t*(1-t)*cz+t*t*B.z])}return p});
export function pathD(x,z){let m=1e9;for(const p of PATH)for(let i=0;i<p.length-1;i++){const[a,b]=p[i],[c,d]=p[i+1],vx=c-a,vz=d-b,
t=clamp(((x-a)*vx+(z-b)*vz)/(vx*vx+vz*vz),0,1),dd=Math.hypot(x-a-vx*t,z-b-vz*t);if(dd<m)m=dd}return m}
export function siteD(x,z){let m=1e9;for(const s of SITES)m=Math.min(m,Math.hypot(x-s.x,z-s.z)-s.r);return m}
