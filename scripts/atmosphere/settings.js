// Réglages d'ambiance PROJECT ECLIPSE : tout ce qu'on peut vouloir ajuster se trouve ici (aucun réglage dans les autres modules).
export const ENV={
 time:{start:10,dayLength:1440,paused:false,jump:2.5},     // heure de départ (0-24), secondes réelles pour 24 h de jeu, pause, durée des sauts de test
 quality:{level:'auto',auto:true},                          // 'low' | 'medium' | 'high' | 'auto' (ajustement selon la fluidité)
 fog:{near:160,far:900},
 shadows:{on:true,range:[60,160],bias:-.0004,normalBias:.5},
 mist:{amount:.5,top:14,height:26,dist:260,dawn:.8},        // brume de vallée ; dawn = renfort de brume au petit matin
 sky:{eclipseDir:[-.55,.32,-.77],eclipseSize:.085,eclipse:.9,sunSize:.05,moonSize:.042,cloudSpeed:.004},
 wind:{max:1,gust:.25},
 zoneBlend:.07,pools:{day:.18,night:1},particles:{on:true,range:130,scale:1},
 sim:{speed:1},                                              // vitesse de simulation de l'environnement (sol, feu, repousse, météo automatique) — outil de test
 temp:{day:6,night:-3,lapse:.03},                            // °C : variation jour/nuit et refroidissement par mètre d'altitude
 weather:{start:'clair',mode:'manuel',transition:12,autoTransition:.4, // mode : 'manuel' | 'auto' | 'neutre' ; durées de transition en secondes (auto : en heures de jeu)
  // part de temps visée pour chaque météo (somme = 1) et durée d'un épisode en heures de jeu [min,max]
  weights:{clair:.55,nuageux:.18,couvert:.10,bruine:.03,pluieLegere:.035,pluie:.025,pluieForte:.02,torrentielle:.01,brouillard:.03,neige:.01,orage:.01},
  duration:{clair:[5,11],nuageux:[2,5],couvert:[1.5,4],bruine:[1,3],pluieLegere:[1,3],pluie:[1,2.5],pluieForte:[.7,2],torrentielle:[.5,1.2],brouillard:[1,3],neige:[3,8],orage:[.5,1.2]},
  bias:{clair:1.18,nuageux:.63,couvert:.51,bruine:1.5,pluieLegere:1.03,pluie:1.53,pluieForte:.7,torrentielle:2.5,brouillard:3.83,neige:3.15,orage:11.52},                                                    // ajustements fins de la probabilité de choisir chaque météo (calés par simulation)
  stormGap:18},                                              // heures de jeu minimum entre deux orages
 ground:{N:128,perFrame:1024,rainWet:.07,rainMud:.035,rainPud:.045,dry:.0035,drySun:.010,seep:.0012,snowAcc:.012,meltT:.0004,meltSun:.0025,meltRain:.006,leaf:.1},
 fire:{burn:45,burnt:90,collapse:60,clear:40,regenDelay:900,grow:480,radius:9,spread:.004,max:5,ignite:.65,scarDecay:60}, // durées en secondes de simulation ; max = arbres brûlés par incident de foudre
 persist:{on:true,key:'eclipse.env.v1',every:15},
 audio:{on:true,volume:.35},
 precip:{near:[34,70],mid:[110,210],far:[300,430],floor:-12,height:[40,130,260],share:[.2,.3,.5],pix:[0,5,12]}}; // trois couches autour du point regardé : rayons (m), hauteurs, part des gouttes, longueur minimale à l'écran (px)
// Niveaux de qualité : nuages, étoiles, précipitations, ombres, particules
export const QUALITY={
 low:{layers:1,shade:0,milky:0,rain:7000,snow:3000,splash:0,shadowMap:1024,particles:.5},
 medium:{layers:2,shade:1,milky:0,rain:12000,snow:5000,splash:120,shadowMap:1024,particles:.8},
 high:{layers:2,shade:1,milky:1,rain:20000,snow:8000,splash:240,shadowMap:2048,particles:1}};
