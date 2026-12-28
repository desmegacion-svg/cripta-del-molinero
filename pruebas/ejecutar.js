/* Ejecutor opcional de las pruebas en un navegador sin interfaz (Playwright).
   El juego no lo necesita: es solo para quien quiera automatizar las pruebas.

   Uso:
     node pruebas/ejecutar.js                       pruebas de calc() + partida automática
     node pruebas/ejecutar.js --original viejo.html además compara la partida, paso a paso,
                                                    con otra versión del juego (mismo azar)
     node pruebas/ejecutar.js --generar             vuelve a escribir pruebas/esperado.js con la
                                                    versión actual (solo si cambias una regla a propósito)
     node pruebas/ejecutar.js --libs carpeta        prueba los dados 3D sirviendo three.min.js y
                                                    cannon.min.js desde esa carpeta en lugar de cdnjs

   Requiere Node y el paquete "playwright" con Chromium. */
const {chromium}=require('playwright');
const path=require('path');
const fs=require('fs');

const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const RAIZ=path.resolve(__dirname,'..');
/* Las páginas se sirven por http://127.0.0.1 (pruebas/servidor.js): con file://
   Chromium a veces pierde localStorage al recargar. Un servidor para el repositorio y
   otro para la carpeta de «--original», así no comparten almacenamiento. */
const {servir}=require('./servidor.js');const SRV={};
const url=async f=>{f=path.resolve(f);const dir=f.startsWith(RAIZ+path.sep)?RAIZ:path.dirname(f);SRV[dir]=SRV[dir]||servir(dir);return (await SRV[dir]).url+'/'+path.relative(dir,f).split(path.sep).map(encodeURIComponent).join('/')};
let fallos=0;
const ok=(cond,msg)=>{console.log((cond?'  ✓ ':'  ✗ ')+msg);if(!cond)fallos++};

/* Azar con semilla para que dos versiones del juego tiren exactamente los mismos dados. */
const SEMILLA=s=>`(()=>{let a=${s}>>>0;Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}})();`;

async function pagina(b,{semilla=1,dados='off',guardado=null,cdn='bloquear',libs=null}={}){
 const p=await b.newPage();const errores=[];
 p.on('pageerror',e=>errores.push('pageerror: '+e.message));
 p.on('console',m=>{if(m.type()==='error')errores.push('console: '+m.text())});
 await p.addInitScript(`${SEMILLA(semilla)}
  /* window.name sobrevive a la recarga; sessionStorage en file:// no siempre */
  if(window.name!=='prep'){window.name='prep';localStorage.clear();
   ${dados?`localStorage.setItem('cripta35-dados',${JSON.stringify(dados)});`:''}
   ${guardado?`localStorage.setItem('cripta35-v1',${JSON.stringify(guardado)});`:''}}`);
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({body:'',contentType:'text/css'}));
 await p.route(/cdnjs\.cloudflare\.com/,r=>{
  if(cdn==='libs'){const f=r.request().url().includes('three')?'three.min.js':'cannon.min.js';return r.fulfill({path:path.join(libs,f),contentType:'text/javascript'})}
  return r.abort()});
 return{p,errores}}

const html=p=>p.evaluate(()=>document.getElementById('app').innerHTML);
const clic=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||e.disabled)return false;e.click();return true},sel);

/* Crea un personaje y juega la aventura con una estrategia fija. Devuelve una "foto" del
   HTML de la partida tras cada acción. estrategia: 'atacar' (siempre ataque cuerpo a cuerpo)
   o 'variada' (rota entre todas las acciones de combate disponibles). */
