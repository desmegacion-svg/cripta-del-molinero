/* Rasgos de clase que antes no hacían nada (SRD 3.5): compañero animal a elegir (druida y
   explorador de nivel 4), forma salvaje (druida 5), montura especial (paladín 5), dote adicional
   de mago (nivel 5), Desviar flechas, Paso forestal y los que aplica el DM con IA. Cálculos de
   la hoja en reglas.js (calc), movimiento en tactica.js y turnos en combate.js.
   g.comp: PG del compañero; g.wild: forma animal (o nada); g.mon: montura {hp, r: montado}. */

/* ---------- datos ---------- */
/* Compañero animal. 1: normal de su especie; 3: druida de nivel 3 a 5 (+2 DG, +2 armadura natural,
   +1 Fue y Des). at: ataques [bono, daño, tipo]; v: casillas; trip: Fuerza para derribar; fly: vuela. */
const ANIM={
lobo:{n:'lobo',v:10,d:'Rápido. Si muerde, intenta derribar al enemigo.',1:{hp:13,ac:14,at:[[3,'1d6+1','p']],trip:1},3:{hp:26,ac:17,at:[[6,'1d6+3','p']],trip:2}},
perro:{n:'perro de monta',v:8,d:'El más resistente: su CA es la más alta.',1:{hp:13,ac:16,at:[[3,'1d6+3','p']]},3:{hp:26,ac:19,at:[[6,'1d6+4','p']]}},
aguila:{n:'águila',f:1,v:16,fly:1,d:'Frágil, pero vuela sobre el terreno difícil y ataca tres veces si no se ha movido.',1:{hp:5,ac:14,at:[[3,'1d4+0','c'],[3,'1d4+0','c'],[-2,'1d4+0','p']]},3:{hp:16,ac:17,at:[[6,'1d4+0','c'],[6,'1d4+0','c'],[1,'1d4+0','p']]}}};
/* Formas salvajes: animales Medianos de hasta 5 DG. nat: armadura natural; at: ataques naturales
   [nombre, daño, tipo, parte de la Fuerza que suma, secundario]; el primero es el principal. */
