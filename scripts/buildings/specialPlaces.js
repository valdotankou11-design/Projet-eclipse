// Lieux emblématiques : aire événementielle, entrées de donjons, points de téléportation, relais de voyage, sanctuaire (détails), observatoire.
// Chaque lieu est enregistré dans PLACES (identifiant, zone d’accès, déclencheur futur) ; les portes de donjon sont des pivots animables (DOORS).
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {SITES,H} from '../world/worldData.js';
import {PATHS,addStreet} from '../paths/network.js';
import {POIS} from '../poi/pointsOfInterest.js';
import {rnd,spawn,GLOW} from '../environment/scatter.js';
import {MODELS as M} from '../environment/models.js';
import {BMAT} from './kit.js';
import {LAYOUT,COLLIDERS,add,foot,free,approach,loc,toward,clear} from './structures.js';
import * as KC from './caves.js';
import * as KS from './kitSpecial.js';
import {teleporterBase,registerTeleporter,buildTeleporters} from '../teleportation/teleporters.js';
import {addSlot} from '../events/eventSlots.js';
export const PLACES=[],DOORS=[];const DEFD=[],GARDEN=[];
const PI=Math.PI,ang=(s,e)=>Math.atan2(e.z-s.z,e.x-s.x),dirTo=s=>{const e=approach(s)||SITES[1];return Math.atan2(e.x-s.x,e.z-s.z)};
const ends=s=>PATHS.filter(p=>p.cls!=='street'&&(p.a===s||p.b===s)).map(p=>({e:p.a===s?p.pts[0]:p.pts[p.pts.length-1],cls:p.cls}));
const col=(k,x,z,ry,lx,lz,hw,hd,h,ex)=>{const[px,pz]=loc(x,z,ry,lx,lz);COLLIDERS.push({k,x:px,z:pz,hw,hd,ry,h,...ex})},last=()=>LAYOUT[LAYOUT.length-1];
function farPaths(x,z,d){for(const p of PATHS)for(const q of p.pts)if(Math.abs(q.x-x)<d&&Math.abs(q.z-z)<d&&Math.hypot(q.x-x,q.z-z)<d)return false;return true}
const farCols=(x,z,d)=>COLLIDERS.every(c=>Math.hypot(c.x-x,c.z-z)>d+Math.max(c.hw,c.hd)),farSites=(x,z,d)=>SITES.every(s=>Math.hypot(x-s.x,z-s.z)>s.r+d);
function find(cx,cz,rs,hw,hd,ryf,pd=3){const m=Math.max(hw,hd);for(const r of rs)for(let k=0;k<14;k++){const a=k*PI/7+rnd()*.3,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;
 if(!farPaths(x,z,m+pd)||!farCols(x,z,m)||!farSites(x,z,m*.6))continue;const ry=ryf(x,z,a);if(free(x,z,ry,hw,hd,1.2)&&foot(x,z,ry,hw,hd).ok)return{x,z,ry}}return null}
function spur(x,z,R){let b=null,bd=1e9;for(const p of PATHS){if(p.cls==='street')continue;for(const q of p.pts){const d=Math.hypot(q.x-x,q.z-z);if(d<bd&&q.y>.4){bd=d;b=q}}}
 if(!b)return 0;const a=Math.atan2(b.z-z,b.x-x);addStreet([[b.x,b.z],[x+Math.cos(a)*(R+2.2),z+Math.sin(a)*(R+2.2)]],2.4);return a}
