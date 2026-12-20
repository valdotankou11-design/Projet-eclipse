// Kit d’architecture PROJECT ECLIPSE : pièces modulaires low-poly, couleurs dans les sommets (aucune texture).
// Repère local d’une pièce : origine au sol, la façade/porte regarde vers +z. Une pièce = {s: solides, g: éléments lumineux}.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {P,G,cyl,cone} from '../environment/models.js';
import {rnd,GLOW} from '../environment/scatter.js';
const PI=Math.PI,box=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
export const BMAT=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide});
const GL=0xf3c97a,IRON=0x3a3d44,GOLD=0xd9b25a,WOOD=0x5a3f28,ST=0x8d887e,ST2=0xa8a298,CY=0x66e0ff;
export const ROOFS=[[0x9a4a36,0xc26a48],[0x4a5a6a,0x6f8294],[0x3f6a4f,0x5f9a72],[0x7a4a8a,0xa070b8],[0xa86a2f,0xd49a4a]];
const THATCH=[0xb89a52,0xd8bd70],pick=a=>a[Math.floor(rnd()*a.length)];
const tri=(a,c1,c2=c1)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();return P(g,c1,G,[1,1,1],G,c2)};
const quad=(a,b,c,d,c1,c2)=>tri([...a,...b,...c,...a,...c,...d],c1,c2);
const B=(c1,x,y,z,w,h,d,c2,rot)=>P(box(w,h,d),c1,[x,y,z],[1,1,1],rot||G,c2);
const Y=(c1,x,y,z,r,h,n=8,c2,r2=r)=>P(cyl(r2,r,h,n),c1,[x,y,z],[1,1,1],G,c2);
const Co=(c1,x,y,z,r,h,n=8,c2,ry=0)=>P(cone(r,h,n),c1,[x,y,z],[1,1,1],[0,ry,0],c2);
const O=(c1,x,y,z,r,sc,c2)=>P(new THREE.IcosahedronGeometry(r,0),c1,[x,y,z],sc||[1,1,1],G,c2);
const piece=()=>({s:[],g:[]});
// ---- assemblage ----
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),Sc=new THREE.Vector3();
export function put(dst,p,x=0,y=0,z=0,ry=0,s=1){M4.compose(V.set(x,y,z),Q.setFromEuler(E.set(0,ry,0)),Sc.set(s,s,s));
 for(const g of p.s)dst.s.push(g.clone().applyMatrix4(M4));for(const g of p.g||[])dst.g.push(g.clone().applyMatrix4(M4));return dst}
export function cluster(){const c=piece();c.add=(p,x,y,z,ry,s)=>put(c,p,x,y,z,ry,s);
 c.mesh=scene=>{if(c.s.length){const m=new THREE.Mesh(mergeGeometries(c.s),BMAT);m.castShadow=m.receiveShadow=true;scene.add(m)}if(c.g.length)scene.add(new THREE.Mesh(mergeGeometries(c.g),GLOW))};return c}
// ---- toitures ----
function gable(w,d,y,rh,c1,c2,wall,o=.35){const x0=-w/2-o,x1=w/2+o,zf=d/2+o,y1=y+rh;
 return[quad([x0,y,zf],[x1,y,zf],[x1,y1,0],[x0,y1,0],c1,c2),quad([x1,y,-zf],[x0,y,-zf],[x0,y1,0],[x1,y1,0],c1,c2),
  tri([-w/2,y,-d/2,-w/2,y,d/2,-w/2,y1-.05,0],wall),tri([w/2,y,d/2,w/2,y,-d/2,w/2,y1-.05,0],wall),
  B(WOOD,0,y1,0,w+o*2+.1,.16,.16),B(WOOD,0,y+.02,zf,w+o*2,.14,.1),B(WOOD,0,y+.02,-zf,w+o*2,.14,.1)]}
