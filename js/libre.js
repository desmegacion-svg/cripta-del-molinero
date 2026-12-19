/* Aventura libre: el DM con IA inventa una aventura nueva, escena a escena.
   Claude narra, da voz a los PNJ, propone opciones y elige los encuentros;
   el juego hace las tiradas, los combates (con los monstruos del SRD de EN),
   los PX, los PG y el tesoro, dentro de los límites de LIB. */

const LIB={turnPx:300,advPx:600,turnGold:60,advGold:300,advPots:3,dmg:8,ops:4,rest:4,hist:6,keep:60};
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
 libPush(L,{q:'',ev:`Combate: vences a ${who} (+${xp} PX). Te quedan ${S.g.hp} PG.`,a:'',lines:[]});L.fight=null;L.ops=libOpsDef.slice()}};
FIGHTS.libre={en:()=>S.g.lib.fight.en.slice(),win:'libre'};
FIGHTS.libreS={en:()=>S.g.lib.fight.en.slice(),win:'libre',sur:1};

function libPush(L,t){L.h.push(t);while(L.h.length>LIB.keep){L.h.shift();L.sc=Math.max(0,(L.sc||0)-1)}}

/* Empieza una aventura libre con el mismo personaje: conserva PX, oro y pociones. */
function startLibre(){const o=S.g,from=o.node==='final'||o.node==='libre'&&o.lib&&o.lib.fin?'final':'intro';const keep={xp:o.xp,gold:o.gold,pots:o.pots};
 newGame(keep.xp);const g=S.g;g.gold=keep.gold;g.pots=Math.max(g.pots,keep.pots);
 g.lib={n:0,tit:'',sum:'',h:[],sc:0,ops:[],fight:null,fin:false,px:0,gold:0,pots:0,restAt:-99,from,tema:'',err:''};go('libre')}

function libStart(i){const L=S.g.lib;if(!L||L.n||dmBusy)return;L.tema=i>=0?(i?LIB_TEMAS[i]:''):dmDraft.trim().slice(0,300);dmDraft='';libSend('',true)}

function libFight(){const g=S.g,L=g.lib;if(!L||!L.fight||g.cmb)return;g.ck=snap();startFight(L.fight.sur?'libreS':'libre')}

