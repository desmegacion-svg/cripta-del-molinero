/* DM con IA (modo mixto): en cada escena, además de los botones, el jugador puede
   escribir lo que hace o dice. Claude narra y da voz a los PNJ; el código sigue
   tirando los dados con los bonos reales del personaje y decide qué se puede
   cambiar (a qué escenas se puede ir, cuántos PX y cuánto daño como mucho).
   Solo funciona dentro de Claude (capacidad «sample»); fuera, el cuadro no aparece. */

let DM=null,DMSTATE='wait',dmBusy=false,dmDraft='';
(async()=>{let s=null;try{s=await window.claude?.use?.('sample')}catch(e){}DM=s||null;DMSTATE=s?'ok':'no';
 /* puede llegar antes de que main.js defina S: entonces ya pintará el arranque */
 try{if(S.screen==='play')render()}catch(e){}})();

const DM_PX=300,DM_DMG=6,DM_ROLLS=3;
/* PX que el DM ya ha dado en cada escena. Se guardan en g.f para que el tope valga
   toda la partida, también al volver a la misma escena (g.dm se vacía al cambiar). */
const dmPxUsed=(g,n)=>(g.f.dmpx&&g.f.dmpx[n||g.node])||0;
const dmPxAdd=(g,x)=>{g.f.dmpx=g.f.dmpx||{};g.f.dmpx[g.node]=dmPxUsed(g)+x};
/* PX que el DM puede dar en una escena (las del pueblo, ninguno). */
const dmPxMax=()=>N[S.g.node].pxm??DM_PX;
/* Lo que el DM sabe de cada aventura: n (nombre), no (qué no puede adelantar) y sec (secretos).
   La escena dice a cuál pertenece con «av»; sin él, es la del molino. */
const AVS={molino:{n:'La cripta del molinero',no:'los niños están en la cámara final y solo se llega a ella por las escenas. En la escena final, «F:jefeR» solo si Morvan se rinde de verdad.',
 sec:'Morvan, el sepulturero de Valdehondo, fue expulsado hace un mes por abrir tumbas y juró venganza. Se ha hecho nigromante: tiene a los niños Tomé y Lía atados en una cámara bajo el molino, donde prepara un ritual junto al sarcófago del molinero Anselmo. Le sirven goblins con amuletos de hueso y ha alzado muertos (lobo, esqueletos, zombis). Los esqueletos de la cripta se calman si oyen «Anselmo». La llave del candado de la cámara está en el hatillo de los goblins, entre los sacos del molino. La trampilla del molino tiene una trampa de dardo.'}};
const dmAv=()=>AVS[N[S.g.node].av||'molino'];
const strip=s=>String(s??'').replace(/<[^>]+>/g,'');

/* Salidas que el DM puede abrir desde cada escena (las mismas que ya tienen los botones). */
function dmExits(){const g=S.g,f=g.f;const X={
 intro:{cruce:'Despedirse de Irene y partir hacia el molino'},
 cruce:{lobo:'Subir por la senda del bosque',carros:'Rodear por el camino de carros'},
 lobo:{molino:'El lobo deja de ser un obstáculo (se aparta, huye o queda calmado) y sigues hasta el molino','F:lobo':'El lobo ataca: empieza el combate'},
 lobo_win:{molino:'Seguir subiendo hasta el molino'},
 carros:{molino:'Llegar a la puerta del molino'},
 molino:{molino_int:'Los goblins dejan de ser un obstáculo (huyen, se dejan engañar…) y entras en el molino','F:gob':'Combate contra los dos goblins','F:gobS':'Combate contra los dos goblins, que están desprevenidos (asalto sorpresa)'},
 gob_win:{molino_int:'Entrar en el molino'},
 molino_int:{trampilla:'Acercarse a la trampilla'},
 trampilla:{},
 cripta:f.pass?{pasillo:'Avanzar por el pasillo'}:{'F:esq':'Los esqueletos despiertan y atacan'},
 pasillo:{puerta:'Pasar junto a los esqueletos hasta la puerta','F:esqS':'Atacar a los esqueletos antes de que se levanten (asalto sorpresa)'},
 esq_win:{puerta:'Ir hacia la puerta de roble'},
 puerta:{jefe:'La puerta queda abierta (abierta, forzada o derribada) y entras en la cámara'},
 jefe:{'F:jefe':'Combate contra Morvan y sus muertos','F:jefeS':'Combate contra Morvan, que no ha reaccionado (asalto sorpresa)','F:jefeR':'Morvan se rinde; solo luchas contra sus muertos, que ya no le obedecen'},
 final:{}};return X[g.node]||N[g.node].ex&&N[g.node].ex()||{}}