// ---- Aire événementielle : place pavée dégagée, accès monumentaux, piliers lumineux, emplacements marqués ----
function eventArea(){const s=SITES[6],cx=s.x,cz=s.z,R=18,cl='events',list=ends(s),gates=[],gh=[];
 add(cl,'eventPlazaFloor',[R],cx,cz,0,0,0,{fn:KS.eventPlazaFloor});
 list.sort((a,b)=>(b.cls==='main')-(a.cls==='main')).forEach(({e,cls})=>{const a=ang(s,e),main=cls==='main',span=main?9:5.4,h=main?11:7,x=cx+Math.cos(a)*R,z=cz+Math.sin(a)*R,ry=Math.atan2(Math.cos(a),Math.sin(a));
  add(cl,'eventGate',[span,h],x,z,ry,span/2+3.2,2,{fn:KS.eventGate,force:1,col:false});gates.push(a);gh.push((span/2+3.2+3)/R);
  for(const g of[-1,1])col('gate-pier',x,z,ry,g*(span/2+1.6),0,1.9,1.9,h);addSlot('plaza.banners',{x,z,y:last().y+h+4,ry})});
 const nearG=a=>gates.some((g,i)=>Math.abs(Math.atan2(Math.sin(a-g),Math.cos(a-g)))<gh[i]),pil=[];
 for(let i=0;i<12;i++){const a=i/12*PI*2+.26;if(nearG(a)){pil.push(null);continue}const x=cx+Math.cos(a)*(R+1.6),z=cz+Math.sin(a)*(R+1.6);if(!add(cl,'festivalPillar',[7],x,z,0,.9,.9,{fn:KS.festivalPillar,col:false})){pil.push(null);continue}col('pillar',x,z,0,0,0,.6,.6,9);pil.push({x,z});addSlot('plaza.lights',{x,z,y:last().y+9.2})}
 pil.forEach((p,i)=>{const q=pil[(i+1)%12];if(!p||!q)return;const dx=q.x-p.x,dz=q.z-p.z;add(cl,'garland',[Math.hypot(dx,dz)],(p.x+q.x)/2,(p.z+q.z)/2,-Math.atan2(dz,dx),0,0,{fn:KS.garland})});
 const aM=gates.length?gates[0]:0;
 for(let i=0;i<8;i++){const a=i/8*PI*2+.2;if(nearG(a)||Math.abs(Math.atan2(Math.sin(a-aM-PI),Math.cos(a-aM-PI)))<.55)continue;const x=cx+Math.cos(a)*14.6,z=cz+Math.sin(a)*14.6,ry=Math.atan2(Math.cos(a),Math.sin(a));
  add(cl,'slotFrame',[3.6,2.4],x,z,ry,0,0,{fn:KS.slotFrame});addSlot('plaza.stalls',{x,z,y:H(x,z),ry,w:3.6,d:2.4})}
 {const a=aM+PI,x=cx+Math.cos(a)*11.5,z=cz+Math.sin(a)*11.5,ry=toward(x,z,cx,cz);add(cl,'slotFrame',[11,6,0xd9b25a,.22],x,z,ry,0,0,{fn:KS.slotFrame});addSlot('plaza.stage',{x,z,y:H(x,z),ry,w:11,d:6})}
 add(cl,'slotRing',[2.6,0xd9b25a,.26],cx,cz,0,0,0,{fn:KS.slotRing});addSlot('plaza.tree',{x:cx,z:cz,y:H(cx,cz),r:2.6});
 add(cl,'slotRing',[9,0x7fb8d0,.2],cx,cz,0,0,0,{fn:KS.slotRing});addSlot('plaza.activity',{x:cx,z:cz,y:H(cx,cz),r:9});
 for(let i=0;i<6;i++){const a=i/6*PI*2+.5,x=cx+Math.cos(a)*5.6,z=cz+Math.sin(a)*5.6;add(cl,'slotRing',[.7,0xb08a3a,.26],x,z,0,0,0,{fn:KS.slotRing});addSlot('plaza.gifts',{x,z,y:H(x,z),r:.7})}
 for(let i=0;i<6;i++){const a=i/6*PI*2+.1;if(nearG(a))continue;const x=cx+Math.cos(a)*16.6,z=cz+Math.sin(a)*16.6;add(cl,'bench',[],x,z,toward(x,z,cx,cz))}
 PLACES.push({id:'event_plaza',type:'event',x:cx,z:cz,r:R,gates:gates.length,free:{x:cx,z:cz,r:11}})}
