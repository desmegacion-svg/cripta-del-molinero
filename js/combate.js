/* Combate por turnos: iniciativa, ataques, conjuros, acciones del
   jugador, turno de los enemigos, Morvan y pantalla de combate. */
/* ---------- combate ---------- */

function startFight(id){const g=S.g,F=FIGHTS[id],ks=F.en(),cnt={};
 const en=ks.map((k,i)=>{cnt[k]=(cnt[k]||0)+1;const many=ks.filter(x=>x===k).length>1;return{...EN[k],k,id:i,nm:EN[k].n+(many?' '+cnt[k]:''),max:EN[k].hp,st:{}}});
 g.res=null;g.cb={};g.cmb={en,win:F.win,rnd:1,flat:true,tgt:0,menu:'',pa:false,ms:0,lg:[],sur:!!F.sur};
 const C=calc(S.c,g);const pi=d(20),eb=Math.max(...en.map(e=>e.init)),ei=d(20);g.cmb.pFirst=pi+C.init>=ei+eb;
 clog(`Iniciativa: tú ${pi}${sg(C.init)} = ${pi+C.init}; enemigos ${ei}${sg(eb)} = ${ei+eb}.`);
 if(F.sur)clog('¡Ronda sorpresa! Actúas antes de que puedan reaccionar.');
 else if(!g.cmb.pFirst){enemiesAct();if(!checkEnd())startTurn()}
 else startTurn();
 render(true)}
const active=()=>S.g.cmb.en.filter(e=>e.hp>0&&!e.st.fled);
const tgtE=()=>{const cm=S.g.cmb;let e=cm.en[cm.tgt];if(!e||!(e.hp>0)||e.st.fled){e=active()[0];if(e)cm.tgt=e.id}return e};
function eAC(e,touch){const cm=S.g.cmb;const ff=cm.flat||e.st.feint||e.st.stun>0||e.st.blind>0||e.st.hold>0;let ac=touch?(ff?e.tac-(e.ac-e.ff):e.tac):(ff?e.ff:e.ac);if(e.st.stun>0)ac-=2;if(e.st.enm)ac-=2;if(e.st.blind>0)ac-=2;if(e.st.hold>0)ac-=5;return ac}
function hurtE(e,dm,t){if(e.dr&&t!=='e'&&t!==e.dr.t){const n=S.c.hero!==false?2:e.dr.n,r=Math.min(dm,n);dm-=r;if(r)clog(`Su reducción de daño (${n}/${e.dr.l}) absorbe ${r}.`)}
 e.hp-=dm;clog(`${e.nm} recibe ${dm} de daño.`);if(e.hp<=0)clog(e.und?`${e.nm} se deshace en pedazos.`:`${e.nm} cae al suelo.`);else if(e.st.sleep){e.st.sleep=false;clog(`${e.nm} se despierta.`)}}
function eSave(e,k,dc,lab){const b=e[k]-(S.g.cb.pleg>0?1:0),r=d(20),t=r+b;const ok=r===20||(r!==1&&t>=dc);clog(`${e.nm} — ${lab}: d20 (${r}) ${sg(b)} = ${t} contra CD ${dc} → ${ok?'salva':'falla'}.`);return ok}

