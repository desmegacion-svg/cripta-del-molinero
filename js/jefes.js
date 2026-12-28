/* Jefes con fases. Cada jefe (JEFES) tiene fases con su propia táctica: al bajar de cierta parte
   de sus PG cambia de fase (el daño que sobra se pierde y se libra de lo que le ataba). Sus ataques
   grandes se anuncian: ocupan un turno entero, marcan casillas en el mapa (cm.zona) y estallan en
   su turno siguiente, como los conjuros del SRD de 1 asalto. Da tiempo a salir, a empujar dentro a
   sus aliados y, si es un conjuro, a cortarlo hiriéndolo (Concentración CD 10 + daño + nivel).
   e.fase: fase actual (0 o nada, la primera); e.cd: turnos hasta el próximo ataque anunciado. */

/* Datos de los jefes y de lo que invocan, aparte de datos.js y de TAC. No son del SRD: están
   basados en el orco, la araña monstruosa grande y el esqueleto con armadura. */
Object.assign(EN,{
 anselmo:{...EN.esq,n:'Anselmo, el molinero',hp:4,atk:0,dmg:'1d4+1',xp:0},
 cria:{n:'Cría de araña',hd:1,hp:4,ac:14,tac:14,ff:11,atk:3,dmg:'1d3',cr:20,x:2,f:2,r:3,v:0,xp:0,type:'sabandija',evil:false,init:3,fb:0,fpen:-8},
 grosh:{n:'Grosh Partehuesos',hd:4,hp:30,ac:14,tac:11,ff:13,atk:6,dmg:'2d4+4',cr:18,x:2,f:6,r:2,v:1,xp:600,type:'orco',evil:true,init:1,hum:1,fb:2,fpen:0},
 viuda:{n:'La Viuda Gris',hd:4,hp:30,ac:14,tac:12,ff:11,atk:5,dmg:'1d8+3',cr:20,x:2,f:6,r:4,v:1,xp:900,type:'sabandija',evil:false,init:3,fb:2,fpen:-8},
 ceniza:{n:'El Caballero de Ceniza',hd:6,hp:52,ac:19,tac:11,ff:18,atk:8,dmg:'1d8+3',cr:19,x:2,f:2,r:3,v:6,xp:1500,type:'muerto',evil:true,init:1,und:1,fb:3,fpen:0}});
