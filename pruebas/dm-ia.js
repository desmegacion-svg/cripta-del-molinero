/* Pruebas del DM con IA con un Claude simulado: el «DM» de cada paso es una función
   que llama a las herramientas como lo haría Claude. Comprueba la aventura libre
   (inicio, opciones, límites, combates, descanso, muerte, fin, recarga, errores,
   modo «Lanzar», fuera de Claude y móvil).
   Uso: node pruebas/dm-ia.js   (requiere el paquete "playwright" con Chromium) */
const {chromium}=require('playwright');
const {servir}=require('./servidor.js');
let fails=0;const ok=(c,m)=>{console.log((c?' ✓ ':' ✗ ')+m);if(!c)fails++};
(async()=>{const srv=await servir(require('path').resolve(__dirname,'..'));const JUEGO=srv.url+'/index.html';const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1100,height:900}});const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.route(/fonts|cdnjs/,r=>r.abort());
await p.addInitScript(()=>{if(window.name!=='prep'){window.name='prep';localStorage.clear();localStorage.setItem('cripta35-dados','off')}
 window.MAPA={nombre:'La bocamina',ambiente:'cueva',filas:['####.####','#..A....#','#..o.o..#','#...m...#','#.B....C#','#..,,...#','#.......#','#...J...#','#########'],puntos:[{letra:'A',nombre:'Galería oscura',tipo:'salida'},{letra:'B',nombre:'Capataz Ruy',tipo:'pnj'},{letra:'C',nombre:'Vagoneta volcada',tipo:'objeto'}]};
 window.__calls=[];window.__res=[];
 const fake=async(input,o)=>{window.__calls.push(input);const f=window.__next;if(!f)throw{code:'x',message:'no mock'};
  const out=await f(input,o,async(name,args)=>{const t=o.tools.find(x=>x.name===name);try{const r=await t.execute(args);window.__res.push(r);return r}catch(e){window.__res.push({thrown:e.message});return{thrown:e.message}}});
  return{text:out}};
 window.claude={use:async n=>n==='sample'?fake:null}});
const J=(f,a)=>p.evaluate(f,a);
const mock=async src=>p.evaluate(`window.__next=${src}`);
const wait=()=>p.waitForFunction(()=>!dmBusy,null,{timeout:5000});
await p.goto(JUEGO);
await J(()=>{S.c.name='Brena';S.c.cls='guer';newGame()});await p.waitForTimeout(200);
// 1. intro option
const intro=await p.textContent('.choices');ok(intro.includes('Dejar este encargo'),'la posada ofrece empezar una aventura libre');
const idx=await J(()=>N.intro.o().findIndex(o=>o.l.startsWith('Dejar')));
await p.click(`[data-a=opt][data-v="${idx}"]`);
ok(await J(()=>S.g.node==='libre'&&S.g.lib.n===0),'entra en la pantalla de inicio de la aventura libre');

// 2. start fails with rate limit
await J(()=>{window.__next=async()=>{throw{code:'rate_limited',message:'x'}}});
await p.click('[data-a=libtema][data-v="2"]');await wait();
ok(await J(()=>S.g.lib.n===0&&S.g.lib.h.length===0&&/límite/.test(document.querySelector('.dme').textContent)),'si falla al empezar, vuelve al inicio con el error');
// 3. start ok
await mock(`async(inp,o,call)=>{window.__startPrompt=inp;await call('tirada',{id:'avi',cd:12,motivo:'ver el camino'});await call('resolver',{resumen:'Mina de Peñagris: kobolds. Capataz Ruy miente.',titulo:'La boca de la mina',mapa:MAPA,suceso:'Llegó a la mina.',opciones:['Hablar con el capataz','Entrar en la mina','Rodear la colina'],px:5000,oro:900,pociones:3});return 'Llegas a la mina.\\n\\n—¿Quién va? —pregunta Ruy.'}`);
await p.click('[data-a=libtema][data-v="2"]');await wait();
const st=await J(()=>({n:S.g.lib.n,tit:S.g.lib.tit,ops:S.g.lib.ops,px:S.g.lib.px,gold:S.g.lib.gold,pots:S.g.lib.pots,fxt:S.g.lib.h[0].fxt,lines:S.g.lib.h[0].lines.length,html:document.querySelector('.scene').innerText}));
ok(st.n===1&&st.tit==='La boca de la mina'&&st.ops.length===3,'el DM abre la aventura con título y 3 opciones');
ok(st.px===300&&st.gold===60&&st.pots===1,'límites por respuesta: 300 PX, 60 po, 1 poción ('+st.fxt+')');
ok(st.lines===1&&/Avistar/.test(st.html),'la tirada del DM aparece en pantalla');
ok(await J(()=>__startPrompt.includes('Una mina abandonada')&&__startPrompt.includes('gnoll: Gnoll')),'el prompt de inicio lleva el tema y la lista de monstruos');

