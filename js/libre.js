/* Aventura libre: el DM con IA inventa una aventura nueva, escena a escena.
   Claude narra, da voz a los PNJ, propone opciones y elige los encuentros;
   el juego hace las tiradas, los combates (con los monstruos del SRD de EN),
   los PX, los PG y el tesoro, dentro de los límites de LIB. */

const LIB={turnPx:300,advPx:600,turnGold:60,advGold:300,advPots:3,dmg:8,ops:4,rest:4,hist:6,keep:60,sum:2000,cr:60};
const LIB_FOES={kobold:'pequeño reptiloide cobarde y traicionero; lanza; va en grupo',rata:'rata del tamaño de un perro; cloacas, sótanos y cuevas',goblin:'pequeño, cruel y ruidoso; morral y lucero del alba',lobo:'depredador del bosque; intenta derribar',orco:'guerrero brutal con gran cimitarra; golpea muy fuerte',hobgoblin:'goblinoide disciplinado, soldado con espada larga',bandido:'salteador humano con espada larga y escudo',esq:'muerto viviente; resiste el daño cortante y perforante',zombi:'muerto viviente lento y duro; resiste el daño contundente y perforante',gnoll:'humanoide con cabeza de hiena; hacha de batalla',arana:'araña monstruosa del tamaño de un poni; acecha en telarañas',osgo:'goblinoide enorme y peludo, sigiloso; jefe peligroso'};
const LIB_TEMAS=['Sorpréndeme','Bandidos en el camino real','Una mina abandonada','Un templo hundido en el pantano'];
const libBudget=()=>300*(LV(S.c)+1);
/* Tope de PX que el DM puede dar sin combate: igual a niveles 1 y 2; desde el 3 crece con el
   nivel (×2, ×3, ×4), porque cada nivel pide 1000 PX más que el anterior. */
const libPx=()=>Math.max(1,LV(S.c)-1);
const libOpsDef=['Registrar el lugar','Recuperar el aliento y seguir adelante'];

N.libre={t:'Aventura libre',p:()=>[],o:()=>[],enter:()=>{const L=S.g.lib;if(!L||!L.fight)return;
 /* vuelta de un combate ganado */
 const ct={};L.fight.en.forEach(k=>ct[EN[k].n]=(ct[EN[k].n]||0)+1);
 const who=Object.entries(ct).map(([n,k])=>k>1?`${k} × ${n}`:n).join(', '),xp=L.fight.en.reduce((s,k)=>s+EN[k].xp,0);
 libPush(L,{q:'',ev:`Combate: vences a ${who} (+${xp} PX). Te quedan ${S.g.hp} PG.`,a:'',lines:[]});libCr(L,`Venció en combate a ${who}.`);L.fight=null;L.ops=libOpsDef.slice()}};
FIGHTS.libre={en:()=>S.g.lib.fight.en.slice(),win:'libre'};
FIGHTS.libreS={en:()=>S.g.lib.fight.en.slice(),win:'libre',sur:1};

/* Crónica: una frase por turno. Se manda entera al DM, así no olvida las primeras escenas. */
function libCr(L,t){L.cr=L.cr||[];t=mtx(t,200);if(t){L.cr.push(t);if(L.cr.length>LIB.cr)L.cr.shift()}}
const libStory=L=>L.cie||(L.cr||[]).slice(-4).join(' ')||L.tit||'';
function libPush(L,t){L.h.push(t);while(L.h.length>LIB.keep){L.h.shift();L.sc=Math.max(0,(L.sc||0)-1)}}

/* Empieza una aventura libre con el mismo personaje: conserva PX, oro, pociones y equipo. */
function startLibre(){const o=S.g,from=o.node==='final'||o.node==='libre'&&o.lib&&o.lib.fin?'final':'intro';const keep={xp:o.xp};
 newGame(keep.xp);const g=S.g;
 g.lib={n:0,tit:'',sum:'',h:[],sc:0,ops:[],fight:null,fin:false,map:null,cr:[],nom:'',px:0,gold:0,pots:0,obj:0,restAt:-99,from,tema:'',err:''};go('libre')}

function libStart(i){const L=S.g.lib;if(!L||L.n||dmBusy)return;L.tema=i>=0?(i?LIB_TEMAS[i]:''):dmDraft.trim().slice(0,300);dmDraft='';libSend('',true)}

