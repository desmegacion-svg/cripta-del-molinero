/* Combate con posiciones (SRD 3.5) sobre los mapas de js/mapa.js: movimiento, paso de 1,5 m,
   carga, retirada, piruetas, ataques de oportunidad, flanqueo, cobertura, alcance de los
   conjuros y áreas, y cómo se mueven los enemigos y tus aliados. Solo actúa si el combate
   tiene mapa (cm.map): los combates guardados de antes, sin mapa, siguen como estaban.
   cm.pos: casillas de p (tú), comp (lobo) e inv (convocado); e.p: la de cada enemigo.
   cm.t: lo que has gastado este turno: mv 0 nada, 1 paso de 1,5 m, 2 movimiento; ac acción. */

/* Velocidad en casillas y ataque a distancia de cada enemigo (SRD). Fuera de EN para no
   cambiar las partidas guardadas. lejos: prefiere disparar; torpe: sin mente o sin táctica;
   una: solo una acción por asalto (zombis). inc: incremento de alcance en casillas. */
const JAB='una jabalina',TAC={
 lobo:{v:10},goblin:{v:6,r:{n:JAB,atk:3,dmg:'1d4',cr:20,x:2,inc:6,am:2}},
 esq:{v:6,torpe:1},zombi:{v:6,torpe:1,una:1},morvan:{v:6},
 kobold:{v:6,lejos:1,r:{n:'una piedra con la honda',atk:3,dmg:'1d3',cr:20,x:2,inc:10,am:20}},rata:{v:8,torpe:1},
 orco:{v:6,r:{n:JAB,atk:1,dmg:'1d6+3',cr:20,x:2,inc:6,am:2}},hobgoblin:{v:6,r:{n:JAB,atk:2,dmg:'1d6+1',cr:20,x:2,inc:6,am:2}},
 bandido:{v:6,r:{n:'un virote',atk:1,dmg:'1d8',cr:19,x:2,inc:16,am:10}},gnoll:{v:6,lejos:1,r:{n:'una flecha',atk:1,dmg:'1d6',cr:20,x:3,inc:12,am:20}},
 arana:{v:6,torpe:1},osgo:{v:6,r:{n:JAB,atk:3,dmg:'1d6+2',cr:20,x:2,inc:6,am:2}}};
const SUMV={perroCel:8,loboInf:10,aranaInf:6,osoCel:8,hipoCel:10,tierra:4,can:8,jabaliInf:8,osoNegro:8,cocodrilo:4,loboTer:10,leon:8,simio:6};
/* Incremento de alcance de tus armas, en casillas. */
const RINC={'Arco corto':12,'Arco largo':20,'Ballesta ligera':16,Honda:10};
/* Conjuros: de toque; con objetivo y alcance (c: corto, 7,5 m + 1,5 m cada 2 niveles; l: todo el
   mapa); y de área (radio, cono y línea en casillas; hurt: también te daña a ti y a los tuyos). */
const TOUCH=['infligir','infligirGrav','contagio','vampiro'];
const SPR={rayo:'c',acido:'c',aturdir:'c',miedo:'c',rayoAbr:'c',estallar:'c',calentar:'c',proy:'l',inmov:'l',armaEsp:'l',luzAbr:'l',llamarRel:'l',esfera:'l',flecha:'l'};
const AREA={manos:{k:'cono',r:3,hurt:1},relamp:{k:'linea',hurt:1},bola:{k:'radio',r:4,hurt:1,rg:'l'},sonido:{k:'radio',r:2,hurt:1,rg:'c'},polvo:{k:'radio',r:2,rg:'l'},dormir:{k:'radio',r:2,rg:'l'},enmar:{k:'radio',r:8,rg:'l'}};
const cells=k=>k==='c'?5+Math.floor(casterLv(S.c)/2):99;

const cmT=()=>S.g&&S.g.cmb&&S.g.cmb.map?S.g.cmb:null;
const tac=e=>TAC[e.k]||{v:6};
/* Velocidad del personaje en casillas (Acelerar: +9 m, como mucho el doble). */
const pSpd=()=>{const v=speedOf(S.c),h=S.g.cb.prisa>0?Math.min(9,v):0;return Math.floor((v+h)/1.5)};
const pPos=()=>S.g.cmb.pos.p;
const alive=k=>k==='p'?true:k==='comp'?S.g.comp>0:!!invOn();
/* Tu bando: tú, el lobo y la criatura convocada que ya ha llegado. */
const mine=()=>['p','comp','inv'].filter(k=>alive(k)&&S.g.cmb.pos[k]);
const KN={p:'ti',comp:'tu lobo',inv:'tu criatura convocada'};
const allPos=()=>[...mine().map(k=>S.g.cmb.pos[k]),...active().map(e=>e.p)];
/* Ocupación para quien se mueve: tu bando cruza entre los suyos y los enemigos entre los suyos. */
const occFor=side=>{const A=mine().map(k=>S.g.cmb.pos[k]),B=active().map(e=>e.p),[fr,op]=side==='p'?[A,B]:[B,A];return(x,y)=>op.some(p=>p[0]===x&&p[1]===y)?2:fr.some(p=>p[0]===x&&p[1]===y)?1:0};
const los=(a,b)=>sight(S.g.cmb.map,a,b).los;
const mAdj=(a,b)=>madj(S.g.cmb.map,a,b);
const opposite=(a,t,b)=>b[0]===2*t[0]-a[0]&&b[1]===2*t[1]-a[1];