const DM_FLAGS={morvan:'Sabe que Morvan, el sepulturero expulsado del pueblo, puede estar detrás.',atajo:'Un lobo le guio por un atajo hasta la parte trasera del molino.',alerta:'Los goblins del molino le vieron llegar.',busc:'Ya registró el molino.',llave:'Lleva una llave de hierro grande y nueva.',tarde:'Descansó ocho horas en el molino (Morvan ha tenido tiempo de alzar otro muerto).',leido:'Ya examinó la inscripción de la cripta.',pass:'Sabe que «Anselmo» es la palabra de paso para los muertos.',alerta2:'Morvan sabe que llega.',rindio:'Morvan se rindió.'};

/* Pistas que el DM puede dar por descubiertas en cada escena: desbloquean las mismas
   opciones que si se hubieran conseguido con los botones. */
function dmClues(){const g=S.g,f=g.f,n=g.node,P={};
 if(N[n].av){(N[n].pi?N[n].pi():[]).forEach(k=>P[k]=DM_CLUED[k]);return P}
 if(!f.morvan&&n!=='final')P.morvan='Descubre que Morvan, el sepulturero expulsado del pueblo, está detrás (habilita hacerse pasar por su enviado e intimidarle por su nombre)';
 if(!f.pass&&['cripta','pasillo'].includes(n))P.pass='Descubre que «Anselmo» es la palabra de paso que calma a los muertos';
 if(!f.busc&&n==='molino_int')P.llave='Encuentra el hatillo de los goblins entre los sacos: una poción de curar heridas leves, 14 po y la llave de hierro del candado';
 return P}
/* Textos para el DM de las pistas de la campaña (js/campana.js). */
const DM_CLUED={};
const DM_CLUEFX={morvan:g=>{g.f.morvan=1},pass:g=>{g.f.pass=1;g.f.leido=1},llave:g=>{g.f.busc=1;g.f.llave=1;g.pots++;g.gold+=14}};
const DM_CLUET={morvan:'Pista: Morvan',pass:'Pista: «Anselmo»',llave:'Encuentras poción, 14 po y llave'};

function dmChar(g){const c=S.c,C=calc(c,g);
 const sk=SK.filter(([k])=>C.sk[k].ok).map(([k,nm])=>`${k}: ${nm} ${sg(C.sk[k].tot)}`).join('; ');
 const ab=AB.map(([k,nm])=>`${k}: ${nm} ${sg(C.m[k])}`).join('; ');
 const sp=knownSpells(c).map(id=>SP[id].n).join(', ');
 return `${c.name||'Sin nombre'}: ${RACES[c.race].n} ${CL[c.cls].n} de nivel ${LV(c)}, ${c.al||''}. PG ${g.hp}/${C.hpMax}, CA ${C.ac}. ${g.pots} pociones de curar heridas leves, ${g.gold} po. PX ${g.xp}.${c.pers?' Personalidad: '+strip(c.pers)+'.':''}${c.bg?' Trasfondo: '+strip(c.bg):''}
Características (id: modificador): ${ab}
Salvaciones (id: bono): fort ${sg(C.fo)}; ref ${sg(C.re)}; vol ${sg(C.vo)}
Habilidades que puede usar (id: bono): ${sk}${sp?'\nConjuros que conoce: '+sp:''}`}