const hip=(w,d,y,rh,c1,c2,o=.35)=>P(cone(1,rh,4),c1,[0,y+rh/2,0],[(w/2+o)/.707,1,(d/2+o)/.707],[0,PI/4,0],c2);
// ---- maisons ----
function walls(S,style,w,d,h,y){
 if(style==='wood'){S.push(B(0x6b4d30,0,y+h/2,0,w,h,d));for(let t=.3,j=0;t<h;t+=.6,j++)S.push(B(j%2?0x8a6845:0x7a5a3a,0,y+t,0,w+.14,.32,d+.14))}
 else if(style==='stone'){S.push(B(0x77726c,0,y+h/2,0,w,h,d));for(let t=.35,j=0;t<h;t+=.7,j++)S.push(B(j%2?ST:0x7d7872,0,y+t,0,w+.1+(j%2)*.1,.36,d+.1+(j%2)*.1))}
 else{S.push(B(0xe0d4b8,0,y+h/2,0,w,h,d,0xece2c8));
  for(const a of[-1,1])for(const b of[-1,1])S.push(B(0x4a3524,a*w/2,y+h/2,b*d/2,.28,h,.28));
  S.push(B(0x4a3524,0,y+h*.55,0,w+.1,.2,d+.1));for(const s of[-1,1])S.push(B(0x4a3524,s*w*.22,y+h*.5,d/2+.04,.16,h*.62,.1,undefined,[0,0,s*.7]))}}
const win=(S,L,x,y,z,ax,sg)=>{S.push(B(0x3a2a1c,x,y,z,ax?.12:1,1.25,ax?1:.12),B(0x4a3524,x,y-.68,z,ax?.3:1.2,.1,ax?1.2:.3));
 L.push(B(GL,x+(ax?sg*.05:0),y,z+(ax?0:sg*.05),ax?.12:.7,.95,ax?.7:.12))};
export function house(o){const{w,d,style,roof=0,floors=1,rt='gable'}=o,S=[],L=[],sh=pick([0x3f6a4f,0x9a4a36,0x3a5a7a,0x7a4a8a]);let y=0,W=w,D=d;
 S.push(B(0x6f6a64,0,-1.1,0,w+.3,3,d+.3)); // fondation enterrée : pas de vide sur terrain en pente
 for(let i=0;i<floors;i++){const h=i?2.7:3.1;if(i&&style==='tudor'){W+=.6;D+=.6;for(let k=-1;k<=1;k++)S.push(B(0x4a3524,k*w*.4,y-.12,0,.25,.3,D))}
  walls(S,style,W,D,h,y);const nx=Math.max(1,Math.floor(W/3.3));
  for(let k=0;k<nx;k++){const x=(k-(nx-1)/2)*3.3;if(!i&&Math.abs(x)<1.6)continue;win(S,L,x,y+h*.58,D/2+.03,0,1);S.push(B(sh,x-.68,y+h*.58,D/2+.05,.3,1.2,.06),B(sh,x+.68,y+h*.58,D/2+.05,.3,1.2,.06))}
  win(S,L,0,y+h*.58,-D/2-.03,0,-1);for(const s of[-1,1])win(S,L,s*(W/2+.03),y+h*.58,0,1,s);y+=h}
 S.push(B(0x2f2218,0,1.15,D/2+.04,1.7,2.3,.12),B(0x5a3a22,0,1.1,D/2+.1,1.3,2.15,.1),B(GOLD,.45,1.1,D/2+.17,.12,.12,.06),B(ST,0,.12,D/2+.5,2.2,.24,.9),B(IRON,1.3,2.15,D/2+.2,.45,.06,.06));
 L.push(B(0xffd98a,1.5,1.95,D/2+.2,.22,.3,.22));
 const rh=Math.min(3.4,D*.5),rc=rt==='thatch'?THATCH:ROOFS[roof%5],wc=style==='stone'?0x7d7872:style==='wood'?0x7a5a3a:0xe8dec4;
 if(rt==='hip')S.push(hip(W,D,y,rh*.9,rc[0],rc[1]));else S.push(...gable(W,D,y,rh,rc[0],rc[1],wc,rt==='thatch'?.55:.35));
 S.push(B(ST,W*.28,y+(rh+2)/2-.2,-D*.15,.95,rh+2,.95,0x9a948a),B(0x5a5650,W*.28,y+rh+1.7,-D*.15,1.2,.2,1.2));
 if(o.porch)S.push(Y(WOOD,-1.2,1.2,D/2+1.3,.1,2.4,6),Y(WOOD,1.2,1.2,D/2+1.3,.1,2.4,6),B(rc[0],0,2.5,D/2+.9,3,.12,2,rc[1],[.2,0,0]));
 if(o.balcony&&floors>1){const z=D/2+.9;S.push(B(WOOD,0,3.15,z,3.6,.15,1.7),B(WOOD,0,3.8,z+.8,3.6,.1,.1),B(WOOD,-1.75,3.5,z,.1,.7,1.7),B(WOOD,1.75,3.5,z,.1,.7,1.7));
  for(const x of[-1.6,0,1.6])S.push(B(WOOD,x,3.5,z+.8,.1,.7,.1));L.push(B(0xffb86b,0,3.4,D/2+.2,.3,.4,.2))}
 if(o.inn)S.push(B(IRON,-W/2+.9,3.1,D/2+.5,.1,.1,.9),B(0x9a6a2a,-W/2+.9,2.6,D/2+.9,1,.65,.08),B(GOLD,-W/2+.9,2.6,D/2+.96,.5,.3,.04));
 let ww=W;if(o.annex){const aw=2.6,ad=D*.6,z=-D*.2;S.push(B(0x7a5a3a,W/2+aw/2,1.2,z,aw,2.4,ad,0x8a6845),quad([W/2,2.9,z-ad/2-.3],[W/2,2.9,z+ad/2+.3],[W/2+aw+.3,2.3,z+ad/2+.3],[W/2+aw+.3,2.3,z-ad/2-.3],rc[0],rc[1]));ww+=aw}
 S.push(O(0xe58fb0,-1.5,.3,D/2+1,.25),O(0xe8d36a,1.6,.3,D/2+1.1,.22),B(WOOD,-1.5,.12,D/2+1,.5,.24,.5),B(WOOD,1.6,.12,D/2+1.1,.5,.24,.5));
 return{s:S,g:L,w:ww,d:D+(o.porch?1.8:0),h:y+rh}}
