/* Pruebas de los compañeros de aventura (js/companeros.js) y de los jefes con fases (js/jefes.js):
   hojas, órdenes, encargos, caídas, cambios de fase, ataques anunciados y combates al azar.
   Uso: node pruebas/companeros.js [semilla]   (requiere el paquete "playwright" con Chromium) */
const {chromium}=require('playwright');
const {servir}=require('./servidor.js');
let fallos=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fallos++};
const eq=(a,x,m)=>{const A=JSON.stringify(a),X=JSON.stringify(x);ok(A===X,`${m}: ${A}`+(A===X?'':` (esperado ${X})`))};
(async()=>{const srv=await servir(require('path').resolve(__dirname,'..'));const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push(m.text())});
 await p.route(/fonts|cdnjs/,r=>r.abort());await p.addInitScript(()=>localStorage.setItem('cripta35-dados','off'));await p.goto(srv.url+'/index.html');
 await p.evaluate(semilla=>{let a0=semilla>>>0;const azar=()=>{a0=(a0+0x6D2B79F5)>>>0;let t=a0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
  window.libre=()=>{Math.random=azar};window.fijo=u=>{Math.random=()=>u};
  window.pj=(cls,L,id,en,filas,o={})=>{const c=newChar();c.name='Prueba';c.cls=cls;defaultBase(c);c.al=CL[cls].al.includes('N')?'N':CL[cls].al[0];c.lvl=L;c.hpL=Array(L-1).fill(4);c.hero=o.hero!==false;
   S={screen:'play',step:0,c,g:null};newGame();const g=S.g;g.comp=0;if(id)g.pal=palNew(id);MAPS.prueba={n:'Prueba',amb:'mazmorra',f:filas};FIGHTS.prueba={en:()=>en,win:'cruce',map:'prueba',sur:1};fijo(.999);startFight('prueba');const cm=g.cmb;cm.sur=false;cm.flat=false;cm.pr=1;cm.lg=[];g.hp=o.hp||500;if(o.pal)cm.pos.pal=o.pal;return cm};
  window.lg=r=>S.g.cmb.lg.some(l=>r.test(l))},+process.argv[2]||1);
 const J=(f,a)=>p.evaluate(f,a);
 const vacio=['.........','.........','.........','.........','.........','.........','.........','.........'];
 const con=(...l)=>{const f=vacio.map(r=>[...r]);for(const [x,y,c] of l)f[y][x]=c;return f.map(r=>r.join(''))};
 const F=con([4,6,'J'],[4,2,'1']),F2=con([4,6,'J'],[4,2,'1'],[1,1,'2']);

 console.log('1. Compañeros');
 ok(await J(()=>{const g0=newChar();S={screen:'play',step:0,c:g0,g:null};newGame();let a=[];for(const L of [1,2,3,4,5]){S.c.lvl=L;for(const id in PAL){const C=calc(palChar(id));a.push(C.hpMax>4&&C.ac>12&&C.ma>0&&Object.values(palUses(id)).every(x=>x>0))}}return a.every(Boolean)&&a.length===20}),'las cuatro hojas son válidas de nivel 1 a 5');
 eq(await J(f=>{const cm=pj('guer',1,'bruna',['orco'],f,{pal:[6,3]});cm.pos.p=[4,3];cm.en[0].hp=99;fijo(.7);palAct();return[mAdj(cm.pos.pal,cm.en[0].p),flankP(cm.pos.pal,cm.en[0]),99-cm.en[0].hp>0]},F),[true,true,true],'«A por mi objetivo»: flanquea contigo y golpea');
 eq(await J(f=>{const cm=pj('guer',1,'nuno',['orco'],f,{pal:[4,3]});cm.en[0].hp=99;fijo(.7);palAct();return[mAdj(cm.pos.pal,cm.en[0].p),lg(/Nuño ataca.*Arco largo/)]},F),[false,true],'«Desde lejos»: se aparta y dispara');
 eq(await J(f=>{const cm=pj('mago',1,'sela',['orco'],f,{pal:[1,7]});cm.en[0].p=[4,5];const a=calc(S.c,S.g).ac;fijo(.7);palAct();const b=calc(S.c,S.g).ac;startTurn();return[mAdj(cm.pos.pal,pPos()),b-a,calc(S.c,S.g).ac-a]},F),[true,2,0],'«Protégeme»: se pone a tu lado y da +2 a la CA hasta tu turno');
 eq(await J(f=>{const cm=pj('mago',1,'sela',['orco'],f,{pal:[4,7],hp:1});fijo(.5);const q=palLeft('cura');palAct();return[S.g.hp>1,q-palLeft('cura')]},F),[true,1],'Sela te cura sola si estás muy mal');
 eq(await J(f=>{const cm=pj('mago',1,'bruna',['orco'],f,{pal:[4,7]});S.g.hp=2;S.g.pots=1;palOrder('ponce','poc');fijo(.5);palAct();return[S.g.hp>2,S.g.pots,S.g.pal.once]},F),[true,0,''],'Encargo: te da una poción');
 eq(await J(f=>{const cm=pj('mago',1,'nuno',['orco'],f,{pal:[4,7]});palOrder('ponce','maraña');let k=0;Math.random=()=>k++?.05:.9;palAct();return[cm.en[0].st.enm,palLeft('maraña')]},F),[1,0],'Encargo: la bolsa enmarañadora sujeta al objetivo');
 eq(await J(f=>{const cm=pj('cler',1,'bruna',['orco'],f,{pal:[4,7]});cm.en[0].hp=99;palHurt(palMax()+3);const a=palAlive(),m=mine().includes('pal');S.g.pots=1;fijo(.6);pAct('palpot');return[a,m,palAlive(),S.g.pots]},F),[false,false,true,0],'Si cae, una poción tuya le levanta');
 eq(await J(f=>{const cm=pj('cler',1,'bruna',['orco'],f,{pal:[4,7]});S.g.used={0:0,1:0,d:0};cm.en[0].hp=99;palHurt(5);const a=palHp();fijo(.6);pAct('palcura','curarLev');return[palHp()>a,S.g.used[1]+S.g.used.d]},F),[true,1],'Tus conjuros de curar también le sirven');
 eq(await J(f=>{const r=[];for(const h of [true,false]){const cm=pj('guer',1,'tizon',['orco'],f,{pal:[4,7],hero:h});palHurt(palMax()+10);cm.en[0].hp=0;checkEnd();r.push(S.g.pal?palHp()>0:null,S.g.palM.length)}return r},F),[true,0,null,1],'Tras ganar se levanta; en modo estricto, a −10 PG muere');
 eq(await J(()=>{const c=newChar();c.name='A';defaultBase(c);S={screen:'play',step:0,c,g:null};newGame();const o=N.intro.o().find(x=>/compañía/.test(x.l));o.run();const n=S.g.node,k=N.compania.o().length;N.compania.o()[3].run();act('cont');const sk=N.puerta.o().find(x=>/Abrir el candado/.test(x.l)).sub;newGame(500);return[n,k,S.g.node,S.g.pal.id,/Tizón ayuda/.test(sk)]}),['compania',5,'intro','tizon',true],'Se elige en la posada, ayuda en las pruebas y sigue en la aventura siguiente');
 ok(await J(()=>{S.g.pal=null;S.g.lib=null;const a=libBudget();S.g.pal=palNew('sela');return libBudget()===a*1.5&&/Hermana Sela/.test(dmChar(S.g))}),'el DM con IA sabe quién te acompaña y puede poner encuentros más duros');

 console.log('2. Jefes');
 eq(await J(f=>{const cm=pj('guer',1,null,['morvan'],f);const e=cm.en[0];hurtE(e,50,'c');const a=[e.hp,e.fase,cm.en.length,cm.en[1].k,cm.en[1].xp];hurtE(e,50,'c');return[...a,e.hp<=0]},F),[6,1,2,'anselmo',0,true],'Morvan cambia de fase a mitad de vida, se levanta Anselmo y luego puede caer');
 eq(await J(f=>{const cm=pj('guer',1,null,['morvan'],f);const e=cm.en[0];e.st.sleep=1;attack(e,'m');const a=checkEnd();return[a,e.fase,e.hp,!!S.g.cmb]},F),[false,1,6,true],'Rematar dormido a un jefe solo lo lleva a la fase siguiente');
 eq(await J(f=>{const cm=pj('guer',1,null,['morvan'],f);const e=cm.en[0];hurtE(e,50,'c');cm.en[1].st.fled=1;fijo(.1);enemiesAct();const z=cm.zona.cells.length,d0=enZona(pPos());const h=S.g.hp;cm.pos.p=[7,6];enemiesAct();const h1=S.g.hp;return[z,d0,cm.zona,h1===h||lg(/No alcanza/)]},F),[9,true,null,true],'La llamarada se anuncia; si sales, no te alcanza');
 eq(await J(f=>{const cm=pj('guer',1,null,['morvan'],f);const e=cm.en[0];hurtE(e,50,'c');cm.en[1].st.fled=1;fijo(.1);enemiesAct();hurtE(e,1,'c');return cm.zona},F),null,'Herirlo mientras recita puede cortar el conjuro');
 eq(await J(f=>{const cm=pj('guer',1,null,['morvan'],f);const e=cm.en[0];hurtE(e,50,'c');cm.en[1].st.fled=1;fijo(.1);enemiesAct();e.st.stun=1;enemiesAct();return cm.zona},F),null,'Aturdirlo también');
 eq(await J(f=>{const cm=pj('guer',1,null,['grosh','goblin'],f);const [e,o]=cm.en;e.p=[4,5];o.p=[3,5];o.hp=1;fijo(.1);jefeTurn(e);cm.zona.nw=0;const n=cm.zona.cells.length;jefeTurn(e);return[n,o.hp<=0,S.g.hp<500]},F2),[8,true,true],'El barrido alcanza a todos los de al lado, también a los suyos');
 eq(await J(f=>{const cm=pj('guer',1,null,['viuda'],f);const e=cm.en[0];fijo(.01);jefeTurn(e);cm.zona.nw=0;jefeTurn(e);startTurn();return[cm.t.mv,cm.red.p]},F),[2,0],'La red te deja un turno sin moverte');
 eq(await J(f=>{const cm=pj('guer',5,null,['ceniza'],f);const e=cm.en[0];fijo(.5);const ac=e.ac;hurtE(e,60,'e');const a=[e.fase,ac-e.ac];hurtE(e,60,'e');return[...a,e.fase,e.aura,active().length]},F),[1,2,2,1,2],'El Caballero tiene tres fases');
 eq(await J(f=>{const cm=pj('guer',1,null,['morvan'],f);S.g.f.pass=1;const e=cm.en[0];hurtE(e,50,'c');e.hp=20;const v=jefeActs().length;fijo(.5);pAct('nombre');return[v,!!vivo('anselmo'),e.hp<20,jefeActs().length]},F),[1,false,true,1],'«Anselmo» vuelve al molinero contra Morvan, y entonces se le puede pedir que se rinda');
 eq(await J(f=>{const cm=pj('guer',1,null,['morvan'],f);const e=cm.en[0];hurtE(e,50,'c');cm.en[1].st.fled=1;let k=0;Math.random=()=>k++?.05:.99;pAct('rinde');return[S.g.f.rindio,!!S.g.cmb,S.g.res&&S.g.res.ok]},F),[1,false,true],'Morvan se puede rendir');
 eq(await J(f=>{const cm=pj('guer',1,null,['morvan'],f);const e=cm.en[0];e.hp=e.max=9;delete e.fase;S=JSON.parse(JSON.stringify(S));render();hurtE(S.g.cmb.en[0],3,'c');return S.g.cmb.en[0].hp},F),6,'Un combate guardado de antes sigue');

 console.log('3. Combates al azar');
 const r=await J(()=>{libre();const R={n:0,atasco:0,fin:0,raros:[],fases:{},ord:{}},KC=Object.keys(CL),KP=Object.keys(PAL),FS=['jefe','grosh','viuda','ceniza','jefeS'],t0=performance.now();
  for(let v=0;v<240&&performance.now()-t0<25000;v++){const cls=KC[v%KC.length],L=1+v%5,c=newChar();c.name='Azar';c.cls=cls;defaultBase(c);c.al=CL[cls].al[0];c.lvl=L;c.hpL=Array(L-1).fill(5);c.auto=v%4===0;c.ranks={pir:4};if(cls==='cler')c.domain=Object.keys(DOM)[v%4];
   S={screen:'play',step:0,c,g:null};newGame();const g=S.g;g.pal=palNew(KP[v%4]);g.f.pass=v%2;c.spells=[0,1,2,3].flatMap(l=>spellPool(c,l));let f=FS[v%5];
   if(EN[f]){g.node='libre';const map=genMap(),en=[f,...(v%3?['goblin']:[])];g.lib={n:1,h:[],ops:[],map,fight:{en,pos:placeFoes(map,map.j,en.length,false)}};f='libre'}
   startFight(f);let k=0;for(;k<1500&&S.g.cmb&&!S.g.over;k++){const g=S.g;g.hp=Math.max(g.hp,30);g.pots=2;g.used={0:0,1:0,d:0};if(palHp()<-5)g.pal.dm=palMax();if(k===30)g.cmb.en.forEach(e=>{if(e.hp>0)e.hp=Math.min(e.hp,JEFES[e.k]&&jefeNx(e)?99:2)});if(k>50)g.cmb.en.forEach(e=>{if(e.k!=='morvan'&&e.hp>0)e.hp=1});if(Math.random()<.25&&knownSpells(c).length)g.cmb.menu='sp';render();
     const q=[...document.querySelectorAll('.acts .act:not([disabled]),.ords button')].filter(x=>x.dataset.a!=='endt'||Math.random()<.25),mc=[...document.querySelectorAll('.mc:not([tabindex])')];const x=mc.length&&Math.random()<.35?mc[Math.floor(Math.random()*mc.length)]:q[Math.floor(Math.random()*q.length)];if(!x){pAct('endt');continue}
     R.ord[x.dataset.a+(/^p(ord|once)$/.test(x.dataset.a)?':'+x.dataset.v:'')]=1;x.click();R.n++;const cm=S.g.cmb;if(!cm||S.g.over)continue;
     for(const e of cm.en)if(JEFES[e.k])R.fases[e.k+(e.fase||0)]=1;
     const oc=[...mine().map(z=>cm.pos[z]),...active().map(e=>e.p)].map(String);if(new Set(oc).size!==oc.length)R.raros.push('casilla compartida '+oc.join(' ')+' · '+cm.lg.slice(-5).join(' | '));if(oc.some(z=>{const[a,b]=z.split(',').map(Number);return T(cm.map,a,b).solid}))R.raros.push('dentro de un muro');
     if(/NaN|undefined|\[object/.test(document.querySelector('.scene').innerHTML))R.raros.push('texto raro');if(active().some(e=>!Number.isFinite(e.hp))||!Number.isFinite(S.g.hp)||!Number.isFinite(palHp()))R.raros.push('PG');if(k%10===0&&document.documentElement.scrollWidth>390)R.raros.push('desborda')}
   if(k>=1500)R.atasco++;else R.fin++}
  return{...R,raros:R.raros.slice(0,4),fases:Object.keys(R.fases).sort(),ord:Object.keys(R.ord).sort()}});
 ok(r.fin>=10&&!r.raros.length&&!r.atasco,`${r.fin} combates y ${r.n} acciones sin casillas compartidas, textos rotos ni bloqueos`+(r.raros.length||r.atasco?' · '+JSON.stringify([r.atasco,r.raros]):''));
 eq(r.fases,['ceniza0','ceniza1','ceniza2','grosh0','grosh1','morvan0','morvan1','viuda0','viuda1'],'se han visto todas las fases');
 ok(['palpot','pord:ataca','pord:lejos','pord:protege','ponce:poc','ponce:cura','ponce:bend','ponce:desm','ponce:maraña','ponce:acido'].every(k=>r.ord.includes(k)),'se han usado todas las órdenes y encargos: '+r.ord.filter(k=>/^p(ord|once|al)|nombre|rinde/.test(k)).join(', '));
 ok(!errs.length,'sin errores en la consola'+(errs.length?': '+[...new Set(errs)].slice(0,5).join(' | '):''));
 await b.close();srv.close();console.log(fallos?`\n${fallos} comprobaciones fallaron.`:'\nTodas las comprobaciones pasaron.');process.exit(fallos?1:0)})();
