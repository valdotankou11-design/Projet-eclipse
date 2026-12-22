// Particules d'ambiance, peu nombreuses et visibles seulement près de la caméra : poussières, lucioles, braises, étincelles, brillances magiques.
import * as THREE from 'three';
import {H,SITES} from '../world/worldData.js';
import {ENV} from './settings.js';
export function planParticles({PLACES,POIS}){const S=[],at=(x,z,o)=>S.push({x,z,y:H(x,z),range:ENV.particles.range,...o});
 S.push({follow:true,r:45,h:12,n:60,color:0xfff2c0,size:2,op:.7,mode:'drift',when:(n,b)=>(1-n)*b.forest*.9});                                   // poussière dorée sous les arbres, de jour
 S.push({follow:true,r:70,h:5,n:90,color:0xfff2a0,size:3,op:.9,mode:'drift',when:(n,b)=>n*(.25+b.forest*.6+b.my+b.wet*.5)});                    // lucioles, de nuit
 for(const p of PLACES){
  if(p.type==='sanctuary')at(p.x,p.z,{r:12,h:16,n:36,color:0xffe29a,size:2.6,op:.8,mode:'rise',when:n=>.55+.45*n});
  else if(p.id==='event_plaza')at(p.x,p.z,{r:15,h:9,n:40,color:0xffd98a,size:2.4,op:.8,mode:'drift',when:n=>.45+.55*n});
  else if(p.id==='dungeon_ancient'){const a=p.trigger;at(a.x,a.z,{r:6,h:10,n:18,color:0xffa24a,size:2.4,op:.8,mode:'rise',when:n=>.6+.4*n})}
  else if(p.type==='cave'||p.type==='dungeon'){const a=p.trigger;if(a)at(a.x,a.z,{r:4,h:6,n:14,color:p.variant==='magic'?0xb48cff:0xaec4d8,size:2.2,op:.55,mode:p.variant==='magic'?'rise':'drift',when:()=>.8})}}
 for(const p of POIS)if(p.t==='glade'||p.t==='vale'||p.t==='finger')at(p.x,p.z,{r:9,h:6,n:20,color:0xb48cff,size:2.4,op:.8,mode:'drift',when:n=>.5+.5*n});
 for(const s of SITES){if(s.n==='Village central')at(s.x,s.z,{r:14,h:8,n:22,color:0xffe6b8,size:2,op:.6,mode:'drift',when:n=>(1-n)*.7});if(s.n==='Monolithe')at(s.x,s.z,{r:6,h:30,n:18,color:0x7fd8ff,size:2.4,op:.8,mode:'rise',when:n=>.5+.5*n})}
 return S}
export function createParticles(scene,specs){const list=specs.map(s=>{const geo=new THREE.BufferGeometry(),pos=new Float32Array(s.n*3),seed=Array.from({length:s.n},()=>Math.random()*10);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const mat=new THREE.PointsMaterial({color:s.color,size:s.size||2.2,sizeAttenuation:false,transparent:true,opacity:s.op||.8,depthWrite:false,blending:THREE.AdditiveBlending}),pts=new THREE.Points(geo,mat);pts.frustumCulled=false;pts.visible=false;scene.add(pts);return{s,geo,pos,seed,mat,pts}});
 return{count:list.length,update(t,focus,night,bio){for(const e of list){const s=e.s;let ax=s.x,az=s.z,ay=s.y;if(s.follow){ax=focus.x;az=focus.z;ay=H(ax,az)+.4}
   const m=s.when(night,bio),vis=ENV.particles.on&&m>.02&&(s.follow||Math.hypot(focus.x-ax,focus.z-az)<s.range);e.pts.visible=vis;if(!vis)continue;e.mat.opacity=Math.min(1,(s.op||.8)*m);
   for(let i=0;i<s.n;i++){const sd=e.seed[i],a=sd*6.283+t*(s.mode==='rise'?.15:.12)*(1+sd%.5),rr=s.r*(.25+.75*((sd*7.3)%1));
    const y=s.mode==='rise'?ay+((sd*3.1+t*(.05+(sd%.3)*.1))%1)*s.h:ay+((sd*5.7)%1)*s.h+Math.sin(t*.7+sd*9)*.6;e.pos[i*3]=ax+Math.cos(a)*rr;e.pos[i*3+1]=y;e.pos[i*3+2]=az+Math.sin(a)*rr}
   e.geo.setDrawRange(0,Math.ceil(s.n*ENV.particles.scale));e.geo.attributes.position.needsUpdate=true}}}}
