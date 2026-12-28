/* El Arcón de Zenobia, la tienda de Valdehondo, la pantalla de mochila y equipo, y el botín.
   Los objetos y sus reglas están en objetos.js. */

/* ---------- botín ---------- */
/* Monedas de los humanoides vencidos: 2d6 × PX/10. Con las recompensas y el hallazgo final, un personaje
   reúne más o menos el oro que el SRD da por supuesto a su nivel (900 po a nivel 2, 9000 a nivel 5). */
function loot(en){const g=S.g;let po=0;for(const e of en)if(e.hum&&!e.und&&!e.st.fled)po+=Math.round((d(6)+d(6))*e.xp/10);
 if(!po)return'';g.gold+=po;glog(`Botín: ${po} po.`);return` Botín: <b>${po} po</b>.`}
/* Valor máximo de los objetos que se encuentran, por nivel. */
const FINDMAX=[0,350,800,1500,2500,4200];
/* Objetos que el personaje puede encontrar: los que le sirven y no tiene ya. */
function lootList(c){const mx=FINDMAX[Math.min(LV(c),5)],E=eqOf(c),has=Object.values(E);
 const l=[...POCS.map(k=>'p:'+k),...[1,2,3].flatMap(lv=>shopScrolls(c).filter(k=>spLv(k,c.cls)===lv)).map(k=>'s:'+k),...VARS.map(k=>'v:'+k),...Object.keys(OBJ)];
 for(const h of ['m','r','arm','sh']){const x=itemOf(E[h]);if(x&&x.b!=='sinArmas')for(const q of ['*','+1','+2'])if(+(q[1]||0)>x.e||q==='*'&&!x.gc)l.push(x.b+q)}
 return l.filter(id=>{const x=itemOf(id);return x.po>=50&&x.po<=mx&&!noUse(c,id)&&!has.includes(id)&&!(bagN(c,id)&&!USE_K.includes(x.k))})}
/* Hallazgo al terminar la aventura del molino: con preferencia por lo más valioso de su nivel. */
function findItem(){const c=S.c,l=lootList(c);if(!l.length)return'';const mx=FINDMAX[Math.min(LV(c),5)],top=l.filter(id=>itemOf(id).po>=mx*.3),id=pick(top.length?top:l);bagAdd(c,id,LOT(id));glog(`Encuentras: ${low(itemOf(id).n)}.`);return id}

/* ---------- tienda ---------- */
const SHOP={tab:'arma',all:false};
const STABS=[['arma','Armas'],['arm','Armaduras'],['uso','Pociones y magia'],['obj','Objetos'],['vende','Vender']];
/* Pergaminos: conjuros de nivel 1 a 3 de tu clase que se notan en el juego (sin convocaciones). */
const shopScrolls=c=>Object.keys(SP).filter(k=>spLv(k,c.cls)>0&&!k.startsWith('conv')&&k!=='colmillo'&&onList(c,k));
N.tienda={t:'El Arcón de Zenobia',p:()=>['Zenobia Tuerca, una gnoma de pelo blanco que recorrió medio mundo con una mochila más grande que ella, guarda tras el mostrador lo que otros aventureros ya no necesitan.'],o:()=>[goO('Salir de la tienda',S.g.back||'intro')]};
const shopO=()=>opt('Pasar por la tienda de Zenobia',()=>goShop(),S.g.gold+' po en la bolsa');
const shopBtn=()=>`<button class="choice" data-a="shop"><span>Pasar por la tienda de Zenobia</span><span class="ck">${S.g.gold} po en la bolsa</span></button>`;
/* Se entra desde la posada, el final de la aventura o una aventura libre sin empezar o terminada. */
const shopOk=()=>{const g=S.g,L=g.lib;return!g.cmb&&!g.over&&(['intro','final'].includes(g.node)||g.node==='libre'&&L&&(!L.n||L.fin)&&!dmBusy)};
function goShop(){const g=S.g;if(!shopOk())return;g.back=g.node;go('tienda')}

