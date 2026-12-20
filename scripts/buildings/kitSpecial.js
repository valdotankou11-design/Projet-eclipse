// Pièces des lieux emblématiques : aire événementielle, entrées de donjons, relais, observatoire, extras du sanctuaire.
// Même repère que kit.js : origine au sol, façade vers +z. Les parties lumineuses vont dans g (matériau sans éclairage).
import * as THREE from 'three';
import {P,G,cyl,cone} from '../environment/models.js';
import {put,piece,B,Y,Co,O,quad,tri,courses,gable,hip,stairs,column,banner,bench,wallRuin,GL,IRON,GOLD,WOOD,ST,ST2,CY,ROOFS} from './kit.js';
const PI=Math.PI,Rg=(a,b,c,y=0,n=40)=>P(new THREE.RingGeometry(a,b,n).rotateX(-PI/2),c,[0,y,0]);
export {Rg};
// anneau vertical (plan XY) fait de boîtes : arche magique, anneaux de téléportation
export const boxRing=(R,n,t,c1,c2,oy=0)=>Array.from({length:n},(_,i)=>{const a=i/n*PI*2;return B(c1,Math.cos(a)*R,oy+Math.sin(a)*R,0,2*PI*R/n*1.08,t,t*1.4,c2,[0,0,a+PI/2])});
export const brazier=()=>({s:[Y(IRON,0,.6,0,.25,1.2,6),Y(IRON,0,1.35,0,.6,.35,8,undefined,.35)],g:[Co(0xffa24a,0,1.9,0,.38,.9,6,0xffe08a)]});
// ---- aire événementielle ----
export function eventPlazaFloor(R=18){const c=piece();c.s.push(Y(0x7d7872,0,-.5,0,R+1.6,1.2,48),Y(0xcfc6b2,0,.04,0,R,.16,48,0xe0d8c4),Y(0xb9b09e,0,.12,0,R*.62,.1,48,0xcfc6b2),Y(0xe8dfca,0,.16,0,R*.2,.1,32));
 c.g.push(Rg(R*.62-.12,R*.62+.12,0xb08a3a,.19),Rg(R-.9,R-.7,0xb08a3a,.13),Rg(R*.2+.2,R*.2+.34,0x66c8d8,.23));
 for(let i=0;i<16;i++){const a=i/16*PI*2+PI/16;c.g.push(B(0x7fb8d0,Math.cos(a)*R*.8,.14,Math.sin(a)*R*.8,.14,.03,2.2,undefined,[0,PI/2-a,0]))}return c}
export const slotFrame=(w,d,c=0xb08a3a,y=.14)=>({s:[],g:[B(c,0,y,d/2,w,.03,.14),B(c,0,y,-d/2,w,.03,.14),B(c,w/2,y,0,.14,.03,d),B(c,-w/2,y,0,.14,.03,d)]});
export const slotRing=(r,c=0xb08a3a,y=.14)=>({s:[],g:[Rg(r-.08,r+.08,c,y,32)]});
export function eventGate(span=9,h=11,pw=3.2){const c=piece(),r=span/2,st=0xd8cdb4,st2=0xece2c8,X=r+pw/2;
 for(const s of[-1,1]){c.s.push(B(0x6f6a64,s*X,-1.4,0,pw+.7,3,pw+.7),B(st,s*X,h/2,0,pw,h,pw,st2),B(0xc9bf9f,s*X,h+.3,0,pw+.7,.6,pw+.7),B(GOLD,s*X,h*.45,0,pw+.12,.2,pw+.12),B(GOLD,s*X,h*.8,0,pw+.12,.2,pw+.12));
  for(let i=0;i<3;i++)c.g.push(B(i%2?CY:GOLD,s*X,h*.28+i*1.7,pw/2+.03,.5,1,.05))}
 const n=11;for(let k=0;k<n;k++){const a=PI*(k+.5)/n;c.s.push(B(k%2?st:st2,Math.cos(a)*r,h+Math.sin(a)*r*.95,0,1.3,1.7,pw+.2,undefined,[0,0,a-PI/2]));
  if(k>0&&k<n-1&&k%2===0)c.g.push(B(0xffe9b0,Math.cos(a)*(r-1),h+Math.sin(a)*(r-1)*.95,pw/2+.05,.22,.22,.05))}
 const top=h+r*.95;c.s.push(B(GOLD,0,top+.8,0,1.2,1.5,pw+.3),B(0xc9bf9f,0,top+2.2,0,span+pw*2+1.2,1,pw+1),B(st2,0,top+3.2,0,span*.55,1.2,pw+.4));
 c.g.push(P(cyl(1.4,1.4,.14,20),0xffe08a,[0,top+3.4,pw/2+.28],[1,1,1],[PI/2,0,0],0xfff3c8),P(new THREE.RingGeometry(1.6,1.9,28),CY,[0,top+3.4,pw/2+.3]));
 for(let i=0;i<8;i++){const a=i/8*PI*2;c.g.push(B(GOLD,Math.cos(a)*2.4,top+3.4+Math.sin(a)*2.4,pw/2+.3,.14,.6,.04,undefined,[0,0,a+PI/2]))}
 put(c,banner(0x3a4a8a,5),-X,h-5,pw/2+.5);put(c,banner(0x3a4a8a,5),X,h-5,pw/2+.5);return c}