function attack(e,mode,o={}){const g=S.g,cm=g.cmb,c=S.c,C=calc(c,g);
 if(e.st.sleep){e.hp=0;clog(`Rematas a ${e.nm} mientras duerme.`);return}
 if(e.st.hold>0){unveil();e.hp=0;clog(`Rematas a ${e.nm}, que no puede moverse.`);return}
 const w=mode==='r'?C.rw:C.mw;let b=(mode==='r'?C.ra:C.ma)+(o.pen||0);{const u=unveil();if(u){b+=u;e.st.feint=1}}const pa=mode==='m'&&cm.pa&&C.paOk;
 if(pa)b-=1;if(o.smite)b+=Math.max(0,C.m.car);if(o.ds)b+=4;if(g.cb.guia){b+=1;g.cb.guia=false}
 const ac=eAC(e);const r=d(20),tot=r+b,hit=r===20||(r!==1&&tot>=ac);
 const line=`${o.lab||'Ataque'} con ${w.n} a ${e.nm}: d20 (${r}) ${sg(b)} = ${tot} contra CA ${ac} → ${hit?'impacto':'fallo'}`;setDie(r,line);clog(line);
 if(o.smite&&!e.evil)clog(`${e.nm} no es maligno: el castigo no tiene efecto.`);
 if(!hit){e.st.feint=false;return false}
 let crit=false;if(r>=w.cr&&!e.und){const r2=d(20);crit=r2===20||(r2!==1&&r2+b>=ac);clog(`Confirmación de crítico: d20 (${r2}) ${sg(b)} = ${r2+b} → ${crit?'¡crítico!':'no confirmado'}`)}
 const mult=crit?w.x:1;let dm=0;for(let k=0;k<mult;k++)dm+=pdice(w.die).t+w.st;
 if(pa)dm+=(w.h===2?2:1)*mult;
 if(o.smite&&e.evil)dm+=LV(c);if(o.ds)dm+=LV(c);dm+=favB(c,e.type);
 if(c.cls==='pica'&&!e.und&&(cm.flat||e.st.feint||e.st.stun>0)){const s=pdice(sneakD(c)+'d6').t;dm+=s;clog(`Ataque furtivo: +${s}.`)}
 e.st.feint=false;dm=Math.max(1,dm);hurtE(e,dm,w.t);
 if(o.stun&&e.hp>0){if(e.und)clog(`${e.nm} es inmune al aturdimiento.`);else if(!eSave(e,'f',10+Math.floor(LV(c)/2)+Math.max(0,C.m.sab),'Fortaleza'))  {e.st.stun=1;clog(`${e.nm} queda aturdido.`)}}
 return true}
function touchAtk(e,ranged,lab){const g=S.g,C=calc(S.c,g);let b=C.bab+(ranged?C.m.des:C.m.fue)+C.sm+C.castB-(g.shk>0?2:0);const u=unveil();if(u){b+=u;e.st.feint=1}if(g.cb.guia){b+=1;g.cb.guia=false}
 const ac=eAC(e,true);if(u)e.st.feint=false;const r=d(20),t=r+b,hit=r===20||(r!==1&&t>=ac);const line=`${lab} contra ${e.nm}: toque d20 (${r}) ${sg(b)} = ${t} contra CA de toque ${ac} → ${hit?'impacto':'fallo'}`;setDie(r,line);clog(line);return hit}

