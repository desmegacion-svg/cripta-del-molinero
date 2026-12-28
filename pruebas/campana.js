/* Pruebas de la campaña de Valdehondo: todas las escenas se pintan con cualquier combinación de
   decisiones, los destinos existen, las decisiones llegan al Diario y a las escenas, el DM recibe
   el contexto de cada aventura y se juegan campañas enteras al azar con varias clases.
   Uso: node pruebas/campana.js [semilla]   (requiere el paquete "playwright" con Chromium) */
const {chromium}=require('playwright');
const {servir}=require('./servidor.js');
let fallos=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fallos++};
const eq=(a,x,m)=>{const A=JSON.stringify(a),X=JSON.stringify(x);ok(A===X,`${m}: ${A}`+(A===X?'':` (esperado ${X})`))};
(async()=>{const srv=await servir(require('path').resolve(__dirname,'..'));const b=await chromium.launch();const errs=[];
 const abre=async semilla=>{const p=await b.newPage({viewport:{width:390,height:844}});
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push(m.text())});
 await p.route(/fonts|cdnjs/,r=>r.abort());
 await p.addInitScript(()=>{localStorage.setItem('cripta35-dados','off');window.claude={use:async n=>n==='sample'?async(q,o)=>window.__dm(q,o):null}});
 await p.goto(srv.url+'/index.html');await p.waitForFunction(()=>DMSTATE==='ok');
 await p.evaluate(semilla=>{let a0=semilla>>>0;Math.random=()=>{a0=(a0+0x6D2B79F5)>>>0;let t=a0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
  /* Sube de nivel sin pasar por la pantalla: dado medio, conjuros al azar de su lista. */
  window.nivel=(c,L)=>{while(LV(c)<L){c.lvl=LV(c)+1;(c.hpL=c.hpL||[]).push(CL[c.cls].dg/2+1);if(c.lvl===4)c.inc=[CL[c.cls].ord[0]]}const sl=calc(c).slots;if(sl)for(const l of slotLvs(sl)){const P=spellPool(c,l).sort((x,y)=>(SP[y].of?1:0)-(SP[x].of?1:0));let n=Math.min(sl['n'+l]||0,P.length)-c.spells.filter(s=>spLv(s,c.cls)===l).length;for(const s of P)if(n>0&&!c.spells.includes(s)){c.spells.push(s);n--}}};
  window.pj=(cls,L)=>{const c=newChar();c.name='Prueba';c.cls=cls;defaultBase(c);c.al=CL[cls].al[0];c.hero=true;c.hpL=[];c.lvl=1;CL[cls].sk.slice(0,6).forEach(k=>c.ranks[k]=L+3);c.feats=['dureza',c.cls==='mago'||c.cls==='hech'?'inic':'soltura'];if(cls==='cler')c.domain='curacion';S={screen:'play',step:0,c,g:null};nivel(c,L);newGame(XPN[L]);S.g.gold=115};
  window.sigue=()=>{const g=S.g;if(g.res)act('cont')};
  window.elige=t=>{const i=N[S.g.node].o().findIndex(o=>o.l.includes(t));if(i<0)throw new Error(`«${t}» no está en ${S.g.node}: `+N[S.g.node].o().map(o=>o.l).join(' / '));act('opt',i);sigue()};
  /* Jugador sencillo: se cura si está mal, usa conjuros de ataque y, si no, pega o dispara. */
  window.pelea=()=>{let k=0;for(;k<400&&S.g.cmb&&!S.g.over;k++){const g=S.g,cm=g.cmb,c=S.c,m=maxHp();
    if(cm.aim){const q=document.querySelector('[data-a=aimgo]:not([disabled])');q?q.click():act('aimx');if(!q)cm.nosp=1;continue}
    if(cm.t.ac){act('endt');continue}
    if(g.hp<m*.35&&g.pots>0){act('pot');continue}
    if(c.cls==='barb'&&!g.cb.rage&&g.uses.rage>0&&!g.fat){act('rage');continue}
    if(turnLv(c)&&g.uses.turn>0&&active().filter(x=>x.und).length>1&&k<3){act('turn');continue}
    if(!cm.nosp&&knownSpells(c).some(s=>SP[s].of&&canCast(s))){cm.menu='sp';render();const q=[...document.querySelectorAll('.acts [data-a=cast]:not([disabled])')].filter(x=>SP[x.dataset.v.split(':')[0]].of).pop();if(q){const h=cm.lg.length;q.click();if(S.g.cmb&&S.g.cmb===cm&&cm.lg.length===h&&!cm.aim)cm.nosp=1;continue}cm.menu='';render()}
    render();const near=active().filter(e=>mAdj(pPos(),e.p)).sort((x,y)=>x.hp-y.hp)[0];if(near){cm.tgt=near.id;render()}
    const C=calc(c,g),q=document.querySelector(`.acts [data-a=${C.rw&&C.ra>C.ma+1&&!near?'ran':'mel'}]:not([disabled])`)||document.querySelector('.acts [data-a=mel]:not([disabled])')||document.querySelector('.acts [data-a=ran]:not([disabled])');q?q.click():act('endt')}
   return k}},semilla);return p};
 const sem=+process.argv[2]||1,p=await abre(sem);
 const J=(f,a)=>p.evaluate(f,a);

 console.log('1. Escenas');
 const r1=await J(()=>{const raros=new Set(),K=Object.keys(VHF),nodos=Object.keys(N).filter(k=>N[k].av);let n=0;
  const malo=(k,t)=>{if(/undefined|NaN|\[object|null/.test(t))raros.add(k+': '+(/.{30}(undefined|NaN|\[object|null).{20}/.exec(t)||[t])[0]);if(/\b(vosotr|os (dan|miran)|vuestr|cog(er|es|e)\b)|\w+(áis|éis)\b/i.test(t))raros.add(k+' español de España: '+t.slice(0,60))};
  for(let v=0;v<24;v++)for(const k of nodos){pj(Object.keys(CL)[v%11],2+v%4);vhStart();const g=S.g;g.vh.cap=/^c\d/.test(k)?+k[1]-1:v%4;K.forEach(q=>{if(Math.random()<.5)g.vh.f[q]=1});for(const q of Object.keys(ENC))g.vh.enc[q]=Math.floor(Math.random()*3);g.gold=v%2?500:0;
   for(const q of ['rastro','clave','siete','infil','alerta','dentro','sigue','bib','biblio','celda','habla','rufo','pronto','nomb','libroFuego','cerca','con'])if(Math.random()<.4)g.f[q]=1;
   go(k);malo(k,app.innerHTML);n++;for(const x of Object.keys(dmExits()))if(!(x.startsWith('F:')?FIGHTS[x.slice(2)]:N[x]))raros.add(k+' → '+x);if(Object.values(dmClues()).some(x=>!x))raros.add('pista en '+k);S.g.dm={node:k,h:[]};malo(k,dmPrompt('x').replace(/null|sin vosotros[^.]*/g,''));
   const base=JSON.stringify(S);for(let i=0;i<N[k].o().length;i++){S=JSON.parse(base);const o=N[S.g.node].o()[i];if(!o||o.dis)continue;o.run();const g=S.g;if(g.res){malo(k+'/'+o.l,g.res.txt);const x=g.res.next;if(!(x.startsWith('F:')?FIGHTS[x.slice(2)]:N[x]))raros.add(k+'/'+o.l+' → '+x)}n++}}
  return{n,nodos:nodos.length,raros:[...raros].slice(0,8)}});
 ok(!r1.raros.length,`${r1.nodos} escenas, ${r1.n} comprobaciones con decisiones al azar`+(r1.raros.length?': '+r1.raros.join(' · '):''));

 console.log('2. Decisiones que se recuerdan');
 eq(await J(()=>{pj('guer',2);S.g.f.rindio=1;go('final');elige('Quedarte');return[S.g.node,S.g.gold,S.g.vh.f.rindio,encDe('concejo').length]}),['valde',215,1,0],'Del final del molino al pueblo, con el oro y sabiendo que Morvan vive');
 eq(await J(()=>{elige('Posada');elige('Escuchar a Gaspar');const a=S.g.mem.pro[0].e;elige('Encargo:');S.g.f.x=1;go('e_muro');elige('Enseñárselo solo');return[a,S.g.mem.pro[0].e,trato('Gaspar'),S.g.vh.f.fiebre,S.g.node]}),['abierta','cumplida',4,1,'valde'],'Prometer y cumplir un encargo queda en el Diario y cambia la actitud');
 eq(await J(()=>{S.g.vh.cap=2;elige('Corral');elige('Escuchar a Nuño');go('c3_ini');return[S.g.mem.pro.find(x=>/Nuño/.test(x.t)).e,trato('Nuño'),S.g.f.def]}),['rota',1,['barr']],'Una promesa sin cumplir se rompe, y solo ayuda quien es tu amigo');
 eq(await J(()=>{const n=()=>c3Ola().length,f=S.g.f,v=S.g.vh.f;f.def=[];v.lobos=0;const a=n();f.def=['barr','bend'];v.lobos=1;const b2=n();f.def=['barr','bend','perros','morvan'];v.morvanSin=1;return[a,b2,n(),c3Ola()[0]]}),[6,3,3,'morvanZ'],'Las defensas reducen el asalto, y Morvan sin tumba vuelve');
 eq(await J(()=>{pj('guer',3);vhStart();S.g.vh.f.nombre=1;newGame(S.g.xp);const a=S.g.vh&&S.g.vh.f.nombre;const l=N.intro.o().some(o=>/ya está resuelto/.test(o.l));S={screen:'play',step:0,c:S.c,g:null};newGame();return[a,l,!!S.g.vh]}),[1,true,false],'La campaña sigue si repites el molino y se borra con otro personaje');
 eq(await J(()=>{pj('guer',3);vhStart();S.g.gold=77;startLibre();const a=S.g.lib.from;act('libquit');return[a,S.g.node,S.g.gold,!!S.g.vh]}),['valde','valde',77,true],'Aventura libre desde la posada y vuelta al pueblo');

 console.log('3. DM con IA en la campaña');
 const dm=await J(async()=>{pj('bard',3);vhStart();S.g.vh.f.odon=1;go('v_posada');window.__dm=async(q,o)=>{window.__q=q;const t=n=>o.tools.find(x=>x.name===n);await t('recordar').execute({personas:[{nombre:'Gaspar',actitud:'aliado',nota:'Le contó un chiste.'}]});const r=await t('resolver').execute({px:300});return{text:'Gaspar ríe. '+JSON.stringify(r.aplicado.px)}};
  dmDraft='Cuento un chiste';await dmSend();const a=[/Valdehondo»/.test(__q),/hermano Odón/i.test(__q),/Tomé y Lía atados/.test(__q),trato('Gaspar'),S.g.xp-3000];
  go('c2_biblio');window.__dm=async(q,o)=>{const t=o.tools.find(x=>x.name==='resolver');const mal=await t.execute({destino:'c3_fin'});await t.execute({destino:'c2_claustro',pistas:['carta','fiebre'],px:100});return{text:mal.error?'ok':'mal'}};dmDraft='Busco';await dmSend();const b2=[S.g.dm.h.at(-1).a,S.g.vh.f.carta,S.g.dm.next];act('dmgo');return[a,b2,S.g.node]});
 eq(dm,[[true,true,false,4,0],['ok',1,'c2_claustro'],'c2_claustro'],'Contexto propio, el Diario cambia el trato, sin PX en el pueblo, y pistas y salidas limitadas');

 console.log('4. Campañas enteras al azar');
 /* en varias páginas a la vez: cada una juega una parte de las clases */
 const NP=Math.max(1,Math.min(4,require('os').cpus().length)),parte=(k)=>{const[i,n]=k,R=[],duros=[],raros=new Set();for(const [v,cls] of [...Object.keys(CL),...Object.keys(CL)].entries()){if(v%n!==i)continue;pj(cls,2);S.c.ranks.dip=5;vhStart();const D={},tot={},gana8=new Set();let pasos=0;
   while(S.g.vh.cap<3&&pasos++<900){const g=S.g,k=g.node;if(!g.cmb&&!g.over&&g.res&&!g.res.next)raros.add('sin salida '+k);
    if(g.over){const F=D.__f||k;D[F]=(D[F]||0)+1;act('retry');if(D[F]===8)gana8.add(F);continue}
    if(g.cmb){D.__f=g.cmb.win;if(gana8.has(D.__f)){duros.push(cls+' '+D.__f);gana8.delete(D.__f);g.cmb.en.forEach(e=>e.hp=0);checkEnd();continue}tot[g.cmb.win]=(tot[g.cmb.win]||0)+1;if(pelea()>=400){raros.add('combate sin fin '+g.cmb?.win);break}continue}
    if(g.res){act('cont');continue}
    if(canLevel()&&k==='valde')nivel(S.c,LV(S.c)+1);
    const os=N[k].o().map((o,i)=>[o,i]).filter(([o])=>!o.dis&&!/Subir a nivel|rumores|Preguntarle por|Descansar en la posada/.test(o.l));let q=os;if(k==='valde'){const e=os.filter(([o])=>o.ex===1);q=e.length?e:os.filter(([o])=>o.ex===2)}else if(k.startsWith('v_')){const e=os.filter(([o])=>/Escuchar a|Encargo/.test(o.l));q=e.length?e:k==='v_concejo'?os.filter(([o])=>/^Capítulo/.test(o.l)):os.filter(([o])=>/Volver/.test(o.l))}
    if(/^c|^e/.test(k)&&v<11){const f=q.filter(([o])=>/Atac|Luchar|Asalt|fuerza|Caer|destruir|Acabar|Cortar/.test(o.l));if(f.length)q=f}
    if(g.hp<maxHp()*.8){const f=os.filter(([o])=>/Vendar|Acampar/.test(o.l));if(f.length)q=f}
    const[,i]=q[Math.floor(Math.random()*q.length)];if(g.hp<maxHp()*.5&&g.pots>0){act('xpot');continue}act('opt',i)}
   delete D.__f;R.push({cls,pelea:v<11,cap:S.g.vh.cap,xp:S.g.xp,nv:LV(S.c),muertes:D,pasos})}return{R,duros,raros:[...raros]}};
 const ps=await Promise.all(Array.from({length:NP},(_,i)=>abre(sem*100+i))),rs=await Promise.all(ps.map((q,i)=>q.evaluate(parte,[i,NP]))),r4={R:rs.flatMap(x=>x.R).sort((x,y)=>y.pelea-x.pelea),raros:rs.flatMap(x=>x.raros),duros:rs.flatMap(x=>x.duros)};await Promise.all(ps.map(q=>q.close()));
 for(const x of r4.R)console.log(`    ${x.pelea?'lucha siempre':'al azar      '} ${x.cls} · nivel ${x.nv} · ${x.xp} PX · ${x.pasos} pasos · derrotas ${JSON.stringify(x.muertes)}`);
 ok(!r4.raros.length&&r4.R.every(x=>x.cap===3),'todas las campañas llegan al final'+(r4.raros.length?': '+r4.raros.join(' · '):''));
 console.log('    combates que el jugador simulado no gana en 8 intentos: '+(r4.duros.join(', ')||'ninguno'));
 ok(!r4.duros.some(x=>/barb|guer|pala|cler|drui|expl/.test(x)),'las clases resistentes ganan todos los combates');
 ok(r4.R.every(x=>x.xp>=8500),'la experiencia alcanza para acercarse al nivel 5');

 console.log('5. Pantalla de móvil');
 for(const w of [390,360]){await p.setViewportSize({width:w,height:800});eq(await J(()=>{const mal=[];pj('guer',4);vhStart();for(const c of [0,1,2,3]){for(const k of Object.keys(N).filter(k=>N[k].av)){S.g.vh.cap=/^c\d/.test(k)?+k[1]-1:c;go(k);if(document.documentElement.scrollWidth>innerWidth)mal.push(k)}S.g.vh.cap=c;go('valde');const R=[...document.querySelectorAll('.vpin')].map(e=>e.getBoundingClientRect()),m=document.querySelector('.valde').getBoundingClientRect();R.forEach((a,i)=>{if(a.left<m.left||a.right>m.right||a.bottom>m.bottom)mal.push('chincheta '+i+' fuera');R.forEach((z,j)=>{if(j>i&&a.left<z.right&&z.left<a.right&&a.top<z.bottom&&z.top<a.bottom)mal.push(`chinchetas ${i} y ${j} se pisan`)})})}return[...new Set(mal)]}),[],`${w} px: sin desbordes ni lugares pisados en el mapa`)}
 ok(!errs.length,'sin errores en la consola'+(errs.length?': '+[...new Set(errs)].slice(0,5).join(' | '):''));
 await b.close();srv.close();console.log(fallos?`\n${fallos} comprobaciones fallaron.`:'\nTodas las comprobaciones pasaron.');process.exit(fallos?1:0)})().catch(e=>{console.error(e);process.exit(1)});