/* ---------- comienzo ---------- */
function setupMap(id,F){const g=S.g,cm=g.cmb;let m=null,off=F.off||0;
 if(F.map)m=mapOf(F.map);else if(g.node==='libre'&&g.lib)m=g.lib.map?JSON.parse(JSON.stringify(g.lib.map)):genMap();
 if(!m)return;
 const sur=!!F.sur,j=sur&&m.js||m.j,en=(m.en||[]).slice(off),n=cm.en.length;
 /* una partida a la que le falten sitios usa casillas cercanas */
 const pl=F.map&&en.length>=n?en:placeFoes(m,j,n,sur,F.map?en:(g.lib.fight&&g.lib.fight.pos)||en);
 cm.en.forEach((e,i)=>{e.p=pl[i];const r=tac(e).r;if(r)e.am=r.am});
 cm.map={n:m.n,amb:m.amb,w:m.w,h:m.h,f:m.f,lab:m.lab||{}};cm.pos={p:j.slice()};cm.t={mv:0,ac:0};cm.def=S.c.defc!==false;cm.ao=0;TKPOS={};
 if(g.comp>0)cm.pos.comp=freeNear(j,pl[0])}
/* Casilla libre más cercana a p (a igual distancia, la más próxima a q). */
function freeNear(p,q){const cm=S.g.cmb,m=cm.map,oc=[...(cm.pos.p?[cm.pos.p]:[]),...cm.en.filter(e=>e.hp>0&&!e.st.fled&&e.p).map(e=>e.p),...['comp','inv'].filter(k=>cm.pos[k]&&alive(k)).map(k=>cm.pos[k])];
 return reach(m,p,Infinity).cells().filter(c=>!oc.some(o=>samePos(o,c))).sort((a,b)=>mdist(a,p)-mdist(b,p)||mdist(a,q)-mdist(b,q))[0]||p}

/* ---------- modificadores por posición ---------- */
/* Flanqueo: un aliado que amenaza al objetivo desde la casilla opuesta. */
const flankP=(from,e)=>mine().some(k=>!samePos(S.g.cmb.pos[k],from)&&opposite(from,e.p,S.g.cmb.pos[k]));
const foeOk=e=>!e.st.sleep&&!(e.st.hold>0)&&!(e.st.stun>0)&&!e.st.daze;
const flankE=(from,t,self)=>active().some(x=>x!==self&&foeOk(x)&&opposite(from,t,x.p)&&mAdj(x.p,t));
const noFlank=()=>S.c.cls==='barb'&&LV(S.c)>=5;/* Esquiva asombrosa mejorada */
/* Tu ataque contra e: bono, CA extra por cobertura y textos para el registro. */
function posMod(e,mode){const cm=S.g.cmb,p=pPos(),o={b:0,ac:0,flk:false,t:[],d:mdist(p,e.p)};
 if(mode==='m'){if(flankP(p,e)){o.flk=true;o.b+=2;o.t.push('flanqueo +2')}if(sight(cm.map,p,e.p,[],true).cov)o.ac=4}
 else{const s=sight(cm.map,p,e.p,allPos());if(s.cov)o.ac=4;
  if(mode==='r'){const C=calc(S.c,S.g),inc=C.rw?RINC[C.rw.n]||12:12,far=Math.floor((o.d-1)/inc);if(far>0){o.b-=2*far;o.t.push(`distancia −${2*far}`)}if(o.d>6&&C.has('bocajarro')){o.b--;o.noPB=1}}
  if(mine().some(k=>k!=='p'&&mAdj(cm.pos[k],e.p))){o.b-=4;o.t.push('tu aliado está pegado a él: −4')}}
 if(o.ac)o.t.push('cobertura: +4 a su CA');return o}
/* Ataque de un enemigo desde su casilla contra k. */
function eMod(e,k,ranged){const cm=S.g.cmb,t=cm.pos[k],o={b:0,ac:0};
 if(ranged){const r=tac(e).r;o.b-=2*Math.floor((mdist(e.p,t)-1)/r.inc);if(sight(cm.map,e.p,t,allPos()).cov)o.ac=4;if(active().some(x=>x!==e&&mAdj(x.p,t)))o.b-=4}
 else{if(!(k==='p'&&noFlank())&&flankE(e.p,t,e)){o.b+=2;o.flk=1}if(sight(cm.map,e.p,t,[],true).cov)o.ac=4}
 return o}

/* ---------- ataques de oportunidad ---------- */
/* ¿Puede e atacarte si bajas la guardia en la casilla c? Uno por asalto. */
const eThreat=(e,c)=>{const cm=S.g.cmb;return e.hp>0&&!e.st.fled&&foeOk(e)&&!(e.st.blind>0)&&!cm.flat&&!S.g.cb.invis&&e.st.ao!==cm.rnd&&eRch(e,c)&&!sight(cm.map,e.p,c,[],true).cov};
const threats=(c=pPos())=>active().filter(e=>eThreat(e,c));
function aoo(e){e.st.ao=S.g.cmb.rnd;const o=eMod(e,'p');clog(`Bajas la guardia ante ${e.nm}: ataque de oportunidad.`);eAttack(e,{tg:'p',b:o.b,ac:o.ac})}
/* Los que provocarías al hacer algo que baja la guardia sin moverte. Devuelve false si caes o te paralizan. */
function provoke(){for(const e of threats())if(S.g.hp>0&&!parNow())aoo(e);return(S.g.hp>0||secondWind())&&!parNow()}
const pCanAoo=c=>{const cm=S.g.cmb;return cm.pr&&!S.g.lost&&!parNow()&&cm.ao<1&&S.g.hp>0&&mAdj(pPos(),c)&&!sight(cm.map,pPos(),c,[],true).cov};
function pAoo(e){const cm=S.g.cmb;cm.ao++;attack(e,'m',{lab:'Ataque de oportunidad',aoo:1})}
/* Quién te atacaría si recorres path. skip: no cuenta la salida (retirada). */
function provokers(path,skip){const l=[];path.slice(0,-1).forEach((c,i)=>{if(i||!skip)for(const e of threats(c))if(!l.includes(e))l.push(e)});return l}

