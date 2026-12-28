/* Varias partidas, copia de seguridad y crónica del diario.
   La partida abierta se sigue guardando en K_STORE, igual que siempre, y además cada partida
   tiene su propio hueco: K_PART+id. Así una partida guardada con una versión anterior entra
   sola en la lista la primera vez que se abre. Todo lo de este tema va en S.pt, fuera de
   S.g, para que «Volver a intentarlo» y las aventuras nuevas no lo borren:
   id · c: creada · t: último cambio · cap: capítulos de la crónica · nc: el siguiente apunte
   abre capítulo · not: notas del jugador · st: cuentas del personaje · av: cuentas de esta
   aventura (w victorias, f caídas, n20 veintes, k enemigos vencidos). */
const K_PART='cripta35-p-';
const PTX={cap:40,det:8,n:60,txt:220,not:4000,max:60e6};
let VIEW='',PTLAST=null,PTERR=false,PTDEL='',PTCODE='',PTIN='',PTMSG='',PTDL=null;
const ptId=()=>[...crypto.getRandomValues(new Uint32Array(2))].map(x=>x.toString(36)).join('');
const ptAv=()=>({w:0,f:0,n20:0,k:[]});/* old: la aventura empezó antes de llevar estas cuentas */
const ptNew=()=>({id:ptId(),c:Date.now(),t:Date.now(),cap:[],nc:1,not:'',st:{v:0,k:{},n20:0},av:ptAv()});
const ptOf=()=>{if(!S.pt){S.pt=ptNew();if(S.g)S.pt.av.old=1}return S.pt};

/* ---------- guardar y abrir ---------- */
/* Devuelve una partida lista para usar o null si no lo es. */
function ptFix(x){if(!x||typeof x!=='object'||!x.c||typeof x.c!=='object'||x.screen!=='create'&&(x.screen!=='play'||!x.g))return null;
 delete x.confirm;/* la confirmación de «Crear otro personaje» no sobrevive a una recarga */
 if(x.pt){const n=ptNew(),p=x.pt;x.pt={...n,...p,st:{...n.st,...p.st},av:{...n.av,...p.av}};if(!/^\w{4,40}$/.test(x.pt.id))x.pt.id=n.id;if(!Array.isArray(x.pt.cap))x.pt.cap=[]}
 return x}
const ptBody=()=>JSON.stringify({...S,pt:{...S.pt,t:0}});
function ptLoad(x){S=x;PTLAST=S.pt?ptBody():null}
function ptSave(){if(PROBING)return;const had=PTERR;PTERR=false;
 try{if(S.screen==='play'||(S.c.name||'').trim())ptOf();
  else if(S.pt){localStorage.removeItem(K_PART+S.pt.id);delete S.pt}
  if(S.pt){const b=ptBody();if(b!==PTLAST){S.pt.t=Date.now();PTLAST=b}}
  const s=JSON.stringify(S);localStorage.setItem(K_STORE,s);if(S.pt)localStorage.setItem(K_PART+S.pt.id,s)}
 catch(e){PTERR=true;if(!had)toast('No se ha podido guardar la partida')}}
/* Todas las partidas, de la más reciente a la más antigua. */
function ptList(){const l=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k.startsWith(K_PART))continue;
  try{const x=ptFix(JSON.parse(localStorage.getItem(k)));if(x&&x.pt&&(!S.pt||x.pt.id!==S.pt.id))l.push(x)}catch(e){}}}catch(e){}
 if(S.pt)l.push(S);return l.sort((a,b)=>b.pt.t-a.pt.t)}
const ptFresh=()=>({screen:'create',step:0,c:newChar(),g:null});
function ptSwitch(x){ptLoad(x);VIEW='';PTDEL='';TKPOS={};dmDraft='';render(true)}

