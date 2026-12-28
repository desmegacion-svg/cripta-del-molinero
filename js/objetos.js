/* Equipo y objetos (SRD 3.5): armas y armaduras con sus calidades, objetos mágicos que se
   llevan puestos, pociones, pergaminos y varitas; quién puede usarlos y qué cambian en la hoja.
   El equipo va con el personaje, así que pasa de una aventura a otra:
   c.eq: lo que lleva puesto, por hueco (si falta, el equipo inicial de su clase, CL[].kit);
   c.bag: la mochila, {id: cantidad} (en las varitas, la cantidad son las cargas que quedan).
   Las pociones de curar heridas leves siguen en g.pots y el oro en g.gold.
   Ids: «espadaLarga», «espadaLarga*» (gran calidad), «espadaLarga+1»; «p:», «s:» y «v:»
   más el conjuro para pociones, pergaminos y varitas; o una clave de OBJ. */

/* Lo que se vende de armas y armaduras: precio normal en po. s: arma sencilla; si no, marcial. */
const APO={daga:{po:2,s:1},mazaLigera:{po:5,s:1},garrote:{po:0,s:1},mazaPesada:{po:12,s:1},lucero:{po:8,s:1},lanza:{po:2,s:1},baston:{po:0,s:1},
 espadaCorta:{po:10},cimitarra:{po:15},espadaLarga:{po:15},estoque:{po:20},hachaBatalla:{po:10},martilloGuerra:{po:12},hachaGrande:{po:20},espadon:{po:50},
 honda:{po:0,s:1},ballesta:{po:35,s:1},arcoCorto:{po:30},arcoLargo:{po:75}};
/* Calidades: gran calidad (+1 al ataque) y bonificador mágico (que ya la incluye). Precio extra en armas y armaduras. */
const QUAL={'':{n:'',l:'Normal',arma:0,arm:0},'*':{n:' de gran calidad',l:'Gran calidad',arma:300,arm:150},'+1':{n:' +1',l:'+1',arma:2300,arm:1150},'+2':{n:' +2',l:'+2',arma:8300,arm:4150}};

/* Objetos que se llevan puestos (h: hueco) y útiles que basta con tener (h vacío).
   ab: característica; res: salvaciones; desv: desvío; nat: armadura natural; braz: armadura; perc: percepción. */
