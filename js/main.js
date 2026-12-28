/* Estado global, pantalla de juego, render, eventos y arranque.
   Se carga el último: todos los demás archivos ya están definidos. */
const app=document.getElementById('app');

const K_STORE='cripta35-v1';

let S={screen:'create',step:0,c:newChar(),g:null};

function rScene(){const g=S.g,n=N[g.node],c=S.c;
 if(S.lu)return rLevel();
 if(g.over){return`<section class="scene"><h2>${g.over.dead?'Fin del camino':'Caes inconsciente'}</h2><p>${g.node==='libre'?(g.over.dead?'La oscuridad se cierra sobre ti para siempre. Tu historia termina aquí.':`Caes al suelo con ${g.hp} PG y todo se vuelve negro.`):g.over.dead?'La oscuridad de la colina se cierra sobre ti para siempre. Tu historia termina aquí.':`Caes sobre la piedra fría con ${g.hp} PG. Lo último que oyes es una risa aguda y el chisporroteo de una vela verde.`}</p>
 ${g.cmb?`<ol class="clog">${g.cmb.lg.slice(-6).map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`:''}
 <div class="choices"><button class="choice" data-a="retry"><span>Volver a intentarlo desde el comienzo de esta escena</span></button><button class="choice" data-a="newc"><span>Crear otro personaje</span></button></div></section>`}
 if(g.cmb)return rCombat();
 if(S.inv)return rBag();
 if(g.node==='tienda')return rShop();
 if(g.node==='libre')return rLibre();
 const ps=n.p();let h=`<section class="scene"><h2>${n.t}</h2>${ps.map(p=>`<p>${p}</p>`).join('')}`;
 if(g.res){h+=`<div class="result ${g.res.ok?'ok':''}">${g.res.line?`<small>${esc(g.res.line)}</small>`:''}<p>${g.res.txt}</p></div><div class="choices"><button class="choice" data-a="cont"><span>Continuar</span><span class="ck">→</span></button></div>`}
 else{const dn=g.dm&&g.dm.node===g.node&&g.dm.next;if(!dn){const os=n.o();h+=`<div class="choices">${os.map((o,i)=>`<button class="choice" data-a="opt" data-v="${i}" ${o.dis?'disabled':''}><span>${o.l}</span>${o.sub||o.dis?`<span class="ck">${esc(o.dis||o.sub)}</span>`:''}</button>`).join('')}</div>`;
  h+=rXrow()}h+=rDM()}
 return h+'</section>'}
/* Pociones y conjuros de curación fuera de combate. */
function rXrow(){const g=S.g,c=S.c,C=calc(c,g),xs=[];if(g.pots>0&&g.hp<C.hpMax)xs.push(`<button data-a="xpot">Beber poción (${g.pots})</button>`);
 if(!S.lu&&needSpells(c))xs.push(`<button data-a="lspells">Elegir conjuros nuevos (${needSpells(c)})</button>`);
 for(const id of ['curarMen','curarLev','curarMod','curarGrav','armMago','vest','vidaFalsa'])if(knownSpells(c).includes(id)&&canCast(id)&&(id==='armMago'?!g.mage:id==='vest'?!g.vest:id==='vidaFalsa'?!(g.thp>0):g.hp<C.hpMax))xs.push(`<button data-a="xcast" data-v="${id}">Lanzar ${SP[id].n}</button>`);
 if(g.uses.loh>0&&g.hp<C.hpMax)xs.push(`<button data-a="xloh">Imposición de manos (${g.uses.loh} PG)</button>`);
 xs.push(...outBtns(),'<button data-a="bag">Mochila y equipo</button>');
 return xs.length?`<div class="xrow">${xs.join('')}</div>`:''}

function dieSvg(n){const col=n===20?'#127a6f':n===1?'#3a1016':'#9e1e2c';return`<svg viewBox="0 0 100 100" class="d20${spinNow?' spin':''}" data-k="${S.g.spin||0}" role="img" aria-label="Último d20: ${n??'sin tirar'}"><polygon points="50,4 92,28 92,72 50,96 8,72 8,28" fill="${col}"/><g stroke="#ffffff40" stroke-width="2" fill="none"><polygon points="50,22 76,66 24,66"/><path d="M50 4V22M92 28L76 66M8 28L24 66M50 96L24 66M50 96L76 66M8 72L24 66M92 72L76 66M8 28L50 22M92 28L50 22"/></g><text x="50" y="58" text-anchor="middle" font-size="24" font-weight="700" fill="#fff" font-family="Cinzel,serif">${n??'d20'}</text></svg>`}
function rPlay(){const g=S.g,c=S.c;return`<div class="play"><div>${rScene()}</div><aside>
 <div class="card"><div class="tray">${dieSvg(g.last)}<p>${esc(g.lastTxt||'Tus tiradas de d20 aparecerán aquí.')}</p></div><div class="dmode" role="group" aria-label="Animación de los dados"><span>Dados</span>${[['mano','Lanzar'],['3d','3D'],['simple','Simple'],['off','Apagado']].map(([k,l])=>`<button data-a="dice" data-v="${k}" aria-pressed="${DMODE===k}">${l}</button>`).join('')}<button data-a="dtest" aria-label="Tirada de prueba">Probar</button></div></div>
 <div class="card sheet" style="margin-top:12px">${S.lu&&!S.lu.solo?'<p class="note" style="color:var(--ac)">Vista previa de nivel '+LV(S.lu.c)+'</p>':''}${sheetHTML(S.lu?S.lu.c:c,g)}<div class="row" style="margin-top:12px">${canLevel()?`<button class="btn" data-a="lvup">Subir a nivel ${LV(c)+1}</button>`:''}${!g.cmb&&!g.over&&!S.lu&&needSpells(c)?'<button class="btn" data-a="lspells">Elegir conjuros nuevos</button>':''}${!g.cmb&&!g.over&&!S.lu&&!S.inv?'<button class="btn sec" data-a="bag">Mochila y equipo</button>':''}<button class="btn sec" data-a="copy">Copiar hoja</button></div></div>
 ${rDiary()}
 <details class="card" style="margin-top:12px"><summary>Registro de tiradas</summary><ol class="glog">${g.log.slice(-60).map(t=>`<li>${esc(t)}</li>`).join('')}</ol></details>
 <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sec" data-a="reset">${S.confirm?'¿Seguro? Toca otra vez':'Abandonar y crear otro personaje'}</button></div>
 <p class="note" style="margin-top:10px">Reglas del SRD 3.5 simplificadas: un solo personaje de nivel ${LV(c)}. Modo ${c.hero!==false?`heroico${g.sw?' · segundo aliento disponible':' · segundo aliento usado'}`:'estricto'}.</p></aside></div>`}

function toast(t){if(PROBING)return;const el=document.createElement('div');el.className='toast';el.textContent=t;document.body.appendChild(el);setTimeout(()=>el.remove(),1800)}

/* ---------- render y eventos ---------- */
let lastView='',PROBING=false,THROWING=false;
function render(top){if(PROBING)return;const key=S.screen+'|'+S.step+'|'+(S.g?S.g.node+(S.g.cmb?'c':'')+(S.g.over?'o':'')+(S.lu?'L':'')+(S.inv?'M':''):'');
 const fa=document.activeElement,fk=fa&&fa.dataset&&fa.dataset.a?fa.dataset.a+'|'+(fa.dataset.v||''):null;
 document.body.classList.toggle('playing',S.screen==='play');
 const pr=pendingDice;pendingDice=[];const use3d=pr.length&&S.screen==='play'&&DMODE==='3d'&&D3.ready();spinNow=!use3d&&(DMODE==='simple'||DMODE==='mano'&&!D3.ready())&&pr.some(x=>x.n===20);
 if(S.screen==='play'&&(DMODE==='3d'||DMODE==='mano'))D3.prep().catch(d3fail);
 app.innerHTML=S.screen==='create'?rCreate():rPlay();
 if(use3d)D3.roll(pr);mapFx(app);const cl=app.querySelector('.clog.cm');if(cl)cl.scrollTop=cl.scrollHeight;
 const cur=app.querySelector('.st[aria-current=step]');if(cur)cur.parentElement.scrollLeft=cur.offsetLeft-cur.parentElement.offsetLeft-24;
 if(fk&&!top){const [a,v]=fk.split('|');const el=app.querySelector(`[data-a="${a}"]${v?`[data-v="${v}"]`:''}`);if(el&&!el.disabled)el.focus({preventScroll:true})}
 if(top||key!==lastView){if(lastView)app.scrollIntoView({block:'start',behavior:'smooth'})}
 lastView=key;try{localStorage.setItem(K_STORE,JSON.stringify(S))}catch(e){}}

app.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b||b.disabled||THROWING)return;const a=b.dataset.a,v=b.dataset.v;
 if(DMODE==='mano'&&S.screen==='play'&&D3.ready()&&!NOTHROW.includes(a)){throwAct(a,v,[...b.childNodes].map(n=>n.nodeType===3?n.textContent:n.matches('small,.ck')?'':n.textContent).join('').trim()).catch(e=>{THROWING=false;RNG.on=false;console.error(e)});return}
 act(a,v)});