EN.morvan.hp=11;
Object.assign(TAC,{anselmo:{v:6,torpe:1},cria:{v:6,torpe:1},grosh:{v:6,r:{n:JAB,atk:4,dmg:'1d6+3',cr:20,x:2,inc:6,am:2}},viuda:{v:6},ceniza:{v:4}});
Object.assign(GEAR,{anselmo:{},grosh:{arma:1,metal:1},ceniza:{arma:1,metal:2}});
Object.assign(FOE_SVG,{
 anselmo:FOE_SVG.esq+'<path d="M12 26q0-18 20-18t20 18l-4 2H16z" fill="#e9e1d2"/><path d="M12 26h40v4H12z" fill="#b8ab95"/><circle cx="25" cy="33" r="2" fill="#5ad1c0"/><circle cx="39" cy="33" r="2" fill="#5ad1c0"/>',
 cria:'<g stroke="#8d8494" stroke-width="3" fill="none" stroke-linecap="round"><path d="M26 34L14 24M26 38H12M28 42L16 52M38 34l12-10M38 38h14M36 42l12 10"/></g><ellipse cx="32" cy="42" rx="8" ry="9" fill="#a59cab"/><circle cx="32" cy="31" r="6" fill="#8d8494"/><circle cx="30" cy="30" r="1.500" fill="#d0414f"/><circle cx="34" cy="30" r="1.500" fill="#d0414f"/>',
 grosh:'<path d="M6 62q4-18 26-18t26 18z" fill="#5a2a22"/><path d="M8 50l6-10 6 10zM44 50l6-10 6 10z" fill="#e4d7c0"/><path d="M13 27l-8-7M51 27l8-7" stroke="#4c6a3c" stroke-width="7" stroke-linecap="round"/><ellipse cx="32" cy="32" rx="18" ry="19" fill="#5b7d45"/><path d="M15 24q17-20 34 0l-3-14-6 5-8-9-8 9-6-5z" fill="#c9a23a"/><path d="M20 27l9 4M44 27l-9 4" stroke="#24331c" stroke-width="3.500" stroke-linecap="round"/><circle cx="25" cy="32" r="2.800" fill="#ff5d3a"/><circle cx="39" cy="32" r="2.800" fill="#ff5d3a"/><path d="M22 42q10 5 20 0" stroke="#24171a" stroke-width="2.500" fill="none"/><path d="M23 45l3-11 3 11M35 45l3-11 3 11" fill="#f3e7d4"/><path d="M38 20l8 22" stroke="#a33a30" stroke-width="2.500"/>',
 viuda:'<g stroke="#57505f" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M22 32L10 14 4 22M22 37L6 32 2 42M24 42L10 48l-2 12M28 46l-8 8v8M42 32l12-18 6 8M42 37l16-5 4 10M40 42l14 6 2 12M36 46l8 8v8"/></g><ellipse cx="32" cy="46" rx="14" ry="15" fill="#837a8c"/><path d="M27 38h10l-7 8h6l-9 12 3-9h-6z" fill="#d0414f"/><circle cx="32" cy="27" r="11" fill="#6a6273"/><g fill="#ff5d6e"><circle cx="27" cy="26" r="2.600"/><circle cx="37" cy="26" r="2.600"/><circle cx="30" cy="20" r="1.600"/><circle cx="34" cy="20" r="1.600"/></g><path d="M28 35l-2 6M36 35l2 6" stroke="#efe2cd" stroke-width="2.500" stroke-linecap="round"/>',
 ceniza:'<path d="M6 62q3-17 26-17t26 17z" fill="#3d3a42"/><path d="M14 28Q14 6 32 6t18 22v18l-10 10H24L14 46z" fill="#6c6872"/><path d="M30 6h4v50h-4z" fill="#8b8792"/><path d="M18 30h28v6H18z" fill="#120d15"/><circle cx="25" cy="33" r="2.600" fill="#ff8a3a"/><circle cx="39" cy="33" r="2.600" fill="#ff8a3a"/><path d="M24 44v7M28 44v9M36 44v9M40 44v7" stroke="#120d15" stroke-width="2"/><path d="M14 20Q4 14 8 4q3 8 12 8M50 20q10-6 6-16-3 8-12 8" fill="#4a4650"/><path d="M32 2q5 5 2 9 4-1 4-4 3 6-3 9h-6q-6-4-1-9 1 3 3 3 0-4 1-8z" fill="#ff8a3a"/>'});

/* ---------- los jefes ----------
   at: parte de los PG máximos a la que empieza la fase; t: lo que se lee al empezar; ini: qué
   cambia; tac(e): su táctica especial; devuelve true si ha gastado el turno. */