const OBJ={
 capaRes1:{n:'Capa de resistencia +1',po:1000,h:'capa',res:1,t:'+1 a todas las salvaciones.'},
 capaRes2:{n:'Capa de resistencia +2',po:4000,h:'capa',res:2,t:'+2 a todas las salvaciones.'},
 braz1:{n:'Brazales de armadura +1',po:1000,h:'braz',braz:1,t:'+1 de armadura a la CA. No se suma a la armadura que lleves.'},
 braz2:{n:'Brazales de armadura +2',po:4000,h:'braz',braz:2,t:'+2 de armadura a la CA. No se suma a la armadura que lleves.'},
 anillo1:{n:'Anillo de protección +1',po:2000,h:'ani',desv:1,t:'+1 de desvío a la CA, también contra ataques de toque.'},
 anillo2:{n:'Anillo de protección +2',po:8000,h:'ani',desv:2,t:'+2 de desvío a la CA, también contra ataques de toque.'},
 amuNat1:{n:'Amuleto de armadura natural +1',po:2000,h:'cue',nat:1,t:'+1 de armadura natural a la CA.'},
 amuNat2:{n:'Amuleto de armadura natural +2',po:8000,h:'cue',nat:2,t:'+2 de armadura natural a la CA.'},
 ogro:{n:'Guanteletes de fuerza de ogro',po:4000,h:'man',ab:{fue:2},t:'+2 a la Fuerza.'},
 guaDes:{n:'Guantes de Destreza +2',po:4000,h:'man',ab:{des:2},t:'+2 a la Destreza.'},
 amuSal:{n:'Amuleto de salud +2',po:4000,h:'cue',ab:{con:2},t:'+2 a la Constitución: 1 PG más por nivel (el del nivel 1 cuenta doble en heroico) y +1 a Fortaleza.'},
 diaInt:{n:'Diadema de intelecto +2',po:4000,h:'cab',ab:{int:2},t:'+2 a la Inteligencia. No da puntos de habilidad.'},
 perSab:{n:'Periapto de Sabiduría +2',po:4000,h:'cue',ab:{sab:2},t:'+2 a la Sabiduría.'},
 capaCar:{n:'Capa de Carisma +2',po:4000,h:'capa',ab:{car:2},t:'+2 al Carisma.'},
 ioun:{n:'Piedra ioun rosa polvorienta',po:5000,h:'ioun',perc:1,t:'Gira alrededor de tu cabeza: +1 de percepción a la CA.'},
 antMin:{n:'Anteojos de visión minuciosa',po:1250,h:'ojo',sk:{bus:5},t:'+5 a Buscar.'},
 botElf:{n:'Botas élficas',po:2500,h:'pie',sk:{mov:5},t:'+5 a Moverse sigilosamente.'},
 capaElf:{n:'Capa élfica',po:2500,h:'capa',sk:{eso:5},t:'+5 a Esconderse.'},
 botZan:{n:'Botas de zancadas y brincos',po:5500,h:'pie',vel:3,sk:{sal:5},t:'+3 m de velocidad y +5 a Saltar.'},
 perla1:{n:'Perla de poder (nivel 1)',po:1000,perla:1,t:'Una vez al día recuperas un espacio de conjuro de nivel 1. Solo para quien prepara conjuros.'},
 perla2:{n:'Perla de poder (nivel 2)',po:4000,perla:2,t:'Una vez al día recuperas un espacio de conjuro de nivel 2. Solo para quien prepara conjuros.'},
 ganzuas:{n:'Ganzúas de gran calidad',po:100,sk:{abr:2,inu:2},t:'+2 a Abrir cerraduras y a Inutilizar mecanismo.'},
 escalada:{n:'Equipo de escalada',po:80,sk:{tre:2},t:'+2 a Trepar.'},
 laud:{n:'Laúd de gran calidad',po:100,sk:{itp:2},t:'+2 a Interpretar.'}};

/* Pociones que se venden (además de la de curar heridas leves). Todas en su nivel de lanzador mínimo. */
const POCS=['escFe','armMago','curarMod','toro','gracia','oso','robliza','borroso','invis','auxilio','curarGrav','heroismo','acelerar','despl'];
/* Varitas: se venden con las cargas que queden, de 10 en 10; el precio por carga es el de una varita llena entre 50. */
const VARS=['curarLev','proy','manos','dormir','enmar','miedo','curarMod','rayoAbr'],VLOT=10;
const CLMIN=[0,1,3,5],P_POC=[0,50,300,750],P_PER=[0,25,150,375],P_CAR=[0,15,90];
/* Nivel del conjuro en el objeto: pociones y varitas usan el nivel más bajo; el pergamino, el de tu clase. */
const potLv=id=>id==='heroismo'?3:SP[id].lv;

/* Huecos del equipo. Se pueden llevar dos anillos (el bonificador de desvío no se suma: vale el mayor). */
const SLOTS=[['m','Cuerpo a cuerpo'],['r','A distancia'],['arm','Armadura'],['sh','Escudo'],['cab','Cabeza'],['ojo','Ojos'],['cue','Cuello'],['capa','Hombros'],['braz','Brazos'],['man','Manos'],['ani','Dedo'],['ani2','Otro dedo'],['pie','Pies'],['ioun','En el aire']];

