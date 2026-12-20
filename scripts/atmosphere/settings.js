// Paramètres d'ambiance PROJECT ECLIPSE : tout ce qu'on peut vouloir régler se trouve ici.
export const ENV={
 // Ambiances (aujourd'hui commutées à la main ; un futur cycle jour/nuit pourra les enchaîner)
 // top/hor : ciel haut/horizon · fog : brouillard · sun/si : soleil couleur/intensité · hc/gc/hi : lumière ambiante ciel/sol/intensité
 // sp : position du soleil · st : étoiles · fd : "nuit" (0 à 1) · cl : nuages · ei : éclat de l'éclipse
 presets:[
  {n:'Jour',top:0x3f86d6,hor:0xd6e8ff,fog:0xc4dcee,sun:0xffe9c4,si:1.15,hi:.8,hc:0xcfe6ff,gc:0x6a7a46,sp:[200,260,120],st:0,fd:0,cl:.45,ei:.25},
  {n:'Crépuscule',top:0x3a2f6e,hor:0xff9a62,fog:0xd9a38a,sun:0xff8a50,si:.95,hi:.55,hc:0xffc9a0,gc:0x6a4a3a,sp:[260,70,80],st:.4,fd:.3,cl:.55,ei:.6},
  {n:'Nuit',top:0x070b2a,hor:0x2a3770,fog:0x1b2650,sun:0x8fa8ff,si:.3,hi:.42,hc:0x6f86d0,gc:0x20264a,sp:[-150,200,100],st:1,fd:1,cl:.35,ei:1}],
 fog:{near:160,far:900},
 shadows:{on:true,range:[60,160],mapDesktop:2048,mapMobile:1024,bias:-.0004,normalBias:.5,nightOff:.55}, // une seule lumière projette des ombres, autour de la caméra
 mist:{amount:.5,top:14,height:26,dist:260},   // brume de vallée : sous top (m), épaisseur height, visible au-delà de dist
 sky:{cloudSpeed:.004,eclipseDir:[-.55,.32,-.77],eclipseSize:.085},
 wind:.9,            // balancement du feuillage (0 = aucun)
 zoneBlend:.07,      // vitesse de transition entre ambiances de zones
 pools:{day:.18,night:1},   // lueurs au sol des lanternes (intensité jour / nuit)
 particles:{on:true,range:130},
 weather:{state:'clair',fogMul:1,cloudMul:1},   // réservé : la météo viendra dans une mission future
 time:{mode:'manuel'}                           // réservé : cycle jour/nuit
};
// Ambiance par zone : couleur/intensité de brume (fog, fogW), de soleil (sun, sunW), de lumière ambiante (hemi, hemiW),
// multiplicateurs de lumière (sunMul, hemiMul), de portée du brouillard (near, far) et de brume de vallée (mist)
export const ZONE_STYLE={
 village:{fog:0xf4d9b0,fogW:.3,sun:0xffd7a0,sunW:.3,hemi:0xffe2bd,hemiW:.25,sunMul:1.06,hemiMul:1.08,near:1,far:1.15,mist:.5},
 camp:{fog:0xe8c9a0,fogW:.25,sun:0xffd0a0,sunW:.25,hemi:0xffdcb8,hemiW:.2,sunMul:1,hemiMul:1,near:.9,far:1,mist:.7},
 forest:{fog:0x9fc7b0,fogW:.4,sun:0xe8f0c0,sunW:.3,hemi:0xa8d4b8,hemiW:.35,sunMul:.82,hemiMul:.95,near:.7,far:.85,mist:1.1},
 mountain:{fog:0xbfd2ea,fogW:.45,sun:0xe8f0ff,sunW:.25,hemi:0xc8dcf5,hemiW:.3,sunMul:1,hemiMul:1,near:.8,far:.9,mist:1.3},
 mystic:{fog:0xb8a0e0,fogW:.5,sun:0xd8c8ff,sunW:.4,hemi:0xb8a8f0,hemiW:.4,sunMul:.8,hemiMul:.95,near:.6,far:.7,mist:1.2},
 cave:{fog:0x30384a,fogW:.7,sun:0x8aa0c0,sunW:.5,hemi:0x6a7a98,hemiW:.6,sunMul:.45,hemiMul:.55,near:.35,far:.45,mist:.2},
 dungeon:{fog:0x4a4258,fogW:.55,sun:0xb09ac0,sunW:.4,hemi:0x8a7aa8,hemiW:.5,sunMul:.6,hemiMul:.7,near:.5,far:.6,mist:.8},
 sanctuary:{fog:0xdfe8ff,fogW:.45,sun:0xfff0d0,sunW:.4,hemi:0xe0ecff,hemiW:.5,sunMul:1.1,hemiMul:1.15,near:1,far:1.2,mist:.4},
 events:{fog:0xf5d0e0,fogW:.3,sun:0xffe2c0,sunW:.3,hemi:0xffe0ec,hemiW:.3,sunMul:1.05,hemiMul:1.1,near:1,far:1.1,mist:.3},
 relay:{fog:0xe6d2b0,fogW:.25,sun:0xffd8a8,sunW:.25,hemi:0xffe4c4,hemiW:.2,sunMul:1,hemiMul:1.03,near:1,far:1.05,mist:.6},
 castle:{fog:0xb8c4dc,fogW:.35,sun:0xeef0ff,sunW:.25,hemi:0xc4d0ec,hemiW:.3,sunMul:1,hemiMul:.98,near:.85,far:1,mist:.8},
 view:{fog:0xd0e4ff,fogW:.2,sun:0xffffff,sunW:0,hemi:0xdceaff,hemiW:.2,sunMul:1.03,hemiMul:1.03,near:1.25,far:1.3,mist:.3}};
