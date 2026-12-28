/* Monstruos del SRD 3.5 para los niveles 3 a 5 (VD 1 a 5): datos, dibujos, aptitudes
   especiales (parálisis, hedor, consunción de energía, aliento, regeneración, desgarramiento)
   y el tablón de cacerías, para enfrentarse a ellos sin el DM con IA. Se carga después de las
   tablas y del combate, y añade lo suyo a EN, GEAR, FOE_SVG, TAC, LIB_FOES, MAPS, FIGHTS y N. */

/* En EN, además de lo habitual: ment: muerto viviente con mente (se le puede fintar); fx: daño de
   fuego extra; par: CD de la parálisis (elfos: los elfos son inmunes); neg: consunción de energía;
   reg: regeneración; inm: tipo de energía que no le afecta; vul: al que es vulnerable. */
Object.assign(EN,{
necrofago:{n:'Necrófago',hd:2,hp:13,ac:14,tac:12,ff:12,atk:2,dmg:'1d6+1',cr:20,x:2,f:0,r:2,v:5,xp:300,type:'muerto',evil:true,init:2,und:1,ment:1,fb:3,fpen:-4,par:{cd:12,elfos:1}},
huargo:{n:'Huargo',hd:4,hp:30,ac:14,tac:12,ff:12,atk:7,dmg:'1d6+4',cr:20,x:2,f:6,r:6,v:3,xp:600,type:'bestia',evil:true,init:2,trip:3,fb:6,fpen:-4},
ogro:{n:'Ogro',hd:4,hp:29,ac:16,tac:8,ff:16,atk:8,dmg:'2d8+7',cr:20,x:2,f:6,r:0,v:1,xp:900,type:'gigante',evil:true,init:-1,fb:3,fpen:-4},
caninf:{n:'Can del infierno',hd:4,hp:22,ac:16,tac:11,ff:15,atk:5,dmg:'1d8+1',cr:20,x:2,f:5,r:5,v:4,xp:900,type:'ajeno',evil:true,init:5,fb:4,fpen:-4,fx:'1d6',inm:'fuego',vul:'frio'},
tumulario:{n:'Tumulario',hd:4,hp:26,ac:15,tac:11,ff:14,atk:3,dmg:'1d4+1',cr:20,x:2,f:1,r:2,v:5,xp:900,type:'muerto',evil:true,init:1,und:1,ment:1,fb:3,fpen:-4,neg:1},
necrario:{n:'Necrario',hd:4,hp:29,ac:17,tac:13,ff:14,atk:5,dmg:'1d8+3',cr:20,x:2,f:1,r:4,v:6,xp:900,type:'muerto',evil:true,init:3,und:1,ment:1,fb:4,fpen:-4,par:{cd:15}},
minotauro:{n:'Minotauro',hd:6,hp:39,ac:14,tac:9,ff:14,atk:9,dmg:'3d6+6',cr:20,x:3,f:6,r:5,v:5,xp:1200,type:'humanoideM',evil:true,init:0,fb:6,fpen:-4},
trol:{n:'Trol',hd:6,hp:63,ac:16,tac:11,ff:14,atk:9,dmg:'1d6+6',cr:20,x:2,f:11,r:4,v:3,xp:1500,type:'gigante',evil:true,init:2,fb:3,fpen:-4,reg:5}
});
Object.assign(GEAR,{ogro:{arma:1},minotauro:{arma:1,metal:1}});
/* alc: alcance en casillas (los Grandes llegan a 3 m); full: ataque completo, si no se ha movido más
   de 1,5 m: [con qué, ajuste a su bono, daño; sin daño, el de su arma]; desg: daño extra si aciertan
   dos garras; emb: ataque al cargar; ali: aliento (radio en casillas, daño y CD); hed: CD del hedor; trd: bonificador para resistir
   un derribo (Fue o Des, +4 si es Grande, +4 si tiene cuatro patas). */