// ---- Points de téléportation : identité commune (plate-forme polygonale, piliers, anneaux), couleur selon la région ----
function teleports(){const reg=(id,variant,x,z,ry,R)=>{add('tele','teleporter',[variant],x,z,ry,R,R,{fn:teleporterBase,force:1,col:false});const y=last().y;registerTeleporter({id,variant,x,z,y,ry});
  col('tp-core',x,z,ry,0,0,1.6,1.6,4);for(let i=0;i<6;i++){const a=i/6*PI*2+PI/6;col('tp-pillar',x,z,ry,Math.cos(a)*5.3,Math.sin(a)*5.3,.45,.45,6)}
  PLACES.push({id,type:'teleporter',variant,x,z,y,access:{x,z,r:8},trigger:{x,z,r:2.6}});clear(x,z,9)};
 const s=SITES[3],es=ends(s);let A=es.length?ang(s,es[0].e):0;reg('tp_nexus','forest',s.x,s.z,-A,6.4);
 for(const o of es){const a=ang(s,o.e);addStreet([[o.e.x,o.e.z],[s.x+Math.cos(a)*7.8,s.z+Math.sin(a)*7.8]],2.6)}
 const V=SITES[1],p2=find(V.x,V.z,[38,44,50],6.6,6.6,()=>0,8);if(p2){const a=spur(p2.x,p2.z,6);reg('tp_village','village',p2.x,p2.z,-a,6.6)}
 const O=SITES[8],p3=find(O.x,O.z,[32,36,40],6.6,6.6,()=>0,8);if(p3){const a=spur(p3.x,p3.z,6);reg('tp_east','east',p3.x,p3.z,-a,6.6)}}
// ---- Entrées de donjons et grottes : vrais tunnels, masses rocheuses irrégulières, accès praticables ----
const FLORA=[];
function mass(cl,grp,x,z,ry,list,y0){for(const[lx,lz,r,up]of list){const[px,pz]=loc(x,z,ry,lx,lz);add(cl,'blob',[r,0x6b655e,0x9a948a],px,pz,rnd()*6,r*.7,r*.7,{fn:KC.blob,force:1,col:false,grp});last().y=up===undefined?H(px,pz)-r*.25:y0+up}}
function dungeons(){const cl='dungeon',s=SITES[5],e=approach(s)||SITES[1],L=Math.hypot(e.x-s.x,e.z-s.z)||1,ax=(e.x-s.x)/L,az=(e.z-s.z)/L,ry=Math.atan2(ax,az),px=s.x-ax*s.r*.55,pz=s.z-az*s.r*.55;
 add(cl,'dungeonAncient',[],px,pz,ry,9,3.5,{fn:KS.dungeonAncient,force:1,col:false,grp:'d5'});const yb=last().y,y=yb+1.3;
 const[tx,tz]=loc(px,pz,ry,0,-.3);add(cl,'cave',['portal'],tx,tz,ry,4,2,{fn:KC.caveInterior,force:1,col:false,grp:'d5'});last().y=y; // tunnel visible derrière les vantaux entrouverts
 const wl=[];for(let i=0;i<12;i++)wl.push([(i%2?1:-1)*(8+rnd()*9),-(2+rnd()*12),4.5+rnd()*4.5]);for(let i=0;i<5;i++){const r=9+rnd()*3;wl.push([(rnd()*2-1)*7,-(11+rnd()*6),r,r*.55])}
 mass(cl,'d5',px,pz,ry,wl,yb); // falaise qui enserre le portail
 for(const g of[-1,1])col('dungeon-pier',px,pz,ry,g*5.6,0,1.8,1.8,15);COLLIDERS.push({k:'door',id:'dungeon_ancient',door:true,...(([x,z])=>({x,z}))(loc(px,pz,ry,0,.6)),hw:3.9,hd:.3,ry,h:10.8});
 DEFD.push({id:'dungeon_ancient',x:px,z:pz,ry,y,w:7.8,h:10.8,lz:.6});const[ux,uz]=loc(px,pz,ry,0,6);
 PLACES.push({id:'dungeon_ancient',type:'dungeon',style:'ancien',x:px,z:pz,ry,door:'dungeon_ancient',trigger:{x:ux,z:uz,r:3},access:{x:ux,z:uz,r:7}});clear(ux,uz,9)}