const WILD={
lobo:{n:'lobo',fue:13,des:15,con:15,nat:2,v:15,at:[['Mordisco','1d6','p',1.5]],trip:1,d:'Muy rápido; al morder intenta derribar.'},
oso:{n:'oso negro',fue:19,des:13,con:15,nat:2,v:12,at:[['Garra','1d4','c',1],['Garra','1d4','c',1],['Mordisco','1d6','p',.5,1]],d:'El más fuerte: tres ataques si no te mueves.'},
leopardo:{n:'leopardo',fue:16,des:19,con:15,nat:1,v:12,at:[['Mordisco','1d6','p',1],['Garra','1d3','c',.5,1],['Garra','1d3','c',.5,1]],rake:['Zarpa trasera','1d3','c',.5],d:'Al cargar salta sobre el enemigo y hace todos sus ataques, más dos zarpazos.'},
jabali:{n:'jabalí',fue:15,des:10,con:17,nat:6,v:12,at:[['Colmillos','1d8','p',1.5]],d:'El más duro: +6 de armadura natural.'}};
/* Montura especial de nivel 5 a 7 (+2 DG, +4 armadura natural, +1 Fue). v en metros; ref: Reflejos. */
const MONT={
caballo:{n:'caballo de guerra',s:'caballo',v:15,hp:45,ac:18,ref:6,at:[[7,'1d6+4','b'],[7,'1d6+4','b'],[2,'1d4+2','p']]},
poni:{n:'poni de guerra',s:'poni',v:12,hp:26,ac:17,ref:5,at:[[6,'1d3+3','b'],[6,'1d3+3','b']]}};
/* Metamagia de la dote adicional del mago. add: niveles de espacio de más; sp: conjuros del juego que cambian. */
const META={
pot:{n:'Potenciar conjuro',p:'potenciado',add:2,sp:['rayo','acido','proy','manos'],d:'Los dados del conjuro valen la mitad más. Gasta un espacio dos niveles más alto.'},
pro:{n:'Prolongar conjuro',p:'prolongado',add:1,sp:['esfera','polvo','convM2'],d:'El conjuro dura el doble de rondas. Gasta un espacio un nivel más alto.'}};
const ANI_SVG={lobo:FOE_SVG.lobo,
perro:'<path d="M14 20l8-4 4 8M50 20l-8-4-4 8" fill="#6b4a30" stroke="#6b4a30" stroke-width="4" stroke-linejoin="round"/><path d="M18 24q14-12 28 0l2 16-8 14H24l-8-14z" fill="#b98a5a"/><path d="M25 40h14l-3 14h-8z" fill="#efe0c8"/><circle cx="25" cy="33" r="3" fill="#16121a"/><circle cx="39" cy="33" r="3" fill="#16121a"/><ellipse cx="32" cy="42" rx="4" ry="3" fill="#16121a"/>',
aguila:'<path d="M2 22q16-2 22 14l-6 8Q6 38 2 22zM62 22q-16-2-22 14l6 8q12-6 16-22z" fill="#6b4a30"/><path d="M20 44q0-28 12-30 12 2 12 30l-12 14z" fill="#8a6238"/><path d="M22 28q0-16 10-17 10 1 10 17l-10 6z" fill="#f3ece0"/><circle cx="27.5" cy="24" r="2.5" fill="#16121a"/><circle cx="36.5" cy="24" r="2.5" fill="#16121a"/><path d="M28 28h8l-4 9z" fill="#e2b93b"/>',
oso:'<circle cx="17" cy="19" r="8" fill="#2f2630"/><circle cx="47" cy="19" r="8" fill="#2f2630"/><ellipse cx="32" cy="35" rx="21" ry="20" fill="#3d323e"/><ellipse cx="32" cy="43" rx="10" ry="8" fill="#a98a6a"/><ellipse cx="32" cy="39" rx="4" ry="3" fill="#16121a"/><circle cx="23" cy="31" r="2.5" fill="#e2b93b"/><circle cx="41" cy="31" r="2.5" fill="#e2b93b"/>',
leopardo:'<path d="M14 26l2-14 10 8M50 26l-2-14-10 8" fill="#d79a3c"/><ellipse cx="32" cy="35" rx="19" ry="18" fill="#e0a848"/><ellipse cx="32" cy="43" rx="9" ry="7" fill="#f6e4c0"/><g fill="#4a2c14"><circle cx="20" cy="26" r="2"/><circle cx="27" cy="22" r="2"/><circle cx="37" cy="22" r="2"/><circle cx="44" cy="26" r="2"/><circle cx="17" cy="37" r="2"/><circle cx="47" cy="37" r="2"/></g><circle cx="25" cy="32" r="3" fill="#2fa696"/><circle cx="39" cy="32" r="3" fill="#2fa696"/><path d="M29 39h6l-3 4z" fill="#16121a"/>',
jabali:'<path d="M14 24l2-12 10 8M50 24l-2-12-10 8" fill="#5a4030"/><path d="M14 30q18-18 36 0l-4 18-8 10H26l-8-10z" fill="#6f5040"/><ellipse cx="32" cy="47" rx="9" ry="7" fill="#b98a7a"/><circle cx="29" cy="47" r="1.8" fill="#16121a"/><circle cx="35" cy="47" r="1.8" fill="#16121a"/><path d="M21 52q-4-6 0-10M43 52q4-6 0-10" stroke="#f3e7d4" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="24" cy="34" r="2.5" fill="#16121a"/><circle cx="40" cy="34" r="2.5" fill="#16121a"/>',
caballo:'<path d="M20 16l4-10 6 8M44 16L40 6l-6 8" fill="#efe7ea"/><path d="M20 18q12-10 24 0l-3 20 1 14-6 6h-8l-6-6 1-14z" fill="#efe7ea"/><path d="M29 8q3-4 6 0l1 20-4 6-4-6z" fill="#c9a24a"/><circle cx="23.5" cy="28" r="2.5" fill="#16121a"/><circle cx="40.5" cy="28" r="2.5" fill="#16121a"/><circle cx="29" cy="51" r="1.8" fill="#5a4a50"/><circle cx="35" cy="51" r="1.8" fill="#5a4a50"/><path d="M21 38h22" stroke="#7a1322" stroke-width="3"/>'};
ANI_SVG.poni=ANI_SVG.caballo;
const aniTok=k=>`<svg x="5" y="4" width="30" height="30" viewBox="0 0 64 64">${ANI_SVG[k]}</svg>`;