// 4. option click -> missing options error then retry; combat over budget then valid
await mock(`async(inp,o,call)=>{window.__p2=inp;const a=await call('resolver',{resumen:'x',opciones:['solo una']});const b2=await call('resolver',{resumen:'x',combate:{enemigos:['osgo','gnoll']}});const c=await call('resolver',{resumen:'x2',combate:{enemigos:['gnoll','kobold','nada'],sorpresa:true}});window.__errs=[a,b2,c];return 'Los kobolds atacan.'}`);
await p.click('[data-a=libop][data-v="1"]');await wait();
const e=await J(()=>__errs);ok(!!e[0].error&&!!e[1].error&&e[2].ok,'rechaza respuestas sin opciones y encuentros demasiado duros; acepta el válido');
ok(await J(()=>(f=>f.en.join()==='gnoll,kobold'&&f.sur===true&&f.pos.length===2)(S.g.lib.fight)),'filtra los ids desconocidos y guarda el combate con sorpresa');
ok(await J(()=>__p2.includes('Jugador: ')===false&&__p2.includes('ACCIÓN DEL JUGADOR\nEntrar en la mina')&&__p2.includes('Mina de Peñagris')),'el prompt lleva la acción elegida y el resumen');
ok(await J(()=>!document.querySelector('[data-a=libop]')&&!!document.querySelector('[data-a=libfight]')),'con combate pendiente solo se ofrece «¡A luchar!»');
// 5. fight to the end
await p.click('[data-a=libfight]');ok(await J(()=>!!S.g.cmb&&S.g.cmb.sur&&S.g.cmb.en.length===2),'empieza el combate contra 2 enemigos con ronda sorpresa');
for(let k=0;k<60;k++){const s=await J(()=>S.g.over?'over':S.g.cmb?'c':S.g.res?'res':'x');if(s!=='c')break;await J(()=>{const b=document.querySelector('.acts [data-a]:not([disabled])');b&&b.click()})}
let s5=await J(()=>({over:!!S.g.over,res:!!S.g.res,node:S.g.node}));
if(s5.over){console.log('  (muere en el combate: pruebo «Volver a intentarlo»)');await p.click('[data-a=retry]');ok(await J(()=>!!S.g.lib.fight&&!S.g.over&&!!document.querySelector('[data-a=libfight]')),'«Volver a intentarlo» vuelve justo antes del combate');
 await J(()=>{S.g.hp=99});await p.click('[data-a=libfight]');for(let k=0;k<80;k++){const s=await J(()=>S.g.cmb?'c':'x');if(s!=='c')break;await J(()=>{S.g.hp=Math.max(S.g.hp,30);const b=document.querySelector('.acts [data-a]:not([disabled])');b&&b.click()})}}