const GARRAS=(aj,dmg)=>[['una garra',aj,dmg],['la otra garra',aj,dmg]];
Object.assign(TAC,{
necrofago:{v:6,trd:2,full:[['un mordisco',0,'1d6+1'],...GARRAS(-2,'1d3')]},
huargo:{v:10,trd:7},
ogro:{v:6,alc:2,trd:9,r:{n:JAB,atk:1,dmg:'1d8+5',cr:20,x:2,inc:6,am:2}},
caninf:{v:8,trd:5,ali:{r:2,dmg:'2d6',cd:13}},
tumulario:{v:6,trd:1},
necrario:{v:6,trd:3,hed:15,full:[['un mordisco',0,'1d8+3'],...GARRAS(-2,'1d4+1')]},
minotauro:{v:6,alc:2,trd:8,emb:['los cuernos',0,'4d6+6'],full:[['el hacha',0],['el hacha otra vez',-5],['los cuernos',-5,'1d8+2']]},
trol:{v:6,alc:2,trd:10,desg:'2d6+9',full:[...GARRAS(0,'1d6+6'),['un mordisco',-5,'1d6+3']]}
});
Object.assign(LIB_FOES,{
necrofago:'muerto viviente que devora cadáveres; astuto; sus golpes paralizan (los elfos son inmunes); cementerios y criptas',
huargo:'lobo enorme, malvado e inteligente, que habla; derriba a su presa; va en pareja o en manada',
ogro:'gigante brutal y torpe de 3 m con un gran garrote; llega lejos y golpea muy fuerte; acepta sobornos',
caninf:'perro infernal; aliento de fuego y mordisco ardiente; inmune al fuego, vulnerable al frío',
tumulario:'muerto viviente de los túmulos, lleno de odio; habla; su golpe roba energía vital (niveles negativos)',
necrario:'necrófago mayor, jefe de su manada; hedor que indispone y parálisis más fuerte (también a los elfos)',
minotauro:'bestia con cabeza de toro y gran hacha; carga demoledora; laberintos y cavernas; nunca se pierde',
trol:'gigante hambriento de garras largas; se regenera: solo el fuego o el ácido lo rematan'});
Object.assign(FOE_SVG,{
necrofago:'<path d="M16 24q16-18 32 0l3 14-8 16H21l-8-16z" fill="#8f9a86"/><path d="M14 26L6 16l12 4M50 26l8-10-12 4" fill="#8f9a86"/><circle cx="25" cy="31" r="4" fill="#16121a"/><circle cx="39" cy="31" r="4" fill="#16121a"/><circle cx="25" cy="31" r="1.6" fill="#e2b93b"/><circle cx="39" cy="31" r="1.6" fill="#e2b93b"/><path d="M21 42q11 9 22 0l-3 9q-8 5-16 0z" fill="#3b1218"/><path d="M24 44l2 5 2-4M30 46l2 5 2-5M36 45l2 4 2-5" fill="#f3e7d4"/>',
huargo:'<path d="M10 10l12 16h20l12-16 4 26-10 18-8 6H24l-8-6L6 36z" fill="#2f2a36"/><path d="M14 18l6 10M50 18l-6 10" stroke="#5a5064" stroke-width="4"/><path d="M22 44q10 6 20 0l-4 14H26z" fill="#4a4254"/><path d="M20 33l9 4M44 33l-9 4" stroke="#d0414f" stroke-width="4" stroke-linecap="round"/><path d="M26 52l2 5 2-5M34 52l2 5 2-5" fill="#fff"/><path d="M29 44h6l-3 4z" fill="#0d0a10"/>',
ogro:'<path d="M12 60q-2-20 8-24h24q10 4 8 24z" fill="#6b4a2e"/><ellipse cx="32" cy="28" rx="18" ry="20" fill="#b59a5a"/><path d="M14 28l-7-4 5 11zM50 28l7-4-5 11z" fill="#b59a5a"/><path d="M20 21q6-3 10 2M44 21q-6-3-10 2" stroke="#4a3520" stroke-width="3.5" fill="none"/><circle cx="26" cy="26" r="2.5" fill="#16121a"/><circle cx="38" cy="26" r="2.5" fill="#16121a"/><ellipse cx="32" cy="32" rx="5" ry="3.5" fill="#94793f"/><path d="M21 40q11-5 22 0" stroke="#3b2018" stroke-width="3" fill="none"/><path d="M24 40l2-7 3 6M35 39l3-6 2 7" fill="#f3e7d4"/>',
caninf:'<path d="M12 12l10 14h20l10-14 5 24-9 16-8 7H24l-8-7-9-16z" fill="#4a1a16"/><path d="M18 24q2-9 7-12 0 6 4 8 0-8 4-13 2 8 5 11 4-3 5-7 5 6 3 13z" fill="#e8762c"/><path d="M24 24q2-5 4-6l3 4 2-5 3 5 3-2 1 4z" fill="#f6d365"/><circle cx="25" cy="35" r="3.2" fill="#f6d365"/><circle cx="39" cy="35" r="3.2" fill="#f6d365"/><path d="M23 46q9 6 18 0l-3 11H26z" fill="#e8762c"/><path d="M26 48l2 5 2-4M34 49l2 4 2-5" fill="#fff"/>',
tumulario:'<path d="M12 60q-2-34 20-52 22 18 20 52z" fill="#3a3f52"/><path d="M20 28q12-16 24 0l1 12-7 14H26l-7-14z" fill="#9aa3ac"/><circle cx="26" cy="33" r="4.5" fill="#0d0a10"/><circle cx="38" cy="33" r="4.5" fill="#0d0a10"/><circle cx="26" cy="33" r="2" fill="#7fd4ff"/><circle cx="38" cy="33" r="2" fill="#7fd4ff"/><path d="M27 46h10M29 44v4M32 44v4M35 44v4" stroke="#16121a" stroke-width="1.8"/><path d="M20 24q12-14 24 0" stroke="#c9a94a" stroke-width="3.5" fill="none"/>',
necrario:'<path d="M14 22q18-20 36 0l4 16-9 18H19L10 38z" fill="#6f5a78"/><path d="M13 24L3 12l15 6M51 24l10-12-15 6" fill="#6f5a78"/><path d="M20 14l3 8M32 10v8M44 14l-3 8" stroke="#3b2a44" stroke-width="3"/><circle cx="24" cy="31" r="5" fill="#16121a"/><circle cx="40" cy="31" r="5" fill="#16121a"/><circle cx="24" cy="31" r="2.2" fill="#d0414f"/><circle cx="40" cy="31" r="2.2" fill="#d0414f"/><path d="M18 41q14 10 28 0l-4 12q-10 6-20 0z" fill="#3b1218"/><path d="M22 43l2 7 3-5M30 46l2 6 2-6M37 45l3 5 2-7" fill="#f3e7d4"/>',
minotauro:'<path d="M18 22Q4 22 4 6q8 8 18 8zM46 22q14 0 14-16-8 8-18 8z" fill="#e4d7c0"/><path d="M16 20q16-12 32 0l-2 16-6 20H24l-6-20z" fill="#5c3a28"/><path d="M14 26l-7 5 10 3zM50 26l7 5-10 3z" fill="#5c3a28"/><circle cx="25" cy="29" r="3" fill="#d0414f"/><circle cx="39" cy="29" r="3" fill="#d0414f"/><ellipse cx="32" cy="48" rx="10" ry="8" fill="#a07a62"/><circle cx="28" cy="47" r="2" fill="#16121a"/><circle cx="36" cy="47" r="2" fill="#16121a"/><path d="M28 51a4 4 0 0 0 8 0" stroke="#e2b93b" stroke-width="2.5" fill="none"/>',
trol:'<path d="M18 16l4-10 4 8 4-10 4 10 5-9 3 9 5-6 1 12z" fill="#23302a"/><path d="M17 18q15-9 30 0l3 18-7 20H21l-7-20z" fill="#5a8a5e"/><path d="M16 26L5 20l8 15M48 26l11-6-8 15" fill="#5a8a5e"/><circle cx="25" cy="28" r="3" fill="#f6d365"/><circle cx="39" cy="28" r="3" fill="#f6d365"/><path d="M32 28q7 9 3 15-5 3-7-1z" fill="#426b48"/><path d="M21 47q11 6 22 0" stroke="#16201a" stroke-width="3" fill="none"/><path d="M23 48l2-7 3 8M36 49l3-8 2 7" fill="#f3e7d4"/>'
});

