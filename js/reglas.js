/* Utilidades y reglas del SRD 3.5: dados, modificadores, calc() (hoja
   derivada del personaje), espacios de conjuro, usos diarios, salvaciones,
   ataque base y uso de conjuros durante la partida. */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Azar con registro. Con RNG.on, cada número al azar se anota en seq y, si fix
   trae un valor para esa posición, se usa ese: así el minijuego de dados ensaya
   una acción para saber qué dados tira el jugador y luego fija los que lanzó. */
const RNG={on:false,i:0,fix:[],seq:[],calls:[],pl:[]};
const rnd=()=>{if(!RNG.on)return Math.random();const k=RNG.i++,u=RNG.fix[k]!=null?RNG.fix[k]:Math.random();RNG.seq[k]=u;return u};
const d=n=>{const k=RNG.i,r=1+Math.floor(rnd()*n);if(RNG.on)RNG.calls.push({k,n,r});return r};
const pick=a=>a[Math.floor(rnd()*a.length)];
const dice=(e,sh)=>{const m=/^(\d+)d(\d+)([+-]\d+)?$/.exec(e);let t=0;const rs=[];for(let i=0;i<+m[1];i++){const r=d(+m[2]);rs.push(r);t+=r;if(sh)qDie(+m[2],r)}return{t:t+(m[3]?+m[3]:0),rs}};
const md=v=>Math.floor((v-10)/2);
const pdice=e=>dice(e,1);
const sg=n=>(n>=0?'+':'')+n;

function baseAb(c){if(c.method==='pb')return{...c.base};const o={};AB.forEach(([k])=>{const i=c.assign[k];o[k]=(i==null||!c.rolls)?10:c.rolls[i].t});return o}
/* Características finales: base + ajuste racial + los +1 elegidos a nivel 4 (c.inc). */
function finalAb(c){const b=baseAb(c),r=RACES[c.race].adj;const o={};AB.forEach(([k])=>o[k]=b[k]+(r[k]||0));(c.inc||[]).forEach(k=>{if(k in o)o[k]++});return o}
/* Inteligencia que tenía el personaje a nivel n (el +1 de nivel 4 cuenta desde ese nivel). */
const intAt=(c,n)=>baseAb(c).int+(RACES[c.race].adj.int||0)+(c.inc||[]).filter((k,i)=>k==='int'&&4*(i+1)<=n).length;
const featSk=(c,id)=>c.feats.reduce((s,f)=>s+((FT[f]&&FT[f].sk&&FT[f].sk[id])||0),0);
/* Conjuros extra por característica alta (SRD): para el nivel de conjuro lv hace falta un modificador de lv o más. */
const bonusSp=(m,lv=1)=>lv>0&&m>=lv?Math.floor((m-lv)/4)+1:0;
function slotsOf(c,ab){const o=slotsRaw(c,ab);if(o&&c.hero!==false&&o.s1>0)o.s1++;return o}
/* Espacios por día (sN) y conjuros que se eligen (nN) de cada nivel de conjuro N, según SPD y SPK.
   sd: espacios de dominio del clérigo, uno por cada nivel de conjuro que puede lanzar.
   s2/s3 solo aparecen cuando la clase ya tiene espacios de ese nivel. */
function slotsRaw(c,ab){const k=CL[c.cls].key;if(!k)return null;const L=Math.min(LV(c),LVMAX),row=SPD[c.cls][L-1];if(!row)return null;
 const v=ab[k],m=md(v),kn=SPK[c.cls]&&SPK[c.cls][L-1],top=Math.max(2,row.length),o={k},n={};
 for(let lv=0;lv<top;lv++){const b=row[lv],s=b==null||v<10+lv?0:b+bonusSp(m,lv);o['s'+lv]=s;
  n['n'+lv]=kn?(lv&&v<10+lv?0:kn[lv]||0):lv?s:(b||0)}
 o.sd=c.cls==='cler'?row.slice(1).filter((b,i)=>b!=null&&v>=11+i).length:0;
 return Object.assign(o,n)}