// ---- tours et remparts ----
function courses(S,w,h,d,c){for(let t=1;t<h;t+=1.2)S.push(B(c,0,t,0,w+.14,.28,d+.14))}
function merlons(S,w,d,y,c=ST){for(let x=-w/2+.5;x<=w/2-.4;x+=1.6)for(const s of[-1,1])S.push(B(c,x,y+.45,s*(d/2-.2),.9,.9,.5));for(let z=-d/2+1.3;z<=d/2-1.2;z+=1.6)for(const s of[-1,1])S.push(B(c,s*(w/2-.2),y+.45,z,.5,.9,.9))}
const wall=(len,h,t)=>{const S=[B(ST,0,h/2,0,len,h,t,ST2),B(0x6f6a64,0,.4,0,len+.3,.8,t+.4),B(0x6f6a64,0,-1.6,0,len+.3,3,t+.4)];courses(S,len,h,t,0x7d7872);
 for(let x=-len/2+.5;x<=len/2-.4;x+=1.7)for(const s of[-1,1])S.push(B(0x9a948a,x,h+.45,s*(t/2-.2),.95,.9,.5));return{s:S,g:[]}};
const tower=(r,h,rc,cap)=>{const S=[Y(0x6f6a64,0,-1.5,0,r+.4,3,12),Y(0x77726c,0,.5,0,r+.4,1,12),Y(ST,0,h/2,0,r,h,12,ST2),Y(0x6b6560,0,h*.6,0,r+.1,.3,12),Y(0x6b6560,0,h-.4,0,r+.25,.5,12)],L=[];
 for(let k=0;k<3;k++){const a=k*2.1+.5;L.push(B(GL,Math.cos(a)*(r+.02),h*.62,Math.sin(a)*(r+.02),.25,1.1,.25))}
 if(cap==='cone'){S.push(Co(rc[0],0,h+r*.9,0,r*1.35,r*1.8,12,rc[1]),B(GOLD,0,h+r*1.9+.5,0,.12,1.2,.12))}else S.push(Y(0x7d7872,0,h+.6,0,r+.3,.6,12));return{s:S,g:L}};
const sqTower=(w,h,c1=ST)=>{const S=[B(0x6f6a64,0,-1.5,0,w+.5,3,w+.5),B(0x6f6a64,0,.5,0,w+.5,1,w+.5),B(c1,0,h/2,0,w,h,w,ST2),B(0x6b6560,0,h,0,w+.5,.5,w+.5)],L=[];courses(S,w,h,w,0x7d7872);merlons(S,w+.5,w+.5,h+.2);
 for(const s of[-1,1]){L.push(B(GL,s*(w/2+.03),h*.65,0,.12,1.2,.3),B(GL,0,h*.65,s*(w/2+.03),.3,1.2,.12))}return{s:S,g:L}};