/* ---------- compañero animal ---------- */
const hasAnim=c=>c.cls==='drui'||c.cls==='expl'&&LV(c)>=4;
const animK=c=>ANIM[c.anim]?c.anim:'lobo';
/* Nivel efectivo de druida: el explorador cuenta como un druida de la mitad de su nivel. */
const animLv=c=>c.cls==='expl'?Math.floor(LV(c)/2):LV(c);
const compSt=c=>{if(!hasAnim(c))return null;const A=ANIM[animK(c)],B=A[animLv(c)>=3?3:1];return{...B,k:animK(c),n:A.n,f:A.f,v:A.v,fly:A.fly,atk:B.at[0][0],dmg:B.at[0][1]}};
/* Una partida puede tener un compañero en un combate antiguo sin que la clase lo dé. */
const comp0=()=>compSt(S.c)||compSt({cls:'drui'});
const compFall=()=>`Tu ${comp0().n} cae malherid${comp0().f?'a':'o'} y deja de luchar.`;
const cap=s=>s[0].toUpperCase()+s.slice(1);
const atTxt=l=>l.map(([b,x])=>`${sg(b)} (${x.replace(/\+0$/,'')})`).join(', ');
const animTxt=(c,g)=>{const W=compSt(c);return W?`${cap(W.n)}: ${g?`${Math.max(0,g.comp)} / `:''}${W.hp} PG, CA ${W.ac}, ataque ${atTxt(W.at)}, velocidad ${mts(W.v)}`:''};

/* ---------- forma salvaje ---------- */
const wildOf=g=>g&&g.wild&&WILD[g.wild]||null;
/* Usos que quedan hoy de un rasgo nuevo (las partidas guardadas de antes no lo tienen apuntado). */
function usesLeft(k){const g=S.g;if(g.uses[k]==null)g.uses[k]=dailyUses(S.c,calc(S.c).m)[k]||0;return g.uses[k]}
/* Ataque natural de la forma: bono de ataque y daño con las características de ahora. */
function natAtk(C,[n,die,t,f,sec]){return{w:{n,die,cr:20,x:2,h:1,t,st:C.m.fue>0?Math.floor(C.m.fue*f):C.m.fue},wb:C.ma-(sec?5:0)}}
function natList(C,g){const W=wildOf(g);return W.at.map(a=>{const x=natAtk(C,a);x.w.st+=C.dmgB;return x})}
function wildOn(k){const g=S.g,C0=calc(S.c,g);usesLeft('wild');g.uses.wild--;g.wild=k;const x=heal(LV(S.c)),C=calc(S.c,g);return`Tomas la forma de ${WILD[k].n}: CA ${C0.ac} → ${C.ac}, ${WILD[k].at.length>1?'varios ataques naturales':'ataque '+sg(C.ma)}.${x?` Recuperas ${x} PG.`:''}`}
const wildSub=k=>{const g={...S.g,wild:k},C=calc(S.c,g);return`CA ${C.ac} · ${natList(C,g).map(a=>`${sg(a.wb)} (${a.w.die}${a.w.st?sg(a.w.st):''})`).join(', ')} · ${WILD[k].v} m. ${WILD[k].d}`};
/* Todos los ataques naturales (asalto completo, o el salto del leopardo al cargar). */
function natFull(ch){const g=S.g,C=calc(S.c,g),l=natList(C,g),W=wildOf(g);
 if(ch.ch&&W.rake){const r=natAtk(C,W.rake);r.w.st+=C.dmgB;l.push(r,{...r})}
 for(const a of l){const e=nextT('m');if(!e)break;attack(e,'m',{...a,...ch})}}

/* ---------- derribar ---------- */
/* Resistencia de un enemigo al derribo: la mejor de Fuerza y Destreza (del daño y la iniciativa),
   +4 con más de dos patas y −4 si es Pequeño. Un monstruo puede traer el valor exacto en TAC.trd. */