function dmPrompt(q){const g=S.g,n=N[g.node],A=dmAv();
 const fl=n.av?vhSabe()||'- Nada destacable todavía.':Object.keys(g.f).filter(k=>DM_FLAGS[k]).map(k=>'- '+DM_FLAGS[k]).join('\n')||'- Nada destacable todavía.';
 const ex=Object.entries(dmExits()),cl=Object.entries(dmClues());
 const ops=n.o().map(o=>'- '+strip(o.l)).join('\n');
 const hist=g.dm.h.slice(0,-1).map(t=>`Jugador: ${t.q}\n${t.lines.length?'Tiradas: '+t.lines.join(' | ')+'\n':''}DM: ${t.a||'(sin respuesta)'}`).join('\n\n');
 return `Eres el Dungeon Master de una partida en solitario de D&D 3.5 (reglas del SRD), en español neutro, sin vosotros ni expresiones de España. La aventura es «${A.n}», de fantasía oscura. El juego (código) lleva las reglas, los dados, el combate y la historia principal; tú narras lo que pasa cuando el jugador escribe una acción libre en la escena actual y das voz a los PNJ.

CÓMO RESPONDER
- Narra en segunda persona, en 1 a 3 párrafos cortos separados por una línea en blanco. Texto plano, sin Markdown ni encabezados.
- Los PNJ hablan con su propia voz, con diálogos que empiezan por raya (—).
- No decidas por el jugador ni le hagas actuar más allá de lo que ha escrito. Puedes terminar con lo que el personaje ve u oye, sin preguntar «¿qué haces?».
- Si el resultado es incierto, llama a la herramienta «tirada» antes de narrar (CD orientativas: fácil 10, media 15, difícil 20, casi imposible 25). No inventes tiradas ni resultados: usa los que te devuelva. Si algo es trivial o imposible, no tires. Como mucho ${DM_ROLLS} tiradas.
- Sé justo con las reglas 3.5 y con lo que el personaje sabe y lleva. No le des objetos, oro, conjuros ni pistas que no se haya ganado.
- No adelantes la aventura: ${A.no} La mayoría de las acciones dejan al personaje en la misma escena.
- Solo si la acción lleva claramente a una de las salidas permitidas, llama a la herramienta «resolver» con ese destino. También puedes dar PX (como mucho ${Math.max(0,dmPxMax()-dmPxUsed(g))} más en esta escena) por superar un obstáculo de forma ingeniosa, o hacer daño (como mucho ${DM_DMG}) si la acción es temeraria y sale mal.
- Si en tu narración el personaje descubre de verdad una de las pistas de la lista de abajo (por una tirada con éxito o porque se la cuentan claramente), pásala en «pistas» al llamar a «resolver», aunque no cambie de escena. No la des si solo la intuye o si la tirada falla.

${MEM_RULES}

MEMORIA DE LA CAMPAÑA (lo que vivió en otras aventuras${n.av?'':'; esta se puede volver a jugar'})
${memText(g)}

SECRETOS DEL DM (no los reveles sin que el personaje los descubra)
${A.sec}

PERSONAJE
${dmChar(g)}

LO QUE YA HA PASADO
${fl}

ESCENA ACTUAL: ${strip(n.t)}
${n.p().map(strip).join('\n')}

Opciones que el juego ya ofrece con botones (el jugador puede elegirlas aparte):
${ops||'- Ninguna'}

Salidas permitidas para «resolver»:
${ex.length?ex.map(([k,v])=>`- ${k}: ${v}`).join('\n'):'- Ninguna: el personaje se queda en la escena.'}

Pistas que se pueden dar en esta escena (ids para «pistas»):
${cl.length?cl.map(([k,v])=>`- ${k}: ${v}`).join('\n'):'- Ninguna.'}
${hist?`\nLO QUE YA HA HECHO EN ESTA ESCENA\n${hist}\n`:''}
ACCIÓN DEL JUGADOR
${q}`}

/* Tirada pedida por el DM: el juego la hace con el bono real del personaje. En el modo
   «Lanzar», el jugador lanza el d20 con la mano; si no, sale al azar. */