const price=id=>id==='pocion'?50:itemOf(id).po;
/* Se vende a la mitad (SRD). Las varitas, según las cargas que queden. */
const sellPo=id=>{if(id==='pocion')return 25;const x=itemOf(id);return Math.floor((x.k==='var'?x.po/VLOT*bagN(S.c,id):x.po)/2)};
const inShop=()=>S.g.node==='tienda'&&!S.inv;
function buy(id){const g=S.g,x=id==='pocion'?{n:'Poción de curar heridas leves'}:itemOf(id);if(!inShop()||!x||g.gold<price(id))return;
 if(id!=='pocion'&&!stock(S.c,true).includes(id))return;
 g.gold-=price(id);if(id==='pocion')g.pots++;else bagAdd(S.c,id,LOT(id));glog(`Compras: ${low(x.n)} (${price(id)} po).`);toast(`${x.n}: ${x.h?'en tu mochila':'comprado'}`)}
function sell(id){const g=S.g,x=id==='pocion'?{n:'Poción de curar heridas leves',k:''}:itemOf(id);if(!inShop()||!x||!(id==='pocion'?g.pots:bagN(S.c,id)))return;
 const po=sellPo(id);if(id==='pocion')g.pots--;else bagAdd(S.c,id,x.k==='var'?-bagN(S.c,id):-1);g.gold+=po;clampHp();glog(`Vendes: ${low(x.n)} (${po} po).`);toast(`+${po} po`)}
/* Todo lo que hay a la venta. all: también lo que tu clase no puede usar. */
function stock(c,all){const l=[];for(const b in APO)for(const q in QUAL)if(APO[b].po||q)l.push(b+q);
 for(const T of [ARMOR,SHIELD])for(const b in T)for(const q in QUAL)l.push(b+q);
 l.push(...POCS.map(k=>'p:'+k),...shopScrolls(c).map(k=>'s:'+k),...VARS.map(k=>'v:'+k),...Object.keys(OBJ));
 return all?l:l.filter(id=>!noUse(c,id))}

/* Cambio de la hoja si te pones un objeto. */
const dn=(a,b,f=x=>x)=>a===b?`${f(b)}`:`${f(a)} → ${f(b)}`;
const dmgT=w=>w.die+(w.st?sg(w.st):'');
function eqDiff(c,id){const x=itemOf(id),A=calc(c),B=calc(withItem(c,id)),l=[];
 if(x.k==='arma')return`${sg(B.ma)} · ${dmgT(B.mw)}`+(B.ac<A.ac?` · CA ${dn(A.ac,B.ac)}`:'');
 if(x.k==='dist')return`${sg(B.ra)} · ${dmgT(B.rw)}`;
 if(A.ac!==B.ac)l.push(`CA ${dn(A.ac,B.ac)}`);if(A.hpMax!==B.hpMax)l.push(`PG ${dn(A.hpMax,B.hpMax)}`);
 if(A.ma!==B.ma)l.push(`ataque ${dn(A.ma,B.ma,sg)}`);if(A.rw&&A.ra!==B.ra)l.push(`a distancia ${dn(A.ra,B.ra,sg)}`);
 if(x.k==='obj'){if(A.fo!==B.fo)l.push(`Fort ${dn(A.fo,B.fo,sg)}`);if(A.re!==B.re)l.push(`Ref ${dn(A.re,B.re,sg)}`);if(A.vo!==B.vo)l.push(`Vol ${dn(A.vo,B.vo,sg)}`)}
 const v0=speedOf(c),v1=speedOf(withItem(c,id)),m=v=>String(v).replace('.',',');if(v0!==v1)l.push(`velocidad ${m(v0)} → ${m(v1)} m`);
 return l.join(' · ')||'sin cambios en tu hoja'}