const tripDef=e=>tac(e).trd??Math.max(e.init||0,+(/[+-]\d+$/.exec(e.dmg)||[0])[0])+(['animal','sabandija'].includes(e.type)?4:0)-(['goblin','kobold','rata'].includes(e.k)?4:0);
function tripE(e,b,who){if(!S.g.cmb.map||!(e.hp>0)||e.st.prone||e.st.sleep)return;const r=d(20)+b,q=d(20)+tripDef(e);if(r>q){e.st.prone=1;clog(`${who} derriba a ${e.nm} (${r} contra ${q}): −4 a su CA cuerpo a cuerpo hasta que se levante.`)}else clog(`${who} intenta derribar a ${e.nm}, pero aguanta (${r} contra ${q}).`)}
/* Turno de un enemigo derribado: levantarse gasta su movimiento y provoca tu ataque de oportunidad. */
function eStand(e){const g=S.g,cm=g.cmb,K=tac(e);if(pCanAoo(e.p)){clog(`${e.nm} se levanta y baja la guardia.`);pAoo(e);if(!(e.hp>0)||g.hp<=0)return}else clog(`${e.nm} se levanta del suelo.`);
 e.st.prone=0;let ks=mine();if(g.cb.invis)ks=ks.filter(k=>k!=='p');if(!ks.length)return;
 if(e.k==='morvan'&&cm.ms<2&&!g.cb.invis&&morvanT(e,1))return;
 const near=ks.filter(k=>mAdj(e.p,cm.pos[k]));if(near.length){eHit(e,near.includes('p')?'p':near[0]);return}
 const far=ks.sort((a,b)=>mdist(e.p,cm.pos[a])-mdist(e.p,cm.pos[b])),sh=far.find(k=>K.r&&e.am>0&&los(e.p,cm.pos[k]));
 if(sh)eHit(e,sh,{r:1});else if(!e.st.enm&&K.v)eToward(e,cm.pos[far[0]],K.v)}

/* ---------- turno de tus animales ---------- */
/* Un animal ataca al enemigo al que llega; si se ha movido más de 1,5 m, solo da un golpe. */
function petAct(k,W,x,who){const g=S.g;let go;if(g.cmb.map)go=allyGo(k,W.v,W.fly);else{const t=active().filter(e=>!e.st.sleep);go=t.length?{e:pick(t),b:0,ac:0,moved:1}:null}
 if(!go)return;petHits(go,go.moved?W.at.slice(0,1):W.at,x,who,W.trip)}
function petHits(go,at,x,who,trip){for(const [b,dmg,t] of at){if(!(go.e.hp>0)||go.e.st.fled)break;if(allyHit(who,go.e,b+x+go.b,dmg.replace(/([+-]\d+)?$/,m=>sg((+m||0)+x)),t,null,go)&&trip!=null)tripE(go.e,trip,who)}}
function compAct(){const g=S.g;if(!g.cmb)return;
 if(g.comp>0){const W=comp0();petAct('comp',W,g.cb.colm?1:0,'Tu '+W.n)}
 if(g.mon&&active().length)monAct()}

/* ---------- montura especial ---------- */
const monK=c=>RACES[c.race].size==='P'?'poni':'caballo';
const monSt=()=>MONT[monK(S.c)];
const riding=()=>!!(S.g.mon&&S.g.mon.r);
const SMALLF=['goblin','kobold','rata'];
/* Atacar desde arriba: +1 contra enemigos a pie más pequeños que la montura. */
const highB=e=>riding()&&(monK(S.c)==='caballo'||SMALLF.includes(e.k))?1:0;
function monCall(){const g=S.g,cm=g.cmb;usesLeft('mont');g.uses.mont--;g.mon={hp:monSt().hp,r:0};if(cm&&cm.map){g.mon.w=1;/* recién llegada, espera a que la montes */const e=tgtE();cm.pos.mon=freeNear(cm.pos.p,e?e.p:cm.pos.p).slice()}return`Un ${monSt().n} celestial acude a tu llamada (${monSt().hp} PG, CA ${monSt().ac}).`}
/* Montar o desmontar: tu acción de movimiento; ya montado, quien se mueve es la montura. */
const canMount=()=>{const g=S.g,cm=g.cmb;return g.mon&&!g.mon.r&&!cm.t.mv&&!cm.t.mn&&!cm.sur&&cm.pos.mon&&mAdj(cm.pos.p,cm.pos.mon)};
function mountUp(){const g=S.g,cm=g.cmb;if(!canMount())return;cm.pos.p=cm.pos.mon;delete cm.pos.mon;g.mon.r=1;cm.t.mn=1;cm.sel=null;clog(`Montas en tu ${monSt().s}: ahora te mueves ${monSt().v} m por turno.`)}
function mountDown(){const g=S.g,cm=g.cmb;if(!riding()||cm.t.mv||cm.t.mn)return;const m=cm.map,oc=allPos(),c=around(m,cm.pos.p).find(c=>mAdj(cm.pos.p,c)&&!oc.some(o=>samePos(o,c)));if(!c)return;cm.pos.mon=cm.pos.p;cm.pos.p=c;g.mon.r=0;cm.t.mv=2;cm.sel=null;clog('Desmontas.')}
/* La montura se va: a −10 PG muere y la pena te da −1 al ataque y al daño hasta la próxima aventura o nivel. */
function monGone(){const g=S.g,M=monSt(),r=g.mon.r,dead=g.mon.hp<=-10;g.mon=null;if(g.cmb&&g.cmb.pos)delete g.cmb.pos.mon;
 clog(dead?`Tu ${M.s} muere. La pena te pesa: −1 al ataque y al daño hasta que subas de nivel o acabe la aventura.`:`Tu ${M.s} cae malherido y regresa a los reinos celestiales.`);if(dead)g.luto=1;
 if(r&&g.hp>0){const C=calc(S.c,g),q=d(20),ok=q+C.m.des>=15;if(ok)clog(`Caes de pie (Montar: ${q} ${sg(C.m.des)} contra CD 15).`);else{const x=dice('1d6').t;hurtP(x);clog(`Ruedas por el suelo (Montar: ${q} ${sg(C.m.des)} contra CD 15): ${x} de daño.`)}}}
