/* Valdehondo, la base de la campaña: el mapa del pueblo, los vecinos y los encargos.
   Las tres aventuras enlazadas están en js/campana.js.

   El estado va con la partida, en g.vh, y pasa de una aventura a otra del mismo personaje:
   cap: capítulos terminados (0 a 3) · f: decisiones que se recuerdan (VHF) ·
   enc: encargos (1 prometido, 2 terminado) · fuera: true si vuelve de una salida.
   La actitud de cada vecino no se guarda aquí: es la del Diario (g.mem.pnj, js/memoria.js).
   Así, lo que se consigue hablando con el DM con IA también cuenta en las escenas escritas.

   Campos que añade a las escenas (N): av: a qué aventura pertenece (AVS, para el DM) ·
   x(): HTML entre el texto y las opciones · ex(): salidas que puede abrir el DM ·
   pi(): pistas que puede dar (PISTAS) · pxm: PX que puede dar el DM en la escena. */

const vhNew=()=>({cap:0,f:{},enc:{},fuera:false});
const vhF=()=>S.g.vh.f;
const VALLE='Valdehondo';
/* Actitud de un vecino según el Diario: 0 hostil, 1 desconfiado, 2 neutral, 3 amistoso, 4 aliado. */
const trato=n=>{const q=S.g.mem&&S.g.mem.pnj.find(x=>mkey(x.n)===mkey(n));return q?ACTS.indexOf(q.act):2};
const amigo=n=>trato(n)>=3;
const recuerda=(n,act,nota)=>memSave(S.g,{personas:[{nombre:n,actitud:act,nota}]},VALLE);
/* Cambia la actitud d pasos y anota por qué. */
const gana=(n,d,nota)=>recuerda(n,ACTS[Math.max(0,Math.min(4,trato(n)+d))],nota);
const hecho=t=>memSave(S.g,{hechos:[t]},VALLE);
const promete=(t,e='abierta')=>memSave(S.g,{promesas:[{texto:t,estado:e}]},VALLE);
const ganaPx=n=>{S.g.xp+=n;return` <b>+${n} PX</b>`};
const nomPj=()=>esc(S.c.name||'forastero');

/* Empieza la campaña (o vuelve a ella) con la partida actual. Las partidas de antes de que
   existiera saben cómo acabó el molino por el Diario. */
function vhStart(){const g=S.g;if(!g.vh){g.vh=vhNew();const m=memOf(g).pnj.find(x=>mkey(x.n)==='morvan');g.vh.f.rindio=g.f.rindio||(m&&/se rindio/.test(mkey(m.t)))?1:0;
  if(!memOf(g).pnj.some(x=>mkey(x.n)==='irene malvar'))memSave(g,{personas:[{nombre:'Irene Malvar',actitud:'amistoso',nota:'Alcaldesa de Valdehondo.'}]},VALLE)}
 g.vh.fuera=true;go('valde')}
const molinoHecho=g=>!!g.vh||!!g.mem&&g.mem.av.some(a=>a.t==='La cripta del molinero'&&a.fin==='lograda');
/* Descanso entre salidas: PG, conjuros, usos diarios, lobo y segundo aliento. */
function vhDescansa(){const g=S.g;rest();heal(999);g.shk=0;g.lost=false;g.comp=S.c.cls==='drui'?compSt(S.c).hp:0;g.sw=S.c.hero!==false?1:0}
/* Un respiro en mitad de una salida, una sola vez cada uno: todo, o la mitad de los PG perdidos. */
const respiro=(k,l,txt,node,todo)=>S.g.f[k]?[]:[rO(l,txt,node,()=>{S.g.f[k]=1;if(todo)vhDescansa();else heal(Math.ceil((maxHp()-S.g.hp)/2))},todo?'Recuperas PG, conjuros y usos diarios':'Recuperas la mitad de los PG perdidos')];
/* Sale del pueblo hacia una aventura o un encargo. */
function vhSale(n){const g=S.g;vhDescansa();g.f={};g.vh.fuera=true;go(n)}

/* ---------- decisiones que se recuerdan ----------
   Texto para el DM: solo lo que el personaje sabe. */
const VHF={rindio:'Morvan se rindió en el molino y está preso en el calabozo de Valdehondo.',
 fiebre:'Sabe que, hace veinte años, el concejo tapió el molino con el molinero Anselmo y los enfermos dentro para frenar la fiebre gris.',
 fiebrePub:'Contó en la posada lo del molino tapiado: todo el pueblo habla de ello.',
 nombre:'Sabe que a un muerto alzado se le puede dar descanso llamándolo por su nombre.',
 lobos:'Salvó a los lobos del robledal en lugar de matarlos.',cancion:'Conoce la canción de cuna que cantaba la señora de la harina.',
 morvanLibre:'Dio a Morvan la oportunidad de reparar el daño cavando tumbas, sin cadenas.',morvanTumba:'Dio sepultura a Morvan con su nombre.',morvanSin:'Dejó sin enterrar el cuerpo de Morvan.',
 cuerpos:'Devolvió a sus familias los cuerpos robados.',rufoLibre:'Dejó marchar a Rufo Tresdedos, que le debe la vida.',rufoPreso:'Entregó a Rufo Tresdedos a la justicia.',rufoMuerto:'Mató a Rufo Tresdedos.',
 sabela:'Sabe que quien enseñó a Morvan es Sabela, la viuda del molinero Anselmo.',odon:'Sacó con vida de la abadía hundida al hermano Odón.',carta:'Tiene la última carta de Anselmo a Sabela.',
 libroQuemado:'Quemó el Libro de las Cenizas.',libro:'Tiene en su poder el Libro de las Cenizas.',hablo:'Habló con Sabela a través de un muerto y la escuchó.',
 confesion:'Irene confesó ante todo el pueblo lo que se hizo con el molino.',gasparMuerto:'Gaspar, el posadero, murió en el incendio de la posada durante la noche de la molienda.',
 paz:'Convenció a Sabela de que dejara descansar a Anselmo.',sabelaPresa:'Entregó a Sabela a la justicia.',sabelaVela:'Permitió que Sabela se quedara a velar la tumba de Anselmo.',sabelaMuerta:'Sabela murió en el molino.'};
const vhSabe=()=>Object.keys(VHF).filter(k=>vhF()[k]).map(k=>'- '+VHF[k]).join('\n');

/* ---------- encargos ----------
   cap: capítulo a partir del que aparece; si(): condición extra. */