const WT={c:'cortante',p:'perforante',b:'contundente'};
const wTxt=(w,c)=>`${RACES[c.race].size==='P'?w.ds:w.d} · ${w.cr<20?w.cr+'–20/':''}×${w.x} · ${WT[w.t]}${w.r?'':w.h===2?' · a dos manos':''}`;
const aTxt=x=>x.k==='esc'?`+${x.a.ca} de escudo a la CA${x.a.acp?` · penalizador ${x.a.acp}`:''}`:`+${x.a.ca} a la CA · Destreza máx. +${x.a.md} · penalizador ${x.a.acp} · ${{l:'ligera',i:'intermedia',p:'pesada'}[x.a.t]}`;
const poT=n=>`${n>=1000?String(n).replace(/(\d)(\d{3})$/,'$1\u00a0$2'):n}\u00a0po`;
/* Botón de compra o, si ya lo tienes en la mochila, de equipar. */
function buyBtn(c,id,lab,sub){const x=itemOf(id),g=S.g,no=noUse(c,id),worn=x.h&&Object.values(eqOf(c)).includes(id);
 if(worn&&x.h!=='ani')return`<button class="act s" disabled>${lab}<small>Lo llevas puesto</small></button>`;
 if(x.h&&bagN(c,id)){const w=noEq(c,id);return`<button class="act t" data-a="beq" data-v="${id}" ${w?'disabled':''}>${lab}: equipar<small>${w||sub}</small></button>`}
 return`<button class="act" data-a="buy" data-v="${id}" ${g.gold<x.po?'disabled':''}>${lab} · ${poT(x.po)}<small>${no||sub}</small></button>`}