/* Minijuego de dados: ensaya la acción sin mostrar nada para saber qué dados
   tira el jugador (los que pasan por setDie o pdice), le pide que los lance,
   fija esos valores y repite hasta que no falte ninguno; luego hace la acción
   de verdad con los mismos números. Los dados de los enemigos no se lanzan. */
/* Acciones que no se ensayan: no tiran dados del jugador o llaman al DM con IA. */
const NOTHROW=['dice','copy','dmsend','libop','libstart','libtema','libnew','libquit','xcell','xpoi','xdo','bag','bagx','beq','bun','shop','shopx','stab','sall','buy','sell','xperla'];
async function throwAct(a,v,what){
 const snap=JSON.stringify(S),thrown=new Set(),got=[];let fix=[];
 const dv=(k,r)=>k==='dp'?r%10*10:k==='du'?r%10:r;
 const probe=()=>{S=JSON.parse(snap);Object.assign(RNG,{on:true,i:0,fix,seq:[],calls:[],pl:[]});PROBING=true;
  try{act(a,v)}finally{PROBING=false;RNG.on=false;pendingDice=[]}
  const used=new Set(),pl=[];
  for(const p of RNG.pl){const cs=RNG.calls.filter(c=>!used.has(c.k)&&c.n===p.n&&dv(p.k,c.r)===p.v);if(!cs.length)continue;
   const th=cs.filter(c=>thrown.has(c.k)),c=th.length?th[0]:cs.length===1?cs[0]:null;if(!c)return null;used.add(c.k);pl.push({...c,kind:p.k})}
  return{seq:RNG.seq.slice(),pl:pl.sort((x,y)=>x.k-y.k)}};
 const name=g=>{const ct={};g.forEach(c=>{const k=c.kind==='dp'||c.kind==='du'?'d%':'d'+c.n;ct[k]=(ct[k]||0)+1});
  return Object.entries(ct).map(([k,n])=>k==='d%'?'d%':(n>1?n:'')+k).filter((x,i,A)=>A.indexOf(x)===i).join(' + ')};
 THROWING=true;
 try{for(let round=0;round<12;round++){
  let r=null;for(let t=0;t<30&&!r;t++)r=probe();if(!r)break;
  const nx=r.pl.filter(c=>!thrown.has(c.k));if(!nx.length){fix=r.seq;break}
  const grp=[nx[0]];/* un d20 decide lo que viene después: se lanza solo o cierra el grupo */
  for(const c of nx.slice(1)){const l=grp[grp.length-1];if(grp.length<8&&l.n!==20&&c.k===l.k+1)grp.push(c);else break}
  S=JSON.parse(snap);
  const vals=await D3.throwLive(grp.map(c=>({n:c.n,k:c.kind})),`${got.length?'Ahora l':'L'}anza ${name(grp)}`,(what?what+(got.length?' · ':''):'')+got.join(' · '));
  if(!vals)break;
  fix=r.seq.slice(0,grp[grp.length-1].k+1);grp.forEach((c,i)=>{fix[c.k]=(vals[i]-.5)/c.n;thrown.add(c.k)});
  got.push(name(grp)+': '+grp.map((c,i)=>dv(c.kind,vals[i])).join(', '))}}
 finally{S=JSON.parse(snap);Object.assign(RNG,{on:true,i:0,fix,seq:[],calls:[],pl:[]});THROWING=false}
 try{act(a,v)}finally{RNG.on=false}}