function libFight(){const g=S.g,L=g.lib;if(!L||!L.fight||g.cmb)return;L.sel=null;g.ck=snap();startFight(L.fight.sur?'libreS':'libre')}

function libPrompt(q,start){const g=S.g,L=g.lib,c=S.c;
 const foes=Object.keys(LIB_FOES).map(k=>`- ${k}: ${EN[k].n}, ${EN[k].xp} PX, ${EN[k].hp} PG, CA ${EN[k].ac}. ${LIB_FOES[k]}`).join('\n');
 const recent=L.h.slice(start?L.h.length:-(LIB.hist+1),-1).map(t=>t.ev?`[${t.ev}]`:`${t.q?'Jugador: '+t.q+'\n':''}${t.lines.length?'Tiradas: '+t.lines.join(' | ')+'\n':''}${t.fxt?'Efectos: '+t.fxt+'\n':''}DM: ${t.a||'(sin respuesta)'}`).join('\n\n');
 const left={px:LIB.advPx*libPx()-L.px,gold:LIB.advGold*libPx()-L.gold,pots:LIB.advPots-L.pots};
 return `Eres el Dungeon Master de una partida en solitario de D&D 3.5 (reglas del SRD), en español neutro, sin vosotros ni expresiones de España. Es una AVENTURA LIBRE que inventas tú, escena a escena, para un único personaje de nivel ${LV(c)}. El código del juego lleva las reglas: tiradas, combates, PX, PG y tesoro. Tú narras, das voz a los PNJ y decides qué pasa, dentro de los límites de tus herramientas.

CÓMO RESPONDER
- Narra en segunda persona, en 1 a 3 párrafos cortos separados por una línea en blanco. Texto plano, sin Markdown ni encabezados.
- Los PNJ hablan con su propia voz, con diálogos que empiezan por raya (—). Dales nombre y carácter, y que reaccionen según su carácter y las tiradas.
- No decidas por el jugador ni le hagas actuar más allá de lo que ha escrito.
- Si el resultado es incierto, llama antes a «tirada» (como mucho ${DM_ROLLS} por acción): habilidades, características o salvaciones (fort, ref, vol). CD orientativas: fácil 10, media 15, difícil 20. Usa los resultados que te devuelva; si falla, falla.
- Termina SIEMPRE llamando una vez a «resolver» con el resumen actualizado, «suceso» y entre 2 y ${LIB.ops} opciones: acciones breves en infinitivo, distintas entre sí, que tengan sentido ahora (hablar, investigar, avanzar con sigilo, luchar…). El jugador también puede escribir lo que quiera.

REGLAS DE LA AVENTURA
- Aventura corta: un gancho claro, 4 a 8 escenas (exploración, PNJ, una complicación) y un enfrentamiento final. Cambia «titulo» cuando el personaje cambie de lugar o de escena.
- Escenarios: cada vez que cambie de lugar, dibuja el sitio en «mapa». Es el tablero que ve el jugador, y si hay pelea se lucha ahí, así que hazlo interesante: columnas, mesas o rocas para cubrirse, pasos estrechos, terreno difícil, fuego o fosos que rodear, más de una salida. Si sigue en el mismo sitio, no pases «mapa»: se conserva con la posición del personaje.
- Pon en «puntos» de 2 a 5 cosas con las que se pueda hacer algo (personas, puertas, objetos, sitios), también visibles en tu narración. Lo oculto (trampas, emboscadas, puertas secretas) NO va en el mapa: guárdalo en el resumen. El jugador puede acercarse a los puntos y colocarse antes de actuar; ten en cuenta dónde está.
- Combate: no lo resuelvas narrando. Cuando empiece una pelea, narra hasta que se desenvainan las armas y pasa «combate» a «resolver» (sin opciones). Usa solo los monstruos de la lista, de 1 a 4, y la suma de sus PX no puede pasar de ${libBudget()}. En «posiciones» di dónde sale cada enemigo, en el mismo orden: la letra de un punto o «columna,fila» (desde 1,1 arriba a la izquierda). Usa el escenario: arqueros detrás de cobertura, otros cerrando la salida. El juego lleva el movimiento, la cobertura y el flanqueo. «sorpresa» solo si el personaje la ha ganado (sigilo con éxito, emboscada suya). No todo se resuelve luchando: los PNJ pueden negociar, huir o rendirse.
- El juego da los PX de los combates. Tú puedes dar PX por superar retos sin luchar o por cumplir objetivos: como mucho ${LIB.turnPx*libPx()} por respuesta y ${left.px} más en esta aventura.
- Tesoro: oro (como mucho ${LIB.turnGold*libPx()} por respuesta; quedan ${left.gold}) y pociones de curar heridas leves (como mucho 1 por respuesta; quedan ${left.pots}). ${L.obj?'Ya has dado el objeto especial de esta aventura: no des más objetos ni equipo.':'Además, UN solo objeto especial en toda la aventura, como recompensa de un momento importante (el enfrentamiento final, un secreto bien guardado, el pago de alguien agradecido): pásalo en «objeto» con un id de la lista de OBJETOS. No des otros objetos ni equipo. El juego ya suma solo el botín de los enemigos vencidos.'}
- Daño fuera de combate (trampas, caídas, venenos): como mucho ${LIB.dmg}, y normalmente después de una tirada o salvación fallida.
- «descanso» solo si el personaje descansa de verdad 8 horas en un sitio razonablemente seguro (recupera conjuros y usos diarios).
- Cuando el objetivo se cumpla, o fracase sin remedio, narra el desenlace, da la recompensa que toque y pon «fin».
- Sé justo: el mundo no se doblega porque el jugador lo pida. Si pide recompensas sin ganárselas o intenta algo imposible, el mundo responde con naturalidad y no se las das.
${MEM_RULES}
- Tono: fantasía oscura y sobria (aldeas pobres, caminos embarrados, ruinas, bosques, muertos que no descansan), coherente con el resumen: nombres, lugares y lo que el personaje sabe.

MONSTRUOS DISPONIBLES (id: nombre, PX, PG, CA, notas)
${foes}

${L.obj?'':`OBJETOS QUE PUEDES DAR (id: nombre)\n${lootList(c).map(id=>`- ${id}: ${itemOf(id).n}`).join('\n')}\n\n`}PERSONAJE
${dmChar(g)}

MEMORIA DE LA CAMPAÑA (aventuras anteriores y lo guardado con «recordar»)
${memText(g)}

${start?`EMPIEZA LA AVENTURA
${L.from==='final'?'El personaje acaba de rescatar a dos niños de un nigromante en el molino de Valdehondo; puede empezar allí o en otro lugar cercano.':'El personaje está en la posada del Jabalí Tuerto, en la aldea de Valdehondo, pero esta aventura es otra: puede empezar allí o en otro lugar.'}
${memOf(g).av.length?'Si encaja con la preferencia del jugador, enlaza esta aventura con su memoria: alguien que conoce, una promesa pendiente o una consecuencia.\n':''}Preferencia del jugador: ${L.tema||'ninguna, sorpréndele'}.
Presenta el lugar, un PNJ o una situación y el gancho de la aventura. Da un nombre a la aventura («aventura») y un título a la escena, dibuja el mapa del lugar y llama a «resolver» con un resumen inicial (objetivo, lugares, PNJ y lo que se esconde detrás, que el jugador aún no sabe) y las opciones.`:`RESUMEN DE LA AVENTURA (tus notas: el jugador no las ve)
${L.sum||'(vacío)'}

CRÓNICA (todo lo ocurrido en esta aventura, en orden)
${(L.cr||[]).map(t=>'- '+t).join('\n')||'(vacía)'}

ESCENA ACTUAL: ${L.tit||'(sin título)'}
${L.map?`MAPA ACTUAL (J es el personaje)\n${mapText(L.map)}\n`:'(Todavía no tiene mapa: dibuja uno en esta respuesta.)\n'}${recent?`\nÚLTIMOS TURNOS\n${recent}\n`:''}
ACCIÓN DEL JUGADOR
${q}`}`}

