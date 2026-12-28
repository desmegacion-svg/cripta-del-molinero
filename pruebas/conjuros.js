/* Pruebas de los conjuros de nivel 2 y 3, con dados fijados: comprueba los números de cada
   conjuro contra el SRD 3.5, los espacios (dominio incluido), la elección de conjuros, las
   partidas guardadas de antes y combates al azar con todos los conjuros.
   Uso: node pruebas/conjuros.js [semilla]   (requiere el paquete "playwright" con Chromium) */
const {chromium}=require('playwright');
const {servir}=require('./servidor.js');
let fallos=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fallos++};
(async()=>{const srv=await servir(require('path').resolve(__dirname,'..'));const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:900}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push(m.text())});
 await p.route(/fonts|cdnjs/,r=>r.abort());
 await p.addInitScript(()=>localStorage.setItem('cripta35-dados','off'));
 await p.goto(srv.url+'/index.html');
 await p.evaluate(semilla=>{/* Azar con semilla (la del argumento o 1), para poder repetir un fallo. */
  let a0=semilla>>>0;const azar=()=>{a0=(a0+0x6D2B79F5)>>>0;let t=a0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
  window.libre=()=>{Math.random=azar};
  /* Todos los dados sacan la misma fracción: .999 el máximo, 0 un 1, .5 el 11 en un d20. */
  window.fijo=u=>{Math.random=()=>u};
  /* Dados uno a uno (valor, caras) y luego .5 */
  window.dados=l=>{l=l.slice();Math.random=()=>{const x=l.shift();return x?(x[0]-.5)/x[1]:.5}};
  /* Personaje de nivel L con características 16 en la clave, en combate contra «en». */
  window.pj=(cls,L,en,o={})=>{const c=newChar();c.name='Prueba';c.cls=cls;defaultBase(c);c.al=CL[cls].al.includes('N')?'N':CL[cls].al[0];c.lvl=L;c.hpL=Array(L-1).fill(4);c.hero=true;Object.assign(c,o);if(o.base)c.base={...c.base,...o.base};
   S={screen:'play',step:0,c,g:null};newGame();if(en){FIGHTS.prueba={en:()=>en,win:'cruce'};fijo(.999);startFight('prueba');S.g.cmb.flat=false;S.g.cmb.en.forEach(e=>{e.hp=e.max=200});S.g.hp=calc(c,S.g).hpMax}return c};
  /* Lanza sin pasar por el turno enemigo; devuelve el daño al objetivo. */
  window.lanza=(id,u)=>{const e=S.g.cmb.en[0],h=e.hp;if(u!=null)fijo(u);cast(id);return h-e.hp}},+process.argv[2]||1);
 const J=(f,a)=>p.evaluate(f,a);

 console.log('1. Daño y efectos');
 const eq=(a,x,m)=>ok(JSON.stringify(a)===JSON.stringify(x),`${m}: ${JSON.stringify(a)}`+(JSON.stringify(a)===JSON.stringify(x)?'':` (esperado ${JSON.stringify(x)})`));
 eq(await J(()=>{pj('mago',3,['zombi']);return lanza('rayoAbr',.999)}),24,'Rayo abrasador, máximo de 4d6');
 eq(await J(()=>{pj('mago',3,['zombi']);const a=lanza('flecha',.999),e=S.g.cmb.en[0],h=e.hp;dotsE(e);const b=h-e.hp;dotsE(e);return[a,b,h-b-e.hp]}),[8,8,0],'Flecha ácida: 2d4, 2d4 en la ronda siguiente y nada más');
 eq(await J(()=>{pj('mago',5,['zombi','zombi']);dados([[6,6],[6,6],[6,6],[6,6],[6,6],[1,20],[20,20]]);cast('bola');return S.g.cmb.en.map(e=>200-e.hp)}),[30,15],'Bola de fuego de nivel 5: 5d6, mitad si salva');
 eq(await J(()=>{pj('mago',5,['zombi','zombi']);dados([[6,6],[6,6],[6,6],[6,6],[6,6],[1,20],[20,20]]);cast('relamp');return S.g.cmb.en.map(e=>200-e.hp)}),[30,15],'Relámpago de nivel 5: 5d6, mitad si salva');
 eq(await J(()=>{const r=[];for(const k of ['zombi','goblin']){pj('cler',5,[k]);r.push(lanza('luzAbr',.999))}return r}),[30,16],'Luz abrasadora de nivel 5: 5d6 a un muerto viviente, 2d8 a un vivo');
 eq(await J(()=>{pj('cler',5,['goblin']);dados([[15,20],[8,8],[8,8],[8,8],[1,20]]);cast('infligirGrav');return 200-S.g.cmb.en[0].hp}),29,'Infligir heridas graves: 3d8+5');
 eq(await J(()=>{pj('mago',5,['goblin']);dados([[19,20],[6,6],[6,6]]);cast('vampiro');return[200-S.g.cmb.en[0].hp,S.g.thp]}),[12,12],'Toque vampírico: 2d6 y los mismos PG temporales');
 eq(await J(()=>{pj('mago',5,['zombi']);cast('vampiro');return 200-S.g.cmb.en[0].hp}),0,'Toque vampírico no afecta a los muertos vivientes');
 eq(await J(()=>{pj('cler',3,['goblin','zombi']);dados([[5,8],[1,20]]);cast('sonido');return S.g.cmb.en.map(e=>[200-e.hp,e.st.stun||0])}),[[5,1],[5,0]],'Explosión de sonido: daño a todos, solo aturde a los vivos');
 eq(await J(()=>{const c=pj('cler',3,['goblin']);cast('armaEsp');dados([[14,20],[8,8]]);auxAct();const e=S.g.cmb.en[0],C=calc(c,S.g);return[200-e.hp,S.g.cb.armaEsp,S.g.cmb.lg.at(-2).includes(sg(C.bab+C.m.sab))]}),[9,2,true],'Arma espiritual: ataque base + Sabiduría, 1d8+1, 3 rondas');
 eq(await J(()=>{pj('drui',3,['goblin']);cast('esfera');const e=S.g.cmb.en[0];dados([[6,6],[6,6],[1,20]]);auxAct();const a=200-e.hp;dados([[6,6],[6,6],[20,20]]);auxAct();return[a,200-e.hp]}),[12,12],'Esfera flamígera: 2d6, Reflejos niega');
 eq(await J(()=>{pj('drui',5,['goblin']);dados([[6,6],[6,6],[6,6],[1,20]]);cast('llamarRel');return[200-S.g.cmb.en[0].hp,S.g.cb.rayos]}),[18,4],'Llamar al relámpago: 3d6 y quedan 4 rayos a nivel 5');
 eq(await J(()=>{const f=k=>{pj('drui',3,[k]);fijo(0);cast('calentar');const e=S.g.cmb.en[0],l=[];fijo(.999);for(let i=0;i<8;i++){const h=e.hp;dotsE(e);l.push(h-e.hp)}return l};return[f('gnoll'),f('goblin')]}),[[0,4,8,8,8,4,0,0],[0,1,2,2,2,1,0,0]],'Calentar metal: tabla del SRD con armadura de metal y mínimo con solo el arma');

 console.log('2. Control de enemigos');
 eq(await J(()=>{pj('mago',5,['goblin']);const e=S.g.cmb.en[0],a=eAC(e);fijo(0);cast('polvo');return[a,eAC(e),e.st.blind,missPct(e)]}),[15,12,5,50],'Polvo centelleante: −2 y sin Destreza a la CA, 50 % de fallo, 5 rondas');
 eq(await J(()=>{pj('cler',3,['goblin','zombi']);const[e,z]=S.g.cmb.en;fijo(0);cast('inmov');const h=S.g.hp;S.g.cmb.en=[e];enemiesAct();const sigue=e.st.hold;fijo(.999);enemiesAct();const libre=e.st.hold;S.g.cmb.en=[z];S.g.cmb.tgt=0;fijo(0);cast('inmov');return[sigue,libre,S.g.hp===h,!!z.st.hold]}),[2,0,true,false],'Inmovilizar persona: pierde el turno, repite la salvación y no afecta a no humanoides');
 eq(await J(()=>{pj('cler',3,['goblin']);const e=S.g.cmb.en[0];fijo(0);cast('inmov');attack(e,'m');return e.hp}),0,'A un enemigo paralizado se le puede rematar');
 eq(await J(()=>{const r=[];for(const k of ['orco','esq','lobo']){pj('cler',3,[k]);fijo(0);cast('estallar');r.push(S.g.cmb.en[0].dmg)}return r}),['1d3+4','1d4+1','1d6+1'],'Estallar: orco 1d3+4, esqueleto 1d4+1 (garras), el lobo no lleva arma');
 eq(await J(()=>{pj('cler',5,['goblin']);dados([[15,20],[1,20],[5,6]]);cast('contagio');const e=S.g.cmb.en[0];return[e.st.debil,eMal(e)]}),[2,2],'Contagio: 5 de Fuerza son −2 al ataque y al daño');

 console.log('3. Mejoras y protección');
 const calcCon=(cls,L,ids,o)=>J(([cls,L,ids,o])=>{const c=pj(cls,L,['goblin'],o);const A=calc(c,S.g),h=S.g.hp;fijo(.5);ids.forEach(i=>cast(i));const B=calc(c,S.g);return{ca:B.ac-A.ac,toque:B.touch-A.touch,atq:B.ma-A.ma,dano:B.mw.st-A.mw.st,dist:B.ra-A.ra,fo:B.fo-A.fo,re:B.re-A.re,vo:B.vo-A.vo,hab:B.sk.avi.tot-A.sk.avi.tot,pg:S.g.hp-h,max:maxHp()-A.hpMax}},[cls,L,ids,o]);
 const d0={ca:0,toque:0,atq:0,dano:0,dist:0,fo:0,re:0,vo:0,hab:0,pg:0,max:0};
 eq(await calcCon('mago',3,['toro']),{...d0,atq:2,dano:2},'Fuerza de toro (Fuerza 8 → 12: modificador −1 → +1)');
 eq(await calcCon('mago',3,['gracia']),{...d0,ca:2,toque:2,dist:2,re:2},'Gracia felina');
 eq(await calcCon('cler',5,['oso']),{...d0,fo:2,pg:10,max:10},'Resistencia de oso a nivel 5: +10 PG y +2 Fortaleza');
 eq(await calcCon('drui',5,['robliza']),{...d0,ca:2},'Piel robliza: +2 a la CA, no a la de toque');
 eq(await calcCon('mago',5,['heroismo']),{...d0,atq:2,dist:2,fo:2,re:2,vo:2,hab:2},'Heroísmo');
 eq(await calcCon('mago',5,['acelerar']),{...d0,ca:1,toque:1,atq:1,dist:1,re:1},'Acelerar');
 eq(await calcCon('cler',5,['plegaria']),{...d0,atq:1,dano:1,dist:1,fo:1,re:1,vo:1,hab:1},'Plegaria');
 eq(await calcCon('cler',5,['plegaria','favor']),{...d0,atq:1,dano:1,dist:1,fo:1,re:1,vo:1,hab:1},'Plegaria y Favor divino (suerte) no se apilan');
 eq(await calcCon('cler',5,['auxilio','bendecir']),{...d0,atq:1,dist:1},'Auxilio y Bendecir (moral) no se apilan');
 eq(await calcCon('cler',5,['vest']),{...d0,ca:1},'Vestidura mágica');
 eq(await J(()=>{pj('mago',5,['goblin']);cast('acelerar');fijo(.5);S.g.cmb.lg=[];S.g.hp=99;pAct('mel');return S.g.cmb.lg.filter(l=>/^(Ataque|Ataque extra).* con /.test(l)).length}),2,'Acelerar da un ataque extra');
 eq(await J(()=>{const c=pj('mago',5,['goblin']);S.g.hp=5;S.g.cmb.en[0].hp=1;cast('oso');fijo(.999);S.c.hero=false;const h=S.g.hp;pAct('mel');return[h,S.g.hp,!!S.g.cmb]}),[15,5,false],'Los PG de Resistencia de oso se pierden al acabar el combate');
 eq(await J(()=>{const n={};for(const id of ['borroso','despl','imagen','invis']){pj('mago',5,['goblin']);if(id!=='x')cast(id);const g=S.g;libre();let imp=0;for(let k=0;k<4000;k++){g.hp=500;g.thp=0;if(id==='imagen')g.cb.img=4;S.g.cmb.lg=[];eAttack(g.cmb.en[0]);if(g.hp<500)imp++}const C=calc(S.c,g);const base=(21-(C.ac-2))/20;n[id]=Math.round(imp/4000/base*100)}return n}).then(n=>[[n.borroso,80],[n.despl,50],[n.imagen,20],[n.invis,12.5]].every(([a,x])=>Math.abs(a-x)<6)||n),true,'Probabilidad de que te den (4000 ataques): Contorno 80 %, Desplazamiento 50 %, 4 copias 20 %, Invisibilidad 12,5 % de lo normal');
 eq(await J(()=>{pj('mago',3,['goblin']);cast('invis');const e=S.g.cmb.en[0];dados([[10,20]]);S.g.cmb.lg=[];attack(e,'m');const l=S.g.cmb.lg.find(x=>/d20/.test(x));return[l.includes('contra CA 14'),!!S.g.cb.invis]}),[true,false],'Atacar siendo invisible: enemigo desprevenido y te haces visible');
 eq(await J(()=>{pj('mago',5,['goblin']);cast('invis');cast('convM3');const a=!!S.g.cb.invis;cast('bola');return[a,!!S.g.cb.invis]}),[true,false],'Convocar no rompe la invisibilidad; Bola de fuego sí');
 eq(await J(()=>{const r=[];for(const[id,cls]of[['curarMod','cler'],['curarGrav','cler'],['curarMod','drui']]){pj(cls,5,['goblin'],{hpL:[9,9,9,9]});S.g.hp=1;lanza(id,.999);r.push(S.g.hp-1)}return r}),[21,29,21],'Curar moderadas 2d8+5 y graves 3d8+5');

 console.log('4. Convocar');
 eq(await J(()=>{pj('drui',5,['goblin']);S.g.comp=0;cast('convA3:loboTer');const g=S.g;auxAct();const nada=200-g.cmb.en[0].hp;tickP();let n=0;const e=g.cmb.en[0];while(g.cb.inv&&n<20){dados([[10,20],[8,8]]);auxAct();n++}return[nada,n,200-e.hp]}),[0,5,90],'Lobo terrible: llega al final de la ronda y ataca 5 rondas a nivel 5 (1d8+10)');
 eq(await J(()=>{const f=al=>{const c=newChar();c.cls='cler';c.al=al;return['convM2','convM3'].map(i=>sumOpts(c,i).length)};return Object.fromEntries(ALL_AL.map(a=>[a,f(a)]))}).then(o=>Object.values(o).every(([a,x])=>a>0&&x>0)&&o.LB[0]===1),true,'Clérigos de cualquier alineamiento tienen criaturas permitidas; el legal bueno no convoca infernales');

 console.log('5. Espacios, dominios y elección');
 eq(await J(()=>{const r={};for(const dom of Object.keys(DOM)){const c=pj('cler',5,null,{domain:dom});r[dom]=[1,2,3].map(l=>domSp(c,l))}const c=pj('cler',5,null,{domain:'destruccion',al:'NB'});r.bueno=domSp(c,3);r.pool=spellPool(c,3).includes('contagio');return r}),{curacion:['curarLev','curarMod','curarGrav'],guerra:['armaMag','armaEsp','vest'],destruccion:['infligir','estallar','contagio'],sol:['manos','calentar','luzAbr'],bueno:'infligirGrav',pool:false},'Conjuros de dominio (Destrucción buena: sin Contagio)');
 eq(await J(()=>{const c=pj('cler',5,['goblin'],{domain:'guerra'}),sl=calc(c).slots,g=S.g;let n=0;while(canCast('armaEsp')&&n<50){useSlot('armaEsp');n++}return[n===sl.s2+sl.s3+2,g.used.d||0,g.used.d2,g.used.d3,g.used[1]||0]}),[true,0,1,1,0],'Un conjuro de dominio usa su espacio de dominio y luego los normales');
 eq(await J(()=>{const mal=[];for(const cls of Object.keys(SPD))for(const L of [3,4,5])for(const al of CL[cls].al)for(const dom of cls==='cler'?Object.keys(DOM):[''])for(const v of [13,16,20]){const c=pj(cls,L,null,{al,domain:dom,base:{[CL[cls].key]:v}});const sl=calc(c).slots;if(sl)for(const l of [2,3])if((sl['n'+l]||0)>spellPool(c,l).length)mal.push([cls,L,al,dom,l])}return mal}),[],'Todas las clases tienen conjuros suficientes para elegir');
 eq(await J(()=>['mago','bard'].map(k=>{const c=pj(k,5,null),C=calc(c);return saveDC('inmov')-10-C.m[CL[k].key]})),[3,2],'La CD usa el nivel del conjuro para cada clase (Inmovilizar persona: mago 3, bardo 2)');
 /* partida guardada de antes: nivel 5 con solo conjuros de nivel 0 y 1 y used sin d2/d3 */
 const viejo=await J(()=>{const c=pj('mago',5,null,{spells:['rayo','luz','resist','acido','proy','dormir','escudo','manos','armMago']});render();return{falta:needSpells(c),boton:!!document.querySelector('[data-a="lspells"]')}});
 ok(viejo.falta===4&&viejo.boton,`Partida guardada de nivel 5 sin conjuros nuevos: ofrece elegir ${viejo.falta}`);
 await p.click('aside [data-a="lspells"]');
 for(let k=0;k<10;k++){const s=await p.$('[data-a="lspell"][aria-pressed="false"]:not([disabled])');if(!s)break;await s.click()}
 await p.click('[data-a="lok"]');
 eq(await J(()=>[needSpells(S.c),LV(S.c),!!S.lu,!!document.querySelector('[data-a="lspells"]')]),[0,5,false,false],'Tras elegir, no queda nada pendiente ni cambia el nivel');
 eq(await J(()=>{pj('mago',2,null,{spells:[]});render();return needSpells(S.c)}),0,'A nivel 1 y 2 no se ofrece nada nuevo');

 console.log('6. Combates al azar con todos los conjuros');
 const r=await J(()=>{libre();const usados=new Set();let n=0,atasco=0,raros=[];
  for(let v=0;v<240;v++){const cls=Object.keys(SPD)[v%Object.keys(SPD).length],L=3+v%3,al=CL[cls].al[v%CL[cls].al.length];
   const c=pj(cls,L,null,{al,domain:cls==='cler'?Object.keys(DOM)[(v>>2)%4]:''});c.spells=[0,1,2,3].flatMap(l=>spellPool(c,l));libre();
   const ks=Object.keys(EN);FIGHTS.prueba={en:()=>[ks[v%ks.length],ks[(v*5+1)%ks.length],ks[(v*3+2)%ks.length]],win:'cruce'};startFight('prueba');
   for(let k=0;k<2000&&S.g.cmb&&!S.g.over;k++){S.g.hp=Math.max(S.g.hp,20);S.g.used={0:0,1:0,d:0};S.g.cmb.menu=Math.random()<.8&&(calc(c).slots||{}).s1?'sp':'';render();
    const bs=[...document.querySelectorAll('.acts .act:not([disabled])')].filter(x=>x.dataset.a!=='menu');const nuevo=bs.find(b=>b.dataset.a==='cast'&&!usados.has(b.dataset.v.split(':')[0])),x=nuevo||bs[Math.floor(Math.random()*bs.length)];if(!x)continue;if(x.dataset.a==='cast')usados.add(x.dataset.v.split(':')[0]);x.click();n++;
    const t=document.querySelector('.scene').textContent;if(/NaN|undefined|\[object/.test(t))raros.push(t.slice(0,200));if(S.g.cmb&&(S.g.cmb.en.some(e=>!Number.isFinite(e.hp))||!Number.isFinite(S.g.hp)))raros.push('PG')}
   if(S.g.cmb&&!S.g.over)atasco++}
  return{n,atasco,raros:raros.slice(0,3),sin:Object.keys(SP).filter(k=>SP[k].lv>=2&&!usados.has(k))}});
 ok(r.n>1000&&!r.raros.length&&!r.sin.length&&!r.atasco,`240 combates, ${r.n} acciones, todos los conjuros de nivel 2 y 3 lanzados desde los botones`+(r.sin.length||r.raros.length||r.atasco?' · '+JSON.stringify(r):''));
 ok(!errs.length,'sin errores en la consola'+(errs.length?': '+[...new Set(errs)].slice(0,5).join(' | '):''));
 await b.close();console.log(fallos?`\n${fallos} comprobaciones fallaron.`:'\nTodas las comprobaciones pasaron.');process.exit(fallos?1:0)})();
