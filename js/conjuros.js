/* Conjuros de nivel 2 y 3 (SRD 3.5): qué hace cada uno en combate, las criaturas
   convocadas, los efectos que actúan solos cada asalto y la elección de conjuros
   pendientes. Los datos (SP, DOM, SUM) están en datos.js. */

/* Alineamientos opuestos: clérigos y druidas no pueden lanzar conjuros con un descriptor
   contrario al suyo (SRD). tag: letras L, C, B o M; '' no tiene descriptor. */
const OPP={L:'C',C:'L',B:'M',M:'B'};
const alOk=(c,tag)=>!['cler','drui'].includes(c.cls)||![...(tag||'')].some(x=>String(c.al||'').includes(OPP[x]));

/* Conjuro de dominio de un nivel. Si el alineamiento lo prohíbe (Contagio es maligno),
   el dominio de Destrucción usa Infligir heridas graves. */
const domSp=(c,lv)=>{const D=DOM[c.domain];if(!D)return'';const id=lv===1?D.sp:D['s'+lv];return id&&!alOk(c,SP[id].al)?'infligirGrav':id||''};
const isDom=(c,id)=>c.cls==='cler'&&!!c.domain&&domSp(c,spLv(id,c.cls))===id;
/* Conjuros de nivel 2 y 3 que se conocen sin elegirlos: los de curar del clérigo y los de
   convocar del druida (lanzamiento espontáneo) y los del dominio. */
function autoSp(c){const sl=calc(c).slots,l=[];if(!sl)return l;
 for(const lv of [2,3]){if(!sl['s'+lv])continue;
  if(c.cls==='cler'){l.push(lv===2?'curarMod':'curarGrav');if(c.domain)l.push(domSp(c,lv))}
  if(c.cls==='drui')l.push('convA'+lv)}
 return[...new Set(l)]}

/* Curaciones: dado y máximo que suma el nivel de lanzador. */
const CURE={curarLev:['1d8',5],curarMod:['2d8',10],curarGrav:['3d8',15]};
const cureDice=id=>CURE[id][0]+'+'+cureCL(CURE[id][1]);
const falseLife=()=>{const g=S.g,x=pdice('1d10+'+Math.min(10,casterLv(S.c))).t;g.thp=Math.max(g.thp,x);return x};

/* PG extra mientras dura Resistencia de oso: +4 Con dan +2 PG por nivel. */
const osoHp=(c,g)=>g&&g.cmb&&g.cb&&g.cb.oso?2*LV(c):0;
function endOso(){const g=S.g,x=osoHp(S.c,g);if(!x)return;g.cb.oso=0;if(g.hp>0)g.hp=Math.max(1,g.hp-x)}

/* Un ataque o conjuro contra un enemigo te hace visible; el ataque que rompe la
   invisibilidad tiene +2 y el enemigo pierde la Destreza a la CA. */
function unveil(){const g=S.g;if(!g.cb.invis)return 0;g.cb.invis=0;clog('Atacas y dejas de ser invisible: +2 y no te ve venir.');return 2}

/* Criaturas que se pueden convocar con un conjuro (según el alineamiento de clérigos y druidas). */
const sumOpts=(c,id)=>Object.entries(SUM).filter(([k,m])=>m.in.includes(id)&&alOk(c,m.al));

const areaDmg=(x,dc,ty='e')=>{const cm=cmT();if(quema(ty)&&cm&&cm.ar)for(const t of cm.en)if(caido(t)&&inArea(cm.ar.id,cm.ar.c,t.p)){t.st.muerto=1;clog(`Las llamas consumen a ${t.nm}: ya no se levantará.`)}
 for(const t of areaFoes()){const sv=eSave(t,'r',dc,'Reflejos');hurtE(t,Math.max(sv?Math.floor(x/2):x,sv?0:1),ty)}areaSelf(x,dc)};
const gear=e=>GEAR[e.k]||{};
const needsLiving=(e,n)=>{if(!e.und)return true;clog(`${e.nm} es un muerto viviente: ${n} no le afecta.`);return false};