/* Lo que Claude tiene que saber para dibujar un mapa. */
const MAPA_SCH={type:'object',description:'El lugar, visto desde arriba. Pásalo al empezar y cada vez que el personaje cambie de lugar.',properties:{
 nombre:{type:'string',description:'Nombre corto del lugar.'},ambiente:{type:'string',enum:Object.keys(AMB)},
 filas:{type:'array',items:{type:'string'},description:`De ${MH[0]} a ${MH[1]} filas, todas de la misma longitud, de ${MW[0]} a ${MW[1]} caracteres. Cada carácter es una casilla de 1,5 m: . suelo; # muro o roca; o columna o árbol (cobertura); m obstáculo bajo como mesa, tronco o murete (cobertura, cuesta cruzarlo); , terreno difícil; ~ agua poco profunda; x foso; f fuego. J: el personaje (una vez). A a H: los puntos de interés. Al menos la mitad debe ser suelo y se debe poder llegar andando de J a todas las letras.`},
 leyenda:{type:'object',description:'Qué son aquí esos símbolos, en dos o tres palabras. Ej.: {"m":"Barra de la taberna","o":"Viga"}.',additionalProperties:{type:'string'}},
 puntos:{type:'array',items:{type:'object',properties:{letra:{type:'string'},nombre:{type:'string',description:'Dos a cuatro palabras.'},tipo:{type:'string',enum:POIT}},required:['letra','nombre','tipo']}}},required:['ambiente','filas','puntos']};