/* Ficha de un objeto por su id. k: arma, dist, arm, esc, obj, util, poc, per, var. */
function itemOf(id){const u=/^([psv]):(\w+)$/.exec(id||'');
 if(u){const sp=u[2],s=SP[sp];if(!s)return null;
  if(u[1]==='p'){const lv=potLv(sp);return{id,k:'poc',sp,lv,cl:CLMIN[lv],n:'Poción de '+low(s.n),po:P_POC[lv],t:itT(s.t,CLMIN[lv])}}
  if(u[1]==='v')return{id,k:'var',sp,lv:s.lv,cl:CLMIN[s.lv],n:'Varita de '+low(s.n),po:P_CAR[s.lv]*VLOT,t:itT(s.t,CLMIN[s.lv])};
  const lv=S&&S.c?spLv(sp,S.c.cls):s.lv;return{id,k:'per',sp,lv,cl:CLMIN[lv],n:'Pergamino de '+low(s.n),po:P_PER[lv],t:itT(s.t,CLMIN[lv])}}
 if(OBJ[id])return{id,k:OBJ[id].h?'obj':'util',...OBJ[id]};
 const m=/^(\w+?)(\*|\+\d)?$/.exec(id||'');if(!m)return null;const b=m[1],q=QUAL[m[2]||''],e=m[2]&&m[2]!=='*'?+m[2]:0,gc=m[2]?1:0;if(!q)return null;
 if(ARMS[b])return{id,b,k:ARMS[b].r?'dist':'arma',h:ARMS[b].r?'r':'m',n:ARMS[b].n+q.n,w:ARMS[b],e,gc,po:(APO[b]?APO[b].po:0)+q.arma};
 const a=ARMOR[b]||SHIELD[b];if(!a)return null;
 return{id,b,k:ARMOR[b]?'arm':'esc',h:ARMOR[b]?'arm':'sh',n:a.n+q.n,a,e,gc,po:a.po+q.arm}}
/* Descripción del conjuro con los números del objeto en vez de los de tu nivel. */
const itT=(t,cl)=>t.replace(/ Contra un muerto viviente, inflige.*$/,'').replace(/tu nivel de lanzador/g,cl).replace(/tu nivel/g,cl).replace(/(\d+) rondas? por nivel/g,cl===1?'1 ronda':cl+' rondas').replace(/1d6 (de \S+) por nivel/g,cl+'d6 $1');
const low=s=>s[0].toLowerCase()+s.slice(1);

/* Equipo puesto: el elegido o el inicial de la clase. */
const eqOf=c=>c.eq||{...CL[c.cls].kit};
/* Suma de lo que dan los objetos puestos y los útiles de la mochila. Los bonificadores del mismo tipo no se apilan. */
function eqSum(c){const o={ab:{},sk:{},res:0,desv:0,nat:0,braz:0,perc:0,vel:0};if(!c.eq&&!c.bag)return o;
 const E=c.eq||{},l=['cab','ojo','cue','capa','braz','man','ani','ani2','pie','ioun'].map(h=>OBJ[E[h]]);for(const id in c.bag||{})if(OBJ[id]&&!OBJ[id].h&&c.bag[id]>0)l.push(OBJ[id]);
 for(const x of l){if(!x)continue;for(const k of ['res','desv','nat','braz','perc','vel'])if(x[k])o[k]=Math.max(o[k],x[k]);
  for(const k in x.ab||{})o.ab[k]=Math.max(o.ab[k]||0,x.ab[k]);for(const k in x.sk||{})o.sk[k]=Math.max(o.sk[k]||0,x.sk[k])}
 return o}
/* Armadura y escudo puestos, con su bonificador mágico (e) y el penalizador ya corregido. */
function wornArm(c){const E=eqOf(c),f=id=>{const x=itemOf(id);return x&&x.a?{...x.a,n:x.n,e:x.e,acp:Math.min(0,x.a.acp+x.gc)||0}:null};return{arm:f(E.arm),sh:f(E.sh)}}