/* El valor de desafío del SRD supone un grupo de cuatro con objetos mágicos. En modo heroico, los
   monstruos de VD 3 o más tienen dos tercios de los PG, y el trol regenera 3 y desgarra una sola vez
   por combate, con la mitad de daño. */
function suaviza(e){if(!(EN[e.k].xp>=900)||e.k==='osgo')return;e.hp=e.max=Math.ceil(e.max*2/3);if(e.reg)e.reg=3}

/* ---------- alcance y ataques ---------- */
/* ¿Llega e a golpear en la casilla c? Los de tamaño Grande llegan a dos casillas, también en
   diagonal (la excepción de las reglas para el alcance de 3 m): no hay hueco por el que colarse. */
const eRch=(e,c)=>mAdj(e.p,c)||tac(e).alc>1&&Math.max(Math.abs(e.p[0]-c[0]),Math.abs(e.p[1]-c[1]))<=tac(e).alc&&los(e.p,c);
const canRch=(e,from,c)=>eRch({...e,p:from},c);
/* Daño a uno de los tuyos sin tirada de ataque: tú, el lobo o la criatura convocada. */
function hurtMine(k,x){const g=S.g;if(k==='p'){hurtP(x);clog(`Recibes ${x} de daño.`);return}
 clog(`${KN[k][0].toUpperCase()+KN[k].slice(1)} recibe ${x} de daño.`);
 if(k==='comp'){g.comp-=x;if(g.comp<=0)clog('Tu lobo cae malherido y deja de luchar.')}else{g.cb.inv.hp-=x;if(g.cb.inv.hp<=0){clog('La criatura convocada desaparece.');g.cb.inv=null}}}