/* Niveles de conjuro que tiene la clase ahora (0 solo si tiene trucos). */
const slotLvs=sl=>[0,1,2,3].filter(l=>sl&&sl['s'+l]!=null&&(l||sl.n0>0||sl.s0>0));
function calc(c,g){
 const R=RACES[c.race],K=CL[c.cls],cb=(g&&g.cmb&&g.cb)||{};
 const E=eqOf(c),it=eqSum(c),base=finalAb(c);for(const k in it.ab)base[k]+=it.ab[k];/* objetos: mejora, no se suma a la de los conjuros */
 const ab={...base},up=k=>Math.max(0,4-(it.ab[k]||0));
 if(cb.rage){ab.fue+=4;ab.con+=4}
 if(cb.toro)ab.fue+=up('fue');if(cb.gracia)ab.des+=up('des');if(cb.oso)ab.con+=up('con');
 if(g&&g.fat){ab.fue-=2;ab.des-=2}
 const m={};AB.forEach(([k])=>m[k]=md(ab[k]));
 const has=f=>c.feats.includes(f)||(K.auto||[]).includes(f);
 const sm=R.size==='P'?1:0;
 const {arm,sh}=wornArm(c);
 const armB=Math.max(arm?arm.ca+arm.e:0,it.braz,g&&g.mage?4:0)+(g&&g.vest&&!(arm&&arm.e)?1:0);/* Vestidura mágica: +1, si la armadura no es ya mágica */
 const shB=Math.max(sh?sh.ca+sh.e:0,cb.escudo?4:0);
 const dexA=Math.min(m.des,arm?arm.md:99);
 const L=LV(c);
 const haste=cb.prisa>0?1:0,dodge=(has('esquiva')?1:0)+haste,nat=Math.max(cb.robliza||0,it.nat),monk=c.cls==='monk'&&!arm&&!sh?Math.max(0,m.sab)+(L>=5?1:0):0,defl=Math.max(cb.escFe?2:0,it.desv)+it.perc;
 const misc=(cb.rage?-2:0)+(cb.def?4:0)+(cb.prone?-4:0)+(cb.carga?-2:0);
 const ac=10+armB+shB+dexA+sm+dodge+monk+defl+nat+misc;
 const touch=10+dexA+sm+dodge+monk+defl+misc;
 /* Esquiva asombrosa: el bárbaro (nivel 2) y el pícaro (nivel 4) conservan la Destreza desprevenidos. */
 const ff=c.cls==='barb'&&L>=2||c.cls==='pica'&&L>=4?ac:ac-Math.max(0,dexA)-dodge;
 const hpMax=Math.max(1,K.dg+md(base.con))*(c.hero!==false?2:1)+(c.hpL||[]).reduce((s,r)=>s+Math.max(1,r+md(base.con)),0)+(has('dureza')?3:0)+(c.fam==='sapo'?3:0);
 const bab=babOf(c),shk=g&&g.shk>0?2:0;
 /* Moral: Heroísmo (+2) y Auxilio (+1) no se apilan con otros bonos de moral; suerte: Plegaria y Favor divino tampoco entre sí. */
 const luck=cb.pleg>0?1:0,moral=Math.max((cb.valor?1:0)+(cb.bend?1:0),cb.heroe?2:0,cb.aux?1:0),castB=moral+Math.max(cb.favor?1:0,luck)+haste;
 /* Arma mágica (el conjuro) y el bonificador del arma no se suman; la gran calidad solo da +1 al ataque. */
 const atkB=castB-shk,dmgB=(cb.valor?1:0)+Math.max(cb.favor?1:0,luck);
 const mi=itemOf(E.m)||itemOf('sinArmas'),ri=itemOf(E.r),w=mi.w,rw=ri?ri.w:null;
 const enh=i=>Math.max(i.e,cb.armaMag?1:0),hitE=i=>Math.max(enh(i),i.gc);
 const foc=(has('soltura')||c.domain==='guerra')?1:0;
 /* El impacto sin armas del monje pasa a 1d8 (1d6 si es Pequeño) a nivel 4. */
 const ki=c.cls==='monk'&&L>=4&&mi.b==='sinArmas';
 const mw={...w,n:mi.n,b:mi.b,die:ki?(sm?'1d6':'1d8'):sm?w.ds:w.d,st:(w.h===2&&m.fue>0?Math.floor(m.fue*1.5):m.fue)+dmgB+enh(mi)+(has('especial')?2:0)};
 const ma=bab+m.fue+sm+foc+atkB+hitE(mi);
 let rwo=null,ra=0;
 if(rw){const pb=has('bocajarro')?1:0;rwo={...rw,n:ri.n,b:ri.b,die:sm?rw.ds:rw.d,st:(rw.r==='honda'?m.fue:rw.r==='arco'?Math.min(0,m.fue):0)+pb+dmgB+enh(ri)};ra=bab+m.des+sm+pb+atkB+hitE(ri)}
 const res=Math.max(cb.resist?1:0,it.res)+luck+(cb.heroe?2:0)+(c.cls==='pala'&&L>=2?Math.max(0,m.car):0),sa=R.saveAll||0;
 const fo=svOf(K.fo,L)+m.con+sa+(has('fort')?2:0)+(c.fam==='rata'?2:0)+res-shk;
 const re=svOf(K.re,L)+m.des+sa+(has('refl')?2:0)+(c.fam==='comadreja'?2:0)+haste+res-shk;
 const vo=svOf(K.vo,L)+m.sab+sa+(has('vol')?2:0)+(cb.rage?2:0)+res-shk;
 const init=m.des+(has('inic')?4:0);
 const acp=(arm?arm.acp:0)+(sh?sh.acp:0);
 const sk={};let spent=0;
 for(const [id,n,a,tr] of SK){const p=c.ranks[id]||0;spent+=p;const cs=K.sk.includes(id);const rk=cs?p:p/2;
  let t=Math.floor(rk)+m[a]+(R.sk[id]||0)+featSk(c,id)+(FAMSK[c.fam]&&FAMSK[c.fam][0]===id?FAMSK[c.fam][1]:0)-shk+luck+(cb.heroe?2:0)+(it.sk[id]||0);
  if(id==='eso'&&sm)t+=4;
  if(ACPS.includes(id))t+=acp*(id==='nad'?2:1);
  sk[id]={p,rk,cs,tot:t,ok:!tr||rk>0,n,a,tr};}
 let sp=Math.max(1,K.sp+md(intAt(c,1)))*4+(c.race==='humano'?4:0);for(let n=2;n<=L;n++)sp+=skPerAt(c,n);
 return{castB,lv:L,cls:c.cls,ab,base,m,ac,touch,ff,hpMax,bab,ma,mw,ra,rw:rwo,fo,re,vo,init,sk,spent,sp,acp,sm,has,slots:slotsOf(c,base),paOk:has('poder')&&bab>=1,arm,sh}
}
const LV=c=>c.lvl||1;
/* Velocidad en metros: la armadura intermedia o pesada la reduce, menos a los enanos; el
   movimiento rápido del bárbaro y del monje sin armadura (nivel 3) suma 3 m. Las botas de zancadas
   dan una mejora, como el monje: no se suman. */
