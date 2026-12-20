// Caméra de visualisation temporaire : modes tour | aerial | ground | free, avec transitions douces.
import * as THREE from 'three';
import {clamp} from '../world/noise.js';
import {HALF,H,SITES} from '../world/worldData.js';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export class ViewerCamera{
constructor(cam,dom){this.cam=cam;this.mode='tour';this.onMode=()=>{};this.keys={};this.ptrs=new Map();
this.tg=new THREE.Vector3(0,12,0);this.yaw=.6;this.pit=.45;this.dist=430;
this.g={tg:this.tg.clone(),yaw:.6,pit:.45,dist:430};
const P=this.ptrs,g=this.g;
dom.addEventListener('pointerdown',e=>{dom.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);this.manual()});
dom.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;
 if(P.size===1){g.yaw-=(e.clientX-p[0])*.005;g.pit=clamp(g.pit+(e.clientY-p[1])*.005,.03,1.45)}
 else if(P.size===2){const o=[...P.values()],od=Math.hypot(o[0][0]-o[1][0],o[0][1]-o[1][1]);p[0]=e.clientX;p[1]=e.clientY;
  const n=[...P.values()],nd=Math.hypot(n[0][0]-n[1][0],n[0][1]-n[1][1]);g.dist=clamp(g.dist*od/nd,8,900);return}
 p[0]=e.clientX;p[1]=e.clientY});
['pointerup','pointercancel'].forEach(t=>dom.addEventListener(t,e=>P.delete(e.pointerId)));
dom.addEventListener('wheel',e=>{e.preventDefault();g.dist=clamp(g.dist*(1+e.deltaY*.001),8,900);this.manual()},{passive:false});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();this.keys[k]=1;if('wasd'.includes(k)&&k.length===1)this.manual()});
addEventListener('keyup',e=>this.keys[e.key.toLowerCase()]=0)}
manual(){if(this.mode==='tour')this.setMode('free')}
setMode(m){const g=this.g;this.mode=m;
 if(m==='tour'){g.tg.set(0,12,0);g.dist=430;g.pit=.45}
 else if(m==='aerial'){g.tg.set(0,10,0);g.dist=560;g.pit=.95}
 else if(m==='ground'){const s=SITES[0];g.tg.set(s.x,s.y+5,s.z);g.yaw=this.yaw+wrap(2.8-this.yaw);g.pit=.1;g.dist=32}
 this.onMode(m)}
update(){const g=this.g,k=this.keys,tg=g.tg;if(this.mode==='tour')g.yaw+=.0025;
const sp=(k.shift?3:1)*(g.dist*.01+.4),fx=-Math.sin(g.yaw),fz=-Math.cos(g.yaw);
if(k.w){tg.x+=fx*sp;tg.z+=fz*sp}if(k.s){tg.x-=fx*sp;tg.z-=fz*sp}if(k.a){tg.x+=fz*sp;tg.z-=fx*sp}if(k.d){tg.x-=fz*sp;tg.z+=fx*sp}
tg.x=clamp(tg.x,-HALF,HALF);tg.z=clamp(tg.z,-HALF,HALF);if(k.w||k.a||k.s||k.d)tg.y=H(tg.x,tg.z)+4;
const e=.1;this.tg.lerp(tg,e);this.yaw+=(g.yaw-this.yaw)*e;this.pit+=(g.pit-this.pit)*e;this.dist+=(g.dist-this.dist)*e;
const cp=Math.cos(this.pit),c=this.cam,t=this.tg;
c.position.set(t.x+this.dist*cp*Math.sin(this.yaw),t.y+this.dist*Math.sin(this.pit),t.z+this.dist*cp*Math.cos(this.yaw));
c.position.y=Math.max(c.position.y,H(clamp(c.position.x,-HALF,HALF),clamp(c.position.z,-HALF,HALF))+2.5);c.lookAt(t)}}