/* Ataque completo. Sin él (o sin mapa), un ataque normal. */
function eFull(e,k){const K=tac(e);if(!K.full){eHit(e,k);return}let gar=0;
 for(const at of K.full){if(S.g.hp<=0||!alive(k))return;if(eHit(e,k,{at})&&/garra/.test(at[0]))gar++}
 if(K.desg&&gar>1&&S.g.hp>0&&alive(k)&&!(S.c.hero!==false&&e.st.desg)){e.st.desg=1;clog(`${e.nm} clava las dos garras y desgarra.`);hurtMine(k,S.c.hero!==false?Math.ceil(dice(K.desg).t/2):dice(K.desg).t)}}

/* ---------- salvaciones del personaje y aptitudes especiales ---------- */
function pSave(k,dc,lab){const C=calc(S.c,S.g),b=C[{f:'fo',r:'re',v:'vo'}[k]],r=d(20),ok=r===20||(r!==1&&r+b>=dc);
 clog(`${lab}. ${{f:'Fortaleza',r:'Reflejos',v:'Voluntad'}[k]}: d20 (${r}) ${sg(b)} = ${r+b} contra CD ${dc} → ${ok?'salvas':'fallas'}.`);return ok}
const parNow=()=>S.g.cb.par>0;
/* Efectos de un golpe acertado contra ti. */
function golpeEsp(e){const g=S.g,cb=g.cb,hero=S.c.hero!==false;
 if(e.neg)drena(e);
 if(e.par&&g.hp>0&&!parNow()&&!cb.parI&&!(e.par.elfos&&S.c.race==='elfo')&&!pSave('f',e.par.cd,'Un frío de tumba te agarrota')){
  /* SRD: 1d4+1 asaltos. En heroico, un turno y una sola vez por combate. */
  cb.par=hero?1:1+d(4);if(hero)cb.parI=1;clog(hero?'Quedas paralizado: pierdes tu próximo turno.':`Quedas paralizado ${cb.par} asaltos.`)}}