/* ---------- quién puede usar qué ---------- */
const PROF={/* a: armas (s sencillas, m también marciales, o una lista); x: además; ar: armaduras; es: escudos */
 barb:{a:'m',ar:'li',es:1},bard:{a:'s',x:['espadaLarga','estoque','espadaCorta','arcoCorto'],ar:'l'},cler:{a:'s',ar:'lip',es:1},
 drui:{a:['garrote','daga','baston','cimitarra','lanza','honda'],ar:'li',es:1,nomet:1},guer:{a:'m',ar:'lip',es:1},monk:{a:['garrote','ballesta','daga','baston','honda'],ar:''},
 pala:{a:'m',ar:'lip',es:1},expl:{a:'m',ar:'l',es:1},pica:{a:'s',x:['estoque','arcoCorto','espadaCorta'],ar:'l'},hech:{a:'s',ar:''},mago:{a:['garrote','daga','ballesta','baston'],ar:''}};
const ELFW=['espadaLarga','estoque','arcoCorto','arcoLargo'];
const PREP=['mago','cler','drui','pala','expl'];
/* Conjuros de la lista de la clase (o de su dominio), para pergaminos y varitas. */
const onList=(c,sp)=>(SP[sp].cl.includes(c.cls)||c.cls==='cler'&&DOM[c.domain]&&[1,2,3].some(l=>domSp(c,l)===sp))&&alOk(c,SP[sp].al);
/* Por qué no puede usar un objeto ('' si puede). */
function noUse(c,id){const x=itemOf(id),P=PROF[c.cls];if(!x)return'Objeto desconocido';
 if(x.k==='arma'||x.k==='dist')return x.b==='sinArmas'&&c.cls==='monk'||(Array.isArray(P.a)?P.a.includes(x.b):P.a==='m'||APO[x.b].s)||(P.x||[]).includes(x.b)||c.race==='elfo'&&ELFW.includes(x.b)?'':'Tu clase no sabe usar esta arma';
 if(x.k==='arm')return!P.ar.includes(x.a.t)?'Tu clase no sabe llevar esta armadura':P.nomet&&x.a.met?'Los druidas no pueden llevar metal':'';
 if(x.k==='esc')return!P.es?(c.cls==='bard'?'El escudo estorba tus conjuros':'Tu clase no sabe usar escudos'):P.nomet&&x.a.met?'Los druidas no pueden llevar metal':'';
 if(x.perla)return PREP.includes(c.cls)?'':'Solo para quien prepara conjuros';
 if(x.k==='var')return onList(c,x.sp)?'':'No está en la lista de conjuros de tu clase';
 if(x.k==='per'){if(!onList(c,x.sp))return'No está en la lista de conjuros de tu clase';const k=CL[c.cls].key;return calc(c).base[k]>=10+x.lv?'':`Necesitas ${ABN[k]} ${10+x.lv}`}
 return''}

/* ---------- ponerse y quitarse cosas ---------- */
const bagN=(c,id)=>(c.bag||{})[id]||0;
/* Copia siempre: así una copia del personaje para comparar no toca al original. */
function bagAdd(c,id,n=1){const b={...c.bag};b[id]=(b[id]||0)+n;if(b[id]<=0)delete b[id];c.bag=b}
/* Lo que se gana o se compra de una vez: una unidad, o diez cargas de una varita. */
const LOT=id=>id.startsWith('v:')?VLOT:1;
const slotFree=(c,x)=>x.h==='ani'?(!eqOf(c).ani?'ani':!eqOf(c).ani2?'ani2':'ani'):x.h;
const twoH=c=>{const x=itemOf(eqOf(c).m);return!!(x&&x.w&&x.w.h===2)};
/* Por qué no se puede equipar ahora ('' si se puede). */
function noEq(c,id){const x=itemOf(id);return!x||!x.h?'No se equipa':noUse(c,id)||(x.h==='sh'&&twoH(c)?'Tu arma ocupa las dos manos':'')}
function unequip(c,h){const E={...eqOf(c)},id=E[h];if(!id||id==='sinArmas')return;delete E[h];if(h==='m')E.m='sinArmas';c.eq=E;bagAdd(c,id)}
/* free: para comparar en la tienda, sin sacarlo de la mochila. */
function equip(c,id,free){const x=itemOf(id),h=slotFree(c,x);if(!free)bagAdd(c,id,-1);unequip(c,h);if(h==='m'&&x.w.h===2)unequip(c,'sh');c.eq={...eqOf(c),[h]:id}}
const withItem=(c,id)=>{const k={...c};equip(k,id,1);return k};

