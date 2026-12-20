// Réseau de chemins : itinéraires calculés sur le relief (A*), lissés, largeur variable, franchissements de la rivière.
import {fbm,clamp,sm} from '../world/noise.js';
import {SIZE,HALF,SITES,H,slope,usePathField,usePathGrade} from '../world/worldData.js';
const CELL=4,N=Math.round(SIZE/CELL)+1,OFF=-HALF,WATER=-.25;
export const PATHS=[],BRIDGES=[],STONES=[];
const W={main:4.4,sec:2.4,secret:1.5,ancient:2.6},CF={main:1,sec:1.15,secret:1.7,ancient:1.35,street:1}; // CF : un chemin secret/ancien tolère plus de végétation
const BK=12,buckets=new Map(),R={d:0,hw:0,cls:'',s:null,t:0},GR={h:0,w:0};let hG,TC;
const gi=v=>clamp(Math.round((v-OFF)/CELL),0,N-1),gw=i=>OFF+i*CELL;
class Heap{constructor(){this.a=[]}
 push(k,v){const a=this.a;a.push([k,v]);let i=a.length-1;while(i>0){const p=(i-1)>>1;if(a[p][0]<=a[i][0])break;[a[p],a[i]]=[a[i],a[p]];i=p}}
 pop(){const a=this.a,t=a[0],l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=a.length)break;if(c+1<a.length&&a[c+1][0]<a[c][0])c++;if(a[i][0]<=a[c][0])break;[a[i],a[c]]=[a[c],a[i]];i=c}}return t}}
function prepare(){hG=new Float32Array(N*N);TC=new Float32Array(N*N);
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=gw(i),z=gw(j),h=H(x,z);hG[i*N+j]=h;let pen=0;for(const s of SITES)if(Math.hypot(x-s.x,z-s.z)<s.r*.95)pen=6; // les chemins contournent les lieux construits au lieu de les traverser
  TC[i*N+j]=sm(.4,.55,fbm(x*.02+7,z*.02,3))*.5+(h>28?.8:0)+pen}}
// A* : pente limitée, forêt et altitude légèrement pénalisées, eau très coûteuse (le chemin cherche le passage le plus court)
function astar(a,b,smax,wp){const si=gi(a.x)*N+gi(a.z),ti=gi(b.x)*N+gi(b.z),g=new Float32Array(N*N).fill(1e9),from=new Int32Array(N*N).fill(-1),h=new Heap(),tx=gw(gi(b.x)),tz=gw(gi(b.z));
 g[si]=0;h.push(0,si);
 while(h.a.length){const c=h.pop()[1];if(c===ti)break;const ci=(c/N)|0,cj=c%N;
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){if(!di&&!dj)continue;const ni=ci+di,nj=cj+dj;if(ni<0||nj<0||ni>=N||nj>=N)continue;
   const n=ni*N+nj,dist=Math.hypot(di,dj)*CELL,s=Math.abs(hG[n]-hG[c])/dist;if(s>smax)continue;
   const nc=g[c]+dist*(1+7*s*s+TC[n])+(hG[n]<WATER?wp:0);if(nc<g[n]){g[n]=nc;from[n]=c;h.push(nc+Math.hypot(gw(ni)-tx,gw(nj)-tz),n)}}}
 if(from[ti]<0&&si!==ti)return null;const out=[];for(let c=ti;c!==-1;c=from[c])out.push([gw((c/N)|0),gw(c%N)]);return out.reverse()}
// Lissage (Chaikin), rééchantillonnage 2 m, méandres, largeur variable, rétrécissement sur les pentes (sentiers de falaise)
function shape(raw,a,b,cls,idx){let p=raw.slice();p[0]=[a.x,a.z];p[p.length-1]=[b.x,b.z];
 for(let k=0;k<3;k++){const q=[p[0]];for(let i=0;i<p.length-1;i++){const[x0,z0]=p[i],[x1,z1]=p[i+1];q.push([.75*x0+.25*x1,.75*z0+.25*z1],[.25*x0+.75*x1,.25*z0+.75*z1])}q.push(p[p.length-1]);p=q}
 const r=[p[0]];let acc=0;for(let i=1;i<p.length;i++){acc+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(acc>=2){r.push(p[i]);acc=0}}r.push(p[p.length-1]);
 const n=r.length,pts=r.map(([x,z],i)=>{const a0=r[Math.max(i-1,0)],a1=r[Math.min(i+1,n-1)],tx=a1[0]-a0[0],tz=a1[1]-a0[1],L=Math.hypot(tx,tz)||1,o=(fbm(x*.05+idx*7,z*.05,2)-.4)*2.4*Math.sin(Math.PI*i/(n-1));
  const px=x-tz/L*o,pz=z+tx/L*o;let w=W[cls]*(.8+.5*fbm(i*.12,idx*3.7,2));if(slope(px,pz)>.35)w*=.65;return{x:px,z:pz,w,y:H(px,pz)}});
 for(const[s,end]of[[a,0],[b,1]])if(s.r)while(pts.length>3){const e=end?pts[pts.length-1]:pts[0];if(Math.hypot(e.x-s.x,e.z-s.z)>=s.r*(s.tr||.5))break;end?pts.pop():pts.shift()}
 return pts}