function libPrompt(q,start){const g=S.g,L=g.lib,c=S.c;
 const foes=Object.keys(LIB_FOES).map(k=>`- ${k}: ${EN[k].n}, ${EN[k].xp} PX, ${EN[k].hp} PG, CA ${EN[k].ac}. ${LIB_FOES[k]}`).join('\n');
 const recent=L.h.slice(start?L.h.length:-(LIB.hist+1),-1).map(t=>t.ev?`[${t.ev}]`:`${t.q?'Jugador: '+t.q+'\n':''}${t.lines.length?'Tiradas: '+t.lines.join(' | ')+'\n':''}${t.fxt?'Efectos: '+t.fxt+'\n':''}DM: ${t.a||'(sin respuesta)'}`).join('\n\n');
 const left={px:LIB.advPx*libPx()-L.px,gold:LIB.advGold-L.gold,pots:LIB.advPots-L.pots};
 return `Eres el Dungeon Master de una partida en solitario de D&D 3.5 (reglas del SRD), en español neutro, sin vosotros ni expresiones de España. Es una AVENTURA LIBRE que inventas tú, escena a escena, para un único personaje de nivel ${LV(c)}. El código del juego lleva las reglas: tiradas, combates, PX, PG y tesoro. Tú narras, das voz a los PNJ y decides qué pasa, dentro de los límites de tus herramientas.

CÓMO RESPONDER
- Narra en segunda persona, en 1 a 3 párrafos cortos separados por una línea en blanco. Texto plano, sin Markdown ni encabezados.
- Los PNJ hablan con su propia voz, con diálogos que empiezan por raya (—). Dales nombre y carácter, y que reaccionen según su carácter y las tiradas.
- No decidas por el jugador ni le hagas actuar más allá de lo que ha escrito.
- Si el resultado es incierto, llama antes a «tirada» (como mucho ${DM_ROLLS}): habilidades, características o salvaciones (fort, ref, vol). CD orientativas: fácil 10, media 15, difícil 20. Usa los resultados que te devuelva; si falla, falla.
- Termina SIEMPRE llamando una vez a «resolver» con el resumen actualizado y entre 2 y ${LIB.ops} opciones: acciones breves en infinitivo, distintas entre sí, que tengan sentido ahora (hablar, investigar, avanzar con sigilo, luchar…). El jugador también puede escribir lo que quiera.

REGLAS DE LA AVENTURA
- Aventura corta: un gancho claro, 4 a 8 escenas (exploración, PNJ, una complicación) y un enfrentamiento final. Cambia «titulo» cuando el personaje cambie de lugar o de escena.
- Combate: no lo resuelvas narrando. Cuando empiece una pelea, narra hasta que se desenvainan las armas y pasa «combate» a «resolver» (sin opciones). Usa solo los monstruos de la lista, de 1 a 4, y la suma de sus PX no puede pasar de ${libBudget()}. «sorpresa» solo si el personaje la ha ganado (sigilo con éxito, emboscada suya). No todo se resuelve luchando: los PNJ pueden negociar, huir o rendirse.
- El juego da los PX de los combates. Tú puedes dar PX por superar retos sin luchar o por cumplir objetivos: como mucho ${LIB.turnPx*libPx()} por respuesta y ${left.px} más en esta aventura.
- Tesoro: oro (como mucho ${LIB.turnGold} por respuesta; quedan ${left.gold}) y pociones de curar heridas leves (como mucho 1 por respuesta; quedan ${left.pots}). No des otros objetos mágicos ni equipo: el juego no los puede usar.
- Daño fuera de combate (trampas, caídas, venenos): como mucho ${LIB.dmg}, y normalmente después de una tirada o salvación fallida.
- «descanso» solo si el personaje descansa de verdad 8 horas en un sitio razonablemente seguro (recupera conjuros y usos diarios).
- Cuando el objetivo se cumpla, o fracase sin remedio, narra el desenlace, da la recompensa que toque y pon «fin».
- Sé justo: el mundo no se doblega porque el jugador lo pida. Si pide recompensas sin ganárselas o intenta algo imposible, el mundo responde con naturalidad y no se las das.
- Tono: fantasía oscura y sobria (aldeas pobres, caminos embarrados, ruinas, bosques, muertos que no descansan), coherente con el resumen: nombres, lugares y lo que el personaje sabe.

MONSTRUOS DISPONIBLES (id: nombre, PX, PG, CA, notas)
${foes}

PERSONAJE
${dmChar(g)}

${start?`EMPIEZA LA AVENTURA
${L.from==='final'?'El personaje acaba de rescatar a dos niños de un nigromante en el molino de Valdehondo; puede empezar allí o en otro lugar cercano.':'El personaje está en la posada del Jabalí Tuerto, en la aldea de Valdehondo, pero esta aventura es otra: puede empezar allí o en otro lugar.'}
Preferencia del jugador: ${L.tema||'ninguna, sorpréndele'}.
Presenta el lugar, un PNJ o una situación y el gancho de la aventura. Da un título a la escena y llama a «resolver» con un resumen inicial (objetivo, lugares, PNJ y lo que se esconde detrás, que el jugador aún no sabe) y las opciones.`:`RESUMEN DE LA AVENTURA (tus notas: el jugador no las ve)
${L.sum||'(vacío)'}

ESCENA ACTUAL: ${L.tit||'(sin título)'}
${recent?`\nÚLTIMOS TURNOS\n${recent}\n`:''}
ACCIÓN DEL JUGADOR
${q}`}`}