/* El equipo viaja en la copia de seguridad de cada escena (g.ck), para que «Volver a intentarlo» lo deje como estaba. */
const gearOf=c=>({eq:c.eq?{...c.eq}:null,bag:{...c.bag}});
function gearSet(c,o){if(!o)return;if(o.eq)c.eq={...o.eq};else delete c.eq;c.bag={...o.bag}}

/* ---------- usar pociones, pergaminos y varitas ---------- */
/* Mientras actúa un objeto, el nivel de lanzador y la CD son los suyos y no se gastan espacios. */
let ICAST=null;
function viaItem(x,f){ICAST={k:x.k,cl:x.cl,dc:10+x.lv+Math.floor(x.lv/2)};try{return f()}finally{ICAST=null}}
const USE_K=['poc','per','var'];
/* Consumibles de la mochila que el personaje puede usar. */
const usables=c=>Object.keys(c.bag||{}).filter(id=>{const x=itemOf(id);return x&&USE_K.includes(x.k)&&!noUse(c,id)}).sort((a,b)=>USE_K.indexOf(itemOf(a).k)-USE_K.indexOf(itemOf(b).k)||itemOf(a).lv-itemOf(b).lv);
/* Un pergamino de nivel superior al tuyo pide una prueba de nivel de lanzador (CD su nivel + 1). */
const perDC=(c,x)=>x.k==='per'&&casterLv(c)<x.cl?x.cl+1:0;
/* Lo que se puede usar fuera de combate. */
const OUTSP=['curarLev','curarMod','curarGrav','armMago','vest','vidaFalsa'];
const outOk=(id,sp)=>{const g=S.g;return sp==='armMago'?!g.mage:sp==='vest'?!g.vest:sp==='vidaFalsa'?!(g.thp>0):g.hp<maxHp()};
const leftTxt=(c,x)=>{const n=bagN(c,x.id);return x.k==='var'?`${n} carga${n===1?'':'s'}`:n>1?`tienes ${n}`:'tienes 1'};
/* Prueba para activar un pergamino difícil: true si sale. El pergamino no se gasta si falla. */
function perTry(x,log){const c=S.c,dc=perDC(c,x);if(!dc)return true;const r=d(20),b=casterLv(c),ok=r+b>=dc,l=`Activar el pergamino: d20 (${r}) ${sg(b)} = ${r+b} contra CD ${dc} → ${ok?'éxito':'fallo, pero no se gasta'}`;setDie(r,l);log(l);return ok}
/* Fuera de combate. */
function useOut(id){const c=S.c,g=S.g,x=itemOf(id);if(g.cmb||!x||!(bagN(c,id)>0)||noUse(c,id)||!OUTSP.includes(x.sp)||!outOk(id,x.sp))return;
 if(!perTry(x,glog)){toast('El pergamino no responde');return}
 bagAdd(c,id,-1);let t='';viaItem(x,()=>{if(x.sp==='armMago'){g.mage=true;t='Una armadura invisible te envuelve (+4 CA).'}else if(x.sp==='vest'){g.vest=true;t='Tu armadura brilla un instante (+1 CA).'}
  else if(x.sp==='vidaFalsa')t=`Ganas ${falseLife()} PG temporales.`;else t=`Recuperas ${heal(pdice(cureDice(x.sp)).t)} PG.`});glog(`Usas ${low(x.n)}. ${t}`);toast(t)}