const DM_SAVES={fort:['fo','Fortaleza'],ref:['re','Reflejos'],vol:['vo','Voluntad']};
function dmRollTool(g,node,turn){return{name:'tirada',description:'Tira 1d20 con el bono real del personaje para una habilidad, una característica o una salvación contra una CD, y devuelve el resultado. Úsala antes de narrar un resultado incierto.',
  inputSchema:{type:'object',properties:{id:{type:'string',description:'Id de la habilidad (p. ej. dip, ave, itm), de la característica (fue, des, con, int, sab, car) o de la salvación (fort, ref, vol).'},cd:{type:'integer',description:'Clase de dificultad, de 5 a 30.'},motivo:{type:'string',description:'Qué intenta, en pocas palabras.'}},required:['id','cd']},
  execute:async({id,cd,motivo})=>{if(S.g!==g||g.node!==node)throw new Error('La escena ha cambiado');if(turn.lines.length>=DM_ROLLS)throw new Error('Ya no quedan tiradas en esta acción');
   const C=calc(S.c,g);let b,name;
   if(C.sk[id]){if(!C.sk[id].ok)return{error:`${C.sk[id].n} requiere al menos 1 rango: el personaje no puede intentarlo.`};b=C.sk[id].tot;name=C.sk[id].n}
   else if(ABN[id]){b=C.m[id];name='Prueba de '+ABN[id]}
   else if(DM_SAVES[id]){b=C[DM_SAVES[id][0]];name='Salvación de '+DM_SAVES[id][1]}
   else throw new Error('Id desconocido: '+id);
   const tg=Math.max(5,Math.min(30,Math.round(+cd)||15)),why=motivo?' ('+String(motivo).slice(0,60)+')':'';
   let r=null;if(DMODE==='mano'&&D3.ready()&&!THROWING){THROWING=true;try{const v=await D3.throwLive([{n:20,k:'20'}],'Lanza el d20',`${name}${why} ${sg(b)} contra CD ${tg}`);if(v)r=v[0]}catch(e){}finally{THROWING=false}
    if(S.g!==g||g.node!==node)throw new Error('La escena ha cambiado')}
   if(r==null)r=d(20);const tot=r+b,ok=tot>=tg;
   const line=`${name}${why}: d20 (${r}) ${sg(b)} = ${tot} contra CD ${tg} → ${ok?'éxito':'fallo'}`;
   turn.lines.push(line);setDie(r,line);glog(line);render();return{d20:r,bono:b,total:tot,cd:tg,exito:ok}}}}

function dmTools(g,node,turn){return[
 dmRollTool(g,node,turn),memTool(g,node,turn),
 {name:'resolver',description:'Aplica las consecuencias de la acción: llevar al personaje a una salida permitida, darle PX o hacerle daño. Llámala como mucho una vez y solo si hace falta.',
  inputSchema:{type:'object',properties:{destino:{type:'string',description:'Una de las salidas permitidas, o vacío para quedarse.'},px:{type:'integer',description:'PX que gana (0 si ninguno).'},danio:{type:'integer',description:'Daño que recibe (0 si ninguno).'},pistas:{type:'array',items:{type:'string'},description:'Ids de las pistas que el personaje descubre de verdad en esta acción.'}}},
  execute:({destino,px,danio,pistas})=>{if(S.g!==g||g.node!==node)throw new Error('La escena ha cambiado');const ex=dmExits(),cl=dmClues();
   const ps=[...new Set(Array.isArray(pistas)?pistas:[])].filter(k=>cl[k]);
   if(destino&&!ex[destino])return{error:'Ese destino no está permitido aquí. Salidas: '+(Object.keys(ex).join(', ')||'ninguna')};
   turn.fx={destino:destino||null,px:Math.max(0,Math.min(dmPxMax()-dmPxUsed(g),Math.round(+px)||0)),danio:Math.max(0,Math.min(DM_DMG,Math.round(+danio)||0)),pistas:ps};return{ok:true,aplicado:turn.fx}}}]}

function dmApply(g,turn){const fx=turn.fx,dia=memApply(g,turn,dmAv().n);if(!fx){turn.fxt=dia;return}const ex=dia?[dia]:[];
 if(fx.px){g.xp+=fx.px;dmPxAdd(g,fx.px);ex.push(`+${fx.px} PX`)}
 if(fx.danio){hurtP(fx.danio);ex.push(`${fx.danio} de daño`);glog(`DM: recibes ${fx.danio} de daño.`)}
 const cl=dmClues();for(const k of fx.pistas||[])if(cl[k]){DM_CLUEFX[k](g);ex.push(DM_CLUET[k]);glog('DM: '+DM_CLUET[k]+'.')}
 if(fx.destino){if(fx.destino==='F:jefeR')g.f.rindio=1;if(N[g.node].exfx)N[g.node].exfx(fx.destino);g.dm.next=fx.destino}
 turn.fxt=ex.join(' · ')}

