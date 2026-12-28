/* Compañeros de aventura: cuatro aventureros que se pueden contratar en la posada (de uno en
   uno). Luchan en el mapa a tu lado, siguen tus órdenes, ayudan con las pruebas y comentan lo
   que ven. Su hoja sale de calc(), como la tuya, con el mismo nivel que tú y PG normales.
   g.pal: {id, dm: daño recibido, ord: orden, once: encargo para este turno, u: usos gastados};
   g.palM: los que han muerto (solo en modo estricto). Las partidas de antes no tienen g.pal. */

/* aid: habilidades y características en las que te ayuda (Ayudar a otro: +2).
   enc: encargos propios. txt: lo que dice en cada escena. */
const PAL={
bruna:{n:'Bruna Rocahonda',c:'Bruna',race:'enano',cls:'guer',feats:['soltura','alerta'],ranks:{itm:4},inc:'fue',ord:'ataca',aid:['fue','itm'],enc:['desm'],
 d:'Enana guerrera. Aguanta golpes en primera línea y mete miedo.',pers:'veterana, seca y leal; odia dejar a alguien atrás',
 hi:'—¿Un molino con muertos? He dormido en sitios peores —dice Bruna, y apura la jarra de un trago—. Tú señala. Yo golpeo.',
 txt:{cruce:'—El bosque es más corto. Y más oscuro. Decide tú.',lobo:'—Ese animal no respira bien. No respira, de hecho.',molino:'—Dos goblins. He desayunado cosas peores.',molino_int:'—Huellas de niño. Date prisa.',cripta:'—Piedra bien cortada. Quien la hizo no quería que nada saliera.',puerta:'—Si las ganzúas fallan, tengo hombro.',jefe:'—Los niños primero. El flaco es mío.',final:'—Buen trabajo. La próxima ronda la pagas tú.'}},
nuno:{n:'Nuño Cordel',c:'Nuño',race:'humano',cls:'expl',feats:['bocajarro','alerta'],ranks:{},inc:'des',ord:'lejos',aid:['avi','sup','esc','emp'],enc:['maraña'],prec:1,
 d:'Humano explorador. Dispara desde lejos y sabe apuntar aunque estés peleando con su blanco.',pers:'callado, observador, de humor negro',
 hi:'Nuño termina de encerar la cuerda del arco antes de levantar la vista. —Conozco esa colina. Los pájaros ya no cantan allí. Voy contigo.',
 txt:{cruce:'—Hay huellas de lobo en la senda. Un solo lobo. Raro.',lobo:'—No tiene miedo. Los lobos siempre tienen miedo.',carros:'—Tú mira las ventanas. Yo miro el camino.',molino:'—Desde aquí los tengo a tiro.',molino_int:'—Pasaron por aquí hace una noche. Uno iba descalzo.',cripta:'—Aquí abajo el arco me sobra la mitad del tiempo. La otra mitad, no.',jefe:'—Tú muévete. Yo no le quito el ojo.',final:'—Escucha. Han vuelto los pájaros.'}},
sela:{n:'Hermana Sela',c:'Sela',race:'humano',cls:'cler',feats:['vol','dureza'],ranks:{},inc:'sab',ab:['sab','fue','con','des','car','int'],ord:'protege',aid:['dip','rel','ave','san'],enc:['cura','bend'],
 d:'Humana clériga. Cura heridas, bendice al grupo y te cubre con el escudo.',pers:'serena y testaruda; habla a los muertos con respeto',
 hi:'—Alguien tiene que rezar por los que están ahí arriba —dice la hermana Sela, y se ajusta el escudo—. Y alguien tiene que coserte después.',
 txt:{cruce:'—Dos críos solos en esta lluvia. Vamos.',lobo:'—Pobre criatura. Alguien no la deja morir.',molino_int:'—Ese cántico está mal. Las palabras son de consuelo, pero al revés.',cripta:'—Es una oración. Léela despacio: los muertos escuchan.',pasillo:'—No los rompas si puedes dejarlos dormir.',puerta:'—Oigo llorar. Eso significa que llegamos a tiempo.',jefe:'—Morvan enterraba a los nuestros con cuidado. No sé en qué momento dejó de hacerlo.',final:'—Descansa. Mañana me ayudas a cerrar esas tumbas.'}},
tizon:{n:'Tizón',c:'Tizón',race:'mediano',cls:'pica',feats:['dureza'],ranks:{},inc:'des',ab:['des','fue','con','int','car','sab'],ord:'ataca',aid:['abr','bus','mov','eso','eng'],enc:['acido'],
 d:'Mediano pícaro. Flanquea, apuñala por la espalda y lanza frascos de ácido.',pers:'hablador, supersticioso y más valiente de lo que admite',
 hi:'—¿Cien monedas? ¿Y nadie más quiere ir? Mala señal —Tizón se guarda el pan que quedaba en tu plato—. Bueno. Alguien tiene que abrirte las puertas.',
 txt:{cruce:'—Por el bosque, por el camino… ¿y por la posada otra vez?',lobo:'—Yo le doy tus raciones, si te parece bien.',molino:'—Están de cháchara. Si no hacemos ruido, ni se enteran.',molino_int:'—Un goblin siempre esconde algo entre los sacos. Yo lo haría.',trampilla:'—Bisagras engrasadas. Nadie engrasa bisagras por cortesía.',cripta:'—Toco madera. ¿Hay madera aquí?',puerta:'—Ese candado es nuevo. Los nuevos son los fáciles.',jefe:'—Tú por delante, yo por detrás. Como siempre.',final:'—¡Cien monedas! Retiro lo de la mala señal.'}}};