// Cycle de la journée : couleurs et lumière à chaque heure (interpolées en douceur). Lever du soleil à 6 h, coucher à 18 h.
// top/hor : ciel haut/horizon · fog : brouillard · sun : lumière du soleil · si : intensité · hc/gc/hi : lumière ambiante ciel/sol/intensité · st : étoiles · cloud : couleur des nuages éclairés
export const KEYS=[
 {h:0,top:0x050818,hor:0x141c3c,fog:0x141a38,sun:0x8fa8ff,si:0,hc:0x4a5f9a,gc:0x141a30,hi:.34,st:1,cloud:0x3a4466},
 {h:4.3,top:0x0a1030,hor:0x232d5a,fog:0x1d2548,sun:0x8fa8ff,si:0,hc:0x5062a0,gc:0x181e38,hi:.36,st:.95,cloud:0x45507a},
 {h:5.45,top:0x2a3a78,hor:0xd88a7a,fog:0xa08a9e,sun:0xff9a6a,si:.12,hc:0x8a8cc8,gc:0x3a3a50,hi:.46,st:.4,cloud:0xe8a0a0},
 {h:6,top:0x4a6ab0,hor:0xffb070,fog:0xe8b89a,sun:0xffa860,si:.55,hc:0xffd0a8,gc:0x6a5a40,hi:.6,st:.08,cloud:0xffc89a},
 {h:6.8,top:0x4f86d0,hor:0xffd9a8,fog:0xe6cfb0,sun:0xffd090,si:.95,hc:0xffe4c8,gc:0x6a6a44,hi:.72,st:0,cloud:0xfff0dc},
 {h:9,top:0x3f86d6,hor:0xcfe6ff,fog:0xc8dcee,sun:0xfff0d0,si:1.1,hc:0xd0e6ff,gc:0x6a7a46,hi:.8,st:0,cloud:0xffffff},
 {h:12,top:0x3a80d8,hor:0xd6e8ff,fog:0xc4dcee,sun:0xfff6e0,si:1.2,hc:0xcfe6ff,gc:0x6a7a46,hi:.82,st:0,cloud:0xffffff},
 {h:15.5,top:0x3f86d0,hor:0xd8e6f4,fog:0xd0dcea,sun:0xffecc8,si:1.1,hc:0xd4e4f8,gc:0x6a7a46,hi:.78,st:0,cloud:0xfffaf0},
 {h:17.2,top:0x4a7cc0,hor:0xf4d6a8,fog:0xe6d0b0,sun:0xffc080,si:.9,hc:0xffe0bc,gc:0x6a5a40,hi:.7,st:0,cloud:0xffe6c4},
 {h:18,top:0x4a4f98,hor:0xff8a50,fog:0xe0987a,sun:0xff7a40,si:.5,hc:0xffb890,gc:0x5a4436,hi:.55,st:.12,cloud:0xff9a6a},
 {h:18.7,top:0x2c2a68,hor:0xd8607a,fog:0xa0708a,sun:0xff6a50,si:.1,hc:0x9a80b8,gc:0x3a3046,hi:.46,st:.5,cloud:0xd07a90},
 {h:19.6,top:0x12163e,hor:0x4a4a80,fog:0x2e3560,sun:0x6f86d0,si:0,hc:0x6a7ab8,gc:0x20264a,hi:.4,st:.9,cloud:0x56608c},
 {h:22,top:0x070b24,hor:0x1d2850,fog:0x18204a,sun:0x8fa8ff,si:0,hc:0x5062a0,gc:0x181e38,hi:.36,st:1,cloud:0x3e4870},
 {h:24,top:0x050818,hor:0x141c3c,fog:0x141a38,sun:0x8fa8ff,si:0,hc:0x4a5f9a,gc:0x141a30,hi:.34,st:1,cloud:0x3a4466}];
