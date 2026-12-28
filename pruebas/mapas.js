/* Pruebas de los mapas con casillas y de la memoria del DM: reglas del SRD 3.5 con dados fijados
   (distancias, terreno, cobertura, flanqueo, carga, ataques de oportunidad, áreas), los mapas
   que dibuja el DM, el diario y combates al azar con todas las clases en todos los mapas.
   Uso: node pruebas/mapas.js [semilla]   (requiere el paquete "playwright" con Chromium) */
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
  /* Personaje cls de nivel L en un mapa dibujado aquí: J tú, 1–4 enemigos. */
  window.pj=(cls,L,en,filas,o={})=>{const c=newChar();c.name='Prueba';c.cls=cls;defaultBase(c);c.al=CL[cls].al.includes('N')?'N':CL[cls].al[0];c.lvl=L;c.hpL=Array(L-1).fill(4);c.hero=true;Object.assign(c,o);
   S={screen:'play',step:0,c,g:null};newGame();MAPS.prueba={n:'Prueba',amb:'mazmorra',f:filas};FIGHTS.prueba={en:()=>en,win:'cruce',map:'prueba',sur:o.sur};fijo(.999);const g=S.g;if(o.comp===0)g.comp=0;
   /* empieza tu turno, sin que los enemigos hayan actuado ni estén desprevenidos */
   const ea=window.enemiesAct;const m=FIGHTS.prueba;m.sur=1;startFight('prueba');g.cmb.sur=!!o.sur;g.cmb.flat=!!o.sur;g.cmb.pr=1;g.cmb.en.forEach(e=>{e.hp=e.max=200});g.hp=500;g.cmb.lg=[];return g.cmb};
  window.lg=()=>S.g.cmb.lg},+process.argv[2]||1);
 const J=(f,a)=>p.evaluate(f,a);
 const vacio=['.........','.........','.........','.........','.........','.........','.........','.........'];
 const con=(...l)=>{const f=vacio.map(r=>[...r]);for(const [x,y,c] of l)f[y][x]=c;return f.map(r=>r.join(''))};

 console.log('1. Distancias, terreno y línea de efecto');
 eq(await J(()=>[mdist([0,0],[3,0]),mdist([0,0],[1,1]),mdist([0,0],[2,2]),mdist([0,0],[3,3]),mdist([0,0],[4,2])]),[3,1,3,4,5],'Una de cada dos diagonales cuenta doble');
 eq(await J(f=>{const m={w:9,h:8,f},r=reach(m,[0,0],6);return[r.cost(3,3),r.cost(4,4),r.can(4,4),r.can(5,5),r.cost(6,0)]},vacio),[4,6,true,false,6],'Movimiento de 6 casillas en diagonal');
 eq(await J(f=>{const m={w:9,h:8,f},r=reach(m,[0,0],9);return[r.cost(1,0),r.cost(1,1)]},con([1,0,','],[1,1,','])),[2,3],'Terreno difícil: 2, y 3 en diagonal');
 eq(await J(f=>{const m={w:9,h:8,f},r=reach(m,[0,1],9);return[r.cost(1,0),madj(m,[0,1],[1,0]),sight(m,[0,1],[1,0],[],true).cov]},con([0,0,'#'])),[2,true,true],'No se pasa en diagonal por la esquina de un muro, y esa esquina da cobertura');
 eq(await J(f=>{const m={w:9,h:8,f};return[sight(m,[0,3],[6,3]).los,sight(m,[0,3],[6,0]).los]},con([3,2,'#'],[3,3,'#'],[3,4,'#'])),[false,true],'Un muro corta la línea de efecto');
 eq(await J(f=>{const m={w:9,h:8,f};return[sight(m,[0,3],[6,3]),sight(m,[0,3],[6,6]).cov,sight(m,[0,5],[6,5],[[3,5]]).cov,sight(m,[0,5],[1,5],[[1,4]],true).cov]},con([3,3,'o'])),[{los:true,cov:true},false,true,false],'Columnas y criaturas intermedias dan cobertura sin tapar la vista');
 eq(await J(f=>{const m={w:9,h:8,f};return[sight(m,[1,3],[6,3]).cov,sight(m,[6,3],[1,3]).cov]},con([5,3,'m'])),[true,false],'Un obstáculo bajo cubre a quien está pegado a él, no a quien está lejos');

 console.log('2. Ataques con posición');
 eq(await J(f=>{const cm=pj('guer',1,['orco'],f);S.g.comp=0;cm.pos.comp=[4,2];const a=posMod(cm.en[0],'m');S.g.comp=5;const b=posMod(cm.en[0],'m');cm.pos.comp=[5,2];return[a.b,b.b,b.flk,posMod(cm.en[0],'m').b]},con([4,3,'1'],[4,4,'J'])),[0,2,true,0],'Flanqueo: +2 solo con el aliado en la casilla opuesta');
 eq(await J(f=>{const cm=pj('pica',5,['orco'],f);S.g.comp=5;cm.pos.comp=[4,2];dados([[15,20],[1,20],[6,6],[6,6],[6,6],[6,6]]);attack(cm.en[0],'m');return lg().some(l=>/furtivo: \+18/.test(l))},con([4,3,'1'],[4,4,'J'])),true,'El pícaro hace ataque furtivo al flanquear');
 eq(await J(f=>{const r=[];for(const L of [1,5]){const cm=pj('barb',L,['orco','orco'],f);r.push(eMod(cm.en[0],'p').b)}return r},con([4,3,'1'],[4,4,'J'],[4,5,'2'])),[2,0],'Los enemigos te flanquean; al bárbaro de nivel 5, no');
 eq(await J(f=>{const cm=pj('expl',1,['orco'],f);const a=posMod(cm.en[0],'r');S.g.comp=5;cm.pos.comp=[7,3];return[a.ac,a.b,posMod(cm.en[0],'r').b]},con([1,3,'J'],[4,3,'o'],[6,3,'1'])),[4,0,-4],'Disparar: cobertura +4 a la CA y −4 si tu aliado está pegado al objetivo');
 eq(await J(f=>{const cm=pj('guer',1,['orco'],f);S.c.race='humano';const spd=pSpd(),c=chargeOf(pPos(),cm.en[0].p,8,'p');dados([[10,20]]);pAct('carga');return[spd,c.cost,pPos(),S.g.cb.carga||0,lg().find(l=>/^Ataque/.test(l)).includes('d20 (10) +5')]},con([1,3,'J'],[7,3,'1'])),[4,5,[6,3],0,true],'Carga del guerrero con cota de escamas (6 m): 5 casillas, +2 al ataque');
 eq(await J(f=>{const cm=pj('barb',1,['orco'],f);return[!!chargeOf(pPos(),cm.en[0].p,16,'p'),pSpd()]},con([1,3,'J'],[4,3,','],[7,3,'1'])),[false,8],'No se carga por terreno difícil; el bárbaro corre 12 m');
 eq(await J(f=>{pj('guer',1,['orco'],f);const c=S.c;return['humano','enano','mediano'].map(r=>{c.race=r;return[speedOf(c),pSpd()]})},con([1,3,'J'],[7,3,'1'])),[[6,4],[6,4],[4.5,3]],'Velocidad con armadura intermedia: humano 6 m, enano 6 m, mediano 4,5 m');

 console.log('3. Ataques de oportunidad y movimiento');
 eq(await J(f=>{const o=(x,y)=>{pj('barb',1,['orco'],f);return movOpts(x,y).map(z=>[z.k,z.pr||0])};return[o(3,3),o(1,3),o(7,3)]},con([4,3,'J'],[5,3,'1'])),[[['paso',0]],[['mover',1],['retirada',0]],[['mover',1],['retirada',0]]],'Paso de 1,5 m sin provocar; moverse más provoca o se puede uno retirar');
 eq(await J(f=>{const cm=pj('barb',1,['orco'],f);cm.sel=[1,3];fijo(.5);const h=S.g.hp;doMove('mover');return[pPos(),cm.t.mv,cm.t.ac,lg().filter(l=>/ataque de oportunidad/.test(l)).length,S.g.hp<h||lg().some(l=>/fallo/.test(l))]},con([4,3,'J'],[5,3,'1'])),[[1,3],2,0,1,true],'Alejarte provoca un ataque y te queda la acción');
 eq(await J(f=>{const cm=pj('barb',1,['orco'],f);cm.sel=[1,3];fijo(.5);window.EA=enemiesAct;enemiesAct=()=>{};doMove('retirada');enemiesAct=EA;return[pPos(),lg().filter(l=>/oportunidad/.test(l)).length,cm.rnd]},con([4,3,'J'],[5,3,'1'])),[[1,3],0,2],'Retirarse no provoca al salir y gasta el turno');
 eq(await J(f=>{const cm=pj('pica',1,['orco'],f,{ranks:{pir:4}});cm.sel=[4,1];const op=movOpts(4,1).map(z=>z.k);dados([[19,20]]);doMove('pirueta');return[op.includes('pirueta'),pPos(),lg().filter(l=>/oportunidad/.test(l)).length]},con([4,3,'J'],[5,3,'1'])),[true,[4,1],0],'Piruetas CD 15 evita el ataque');
 eq(await J(f=>{const cm=pj('expl',1,['orco','orco'],f);fijo(.5);pAct('ran');const a=lg().filter(l=>/oportunidad/.test(l)).length;return[a,cm.t.ac]},con([4,3,'J'],[5,3,'1'],[3,3,'2'])),[2,1],'Disparar con dos enemigos encima provoca dos ataques, uno de cada uno');
 eq(await J(f=>{const r=[];for(const u of [19,2]){const cm=pj('mago',1,['orco'],f);S.c.spells=['proy'];S.g.used={0:0,1:0,d:0};dados([[u,20]]);pAct('cast','proy');r.push([200-cm.en[0].hp>0,S.g.used[1]])}return r},con([4,3,'J'],[5,3,'1'])),[[true,1],[false,1]],'Lanzar a la defensiva: Concentración CD 16; si falla, se pierde el conjuro');
 eq(await J(f=>{const cm=pj('barb',1,['kobold'],f);const e=cm.en[0];e.hp=200;fijo(.5);walkE(e,[[5,3],[6,3],[7,3]]);const a=lg().filter(l=>/^Ataque de oportunidad/.test(l)).length;walkE(e,[[7,3],[6,3]]);cm.en[0].p=[5,3];walkE(e,[[5,3],[6,3],[7,3]]);return[a,lg().filter(l=>/^Ataque de oportunidad/.test(l)).length]},con([4,3,'J'],[5,3,'1'])),[1,1],'Tú también atacas al que huye por delante, una vez por asalto');
 eq(await J(f=>{const cm=pj('barb',1,['lobo'],f);S.g.cb.prone=1;fijo(.5);startTurn();return[S.g.cb.prone,cm.t.mv,lg().some(l=>/oportunidad/.test(l))]},con([4,3,'J'],[5,3,'1'])),[0,2,true],'Levantarse gasta el movimiento y provoca');
 eq(await J(f=>{const cm=pj('barb',1,['orco'],f);S.c.auto=false;fijo(.1);const r0=cm.rnd;pAct('mel');const a=[cm.rnd===r0,cm.t.ac];cm.sel=[4,4];doMove('paso');return[...a,cm.rnd]},con([4,3,'J'],[5,3,'1'])),[true,1,2],'Después de atacar todavía puedes dar un paso; luego actúan los enemigos');

 console.log('4. Enemigos');
 eq(await J(f=>{const cm=pj('barb',1,['zombi'],f),n=()=>lg().filter(l=>/te ataca/.test(l)).length;fijo(.1);eTurn(cm.en[0]);const a=n();eTurn(cm.en[0]);return[a,n()]},con([1,3,'J'],[2,3,'o'],[7,3,'1'])),[0,1],'El zombi solo tiene una acción: un turno se mueve y al siguiente ataca');
 eq(await J(f=>{const cm=pj('barb',1,['goblin','goblin'],f);fijo(.1);eTurn(cm.en[1]);return[flankE(cm.en[1].p,pPos(),cm.en[1]),lg().some(l=>/flanquea/.test(l))]},con([4,3,'J'],[4,2,'1'],[8,5,'2'])),[true,true],'Los goblins buscan flanquearte');
 eq(await J(f=>{const cm=pj('barb',1,['goblin'],f),e=cm.en[0];fijo(.1);eTurn(e);const a=lg().some(l=>/jabalina/.test(l));eTurn(e);eTurn(e);return[a,e.am]},con([1,3,'J'],[4,0,'x'],[4,1,'x'],[4,2,'x'],[4,3,'x'],[4,4,'x'],[4,5,'x'],[4,6,'x'],[4,7,'m'],[8,3,'1'])),[true,0],'Si no llega hasta ti, el goblin lanza sus dos jabalinas');
 eq(await J(f=>{const cm=pj('drui',1,['orco','orco'],f,{comp:0});fijo(0);S.c.spells=['enmar'];cm.ar={id:'enmar',c:[4,3]};cast('enmar');cm.ar=null;const a=cm.en.map(e=>e.st.enm);const q=cm.en[0].p.slice();cm.en[0].am=0;eTurn(cm.en[0]);return[a,samePos(q,cm.en[0].p),lg().at(-1).includes('forcejea')]},con([1,3,'J'],[7,3,'1'],[7,5,'2'])),[[1,1],true,true],'Enmarañar deja a los enemigos sin moverse');
 eq(await J(f=>{const cm=pj('barb',1,['morvan'],f),e=cm.en[0];fijo(.1);eTurn(e);const a=cm.ms;eTurn(e);return[a,cm.ms,mdist(e.p,pPos())<=3]},con([1,3,'J'],[8,3,'1'])),[1,2,true],'Morvan lanza Causar miedo a 9 m y se acerca a 4,5 m para Manos ardientes');

 console.log('5. Áreas');
 eq(await J(f=>{const cm=pj('mago',5,['orco','orco'],f);const ar=areaCells('manos',[3,3]);const l=areaCells('relamp',[7,3]);return[ar.length,ar.every(c=>c[0]>1),l.map(c=>c[0]),inArea('bola',[7,3],[4,3]),inArea('bola',[7,3],[2,3])]},con([1,3,'J'],[7,3,'1'],[7,5,'2'])),[7,true,[2,3,4,5,6,7,8],true,false],'Cono de 4,5 m, línea hasta el borde y radio de 6 m');
 eq(await J(f=>{const cm=pj('mago',5,['orco','orco'],f);S.c.spells=['bola'];S.g.used={0:0,1:0,2:0,3:0,d:0};pAct('cast','bola');const ap=!!cm.aim,h=aimHits('bola',cm.aim.c);cm.aim.c=[4,3];dados([[6,6],[6,6],[6,6],[6,6],[6,6],[1,20],[1,20],[1,20]]);const hp=S.g.hp;pAct('aimgo');return[ap,h.en.length,h.me,hp-S.g.hp,cm.en.map(e=>200-e.hp)]},con([1,3,'J'],[7,3,'1'],[7,4,'2'])),[true,2,[],30,[30,30]],'Bola de fuego: apunta sola sin tocarte; mal apuntada, también te quema');
 eq(await J(f=>{const cm=pj('mago',1,['goblin','goblin'],f);S.c.spells=['dormir'];cm.ar={id:'dormir',c:[1,6]};fijo(0);cast('dormir');cm.ar=null;return cm.en.map(e=>e.st.sleep?1:0)},con([4,3,'J'],[1,6,'1'],[8,1,'2'])),[1,0],'Dormir solo afecta a los que están en el área');

 console.log('6. Mapas de la aventura y del DM');
 eq(await J(()=>Object.keys(MAPS).filter(k=>k!=='prueba').map(k=>{const m=mapOf(k),r=reach(m,m.j,Infinity);return m.f.every(x=>x.length===m.w)&&m.en.every(e=>r.can(...e))&&(!m.js||r.can(...m.js))&&m.w<=10&&m.h<=12||k}).filter(x=>x!==true)),[],'Los mapas del molino y de la campaña están bien formados y se llega a todos los enemigos');
 eq(await J(()=>{const P=x=>{const r=parseMap(x);return[!!r.map,!!r.err]};const f=['#########','#.A.....#','#..o.o..#','#.......#','#.......#','#...J...#','#########'],pt=[{letra:'A',nombre:'Altar',tipo:'objeto'}];
  return[P({filas:f,ambiente:'cueva',puntos:pt}),P({filas:f.map(r=>r.replace('J','.')),puntos:pt}),P({filas:['###','#J#','###'],puntos:[]}),P({filas:[...f.slice(0,1),'##A######','#########',...f.slice(3)],puntos:pt}),P({filas:f.map((r,i)=>i===3?r+'...':r)}),P({}),P({filas:'x'})]}),[[true,false],[true,true],[false,true],[true,true],[true,true],[false,true],[false,true]],'Los mapas del DM con fallos se detectan y, si se puede, se arreglan');
 eq(await J(()=>{libre();let mal=0;for(let k=0;k<300;k++){const m=genMap(Object.keys(AMB)[k%6]),n=1+k%4,sur=k%5===0,l=placeFoes(m,m.j,n,sur,k%3?[]:[[0,0],[8,8]]),r=reach(m,m.j,Infinity);if(l.length!==n||l.some((a,i)=>samePos(a,m.j)||!r.can(...a)||l.some((b,j)=>j>i&&samePos(a,b))))mal++}return mal}),0,'300 mapas al azar: los enemigos salen en casillas libres, distintas y alcanzables');

 console.log('7. Memoria');
 eq(await J(()=>{const g={};memSave(g,{personas:[{nombre:'Ruy el Tuerto',actitud:'hostil',nota:'Capataz.'}],promesas:[{texto:'Devolver el anillo a Ruy'}],hechos:['La mina ardió.'],hilos:'El anillo está maldito'},'Mina');memSave(g,{personas:[{nombre:'ruy el tuerto',actitud:'amistoso',nota:'Capataz. Le salvó la vida.'}],promesas:[{numero:1,estado:'cumplida'}],hechos:['La mina ardió.']},'Mina');const m=g.mem;return[m.pnj.length,m.pnj[0].act,m.pnj[0].t,m.pro.map(p=>p.e),m.hec.length,/anillo está maldito/.test(memText(g))]}),[1,'amistoso','Capataz. Le salvó la vida.',['cumplida'],1,true],'Actualiza a quien ya conoce, cierra promesas y no repite hechos');
 eq(await J(()=>{const g={};for(let k=0;k<60;k++)memSave(g,{personas:[{nombre:'P'+k,nota:'x'.repeat(400)}],promesas:[{texto:'Promesa '+k,estado:k===0?'abierta':'cumplida'}],hechos:['h'+k]});for(let k=0;k<20;k++)memAdv(g,'A'+k,'y'.repeat(900),'lograda');const m=g.mem;return[m.pnj.length,m.pro.length,m.pro[0].t,m.hec.length,m.av.length,memText(g).length<18000]}),[24,20,'Promesa 0',24,12,true],'La memoria tiene tope y conserva las promesas pendientes');
 eq(await J(()=>{const c=newChar();c.name='Mem';c.cls='guer';defaultBase(c);S={screen:'play',step:0,c,g:null};newGame();S.g.f.rindio=1;go('final');const a=S.g.mem.av.length,n=S.g.mem.pnj.map(p=>p.n);newGame(S.g.xp);const b=S.g.mem.av.length;render();const d=!!document.querySelector('.diary');act('retry');const e=S.g.mem.av.length;S.confirm=1;act('reset');S.c=c;newGame();return[a,n,b,d,e,S.g.mem.av.length]}),[1,['Irene Malvar','Tomé y Lía','Morvan'],1,true,1,0],'El molino queda en el diario, pasa a la aventura siguiente y se borra al crear otro personaje');

 console.log('8. Combates al azar en todos los mapas');
 const r=await J(()=>{libre();const S0={n:0,atasco:0,raros:[],usados:{},vict:0};const F=['lobo','gob','gobS','esq','esqS','jefe','jefeS','jefeR','dm'],KC=Object.keys(CL),t0=performance.now();
  for(let v=0;v<330&&performance.now()-t0<30000;v++){const cls=KC[v%KC.length],L=1+v%5,al=CL[cls].al[v%CL[cls].al.length],c=newChar();c.name='Azar';c.cls=cls;defaultBase(c);c.al=al;c.lvl=L;c.hpL=Array(L-1).fill(5);c.race=Object.keys(RACES)[v%7];c.auto=v%4===0;c.ranks={pir:4};c.defc=v%3>0;if(cls==='cler')c.domain=Object.keys(DOM)[v%4];
   S={screen:'play',step:0,c,g:null};newGame();c.spells=[0,1,2,3].flatMap(l=>spellPool(c,l));let f=F[v%F.length];
   if(f==='dm'){const g=S.g;g.node='libre';const ks=Object.keys(LIB_FOES);const en=[0,1,2].map(i=>ks[(v*3+i*5)%ks.length]),map=genMap();g.lib={n:1,h:[],ops:[],map,fight:{en,sur:v%2===0,pos:placeFoes(map,map.j,3,v%2===0)}};f=v%2===0?'libreS':'libre'}
   startFight(f);let k=0;for(;k<1500&&S.g.cmb&&!S.g.over;k++){const g=S.g;g.hp=Math.max(g.hp,25);g.used={0:0,1:0,d:0};if(Math.random()<.25&&knownSpells(c).length)g.cmb.menu='sp';render();
     const q=[...document.querySelectorAll('.acts .act:not([disabled])')].filter(x=>x.dataset.a!=='endt'||Math.random()<.25),mc=[...document.querySelectorAll('.mc:not([tabindex])')];const x=mc.length&&Math.random()<.35?mc[Math.floor(Math.random()*mc.length)]:q[Math.floor(Math.random()*q.length)];if(!x){pAct('endt');continue}
     S0.usados[x.dataset.a+(x.dataset.a==='mvgo'?':'+x.dataset.v:'')]=1;x.click();S0.n++;const cm=S.g.cmb;if(!cm||S.g.over)continue;
     const oc=[...mine().map(z=>cm.pos[z]),...active().map(e=>e.p)].map(String);if(new Set(oc).size!==oc.length)S0.raros.push(f+' casilla compartida: '+oc.join(' ')+' · '+cm.lg.slice(-4).join(' | '));if(oc.some(z=>{const[a,b]=z.split(',').map(Number);return T(cm.map,a,b).solid}))S0.raros.push('dentro de un muro');
     if(/NaN|undefined|\[object/.test(document.querySelector('.scene').innerHTML))S0.raros.push('texto raro '+f);if(active().some(e=>!Number.isFinite(e.hp))||!Number.isFinite(S.g.hp))S0.raros.push('PG')}
   if(k>=1500)S0.atasco++;else S0.vict++}
  return{...S0,raros:S0.raros.slice(0,4),usados:Object.keys(S0.usados).sort()}});
 ok(r.n>1500&&!r.raros.length&&!r.atasco,`${r.vict} combates, ${r.n} acciones, sin casillas compartidas ni bloqueos`+(r.raros.length||r.atasco?' · '+JSON.stringify(r):''));
 ok(['aimgo','cell','mvgo:mover','mvgo:paso','mvgo:retirada','mvgo:doble','mvgo:pirueta','endt'].every(k=>r.usados.includes(k)),'se han usado todas las formas de moverse: '+r.usados.filter(k=>/mv|aim|carga|cell/.test(k)).join(', '));
 ok(await J(()=>document.documentElement.scrollWidth<=390),'en móvil no hay desbordamiento horizontal');
 ok(!errs.length,'sin errores en la consola'+(errs.length?': '+[...new Set(errs)].slice(0,5).join(' | '):''));
 await b.close();srv.close();console.log(fallos?`\n${fallos} comprobaciones fallaron.`:'\nTodas las comprobaciones pasaron.');process.exit(fallos?1:0)})();
