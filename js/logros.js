/* Logros. Son del jugador, no de una partida: van en su propia clave y no se pierden al
   borrar un personaje. Cada uno mira el estado ya guardado (si), así que no toca las reglas
   y también reconoce lo hecho antes de que existieran. n: [llevas, hacen falta] para los
   que se cuentan · s: secreto, solo enseña la pista. */
const K_LOG='cripta35-logros';
const lgFin=(g,ok)=>(g.mem&&g.mem.av||[]).some(a=>a.fin==='lograda'&&ok(a.t));
const MOL='La cripta del molinero';
const LOGROS=[
 {g:'Historia',id:'molino',t:'De vuelta a casa',d:'Rescata a Tomé y a Lía.',si:g=>lgFin(g,t=>t===MOL)},
 {g:'Historia',id:'rendido',t:'Palabras contra la daga',d:'Convence a Morvan de que se rinda y sal con vida.',s:'No todo nigromante quiere morir en su cripta.',si:g=>g.node==='final'&&!!g.f.rindio},
 {g:'Historia',id:'anselmo',t:'En nombre de Anselmo',d:'Pasa entre los esqueletos sin luchar.',s:'Los muertos también escuchan.',si:(g,p)=>g.node==='puerta'&&!!g.f.pass&&!p.av.k.includes('esq')&&!p.av.old},
 {g:'Historia',id:'lobo',t:'Voz del bosque',d:'Calma al lobo y deja que te guíe.',s:'Un druida o un explorador sabría qué decirle.',si:g=>!!g.f.atajo},
 {g:'Historia',id:'manos',t:'Manos limpias',d:'Baja a la cripta sin haber ganado un solo combate.',si:(g,p)=>g.node==='cripta'&&!p.av.w&&!p.av.f&&!p.av.old},
 {g:'Historia',id:'prisa',t:'Los niños primero',d:'Termina la aventura del molino sin pararte a dormir.',si:g=>g.node==='final'&&!g.f.tarde},
 {g:'Historia',id:'tiron',t:'De un tirón',d:'Termina la aventura del molino sin caer ni una vez.',si:(g,p)=>g.node==='final'&&!p.av.f&&!p.av.old},
 {g:'Historia',id:'libre',t:'Más allá del molino',d:'Logra el objetivo de una aventura con el DM.',si:g=>lgFin(g,t=>t!==MOL)},
 {g:'Historia',id:'promesa',t:'Palabra de honor',d:'Cumple una promesa apuntada en tu diario.',si:g=>(g.mem&&g.mem.pro||[]).some(p=>p.e==='cumplida')},
 {g:'Historia',id:'gente',t:'Caras conocidas',d:'Conoce a diez personas con un mismo personaje.',n:g=>[(g.mem&&g.mem.pnj||[]).length,10]},
 {g:'Combate',id:'primera',t:'Primera sangre',d:'Gana un combate.',n:(g,p)=>[p.st.v,1]},
 {g:'Combate',id:'veterano',t:'Veterano',d:'Gana 25 combates con un mismo personaje.',n:(g,p)=>[p.st.v,25]},
 {g:'Combate',id:'bestias',t:'Bestiario',d:'Vence a ocho tipos de enemigo con un mismo personaje.',n:(g,p)=>[Object.keys(p.st.k).length,8]},
 {g:'Combate',id:'pelos',t:'Por los pelos',d:'Gana un combate con 3 PG o menos.',si:(g,p)=>!!p.st.pelos},
 {g:'Combate',id:'sano',t:'Ni un rasguño',d:'Vence a dos o más enemigos y acaba con todos tus PG.',si:(g,p)=>!!p.st.sano},
 {g:'Combate',id:'aliento',t:'Todavía no',d:'Levántate gracias al segundo aliento.',si:(g,p,c)=>c.hero!==false&&g.sw===0&&g.hp>0},
 {g:'Combate',id:'veinte',t:'Tres veintes',d:'Saca tres 20 naturales en una misma aventura.',n:(g,p)=>[p.av.n20,3]},
 {g:'Personaje',id:'nv2',t:'Con más oficio',d:'Llega a nivel 2.',n:(g,p,c)=>[LV(c),2]},
 {g:'Personaje',id:'nv5',t:'Leyenda de Valdehondo',d:'Llega a nivel 5.',n:(g,p,c)=>[LV(c),5]},
 {g:'Personaje',id:'oro',t:'Bolsa pesada',d:'Reúne 300 monedas de oro.',n:g=>[g.gold,300]},
 {g:'Personaje',id:'estricto',t:'A la antigua usanza',d:'Termina una aventura en modo estricto.',si:(g,p,c)=>c.hero===false&&lgFin(g,()=>true)},
 {g:'Personaje',id:'mesa',t:'Una mesa de tres',d:'Ten tres personajes de clases distintas en juego.',si:g=>g.node==='intro'&&new Set(ptList().filter(x=>x.screen==='play').map(x=>x.c.cls)).size>=3}];