/* ---------- crónica ---------- */
/* Lo que se apunta al llegar a cada escena del molino (sin texto, no se apunta nada). */
const CRO={
 cruce:()=>'Aceptó el encargo de Irene Malvar: traer de vuelta a Tomé y a Lía, perdidos cerca del molino viejo.',
 lobo:()=>'En la senda del bosque le cortó el paso un lobo de ojos verdes.',
 carros:()=>'Subió la colina por el camino de carros.',
 molino:f=>f.atajo?'Se ganó la confianza del lobo, que le mostró un atajo hasta el molino.':f.alerta?'Un vigía goblin dio la alarma antes de que llegara al molino.':'Llegó al molino viejo.',
 molino_int:f=>f.tarde?'Pasó la noche en el molino mientras el cántico seguía abajo.':'Entró en el molino'+(ptOf().av.k.includes('goblin')?'.':' sin luchar con los goblins.'),
 cripta:f=>f.pass&&f.leido?'Leyó la inscripción: el nombre de Anselmo calma a los muertos.':'Bajó a la cripta por la trampilla.',
 puerta:f=>f.pass&&!ptOf().av.k.includes('esq')?'Pronunció el nombre de Anselmo y los esqueletos volvieron a sus nichos.':'',
 jefe:()=>'Cruzó la puerta de roble y encontró a los niños, y al nigromante junto a un sarcófago abierto.'};
const ptTit=()=>{const g=S.g;return g&&g.node==='libre'?g.lib&&(g.lib.nom||g.lib.tit)||'Aventura libre':'La cripta del molinero'};
function ptCap(){const p=ptOf();if(p.nc||!p.cap.length){p.nc=0;p.cap.push({t:ptTit(),d:Date.now(),n:[],fin:'',r:''});
  while(p.cap.length>PTX.cap)p.cap.shift();p.cap.slice(0,-PTX.det).forEach(c=>{if(c.r)c.n=[]})}
 return p.cap[p.cap.length-1]}
function ptNote(t,once){t=mtx(t,PTX.txt);if(!t||!S.g)return;const c=ptCap();if(once&&c.n.includes(t))return;if(!c.fin)c.t=ptTit();c.n.push(t);if(c.n.length>PTX.n)c.n.shift()}
function ptScene(n){const f=CRO[n];if(f)ptNote(f(S.g.f),true)}
/* Empieza otra aventura con el mismo personaje. */
function ptNewAdv(){const p=ptOf(),c=p.cap[p.cap.length-1];if(c&&!c.fin)c.fin='sin terminar';p.nc=1;p.av=ptAv()}
/* Se cierra una aventura (lo llama memAdv). */
function ptAdv(g,t,r,fin){if(g!==S.g)return;const c=ptCap();c.t=t;c.r=r;c.fin=fin}
const ptWho=en=>{const ct={};en.forEach(e=>{const n=EN[e.k]?EN[e.k].n:e.nm;ct[n]=(ct[n]||0)+1});return Object.entries(ct).map(([n,k])=>k>1?`${k} × ${n}`:n).join(', ')};
/* Combate ganado: se llama antes de repartir PX y curar. */
function ptWin(cm){const g=S.g,{st,av}=ptOf(),dead=cm.en.filter(e=>e.hp<=0),fled=cm.en.filter(e=>e.hp>0);
 st.v++;av.w++;dead.forEach(e=>{st.k[e.k]=(st.k[e.k]||0)+1;if(!av.k.includes(e.k))av.k.push(e.k)});
 if(g.hp>0&&g.hp<=3)st.pelos=1;if(cm.en.length>1&&g.hp>=maxHp())st.sano=1;
 if(g.node!=='libre')/* en la aventura libre ya lo apunta libCr */
  ptNote([dead.length?`Venció en combate a ${ptWho(dead)}.`:'',fled.length?`Hizo huir a ${ptWho(fled)}.`:''].filter(Boolean).join(' '))}
function ptFall(g){ptOf().av.f++;const t=g.node==='libre'?g.lib&&g.lib.tit:N[g.node].t;ptNote(`Cayó en «${t||'el camino'}», pero el destino le dio otra oportunidad.`)}
function ptD20(r,txt){if(r===20&&!/^Prueba: /.test(txt||'')){const p=ptOf();p.st.n20++;p.av.n20++}}