// 11 périodes de la journée (h : début ; j : heure utilisée quand on saute à cette période)
export const PERIODS=[{h:3,n:'Fin de nuit',j:4},{h:5,n:'Aube',j:5.5},{h:6,n:'Lever du soleil',j:6.25},{h:7.2,n:'Matin',j:9},{h:11.5,n:'Midi',j:12},{h:13.5,n:'Après-midi',j:15},
 {h:16.5,n:'Fin d’après-midi',j:17},{h:17.6,n:'Coucher du soleil',j:18},{h:18.5,n:'Crépuscule',j:18.8},{h:19.5,n:'Début de nuit',j:20.5},{h:21.5,n:'Nuit profonde',j:0}];
// États météo. cover/dark : couverture et noirceur des nuages · grey : ciel grisé · sunMul/hemiMul : lumière directe/ambiante · fog : portée du brouillard (<1 = plus dense)
// mist/mistTop : brume de vallée · rain/snow : précipitations · wind : vent (0 à 1) · wet : humidité visée · snowAcc : accumulation de neige visée · bolt : éclairs
export const WEATHER={
 clair:{label:'Dégagé',cover:.16,dark:0,grey:0,sunMul:1,hemiMul:1,fog:1,mist:1,mistTop:14,rain:0,snow:0,wind:.25,wet:0,snowAcc:0,bolt:0,temp:15},
 nuageux:{label:'Partiellement nuageux',cover:.5,dark:.05,grey:.1,sunMul:.92,hemiMul:1,fog:.95,mist:1.1,mistTop:14,rain:0,snow:0,wind:.4,wet:0,snowAcc:0,bolt:0,temp:13},
 couvert:{label:'Ciel couvert',cover:.92,dark:.35,grey:.55,sunMul:.3,hemiMul:1.06,fog:.8,mist:1.3,mistTop:16,rain:0,snow:0,wind:.5,wet:0,snowAcc:0,bolt:0,temp:10},
 bruine:{label:'Bruine',cover:.9,dark:.3,grey:.5,sunMul:.33,hemiMul:1.03,fog:.82,mist:1.3,mistTop:16,rain:.15,snow:0,wind:.3,wet:.35,snowAcc:0,bolt:0,temp:9},
 pluieLegere:{label:'Pluie légère',cover:.94,dark:.45,grey:.65,sunMul:.25,hemiMul:.98,fog:.7,mist:1.5,mistTop:18,rain:.35,snow:0,wind:.45,wet:.6,snowAcc:0,bolt:0,temp:8},
 pluie:{label:'Pluie',cover:.97,dark:.58,grey:.72,sunMul:.2,hemiMul:.95,fog:.6,mist:1.65,mistTop:19,rain:.6,snow:0,wind:.6,wet:.85,snowAcc:0,bolt:0,temp:7},
 pluieForte:{label:'Pluie forte',cover:1,dark:.72,grey:.8,sunMul:.14,hemiMul:.9,fog:.5,mist:1.8,mistTop:20,rain:.85,snow:0,wind:.75,wet:1,snowAcc:0,bolt:0,temp:7},
 torrentielle:{label:'Pluie torrentielle',cover:1,dark:.85,grey:.88,sunMul:.09,hemiMul:.84,fog:.4,mist:2.2,mistTop:24,rain:1.1,snow:0,wind:.9,wet:1,snowAcc:0,bolt:0,temp:6},
 orage:{label:'Orage',cover:1,dark:.95,grey:.85,sunMul:.07,hemiMul:.78,fog:.42,mist:2,mistTop:22,rain:1,snow:0,wind:1,wet:1,snowAcc:0,bolt:1,temp:8},
 brouillard:{label:'Brouillard',cover:.5,dark:.1,grey:.35,sunMul:.55,hemiMul:1.08,fog:.26,mist:3.2,mistTop:34,rain:0,snow:0,wind:.1,wet:.15,snowAcc:0,bolt:0,temp:5},
 neige:{label:'Neige',cover:.95,dark:.35,grey:.6,sunMul:.3,hemiMul:1.12,fog:.55,mist:1.6,mistTop:18,rain:0,snow:1,wind:.4,wet:0,snowAcc:1,bolt:0,temp:-9}};