export const banner=(c,h=3.6)=>({s:[B(IRON,0,h/2+.4,0,.1,h+.8,.1),B(c,.7,h-.3,0,1.3,h*.6,.06,0xd86a5a),B(GOLD,.7,h*.55,.04,.5,.5,.04)],g:[]});
export function stairs(n,w,c1=0x9a948a,c2=0xb4aea2,rise=.32,run=.65){const S=[];for(let k=0;k<n;k++)S.push(B(c1,0,(rise*(n-k)-1.5)/2,k*run,w,rise*(n-k)+1.5,run,c2));return{s:S,g:[]}}
export function castle(){const c=piece(),hx=15,hz=13,wh=8,t=2.2,slate=[0x3a4f78,0x5d78a6];
 put(c,wall(hx*2,wh,t),0,0,-hz);put(c,wall(hz*2,wh,t),-hx,0,0,PI/2);put(c,wall(hz*2,wh,t),hx,0,0,PI/2);
 put(c,wall(hx-3.6,wh,t),-(hx+3.2)/2,0,hz);put(c,wall(hx-3.6,wh,t),(hx+3.2)/2,0,hz);
 for(const a of[-1,1])for(const b of[-1,1])put(c,tower(3.3,13,slate,'cone'),a*hx,0,b*hz);
 for(const s of[-1,1]){put(c,sqTower(4.6,12),s*5.5,0,hz);put(c,banner(0xa83a3a),s*5.5,12.4,hz+2.4)}
 c.s.push(B(ST,0,wh+1.8,hz,6.4,3.6,t+.4,ST2),B(0x16181d,0,3.2,hz+.3,5.6,6.4,.25),B(IRON,0,6.4,hz+.45,5.8,.35,.3),B(IRON,0,2.2,hz+.45,5.8,.25,.3));
 for(const s of[-1,1])c.g.push(B(0xffb86b,s*3.4,3.3,hz+1.3,.3,.5,.3));
 // donjon : corps massif, tourelles d’angle, haute tour centrale — silhouette reconnaissable
 const kz=-5.5,k=piece();k.s.push(B(0x6f6a64,0,-1.4,0,12.8,3,12.8),B(0x6f6a64,0,.6,0,12.8,1.2,12.8),B(ST,0,8,0,12,15,12,ST2));courses(k.s,12,15,12,0x7d7872);merlons(k.s,12.4,12.4,15.2);
 for(const a of[-1,1])for(const b of[-1,1])put(k,tower(1.7,19,slate,'cone'),a*6,0,b*6);
 put(k,tower(3.6,27,[0x2f4268,0x587ab0],'cone'),0,15,0);put(k,banner(0xa83a3a,4.5),0,38.5,0);
 for(const s of[-1,1])for(let y=5;y<14;y+=4.2){k.g.push(B(GL,s*6.03,y,-1.6,.12,1.3,.6),B(GL,s*6.03,y,1.6,.12,1.3,.6),B(GL,-1.6,y,s*6.03,.6,1.3,.12),B(GL,1.6,y,s*6.03,.6,1.3,.12))}
 k.s.push(B(0x2f2218,0,1.7,6.06,2.4,3.4,.2),B(GOLD,0,3.5,6.1,2.8,.2,.2));put(k,stairs(6,4.4),0,0,6.4);put(c,k,0,0,kz);
 return c}
// ---- avant-poste ----
export function outpost(){const c=piece(),dk=0x5f5a58;
 c.s.push(B(0x4a4744,0,-1.4,0,7,3,7),B(0x4a4744,0,.6,0,7,1.2,7),B(dk,0,6.5,0,6,12,6,0x77726c));courses(c.s,6,12,6,0x4a4744);
 c.s.push(B(0x4a3524,0,12.9,0,7.4,.5,7.4),B(0x5a3f28,0,14,0,7,1.8,7,0x6b4d30),hip(7,7,14.9,3,0x3a3d44,0x5a5f6b,.4),B(IRON,0,18.4,0,.1,2.4,.1));
 c.s.push(B(0xa83a3a,.8,18.8,0,1.4,.9,.06,0xd86a5a));for(const s of[-1,1])c.g.push(B(GL,s*3.03,8,0,.12,1.2,.3),B(GL,0,8,s*3.03,.3,1.2,.12),B(0xffb86b,s*2,13.9,3.62,.3,.4,.2));
 c.s.push(B(0x2f2218,0,1.6,3.05,1.6,3.2,.14));put(c,stairs(5,3),0,0,3.3);
 const n=34,R=10.5;for(let i=0;i<n;i++){const a=i/n*PI*2;if(Math.abs(Math.atan2(Math.sin(a-PI/2),Math.cos(a-PI/2)))<.28)continue;const hh=3.2+rnd()*.9;
  c.s.push(Y(0x6b4d30,Math.cos(a)*R,hh/2-1.2,Math.sin(a)*R,.28,hh+2.4,6,0x8a6845),Co(0x5a3f28,Math.cos(a)*R,hh+.35,Math.sin(a)*R,.28,.7,6))}
 put(c,house({w:6.5,d:4.2,style:'wood',roof:1,rt:'gable',chimney:true}),-6,0,-2,-PI/2+.3);
 put(c,banner(0x3a5a7a,4),4.8,0,9.2);put(c,banner(0x3a5a7a,4),-4.8,0,9.2);return c}
