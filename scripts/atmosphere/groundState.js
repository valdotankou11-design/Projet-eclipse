// État du sol : une grille de 128 x 128 cellules (5 m) qui garde, pour chaque endroit, l'humidité, la boue, les flaques, la neige au sol, la neige sur les toits/arbres et l'humidité du feuillage.
// Mises à jour progressives (1/16 de la grille par image), selon pluie, neige, température, ensoleillement, ombre, pente et matière ; envoyées au shader dans deux petites textures.
// Rien n'est recalculé sur tout le terrain à chaque image. Les données sont sérialisables (persistance).
import * as THREE from 'three';
import {H,slope,riverX,SIZE,HALF} from '../world/worldData.js';
import {fbm} from '../world/noise.js';
import {pathAt} from '../paths/network.js';
import {ENV} from './settings.js';
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},cl=(x,a,b)=>Math.min(b,Math.max(a,x));
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)},unb64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
export function createGround(){const N=ENV.ground.N,NN=N*N,cell=SIZE/N,f=()=>new Float32Array(NN);
 const S={wet:f(),mud:f(),pud:f(),snowG:f(),snowH:f(),leaf:f()},KEYS=Object.keys(S);
 const alt=f(),basin=f(),flat=f(),mudable=f(),grass=f(),rock=f(),cobble=f(),forest=f(),absorb=f(),shade=f(),water=new Uint8Array(NN),built=new Uint8Array(NN);
 const dA=new Uint8Array(NN*4),dB=new Uint8Array(NN*4),mk=d=>{const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;return t},texA=mk(dA),texB=mk(dB);
 let ready=0,frame=0,runoff=0;const stamp=new Float64Array(16),cx=i=>-HALF+(i%N+.5)*cell,cz=i=>-HALF+(Math.floor(i/N)+.5)*cell;
 // propriétés fixes d'une cellule (calculées par tranches pour ne pas bloquer le démarrage)
 function init(idx){const x=cx(idx),z=cz(idx),h=H(x,z),sl=slope(x,z),fo=sm(.4,.55,fbm(x*.02+7,z*.02,3))*(1-sm(20,44,h));
  alt[idx]=Math.max(0,h);water[idx]=h<-.2?1:0;forest[idx]=fo;flat[idx]=1-sm(.12,.4,sl);
  basin[idx]=cl(((H(x+9,z)+H(x-9,z)+H(x,z+9)+H(x,z-9))/4-h-.15)/1.0,0,1); // vraie dépression : plus bas que ses voisines d'au moins 15 cm
  const pa=pathAt(x,z),on=pa&&pa.d<pa.hw*1.2,road=on&&pa.cls!=='street',street=on&&pa.cls==='street';
  cobble[idx]=street?1:0;rock[idx]=Math.max(sm(.35,.7,sl),sm(32,48,h))*(road||street?0:1);mudable[idx]=cl((road?1:0)+(h<1.2?(1-sm(.2,1.2,h))*.8:0),0,1)*(1-rock[idx]);
  grass[idx]=Math.max(0,1-mudable[idx]-cobble[idx]-rock[idx]);absorb[idx]=.85*mudable[idx]+.6*grass[idx]+.1*rock[idx]+.2*cobble[idx];shade[idx]=fo*.55}
 function upload(){for(let i=0;i<NN;i++){const o=i*4;dA[o]=S.wet[i]*255;dA[o+1]=S.snowG[i]*255;dA[o+2]=S.mud[i]*255;dA[o+3]=S.pud[i]*255;dB[o]=S.snowH[i]*255;dB[o+1]=S.leaf[i]*255}texA.needsUpdate=texB.needsUpdate=true}
 const api={texA,texB,get ready(){return ready>=NN},get progress(){return ready/NN},cells:NN,cell,N,S,
  // e : {rain, snow (0..1+), T0 (°C au niveau de la mer), sun (0..1), wind (0..1)} ; dt en secondes de simulation
  update(dt,e){if(ready<NN){const n=Math.min(NN-ready,700);for(let k=0;k<n;k++)init(ready+k);ready+=n;if(ready>=NN)upload();return}
   const G=ENV.ground,L=ENV.temp.lapse,s=frame%16,now=(api.clock=(api.clock||0)+dt),dtc=Math.min(60,now-stamp[s]);stamp[s]=now;frame++;if(dtc<=0)return;const r=e.rain,sn=e.snow;let ro=0;
   for(let idx=s;idx<NN;idx+=16){if(water[idx])continue;let w=S.wet[idx],m=S.mud[idx],pd=S.pud[idx],sg=S.snowG[idx],sh=S.snowH[idx],lf=S.leaf[idx];
    const T=e.T0-L*alt[idx],sunk=e.sun*(1-shade[idx]),ab=absorb[idx],bf=basin[idx]*flat[idx]*(1-rock[idx]);let dry=0;
    if(r>.01){w=Math.min(1,w+r*dtc*G.rainWet*(.7+.6*ab));lf=Math.min(1,lf+r*dtc*G.leaf);const ex=Math.max(0,w-.75)*4;m+=r*dtc*G.rainMud*mudable[idx]*ex;pd+=r*dtc*G.rainPud*(bf+.25*cobble[idx]*flat[idx])*ex;ro+=r*(1-ab)*.0004*dtc}
    else{dry=G.dry+sunk*G.drySun+e.wind*.002+Math.max(T,0)*.0001;w=Math.max(0,w-dry*dtc*(.55+.7*(1-ab)));pd=Math.max(0,pd-(G.seep+dry*.35)/(1+basin[idx]*2.5)*dtc);lf=Math.max(0,lf-(.004+dry*.8)*dtc)}
    if(w<.45)m=Math.max(0,m-(dry||G.dry)*.28*dtc);
    if(sn>.01&&T<.8){const a=(T<-1?1:1-(T+1)/1.8)*sn*dtc*G.snowAcc;sg=Math.min(1,sg+a*(1-forest[idx]*.5)*(1-.4*rock[idx]));sh=Math.min(1,sh+a*(1.1+forest[idx]*.3))}
    if((sg>0||sh>0)&&(T>0||(sunk>.25&&T>-3))){const melt=dtc*(G.meltT*Math.max(T,0)+G.meltSun*sunk+(T>0?r*G.meltRain:0)),m1=Math.min(sg,melt);sg-=m1;sh=Math.max(0,sh-melt*.75);w=Math.min(1,w+m1*2);pd+=m1*bf*1.3;m+=m1*mudable[idx]*.5;ro+=m1*.002}
    S.wet[idx]=w;S.mud[idx]=Math.min(1,m);S.pud[idx]=Math.min(1,pd);S.snowG[idx]=sg;S.snowH[idx]=sh;S.leaf[idx]=lf}
   runoff+=(ro/(NN/16))-runoff*dtc*.004;api.runoff=cl(runoff*180,0,1);if(frame%4===0)upload()},
  // lecture ponctuelle (nearest) pour les tests et la logique de jeu (feu : l'humidité réduit la propagation)
  at(x,z){const i=cl(Math.floor((x+HALF)/cell),0,N-1),j=cl(Math.floor((z+HALF)/cell),0,N-1),k=j*N+i,o={};for(const n of KEYS)o[n]=S[n][k];o.mudable=mudable[k];o.basin=basin[k];o.forest=forest[k];o.built=built[k];o.water=water[k];return o},
  markBuilt(cells){for(const k of cells)built[k]=1},cellOf(x,z){return cl(Math.floor((z+HALF)/cell),0,N-1)*N+cl(Math.floor((x+HALF)/cell),0,N-1)},
  stats(){let w=0,sg=0,pd=0,mu=0,sh=0,n=0;for(let i=0;i<NN;i++){if(water[i])continue;n++;w+=S.wet[i];sg+=S.snowG[i];sh+=S.snowH[i];if(S.pud[i]>.08)pd++;if(S.mud[i]>.1)mu++}return{wet:w/n,snow:sg/n,snowTop:sh/n,puddles:pd/n,mud:mu/n}},
  reset(){for(const k of KEYS)S[k].fill(0);if(ready>=NN)upload()},
  serialize(){const o={N};for(const k of KEYS){const u=new Uint8Array(NN);for(let i=0;i<NN;i++)u[i]=Math.round(S[k][i]*255);o[k]=b64(u)}return o},
  // restaure un état enregistré ; elapsed = secondes écoulées hors ligne (séchage et fonte naturels)
  restore(o,elapsed=0){if(!o||o.N!==N)return false;const tau={wet:150,mud:700,pud:600,snowG:900,snowH:700,leaf:80};for(const k of KEYS){const u=unb64(o[k]),d=Math.exp(-elapsed/tau[k]);for(let i=0;i<NN;i++)S[k][i]=u[i]/255*d}if(ready>=NN)upload();return true},
  runoff:0};
 return api}