const PAL_ORD={ataca:['Atacar','Pelea cuerpo a cuerpo y busca flanquearlo contigo'],lejos:['Disparar','Se aparta de los enemigos y dispara'],protege:['Protegerme','Se queda a tu lado, para golpes y te da +2 a la CA']};
/* Encargos: se hacen una vez, en su próximo turno, en lugar de atacar. */
const PAL_ENC={
 poc:{l:'Que te dé una poción',s:()=>`Gasta una de las tuyas (${S.g.pots}) · cura 1d8+1`,ok:()=>S.g.pots>0},
 cura:{l:'Que te cure',s:()=>`Curar heridas leves 1d8+${Math.min(5,LV(S.c))} · quedan ${palLeft('cura')}`,ok:()=>palLeft('cura')>0},
 bend:{l:'Que bendiga al grupo',s:()=>'+1 al ataque para el grupo todo el combate',ok:()=>palLeft('bend')>0&&!S.g.cb.bend},
 desm:{l:'Que lo desmoralice',s:()=>'Intimidar: −2 al ataque de tu objetivo este asalto',ok:()=>!!tgtE()&&!tgtE().und},
 'maraña':{l:'Bolsa enmarañadora',s:()=>`Pega a tu objetivo al suelo (Reflejos CD 15) · quedan ${palLeft('maraña')}`,ok:()=>palLeft('maraña')>0},
 acido:{l:'Frasco de ácido',s:()=>`Toque a distancia: 1d6, y 1 a los de al lado · quedan ${palLeft('acido')}`,ok:()=>palLeft('acido')>0}};

/* ---------- hoja y estado ---------- */
const palOn=()=>S.g&&S.g.pal&&PAL[S.g.pal.id]?S.g.pal:null;
function palChar(id){const P=PAL[id],L=LV(S.c),h=CL[P.cls].dg/2,c={...newChar(),name:P.n,race:P.race,cls:P.cls,hero:false,lvl:L,feats:P.feats.slice(),ranks:P.ranks,al:'NB'};defaultBase(c);if(P.ab)P.ab.forEach((k,i)=>c.base[k]=ARR[i]);
 c.hpL=Array.from({length:L-1},(_,i)=>h+(i%2?0:1));if(L>=4)c.inc=[P.inc];if(P.cls==='guer'&&L>=4)c.feats.push('especial');return c}