/* En combate: beber provoca, leer un pergamino es como lanzar el conjuro y la varita no provoca. m: área ya apuntada. */
function useFight(id,m){const g=S.g,cm=g.cmb,c=S.c,x=itemOf(id);if(!cm||!x||!(bagN(c,id)>0)||noUse(c,id)||cm.map&&cm.t.ac){render();return}
 const sp=x.sp;
 if(cm.map&&AREA[sp]&&!m){cm.sel=null;cm.menu='';cm.aim={id:sp,it:id,c:viaItem(x,()=>autoAim(sp))};render(true);return}
 const r=viaItem(x,()=>{
  if(cm.map){const p=x.k==='poc'?preAct('pot'):m?(castOk(sp)?'':'fin'):preAct('cast',sp);if(p==='no')return'no';
   if(p==='fin')return ICAST.lost?'pierde':'fin'}
  return''});
 if(r==='no'){render();return}cm.menu='';cm.aim=null;
 if(r==='pierde'){bagAdd(c,id,-1);clog(`${x.n}: el conjuro se pierde.`)}
 else if(!r&&perTry(x,clog)){bagAdd(c,id,-1);clog(x.k==='poc'?`Bebes una ${low(x.n)}.`:`Usas ${x.k==='var'?'la':'el'} ${low(x.n)}.`);if(m)cm.ar=m;viaItem(x,()=>cast(sp));cm.ar=null}
 if(cm.map)afterAct(false);else afterP()}
/* Botones del menú de objetos en combate. */
function useBtns(e){const c=S.c,mp=S.g.cmb.map&&e;return usables(c).map(id=>{const x=itemOf(id),w=mp&&x.k!=='poc'?viaItem(x,()=>spWhy(x.sp,e)):'',dc=perDC(c,x);
 return`<button class="act t" data-a="item" data-v="${id}" ${w?'disabled':''}>${x.n}<small>${leftTxt(c,x)} · ${w||x.t+(dc?` Prueba de d20 ${sg(casterLv(c))} contra CD ${dc}.`:'')}</small></button>`}).join('')}
/* Botones fuera de combate: curaciones y protecciones que duran, y la perla de poder. */
function outBtns(){const g=S.g,c=S.c,l=usables(c).filter(id=>{const x=itemOf(id);return OUTSP.includes(x.sp)&&outOk(id,x.sp)}).map(id=>{const x=itemOf(id);return`<button data-a="xuse" data-v="${id}">Usar ${low(x.n)} (${bagN(c,id)})</button>`});
 for(const n of [1,2])if(pearlOk(n))l.push(`<button data-a="xperla" data-v="${n}">Perla de poder: recuperar un espacio de nivel ${n}</button>`);
 return l}
const pearlOk=n=>{const g=S.g;return bagN(S.c,'perla'+n)>0&&PREP.includes(S.c.cls)&&g.used[n]>0&&!(g.perla&&g.perla[n])};
function usePearl(n){const g=S.g;if(g.cmb||!pearlOk(n))return;g.used[n]--;g.perla={...g.perla,[n]:1};glog(`La perla de poder te devuelve un espacio de nivel ${n}.`);toast('Espacio recuperado')}

/* Texto del equipo para la hoja y para el DM. */
const eqList=c=>{const E=eqOf(c);return SLOTS.map(([h])=>E[h]&&itemOf(E[h])).filter(Boolean).map(x=>x.n)};
const bagList=c=>Object.keys(c.bag||{}).map(itemOf).filter(Boolean).map(x=>{const n=bagN(c,x.id);return x.k==='var'?`${low(x.n)} (${n} cargas)`:low(x.n)+(n>1?` (${n})`:'')});