/* Consunción de energía: un nivel negativo y 5 PG temporales para el tumulario, que no
   se acumulan (como mucho, su máximo + 5). En heroico no
   mata por sí sola y se pasa al ganar el combate; en estricto dura hasta que descansas. */
function drena(e){const g=S.g,c=S.c,hero=c.hero!==false;if(hero&&(g.neg||0)>=Math.max(1,LV(c)-1))return;
 const x=Math.max(0,Math.min(5,e.max+(e.mas?0:5)-e.hp));e.hp+=x;if(e.hp>e.max){e.max=e.hp;e.mas=1}
 g.neg=(g.neg||0)+1;g.hp-=5;let sp='';const sl=calc(c).slots;
 if(sl)for(let l=3;l>0;l--)if(sl['s'+l]>(g.used[l]||0)){g.used[l]=(g.used[l]||0)+1;sp=` y un espacio de conjuro de nivel ${l}`;break}
 clog(`${e.nm} te roba la energía vital: un nivel negativo (−5 PG, −1 a ataques, salvaciones y habilidades${sp}).${x?` Él gana ${x} PG.`:''}`);
 if(!hero&&g.neg>=LV(c)){g.hp=Math.min(g.hp,-10);clog('Tu última chispa de vida se apaga.')}}
/* Hedor del necrario: a 3 m, una sola salvación por combate. */
function hedor(e){const cb=S.g.cb,h=tac(e).hed;if(!h||cb.nauT||!(e.hp>0)||S.g.hp<=0||mdist(e.p,pPos())>2)return;cb.nauT=1;
 if(!pSave('f',h,'El hedor a muerte te revuelve el estómago')){cb.nau=1;clog('Quedas indispuesto: −2 a ataques, daño, salvaciones y habilidades.')}}
/* Aliento de fuego: un cono hacia k. Devuelve true si lo ha usado. */
function aliento(e,k){const g=S.g,cm=g.cmb,A=tac(e).ali;if(!A||e.st.ali>0||mdist(e.p,cm.pos[k])>A.r||!los(e.p,cm.pos[k]))return false;
 const v=q=>[q[0]-e.p[0],q[1]-e.p[1]],a=v(cm.pos[k]),in_=q=>{const b=v(q);return mdist(e.p,q)<=A.r&&los(e.p,q)&&(a[0]*b[0]+a[1]*b[1])/(Math.hypot(...a)*Math.hypot(...b))>=.75};
 e.st.ali=dice('2d4').t;const x=dice(A.dmg).t;clog(`${e.nm} escupe un cono de fuego (${x}).`);
 for(const q of mine().filter(q=>in_(cm.pos[q]))){
  if(q==='p'){const ok=pSave('r',A.cd,'Las llamas te alcanzan'),ev=ok&&['pica','monk'].includes(S.c.cls)&&LV(S.c)>=2;if(ev)clog('Evasión: esquivas las llamas.');else hurtMine('p',ok?Math.floor(x/2):x)}
  else hurtMine(q,d(20)+(q==='comp'?5:3)>=A.cd?Math.floor(x/2):x)}
 return true}

/* ---------- regeneración ----------
   El daño normal del trol se cura; el de fuego y ácido (e.let), no. Si cae por daño normal
   queda en el suelo y acaba levantándose, salvo que lo quemes o que ya no quede nadie en pie. */