function dmErr(e){const c=e&&e.code;return c==='not_granted'?'No has dado permiso para que la página use Claude. Puedes seguir jugando con los botones.':c==='rate_limited'?'Has llegado al límite de uso de Claude por ahora. Prueba más tarde; los botones siguen funcionando.':'No se pudo hablar con el DM. Vuelve a intentarlo.'}

async function dmSend(){if(S.g&&S.g.node==='libre')return libSend();const g=S.g;const q=dmDraft.trim().slice(0,600);if(!DM||dmBusy||!q||!g||g.cmb||g.res||g.over||g.dm?.next)return;
 if(!g.dm)g.dm={node:g.node,h:[]};
 const node=g.node,turn={q,a:'',lines:[]};g.dm.h.push(turn);dmDraft='';dmBusy=true;glog('Tú: '+q);render();
 try{const prompt=dmPrompt(q);
  const r=await DM(prompt,{tools:dmTools(g,node,turn),cache:false,modelTier:'default',onText:({text})=>{turn.a=text;const el=document.getElementById('dm-live');if(el)el.textContent=text}});
  turn.a=r.text||'';if(S.g===g&&g.node===node)dmApply(g,turn)}
 catch(e){turn.a=e&&e.text||'';turn.err=dmErr(e);delete turn.fx}
 dmBusy=false;if(S.g===g){checkOver();render()}}

function dmGo(){const g=S.g,nx=g.dm&&g.dm.next;if(!nx)return;if(nx.startsWith('F:'))startFight(nx.slice(2));else go(nx)}

const dmParas=t=>String(t||'').split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean).map(p=>`<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('');

/* El cuadro del DM, debajo de las opciones de la escena. */
function rDM(){const g=S.g;if(!DM||!g||g.cmb||g.res||g.over)return'';const dm=g.dm&&g.dm.node===g.node?g.dm:null;const h=dm?dm.h:[];
 const turns=h.map((t,i)=>{const live=dmBusy&&i===h.length-1;return`<li><p class="dmq"><b>Tú:</b> ${esc(t.q)}</p>${t.lines.map(l=>`<small>${esc(l)}</small>`).join('')}${live?`<div class="dma"><p id="dm-live">${esc(t.a||'El DM está pensando…')}</p></div>`:`<div class="dma">${dmParas(t.a)||(t.err?'':'<p><i>(Sin respuesta)</i></p>')}${t.err?`<p class="dme">${esc(t.err)}</p>`:''}${t.fxt?`<p class="dmfx">${esc(t.fxt)}</p>`:''}</div>`}</li>`}).join('');
 const ex=dm&&dm.next?dmExits()[dm.next]:null;
 return`<div class="dm"><h3>Haz otra cosa <span>DM con IA</span></h3>${turns?`<ol class="dmh">${turns}</ol>`:''}
 ${ex!=null?`<div class="choices"><button class="choice" data-a="dmgo"><span>Continuar</span><span class="ck">→</span></button></div>`:
 `<label class="dmin"><span class="sr">Lo que haces o dices</span><textarea data-dm rows="2" maxlength="600" ${dmBusy?'disabled':''} placeholder="Escribe lo que haces o dices. Ej.: «Le pregunto a Irene qué sabe del molinero»">${esc(dmBusy?'':dmDraft)}</textarea></label>
 <div class="dmrow"><button class="btn" data-a="dmsend" ${dmBusy?'disabled':''}>${dmBusy?'El DM está narrando…':'Contárselo al DM'}</button><small>Claude narra; las tiradas las hace el juego. Cada acción gasta uso de Claude.</small></div>`}</div>`}

app.addEventListener('input',ev=>{if(ev.target.dataset&&'dm' in ev.target.dataset)dmDraft=ev.target.value});
app.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&!ev.shiftKey&&ev.target.dataset&&'dm' in ev.target.dataset){ev.preventDefault();dmSend()}});