function caves(){let n=0;for(const p of POIS.filter(q=>q.t==='cave')){const V=p.variant,r=Math.atan2(p.dx,p.dz),cfg=KC.CFG[V],grp='c'+n,cl='cave',ix=p.x,iz=p.z,w=cfg.w0,h=cfg.h0,at=(lx,lz)=>loc(ix,iz,r,lx,lz);n++;
 add(cl,'cave',[V],ix,iz,r,w+1,3,{fn:KC.caveInterior,force:1,col:false,grp});const y0=H(ix,iz);last().y=y0;
 mass(cl,grp,ix,iz,r,[[-(w+.85*4.4),-1.5,4.4],[w+.85*4.6,-1.8,4.6],[0,-1.2,4.4,h+.55*4.4],[-(w+2),-6,6.6],[w+2.5,-6.5,7],[0,-10,8,3],[-(w+3.2),1.8,2.2],[w+3,2.4,1.9],[-(w+.5),-.2,1.3],[w+.6,-.4,1.2]],y0);
 for(const sg of[-1,1]){col('cave-wall',ix,iz,r,sg*(w+1.1),-8,1.2,8,6);col('cave-rock',ix,iz,r,sg*(w+3.7),-1.6,3,3,5)} // les parois bloquent, l'ouverture reste libre
 if(V==='ancient')for(const sg of[-1,1]){const[cx,cz]=at(sg*(w+1.4),2.4);add(cl,'column',[5,true],cx,cz,rnd()*6,1,1,{force:1,col:false,grp})}
 if(V==='magic'){for(const sg of[-1,1]){const[cx,cz]=at(sg*(w+2.4),2.8);add(cl,'crystalCluster',[],cx,cz,0,1,1,{fn:KC.crystalCluster,force:1,col:false,grp})}
  const[qx,qz]=at(0,-7);add(cl,'magicPortal',[],qx,qz,r,3,3,{fn:KC.magicPortal,force:1,col:false,grp});last().y=y0}
 if(V==='deep'){const[qx,qz]=at(0,-7.5),yd=y0-cfg.drop*3.75;add(cl,'tunnelDoorway',[],qx,qz,r,3,1,{fn:KC.tunnelDoorway,force:1,col:false,grp});last().y=yd;DEFD.push({id:'dungeon_cave',x:ix,z:iz,ry:r,y:yd,w:3.8,h:5.2,lz:-7.1});
  for(const sg of[-1,1])col('door-jamb',ix,iz,r,sg*2.5,-7.5,.7,.8,6.8);const[dx,dz]=at(0,-7.1);COLLIDERS.push({k:'door',id:'dungeon_cave',door:true,x:dx,z:dz,hw:1.9,hd:.3,ry:r,h:5.2})}
 for(let i=0;i<24;i++){const lx=(rnd()*2-1)*(w+7),lz=-2+rnd()*10;if(Math.abs(lx)<2.4&&lz>3)continue;const[fx,fz]=at(lx,lz);FLORA.push({k:['b','f','g','g','p','p'][Math.floor(rnd()*6)],x:fx,z:fz,y:H(fx,fz)-.03,s:.8+rnd()*.7,c:rnd(),r:rnd()})}
 const[sx,sz]=at(0,7),[mx,mz]=at(0,2.5);addStreet([[sx,sz],[mx,mz]],2.6); // raccord entre le sentier d'approche et la plateforme
 const id=V==='deep'?'dungeon_cave':V==='magic'?'dungeon_magic':`cave_${V}_${n}`,[tx,tz]=at(0,-1.2),[ax,az]=at(0,6),[ex,ez]=at(0,-cfg.n*2-1);
 PLACES.push({id,type:V==='deep'||V==='magic'?'dungeon':'cave',variant:V,x:ix,z:iz,ry:r,door:V==='deep'?'dungeon_cave':null,trigger:{x:tx,z:tz,r:2.4},access:{x:ax,z:az,r:6},interior:{x:ex,z:ez}});clear(ax,az,12)}}
