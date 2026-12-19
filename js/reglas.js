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
function finalAb(c){const b=baseAb(c),r=RACES[c.race].adj;const o={};AB.forEach(([k])=>o[k]=b[k]+(r[k]||0));return o}
const featSk=(c,id)=>c.feats.reduce((s,f)=>s+((FT[f]&&FT[f].sk&&FT[f].sk[id])||0),0);
const bonusSp=x=>x>=1?Math.floor((x-1)/4)+1:0;
function slotsOf(c,ab){const o=slotsRaw(c,ab);if(o&&c.hero!==false&&o.s1>0)o.s1++;return o}
function slotsRaw(c,ab){const k=CL[c.cls].key;if(!k)return null;const v=ab[k],m=md(v),L2=LV(c)>=2;
 switch(c.cls){
  case 'mago':{const s1=v>=11?(L2?2:1)+bonusSp(m):0;return{k,s0:v>=10?(L2?4:3):0,s1,sd:0,n0:L2?4:3,n1:Math.max(s1,0)}}
  case 'hech':{const s1=v>=11?(L2?4:3)+bonusSp(m):0;return{k,s0:v>=10?(L2?6:5):0,s1,sd:0,n0:L2?5:4,n1:v>=11?2:0}}
  case 'cler':{const s1=v>=11?(L2?2:1)+bonusSp(m):0;return{k,s0:v>=10?(L2?4:3):0,s1,sd:v>=11?1:0,n0:L2?4:3,n1:s1}}
  case 'drui':{const s1=v>=11?(L2?2:1)+bonusSp(m):0;return{k,s0:v>=10?(L2?4:3):0,s1,sd:0,n0:L2?4:3,n1:s1}}
  case 'bard':return L2?{k,s0:v>=10?3:0,s1:v>=11?bonusSp(m):0,sd:0,n0:5,n1:v>=11?2:0}:{k,s0:v>=10?2:0,s1:0,sd:0,n0:4,n1:0}}
 return null}

function calc(c,g){
 const R=RACES[c.race],K=CL[c.cls],cb=(g&&g.cmb&&g.cb)||{};
 const base=finalAb(c),ab={...base};
 if(cb.rage){ab.fue+=4;ab.con+=4}
 if(g&&g.fat){ab.fue-=2;ab.des-=2}
 const m={};AB.forEach(([k])=>m[k]=md(ab[k]));
 const has=f=>c.feats.includes(f)||(K.auto||[]).includes(f);
 const sm=R.size==='P'?1:0;
 const arm=ARMOR[K.kit.arm]||null,sh=SHIELD[K.kit.sh]||null;
 const armB=Math.max(arm?arm.ca:0,g&&g.mage?4:0);
 const shB=Math.max(sh?sh.ca:0,cb.escudo?4:0);
 const dexA=Math.min(m.des,arm?arm.md:99);
 const dodge=has('esquiva')?1:0,monk=c.cls==='monk'?Math.max(0,m.sab):0,defl=cb.escFe?2:0;
 const misc=(cb.rage?-2:0)+(cb.def?4:0)+(cb.prone?-4:0);
 const ac=10+armB+shB+dexA+sm+dodge+monk+defl+misc;
 const touch=10+dexA+sm+dodge+monk+defl+misc;
 const L=LV(c);const ff=c.cls==='barb'&&L>=2?ac:ac-Math.max(0,dexA)-dodge;
 const hpMax=Math.max(1,K.dg+md(base.con))*(c.hero!==false?2:1)+(c.hpL||[]).reduce((s,r)=>s+Math.max(1,r+md(base.con)),0)+(has('dureza')?3:0)+(c.fam==='sapo'?3:0);
 const bab=babOf(c),shk=g&&g.shk>0?2:0;
 const atkB=(cb.valor?1:0)+(cb.bend?1:0)+(cb.favor?1:0)+(cb.armaMag?1:0)-shk;
 const dmgB=(cb.valor?1:0)+(cb.favor?1:0)+(cb.armaMag?1:0);
 const w=ARMS[K.kit.m],rw=K.kit.r?ARMS[K.kit.r]:null;
 const foc=(has('soltura')||c.domain==='guerra')?1:0;
 const mw={...w,die:sm?w.ds:w.d,st:(w.h===2&&m.fue>0?Math.floor(m.fue*1.5):m.fue)+dmgB};
 const ma=bab+m.fue+sm+foc+atkB;
 let rwo=null,ra=0;
 if(rw){const pb=has('bocajarro')?1:0;rwo={...rw,die:sm?rw.ds:rw.d,st:(rw.r==='honda'?m.fue:rw.r==='arco'?Math.min(0,m.fue):0)+pb+dmgB};ra=bab+m.des+sm+pb+atkB}
 const res=(cb.resist?1:0)+(c.cls==='pala'&&L>=2?Math.max(0,m.car):0),sa=R.saveAll||0;
 const fo=svOf(K.fo,L)+m.con+sa+(has('fort')?2:0)+(c.fam==='rata'?2:0)+res-shk;
 const re=svOf(K.re,L)+m.des+sa+(has('refl')?2:0)+(c.fam==='comadreja'?2:0)+res-shk;
 const vo=svOf(K.vo,L)+m.sab+sa+(has('vol')?2:0)+(cb.rage?2:0)+res-shk;
 const init=m.des+(has('inic')?4:0);
 const acp=(arm?arm.acp:0)+(sh?sh.acp:0);
 const sk={};let spent=0;
 for(const [id,n,a,tr] of SK){const p=c.ranks[id]||0;spent+=p;const cs=K.sk.includes(id);const rk=cs?p:p/2;
  let t=Math.floor(rk)+m[a]+(R.sk[id]||0)+featSk(c,id)+(FAMSK[c.fam]&&FAMSK[c.fam][0]===id?FAMSK[c.fam][1]:0)-shk;
  if(id==='eso'&&sm)t+=4;
  if(ACPS.includes(id))t+=acp*(id==='nad'?2:1);
  sk[id]={p,rk,cs,tot:t,ok:!tr||rk>0,n,a,tr};}
 const sp=Math.max(1,K.sp+md(base.int))*4+(c.race==='humano'?4:0)+(L-1)*skPer(c);
 return{ab,base,m,ac,touch,ff,hpMax,bab,ma,mw,ra,rw:rwo,fo,re,vo,init,sk,spent,sp,acp,sm,has,slots:slotsOf(c,base),paOk:has('poder')&&bab>=1,arm,sh}
}
const LV=c=>c.lvl||1;