const speedOf=c=>{const v=RACES[c.race].vel,a=wornArm(c).arm,slow=a&&a.t!=='l'&&c.race!=='enano',bot=eqSum(c).vel;return(slow?(v===9?6:4.5):v)+(c.cls==='barb'?3+bot:Math.max(bot,c.cls==='monk'&&LV(c)>=3&&!a?3:0))};

const babOf=c=>Math.floor(LV(c)*BABT[c.cls]);
const svOf=(v,L)=>v===2?2+Math.floor(L/2):Math.floor(L/3);
/* Puntos de habilidad que da el nivel n (con la Inteligencia que tenía en ese nivel). */
const skPerAt=(c,n)=>Math.max(1,CL[c.cls].sp+md(intAt(c,n)))+(c.race==='humano'?1:0);
const skPer=c=>skPerAt(c,LV(c));
/* Nivel de lanzador: el paladín y el explorador lanzan como la mitad de su nivel. */
const casterLv=c=>ICAST?ICAST.cl:['pala','expl'].includes(c.cls)?Math.floor(LV(c)/2):LV(c);
/* Dados de ataque furtivo del pícaro: 1d6 cada dos niveles (1d6, 2d6 a nivel 3, 3d6 a nivel 5). */
const sneakD=c=>Math.ceil(LV(c)/2);
/* Penalizador de la ráfaga de golpes del monje: −2, y −1 a nivel 5. */
const flurryPen=c=>LV(c)>=5?-1:-2;
/* Sentido de las trampas: +1 a la CA y a los Reflejos contra trampas (bárbaro y pícaro de nivel 3). */
const trapSense=c=>['barb','pica'].includes(c.cls)&&LV(c)>=3?1:0;
/* Nivel con el que expulsa muertos vivientes: el clérigo, su nivel; el paladín, su nivel − 3. */
const turnLv=c=>c.cls==='cler'?LV(c):c.cls==='pala'&&LV(c)>=4?LV(c)-3:0;
/* Enemigos predilectos del explorador: +2 al daño; a nivel 5, un segundo tipo y +4 contra uno de ellos (favX). */
const favB=(c,t)=>t&&(t===c.fav||t===c.fav2)?(c.fav2&&t===c.favX?4:2):0;
/* Compañero animal del druida (lobo). A nivel 3 gana 2 DG, +2 armadura natural y +1 Fue y Des (SRD). */
const compSt=c=>c.cls!=='drui'?null:LV(c)>=3?{hp:26,atk:6,dmg:'1d6+3',ac:17}:{hp:13,atk:3,dmg:'1d6+1',ac:14};