export function festivalPillar(h=7){const c=piece();c.s.push(B(0x6f6a64,0,-1.4,0,1.9,3,1.9),B(0xb9b09e,0,.35,0,1.7,.7,1.7),Y(0xe6dcc4,0,.7+h/2,0,.55,h,10,0xf4ecd8),Y(GOLD,0,2,0,.62,.2,10),Y(GOLD,0,h-.8,0,.62,.2,10),Y(0xb9b09e,0,h+.9,0,.95,.5,10),Y(IRON,0,h+1.5,0,.8,.5,10,undefined,.45));
 c.g.push(Co(0xffa24a,0,h+2.3,0,.5,1.1,6,0xffe08a),O(0xfff0c0,0,h+2.2,0,.22));return c}
export function garland(len){const c=piece(),n=9,Y0=7.6;for(let i=0;i<=n;i++){const t=i/n;c.g.push(B(i%2?0xffd98a:0xff9a6b,-len/2+t*len,Y0-Math.sin(PI*t)*1.3,0,.2,.2,.2));
 if(i<n)c.s.push(B(0x5a3f28,-len/2+(i+.5)*len/n,Y0-Math.sin(PI*(t+.5/n))*1.3-.05,0,len/n,.05,.05))}return c}
// ---- entrées de donjons ----
// porte à deux vantaux (pivot à la charnière, le vantail s’étend vers -dir*w)
export function doorLeaf(w,h,dir){const c=piece(),x=-dir*w/2;c.s.push(B(0x2a2d33,x,h/2,0,w,h,.4,0x3a3d44));for(const y of[.2,.3,.5,.7,.85])c.s.push(B(IRON,x,h*y,.22,w,.22,.1));
 for(let i=0;i<4;i++)c.s.push(B(GOLD,x,h*.15+i*h*.22,.28,.18,.18,.1));c.g.push(B(0x66c8d8,-dir*w*.92,h*.5,.25,.18,.9,.05));return c}