function cast(v){const[id,sub]=v.split(':');const g=S.g,c=S.c,s=SP[id],e=tgtE(),C=calc(c,g);useSlot(id);const dc=saveDC(id);clog(`Lanzas ${s.n}.`);
 switch(id){
 case 'rayo':case 'acido':if(touchAtk(e,true,s.n)){if(id==='rayo'&&e.immC)clog(`${e.nm} es inmune al frío.`);else hurtE(e,pdice('1d3').t,'e')}break;
 case 'aturdir':if(!e.hum||e.hd>4)clog(`${e.nm} no es un humanoide pequeño: el conjuro no le afecta.`);else if(!eSave(e,'v',dc,'Voluntad')){e.st.daze=1;clog(`${e.nm} queda aturdido y perderá su acción.`)}break;
 case 'resist':g.cb.resist=1;break;
 case 'curarMen':clog(`Recuperas ${heal(1)} PG.`);break;
 case 'virtud':g.thp=Math.max(g.thp,1);clog('Ganas 1 PG temporal.');break;
 case 'orient':g.cb.guia=true;break;
 case 'proy':{/* un proyectil más cada dos niveles de lanzador por encima del 1 (máximo 5) */const n=Math.min(5,Math.floor((casterLv(c)+1)/2));if(n===1){const x=pdice('1d4+1').t;clog('El proyectil impacta sin fallar.');hurtE(e,x,'e');break}
  clog(`Los ${n} proyectiles impactan sin fallar.`);for(let k=0;k<n;k++){const t=e.hp>0?e:tgtE();if(!t)break;hurtE(t,pdice('1d4+1').t,'e')}break}
 case 'dormir':{let pool=4;const t=active().filter(x=>!x.und&&!x.st.sleep).sort((a,b)=>a.hd-b.hd);if(!t.length)clog('No hay criaturas vivas a las que dormir.');for(const x of t){if(x.hd>pool)continue;pool-=x.hd;if(!eSave(x,'v',dc,'Voluntad')){x.st.sleep=1;clog(`${x.nm} cae dormido.`)}}break}
 case 'manos':{const x=pdice(Math.min(5,casterLv(c))+'d4').t;clog(`Las llamas brotan de tus dedos (${x}).`);for(const t of active()){const sv=eSave(t,'r',dc,'Reflejos');hurtE(t,Math.max(sv?Math.floor(x/2):x,sv?0:1),'e')}break}
 case 'armMago':g.mage=true;break;
 case 'escudo':g.cb.escudo=1;break;
 case 'miedo':if(e.und||e.hd>5)clog(`${e.nm} es inmune al miedo.`);else if(eSave(e,'v',dc,'Voluntad')){e.st.shk=1;clog(`${e.nm} queda sacudido.`)}else{e.st.fled=1;clog(`${e.nm} huye aterrorizado.`)}break;
 case 'curarLev':clog(`Recuperas ${heal(pdice('1d8+'+cureCL()).t)} PG.`);break;
 case 'bendecir':g.cb.bend=1;break;
 case 'favor':g.cb.favor=1;break;
 case 'escFe':g.cb.escFe=1;break;
 case 'armaMag':g.cb.armaMag=1;break;
 case 'llama':g.cb.llama=1;clog('Una llama danza en tu mano.');break;
 case 'enmar':for(const t of active()){if(!eSave(t,'r',dc,'Reflejos')){t.st.enm=1;clog(`${t.nm} queda enredado.`)}}break;
 case 'colmillo':g.cb.colm=1;break;
 case 'infligir':if(touchAtk(e,false,s.n)){const x=pdice('1d8+'+Math.min(5,casterLv(c))).t;hurtE(e,eSave(e,'v',dc,'Voluntad')?Math.floor(x/2):x,'e')}break;
 default:castHigh(id,sub)}
 if(s.of&&g.cb.invis)g.cb.invis=0}
function castUndead(id='curarLev'){const g=S.g,e=tgtE();useSlot(id);clog('Canalizas energía positiva contra el muerto viviente.');if(touchAtk(e,false,SP[id].n)){const x=pdice(cureDice(id)).t;hurtE(e,eSave(e,'v',saveDC(id),'Voluntad')?Math.floor(x/2):x,'e')}}