let LG=null,LGQ=[],LGT=0;
/* Logros conseguidos: {id:{t: cuándo, q: con qué personaje}}. */
function lgGet(){if(!LG){LG={};try{LG=lgFix(JSON.parse(localStorage.getItem(K_LOG)))}catch(e){}}return LG}
function lgFix(o){const r={};if(o&&typeof o==='object')for(const l of LOGROS){const x=o[l.id];if(x&&typeof x==='object')r[l.id]={t:+x.t||Date.now(),q:mtx(x.q,40)}}return r}
function lgPut(){try{localStorage.setItem(K_LOG,JSON.stringify(LG))}catch(e){}}
/* Junta los de una copia de seguridad con los de aquí; se queda la fecha más antigua. */
function lgMerge(o){const a=lgGet(),b=lgFix(o);let n=0;for(const k in b){if(!a[k])n++;if(!a[k]||b[k].t<a[k].t)a[k]=b[k]}lgPut();return n}
const lgOk=l=>{const g=S.g,p=ptOf(),c=S.c;if(l.n){const[a,b]=l.n(g,p,c);return a>=b}return l.si(g,p,c)};
/* Se llama después de pintar y guardar. */
function lgCheck(){if(PROBING||S.screen!=='play'||!S.g)return;const h=lgGet(),nw=LOGROS.filter(l=>!h[l.id]&&lgOk(l));if(!nw.length)return;
 nw.forEach(l=>h[l.id]={t:Date.now(),q:mtx(S.c.name,40)});lgPut();
 LGQ.push(...(nw.length>2?[`${nw.length} logros nuevos`]:nw.map(l=>`Logro: ${l.t}`)));const b=document.querySelector('.ptbar small');if(b)b.textContent=`${Object.keys(h).length}/${LOGROS.length}`;if(!LGT)lgNext()}
/* Los avisos salen de uno en uno, y esperan a que paren los dados. */
function lgNext(){LGT=0;if(!LGQ.length)return;if(document.body.classList.contains('rolling')||THROWING){LGT=setTimeout(lgNext,400);return}
 const e=document.createElement('div');e.className='toast lgt';e.setAttribute('role','status');e.textContent=LGQ.shift();document.body.appendChild(e);LGT=setTimeout(()=>{e.remove();lgNext()},3000)}

const lgSvg=on=>`<svg viewBox="0 0 48 48" aria-hidden="true"><polygon points="24,2 44,13 44,35 24,46 4,35 4,13" fill="${on?'#9e1e2c':'none'}" stroke="${on?'#f3e7d4':'#6d5f72'}" stroke-width="2.5"/>${on?'<path d="M14 25l7 7 13-15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>':'<path d="M18 22v-4a6 6 0 0 1 12 0v4M16 22h16v11H16z" fill="none" stroke="#6d5f72" stroke-width="2.5" stroke-linejoin="round"/>'}</svg>`;
function rLogros(){const h=lgGet(),n=Object.keys(h).length,play=S.screen==='play'&&S.g;
 return`<section class="ptv"><div class="pth"><h2 class="sec-h">Logros</h2>${rBack()}</div><p class="lead">${n} de ${LOGROS.length}. Valen para todos tus personajes.</p><div class="hpw"><i style="width:${n/LOGROS.length*100}%"></i></div>
 ${[...new Set(LOGROS.map(l=>l.g))].map(G=>`<h3 class="pti">${G}</h3><ul class="lgl">${LOGROS.filter(l=>l.g===G).map(l=>{const o=h[l.id];let pr='';if(!o&&l.n&&play){const[a,b]=l.n(S.g,ptOf(),S.c);if(b>1)pr=`<small>${Math.min(a,b)} de ${b} con ${esc(S.c.name||'este personaje')}</small>`}
  return`<li class="${o?'on':''}">${lgSvg(o)}<div><b>${!o&&l.s?'Logro secreto':l.t}</b><span>${!o&&l.s?l.s:l.d}</span>${o?`<small>${o.q?esc(o.q)+' · ':''}${ptDay(o.t)}</small>`:pr}</div></li>`}).join('')}</ul>`).join('')}</section>`}