/* ---------- tu movimiento ---------- */
function walkP(path,o={}){const g=S.g,cm=g.cmb;for(let i=1;i<path.length;i++){if(!o.safe&&(i>1||!o.skip))for(const e of threats(path[i-1])){aoo(e);if(g.hp<=0&&!secondWind())return false;
   if(parNow()){if(mine().some(k=>k!=='p'&&samePos(cm.pos[k],cm.pos.p)))cm.pos.p=freeNear(cm.pos.p,e.p).slice();return false}
   /* si te derriban, te quedas ahí (salvo que compartas casilla con un aliado) */
   if(g.cb.prone&&!mine().some(k=>k!=='p'&&samePos(cm.pos[k],cm.pos.p))){clog('Derribado: tu movimiento termina aquí.');return true}}
  cm.pos.p=path[i].slice()}
 return true}
/* Alcance de tu movimiento: primero sin salir de casillas amenazadas; si no se puede, por donde sea. */
function pReach(max){const m=S.g.cmb.map,p=pPos(),oc=occFor('p'),safe=reach(m,p,max,oc,(x,y,s)=>threats([x,y]).length>0),wd=reach(m,p,max,oc,(x,y,s)=>!s&&threats([x,y]).length>0),all=reach(m,p,max,oc);
 return{all,wd,safe,best:(x,y)=>(safe.can(x,y)?safe:all).path(x,y)}}
const isStep=(path)=>path&&path.length===2&&!T(S.g.cmb.map,...path[1]).slow;
/* Formas de ir a una casilla: paso, mover, pirueta, retirada o doble movimiento. */
function movOpts(x,y,R){const cm=S.g.cmb,t=cm.t,sp=pSpd(),l=[];if(t.mv||!sp)return l;R=R||pReach(cm.sur||t.ac?sp:sp*2);if(!R.all.can(x,y)||samePos([x,y],pPos()))return l;
 const path=R.best(x,y),cost=R.all.cost(x,y),names=a=>a.map(e=>e.nm).join(' y ');
 if(isStep(path)){l.push({k:'paso',path,l:'Dar un paso de 1,5 m',s:'No provoca ataques. No podrás moverte más este turno'});return l}
 const costB=R.safe.can(x,y)?R.safe.cost(x,y):cost,pr=provokers(path);
 if(costB<=sp)l.push({k:'mover',path,l:`Moverte ${mts(costB)}`,s:pr.length?`Provoca un ataque de ${names(pr)}`:t.ac?'Acción de movimiento':'Después podrás actuar',pr:pr.length});
 else if(cost<=sp){const p2=R.all.path(x,y),q=provokers(p2);l.push({k:'mover',path:p2,l:`Moverte ${mts(cost)}`,s:`Provoca un ataque de ${names(q)}`,pr:q.length})}
 const m0=l[0];
 if(m0&&m0.pr){const C=calc(S.c,S.g),c2=R.all.cost(x,y);if(C.sk.pir.ok&&c2*2<=sp)l.push({k:'pirueta',path:R.all.path(x,y),l:'Moverte con piruetas',s:`Piruetas ${sg(C.sk.pir.tot)} contra CD 15: si aciertas, nadie te ataca`})}
 if(!t.ac&&!cm.sur){if(threats().length&&R.wd.can(x,y)&&(!m0||m0.pr))l.push({k:'retirada',path:R.wd.path(x,y),l:'Retirarte',s:'Nadie te ataca al salir. Gasta todo el turno'});
  else if(!m0){const q=provokers(path);l.push({k:'doble',path,l:`Moverte ${mts(costB<=sp*2?costB:cost)}`,s:(q.length?`Provoca un ataque de ${names(q)}. `:'')+'Doble movimiento: gasta todo el turno'})}}
 return l}
function doMove(k){const g=S.g,cm=g.cmb,t=cm.t,o=cm.sel&&movOpts(...cm.sel).find(x=>x.k===k);if(!o){render();return}cm.sel=null;let safe=k==='paso';
 if(k==='pirueta'){const C=calc(S.c,g),r=d(20),b=C.sk.pir.tot,ok=r+b>=15,line=`Piruetas: d20 (${r}) ${sg(b)} = ${r+b} contra CD 15 → ${ok?'éxito':'fallo'}`;setDie(r,line);clog(line);safe=ok}
 const up=walkP(o.path,{safe,skip:k==='retirada'});t.mv=k==='paso'?1:2;if(k==='doble'||k==='retirada')t.ac=1;
 if(g.hp>0&&parNow()){t.ac=1;afterP();return}
 if(!up||g.hp<=0||checkEnd()){checkEnd();render();return}
 clog(k==='paso'?'Das un paso de 1,5 m.':k==='retirada'?'Te retiras sin dar la espalda.':`Te mueves ${mts(reach(cm.map,o.path[0],99,()=>0).cost(...o.path[o.path.length-1]))}.`);
 if(t.ac||cm.sur&&k!=='paso')afterP();else render()}

/* Casilla desde la que atacar a e moviéndote como mucho max: que provoque menos, flanquee y no tenga cobertura. */
function pApproach(e,max){const m=S.g.cmb.map,R=pReach(max);let b=null;
 for(const c of around(m,e.p)){if(!R.all.can(...c)||!mAdj(c,e.p)||samePos(c,pPos()))continue;const path=R.best(...c),pr=provokers(path).length,s=pr*20+(sight(m,c,e.p,[],true).cov?6:0)-(flankP(c,e)?4:0)+path.length;if(!b||s<b.s)b={s,path,pr,cost:R.all.cost(...c)}}
 return b}