function pAct(a,v){const g=S.g,cm=g.cmb,c=S.c,C=calc(c,g),e=tgtE();
 if(a==='rage'){g.cb.rage=1;const C2=calc(c,g);g.cb.rageR=3+C2.m.con;g.uses.rage--;g.hp+=rageHp(c);clog(`¡Entras en furia! (${g.cb.rageR} rondas)`);render();return}
 if(a==='pa'){cm.pa=!cm.pa;render();return}
 if(a==='menu'){cm.menu=v;render();return}
 cm.menu='';
 const extra=m=>{const t=g.cb.prisa>0&&tgtE();if(t)attack(t,m,{lab:'Ataque extra (Acelerar)'})};
 switch(a){
 case 'mel':attack(e,'m');extra('m');break;
 case 'ran':attack(e,'r');extra('r');break;
 case 'flu':attack(e,'m',{pen:flurryPen(c),lab:'Ráfaga 1'});{const e2=tgtE();if(e2)attack(e2,'m',{pen:flurryPen(c),lab:'Ráfaga 2'})}extra('m');break;
 case 'stun':g.uses.stun--;attack(e,'m',{stun:1,lab:'Golpe aturdidor'});break;
 case 'smite':g.uses.smite--;attack(e,'m',{smite:1,lab:'Castigar el mal'});break;
 case 'ds':g.uses.dsmite--;attack(e,'m',{ds:1,lab:'Golpe destructor'});break;
 case 'flame':if(touchAtk(e,true,'Llama arrojada'))hurtE(e,pdice('1d6+'+Math.min(5,casterLv(c))).t,'e');break;
 case 'rap':attack(e,'r',{pen:-2,lab:'Disparo rápido 1'});{const e2=tgtE();if(e2)attack(e2,'r',{pen:-2,lab:'Disparo rápido 2'})}extra('r');break;
 case 'loh':{const x=heal(Math.min(g.uses.loh,maxHp()-g.hp));g.uses.loh-=x;clog(`Imposición de manos: recuperas ${x} PG.`);break}
 case 'cast':cast(v);break;
 case 'bolt':g.cb.invis=0;bolt();break;
 case 'castU':castUndead(v);break;
 case 'pot':g.pots--;clog(`Bebes una poción: recuperas ${heal(pdice('1d8+1').t)} PG.`);break;
 case 'def':g.cb.def=1;clog('Te pones a la defensiva (+4 a la CA).');break;
 case 'music':g.uses.music--;g.cb.valor=1;clog('Tu canción enciende el valor: +1 al ataque y al daño.');break;
 case 'feint':{if(e.und){clog('Los muertos sin mente no caen en fintas.');break}const r=d(20),b=C.sk.eng.tot+(e.fpen||0),t=r+b,o=d(20)+e.fb;const ok=t>=o;setDie(r);clog(`Finta: d20 (${r}) ${sg(b)} = ${t} contra ${o} → ${ok?'éxito: bajará la guardia ante tu próximo ataque':'fallo'}.`);if(ok)e.st.feint=1;break}
 case 'turn':{g.uses.turn--;if(g.cb.invis)g.cb.invis=0;const tl=turnLv(c),r=d(20),ch=r+C.m.car;const adj=ch<=0?-4:ch<=3?-3:ch<=6?-2:ch<=9?-1:ch<=12?0:ch<=15?1:ch<=18?2:ch<=21?3:4;const maxHD=tl+adj;let pool=pdice('2d6').t+tl+C.m.car;setDie(r);
  clog(`Expulsar muertos vivientes: d20 (${r}) ${sg(C.m.car)} = ${ch} → afectas a muertos de hasta ${maxHD} DG; ${pool} DG en total.`);
  const gt=g.uses.gturn>0;let any=false;for(const u of active().filter(x=>x.und).sort((a,b)=>a.hd-b.hd)){if(u.hd>maxHD||u.hd>pool)continue;pool-=u.hd;any=true;if(gt){u.hp=0;clog(`${u.nm} arde en luz y queda destruido.`)}else{u.st.fled=1;clog(`${u.nm} huye de tu símbolo sagrado.`)}}
  if(gt&&any)g.uses.gturn--;if(!any)clog('Ningún muerto viviente cede ante tu fe.');break}
 }
 afterP()}

function checkEnd(){const g=S.g,cm=g.cmb;if(g.hp<=0&&!secondWind()){endRage(true);checkOver();return true}
 const act=active();if(act.length&&act.every(e=>e.st.sleep)){act.forEach(e=>{e.hp=0;clog(`Rematas a ${e.nm}, que sigue dormido.`)})}
 if(!active().length){let xp=0;cm.en.forEach(e=>xp+=e.xp);g.xp+=xp;endRage(false);endOso();if(g.cb.aux)g.thp=0;g.shk=0;g.lost=false;const win=cm.win;const log=cm.lg.slice(-4);g.cmb=null;g.cb={};let hr='';if(S.c.hero!==false){const x=heal(Math.ceil((calc(S.c,g).hpMax-g.hp)/2));if(x)hr=` Recuperas el aliento: +${x} PG.`}g.res={txt:`<b>¡Victoria!</b> +${xp} PX.${hr}`,next:win,line:log.join(' · '),ok:true};return true}
 return false}
function endRage(silent){const g=S.g;if(g.cb.rage){g.cb.rage=0;g.fat=1;if(g.hp>0)g.hp=Math.max(1,g.hp-rageHp(S.c));if(!silent&&g.cmb)clog('La furia se apaga y quedas fatigado (−2 Fue y Des).')}}
function afterP(){const g=S.g,cm=g.cmb;if(g.shk>0)g.shk--;
 if(checkEnd()){render();return}
 auxAct();if(checkEnd()){render();return}
 compAct();if(checkEnd()){render();return}
 if(cm.sur){cm.sur=false;if(cm.pFirst){startTurn();render();return}}
 enemiesAct();if(checkEnd()){render();return}
 cm.rnd++;startTurn();render()}