// ---- camp ----
export function tent(w=4.4,d=3.6,c1=0x3a7a8a,c2=0x6fb0b8){const h=2.5,r=piece();r.s.push(...gable(w,d,0,h,c1,c2,0x1a1c22,.1)); // entrée au bout du faîtage, côté +x
 r.s.push(B(IRON,w/2+.2,h*.45,0,.1,h*.9,.1),B(0x16181d,w/2+.04,h*.4,0,.1,h*.75,d*.5),O(GOLD,0,h+.2,0,.14),B(0xb89a52,w/2+.9,.04,0,1.6,.08,d*.8));
 r.g.push(B(0xffb86b,w/2+.3,.35,-d*.34,.2,.3,.2));return r}
export function leanTo(){const S=[];for(const x of[-2,2])S.push(Y(WOOD,x,1.2,1.4,.1,2.4,6),Y(WOOD,x,1.6,-1.4,.1,3.2,6));
 S.push(quad([-2.4,2.5,1.6],[2.4,2.5,1.6],[2.4,3.3,-1.7],[-2.4,3.3,-1.7],0x6b4d30,0x8a6845),B(0x6b4d30,0,1.5,-1.6,4,3,.15,0x8a6845),B(0x7a6a4a,0,.1,0,3.6,.2,2.6),B(0x8a6845,-1.2,.4,-1,1,.8,.8),O(0xb89a52,1.2,.4,-.9,.5,[1.3,.8,1]));return{s:S,g:[]}}
export function fireRing(){const S=[Y(0x2d2a28,0,.03,0,.95,.06,10)];for(let i=0;i<9;i++){const a=i/9*PI*2;S.push(O(0x7d7872,Math.cos(a)*1.1,.12,Math.sin(a)*1.1,.22,[1,.7,1],0x9a948a))}
 for(let i=0;i<3;i++)S.push(P(cyl(.07,.08,1.2,5),0x2a211b,[0,.14,0],[1,1,1],[0,i*1.05,PI/2]));return{s:S,g:[B(0xc2542a,0,.1,0,.22,.1,.22)]}}
export const crate=()=>({s:[B(0x8a6845,0,.4,0,.8,.8,.8,0x9a7855),B(0x5a3f28,0,.4,0,.86,.12,.86)],g:[]});
export const barrel=()=>({s:[Y(0x7a5a3a,0,.45,0,.42,.9,8,0x8a6845,.36),Y(IRON,0,.2,0,.44,.1,8),Y(IRON,0,.7,0,.43,.1,8)],g:[]});
export const hay=()=>({s:[O(0xc9a24a,0,.7,0,1,[1,.95,1],0xe0bd62),Co(0xc9a24a,0,1.6,0,.7,1,7,0xe0bd62)],g:[]});
export const bench=()=>({s:[B(WOOD,0,.5,0,1.9,.1,.5),B(WOOD,0,.95,-.3,1.9,.45,.08),B(WOOD,-.8,.25,0,.12,.5,.45),B(WOOD,.8,.25,0,.12,.5,.45)],g:[]});
export const rack=()=>({s:[Y(WOOD,-1.2,1.1,0,.07,2.2,5),Y(WOOD,1.2,1.1,0,.07,2.2,5),B(WOOD,0,2.1,0,2.6,.08,.08),B(0xa86a5a,0,1.5,0,2.2,1,.04,0xd49a4a)],g:[]});
export function watchTower(){const S=[],L=[];for(const a of[-1,1])for(const b of[-1,1]){S.push(Y(0x6b4d30,a*1.5,3.75,b*1.5,.18,10.5,6,0x8a6845))}
 for(const y of[2.5,5.5])for(const s of[-1,1]){S.push(B(WOOD,0,y,s*1.5,3,.14,.14),B(WOOD,s*1.5,y,0,.14,.14,3),B(WOOD,0,y+1.4,s*1.5,3.3,.12,.12,undefined,[0,0,s*.75]))}
 S.push(B(0x6b4d30,0,9,0,3.8,.2,3.8,0x8a6845));for(const s of[-1,1])S.push(B(WOOD,0,9.6,s*1.85,3.8,.12,.1),B(WOOD,s*1.85,9.6,0,.1,.12,3.8));
 S.push(hip(3.4,3.4,10.4,1.8,0x5a3f28,0x7a5a3a,.5),B(WOOD,0,.9,0,.6,1.8,.1),B(0xa83a3a,1.2,11,0,1,.7,.05));L.push(B(0xffb86b,0,9.7,1.6,.25,.35,.25));
 for(let k=0;k<9;k++)S.push(B(WOOD,0,.5+k*.95,1.7,.8,.08,.08));S.push(B(WOOD,-.4,5,1.7,.07,9.5,.07),B(WOOD,.4,5,1.7,.07,9.5,.07));return{s:S,g:L}}