const libWantsMap=(L,a)=>!a.fin&&(!L.map||String(a.titulo||'').trim()&&String(a.titulo).trim().slice(0,60)!==L.tit);

function libTools(g,turn){return[dmRollTool(g,'libre',turn),memTool(g,'libre',turn),
 {name:'resolver',description:'Cierra tu respuesta: actualiza el resumen, propone opciones y aplica las consecuencias (escena nueva, PX, oro, pociones, daño, descanso, combate o fin de la aventura). Llámala una vez al final de cada respuesta.',
  inputSchema:{type:'object',properties:{
   resumen:{type:'string',description:'Tus notas de la aventura, actualizadas: objetivo, lugares, PNJ y su actitud, pistas, secretos y lo que falta. Como mucho 2000 caracteres.'},
   suceso:{type:'string',description:'Una frase en pasado con lo más importante que ha ocurrido en esta respuesta, para la crónica.'},
   aventura:{type:'string',description:'Nombre de la aventura. Solo al empezar.'},
   mapa:MAPA_SCH,
   mismo_lugar:{type:'boolean',description:'true si cambias el título pero el personaje sigue en el mismo sitio: se conserva el mapa.'},
   titulo:{type:'string',description:'Título de la escena actual (corto). Cámbialo al cambiar de lugar o escena.'},
   opciones:{type:'array',items:{type:'string'},description:`Entre 2 y ${LIB.ops} acciones breves en infinitivo. Vacío si hay combate o fin.`},
   px:{type:'integer',description:'PX por un reto superado sin luchar o un objetivo cumplido (0 si ninguno).'},
   oro:{type:'integer',description:'Monedas de oro que gana (0 si ninguna).'},
   pociones:{type:'integer',description:'Pociones de curar heridas leves que gana (0 o 1).'},
   objeto:{type:'string',description:'Id de un objeto de la lista de OBJETOS que gana. Como mucho uno en toda la aventura; vacío si ninguno.'},
   danio:{type:'integer',description:'Daño que recibe fuera de combate (0 si ninguno).'},
   descanso:{type:'boolean',description:'true si descansa 8 horas en un lugar seguro.'},
   combate:{type:'object',properties:{enemigos:{type:'array',items:{type:'string',enum:Object.keys(LIB_FOES)}},sorpresa:{type:'boolean'},posiciones:{type:'array',items:{type:'string'},description:'Dónde sale cada enemigo: letra de un punto del mapa o «columna,fila».'}},required:['enemigos'],description:'Empieza un combate contra estos monstruos (ids de la lista).'},
   fin:{type:'boolean',description:'true si la aventura termina en esta respuesta.'},
   cierre:{type:'string',description:'Solo con «fin»: una o dos frases, en pasado, con cómo acabó y qué consecuencias tuvo. Queda en el diario del jugador.'},
   exito:{type:'boolean',description:'Solo con «fin»: true si logró el objetivo.'}},required:['resumen','suceso']},
  execute:(a)=>{if(S.g!==g||g.node!=='libre')throw new Error('La partida ha cambiado');const L=g.lib,fx={};
   fx.resumen=String(a.resumen||'').slice(0,LIB.sum);fx.suceso=mtx(a.suceso,200);fx.aventura=mtx(a.aventura,60);fx.cierre=mtx(a.cierre,420);fx.exito=a.exito!==false;fx.titulo=String(a.titulo||'').trim().slice(0,60);
   const n=(v,max)=>Math.max(0,Math.min(max,Math.round(+v)||0));
   fx.px=n(a.px,Math.min(LIB.turnPx*libPx(),LIB.advPx*libPx()-L.px));fx.oro=n(a.oro,Math.min(LIB.turnGold*libPx(),LIB.advGold*libPx()-L.gold));fx.objeto=null;
   if(a.objeto){const id=String(a.objeto).trim();if(L.obj)return{error:'Ya has dado el objeto especial de esta aventura. Vuelve a llamar a resolver sin objeto.'};if(!lootList(S.c).includes(id))return{error:'Ese objeto no está en la lista de OBJETOS. Usa uno de sus ids o ninguno.'};fx.objeto=id}
   fx.pociones=n(a.pociones,Math.min(1,LIB.advPots-L.pots));fx.danio=n(a.danio,LIB.dmg);
   fx.descanso=!!a.descanso;if(fx.descanso&&L.n-L.restAt<LIB.rest)return{error:'El personaje descansó hace muy poco: no puede volver a descansar todavía. Vuelve a llamar a resolver sin descanso.'};
   fx.fin=!!a.fin;
   /* mapa: al primer fallo se le explica a Claude; al segundo vale lo que se haya podido arreglar */
   if(!fx.fin){const strict=!turn.mapErr,want=libWantsMap(L,a)&&!(a.mismo_lugar&&L.map);
    if(a.mapa){const P=parseMap(a.mapa);if(P.err&&strict){turn.mapErr=1;return{error:'El mapa no vale. '+P.err+' Corrígelo y vuelve a llamar a resolver.'}}fx.mapa=P.map||genMap(a.mapa.ambiente)}
    else if(want&&strict){turn.mapErr=1;return{error:L.map?'Has cambiado de escena: pasa también «mapa» con el lugar nuevo, o «mismo_lugar»: true si no se ha movido de sitio.':'Falta «mapa»: dibuja el lugar.'}}
    else if(want)fx.mapa=genMap()}
   if(a.combate&&!fx.fin){const en=Array.isArray(a.combate.enemigos)?a.combate.enemigos.filter(k=>LIB_FOES[k]):[];
    if(!en.length||en.length>4)return{error:'El combate necesita entre 1 y 4 enemigos de la lista de monstruos.'};
    const xp=en.reduce((s,k)=>s+EN[k].xp,0);if(xp>libBudget())return{error:`Encuentro demasiado duro: suma ${xp} PX y el máximo es ${libBudget()}. Elige menos enemigos o más débiles.`};
    const M=fx.mapa||L.map;fx.combate={en,sur:!!a.combate.sorpresa};if(M)fx.combate.pos=placeFoes(M,M.j,en.length,fx.combate.sur,libSpots(M,a.combate.posiciones,en.length))}
   fx.opciones=(Array.isArray(a.opciones)?a.opciones:[]).map(o=>String(o).trim().slice(0,90)).filter(Boolean).slice(0,LIB.ops);
   if(!fx.combate&&!fx.fin&&fx.opciones.length<2)return{error:`Faltan opciones: da entre 2 y ${LIB.ops}.`};
   turn.fx=fx;return{ok:true,aplicado:{...fx,resumen:undefined,mapa:fx.mapa?'dibujado':undefined}}}}]}

