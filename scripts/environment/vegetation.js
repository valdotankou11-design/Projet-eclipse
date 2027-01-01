// Arbres, buissons, herbes, fleurs, fougères et plantes magiques, répartis selon le terrain.
import {fbm,vn} from '../world/noise.js';
import {MODELS as M} from './models.js';
import {rnd,place,spawn,GLOW} from './scatter.js';
const SC={pineTall:[.9,1.5],pineYoung:[.6,.95],oakGreen:[.8,1.3],oakAutumn:[.8,1.2],birch:[.8,1.2],ancient:[1.6,2.2],magical:[.9,1.3]};
export function buildVegetation(scene){
 const occ=new Set();let nAnc=0,nMag=0;
 const species=s=>{const r=rnd();
  if(s.alt>.45)return r<.7?'pineTall':'pineYoung';
  if(s.my>.5){if(r<.3&&nMag<18)return'magical';if(r<.38&&nAnc<22)return'ancient';return r<.7?'birch':'oakGreen'}
  if(s.forest>.4){if(r<.025&&nAnc<22)return'ancient';if(r<.3)return'pineTall';if(r<.55)return'oakGreen';if(r<.62)return'oakAutumn';return r<.78?'birch':'pineYoung'}
  if(s.wet>.3)return r<.6?'oakGreen':'birch';
  return r<.55?'oakGreen':r<.8?'birch':'oakAutumn'};
 // Arbres : denses en forêt, espacés en plaine, rares en altitude ; jamais sur les chemins ni les emplacements.
 const trees=place(1700,12000,1.2,(s,x,z)=>{
  if(s.h<.7||s.h>42||s.sl>.65||s.pd<5||s.sd<4)return 0;
  if(rnd()>s.forest*.95+s.plain*.05+s.wet*.3+s.my*.3+s.alt*.12)return 0;
  const key=Math.floor(x/4)+','+Math.floor(z/4);if(occ.has(key))return 0;occ.add(key);
  const v=species(s);if(v==='ancient')nAnc++;if(v==='magical')nMag++;const[a,b]=SC[v];return{v,s:a+rnd()*(b-a)}});
 for(const v in SC)spawn(scene,M[v],trees.filter(t=>t.v===v),{chunk:200,reg:(t,im,i)=>{t.im=im;t.i=i}}); // reg : chaque arbre retient son instance (le feu doit pouvoir la masquer) // blocs : le rendu et les ombres ignorent ce qui est hors champ
 const orbs=[];trees.filter(t=>t.v==='magical').forEach(t=>{for(let i=0;i<5;i++){const a=rnd()*6.283,d=(1+rnd()*1.8)*t.s;orbs.push({x:t.x+Math.cos(a)*d,z:t.z+Math.sin(a)*d,y:t.y+(3.2+rnd()*3)*t.s,s:t.s,c:rnd(),r:rnd()})}});
 spawn(scene,M.orb,orbs,{mat:GLOW});
 // Buissons : lisières, sous-bois, bords de chemin ; arbustes secs en altitude.
 const bush=place(1100,9000,.8,s=>{if(s.h<.7||s.h>34||s.sl>.6||s.pd<3.5||s.sd<2)return 0;
  if(rnd()>s.forest*.55+s.plain*.1+s.wet*.4+s.alt*.25+(s.pd<9?.25:0))return 0;
  return{v:s.alt>.3?'shrub':((s.plain>.6||s.pd<9)&&rnd()<.4?'bushFlower':'bush'),s:.7+rnd()*.9}});
 ['bush','bushFlower','shrub'].forEach(v=>spawn(scene,M[v],bush.filter(t=>t.v===v),{chunk:200}));
 // Herbes (affichées près de la caméra uniquement)
 const gr=place(7500,16000,.1,s=>{if(s.h<.5||s.sl>.55||s.pd<2.2||s.sd<0||s.alt>.6)return 0;
  if(rnd()>s.plain*.9+s.forest*.3+s.wet*.6)return 0;const tall=s.wet>.25||rnd()<.2;return{v:tall?'grassTall':'grass',s:tall?.9+rnd()*.6:.7+rnd()*.7}});
 ['grass','grassTall'].forEach(v=>spawn(scene,M[v],gr.filter(t=>t.v===v),{chunk:100,range:130}));
 // Fleurs par taches de couleur, surtout en plaine
 const fl=place(2600,9000,.1,(s,x,z)=>{if(s.h<.8||s.h>16||s.sl>.45||s.pd<2||s.sd<0)return 0;
  if(fbm(x*.07,z*.07,2)<.55||rnd()>s.plain+s.forest*.15)return 0;return{v:Math.floor(vn(x*.04+99,z*.04)*5)%5,s:.8+rnd()*.5}});
 M.flowers.forEach((g,i)=>spawn(scene,g,fl.filter(t=>t.v===i),{chunk:150,range:150}));
 // Fougères du sous-bois
 spawn(scene,M.fern,place(450,6000,.3,s=>s.h>.8&&s.sl<.5&&s.pd>3&&s.sd>1&&rnd()<s.forest*.7+s.wet*.5?{s:.8+rnd()*.7}:0),{chunk:100,range:140});
 // Plantes lumineuses des zones mystérieuses
 spawn(scene,M.glowPlant,place(260,5000,.1,s=>s.my>.35&&s.h>.8&&s.sl<.5&&s.sd>0&&s.pd>2&&rnd()<s.my?{s:.8+rnd()*.8}:0),{mat:GLOW,chunk:150,range:170});
 return trees}