function castHigh(id,v){const g=S.g,c=S.c,e=tgtE(),C=calc(c,g),L=casterLv(c),dc=saveDC(id),cb=g.cb;
 switch(id){
 /* ataque */
 case 'rayoAbr':for(let k=0,n=Math.min(3,1+Math.max(0,Math.floor((L-3)/4)));k<n;k++){const t=nextT('r');if(t&&touchAtk(t,true,SP[id].n))hurtE(t,pdice('4d6').t,'fuego')}break;
 case 'flecha':if(touchAtk(e,true,SP[id].n)){hurtE(e,pdice('2d4').t,'acido');if(e.hp>0){e.st.acid=Math.floor(Math.min(18,L)/3);clog(`El ácido sigue quemando a ${e.nm}.`)}}break;
 case 'esfera':cb.esfera=L;cb.esfDC=dc;clog(`Una esfera de fuego rueda hacia tus enemigos (${L} rondas).`);break;
 case 'armaEsp':cb.armaEsp=L;clog(`Un arma de fuerza aparece en el aire y ataca por ti (${L} rondas).`);break;
 case 'sonido':{const x=pdice('1d8').t;clog(`Un estruendo sacude a tus enemigos (${x}).`);for(const t of areaFoes()){hurtE(t,x,'son');if(t.hp>0&&!t.und&&!eSave(t,'f',dc,'Fortaleza')){t.st.stun=1;clog(`${t.nm} queda aturdido.`)}}areaSelf(x,dc,false);break}
 case 'bola':case 'relamp':{const x=pdice(Math.min(10,L)+'d6').t;clog(id==='bola'?`La bola de fuego estalla entre tus enemigos (${x}).`:`Un relámpago brota de tus dedos y los atraviesa (${x}).`);areaDmg(x,dc,id==='bola'?'fuego':'elec');break}
 case 'llamarRel':cb.rayos=Math.min(10,L);cb.rayDC=dc;bolt();break;
 case 'luzAbr':if(touchAtk(e,true,SP[id].n))hurtE(e,pdice(e.und?Math.min(10,L)+'d6':Math.max(1,Math.min(5,Math.floor(L/2)))+'d8').t,'e');break;
 case 'infligirGrav':if(touchAtk(e,false,SP[id].n)){const x=pdice('3d8+'+Math.min(15,L)).t;hurtE(e,eSave(e,'v',dc,'Voluntad')?Math.floor(x/2):x,'e')}break;
 case 'vampiro':if(needsLiving(e,SP[id].n)&&touchAtk(e,false,SP[id].n)){const x=Math.min(pdice(Math.max(1,Math.min(10,Math.floor(L/2)))+'d6').t,e.hp+10);hurtE(e,x,'e');g.thp=Math.max(g.thp,x);clog(`Ganas ${x} PG temporales.`)}break;
 /* controlar enemigos */
 case 'polvo':clog('Una nube de partículas doradas lo cubre todo.');for(const t of areaFoes())if(!eSave(t,'v',dc,'Voluntad')){t.st.blind=L;clog(`${t.nm} queda cegado.`)}break;
 case 'inmov':if(!e.hum)clog(`${e.nm} no es un humanoide: el conjuro no le afecta.`);else if(!eSave(e,'v',dc,'Voluntad')){e.st.hold=L;e.st.hdc=dc;clog(`${e.nm} queda paralizado.`)}break;
 case 'estallar':if(!gear(e).arma||e.st.desarm)clog(`${e.nm} no lleva un arma que romper.`);else if(!eSave(e,'v',dc,'Voluntad')){const m=/([+-]\d+)$/.exec(EN[e.k].dmg);e.st.desarm=1;e.dmg=(e.k==='esq'?'1d4':'1d3')+(m?m[1]:'');e.cr=20;e.x=2;clog(`El arma de ${e.nm} salta en pedazos: pelea sin ella (${e.dmg}).`)}break;
 case 'calentar':if(!gear(e).metal)clog(`${e.nm} no lleva metal.`);else if(!eSave(e,'v',dc,'Voluntad')){e.st.metal=1;clog(`El metal que lleva ${e.nm} empieza a calentarse.`)}break;
 case 'contagio':if(needsLiving(e,SP[id].n)&&touchAtk(e,false,SP[id].n)&&!eSave(e,'f',dc,'Fortaleza')){const x=pdice('1d6').t,p=Math.max(1,Math.floor(x/2));e.st.debil=(e.st.debil||0)+p;clog(`${e.nm} enferma y pierde ${x} de Fuerza: −${p} al ataque y al daño.`)}break;
 /* protegerte y mejorar */
 case 'imagen':cb.img=Math.min(8,pdice('1d4').t+Math.floor(L/3));clog(`Aparecen ${cb.img} copias de ti.`);break;
 case 'borroso':cb.borroso=1;break;
 case 'despl':cb.despl=L;break;
 case 'invis':cb.invis=1;clog('Desapareces de la vista.');break;
 case 'vidaFalsa':clog(`Ganas ${falseLife()} PG temporales.`);break;
 case 'auxilio':{const x=pdice('1d8+'+Math.min(10,L)).t;cb.aux=1;g.thp=Math.max(g.thp,x);clog(`Ganas ${x} PG temporales.`);break}
 case 'toro':cb.toro=1;break;
 case 'gracia':cb.gracia=1;break;
 case 'oso':if(!cb.oso){cb.oso=1;const x=osoHp(c,g);g.hp+=x;clog(`Ganas ${x} PG mientras dure.`)}break;
 case 'robliza':cb.robliza=Math.min(5,2+Math.max(0,Math.floor((L-3)/3)));break;
 case 'heroismo':cb.heroe=1;break;
 case 'acelerar':cb.prisa=L;break;
 case 'plegaria':cb.pleg=L;break;
 case 'vest':g.vest=true;break;
 case 'curarMod':case 'curarGrav':clog(`Recuperas ${heal(pdice(cureDice(id)).t)} PG.`);break;
 /* convocar */
 case 'convM2':case 'convM3':case 'convA2':case 'convA3':{const o=sumOpts(c,id),k=o.some(x=>x[0]===v)?v:o[0][0];cb.inv={k,hp:SUM[k].hp,r:L,wait:1};clog(`Empiezas a convocar: ${SUM[k].n}. Llegará al final de la ronda.`);break}
 }}

