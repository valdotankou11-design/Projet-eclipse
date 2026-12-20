// Audit géométrique : emprise réelle (boîte orientée) de chaque pièce du LAYOUT, recherche des intersections et des espaces trop étroits.
import * as THREE from 'three';
import * as K from '../buildings/kit.js';
export const FLAT=new Set(['plaza','eventPlazaFloor','slotFrame','slotRing','garland','fireRing']);
export function boxOf(it,lib=K){const p=it.piece||(it.fn||lib[it.k])(...it.a),b=new THREE.Box3();for(const g of[...p.s,...(p.g||[])]){g.computeBoundingBox();b.union(g.boundingBox)}
 const s=it.s||1,lcx=(b.min.x+b.max.x)/2*s,lcz=(b.min.z+b.max.z)/2*s,c=Math.cos(it.ry),sn=Math.sin(it.ry);
 return{it,cx:it.x+c*lcx+sn*lcz,cz:it.z-sn*lcx+c*lcz,hx:(b.max.x-b.min.x)/2*s,hz:(b.max.z-b.min.z)/2*s,ry:it.ry,y0:it.y+b.min.y*s,y1:it.y+b.max.y*s,p}}
// profondeur de pénétration 2D (SAT) entre deux rectangles orientés, 0 si séparés
export function pen(a,b,m=0){const ax=[[Math.cos(a.ry),-Math.sin(a.ry)],[Math.sin(a.ry),Math.cos(a.ry)],[Math.cos(b.ry),-Math.sin(b.ry)],[Math.sin(b.ry),Math.cos(b.ry)]];let best=1e9;
 for(const[x,z]of ax){const ra=a.hx*Math.abs(x*Math.cos(a.ry)-z*Math.sin(a.ry))+a.hz*Math.abs(x*Math.sin(a.ry)+z*Math.cos(a.ry))+m,rb=b.hx*Math.abs(x*Math.cos(b.ry)-z*Math.sin(b.ry))+b.hz*Math.abs(x*Math.sin(b.ry)+z*Math.cos(b.ry))+m,d=Math.abs((a.cx-b.cx)*x+(a.cz-b.cz)*z),o=ra+rb-d;if(o<=0)return 0;best=Math.min(best,o)}return best}
export const overlaps=(a,b,m=0)=>(a.y1<b.y0||b.y1<a.y0)?0:pen(a,b,m);
export function auditLayout(items,{margin=0,tol=.3,lib=K,skip=()=>false}={}){const boxes=items.filter(i=>!FLAT.has(i.k)).map(i=>boxOf(i,lib)),out=[];
 for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];if(skip(a.it,b.it))continue;const d=overlaps(a,b,margin/2);if(d>tol)out.push({a:a.it.k,b:b.it.k,ax:+a.it.x.toFixed(0),az:+a.it.z.toFixed(0),bx:+b.it.x.toFixed(0),bz:+b.it.z.toFixed(0),depth:+d.toFixed(1),cl:a.it.cl+'/'+b.it.cl})}
 return out.sort((p,q)=>q.depth-p.depth)}