const quema=t=>t==='fuego'||t==='acido';
const caido=e=>!!e.reg&&e.hp<=0&&!e.st.muerto&&!e.st.fled;
/* Al empezar su turno. Devuelve true si con eso lo ha gastado (sigue caído o se levanta). */
function regen(e){if(!(e.reg>0)||e.st.muerto||e.st.fled)return false;const dn=e.hp<=0,b=e.hp,cm=S.g.cmb;e.hp=Math.max(b,Math.min(e.max-(e.let||0),b+e.reg));
 if(e.hp>b&&!dn)clog(`Las heridas de ${e.nm} se cierran: +${e.hp-b} PG.`);if(!dn)return false;
 if(e.hp<=0){clog(`Las heridas de ${e.nm} se van cerrando en el suelo.`);return true}
 if(cm.map&&[...mine().map(k=>cm.pos[k]),...active().filter(x=>x!==e).map(x=>x.p)].some(q=>samePos(q,e.p))){const p=e.p;e.p=null;e.p=freeNear(p,pPos()).slice()}
 clog(`¡${e.nm} se levanta! Solo el fuego o el ácido acaban con él.`);return true}
function remata(e){e.st.muerto=1;clog(`Quemas las heridas de ${e.nm} con una antorcha: ya no se levantará.`)}
/* Camino hasta un trol caído para quemarlo, o null si no se llega este turno. */
function quemaPlan(e){const cm=S.g.cmb;if(!e||!caido(e)||cm.t.ac)return null;if(samePos(pPos(),e.p)||mAdj(pPos(),e.p))return{ya:1};return cm.t.mv||cm.sur?null:pApproach(e,pSpd())}
const quemaBtns=()=>S.g.cmb.map?S.g.cmb.en.filter(caido).map(e=>{const p=quemaPlan(e);return`<button class="act" data-a="quemar" data-v="${e.id}" ${p?'':'disabled'}>Quemar: ${esc(e.nm)} caído<small>${p?p.ya?'Con una antorcha, antes de que se levante':'Te acercas y lo quemas con una antorcha':'Demasiado lejos este turno'}</small></button>`}).join(''):'';

/* ---------- cacerías ----------
   Combates sueltos desde la posada, sin DM con IA. nv: nivel recomendado; po: recompensa. */
Object.assign(MAPS,{
c_cementerio:{n:'El cementerio viejo',amb:'camino',lab:{o:'Ciprés',m:'Lápida',',':'Tierra removida'},js:[4,4],f:[
 'o...,...o','..m.1.m..','.,.....,.','..m...m..','.........','.2m...m..','.,.....,.','..m...m..','....J....','oo..,..oo']},
c_loma:{n:'La loma de los huesos',amb:'bosque',lab:{o:'Encina',m:'Roca',',':'Matorral'},js:[4,5],f:[
 'o...,...oo','..1....2..','....m.....',',..o...,..','.......o..','..m.......','o....,...o','....m.....',',.......,.','oo..J...oo']},
c_ogro:{n:'El puente de los carros',amb:'camino',lab:{o:'Sauce','~':'Río',m:'Carro volcado'},js:[4,5],f:[
 'o...,...o','.........','....1..o.','..m......','~~~...~~~','~~~...~~~','.........','.o.....m.','.........','o...J...o']},
c_tumulo:{n:'El túmulo abierto',amb:'mazmorra',lab:{o:'Pilar',m:'Losa',',':'Huesos'},js:[4,5],f:[
 '#########','##..1..##','#..mmm..#','#2.....3#','#.o...o.#','#.......#','#.o...o.#','#,.....,#','##..J..##']},
c_mausoleo:{n:'El mausoleo de los Malvar',amb:'mazmorra',lab:{o:'Columna',m:'Sarcófago',',':'Restos'},js:[4,5],f:[
 '#########','#,..1..,#','#.m...m.#','#...2...#','#.m...m.#','#.......#','#.o...o.#','#.......#','###.J.###']},
c_carboneras:{n:'Las carboneras',amb:'cueva',lab:{o:'Horno',m:'Leña apilada',f:'Brasas',',':'Ceniza'},js:[4,5],f:[
 '##########','#..1...f.#','#.o......#','#....m.2.#','#f.....o.#','#..,.....#','#.o...,..#','#......m.#','##..J..###']},
c_galerias:{n:'Las galerías hundidas',amb:'mazmorra',lab:{o:'Puntal',',':'Escombros'},js:[1,5],f:[
 '#########','#...1...#','#.##.##.#','#.#...#.#','#...o...#','#.#...#.#','#.##.##.#','#.......#','#,..J..,#','#########']},
c_cienaga:{n:'La ciénaga del ahorcado',amb:'pantano',lab:{o:'Sauce muerto','~':'Agua estancada',m:'Tronco podrido'},js:[4,5],f:[
 'o..~~...o','....1....','.o....2..','~~..m..~~','~......~~','.........','..o...m..','~........','~~..J...o','o~~....oo']}});