/* Carga en línea recta hasta la casilla más cercana desde la que se ataca al objetivo. */
function chargeOf(from,tp,max,side){const m=S.g.cmb.map,oc=occFor(side),bad=(x,y)=>{const t=T(m,x,y);return t.solid||t.slow||oc(x,y)>0};
 if(mdist(from,tp)<3||!los(from,tp))return null;const C=around(m,tp).filter(c=>mAdj(c,tp));if(!C.length)return null;const lo=Math.min(...C.map(c=>mdist(from,c)));if(lo<2||lo>max)return null;
 for(const c of C.filter(c=>mdist(from,c)===lo).sort((a,b)=>Math.hypot(a[0]-from[0],a[1]-from[1])-Math.hypot(b[0]-from[0],b[1]-from[1]))){if(bad(...c))continue;let ok=true;
  const A=corners(from),B=corners(c);for(let y=Math.min(from[1],c[1]);ok&&y<=Math.max(from[1],c[1]);y++)for(let x=Math.min(from[0],c[0]);x<=Math.max(from[0],c[0]);x++){if(samePos([x,y],from)||!bad(x,y))continue;if(A.some((a,i)=>segCell(a[0],a[1],B[i][0],B[i][1],x,y))){ok=false;break}}
  if(ok)return{path:lineCells(from,c),cost:lo}}
 return null}
/* Qué pasa si pulsas un ataque cuerpo a cuerpo contra e: ya llegas, te acercas, cargas o avanzas. */
function melPlan(e){const cm=S.g.cmb,t=cm.t,sp=pSpd();if(!e)return{k:'no',w:'No hay objetivo'};if(mAdj(pPos(),e.p))return{k:'aqui'};if(t.mv||!sp)return{k:'no',w:'Demasiado lejos: ya te has movido'};
 if(cm.sur){const c=chargeOf(pPos(),e.p,sp,'p');if(c)return{k:'carga',...c}}else{const a=pApproach(e,sp);if(a)return{k:'ir',...a};const c=chargeOf(pPos(),e.p,sp*2,'p');if(c)return{k:'carga',...c}}
 const R=pReach(cm.sur?sp:sp*2),f=reach(cm.map,e.p,Infinity),l=R.all.cells().sort((a,b)=>f.cost(...a)-f.cost(...b));if(l[0]&&f.cost(...l[0])<f.cost(...pPos()))return{k:'avanza',path:R.best(...l[0])};return{k:'no',w:'No hay camino libre'}}
function doCharge(c,e){const g=S.g,cm=g.cmb;clog(`Cargas contra ${e.nm}: +2 al ataque y −2 a la CA hasta tu próximo turno.`);g.cb.carga=1;cm.t.mv=2;const up=walkP(c.path);return up&&g.hp>0&&mAdj(pPos(),e.p)}

/* ---------- antes de cada acción ---------- */
const MELEE=['mel','stun','smite','ds'];
/* El siguiente enemigo al que alcanza el golpe extra (o el disparo). */
const nextT=mode=>{if(!cmT())return tgtE();const ok=x=>mode==='m'?mAdj(pPos(),x.p):los(pPos(),x.p);const e=tgtE();if(e&&ok(e))return e;const n=active().find(ok);if(n)S.g.cmb.tgt=n.id;return n};
/* Por qué no se puede lanzar un conjuro ahora contra e ('' si se puede). */
function spWhy(id,e){const cm=cmT();if(!cm)return'';if(TOUCH.includes(id)){if(!e)return'';const p=melPlan(e);return p.k==='aqui'||p.k==='ir'?'':'Tienes que llegar a tocarlo'}
 const r=SPR[id];if(r){if(!los(pPos(),e.p))return'No ves al objetivo';if(mdist(pPos(),e.p)>cells(r))return`Fuera de alcance (${mts(cells(r))})`}return''}
/* Lanzar bajo amenaza (SRD): a la defensiva, Concentración CD 15 + nivel; si no, provoca y, si te
   hieren, Concentración CD 10 + daño + nivel. Si falla, el conjuro se pierde. */
function castOk(id){const g=S.g,cm=g.cmb;if(!threats().length)return true;const lv=spLv(id,S.c.cls),b=calc(S.c,g).sk.cnc.tot;let dc=15+lv;
 if(!cm.def){const h=g.hp+g.thp;if(!provoke())return false;const x=h-g.hp-g.thp;if(x<=0)return true;dc=10+x+lv}
 const r=d(20),ok=r+b>=dc,line=`Concentración: d20 (${r}) ${sg(b)} = ${r+b} contra CD ${dc} → ${ok?'mantienes el conjuro':'pierdes el conjuro'}`;setDie(r,line);clog(line);if(!ok)useSlot(id);return ok}
/* Prepara la acción a. Devuelve '' si se puede hacer, 'fin' si ya se ha gastado sin efecto
   (conjuro perdido, solo has avanzado) y 'no' si no se puede. */
