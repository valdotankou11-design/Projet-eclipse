// Ponts en bois, pierres de gué, décor des bords (cailloux, racines, herbes), dalles anciennes, rideau de végétation des passages secrets.
import * as THREE from 'three';
import {fbm,sm} from '../world/noise.js';
import {H,slope} from '../world/worldData.js';
import {PATHS,BRIDGES,STONES} from './network.js';
import {MODELS as M,P,m,G,cyl,ico} from '../environment/models.js';
import {rnd,spawn,MAT} from '../environment/scatter.js';
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),BR=[0x7a5a38,0x6b4d30,0x86643f];
function bridgeGeo(L,W){const q=[],n=Math.round(L/.46),np=Math.round(L/1.6);
 for(let i=0;i<n;i++)q.push(P(box(.42,.1,W),BR[i%3],[-L/2+.23+i*L/n,0,0]));
 for(const s of[-1,1]){q.push(P(box(L,.18,.18),0x5a3f28,[0,-.16,s*(W/2-.2)]),P(box(L,.1,.12),0x6b4d30,[0,.95,s*(W/2-.05)]));
  for(let i=0;i<=np;i++)q.push(P(box(.14,1,.14),0x5a3f28,[-L/2+.1+i*(L-.2)/np,.45,s*(W/2-.05)]));
  for(const e of[-1,1])q.push(P(cyl(.13,.13,1.6,5),0x4d3622,[e*(L/2-.5),-.7,s*(W/2-.05)]))}
 return m(q)}
const STONE=P(ico(.55),0x8a857a,[0,-.15,0],[1,.45,1],G,0xa8a297),
 FLAG=P(box(1.1,.2,.9),0x8d887e,G,[1,1,1],G,0xa09b8e),
 STELE=m(P(box(.45,1.6,.32),0x857f75,[0,.8,0],[1,1,1],G,0xa39e92),P(ico(.28),0x5c8c3e,[.05,1.6,0],[1.2,.4,1])),
 ROOT=m(P(cyl(.07,.16,1.7,4),0x5e4532,[0,.1,0],[1,1,1],[0,0,1.35]),P(cyl(.05,.12,1.2,4),0x5e4532,[.5,.08,.5],[1,1,1],[.4,0,1.3]));
export function buildPaths(scene){
 BRIDGES.forEach(b=>{const me=new THREE.Mesh(bridgeGeo(b.len,b.hw*2),MAT);me.position.set(b.x,b.y,b.z);me.rotation.y=-b.yaw;scene.add(me)});
 spawn(scene,STONE,STONES.map(p=>({x:p[0],z:p[1],y:-.2,s:.9+rnd()*.4,c:rnd(),r:rnd()})));
 const it={pebble:[],mossy:[],boulder:[],grass:[],grassTall:[],fern:[],bush:[],root:[],flag:[],stele:[]};
 const add=(k,x,z,s,sink=.04,ex)=>it[k].push({x,z,y:H(x,z)-sink*s,s,c:rnd(),r:rnd(),...ex});
 PATHS.forEach(p=>{if(p.cls==='street')return;const pts=p.pts,wild=p.cls==='secret'||p.cls==='ancient';
  for(let i=1;i<pts.length-1;i+=2){const a=pts[i-1],b=pts[i+1],c=pts[i];if(c.y<-.2)continue;
   const tx=b.x-a.x,tz=b.z-a.z,L=Math.hypot(tx,tz)||1,nx=-tz/L,nz=tx/L,yaw=Math.atan2(tx,tz),side=rnd()<.5?-1:1,off=c.w/2*(1.05+rnd()*.7),ex=c.x+nx*side*off,ez=c.z+nz*side*off,sl=slope(ex,ez);
   if(rnd()<.35)add('pebble',ex,ez,.8+rnd()*.6,.03);
   if(sl>.28&&rnd()<.35)add('boulder',ex,ez,.7+rnd()*.8,.3);else if(rnd()<.1)add('mossy',ex,ez,.5+rnd()*.4,.2);
   if(rnd()<(wild?.7:.45))add(rnd()<.4?'grassTall':'grass',ex,ez,.8+rnd()*.5,.02);
   if(rnd()<.15)add('fern',ex,ez,.8+rnd()*.5,.02);
   if(p.cls!=='main'&&rnd()<.2)add('bush',ex,ez,.7+rnd()*.5);
   if(sm(.4,.55,fbm(ex*.02+7,ez*.02,3))>.5&&rnd()<.2)add('root',ex,ez,.8+rnd()*.6,.05,{yaw});
   if(p.cls==='ancient'){ // ancienne route : dalles disjointes, bornes, repousses sur le tracé
    if(rnd()<.75){const o=(rnd()-.5)*c.w*.5;add('flag',c.x+nx*o,c.z+nz*o,1+rnd()*.3,.08,{yaw:yaw+(rnd()-.5)*.5})}
    if(i%14===1)add('stele',ex,ez,1,.1,{yaw});
    if(rnd()<.3)add(rnd()<.5?'grassTall':'bush',c.x,c.z,.8+rnd()*.4,.02)}}
  if(p.cls==='secret'){ // rideau de buissons qui dissimule l’entrée (passage de 3 m laissé libre)
   const k=pts[Math.floor(pts.length*.85)],q=pts[Math.floor(pts.length*.85)+1]||k,l=Math.hypot(q.x-k.x,q.z-k.z)||1,nx=-(q.z-k.z)/l,nz=(q.x-k.x)/l;
   for(let n=0;n<8;n++){const s=n%2?-1:1,o=s*(1.6+rnd()*1.6),f=(rnd()-.5)*3;add('bush',k.x+nx*o+(q.x-k.x)/l*f,k.z+nz*o+(q.z-k.z)/l*f,1.2+rnd()*.5);if(n<4)add('fern',k.x+nx*o*.8,k.z+nz*o*.8,1)}}});
 const rot=(t,d)=>d.rotation.set((t.r-.5)*.12,t.yaw??t.c*6.283,(t.c-.5)*.12),o={chunk:150,range:150};
 spawn(scene,FLAG,it.flag,{...o,fn:rot});spawn(scene,STELE,it.stele,{...o,fn:rot});spawn(scene,ROOT,it.root,{...o,fn:rot});
 for(const k of['pebble','mossy','boulder','grass','grassTall','fern','bush'])spawn(scene,M[k],it[k],o)}
