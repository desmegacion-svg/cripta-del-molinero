/* Ambiente: elige la ilustración y el sonido de cada momento.
   render() llama a ambiente() después de dibujar. Aquí no se cambia nada de la partida:
   solo se lee S y, para los efectos, las líneas nuevas del registro. */
const AK='cripta35-ambiente';
const AJ=Object.assign({son:true,amb:.7,fx:.8,ilu:true},(()=>{try{return JSON.parse(localStorage.getItem(AK))||{}}catch(e){return{}}})());

/* Sonido de cada ilustración: capas y reverberación del lugar. */
const SON={
 crear:[{viento:.6,aspas:.5,noche:.6},.15],
 posada:[{taberna:1,fuego:.7,lluvia:.3},.08],cruce:[{lluvia:.9,truenos:.8,viento:.4},.08],
 lobo:[{viento:.55,noche:1,grillos:.6},.15],bosque:[{viento:.5,noche:1,grillos:1},.15],
 carros:[{viento:.5,noche:.7,grillos:.8},.1],molino:[{fuego:.8,viento:.5,aspas:.7,grillos:.4},.1],
 dentro:[{viento:.35,aspas:.9,cantico:.1},.25],trampilla:[{grave:.4,aspas:.4,cantico:.18},.3],
 cripta:[{grave:.7,goteo:1,cantico:.25},.6],pasillo:[{grave:.8,goteo:.8,cantico:.25},.6],mazmorra:[{grave:.7,goteo:1},.6],
 puerta:[{grave:.6,goteo:.6,cantico:.6},.5],camara:[{grave:.9,cantico:.6,fuego:.2},.6],
 final:[{aves:1,arpa:.8,viento:.15},.2],pantano:[{pantano:1,viento:.35,grillos:.6},.15],cueva:[{goteo:1,viento:.5,grave:.4},.6],
 nivel:[{fuego:.5,arpa:.9},.25],caida:[{grave:.8,viento:.5},.5]};
/* Escenas de la aventura (N) → ilustración. */
const ESCN={intro:'posada',cruce:'cruce',lobo:'lobo',lobo_win:'lobo',carros:'carros',molino:'molino',gob_win:'molino',molino_int:'dentro',trampilla:'trampilla',cripta:'cripta',pasillo:'pasillo',esq_win:'pasillo',puerta:'puerta',jefe:'camara',final:'final'};
/* Escenarios del DM (AMB, en mapa.js) → ilustración. */
const ESCA={bosque:'bosque',camino:'carros',pantano:'pantano',cueva:'cueva',mazmorra:'mazmorra',interior:'posada'};
/* Escenas nuevas que aún no están en ESCN: se elige por las palabras de su título. */
const ESCT=[[/pantano|ciénaga|marisma/i,'pantano'],[/cueva|gruta|mina\b|caverna/i,'cueva'],[/bosque|árbol|claro/i,'bosque'],[/camino|puente|carro|colina/i,'carros'],[/posada|taberna|tienda|casa|plaza|valdehondo/i,'posada'],[/molino/i,'molino']];

function escenaDe(){const g=S.g;if(S.screen!=='play'||!g)return{k:'crear'};
 if(g.over)return{k:'caida',o:{}};if(S.lu)return{k:'nivel',o:{}};
 const f=g.f||{},cmb=!!g.cmb,L=g.node==='libre'&&g.lib;
 if(L){if(L.fin&&!cmb)return{k:'final',o:{}};const k=L.map?ESCA[L.map.amb]||'mazmorra':'posada';return{k,cmb,o:{cmb,solo:1,llano:1,foes:cmb?g.cmb.en.filter(e=>e.hp>0&&!e.st.fled).map(e=>e.k):null}}}
 const k=ESCN[g.node]||(ESCT.find(([r])=>r.test(N[g.node].t))||[0,'mazmorra'])[1],own=!!ESCN[g.node],fin=/_win$/.test(g.node);
 return{k,cmb,o:{cmb,fin,solo:!own,llano:!own,atajo:f.atajo,alerta:f.alerta,alerta2:f.alerta2,tarde:f.tarde,rindio:f.rindio,foes:!own&&cmb?g.cmb.en.filter(e=>e.hp>0&&!e.st.fled).map(e=>e.k):null}}}