function startTurn(){const g=S.g,cm=g.cmb;g.cb.def=0;if(g.cb.prone){g.cb.prone=0;clog('Te levantas del suelo.')}
 tickP();
 if(g.cb.rage){g.cb.rageR--;if(g.cb.rageR<=0){endRage(false);if(g.hp<=0){checkOver();return}}}
 if(g.lost){g.lost=false;if(g.shk>0)g.shk--;clog('El terror te paraliza: pierdes el turno.');auxAct();if(checkEnd())return;compAct();if(checkEnd())return;enemiesAct();if(checkEnd())return;cm.rnd++;startTurn()}}
function compAct(){const g=S.g;if(!(g.comp>0)||!g.cmb)return;const t=active().filter(e=>!e.st.sleep);if(!t.length)return;const e=pick(t),W=compSt(S.c)||compSt({cls:'drui'});const b=W.atk+(g.cb.colm?1:0),ac=eAC(e),r=d(20),hit=r===20||(r!==1&&r+b>=ac);
 clog(`Tu lobo muerde a ${e.nm}: d20 (${r}) ${sg(b)} = ${r+b} contra CA ${ac} → ${hit?'impacto':'fallo'}.`);if(hit)hurtE(e,dice(W.dmg).t+(g.cb.colm?1:0),'p')}
function enemiesAct(){const g=S.g,cm=g.cmb;
 for(const e of cm.en){if(!(e.hp>0)||e.st.fled)continue;dotsE(e);if(!(e.hp>0)||e.st.sleep)continue;
  if(e.st.hold>0){e.st.hold--;if(eSave(e,'v',e.st.hdc,'Voluntad')){e.st.hold=0;clog(`${e.nm} se libera, pero pierde la ronda.`)}else clog(e.st.hold?`${e.nm} sigue paralizado.`:`${e.nm} vuelve a moverse.`);continue}
  if(e.st.daze){e.st.daze=0;clog(`${e.nm} está aturdido y no actúa.`);continue}
  if(e.st.stun>0){e.st.stun--;clog(`${e.nm} sigue aturdido.`);continue}
  if(e.k==='morvan'&&morvan(e))continue;
  eAttack(e);if(g.hp<=0)break}
 cm.flat=false;cm.en.forEach(e=>{e.st.shk=0;if(e.st.blind>0)e.st.blind--})}
function eAttack(e){const g=S.g,c=S.c,C=calc(c,g);
 const hid=!!g.cb.invis;if(g.comp>0&&(d(3)===1||hid)){const wac=(compSt(c)||compSt({cls:'drui'})).ac,b=e.atk-(e.st.shk?2:0)-(e.st.enm?2:0)-eMal(e),r=d(20),hit=r===20||(r!==1&&r+b>=wac);clog(`${e.nm} ataca a tu lobo: ${r+b} contra CA ${wac} → ${hit?'impacto':'fallo'}.`);if(hit){const x=eMal(e)?Math.max(1,dice(e.dmg).t-eMal(e)):dice(e.dmg).t;g.comp-=x;clog(`Tu lobo recibe ${x} de daño.${g.comp<=0?' Cae malherido y deja de luchar.':''}`)}return}
 if(invOn()&&(hid||d(2)===1)){hitInv(e);return}
 if(hid&&d(4)>1){clog(`${e.nm} te busca, pero no te encuentra.`);return}
 const b=e.atk-(e.st.shk?2:0)-(e.st.enm?2:0)-eMal(e);if(hitImg(e,b))return;const r=d(20),t=r+b,hit=r===20||(r!==1&&t>=C.ac);
 clog(`${e.nm} te ataca: d20 (${r}) ${sg(b)} = ${t} contra tu CA ${C.ac} → ${hit?'impacto':'fallo'}.`);if(!hit)return;
 {const m=missPct(e);if(m&&d(100)<=m){clog('El golpe atraviesa el aire: no estabas donde creía.');return}}
 let crit=false;if(r>=e.cr){const r2=d(20);crit=r2===20||(r2!==1&&r2+b>=C.ac);if(crit)clog('¡Golpe crítico!')}
 let x=0;for(let k=0;k<(crit?e.x:1);k++)x+=dice(e.dmg).t-eMal(e);x=Math.max(1,x);hurtP(x);clog(`Recibes ${x} de daño.`);
 if(e.trip&&g.hp>0){const R=RACES[c.race];const a=d(20)+1,dd=d(20)+Math.max(C.m.fue,C.m.des)+(c.race==='enano'?4:0)-(R.size==='P'?4:0);if(a>dd){g.cb.prone=1;clog(`El lobo te derriba (${a} contra ${dd}): −4 a la CA hasta tu turno.`)}else clog(`Intenta derribarte, pero aguantas (${a} contra ${dd}).`)}}