function preAct(a,v){const g=S.g,cm=g.cmb,t=cm.t,e=tgtE();if(t.ac)return'no';cm.sel=null;
 const go=touch=>{const p=melPlan(e);if(p.k==='aqui')return'';if(p.k==='no'||touch&&p.k!=='ir')return'no';
  if(p.k==='carga')return doCharge(p,e)?'':'fin';const st=isStep(p.path);const up=walkP(p.path,{safe:st});t.mv=st?1:2;if(!up||g.hp<=0)return'fin';if(p.k==='avanza'){clog(`Avanzas hacia ${e.nm}.`);return'fin'}return mAdj(pPos(),e.p)?'':'fin'};
 if(MELEE.includes(a))return go();
 if(a==='quemar'){const q=cm.en[+v],p=quemaPlan(q);if(!p)return'no';if(!p.ya){const st=isStep(p.path);t.mv=st?1:2;if(!walkP(p.path,{safe:st})||g.hp<=0)return'fin'}return provoke()?'':'fin'}
 if(a==='carga'){const c=!t.mv&&chargeOf(pPos(),e.p,pSpd()*(cm.sur?1:2),'p');if(!c)return'no';return doCharge(c,e)?'':'fin'}
 if(a==='flu')return t.mv<2&&!cm.sur&&mAdj(pPos(),e.p)?'':'no';
 if(a==='feint')return mAdj(pPos(),e.p)?'':'no';
 if(['ran','rap','flame'].includes(a)){if(a==='rap'&&(t.mv>1||cm.sur)||!los(pPos(),e.p))return'no';return provoke()?'':'fin'}
 if(a==='pot')return provoke()?'':'fin';
 if(a==='bolt')return los(pPos(),e.p)?'':'no';
 if(a==='cast'||a==='castU'){const id=a==='castU'?v||'curarLev':v.split(':')[0],touch=a==='castU'||TOUCH.includes(id);if(touch&&!['aqui','ir'].includes(melPlan(e).k)||!touch&&spWhy(id,e))return'no';if(!castOk(id))return'fin';return touch?go(1):''}
 return''}
/* Acciones que gastan el turno entero (SRD: acción de asalto completo). */
const isFull=a=>['flu','rap','carga'].includes(a)||S.g.cb.carga||S.g.cb.prisa>0&&['mel','ran'].includes(a)&&S.g.cmb.t.mv<2;
/* Después de tu acción: si aún puedes moverte, el turno sigue. */
function afterAct(full){const g=S.g,cm=g.cmb,t=cm.t;t.ac=1;cm.aim=null;if(checkEnd()){render();return}
 if(parNow()||t.mv||full||cm.sur||S.c.auto||!pSpd()||!reach(cm.map,pPos(),pSpd(),occFor('p')).cells().length)afterP();else render()}

/* ---------- áreas ---------- */
/* Casillas que alcanza un conjuro de área apuntado a c. */
function areaCells(id,c){const m=S.g.cmb.map,A=AREA[id],p=pPos(),l=[];
 if(A.k==='linea'){if(samePos(c,p))return l;const n=Math.hypot(c[0]-p[0],c[1]-p[1]),ex=p[0]+.5+(c[0]-p[0])/n*40,ey=p[1]+.5+(c[1]-p[1])/n*40;for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(!samePos([x,y],p)&&!T(m,x,y).wall&&segCell(p[0]+.5,p[1]+.5,ex,ey,x,y)&&los(p,[x,y])&&!lineWall(m,p,[x,y]))l.push([x,y]);return l}
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(inArea(id,c,[x,y]))l.push([x,y]);return l}
const lineWall=(m,a,b)=>{for(let y=Math.min(a[1],b[1]);y<=Math.max(a[1],b[1]);y++)for(let x=Math.min(a[0],b[0]);x<=Math.max(a[0],b[0]);x++)if(T(m,x,y).wall&&segCell(a[0]+.5,a[1]+.5,b[0]+.5,b[1]+.5,x,y))return true;return false};
function inArea(id,c,q){const m=S.g.cmb.map,A=AREA[id],p=pPos();if(T(m,...q).wall)return false;
 if(A.k==='radio')return mdist(c,q)<=A.r&&los(c,q);
 if(samePos(q,p)||samePos(c,p))return false;
 if(A.k==='cono'){const a=[c[0]-p[0],c[1]-p[1]],b=[q[0]-p[0],q[1]-p[1]];return mdist(p,q)<=A.r&&(a[0]*b[0]+a[1]*b[1])/(Math.hypot(...a)*Math.hypot(...b))>=.75&&los(p,q)}
 return areaCells(id,c).some(z=>samePos(z,q))}
const aimOk=(id,c)=>{const A=AREA[id],p=pPos();return A.k!=='radio'?!samePos(c,p):!T(S.g.cmb.map,...c).wall&&mdist(p,c)<=cells(A.rg)&&los(p,c)};
const aimHits=(id,c)=>({en:active().filter(e=>inArea(id,c,e.p)),me:AREA[id].hurt?mine().filter(k=>inArea(id,c,S.g.cmb.pos[k])):[]});
/* Apunta solo al sitio que da a más enemigos sin alcanzarte. */
function autoAim(id){const m=S.g.cmb.map,A=AREA[id],p=pPos();let b=null;const C=[];
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(A.k==='radio'?active().some(e=>mdist(e.p,[x,y])<=A.r):Math.max(Math.abs(x-p[0]),Math.abs(y-p[1]))===(A.k==='cono'?1:0)||active().some(e=>samePos(e.p,[x,y])))C.push([x,y]);
 for(const c of C){if(!aimOk(id,c))continue;const h=aimHits(id,c),s=h.en.length*10-h.me.length*12-(h.me.includes('p')?10:0)-(h.en[0]?mdist(c,h.en[0].p)*.1:0);if(!b||s>b.s)b={s,c}}
 return b?b.c:active()[0].p}