/* ---------- ilustración ---------- */
const HERO=document.querySelector('.hero');let iluKey='';
document.body.insertAdjacentHTML('beforeend',ILU.DEFS);HERO.querySelector('svg').insertAdjacentHTML('afterend','<div class="ilu"></div>');
if(window.IntersectionObserver){const vista=new IntersectionObserver(l=>HERO.classList.toggle('lejos',!l[l.length-1].isIntersecting));vista.observe(HERO)}
function pinta(E){const ver=AJ.ilu&&E.k!=='crear',key=ver?E.k+JSON.stringify(E.o):'',caja=HERO.querySelector('.ilu'),cl=document.body.classList;
 cl.toggle('conilu',ver);cl.toggle('ilucmb',ver&&!!E.cmb);cl.toggle('iluapunta',ver&&!!(E.cmb&&S.g.cmb.aim));
 if(key===iluKey)return;iluKey=key;const viejas=[...caja.children];
 if(!ver){caja.textContent='';return}
 const d=document.createElement('div');d.innerHTML=ILU.dibuja(E.k,E.o);if(viejas.length)d.className='entra';caja.append(d);
 setTimeout(()=>viejas.forEach(v=>v.remove()),viejas.length?900:0)}

/* ---------- efectos a partir del registro ---------- */
/* [patrón, efecto o función(línea)]: vale la primera que coincida. */
const EFX=[
 [/^Iniciativa:/,'combate'],[/te ataca:.*→ fallo/,'silbido'],[/^Recibes \d+ de daño|te alcanza/,'herida'],
 [/^¡Golpe crítico|→ ¡crítico!/,'critico'],
 [/(ataque|disparo|golpe|ráfaga|castigar|muerde|de oportunidad|ataca a|toque d20).*→ impacto/i,l=>/arco|ballesta|honda|jabalina|disparo/i.test(l)?'flecha':/toque d20/.test(l)?'':/muerde|bastón|maza|martillo|puño|desarmado|clava|garrote/i.test(l)?'golpe':'acero'],
 [/→ fallo\.?$/,l=>/contra (tu )?CA/.test(l)?'silbido':'fallo'],[/→ éxito/,'exito'],
 [/^(Lanzas|Morvan lanza|Morvan te señala)/,l=>/fuego|ardiente|llam|abras|flam/i.test(l)?'fuego':/rayo|relámpago|eléctric/i.test(l)?'rayo':/curar|restablec/i.test(l)?'cura':/miedo|terror/i.test(l)?'miedo':'magia'],
 [/se deshace en pedazos|queda destruido/,'huesos'],[/cae al suelo|^Rematas a|te derriba/,'caida'],
 [/poción/i,'pocion'],[/Segundo aliento|Imposición de manos/,'cura'],[/^¡Entras en furia/,'furia'],[/^Tu canción/,'arpegio'],[/huye/,'miedo'],[/ocho horas|^Descansas/,'descanso'],[/trampa de dardo/i,'flecha']];
const VOCES={lobo:'lobo',goblin:'goblin',hobgoblin:'goblin',kobold:'goblin',osgo:'lobo',gnoll:'lobo',orco:'furia',zombi:'zombi',esq:'huesos'};
function efectoDe(l){for(const[r,e]of EFX)if(r.test(l)){const n=typeof e==='string'?e:e(l);return n==='arpegio'?'magia':n}return''}
let logV=[],previo=null;
/* Líneas del registro que no estaban en el último render (el registro se recorta a 120). */
function nuevas(log){const n=log.length;for(let k=0;k<n;k++){const m=Math.min(n-k,logV.length);let ok=m>0;for(let i=1;i<=m&&ok;i++)ok=log[n-k-i]===logV[logV.length-i];if(ok)return log.slice(n-k)}return log.slice()}
function efectos(E){const g=S.screen==='play'?S.g:null,l=g?nuevas(g.log):[],a={k:E.k,node:g&&g.node,cmb:!!E.cmb,xp:g?g.xp:0,oro:g?g.gold:0,over:!!(g&&g.over),lv:LV(S.c),lu:!!S.lu},b=previo;logV=g?g.log.slice():[];previo=a;
 if(!b)return[];/* primera vez: al cargar no suena nada */
 const q=[];if(g&&b.node)for(const t of l){const e=efectoDe(t);if(e&&e!==q[q.length-1])q.push(e)}
 if(a.over&&!b.over)q.push('derrota');
 if(a.cmb&&!b.cmb){const v=S.g.cmb.en.map(e=>VOCES[e.k]).find(Boolean);if(v)q.splice(1,0,v)}
 if(b.cmb&&!a.cmb&&!a.over&&a.xp>b.xp)q.push('victoria');
 if(b.node&&a.lv>b.lv)q.push('nivel');if(b.node&&a.oro>b.oro)q.push('monedas');
 if(a.node!==b.node&&!a.cmb&&!q.length){if(a.node==='lobo')q.push('lobo');else if(['molino_int','jefe'].includes(a.node))q.push('puerta');else if(a.node)q.push('pagina')}
 return q}