function hitMon(e,o={}){const g=S.g,M=monSt(),ac=M.ac+(o.ac||0),b=e.atk+(o.b||0)-(e.st.shk?2:0)-(e.st.enm?2:0)-eMal(e),r=d(20),hit=(r===20||(r!==1&&r+b>=ac))&&!(e.st.blind>0&&d(100)<=50);
 clog(`${e.nm} ataca a tu ${M.s}: ${r+b} contra CA ${ac} → ${hit?'impacto':'fallo'}.`);if(hit){const x=Math.max(1,dice(e.dmg).t-eMal(e));petHurt('mon',x)}}
/* Daño a tu compañero o a tu montura. */
function petHurt(k,x){const g=S.g;if(k==='comp'){g.comp-=x;clog(`Tu ${comp0().n} recibe ${x} de daño.${g.comp<=0?' '+compFall():''}`)}else{g.mon.hp-=x;clog(`Tu ${monSt().s} recibe ${x} de daño.`);if(g.mon.hp<=0)monGone()}}
/* Turno de la montura: suelta lucha por su cuenta; montada ataca si superas Montar CD 10. */
function monAct(){const g=S.g,cm=g.cmb,M=monSt(),who='Tu '+M.s;if(g.mon.w){g.mon.w=0;return}if(!g.mon.r||!cm.map){petAct('mon',{...M,v:Math.floor(M.v/1.5)},0,who);return}
 const t=tgtE(),e=t&&mAdj(pPos(),t.p)?t:active().find(x=>mAdj(pPos(),x.p));if(!e||e.st.sleep)return;
 const C=calc(S.c,g),r=d(20),ok=r+C.m.des>=10;if(!ok){clog(`No consigues guiar a tu ${M.s} para que ataque (Montar: ${r} ${sg(C.m.des)} contra CD 10).`);return}
 petHits({e,b:flankP(pPos(),e)?2:0,ac:sight(cm.map,pPos(),e.p,[],true).cov?4:0,flk:flankP(pPos(),e)},cm.t.mv>1?M.at.slice(0,1):M.at,0,who)}

/* ---------- velocidad y terreno ---------- */
/* Velocidad de ahora en metros: la de la forma animal, la de la montura o la tuya. */
const spdNow=(c,g)=>{const W=wildOf(g);return W?W.v:g&&g.mon&&g.mon.r?MONT[monK(c)].v:speedOf(c)};
const TERM=new WeakMap();
/* El mapa sin ciertos terrenos difíciles: volando, ninguno frena. */
function easyMap(m,re){let o=TERM.get(m.f);if(!o)TERM.set(m.f,o={});const k=String(re);return o[k]=o[k]||{...m,f:m.f.map(r=>r.replace(re,'.'))}}
const flyMap=m=>easyMap(m,/[,~m]/g);
/* Paso forestal (druida 2): la maleza no te frena al aire libre. A caballo sí: quien pisa es la montura. */
const woodland=()=>S.c.cls==='drui'&&LV(S.c)>=2;
const pMap=()=>{const m=S.g.cmb.map;return woodland()&&!riding()&&(AMB[m.amb]||{}).tree?easyMap(m,/,/g):m};

