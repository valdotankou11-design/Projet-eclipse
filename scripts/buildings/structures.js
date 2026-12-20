// Implantation des structures : village, camps, abris, ruines, forteresse, sanctuaire, château, monolithe.
// planStructures() choisit les emplacements (avant le terrain : rues, clairières) ; buildStructures() crée les modèles.
import {SITES,H,CLEARINGS} from '../world/worldData.js';
import {PATHS,addStreet} from '../paths/network.js';
import {POIS} from '../poi/pointsOfInterest.js';
import {rnd,spawn} from '../environment/scatter.js';
import {MODELS as M} from '../environment/models.js';
import * as K from './kit.js';
import {boxOf,overlaps,FLAT} from '../tools/audit.js';
export const COLLIDERS=[],LAYOUT=[],TREES=[],STATS={}; // COLLIDERS : boîtes orientées simples pour les futures collisions
const PI=Math.PI,loc=(x,z,ry,lx,lz)=>[x+Math.cos(ry)*lx+Math.sin(ry)*lz,z-Math.sin(ry)*lx+Math.cos(ry)*lz],toward=(x,z,tx,tz)=>Math.atan2(tx-x,tz-z);
const clear=(x,z,r)=>CLEARINGS.push({x,z,r});
function foot(x,z,ry,hw,hd,tol=1.6){let t=-1e9,b=1e9;for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]]){const[px,pz]=loc(x,z,ry,sx*hw,sz*hd),h=H(px,pz);t=Math.max(t,h);b=Math.min(b,h)}return{t,b,ok:t-b<tol&&b>.6}}
export const BOXES=[],CLASH=[];
const BLD=new Set(['house','tent','leanTo','hutRuin','ruinCourt','relayHall','observatory','castle','outpost','sanctuary','sanctuaryExtras','monolith','teleporter','watchTower','portal','dungeonAncient','cave','eventGate','festivalPillar','well','stall','portico']);
// refuse tout élément dont l'emprise réelle (boîte orientée issue du modèle 3D) touche un autre ; 3 m minimum entre deux bâtiments
function clash(b,grp){for(const o of BOXES){if(grp&&o.grp===grp)continue;const m=BLD.has(b.it.k)&&BLD.has(o.b.it.k)?1.5:.1;if(overlaps(b,o.b,m)>.02)return o.b.it}return null}
export function free(x,z,ry,hw,hd,m=1.2){const b={cx:x,cz:z,hx:hw,hz:hd,ry,y0:-1e9,y1:1e9};return BOXES.every(o=>overlaps(b,o.b,m)<=.02)}
function add(cl,k,a,x,z,ry,hw=0,hd=0,o={}){const f=hw?foot(x,z,ry,hw,hd,o.tol):{t:H(x,z)+.03,b:0,ok:true};if(!f.ok&&!o.force)return false;
 const it={cl,k,a,x,z,ry,y:f.t-.05,s:o.s||1,fn:o.fn,grp:o.grp};it.piece=(it.fn||K[k])(...a);
 if(!FLAT.has(k)){const b=boxOf(it,K),c=clash(b,o.grp);if(c){if(!o.force)return false;CLASH.push(k+'@'+x.toFixed(0)+','+z.toFixed(0)+' / '+c.k)}BOXES.push({b,grp:o.grp})}
 LAYOUT.push(it);if(hw&&o.col!==false)COLLIDERS.push({k,x,z,hw,hd,ry,h:o.h||4});return true}