export function dungeonAncient(){const c=piece(),X=5.6;c.s.push(B(0x4a4744,0,-1.4,0,17,3,6.4),B(0x8d887e,0,.65,-.3,12,1.3,3.6,0xa8a298));
 for(const s of[-1,1]){c.s.push(B(0x8d887e,s*X,8,0,3.4,14,3.4,0xa8a298),B(0x6f6a64,s*X,1.4,0,4.2,1.4,4.2),B(0x6f6a64,s*X,15.2,0,4.2,.9,4.2),B(0x77726c,s*X,8.4,1.72,2.4,10,.12));courses(c.s,3.4,14,3.4,0x7d7872);
  for(let i=0;i<5;i++)c.g.push(B(0x3fa9b9,s*X,3.5+i*2.2,1.82,.5,.9,.05))}
 c.s.push(B(0x77726c,0,16.3,0,15.2,2.4,3.8,0x8d887e),B(0x6f6a64,0,18.1,0,14,1.2,3.4),...gable(13,3.2,18.7,4,0x6f6a64,0x8d887e,0x77726c,.2),B(0x07080f,0,7,-.55,7.8,11.4,.5),B(0x3a3d44,0,12.6,.95,8.4,.5,.6),B(0x3a3d44,-4.1,7,.95,.4,11.4,.6),B(0x3a3d44,4.1,7,.95,.4,11.4,.6));
 for(let i=-3;i<=3;i++)c.g.push(B(0x3fa9b9,i*1.9,16.3,1.95,.5,1,.05));c.g.push(P(cyl(.9,.9,.12,18),GOLD,[0,20.2,1.7],[1,1,1],[PI/2,0,0],0xfff0b0));
 put(c,stairs(5,11,0x77726c,0x9a948a,.26,.7),0,0,1.5);for(const s of[-1,1]){put(c,brazier(),s*8,0,3.6);put(c,column(9,true),s*10.6,0,3.8);put(c,wallRuin(5,3.5),s*11.6,0,-.8,s*.2)}
 for(let i=0;i<14;i++){const l=2+((i*7)%5)*1.3,x=-7+i*1.08;c.s.push(B(0x3f7a3a,x,15.2-l/2,1.95,.14,l,.08,0x5f9a4a))}c.s.push(O(0x5c8c3e,-5.6,15.8,.6,1.1,[1.6,.4,1.2],0x78a650),O(0x5c8c3e,5.2,15.8,-.4,.9,[1.4,.4,1],0x78a650));return c}
export function dungeonCave(){const c=piece(),X=3.5;c.s.push(B(0x3f3d3b,0,-2.6,0,11,5.4,5),B(0x5f5a58,0,.45,0,6.8,.9,3.6,0x77726c));
 for(const s of[-1,1]){c.s.push(B(0x5f5a58,s*X,5,0,2.4,8.2,2.8,0x77726c),B(0x4a4744,s*X,.6,0,3,1.2,3.4),B(0x77726c,s*(X+1.6),3.6,-.5,1.8,6.4,2.2,0x8d887e,[0,0,-s*.06]));
  for(let i=0;i<3;i++)c.g.push(B(0x2f8f9f,s*X,3+i*1.8,1.42,.3,.9,.05));c.g.push(B(0xffb86b,s*2.4,3.2,1.5,.22,.3,.22));c.s.push(B(IRON,s*2.4,3.5,1.4,.08,.08,.4))}
 c.s.push(B(0x4a4744,0,9.5,0,10.2,2,3.2,0x5f5a58),B(0x77726c,0,11,0,6.4,1,2.8),B(0x6f6a64,0,10.2,1.6,2.2,.6,.2),B(0x07080f,0,5,-.5,4.6,8.2,.5));put(c,stairs(3,5.4,0x4a4744,0x6f6a64,.3,.75),0,0,1.8);return c}