function morvan(e){const g=S.g,cm=g.cmb,c=S.c,C=calc(c,g),R=RACES[c.race];
 if(cm.ms<2&&g.cb.invis)return false;/* no te ve: no puede señalarte */
 if(cm.ms===0&&g.cb.img>0&&d(g.cb.img+1)>1){cm.ms=1;clog('Morvan lanza Causar miedo contra una de tus copias: no te afecta.');return true}
 if(cm.ms===0&&c.cls==='pala'&&LV(c)>=3){cm.ms=1;clog('Morvan te señala y lanza Causar miedo, pero tu aura de valor te hace inmune al miedo.');return true}
 if(cm.ms===0){cm.ms=1;const b=C.vo+(R.saveSp||0)+(R.fear||0)+(g.cb.aux&&!g.cb.heroe?1:0),r=d(20),t=r+b,ok=r===20||(r!==1&&t>=12);clog(`Morvan te señala y lanza Causar miedo. Voluntad: d20 (${r}) ${sg(b)} = ${t} contra CD 12 → ${ok?'salvas':'fallas'}.`);
  if(ok){g.shk=Math.max(g.shk,1);clog('Un escalofrío te recorre: quedas sacudido 1 ronda (−2).')}else{const h=S.c.hero!==false;if(!h)g.lost=true;g.shk=Math.max(g.shk,1+d(4));clog(h?`El pánico te atenaza: quedas sacudido ${g.shk} rondas (−2).`:`El pánico te atenaza: pierdes tu próximo turno y quedas sacudido ${g.shk} rondas.`)}return true}
 if(cm.ms===1){cm.ms=2;const x=dice('2d4').t,b=C.re+(R.saveSp||0),r=d(20),t=r+b,ok=r===20||(r!==1&&t>=12);const ev=ok&&['pica','monk'].includes(c.cls)&&LV(c)>=2;const dm=ev?0:ok?Math.floor(x/2):x;clog(`Morvan lanza Manos ardientes (${x}). Reflejos: d20 (${r}) ${sg(b)} = ${t} contra CD 12 → ${ev?'evasión: esquivas las llamas':ok?'mitad':'daño completo'}.`);hurtP(dm);clog(`Recibes ${dm} de daño de fuego.`);return true}
 return false}