const ENC={
 sotano:{t:'Ruidos bajo la posada',q:'Gaspar',l:'posada',cap:0,ini:'e_sotano',pro:'Averiguar qué araña bajo el suelo de la posada de Gaspar.',
  pide:'Gaspar baja la voz y señala el suelo con el pulgar: —Hay algo ahí abajo. Araña toda la noche. Ya me ha vaciado dos barriles y no soy capaz de bajar solo. Si me lo quitas de encima, no volverás a pagar una cama en esta casa.'},
 rebano:{t:'Ovejas sin sangre',q:'Nuño',l:'corral',cap:0,ini:'e_rebano',pro:'Descubrir qué mata las ovejas de Nuño.',
  pide:'—Cuatro ovejas en una semana —dice Nuño, sin levantar la vista de su cayado—. Los lobos matan para comer. Estas estaban enteras. Pasa una noche conmigo en el robledal y dime que no estoy loco.'},
 eladio:{t:'El marido que vuelve',q:'Remedios',l:'remedios',cap:1,ini:'e_eladio',pro:'Ayudar a Remedios con quien llama a su puerta por las noches.',
  pide:'Remedios cierra la ventana antes de hablar: —Mi Eladio murió en otoño. Desde hace tres noches rasca la puerta. No quiero que lo hagan pedazos, ¿me entiendes? Quiero que descanse.'},
 lia:{t:'La señora de la harina',q:'Tomé y Lía',l:'ninos',cap:1,ini:'e_lia',pro:'Velar el sueño de Lía, que de noche camina hacia el molino.',
  pide:'—Lía se levanta dormida —te cuenta Tomé, muy serio—. Anoche la encontré descalza en el camino del molino. Dice que una señora la llama. ¿Puedes quedarte esta noche? A ti te hace caso.'},
 preso:{t:'El preso pide hablar',q:'Morvan',l:'concejo',cap:1,si:()=>vhF().rindio,ini:'e_preso',pro:'Escuchar lo que Morvan quiere decir desde el calabozo.',
  pide:'Irene te tiende la llave del calabozo con dos dedos, como si quemara: —Morvan lleva días preguntando por ti. Dice que no quiere salir, solo hablar. Yo no soy capaz de escucharlo.'},
 tumba:{t:'Nadie entierra a Morvan',q:'Casilda',l:'ermita',cap:1,si:()=>!vhF().rindio,ini:'e_tumba',pro:'Decidir qué se hace con el cuerpo de Morvan.',
  pide:'Casilda te lleva detrás de la ermita. Bajo una lona hay un cuerpo: —Morvan. Nadie quiere cavarle una tumba, y yo sola no puedo. Con todo lo que ha pasado, no me gusta que siga sobre la tierra.'}};
const encVe=id=>{const v=S.g.vh,e=ENC[id];return v.cap<3&&v.cap>=e.cap&&(v.enc[id]||0)<2&&(!e.si||e.si())};
const encDe=l=>Object.keys(ENC).filter(k=>ENC[k].l===l&&encVe(k));
/* Botones de los encargos de un lugar: primero se promete, después se va. */
const encOps=(l,node)=>encDe(l).map(id=>{const e=ENC[id],v=S.g.vh;return v.enc[id]?opt(`Encargo: ${e.t}`,()=>vhSale(e.ini),'Ir ahora · descansas antes'):
 rO(`Escuchar a ${e.q==='Morvan'?'Irene':e.q}: ${e.t.toLowerCase()}`,`${e.pide}<br>Das tu palabra. <b>Queda apuntado en tu Diario.</b>`,node,()=>{v.enc[id]=1;promete(e.pro)},'Encargo')});
function encFin(id,px){S.g.vh.enc[id]=2;promete(ENC[id].pro,'cumplida');return ganaPx(px)}

/* ---------- capítulos ---------- */
const CAPS=[{t:'El carro de los muertos',nv:2,ini:'c1_ini',d:'Faltan siete cuerpos del cementerio, y Morvan no los tenía.'},
 {t:'La abadía hundida',nv:3,ini:'c2_ini',d:'El libro de Rufo lleva a una abadía en el marjal.'},
 {t:'La noche de la molienda',nv:4,ini:'c3_ini',d:'Sabela vuelve a Valdehondo con todos sus muertos.'}];
const capSub=()=>{const v=S.g.vh,q=CAPS[v.cap],l=LV(S.c),p=Object.keys(ENC).filter(k=>v.enc[k]===1&&encVe(k)).length;return(l<q.nv?`Recomendado: nivel ${q.nv} (tienes ${l})`:`Nivel ${q.nv} · descansas antes`)+(v.cap===2&&p?' · los encargos prometidos quedarán sin cumplir':'')};
/* Cierra un capítulo: PX, recompensa y entrada en el Diario. */
function capFin(px,oro,r){const g=S.g,v=g.vh,q=CAPS[v.cap];g.xp+=px;g.gold+=oro;memAdv(g,q.t,r,'lograda');v.cap++}

/* ---------- el pueblo ---------- */
const LUG={concejo:{n:'Concejo',en:'Casa del concejo',x:49,y:55},posada:{n:'Posada',en:'Posada del Jabalí Tuerto',x:20,y:62},ermita:{n:'Ermita',en:'Ermita',x:80,y:41},corral:{n:'Corral',en:'Corral de Nuño',x:17,y:79.5},
 remedios:{n:'Remedios',en:'Casa de Remedios',x:80,y:71},ninos:{n:'Tomé y Lía',en:'Casa de Tomé y Lía',x:53,y:89},colina:{n:'Molino',en:'El molino',x:36,y:25}};
const valdeTxt=()=>{const v=S.g.vh,f=v.f;return[
 ['Han pasado unos días desde lo del molino. En Valdehondo la gente te saluda por tu nombre y los niños te siguen por la plaza. Pero por las noches siguen atrancando las puertas.'],
 ['El libro de cuentas de Rufo ha corrido de boca en boca: cuarenta y un cuerpos en dos años. En el pueblo ya nadie pregunta si queda algo ahí fuera, sino cuándo vendrá.'],
 [`Desde que volviste del marjal, las aspas del molino giran por la noche sin que sople el viento. ${f.fiebre?'Los viejos del pueblo bajan la mirada cuando alguien nombra a Anselmo.':'Los viejos del pueblo callan de golpe cuando te acercas.'}`],
 [f.paz?'El molino vuelve a moler. El primer pan de la nueva harina se repartió en la plaza, y alguien dejó una hogaza en tu puerta.':'Las aspas del molino están quietas. Valdehondo entierra a los suyos, repara los tejados y, poco a poco, vuelve a dejar las puertas sin atrancar.']][v.cap]};