// ---- village ----
export const plaza=r=>({s:[Y(0x8d887e,0,.02,0,r+.6,.14,28,0xa39a88),Y(0xa39a88,0,.1,0,r,.12,28,0xb9b09e),Y(0x8d887e,0,.17,0,r*.55,.1,24,0xa39a88),Y(0xb9b09e,0,.22,0,r*.2,.1,16,0xcfc6b2)],g:[]});
export const well=()=>({s:[Y(ST,0,.5,0,1.3,1,10,ST2),Y(0x1b3a5a,0,1.02,0,1,.04,10),Y(WOOD,-1.15,1.6,0,.1,3.2,6),Y(WOOD,1.15,1.6,0,.1,3.2,6),B(WOOD,0,2.6,0,2.4,.1,.1),B(0x6b4d30,0,1.9,0,.5,.5,.5),...gable(2.6,2.2,3.1,1,ROOFS[0][0],ROOFS[0][1],0x7a5a3a,.3)],g:[]});
export function stall(c=0xb44a3a){const S=[B(WOOD,0,.9,0,2.8,.12,1.4),B(WOOD,-1.2,.45,0,.12,.9,1.2),B(WOOD,1.2,.45,0,.12,.9,1.2)];
 for(const a of[-1,1])for(const b of[-1,1])S.push(Y(WOOD,a*1.4,1.3,b*.7,.06,2.6,5));
 for(let k=0;k<6;k++)S.push(quad([-1.7+k*.57,2.3,1],[-1.13+k*.57,2.3,1],[-1.13+k*.57,2.9,-1],[-1.7+k*.57,2.9,-1],k%2?0xe8dcc4:c));
 for(let k=0;k<5;k++)S.push(O([0xd9843a,0x7a9a3a,0xb83a4a,0xe8d36a,0x6a8ac0][k],-1+k*.5,1.05,0,.18));return{s:S,g:[]}}
export function fence(){const S=[];for(const x of[-1.5,1.5])S.push(B(WOOD,x,.55,0,.14,1.1,.14));S.push(B(0x6b4d30,0,.4,0,3,.09,.07),B(0x6b4d30,0,.85,0,3,.09,.07));
 for(let k=0;k<6;k++)S.push(B(0x8a6845,-1.25+k*.5,.5,.06,.09,.9+(k%2)*.1,.05));return{s:S,g:[]}}
export function lantern(){return{s:[Y(IRON,0,1.6,0,.06,3.2,6),B(IRON,.28,3.05,0,.6,.06,.06),Co(IRON,.55,3.2,0,.2,.2,4)],g:[B(0xffd98a,.55,2.88,0,.22,.32,.22)]}}
// ---- ruines et lieux magiques ----
const moss=(S,x,y,z,r=.4)=>{if(rnd()<.5)S.push(O(0x5c8c3e,x,y,z,r,[1.3,.35,1],0x78a650))};
export function column(h=6,broken=false){const S=[B(0xaaa79a,0,-1.5,0,1.4,3,1.4),B(0xb9b6a8,0,.25,0,1.5,.5,1.5,0xd0cdc0),Y(0xc9c6b8,0,.5+h/2,0,.5,h,8,0xe2dfd2),Y(0xb0ad9f,0,.6,0,.62,.3,8)];
 if(broken){S.push(P(cyl(.5,.5,1.4,8),0xc9c6b8,[1.3,.5,.6],[1,1,1],[0,.6,PI/2]),B(0xb9b6a8,-1.1,.3,.8,1,.6,.9));moss(S,0,h+.6,0)}else S.push(B(0xd0cdc0,0,h+.8,0,1.4,.4,1.4),B(GOLD,0,h*.5,0,1.1,.1,1.1,undefined,[0,.78,0]));
 return{s:S,g:broken?[]:[B(CY,0,h*.75,.52,.08,1,.02)]}}