/* Llamar al relámpago: un rayo por asalto, 3d6 (Reflejos mitad), contra un enemigo. */
function bolt(){const cb=S.g.cb,e=tgtE();cb.rayos--;const x=pdice('3d6').t;clog(`Un rayo cae sobre ${e.nm} (${x}).`);const sv=eSave(e,'r',cb.rayDC,'Reflejos');hurtE(e,sv?Math.floor(x/2):x,'elec')}

/* Criatura convocada que ya está luchando. */
const invOn=()=>{const i=S.g.cb.inv;return i&&!i.wait&&i.hp>0?i:null};
/* Ataque de un aliado o efecto contra un enemigo. */
function allyHit(who,e,b,dmg,t,extra,o){const ac=eAC(e)+(o?o.ac:0),r=d(20),hit=r===20||(r!==1&&r+b>=ac);clog(`${who} ataca a ${e.nm}${o&&o.flk?' (flanqueo +2)':''}: d20 (${r}) ${sg(b)} = ${r+b} contra CA ${ac} → ${hit?'impacto':'fallo'}.`);
 if(hit){hurtE(e,Math.max(1,dice(dmg).t),t);if(extra&&e.hp>0)hurtE(e,dice(extra).t,'fuego')}}
/* Lo que actúa solo después de tu turno: arma espiritual, esfera flamígera y criatura convocada. */
function auxAct(){const g=S.g,cb=g.cb,c=S.c;if(!g.cmb)return;const pl=cb.pleg>0?1:0;
 if(cb.armaEsp>0){const e=tgtE();if(e){const C=calc(c,g);allyHit('El arma espiritual',e,C.bab+C.m.sab,'1d8+'+Math.min(5,Math.floor(casterLv(c)/3)),'e')}if(!--cb.armaEsp)clog('El arma espiritual se desvanece.')}
 if(cb.esfera>0){const e=tgtE();if(e){const x=dice('2d6').t;clog(`La esfera flamígera rueda hacia ${e.nm} (${x}).`);if(!eSave(e,'r',cb.esfDC,'Reflejos'))hurtE(e,x,'fuego')}if(!--cb.esfera)clog('La esfera flamígera se apaga.')}
 const i=cb.inv;if(!i||i.wait)return;
 const M=SUM[i.k],go=g.cmb.map?allyGo('inv',SUMV[i.k]||6):null;/* si se ha movido más de 1,5 m, solo da un golpe */
 if(!g.cmb.map||go)for(const [b,dmg,t,x] of go&&go.moved?M.at.slice(0,1):M.at){const l=active();if(!l.length)break;if(go&&!(go.e.hp>0))break;const e=go?go.e:l.includes(tgtE())?tgtE():l[0];allyHit(M.n,e,b+pl+(go?go.b:0),dmg.replace(/([+-]\d+)?$/,m=>sg((+m||0)+pl)),t,x,go)}
 if(--i.r<=0){clog(`${M.n}: termina la convocatoria y desaparece.`);cb.inv=null}}
