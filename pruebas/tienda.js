/* Pruebas de la tienda, el equipo y los objetos mágicos: números del SRD 3.5, quién puede usar
   qué, pergaminos, varitas y pociones, lo que se conserva entre aventuras y combates al azar.
   Uso: node pruebas/tienda.js [semilla]   (requiere el paquete "playwright" con Chromium) */
const {chromium}=require('playwright');
const {servir}=require('./servidor.js');
let fallos=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fallos++};
(async()=>{const srv=await servir(require('path').resolve(__dirname,'..'));const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push(m.text())});
 await p.route(/fonts|cdnjs/,r=>r.abort());
 await p.addInitScript(()=>localStorage.setItem('cripta35-dados','off'));
 await p.addInitScript(semilla=>{let a0=semilla>>>0;const azar=()=>{a0=(a0+0x6D2B79F5)>>>0;let t=a0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
  window.libre=()=>{Math.random=azar};window.fijo=u=>{Math.random=()=>u};
  window.dados=l=>{l=l.slice();Math.random=()=>{const x=l.shift();return x?(x[0]-.5)/x[1]:.5}};
  window.pj=(cls,L,en,o={})=>{const c=newChar();c.name='Prueba';c.cls=cls;defaultBase(c);c.al=CL[cls].al.includes('N')?'N':CL[cls].al[0];c.lvl=L;c.hpL=Array(L-1).fill(4);Object.assign(c,o);
   S={screen:'play',step:0,c,g:null};newGame();if(en){FIGHTS.prueba={en:()=>en,win:'cruce'};fijo(.999);startFight('prueba');S.g.cmb.flat=false;S.g.cmb.en.forEach(e=>{e.hp=e.max=200})}return c};
  window.pon=(...ids)=>ids.forEach(id=>{bagAdd(S.c,id);equip(S.c,id)});
  window.pulsa=(a,v)=>{const e=document.querySelector(`[data-a="${a}"]${v!=null?`[data-v="${v}"]`:''}`);if(!e||e.disabled)return false;e.click();return true}},+process.argv[2]||1);
 await p.goto(srv.url+'/index.html');
 const J=(f,a)=>p.evaluate(f,a);
 const eq=(a,x,m)=>{const s=JSON.stringify(a)===JSON.stringify(x);ok(s,`${m}: ${JSON.stringify(a)}`+(s?'':` (esperado ${JSON.stringify(x)})`))};

 console.log('1. Precios del SRD');
 eq(await J(()=>{pj('cler',5);return['espadaLarga','espadaLarga*','espadaLarga+1','espadaLarga+2','placas','placas*','placas+1','escP+1','p:curarMod','p:heroismo','s:curarLev','s:inmov','v:curarLev'].map(i=>itemOf(i).po)}),[15,315,2315,8315,1500,1650,2650,1157,300,750,25,150,150],'armas, armaduras, pociones, pergaminos y varita de 10 cargas');
 eq(await J(()=>{pj('mago',5);return[itemOf('s:inmov').po,itemOf('s:inmov').cl]}),[375,5],'Inmovilizar persona es de nivel 3 para el mago');

 console.log('2. Lo que cambia en la hoja');
 const dif=(cls,L,ids,o,g)=>J(([cls,L,ids,o,g])=>{const c=pj(cls,L,null,o);Object.assign(S.g,g||{});if(g&&g.cb)S.g.cmb={};const A=calc(c,S.g),v=speedOf(c);pon(...ids);const B=calc(c,S.g),r={};for(const[k,f]of Object.entries({ca:C=>C.ac,toque:C=>C.touch,desp:C=>C.ff,atq:C=>C.ma,dano:C=>C.mw.st,dist:C=>C.ra,ddist:C=>C.rw&&C.rw.st,fo:C=>C.fo,re:C=>C.re,vo:C=>C.vo,pg:C=>C.hpMax,pir:C=>C.sk.pir.tot}))if(f(A)!==f(B))r[k]=f(B)-f(A);if(speedOf(c)!==v)r.vel=speedOf(c)-v;return r},[cls,L,ids,o,g]);
 eq(await dif('guer',1,['espadaLarga*']),{atq:1},'gran calidad: +1 al ataque');
 eq(await dif('guer',1,['espadaLarga+1','arcoCorto+1']),{atq:1,dano:1,dist:1,ddist:1},'armas +1: ataque y daño');
 eq(await dif('guer',1,['espadaLarga+1'],{},{cb:{armaMag:1}}),{},'el conjuro Arma mágica no se suma a un arma +1');
 eq(await dif('guer',1,['escamas+1']),{ca:1,desp:1,pir:1},'armadura +1: +1 CA y un punto menos de penalizador');
 eq(await dif('guer',1,['capaRes1','anillo1','amuNat1']),{ca:2,toque:1,desp:2,fo:1,re:1,vo:1},'capa, anillo y amuleto');
 eq(await dif('guer',1,['anillo1'],{},{cb:{escFe:1}}),{},'el anillo no se suma a Escudo de la fe');
 eq(await dif('guer',3,['amuSal']),{fo:1,pg:4},'amuleto de salud a nivel 3: +1 PG por nivel (el primero, doble en heroico) y +1 Fortaleza');
 eq(await dif('guer',1,['ogro'],{},{cb:{toro:1}}),{},'los guanteletes no se suman a Fuerza de toro');
 eq(await dif('mago',1,['braz2'],{},{mage:true}),{},'los brazales no se suman a Armadura de mago');
 eq(await dif('mago',1,['braz2']),{ca:2,desp:2},'brazales sin armadura');
 eq(await dif('guer',1,['espadon']),{ca:-2,desp:-2,dano:1,pir:2},'un espadón obliga a guardar el escudo');
 eq(await dif('monk',3,['baston']),{},'monje con bastón: mismo ataque (Fuerza sin bonificador extra)');
 eq(await dif('guer',1,['botZan']),{vel:3},'botas de zancadas y brincos: +3 m');
 eq(await dif('monk',3,['botZan']),{},'no se suman al movimiento rápido del monje');
 eq(await J(()=>{const c=pj('mago',5),a=calc(c).slots;pon('diaInt');const b=calc(c).slots;return[a.s2,b.s2,a.s3,b.s3,calc(c).sp===(()=>{const k={...c};delete k.eq;return calc(k).sp})()]}),[3,3,1,2,true],'diadema de intelecto: un espacio más de nivel 3 y ningún punto de habilidad');

 console.log('3. Quién puede usar qué');
 eq(await J(()=>{const t=(c,i,o)=>{pj(c,3,null,o);return!noUse(S.c,i)};return[t('mago','espadaLarga'),t('mago','espadaLarga',{race:'elfo'}),t('drui','escamas'),t('drui','pieles'),t('drui','escP'),t('drui','escA'),t('monk','cuero'),t('pica','escL'),t('pica','estoque'),t('expl','escamas'),t('guer','v:curarLev'),t('pala','v:curarLev'),t('pala','v:proy'),t('hech','perla1'),t('mago','perla1')]}),[false,true,false,true,true,false,false,false,true,false,false,true,false,false,true],'competencias de clase y raza, metal de druida, varitas y perlas');

 console.log('4. Pociones, pergaminos y varitas en combate');
 eq(await J(()=>{const c=pj('guer',1,['zombi']);bagAdd(c,'p:toro');const a=calc(c,S.g).ma;fijo(.5);useFight('p:toro');return[calc(c,S.g).ma-a,bagN(c,'p:toro')]}),[2,0],'poción de Fuerza de toro para un guerrero');
 eq(await J(()=>{const c=pj('mago',1,['zombi']);bagAdd(c,'v:proy',10);const e=S.g.cmb.en[0];fijo(.999);useFight('v:proy');return[200-e.hp,bagN(c,'v:proy'),S.g.used[1]]}),[5,9,0],'varita de proyectil mágico: 1d4+1, una carga y ningún espacio');
 eq(await J(()=>{const c=pj('mago',1,['zombi']);bagAdd(c,'s:rayoAbr');const e=S.g.cmb.en[0];dados([[2,20]]);const n=S.g.cmb.lg.length;useFight('s:rayoAbr');const a=[200-e.hp,bagN(c,'s:rayoAbr'),S.g.cmb.lg.some(t=>/contra CD 4 → fallo/.test(t))];S.g.hp=99;S.g.over=null;dados([[3,20],[19,20],[6,6],[6,6],[6,6],[6,6]]);useFight('s:rayoAbr');return[...a,200-e.hp,bagN(c,'s:rayoAbr')]}),[0,1,true,24,0],'pergamino de nivel 2 a nivel 1: prueba de nivel de lanzador CD 4; si falla no se gasta');
 eq(await J(()=>{pj('mago',5);return viaItem(itemOf('s:bola'),()=>[casterLv(S.c),saveDC('bola')]).concat(ICAST)}),[5,14,null],'pergamino de Bola de fuego: nivel de lanzador 5 y CD 14');
 eq(await J(()=>{const c=pj('mago',1);MAPS.prueba={n:'P',amb:'mazmorra',f:['..........','.J......A.','..........','..........','..........','..........','..........']};FIGHTS.prueba={en:()=>['goblin'],win:'cruce',map:'prueba'};bagAdd(c,'v:manos',10);bagAdd(c,'v:proy',10);fijo(.999);startFight('prueba');S.g.cmb.flat=false;const e=S.g.cmb.en[0];e.p=[pPos()[0]+1,pPos()[1]];e.hp=200;S.c.auto=true;
   const l=S.g.cmb.lg.length;pAct('item','v:manos');const aim=S.g.cmb.aim&&S.g.cmb.aim.it;fijo(.01);pAct('aimgo');const opo=S.g.cmb.lg.slice(l).some(t=>/ataque de oportunidad/.test(t));return[aim,bagN(c,'v:manos'),e.hp<200,opo]}),['v:manos',9,true,false],'varita de área: se apunta en el mapa y no provoca');
 eq(await J(()=>{const c=pj('cler',3);bagAdd(c,'s:curarMod');bagAdd(c,'perla1');S.g.hp=3;S.g.used[1]=2;fijo(.999);useOut('s:curarMod');usePearl(1);usePearl(1);const a=[S.g.hp,bagN(c,'s:curarMod'),S.g.used[1]];rest();S.g.used[1]=1;usePearl(1);return[...a,S.g.used[1]]}),[Math.min(3+19,await J(()=>{pj('cler',3);return maxHp()})),0,1,0],'fuera de combate: pergamino de curar 2d8+3 y perla de poder una vez al día');

 console.log('5. Tienda, mochila y lo que se conserva');
 const sal=async f=>{await J(f);return p.evaluate(()=>document.querySelector('.scene').innerText)};
 await J(()=>{pj('guer',1);S.g.gold=2400;go('intro')});
 ok(await J(()=>{const i=N.intro.o().findIndex(o=>/Zenobia/.test(o.l));return pulsa('opt',i)&&S.g.node==='tienda'}),'se entra desde la posada');
 eq(await J(()=>[pulsa('buy','espadaLarga+1'),S.g.gold,bagN(S.c,'espadaLarga+1'),pulsa('buy','espadaLarga+2'),pulsa('beq','espadaLarga+1'),eqOf(S.c).m,bagN(S.c,'espadaLarga')]),[true,85,1,false,true,'espadaLarga+1',1],'comprar, no poder pagar y equipar');
 eq(await J(()=>[pulsa('stab','vende'),pulsa('sell','espadaLarga'),S.g.gold,bagN(S.c,'espadaLarga'),pulsa('sell','espadaLarga')]),[true,true,92,0,false],'vender a mitad de precio');
 eq(await J(()=>[pulsa('bag'),pulsa('bun','sh'),eqOf(S.c).sh||null,bagN(S.c,'escP'),pulsa('beq','escP'),pulsa('bagx'),S.g.node,pulsa('shopx'),S.g.node]),[true,true,null,1,true,true,'tienda',true,'intro'],'mochila: quitar y poner, y volver a la escena');
 await J(()=>{S.g.pots=5;S.g.xp=700;go('final')});
 eq(await J(()=>{const h=S.g.f.hall,x=itemOf(h);return[!!x,bagN(S.c,h)>0,x.po<=350,S.g.gold]}),[true,true,true,192],'al terminar: cien po y un hallazgo acorde al nivel');
 eq(await J(()=>{const i=N.final.o().findIndex(o=>/Jugar otra vez/.test(o.l));pulsa('opt',i);return[S.g.node,S.g.gold,S.g.pots,S.g.xp,eqOf(S.c).m]}),['intro',192,5,700,'espadaLarga+1'],'otra partida conserva oro, pociones, PX y equipo');
 await p.reload();eq(await J(()=>[S.g.gold,eqOf(S.c).m]),[192,'espadaLarga+1'],'y también tras recargar la página');
 eq(await J(()=>{S.g.over={dead:true};bagAdd(S.c,'anillo1');act('retry');return[bagN(S.c,'anillo1'),eqOf(S.c).m,S.g.gold]}),[0,'espadaLarga+1',192],'«Volver a intentarlo» devuelve el equipo al comienzo de la escena');
 eq(await J(()=>{const c=pj('guer',1);const s=JSON.parse(JSON.stringify(S));delete s.c.eq;delete s.c.bag;delete s.g.ck.gear;S=s;render();const t=document.querySelector('.sheet').textContent;S.g.over={dead:1};act('retry');return[/Espada larga, Arco corto, Cota de escamas, Escudo pesado de madera/.test(t),calc(S.c).ac]}),[true,await J(()=>calc(pj('guer',1)).ac)],'una partida guardada de antes se carga con el equipo de su clase');
 eq(await J(()=>{pj('guer',1,['goblin','goblin','esq']);S.g.cmb.en.forEach((e,i)=>{e.hp=0;if(i===1){e.hp=5;e.st.fled=1}});const g=S.g.gold;fijo(.5);checkEnd();return S.g.gold-g}),80,'botín: 2d6 × PX/10 por goblin vencido, nada por huidos ni esqueletos');
 ok(await J(()=>{for(const cls in CL)for(let L=1;L<=5;L++){pj(cls,L);const l=lootList(S.c);if(!l.length||l.some(i=>noUse(S.c,i)||itemOf(i).po>FINDMAX[L]))return false}return true}),'los hallazgos sirven a cada clase y respetan el tope de su nivel');

 eq(await J(()=>{const c=pj('guer',2);S.g.lib={n:3,tit:'',h:[],ops:[],cr:[],px:0,gold:0,pots:0,obj:0,restAt:-99,map:genMap()};S.g.node='libre';const g=S.g,R=o=>{const t={lines:[]},r=libTools(g,t).find(x=>x.name==='resolver').execute({resumen:'x',suceso:'y',mismo_lugar:true,opciones:['a','b'],...o});if(!r.error)libApply(g,t);return[!!r.error,t.fxt||'']};
  const a=R({objeto:'anillo2'}),b=R({objeto:'laud'}),d=R({objeto:'ganzuas'});return[a[0],b,bagN(c,'laud'),d[0],/laud: Laúd/.test(libPrompt('q',true))]}),[true,[false,'Consigues: laúd de gran calidad'],1,true,false],'DM con IA: un solo objeto por aventura, de la lista y dentro del tope');

 console.log('6. Todas las pantallas de la tienda y combates al azar con objetos');
 const r=await J(()=>{libre();const F=['lobo','gob','gobS','esq','esqS','jefe','jefeS'];let n=0,usados={},ancho=0;
  for(const cls in CL)for(const race of ['humano','mediano'])for(const L of [1,3,5]){const c=pj(cls,L,null,{race});c.spells=[0,1,2,3].flatMap(l=>spellPool(c,l));S.g.gold=99999;goShop();
   for(const [t] of STABS){SHOP.tab=t;SHOP.all=n%2===0;render();if(/undefined|NaN|\[object/.test(app.textContent))throw new Error(cls+' '+t+': '+app.textContent.match(/.{40}(undefined|NaN|\[object).{20}/));ancho=Math.max(ancho,document.documentElement.scrollWidth)}
   SHOP.all=false;for(const id of stock(c)){const x=itemOf(id);buy(id);if(x.h&&!noEq(c,id)&&rnd()<.4)gearMove('beq',id)}
   S.inv=1;render();if(/undefined|NaN/.test(app.textContent))throw new Error('mochila '+cls);S.inv=0;go('cruce');S.g.hp=maxHp();startFight(F[n++%F.length]);
   for(let k=0;k<90&&S.g.cmb&&!S.g.over;k++){const cm=S.g.cmb,us=usables(c);if(k%2===0&&us.length&&!cm.aim&&!(cm.map&&cm.t.ac)){cm.menu='obj';render();const bs=[...document.querySelectorAll('[data-a="item"]:not([disabled])')];if(bs.length){const b=pick(bs),id=b.dataset.v,m=bagN(c,id);b.click();if(S.g.cmb&&S.g.cmb.aim){const g=document.querySelector('[data-a="aimgo"]');if(g&&!g.disabled)g.click();else pulsa('aimx')}if(bagN(c,id)<m)usados[id]=1;if(ICAST)throw new Error('ICAST sin cerrar');continue}cm.menu=''}
    render();const bs=[...document.querySelectorAll('.acts .act:not([disabled])')];if(!bs.length)break;pick(bs).click();if(/undefined|NaN/.test(app.textContent))throw new Error('combate '+cls)}
   }
  return{n,usados:Object.keys(usados).length,ancho}});
 ok(r.n===66&&r.usados>=30,`${r.n} personajes compran, se equipan y luchan; ${r.usados} consumibles distintos usados`);
 ok(r.ancho<=390,'sin desplazamiento horizontal en un móvil de 390 px ('+r.ancho+')');
 ok(!errs.length,'sin errores en la consola'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
 await b.close();srv.close();console.log(fallos?`\n${fallos} comprobaciones fallaron.`:'\nTodas las comprobaciones pasaron.');process.exit(fallos?1:0)})().catch(e=>{console.error(e);process.exit(1)});
