// Ombres du soleil : zone qui suit la caméra ; la direction vient de la position réelle du soleil (longues au lever et au coucher), coupées quand il est sous l'horizon.
import * as THREE from 'three';
import {ENV} from './settings.js';
export function setupShadows(renderer,sun,scene,size){renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 sun.castShadow=ENV.shadows.on;sun.shadow.mapSize.set(size,size);sun.shadow.bias=ENV.shadows.bias;sun.shadow.normalBias=ENV.shadows.normalBias;scene.add(sun.target)}
export function updateShadows(sun,focus,dist,on,dir){const r=THREE.MathUtils.clamp(dist*.35,ENV.shadows.range[0],ENV.shadows.range[1]),c=sun.shadow.camera;
 if(Math.abs(c.right-r)>4){c.left=-r;c.right=r;c.top=r;c.bottom=-r;c.near=10;c.far=900;c.updateProjectionMatrix()}
 const step=2*r/sun.shadow.mapSize.x,fx=Math.round(focus.x/step)*step,fz=Math.round(focus.z/step)*step;
 sun.target.position.set(fx,focus.y,fz);sun.position.set(fx,focus.y,fz).addScaledVector(dir,380);sun.castShadow=on&&dir.y>.03}