/* Al empezar tu turno: llega lo convocado y se acaban los efectos de «1 ronda por nivel». */
function tickP(){const cb=S.g.cb;if(cb.inv&&cb.inv.wait){cb.inv.wait=0;placeInv();clog(`Llega tu aliado: ${SUM[cb.inv.k].n} (${cb.inv.hp} PG).`)}
 for(const [k,t] of [['prisa','Se acaba el efecto de Acelerar.'],['despl','Se acaba el efecto de Desplazamiento.'],['pleg','Se acaba el efecto de Plegaria.']])if(cb[k]>0&&!--cb[k])clog(t)}

/* Daño continuado de un enemigo en su turno: ácido y metal caliente. */
const METAL=['','','1d4','2d4','2d4','2d4','1d4',''];
function dotsE(e){const s=e.st;
 if(s.acid>0){s.acid--;clog(`El ácido quema a ${e.nm}.`);hurtE(e,dice('2d4').t,'acido')}
 if(e.hp>0&&s.metal>0){const x=METAL[s.metal];s.metal=s.metal>=7?0:s.metal+1;if(x){clog(`El metal al rojo quema a ${e.nm}.`);hurtE(e,gear(e).metal===2?dice(x).t:+x[0],'fuego')}}}
/* Penalizadores de un enemigo al ataque y al daño por conjuros de nivel 2 y 3. */
const eMal=e=>(S.g.cb.pleg>0?1:0)+(e.st.debil||0);

/* El enemigo ataca a la criatura convocada. */
function hitInv(e,o={}){const i=S.g.cb.inv,M=SUM[i.k],mac=M.ac+(o.ac||0),b=e.atk+(o.b||0)-(e.st.shk?2:0)-(e.st.enm?2:0)-eMal(e),r=d(20),hit=(r===20||(r!==1&&r+b>=mac))&&!(e.st.blind>0&&d(100)<=50);
 clog(`${e.nm} ataca a ${M.n}${o.con?` con ${o.con}`:''}: ${r+b} contra CA ${mac} → ${hit?'impacto':'fallo'}.`);
 if(hit){const x=Math.max(1,dice(e.dmg).t-eMal(e))+(e.fx?dice(e.fx).t:0);i.hp-=x;clog(`${M.n} recibe ${x} de daño.${i.hp<=0?' Desaparece.':''}`);if(i.hp<=0)S.g.cb.inv=null}return hit}
