/* Pruebas del ambiente: ilustraciones por escena, sonido y sus mandos.
   Uso: node pruebas/ambiente.js [--fotos carpeta]   (requiere "playwright" con Chromium) */
const {chromium}=require('playwright');
const path=require('path');const {servir}=require('./servidor.js');
const i=process.argv.indexOf('--fotos'),FOTOS=i>0?process.argv[i+1]:null;
let fallos=0;const ok=(c,m,x)=>{console.log((c?'  ✓ ':'  ✗ ')+m+(c||x===undefined?'':' → '+JSON.stringify(x)));if(!c)fallos++};
(async()=>{const srv=await servir(path.resolve(__dirname,'..'));const b=await chromium.launch({args:['--autoplay-policy=user-gesture-required']});
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:FOTOS?2:1});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push(m.text())});
 await p.route(/fonts|cdnjs/,r=>r.abort());await p.addInitScript(()=>{localStorage.setItem('cripta35-dados','off');window.__fx=[]});
 await p.goto(srv.url+'/index.html');const J=(f,a)=>p.evaluate(f,a);const foto=n=>FOTOS?p.screenshot({path:path.join(FOTOS,n+'.png')}):0;

 console.log('1. Arranque y mandos');
 ok(!(await J(()=>SND.estado().activo)),'No suena nada antes del primer toque');
 ok(await J(()=>document.querySelector('.ilu').children.length===0),'Al crear el personaje se ve el molino de siempre');
 await p.click('.sec-h');await p.waitForTimeout(500);
 ok(await J(()=>SND.estado().activo),'Suena desde el primer toque');
 await p.click('#amb-son');await p.waitForTimeout(700);
 ok(await J(()=>!SND.estado().activo&&JSON.parse(localStorage.getItem('cripta35-ambiente')).son===false),'El botón lo apaga y se guarda');
 await p.reload();await p.click('.sec-h');await p.waitForTimeout(400);
 ok(!(await J(()=>SND.estado().activo)),'Sigue apagado al recargar');
 await p.click('#amb-son');await p.waitForTimeout(400);ok(await J(()=>SND.estado().activo),'Y se vuelve a encender');

 console.log('2. Ilustraciones');
 await J(()=>{const fx=SND.fx;SND.fx=(n,t)=>{__fx.push(n);fx(n,t)};const c=newChar();c.name='Prueba';c.cls='guer';defaultBase(c);c.hero=true;S={screen:'play',step:0,c,g:null};newGame()});
 ok(await J(()=>Object.keys(N).every(k=>k==='libre'||ESCN[k]&&ILU.claves.includes(ESCN[k]))),'Todas las escenas de la aventura tienen ilustración');
 ok(await J(()=>Object.keys(AMB).every(k=>ILU.claves.includes(ESCA[k]))),'Todos los escenarios del DM tienen ilustración');
 ok(await J(()=>ILU.claves.every(k=>SON[k]&&Object.keys(SON[k][0]).every(c=>SND.CAPAS.includes(c)))),'Todas las ilustraciones tienen sonido');
 ok(await J(()=>EFX.every(([,e])=>typeof e!=='string'||e==='arpegio'||SND.FX.includes(e))&&Object.values(VOCES).every(e=>SND.FX.includes(e))),'Todos los efectos existen');
 const mal=await J(()=>{const m=[];for(const k of ILU.claves)for(const o of [{},{cmb:1,fin:1,tarde:1,alerta:1,alerta2:1,atajo:1},{rindio:1,solo:1,llano:1,cmb:1,foes:Object.keys(EN)}]){const s=ILU.dibuja(k,o);const d=new DOMParser().parseFromString(s.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'),'image/svg+xml');if(/NaN|undefined|null/.test(s)||d.querySelector('parsererror'))m.push(k)}return m});
 ok(!mal.length,'Los SVG están bien formados',mal);
 ok(await J(()=>{let n=0;const r=Math.random;Math.random=()=>{n++;return r()};const c=SND.fx;ILU.claves.forEach(k=>ILU.dibuja(k,{}));SND.FX.forEach(k=>c(k));Math.random=r;return n===0}),'Ni el dibujo ni el sonido gastan el azar del juego');
 for(const n of ['intro','cruce','lobo','molino','molino_int','cripta','puerta','jefe','final']){await J(n=>go(n),n);await p.waitForTimeout(1500);
  const r=await J(()=>({h:document.querySelector('.hero').getBoundingClientRect(),n:document.querySelectorAll('.ilu>div').length,w:document.documentElement.scrollWidth}));
  ok(r.h.top>-60&&r.h.height>150&&r.n===1&&r.w<=390,`${n}: la ilustración se ve al llegar y nada se sale del ancho`,r);await foto('m-'+n)}
 await J(()=>{go('molino');__fx.length=0;startFight('gob')});await p.waitForTimeout(2200);await foto('m-combate');
 ok(await J(()=>__fx.includes('combate')&&__fx.includes('goblin')),'El combate empieza con tambores y goblins',await J(()=>__fx));
 ok(await J(()=>getComputedStyle(document.querySelector('.ilu>div:last-child')).opacity==='1'),'La ilustración del combate se ve');
 ok(await J(()=>SND.estado().capas.includes('tambor')),'Hay tambores durante el combate');
 await J(()=>{__fx.length=0;S.g.hp=60;S.g.cmb.en.forEach(e=>e.hp=0);checkEnd();render()});await p.waitForTimeout(200);
 ok(await J(()=>__fx.includes('victoria')),'Suena la victoria',await J(()=>__fx));
 await J(()=>{__fx.length=0;S.g.res=null;S.g.over={dead:true};render()});await p.waitForTimeout(1200);await foto('m-fin');
 ok(await J(()=>__fx.includes('derrota')),'Y la derrota');
 await J(()=>{S.g.over=null;S.g.lib={n:1,tit:'Paso del pantano',h:[],sc:0,ops:['Seguir'],fight:{en:['orco','gnoll']},map:genMap('pantano'),px:0,gold:0,pots:0};S.g.node='libre';startFight('libre')});await p.waitForTimeout(1500);await foto('m-libre');
 ok(await J(()=>document.querySelectorAll('.i-foe').length===2),'En la aventura libre asoman los enemigos del combate');
 await p.click('#amb-aj');await foto('m-ajustes');await p.click('#amb-il');
 ok(await J(()=>!document.querySelector('.ilu').children.length&&getComputedStyle(document.querySelector('.hero>svg')).visibility==='visible'),'Se pueden quitar las ilustraciones');

 console.log('3. Efectos según el registro');
 const T=[['Ataque con Espada larga a Goblin 1: d20 (15) +5 = 20 contra CA 15 → impacto','acero'],['Ataque con Arco corto a Lobo: d20 (15) +5 = 20 contra CA 15 → impacto','flecha'],['Ataque con Daga a Lobo: d20 (2) +5 = 7 contra CA 15 → fallo','silbido'],['Lobo te ataca: d20 (3) +3 = 6 contra tu CA 16 → fallo.','silbido'],['Recibes 4 de daño.','herida'],['Lanzas Manos ardientes.','fuego'],['Lanzas Curar heridas leves.','cura'],['Lanzas Bendecir.','magia'],['Esqueleto 1 se deshace en pedazos.','huesos'],['Diplomacia: d20 (15) +2 = 17 contra CD 12 → éxito','exito'],['Diplomacia: d20 (3) +2 = 5 contra CD 12 → fallo','fallo'],['Bebes una poción: recuperas 5 PG.','pocion'],['Lobo recibe 5 de daño.','']];
 for(const [l,e] of T){const r=await J(efl=>efectoDe(efl),l);ok(r===e,`«${l.slice(0,60)}» → ${e||'nada'}`,r)}
 ok(JSON.stringify(await J(()=>{logV=['a','b','c'];const x=[nuevas(['a','b','c']),nuevas(['a','b','c','d','e']),nuevas(['b','c','d'])];logV=[];return[...x,nuevas(['y','z'])]}))==='[[],["d","e"],["d"],["y","z"]]','Solo cuentan las líneas nuevas del registro');

 console.log('4. Señal de audio (sin altavoz)');
 /* cuatro páginas a la vez: cada medida necesita un motor de audio nuevo */
 const Q=await Promise.all([1,2,3,4].map(()=>b.newPage()));for(const q of Q){await q.route(/fonts|cdnjs/,r=>r.abort());
 await q.addInitScript(()=>{localStorage.clear();window.AudioContext=function(){const c=new OfflineAudioContext(2,44100*7,44100);window.__o=c;Object.defineProperty(c,'state',{get:()=>'running'});return c}})}
 const mide=async(q,f,a)=>{await q.goto(srv.url+'/index.html');return q.evaluate(async([f,a])=>{SND.volumen({son:true,amb:.7,fx:.8});if(f==='capa')SND.ambiente({[a]:1},.2);else if(f==='mezcla')SND.ambiente(...SON[a]);else{SND.ambiente({},.1);SND.fx(a,.5)}SND.programa(6.5);const u=await __o.startRendering();const d=u.getChannelData(0);let m=0,s=0,nan=0;for(let i=0;i<d.length;i++){const v=d[i];if(!(v===v))nan++;m=Math.max(m,Math.abs(v));s+=v*v}return{pico:+m.toFixed(3),rms:+Math.sqrt(s/d.length).toFixed(4),nan}},[f,a])};
 const nom=await J(()=>({c:SND.CAPAS,f:SND.FX,s:Object.keys(SON)}));
 for(const [t,l] of [['capa',nom.c],['fx',nom.f],['mezcla',nom.s]]){const R={};const cola=l.slice();await Promise.all(Q.map(async q=>{let k;while(k=cola.shift())R[k]=await mide(q,t,k)}));
  const raro=Object.entries(R).filter(([k,r])=>r.nan||r.pico>1||r.pico<.004&&k!=='truenos'&&k!=='noche');ok(!raro.length,`${l.length} de tipo «${t}»: se oyen y no saturan`,raro);
  if(process.argv.includes('--niveles'))console.log(Object.entries(R).map(([k,r])=>`     ${k} pico ${r.pico} rms ${r.rms}`).join('\n'))}
 ok(!errs.length,'Sin errores en la consola',errs);
 await b.close();srv.close();console.log(fallos?`\n${fallos} fallos`:'\nTodo bien');process.exit(fallos?1:0)})().catch(e=>{console.error(e);process.exit(1)});