/* Desviar flechas (monje 2): una vez por asalto, si no te pillan desprevenido. */
function deflect(e){const cm=S.g.cmb;if(S.c.cls!=='monk'||LV(S.c)<2||cm.flat||cm.dfl===cm.rnd||S.g.lost)return false;cm.dfl=cm.rnd;clog('Desvías el proyectil con la mano (Desviar flechas).');return true}
/* ¿Cuentan como mágicos tus golpes? Golpe ki (monje 4) y Arma mágica. */
const magicHit=mode=>(mode==='m'&&S.c.cls==='monk'&&LV(S.c)>=4||S.g.cb.armaMag)?1:0;

/* ---------- dote de mago ---------- */
let EMP=0;/* 1 mientras se resuelve un conjuro potenciado: pdice suma la mitad más */
const hasMeta=c=>c.cls==='mago'&&LV(c)>=5;
const metaK=c=>META[c.meta]?c.meta:'pot';
const metaOn=id=>{const cm=S.g&&S.g.cmb;return!!(cm&&cm.meta&&hasMeta(S.c)&&META[metaK(S.c)].sp.includes(id))};
const metaAdd=id=>metaOn(id)?META[metaK(S.c)].add:0;
/* Prolongar: el doble de rondas. */
function extendSp(id){const g=S.g,L=casterLv(S.c);if(id==='esfera')g.cb.esfera=2*L;if(id==='convM2'&&g.cb.inv)g.cb.inv.r=2*L;if(id==='polvo')for(const e of active())if(e.st.blind===L)e.st.blind=2*L}

/* ---------- elegir compañero o dote ---------- */
function rPicks(c,l){let h='';
 if(l.includes('anim'))h+=`<h3>Compañero animal</h3><p>Lucha a tu lado y se mueve solo. Si cae, se recupera cuando descansas ocho horas.</p><div class="pick">${Object.keys(ANIM).map(k=>`<button class="opt" data-a="lpick" data-v="anim:${k}" aria-pressed="${animK(c)===k}"><b>${cap(ANIM[k].n)}</b><small>${animTxt({...c,anim:k}).replace(/^[^:]+: /,'')}</small><span>${ANIM[k].d}</span></button>`).join('')}</div>`;
 if(l.includes('meta'))h+=`<h3>Dote adicional de mago</h3><p>Una dote metamágica. Se activa en la lista de conjuros, durante el combate.</p><div class="pick">${Object.entries(META).map(([k,m])=>`<button class="opt" data-a="lpick" data-v="meta:${k}" aria-pressed="${metaK(c)===k}"><b>${m.n}</b><small>${m.sp.map(s=>SP[s].n).join(', ')}</small><span>${m.d}</span></button>`).join('')}</div>`;
 return h}
/* Lo que se elige al llegar a este nivel. */
const lvPicks=c=>[c.cls==='expl'&&LV(c)===4&&'anim',hasMeta(c)&&LV(c)===5&&'meta'].filter(Boolean);
/* Fuera de la subida: cambiar de compañero, o la dote de mago si se subió antes de que existiera. */
const morePicks=c=>[hasAnim(c)&&'anim',hasMeta(c)&&!c.meta&&'meta'].filter(Boolean);
function startPicks(){const cp=()=>JSON.parse(JSON.stringify(S.c));S.lu={o:cp(),c:cp(),r:0,solo:1,pk:morePicks(S.c)};render(true)}
function rPickScr(){const L=S.lu;return`<section class="scene"><h2>${L.pk.includes('anim')?'Compañero animal':'Dote de mago'}</h2>${rPicks(L.c,L.pk)}<div class="choices"><button class="choice" data-a="lok"><span>Confirmar</span><span class="ck">Listo</span></button><button class="choice" data-a="lcancel"><span>Volver sin cambiar</span></button></div></section>`}
function doPick(v){const[k,x]=v.split(':');if(k==='anim'&&ANIM[x]||k==='meta'&&META[x])S.lu.c[k]=x}
/* Al confirmar. Un compañero nuevo llega con la misma parte de sus PG que tenía el anterior. */
function endPicks(){const L=S.lu,g=S.g;if(L.pk.includes('meta'))L.c.meta=metaK(L.c);
 if(L.pk.includes('anim')&&animK(L.c)!==animK(L.o)){const a=compSt(L.o).hp,b=compSt(L.c);g.comp=g.comp>0?Math.max(1,Math.round(g.comp/a*b.hp)):0;glog(`Tu nuevo compañero es un ${b.n}.`)}
 S.c=L.c;S.lu=null}
