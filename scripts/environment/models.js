// Modèles low-poly réutilisables : une géométrie fusionnée par variante, couleurs dans les sommets (aucune texture).
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3(),A=new THREE.Color(),B=new THREE.Color(),K=new THREE.Color(),G=[0,0,0];
function P(geo,c1,pos=G,sc=[1,1,1],rot=G,c2=c1){const g=geo.index?geo.toNonIndexed():geo.clone();g.deleteAttribute('uv');
 g.applyMatrix4(M4.compose(V.set(...pos),Q.setFromEuler(E.set(...rot)),S.set(...sc)));g.computeBoundingBox();
 const{min,max}=g.boundingBox,p=g.attributes.position,a=new Float32Array(p.count*3);A.set(c1);B.set(c2);
 for(let i=0;i<p.count;i++){K.copy(A).lerp(B,(p.getY(i)-min.y)/(max.y-min.y||1));a.set([K.r,K.g,K.b],i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
const cyl=(a,b,h,n=6)=>new THREE.CylinderGeometry(a,b,h,n,1),cone=(r,h,n=7,o=false)=>new THREE.ConeGeometry(r,h,n,1,o),ico=(r,d=0)=>new THREE.IcosahedronGeometry(r,d),oct=r=>new THREE.OctahedronGeometry(r,0);
const m=(...a)=>mergeGeometries(a.flat()),BARK=0x5e4532,MOSS=0x5c8c3e;
const canopy=(a,b)=>[[2.4,[0,4.7,0]],[1.6,[1.6,3.9,.5]],[1.5,[-1.4,4.1,-.7]],[1.3,[.2,6.1,-.2]]].map(([r,p])=>P(ico(r,1),a,p,[1,.88,1],G,b));
const roots=(r,n)=>Array.from({length:n},(_,i)=>{const a=i/n*6.283+.4;return P(cyl(.07*r,.28*r,1.1*r,4),BARK,[Math.cos(a)*.45*r,.15,Math.sin(a)*.45*r],[1,1,1],[Math.sin(a)*.9,0,-Math.cos(a)*.9])});
const blades=(n,r,h,lean,a,b,rad,seg)=>Array.from({length:n},(_,i)=>{const t=i/n*6.283+i*.7,hh=h*(.75+.25*((i*13)%4)/3),th=lean*(.6+.4*((i*37)%5)/4);
 return P(cone(rad,hh,seg,true),a,[Math.cos(t)*r,hh/2,Math.sin(t)*r],[1,1,1],[th*Math.sin(t),0,-th*Math.cos(t)],b)});
const bushP=[P(ico(.9,1),0x3b7437,[0,.55,0],[1,.8,1],G,0x68a043),P(ico(.65,1),0x437d3b,[.75,.38,.2],[1,.8,1],G,0x70a846),P(ico(.6,1),0x3b7437,[-.65,.36,-.3],[1,.8,1],G,0x68a043)];
const rockP=[P(ico(1),0x85807a,[0,.45,0],[1.25,.85,1],[.3,.5,.2],0xa39d92),P(ico(.6),0x7d7872,[1,.25,.4],[1,.8,1],G,0x9a948a)];
const mush=(cap,stem)=>m(P(cyl(.06,.09,.3,5),stem,[0,.15,0]),P(ico(.22),cap,[0,.33,0],[1,.6,1]),P(cyl(.04,.06,.2,5),stem,[.35,.1,.15]),P(ico(.15),cap,[.35,.22,.15],[1,.6,1]));
const lily=P(cyl(.7,.7,.05,8),0x3f8f4a,G,[1,1,1],G,0x5aa55c);
export const MODELS={
 pineTall:m(P(cyl(.22,.42,3.6),BARK,[0,1.8,0]),P(cone(2.4,4),0x28583c,[0,4.6,0],[1,1,1],G,0x3d7650),P(cone(1.9,3.6),0x2c5f41,[0,6.6,0],[1,1,1],G,0x41805a),P(cone(1.3,3),0x30684a,[0,8.4,0],[1,1,1],G,0x4a8a62)),
 pineYoung:m(P(cyl(.15,.28,2),BARK,[0,1,0]),P(cone(1.6,3),0x2f6a46,[0,3,0],[1,1,1],G,0x468a60),P(cone(1.05,2.4),0x347550,[0,4.6,0],[1,1,1],G,0x4f946a)),
 oakGreen:m(P(cyl(.3,.55,3.2),BARK,[0,1.6,0]),roots(1,3),canopy(0x3d7a3c,0x78b04a)),
 oakAutumn:m(P(cyl(.3,.55,3.2),BARK,[0,1.6,0]),roots(1,3),canopy(0xa8572c,0xdfa13f)),
 birch:m(P(cyl(.13,.2,5.2,5),0xddd7ca,[0,2.6,0]),P(ico(1.3,1),0x86b857,[0,5.2,0],[1,1.15,1],G,0xc2d86e),P(ico(.9,1),0x8fc05a,[.7,4.3,.3],[1,1,1],G,0xc8dd76)),
 ancient:m(P(cyl(.95,1.6,5.6,8),0x56402f,[0,2.8,0]),roots(2.2,6),P(ico(1.2),MOSS,[.5,.5,.3],[1.4,.5,1.2]),
  [[3.6,[0,8.6,0]],[2.6,[3,7,1]],[2.5,[-2.8,7.4,-1.2]],[2.2,[.5,10.5,-.5]]].map(([r,p])=>P(ico(r,1),0x2b6637,p,[1,.85,1],G,0x62a04c))),
 magical:m(P(cyl(.14,.3,2.6,5),0x6a4f6e,[0,1.3,0]),P(cyl(.12,.16,2.4,5),0x6a4f6e,[.35,3.7,0],[1,1,1],[0,0,-.25]),P(ico(2.1,1),0x2f9a98,[.4,5.5,0],[1,.8,1],G,0x8fe6d4),P(ico(1.3,1),0x7557c2,[1.8,4.6,.4],[1,.9,1],G,0xb99af2),P(ico(1.1,1),0x4aa7d6,[-1.2,4.9,-.6],[1,.9,1],G,0x9fdcf0)),
 orb:P(oct(.2),0x9ff6ff),
 bush:m(bushP),
 bushFlower:m(bushP,[[.5,.8,.4],[-.4,.7,.5],[.1,1,-.2],[-.7,.5,-.3]].map(p=>P(ico(.12),0xeec3d2,p))),
 shrub:m(P(cone(.55,1.1,5),0x6b7a45,[0,.55,0],[1,1,1],G,0x8f9a58),P(cone(.4,.8,5),0x74824b,[.5,.4,.2],[1,1,1],G,0x95a05c),P(cone(.35,.7,5),0x6b7a45,[-.45,.35,-.2],[1,1,1],G,0x8f9a58)),
 fern:m(blades(7,.2,1.2,.95,0x3a7a44,0x7ab85a,.13,4)),
 grass:m(blades(6,.1,.75,.3,0x4b8a3a,0x9ccb5c,.06,3)),
 grassTall:m(blades(6,.12,1.3,.25,0x5e8f48,0xc2d27a,.06,3)),
 flowers:[0xe8d36a,0xf1eee6,0xe58fb0,0xa98be0,0xe0764d].map(c=>m(P(cyl(.02,.025,.5,3),0x4d7d3a,[0,.25,0]),P(ico(.12),c,[0,.55,0],[1,.7,1]))),
 glowPlant:m(P(cyl(.03,.04,1,4),0x2f8f8a,[0,.5,0]),P(oct(.2),0x7ff0ff,[0,1.05,0],[1,1.3,1]),P(oct(.12),0xc79bff,[.25,.7,.1]),P(oct(.1),0x7ff0ff,[-.2,.55,-.1])),
 reed:m(blades(5,.12,2.2,.14,0x7d8c4b,0xa9b45f,.04,3),P(cyl(.07,.07,.35,5),0x5a3b28,[.1,2,0]),P(cyl(.07,.07,.35,5),0x5a3b28,[-.12,1.8,.05])),
 lily:[m(lily),m(lily,P(ico(.17),0xf3b6cb,[.1,.14,0]))],
 boulder:m(rockP),
 slab:P(ico(1),0x8a857c,[0,.3,0],[1.7,.5,1.2],[0,.4,0],0xa8a297),
 spire:m(P(cone(.75,2.4,5),0x7b7770,[0,1.2,0],[1,1,1],G,0xa29c92),P(cone(.45,1.4,5),0x817c75,[.75,.7,.25],[1,1,1],[0,0,-.12],0xa8a298)),
 mossy:m(rockP,P(ico(.85),MOSS,[0,.85,0],[1.1,.3,.9],G,0x78a650)),
 pebble:m(P(ico(.2),0x8a857a,[0,.1,0],[1,.7,1]),P(ico(.14),0x9a958a,[.3,.07,.1],[1,.7,1]),P(ico(.11),0x7f7a70,[-.2,.06,.2],[1,.7,1])),
 log:m(P(cyl(.38,.42,3.6,7),0x6a4a30,[0,.38,0],[1,1,1],[0,0,Math.PI/2],0x7c5a3c),P(ico(.5),MOSS,[.2,.78,0],[2.2,.25,.7])),
 stump:m(P(cyl(.45,.62,.7,7),0x6a4a30,[0,.35,0]),P(ico(.4),MOSS,[.2,.7,0],[1.3,.3,.9])),
 mushRed:mush(0xc8553d,0xe8dcc4),mushBrown:mush(0xa07a52,0xe8dcc4),mushGlow:mush(0x66e0ff,0xcfe9f2)};
export {P,m,G,cyl,ico,cone};

// États des arbres après la foudre : tronc carbonisé, souche et cendres
MODELS.burnt=m(P(cyl(.2,.42,3.4,6),0x16120f,[0,1.7,0],[1,1,1],G,0x2a211b),P(cyl(.06,.14,1.4,4),0x1a1410,[.35,3.2,0],[1,1,1],[0,0,.9]),P(cyl(.05,.12,1.1,4),0x1a1410,[-.3,2.7,.1],[1,1,1],[.2,0,-1]),P(cone(.2,.9,5),0x2a211b,[0,3.8,0],[1,1,1],[.25,0,.15]),P(cyl(1.4,1.4,.03,12),0x3a3633,[0,.02,0]));
MODELS.charStump=m(P(cyl(.32,.5,.55,7),0x1b1511,[0,.27,0],[1,1,1],G,0x2c231c),P(cyl(1.7,1.7,.03,12),0x4a4541,[0,.02,0]),P(ico(.4,0),0x2a2622,[0,.05,0],[1.8,.2,1.8]));
