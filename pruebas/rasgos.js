/* Pruebas de los rasgos de clase de js/rasgos.js, con dados fijados: compañero animal, forma
   salvaje, montura, dote de mago, derribos y lo que aplica el DM con IA, contra el SRD 3.5;
   más partidas guardadas de antes y combates al azar.
   Uso: node pruebas/rasgos.js [semilla]   (requiere el paquete "playwright" con Chromium) */
const {chromium}=require('playwright');
const {servir}=require('./servidor.js');
let fallos=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fallos++};
const eq=(a,x,m)=>{const A=JSON.stringify(a),X=JSON.stringify(x);ok(A===X,`${m}: ${A}`+(A===X?'':` (esperado ${X})`))};
(async()=>{const srv=await servir(require('path').resolve(__dirname,'..'));const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push(m.text())});
 await p.route(/fonts|cdnjs/,r=>r.abort());await p.addInitScript(()=>localStorage.setItem('cripta35-dados','off'));await p.goto(srv.url+'/index.html');
 await p.evaluate(semilla=>{let a0=semilla>>>0;const azar=()=>{a0=(a0+0x6D2B79F5)>>>0;let t=a0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
  window.libre=()=>{Math.random=azar};window.fijo=u=>{Math.random=()=>u};
  window.dados=l=>{l=l.slice();Math.random=()=>{const x=l.shift();return x?(x[0]-.5)/x[1]:.5}};
  /* Personaje en un mapa dibujado aquí: J tú, 1–4 enemigos (con 200 PG). */
  window.pj=(cls,L,en,filas,o={})=>{const c=newChar();c.name='Prueba';c.cls=cls;defaultBase(c);c.al=CL[cls].al.includes('N')?'N':CL[cls].al[0];c.lvl=L;c.hpL=Array(L-1).fill(4);c.hero=true;Object.assign(c,o.c||{});
   S={screen:'play',step:0,c,g:null};newGame();MAPS.prueba={n:'Prueba',amb:o.amb||'mazmorra',f:filas};FIGHTS.prueba={en:()=>en,win:'cruce',map:'prueba',sur:1};fijo(.999);const g=S.g;if(o.comp===0)g.comp=0;Object.assign(g,o.g||{});
   startFight('prueba');g.cmb.sur=false;g.cmb.flat=false;g.cmb.pr=1;g.cmb.en.forEach(e=>{e.hp=e.max=200});g.cmb.lg=[];return g.cmb};
  window.lg=()=>S.g.cmb.lg},+process.argv[2]||1);
 const J=(f,a)=>p.evaluate(f,a);
 const vacio=['.........','.........','.........','.........','.........','.........','.........','.........'];
 const con=(...l)=>{const f=vacio.map(r=>[...r]);for(const [x,y,c] of l)f[y][x]=c;return f.map(r=>r.join(''))};
 const junto=con([4,3,'J'],[5,3,'1']),lejos=con([1,3,'J'],[7,3,'1']);

 console.log('1. Forma salvaje');
 eq(await J(f=>{const r={};for(const k of Object.keys(WILD)){pj('drui',5,['orco'],f,{comp:0});S.g.wild=k;const C=calc(S.c,S.g);r[k]=[C.ac,C.touch,natList(C,S.g).map(a=>sg(a.wb)+' '+a.w.die+sg(a.w.st)),spdNow(S.c,S.g)]}return r},junto),
  {lobo:[14,12,['+4 1d6+1'],15],oso:[13,11,['+7 1d4+4','+7 1d4+4','+2 1d6+2'],12],leopardo:[15,14,['+6 1d6+3','+1 1d3+1','+1 1d3+1'],12],jabali:[16,10,['+5 1d8+3'],12]},'Características del animal con el ataque base +3 del druida');
 eq(await J(f=>{const cm=pj('drui',5,['orco'],f,{comp:0}),g=S.g,m=calc(S.c,g).hpMax;g.hp=10;const s=JSON.stringify(calc(S.c,g).slots);window.EA=enemiesAct;enemiesAct=()=>{};pAct('menu','ws');const n=document.querySelectorAll('[data-a="wild"]').length;pAct('wild','oso');enemiesAct=EA;const C=calc(S.c,g);
   const h=g.pots,u=g.used[0];cm.t={mv:0,ac:0};S.c.spells=['curarMen'];pAct('cast','curarMen');pAct('pot');render();
   return[n,g.wild,g.hp,C.hpMax===m,s===JSON.stringify(C.slots),usesLeft('wild'),lg().some(l=>/oportunidad/.test(l)),g.pots===h&&g.used[0]===u,!document.querySelector('[data-v="sp"]'),!!document.querySelector('[data-a="nat"]')]},junto),[4,'oso',15,true,true,0,false,true,true,true],'Transformarse: acción estándar, no provoca, +5 PG, 1/día, sin conjuros ni pociones');
 eq(await J(f=>{const cm=pj('drui',5,['orco'],f,{comp:0,g:{wild:'oso'}});dados([[15,20],[4,4],[15,20],[4,4],[15,20],[6,6]]);pAct('nat');return 200-cm.en[0].hp},junto),24,'Oso: asalto completo 1d4+4, 1d4+4 y 1d6+2');
 eq(await J(f=>{const cm=pj('drui',5,['orco'],f,{comp:0,g:{wild:'leopardo'}});fijo(.7);pAct('carga');return[lg().filter(l=>/^Ataque con/.test(l)).length,lg().filter(l=>/Zarpa trasera/.test(l)).length,lg().find(l=>/^Ataque con/.test(l)).includes('+8')]},lejos),[5,2,true],'Leopardo: al cargar, todos los ataques y dos zarpazos con +2');
 eq(await J(f=>{const cm=pj('drui',5,['orco'],f,{comp:0,g:{wild:'lobo'}}),e=cm.en[0];dados([[15,20],[3,6],[18,20],[2,20]]);attack(e,'m');const a=[e.st.prone,eAC(e)];S.g.cb={};dados([[1,20],[1,20]]);eStand(e);return[...a,e.st.prone,lg().some(l=>/^Ataque de oportunidad/.test(l)),lg().some(l=>/Orco te ataca/.test(l))]},junto),[1,9,0,true,true],'Lobo: derriba (−4 a la CA); al levantarse provoca y aún ataca');
 eq(await J(f=>{pj('drui',5,['orco'],f,{comp:0});S.g.cmb=null;S.g.cb={};go('intro');petX('xwild','lobo');const a=N.intro.o()[0].dis;go('pasillo');const b=N.pasillo.o()[0].dis;petX('xunwild');const c=N.pasillo.o()[0].dis||'';rest();return[a,b,c,usesLeft('wild'),S.g.wild]},junto),['En forma animal no puedes hablar','En forma animal no puedes hablar','',1,''],'Fuera de combate no se habla como animal; descansar devuelve el uso');

 console.log('2. Compañero animal');
 eq(await J(()=>{const r=[];for(const [cls,L] of [['expl',3],['expl',4],['expl',5],['drui',2],['drui',3]])for(const a of ['lobo','perro','aguila']){const W=compSt({cls,lvl:L,anim:a});r.push(W&&[W.hp,W.ac,W.atk].join('/'))}return r}),[null,null,null,'13/14/3','13/16/3','5/14/3','13/14/3','13/16/3','5/14/3','13/14/3','13/16/3','5/14/3','26/17/6','26/19/6','16/17/6'],'Explorador desde nivel 4, como un druida de la mitad de su nivel');
 eq(await J(f=>{const cm=pj('expl',4,['orco'],f),e=cm.en[0];cm.pos.comp=[5,2];dados([[15,20],[4,6],[15,20],[1,20]]);compAct();return[200-e.hp,e.st.prone,S.g.comp]},junto),[5,1,13],'El lobo del explorador muerde 1d6+1 y derriba');
 eq(await J(f=>{const cm=pj('drui',1,['orco'],f,{c:{anim:'aguila'}});cm.pos.comp=[1,2];fijo(.7);compAct();const a=lg().filter(l=>/^Tu águila ataca/.test(l)).length,d=mdist(cm.pos.comp,cm.en[0].p);compAct();return[a,d,lg().filter(l=>/^Tu águila ataca/.test(l)).length]},con([1,3,'J'],[3,0,'~'],[3,1,'~'],[3,2,'~'],[3,3,'~'],[3,4,'~'],[7,3,'1'])),[1,1,4],'El águila vuela hasta el enemigo, y quieta ataca tres veces');
 eq(await J(f=>{pj('drui',5,['orco'],f);S.g.cmb=null;S.g.cb={};S.g.comp=13;startPicks();render();act('lpick','anim:perro');act('lok');const a=[S.c.anim,S.g.comp,!!S.lu];S.g.comp=-3;rest();return[...a,S.g.comp]},junto),['perro',13,false,26],'Cambiar de compañero conserva la herida; descansar lo recupera');
 eq(await J(f=>{pj('expl',3,['orco'],f);S.g.cmb=null;S.g.cb={};S.g.xp=6000;const a=S.g.comp;startLevel();S.lu.r=5;S.lu.c.hpL.push(5);S.lu.c.anim='perro';const h=rLevel().includes('Compañero animal');finishLevel();return[a,h,S.g.comp,S.c.anim]},junto),[0,true,13,'perro'],'Al subir a nivel 4 el explorador elige compañero');
 eq(await J(f=>{pj('expl',5,['orco'],f);S.g.cmb=null;S.g.cb={};S.g.comp=0;delete S.g.cv;delete S.g.ck.cv;S.g.ck.comp=0;boot({S:JSON.parse(JSON.stringify(S))});const a=[S.g.comp,S.g.ck.comp];S.g.comp=-2;boot({S:JSON.parse(JSON.stringify(S))});return[...a,S.g.comp]},junto),[13,13,-2],'Una partida guardada de antes recibe el compañero una sola vez');

 console.log('3. Montura del paladín');
 eq(await J(f=>{const r=[];for(const race of ['humano','mediano']){const cm=pj('pala',5,['orco'],f,{c:{race}});window.EA=enemiesAct;enemiesAct=()=>{};pAct('call');enemiesAct=EA;const M=monSt();r.push([M.s,S.g.mon.hp,M.ac,canMount(),usesLeft('mont'),cm.rnd])}return r},lejos),[['caballo',45,18,true,0,2],['poni',26,17,true,0,2]],'Llamarla gasta el turno: caballo de 6 DG, o poni de 4 DG');
 eq(await J(f=>{const cm=pj('pala',5,['orco'],f,{g:{mon:{hp:45,r:0}}});const a=[pSpd(),canMount()];mountUp();return[...a,riding(),pSpd(),cm.t.mv,posMod(cm.en[0],'m').b,mine().includes('mon')]},junto),[4,true,true,10,0,1,false],'Montar: 15 m por turno, +1 desde lo alto y todavía puedes moverte');
 eq(await J(f=>{const cm=pj('pala',5,['orco'],f,{g:{mon:{hp:45,r:1}}}),e=cm.en[0];dados([[10,20],[15,20],[6,6],[15,20],[6,6],[15,20],[4,4]]);monAct();const a=200-e.hp;cm.t.mv=2;dados([[10,20],[15,20],[6,6],[15,20],[6,6]]);monAct();const b=200-e.hp-a;dados([[1,20]]);S.c.base.des=8;monAct();return[a,b,200-e.hp-a-b]},junto),[26,10,0],'El caballo ataca con Montar CD 10: todo si no se ha movido, un casco si se ha movido');
 eq(await J(f=>{const o=(hp,dd)=>{pj('pala',5,['orco'],f,{g:{mon:{hp,r:1}}});const h=S.g.hp;dados(dd);eAttack(S.g.cmb.en[0],{tg:'p',b:0});return[S.g.mon,S.g.luto||0,h-S.g.hp]};return[o(3,[[1,3],[19,20],[1,4],[1,4],[18,20]]),o(1,[[1,3],[19,20],[4,4],[4,4],[2,20],[4,6]])]},junto),[[null,0,0],[null,1,4]],'La montura recibe golpes por ti; al caer se va, y a −10 muere (−1 de pena)');
 eq(await J(f=>{const cm=pj('pala',5,['orco'],f,{g:{mon:{hp:45,r:1}}});mountDown();return[riding(),cm.t.mv,mdist(cm.pos.mon,cm.pos.p),mine().includes('mon')]},junto),[false,2,1,true],'Desmontar gasta el movimiento');

 console.log('4. Otros rasgos');
 eq(await J(f=>{const r=[];for(const L of [1,2]){const cm=pj('monk',L,['goblin'],f);dados([[19,20],[4,4],[19,20],[4,4]]);const h=S.g.hp;eHit(cm.en[0],'p',{r:1});const a=h-S.g.hp;eHit(cm.en[0],'p',{r:1});r.push([a>0,h-S.g.hp>a])}return r},lejos),[[true,true],[false,true]],'Desviar flechas (monje 2): una por asalto');
 eq(await J(f=>{const o=(cls,L,amb)=>{pj(cls,L,['orco'],f,{amb,comp:0});return pReach(20).all.cost(3,3)};return[o('drui',2,'bosque'),o('drui',1,'bosque'),o('drui',2,'cueva'),o('expl',2,'bosque')]},con([1,3,'J'],[2,3,','],[2,2,','],[2,4,','],[2,1,','],[2,5,','],[2,0,','],[2,6,','],[2,7,','],[7,3,'1'])),[2,3,3,3],'Paso forestal (druida 2): la maleza no frena al aire libre');
 eq(await J(f=>{const o=(cls,L,g)=>{const cm=pj(cls,L,['orco'],f),e=cm.en[0];e.dr={n:10,t:'mag',l:'mágica'};S.c.hero=false;Object.assign(S.g.cb,g||{});dados([[19,20],[4,8]]);attack(e,'m');return lg().some(l=>/absorbe/.test(l))};return[o('monk',3),o('monk',4),o('pala',1),o('pala',1,{armaMag:1})]},junto),[true,false,true,false],'Golpe ki (monje 4) y Arma mágica atraviesan la reducción «/mágica»');
 eq(await J(f=>{const cm=pj('mago',5,['orco'],f,{c:{spells:['proy','manos','rayo','esfera'],meta:'pot'}}),e=cm.en[0];cm.meta='1';const a=[slotFor('proy'),slotFor('rayo'),slotFor('esfera')];dados([[4,4],[4,4],[4,4]]);cast('proy');return[...a,200-e.hp,S.g.used[3],cm.meta,EMP]},lejos),[3,2,2,21,1,'',0],'Potenciar: Proyectil mágico 3 × (1d4+1) × 1,5 con un espacio de nivel 3');
 eq(await J(f=>{const cm=pj('mago',5,['orco'],f,{c:{spells:['esfera'],meta:'pro'}});cm.meta='1';cast('esfera');const a=S.g.cb.esfera;cast('esfera');return[a,S.g.used[3],S.g.cb.esfera]},lejos),[10,1,5],'Prolongar: Esfera flamígera dura 10 rondas; el siguiente ya es normal');
 eq(await J(async f=>{const r=[];for(const [cls,L,id,x] of [['monk',3,'vol','encantamiento'],['drui',4,'vol','feericos'],['expl',3,'con','cansancio'],['pala',3,'fort','enfermedad'],['monk',5,'fort','enfermedad'],['guer',5,'fort','enfermedad']]){pj(cls,L,['orco'],f);S.g.cmb=null;S.g.cb={};go('intro');const C=calc(S.c,S.g),n={vol:C.vo,fort:C.fo,con:C.m.con}[id],t={lines:[]};fijo(.5);const o=await dmRollTool(S.g,'intro',t).execute({id,cd:15,contra:x});r.push(o.bono==null?o.exito:o.bono-n)}return r},junto),[2,4,4,true,true,0],'Tiradas del DM: mente en calma, tentación de la naturaleza, aguante e inmunidad a enfermedades');
 eq(await J(f=>{pj('monk',4,['orco'],f);fijo(.5);const a=[fallDm(8,true),fallDm(8,false)];pj('monk',3,['orco'],f);return[...a,fallDm(8,true)]},junto),[0,8,8],'Caída lenta (monje 4): 2d6 menos');
 eq(await J(f=>{pj('drui',5,['orco'],f,{g:{wild:'oso'}});const t=dmChar(S.g);return[/TRANSFORMADO EN ANIMAL \(oso negro\)/.test(t),/Rastro invisible/.test(t),/compañero animal, un lobo/.test(t),/undefined|\[object/.test(t)]},junto),[true,true,true,false],'El DM sabe la forma, los rasgos y quién te acompaña');

 console.log('5. Combates al azar con todos los rasgos');
 const r=await J(()=>{libre();const o={n:0,raros:[],atasco:0,us:{}},F=['lobo','gob','esq','jefe','gobS','libre'],K=['drui','expl','pala','mago','monk'],t0=performance.now();let v=0;
  for(;v<150&&performance.now()-t0<20000;v++){const cls=K[v%5],L=cls==='expl'?4+v%2:5,c=newChar();c.name='Azar';c.cls=cls;defaultBase(c);c.al=CL[cls].al[0];c.lvl=L;c.hpL=Array(L-1).fill(5);c.race=Object.keys(RACES)[v%7];c.anim=['lobo','perro','aguila'][v%3];c.meta=v%2?'pot':'pro';c.ranks={pir:4};
   S={screen:'play',step:0,c,g:null};newGame();c.spells=[0,1,2,3].flatMap(l=>spellPool(c,l));const g=S.g;if(v%4===1){petX('xmont');petX('xwild',Object.keys(WILD)[v%4])}
   let f=F[Math.floor(v/5)%6];if(f==='libre'){g.node='libre';const ks=Object.keys(LIB_FOES),en=[0,1,2].map(i=>ks[(v+i*5)%ks.length]),map=genMap();g.lib={n:1,h:[],ops:[],map,fight:{en,pos:placeFoes(map,map.j,3,false)}}}
   startFight(f);let k=0;for(;k<900&&S.g.cmb&&!S.g.over;k++){const g=S.g;g.hp=Math.max(g.hp,20);g.used={0:0,1:0,d:0};if(g.uses.wild===0&&Math.random()<.2)g.uses.wild=1;if(g.uses.mont===0&&Math.random()<.2)g.uses.mont=1;const z=Math.random();if(z<.15&&cls==='mago')g.cmb.menu='sp';if(z<.1&&cls==='drui'&&!g.wild&&usesLeft('wild'))g.cmb.menu='ws';render();
    const q=[...document.querySelectorAll('.acts .act:not([disabled])')].filter(x=>x.dataset.a!=='endt'||Math.random()<.25),mc=[...document.querySelectorAll('.mc:not([tabindex])')],nu=q.find(x=>!o.us[x.dataset.a]),x=nu&&Math.random()<.5?nu:mc.length&&Math.random()<.3?mc[Math.floor(Math.random()*mc.length)]:q[Math.floor(Math.random()*q.length)];if(!x){pAct('endt');continue}
    o.us[x.dataset.a]=1;x.click();o.n++;const cm=S.g.cmb;if(!cm||S.g.over)continue;const oc=[...mine().map(z=>cm.pos[z]),...active().map(e=>e.p)].map(String);if(new Set(oc).size!==oc.length)o.raros.push(f+' casilla compartida '+oc.join(' ')+' · '+cm.lg.slice(-4).join(' | '));
    if(/NaN|undefined|\[object/.test(document.querySelector('.play').innerHTML))o.raros.push('texto raro '+cls+' '+f);if(EMP||!Number.isFinite(S.g.hp)||S.g.mon&&!(S.g.mon.hp>0))o.raros.push('estado')}
   if(k>=900)o.atasco++}
  return{...o,v,raros:o.raros.slice(0,4),us:Object.keys(o.us)}});
 ok(r.n>800&&!r.raros.length&&!r.atasco,`${r.v} combates, ${r.n} acciones`+(r.raros.length||r.atasco?' · '+JSON.stringify(r):''));
 const falta=['wild','unwild','nat','call','mount','dismount','meta'].filter(k=>!r.us.includes(k));ok(!falta.length,'se han usado todas las acciones nuevas'+(falta.length?'; faltan '+falta.join(', '):''));
 ok(await J(()=>document.documentElement.scrollWidth<=390),'en móvil no hay desbordamiento horizontal');
 ok(!errs.length,'sin errores en la consola'+(errs.length?': '+[...new Set(errs)].slice(0,5).join(' | '):''));
 await b.close();srv.close();console.log(fallos?`\n${fallos} comprobaciones fallaron.`:'\nTodas las comprobaciones pasaron.');process.exit(fallos?1:0)})();
