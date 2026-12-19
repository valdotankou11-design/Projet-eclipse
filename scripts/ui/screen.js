// Plein écran et verrouillage en paysage (nécessite un geste de l’utilisateur).
const root=document.documentElement;
export const fullscreenSupported=()=>!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
export const isFullscreen=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
export async function enterFullscreen(){
  try{const f=root.requestFullscreen||root.webkitRequestFullscreen;if(f)await f.call(root,{navigationUI:'hide'})}catch{}
  try{await screen.orientation?.lock?.('landscape')}catch{}
}
export async function exitFullscreen(){try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{}}
export const toggleFullscreen=()=>isFullscreen()?exitFullscreen():enterFullscreen();
