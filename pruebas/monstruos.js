/* Pruebas de los monstruos de VD 1 a 5 (js/monstruos.js): aptitudes especiales con dados fijados,
   tipos de energía, cacerías y combates al azar.
   Uso: node pruebas/monstruos.js [semilla]   (requiere el paquete "playwright" con Chromium)
        node pruebas/monstruos.js --balance   juega cada cacería con todas las clases y cuenta victorias */
const {chromium}=require('playwright');
const {servir}=require('./servidor.js');
const BAL=process.argv.includes('--balance');
let fallos=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fallos++};
const eq=(a,x,m)=>{const A=JSON.stringify(a),X=JSON.stringify(x);ok(A===X,`${m}: ${A}`+(A===X?'':` (esperado ${X})`))};
(async()=>{const srv=await servir(require('path').resolve(__dirname,'..'));const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push(m.text())});
 await p.route(/fonts|cdnjs/,r=>r.abort());await p.addInitScript(()=>localStorage.setItem('cripta35-dados','off'));await p.goto(srv.url+'/index.html');
 await p.evaluate(semilla=>{let a0=semilla>>>0;const azar=()=>{a0=(a0+0x6D2B79F5)>>>0;let t=a0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
  window.libre=()=>{Math.random=azar};window.fijo=u=>{Math.random=()=>u};
  window.dados=l=>{l=l.slice();Math.random=()=>{const x=l.shift();return x?(x[0]-.5)/x[1]:.5}};
  window.crea=(cls,L,o={})=>{const c=newChar();c.name='Prueba';c.cls=cls;defaultBase(c);c.al=CL[cls].al.includes('N')?'N':CL[cls].al[0];c.lvl=L;c.hpL=Array(L-1).fill(Math.ceil(CL[cls].dg*.75));c.hero=true;Object.assign(c,o);return c};
  window.pj=(cls,L,en,filas,o={})=>{S={screen:'play',step:0,c:crea(cls,L,o),g:null};newGame();MAPS.prueba={n:'Prueba',amb:'mazmorra',f:filas};FIGHTS.prueba={en:()=>en,win:'cruce',map:'prueba',sur:1};fijo(.999);const g=S.g;g.comp=0;
   startFight('prueba');g.cmb.en.forEach(e=>{const E=EN[e.k];e.hp=e.max=E.hp;e.reg=E.reg});Object.assign(g.cmb,{sur:false,flat:false,pr:1,lg:[]});g.hp=500;return g.cmb};
  window.lg=()=>S.g.cmb.lg;window.hay=r=>lg().filter(l=>r.test(l)).length},+process.argv[2]||1);
 const J=(f,a)=>p.evaluate(f,a);
 const con=(...l)=>{const f=Array(8).fill('.........').map(r=>[...r]);for(const [x,y,c] of l)f[y][x]=c;return f.map(r=>r.join(''))};
 const junto=con([4,3,'J'],[5,3,'1']),a2=con([4,3,'J'],[6,3,'1']),lejos=con([1,3,'J'],[8,3,'1']);

 if(BAL){console.log('Victorias de un jugador simple (ataca, lanza su mejor conjuro, bebe pociones), en %');
  const T=await J(()=>{render=()=>{};libre();const R=[],t0=performance.now();const best=['bola','relamp','llamarRel','rayoAbr','luzAbr','proy','manos'];
   for(const z of CAZAS)for(const L of [z.nv-1,z.nv,5].filter((x,i,A)=>x>0&&A.indexOf(x)===i)){const o={};let tot=0,vic=0;
    for(const cls of Object.keys(CL)){let w=0;const n=20;for(let i=0;i<n;i++){const c=crea(cls,L,{ranks:{cnc:4},auto:true,feats:['guer','barb','pala','cler','monk'].includes(cls)?['poder','soltura','dureza']:['dureza','inic','bocajarro']});if(cls==='cler')c.domain='guerra';S={screen:'play',step:0,c,g:null};newGame();c.spells=[0,1,2,3].flatMap(l=>spellPool(c,l));S.g.hp=maxHp();S.g.f.caza=z.id;S.g.node='caza_sitio';startFight('caza_'+z.id);
      for(let k=0;k<120&&S.g.cmb&&!S.g.over;k++){const g=S.g,cm=g.cmb,C=calc(c,g),e=tgtE(),q=cm.en.find(x=>quemaPlan(x));
       if(cm.t.ac){pAct('endt');continue}
       if(q&&d(2)===1){pAct('quemar',String(q.id));continue}
       if(cls==='barb'&&!g.cb.rage&&g.uses.rage>0){pAct('rage');continue}
       if(g.hp<maxHp()*.35&&g.pots>0&&!threats().length){pAct('pot');continue}
       const s=best.find(id=>c.spells.includes(id)&&canCast(id)&&!spWhy(id,e));
       if(s){pAct('cast',s);if(cm.aim){if(aimOk(cm.aim.id,cm.aim.c)&&aimHits(cm.aim.id,cm.aim.c).en.length)pAct('aimgo');else{pAct('aimx');pAct('endt')}}continue}
       const m=melPlan(e);if(cls==='pica'&&m.k==='aqui'&&!e.st.feint&&(!e.und||e.ment)&&k%2){pAct('feint');continue}const weak=['mago','hech','expl'].includes(cls);
       if(C.rw&&los(pPos(),e.p)&&(weak&&!threats().length||m.k==='no'||m.k==='avanza')){pAct('ran');continue}
       if(m.k==='no'){pAct('endt');continue}
       pAct(cls==='monk'&&m.k==='aqui'&&!cm.t.mv?'flu':cls==='pala'&&g.uses.smite>0&&m.k==='aqui'?'smite':'mel')}
      if(!S.g.cmb&&!S.g.over&&S.g.hp>0)w++}
     o[cls]=Math.round(w/n*100);tot+=n;vic+=w}
    R.push([z.id,'nv'+L+(L===z.nv?'*':''),Math.round(vic/tot*100),JSON.stringify(o).replace(/["{}]/g,'')])}
   R.push([Math.round(performance.now()-t0)+' ms']);return R});
  T.forEach(r=>console.log(r.join('  ')));console.log(errs.slice(0,3).join('\n'));await b.close();srv.close();return}

 console.log('1. Alcance y ataques');
 eq(await J(([a,b])=>{const r=[];for(const k of ['ogro','orco']){const cm=pj('guer',5,[k],b);r.push(threats().length,threats([5,3]).length)}return r},[junto,a2]),[1,1,0,1],'El ogro amenaza a 3 m; el orco, solo a 1,5 m');
 eq(await J(f=>{const cm=pj('barb',5,['ogro'],f);fijo(.1);cm.sel=[4,3];doMove('mover');const a=hay(/ataque de oportunidad/);pj('barb',5,['ogro'],f);S.g.cmb.pos.p=[6,3];S.g.cmb.sel=[7,3];doMove('paso');return[a,hay(/oportunidad/)]},con([1,3,'J'],[8,3,'1'])).then(async r=>[r[0],r[1]]),[0,0],'Fuera de su alcance no provocas, y un paso de 1,5 m tampoco');
 eq(await J(f=>{const cm=pj('barb',5,['ogro'],f);fijo(.1);pAct('mel');return[hay(/ataque de oportunidad/),mAdj(pPos(),cm.en[0].p)]},con([1,3,'J'],[6,3,'1'])),[1,true],'Acercarte a un ogro atravesando su alcance provoca un ataque');
 eq(await J(f=>{const cm=pj('guer',5,['trol'],f);dados([[15,20],[3,6],[15,20],[3,6],[15,20],[3,6],[2,6],[2,6]]);const h=S.g.hp;eTurn(cm.en[0]);return[hay(/te ataca con/),hay(/desgarra/),h-S.g.hp,cm.en[0].p]},a2),[3,1,9+9+6+7,[6,3]],'Trol a 3 m: dos garras, mordisco y desgarramiento (en heroico, la mitad de 2d6+9)');
 eq(await J(f=>{const cm=pj('guer',5,['trol'],f);dados([[15,20],[3,6],[2,20]]);eTurn(cm.en[0]);return[hay(/te ataca/),hay(/desgarra/)]},lejos),[1,0],'Si está lejos, el trol carga y solo da un golpe');
 eq(await J(f=>{const cm=pj('guer',5,['minotauro'],f);dados([[15,20],[3,6],[3,6],[3,6],[3,6]]);const h=S.g.hp;eTurn(cm.en[0]);return[hay(/carga contra/),hay(/con los cuernos: d20 \(15\) \+11/),h-S.g.hp]},con([1,3,'J'],[7,3,'1'])),[1,1,18],'El minotauro carga con los cuernos: 4d6+6');
 eq(await J(f=>{const cm=pj('guer',5,['huargo'],f);S.c.race='humano';dados([[15,20],[3,6],[15,20],[5,20]]);eTurn(cm.en[0]);return[S.g.cb.prone,hay(/El huargo te derriba \(18/)]},junto),[1,1],'El huargo derriba con +3');

 console.log('2. Aptitudes especiales');
 eq(await J(f=>{const r=[];for(const [race,hero] of [['humano',true],['elfo',true],['humano',false]]){const cm=pj('guer',5,['necrofago'],f,{race,hero});dados([[19,20],[3,6],[2,20],[3,4]]);eHit(cm.en[0],'p');r.push(S.g.cb.par||0)}return r},junto),[1,0,4],'Parálisis del necrófago: un turno en heroico, 1d4+1 en estricto; los elfos son inmunes');
 eq(await J(f=>{const cm=pj('guer',5,['necrario'],f,{race:'elfo'});dados([[19,20],[3,8],[2,20]]);eHit(cm.en[0],'p');return S.g.cb.par||0},junto),1,'La del necrario también afecta a los elfos');
 eq(await J(f=>{const cm=pj('guer',5,['necrofago'],f),ac=calc(S.c,S.g).ac,des=calc(S.c).m.des;S.g.cb.par=1;const p=calc(S.c,S.g).ac;fijo(.1);const r=cm.rnd;startTurn();return[ac-p>=9+0*des,S.g.cb.par,cm.rnd-r,cm.t.ac]},junto),[true,0,1,0],'Paralizado: sin Destreza, −4 a la CA, y pierde un turno');
 eq(await J(f=>{const cm=pj('guer',5,['necrofago'],f);dados([[19,20],[3,6],[2,20]]);cm.sel=[1,3];doMove('mover');return[pPos(),cm.rnd,S.g.cb.par||0,cm.t.ac]},junto),[[4,3],2,0,0],'Si te paralizan al moverte, te quedas ahí y acaba tu turno');
 eq(await J(f=>{const cm=pj('mago',5,['tumulario'],f),a=calc(S.c,S.g),h=S.g.hp,u=S.g.used[3]||0;dados([[19,20],[3,4]]);eHit(cm.en[0],'p');const b=calc(S.c,S.g);return[S.g.neg,h-S.g.hp,a.hpMax-b.hpMax,a.ma-b.ma,a.fo-b.fo,(S.g.used[3]||0)-u,cm.en[0].hp]},junto),[1,9,5,1,1,1,31],'Consunción de energía: −5 PG, −1 a todo, un espacio de nivel 3 y +5 PG para el tumulario');
 eq(await J(f=>{const r=[];for(const hero of [true,false]){const cm=pj('guer',2,['tumulario'],f,{hero});for(let k=0;k<4;k++){dados([[19,20],[3,4]]);eHit(cm.en[0],'p')}r.push(S.g.neg,S.g.hp<=-10)}return r},junto),[1,false,2,true],'En estricto, tantos niveles negativos como niveles te matan; en heroico no');
 eq(await J(f=>{const r=[];for(const hero of [true,false]){pj('guer',5,['tumulario'],f,{hero});S.g.neg=2;S.g.cmb.en[0].hp=0;checkEnd();r.push(S.g.neg||0);rest();r.push(S.g.neg||0)}return r},junto),[0,0,2,0],'Se pasan al ganar (heroico) o al descansar (estricto)');
 eq(await J(f=>{const cm=pj('guer',5,['necrario'],f),a=calc(S.c,S.g);dados([[2,20]]);hedor(cm.en[0]);const b=calc(S.c,S.g);hedor(cm.en[0]);return[a.ma-b.ma,a.mw.st-b.mw.st,a.vo-b.vo,hay(/hedor/)]},a2),[2,2,2,1],'Hedor: −2 a todo, una sola salvación');
 eq(await J(f=>{const r=[];for(const cls of ['guer','pica']){const cm=pj(cls,5,['caninf'],f);dados([[4,4],[4,4],[6,6],[4,6],[19,20]]);const h=S.g.hp;eTurn(cm.en[0]);r.push(h-S.g.hp,cm.en[0].st.ali);dados([[15,20],[4,8],[3,6]]);const j=S.g.hp;eTurn(cm.en[0]);r.push(j-S.g.hp)}return r},junto),[5,8,8,0,8,8],'Aliento: 2d6, Reflejos mitad, evasión del pícaro; luego muerde (+1d6 de fuego)');

 console.log('3. Energía y regeneración');
 eq(await J(f=>{const cm=pj('mago',5,['caninf'],f),e=cm.en[0];e.hp=e.max=200;hurtE(e,10,'fuego');const a=200-e.hp;hurtE(e,10,'frio');return[a,200-e.hp]},junto),[0,15],'Can del infierno: inmune al fuego, ×1,5 con el frío');
 eq(await J(f=>{const cm=pj('guer',5,['trol'],f),e=cm.en[0];hurtE(e,20,'c');hurtE(e,10,'fuego');regen(e);const a=e.hp;for(let k=0;k<9;k++)regen(e);return[a,e.hp]},junto),[38,53],'El trol cura 5 PG por asalto, pero no el daño de fuego');
 eq(await J(f=>{const cm=pj('guer',5,['trol','goblin'],f),e=cm.en[0];hurtE(e,70,'c');const a=[caido(e),active().length];e.hp=-7;const t=[regen(e),caido(e),regen(e),caido(e)];return[...a,...t,e.hp]},con([4,3,'J'],[5,3,'1'],[8,7,'2'])),[true,1,true,true,true,false,3],'Cae por daño normal, sigue en el suelo y se levanta');
 eq(await J(f=>{const cm=pj('guer',5,['trol','goblin'],f),e=cm.en[0];hurtE(e,70,'c');fijo(.1);render();const btn=!!document.querySelector('[data-a=quemar]:not([disabled])');pAct('quemar','0');return[btn,e.st.muerto,!!S.g.cmb]},con([1,3,'J'],[4,3,'1'],[8,7,'2'])),[true,1,true],'Se le puede quemar con una antorcha');
 eq(await J(f=>{pj('guer',5,['trol'],f);const x=S.g.xp;hurtE(S.g.cmb.en[0],70,'c');const w=checkEnd();return[w,S.g.xp-x]},junto),[true,1500],'Sin nadie más en pie, lo quemas y termina el combate');
 eq(await J(f=>{const cm=pj('mago',5,['trol','goblin'],f),e=cm.en[0];hurtE(e,70,'c');cm.ar={id:'bola',c:[5,3]};fijo(.5);cast('bola');cm.ar=null;return e.st.muerto},con([0,7,'J'],[5,3,'1'],[6,3,'2'])),1,'Una bola de fuego consume al trol caído');
 eq(await J(f=>{const cm=pj('guer',5,['trol','goblin'],f),e=cm.en[0];e.hp=-2;cm.pos.p=e.p.slice();regen(e);return samePos(e.p,cm.pos.p)},con([4,3,'J'],[5,3,'1'],[8,7,'2'])),false,'Si estás en su casilla, se levanta en la de al lado');
 eq(await J(f=>{const cm=pj('mago',5,['esq'],f),e=cm.en[0];e.hp=e.max=200;S.c.hero=false;hurtE(e,10,'acido');hurtE(e,10,'e');hurtE(e,10,'c');return 200-e.hp},junto),25,'La reducción de daño solo cuenta contra armas');

 eq(await J(f=>{const cm=pj('guer',5,['trol'],f),e=cm.en[0];S.g.cb.brea=1;dados([[15,20],[4,8],[3,6]]);attack(e,'m');const a=e.let;e.hp=1;attack(e,'m');return[a,caido(e),e.st.muerto]},junto),[3,false,1],'La brea ardiendo suma fuego a tus golpes y remata al trol');
 eq(await J(()=>[true,false].map(hero=>{S={screen:'play',step:0,c:crea('guer',5,{hero}),g:null};newGame();fijo(.999);startFight('caza_cienaga');const a=S.g.cmb.en[0],r=[a.max,a.reg];startFight('caza_loma');return[...r,S.g.cmb.en[0].max]})),[[42,3,30],[63,5,30]],'En heroico los de VD 3 o más tienen dos tercios de los PG; en estricto, los del SRD');

 console.log('4. Cacerías y DM');
 eq(await J(()=>CAZAS.map(z=>{const m=mapOf('c_'+z.id),r=reach(m,m.j,Infinity);return m.f.every(x=>x.length===m.w)&&m.w<=10&&m.h<=12&&m.en.length>=z.en.length&&m.en.every(e=>r.can(...e))&&r.can(...m.js)&&z.en.every(k=>EN[k]&&FOE_SVG[k])}).every(Boolean)),true,'Los ocho mapas están bien formados y se llega a todos los enemigos');
 eq(await J(()=>{S={screen:'play',step:0,c:crea('guer',5),g:null};newGame();go('intro');const i=N.intro.o().some(o=>/tablón/.test(o.l));go('caza');const n=N.caza.o().length;N.caza.o()[0].run();const node=S.g.node;fijo(.999);startFight('caza_cementerio');const g=S.g,o=g.gold;g.cmb.en.forEach(e=>e.hp=0);checkEnd();act('cont');act('retry');return[i,n,node,S.g.node,S.g.gold-o,S.g.f.cazas,S.g.mem.av.length,N.caza.o()[0].sub.startsWith('Hecha')]}),[true,10,'caza_sitio','caza_fin',60,['cementerio'],1,true],'Del tablón al combate y al cobro, una sola vez');
 eq(await J(()=>[1,2,3,5].map(L=>{S.c=crea('guer',L);return['ogro','minotauro','trol'].filter(k=>libFoes().includes(k)).length})),[0,1,2,3],'El DM solo ve los monstruos que caben en un encuentro de ese nivel');
 eq(await J(()=>Object.keys(LIB_FOES).every(k=>EN[k]&&FOE_SVG[k]&&TAC[k])),true,'Todos los monstruos tienen datos, dibujo y táctica');

 console.log('5. Combates al azar');
 await p.addStyleTag({content:'#app.oculto{display:none}'});
 const r=await J(()=>{app.classList.add('oculto');libre();const O={n:0,atasco:0,vict:0,muertes:0,raros:[],usados:{},vio:{}},KC=Object.keys(CL),t0=performance.now();
  for(let v=0;v<300&&performance.now()-t0<25000;v++){const cls=KC[v%KC.length],L=2+v%4,c=crea(cls,L,{al:CL[cls].al[v%CL[cls].al.length],race:Object.keys(RACES)[v%7],auto:v%4===0,hero:v%3>0,ranks:{pir:4},defc:v%3>0});if(cls==='cler')c.domain=Object.keys(DOM)[v%4];
   S={screen:'play',step:0,c,g:null};newGame();c.spells=[0,1,2,3].flatMap(l=>spellPool(c,l));const z=CAZAS[(v*3)%CAZAS.length];if(z.id==='cienaga')FIGHTS.caza_cienaga.en=FIGHTS.caza_cienagaS.en=()=>['trol','orco'];S.g.f.caza=z.id;S.g.node='caza_sitio';startFight('caza_'+z.id+(v%5===0?'S':''));if(v%2)S.g.cb.brea=0;let k=0;
   for(;k<1500&&S.g.cmb&&!S.g.over;k++){const g=S.g;if(v%6)g.hp=Math.max(g.hp,60);g.used={0:0,1:0,d:0};if(v%6&&g.neg>1)g.neg=1;if(Math.random()<.25&&knownSpells(c).length)g.cmb.menu='sp';render();
     const q=[...document.querySelectorAll('.acts .act:not([disabled])')].filter(x=>x.dataset.a!=='endt'||Math.random()<.25),mc=[...document.querySelectorAll('.mc:not([tabindex])')],x=mc.length&&Math.random()<.35?mc[Math.floor(Math.random()*mc.length)]:q[Math.floor(Math.random()*q.length)];if(!x){pAct('endt');continue}
     const qm=document.querySelector('[data-a=quemar]:not([disabled])');if(qm&&Math.random()<.5){O.usados.quemar=1;qm.click();O.n++;continue}
     O.usados[x.dataset.a]=1;x.click();O.n++;const cm=S.g.cmb;if(cm&&v%6)cm.en.forEach(e=>{if(e.hp>4)e.hp=Math.max(1,e.hp-(e.reg?6:e.k==='orco'?0:2))});/* para que todos los combates acaben */for(const [n,re] of [['parálisis',/paralizado/],['energía',/nivel negativo/],['aliento',/cono de fuego/],['hedor',/indispuesto/],['desgarra',/desgarra/],['se levanta',/se levanta!/],['quema',/antorcha/]])if(S.g.log.slice(-12).some(l=>re.test(l)))O.vio[n]=1;
     if(!cm||S.g.over)continue;
     const oc=[...mine().map(z=>cm.pos[z]),...active().map(e=>e.p)].map(String);if(new Set(oc).size!==oc.length)O.raros.push(z.id+' casilla compartida: '+oc.join(' ')+' · '+cm.lg.slice(-4).join(' | '));if(oc.some(z=>{const[a,b]=z.split(',').map(Number);return T(cm.map,a,b).solid}))O.raros.push('dentro de un muro');
     if(cm.t.ac&&!cm.t.mv===false&&!document.querySelector('.act:not([disabled])'))O.raros.push('sin botones '+z.id);
     if(/NaN|undefined|\[object/.test(document.querySelector('.scene').innerHTML))O.raros.push('texto raro '+z.id);if(active().some(e=>!Number.isFinite(e.hp))||!Number.isFinite(S.g.hp))O.raros.push('PG')}
   if(k>=1500)O.atasco++;else if(S.g.over)O.muertes++;else O.vict++}
  app.classList.remove('oculto');render();return{...O,raros:O.raros.slice(0,4),vio:Object.keys(O.vio).sort()}});
 ok(r.vict>40&&!r.raros.length&&!r.atasco,`${r.vict} victorias y ${r.muertes} derrotas, ${r.n} acciones, sin bloqueos`+(r.raros.length||r.atasco?' · '+JSON.stringify(r):''));
 eq(r.vio.length,7,'Han aparecido todas las aptitudes: '+r.vio.join(', '));
 ok(r.usados.quemar,'se ha quemado a un trol caído');
 ok(await J(()=>document.documentElement.scrollWidth<=390),'en móvil no hay desbordamiento horizontal');
 ok(!errs.length,'sin errores en la consola'+(errs.length?': '+[...new Set(errs)].slice(0,5).join(' | '):''));
 await b.close();srv.close();console.log(fallos?`\n${fallos} comprobaciones fallaron.`:'\nTodas las comprobaciones pasaron.');process.exit(fallos?1:0)})();
