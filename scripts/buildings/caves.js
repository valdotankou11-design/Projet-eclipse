// Grottes : vrai tunnel (parois, plafond irrégulier, sol, obscurité progressive), masses rocheuses irrégulières, variantes naturelle / ancienne / magique / profonde.
// Repère local : origine au sol de l’ouverture, l’extérieur est du côté +z, le tunnel s’enfonce vers -z.
import * as THREE from 'three';
import {P,G,cone} from '../environment/models.js';
import {rnd} from '../environment/scatter.js';
import {piece,put,B,Y,O,Co,GOLD,CY,IRON,ST} from './kit.js';
import {Rg,boxRing} from './kitSpecial.js';
const PI=Math.PI,STEP=2,M=14;
export const CFG={natural:{w0:3,w1:2.2,h0:4.2,h1:3.2,drop:.1,n:8,col:0x6b655e,fl:0x5a4f42,dark:.05},
 ancient:{w0:2.9,w1:2.6,h0:4.4,h1:4,drop:0,n:8,col:0x77726c,fl:0x6a655e,dark:.06},
 magic:{w0:4.6,w1:3.6,h0:9.4,h1:6.5,drop:0,n:9,col:0x4a4478,fl:0x3a3358,dark:.12},
 deep:{w0:3.4,w1:2.8,h0:7,h1:5.4,drop:.5,n:10,col:0x4f4a45,fl:0x3f3a35,dark:.03},
 portal:{w0:3.9,w1:3.6,h0:10.5,h1:8,drop:0,n:7,col:0x77726c,fl:0x5a5550,dark:.05}};
// masse rocheuse irrégulière (icosaèdre déformé) avec calotte de mousse
export function blob(r,c1=0x6b655e,c2=0x9a948a,mossy=true){const g=new THREE.IcosahedronGeometry(r,2),p=g.attributes.position,sd=rnd()*10;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=1+.24*(Math.sin(x/r*2.7+sd)*Math.sin(y/r*3.9+sd*1.7)+.6*Math.sin(z/r*3.3-sd));p.setXYZ(i,x*d*1.1,y*d*.85,z*d*1.05)}
 g.computeVertexNormals();const c=piece();c.s.push(P(g,c1,[0,r*.05,0],[1,1,1],G,c2));if(mossy&&rnd()<.55)c.s.push(O(0x5c8c3e,r*.15,r*.78,0,r*.45,[1.4,.35,1.1],0x78a650));return c}