async function partida(p,{pj,estrategia='atacar',hasta=null,max=400}){
 const fotos=[];const foto=async()=>fotos.push(await html(p));
 await foto();
 await p.fill('#f-name',pj.nombre);await foto();
 const pasos=[['race',pj.raza],['next'],['cls',pj.clase],['next'],['next'],
  ...Object.entries(pj.rangos).flatMap(([k,n])=>Array(n).fill(['sk+',k])),['next'],
  ...pj.dotes.map(f=>['feat',f]),['next'],...(pj.extra||[]),['next'],['rlook'],['rbg'],['next'],['begin']];
 for(const [a,v] of pasos){const r=await clic(p,`[data-a="${a}"]${v?`[data-v="${v}"]`:''}`);if(!r)throw new Error(`No se pudo pulsar ${a} ${v||''}`);await foto()}
 const info={combates:0,victorias:0,fin:null,vueltas:0};let n=0,enCombate=false;
 for(;n<max;n++){
  const est=await p.evaluate(()=>({cmb:!!document.querySelector('.foes'),cont:!!document.querySelector('[data-a="cont"]'),
   retry:!!document.querySelector('[data-a="retry"]'),titulo:(document.querySelector('.scene h2')||{}).textContent||'',
   res:(document.querySelector('.result')||{}).textContent||''}));
  if(est.cmb&&!enCombate){info.combates++;enCombate=true}
  if(!est.cmb&&enCombate){enCombate=false;if(est.res.includes('¡Victoria!'))info.victorias++}
  if(est.retry){info.fin='derrota';break}
  if(est.titulo==='Amanecer en Valdehondo'){info.fin='final';
   /* Si hay PX suficientes, sube a nivel 2 eligiendo siempre la primera opción disponible. */
   if(await clic(p,'[data-a="lvup"]')){await foto();info.nivel2=false;
    for(let k=0;k<40;k++){
     if(await clic(p,'[data-a="lok"]')){info.nivel2=true;await foto();break}
     const hecho=await p.evaluate(()=>{for(const s of ['[data-a="lroll"]','[data-a="lfeat"][aria-pressed="false"]','[data-a="lspell"][aria-pressed="false"]','[data-a="lsk+"]']){const e=[...document.querySelectorAll(s)].find(x=>!x.disabled);if(e){e.click();return true}}return false});
     if(!hecho)break;await foto()}
    break}
   /* Si no, vuelve a jugar con el mismo personaje (conserva los PX), como mucho tres vueltas. */
   if(++info.vueltas<3&&await clic(p,'.choices [data-a="opt"][data-v="0"]')){info.fin=null;await foto();continue}
   break}
  if(hasta&&hasta(info,est))break;
  if(est.cmb){
   /* con mapa, «mel» se acerca y ataca; si no puede (ya ha actuado o no hay camino), termina el turno */
   if(estrategia==='atacar'){await clic(p,'[data-a="mel"]')||await clic(p,'[data-a="endt"]')}
   else{await p.evaluate(i=>{const bs=[...document.querySelectorAll('.acts .act:not([disabled])')];bs[(i*7)%bs.length].click()},n)}
  }else if(est.cont)await clic(p,'[data-a="cont"]');
  else await p.evaluate(()=>{const bs=[...document.querySelectorAll('.choices [data-a="opt"]:not([disabled])')];bs[bs.length-1].click()});
  await foto()}
 info.acciones=n;return{fotos,info}}

const PJS=[
 {nombre:'Aldric',raza:'humano',clase:'guer',rangos:{tre:4,sal:4,itm:4},dotes:['poder','soltura','esquiva']},
 {nombre:'Sylvara',raza:'elfo',clase:'mago',rangos:{cnc:4,arc:4,cdc:4,rel:4},dotes:['inic'],
  extra:[['spell','rayo'],['spell','detMag'],['spell','resist'],['spell','proy'],['spell','dormir']]},
 {nombre:'Dorgan',raza:'enano',clase:'cler',rangos:{cnc:4},dotes:['dureza'],
  extra:[['dom','sol'],['spell','curarMen'],['spell','orient'],['spell','resist'],['spell','bendecir'],['spell','escFe']]},
 {nombre:'Pip',raza:'mediano',clase:'pica',rangos:{eso:4,mov:4,abr:4,inu:4,bus:4,avi:4,esc:4,eng:4,equ:4,pir:4},dotes:['sigiloso']}
];