/* Compañero y montura al subir de nivel. */
function lvPets(o,c){const g=S.g,a=compSt(o),b=compSt(c);if(b&&!a){g.comp=b.hp;g.cv=1}else if(a&&b&&g.comp>0)g.comp+=b.hp-a.hp;for(const k of lvPicks(c))if(k==='meta')c.meta=metaK(c);else c.anim=animK(c);g.luto=0}
/* Exploradores de nivel 4 o 5 guardados antes de que tuvieran compañero. */
function oldPets(){const g=S.g,c=S.c;for(const x of [g,g&&g.ck])if(x&&c.cls==='expl'&&LV(c)>=4&&!x.cv&&!x.cmb){x.cv=1;x.comp=compSt(c).hp}}

/* ---------- fuera de combate ---------- */
/* Lo que no se puede hacer convertido en animal: hablar o usar las manos. */
const wildNo=id=>!wildOf(S.g)?'':['dip','eng'].includes(id)?'En forma animal no puedes hablar':['abr','inu'].includes(id)?'En forma animal no tienes manos':'';
/* Botones de la fila de debajo de las opciones. */
function petRow(){const g=S.g,c=S.c,xs=[];
 if(wildOf(g))xs.push('<button data-a="xunwild">Volver a tu forma</button>');
 else if(c.cls==='drui'&&usesLeft('wild')>0)xs.push(g.wm?Object.keys(WILD).map(k=>`<button data-a="xwild" data-v="${k}">${cap(WILD[k].n)}</button>`).join('')+'<button data-a="xwm">Cancelar</button>':'<button data-a="xwm">Forma salvaje</button>');
 if(g.mon)xs.push(`<button data-a="xride">${g.mon.r?'Desmontar':'Montar en tu '+monSt().s}</button>`);else if(usesLeft('mont')>0)xs.push('<button data-a="xmont">Llamar a tu montura</button>');
 return xs}
function petX(a,v){const g=S.g;if(g.cmb||g.over)return;let t='';
 if(a==='xwm')g.wm=!g.wm;
 if(a==='xwild'&&WILD[v]&&!wildOf(g)&&usesLeft('wild')>0){g.wm=0;t=wildOn(v)}
 if(a==='xunwild'){g.wild='';t='Vuelves a tu forma.'}
 if(a==='xmont'&&!g.mon&&usesLeft('mont')>0){t=monCall();g.mon.r=1;t+=' Montas en él.'}
 if(a==='xride'&&g.mon)g.mon.r=g.mon.r?0:1;
 if(t){glog(t);toast(t)}}
/* Descansar ocho horas: vuelves a tu forma, la montura se va y el compañero se recupera. */
function restPets(){const g=S.g,W=compSt(S.c);g.wild='';g.wm=0;g.mon=null;if(W)g.comp=W.hp}

/* ---------- en combate ---------- */
function petActs(mp){const g=S.g,cm=g.cmb,c=S.c,L=[],W=wildOf(g),C=calc(c,g),e=tgtE();
 if(W&&W.at.length>1){const ok=!mp||e&&mAdj(pPos(),e.p)&&cm.t.mv<2&&!cm.sur;L.push(`<button class="act" data-a="nat" ${ok?'':'disabled'}>Ataque completo<small>${natList(C,g).map(a=>`${a.w.n} ${sg(a.wb)}`).join(', ')}${mp?' · junto al enemigo y sin moverte':''}</small></button>`)}
 if(W)L.push('<button class="act t" data-a="unwild">Volver a tu forma<small>Gasta la acción · podrás lanzar conjuros y usar pociones</small></button>');
 else if(c.cls==='drui'&&LV(c)>=5)L.push(`<button class="act t" data-a="menu" data-v="ws" ${usesLeft('wild')>0?'':'disabled'}>Forma salvaje<small>${usesLeft('wild')}/día · te conviertes en animal y recuperas ${LV(c)} PG</small></button>`);
 if(mp&&c.cls==='pala'&&LV(c)>=5){
  if(!g.mon)L.push(`<button class="act t" data-a="call" ${usesLeft('mont')>0&&cm.t.mv<2&&!cm.sur?'':'disabled'}>Llamar a tu montura<small>${usesLeft('mont')}/día · ${monSt().n}, ${monSt().hp} PG. Gasta todo el turno</small></button>`);
  else if(!g.mon.r)L.push(`<button class="act t" data-a="mount" ${canMount()?'':'disabled'}>Montar en tu ${monSt().s}<small>${canMount()?'Después puedes moverte y actuar':'Tienes que estar a su lado y no haberte movido'}</small></button>`);
  else L.push(`<button class="act s" data-a="dismount" ${cm.t.mv||cm.t.mn?'disabled':''}>Desmontar<small>Gasta el movimiento · tu ${monSt().s} luchará suelto</small></button>`)}
 return L}