export function dungeonMagic(){const c=piece(),pl=0x3a3358;c.s.push(Y(0x2e2a4a,0,-2.5,0,6.4,5.4,10),Y(pl,0,.35,0,6,.7,10,0x4a4478),Y(0x4a4478,0,.8,0,4.8,.3,10,0x6a62a0),...boxRing(3.5,24,.6,0x5a4a8a,0x8a7ac0,4.6));
 c.g.push(P(new THREE.CircleGeometry(3.05,28),0x6a3ac0,[0,4.6,.05],[1,1,1],G,0xc9a0ff),P(new THREE.CircleGeometry(1.5,20),0xb48cff,[0,4.6,.12],[1,1,1],G,0xf0e0ff),Rg(3.9,4.05,0x9a7aff,.83));
 for(let i=0;i<6;i++){const a=i/6*PI*2+.4,k=.6+(i%3)*.35;c.g.push(P(new THREE.OctahedronGeometry(1,0),i%2?0x66e0ff:0xb48cff,[Math.cos(a)*5,.7+k*1.3,Math.sin(a)*5-1],[.45*k,1.3*k,.45*k],[.15*(i-3),0,.2*(3-i)],0xe0ffff))}
 for(const s of[-1,1]){c.s.push(P(cone(.8,7.5,4),0x4a4478,[s*5.4,3.9,.5],[1,1,1],[0,PI/4,0],0x8a7ac0));c.g.push(B(0x9a7aff,s*5.4,2.4,.9,.12,1.4,.05),B(0x66e0ff,s*5.4,4.4,.9,.12,1,.05))}
 for(let i=0;i<3;i++)c.g.push(P(new THREE.OctahedronGeometry(.4,0),0xd8c0ff,[(i-1)*2.2,9+(i%2)*.8,0],[1,1.8,1]));put(c,stairs(2,4.4,0x4a4478,0x6a62a0,.4,.8),0,0,4.8);return c}
export const rock=(r,c1=0x6f6a64,c2=0x9a948a)=>({s:[P(new THREE.IcosahedronGeometry(r,1),c1,[0,r*.15,0],[1.1,.85,1.1],G,c2),O(0x5c8c3e,r*.2,r*.82,0,r*.5,[1.4,.35,1.1],0x78a650)],g:[]});
// ---- relais de voyage : halle ouverte, comptoir, emplacement du futur responsable ----
export function relayHall(){const c=piece(),W=8,D=5.2,rc=ROOFS[2];c.s.push(B(WOOD,0,-1.1,0,W,2.8,D),B(0x8a6845,0,.2,0,W,.4,D,0xa07a50));
 for(const x of[-W/2+.3,0,W/2-.3])for(const z of[-D/2+.3,D/2-.3])c.s.push(Y(0x6b4d30,x,2.2,z,.16,4,6,0x8a6845));
 for(const z of[-D/2+.3,D/2-.3])c.s.push(B(WOOD,0,4.1,z,W,.2,.2));for(const x of[-W/2+.3,0,W/2-.3])c.s.push(B(WOOD,x,4.1,0,.2,.2,D));
 c.s.push(...gable(W,D,4.2,2.3,rc[0],rc[1],0x7a5a3a,.6),B(WOOD,0,.95,-1.3,3.4,1.1,.8,0x8a6845),B(0x9a6a2a,0,1.55,-1.3,3.6,.1,1.1),B(WOOD,0,2.1,-D/2+.15,W-.6,3.4,.12,0x8a6845));
 [[-2.6,0xb44a3a],[-1.4,0x3a7a8a],[1.2,0xd49a4a],[2.4,0x7a9a3a]].forEach(([x,col])=>c.s.push(B(col,x,2.4,-D/2+.3,.7,.5,.4)));c.s.push(O(0xe8d36a,.2,1.7,-1.3,.2),B(0xe8dcc4,-1.2,1.65,-1.1,.5,.02,.4));
 c.g.push(Rg(.5,.72,GOLD,.43),B(0xffd98a,-2.6,3.4,0,.24,.34,.24),B(0xffd98a,2.6,3.4,0,.24,.34,.24));put(c,stairs(2,3.4,0x8a6845,0x9a7855,.2,.6),0,0,D/2+.3);
 put(c,bench(),-2.6,.4,1.2);put(c,bench(),2.6,.4,1.2);return c}