function tunnelGeo(c,seed){const{n,w0,w1,h0,h1,drop,col,fl,dark}=c,pos=[],cl=[],ring=[],C1=new THREE.Color(col),C2=new THREE.Color(fl);
 const ns=(i,j,k)=>Math.sin(i*1.7+j*.9+seed+k)*.5+Math.sin(i*.6-j*2.3+seed*2)*.3+Math.sin(j*3.1+i*1.1)*.2;
 for(let i=0;i<=n;i++){const t=i/n,w=w0+(w1-w0)*t,h=h0+(h1-h0)*t,f=-c.drop*i,sh=i?Math.sin(i*.7+seed)*.5:0,pts=[];
  for(let j=0;j<=M;j++){const a=PI*(1-j/M);pts.push([sh+Math.cos(a)*w*(1+.16*ns(i,j,0)),Math.max(f,f+Math.sin(a)*h*(1+.12*ns(i,j,5))),-i*STEP])}
  ring.push({pts,b:1-(1-dark)*Math.pow(t,.7)})}
 const V=(p,col,b,v=1)=>{pos.push(...p);cl.push(col.r*b*v,col.g*b*v,col.b*b*v)};
 for(let i=0;i<n;i++){const A=ring[i],Bn=ring[i+1];for(let j=0;j<M;j++){const v=.85+.3*((i*7+j*3)%5)/4,p=A.pts[j],q=A.pts[j+1],r=Bn.pts[j],s=Bn.pts[j+1];
   V(p,C1,A.b,v);V(q,C1,A.b,v);V(r,C1,Bn.b,v);V(q,C1,A.b,v);V(s,C1,Bn.b,v);V(r,C1,Bn.b,v)}
  const La=A.pts[0],Ra=A.pts[M],Lb=Bn.pts[0],Rb=Bn.pts[M];V(La,C2,A.b);V(Ra,C2,A.b);V(Lb,C2,Bn.b);V(Ra,C2,A.b);V(Rb,C2,Bn.b);V(Lb,C2,Bn.b)}
 const E=ring[n],cx=E.pts.reduce((s,p)=>s+p[0],0)/(M+1),cy=E.pts.reduce((s,p)=>s+p[1],0)/(M+1),ce=[cx,cy+.4,-n*STEP-1.6];
 for(let j=0;j<M;j++){V(E.pts[j],C1,E.b);V(E.pts[j+1],C1,E.b);V(ce,C1,E.b*.25)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.computeVertexNormals();return{g,ring}}
export function caveInterior(variant='natural'){const c=CFG[variant],pc=piece(),seed=rnd()*10,{g,ring}=tunnelGeo(c,seed),S=pc.s,L=pc.g,dk=new THREE.Color(c.col).multiplyScalar(.6).getHex();S.push(g);
 for(let i=2;i<c.n;i+=2)for(const j of[5,9]){const p=ring[i].pts[j],len=.8+rnd()*.9;S.push(P(cone(.26,len,5),dk,[p[0],p[1]-len/2,p[2]],[1,1,1],[PI,0,0]))} // stalactites
 if(variant==='deep')for(let i=0;i<c.n;i++)S.push(B(0x6a655e,0,-c.drop*i-.04,-i*STEP-.3,c.w0*1.5,.2,.55)); // marches rocheuses
 if(variant==='ancient'||variant==='portal')for(const i of(variant==='portal'?[1,3,5]:[1,3,5])){for(let j=1;j<M;j+=2){const p=ring[i].pts[j],a=PI*(1-j/M);S.push(B(0x8d887e,p[0]*.97,p[1]*.97,p[2],.9,.7,.9,0xa8a298,[0,0,a-PI/2]))}
  if(variant==='ancient')L.push(B(0x3fa9b9,ring[i].pts[M/2][0],ring[i].pts[M/2][1]-.5,ring[i].pts[M/2][2]+.46,.4,.7,.05))}
 if(variant==='magic'){for(let k=0;k<18;k++){const i=1+Math.floor(rnd()*(c.n-1)),j=2+Math.floor(rnd()*(M-3)),p=ring[i].pts[j],a=PI*(1-j/M),s=.7+rnd()*.9;
   L.push(P(new THREE.OctahedronGeometry(1,0),k%2?0x66e0ff:0xb48cff,[p[0]*.94,p[1]*.94,p[2]],[.26*s,1.1*s,.26*s],[0,0,a+PI/2],0xe0ffff))}
  for(const z of[-3,-7,-11])L.push(Rg(.5,1.5,0x6a4acf,.04,16).translate(0,0,z))}
 return pc}
// encadrement de porte à l’intérieur du tunnel (donjon souterrain) ; les vantaux sont des pivots séparés
export function tunnelDoorway(){const c=piece();for(const s of[-1,1])c.s.push(B(0x8d887e,s*2.5,3.4,0,1.2,6.8,1.6,0xa8a298),B(0x6f6a64,s*2.5,.3,0,1.6,.6,2));
 c.s.push(B(0x77726c,0,7.1,0,6.4,1.2,1.7,0x8d887e),B(GOLD,0,7.9,0,1.1,.7,1.2),B(0x6f6a64,0,-.3,0,6,.6,1.6));c.g.push(B(CY,-2.5,3.4,.84,.3,2,.05),B(CY,2.5,3.4,.84,.3,2,.05),B(0x3fa9b9,0,7.1,.88,2,.4,.05));return c}
// portail magique (anneau + disque lumineux) pour la grotte magique
export function magicPortal(){const c=piece();c.s.push(Y(0x2e2a4a,0,-1.2,0,4.4,3,10),Y(0x3a3358,0,.3,0,4.2,.6,10,0x4a4478),...boxRing(3.1,22,.5,0x5a4a8a,0x8a7ac0,4.2));
 c.g.push(P(new THREE.CircleGeometry(2.75,28),0x6a3ac0,[0,4.2,.05],[1,1,1],G,0xc9a0ff),P(new THREE.CircleGeometry(1.4,20),0xb48cff,[0,4.2,.12],[1,1,1],G,0xf0e0ff),Rg(3.4,3.55,0x9a7aff,.62));
 for(let i=0;i<5;i++){const a=i/5*PI*2,k=.7+(i%3)*.35;c.g.push(P(new THREE.OctahedronGeometry(1,0),i%2?0x66e0ff:0xb48cff,[Math.cos(a)*3.6,.6+k,Math.sin(a)*3.6-.8],[.4*k,1.2*k,.4*k],[.15*(i-2),0,.2*(2-i)],0xe0ffff))}return c}
export function crystalCluster(){const c=piece();for(let i=0;i<6;i++){const a=i*1.3,k=.6+(i%3)*.5;c.g.push(P(new THREE.OctahedronGeometry(1,0),i%2?0x66e0ff:0xb48cff,[Math.cos(a)*.9*(i>0),k*1.1,Math.sin(a)*.9*(i>0)],[.35*k,1.5*k,.35*k],[.2*Math.cos(a),0,.25*Math.sin(a)],0xe0ffff))}return c}
