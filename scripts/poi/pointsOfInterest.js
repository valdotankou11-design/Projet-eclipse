// Points d’intérêt (sans bâtiment) : clairière enchantée, belvédère, grottes, vallon caché, doigt de pierre, halte, arche rocheuse, vestiges.
import * as THREE from 'three';
import {SITES,H,slope,riverX,CLEARINGS} from '../world/worldData.js';
import {PATHS} from '../paths/network.js';
import {MODELS as M,P,m,G,ico,cyl} from '../environment/models.js';
import {rnd,spawn,MAT,GLOW} from '../environment/scatter.js';
const POIS=[],nodes={},box=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
const flat=(x,z,r)=>{const c=H(x,z);let t=0;for(let i=0;i<8;i++)t=Math.max(t,Math.abs(H(x+Math.cos(i*.785)*r,z+Math.sin(i*.785)*r)-c));return t};
const far=(x,z,d)=>SITES.every(s=>Math.hypot(x-s.x,z-s.z)>s.r+d)&&Math.abs(x-riverX(z))>d;
const near=p=>SITES.reduce((b,s)=>Math.hypot(s.x-p.x,s.z-p.z)<Math.hypot(b.x-p.x,b.z-p.z)?s:b,SITES[0]);
function spot(cx,cz,R,test){let best=null;for(let i=0;i<500;i++){const a=rnd()*6.283,d=Math.sqrt(rnd())*R,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d,sc=test(x,z,H(x,z));if(sc!==false&&(!best||sc>best.sc))best={x,z,sc}}return best}
const find=f=>{for(const t of[1.2,2.5,5]){const r=f(t);if(r)return r}return null};
const clearing=(x,z,r)=>CLEARINGS.push({x,z,r});
const down=(x,z)=>{const gx=H(x+2,z)-H(x-2,z),gz=H(x,z+2)-H(x,z-2),l=Math.hypot(gx,gz)||1;return[-gx/l,-gz/l]};
function cave(cx,cz,R){const p=spot(cx,cz,R,(x,z,h)=>{const[dx,dz]=down(x,z),sl=slope(x,z),fx=x+dx*7,fz=z+dz*7;return h>12&&h<55&&sl>.28&&sl<.6&&slope(fx,fz)<.35&&H(fx,fz)<h-1&&far(fx,fz,10)?sl:false});
 if(!p)return null;const[dx,dz]=down(p.x,p.z);POIS.push({t:'cave',x:p.x,z:p.z,dx,dz});clearing(p.x+dx*7,p.z+dz*7,6);return{x:p.x+dx*7,z:p.z+dz*7}}
// Phase 1 : choix des lieux (avant le réseau, qui les relie)
export function planPOIs1(){
 let p=find(t=>spot(45,-100,45,(x,z,h)=>h>3&&h<16&&far(x,z,25)&&flat(x,z,12)<t?-flat(x,z,12):false));
 if(p){POIS.push({t:'glade',x:p.x,z:p.z});clearing(p.x,p.z,13);nodes.glade={x:p.x,z:p.z,r:13}}
 p=find(t=>spot(130,70,45,(x,z,h)=>h>12&&h<32&&flat(x,z,5)<t&&far(x,z,12)?h:false));
 if(p){POIS.push({t:'view',x:p.x,z:p.z});clearing(p.x,p.z,6);nodes.view={x:p.x,z:p.z,r:9}}
 let c=cave(150,-20,45);if(c)nodes.caveA=c;c=cave(-165,25,45);if(c)nodes.caveB=c;
 p=find(t=>spot(-115,-20,40,(x,z,h)=>h>3&&h<18&&far(x,z,20)&&flat(x,z,8)<t?-flat(x,z,8):false));
 if(p){POIS.push({t:'vale',x:p.x,z:p.z});clearing(p.x,p.z,9);nodes.vale={x:p.x,z:p.z,r:10}}
 p=find(t=>spot(115,-35,30,(x,z,h)=>h>3&&h<14&&far(x,z,18)&&flat(x,z,4)<t?-flat(x,z,4):false));
 if(p){POIS.push({t:'finger',x:p.x,z:p.z});clearing(p.x,p.z,6)}
 return{nodes}}