function act(a,v){const c=S.c;
 if(a!=='reset')S.confirm=false;
 if(a==='dice'){DMODE=v;try{localStorage.setItem(DK,v)}catch(e){}render();return}
 if(a==='dtest'&&S.g){testRoll();render();return}
 if(S.screen==='create'){switch(a){
  case 'step':S.step=+v;break;case 'prev':S.step=Math.max(0,S.step-1);break;case 'next':if(!stepErr(S.step))S.step++;break;
  case 'rname':c.name=pick(NAMES[c.race]);break;
  case 'race':c.race=v;c.ranks={};c.feats=c.feats.slice(0,featCount(c));break;
  case 'cls':if(c.cls!==v){c.cls=v;c.ranks={};c.feats=[];c.spells=[];c.domain='';c.fav='';c.fam='';if(!CL[v].al.includes(c.al))c.al=CL[v].al[0];if(c.method==='pb'&&!c.pbT)defaultBase(c)}break;
  case 'method':c.method=v;break;
  case 'pb-':c.base[v]--;c.pbT=1;break;case 'pb+':c.base[v]++;c.pbT=1;break;
  case 'roll':c.rolls=Array.from({length:6},()=>{const r=[d(6),d(6),d(6),d(6)].sort((x,y)=>y-x);return{t:r[0]+r[1]+r[2],ds:r}});c.assign={};const ord=[...c.rolls.keys()].sort((x,y)=>c.rolls[y].t-c.rolls[x].t);CL[c.cls].ord.forEach((k,i)=>c.assign[k]=ord[i]);break;
  case 'sk+':c.ranks[v]=(c.ranks[v]||0)+(CL[c.cls].sk.includes(v)?1:2);if(c.ranks[v]>4)c.ranks[v]=4;if(calc(c).spent>calc(c).sp)c.ranks[v]-=(CL[c.cls].sk.includes(v)?1:2);break;
  case 'sk-':c.ranks[v]=Math.max(0,(c.ranks[v]||0)-(CL[c.cls].sk.includes(v)?1:2));break;
  case 'feat':c.feats=c.feats.includes(v)?c.feats.filter(f=>f!==v):[...c.feats,v];break;
  case 'spell':c.spells=c.spells.includes(v)?c.spells.filter(s=>s!==v):[...c.spells,v];break;
  case 'hero':c.hero=v==='1';break;
  case 'dom':c.domain=v;break;case 'fav':c.fav=v;break;
  case 'rlook':{const L=LOOK[c.race],r=(a,b)=>a+Math.floor(Math.random()*(b-a+1));c.age=String(r(...L.a));c.alt=(r(...L.h)/100).toFixed(2).replace('.',',')+' m';c.peso=r(...L.w)+' kg';c.ojos=pick(OJOS);c.pelo=pick(PELO);c.piel=c.race==='semiorco'?'gris verdosa':pick(PIEL);c.marca=pick(MARCA);c.pers=pick(PERS);break}
  case 'rbg':c.bg=`${pick(ORIG)} ${pick(SUCE)} ${pick(MOTI)}`;if(!c.pers)c.pers=pick(PERS);break;
  case 'begin':if(!firstErr())newGame();return;
  default:return}
  render(['step','next','prev'].includes(a));return}
 const g=S.g;
 switch(a){
  case 'opt':{const o=N[g.node].o()[+v];if(o&&!o.dis)o.run();if(S.g)checkOver();if(S.screen!=='play')return;break}
  case 'cont':{const nx=g.res.next;g.res=null;if(g.hp<=0){checkOver();break}if(nx.startsWith('F:')){startFight(nx.slice(2));return}go(nx);return}
  case 'tgt':g.cmb.tgt=+v;break;
  case 'lvup':if(canLevel())startLevel();return;
  case 'lspells':if(!g.cmb&&!S.lu&&needSpells(c))startSpells();return;
  case 'lroll':{const L=S.lu,K=CL[L.c.cls];if(L.r!=null)break;const r=d(K.dg);qDie(K.dg,r);L.r=r;L.c.hpL.push(L.c.hero!==false?Math.max(r,K.dg/2+1):r);glog(`Dado de golpe: d${K.dg} (${r}).`);break}
  case 'lsk+':{const L=S.lu,cc=L.c,cost=CL[cc.cls].sk.includes(v)?1:2,C=calc(cc);if((cc.ranks[v]||0)+cost<=LV(cc)+3&&C.sp-C.spent>=cost)cc.ranks[v]=(cc.ranks[v]||0)+cost;break}
  case 'lsk-':{const L=S.lu,cc=L.c,cost=CL[cc.cls].sk.includes(v)?1:2;if((cc.ranks[v]||0)-cost>=(L.o.ranks[v]||0))cc.ranks[v]-=cost;break}
  case 'lfeat':{const L=S.lu,on=L.c.feats.includes(v)&&!L.o.feats.includes(v);L.c.feats=on?[...L.o.feats]:[...L.o.feats,v];break}
  case 'linc':{const L=S.lu,cc=L.c,i=incAt(LV(cc))-1;if(i<0||!lvInc(L))break;cc.inc=[...(L.o.inc||[])];cc.inc[i]=v;break}
  case 'lfav2':{const cc=S.lu.c;if(v===cc.fav)break;if(cc.favX===cc.fav2)cc.favX='';cc.fav2=v;break}
  case 'lfavx':{const cc=S.lu.c;if(v===cc.fav||v===cc.fav2)cc.favX=v;break}
  case 'lspell':{const L=S.lu,cc=L.c;if(lvHas(L,v))break;cc.spells=cc.spells.includes(v)?cc.spells.filter(s=>s!==v):[...cc.spells,v];break}
  case 'lcancel':S.lu=null;render(true);return;
  case 'lok':if(!lvErr())finishLevel();render(true);return;
  case 'xloh':{const x=heal(Math.min(g.uses.loh,maxHp()-g.hp));g.uses.loh-=x;glog(`Imposición de manos: +${x} PG.`);toast(`+${x} PG`)}break;
  case 'retry':{const ck=g.ck,log=g.log;S.g=JSON.parse(JSON.stringify(ck));S.g.ck=ck;S.g.log=log;S.g.res=null;gearSet(S.c,ck.gear);delete S.g.gear;S.inv=0;glog('— Vuelves a intentarlo —');render(true);return}
  case 'newc':case 'reset':if(a==='reset'&&!S.confirm){S.confirm=true;break}S={screen:'create',step:0,c:newChar(),g:null};render(true);return;
  case 'xpot':g.pots--;{const x=heal(pdice('1d8+1').t);glog(`Bebes una poción: +${x} PG.`);toast(`+${x} PG`)}break;
  case 'xcast':{useSlot(v);let t='';if(v==='armMago'){g.mage=true;t='Una armadura invisible te envuelve (+4 CA).'}else if(v==='vest'){g.vest=true;t='Tu armadura brilla un instante (+1 CA).'}else if(v==='vidaFalsa')t=`Ganas ${falseLife()} PG temporales.`;else{const x=heal(v==='curarMen'?1:pdice(cureDice(v)).t);t=`Recuperas ${x} PG.`}glog(`Lanzas ${SP[v].n}. ${t}`);toast(t)}break;
  case 'xuse':useOut(v);break;
  case 'xperla':usePearl(+v);break;
  case 'bag':if(!g.cmb&&!g.over){S.inv=1;render(true)}return;
  case 'bagx':S.inv=0;render(true);return;
  case 'beq':case 'bun':gearMove(a,v);break;
  case 'shop':goShop();return;
  case 'shopx':go(g.back||'intro');return;
  case 'stab':SHOP.tab=v;render();return;
  case 'sall':SHOP.all=!SHOP.all;render();return;
  case 'buy':buy(v);break;case 'sell':sell(v);break;
  case 'copy':navigator.clipboard.writeText(sheetText()).then(()=>toast('Hoja copiada'),()=>toast('No se pudo copiar'));return;
  case 'pa':pAct('pa');return;
  case 'dmsend':dmSend();return;
  case 'dmgo':dmGo();return;
  case 'libop':libSend(g.lib.ops[+v]);return;
  case 'libtema':libStart(+v);return;
  case 'libstart':libStart(-1);return;
  case 'libfight':libFight();return;
  case 'xcell':libCell(v);return;
  case 'xdo':libDo(+v);return;
  case 'libnew':startLibre();return;
  case 'libquit':if(g.lib&&g.lib.n&&!g.lib.fin)memAdv(g,g.lib.nom||g.lib.tit,libStory(g.lib),'sin terminar');newGame(g.xp);return;
  default:if(g.cmb){pAct(a,v);return}}
 render()}