const CAZAS=[
{id:'cementerio',nv:3,po:60,en:['necrofago','necrofago'],n:'Los que desentierran a los muertos',esc:7,
 t:['En el cementerio viejo hay tumbas abiertas desde dentro y huesos roídos. Entre las lápidas se mueven dos figuras encorvadas, de uñas largas y lengua inquieta.','El enterrador te lo advirtió: <em>si te arañan, te quedas tieso como una tabla. A los elfos no les pasa.</em>'],w:'Los necrófagos se quedan quietos por fin, esta vez del todo.'},
{id:'ogro',nv:3,po:90,en:['ogro'],n:'El peaje del ogro',esc:2,
 t:['Un ogro ha volcado dos carros en el puente y cobra peaje: la mercancía, el caballo o el carretero. Mide el doble que tú y su garrote es un tronco con clavos.','Con esos brazos te alcanzará <em>antes de que tú llegues a él</em>. Entrar con un paso corto es más prudente que correr.'],w:'El ogro cae sobre el puente y las tablas crujen, pero aguantan.'},
{id:'loma',nv:4,po:120,en:['huargo'],n:'Los huargos de la loma',esc:6,
 t:['No son lobos. Los pastores juran que los oyeron hablar entre ellos antes de llevarse a los perros. Dos huargos negros, grandes como terneros, te miran desde la loma.','—Carne que viene sola —dice uno, con una voz que no debería tener.'],w:'La loma queda en silencio. Esta noche los rebaños dormirán tranquilos.'},
{id:'tumulo',nv:4,po:120,en:['tumulario','esq'],n:'El señor del túmulo',esc:7,
 t:['Unos ladrones rompieron el sello de un túmulo antiguo y ninguno volvió. Dentro, una figura con diadema de oro se levanta de la losa central, y sus guardias con ella.','Donde te toque, <em>te arrancará la vida</em> y se hará más fuerte con ella.'],w:'La diadema rueda por el suelo. El túmulo vuelve a ser solo piedra y tierra.'},
{id:'mausoleo',nv:4,po:130,en:['necrario'],n:'El banquete del mausoleo',esc:8,
 t:['El hedor sale del mausoleo de los Malvar y se nota desde el camino. Dentro, un necrario preside un banquete que prefieres no mirar, con un necrófago a sus pies.','Su olor revuelve hasta a los caballos, y su garra paraliza a cualquiera, <em>elfos incluidos</em>.'],w:'Abres las puertas del mausoleo de par en par para que entre el aire.'},
{id:'galerias',nv:5,po:150,en:['minotauro'],n:'La bestia de las galerías',esc:7,
 t:['La mina se hundió y los mineros encontraron debajo unas galerías que nadie recordaba. Algo con cuernos camina por ellas sin perderse nunca.','Si le dejas <em>sitio para correr</em>, cargará. En las esquinas no puede.'],w:'El mugido se apaga galería tras galería, hasta que solo queda el goteo del agua.'},
{id:'carboneras',nv:5,po:180,en:['caninf'],n:'Fuego en las carboneras',esc:7,
 t:['Las carboneras arden desde hace tres noches y nadie las encendió. Entre las brasas pasean dos canes del infierno, con el hocico humeante.','El fuego <em>no les hace nada</em>. El frío, en cambio, les duele. Y no conviene quedarse delante de su boca.'],w:'Las llamas bajan. Donde estaban los canes solo queda un cerco de hollín.'},
{id:'cienaga',nv:5,po:200,en:['trol'],n:'El trol de la ciénaga',esc:5,
 t:['Tres cazadores hirieron al trol de la ciénaga, y tres veces se levantó. Ahora un goblin le lleva la comida y le ríe las gracias.','La única superviviente te da un consejo: <em>fuego o ácido</em>. Si cae sin quemarse, volverá a levantarse. Te regala un tarro de brea: ardiendo en tu arma o en tus proyectiles, suma 1d6 de daño de fuego.'],brea:1,w:'El humo negro sube recto sobre la ciénaga. De este no volverá a crecer nada.'}];