// Phase 2 : lieux placés le long des chemins existants
export function planPOIs2(){
 const at=(path,f,off)=>{if(!path)return null;const i=Math.floor(path.pts.length*f),a=path.pts[i-1],b=path.pts[i+1],c=path.pts[i],tx=b.x-a.x,tz=b.z-a.z,l=Math.hypot(tx,tz)||1;
  return{x:c.x+(-tz/l)*off,z:c.z+(tx/l)*off,yaw:Math.atan2(tx,tz),y:c.y}};
 const main=PATHS.find(q=>q.cls==='main'&&q.a===SITES[1]&&q.b===SITES[3]);
 for(const off of[7,-7,9,-9]){const r=at(main,.45,off);if(r&&r.y>.8&&flat(r.x,r.z,4)<1.5){POIS.push({t:'rest',...r,off});clearing(r.x,r.z,6);break}}
 const sec=at(PATHS.find(q=>q.cls==='secret'),.55,0);if(sec&&sec.y>.5){POIS.push({t:'gate',...sec});clearing(sec.x,sec.z,3.5)}
 const old=at(PATHS.find(q=>q.cls==='ancient'),.5,4);if(old){POIS.push({t:'relics',...old});clearing(old.x,old.z,6)}}
// Modèles propres aux points d’intérêt
const MENHIR=m(P(box(.5,2.2,.4),0x857f75,[0,1.1,0],[1,1,1],G,0xa7a296),P(ico(.32),0x5c8c3e,[.05,2.2,0],[1.3,.4,1])),
 ARCH=m(P(ico(1.2),0x7b7770,[-2.2,1.6,0],[.8,1.6,.8],G,0xa29c92),P(ico(1.2),0x7b7770,[2.2,1.6,0],[.8,1.6,.8],G,0xa29c92),P(ico(1.2),0x85807a,[0,3.5,0],[2.7,.5,.8],G,0xa8a298)),
 COLUMN=P(cyl(.55,.6,3.4,8),0x8d887e,[0,.55,0],[1,1,1],[0,0,Math.PI/2],0xa09b8e),BLOCK=P(box(1.2,.7,.9),0x8d887e,G,[1,1,1],G,0xa09b8e),
 MOUTH=P(new THREE.SphereGeometry(1,10,8,0,Math.PI*2,0,Math.PI/2),0x07080f,G,[1.5,1.4,.9]),ASH=P(cyl(.9,.9,.04,10),0x2d2a28);