function addSeg(s){const x0=Math.min(s.ax,s.bx)-10,x1=Math.max(s.ax,s.bx)+10,z0=Math.min(s.az,s.bz)-10,z1=Math.max(s.az,s.bz)+10;
 for(let i=Math.floor(x0/BK);i<=Math.floor(x1/BK);i++)for(let j=Math.floor(z0/BK);j<=Math.floor(z1/BK);j++){const k=(i+50)*200+j+50;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(s)}}
// Profil en long : pente limitée à .42 (déblai/remblai) puis lissage ; les points dans l’eau sont ignorés
function grade(pts){const n=pts.length,L=.42;let last=pts[0].y;const y=pts.map(p=>p.y<WATER?last:(last=p.y)),d=i=>Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z),s=[0];
 for(let i=1;i<n;i++)s.push(s[i-1]+d(i));const S=s[n-1],y0=y[0],yE=y[n-1];
 // le profil rejoint exactement la hauteur des deux extrémités (pas de falaise à l’arrivée) tout en respectant la pente maximale
 const g=y.map((v,i)=>{const lo=Math.max(y0-L*s[i],yE-L*(S-s[i])),hi=Math.min(y0+L*s[i],yE+L*(S-s[i]));return lo<=hi?clamp(v,lo,hi):(lo+hi)/2});
 for(let i=1;i<n;i++)g[i]=clamp(g[i],g[i-1]-L*d(i),g[i-1]+L*d(i));
 for(let i=n-2;i>=0;i--)g[i]=clamp(g[i],g[i+1]-L*d(i+1),g[i+1]+L*d(i+1));
 const o=g.slice();for(let i=0;i<n;i++){let t=0,c=0;for(let k=-3;k<=3;k++){const j=i+k;if(j>=0&&j<n){t+=o[j];c++}}g[i]=t/c}
 g[0]=y0;g[n-1]=yE;for(let i=1;i<n;i++)g[i]=clamp(g[i],g[i-1]-L*d(i),g[i-1]+L*d(i));for(let i=n-2;i>=0;i--)g[i]=clamp(g[i],g[i+1]-L*d(i+1),g[i+1]+L*d(i+1)); // la pente reste respectée jusqu'au bout
 pts.forEach((p,i)=>p.g=p.y<WATER?p.y:g[i])}
function register(cls,a,b,pts){const path={cls,a,b,pts,cross:[]};PATHS.push(path);
 for(let i=0;i<pts.length-1;i++)addSeg({ax:pts[i].x,az:pts[i].z,bx:pts[i+1].x,bz:pts[i+1].z,w0:pts[i].w,w1:pts[i+1].w,g0:pts[i].g,g1:pts[i+1].g,wet:pts[i].y<WATER||pts[i+1].y<WATER,cls});
 for(let i=1;i<pts.length-1;i++)if(pts[i].y<WATER){let j=i;while(j+1<pts.length-1&&pts[j+1].y<WATER)j++;
  const A=pts[i-1],B=pts[j+1],L=Math.hypot(B.x-A.x,B.z-A.z);path.cross.push({i0:i-1,i1:j+1,len:L,kind:cls==='main'||L>9?'bridge':'stones'});i=j+1}}
// Après terrassement : hauteurs définitives, ponts et pierres de gué
function finalize(path){path.pts.forEach(p=>{p.y0=p.y;p.y=H(p.x,p.z)});
 for(const c of path.cross){const A=path.pts[c.i0],B=path.pts[c.i1],yaw=Math.atan2(B.z-A.z,B.x-A.x);
  if(c.kind==='bridge')BRIDGES.push({x:(A.x+B.x)/2,z:(A.z+B.z)/2,yaw,len:c.len+1.6,hw:Math.max(1.3,A.w/2+.5),y:Math.max(.35,A.y,B.y)+.1});
  else for(let t=.5;t<c.len;t+=1.4)STONES.push([A.x+Math.cos(yaw)*t+Math.sin(t*3)*.25,A.z+Math.sin(yaw)*t+Math.cos(t*3)*.25])}}
