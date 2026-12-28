/* Pruebas de las partidas guardadas, la copia de seguridad, la crónica y los logros, en un
   navegador con tamaño de móvil. Uso: node pruebas/partidas.js [carpeta para capturas]
   (requiere el paquete "playwright" con Chromium) */
const {chromium}=require('playwright');
const {servir}=require('./servidor.js');
let fallos=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fallos++};
const eq=(a,x,m)=>{const A=JSON.stringify(a),X=JSON.stringify(x);ok(A===X,m+(A===X?'':`: ${A} (esperado ${X})`))};
(async()=>{const srv=await servir(require('path').resolve(__dirname,'..')),b=await chromium.launch(),fotos=process.argv[2];const errs=[];
 const nueva=async(ini,arg)=>{const x=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:fotos?2:1,permissions:['clipboard-read','clipboard-write'],acceptDownloads:true}),p=await x.newPage();
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push(m.text())});
  await p.route(/fonts|cdnjs/,r=>r.abort());await p.addInitScript(()=>localStorage.setItem('cripta35-dados','off'));if(ini)await p.addInitScript(ini,arg);
  await p.goto(srv.url+'/index.html');
  await p.evaluate(()=>{window.pj=(n,cls,o={})=>{const c=newChar();c.name=n;c.cls=cls;defaultBase(c);c.al=CL[cls].al[0];Object.assign(c,o);S={screen:'play',step:0,c,g:null};newGame()};
   window.vence=(en,hp)=>{startFight(en);S.g.cmb.en.forEach(e=>e.hp=0);if(hp)S.g.hp=hp;checkEnd();render()};window.nombres=()=>ptList().map(x=>x.c.name).sort()});return p};
 const foto=async(p,n)=>{if(fotos){await p.evaluate(()=>{document.querySelectorAll('.toast').forEach(t=>t.remove());scrollTo({top:0,behavior:'instant'})});await p.waitForTimeout(600);await p.screenshot({path:`${fotos}/${n}.png`,fullPage:true})}};
 const V=(p,v)=>p.click(`[data-a="ptview"][data-v="${v}"]`);

 console.log('1. La partida que ya había');
 const p0=await nueva();await p0.evaluate(()=>{pj('Vieja','guer');vence('gob');act('cont')});
 const vieja=await p0.evaluate(()=>{const x=JSON.parse(localStorage.getItem('cripta35-v1'));delete x.pt;delete x.confirm;x.g.mem.av=[{t:'La mina',r:'Salvó la mina.',fin:'lograda'}];return JSON.stringify(x)});
 const p=await nueva(s=>{if(!localStorage.getItem('cripta35-v1'))localStorage.setItem('cripta35-v1',s)},vieja);
 eq(await p.evaluate(s=>{const v=JSON.parse(s),x=JSON.parse(localStorage.getItem('cripta35-v1'));delete x.pt;return[JSON.stringify(x)===JSON.stringify(v),S.c.name,S.g.node,nombres()]},vieja),[true,'Vieja','gob_win',['Vieja']],'Se abre donde estaba, sin cambios, y aparece en la lista');
 ok(/Aventuras anteriores.*La mina/s.test(await p.textContent('.diary')),'Las aventuras que ya estaban en el diario se siguen viendo');

 console.log('2. Varias partidas');
 await V(p,'partidas');await p.click('[data-a="ptnew"]');
 eq(await p.evaluate(()=>[S.screen,S.pt===undefined,nombres()]),['create',true,['Vieja']],'«Nueva partida» deja la anterior guardada');
 await p.fill('#f-name','Borrador');await V(p,'partidas');
 eq(await p.evaluate(()=>[nombres(),document.querySelectorAll('.ptl article').length]),[['Borrador','Vieja'],2],'Un personaje a medio crear también se guarda');
 await p.evaluate(()=>{VIEW='';pj('Brena','mago');startFight('lobo');S.g.hp=7;render()});
 const id=await p.evaluate(()=>S.pt.id),cmb=await p.evaluate(()=>JSON.stringify(S.g));
 await V(p,'partidas');await foto(p,'partidas');
 await p.locator('article',{hasText:'Vieja'}).locator('[data-a="ptopen"]').click();
 eq(await p.evaluate(()=>[S.c.name,S.g.node,!!S.g.cmb]),['Vieja','gob_win',false],'Cambiar de partida');
 await p.reload();eq(await p.evaluate(()=>S.c.name),'Vieja','Al recargar se abre la última que jugabas');
 await V(p,'partidas');await p.locator('article',{hasText:'Brena'}).locator('[data-a="ptopen"]').click();
 eq(await p.evaluate(([i,c])=>[S.pt.id===i,JSON.stringify(S.g)===c],[id,cmb]),[true,true],'El combate a medias vuelve exactamente igual');
 await V(p,'partidas');await p.locator('article',{hasText:'Vieja'}).locator('[data-a="ptdup"]').click();
 eq(await p.locator('.ptl article',{hasText:'Vieja'}).count(),2,'Duplicar');
 const del=p.locator('article',{hasText:'copia'}).locator('[data-a="ptdel"]');await del.click();
 eq(await p.locator('.ptl article',{hasText:'Vieja'}).count(),2,'Borrar pide confirmación');
 await p.locator('.btn.del').click();eq(await p.locator('.ptl article',{hasText:'Vieja'}).count(),1,'y al segundo toque borra solo esa');
 await p.evaluate(()=>{dmBusy=true});await p.locator('article',{hasText:'Vieja'}).locator('[data-a="ptopen"]').click();
 eq(await p.evaluate(()=>{const n=S.c.name;dmBusy=false;return n}),'Brena','No se cambia de partida mientras el DM narra');

 console.log('3. Copia de seguridad');
 await p.evaluate(()=>{const g=ptList().find(x=>x.c.name==='Vieja');g.g.mem.hec=[{t:'Dijo "adiós" & se fue <ayer>'}];localStorage.setItem(K_PART+g.pt.id,JSON.stringify(g));render()});
 await p.waitForSelector('[data-a="ptcopy"]:not([disabled])');await p.waitForTimeout(200);await p.click('[data-a="ptcopy"]');await p.waitForTimeout(100);
 const cod=await p.evaluate(()=>navigator.clipboard.readText()),bytes=await p.evaluate(()=>JSON.stringify(ptList()).length);
 ok(/^CRIPTA1:/.test(cod),`Código copiado: ${cod.length} caracteres para 3 partidas de ${bytes}`);
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-a="ptfile"]')]);const arch=await dl.path();
 ok(/^cripta-copia-\d{4}-\d\d-\d\d\.txt$/.test(dl.suggestedFilename())&&/^CRIPTA1:/.test(require('fs').readFileSync(arch,'utf8')),'Archivo '+dl.suggestedFilename());
 const q=await nueva();await q.evaluate(()=>pj('Local','barb'));await V(q,'partidas');
 await q.fill('#f-copia',cod.replace(/(.{60})/g,'$1\n '));await q.click('[data-a="ptimp"]');await q.waitForSelector('.ptm');
 eq(await q.evaluate(()=>[nombres(),S.c.name]),[['Borrador','Brena','Local','Vieja'],'Local'],'En otro navegador se añaden todas y la abierta sigue igual: '+await q.textContent('.ptm'));
 await q.setInputFiles('#f-arch',{name:'copia.txt',mimeType:'text/plain',buffer:require('fs').readFileSync(arch)});await q.waitForFunction(()=>/3 ya estaban/.test(document.querySelector('.ptm').textContent));
 eq(await q.locator('.ptl article').count(),4,'Recuperar la misma copia desde el archivo no duplica nada');
 await q.locator('article',{hasText:'Brena'}).locator('[data-a="ptopen"]').click();await q.evaluate(()=>{S.g.gold+=50;render()});await V(q,'partidas');await q.fill('#f-copia',cod);await q.click('[data-a="ptimp"]');await q.waitForFunction(()=>/añadido 1/.test((document.querySelector('.ptm')||{}).textContent));
 eq(await q.evaluate(()=>ptList().filter(x=>x.c.name==='Brena').map(x=>x.g.gold).sort((a,b)=>a-b)),[15,65],'Si has avanzado desde la copia, la antigua entra aparte y no pisa la nueva');
 await q.fill('#f-copia',cod.slice(0,-400));await q.click('[data-a="ptimp"]');await q.waitForFunction(()=>/incompleto/.test(document.querySelector('.ptm').textContent));ok(true,'Una copia cortada se rechaza con un aviso');
 const malo=await q.evaluate(async()=>{const mk=async p=>{const u=new TextEncoder().encode(JSON.stringify({app:'cripta',v:1,p,l:{}}));return'CRIPTA0:'+b64(u)};const x=JSON.parse(JSON.stringify(S)),y=JSON.parse(JSON.stringify(S)),n=ptList().length;
  x.pt.id='maliciosa1';x.c.name='Mala';x.g.cmb=null;x.g.node='molino';x.g.res={txt:'<img src=x onerror="window.pwn=1"><b>hola</b>',next:'molino',line:''};y.pt.id='rota12345';y.c.race='nada';const m=await ptImport(await mk([x,y,5]));
  ptSwitch(ptList().find(z=>z.c.name==='Mala'));await new Promise(r=>setTimeout(r,200));return[ptList().length-n,window.pwn||0,document.querySelectorAll('.result img').length,document.querySelectorAll('.result b').length,/2 estaban dañadas/.test(m)]});
 eq(malo,[1,0,0,1,true],'Una copia manipulada no ejecuta nada y las partidas rotas no entran');

 console.log('4. Crónica');
 const r=await nueva();
 eq(await r.evaluate(()=>{pj('Cro','guer');go('cruce');go('carros');go('molino');vence('gob',2);act('cont');S.g.over={dead:false};act('retry');go('molino_int');go('molino_int');return[S.pt.cap.length,S.pt.cap[0].n]}),[1,['Aceptó el encargo de Irene Malvar: traer de vuelta a Tomé y a Lía, perdidos cerca del molino viejo.','Subió la colina por el camino de carros.','Llegó al molino viejo.','Venció en combate a 2 × Goblin.','Cayó en «Junto a la hoguera», pero el destino le dio otra oportunidad.','Entró en el molino.']],'Se escribe sola, sin repetirse, y sobrevive a «Volver a intentarlo»');
 eq(await r.evaluate(()=>{S.g.f.rindio=1;go('final');newGame(S.g.xp);go('cruce');newGame();startLibre();const g=S.g;g.lib.nom='La mina';libCr(g.lib,'Llegó a la mina.');memAdv(g,'La mina','Salvó la mina.','lograda');return S.pt.cap.map(c=>[c.t,c.fin,c.n.length])}),[['La cripta del molinero','lograda',6],['La cripta del molinero','sin terminar',1],['La mina','lograda',1]],'Un capítulo por aventura, con su final');
 await r.evaluate(()=>render());await r.click('[data-a="ptdia"]');await r.fill('#f-notas','Irene miente <b>');await r.evaluate(()=>render());
 eq(await r.evaluate(()=>[document.activeElement.id,document.activeElement.value]),['f-notas','Irene miente <b>'],'Las notas no pierden el foco si la pantalla se repinta');
 await r.reload();eq(await r.evaluate(()=>[document.querySelector('#f-notas').value,/Irene miente/.test(memText(S.g))]),['Irene miente <b>',false],'Las notas se guardan y el DM no las ve');
 await r.evaluate(()=>{DETS.dia=true;render()});await foto(r,'diario');
 eq(await r.evaluate(()=>{for(let i=0;i<70;i++){newGame();for(let k=0;k<80;k++)ptNote('x'.repeat(300)+k);memAdv(S.g,'A'+i,'y'.repeat(900),'lograda')}return[S.pt.cap.length,Math.max(...S.pt.cap.map(c=>c.n.length)),JSON.stringify(S.pt).length<150000]}),[40,60,true],'La crónica tiene tope de tamaño');

 console.log('5. Logros');
 const l=await nueva();const H=()=>l.evaluate(()=>Object.keys(lgGet()).sort());
 eq(await H(),[],'Al empezar no hay ninguno');
 await l.evaluate(()=>{pj('Lia','guer');vence('gob',2)});eq(await H(),['pelos','primera'],'Primera sangre y Por los pelos');
 ok(/Logro: /.test(await l.textContent('.toast.lgt')),'Sale un aviso');
 eq(await l.evaluate(()=>{newGame();S.g.f.pass=1;go('cripta');go('puerta');return[!!lgGet().manos,!!lgGet().anselmo]}),[true,true],'Manos limpias y En nombre de Anselmo');
 eq(await l.evaluate(()=>{newGame();S.g.f.rindio=1;vence('esq',99);go('final');return['molino','rendido','prisa','tiron','sano'].map(k=>!!lgGet()[k])}),[true,true,true,true,true],'Los del final del molino');
 eq(await l.evaluate(()=>{const n=S.pt.st.n20;setDie(20,'Prueba: d20 20');const a=S.pt.st.n20-n;setDie(20,'Prueba de Fuerza: d20 (20)');const s=JSON.stringify(S);PROBING=true;setDie(20,'x');S.g.gold=999;render();PROBING=false;S=JSON.parse(s);return[a,S.pt.st.n20-n,!!lgGet().oro]}),[0,1,false],'La tirada de prueba y los ensayos del modo «Lanzar» no cuentan');
 eq(await l.evaluate(()=>{pj('Dos','mago');pj('Tres','pica');render();return!!lgGet().mesa}),true,'Una mesa de tres');
 await V(l,'logros');await foto(l,'logros');
 ok(await l.evaluate(()=>LOGROS.length===new Set(LOGROS.map(x=>x.id)).size&&document.querySelectorAll('.lgl li.on').length===Object.keys(lgGet()).length),'La pantalla enseña los conseguidos');
 const n0=(await H()).length;await l.evaluate(()=>{ptList().forEach(x=>{act('ptdel',x.pt.id);act('ptdel',x.pt.id)})});eq([(await H()).length,await l.evaluate(()=>ptList().length)],[n0,0],'Borrar todas las partidas no borra los logros');
 const v=await nueva(s=>localStorage.setItem('cripta35-v1',s),vieja.replace('"node":"gob_win"','"node":"puerta"').replace('"f":{}','"f":{"pass":1}'));
 eq(await v.evaluate(()=>[S.g.node,!!lgGet().anselmo,!!lgGet().libre]),['puerta',false,true],'Con una partida antigua solo se dan los logros que se pueden comprobar');

 console.log('6. Sin sitio para guardar, y móvil');
 const z=await nueva(()=>{Storage.prototype.setItem=()=>{throw new Error('Quota')}});await z.evaluate(()=>pj('Zeta','guer'));
 await z.click('[data-a="reset"]');eq(await z.evaluate(()=>S.c.name),'Zeta','Si no se puede guardar, avisa antes de dejar la partida');
 await V(z,'partidas');ok(await z.isVisible('.ptw'),'y lo explica en «Partidas»');
 for(const [q2,n] of [[p,'partidas'],[l,'logros'],[r,'diario']])ok(await q2.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${n}: sin desbordamiento horizontal`);
 ok(!errs.length,'sin errores en la consola'+(errs.length?': '+[...new Set(errs)].slice(0,5).join(' | '):''));
 await b.close();srv.close();console.log(fallos?`\n${fallos} comprobaciones fallaron.`:'\nTodas las comprobaciones pasaron.');process.exit(fallos?1:0)})().catch(e=>{console.error(e);process.exit(1)});