// tout lieu doit être relié au réseau : on ajoute un raccord pavé si son accès est à plus de 9 m d'un chemin
function ensureAccess(){for(const p of PLACES){const a=p.access||p.trigger;if(!a)continue;let b=null,bd=1e9;for(const q of PATHS)for(const t of q.pts){const d=Math.hypot(t.x-a.x,t.z-a.z);if(d<bd&&t.y>.4){bd=d;b=t}}if(b&&bd>9&&bd<90)addStreet([[b.x,b.z],[a.x,a.z]],2.4)}}
// ---- Relais de voyage : on conserve la pierre-relais d’origine et on ajoute halle couverte, comptoir, panneaux et emplacement du futur responsable ----
function relay(){const s=SITES[7],cl='relay',es=ends(s).map(o=>ang(s,o.e));let best=0,bd=-1;
 for(let k=0;k<24;k++){const a=k/24*PI*2,d=Math.min(9,...es.map(e=>Math.abs(Math.atan2(Math.sin(a-e),Math.cos(a-e)))));if(d>bd){bd=d;best=a}}
 const x=s.x+Math.cos(best)*11.4,z=s.z+Math.sin(best)*11.4,ry=toward(x,z,s.x,s.z);add(cl,'relayHall',[],x,z,ry,4.4,3.4,{fn:KS.relayHall,force:1,col:false});
 col('relay-counter',x,z,ry,0,-1.3,1.8,.5,1.7);for(const a of[-3.7,0,3.7])for(const b of[-2.3,2.3])col('relay-post',x,z,ry,a,b,.25,.25,4);
 const a0=es.length?es[0]:best+PI,sx=s.x+Math.cos(a0+.4)*7.6,sz=s.z+Math.sin(a0+.4)*7.6;add(cl,'signpost',[],sx,sz,rnd()*6,.5,.5,{fn:KS.signpost,h:3.6});
 const[mx,mz]=[s.x+Math.cos(best+.95)*6.6,s.z+Math.sin(best+.95)*6.6];add(cl,'mapTable',[],mx,mz,0,1.1,1.1,{fn:KS.mapTable,h:1.1});
 const[nx,nz]=loc(x,z,ry,-5.6,2.4);add(cl,'noticeBoard',[],nx,nz,ry,1.2,.3,{fn:KS.noticeBoard,h:2.4});
 for(let i=0;i<4;i++){const a=best+PI/2+i*PI/2*.9+.2,lx=s.x+Math.cos(a)*6.3,lz=s.z+Math.sin(a)*6.3;add(cl,'lantern',[],lx,lz,a)}
 const[bx,bz]=loc(x,z,ry,4.6,1.6);add(cl,'barrel',[],bx,bz,0);add(cl,'crate',[],bx+.9,bz-.4,.4);
 const[qx,qz]=loc(x,z,ry,0,-2.15),[wx,wz]=loc(x,z,ry,0,3.5);addSlot('relay.board',{x:nx,z:nz,y:H(nx,nz)});
 PLACES.push({id:'relay_south',type:'relay',x:s.x,z:s.z,arrival:{x:s.x,z:s.z,r:3.2},npcSlot:{x:qx,z:qz,ry:ry},access:{x:wx,z:wz,r:5},hall:{x,z,ry}});clear(x,z,8)}