const shCard=(n,s,b)=>`<div class="shi"><b>${n}</b><small>${s}</small><div class="acts">${b}</div></div>`;
function rShop(){const g=S.g,c=S.c,C=calc(c,g),t=SHOP.tab,E=eqOf(c),ok=b=>SHOP.all||!noUse(c,b),cur=h=>itemOf(E[h]);let h='';
 const fam=(b,s)=>shCard(itemOf(b).n,s,Object.entries(QUAL).filter(([q])=>q||itemOf(b).po).map(([q,Q])=>buyBtn(c,b+q,Q.l,noUse(c,b)||eqDiff(c,b+q))).join(''));
 if(t==='arma'){h+=`<p class="mnote">Ahora: ${esc(C.mw.n)} ${sg(C.ma)} · ${dmgT(C.mw)}${C.rw?`; ${esc(C.rw.n)} ${sg(C.ra)} · ${dmgT(C.rw)}`:''}. Cada botón dice cómo atacarías tú con esa arma.</p>`;
  for(const [r,l] of [[0,'Cuerpo a cuerpo'],[1,'A distancia']]){const bs=Object.keys(APO).filter(b=>!!ARMS[b].r===!!r&&ok(b));if(bs.length)h+=`<h3>${l}</h3>`+bs.map(b=>fam(b,wTxt(ARMS[b],c))).join('')}}
 if(t==='arm'){h+=`<p class="mnote">Ahora: ${esc((cur('arm')||{n:'Sin armadura'}).n)}${cur('sh')?' y '+esc(low(cur('sh').n)):''}, CA ${calc(c).ac}. Los druidas no llevan metal y las armaduras intermedias y pesadas te frenan.</p>`;let any=0;
  for(const [T,l] of [[ARMOR,'Armaduras'],[SHIELD,'Escudos']]){const bs=Object.keys(T).filter(ok);if(bs.length){any=1;h+=`<h3>${l}</h3>`+bs.map(b=>fam(b,aTxt(itemOf(b)))).join('')}}
  if(!any)h+='<p>Tu clase no lleva armadura ni escudo. Mira los brazales y los anillos en «Objetos».</p>'}
 if(t==='uso'){const one=(id,s)=>{const x=itemOf(id),n=bagN(c,id);return shCard(x.n,(n?`<i>${x.k==='var'?`Te quedan ${n} cargas`:`Tienes ${n}`}</i> · `:'')+s,buyBtn(c,id,x.k==='var'?VLOT+' cargas':'Comprar',x.k==='var'?`${itemOf(id).po/VLOT} po por carga`:`Nivel de lanzador ${x.cl}`))};
  h+='<p class="mnote">Se usan con «Usar un objeto» en combate. Beber una poción o leer un pergamino junto a un enemigo provoca un ataque; una varita, no.</p><h3>Pociones</h3>'
   +shCard('Poción de curar heridas leves',`<i>Tienes ${g.pots}</i> · Cura 1d8+1 PG.`,`<button class="act" data-a="buy" data-v="pocion" ${g.gold<50?'disabled':''}>Comprar · 50 po<small>Nivel de lanzador 1</small></button>`)
   +POCS.map(k=>one('p:'+k,SP[k].t)).join('');
  const vs=VARS.map(k=>'v:'+k).filter(ok),ps=shopScrolls(c).map(k=>'s:'+k).filter(ok);
  if(vs.length)h+='<h3>Varitas usadas</h3>'+vs.map(id=>one(id,itemOf(id).t)).join('');
  if(ps.length)h+='<h3>Pergaminos</h3><p class="mnote">De un solo uso y sin gastar tus espacios. Si son de un nivel superior al tuyo, pueden fallar.</p>'+ps.sort((a,b)=>itemOf(a).lv-itemOf(b).lv).map(id=>one(id,`Nivel ${itemOf(id).lv} · ${itemOf(id).t}`)).join('')}
 if(t==='obj'){const ids=Object.keys(OBJ).filter(ok).sort((a,b)=>OBJ[a].po-OBJ[b].po);const card=id=>{const x=itemOf(id),n=bagN(c,id);if(x.h)return shCard(x.n,`${SLOTS.find(s=>s[0]===x.h)[1]} · ${x.t}`,buyBtn(c,id,n?x.n:'Comprar',eqDiff(c,id)));
   return shCard(x.n,x.t,n?'<button class="act s" disabled>Ya lo tienes<small>Funciona con llevarlo en la mochila</small></button>':buyBtn(c,id,'Comprar','Funciona con llevarlo en la mochila'))};
  h+=ids.map(card).join('')}
 if(t==='vende'){const ids=Object.keys(c.bag||{}).filter(id=>itemOf(id));h+='<p class="mnote">Zenobia paga la mitad del precio. Lo que llevas puesto no sale aquí: quítatelo antes en «Mochila».</p>';
  if(g.pots>0)h+=shCard('Poción de curar heridas leves',`Tienes ${g.pots}`,`<button class="act" data-a="sell" data-v="pocion">Vender una · ${poT(25)}</button>`);
  h+=ids.map(id=>{const x=itemOf(id),n=bagN(c,id);return shCard(x.n,x.k==='var'?`${n} cargas`:n>1?`Tienes ${n}`:'',`<button class="act" data-a="sell" data-v="${id}">Vender${n>1&&x.k!=='var'?' una unidad':''} · ${poT(sellPo(id))}</button>`)}).join('');
  if(!ids.length&&!g.pots)h+='<p>No llevas nada que vender en la mochila.</p>'}
 return`<section class="scene shop"><h2>${N.tienda.t}</h2><p>${N.tienda.p()[0]}</p>
 <div class="shbar"><b>${poT(g.gold)}</b><button data-a="bag">Mochila</button><button data-a="shopx">Salir</button></div>
 <div class="shtabs" role="group" aria-label="Secciones de la tienda">${STABS.map(([k,l])=>`<button data-a="stab" data-v="${k}" aria-pressed="${t===k}">${l}</button>`).join('')}</div>
 ${t==='vende'?'':`<label class="pa"><input type="checkbox" data-a="sall" id="sall" ${SHOP.all?'checked':''}> Ver también lo que tu clase no puede usar</label>`}
 ${h}<div class="choices"><button class="choice" data-a="shopx"><span>Salir de la tienda</span><span class="ck">→</span></button></div></section>`}