/* Imagen múltiple: el enemigo puede elegir una copia. Devuelve true si su ataque va a una copia. */
function hitImg(e,b){const g=S.g,cb=g.cb;if(!(cb.img>0)||cb.invis||e.st.blind>0||d(cb.img+1)===1)return false;
 const C=calc(S.c,g),ac=10+C.sm+C.m.des,r=d(20),hit=r===20||(r!==1&&r+b>=ac);if(hit)cb.img--;
 clog(`${e.nm} ataca a una de tus copias: ${r+b} contra CA ${ac} → ${hit?`la destruye (te quedan ${cb.img})`:'fallo'}.`);return true}
/* Ocultación: probabilidad de que un golpe acertado falle. */
const missPct=e=>{const cb=S.g.cb;return e.st.blind>0||cb.despl>0||cb.invis?50:cb.borroso?20:0};

/* Botones de la lista de conjuros en combate para los de convocar: uno por criatura. */
const sumBtns=(id,dis,sub)=>sumOpts(S.c,id).map(([k,m])=>`<button class="act t" data-a="cast" data-v="${id}:${k}" ${dis?'disabled':''}>${SP[id].n}: ${m.n}<small>${sub} · ${m.hp} PG, CA ${m.ac}, ${m.at.map(([b,x,t,f])=>`${sg(b)} (${x}${f?` y ${f} de fuego`:''})`).join(', ')}</small></button>`).join('');

/* Conjuros de nivel 2 o 3 sin elegir (personajes que subieron antes de que existieran). */
const needSpells=c=>{const sl=calc(c).slots;return slotLvs(sl).filter(l=>l>=2).reduce((s,l)=>s+Math.max(0,lvNeed({c},l)-c.spells.filter(x=>spLv(x,c.cls)===l).length),0)};
function startSpells(){const cp=()=>JSON.parse(JSON.stringify(S.c));S.lu={o:cp(),c:cp(),r:0,solo:1};render(true)}
/* Lo que se conoce sin elegirlo, para la pantalla de conjuros. */
const autoTxt=c=>{const l=autoSp(c);return l.length?`<p>Sin elegirlos, también puedes lanzar: ${l.map(k=>`<b>${SP[k].n}</b> (nivel ${spLv(k,c.cls)}). ${SP[k].t}`).join(' ')}</p>`:''};
function rSpells(){const L=S.lu,c=L.c,err=lvErr();
 return`<section class="scene"><h2>Conjuros nuevos</h2><p>${esc(c.name)} ya tiene espacios de nivel 2 o más. Elige tus conjuros de esos niveles.</p>${lvSpells(L)}${autoTxt(c)}
 <div class="choices"><button class="choice" data-a="lok" ${err?'disabled':''}><span>Confirmar los conjuros</span><span class="ck">${esc(err)||'Listo'}</span></button><button class="choice" data-a="lcancel"><span>Ahora no</span><span class="ck">Puedes elegirlos más tarde</span></button></div></section>`}
/* Etiquetas de los efectos activos en la pantalla de combate. */
function cbTags(g){const b=g.cb,i=b.inv;return[g.vest&&'Vestidura mágica',b.borroso&&'Contorno borroso',b.img>0&&`${b.img} copias`,b.invis&&'Invisible',b.despl>0&&`Desplazamiento (${b.despl})`,b.prisa>0&&`Acelerado (${b.prisa})`,b.pleg>0&&`Plegaria (${b.pleg})`,b.aux&&'Auxilio',b.heroe&&'Heroísmo',b.toro&&'Fuerza de toro',b.gracia&&'Gracia felina',b.oso&&'Resistencia de oso',b.robliza&&'Piel robliza',b.armaEsp>0&&`Arma espiritual (${b.armaEsp})`,b.esfera>0&&`Esfera flamígera (${b.esfera})`,i&&(i.wait?`Convocando: ${SUM[i.k].n}`:`${SUM[i.k].n} ${i.hp} PG (${i.r})`)]}