function rValde(os){const v=S.g.vh,cap=v.cap<3;
 const pins=os.map((o,i)=>o.pin?`<button class="vpin${o.ex?' on':''}" data-a="opt" data-v="${i}" style="left:${LUG[o.pin].x}%;top:${LUG[o.pin].y}%" aria-label="${LUG[o.pin].en}${o.ex===2?': sigue la campaña':o.ex?': encargo':''}"><span>${LUG[o.pin].n}</span>${o.ex?`<b>${o.ex===2?'!':'?'}</b>`:''}</button>`:'').join('');
 const en=Object.keys(ENC).filter(encVe);
 return`<div class="valde"><svg viewBox="0 0 360 340" aria-hidden="true">${valdeSvg(v)}</svg>${pins}</div>
 <p class="mnote">Toca un lugar para ir. <b class="vk">!</b> sigue la campaña · <b class="vk q">?</b> un vecino te necesita.</p>
 ${cap||en.length?`<ul class="venc">${cap?`<li><b>Capítulo ${v.cap+1}: ${CAPS[v.cap].t}</b>${CAPS[v.cap].d} Habla con Irene en la casa del concejo.</li>`:''}${en.map(k=>`<li><b>${ENC[k].t}</b>${LUG[ENC[k].l].en}${v.enc[k]?' · lo prometiste':''}</li>`).join('')}</ul>`:''}`}