const palCalc=()=>calc(palChar(S.g.pal.id));
const palMax=()=>palCalc().hpMax;
const palHp=()=>{const P=palOn();return P?palMax()-P.dm:0};
const palAlive=()=>palHp()>0;
const palName=()=>PAL[S.g.pal.id].c;
/* Usos por día de sus encargos, según el nivel. */
function palUses(id){const L=LV(S.c);if(id==='sela'){const s=calc(palChar(id)).slots;return{cura:s.s1+s.sd+(s.s2||0)+(s.s3||0)-1,bend:1}}return id==='nuno'?{'maraña':L>=3?2:1}:id==='tizon'?{acido:L>=3?3:2}:{}}
const palLeft=k=>{const P=palOn();return P?Math.max(0,(palUses(P.id)[k]||0)-(P.u[k]||0)):0};
const palUse=k=>{const u=S.g.pal.u;u[k]=(u[k]||0)+1};
const palNew=id=>({id,dm:0,ord:PAL[id].ord,once:'',u:{}});
/* Al empezar otra aventura sigue contigo, descansado. */
const palKeep=o=>o&&o.pal&&PAL[o.pal.id]?{...palNew(o.pal.id),ord:o.pal.ord}:null;
/* Ocho horas de descanso: recupera sus usos y PG como tú (1 por nivel). */
function palRest(){const P=palOn();if(!P)return;P.u={};P.dm=Math.max(0,P.dm-LV(S.c))}
function palHeal(x){const P=S.g.pal,b=palHp();P.dm=Math.max(0,palMax()-Math.min(palMax(),Math.max(b,0)+x));const cm=cmT();if(b<=0&&palHp()>0&&cm&&cm.pos.pal){if([...mine().filter(k=>k!=='pal').map(k=>cm.pos[k]),...active().map(e=>e.p)].some(q=>samePos(q,cm.pos.pal))){const q=cm.pos.pal;cm.pos.pal=null;cm.pos.pal=freeNear(q,q).slice()}clog(`${palName()} abre los ojos y vuelve a la pelea.`)}return palHp()-Math.max(b,0)}
function palHurt(x){const P=S.g.pal;P.dm+=x;clog(`${palName()} recibe ${x} de daño.`);if(palHp()>0)return;P.once='';clog(S.c.hero===false&&palHp()<=-10?`${palName()} muere.`:`${palName()} cae y deja de luchar. Una poción o una curación pueden levantarle.`)}
/* Fin del combate ganado: se levanta con 1 PG o, en modo estricto, puede haber muerto. */
function palWin(){const g=S.g,P=palOn();if(!P)return'';P.once='';const n=palName(),h=palHp();
 if(S.c.hero===false&&h<=-10){g.palM=[...(g.palM||[]),P.id];g.pal=null;return` <b>${n} ha muerto.</b>`}
 if(h<=0)P.dm=palMax()-1;if(S.c.hero!==false)P.dm-=Math.ceil(P.dm/2);return h<=0?` ${n} se levanta como puede (${palHp()} PG).`:''}

/* Ayudar a otro (SRD): +2 a las pruebas que se le dan bien. */
const palAid=id=>palOn()&&palAlive()&&PAL[S.g.pal.id].aid.includes(id)?2:0;
const palAidT=id=>palAid(id)?` (${palName()} ayuda)`:'';
/* Lo que sabe el DM con IA. */
function palDesc(){const P=palOn();if(!P)return'';const D=PAL[P.id];return`\nLe acompaña ${D.n}, ${RACES[D.race].n} ${CL[D.cls].n} de nivel ${LV(S.c)} (PG ${Math.max(0,palHp())}/${palMax()}): ${D.pers}. Dale voz de vez en cuando, con frases cortas, pero no resuelve la aventura ni decide por el jugador. En combate lo lleva el juego.`}