// cherche autour de (cx,cz) un emplacement plat pour une emprise hw x hd
function seek(cx,cz,rs,hw,hd,ryf){for(const r of rs)for(let k=0;k<8;k++){const a=k*PI/4+rnd()*.3,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,ry=ryf(x,z,a);if(foot(x,z,ry,hw,hd).ok&&free(x,z,ry,hw,hd,1.2))return{x,z,ry}}return null}
function approach(s){for(const p of PATHS){if(p.cls==='street')continue;if(p.a===s)return p.pts[0];if(p.b===s)return p.pts[p.pts.length-1]}return null}
const segD=(x,z,c)=>{let m=1e9;for(let i=0;i<c.length-1;i++){const[a,b]=c[i],[e,f]=c[i+1],vx=e-a,vz=f-b,t=Math.max(0,Math.min(1,((x-a)*vx+(z-b)*vz)/(vx*vx+vz*vz||1)));m=Math.min(m,Math.hypot(x-a-vx*t,z-b-vz*t))}return m};
const near=p=>SITES.filter(s=>!s.hidden).reduce((b,s)=>Math.hypot(s.x-p.x,s.z-p.z)<Math.hypot(b.x-p.x,b.z-p.z)?s:b,SITES[0]);
// ---- Village : chaleureux, bois/pierre/colombages, place pavée, rues, lanternes ----
const SPEC=[{style:'tudor',w:8,d:6,floors:2,roof:0,porch:1},{style:'stone',w:7,d:6,roof:1,rt:'hip'},{style:'wood',w:7.5,d:5.5,roof:4,rt:'thatch',annex:1},{style:'tudor',w:9,d:6.5,floors:2,roof:2},
 {style:'wood',w:6,d:5,roof:0,porch:1},{style:'stone',w:8,d:6.5,floors:2,roof:1,annex:1},{style:'wood',w:8.5,d:6,roof:2,rt:'thatch'},{style:'tudor',w:7,d:5.5,roof:3,rt:'hip'},
 {style:'stone',w:6,d:5.5,floors:2,roof:3,rt:'hip'},{style:'wood',w:7,d:5.5,roof:4,rt:'thatch',porch:1},{style:'tudor',w:7.5,d:6,roof:1,porch:1}];
const INN={style:'tudor',w:13,d:8,floors:2,roof:0,inn:1,balcony:1,porch:1};
function village(){const V=SITES[1],cx=V.x,cz=V.z,PR=7,cl='village',roads=[],placed=[];
 LAYOUT.push({cl,k:'plaza',a:[PR],x:cx,z:cz,ry:0,y:V.y+.02,s:1});
 for(const p of PATHS){if(p.cls==='street')continue;const e=p.a===V?p.pts[0]:p.b===V?p.pts[p.pts.length-1]:null;if(!e)continue;
  const a=Math.atan2(e.z-cz,e.x-cx),c=[[cx+Math.cos(a)*PR,cz+Math.sin(a)*PR],[(cx+e.x)/2+(rnd()-.5)*3,(cz+e.z)/2+(rnd()-.5)*3],[e.x,e.z]];addStreet(c,3.4);roads.push(c);roads.push(p.pts.filter(q=>Math.hypot(q.x-cx,q.z-cz)<34).map(q=>[q.x,q.z]))}
 for(let i=0;i<14;i++){const sp=i===0?INN:SPEC[(i-1)%SPEC.length],rad=Math.max(sp.w,sp.d)/2+1.3;
  for(let t=0;t<80;t++){const a=rnd()*PI*2,r=i===0?18+rnd()*3:14+rnd()*13,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,ry=toward(x,z,cx,cz)+(rnd()-.5)*.25;
   if(placed.some(q=>Math.hypot(q.x-x,q.z-z)<q.rad+rad)){STATS.chevauche=(STATS.chevauche||0)+1;continue}
   if(roads.some(c=>c.length>1&&segD(x,z,c)<rad-.3)){STATS.route=(STATS.route||0)+1;continue}
   if(add(cl,'house',[sp],x,z,ry,sp.w/2+(sp.annex?1.3:0),sp.d/2+(sp.porch?.9:0),{h:6,tol:2.4})){placed.push({x,z,rad,ry,sp});break}else STATS.pente=(STATS.pente||0)+1}}
 placed.forEach((q,i)=>{const{sp}=q,[dx,dz]=loc(q.x,q.z,q.ry,0,sp.d/2+1.7),a=Math.atan2(dz-cz,dx-cx),pe=[cx+Math.cos(a)*PR,cz+Math.sin(a)*PR];
  addStreet([[dx,dz],[(dx+pe[0])/2+(rnd()-.5)*2,(dz+pe[1])/2+(rnd()-.5)*2],pe],1.9);
  const[lx,lz]=loc(q.x,q.z,q.ry,3.2,sp.d/2+2.3);add(cl,'lantern',[],lx,lz,q.ry);
  const[bx,bz]=loc(q.x,q.z,q.ry,-(sp.w/2-.8),sp.d/2+2.8);add(cl,i%2?'barrel':'crate',[],bx,bz,q.ry+i);
  if(i%3===0){for(let x=-(sp.w/2+1.5);x<=sp.w/2+1.6;x+=3){if(Math.abs(x)<2.6)continue;const[fx,fz]=loc(q.x,q.z,q.ry,x,sp.d/2+3.6);add(cl,'fence',[],fx,fz,q.ry)}
   for(const s of[-1,1]){const[fx,fz]=loc(q.x,q.z,q.ry,s*(sp.w/2+1.6),sp.d/2+2.1);add(cl,'fence',[],fx,fz,q.ry+PI/2)}}
  if(i%4===1){const[hx,hz]=loc(q.x,q.z,q.ry,sp.w/2+(sp.annex?5:3),-1);add(cl,'hay',[],hx,hz,i)}});
 add(cl,'well',[],cx,cz,0,1.6,1.6,{h:3.5});
 for(let k=0;k<4;k++){const a=k*PI/2+.4,x=cx+Math.cos(a)*4.6,z=cz+Math.sin(a)*4.6;add(cl,'bench',[],x,z,toward(x,z,cx,cz))}
 for(let k=0;k<6;k++){const a=k/6*PI*2+.2,x=cx+Math.cos(a)*6.4,z=cz+Math.sin(a)*6.4;add(cl,'lantern',[],x,z,a)}
 [[1.0,0xb44a3a],[3.2,0x3a7a8a],[5.3,0xd49a4a]].forEach(([a0,c])=>{for(let k=0;k<12;k++){const a=a0+k*.5,x=cx+Math.cos(a)*9.4,z=cz+Math.sin(a)*9.4;
  if(roads.every(r=>segD(x,z,r)>3.2)&&placed.every(q=>Math.hypot(q.x-x,q.z-z)>q.rad+1.6)&&LAYOUT.every(l=>l.k!=='stall'||Math.hypot(l.x-x,l.z-z)>4)){add(cl,'stall',[c],x,z,toward(x,z,cx,cz),1.5,.8,{h:3});break}}});
 for(let k=0;k<3;k++){const a=k*2.1+.9,x=cx+Math.cos(a)*(PR+1.8),z=cz+Math.sin(a)*(PR+1.8);if(roads.every(r=>segD(x,z,r)>3))TREES.push({x,z,y:H(x,z)-.05,s:.7+rnd()*.3,c:rnd(),r:rnd()})}}