// Plus proche segment : {d: distance au centre, hw: demi-largeur, cls}
export function pathAt(x,z){const l=buckets.get((Math.floor(x/BK)+50)*200+Math.floor(z/BK)+50);if(!l)return null;let bm=1e9,hit=false;
 for(const s of l){const vx=s.bx-s.ax,vz=s.bz-s.az,t=clamp(((x-s.ax)*vx+(z-s.az)*vz)/(vx*vx+vz*vz||1),0,1),d=Math.hypot(x-s.ax-vx*t,z-s.az-vz*t),hw=(s.w0+(s.w1-s.w0)*t)/2;
  if(d-hw<bm){bm=d-hw;R.d=d;R.hw=hw;R.cls=s.cls;R.s=s;R.t=t;hit=true}}return hit?R:null}
// Terrassement : le terrain se fond dans le profil du chemin sur environ 2,4 fois sa demi-largeur (talus naturels)
function gradeAt(x,z){const l=buckets.get((Math.floor(x/BK)+50)*200+Math.floor(z/BK)+50);if(!l)return null;let sw=0,sh=0,mw=0;
 for(const s of l){if(s.wet)continue;const vx=s.bx-s.ax,vz=s.bz-s.az,t=clamp(((x-s.ax)*vx+(z-s.az)*vz)/(vx*vx+vz*vz||1),0,1),d=Math.hypot(x-s.ax-vx*t,z-s.az-vz*t),hw=(s.w0+(s.w1-s.w0)*t)/2,w=1-sm(hw*.8,hw*2.4,d);
  if(w>0){sw+=w;sh+=w*(s.g0+(s.g1-s.g0)*t);if(w>mw)mw=w}} // moyenne pondérée : pas de rupture là où deux chemins se rejoignent
 if(!mw)return null;GR.h=sh/sw;GR.w=mw;return GR}
// Hauteur marchable (pont, pierres, sinon terrain) : pour les futurs déplacements du joueur
export function groundY(x,z){for(const b of BRIDGES){const dx=x-b.x,dz=z-b.z,u=dx*Math.cos(b.yaw)+dz*Math.sin(b.yaw),v=-dx*Math.sin(b.yaw)+dz*Math.cos(b.yaw);if(Math.abs(u)<=b.len/2&&Math.abs(v)<=b.hw)return b.y+.05}
 for(const p of STONES)if(Math.hypot(x-p[0],z-p[1])<.6)return .1;return H(x,z)}
// Rues du village : mêmes segments que les chemins, sans terrassement (g = hauteur du sol)
export function addStreet(ctrl,w){const pts=[];for(let i=0;i<ctrl.length-1;i++){const[a,b]=[ctrl[i],ctrl[i+1]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2));for(let k=0;k<n;k++)pts.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}
 pts.push(ctrl[ctrl.length-1]);const q=pts.map(([x,z])=>{const y=H(x,z);return{x,z,w,y,g:y,y0:y}});register('street',{},{},q)}
export function planNetwork(pois){prepare();const S=SITES,near=p=>S.filter(s=>!s.hidden).reduce((b,s)=>Math.hypot(s.x-p.x,s.z-p.z)<Math.hypot(b.x-p.x,b.z-p.z)?s:b,S[0]);
 const E=[['main',S[0],S[1]],['main',S[1],S[3]],['main',S[1],S[2]],['main',S[3],S[4]],['main',S[1],S[5]],['main',S[2],S[6]], // exploration principale
  ['sec',S[0],S[6]],['sec',S[3],S[7]],['sec',S[7],S[4]],['ancient',S[7],S[5]],['main',S[1],S[8]],['sec',S[9],near(S[9])],['sec',S[10],near(S[10])],['sec',S[6],S[1]]];                                              // secondaire + ancienne route
 for(const k in pois.nodes)E.push([k==='vale'?'secret':'sec',pois.nodes[k],near(pois.nodes[k])]);                                // points d’intérêt
 const made=[];E.forEach(([cls,a,b],i)=>{const wp=cls==='main'?30:6,raw=astar(a,b,.8,wp)||astar(a,b,.95,wp); // les chemins secondaires acceptent un gué, les principaux préfèrent contourner ou bâtir un pont
  if(raw&&raw.length>1)made.push({cls,a,b,pts:shape(raw,a,b,cls,i)})});
 made.forEach(q=>grade(q.pts));made.forEach(q=>register(q.cls,q.a,q.b,q.pts));
 usePathGrade(gradeAt);PATHS.forEach(finalize);
 usePathField((x,z)=>{const r=pathAt(x,z);return r?Math.max(0,r.d-r.hw+2.1)*CF[r.cls]:1e9})}