/* ---------- mochila y equipo ---------- */
function clampHp(){const g=S.g,m=maxHp();if(g.hp>m)g.hp=m}
/* Ponerse (beq, id) o quitarse (bun, hueco) algo. */
function gearMove(a,v){const g=S.g,c=S.c;if(g.cmb||g.over)return;
 if(a==='beq'){if(!(bagN(c,v)>0)||noEq(c,v))return;equip(c,v);glog(`Te equipas: ${low(itemOf(v).n)}.`)}
 else{const id=eqOf(c)[v],x=itemOf(id);if(!x||v==='m'&&c.cls!=='monk')return;unequip(c,v);glog(`Guardas: ${low(x.n)}.`)}
 clampHp();if(g.ck)g.ck.gear=gearOf(c)}
function rBag(){const c=S.c,g=S.g,E=eqOf(c),C=calc(c,g),ids=Object.keys(c.bag||{}).filter(id=>itemOf(id)),A=k=>ids.filter(id=>k.includes(itemOf(id).k));
 const row=(l,n,s,b)=>`<div class="shr"><div>${l?`<small>${l}</small>`:''}<b>${n}</b>${s?`<span>${s}</span>`:''}</div>${b||''}</div>`;
 const worn=SLOTS.filter(([h])=>E[h]||['m','r','arm','sh'].includes(h)).map(([h,l])=>{const x=itemOf(E[h]);if(!x)return row(l,'—','');
  const s=h==='m'?`${sg(C.ma)} · ${dmgT(C.mw)}`:h==='r'?`${sg(C.ra)} · ${dmgT(C.rw)}`:x.a?aTxt(x)+(x.e?` · mágico +${x.e}`:''):x.t;
  return row(l,x.n,s,x.b==='sinArmas'||h==='m'&&c.cls!=='monk'?'':`<button data-a="bun" data-v="${h}">Quitar</button>`)}).join('');
 const eqs=A(['arma','dist','arm','esc','obj']).map(id=>{const x=itemOf(id),w=noEq(c,id);return row(SLOTS.find(s=>s[0]===x.h)[1],x.n+(bagN(c,id)>1?` (${bagN(c,id)})`:''),w||(x.t?x.t+' ':'')+eqDiff(c,id),w?'':`<button data-a="beq" data-v="${id}">Equipar</button>`)}).join('');
 const uses=(g.pots?row('Poción',`Curar heridas leves (${g.pots})`,'Cura 1d8+1 PG.',g.hp<C.hpMax?'<button data-a="xpot">Beber</button>':''):'')+A(USE_K).map(id=>{const x=itemOf(id),w=noUse(c,id),out=!w&&OUTSP.includes(x.sp)&&outOk(id,x.sp);return row({poc:'Poción',per:'Pergamino',var:'Varita'}[x.k],x.n+` (${x.k==='var'?bagN(c,id)+' cargas':bagN(c,id)})`,w||x.t,out?`<button data-a="xuse" data-v="${id}">Usar</button>`:'')}).join('');
 const util=A(['util']).map(id=>row('',itemOf(id).n,itemOf(id).t,itemOf(id).perla&&pearlOk(itemOf(id).perla)?`<button data-a="xperla" data-v="${itemOf(id).perla}">Usar</button>`:'')).join('');
 return`<section class="scene shop"><h2>Mochila y equipo</h2><div class="shbar"><b>${poT(g.gold)}</b><span>CA ${C.ac} · PG ${g.hp}/${C.hpMax}</span><button data-a="bagx">Cerrar</button></div>
 <h3>Llevas puesto</h3>${worn}<h3>Para equipar</h3>${eqs||'<p class="mnote">Nada por ahora. Compra en la tienda de Zenobia, en Valdehondo, o busca tesoros en tus aventuras.</p>'}
 <h3>Pociones, pergaminos y varitas</h3>${uses||'<p class="mnote">No te queda ninguna.</p>'}${util?`<h3>Útiles</h3>${util}`:''}
 <p class="mnote">El equipo se cambia fuera del combate. Todo pasa contigo de una aventura a otra.</p>
 <div class="choices"><button class="choice" data-a="bagx"><span>Volver</span><span class="ck">→</span></button></div></section>`}