// ---- Sanctuaire : apparence conservée, détails gravés, braziers, jardin et emplacement de cérémonie ----
function sanct(){const s=SITES[9],ry=dirTo(s);add('sanct','sanctuaryExtras',[],s.x,s.z,ry,14.5,14.5,{fn:KS.sanctuaryExtras,force:1,col:false,grp:'sanct'});
 const st=PI/2-ry;for(let i=0;i<160;i++){const a=rnd()*PI*2,r=16.6+rnd()*3.6;if(Math.abs(Math.atan2(Math.sin(a-st),Math.cos(a-st)))<.5)continue;const x=s.x+Math.cos(a)*r,z=s.z+Math.sin(a)*r;GARDEN.push({k:rnd()<.45?'f':rnd()<.6?'g':'b',x,z,y:H(x,z)-.03,s:.8+rnd()*.6,c:rnd(),r:rnd()})}
 const[cx,cz]=loc(s.x,s.z,ry,0,23);addSlot('sanctuary.ceremony',{x:cx,z:cz,y:H(cx,cz),ry,w:7,d:3});PLACES.push({id:'sanctuary',type:'sanctuary',x:s.x,z:s.z,ceremony:{x:cx,z:cz,ry},altar:{x:s.x,z:s.z,r:2}})}
// ---- Observatoire, près du monolithe : lieu d’observation des astres ----
function observatory(){const m=SITES[10],p=find(m.x,m.z,[22,26,30],4.6,4.6,(x,z)=>toward(x,z,m.x,m.z),6);if(!p)return;add('obs','observatory',[],p.x,p.z,p.ry,4.6,4.6,{fn:KS.observatory,h:12});clear(p.x,p.z,9);
 PLACES.push({id:'observatory',type:'observatory',x:p.x,z:p.z,ry:p.ry,access:{x:loc(p.x,p.z,p.ry,0,6)[0],z:loc(p.x,p.z,p.ry,0,6)[1],r:4}})}
function villageSlots(){const V=SITES[1];for(const l of LAYOUT)if(l.cl==='village'){if(l.k==='lantern')addSlot('village.lights',{x:l.x,z:l.z,y:l.y+3.2});else if(l.k==='stall')addSlot('village.stalls',{x:l.x,z:l.z,y:l.y,ry:l.ry})}
 const x=V.x+Math.cos(1.2)*2.6,z=V.z+Math.sin(1.2)*2.6;addSlot('village.tree',{x,z,y:H(x,z),r:1.6})}
export function planSpecial(){eventArea();teleports();dungeons();caves();relay();sanct();observatory();villageSlots();ensureAccess()}
export function buildSpecial(scene){buildTeleporters(scene);
 for(const d of DEFD){const pivots=[];for(const g of[-1,1]){const pv=new THREE.Group(),[hx,hz]=loc(d.x,d.z,d.ry,g*d.w/2,d.lz),lf=KS.doorLeaf(d.w/2,d.h,g);pv.position.set(hx,d.y,hz);pv.rotation.y=d.ry;
   pv.add(new THREE.Mesh(mergeGeometries(lf.s),BMAT),new THREE.Mesh(mergeGeometries(lf.g),GLOW));scene.add(pv);pivots.push(pv)}
  const dr={id:d.id,pivots,open:0,setOpen(v){this.open=v;this.pivots[0].rotation.y=d.ry+v*PI/2;this.pivots[1].rotation.y=d.ry-v*PI/2}};dr.setOpen(.2);DOORS.push(dr)} // entrouvertes : on voit la profondeur derrière
 const F=[M.flowers[2],M.flowers[3],M.flowers[4]],pick=k=>GARDEN.filter(t=>t.k===k);
 spawn(scene,M.flowers[3],pick('f'),{chunk:150,range:150});spawn(scene,M.glowPlant,pick('g'),{mat:GLOW,chunk:150,range:170});spawn(scene,M.bush,pick('b'));const FL=k=>FLORA.filter(t=>t.k===k);spawn(scene,M.bush,FL('b'));spawn(scene,M.fern,FL('f'),{chunk:150,range:140});spawn(scene,M.grass,FL('g'),{chunk:150,range:130});spawn(scene,M.pebble,FL('p'),{chunk:150,range:120})}