const babOf=c=>Math.floor(LV(c)*BABT[c.cls]);
const svOf=(v,L)=>v===2?2+Math.floor(L/2):Math.floor(L/3);
const skPer=c=>Math.max(1,CL[c.cls].sp+md(finalAb(c).int))+(c.race==='humano'?1:0);

const rsOf=c=>[...CL[c.cls].rs,...(LV(c)>=2?RS2[c.cls]:[])];
/* PG extra de la furia: +4 Con dan +2 PG por dado de golpe. */
const rageHp=c=>2*LV(c);
function dailyUses(c,m){const L=LV(c);return{rage:c.cls==='barb'?1:0,smite:c.cls==='pala'?1:0,turn:c.cls==='cler'?Math.max(0,3+m.car):0,music:c.cls==='bard'?L:0,stun:c.cls==='monk'?L:0,dsmite:c.domain==='destruccion'?1:0,gturn:c.domain==='sol'?1:0,loh:c.cls==='pala'&&L>=2?Math.max(0,m.car)*L:0}}
const featCount=c=>1+(c.race==='humano'?1:0)+(c.cls==='guer'?1:0);
const spellPool=(c,lv)=>Object.entries(SP).filter(([k,s])=>s.lv===lv&&s.cl.includes(c.cls)).map(([k])=>k);

function knownSpells(c){const l=[...c.spells];if(c.cls==='cler'){if(!l.includes('curarLev')&&calc(c).slots.s1)l.push('curarLev');if(c.domain&&!l.includes(DOM[c.domain].sp))l.push(DOM[c.domain].sp)}return l}

function canCast(id){const c=S.c,g=S.g,s=SP[id],sl=calc(c).slots;if(!sl)return false;
 if(s.lv===0)return sl.s0>0&&(c.hero!==false||g.used[0]<sl.s0);
 if(c.cls==='cler'&&c.domain&&DOM[c.domain].sp===id&&g.used.d<sl.sd)return true;
 return g.used[1]<sl.s1}
function useSlot(id){const c=S.c,g=S.g,s=SP[id],sl=calc(c).slots;if(s.lv===0){if(c.hero===false)g.used[0]++;return}
 if(c.cls==='cler'&&c.domain&&DOM[c.domain].sp===id&&g.used.d<sl.sd){g.used.d++;return}g.used[1]++}
const saveDC=id=>{const C=calc(S.c);return 10+SP[id].lv+C.m[C.slots.k]};
const cureCL=()=>Math.min(5,LV(S.c)+(S.c.domain==='curacion'?1:0));