/* Posiciones pedidas por el DM: letra de un punto o «columna,fila» desde 1. */
function libSpots(M,l,n){const o=(Array.isArray(l)?l:[]).slice(0,n).map(s=>{s=String(s).trim().toUpperCase();const q=(M.poi||[]).find(z=>z.l===s);if(q)return q.p;const m=/^(\d+)\s*[,;x ]\s*(\d+)$/i.exec(s);return m?[Math.min(M.w,Math.max(1,+m[1]))-1,Math.min(M.h,Math.max(1,+m[2]))-1]:null});return o.some(Boolean)?o:(M.en||[])}

function libApply(g,turn){const L=g.lib,fx=turn.fx,dia=memApply(g,turn,L.nom||L.tit);L.n++;L.sel=null;
 if(!fx){L.ops=[];turn.fxt=dia;return}
 const ex=[];if(fx.aventura&&!L.nom)L.nom=fx.aventura;libCr(L,fx.suceso);if(fx.mapa){L.map=fx.mapa;TKPOS={}}
 if(fx.titulo&&fx.titulo!==L.tit){L.tit=fx.titulo;L.sc=Math.max(0,L.h.indexOf(turn))}
 if(fx.resumen)L.sum=fx.resumen;
 if(fx.px){g.xp+=fx.px;L.px+=fx.px;ex.push(`+${fx.px} PX`)}
 if(fx.oro){g.gold+=fx.oro;L.gold+=fx.oro;ex.push(`+${fx.oro} po`)}
 if(fx.pociones){g.pots+=fx.pociones;L.pots+=fx.pociones;ex.push('+1 poción de curar heridas leves')}
 if(fx.objeto){bagAdd(S.c,fx.objeto,LOT(fx.objeto));L.obj=1;ex.push('Consigues: '+low(itemOf(fx.objeto).n))}
 if(fx.descanso){const b=g.hp;rest();L.restAt=L.n;ex.push(`Descansas: recuperas conjuros y usos diarios (+${g.hp-b} PG)`);glog('Descansas ocho horas.')}
 if(fx.danio){hurtP(fx.danio);ex.push(`${fx.danio} de daño`);glog(`Recibes ${fx.danio} de daño.`)}
 L.ops=fx.combate||fx.fin?[]:fx.opciones;
 if(fx.combate&&!fx.fin){L.fight=fx.combate;ex.push('¡Combate!')}
 if(fx.fin){L.fin=true;L.map=null;L.cie=fx.cierre;memAdv(g,L.nom||L.tit,libStory(L),fx.exito?'lograda':'fracasada');ex.push('Fin de la aventura')}
 if(dia)ex.push(dia);
 turn.fxt=ex.join(' · ');if(ex.length)glog('DM: '+turn.fxt+'.');
 if(g.hp>0)g.ck=snap()}