const ptDay=t=>new Date(t).toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'});
/* La crónica y las notas, dentro del «Diario» (rDiary, en memoria.js). */
function rCronica(){const p=ptOf(),M=S.g.mem,old=(M&&M.av||[]).filter(a=>!p.cap.some(c=>c.t===a.t&&c.r===a.r));
 const cab=c=>`<b>${esc(c.t)}</b>${c.fin?` <i>${esc(c.fin)}</i>`:''}`,ol=c=>c.n.length?`<ol>${c.n.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`:'';
 const caps=p.cap.map((c,i)=>{const last=i===p.cap.length-1,k='cap'+c.d,end=c.r?`<p>${esc(c.r)}</p>`:'';
  return last||!c.n.length?`<div class="cap"><p>${cab(c)}<small>${ptDay(c.d)}</small></p>${ol(c)}${end}</div>`:`<details class="cap" data-det="${k}"${DETS[k]?' open':''}><summary><span>${cab(c)}<small>${ptDay(c.d)}</small></span></summary>${ol(c)}${end}</details>`}).reverse();
 return`<h3>Crónica</h3>${caps.join('')||'<p class="note">Aquí se irá escribiendo lo que vivas.</p>'}${old.length?`<h3>Aventuras anteriores</h3><ul>${old.slice().reverse().map(a=>`<li>${cab(a)}<br>${esc(a.r)}</li>`).join('')}</ul>`:''}
 <h3><label for="f-notas">Mis notas</label></h3><textarea id="f-notas" rows="4" maxlength="${PTX.not}" placeholder="Pistas, planes, nombres… Solo las ves tú; el DM no las lee.">${esc(p.not)}</textarea>`}

/* ---------- copia de seguridad ----------
   Un código de texto con todas las partidas y los logros: CRIPTA1: + base64 del JSON
   comprimido con gzip (CRIPTA0: sin comprimir, si el navegador no sabe). El archivo .txt
   lleva lo mismo, así que da igual copiar el código o guardar el archivo. */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function ptRead(stream){const r=stream.getReader(),l=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>PTX.max){r.cancel();throw new Error('grande')}l.push(value)}
 return new Uint8Array(await new Blob(l).arrayBuffer())}
async function ptPack(){const u=new TextEncoder().encode(JSON.stringify({app:'cripta',v:1,t:Date.now(),p:ptList(),l:lgGet()}));
 if(!window.CompressionStream)return'CRIPTA0:'+b64(u);
 return'CRIPTA1:'+b64(await ptRead(new Blob([u]).stream().pipeThrough(new CompressionStream('gzip'))))}