/* Durante un conjuro de área, solo cuentan los enemigos que están dentro. */
const areaFoes=()=>{const cm=cmT();return cm&&cm.ar?active().filter(e=>inArea(cm.ar.id,cm.ar.c,e.p)):active()};
/* El daño de área también te alcanza a ti y a los tuyos (Reflejos o Fortaleza, según el conjuro). */
function areaSelf(x,dc,half=true){const g=S.g,cm=cmT(),c=S.c;if(!cm||!cm.ar)return;for(const k of aimHits(cm.ar.id,cm.ar.c).me){
  if(k==='p'){let dm=x;if(half){const C=calc(c,g),b=C.re+(RACES[c.race].saveSp||0),r=d(20),ok=r===20||(r!==1&&r+b>=dc),ev=ok&&['pica','monk'].includes(c.cls)&&LV(c)>=2;dm=ev?0:ok?Math.floor(x/2):x;clog(`Tu propio conjuro te alcanza. Reflejos: d20 (${r}) ${sg(b)} = ${r+b} contra CD ${dc} → ${ev?'evasión':ok?'mitad':'daño completo'}.`)}hurtP(dm);clog(`Recibes ${dm} de daño de tu conjuro.`);continue}
  const r=d(20)+(k==='comp'?5:3),dm=half&&r>=dc?Math.floor(x/2):x;clog(`El conjuro alcanza a ${KN[k]}: ${dm} de daño.`);if(k==='comp'){g.comp-=dm;if(g.comp<=0)clog('Tu lobo cae malherido y deja de luchar.')}else{g.cb.inv.hp-=dm;if(g.cb.inv.hp<=0){clog('La criatura convocada desaparece.');g.cb.inv=null}}}}

/* ---------- aliados ---------- */
/* Mueve al lobo o a la criatura convocada hacia tu objetivo. Devuelve el enemigo al que llega,
   con sus modificadores, o null si solo se acerca. moved: ya no puede dar todos sus ataques. */
function allyGo(k,spd){const cm=S.g.cmb,m=cm.map,p=cm.pos[k];if(!p)return null;const l=active().filter(e=>!e.st.sleep),pref=tgtE();l.sort((a,b)=>(b===pref)-(a===pref)||mdist(p,a.p)-mdist(p,b.p));
 const mod=(c,e)=>({flk:mine().some(q=>q!==k&&opposite(c,e.p,cm.pos[q])),cov:sight(m,c,e.p,[],true).cov});
 const out=(e,moved)=>{const o=mod(cm.pos[k],e);return{e,moved,b:o.flk?2:0,ac:o.cov?4:0,flk:o.flk}};
 for(const e of l){const R=reach(m,p,spd,occFor('p'));let b=mAdj(p,e.p)?{s:mod(p,e).cov?6:0,c:p,cost:0}:null;
  for(const c of around(m,e.p)){if(!R.can(...c)||!mAdj(c,e.p)||samePos(c,p))continue;const o=mod(c,e),s=(o.cov?6:0)-(o.flk?5:0)+(R.cost(...c)>1?1:0)+R.cost(...c)*.1;if(b&&b.cost===0&&R.cost(...c)>1)continue;if(!b||s<b.s)b={s,c,cost:R.cost(...c)}}
  if(b){cm.pos[k]=b.c.slice();return out(e,b.cost>1)}}
 if(!l.length)return null;const f=reach(m,l[0].p,Infinity),R=reach(m,p,spd*2,occFor('p')),c=R.cells().sort((a,b)=>f.cost(...a)-f.cost(...b))[0];if(c&&f.cost(...c)<f.cost(...p))cm.pos[k]=c;return null}
/* Lo convocado aparece junto a tu objetivo, flanqueándolo contigo si puede. */
function placeInv(){const cm=cmT();if(!cm)return;const m=cm.map,e=tgtE(),mx=cells('c'),oc=(x,y)=>occFor('p')(x,y)||occFor('e')(x,y);
 const c=e&&around(m,e.p).filter(c=>!oc(...c)&&mAdj(c,e.p)&&mdist(pPos(),c)<=mx&&los(pPos(),c)).sort((a,b)=>opposite(b,e.p,pPos())-opposite(a,e.p,pPos()))[0];cm.pos.inv=(c||freeNear(pPos(),e?e.p:pPos())).slice()}

/* ---------- turno de un enemigo ---------- */
function walkE(e,path){for(let i=1;i<path.length;i++){if(pCanAoo(path[i-1])&&!(path.length===2&&!T(S.g.cmb.map,...path[1]).slow)&&!(e.st.sleep)){clog(`${e.nm} se mueve por delante de ti y baja la guardia.`);pAoo(e);if(!(e.hp>0)||S.g.hp<=0)return false}
  e.p=path[i].slice()}return true}
function eHit(e,k,o={}){const x=eMod(e,k,o.r);if(o.ch)x.b+=2;let a=e;if(o.ch&&!o.at)o.at=tac(e).emb;if(o.at){const [,aj,dmg]=o.at;a={...e,atk:e.atk+aj,...(dmg?{dmg,cr:20,x:2}:{})}}if(o.r){const r=tac(e).r;a={...e,atk:r.atk,dmg:r.dmg,cr:r.cr,x:r.x,trip:0};e.am--}
 const how=[o.r&&`te apunta con ${r0(e)}`,x.flk&&'te flanquea (+2)',x.ac&&'tienes cobertura (+4 CA)'].filter(Boolean);if(k==='p'&&how.length&&!S.g.cb.invis)clog(`${e.nm}: ${how.join('; ')}.`);
 return eAttack(a,{tg:k,b:x.b,ac:x.ac,con:o.at&&o.at[0],src:e})}