const cazaNow=()=>CAZAS.find(z=>z.id===S.g.f.caza)||CAZAS[0];
for(const z of CAZAS)for(const sur of [0,1])FIGHTS['caza_'+z.id+(sur?'S':'')]={en:()=>z.en.slice(),win:'caza_fin',map:'c_'+z.id,brea:z.brea,...(sur?{sur:1}:{})};
const cazaXp=z=>z.en.reduce((s,k)=>s+EN[k].xp,0);
const enLista=ks=>{const ct={};ks.forEach(k=>ct[EN[k].n]=(ct[EN[k].n]||0)+1);return Object.entries(ct).map(([n,k])=>k>1?`${k} × ${n}`:n).join(', ')};
Object.assign(N,{
caza:{t:'El tablón de cacerías',p:()=>['Junto a la chimenea del Jabalí Tuerto hay un tablón lleno de avisos clavados con prisa. Todos piden lo mismo: alguien que se atreva.',`Tienes nivel ${LV(S.c)}. ${LV(S.c)<2?'Casi todos estos encargos son demasiado para ti todavía.':'Los encargos por encima de tu nivel pueden matarte.'}`],
 o:()=>{const g=S.g,L=LV(S.c),h=g.f.cazas||[];return[...CAZAS.map(z=>opt(z.n,()=>{S.g.f.caza=z.id;go('caza_sitio')},`${h.includes(z.id)?'Hecha · ':''}${enLista(z.en)} · nivel ${z.nv} · ${cazaXp(z)} PX y ${z.po} po${z.nv>L?' · peligroso para ti':''}`)),
  opt('Descansar unos días en la posada',()=>{const g=S.g;rest();heal(999);g.comp=S.c.cls==='drui'?compMax():0;if(S.c.hero!==false)g.sw=1;g.res={txt:'Cama seca, caldo caliente y nada que intente comerte. Recuperas todos tus PG, conjuros y usos diarios.',next:'caza',line:''}},'Recuperas todo'),
  goO('Dejar el tablón y hablar con Irene','intro')]}},
caza_sitio:{t:'La cacería',p:()=>cazaNow().t,o:()=>{const z=cazaNow();return[
 ckO('Acercarte en sigilo para sorprender','sk','mov',{b:z.esc,lab:`Escuchar (${EN[z.en[0]].n.toLowerCase()})`},()=>res('Llegas hasta muy cerca sin que nadie levante la cabeza.','F:caza_'+z.id+'S'),()=>res('Algo cruje bajo tu bota. Te han oído.','F:caza_'+z.id)),
 opt('Atacar de frente',()=>startFight('caza_'+z.id),enLista(z.en)),goO('Volver a la posada','caza')]}},
caza_fin:{t:'Encargo cumplido',enter:()=>{const g=S.g,z=cazaNow();g.gold+=z.po;g.pots++;g.f.cazas=[...new Set([...(g.f.cazas||[]),z.id])];memAdv(g,'Cacería: '+z.n,`Venció a ${enLista(z.en)} por encargo del tablón de la posada.`,'lograda')},
 p:()=>{const z=cazaNow();return[z.w,`En la posada te pagan lo prometido: <b>${z.po} po</b> y una poción de curar heridas leves. Experiencia total: <b>${S.g.xp} PX</b>. ${lvNext(S.g.xp,S.c)}`]},
 o:()=>[...(canLevel()?[opt('Subir a nivel '+(LV(S.c)+1),()=>startLevel(),'Reglas SRD 3.5')]:[]),goO('Volver al tablón de cacerías','caza')]}
});