/* ---------- escena para elegir compañía ---------- */
const palSvg=(id,x='')=>`<svg class="pals" viewBox="0 0 64 64" aria-hidden="true" ${x}>${PAL_SVG[id]}</svg>`;
function palSheet(id){const C=calc(palChar(id));return`PG ${C.hpMax} · CA ${C.ac} · ${C.mw.n} ${sg(C.ma)} (${C.mw.die}${C.mw.st?sg(C.mw.st):''})${C.rw?` · ${C.rw.n} ${sg(C.ra)}`:''}`}
function goPal(){S.g.palB=S.g.node;go('compania')}
N.compania={t:'Compañía para el camino',p:()=>['Junto a la chimenea hay gente que vive de su acero o de su ingenio. Una sola persona irá contigo: lucha a tu lado, sigue tus órdenes y te ayuda en lo que sabe hacer.'],
 o:()=>{const g=S.g,back=g.palB||'intro';return[...Object.keys(PAL).filter(id=>!(g.palM||[]).includes(id)).map(id=>opt(`<span class="palo">${palSvg(id)}<span><b>${PAL[id].n}</b>${g.pal&&g.pal.id===id?' · va contigo':''}<br>${PAL[id].d}<small>${palSheet(id)}</small></span></span>`,()=>{if(!g.pal||g.pal.id!==id)g.pal=palNew(id);memSave(g,{personas:[{nombre:PAL[id].n,actitud:'aliado',nota:`${PAL[id].d} Fue su compañía desde la posada.`}]});g.res={txt:PAL[id].hi,next:back,line:'',ok:true}})),
  opt('Ir sin compañía',()=>{g.pal=null;go(back)},'Más difícil')]}};
/* Opción para llegar a esa escena. */
const palOpt=()=>opt(palOn()?`Cambiar de compañía (ahora va contigo ${palName()})`:'Buscar compañía para el camino',()=>goPal(),'Un aventurero lucha a tu lado');
const palLine=()=>{const P=palOn(),t=P&&palAlive()&&PAL[P.id].txt[S.g.node];return t?`<p class="pall">${palSvg(P.id)}<span><b>${palName()}</b><br>${esc(t)}</span></p>`:''};

/* ---------- en combate ---------- */
const palSpd=()=>Math.floor(speedOf(palChar(S.g.pal.id))/1.5);
/* Ataque suyo contra e. o: pen, d (casillas). Devuelve true si acierta. */
function palHit(e,mode,o={}){const g=S.g,cm=g.cmb,D=PAL[g.pal.id],c=palChar(g.pal.id),C=calc(c),from=cm.pos.pal,w=mode==='m'?C.mw:C.rw,t=[];
 const mor=(g.cb.bend?1:0)+(g.cb.valor?1:0),lk=g.cb.pleg>0?1:0;let b=(mode==='m'?C.ma:C.ra)+mor+lk+(o.pen||0),ac=eAC(e),flk=false,st=w.st+(g.cb.valor?1:0)+lk;
 if(mode==='m'){flk=flankP(from,e);if(flk){b+=2;t.push('flanqueo +2')}if(sight(cm.map,from,e.p,[],true).cov){ac+=4;t.push('cobertura')}}
 else{if(sight(cm.map,from,e.p,allPos()).cov){ac+=4;t.push('cobertura')}const far=Math.floor((mdist(from,e.p)-1)/(RINC[w.n]||12));if(far>0)b-=2*far;
  if(mdist(from,e.p)>6&&C.has('bocajarro')){b--;st--}
  if(!D.prec&&mine().some(k=>k!=='pal'&&mAdj(cm.pos[k],e.p))){b-=4;t.push('un aliado estorba: −4')}}
 const r=d(20),hit=r===20||(r!==1&&r+b>=ac);clog(`${D.c} ataca a ${e.nm} con ${w.n}${t.length?` (${t.join('; ')})`:''}: d20 (${r}) ${sg(b)} = ${r+b} contra CA ${ac} → ${hit?'impacto':'fallo'}.`);if(!hit)return false;
 let n=1;if(r>=w.cr&&!e.und){const q=d(20);if(q===20||q!==1&&q+b>=ac){n=w.x;clog('¡Golpe crítico!')}}
 let x=0;for(let k=0;k<n;k++)x+=dice(w.die).t+st;
 if(c.cls==='pica'&&!e.und&&(flk||cm.flat||e.st.stun>0||e.st.hold>0||e.st.blind>0)&&(mode==='m'||mdist(from,e.p)<=6)){const s=dice(sneakD(c)+'d6').t;x+=s;clog(`Ataque furtivo de ${D.c}: +${s}.`)}
 hurtE(e,Math.max(1,x),w.t);return true}