export function wallRuin(len=8,h=3){const S=[B(0xaaa79a,0,-1,0,len,2,.9)];for(let x=-len/2+.6;x<=len/2-.5;x+=1.2){const k=Math.abs(x)/(len/2),hh=Math.max(.5,h*(.35+rnd()*.65)*(1-k*.5));S.push(B(0xaaa79a,x,hh/2,0,1.15,hh,.9,0xc4c1b4));if(rnd()<.4)moss(S,x,hh+.05,0,.5)}
 for(let i=0;i<4;i++)S.push(B(0xaaa79a,(rnd()-.5)*len,.3,1+rnd()*1.2,.9,.6,.8,undefined,[0,rnd()*3,0]));return{s:S,g:[]}}
export function archRuin(span=4.6,h=4.6,broken=true){const S=[],r=span/2;for(const s of[-1,1])S.push(B(0xaaa79a,s*r,h/2,0,1,h,1.1,0xc4c1b4));
 for(let k=0;k<9;k++){if(broken&&k>5)continue;const a=PI*(k+.5)/9;S.push(B(0xc4c1b4,Math.cos(a)*r,h+Math.sin(a)*r*.9,0,.95,.7,1.1,undefined,[0,0,a-PI/2]))}
 moss(S,-r,h+.1,0,.6);if(broken)S.push(B(0xaaa79a,r+1.2,.3,.8,1,.6,.9,undefined,[0,.4,0]),B(0xaaa79a,r*.4,.3,1.3,1.1,.6,.8));return{s:S,g:[B(CY,-r,h*.6,.56,.07,1.3,.02)]}}
export function shrine(){const S=[Y(0xb9b6a8,0,.25,0,4.2,.5,8,0xd0cdc0),Y(0xc9c6b8,0,.65,0,3.6,.3,8,0xe2dfd2)];
 for(let i=0;i<4;i++){const a=i*PI/2+PI/4;S.push(Y(0xc9c6b8,Math.cos(a)*2.4,2.2,Math.sin(a)*2.4,.32,3.6,8,0xe2dfd2));if(i<3)S.push(B(0xd0cdc0,Math.cos(a)*2.4,4.1,Math.sin(a)*2.4,.9,.35,.9))}
 S.push(B(0xaaa79a,0,4.4,0,3.4,.3,2.4,undefined,[0,.4,.18]),B(0xb0ad9f,0,1,0,1.2,1,1.2));moss(S,1,.9,1,.8);
 return{s:S,g:[P(new THREE.OctahedronGeometry(.4,0),CY,[0,2.3,0],[1,1.8,1])]}}
export function hutRuin(){const S=[];for(const[x,z,l,r]of[[0,-2.2,5,0],[-2.5,0,4,PI/2],[2.5,.4,2.2,PI/2]]){const w=wallRuin(l,2.4);put({s:S,g:[]},{s:w.s.map(g=>g),g:[]},x,0,z,r)}
 const rr=new Array(4).fill(0).map((_,i)=>B(0x4a3524,(i-1.5)*.8,1.2+i*.2,-.4,.18,.18,4.2,undefined,[.45,0,.1*i]));S.push(...rr,O(0xb89a52,.5,.25,-1,1.6,[1.5,.3,1.1],0xd8bd70),B(0x6b4d30,-1.5,.3,1.5,1,.6,.8));return{s:S,g:[]}}
export function ruinCourt(){const c=piece();put(c,{s:[B(0x8d887e,0,.1,0,11,.2,9,0xa8a298)],g:[]},0,0,0);put(c,wallRuin(10,3.2),0,.2,-4.4);put(c,wallRuin(8,2.6),-5.4,.2,0,PI/2);
 put(c,archRuin(4.2,4.4,true),2.5,.2,-4.4);put(c,stairs(4,3.6),-1.5,.1,3.4);for(const[x,z,b]of[[-3.5,2,0],[3.8,2.4,1],[4.6,-1,1],[-2,-1.6,1]])put(c,column(b?4.5:6.5,!!b),x,.2,z);return c}
export function portico(){const c=piece();for(const s of[-1,1]){put(c,column(8.5,false),s*3.6,0,0);put(c,wallRuin(5,2.8),s*7.6,0,-.4)}
 c.s.push(B(0xaaa79a,-1.8,9.2,0,3.8,.9,1.5,0xc4c1b4,[0,0,.06]),B(0xaaa79a,3.8,.4,1.6,1.4,.8,1.2,undefined,[0,.5,0]));put(c,stairs(4,5),0,0,1.8);return c}