// ---- Camp de voyageurs : simple et fonctionnel ----
function camp(){const s=SITES[2],cl='camp',pal=[[0x3a7a8a,0x6fb0b8],[0x8a4a6a,0xc07a9a],[0xa86a2f,0xd49a4a]],a0=rnd()*PI*2;add(cl,'fireRing',[],s.x,s.z,0);
 for(let k=0;k<3;k++){const a=a0+k*2.2,x=s.x+Math.cos(a)*5.8,z=s.z+Math.sin(a)*5.8;add(cl,'tent',[4.4,3.6,...pal[k]],x,z,-Math.atan2(s.z-z,s.x-x),2.4,1.9,{h:2.5})}
 for(let k=0;k<2;k++){const a=a0+1.1+k*2.9,x=s.x+Math.cos(a)*2.9,z=s.z+Math.sin(a)*2.9;add(cl,'bench',[],x,z,toward(x,z,s.x,s.z))}
 let x=s.x+Math.cos(a0+3.6)*9.3,z=s.z+Math.sin(a0+3.6)*9.3;add(cl,'leanTo',[],x,z,toward(x,z,s.x,s.z),2.6,2,{h:3.3});
 for(let k=0;k<3;k++)add(cl,k?'crate':'barrel',[],x+2.8+k*.9,z-(k%2),k);
 x=s.x+Math.cos(a0+5.2)*8.2;z=s.z+Math.sin(a0+5.2)*8.2;add(cl,'rack',[],x,z,toward(x,z,s.x,s.z));
 add(cl,'banner',[0x3a5a7a,4],s.x+Math.cos(a0+4.4)*10,s.z+Math.sin(a0+4.4)*10,0)}