/* Dibujo del pueblo. Cambia con la historia: la luz del molino, la posada quemada. */
function valdeSvg(v){const f=v.f,done=v.cap>=3,lz=done?'#f6d365':'#5ad1c0',giro=v.cap>=2?20:0;
 const casa=(x,y,w,h,r,on=1)=>`<g transform="translate(${x} ${y})"><path d="M0 0h${w}v${-h}h${-w}z" fill="#3a2a33"/><path d="M-5 ${-h}L${w/2} ${-h-r}L${w+5} ${-h}z" fill="#7a1322"/><rect x="${w/2-4}" y="-13" width="8" height="13" fill="#1a1218"/>${on?`<rect x="5" y="${-h+6}" width="7" height="8" fill="#f6c667"/><rect x="${w-12}" y="${-h+6}" width="7" height="8" fill="#f6c667"/>`:''}</g>`;
 const pino=(x,y,s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-30l10 16h-5l8 14H-13l8-14h-5z" fill="#17271f"/>`;
 return`<rect width="360" height="340" fill="#22343a"/><path d="M0 0h360v96Q260 60 190 84T0 92z" fill="#2a1622"/><circle cx="306" cy="30" r="15" fill="#f3e7d4"/><g fill="#f6e9d6"><circle cx="40" cy="22" r="1.4"/><circle cx="210" cy="18" r="1.2"/><circle cx="256" cy="44" r="1.3"/><circle cx="84" cy="48" r="1"/></g>
 <path d="M30 108Q90 56 134 58T250 110z" fill="#1b2a2c"/><circle cx="130" cy="42" r="30" fill="${lz}" opacity=".16"/><path d="M120 66l4-34h13l4 34z" fill="#141016"/><path d="M121 33l9.500-11L141 33z" fill="#141016"/><rect x="127" y="52" width="7" height="14" fill="${lz}"/><g stroke="#141016" stroke-width="4" transform="translate(130 34) rotate(${20+giro})"><path d="M0-27V27M-27 0H27"/></g>
 <path d="M360 120Q300 150 312 200T262 340h48Q330 260 346 210T360 160z" fill="#2f6470"/><path d="M322 176q8 10 2 24M300 250q10 10 0 24" stroke="#6fb2bd" stroke-width="2" fill="none"/>
 <g fill="none" stroke="#7d6a55" stroke-width="9" stroke-linecap="round" opacity=".75"><path d="M130 72Q150 120 180 176"/><path d="M180 176Q120 190 78 210Q66 250 64 300"/><path d="M180 176Q230 140 286 122"/><path d="M180 176Q230 210 288 232"/><path d="M180 176Q176 230 188 292"/></g><ellipse cx="180" cy="178" rx="38" ry="17" fill="#8b7862"/>
 ${casa(155,166,50,26,18)}<path d="M176 122h8v-14l-4-6-4 6z" fill="#3a2a33"/>
 ${f.gasparMuerto?'<g transform="translate(50 202)"><path d="M0 0v-22l10 6 8-14 12 12 16-8V0z" fill="#17121a"/><path d="M12-4q6-8 4-16M30-4q8-6 4-20" stroke="#6b5a62" stroke-width="3" fill="none"/></g>':casa(48,202,52,28,18)}
 <g transform="translate(268 112)"><path d="M0 0h38v-20H0z" fill="#4b3a42"/><path d="M-4-20L19-38 42-20z" fill="#5c4e58"/><path d="M17-38h4v-12h-4zM13-47h12v3H13z" fill="#d8cfc4"/><g fill="#8d8078"><rect x="48" y="-10" width="7" height="12" rx="3"/><rect x="60" y="-6" width="7" height="12" rx="3"/><rect x="50" y="8" width="7" height="12" rx="3"/></g></g>
 ${casa(270,222,38,20,16)}${casa(168,282,40,20,16)}
 <g transform="translate(36 296)"><path d="M0 0v-14h58V0M0-8h58M14-14V0M29-14V0M44-14V0" stroke="#8a6440" stroke-width="3" fill="none"/><g fill="#e8dfd2"><ellipse cx="18" cy="-3" rx="7" ry="5"/><ellipse cx="38" cy="-4" rx="7" ry="5"/></g><g fill="#241a20"><circle cx="25" cy="-5" r="2.500"/><circle cx="45" cy="-6" r="2.500"/></g></g>
 ${pino(18,150)}${pino(36,140,.8)}${pino(12,176,.9)}${pino(338,112,.8)}${pino(236,300)}${pino(118,322,.9)}${pino(20,250,.8)}${pino(346,320)}`}

const pin=(l,ex)=>Object.assign(goO(LUG[l].en,'v_'+l),{pin:l,ex});
const volver=()=>goO('Volver al mapa del pueblo','valde');
const lvOp=()=>canLevel()?[opt('Subir a nivel '+(LV(S.c)+1),()=>startLevel(),'Reglas SRD 3.5')]:[];

Object.assign(N,{
valde:{t:'Valdehondo',av:'valde',pxm:0,enter:()=>{const v=S.g.vh;if(v.fuera){v.fuera=false;vhDescansa();S.g.f={}}},p:valdeTxt,x:rValde,
 o:()=>[...Object.keys(LUG).map(l=>pin(l,l==='concejo'&&S.g.vh.cap<3?2:encDe(l).length?1:0)),...lvOp()]},

v_concejo:{t:'La casa del concejo',av:'valde',pxm:0,p:()=>{const v=S.g.vh,f=v.f,t=trato('Irene Malvar');return[
  t>=3?'Irene Malvar aparta los papeles de la mesa en cuanto entras y te acerca una silla.':t===2?'Irene Malvar te recibe de pie, con la mesa entre las dos personas.':'Irene Malvar no levanta la vista. —Di lo que tengas que decir —murmura.',
  v.cap===0?`—Siete tumbas abiertas y ni un cuerpo en el molino, salvo los que tú viste —dice—. ${f.rindio?'Morvan no quiere decir quién se los llevaba.':'Morvan ya no puede decirnos quién se los llevaba.'} Era un sepulturero, no un mago. Alguien le enseñó.`:
  v.cap===1?'El libro de Rufo está abierto sobre la mesa. —Todos los viajes acaban en el mismo sitio: la abadía del marjal —dice Irene—. Se hundió cuando yo era niña. Ahí no vive nadie. —Duda un momento—. O eso creíamos.':
  v.cap===2?(f.confesion?'—Ya no tengo nada que esconder —dice.':'Irene tiene ojeras. Cuando pronuncias el nombre de Sabela, cierra los ojos. —Tres noches —repite—. Dijo tres noches.'):
  f.confesion?'—El pueblo ha votado —dice, y casi sonríe—. Quieren que siga. Con la verdad por delante, esta vez.':'—Se acabó —dice—. ¿Por qué entonces no duermo?']},
 o:()=>{const v=S.g.vh,f=v.f,l=[];if(v.cap<3)l.push(opt(`Capítulo ${v.cap+1}: ${CAPS[v.cap].t}`,()=>vhSale(CAPS[v.cap].ini),capSub()));
  l.push(...encOps('concejo','v_concejo'));
  if(v.cap<3)l.push(rO('Preguntarle por el molinero Anselmo',f.fiebre?'—Lo tapiamos nosotros —dice en un susurro—. Yo tenía diecinueve años y llevaba los clavos. Había fiebre dentro, y miedo fuera. Él siguió moliendo hasta el último día: dejaba los sacos en la ventana. Comimos ese pan, ¿sabes? Todos lo comimos.':'—Un buen hombre —contesta, demasiado rápido—. Murió en el año de la fiebre gris, como tantos. —Se vuelve hacia la ventana y no añade nada más.','v_concejo'));
  l.push(volver());return l}},

v_posada:{t:'La posada del Jabalí Tuerto',av:'valde',pxm:0,p:()=>{const v=S.g.vh,f=v.f;if(f.gasparMuerto)return['Las vigas quemadas del Jabalí Tuerto apuntan al cielo. En lo que queda de la barra, alguien ha dejado una jarra llena y un parche de cuero.','Los vecinos han puesto tres mesas bajo un toldo. Sirven caldo por turnos. Nadie ocupa el taburete de Gaspar.'];
  const t=trato('Gaspar');return[t>=3?`—¡${nomPj()}! —Gaspar, tuerto como el jabalí del letrero, ya está llenando una jarra—. Aquí tu dinero no vale.`:t===2?'Gaspar, tuerto como el jabalí del letrero, limpia la misma jarra desde que entraste. —¿Cama o conversación? —pregunta.':'Gaspar te sirve sin mirarte. La conversación se apaga en las mesas cercanas.',
  f.fiebrePub?'En la mesa del fondo, los más viejos discuten en voz baja sobre el año de la fiebre. Se callan cuando pasas.':v.cap>=1?'En las mesas solo se habla de Rufo Tresdedos y de sus cuentas.':'Huele a guiso y a lana mojada. Junto al fuego, un juglar sin público afina una vihuela.']},
 o:()=>[...encOps('posada','v_posada'),
  rO('Descansar en la posada','Duermes con la ventana cerrada y el arma cerca. Por la mañana has recuperado tus PG, tus conjuros y tus usos diarios.','v_posada',()=>vhDescansa(),'Lo recuperas todo'),
  ...(DM?[opt('Escuchar los rumores de los viajeros',()=>startLibre(),'Aventura que inventa el DM con IA · recuerda tu historia')]:[]),volver()]},

v_ermita:{t:'La ermita y el cementerio',av:'valde',pxm:0,p:()=>{const v=S.g.vh,f=v.f,t=trato('Casilda');return[
  t>=3?'Casilda, sacerdotisa de la Madre del Trigo, te hace sitio en el banco de piedra y parte su pan contigo.':'Casilda, sacerdotisa de la Madre del Trigo, barre los escalones de la ermita. Tiene tierra bajo las uñas: es quien cava ahora las tumbas.',
  f.cuerpos?'Las tumbas que estaban abiertas vuelven a tener dueño. En cada una hay una espiga y un nombre recién pintado.':'Siete fosas siguen abiertas junto al muro. La lluvia ha empezado a llenarlas.',
  ...(f.morvanLibre?['Al fondo, Morvan cava con las mangas remangadas. Nadie le habla, pero alguien le ha dejado un cuenco de sopa.']:f.morvanTumba?['En la esquina más alejada hay una tumba sin flores. El nombre se lee bien: Morvan.']:[]),
  ...(f.odon&&v.cap>=2?['El hermano Odón, ciego, repasa con los dedos los nombres de las lápidas y los dice en voz alta, uno por uno.']:[]),
  ...(f.sabelaVela?['Una mujer con velo gris cambia el agua de las flores de una tumba. Anselmo, dice la piedra. Más abajo, en letra más pequeña: y su hija.']:[])]},
 o:()=>{const v=S.g.vh,f=v.f,l=encOps('ermita','v_ermita');
  if(!f.casPot)l.push(rO('Pedirle su bendición','Casilda te marca la frente con harina bendita y te da un frasquito envuelto en tela. —Para cuando no llegue yo —dice. <b>+1 poción de curar heridas leves</b>','v_ermita',()=>{f.casPot=1;S.g.pots++}));
  l.push(rO('Preguntarle por los muertos que caminan',f.nombre?'—Lo que hiciste por Eladio lo he contado en cada casa —dice Casilda—. Un nombre dicho con cariño. Qué poca cosa, y cuánto pesa.':'—Un cuerpo alzado es una puerta que alguien dejó abierta —dice Casilda—. Las oraciones antiguas la cerraban diciendo el nombre del muerto. No el rezo: el nombre. Pero hay que saberlo, y hay que acercarse a decirlo.','v_ermita'));
  l.push(volver());return l}},

v_corral:{t:'El corral de Nuño',av:'valde',pxm:0,p:()=>{const v=S.g.vh,f=v.f,t=trato('Nuño');return[
  t>=3?'Los perros de Nuño corren a recibirte moviendo la cola. El pastor levanta el cayado a modo de saludo, que en él es casi un discurso.':'Los perros de Nuño ladran hasta que el pastor los calla con un silbido. Te mira como miraría el cielo antes de una tormenta.',
  f.lobos?'De vez en cuando se oye un aullido en el robledal. Nuño escucha, cuenta con los dedos y asiente: —Están los tres.':v.enc.rebano===2?'El robledal está en silencio. Nuño dice que echa de menos hasta a los lobos.':'Fue él quien vio a los niños subir hacia el molino. Todavía se le nota que no se lo perdona.']},
 o:()=>[...encOps('corral','v_corral'),rO('Preguntarle por el marjal','—Hay dos caminos —dice Nuño, y dibuja en el barro con el cayado—. La calzada de los monjes, que ahora vigilan los gnolls. Y el agua, que no vigila nadie porque nadie vuelve. Si alguna vez vas, pide que te acompañe hasta el borde.','v_corral'),volver()]},

v_remedios:{t:'La casa de Remedios',av:'valde',pxm:0,p:()=>{const v=S.g.vh,t=trato('Remedios');return[
  t>=3?'Remedios te hace pasar sin preguntar y pone agua al fuego. Hay manojos de hierbas colgados de todas las vigas.':'Remedios, partera y curandera, entreabre la puerta. Hay manojos de hierbas colgados de todas las vigas.',
  v.enc.eladio===2?(vhF().nombre?'Sobre la chimenea hay un sombrero de paja con una espiga en la cinta. —Ya no rasca nadie —dice—. Ahora sueño con él, y es mejor.':'Hay arañazos profundos en la madera de la puerta. Remedios no los ha tapado.'):v.cap>=1?'En la madera de la puerta, a la altura de la mano, hay arañazos frescos.':'—Traje al mundo a medio pueblo —dice—. Y despedí al otro medio.']},
 o:()=>{const f=vhF(),l=encOps('remedios','v_remedios');if(amigo('Remedios')&&!f.remPot)l.push(rO('Aceptar sus remedios','—Llévate esto. Sabe a rayos, pero cierra las heridas. <b>+2 pociones de curar heridas leves</b>','v_remedios',()=>{f.remPot=1;S.g.pots+=2}));
  l.push(rO('Preguntarle por la fiebre gris',f.fiebre?'—Yo atendí el parto de su hija —dice Remedios—. De la hija de Anselmo y Sabela. La niña enfermó y Anselmo la llevó dentro con los demás. A Sabela no la dejaron pasar. Gritó dos días delante de la puerta tapiada. Al tercero, ya no estaba.':'—Fue hace veinte años. Empezaba por las uñas. —Remedios remueve la olla—. Hay cosas que se hicieron ese invierno y de las que no se habla. Pregunta a quien tenga un sótano viejo.','v_remedios'));
  l.push(volver());return l}},

v_ninos:{t:'La casa de Tomé y Lía',av:'valde',pxm:0,p:()=>{const v=S.g.vh;return['Tomé te enseña la espada de madera que se ha hecho. Dice que es igual que la tuya, aunque la tuya no tenga nada que ver.',
  v.enc.lia===2?'Lía duerme toda la noche. Ha dibujado con harina, en la mesa, a una mujer sin cara que lleva un bebé en brazos.':v.cap>=1?'Lía está sentada junto a la ventana. Mira el molino y tararea algo muy bajito.':'Lía no habla mucho desde aquella noche. Pero cuando te ve, te agarra de un dedo y no lo suelta.']},
 o:()=>[...encOps('ninos','v_ninos'),rO('Contarles una historia','Les cuentas la del lobo de ojos verdes, y esta vez el lobo tiene nombre y acaba durmiendo junto al fuego. Lía se ríe por primera vez en días.','v_ninos'),volver()]},

v_colina:{t:'La colina del molino',av:'valde',pxm:0,p:()=>{const v=S.g.vh,f=v.f;return[
  v.cap<2?'La puerta del molino está atrancada con tablones nuevos. Entre las tablas se cuela olor a harina, y eso no puede ser: ahí no se muele desde hace veinte años.':v.cap===2?'Las aspas giran despacio, contra un viento que no sopla. Dentro, la muela partida en dos vuelve a sonar.':f.paz?'La muela tiene una grapa de hierro que la sujeta. Las aspas giran con el viento, como deben. En el umbral hay flores.':'El molino está en silencio. Han quitado los tablones de la puerta y nadie ha querido volver a ponerlos.',
  'Desde aquí se ve todo Valdehondo: la plaza, el humo de las chimeneas y el río que se lleva el agua al marjal.']},
 o:()=>[...(S.g.vh.cap<3&&!vhF().marcas?[ckO('Examinar el marco de la puerta','sk','bus',14,()=>{vhF().marcas=1;return res('Bajo los tablones nuevos hay agujeros de clavos viejos, decenas. Clavos puestos desde fuera. Alguien tapió esta puerta con gente dentro.'+ganaPx(50),'v_colina')},()=>{vhF().marcas=1;return res('Madera vieja, clavos nuevos. No ves nada más.','v_colina')})]:[]),volver()]}
});

/* ---------- los encargos ---------- */
Object.assign(N,{
e_sotano:{t:'El sótano de la posada',av:'sotano',p:()=>['La escalera baja más de lo que debería. Entre barriles volcados brillan ojos rojos: tres ratas del tamaño de perros han hecho nido con la paja de las botellas.','Detrás de ellas, la pared del fondo es distinta: ladrillo mal puesto, colocado con prisa.'],
 ex:()=>({'F:sotano':'Combate contra las tres ratas gigantes',e_muro:'Las ratas dejan de ser un obstáculo (huyen, se distraen) y llega a la pared del fondo'}),
 o:()=>[ckO('Sacarlas con humo y queso','sk','sup',13,()=>res('Enciendes paja húmeda en un rincón y dejas un queso junto al desagüe. Las ratas eligen el queso y salen por donde entraron.'+ganaPx(300),'e_muro'),()=>res('El humo las enfurece en vez de espantarlas.','F:sotano')),
  ckO('Dar golpes y gritos para espantarlas','sk','itm',14,()=>res('Golpeas un barril vacío como si fuera un tambor. Las ratas se atropellan camino del desagüe.'+ganaPx(300),'e_muro'),()=>res('Una de ellas chilla más fuerte que tú. Atacan.','F:sotano')),opt('Luchar',()=>startFight('sotano'))]},
e_muro:{t:'Una pared con prisa',av:'sotano',p:()=>['Las ratas habían roído la argamasa. Al empujar, tres ladrillos caen hacia dentro y dejan ver un cuartito con una mesa, un cubo de cal y un libro del concejo.','Es la lista de los enfermos de la fiebre gris, de hace veinte años. Al final, con otra letra: «Llevados al molino, doce. Se tapia la puerta el día nueve. Se queda con ellos, por voluntad propia, el molinero Anselmo». Firman siete vecinos. Uno de los nombres es el del padre de Gaspar. Otro, el de Irene Malvar.'],
 pi:()=>['fiebre'],o:()=>{const f=vhF();return[
  rO('Contarlo arriba, delante de todos',`Lees la lista en voz alta en medio de la posada. Nadie respira. Un viejo se levanta, deja una moneda y se va llorando. Gaspar te mira como si le hubieras pegado, pero al rato dice: —Mejor que se sepa.`,'valde',()=>{f.fiebre=f.fiebrePub=1;encFin('sotano',300);gana('Gaspar',0,'Posadero del Jabalí Tuerto. Le limpiaste el sótano, pero leíste en público la lista que firmó su padre.');gana('Irene Malvar',-1,'Alcaldesa de Valdehondo. Le duele que contaras en público que ella ayudó a tapiar el molino.');gana('Remedios',1,'Partera y curandera. Agradece que alguien dijera la verdad sobre la fiebre gris.');hecho('Todo Valdehondo sabe que el concejo tapió el molino con los enfermos dentro.')},'+300 PX · todo el pueblo lo sabrá'),
  rO('Enseñárselo solo a Gaspar','Gaspar lee la firma de su padre tres veces. —Me lo dijo antes de morir y no le creí —murmura—. Guárdalo tú. Y gracias por no gritarlo. —Esa noche brinda contigo sin decir por qué.','valde',()=>{f.fiebre=1;encFin('sotano',300);gana('Gaspar',2,'Posadero del Jabalí Tuerto. Le limpiaste el sótano y guardaste el secreto de su padre.');hecho('Guarda en secreto la lista del concejo que ordenó tapiar el molino.')},'+300 PX · será un secreto entre los dos')]}},

e_rebano:{t:'Noche en el robledal',av:'rebano',p:()=>['Nuño ha encendido un fuego pequeño. Pasada la medianoche, los perros se callan todos a la vez. Entre los robles aparecen dos lobos flacos, con las costillas marcadas.','No miran a las ovejas. Miran hacia atrás, a la oscuridad de la que vienen.'],
 ex:()=>({'F:rebano':'Combate contra los dos lobos',e_robledal:'Los lobos dejan de ser un problema y descubre qué viene tras ellos'}),
 o:()=>{const l=[];if(['drui','expl'].includes(S.c.cls))l.push(ckO('Calmarlos con empatía salvaje','emp','',14,()=>{vhF().lobos=1;return res('Te sientas en el suelo y bajas la mirada. Los lobos se acercan, tiemblan y se echan junto al fuego, uno a cada lado de Nuño, que no se atreve ni a respirar.'+ganaPx(400),'e_robledal')},()=>res('Uno de ellos se asusta de tu gesto y salta.','F:rebano')));
  l.push(ckO('Leer en su cuerpo de qué tienen miedo','sk','sup',14,()=>{vhF().lobos=1;return res('No están cazando: están huyendo. Le pides a Nuño que sujete a los perros y dejas libre el paso. Los lobos cruzan el claro y desaparecen.'+ganaPx(400),'e_robledal')},()=>res('Das un paso de más y se sienten acorralados.','F:rebano')));
  l.push(rO('Echarles una oveja muerta','Nuño aprieta los dientes, pero te ayuda a arrastrarla. Los lobos comen con hambre de semanas y se apartan de tu camino.','e_robledal',()=>{vhF().lobos=1;ganaPx(300)},'+300 PX'));l.push(opt('Luchar',()=>startFight('rebano')));return l}},
e_robledal:{t:'Lo que venía detrás',av:'rebano',p:()=>['Los arbustos se abren. Un hombre muerto camina despacio, con una soga de carga todavía atada a la cintura. Lo usaban para tirar de algo, y alguien lo dejó suelto.','A su paso, la hierba se vuelve gris. Eso es lo que mata a las ovejas.'],
 ex:()=>({'F:robledal':'Combate contra el zombi',e_soga:'El muerto deja de ser un peligro'}),
 o:()=>[ckO('Llevarlo hasta la zanja y enterrarlo ahí','sk','mov',{b:4,n:1,lab:'el muerto'},()=>res('Haces sonar un cencerro y el muerto lo sigue, paso a paso, hasta caer en la zanja de drenaje. Nuño y tú la cubren de piedras.'+ganaPx(150),'e_soga'),()=>res('El cencerro suena demasiado cerca. Unas manos frías te buscan.','F:robledal')),opt('Acabar con él',()=>startFight('robledal'))]},
e_soga:{t:'Una soga de carretero',av:'rebano',p:()=>['La soga es buena, de carretero, con un nudo de tres vueltas. Nuño lo reconoce: —Así ata Rufo, el que pasa de noche por el camino viejo. Dice que lleva cal.',vhF().lobos?'Desde lo alto de la loma, los lobos los miran un momento y se pierden entre los árboles.':'Nuño cubre a los lobos muertos con ramas. —No era culpa suya —dice.'],
 o:()=>[rO('Volver al pueblo con Nuño','Bajan en silencio, con las ovejas delante. En la puerta del corral, Nuño te pone la mano en el hombro. Pesa como una promesa.','valde',()=>{encFin('rebano',200);gana('Nuño',vhF().lobos?2:1,vhF().lobos?'Pastor. Pasaste una noche con él en el robledal y salvaste a los lobos. Te seguiría a cualquier parte.':'Pastor. Le quitaste de encima al muerto que mataba a sus ovejas.');S.g.vh.f.soga=1},'+200 PX')]},

e_eladio:{t:'Quien llama a la puerta',av:'eladio',p:()=>['Remedios apaga la vela. Un rato después empieza: uñas sobre la madera, despacio, sin fuerza. Por la rendija ves un sombrero de paja y, debajo, lo que queda de Eladio.','No está solo. En el camino esperan otros dos, inmóviles, con la cara vuelta hacia la luz.','—No hace daño —susurra Remedios—. Solo quiere entrar. Es su casa.'],
 ex:()=>({'F:eladio':'Combate contra los tres muertos',e_paz:'Eladio y los otros dos encuentran descanso sin luchar'}),
 o:()=>{const f=S.g.f,l=[];if(!f.con)l.push(ckO('Preguntarle a Remedios cómo era él','sk','dip',10,()=>{f.con=1;return res('—Terco. Buenísimo. Se quitaba el sombrero para entrar, siempre, aunque no hubiera nadie. Y yo le decía: «Ya estás en casa, Eladio». —Remedios se lleva la mano a la boca. (Tendrás un +4 si le hablas.)','e_eladio')},()=>{f.con=1;return res('Remedios niega con la cabeza. No le salen las palabras.','e_eladio')}));
  l.push(ckO('Abrir y llamarlo por su nombre','sk','dip',16,()=>{vhF().nombre=1;return res('Abres la puerta. —Ya estás en casa, Eladio —dices. El muerto se detiene. Muy despacio, se quita el sombrero.'+ganaPx(500),'e_paz')},()=>res('Dices su nombre, pero la voz te tiembla. Eladio extiende las manos. En el camino, los otros dos echan a andar.','F:eladio'),{x:(f.con?4:0)+(['cler','pala'].includes(S.c.cls)?2:0)}));
  l.push(ckO('Recitar la oración de los nombres','sk','rel',14,()=>{vhF().nombre=1;return res('Dices la oración antigua, la que pide descanso «en nombre de» quien se fue. Al llegar al nombre, Remedios lo dice contigo. Eladio se quita el sombrero.'+ganaPx(500),'e_paz')},()=>res('Te falta un verso, y los muertos no esperan.','F:eladio')));
  l.push(opt('Salir y destruirlos',()=>startFight('eladio')));return l}},
e_paz:{t:'Ya estás en casa',av:'eladio',p:()=>['Eladio se sienta en el banco de la entrada, como si volviera del campo, y ya no se mueve. En el camino, los otros dos se tienden en la hierba.','Remedios se sienta a su lado y apoya la cabeza en su hombro. Se queda así hasta que amanece. Ahora sabes algo que Morvan nunca aprendió: <b>un nombre dicho con cariño cierra la puerta que otro abrió</b>.'],
 o:()=>[rO('Ayudar a enterrarlo','Lo entierran juntos bajo el manzano. Remedios clava una tabla con su nombre y, debajo, escribe: «Ya estás en casa».','valde',()=>{encFin('eladio',200);gana('Remedios',2,'Partera y curandera. Le diste descanso a su marido, Eladio, llamándolo por su nombre.');gana('Casilda',1,'Sacerdotisa de la Madre del Trigo. Admira cómo diste descanso a Eladio.')},'+200 PX')]},
e_eladioF:{t:'Un sombrero en el barro',av:'eladio',p:()=>['Cuando todo termina, el sombrero de paja está en el barro, partido. Remedios sale, lo recoge y lo limpia con la manga.','—Hiciste lo que había que hacer —dice. No te mira.'],
 o:()=>[rO('Cavar la tumba en silencio','Cavas hasta que te arden las manos. Remedios pone encima el sombrero roto.','valde',()=>{encFin('eladio',200);gana('Remedios',-1,'Partera y curandera. Destruiste el cuerpo de su marido, Eladio, delante de su puerta. Lo entiende, pero le duele.')},'+200 PX')]},

e_lia:{t:'Sonámbula',av:'lia',p:()=>['A medianoche, Lía se levanta con los ojos abiertos y no te ve. Abre la puerta sin ruido y echa a andar, descalza, hacia el molino. Tararea una canción de cuna.','Tomé te tira de la manga: —No la despiertes. La abuela dice que si la despiertas se queda allí.'],
 ex:()=>({e_voz:'Sigue a Lía hasta la mujer que la llama'}),
 o:()=>[ckO('Seguirla sin hacer ruido','sk','mov',12,()=>{S.g.f.cerca=1;return res('Vas tras ella, a diez pasos, sin pisar una rama. Sea lo que sea lo que la llama, no sabe que estás aquí.','e_voz')},()=>res('Una rama cruje bajo tu pie. La canción se interrumpe un segundo y continúa, más lenta.','e_voz')),
  ckO('Cantar con ella','sk','itp',12,()=>{S.g.f.cerca=1;vhF().cancion=1;return res('Entras en la melodía por debajo de su voz. Lía te da la mano sin despertar. Al tercer verso ya la sabes: habla de un molino, de un pan pequeño y de una niña que no quiere dormir.','e_voz')},()=>res('Desafinas. Lía frunce el ceño en sueños, pero sigue andando.','e_voz'))]},
e_voz:{t:'La señora de la harina',av:'lia',p:()=>['En la curva del camino hay una mujer hecha de harina suspendida en el aire: un velo, dos manos, ninguna cara. Extiende los brazos hacia Lía.','—Mi niña —dice, con una voz que llega de muy lejos—. Qué frías tienes las manos.',...(S.g.f.cerca?['No te ha visto. En su voz no hay maldad. Hay veinte años de sueño atrasado.']:['La cabeza sin cara gira hacia ti.'])],
 ex:()=>({e_despierta:'La figura suelta a Lía y se deshace'}),pi:()=>vhF().cancion?[]:['cancion'],
 o:()=>[ckO('Decirle que Lía no es su hija','sk','dip',14,()=>{vhF().cancion=1;return res('—No es ella —dices—. Se llama Lía. Tiene un hermano que la espera. La figura baja los brazos. —No —admite—. La mía era más pequeña. —Canta un último verso, solo para sí, y la harina cae al suelo.'+ganaPx(300),'e_despierta')},()=>res('—Mentira —dice la figura, y un frío de sótano te muerde los huesos. Te pones delante de Lía hasta que la harina se agota y cae.','e_despierta'),{x:S.g.f.cerca?2:0}),
  ckO('Averiguar qué busca de verdad','sk','ave',13,()=>{vhF().cancion=1;return res('No viene a hacer daño: busca a una niña que perdió cerca de aquí, y Lía durmió sobre su tumba cuando Morvan la tuvo en la cripta. Le cantas de vuelta su propia canción. La figura se deshace despacio.'+ganaPx(300),'e_despierta')},()=>res('No consigues entenderla. Abrazas a Lía y aguantas el frío hasta que la harina cae.','e_despierta')),
  rO('Llevarte a Lía en brazos','La levantas y corres. A tu espalda, alguien llora sin hacer ruido.','e_despierta')]},
e_despierta:{t:'De vuelta en casa',av:'lia',p:()=>['Lía despierta en tus brazos cuando ya se ven las luces del pueblo. —¿La señora está triste por mi culpa? —pregunta.'],
 o:()=>[rO('Decirle que no, y que ya puede dormir','Lía lo piensa un rato y asiente. Esa noche, y todas las siguientes, duerme de un tirón. Tomé te nombra capitán de su ejército.','valde',()=>{encFin('lia',200);gana('Tomé y Lía',1,'Los dos niños que rescataste del molino. Velaste el sueño de Lía y la alejaste de la señora de la harina.');hecho('Una mujer de harina llamaba a Lía de noche: busca a una hija que perdió.')},'+200 PX')]},

e_preso:{t:'El calabozo',av:'preso',p:()=>['Morvan ha adelgazado. Se levanta cuando entras, por costumbre, como quien recibe a una familia.',`—No te pido que me perdones —dice—. Cavé tumbas treinta años para gente que cruzaba la calle al verme. Entonces llegó ella y me dijo que los muertos sí me escucharían. Me enseñó durante un invierno entero. ${S.g.vh.cap>=2?'Sabela. Ya sabes su nombre.':'Nunca me dijo su nombre. Olía a harina.'}`,'—Hay fosas abiertas y nadie que sepa cerrarlas bien. Yo sé. Déjame hacerlo.'],
 ex:()=>({}),
 o:()=>{const f=vhF(),fin=(a,n)=>()=>{encFin('preso',200);a();n()};return[
  ckO('Averiguar si dice la verdad','sk','ave',14,()=>res('Le tiemblan las manos, pero no la voz. No quiere huir: quiere que alguien le deje volver a su oficio.','e_preso'),()=>res('Puede que sí. Puede que no. Fue capaz de atar a dos niños.','e_preso')),
  rO('Responder por él: que cave, sin cadenas','Irene tarda en girar la llave. Morvan sale con la cabeza baja, pide una pala y, antes de que anochezca, ha cerrado la primera fosa. Pone la mano en la tierra y dice el nombre en voz alta.','valde',fin(()=>{f.morvanLibre=1},()=>{recuerda('Morvan','amistoso','Sepulturero y antiguo nigromante. Respondiste por él y ahora cierra las tumbas que abrió.');gana('Tomé y Lía',-1,'Los niños que rescataste del molino. Les da miedo ver a Morvan suelto por el pueblo.')}),'+200 PX · los niños tendrán miedo'),
  rO('Dejarlo encerrado','—Lo entiendo —dice Morvan, y vuelve a sentarse—. Entonces escucha esto, al menos: cuando ella alce a muchos, no mires a los muertos. Mira hacia dónde caminan.','valde',fin(()=>{f.morvanPreso=1},()=>{recuerda('Morvan','desconfiado','Sepulturero preso en Valdehondo. Le negaste la oportunidad de reparar el daño.');gana('Tomé y Lía',1,'Los niños que rescataste del molino. Duermen mejor sabiendo que Morvan sigue encerrado.')}),'+200 PX')]}},
e_tumba:{t:'Bajo la lona',av:'tumba',p:()=>['Casilda aparta la lona. Morvan parece más viejo y más pequeño que en la cripta. Sigue llevando la túnica de sepulturero.','—Enterró a mi madre —dice Casilda—. Lo hizo bien. Después hizo todo lo demás. No sé qué pesa más, y por eso te pregunto a ti.'],
 o:()=>{const f=vhF();return[
  rO('Cavar la tumba y decir su nombre','Cavan hasta el mediodía. Un par de vecinos miran desde el muro sin acercarse. Cuando dices «Morvan», Casilda deja una espiga sobre la tierra.','valde',()=>{f.morvanTumba=1;encFin('tumba',200);gana('Casilda',2,'Sacerdotisa de la Madre del Trigo. La ayudaste a dar sepultura a Morvan cuando nadie más quiso.');gana('Nuño',0,'Pastor. No entiende que enterraras a Morvan entre los demás, pero no lo dice.')},'+200 PX'),
  rO('Que se quede sin tumba','—Que lo vean —dices. Casilda vuelve a cubrirlo y no contesta. Por la noche, la lona se agita aunque no hay viento.','valde',()=>{f.morvanSin=1;encFin('tumba',200);gana('Casilda',-1,'Sacerdotisa de la Madre del Trigo. Le negaste una tumba a Morvan y teme lo que pueda pasar.');gana('Gaspar',1,'Posadero del Jabalí Tuerto. Cree que Morvan no merecía una tumba, igual que tú.')},'+200 PX')]}}
});

Object.assign(MAPS,{
sotano:{n:'El sótano del Jabalí Tuerto',amb:'interior',lab:{o:'Viga',m:'Barriles',',':'Paja y vidrios'},f:[
 '##########','#..1..2..#','#.mm..,,.#','#....3...#','#o..,...o#','#..mm..4.#','#......m.#','#.,....m.#','#...J....#','##########']},
robledal:{n:'El robledal de Nuño',amb:'bosque',lab:{o:'Roble',m:'Cerca caída',',':'Zarzas',f:'Fuego del pastor'},f:[
 'o..,..o..o','...1....,.','.o....2...',',....o....','...,....o.','.o..mm....','......,...','..f......o','o...J...,.','.,....o...']},
puertaRem:{n:'Ante la casa de Remedios',amb:'camino',lab:{'#':'Casa de Remedios',o:'Manzano',m:'Banco y leña',',':'Huerto'},f:[
 '.o..2....o','....,.3...','..........','o...1....,','..m....,,,','.......,,.','..m.....o.','....J.....','###...####','##########']}
});
Object.assign(FIGHTS,{sotano:{en:()=>['rata','rata','rata'],win:'e_muro',map:'sotano'},rebano:{en:()=>['lobo','lobo'],win:'e_robledal',map:'robledal'},
 robledal:{en:()=>['zombi'],win:'e_soga',map:'robledal'},eladio:{en:()=>['zombi','zombi','zombi'],win:'e_eladioF',map:'puertaRem'}});