// Ambiance par zone : couleur de brouillard/soleil/ambiante, multiplicateurs de lumière, de portée de brouillard, de brume, de vent (windMul), de précipitations (precip) et abri (shelter : 1 = aucune météo)
export const ZONE_STYLE={
 village:{fog:0xf4d9b0,fogW:.3,sun:0xffd7a0,sunW:.3,hemi:0xffe2bd,hemiW:.25,sunMul:1.06,hemiMul:1.08,near:1,far:1.15,mist:.5},
 camp:{fog:0xe8c9a0,fogW:.25,sun:0xffd0a0,sunW:.25,hemi:0xffdcb8,hemiW:.2,sunMul:1,hemiMul:1,near:.9,far:1,mist:.7},
 forest:{fog:0x9fc7b0,fogW:.4,sun:0xe8f0c0,sunW:.3,hemi:0xa8d4b8,hemiW:.35,sunMul:.82,hemiMul:.95,near:.7,far:.85,mist:1.1,windMul:.6,precip:.8},
 mountain:{fog:0xbfd2ea,fogW:.45,sun:0xe8f0ff,sunW:.25,hemi:0xc8dcf5,hemiW:.3,sunMul:1,hemiMul:1,near:.8,far:.9,mist:1.3,windMul:1.5,precip:1.1},
 mystic:{fog:0xb8a0e0,fogW:.5,sun:0xd8c8ff,sunW:.4,hemi:0xb8a8f0,hemiW:.4,sunMul:.8,hemiMul:.95,near:.6,far:.7,mist:1.2},
 cave:{fog:0x30384a,fogW:.7,sun:0x8aa0c0,sunW:.5,hemi:0x6a7a98,hemiW:.6,sunMul:.45,hemiMul:.55,near:.35,far:.45,mist:.2,windMul:0,precip:0,shelter:1},
 dungeon:{fog:0x4a4258,fogW:.55,sun:0xb09ac0,sunW:.4,hemi:0x8a7aa8,hemiW:.5,sunMul:.6,hemiMul:.7,near:.5,far:.6,mist:.8,windMul:.3,precip:.4,shelter:.6},
 sanctuary:{fog:0xdfe8ff,fogW:.45,sun:0xfff0d0,sunW:.4,hemi:0xe0ecff,hemiW:.5,sunMul:1.1,hemiMul:1.15,near:1,far:1.2,mist:.4,windMul:.8},
 events:{fog:0xf5d0e0,fogW:.3,sun:0xffe2c0,sunW:.3,hemi:0xffe0ec,hemiW:.3,sunMul:1.05,hemiMul:1.1,near:1,far:1.1,mist:.3},
 relay:{fog:0xe6d2b0,fogW:.25,sun:0xffd8a8,sunW:.25,hemi:0xffe4c4,hemiW:.2,sunMul:1,hemiMul:1.03,near:1,far:1.05,mist:.6},
 castle:{fog:0xb8c4dc,fogW:.35,sun:0xeef0ff,sunW:.25,hemi:0xc4d0ec,hemiW:.3,sunMul:1,hemiMul:.98,near:.85,far:1,mist:.8,windMul:1.2},
 view:{fog:0xd0e4ff,fogW:.2,sun:0xffffff,sunW:0,hemi:0xdceaff,hemiW:.2,sunMul:1.03,hemiMul:1.03,near:1.25,far:1.3,mist:.3,windMul:1.3}};