async function ptUnpack(s){const m=/CRIPTA([01]):([A-Za-z0-9+/=]+)/.exec(String(s).replace(/\s+/g,''));if(!m)throw new Error('formato');
 let u=unb64(m[2]);if(m[1]==='1')u=await ptRead(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip')));
 const o=JSON.parse(new TextDecoder().decode(u));if(!o||o.app!=='cripta'||!Array.isArray(o.p))throw new Error('formato');return o}
/* Una copia puede venir de otra persona y parte de la partida se pinta como HTML: solo se
   dejan las etiquetas de formato que usa el juego, y nada que pueda salir de un atributo. */
function ptClean(x){if(typeof x==='string')return x.replace(/<(?!\/?(?:b|i|em|br)>)/gi,'‹').replace(/"/g,'”');
 if(Array.isArray(x))return x.map(ptClean);
 if(x&&typeof x==='object'){const o={};for(const k of Object.keys(x))if(/^[^<>"'&]{1,40}$/.test(k)&&k!=='__proto__')o[k]=ptClean(x[k]);return o}
 return x}
/* ¿Se puede pintar sin errores? Entonces la partida está entera. */
function ptTry(x){const o=S,pr=PROBING;try{PROBING=true;S=JSON.parse(JSON.stringify(x));if(!RACES[S.c.race]||!CL[S.c.cls])return false;const h=S.screen==='create'?rCreate():rPlay();ptInfo(S);return!!h}catch(e){return false}finally{S=o;PROBING=pr}}
/* Añade las partidas de una copia. Nunca sustituye: si ya existe con otro contenido, entra aparte. */
async function ptImport(txt){let o;try{o=await ptUnpack(txt)}catch(e){return'Ese texto no es una copia de seguridad del juego, o está incompleto.'}
 const have=ptList(),key=y=>JSON.stringify(ptClean({...y,pt:{...y.pt,t:0,cp:0,id:0,o:0}}));let add=0,dup=0,bad=0,full=false;
 for(const raw of o.p.slice(0,200)){const x=ptFix(ptClean(raw));if(!x||!x.pt||!ptTry(x)){bad++;continue}
  const h=have.filter(y=>y.pt.id===x.pt.id||y.pt.o===x.pt.id);if(h.some(y=>key(y)===key(x))){dup++;continue}
  if(h.length){x.pt.o=x.pt.id;x.pt.id=ptId();x.pt.cp=1}
  try{localStorage.setItem(K_PART+x.pt.id,JSON.stringify(x));have.push(x);add++}catch(e){full=true;break}}
 const nl=lgMerge(o.l),pl=(n,a,b)=>`${n} ${n===1?a:b}`;
 return[add?`Se ${add===1?'ha':'han'} añadido ${pl(add,'partida','partidas')}.`:'No había partidas nuevas.',dup?`${pl(dup,'ya estaba igual','ya estaban iguales')}.`:'',nl?`${pl(nl,'logro recuperado','logros recuperados')}.`:'',bad?`${pl(bad,'estaba dañada','estaban dañadas')} y no se ${bad===1?'ha':'han'} añadido.`:'',full?'No queda sitio en el navegador para el resto.':''].filter(Boolean).join(' ')}
(async()=>{if(!window.claude){PTDL={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/plain'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}};return}
 try{PTDL=await window.claude.use('downloads')||null}catch(e){}if(PTDL&&VIEW==='partidas')render()})();
/* El código se prepara al abrir la pantalla: Safari solo deja copiar justo al tocar. */
function ptPrep(){ptPack().then(c=>{PTCODE=c;document.querySelectorAll('[data-a="ptcopy"],[data-a="ptfile"]').forEach(b=>b.disabled=false)}).catch(()=>{})}

/* ---------- pantallas ---------- */
function ptInfo(x){const c=x.c,g=x.g,L=[];let w;
 if(x.screen==='create')w=`Creando el personaje: ${STEPS[x.step]||''}`;
 else{w=g.node==='libre'?g.lib&&(g.lib.nom||g.lib.tit)||'Aventura libre':N[g.node].t;if(g.over)w='Cayó en «'+w+'»';else if(g.cmb)w+=' (en combate)';
  L.push(`${g.hp}/${calc(c,g).hpMax} PG`,`${g.xp} PX`,`${g.gold} po`);if(c.hero===false)L.push('Estricto')}
 return{n:c.name||'Sin nombre',s:`${RACES[c.race].n} · ${CL[c.cls].n} ${LV(c)}`,w,L}}
function ptWhen(t){const a=new Date(t),b=new Date(),y=new Date();y.setDate(b.getDate()-1);const h=a.toLocaleTimeString('es',{hour:'numeric',minute:'2-digit'});
 return a.toDateString()===b.toDateString()?`hoy, ${h}`:a.toDateString()===y.toDateString()?`ayer, ${h}`:ptDay(t)}
function rTop(){const n=LOGROS.filter(l=>lgGet()[l.id]).length;
 return`<nav class="ptbar" aria-label="Menú"><button data-a="ptview" data-v="partidas" aria-pressed="${VIEW==='partidas'}">Partidas</button>${S.screen==='play'?'<button data-a="ptdia">Diario</button>':''}<button data-a="ptview" data-v="logros" aria-pressed="${VIEW==='logros'}">Logros <small>${n}/${LOGROS.length}</small></button></nav>`}
const rBack=()=>`<button class="btn sec" data-a="ptback">Volver ${S.screen==='play'?'al juego':'al personaje'}</button>`;
function rPartidas(){const l=ptList();ptPrep();
 return`<section class="ptv"><div class="pth"><h2 class="sec-h">Partidas</h2>${rBack()}</div>
 <p class="lead">Se guardan solas en este navegador. Puedes dejar una a medias, incluso en pleno combate, y seguir con otra.</p>
 ${PTERR?'<p class="ptw">Este navegador no está guardando las partidas: no queda sitio o el guardado está bloqueado. Haz una copia de seguridad antes de cerrar.</p>':''}
 <div class="ptl">${l.map(x=>{const i=ptInfo(x),id=x.pt.id,me=S.pt&&id===S.pt.id;return`<article class="card${me?' on':''}"><h3>${esc(i.n)}</h3><p class="sub">${i.s}${x.pt.cp?' · copia':''}</p><p>${esc(i.w)}</p>${i.L.length?`<div class="chips">${i.L.map(t=>`<span class="chip">${esc(t)}</span>`).join('')}</div>`:''}<p class="note">${me?'Partida abierta':'Última vez: '+ptWhen(x.pt.t)}</p>
  <div class="ptb"><button class="btn" data-a="${me?'ptback':'ptopen'}" data-v="${id}">${me?'Seguir':'Jugar'}</button><button class="btn sec" data-a="ptdup" data-v="${id}">Duplicar</button><button class="btn sec${PTDEL===id?' del':''}" data-a="ptdel" data-v="${id}">${PTDEL===id?'¿Borrar para siempre? Toca otra vez':'Borrar'}</button></div></article>`}).join('')}
 <button class="ptn" data-a="ptnew"><b>Nueva partida</b><span>Crea otro personaje. Las demás se quedan como están.</span></button></div>
 <h2 class="sec-h">Copia de seguridad</h2><p class="lead">Si borras los datos del navegador o cambias de teléfono, las partidas no viajan contigo. Guarda aquí una copia de todas, con tus logros.</p>
 <div class="ptb">${PTDL?`<button class="btn" data-a="ptfile" ${PTCODE?'':'disabled'}>Guardar archivo</button>`:''}<button class="btn${PTDL?' sec':''}" data-a="ptcopy" ${PTCODE?'':'disabled'}>Copiar código</button></div>
 <h3 class="pti">Recuperar una copia</h3><p class="note">Las partidas se añaden a la lista; no se sustituye ninguna.</p>
 ${PTMSG?`<p class="ptm" role="status">${esc(PTMSG)}</p>`:''}
 <label class="f">Elige el archivo<input type="file" id="f-arch" accept=".txt,text/plain"></label>
 <label class="f">O pega el código<textarea id="f-copia" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="CRIPTA1:…">${esc(PTIN)}</textarea></label>
 <button class="btn" data-a="ptimp">Recuperar</button></section>`}

async function ptBring(txt){PTMSG=await ptImport(txt);PTIN='';PTCODE='';if(VIEW==='partidas')render();const m=document.querySelector('.ptm');if(m)m.scrollIntoView({block:'center'})}
/* Acciones de estas pantallas. Devuelve true si la acción era suya. */
function ptAct(a,v){if(!a.startsWith('pt'))return false;if(a!=='ptdel')PTDEL='';
 const busy=()=>{if(!dmBusy)return false;toast('Espera a que el DM termine de narrar');return true};
 switch(a){
  case'ptview':VIEW=VIEW===v?'':v;PTMSG='';PTCODE='';render(true);break;
  case'ptback':VIEW='';render(true);break;
  case'ptdia':VIEW='';DETS.dia=true;render();document.querySelector('.diary')?.scrollIntoView({block:'start',behavior:'smooth'});break;
  case'ptopen':{if(busy())break;const x=ptList().find(y=>y.pt.id===v);if(x&&x!==S)ptSwitch(x);break}
  case'ptnew':if(!busy())ptSwitch(ptFresh());break;
  case'ptdup':{const x=ptList().find(y=>y.pt.id===v);if(!x)break;const y=JSON.parse(JSON.stringify(x));y.pt.id=ptId();y.pt.cp=1;y.pt.t=Date.now();delete y.pt.o;
   try{localStorage.setItem(K_PART+y.pt.id,JSON.stringify(y));toast('Partida duplicada')}catch(e){toast('No queda sitio para otra partida')}PTCODE='';render();break}
  case'ptdel':if(PTDEL!==v){PTDEL=v;render();break}
   PTDEL='';{const me=S.pt&&S.pt.id===v;if(me&&busy())break;try{localStorage.removeItem(K_PART+v)}catch(e){}if(me)ptLoad(ptFresh());toast('Partida borrada');PTCODE='';render()}break;
  case'ptcopy':navigator.clipboard.writeText(PTCODE).then(()=>toast('Código copiado'),()=>toast('No se pudo copiar'));break;
  case'ptfile':{const d=new Date(),z=n=>String(n).padStart(2,'0');Promise.resolve(PTDL.save({filename:`cripta-copia-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}.txt`,data:PTCODE})).then(()=>toast('Copia lista'),e=>{if(!e||e.code!=='declined')toast('No se pudo guardar el archivo: usa «Copiar código»')});break}
  case'ptimp':if(PTIN.trim())ptBring(PTIN);else toast('Pega antes el código o elige el archivo');break}
 return true}
app0().addEventListener('input',ev=>{const t=ev.target;if(t.id==='f-notas'){ptOf().not=t.value.slice(0,PTX.not);ptSave()}else if(t.id==='f-copia')PTIN=t.value});
app0().addEventListener('change',ev=>{const t=ev.target;if(t.id==='f-arch'&&t.files[0])t.files[0].text().then(ptBring,()=>toast('No se pudo leer el archivo'))});