app.addEventListener('input',ev=>{const t=ev.target;if(t.dataset.f){S.c[t.dataset.f]=t.value;try{localStorage.setItem(K_STORE,JSON.stringify(S))}catch(e){}
 if(t.dataset.f==='name'){const p=app.querySelector('.prev h3');if(p)p.textContent=t.value||'Sin nombre';const h=app.querySelector('.nav .hint'),n=app.querySelector('[data-a="next"]');const e=stepErr(S.step);if(h)h.textContent=e;if(n)n.disabled=!!e}}});
app.addEventListener('change',ev=>{const t=ev.target;if(!t.dataset.s)return;const c=S.c;
 if(t.dataset.s==='assign'){if(t.value==='')delete c.assign[t.dataset.v];else c.assign[t.dataset.v]=+t.value}
 else c[t.dataset.s]=t.value;render()});

const boot=data=>{try{if(data&&data.S)S=data.S;else{const x=localStorage.getItem(K_STORE);if(x)S=JSON.parse(x)}}catch(e){}
 if(!S||!S.c||(S.screen==='play'&&!S.g))S={screen:'create',step:0,c:newChar(),g:null};
 delete S.confirm;/* la confirmación de «Abandonar» no sobrevive a una recarga */
 render();try{window.claude?.hot?.snapshot(()=>({S}))}catch(e){}};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