function libTools(g,turn){return[dmRollTool(g,'libre',turn),
 {name:'resolver',description:'Cierra tu respuesta: actualiza el resumen, propone opciones y aplica las consecuencias (escena nueva, PX, oro, pociones, daño, descanso, combate o fin de la aventura). Llámala una vez al final de cada respuesta.',
  inputSchema:{type:'object',properties:{
   resumen:{type:'string',description:'Tus notas de la aventura, actualizadas: objetivo, lugares, PNJ y su actitud, pistas, secretos y lo que falta. Como mucho 1500 caracteres.'},
   titulo:{type:'string',description:'Título de la escena actual (corto). Cámbialo al cambiar de lugar o escena.'},
   opciones:{type:'array',items:{type:'string'},description:`Entre 2 y ${LIB.ops} acciones breves en infinitivo. Vacío si hay combate o fin.`},
   px:{type:'integer',description:'PX por un reto superado sin luchar o un objetivo cumplido (0 si ninguno).'},
   oro:{type:'integer',description:'Monedas de oro que gana (0 si ninguna).'},
   pociones:{type:'integer',description:'Pociones de curar heridas leves que gana (0 o 1).'},
   danio:{type:'integer',description:'Daño que recibe fuera de combate (0 si ninguno).'},
   descanso:{type:'boolean',description:'true si descansa 8 horas en un lugar seguro.'},
   combate:{type:'object',properties:{enemigos:{type:'array',items:{type:'string',enum:Object.keys(LIB_FOES)}},sorpresa:{type:'boolean'}},required:['enemigos'],description:'Empieza un combate contra estos monstruos (ids de la lista).'},
   fin:{type:'boolean',description:'true si la aventura termina en esta respuesta.'}},required:['resumen']},
  execute:(a)=>{if(S.g!==g||g.node!=='libre')throw new Error('La partida ha cambiado');const L=g.lib,fx={};
   fx.resumen=String(a.resumen||'').slice(0,1500);fx.titulo=String(a.titulo||'').trim().slice(0,60);
   const n=(v,max)=>Math.max(0,Math.min(max,Math.round(+v)||0));
   fx.px=n(a.px,Math.min(LIB.turnPx*libPx(),LIB.advPx*libPx()-L.px));fx.oro=n(a.oro,Math.min(LIB.turnGold,LIB.advGold-L.gold));fx.pociones=n(a.pociones,Math.min(1,LIB.advPots-L.pots));fx.danio=n(a.danio,LIB.dmg);
   fx.descanso=!!a.descanso;if(fx.descanso&&L.n-L.restAt<LIB.rest)return{error:'El personaje descansó hace muy poco: no puede volver a descansar todavía. Vuelve a llamar a resolver sin descanso.'};
   fx.fin=!!a.fin;
   if(a.combate&&!fx.fin){const en=Array.isArray(a.combate.enemigos)?a.combate.enemigos.filter(k=>LIB_FOES[k]):[];
    if(!en.length||en.length>4)return{error:'El combate necesita entre 1 y 4 enemigos de la lista de monstruos.'};
    const xp=en.reduce((s,k)=>s+EN[k].xp,0);if(xp>libBudget())return{error:`Encuentro demasiado duro: suma ${xp} PX y el máximo es ${libBudget()}. Elige menos enemigos o más débiles.`};
    fx.combate={en,sur:!!a.combate.sorpresa}}
   fx.opciones=(Array.isArray(a.opciones)?a.opciones:[]).map(o=>String(o).trim().slice(0,90)).filter(Boolean).slice(0,LIB.ops);
   if(!fx.combate&&!fx.fin&&fx.opciones.length<2)return{error:`Faltan opciones: da entre 2 y ${LIB.ops}.`};
   turn.fx=fx;return{ok:true,aplicado:{...fx,resumen:undefined}}}}]}