const r0=e=>tac(e).r.n;
/* Va hacia t sin gastar más de max; prefiere no pasar por delante de ti si piensa. */
function eToward(e,t,max){const m=S.g.cmb.map,f=reach(m,t,Infinity),R=reach(m,e.p,max,occFor('e')),c=R.cells().sort((a,b)=>f.cost(...a)-f.cost(...b))[0];if(c&&f.cost(...c)<f.cost(...e.p)){const ok=walkE(e,R.path(...c));if(ok)clog(`${e.nm} avanza.`)}else clog(`${e.nm} busca un hueco para llegar hasta ti.`)}
function eTurn(e){const g=S.g,cm=g.cmb,m=cm.map,K=tac(e),hid=!!g.cb.invis,v=e.st.enm?(e.st.enm===2?Math.floor(K.v/2):0):e.st.lento?Math.floor(K.v/2):K.v;
 let ks=mine();if(hid)ks=ks.filter(k=>k!=='p');if(!ks.length){if(d(4)>1||!mAdj(e.p,pPos())){clog(`${e.nm} te busca, pero no te encuentra.`);return}eHit(e,'p');return}
 if(e.k==='morvan'&&cm.ms<2&&!hid&&morvanT(e,v))return;
 const P=k=>cm.pos[k],near=ks.filter(k=>eRch(e,P(k)));
 for(const k of ks)if(aliento(e,k))return;
 /* ya está junto a alguien: ataca, con un paso para flanquear si le conviene */
 if(near.length){const k=near.includes('p')&&(near.length===1||d(3)>1)?'p':near[near.length-1];
  if(!K.torpe&&v>1&&!(k==='p'&&noFlank())&&!flankE(e.p,P(k),e)){const R=reach(m,e.p,1,occFor('e')),c=R.cells().find(c=>!T(m,...c).slow&&mAdj(c,P(k))&&flankE(c,P(k),e));if(c){e.p=c;clog(`${e.nm} da un paso para flanquear a ${KN[k]}.`)}}
  eFull(e,k);return}
 const order=ks.slice().sort((a,b)=>mdist(e.p,P(a))-mdist(e.p,P(b))),shoot=order.find(k=>K.r&&e.am>0&&los(e.p,P(k)));
 if(K.lejos&&shoot){eHit(e,shoot,{r:1});return}
 const charge=()=>{if(v)for(const k of order){const c=chargeOf(e.p,P(k),v*(e.st.enm||e.st.lento?1:2),'e');if(c){clog(`${e.nm} carga contra ${KN[k]}.`);e.st.carga=1;if(walkE(e,c.path))eHit(e,k,{ch:1});return true}}return false};
 if(K.emb&&charge())return;/* el minotauro prefiere cargar */
 if(v&&!K.una)for(const k of order){/* moverse y atacar */
  const all=reach(m,e.p,v,occFor('e')),safe=K.torpe?all:reach(m,e.p,v,occFor('e'),(x,y)=>pCanAoo([x,y]));let b=null;
  for(const c of K.alc>1?all.cells():around(m,P(k))){if(!all.can(...c)||!canRch(e,c,P(k)))continue;const s=(safe.can(...c)?0:8)+(sight(m,c,P(k),[],true).cov?5:0)-(!K.torpe&&!(k==='p'&&noFlank())&&flankE(c,P(k),e)?6:0)+all.cost(...c)*.2;if(!b||s<b.s)b={s,c}}
  if(b){if(walkE(e,(safe.can(...b.c)?safe:all).path(...b.c))&&!aliento(e,k))(all.cost(...b.c)<=1?eFull:eHit)(e,k);return}}
 if(charge())return;
 if(shoot){eHit(e,shoot,{r:1});return}
 if(!v){const r=d(20),b=Math.max(0,+(/[+-]\d+$/.exec(e.dmg)||[0])[0]);if(r+b>=20){e.st.enm=2;clog(`${e.nm} se suelta de las plantas.`)}else clog(`${e.nm} forcejea con las plantas y no avanza.`);return}
 eToward(e,P(order[0]),v*(K.una?1:2))}
/* Morvan: Causar miedo (hasta 9 m) y Manos ardientes (cono de 4,5 m). Si lo tienes encima, da un
   paso atrás o lanza a la defensiva. Devuelve true si ha gastado el turno. */
function morvanT(e,v){const cm=S.g.cmb,m=cm.map,p=pPos(),rg=cm.ms===0?6:3,good=c=>mdist(c,p)<=rg&&los(c,p),onMe=c=>pCanAoo(c);
 if(!good(e.p)||onMe(e.p)){const R=reach(m,e.p,onMe(e.p)?1:v,occFor('e')),l=R.cells().filter(c=>good(c)&&!onMe(c)&&!(onMe(e.p)&&T(m,...c).slow)).sort((a,b)=>mdist(b,p)-mdist(a,p));
  if(l[0]){if(!walkE(e,R.path(...l[0])))return true;if(mdist(l[0],p)>1)clog('Morvan busca sitio para lanzar.')}
  else if(!good(e.p)){eToward(e,p,v);return true}}
 if(onMe(e.p)){const r=d(20),ok=r+6>=16;clog(`Morvan lanza a la defensiva: Concentración d20 (${r}) +6 = ${r+6} contra CD 16 → ${ok?'lo consigue':'pierde el conjuro'}.`);if(!ok){cm.ms++;return true}}
 return morvan(e)}