export function portal(){const c=piece(),R=4.6;for(let i=0;i<6;i++){const a=i/6*PI*2;put(c,{s:[B(0x9a9a92,0,1.6,0,.9,3.2,.7,0xb8b8ae,[.05,0,.04]),O(0x5c8c3e,0,3.2,0,.35,[1.3,.4,1])],g:[B(CY,0,1.9,.36,.07,1.2,.02)]},Math.cos(a)*R,0,Math.sin(a)*R,-a+PI/2)}
 c.g.push(P(new THREE.RingGeometry(2.4,2.8,32).rotateX(-PI/2),CY,[0,.08,0]),P(new THREE.RingGeometry(3.4,3.55,32).rotateX(-PI/2),0x9fe3d0,[0,.08,0]));return c}
export function sanctuary(){const c=piece(),w=0xd8dde8,w2=0xf0f3f8;
 c.s.push(Y(0xa8b4c8,0,-1.6,0,14.2,4,32));for(let k=0;k<3;k++)c.s.push(Y(0xb8c4d8,0,.3+k*.3,0,14-k*1.3,.6,32,w));c.s.push(Y(0xcfd8e6,0,1.2,0,4.2,.6,24,w2),B(0xe8eef6,0,2,0,1.6,1.4,1.6,w2),B(GOLD,0,2.75,0,1.8,.12,1.8));
 for(let i=0;i<8;i++){const a=i/8*PI*2;c.s.push(Y(0xd8dde8,Math.cos(a)*9,4.8,Math.sin(a)*9,.55,7,10,w2),B(GOLD,Math.cos(a)*9,2,Math.sin(a)*9,1.3,.18,1.3),B(0xe8eef6,Math.cos(a)*9,8.5,Math.sin(a)*9,1.5,.45,1.5,w2));
  if(i%3!==2){const b=a+PI/8,len=2*9*Math.sin(PI/8);c.s.push(B(0xe8eef6,Math.cos(b)*9,9.1,Math.sin(b)*9,len,.7,1.2,w2,[0,-b+PI/2,0]))}}
 put(c,stairs(7,5,0xb8c4d8,0xd8dde8),0,0,15.4);for(const s of[-1,1])c.s.push(Y(0xd8dde8,s*3,3.6,17.2,.5,7,8,w2),B(GOLD,s*3,6.5,17.2,1.2,.16,1.2));
 c.g.push(P(new THREE.OctahedronGeometry(1,0),CY,[0,5.6,0],[.9,1.9,.9],G,0xcfffff),P(new THREE.RingGeometry(5.4,5.7,48).rotateX(-PI/2),CY,[0,1.55,0]),P(new THREE.RingGeometry(10.5,10.65,48).rotateX(-PI/2),0x9fd8ff,[0,.95,0]));
 for(let i=0;i<8;i++){const a=i/8*PI*2+.2;c.g.push(B(CY,Math.cos(a)*7,1.55,Math.sin(a)*7,.15,.02,1.1,undefined,[0,-a,0]))}return c}
export function monolith(){const c=piece();c.s.push(B(0x6f6a64,0,-1.5,0,8,3,8),B(0x6f6a64,0,.5,0,8,1,8),B(0x7d7872,0,1.4,0,6.2,.8,6.2),B(ST,0,2.1,0,4.6,.7,4.6,ST2),P(cyl(.7,2.3,36,4),0x5f5a58,[0,20.5,0],[1,1,1],[0,PI/4,0],0x9a948a),P(cone(.7,2.4,4),GOLD,[0,39,0],[1,1,1],[0,PI/4,0],0xf0d48a));
 for(let k=0;k<7;k++){const y=7+k*4.2,r=2.3-1.6*(y-2.5)/36*1,off=.707*(2.3-1.6*((y-2.5)/36))+.05;c.g.push(B(CY,off,y,0,.08,1.4,.5),B(CY,-off,y,0,.08,1.4,.5),B(0x9fd8ff,0,y+1.5,off,.5,.9,.08),B(0x9fd8ff,0,y+1.5,-off,.5,.9,.08))}
 for(let i=0;i<4;i++){const a=i*PI/2+.5;c.s.push(O(0x7d7872,Math.cos(a)*6.5,.9,Math.sin(a)*6.5,1.3,[.7,1.8,.7],0x9a948a))}return c}
export {B,Y,Co,O,quad,tri,courses,merlons,gable,hip,piece,GL,IRON,GOLD,WOOD,ST,ST2,CY};