const JEFES={
morvan:{f:[
 {n:'El ritual'},
 {n:'Sangre en el sarcófago',at:.5,t:'Morvan se corta la palma sobre el sarcófago. La tapa se desliza y un esqueleto con gorro de harina se incorpora: es Anselmo, el molinero.',ini:e=>{S.g.cmb.ms=2;brota('anselmo',[4,3])},
  tac:e=>lanza(e,{n:'Llamarada verde',r:1,dmg:'2d4',dc:12,conj:1,conc:6,t:'Las velas se inclinan hacia ti y Morvan empieza a recitar.'})}]},
grosh:{f:[
 {n:'El que manda aquí',tac:e=>barrido(e,'2d6+2',2)},
 {n:'Furia',at:.5,t:'Grosh se arranca una jabalina del hombro, la parte con los dientes y ruge. Golpea más fuerte, pero ya no se cubre.',ini:e=>{e.atk+=2;e.dmg='2d4+6';e.ac-=2;e.tac-=2;e.ff-=2;e.v+=2},tac:e=>barrido(e,'2d6+5',1)}]},
viuda:{f:[
 {n:'Paciencia',tac:e=>lanza(e,{n:'Red de seda',r:1,red:1,dc:13,cd:3,t:'La Viuda alza el abdomen y apunta.'})},
 {n:'El saco de huevos',at:.5,t:'La Viuda desgarra un bulto que colgaba del techo. Dos crías pálidas caen al suelo y corren hacia ti.',ini:e=>{brota('cria',e.p);brota('cria',e.p);e.cd=2},
  tac:e=>lanza(e,{n:'Lluvia de seda',r:2,red:1,dc:13,cd:3,t:'La Viuda trepa por la pared y teje sobre tu cabeza.'})}]},
ceniza:{f:[
 {n:'Escudo en alto',tac:e=>embestida(e,'3d6')},
 {n:'Acero a dos manos',at:.66,t:'El Caballero arroja el escudo, que se deshace en ceniza, y empuña la espada a dos manos.',ini:e=>{e.ac-=2;e.ff-=2;e.dmg='1d8+5';brota('esq',e.p,1)},tac:e=>embestida(e,'3d6')},
 {n:'Brasas',at:.33,t:'La armadura se agrieta y dentro arden brasas. El calor quema a quien se quede a su lado.',ini:e=>{e.aura=1;e.cd=1},
  tac:e=>lanza(e,{n:'Estallido de brasas',yo:1,r:2,dmg:'4d6',dc:15,t:'Las brasas del Caballero se avivan hasta ponerse blancas.'})}]}};
const jefeF=e=>JEFES[e.k]&&JEFES[e.k].f[e.fase||0];
const jefeNx=e=>JEFES[e.k]&&JEFES[e.k].f[(e.fase||0)+1];

/* ---------- cambio de fase ---------- */
/* Tras cada daño (hurtE). true: ha cambiado de fase, así que no cae. */
function jefeDano(e,dm){const cm=cmT();if(!cm||!JEFES[e.k])return false;const nx=jefeNx(e);if(nx&&e.hp<=Math.ceil(e.max*nx.at)){cambiaFase(e);return true}
 const z=cm.zona;if(z&&z.by===e.id&&z.conc!=null&&e.hp>0){const r=d(20),dc=10+dm+1,ok=r+z.conc>=dc;clog(`${e.nm} intenta mantener ${z.n}: Concentración d20 (${r}) ${sg(z.conc)} = ${r+z.conc} contra CD ${dc} → ${ok?'sigue recitando':'pierde el conjuro'}.`);if(!ok)cm.zona=null}
 return false}
function cambiaFase(e){const cm=S.g.cmb,nx=jefeNx(e);e.fase=(e.fase||0)+1;e.hp=Math.ceil(e.max*nx.at);const s=e.st;for(const k of ['sleep','hold','stun','daze','enm','lento','fled','shk','blind'])s[k]=0;
 if(cm.zona&&cm.zona.by===e.id)cm.zona=null;e.cd=0;clog(`${e.nm} — ${nx.n}. ${nx.t}`);cm.aviso={n:nx.n,t:nx.t,r:cm.rnd};if(nx.ini)nx.ini(e)}
/* Antes de dar el combate por ganado: rematar o ahuyentar a un jefe solo lo lleva a la fase siguiente. */
function jefesFin(){const cm=cmT();if(!cm)return;for(const e of cm.en.slice())if(JEFES[e.k]&&!e.rend&&jefeNx(e)&&(!(e.hp>0)||e.st.fled))cambiaFase(e)}
/* Aparece un aliado del jefe cerca de q; su primer turno lo gasta en levantarse. xp: 0, como lo convocado. */
function brota(k,q){const cm=S.g.cmb,ya=cm.en.filter(x=>x.k===k).length,e={...EN[k],k,id:cm.en.length,nm:EN[k].n+(k==='anselmo'?'':' '+(ya+1)),max:EN[k].hp,st:{},xp:0,sal:1};const u=T(cm.map,...q).solid?pPos():q;e.p=freeNear(u,pPos()).slice();
 const r=tac(e).r;if(r)e.am=r.am;cm.en.push(e);return e}