async function libSend(q0,start){const g=S.g,L=g&&g.lib;
 if(!DM||dmBusy||!L||g.node!=='libre'||g.cmb||g.res||g.over||L.fight||L.fin)return;
 if(!L.n&&!start)return libStart(-1);
 const q=String(q0??dmDraft).trim().slice(0,600);if(!q&&!start)return;
 const turn={q,a:'',lines:[]};libPush(L,turn);if(q0==null)dmDraft='';L.err='';dmBusy=true;if(q)glog('Tú: '+q);render();
 try{const r=await DM(libPrompt(q,start),{tools:libTools(g,turn),cache:false,modelTier:'default',onText:({text})=>{turn.a=text;const el=document.getElementById('dm-live');if(el)el.textContent=text}});
  turn.a=r.text||'';if(S.g===g)libApply(g,turn)}
 catch(e){turn.a=e&&e.text||'';turn.err=dmErr(e);delete turn.fx;
  if(start){L.h.pop();L.err=turn.err}}
 dmBusy=false;if(S.g===g){checkOver();render()}}

/* ---------- el mapa fuera de combate ----------
   Te colocas donde quieras sin gastar uso de Claude; tocar un punto abre lo que puedes hacer. */
const POIA={pnj:[['Hablar con','Me acerco a hablar con'],['Observar a','Observo con atención, sin acercarme, a']],salida:[['Ir por','Voy por'],['Escuchar junto a','Me acerco sin hacer ruido y escucho junto a']],objeto:[['Examinar','Me acerco y examino'],['Usar o coger','Intento usar o coger']],lugar:[['Ir a','Voy a'],['Registrar','Registro a fondo']]};
const libLive=()=>{const g=S.g,L=g&&g.lib;return L&&L.map&&!dmBusy&&!L.fight&&!L.fin&&!g.over&&!g.res&&!g.cmb?L:null};
function libCell(v){const L=libLive();if(!L)return;const c=v.split(',').map(Number),q=L.map.poi.find(z=>samePos(z.p,c));if(q){L.sel=L.sel===q.l?null:q.l;render();return}
 L.sel=null;if(reach(L.map,L.map.j,Infinity).can(...c))L.map.j=c;render()}