ok(await J(()=>!!S.g.res&&/Victoria/.test(S.g.res.txt)),'gana el combate y ve la victoria');
await p.click('[data-a=cont]');
ok(await J(()=>S.g.node==='libre'&&!S.g.lib.fight&&S.g.lib.h.at(-1).ev.includes('Gnoll')&&S.g.lib.ops.length===2),'tras la victoria: registro del combate y opciones por defecto');
// 6. rest twice
await mock(`async(inp,o,call)=>{window.__p3=inp;const r=await call('resolver',{resumen:'y',opciones:['a','b'],descanso:true});window.__r=r;return 'Duermes.'}`);
await J(()=>{S.g.hp=3;S.g.used={0:9,1:9,d:9}});await p.fill('[data-dm]','Acampo y duermo');await p.press('[data-dm]','Enter');await wait();
ok(await J(()=>__r.ok&&S.g.hp>3&&/Descansas/.test(S.g.lib.h.at(-1).fxt)),'el descanso recupera PG y usos');
ok(await J(()=>__p3.includes('[Combate: vences')),'el DM recibe el resultado del combate en el historial');
await p.fill('[data-dm]','Otra vez a dormir');await p.press('[data-dm]','Enter');await wait();
ok(await J(()=>!!__r.error),'no deja descansar dos veces seguidas');
// 7. damage to death and retry
await mock(`async(inp,o,call)=>{await call('resolver',{resumen:'z',opciones:['a','b'],danio:50});return 'Te caes por un pozo.'}`);
await J(()=>{S.g.hp=5;S.c.hero=false;S.g.sw=0});await p.fill('[data-dm]','Salto al pozo');await p.click('[data-a=dmsend]');await wait();
ok(await J(()=>S.g.hp===-3&&!!S.g.over),'el daño se limita a 8 y puede dejarte fuera de combate');

await p.click('[data-a=retry]');ok(await J(()=>!S.g.over&&S.g.hp>0&&S.g.node==='libre'),'«Volver a intentarlo» tras morir fuera de combate');
await J(()=>{S.c.hero=true});
// 8. adventure px cap
await mock(`async(inp,o,call)=>{await call('resolver',{resumen:'z',opciones:['a','b'],px:300});return 'Bien.'}`);
for(let k=0;k<3;k++){await p.fill('[data-dm]','Hago algo listo '+k);await p.click('[data-a=dmsend]');await wait()}
ok(await J(()=>S.g.lib.px===600),'PX del DM limitados a 600 por aventura');
// 9. mid error
await J(()=>{window.__next=async()=>{throw{code:'not_granted',message:'no',text:'medio'}}});
await p.fill('[data-dm]','Hola');await p.click('[data-a=dmsend]');await wait();
ok(await J(()=>/permiso/.test(document.querySelector('.scene').innerText)&&!!document.querySelector('[data-a=libop]')),'un error a mitad se muestra y se puede seguir');
// 10. reload persistence
const before=await J(()=>JSON.stringify(S.g.lib.sum));await p.reload();await p.waitForTimeout(500);
ok(await J(b0=>S.g.node==="libre"&&JSON.stringify(S.g.lib.sum)===b0&&!!document.querySelector("[data-a=libop]"),before),"la aventura libre sobrevive a una recarga");
// 11. fin
await mock(`async(inp,o,call)=>{await call('resolver',{resumen:'fin',fin:true,px:100,oro:20});return 'Los kobolds huyen. Fin.'}`);
await p.click('[data-a=libop][data-v="0"]');await wait();
ok(await J(()=>S.g.lib.fin&&!!document.querySelector('[data-a=libnew]')),'fin de la aventura con sus opciones');