/* Texto de los conjuros por día de un nivel, para la lista de rasgos (niveles 3 a 5). */
function spTxt(cls,n){const row=SPD[cls]&&SPD[cls][n-1];if(!row||['pala','expl'].includes(cls))return'';
 const ps=row.map((b,i)=>b==null?null:b?`${b} de nivel ${i}`:`los de nivel ${i} que te dé tu ${ABN[CL[cls].key]}`).filter(Boolean);
 const kn=SPK[cls]&&SPK[cls][n-1];
 return'Más conjuros: '+ps.slice(0,-1).join(', ')+(ps.length>1?' y ':'')+ps[ps.length-1]+(cls==='cler'?', más uno de dominio por nivel de conjuro':'')+(kn?`; conoces ${kn.slice(0,-1).join(', ')}${kn.length>1?' y ':''}${kn[kn.length-1]}`:'')+(cls==='mago'?'; añades conjuros a tu libro':'')}
const HIGHSP='Conjuros de nivel 2 y superiores: un espacio alto también sirve para lanzar un conjuro de nivel más bajo (el SRD lo permite)';

/* Rasgos de clase hasta el nivel del personaje: los de nivel 1, RS2 y RSL. */
function rsOf(c){const L=LV(c),l=[...CL[c.cls].rs,...(L>=2?RS2[c.cls]:[])];
 const put=x=>{if(typeof x==='string'){l.push(x);return}const i=l.findIndex(s=>s.startsWith(x.r));if(i<0){l.push(x.t);return}
  l[i]=x.t;for(let j=l.length-1;j>i;j--)if(l[j].startsWith(x.r))l.splice(j,1)};
 for(let n=3;n<=L;n++){(RSL[c.cls][n]||[]).forEach(put);const t=spTxt(c.cls,n);if(t)put({r:'Más conjuros',t})}
 if(SPD[c.cls]&&(SPD[c.cls][Math.min(L,LVMAX)-1]||[]).length>2)l.push(HIGHSP);
 return l}
/* Rasgos nuevos de un nivel concreto (pantalla de subida). */
function rsNew(c,n){if(n===2)return RS2[c.cls];const l=(RSL[c.cls][n]||[]).map(x=>typeof x==='string'?x:x.t),t=spTxt(c.cls,n);if(t)l.push(t);
 const row=SPD[c.cls]&&SPD[c.cls][n-1],prev=SPD[c.cls]&&SPD[c.cls][n-2];if(row&&row.length>2&&!(prev&&prev.length>2))l.push(HIGHSP);return l}