function libApply(g,turn){const L=g.lib,fx=turn.fx;L.n++;
 if(!fx){L.ops=[];return}
 const ex=[];
 if(fx.titulo&&fx.titulo!==L.tit){L.tit=fx.titulo;L.sc=Math.max(0,L.h.indexOf(turn))}
 if(fx.resumen)L.sum=fx.resumen;
 if(fx.px){g.xp+=fx.px;L.px+=fx.px;ex.push(`+${fx.px} PX`)}
 if(fx.oro){g.gold+=fx.oro;L.gold+=fx.oro;ex.push(`+${fx.oro} po`)}
 if(fx.pociones){g.pots+=fx.pociones;L.pots+=fx.pociones;ex.push('+1 poción de curar heridas leves')}
 if(fx.descanso){const b=g.hp;rest();L.restAt=L.n;ex.push(`Descansas: recuperas conjuros y usos diarios (+${g.hp-b} PG)`);glog('Descansas ocho horas.')}
 if(fx.danio){hurtP(fx.danio);ex.push(`${fx.danio} de daño`);glog(`Recibes ${fx.danio} de daño.`)}
 L.ops=fx.combate||fx.fin?[]:fx.opciones;
 if(fx.combate&&!fx.fin){L.fight=fx.combate;ex.push('¡Combate!')}
 if(fx.fin){L.fin=true;ex.push('Fin de la aventura')}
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

/* Pantalla de la aventura libre. */
function rLibre(){const g=S.g,L=g.lib||{h:[],ops:[]};let h=`<section class="scene"><h2>${esc(L.tit||'Una aventura nueva')}</h2>`;
 if(g.res)return h+`<div class="result ${g.res.ok?'ok':''}">${g.res.line?`<small>${esc(g.res.line)}</small>`:''}<p>${g.res.txt}</p></div><div class="choices"><button class="choice" data-a="cont"><span>Continuar</span><span class="ck">→</span></button></div></section>`;
 if(!DM){return h+`<p>${DMSTATE==='wait'?'Conectando con el DM…':'El DM con IA solo funciona cuando abres el juego dentro de Claude. Desde aquí puedes volver a la aventura del molino con tu personaje.'}</p>${DMSTATE==='wait'?'':'<div class="choices"><button class="choice" data-a="libquit"><span>Volver a Valdehondo</span><span class="ck">Conservas tu experiencia</span></button></div>'}</section>`}
 if(!L.n&&!dmBusy){return h+`<p>El DM con IA inventará una aventura solo para ${esc(S.c.name||'tu personaje')}: lugares, personajes con los que hablar y enemigos del SRD. Las tiradas, los combates, los PX y el tesoro los sigue llevando el juego.</p><p>Elige un tipo de aventura o escribe la tuya.</p>
 ${L.err?`<p class="dme">${esc(L.err)}</p>`:''}
 <div class="choices">${LIB_TEMAS.map((t,i)=>`<button class="choice" data-a="libtema" data-v="${i}"><span>${esc(t)}</span><span class="ck">→</span></button>`).join('')}</div>
 <div class="dm"><label class="dmin"><span class="sr">Tu aventura</span><textarea data-dm rows="2" maxlength="300" placeholder="O descríbela tú. Ej.: «Una caravana desaparecida en las montañas»">${esc(dmDraft)}</textarea></label>
 <div class="dmrow"><button class="btn" data-a="libstart">Empezar esta aventura</button><small>Cada respuesta del DM gasta uso de Claude.</small></div></div></section>`}
 const turns=L.h.slice(L.sc||0).map((t,i,A)=>{const live=dmBusy&&i===A.length-1;
  if(t.ev)return`<div class="result ok"><p>${esc(t.ev)}</p></div>`;
  return`${t.q?`<p class="dmq"><b>Tú:</b> ${esc(t.q)}</p>`:''}${t.lines.map(l=>`<small class="dml">${esc(l)}</small>`).join('')}${live?`<div class="dma"><p id="dm-live">${esc(t.a||'El DM está pensando…')}</p></div>`:`<div class="dma">${dmParas(t.a)||(t.err?'':'<p><i>(Sin respuesta)</i></p>')}${t.err?`<p class="dme">${esc(t.err)}</p>`:''}${t.fxt?`<p class="dmfx">${esc(t.fxt)}</p>`:''}</div>`}`}).join('<hr class="dmsep">');
 h+=`<div class="lib">${turns}</div>`;
 if(dmBusy)return h+`<div class="dmrow"><button class="btn" disabled>El DM está narrando…</button></div></section>`;
 if(L.fin){h+=`<div class="result ok"><p><b>Fin de la aventura.</b> Experiencia total: <b>${g.xp} PX</b>. ${LV(S.c)>=2?'Eres de nivel '+LV(S.c)+'. '+lvNext(g.xp,S.c):lvNext(g.xp,S.c)}</p></div>
  <div class="choices">${canLevel()?`<button class="choice" data-a="lvup"><span>Subir a nivel ${LV(S.c)+1}</span><span class="ck">Reglas SRD 3.5</span></button>`:''}<button class="choice" data-a="libnew"><span>Otra aventura con el DM</span><span class="ck">Conservas PX, oro y pociones</span></button><button class="choice" data-a="libquit"><span>Volver a la aventura del molino</span><span class="ck">Conservas tu experiencia</span></button><button class="choice" data-a="newc"><span>Crear otro personaje</span></button></div></section>`;return h}
 if(L.fight){const ct={};L.fight.en.forEach(k=>ct[EN[k].n]=(ct[EN[k].n]||0)+1);
  return h+`<div class="choices"><button class="choice" data-a="libfight"><span>¡A luchar! ${esc(Object.entries(ct).map(([n,k])=>k>1?`${k} × ${n}`:n).join(', '))}</span><span class="ck">${L.fight.sur?'Asalto sorpresa':'Combate'}</span></button></div>${rXrow()}</section>`}
 h+=`<div class="choices">${(L.ops||[]).map((o,i)=>`<button class="choice" data-a="libop" data-v="${i}"><span>${esc(o)}</span><span class="ck">→</span></button>`).join('')}</div>
 <div class="dm"><label class="dmin"><span class="sr">Lo que haces o dices</span><textarea data-dm rows="2" maxlength="600" placeholder="O escribe lo que haces o dices">${esc(dmDraft)}</textarea></label>
 <div class="dmrow"><button class="btn" data-a="dmsend">Contárselo al DM</button><small>Claude narra; las tiradas y los combates los hace el juego.</small></div></div>${rXrow()}`;
 return h+'</section>'}