/* Elige casilla: la de menor puntuación entre las que alcanza (y la suya). */
function palBest(max,score){const cm=S.g.cmb,p=cm.pos.pal,R=reach(cm.map,p,max,occFor('p'));let b=null;for(const c of [p,...R.cells()]){let s=score(c);if(s==null)continue;s+=(enZona(c)?40:0)+(samePos(c,p)?0:R.cost(...c)*.1);if(!b||s<b.s)b={s,c:c.slice(),cost:samePos(c,p)?0:R.cost(...c)}}return b}
const palTo=b=>{S.g.cmb.pos.pal=b.c};
/* Se acerca a q con doble movimiento. */
function palNear(q){const f=reach(S.g.cmb.map,q,Infinity),b=palBest(palSpd()*2,c=>f.cost(...c)*2);if(b&&b.cost){palTo(b);clog(`${palName()} avanza.`)}}
function palMelee(l){const cm=S.g.cmb,m=cm.map;for(const e of l){const b=palBest(palSpd(),c=>mAdj(c,e.p)?(sight(m,c,e.p,[],true).cov?6:0)-(flankP(c,e)?5:0):null);if(b&&b.s<30){palTo(b);palHit(e,'m');return true}}return false}
function palShoot(l){const cm=S.g.cmb,A=active(),e=l[0],C=palCalc();if(!e)return;
 const can=x=>c=>{const q=mdist(c,x.p);return!los(c,x.p)?null:A.filter(z=>mAdj(z.p,c)).length*12+(q<4?4-q:0)+(q>12?q-12:0)+(sight(cm.map,c,x.p,allPos().filter(z=>!samePos(z,cm.pos.pal))).cov?4:0)};
 for(const x of l){const b=palBest(palSpd(),can(x));if(!b)continue;palTo(b);if(A.some(z=>mAdj(z.p,b.c))){palHit(A.find(z=>mAdj(z.p,b.c)),'m');return}
  if(b.cost<=1&&S.g.pal.id==='nuno'&&LV(S.c)>=2){palHit(x,'r',{pen:-2});const y=x.hp>0?x:active().find(z=>los(b.c,z.p));if(y)palHit(y,'r',{pen:-2})}else palHit(x,'r');return}
 palNear(e.p)}
/* Junto a ti, a ser posible también junto a quien te amenaza. */
const palBy=()=>{const A=active(),p=pPos();return palBest(palSpd(),c=>mAdj(c,p)?-A.filter(e=>mAdj(e.p,p)&&mAdj(e.p,c)).length*3:null)};
const palTouch=()=>{const b=palBy();if(b)palTo(b);else palNear(pPos());return!!b};
/* Encargo de este turno. Devuelve true si lo ha hecho (o ha gastado el turno en acercarse). */
function palOnce(k){const g=S.g,cm=g.cmb,P=g.pal,n=palName(),e=tgtE();P.once='';if(!PAL_ENC[k]||!PAL_ENC[k].ok())return false;
 const near=(rg)=>{const b=palBest(palSpd(),c=>los(c,e.p)&&mdist(c,e.p)<=rg?active().filter(z=>mAdj(z.p,c)).length*3:null);if(b)palTo(b);return b};
 switch(k){
 case 'poc':case 'cura':if(!palTouch()){P.once=k;return true}if(k==='poc'){g.pots--;clog(`${n} te da una poción: recuperas ${heal(dice('1d8+1').t)} PG.`)}else{palUse('cura');const x=dice('1d8+'+Math.min(5,LV(S.c))).t;if(g.hp<maxHp())clog(`${n} te cura: recuperas ${heal(x)} PG.`);else clog(`${n} se cura ${palHeal(x)} PG.`)}return true;
 case 'bend':palUse('bend');g.cb.bend=1;clog(`${n} bendice al grupo: +1 al ataque.`);return true;
 case 'desm':{if(!near(6))return false;const C=palCalc(),r=d(20),b=C.sk.itm.tot,o=d(20)+e.hd,ok=r+b>o;clog(`${n} le grita a ${e.nm}. Intimidar: d20 (${r}) ${sg(b)} = ${r+b} contra ${o} → ${ok?'queda sacudido (−2)':'no se inmuta'}.`);if(ok)e.st.shk=1;return true}
 case 'maraña':case 'acido':{if(!near(5))return false;palUse(k);const C=palCalc(),b=C.ra,ac=eAC(e,true),r=d(20),hit=r===20||(r!==1&&r+b>=ac);clog(`${n} lanza ${k==='acido'?'un frasco de ácido':'una bolsa enmarañadora'} a ${e.nm}: toque d20 (${r}) ${sg(b)} = ${r+b} contra CA ${ac} → ${hit?'impacto':'fallo'}.`);
  if(k==='acido'){const q=e.p,l=active().filter(z=>z!==e&&mdist(z.p,q)<=1);if(hit)hurtE(e,dice('1d6').t,'e');for(const z of l)hurtE(z,1,'e')}
  else if(hit){if(eSave(e,'r',15,'Reflejos'))e.st.lento=1;else e.st.enm=1;clog(e.st.enm?`${e.nm} queda pegado al suelo (−2 al ataque y a la CA).`:`${e.nm} se mueve a la mitad.`)}return true}}
 return false}