/* PG extra de la furia: +4 Con dan +2 PG por dado de golpe. */
const rageHp=c=>2*LV(c);
function dailyUses(c,m){const L=LV(c);return{rage:c.cls==='barb'?(L>=4?2:1):0,smite:c.cls==='pala'?(L>=5?2:1):0,turn:turnLv(c)?Math.max(0,3+m.car):0,music:c.cls==='bard'?L:0,stun:c.cls==='monk'?L:0,dsmite:c.domain==='destruccion'?1:0,gturn:c.domain==='sol'?1:0,loh:c.cls==='pala'&&L>=2?Math.max(0,m.car)*L:0}}
/* Dotes al crear el personaje (nivel 1): una, más la del humano y la adicional del guerrero. */
const featCount=c=>genAt(1)+(c.race==='humano'?1:0)+bonAt(c.cls,1);
/* Conjuros que se pueden elegir. De nivel 2 en adelante no salen los que ya se conocen por clase o dominio
   ni los de un alineamiento opuesto al del clérigo o druida. */
function spellPool(c,lv){const au=lv>=2?autoSp(c):[];return Object.entries(SP).filter(([k,s])=>s.cl.includes(c.cls)&&spLv(k,c.cls)===lv&&!au.includes(k)&&alOk(c,s.al)).map(([k])=>k)}

function knownSpells(c){const l=[...c.spells];if(c.cls==='cler'){if(!l.includes('curarLev')&&calc(c).slots.s1)l.push('curarLev');if(c.domain&&!l.includes(DOM[c.domain].sp))l.push(DOM[c.domain].sp)}
 for(const k of autoSp(c))if(!l.includes(k))l.push(k);return l}

/* Espacios de dominio libres: uno por nivel de conjuro (used.d el de nivel 1; d2 y d3 los demás). */
const domFree=(sl,used,l)=>sl.sd>=l&&!(used[l===1?'d':'d'+l]>0);
/* Espacio que gastaría un conjuro: el de dominio (solo para los conjuros del dominio) o uno normal
   de su nivel; si no quedan, el siguiente nivel. {l:-1} si no hay ninguno. */
function pickSlot(id){const c=S.c,u=S.g.used,sl=calc(c).slots,lv=spLv(id,c.cls),dom=isDom(c,id);
 for(let l=lv;l<=3;l++){if(l&&dom&&domFree(sl,u,l))return{l,dom:1};if(sl['s'+l]>0&&(u[l]||0)<sl['s'+l])return{l}}
 return{l:-1}}
/* Trucos a voluntad en modo heroico. */
const atWill=id=>SP[id].lv===0&&S.c.hero!==false;
function canCast(id){const sl=calc(S.c).slots;if(!sl)return false;return atWill(id)?sl.s0>0:pickSlot(id).l>=0}
function useSlot(id){if(ICAST){ICAST.lost=1;return}if(atWill(id))return;const u=S.g.used,p=pickSlot(id),k=p.dom?(p.l===1?'d':'d'+p.l):p.l<0?spLv(id,S.c.cls):p.l;u[k]=(u[k]||0)+1}
/* Nivel del espacio que gastaría ahora el conjuro (para avisar si usa uno superior). */
const slotFor=id=>atWill(id)?0:pickSlot(id).l;
/* Lista de espacios para los textos: «2 de nivel 1, 1 de nivel 2» (g: los que quedan hoy). */
function slotParts(c,sl,g,hl0){const u=g?g.used:{},p=[];
 for(const l of slotLvs(sl)){if(l===0){p.push(c.hero!==false?hl0:(g?Math.max(0,sl.s0-u[0]):sl.s0)+' de nivel 0');continue}
  if(l===1&&!sl.s1||l>1&&!sl['s'+l])continue;p.push(`${g?Math.max(0,sl['s'+l]-(u[l]||0)):sl['s'+l]} de nivel ${l}`)}
 return p}
const saveDC=id=>{if(ICAST)return ICAST.dc;const C=calc(S.c);return 10+spLv(id,S.c.cls)+C.m[C.slots.k]};
const cureCL=(mx=5)=>Math.min(mx,casterLv(S.c)+(S.c.domain==='curacion'&&!ICAST?1:0));
