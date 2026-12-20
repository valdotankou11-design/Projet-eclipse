// Rochers, pierres, troncs, champignons, berges et plantes aquatiques.
import {H} from '../world/worldData.js';
import {MODELS as M} from './models.js';
import {rnd,place,spawn,river,GLOW} from './scatter.js';
export function buildNature(scene,trees){
 // Rochers : montagnes et pentes surtout ; mousse en forêt et en zone humide.
 const rocks=place(520,9000,1,s=>{if(s.h<.6||s.sd<2||s.pd<3.5)return 0;
  if(rnd()>s.alt*.8+(s.sl>.3?.5:0)+s.forest*.1+s.wet*.05)return 0;const big=s.alt>.3;
  return{v:big?(rnd()<.35?'spire':rnd()<.5?'slab':'boulder'):((s.forest>.3||s.wet>.2)&&rnd()<.6?'mossy':'boulder'),s:big?1+rnd()*3:.5+rnd()*1.6,sink:.25}});
 ['boulder','slab','spire','mossy'].forEach(v=>spawn(scene,M[v],rocks.filter(t=>t.v===v),{chunk:200}));
 // Petites pierres : autour des gros rochers et sur les berges
 const peb=[];rocks.forEach(t=>{if(t.s>1.2&&rnd()<.6)for(let i=0;i<2;i++){const a=rnd()*6.283,d=(1.3+rnd())*t.s,x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d;peb.push({x,z,y:H(x,z)-.03,s:.8+rnd()*.7,c:rnd(),r:rnd()})}});
 peb.push(...place(260,4000,.2,s=>s.h>-.3&&s.h<.9&&s.sl<.5?{s:.7+rnd()*.8,sink:.03}:0,river));
 spawn(scene,M.pebble,peb,{chunk:150,range:120});
 // Troncs tombés et souches en forêt
 spawn(scene,M.log,place(34,8000,1.6,s=>s.forest>.35&&s.h>.8&&s.h<30&&s.sl<.3&&s.pd>5&&s.sd>4?{s:.9+rnd()*.6}:0));
 spawn(scene,M.stump,place(28,8000,.6,s=>s.forest>.3&&s.h>.8&&s.h<30&&s.sl<.35&&s.pd>5&&s.sd>4?{s:.8+rnd()*.5}:0));
 // Champignons au pied des arbres, lumineux en zone mystérieuse
 const mu={mushRed:[],mushBrown:[]},cand=trees.filter(t=>t.v!=='magical'&&t.v!=='ancient');
 for(let i=0;i<150&&cand.length;i++){const t=cand[Math.floor(rnd()*cand.length)];
  for(let k=0;k<3;k++){const a=rnd()*6.283,d=(1.2+rnd()*1.4)*t.s,x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d;(rnd()<.55?mu.mushRed:mu.mushBrown).push({x,z,y:H(x,z)-.02,s:.8+rnd()*.7,c:rnd(),r:rnd()})}}
 for(const v in mu)spawn(scene,M[v],mu[v],{chunk:150,range:120});
 spawn(scene,M.mushGlow,place(110,5000,.2,s=>s.my>.4&&s.h>.8&&s.sl<.5&&s.sd>0?{s:.8+rnd()*.7}:0),{mat:GLOW,chunk:150,range:150});
 // Berges : roseaux et massettes ; nénuphars sur l’eau calme
 spawn(scene,M.reed,place(650,4000,.2,s=>s.h>-.5&&s.h<.9&&s.sl<.6&&rnd()<.8?{s:.8+rnd()*.7,sink:0}:0,river),{chunk:150,range:170});
 const li=place(120,4000,.1,s=>s.h<-.7&&s.h>-1.3?{v:rnd()<.3?1:0,s:.8+rnd()*.7}:0,river);li.forEach(t=>t.y=-.17);
 M.lily.forEach((g,i)=>spawn(scene,g,li.filter(t=>t.v===i),{chunk:150,range:170}))}