export function buildPOIs(scene){const B=new Map();
 const add=(g,x,z,o={})=>{if(!B.has(g))B.set(g,{items:[],mat:o.mat||MAT});const s=o.s||1;B.get(g).items.push({x,z,y:(o.y??H(x,z))-(o.sink??.05)*s,s,c:rnd(),r:rnd(),ry:o.ry,rx:o.rx||0,rz:o.rz||0})};
 const ring=(n,r,x,z,f)=>{for(let i=0;i<n;i++){const a=i/n*6.283+rnd()*.2;f(x+Math.cos(a)*r,z+Math.sin(a)*r,a)}};
 const scat=(n,R,x,z,f)=>{for(let i=0;i<n;i++){const a=rnd()*6.283,d=Math.sqrt(rnd())*R;f(x+Math.cos(a)*d,z+Math.sin(a)*d)}};
 for(const p of POIS){const{x,z}=p;
  if(p.t==='glade'){ring(7,7.2,x,z,(px,pz,a)=>add(MENHIR,px,pz,{s:1+rnd()*.4,ry:a,rx:(rnd()-.5)*.12}));add(M.slab,x,z,{s:1.7});
   scat(34,10.5,x,z,(px,pz)=>add(M.glowPlant,px,pz,{s:.8+rnd()*.7,mat:GLOW}));scat(50,10,x,z,(px,pz)=>add(M.flowers[2+(rnd()<.5?1:0)],px,pz,{s:.8+rnd()*.5}));
   ring(10,6.8,x,z,(px,pz)=>add(M.mushGlow,px,pz,{s:.9+rnd()*.5,mat:GLOW}))}
  else if(p.t==='view'){add(M.slab,x,z,{s:2.4});ring(4,3.8,x,z,(px,pz)=>add(M.boulder,px,pz,{s:1+rnd()*.8,sink:.25}));add(M.pebble,x+1.4,z+.6,{s:3});add(M.pebble,x-1.2,z-.9,{s:2.4});add(M.pineYoung,x+4,z-3,{s:1});add(M.pineYoung,x-4.5,z+2,{s:.8})}
  else if(p.t==='cave'){const{dx,dz}=p,px=-dz,pz=dx;add(MOUTH,x+dx*.3,z+dz*.3,{s:1.8,ry:Math.atan2(dx,dz),mat:GLOW,sink:.2});
   for(const s of[-1,1])add(M.boulder,x+px*s*2.9+dx*.6,z+pz*s*2.9+dz*.6,{s:1.6+rnd()*.4,sink:.25});
   add(M.slab,x,z,{s:1.4,y:H(x,z)+2.2,ry:Math.atan2(dx,dz)});add(M.spire,x-dx*2.6+px*1.6,z-dz*2.6+pz*1.6,{s:1.4});add(M.spire,x-dx*2.6-px*1.6,z-dz*2.6-pz*1.6,{s:1.1})}
  else if(p.t==='vale'){add(M.spire,x,z,{s:1.5});add(M.slab,x+2.2,z+1,{s:1.2});scat(22,8,x,z,(px,pz)=>add(M.glowPlant,px,pz,{s:.8+rnd()*.7,mat:GLOW}));
   scat(10,7,x,z,(px,pz)=>add(M.mushGlow,px,pz,{s:.9+rnd()*.5,mat:GLOW}));scat(30,8,x,z,(px,pz)=>add(M.flowers[3],px,pz,{s:.8+rnd()*.5}));
   const h=near(p),gap=Math.atan2(h.z-z,h.x-x);ring(16,11.3,x,z,(px,pz,a)=>{if(Math.abs(Math.atan2(Math.sin(a-gap),Math.cos(a-gap)))>.3)add(M.bush,px,pz,{s:1.5+rnd()*.7})})}
  else if(p.t==='finger'){add(M.spire,x,z,{s:3.4});add(M.slab,x,z,{s:2});ring(5,4,x,z,(px,pz)=>add(M.spire,px,pz,{s:1.2+rnd()*.8}));ring(4,6,x,z,(px,pz)=>add(M.boulder,px,pz,{s:1+rnd()*.8,sink:.25}))}
  else if(p.t==='rest'){const px=Math.cos(p.yaw),pz=-Math.sin(p.yaw);add(ASH,x,z,{sink:0});ring(9,1.1,x,z,(qx,qz)=>add(M.pebble,qx,qz,{s:1.3}));
   for(const s of[-1,1])add(M.log,x+px*s*2.2,z+pz*s*2.2,{ry:p.yaw-Math.PI/2,s:.8});add(M.boulder,x-Math.sin(p.yaw)*2.6,z-Math.cos(p.yaw)*2.6,{s:.9,sink:.2});add(M.mossy,x+Math.sin(p.yaw)*3,z+Math.cos(p.yaw)*3,{s:.7})}
  else if(p.t==='gate'){add(ARCH,x,z,{ry:p.yaw,s:1.1,sink:.2});add(M.mossy,x+Math.cos(p.yaw)*4.2,z-Math.sin(p.yaw)*4.2,{s:1.1});add(M.boulder,x-Math.cos(p.yaw)*4.5,z+Math.sin(p.yaw)*4.5,{s:1.2,sink:.25})}
  else if(p.t==='relics'){ring(5,4.5,x,z,(px,pz,a)=>add(MENHIR,px,pz,{s:.9+rnd()*.3,ry:a,rx:(rnd()-.5)*.25,sink:.15}));add(COLUMN,x,z,{ry:rnd()*6,sink:.2});
   scat(7,5.5,x,z,(px,pz)=>add(BLOCK,px,pz,{s:.8+rnd()*.5,ry:rnd()*6,rx:(rnd()-.5)*.3,rz:(rnd()-.5)*.3,sink:.25}));add(M.mossy,x+2,z-2,{s:.8})}}
 for(const[g,{items,mat}]of B)spawn(scene,g,items,{mat,fn:(t,d)=>d.rotation.set(t.rx,t.ry??t.c*6.283,t.rz)});
 return POIS}
export{POIS};