/* ---------- ataques anunciados ---------- */
const enZona=c=>{const z=S.g.cmb&&S.g.cmb.zona;return!!z&&z.cells.some(q=>samePos(q,c))};
const zonaR=(c,r)=>{const m=S.g.cmb.map,l=[];for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(!T(m,x,y).wall&&mdist(c,[x,y])<=r&&los(c,[x,y]))l.push([x,y]);return l};
function anuncia(e,z){const cm=S.g.cmb;cm.zona={by:e.id,nw:1,dc:13,...z};clog(`${z.t} ${z.n}: estallará en su próximo turno.`)}
/* Conjuro o disparo a un área: alrededor de ti o, con yo, de sí mismo. */
function lanza(e,o){const p=pPos();if(S.g.cb.invis||(o.yo?mdist(e.p,p)>o.r+1:!los(e.p,p)||mdist(e.p,p)>12))return false;
 anuncia(e,{n:o.n,t:o.t,cells:zonaR(o.yo?e.p:p,o.r).filter(c=>!samePos(c,e.p)),dmg:o.dmg,dc:o.dc,red:o.red,conc:o.conc});e.cd=o.cd||2;return true}
/* Golpe circular: alcanza a todos los que sigan junto a él. */
function barrido(e,dmg,cd){if(!mine().some(k=>mAdj(e.p,S.g.cmb.pos[k])))return false;anuncia(e,{n:'Barrido',t:`${e.nm} echa la cimitarra atrás con las dos manos.`,cells:around(S.g.cmb.map,e.p),dmg,dc:14});e.cd=cd;return true}
/* Carga en línea que atraviesa todo hasta la pared. */
function embestida(e,dmg){const m=S.g.cmb.map,a=e.p,p=pPos(),q=mdist(a,p);if(S.g.cb.invis||q<2||!los(a,p))return false;const n=Math.hypot(p[0]-a[0],p[1]-a[1]),ex=a[0]+.5+(p[0]-a[0])/n*40,ey=a[1]+.5+(p[1]-a[1])/n*40,l=[];
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(!samePos([x,y],a)&&!T(m,x,y).wall&&segCell(a[0]+.5,a[1]+.5,ex,ey,x,y)&&los(a,[x,y])&&!lineWall(m,a,[x,y]))l.push([x,y]);
 anuncia(e,{n:'Embestida de ceniza',t:`${e.nm} baja la espada y apunta hacia ti.`,cells:l,dmg,dc:15,lin:1});e.cd=2;return true}