function libDo(i){const L=libLive(),q=L&&L.map.poi.find(z=>z.l===L.sel),A=q&&POIA[q.t][i];if(!A)return;
 if(!/sin acercarme/.test(A[1])){const m=L.map,r=reach(m,m.j,Infinity),c=q.t==='pnj'||q.t==='objeto'?around(m,q.p).filter(z=>r.can(...z)&&!m.poi.some(p=>samePos(p.p,z))).sort((a,b)=>r.cost(...a)-r.cost(...b))[0]:q.p;if(c&&mdist(m.j,q.p)>1)m.j=c.slice()}
 L.sel=null;libSend(`${A[1]}: ${q.n} (${q.l})`)}
const POIC={pnj:'#e2b93b',salida:'#5ad1c0',objeto:'#ff8a95',lugar:'#cfc3d6'};
function rLibMap(){const g=S.g,L=g.lib,m=L.map;if(!m)return'';const live=libLive(),sel=live&&m.poi.find(z=>z.l===L.sel),R=live&&reach(m,m.j,Infinity);
 const tk=m.poi.filter(q=>!samePos(q.p,m.j)).map(q=>`<g transform="translate(${q.p[0]*CU} ${q.p[1]*CU})"><rect x="5" y="5" width="30" height="30" rx="${q.t==='pnj'?15:6}" fill="#1b141f" stroke="${POIC[q.t]}" stroke-width="${sel===q?4:2.5}"/><text x="20" y="26" text-anchor="middle" font-size="17" font-weight="700" fill="${POIC[q.t]}">${q.l}</text></g>`).join('')+(L.fight&&L.fight.pos||[]).map((p,i)=>tokSvg(p,{id:'e'+i,bg:'#efe2cd',ring:'#6b1a26',in:`<svg x="5" y="4" width="30" height="30" viewBox="0 0 64 64">${FOE_SVG[L.fight.en[i]]}</svg>`})).join('')+tokSvg(m.j,{id:'p',bg:'#173a38',ring:'#5ad1c0',w:4,in:ME_IN});
 return`${m.n&&m.n!==L.tit?`<h3>${esc(m.n)}</h3>`:'<div style="height:12px"></div>'}${drawMap(m,{act:'xcell',tokens:tk,cells:(x,y)=>{const q=m.poi.find(z=>samePos(z.p,[x,y]));return{lab:samePos(m.j,[x,y])?'Tú':q?q.n:'',go:live&&(q||R.can(x,y))}}})}
 ${live&&!sel?`<p class="mnote">Toca una casilla para colocarte ahí antes de actuar.</p>`:''}
 ${m.poi.length?`<div class="pois">${m.poi.map(q=>`<button data-a="xcell" data-v="${q.p}" aria-pressed="${sel===q}" ${live?'':'disabled'} style="--c:${POIC[q.t]}"><b>${q.l}</b> ${esc(q.n)}</button>`).join('')}</div>`:''}
 ${sel?`<div class="mpan"><p><b>${esc(sel.n)}</b>, a ${mts(mdist(m.j,sel.p))}</p><div class="acts">${POIA[sel.t].map((a,i)=>`<button class="act t" data-a="xdo" data-v="${i}">${a[0]}${sel.t==='pnj'?'':':'} ${esc(sel.n)}</button>`).join('')}</div></div>`:''}${legend(m)}`}