function rCombat(){const g=S.g,cm=g.cmb,c=S.c,C=calc(c,g),e=tgtE(),K=CL[c.cls];const und=active().some(x=>x.und);
 const st=x=>[x.hp<=0?(x.und?'destruido':'abatido'):'',x.st.fled?'huye':'',x.st.sleep?'dormido':'',x.st.daze?'aturdido':'',x.st.stun>0?'aturdido':'',x.st.enm?'enredado':'',x.st.feint?'con la guardia baja':'',x.st.shk?'sacudido':'',x.st.hold>0?'paralizado':'',x.st.blind>0?'cegado':'',x.st.acid>0?'ácido':'',x.st.metal>0?'metal caliente':'',x.st.desarm?'sin arma':'',x.st.debil?'enfermo':''].filter(Boolean).join(', ');
 const foes=cm.en.map(x=>`<button class="foe" data-a="tgt" data-v="${x.id}" aria-pressed="${e&&e.id===x.id}" ${x.hp>0&&!x.st.fled?'':'disabled'}><svg viewBox="0 0 64 64" aria-hidden="true">${FOE_SVG[x.k]}</svg><b>${esc(x.nm)}</b><div class="hpbar"><i style="width:${Math.max(0,x.hp/x.max*100)}%"></i></div><small>${st(x)||(cm.flat?'desprevenido':'&nbsp;')}</small></button>`).join('');
 const tags=[g.cb.rage&&`Furia (${g.cb.rageR})`,g.fat&&'Fatigado',g.shk>0&&`Sacudido (${g.shk})`,g.cb.prone&&'Derribado',g.cb.valor&&'Inspirado',g.cb.bend&&'Bendecido',g.cb.favor&&'Favor divino',g.cb.escudo&&'Escudo',g.mage&&'Armadura de mago',g.cb.escFe&&'Escudo de la fe',g.cb.resist&&'Resistencia',g.cb.llama&&'Llama en la mano',g.comp>0&&`Lobo ${g.comp} PG`,...cbTags(g)].filter(Boolean);
 let acts='';
 if(cm.menu==='sp'){acts=knownSpells(c).filter(id=>!['luz','detMag'].includes(id)).sort((x,y)=>LV(c)>2?spLv(x,c.cls)-spLv(y,c.cls):0).map(id=>{const s=SP[id],lv=spLv(id,c.cls),ok=canCast(id)&&!(['infligir','infligirGrav'].includes(id)&&e&&e.und),sl2=ok?slotFor(id):lv,up=sl2>lv?` (usa un espacio de nivel ${sl2})`:'';if(id.startsWith('conv'))return sumBtns(id,!ok,`Nivel ${lv}${up}`);return`<button class="act t" data-a="cast" data-v="${id}" ${ok?'':'disabled'}>${s.n}<small>Nivel ${lv}${up} · ${s.t}</small></button>`}).join('');
  if(c.cls==='cler'&&e&&e.und)acts+=`<button class="act t" data-a="castU" ${canCast('curarLev')?'':'disabled'}>Curar heridas leves contra ${esc(e.nm)}<small>Toque: 1d8+${cureCL()} de energía positiva</small></button>`+['curarMod','curarGrav'].filter(id=>knownSpells(c).includes(id)).map(id=>`<button class="act t" data-a="castU" data-v="${id}" ${canCast(id)?'':'disabled'}>${SP[id].n} contra ${esc(e.nm)}<small>Toque: ${cureDice(id)} de energía positiva</small></button>`).join('');
  acts+=`<button class="act s" data-a="menu" data-v="">Volver</button>`;}
 else{const L=[];
  L.push(`<button class="act" data-a="mel">Atacar con ${esc(C.mw.n)}<small>${sg(C.ma-(cm.pa&&C.paOk?1:0))} · ${C.mw.die}${C.mw.st?sg(C.mw.st):''}</small></button>`);
  if(C.rw)L.push(`<button class="act" data-a="ran">Disparar ${esc(C.rw.n)}<small>${sg(C.ra)} · ${C.rw.die}${C.rw.st?sg(C.rw.st):''}</small></button>`);
  if((c.cls==='expl'&&LV(c)>=2||C.has('rapido'))&&C.rw)L.push(`<button class="act" data-a="rap">Disparo rápido<small>Dos disparos a ${sg(C.ra-2)}</small></button>`);
  if(c.cls==='monk')L.push(`<button class="act" data-a="flu">Ráfaga de golpes<small>Dos ataques a ${sg(C.ma+flurryPen(c))}</small></button>`,`<button class="act" data-a="stun" ${g.uses.stun>0?'':'disabled'}>Golpe aturdidor<small>${g.uses.stun}/día · Fortaleza CD ${10+Math.floor(LV(c)/2)+Math.max(0,C.m.sab)}</small></button>`);
  if(c.cls==='pala')L.push(`<button class="act" data-a="smite" ${g.uses.smite>0?'':'disabled'}>Castigar el mal<small>${g.uses.smite}/día · +${Math.max(0,C.m.car)} ataque, +${LV(c)} daño</small></button>`);
  if(c.cls==='pala'&&LV(c)>=2)L.push(`<button class="act t" data-a="loh" ${g.uses.loh>0&&g.hp<maxHp()?'':'disabled'}>Imposición de manos<small>${g.uses.loh} PG disponibles hoy</small></button>`);
  if(c.domain==='destruccion')L.push(`<button class="act" data-a="ds" ${g.uses.dsmite>0?'':'disabled'}>Golpe destructor<small>${g.uses.dsmite}/día · +4 ataque, +${LV(c)} daño</small></button>`);
  if(g.cb.llama)L.push(`<button class="act t" data-a="flame">Arrojar la llama<small>Toque a distancia · 1d6+${Math.min(5,LV(c))}</small></button>`);
  if(g.cb.rayos>0)L.push(`<button class="act t" data-a="bolt">Llamar otro rayo<small>3d6 · quedan ${g.cb.rayos}</small></button>`);
  if(C.slots){const sl=C.slots,u=g.used,p=[];if(slotLvs(sl).includes(0))p.push(c.hero!==false?'nivel 0 a voluntad':Math.max(0,sl.s0-u[0])+' de nivel 0');p.push(`${Math.max(0,sl.s1-u[1])+(domFree(sl,u,1)?1:0)} de nivel 1`);for(const l of [2,3])if(sl['s'+l]!=null)p.push(`${Math.max(0,sl['s'+l]-(u[l]||0))+(domFree(sl,u,l)?1:0)} de nivel ${l}`);
   L.push(`<button class="act t" data-a="menu" data-v="sp">Lanzar un conjuro<small>${p.join(' · ')}</small></button>`)}
  if(turnLv(c))L.push(`<button class="act t" data-a="turn" ${g.uses.turn>0&&und?'':'disabled'}>Expulsar muertos vivientes<small>${g.uses.turn} usos${g.uses.gturn?' · expulsión mayor lista':''}</small></button>`);
  if(c.cls==='bard'){const ok=C.sk.itp.rk>=3;L.push(`<button class="act t" data-a="music" ${g.uses.music>0&&ok&&!g.cb.valor?'':'disabled'}>Inspirar valor<small>${ok?g.uses.music+'/día · +1 ataque y daño':'Requiere 3 rangos en Interpretar'}</small></button>`)}
  if(c.cls==='barb'&&!g.cb.rage)L.push(`<button class="act" data-a="rage" ${g.uses.rage>0&&!g.fat?'':'disabled'}>Entrar en furia<small>Acción gratuita · ${g.uses.rage}/día</small></button>`);
  L.push(`<button class="act s" data-a="feint">Fintar<small>Engañar ${sg(C.sk.eng.tot)}${c.cls==='pica'?' · abre un ataque furtivo':''}</small></button>`);
  L.push(`<button class="act s" data-a="pot" ${g.pots>0?'':'disabled'}>Beber poción<small>${g.pots} · cura 1d8+1</small></button>`);
  L.push(`<button class="act s" data-a="def">Defensa total<small>+4 a la CA hasta tu turno</small></button>`);
  acts=L.join('')}
 return`<section class="scene"><h2>${cm.sur?'Ronda sorpresa':'Combate · ronda '+cm.rnd}</h2><div class="foes">${foes}</div>
 <div class="me"><b>${esc(c.name)}</b><span>PG ${g.hp}/${maxHp()}${g.thp?` (+${g.thp})`:''}</span><span>CA ${C.ac}</span>${tags.map(t=>`<span class="tagc${/Sacudido|Derribado|Fatigado/.test(t)?'':' g'}">${t}</span>`).join('')}</div>
 <p style="font-size:16px;margin:0 0 8px">Objetivo: <b>${e?esc(e.nm):'—'}</b>. Toca un enemigo para cambiarlo.</p>
 <div class="acts">${acts}</div>${C.paOk?`<label class="pa"><input type="checkbox" data-a="pa" id="pa" ${cm.pa?'checked':''}> Ataque poderoso (−1 ataque, +${C.mw.h===2?2:1} daño)</label>`:''}
 <ol class="clog" aria-live="polite">${cm.lg.slice(-10).map(t=>`<li>${esc(t)}</li>`).join('')}</ol></section>`}