/* El ataque anunciado llega: daña a todos los que siguen dentro, también a los suyos. */
function estalla(e){const g=S.g,cm=g.cmb,z=cm.zona,x=z.dmg?dice(z.dmg).t:0,dc=z.dc;cm.zona=null;const inn=c=>z.cells.some(q=>samePos(q,c)),ks=mine().filter(k=>inn(cm.pos[k])),fs=active().filter(f=>f!==e&&inn(f.p));
 clog(`${e.nm}: ${z.n}${x?` (${x})`:''}.${ks.length||fs.length?'':' No alcanza a nadie.'}`);
 const sv=(b,n)=>{const r=d(20),ok=r===20||(r!==1&&r+b>=dc);clog(`${n} Reflejos: d20 (${r}) ${sg(b)} = ${r+b} contra CD ${dc} → ${ok?'salva':'falla'}.`);return ok};
 for(const k of ks){if(k==='p'){const c=S.c,ok=sv(calc(c,g).re+(z.conc!=null?RACES[c.race].saveSp||0:0),'Te alcanza.'),ev=ok&&['pica','monk'].includes(c.cls)&&LV(c)>=2;
   if(z.red){if(!ok){(cm.red=cm.red||{}).p=1;clog('La telaraña te envuelve: no podrás moverte en tu próximo turno.')}continue}
   const dm=ev?0:ok?Math.floor(x/2):x;if(dm)hurtP(dm);clog(ev?'Evasión: sales ileso.':`Recibes ${dm} de daño.`);continue}
  const ok=sv(k==='pal'?palCalc().re:k==='comp'?5:3,`Alcanza a ${KN[k]}.`),dm=ok?Math.floor(x/2):x;
  if(z.red){if(!ok&&k==='pal')(cm.red=cm.red||{}).pal=1;continue}
  if(k==='pal'){if(dm)palHurt(PAL[g.pal.id].cls==='pica'&&LV(S.c)>=2&&ok?0:dm)}else if(k==='comp'){g.comp-=dm;clog(`Tu lobo recibe ${dm} de daño.${g.comp<=0?' Cae malherido y deja de luchar.':''}`)}else{const i=g.cb.inv;i.hp-=dm;if(i.hp<=0){clog('La criatura convocada desaparece.');g.cb.inv=null}}}
 if(!z.red)for(const f of fs)hurtE(f,Math.max(1,eSave(f,'r',dc,'Reflejos')?Math.floor(x/2):x),'e');
 if(z.lin){const oc=allPos(),l=z.cells.filter(c=>!T(cm.map,...c).solid&&!oc.some(q=>samePos(q,c))&&mdist(e.p,c)<=8).sort((a,b)=>mdist(e.p,b)-mdist(e.p,a))[0];if(l)e.p=l.slice()}}

/* Al empezar el turno de un enemigo. true: ya ha gastado el turno. */
function jefeTurn(e){const g=S.g,cm=g.cmb;if(e.sal){e.sal=0;clog(`${e.nm} se incorpora.`);return true}
 const F=jefeF(e);if(!F)return false;
 if(e.aura)for(const k of mine().filter(k=>mAdj(e.p,cm.pos[k]))){const x=d(6);clog(`El calor de ${e.nm} quema a ${KN[k]}: ${x} de daño.`);if(k==='p')hurtP(x);else if(k==='pal')palHurt(x);else if(k==='comp')g.comp-=x;else{g.cb.inv.hp-=x;if(g.cb.inv.hp<=0)g.cb.inv=null}}
 if(g.hp<=0)return true;
 if(cm.zona&&cm.zona.by===e.id&&!cm.zona.nw){estalla(e);return true}
 if(!F.tac)return false;if(e.cd>0){e.cd--;return false}return F.tac(e)}
/* Al acabar el turno de los enemigos: lo que el jefe no pudo terminar (aturdido, paralizado…) se pierde. */
function zonaFin(){const cm=S.g.cmb,z=cm&&cm.zona;if(!z)return;const e=cm.en[z.by];if(z.nw&&e.hp>0&&!e.st.fled){z.nw=0;return}cm.zona=null;clog(`${e.nm} no llega a completar ${z.n}.`)}
/* Veneno de la Viuda (simplificado: el SRD quita Fuerza). */
function jefeGolpe(e){if(e.k!=='viuda'||S.g.hp<=0)return;const g=S.g,b=calc(S.c,g).fo,r=d(20),ok=r===20||(r!==1&&r+b>=13);clog(`Veneno. Fortaleza: d20 (${r}) ${sg(b)} = ${r+b} contra CD 13 → ${ok?'salvas':'el veneno te debilita: −2 durante 2 rondas'}.`);if(!ok)g.shk=Math.max(g.shk,3)}
/* Al empezar tu turno. */
function jefeTick(){const cm=cmT();if(!cm)return;S.g.cb.guar=0;if(cm.red&&cm.red.p){cm.red.p=0;cm.t.mv=2;clog('Te arrancas la telaraña: este turno no puedes moverte.')}}