(async()=>{
 const b=await chromium.launch();
 const juego=await url(path.join(RAIZ,'index.html'));

 if(process.argv.includes('--generar')){
  const {p}=await pagina(b);await p.goto(await url(path.join(RAIZ,'pruebas/index.html')));
  const r=await p.evaluate(()=>resumenTodos());
  fs.writeFileSync(path.join(RAIZ,'pruebas/esperado.js'),'/* Resultados esperados de calc(). Se regeneran con: node pruebas/ejecutar.js --generar */\nconst ESPERADO='+JSON.stringify(r,null,1)+';\n');
  console.log(`pruebas/esperado.js regenerado con ${r.length} personajes.`);await b.close();process.exit(0)}

 console.log('1. Pruebas de calc() (pruebas/index.html)');
 {const {p,errores}=await pagina(b);await p.goto(await url(path.join(RAIZ,'pruebas/index.html')));
  const r=await p.evaluate(()=>window.RESULTADO_PRUEBAS);
  const lineas=await p.evaluate(()=>[...document.querySelectorAll('#lista li')].map(l=>l.textContent));
  lineas.forEach(l=>console.log('    '+l.split('\n')[0]));
  ok(r&&r.fallos===0,`${r?r.total-r.fallos:0} de ${r?r.total:'?'} personajes coinciden con el original`);
  ok(!errores.length,'sin errores en la consola'+(errores.length?': '+errores.join(' | '):''));await p.close()}

 console.log('2. Partida: crear un guerrero humano, jugar hasta el primer combate y terminarlo');
 {const {p,errores}=await pagina(b,{semilla:7});await p.goto(juego);
  const {info}=await partida(p,{pj:PJS[0],hasta:i=>i.victorias>=1||i.fin});
  ok(info.combates>=1,`se llegó al combate (${info.acciones} acciones)`);
  ok(info.victorias>=1,'el primer combate terminó con victoria');
  ok(!errores.length,'sin errores en la consola'+(errores.length?': '+errores.join(' | '):''));
  await p.close()}

 console.log('3. Aventura completa con cada personaje de ejemplo');
 for(const [i,pj] of PJS.entries())for(const estrategia of ['atacar','variada']){
  const {p,errores}=await pagina(b,{semilla:100+i});await p.goto(juego);
  const {info}=await partida(p,{pj,estrategia});
  ok(!errores.length&&info.fin&&info.nivel2!==false,`${pj.nombre} (${estrategia}): ${info.fin||'sin terminar'}, ${info.combates} combates, ${info.victorias} victorias, ${info.acciones} acciones`+(info.nivel2?', sube a nivel 2':'')+(errores.length?' · '+errores.join(' | '):''));
  await p.close()}

 console.log('3b. Subida de nivel 1→2→3→4→5 (pantalla de subida, combate en cada nivel)');
 for(const [i,pj] of PJS.entries()){
  const {p,errores}=await pagina(b,{semilla:200+i});await p.goto(juego);
  await partida(p,{pj,max:0});
  /* El primero recibe de golpe los PX del nivel 5: sube de uno en uno y el botón vuelve a salir. */
  if(i===0)await p.evaluate(()=>{S.g.xp=XPN[5];render()});const xp0=i===0;
  const pasos=[];let bien=true;
  for(let n=2;n<=5;n++){
   /* con los PG al máximo: la subida suma la diferencia de PG máximos */
   await p.evaluate(([n,todo])=>{S.g.hp=calc(S.c,S.g).hpMax;if(!todo)S.g.xp=XPN[n];render()},[n,xp0]);
   const boton=await p.evaluate(()=>(document.querySelector('[data-a="lvup"]')||{}).textContent||'');
   if(boton!=='Subir a nivel '+n){bien=false;pasos.push(`botón «${boton}»`);break}
   await clic(p,'[data-a="lvup"]');
   const cab=await p.evaluate(()=>document.querySelector('.scene h2').textContent+' · '+document.querySelector('.scene p').textContent);
   if(!cab.startsWith('Subida a nivel '+n)||!cab.includes(`al llegar a ${[0,0,1000,3000,6000,10000][n]} PX`)){bien=false;pasos.push('cabecera: '+cab);break}
   let ok=false;
   for(let k=0;k<150&&!ok;k++){
    const hecho=await p.evaluate(()=>{const q=s=>[...document.querySelectorAll(s)].find(x=>!x.disabled);
     const none=a=>!document.querySelector(`[data-a="${a}"][aria-pressed="true"]`);
     for(const [s,c] of [['[data-a="lroll"]',1],['[data-a="linc"]',none('linc')],['[data-a="lfeat"]',none('lfeat')],['[data-a="lfav2"]',none('lfav2')],['[data-a="lfavx"]',none('lfavx')],['[data-a="lspell"][aria-pressed="false"]',1],['[data-a="lsk+"]',1],['[data-a="lok"]',1]]){
      if(!c)continue;const e=q(s);if(e){e.click();return s}}return null});
    if(!hecho){pasos.push('nivel '+n+': no se pudo terminar ('+await p.evaluate(()=>lvErr())+')');break}
    if(hecho.includes('lok'))ok=true}
   const est=await p.evaluate(()=>({lv:LV(S.c),lu:!!S.lu,hp:S.g.hp,max:calc(S.c,S.g).hpMax,sp:calc(S.c).spent+'/'+calc(S.c).sp}));
   if(!ok||est.lv!==n||est.lu||est.hp!==est.max){bien=false;pasos.push('nivel '+n+': '+JSON.stringify(est));break}
   /* un combate con todas las acciones disponibles, por turnos */
   await p.evaluate(()=>{startFight('gob');render()});
   for(let k=0;k<60&&await p.$('.foes');k++)await p.evaluate(k=>{const bs=[...document.querySelectorAll('.acts .act:not([disabled])')];if(bs.length)bs[(k*7)%bs.length].click()},k);
   const fin=await p.evaluate(()=>S.g.over?'derrota':S.g.cmb?'sin terminar':'victoria');
   if(fin==='derrota')await p.evaluate(()=>{S.g.over=null;S.g.cmb=null;S.g.cb={};S.g.hp=calc(S.c,S.g).hpMax;S.g.res=null;go('molino_int')});else if(fin==='victoria')await clic(p,'[data-a="cont"]');
   pasos.push(`${n}: PG ${est.max}, habilidades ${est.sp}, combate ${fin}`)}
  const f=await p.evaluate(()=>{S.g.xp=99999;render();return{lv:LV(S.c),boton:!!document.querySelector('[data-a="lvup"]'),hoja:document.querySelector('.sheet .note').textContent,hpL:(S.c.hpL||[]).length,inc:(S.c.inc||[]).length}});
  ok(bien&&f.lv===5&&!f.boton&&f.hpL===4&&f.inc===1&&/nivel máximo/.test(f.hoja)&&!errores.length,`${pj.nombre}: ${pasos.join(' · ')}`+(f.lv===5?'; a nivel 5 ya no sale «Subir»':'')+(errores.length?' · '+errores.join(' | '):''));
  await p.close()}

 /* S.pt (varias partidas y crónica) no existe en versiones anteriores y lleva fechas. */
 const sinPt=s=>{const x=JSON.parse(s);delete x.pt;return JSON.stringify(x)};
 const original=arg('--original');
 if(original){
  console.log('4. Comparación paso a paso con '+original+' (mismo azar, misma estrategia)');
  for(const [i,pj] of PJS.entries())for(const estrategia of ['atacar','variada'])for(const semilla of [1,2,3]){
   const s=semilla*10+i;const A=await pagina(b,{semilla:s}),B=await pagina(b,{semilla:s});
   await A.p.goto(await url(original));await B.p.goto(juego);
   const ra=await partida(A.p,{pj,estrategia}),rb=await partida(B.p,{pj,estrategia});
   const ix=ra.fotos.findIndex((f,j)=>f!==rb.fotos[j]);
   const sa=await A.p.evaluate(()=>localStorage.getItem('cripta35-v1')),sb=await B.p.evaluate(()=>localStorage.getItem('cripta35-v1'));
   ok(ix<0&&ra.fotos.length===rb.fotos.length&&sinPt(sa)===sinPt(sb),`${pj.nombre} ${estrategia} semilla ${s}: ${ra.fotos.length} pantallas idénticas, partida guardada idéntica`+(ix>=0?` (difiere en la pantalla ${ix})`:''));
   await A.p.close();await B.p.close()}

  console.log('4b. Capturas de pantalla: el diseño se ve igual (píxel a píxel)');
  for(const [i,pj] of PJS.entries()){
   const A=await pagina(b,{semilla:5+i}),B=await pagina(b,{semilla:5+i});
   await A.p.goto(await url(original));await B.p.goto(juego);
   /* Espera a que terminen la transición de la cabecera (0,4 s) y el desplazamiento suave. */
   const quieta=async q=>{await q.waitForTimeout(900);await q.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await q.waitForTimeout(100);return q.screenshot({fullPage:true})};
   const cap=async()=>[await quieta(A.p),await quieta(B.p)];
   const [a0,b0]=await cap();
   await partida(A.p,{pj,hasta:x=>x.combates>=1});await partida(B.p,{pj,hasta:x=>x.combates>=1});
   const [a1,b1]=await cap();
   ok(a0.equals(b0)&&a1.equals(b1),`${pj.nombre}: pantalla de creación y primer combate idénticas`);
   await A.p.close();await B.p.close()}

  console.log('5. Partidas guardadas: una partida del original se carga igual en la versión nueva');
  for(const corte of [20,45,70]){
   const A=await pagina(b,{semilla:corte});await A.p.goto(await url(original));
   await partida(A.p,{pj:PJS[1],estrategia:'variada',max:corte});
   const guardado=await A.p.evaluate(()=>localStorage.getItem('cripta35-v1'));await A.p.close();
   const X=await pagina(b,{guardado}),Y=await pagina(b,{guardado});
   await X.p.goto(await url(original));await Y.p.goto(juego);
   const hx=await html(X.p),hy=await html(Y.p);
   ok(hx===hy&&!Y.errores.length,`partida guardada tras ${corte} acciones: misma pantalla al cargar`);
   await X.p.close();await Y.p.close()}}

 console.log('6. Dados 3D');
 {const {p,errores}=await pagina(b,{dados:null,semilla:3});await p.goto(juego);
  await partida(p,{pj:PJS[0],max:0});await clic(p,'[data-a="dtest"]');
  await p.waitForSelector('.toast',{timeout:5000}).catch(()=>{});
  const t=await p.evaluate(()=>({toast:(document.querySelector('.toast')||{}).textContent,simple:document.querySelector('[data-a="dice"][data-v="simple"]').getAttribute('aria-pressed')}));
  ok(/No se pudieron cargar los dados 3D/.test(t.toast||'')&&t.simple==='true','si cdnjs no carga, pasa al modo simple con aviso');
  ok(!errores.filter(e=>!/ERR_FAILED|Failed to load resource/.test(e)).length,'sin otros errores en la consola');await p.close()}
 const libs=arg('--libs');
 if(libs){const {p,errores}=await pagina(b,{dados:'3d',semilla:3,cdn:'libs',libs:path.resolve(libs)});await p.goto(juego);
  await partida(p,{pj:PJS[0],max:0});
  await p.waitForFunction(()=>window.THREE&&window.CANNON,null,{timeout:10000});
  await p.waitForSelector('canvas.dice3d',{state:'attached',timeout:10000});
  await clic(p,'[data-a="dtest"]');
  const rodando=await p.evaluate(()=>document.body.classList.contains('rolling')&&document.querySelector('canvas.dice3d').classList.contains('on'));
  await p.waitForFunction(()=>!document.body.classList.contains('rolling'),null,{timeout:15000});
  const tray=await p.evaluate(()=>document.querySelector('.tray p').textContent);
  ok(rodando,'los dados 3D se lanzan (three.js y cannon.js cargados)');
  ok(/Prueba: d4 \d+ · d6 \d+ · d8 \d+ · d10 \d+ · d12 \d+ · d20 \d+ · d% \d+/.test(tray),'la tirada termina y se muestra: '+tray);
  ok(!errores.length,'sin errores en la consola'+(errores.length?': '+errores.join(' | '):''));await p.close()}

 if(libs){console.log('6b. Minijuego: lanzar los dados');
  const {p,errores}=await pagina(b,{dados:null,semilla:5,cdn:'libs',libs:path.resolve(libs)});await p.goto(juego);await p.setViewportSize({width:900,height:800});
  await partida(p,{pj:PJS[0],max:0});
  ok(await p.evaluate(()=>DMODE==='mano'&&document.querySelector('[data-a="dice"][data-v="mano"]').getAttribute('aria-pressed')==='true'),'«Lanzar» es el modo por defecto');
  await p.waitForFunction(()=>D3.ready(),null,{timeout:10000});
  /* lanza arrastrando el ratón de abajo arriba */
  const lanzar=async()=>{await p.waitForSelector('.throwui',{timeout:5000});
   const t=await p.textContent('.throwui b');
   await p.mouse.move(450,620);await p.mouse.down();for(let k=1;k<=6;k++){await p.mouse.move(450+k*8,620-k*45);await p.waitForTimeout(16)}await p.mouse.up();
   await p.waitForSelector('.throwui.rest',{timeout:15000});const sale=await p.textContent('.throwui .thint');
   await p.waitForFunction(()=>!document.querySelector('.throwui.rest'),null,{timeout:5000});return{t,sale}};
  await clic(p,'[data-a="dtest"]');const r1=await lanzar();
  const tray=await p.evaluate(()=>document.querySelector('.tray p').textContent);
  const fis=r1.sale.replace('Sale ','').split(' · '),m=/Prueba: d4 (\d+) · d6 (\d+) · d8 (\d+) · d10 (\d+) · d12 (\d+) · d20 (\d+) · d% (\d+)/.exec(tray);
  const pc=+fis[5]+ +fis[6]||100;
  ok(m&&[m[1],m[2],m[3],m[4],m[5]].join()===fis.slice(0,5).join()&&m[6]===fis[7]&&+m[7]===pc,`la tirada de prueba usa lo que sacó la física: ${r1.t} → ${r1.sale} → ${tray}`);
  /* combate: la tirada de ataque es la que se lanzó */
  await p.evaluate(()=>{startFight('gob');render()});
  let ataques=0,bien=0;
  for(let k=0;k<6&&await p.$('[data-a="mel"]');k++){await clic(p,'[data-a="mel"]');const r=await lanzar();ataques++;
   const v=+r.sale.replace('Sale ','');
   while(await p.$('.throwui'))await lanzar();
   const ultimo=await p.evaluate(()=>S.g.lastTxt);if(new RegExp('d20 \\('+v+'\\)').test(ultimo))bien++;else console.log('    ',r.sale,'|',ultimo)}
  ok(ataques>0&&bien===ataques,`los ataques usan el d20 lanzado (${bien} de ${ataques})`);
  ok(!errores.length,'sin errores en la consola'+(errores.length?': '+errores.join(' | '):''));await p.close()}

 console.log('7. Arreglos sobre el original');
 {const {p,errores}=await pagina(b,{semilla:11});await p.goto(juego);
  await partida(p,{pj:PJS[0],max:0});
  let linea='';
  for(let k=0;k<30&&!linea;k++){await p.evaluate(()=>go('trampilla'));await clic(p,'[data-a="opt"][data-v="0"]');
   const t=await p.evaluate(()=>(document.querySelector('.result small')||{}).textContent||'');if(t.includes('→ fallo'))linea=t}
  ok(/^Buscar: d20 .*→ fallo · Trampa de dardo: d20 \(\d+\) \+10 = \d+ contra tu CA \d+$/.test(linea),'trampilla: al fallar Buscar trampas se ve también la tirada del dardo: '+linea);
  await clic(p,'[data-a="reset"]');await p.reload();await clic(p,'[data-a="ptview"][data-v="partidas"]');
  const sigue=await p.evaluate(()=>S.screen==='create'&&ptList().some(x=>x.c.name==='Aldric'));
  ok(sigue,'«Crear otro personaje» deja la partida anterior en «Partidas», también al recargar');
  ok(!errores.length,'sin errores en la consola'+(errores.length?': '+errores.join(' | '):''));await p.close()}

 await b.close();
 console.log(fallos?`\n${fallos} comprobaciones fallaron.`:'\nTodas las comprobaciones pasaron.');
 process.exit(fallos?1:0)})();