/* ---------- pantalla ---------- */
const ALLY_IN={comp:FOE_SVG.lobo};
function rMap(){const g=S.g,cm=g.cmb,m=cm.map,t=cm.t,p=pPos(),e=tgtE(),aim=cm.aim,sp=pSpd(),can=!t.mv&&sp&&!aim&&!g.over,R=can?pReach(cm.sur||t.ac?sp:sp*2):null,ac=aim?areaCells(aim.id,aim.c):[],sel=cm.sel;
 const opts=can&&sel?movOpts(...sel,R):[],who=(x,y)=>{const f=active().find(z=>z.p[0]===x&&z.p[1]===y);if(f)return f.nm;const k=mine().find(k=>samePos(cm.pos[k],[x,y]));return k?(k==='p'?'tú':KN[k]):''};
 let over='';if(opts[0]&&opts[0].path)over+=`<polyline points="${opts[0].path.map(c=>`${c[0]*CU+20},${c[1]*CU+20}`).join(' ')}" fill="none" stroke="#f6d365" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 9"/>`;
 if(sel)over+=`<rect x="${sel[0]*CU+2}" y="${sel[1]*CU+2}" width="36" height="36" rx="6" fill="none" stroke="#f6d365" stroke-width="3"/>`;
 if(aim&&AREA[aim.id].k==='radio')over+=`<circle cx="${aim.c[0]*CU+20}" cy="${aim.c[1]*CU+20}" r="6" fill="none" stroke="#fff" stroke-width="3"/>`;
 let tk=cm.en.filter(x=>x.hp>0&&!x.st.fled||caido(x)).sort((a,b)=>caido(b)-caido(a)).map(x=>{const n=/ (\d)$/.exec(x.nm);return tokSvg(x.p,{id:'e'+x.id,bg:'#efe2cd',ring:e&&e.id===x.id?'#ff5d6e':'#6b1a26',w:e&&e.id===x.id?4:2.5,in:`<svg x="5" y="4" width="30" height="30" viewBox="0 0 64 64">${FOE_SVG[x.k]}</svg>`,hp:x.hp/x.max,tag:n&&n[1],dim:x.st.sleep||caido(x),big:tac(x).alc>1})}).join('');
 for(const k of mine())if(k!=='p')tk+=tokSvg(cm.pos[k],{id:k,bg:'#20443f',ring:'#5ad1c0',in:k==='comp'?`<svg x="5" y="4" width="30" height="30" viewBox="0 0 64 64">${ALLY_IN.comp}</svg>`:PAW,hp:k==='comp'?g.comp/compMax():g.cb.inv.hp/SUM[g.cb.inv.k].hp,hpc:'#5ad1c0'});
 tk+=tokSvg(p,{id:'p',bg:'#173a38',ring:'#5ad1c0',w:4,in:ME_IN,hp:g.hp/maxHp(),hpc:'#5ad1c0'});
 const s=drawMap(m,{act:'cell',tokens:tk,over,cells:(x,y)=>{const w=who(x,y),o={lab:w?w[0].toUpperCase()+w.slice(1):''};
  if(aim){o.go=aimOk(aim.id,[x,y]);if(ac.some(c=>samePos(c,[x,y]))){o.fill='#d0414f80';o.line='#ff8a95'}return o}
  if(w){o.go=w!=='tú';return o}
  if(can&&R.all.can(x,y)){const c=R.all.cost(x,y);o.go=1;if(c<=sp){o.fill='#5ad1c052';o.line='#7fe6d766'}else o.fill='#5ad1c017'}
  return o}});
 const th=threats(),nt=[];
 if(aim){const h=aimHits(aim.id,aim.c),ok=aimOk(aim.id,aim.c),al=[...h.en.map(x=>x.nm),...h.me.map(k=>k==='p'?'a ti':KN[k])];
  return s+`<div class="mpan"><p><b>${SP[aim.id].n}</b>: toca el mapa para apuntar. ${ok?al.length?`Alcanza a ${esc(al.join(', '))}.`:'Ahí no alcanza a nadie.':'Ahí no llega o no lo ves.'}</p><div class="acts"><button class="act t" data-a="aimgo" ${ok&&h.en.length?'':'disabled'}>Lanzar${h.me.length?`<small>¡Cuidado! También alcanza a ${h.me.map(k=>KN[k]).join(' y ')}</small>`:''}</button><button class="act s" data-a="aimx">Cancelar</button></div></div>`+legend(m)}
 if(opts.length)return s+`<div class="mpan"><div class="acts">${opts.map(o=>`<button class="act ${o.pr?'':'t'}" data-a="mvgo" data-v="${o.k}">${o.l}<small>${esc(o.s)}</small></button>`).join('')}</div></div>`+legend(m);
 if(cm.sur)nt.push('En la ronda sorpresa solo tienes una acción: atacar, cargar o moverte.');
 else if(can)nt.push(t.ac?'Ya has actuado. Todavía puedes moverte.':`Toca una casilla iluminada para moverte (${mts(sp)}; las más tenues gastan todo el turno).`);else if(t.mv&&!t.ac)nt.push('Ya te has movido. Te queda la acción.');
 if(th.length&&!t.ac)nt.push(`${th.map(x=>x.nm).join(' y ')} te ${th.length>1?'amenazan':'amenaza'}: disparar, beber una poción o alejarte provoca un ataque.`);
 return s+`<div class="mpan"><p>${esc(nt.join(' '))}</p></div>`+legend(m)}
const compMax=()=>(compSt(S.c)||compSt({cls:'drui'})).hp;
/* Toque en una casilla durante el combate. */
function cellTap(v){const cm=S.g.cmb,c=v.split(',').map(Number);if(cm.aim){cm.aim.c=c;render();return}
 const f=active().find(e=>samePos(e.p,c));if(f){cm.tgt=f.id;cm.sel=null;render();return}
 if(samePos(cm.sel,c)){const o=movOpts(...c);if(o[0]){doMove(o[0].k);return}}
 cm.sel=movOpts(...c).length?c:null;render()}
/* Texto del botón de ataque según la distancia. */
function melTxt(e){const p=melPlan(e);return p.k==='ir'?{p,pre:'Acercarte y atacar',w:p.pr?' · provoca al moverte':''}:p.k==='carga'?{p,pre:'Cargar',w:' · +2 ataque, −2 CA'}:p.k==='avanza'?{p,pre:'Avanzar hacia '+e.nm,adv:1}:p.k==='no'?{p,pre:'Atacar',dis:p.w}:{p,pre:'Atacar',w:flankP(pPos(),e)?' · flanqueo +2':''}}