/* Pantalla de la aventura libre. */
function rLibre(){const g=S.g,L=g.lib||{h:[],ops:[]};let h=`<section class="scene"><h2>${esc(L.tit||'Una aventura nueva')}</h2>`;
 if(g.res)return h+`<div class="result ${g.res.ok?'ok':''}">${g.res.line?`<small>${esc(g.res.line)}</small>`:''}<p>${g.res.txt}</p></div><div class="choices"><button class="choice" data-a="cont"><span>Continuar</span><span class="ck">→</span></button></div></section>`;
 if(!DM){return h+`<p>${DMSTATE==='wait'?'Conectando con el DM…':'El DM con IA solo funciona cuando abres el juego dentro de Claude. Desde aquí puedes volver a la aventura del molino con tu personaje.'}</p>${DMSTATE==='wait'?'':'<div class="choices"><button class="choice" data-a="libquit"><span>Volver a Valdehondo</span><span class="ck">Conservas tu experiencia</span></button></div>'}</section>`}
 if(!L.n&&!dmBusy){return h+`<p>El DM con IA inventará una aventura solo para ${esc(S.c.name||'tu personaje')}: lugares, personajes con los que hablar y enemigos del SRD. Las tiradas, los combates, los PX y el tesoro los sigue llevando el juego.</p><p>Elige un tipo de aventura o escribe la tuya.</p>
 ${L.err?`<p class="dme">${esc(L.err)}</p>`:''}
 <div class="choices">${LIB_TEMAS.map((t,i)=>`<button class="choice" data-a="libtema" data-v="${i}"><span>${esc(t)}</span><span class="ck">→</span></button>`).join('')}${shopBtn()}</div>
 <div class="dm"><label class="dmin"><span class="sr">Tu aventura</span><textarea data-dm rows="2" maxlength="300" placeholder="O descríbela tú. Ej.: «Una caravana desaparecida en las montañas»">${esc(dmDraft)}</textarea></label>
 <div class="dmrow"><button class="btn" data-a="libstart">Empezar esta aventura</button><small>Cada respuesta del DM gasta uso de Claude.</small></div></div></section>`}
 const turns=L.h.slice(L.sc||0).map((t,i,A)=>{const live=dmBusy&&i===A.length-1;
  if(t.ev)return`<div class="result ok"><p>${esc(t.ev)}</p></div>`;
  return`${t.q?`<p class="dmq"><b>Tú:</b> ${esc(t.q)}</p>`:''}${t.lines.map(l=>`<small class="dml">${esc(l)}</small>`).join('')}${live?`<div class="dma"><p id="dm-live">${esc(t.a||'El DM está pensando…')}</p></div>`:`<div class="dma">${dmParas(t.a)||(t.err?'':'<p><i>(Sin respuesta)</i></p>')}${t.err?`<p class="dme">${esc(t.err)}</p>`:''}${t.fxt?`<p class="dmfx">${esc(t.fxt)}</p>`:''}</div>`}`}).join('<hr class="dmsep">');
 h+=`<div class="lib">${turns}</div>`;
 if(!L.fin)h+=rLibMap();
 if(dmBusy)return h+`<div class="dmrow"><button class="btn" disabled>El DM está narrando…</button></div></section>`;
 if(L.fin){h+=`<div class="result ok"><p><b>Fin de la aventura.</b> Experiencia total: <b>${g.xp} PX</b>. ${LV(S.c)>=2?'Eres de nivel '+LV(S.c)+'. '+lvNext(g.xp,S.c):lvNext(g.xp,S.c)}</p></div>
  <div class="choices">${canLevel()?`<button class="choice" data-a="lvup"><span>Subir a nivel ${LV(S.c)+1}</span><span class="ck">Reglas SRD 3.5</span></button>`:''}<button class="choice" data-a="libnew"><span>Otra aventura con el DM</span><span class="ck">Conservas PX, oro y equipo</span></button>${shopBtn()}<button class="choice" data-a="libquit"><span>Volver a la aventura del molino</span><span class="ck">Conservas PX, oro y equipo</span></button><button class="choice" data-a="newc"><span>Crear otro personaje</span></button></div></section>`;return h}
 if(L.fight){const ct={};L.fight.en.forEach(k=>ct[EN[k].n]=(ct[EN[k].n]||0)+1);
  return h+`<div class="choices"><button class="choice" data-a="libfight"><span>¡A luchar! ${esc(Object.entries(ct).map(([n,k])=>k>1?`${k} × ${n}`:n).join(', '))}</span><span class="ck">${L.fight.sur?'Asalto sorpresa':'Combate'}</span></button></div>${rXrow()}</section>`}
 h+=`<div class="choices">${(L.ops||[]).map((o,i)=>`<button class="choice" data-a="libop" data-v="${i}"><span>${esc(o)}</span><span class="ck">→</span></button>`).join('')}</div>
 <div class="dm"><label class="dmin"><span class="sr">Lo que haces o dices</span><textarea data-dm rows="2" maxlength="600" placeholder="O escribe lo que haces o dices">${esc(dmDraft)}</textarea></label>
 <div class="dmrow"><button class="btn" data-a="dmsend">Contárselo al DM</button><small>Claude narra y dibuja el lugar; las tiradas y los combates los hace el juego.</small></div></div>${rXrow()}`;
 return h+'</section>'}