export function signpost(){const c=piece();c.s.push(Y(WOOD,0,1.8,0,.1,3.6,6));[[3.2,.5,.2],[2.7,-.7,-.3],[2.2,.2,.9]].forEach(([y,a,r])=>c.s.push(B(0x8a6845,.7,y,0,1.5,.32,.08,0xa07a50,[0,a,0]),Co(0x8a6845,1.5*Math.cos(a)+.2,y,-1.5*Math.sin(a)*0,.2,.3,3)));return c}
export function noticeBoard(){return{s:[Y(WOOD,-.9,1.1,0,.07,2.2,5),Y(WOOD,.9,1.1,0,.07,2.2,5),B(0x8a6845,0,1.6,0,2.2,1.3,.1),B(0xe8dcc4,-.5,1.7,.07,.5,.6,.02),B(0xe8dcc4,.4,1.5,.07,.6,.5,.02),gable(2.6,.8,2.2,.5,0x5a3f28,0x7a5a3a,0x7a5a3a,.1)[0]],g:[]}}
export function mapTable(){const c=piece();c.s.push(Y(ST,0,.45,0,.35,.9,8,ST2),Y(0x6f6a64,0,.95,0,1.1,.12,10));c.g.push(Rg(.2,.85,0x2f8f9f,1.02,20),Rg(.1,.2,GOLD,1.03,12));return c}
// ---- observatoire ----
export function observatory(){const c=piece(),r=3.2,h=7;c.s.push(Y(0x6f6a64,0,-1.5,0,r+.5,3,12),Y(0xb8b4a6,0,h/2,0,r,h,12,0xd0ccc0),Y(0x8d887e,0,h-.2,0,r+.35,.5,12),Y(0x8d887e,0,.5,0,r+.35,1,12));courses(c.s,r*2,h,r*2,0xa8a298);
 c.s.push(P(new THREE.SphereGeometry(r+.1,14,8,0,PI*2,0,PI/2),0x4fa59a,[0,h,0],[1,1,1],G,0x9fe0d0),B(0x07080f,0,h+1.6,r*.85,.8,2.6,.5),P(cyl(.28,.42,4.2,8),0x3a3d44,[0,h+3,r*.4],[1,1,1],[-.9,0,0],0x6a6f7c),B(GOLD,0,h+r+.3,0,.2,.6,.2),B(0x2f2218,0,1.3,r+.02,1.3,2.4,.12));
 put(c,stairs(3,2.6,0x8d887e,0x9a948a,.3,.7),0,0,r+.8);c.g.push(...boxRing(r*.55,16,.14,0x66e0ff,0x9fe0ff,h+r+1.6),B(GL,0,3.5,r+.04,.6,1,.1),B(GL,-r-.04,4.2,0,.1,1,.6));
 c.s.push(Y(ST,r+3.2,.6,-1,.5,1.2,8,ST2),Y(0x6f6a64,r+3.2,1.3,-1,1,.2,10));c.g.push(...boxRing(.8,14,.08,0xd9b25a,0xffe08a,1.9).map(g=>g.translate(r+3.2,0,-1)));return c}
// ---- sanctuaire : détails ajoutés (la construction d’origine reste inchangée) ----
export function sanctuaryExtras(){const c=piece();
 for(let i=0;i<24;i++){const a=i/24*PI*2;c.g.push(B(i%3?0x7fb8d0:GOLD,Math.cos(a)*13.3,1.08,Math.sin(a)*13.3,.45,.03,.14,undefined,[0,-a,0]))}
 for(let i=0;i<8;i++){const a=i/8*PI*2;for(let k=0;k<3;k++)c.g.push(B(k===1?CY:0xd9b25a,Math.cos(a)*9.58,3+k*1.3,Math.sin(a)*9.58,.08,.6,.5,undefined,[0,-a,0]))}
 for(const s of[-1,1]){put(c,brazier(),s*5.4,0,18.6);put(c,brazier(),s*13.2,.9,5)}c.g.push(...[B(GOLD,0,.05,21.6,7,.03,.14),B(GOLD,0,.05,24.4,7,.03,.14),B(GOLD,3.5,.05,23,.14,.03,2.8),B(GOLD,-3.5,.05,23,.14,.03,2.8)]);return c}