/* Su turno: después del tuyo y antes que los enemigos. */
function palAct(){const g=S.g,cm=cmT(),P=palOn();if(!P||!cm||!cm.pos.pal||!palAlive()||!active().length)return;
 if(cm.red&&cm.red.pal){cm.red.pal=0;clog(`${palName()} se arranca la telaraña.`);return}
 if(P.once&&palOnce(P.once))return;
 /* la clériga te cura por su cuenta si estás muy mal */
 if(palLeft('cura')&&g.hp<=maxHp()/3&&g.hp<maxHp()&&palOnce('cura'))return;
 const t=tgtE(),l=active().filter(e=>!e.st.sleep).sort((a,b)=>(b===t)-(a===t)||mdist(cm.pos.pal,a.p)-mdist(cm.pos.pal,b.p));if(!l.length)return;
 if(P.ord==='lejos'){palShoot(l);return}
 if(P.ord==='protege'){if(!palTouch())return;const at=active().filter(e=>mAdj(e.p,pPos())),q=l.find(e=>mAdj(e.p,cm.pos.pal));
  if(at.length){const r=d(20),b=palCalc().ma,ok=r+b>=10;clog(`${palName()} te cubre: d20 (${r}) ${sg(b)} = ${r+b} contra 10 → ${ok?'+2 a tu CA':'fallo'}.`);if(ok)g.cb.guar=1;return}
  if(q)palHit(q,'m');return}
 if(!palMelee(l))palNear(l[0].p)}
/* Un enemigo lo ataca. */
function hitPal(e,o={}){const n=palName(),ac=palCalc().ac+(o.ac||0),b=e.atk+(o.b||0)-(e.st.shk?2:0)-(e.st.enm?2:0)-eMal(e),r=d(20),hit=(r===20||(r!==1&&r+b>=ac))&&!(e.st.blind>0&&d(100)<=50);
 clog(`${e.nm} ataca a ${n}: ${r+b} contra CA ${ac} → ${hit?'impacto':'fallo'}.`);if(!hit)return;let k=1;if(r>=e.cr){const q=d(20);if(q===20||q!==1&&q+b>=ac){k=e.x;clog('¡Golpe crítico!')}}
 let x=0;for(let i=0;i<k;i++)x+=dice(e.dmg).t-eMal(e);palHurt(Math.max(1,x))}

/* ---------- curar a tu compañía ---------- */
const palCures=()=>['curarLev','curarMod','curarGrav'].filter(id=>knownSpells(S.c).includes(id)&&canCast(id));
const palNextTo=()=>{const cm=cmT();return!!cm&&!!cm.pos.pal&&mdist(cm.pos.pal,pPos())<=1};
/* Tu acción en combate (a: palpot o palcura). '' si se puede, como en preAct. */
function palPre(a,id){if(!palOn()||!palNextTo()||S.g.pal.dm<=0)return'no';if(a==='palpot')return S.g.pots>0?provoke()?'':'fin':'no';return canCast(id)?castOk(id)?'':'fin':'no'}
function palCare(a,id){const g=S.g;if(a==='palpot'){g.pots--;clog(`Le das una poción a ${palName()}: recupera ${palHeal(pdice('1d8+1').t)} PG.`)}else{useSlot(id);clog(`Lanzas ${SP[id].n} sobre ${palName()}: recupera ${palHeal(pdice(cureDice(id)).t)} PG.`)}}
/* Botones para tu lista de acciones. */
function palActs(){if(!palOn()||!palNextTo()||S.g.pal.dm<=0||palHp()<=-10&&S.c.hero===false)return[];const n=palName(),l=[];
 if(S.g.pots>0)l.push(`<button class="act s" data-a="palpot">Dar una poción a ${n}<small>${S.g.pots} · cura 1d8+1${palAlive()?'':' y se levanta'}</small></button>`);
 for(const id of palCures())l.push(`<button class="act t" data-a="palcura" data-v="${id}">${SP[id].n} a ${n}<small>${cureDice(id)}${palAlive()?'':' y se levanta'}</small></button>`);return l}