const keep=await J(()=>({xp:S.g.xp,gold:S.g.gold,pots:S.g.pots}));
await p.click('[data-a=libnew]');
ok(await J(k=>S.g.lib.n===0&&S.g.xp===k.xp&&S.g.gold===k.gold&&S.g.pots>=k.pots&&S.g.lib.from==='final',keep),'otra aventura conserva PX, oro y pociones');
// 12. enter in setup starts with typed theme
await mock(`async(inp,o,call)=>{window.__p4=inp;await call('resolver',{resumen:'r',titulo:'T',mapa:MAPA,opciones:['a','b']});return 'Empieza.'}`);
await p.fill('[data-dm]','Una caravana perdida');await p.press('[data-dm]','Enter');await wait();
ok(await J(()=>S.g.lib.n===1&&__p4.includes('Preferencia del jugador: Una caravana perdida')&&__p4.includes('rescatar a dos niños')),'Intro en el inicio empieza la aventura con el tema escrito');
// 13. libquit
await J(()=>{S.g.lib.fin=true;render()});await p.click('[data-a=libquit]');ok(await J(()=>S.g.node==='intro'),'volver a la aventura del molino');
ok(!errs.filter(e=>!/Failed to load resource/.test(e)).length,'sin errores en la consola'+(errs.length?'':''));
// 14. mano mode: dmsend no se ensaya
await J(()=>{DMODE='mano';D3.ready=()=>true;D3.prep=async()=>{};D3.throwLive=async(l)=>{window.__thrown=(window.__thrown||0)+1;return l.map(()=>17)};startLibre()});
await mock(`async(inp,o,call)=>{const t=await call('tirada',{id:'fort',cd:12});window.__t=t;await call('resolver',{resumen:'r',titulo:'T',mapa:MAPA,opciones:['a','b']});return 'ok'}`);
const n0=await J(()=>__calls.length);await p.click('[data-a=libtema][data-v="1"]');await wait();
ok(await J(n=>__calls.length===n+1&&__t.d20===17&&/Fortaleza/.test(S.g.lib.h[0].lines[0]),n0),'modo «Lanzar»: una sola llamada al DM y el d20 del DM se lanza a mano');
await J(()=>{DMODE='off'});
// 15. outside Claude
const p2=await ctx.newPage();await p2.route(/fonts|cdnjs/,r=>r.abort());await p2.addInitScript(()=>{window.claude={use:async()=>null}});
await p2.goto(JUEGO);await p2.waitForTimeout(400);
ok(await p2.evaluate(()=>S.g.node==='libre'&&/solo funciona/.test(document.querySelector('.scene').innerText)&&!!document.querySelector('[data-a=libquit]')),'fuera de Claude: aviso y botón para volver');
// 16. mobile
const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});await m.route(/fonts|cdnjs/,r=>r.abort());
await m.addInitScript(()=>{window.claude={use:async n=>async()=>({text:''})}});
await m.goto(JUEGO);await m.waitForTimeout(400);
await m.evaluate(()=>{S.g.lib.fin=false;S.g.lib.ops=['Hablar con la mercader de la caravana','Seguir las huellas de carro hacia el puerto','Esperar a que anochezca'];render()});
ok(await m.evaluate(()=>document.documentElement.scrollWidth<=390),'en móvil no hay desbordamiento horizontal');

// 14b. modo mixto: el tope de PX del DM por escena vale toda la partida
await J(()=>{newGame();go('puerta')});
await mock(`async(inp,o,call)=>{window.__pp=inp;window.__rx=await call('resolver',{px:300});return 'Bien.'}`);
await p.fill('[data-dm]','Convenzo al guardia');await p.click('[data-a=dmsend]');await wait();
const px1=await J(()=>S.g.xp);
await J(()=>{go('jefe');go('puerta')});
await p.fill('[data-dm]','Lo intento otra vez');await p.click('[data-a=dmsend]');await wait();
ok(px1===300&&await J(()=>S.g.xp===300&&__rx.aplicado.px===0&&__pp.includes('como mucho 0 más en esta escena')),'modo mixto: al volver a la misma escena el DM ya no puede dar más PX');
await J(()=>go('jefe'));await p.fill('[data-dm]','Otra cosa');await p.click('[data-a=dmsend]');await wait();
ok(await J(()=>S.g.xp===600&&S.g.f.dmpx.puerta===300&&S.g.f.dmpx.jefe===300),'el tope es por escena: en otra escena sí puede dar PX');
await p.reload();await p.waitForTimeout(400);
ok(await J(()=>S.g.f.dmpx.puerta===300),'los PX dados por el DM se guardan con la partida');
ok(!errs.filter(e=>!/Failed to load resource/.test(e)).length,'sin errores en la consola'+(errs.length?'':''));console.log(fails?`\n${fails} comprobaciones fallaron.`:'\nTodas las comprobaciones pasaron.');await b.close();srv.close();process.exit(fails?1:0)})();