// ---- Abris, postes et vestiges dans les zones naturelles, reliés aux points d’intérêt ----
function wild(){const cl='wild';
 for(const p of POIS){
  if(p.t==='rest'){const sg=Math.sign(p.off||1),px=sg*Math.cos(p.yaw),pz=-sg*Math.sin(p.yaw),tx=Math.sin(p.yaw),tz=Math.cos(p.yaw);let x=p.x-px*6,z=p.z-pz*6; // le chemin est du côté +p : abris à l’opposé
   
   add(cl,'tent',[4.2,3.4,0x8a4a6a,0xc07a9a],x,z,-Math.atan2(p.z-z,p.x-x),2.3,1.8,{h:2.4});x=p.x+tx*6.4;z=p.z+tz*6.4;add(cl,'leanTo',[],x,z,toward(x,z,p.x,p.z),2.6,2,{h:3.3});clear(p.x,p.z,10)}
  else if(p.t==='view'){const w=seek(p.x,p.z,[6.5,8],1.9,1.9,(x,z)=>toward(x,z,p.x,p.z));if(w){add(cl,'watchTower',[],w.x,w.z,w.ry,1.9,1.9,{h:11});clear(w.x,w.z,8)}}
  else if(p.t==='vale'){const h=near(p),g=Math.atan2(p.z-h.z,p.x-h.x),w=seek(p.x+Math.cos(g)*17,p.z+Math.sin(g)*17,[0,3,6],3.5,3,()=>rnd()*PI*2);if(w){add(cl,'hutRuin',[],w.x,w.z,w.ry,3.5,3,{h:3});clear(w.x,w.z,8)}}
  else if(p.t==='relics'){const w=seek(p.x,p.z,[9,11,14],6,5,()=>p.yaw+PI/2);if(w){add('ruin','ruinCourt',[],w.x,w.z,w.ry,6,5,{h:6});clear(w.x,w.z,10)}}}}
// ---- Repères majeurs ----
function landmarks(){
 const S=SITES,dir=(s,d)=>{const e=approach(s)||{x:S[1].x,z:S[1].z};return Math.atan2(e.x-s.x,e.z-s.z)};
 let s=S[4];add('castle','castle',[],s.x,s.z,dir(s),19,17,{force:1,h:30});
 s=S[8];add('fort','outpost',[],s.x,s.z,dir(s),11,11,{force:1,h:18});
 s=S[9];add('sanct','sanctuary',[],s.x,s.z,dir(s),14.5,14.5,{force:1,h:9,grp:'sanct'});
 s=S[10];add('mono','monolith',[],s.x,s.z,0,4,4,{force:1,h:40});
 s=S[5];{const e=approach(s)||{x:S[1].x,z:S[1].z},a=Math.atan2(e.z-s.z,e.x-s.x),x=s.x+Math.cos(a)*s.r*.62,z=s.z+Math.sin(a)*s.r*.62;const ry=Math.atan2(e.x-s.x,e.z-s.z);for(const[lx,k,args,hw]of[[-3.6,'column',[8.5,false],.8],[3.6,'column',[6,true],1.2],[-7.6,'wallRuin',[5,2.8],2.5],[7.6,'wallRuin',[5,2.8],2.5],[0,'stairs',[4,5],2.5]]){const[px,pz]=loc(x,z,ry,lx,k==='stairs'?1.8:0);add('ruin',k,args,px,pz,ry,hw,hw,{force:1,col:k==='column',grp:'portico'})}}
 s=S[7];add('ruin','portal',[],s.x,s.z,0,3.5,3.5,{force:1,h:3.5})}
export function planStructures(){village();camp();wild();landmarks()}
export function buildStructures(scene){const cl=new Map();
 for(const it of LAYOUT){let c=cl.get(it.cl);if(!c){c=K.cluster();cl.set(it.cl,c)}c.add(it.piece||(it.fn||K[it.k])(...it.a),it.x,it.y,it.z,it.ry,it.s)}
 for(const c of cl.values())c.mesh(scene);
 spawn(scene,M.oakGreen,TREES);return{clusters:cl.size,items:LAYOUT.length}}
export {add,foot,seek,approach,loc,toward,clear,segD};