/* Fuera de combate. */
function palXrow(){const g=S.g,P=palOn();if(!P)return[];const n=palName(),l=[];
 if(P.dm>0){if(g.pots>0)l.push(`<button data-a="xpal" data-v="poc">Dar poción a ${n} (${g.pots})</button>`);for(const id of palCures())l.push(`<button data-a="xpal" data-v="${id}">${SP[id].n} a ${n}</button>`)}
 if(palLeft('cura')&&(g.hp<calc(S.c,g).hpMax||P.dm>0))l.push(`<button data-a="xpal" data-v="pide">Pedir a ${n} que ${g.hp<calc(S.c,g).hpMax?'te cure':'se cure'} (${palLeft('cura')})</button>`);return l}
function palX(v){const g=S.g;if(!palOn()||g.cmb)return;let t;if(v==='pide'){if(!palLeft('cura'))return;palUse('cura');const x=dice('1d8+'+Math.min(5,LV(S.c))).t;t=g.hp<calc(S.c,g).hpMax?`${palName()} te cura: +${heal(x)} PG.`:`${palName()} se cura: +${palHeal(x)} PG.`}
 else if(v==='poc'){if(!(g.pots>0))return;g.pots--;t=`${palName()} bebe una poción: +${palHeal(pdice('1d8+1').t)} PG.`}
 else{if(!canCast(v))return;useSlot(v);t=`${SP[v].n} a ${palName()}: +${palHeal(pdice(cureDice(v)).t)} PG.`}
 glog(t);toast(t)}

/* ---------- pantalla ---------- */
const palBar=()=>`<div class="hpbar"><i style="width:${Math.max(0,palHp()/palMax()*100)}%"></i></div>`;
/* Órdenes en combate: gratis, antes o después de tu acción. */
function rPalCmd(){const P=palOn();if(!P||!S.g.cmb.map||!S.g.cmb.pos.pal)return'';const D=PAL[P.id],up=palAlive(),st=`<b>${D.c}</b> <span>PG ${Math.max(0,palHp())}/${palMax()} · CA ${palCalc().ac}</span>`;
 if(!up)return`<div class="palc off">${palSvg(P.id)}<div>${st}<p>Ha caído. Ponte al lado para darle una poción o curar sus heridas.</p></div></div>`;
 const on=P.once&&PAL_ENC[P.once]?PAL_ENC[P.once].l:PAL_ORD[P.ord][1];
 return`<div class="palc">${palSvg(P.id)}<div>${st}${palBar()}</div><div class="ords" role="group" aria-label="Órdenes para ${D.c}">${Object.entries(PAL_ORD).map(([k,o])=>`<button data-a="pord" data-v="${k}" aria-pressed="${P.ord===k&&!P.once}">${o[0]}</button>`).join('')}</div>
 <p>${esc(on)}.</p><details data-det="enc"${DETS.enc?' open':''}><summary>Encargos para este turno</summary><div class="acts">${[...D.enc,'poc'].map(k=>{const E=PAL_ENC[k];return`<button class="act ${P.once===k?'t':'s'}" data-a="ponce" data-v="${k}" aria-pressed="${P.once===k}" ${E.ok()?'':'disabled'}>${E.l}<small>${E.s()}</small></button>`}).join('')}</div></details></div>`}