let espera=0;
/* Con los dados 3D rodando, los efectos esperan a que caigan, igual que el resultado. */
function suena(q){clearTimeout(espera);if(!q.length)return;if(rolling()){espera=setTimeout(()=>suena(q),60);return}
 q=q.length>7?[...q.slice(0,4),...q.slice(-3)]:q;let t=0;for(const e of q){SND.fx(e,t);t+=['combate','lobo','zombi','goblin'].includes(e)?.45:['critico','cura','magia','fuego','rayo'].includes(e)?.3:.2}}

function ambiente(){const E=escenaDe();pinta(E);let[c,r]=SON[E.k]||SON.mazmorra;c={...c};
 if(E.o&&(E.o.alerta2||E.o.rindio||E.k==='pasillo'&&E.cmb))delete c.cantico;
 if(E.cmb){for(const k in c)c[k]*=.55;c.tambor=.8}
 SND.ambiente(c,r);const q=efectos(E);if(spinNow)[0,.09,.2].forEach((t,i)=>setTimeout(()=>SND.dado(16-i*5),t*1000));suena(q)}

/* ---------- mandos, en la cabecera ---------- */
const ICO=on=>`<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${on?'<path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>':'<path d="M17 9.500l5 5M22 9.500l-5 5"/>'}</svg>`;
HERO.insertAdjacentHTML('beforeend',`<div class="amb-m"><button type="button" id="amb-son"></button><button type="button" id="amb-aj" aria-expanded="false" aria-controls="amb-p" aria-label="Ajustes de sonido e ilustraciones"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/></svg></button></div>`);
HERO.insertAdjacentHTML('afterend',`<section id="amb-p" class="amb-p" hidden aria-label="Sonido e ilustraciones"><div><label for="amb-v1">Ambiente y música</label><input type="range" id="amb-v1" min="0" max="100"></div><div><label for="amb-v2">Efectos</label><input type="range" id="amb-v2" min="0" max="100"></div><label class="amb-c"><input type="checkbox" id="amb-il"> Ilustraciones por escena</label><p class="note">Si no oyes nada, revisa el volumen y que el móvil no esté en silencio.</p></section>`);
{const $=i=>document.getElementById(i),pon=()=>{$('amb-son').innerHTML=ICO(AJ.son);$('amb-son').setAttribute('aria-pressed',AJ.son);$('amb-son').setAttribute('aria-label',AJ.son?'Apagar el sonido':'Encender el sonido');$('amb-v1').value=AJ.amb*100;$('amb-v2').value=AJ.fx*100;$('amb-il').checked=AJ.ilu};
 const guarda=()=>{try{localStorage.setItem(AK,JSON.stringify(AJ))}catch(e){}SND.volumen(AJ);pon()};SND.volumen({...AJ,son:false});
 /* el navegador exige un toque para empezar a sonar */
 let abierto=false;const abre=()=>{if(!abierto){abierto=true;SND.volumen(AJ)}else if(AJ.son)SND.despierta()};
 for(const t of['pointerup','click','keydown'])document.addEventListener(t,abre,true);
 $('amb-son').onclick=()=>{AJ.son=!AJ.son;guarda();if(AJ.son)SND.fx('exito',.1)};
 $('amb-aj').onclick=()=>{const p=$('amb-p');p.hidden=!p.hidden;$('amb-aj').setAttribute('aria-expanded',!p.hidden)};
 $('amb-v1').oninput=ev=>{AJ.amb=ev.target.value/100;guarda()};$('amb-v2').oninput=ev=>{AJ.fx=ev.target.value/100;guarda()};$('amb-v2').onchange=()=>SND.fx('acero');
 $('amb-il').onchange=ev=>{AJ.ilu=ev.target.checked;guarda();pinta(escenaDe())};
 $('app').addEventListener('click',ev=>{const b=ev.target.closest('button');if(b&&!b.disabled)SND.fx('toque')},true);
 pon()}
