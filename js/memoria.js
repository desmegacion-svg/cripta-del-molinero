/* Memoria del DM con IA: lo que sigue siendo verdad de una aventura a otra. Va con la
   partida (g.mem), pasa a las aventuras nuevas del mismo personaje y se borra al crear
   otro. El jugador la ve en «Diario»; solo «hilos» (planes del DM) queda oculto.
   av: aventuras vividas · pnj: gente conocida · pro: promesas y deudas · hec: hechos y
   consecuencias. */
const MEMX={av:12,pnj:24,pro:20,hec:24,txt:180,hilos:700};
const memNew=()=>({av:[],pnj:[],pro:[],hec:[],hilos:''});
const memOf=g=>g.mem=g.mem||memNew();
const ACTS=['hostil','desconfiado','neutral','amistoso','aliado'];
const PROE={abierta:'pendiente',cumplida:'cumplida',rota:'rota'};
const mtx=(s,n=MEMX.txt)=>String(s??'').replace(/\s+/g,' ').trim().slice(0,n);
/* Comparar nombres sin tildes ni mayúsculas. */
const mkey=s=>mtx(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
/* Quita lo más antiguo; en las promesas, primero las que ya están cerradas. */
const mtrim=(l,n,old)=>{while(l.length>n){const i=old?l.findIndex(old):0;l.splice(i<0?0:i,1)}};

/* Guarda lo que manda el DM. Devuelve lo que ha cambiado, en texto. */
function memSave(g,a,av=''){const M=memOf(g),out=[];
 for(const p of (Array.isArray(a.personas)?a.personas:[]).slice(0,6)){const n=mtx(p&&p.nombre,40);if(!n)continue;const k=mkey(n);let q=M.pnj.find(x=>mkey(x.n)===k);
  if(q)M.pnj.splice(M.pnj.indexOf(q),1);else q={n,act:'neutral',t:'',av};
  if(ACTS.includes(p.actitud))q.act=p.actitud;if(p.nota)q.t=mtx(p.nota);M.pnj.push(q);out.push(q.n)}
 for(const p of (Array.isArray(a.promesas)?a.promesas:[]).slice(0,6)){const t=mtx(p&&p.texto),e=PROE[p&&p.estado]?p.estado:'abierta';let q=p&&M.pro[Math.round(+p.numero)-1];if(!q&&t)q=M.pro.find(x=>mkey(x.t)===mkey(t));
  if(q){q.e=e;if(t)q.t=t}else if(t)M.pro.push(q={t,e,av});if(q)out.push(`promesa ${PROE[q.e]}`)}
 for(const h of (Array.isArray(a.hechos)?a.hechos:[]).slice(0,6)){const t=mtx(h);if(!t||M.hec.some(x=>mkey(x.t)===mkey(t)))continue;M.hec.push({t,av});out.push('un hecho')}
 if(a.hilos!=null)M.hilos=mtx(a.hilos,MEMX.hilos);
 mtrim(M.pnj,MEMX.pnj);mtrim(M.pro,MEMX.pro,x=>x.e!=='abierta');mtrim(M.hec,MEMX.hec);return out}
/* Cierra una aventura en el diario. */
function memAdv(g,t,r,fin){const M=memOf(g);M.av.push({t:mtx(t,60)||'Aventura sin título',r:mtx(r,420),fin:mtx(fin,30)});mtrim(M.av,MEMX.av)}
/* La aventura del molino también deja huella (la apunta el juego, sin DM). */
function memMolino(g){const f=g.f,av='La cripta del molinero';
 memSave(g,{personas:[{nombre:'Irene Malvar',actitud:'aliado',nota:'Alcaldesa de Valdehondo. Le debe la vida de Tomé y Lía y le pagó cien monedas de oro.'},{nombre:'Tomé y Lía',actitud:'amistoso',nota:'Los dos niños que rescató de la cripta del molino.'},
  {nombre:'Morvan',actitud:'hostil',nota:f.rindio?'Sepulturero y nigromante. Se rindió en la cripta y quedó preso en Valdehondo.':'Sepulturero y nigromante. Murió en la cripta del molino.'}],
  hechos:[f.pass?'Sabe que el nombre de Anselmo calma a los muertos de la cripta del molino.':'']},av);
 memAdv(g,av,`Rescató a Tomé y a Lía, dos niños de Valdehondo, de la cripta bajo el molino viejo. ${f.rindio?'Convenció a Morvan de que se rindiera.':'Derrotó a Morvan, el nigromante.'}`,'lograda')}

/* Lo que recuerda, para el DM. */
function memText(g){const M=memOf(g),L=[];
 if(M.av.length)L.push('Aventuras anteriores (de la más antigua a la más reciente):\n'+M.av.map(a=>`- «${a.t}»${a.fin?` (${a.fin})`:''}: ${a.r}`).join('\n'));
 if(M.pnj.length)L.push('Personas que conoce:\n'+M.pnj.map(p=>`- ${p.n} (${p.act}): ${p.t||'sin notas'}`).join('\n'));
 if(M.pro.length)L.push('Promesas y deudas:\n'+M.pro.map((p,i)=>`${i+1}. [${p.e}] ${p.t}`).join('\n'));
 if(M.hec.length)L.push('Hechos y consecuencias:\n'+M.hec.map(h=>'- '+h.t).join('\n'));
 if(M.hilos)L.push('Tus hilos ocultos (el jugador no los ve):\n'+M.hilos);
 return L.join('\n')||'(Todavía nada: es su primera aventura.)'}
const MEM_RULES=`- Usa la memoria: si vuelve alguien que ya conoce, que lo recuerde y actúe según su actitud; que las promesas pendientes se cobren y las decisiones pasadas tengan consecuencias. No la contradigas, ni la recites, ni metas a todos a la vez.
- Llama a «recordar» cuando ocurra algo que deba seguir siendo verdad más adelante: conoce a alguien con nombre, cambia la actitud de alguien, hace, cumple o rompe una promesa, o deja una consecuencia duradera. No la uses para detalles pasajeros. El jugador puede leer lo que guardes, así que los secretos van solo en «hilos».`;
function memTool(g,node,turn){return{name:'recordar',description:'Guarda en la memoria de la campaña lo que debe seguir siendo verdad en escenas y aventuras futuras. Solo hace falta pasar lo nuevo o lo que cambia.',
 inputSchema:{type:'object',properties:{
  personas:{type:'array',items:{type:'object',properties:{nombre:{type:'string'},actitud:{type:'string',enum:ACTS,description:'Actitud hacia el personaje.'},nota:{type:'string',description:'Quién es y qué ha pasado entre ellos, en una frase. Sustituye a la anterior.'}},required:['nombre']}},
  promesas:{type:'array',items:{type:'object',properties:{numero:{type:'integer',description:'Número de una promesa que ya está en la memoria, para cambiarla.'},texto:{type:'string',description:'Qué prometió o debe, y a quién.'},estado:{type:'string',enum:Object.keys(PROE)}}}},
  hechos:{type:'array',items:{type:'string'},description:'Consecuencias duraderas, una frase cada una.'},
  hilos:{type:'string',description:'Tus planes y secretos para más adelante. Sustituye a los anteriores. El jugador no los ve.'}}},
 execute:a=>{if(S.g!==g||g.node!==node)throw new Error('La partida ha cambiado');turn.mem=turn.mem||[];turn.mem.push(a||{});return{ok:true}}}}
/* Lo recordado se aplica al cerrar el turno, para que un error a mitad no deje nada a medias. */
function memApply(g,turn,av){if(!turn.mem)return'';const l=[];turn.mem.forEach(a=>l.push(...memSave(g,a,av)));delete turn.mem;const u=[...new Set(l)];return u.length?'Diario: '+u.join(', '):''}

/* El diario, debajo de la hoja. */
function rDiary(){const g=S.g,M=g.mem;if(!M||!(M.av.length||M.pnj.length||M.pro.length||M.hec.length))return'';
 const sec=(t,l)=>l.length?`<h3>${t}</h3><ul>${l.join('')}</ul>`:'';
 return`<details class="card diary" style="margin-top:12px" data-det="dia"${DETS.dia?' open':''}><summary>Diario</summary><p class="note">Lo que el DM recuerda de una aventura a otra.</p>
 ${sec('Promesas y deudas',M.pro.slice().reverse().map(p=>`<li>${esc(p.t)} <i class="${p.e}">${PROE[p.e]}</i></li>`))}
 ${sec('Gente que conoces',M.pnj.slice().reverse().map(p=>`<li><b>${esc(p.n)}</b> <i>${p.act}</i>${p.t?'<br>'+esc(p.t):''}</li>`))}
 ${sec('Lo que ha cambiado',M.hec.slice().reverse().map(h=>`<li>${esc(h.t)}</li>`))}
 ${sec('Aventuras',M.av.slice().reverse().map(a=>`<li><b>${esc(a.t)}</b>${a.fin?` <i>${esc(a.fin)}</i>`:''}<br>${esc(a.r)}</li>`))}</details>`}