function palOrder(a,v){const P=palOn();if(!P)return;if(a==='pord'&&PAL_ORD[v]){P.ord=v;P.once=''}else if(a==='ponce'&&PAL_ENC[v])P.once=P.once===v?'':v;render()}
/* Tarjeta de la hoja, fuera de combate. */
function rPalCard(){const P=palOn();if(!P||S.g.cmb)return'';return`<div class="card palk">${palSvg(P.id)}<div><b>${PAL[P.id].n}</b><span>PG ${Math.max(0,palHp())}/${palMax()}</span>${palBar()}<small>${palSheet(P.id)}</small></div></div>`}
const palTok=()=>tokSvg(S.g.cmb.pos.pal,{id:'pal',bg:'#20443f',ring:'#5ad1c0',in:`<svg x="5" y="4" width="30" height="30" viewBox="0 0 64 64">${PAL_SVG[S.g.pal.id]}</svg>`,hp:Math.max(0,palHp()/palMax()),hpc:'#5ad1c0',dim:!palAlive()});

const PAL_SVG={
bruna:'<path d="M10 62q2-16 22-16t22 16z" fill="#6f7680"/><path d="M14 30v24l6 6V34zM50 30v24l-6 6V34z" fill="#b5562a"/><ellipse cx="32" cy="34" rx="14" ry="15" fill="#e0a987"/><path d="M15 32q-1-22 17-22t17 22l-6-5H21z" fill="#8f98a3"/><path d="M30 10h4v20h-4z" fill="#c9d0d8"/><path d="M22 32l7 2M42 32l-7 2" stroke="#8a3f1e" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="36" r="2.2" fill="#1d1418"/><circle cx="38" cy="36" r="2.2" fill="#1d1418"/><path d="M32 37l-2 5h4z" fill="#c98a68"/><path d="M27 45h10" stroke="#7a3a2a" stroke-width="2" stroke-linecap="round"/><path d="M15 52l4 4M49 52l-4 4" stroke="#e2b93b" stroke-width="3"/>',
nuno:'<path d="M8 62q3-18 24-18t24 18z" fill="#3f5a3a"/><path d="M12 36q0-28 20-28t20 28l-6 14H18z" fill="#4d6e46"/><ellipse cx="32" cy="34" rx="12" ry="14" fill="#c99570"/><path d="M20 30q4-12 12-12t12 12q-6-5-12-5t-12 5z" fill="#2b1d18"/><path d="M23 40q9 14 18 0-2 10-9 10t-9-10z" fill="#3a2720"/><circle cx="27" cy="34" r="2" fill="#1d1418"/><circle cx="37" cy="34" r="2" fill="#1d1418"/><path d="M54 10q10 24 0 48" fill="none" stroke="#a8743c" stroke-width="3"/><path d="M54 10v48" stroke="#efe2cd" stroke-width="1.2"/>',
sela:'<path d="M8 62q2-18 24-18t24 18z" fill="#e9e1d2"/><path d="M13 48V30Q14 8 32 8t19 22v18l-8 6H21z" fill="#f3ecdf"/><ellipse cx="32" cy="34" rx="11.5" ry="14" fill="#8a5a3e"/><path d="M20 28q12-9 24 0v-6q-12-9-24 0z" fill="#9e1e2c"/><circle cx="27.5" cy="34" r="2" fill="#1d1418"/><circle cx="36.500" cy="34" r="2" fill="#1d1418"/><path d="M28 42q4 3 8 0" stroke="#4a2a1c" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="32" cy="56" r="4.500" fill="#e2b93b"/><path d="M32 49v14M25 56h14" stroke="#e2b93b" stroke-width="1.500"/>',
tizon:'<path d="M12 62q2-14 20-14t20 14z" fill="#5b2a4a"/><path d="M12 34Q6 32 8 26l8 4zM52 34q6-2 4-8l-8 4z" fill="#e6b48e"/><ellipse cx="32" cy="35" rx="16" ry="15" fill="#e6b48e"/><path d="M14 32Q12 12 32 12t18 20q-5-3-6-8-4 5-10 4-4 4-10 1-4 1-4 5z" fill="#2a1d1a"/><circle cx="25" cy="36" r="2.600" fill="#1d1418"/><circle cx="39" cy="36" r="2.600" fill="#1d1418"/><path d="M25 43q8 6 13-1" stroke="#8a4a34" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M40 27l3 6" stroke="#b56a50" stroke-width="2"/><path d="M50 62V46l4-6 4 6v16z" fill="#c9d0d8"/>'};