/* ---------- lo que puedes hacer contra Morvan además de golpear ---------- */
const vivo=k=>active().find(e=>e.k===k);
const puedeRendir=()=>{const m=vivo('morvan');return m&&m.fase&&active().length===1?m:null};
function jefeActs(){const g=S.g,l=[];if(!g.cmb.map)return l;
 if(g.f.pass&&vivo('anselmo'))l.push('<button class="act t" data-a="nombre">Pronunciar «Anselmo»<small>El molinero recordará quién fue</small></button>');
 if(puedeRendir()){const b=calc(S.c,g).sk.itm.tot+(g.f.morvan?2:0)+palAid('itm');l.push(`<button class="act t" data-a="rinde">Exigir a Morvan que se rinda<small>Intimidar ${sg(b)}${palAidT('itm')} contra d20 +3</small></button>`)}
 return l}
function jefeAct(a){const g=S.g,cm=g.cmb;
 if(a==='nombre'){const e=vivo('anselmo'),m=vivo('morvan');if(!g.f.pass||!e)return;clog('—Anselmo —dices—. El molino está en silencio. Ya puedes descansar.');e.st.fled=1;e.rend=1;
  if(m){const x=dice('1d6+1').t;cm.zona=null;clog('El esqueleto se vuelve despacio hacia Morvan, le golpea con las dos manos y se desmorona en harina.');hurtE(m,x,'b')}else clog('El esqueleto se desmorona en harina.')}
 if(a==='rinde'){const m=puedeRendir();if(!m)return;const b=calc(S.c,g).sk.itm.tot+(g.f.morvan?2:0)+palAid('itm'),r=d(20),o=d(20)+3,ok=r+b>=o,line=`Intimidar: d20 (${r}) ${sg(b)} = ${r+b} contra ${o} → ${ok?'éxito':'fallo'}`;setDie(r,line);clog(line);
  if(ok){g.f.rindio=1;m.rend=1;m.st.fled=1;cm.zona=null;clog('Morvan mira sus muertos caídos, suelta la daga y se deja resbalar hasta el suelo.')}else clog('—¡Todavía no he terminado! —grita Morvan.')}}

/* ---------- pantalla ---------- */
/* Tarjeta del jefe: fase y marcas en la barra de PG. */
const jefeTag=e=>{const J=JEFES[e.k];return J?`<em>Fase ${(e.fase||0)+1} de ${J.f.length}: ${jefeF(e).n}</em>`:''};
const jefeMarks=e=>JEFES[e.k]?JEFES[e.k].f.map(f=>f.at?`<s style="left:${f.at*100}%"></s>`:'').join(''):'';
function rAviso(){const cm=S.g.cmb,z=cm.zona,a=cm.aviso;let h='';if(!cm.map)return h;
 if(a&&cm.rnd<=a.r+1)h+=`<div class="fase"><b>${a.n}</b><p>${a.t}</p></div>`;
 if(z){const inn=mine().filter(k=>enZona(cm.pos[k])),me=inn.includes('p'),ot=inn.filter(k=>k!=='p').map(k=>KN[k]);h+=`<div class="peli${me?' me':''}" role="status"><b>${cm.en[z.by].nm} prepara ${z.n}</b><p>Llega en su próximo turno a las casillas naranjas. ${me?'<strong>Estás dentro: muévete.</strong>':'Estás fuera.'}${ot.length?` También ${ot.length>1?'están':'está'} dentro ${ot.join(' y ')}.`:''}${z.conc!=null?' Si le haces daño, puede perder el conjuro.':''}</p></div>`}
 return h}
const zonaSvg=()=>{const z=S.g.cmb.zona;return z?`<g class="zona">${z.cells.map(([x,y])=>`<rect x="${x*CU+1.5}" y="${y*CU+1.5}" width="37" height="37" rx="5"/><path d="M${x*CU+6} ${y*CU+34}l28-28M${x*CU+6} ${y*CU+18}l12-12M${x*CU+22} ${y*CU+34}l12-12"/>`).join('')}</g>`:''};