const wildMenu=()=>Object.keys(WILD).map(k=>`<button class="act t" data-a="wild" data-v="${k}">${cap(WILD[k].n)}<small>${wildSub(k)}</small></button>`).join('')+'<button class="act s" data-a="menu" data-v="">Volver</button>';
const metaTgl=()=>{const M=META[metaK(S.c)];return hasMeta(S.c)?`<button class="act s" data-a="meta" aria-pressed="${!!S.g.cmb.meta}">${M.n}: ${S.g.cmb.meta?'activado':'desactivado'}<small>+${M.add} ${M.add>1?'niveles':'nivel'} de espacio · ${M.sp.map(s=>SP[s].n).join(', ')}</small></button>`:''};
function petTags(g){const W=wildOf(g);return[W&&`Forma de ${W.n}`,g.comp>0&&`${cap(comp0().n)} ${g.comp} PG`,g.mon&&`${cap(monSt().s)} ${g.mon.hp} PG${g.mon.r?' (montado)':''}`]}

/* ---------- DM con IA ---------- */
/* Bonos de clase y raza según contra qué se tira. true: inmune, la prueba se supera sola. */
const CONTRA={
 encantamiento:c=>(c.cls==='monk'&&LV(c)>=3?2:0)+(RACES[c.race].sleepImm?2:0),
 feericos:c=>c.cls==='drui'&&LV(c)>=4?4:0,
 cansancio:c=>c.cls==='expl'&&LV(c)>=3?4:0,
 enfermedad:c=>c.cls==='monk'&&LV(c)>=5||c.cls==='pala'&&LV(c)>=3,
 miedo:c=>c.cls==='pala'&&LV(c)>=3||(RACES[c.race].fear||0),
 veneno:c=>c.race==='enano'?2:0};
const CONTRA_SCH={type:'string',enum:Object.keys(CONTRA),description:'De qué se defiende, si es una de estas cosas (cansancio: marcha forzada, frío, hambre, aguantar la respiración). El juego suma los bonos de clase y raza o le hace inmune.'};
const CAIDA_SCH={type:'boolean',description:'true si el daño es por una caída (el juego aplica la caída lenta del monje).'};
/* Caída lenta (monje 4): cae como si hubiera 6 m menos, es decir, 2d6 menos de daño. */
const fallDm=(x,caida)=>caida&&x>0&&S.c.cls==='monk'&&LV(S.c)>=4?Math.max(0,x-dice('2d6').t):x;
/* Lo que el DM tiene que saber de la clase, la forma y los animales. */
function dmTraits(g){const c=S.c,W=wildOf(g),l=[`Rasgos de clase: ${strip(rsOf(c).filter(x=>!/conjuros/i.test(x)).join('; '))}.`];
 if(W)l.push(`AHORA ESTÁ TRANSFORMADO EN ANIMAL (${W.n}): no puede hablar, usar las manos ni lanzar conjuros, y la gente ve un animal.`);
 if(compSt(c))l.push(g.comp>0?`Le acompaña su compañero animal, un ${compSt(c).n}.`:`Su compañero animal (${compSt(c).n}) está malherido y no puede ayudar hasta que descansen.`);
 if(g.mon)l.push(`${g.mon.r?'Va montado en':'Le acompaña'} su montura celestial, un ${monSt().n}.`);return'\n'+l.join('\n')}
