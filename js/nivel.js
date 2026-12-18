/* Subida de nivel (de 1 a 2). */
const canLevel=()=>{const g=S.g;return g&&!g.cmb&&!g.over&&!S.lu&&LV(S.c)<2&&g.xp>=XPN[LV(S.c)+1]};
function startLevel(){const o=JSON.parse(JSON.stringify(S.c)),c=JSON.parse(JSON.stringify(S.c));c.lvl=LV(o)+1;c.hpL=[...(o.hpL||[])];S.lu={o,c,r:null};render(true)}
const lvHas=(L,k)=>L.o.spells.includes(k);
function lvNeed(L,lv){const c=L.c,sl=calc(c).slots;if(!sl)return 0;return Math.min(lv?sl.n1:sl.n0,spellPool(c,lv).length)}
function lvErr(){const L=S.lu,c=L.c,C=calc(c);
 if(L.r==null)return'Tira tu dado de golpe.';
 if(C.spent>C.sp)return'Has gastado más puntos de habilidad de los que tienes.';
 if(c.cls==='guer'&&c.feats.length<=L.o.feats.length)return'Elige tu dote adicional de guerrero.';
 for(const lv of [0,1]){const n=lvNeed(L,lv),have=c.spells.filter(s=>SP[s].lv===lv).length;if(have<n)return`Elige ${n-have} conjuro${n-have>1?'s':''} más de nivel ${lv}.`}
 return''}
function rLevel(){const L=S.lu,c=L.c,o=L.o,K=CL[c.cls],g=S.g,C=calc(c,g),O=calc(o,g),n=LV(c),hero=c.hero!==false,avg=K.dg/2+1,cm=md(C.base.con);
 const row=(a,b,x,cls)=>`<tr><td>${a}</td><td>${b}</td><td${cls?` class="${cls}"`:''}>${x}</td></tr>`;
 let h=`<section class="scene"><h2>Subida a nivel ${n}</h2><p>${esc(c.name)} ha reunido ${g.xp} PX. Según el SRD 3.5, al llegar a 1000 PX un personaje sube a nivel ${n}. Revisa lo que ganas y elige lo que falte.</p>
 <h3>Puntos de golpe</h3>`;
 if(L.r==null)h+=`<p>Ganas un dado de golpe de ${K.n.toLowerCase()} (d${K.dg}) más tu modificador de Constitución (${sg(cm)}), mínimo 1.${hero?` En modo heroico, si sacas menos de ${avg}, cuenta como ${avg}.`:''}</p><div class="choices"><button class="choice" data-a="lroll"><span>Tirar el dado de golpe (d${K.dg})</span><span class="ck">d${K.dg}</span></button></div>`;
 else{const eff=c.hpL[c.hpL.length-1];h+=`<div class="result ok"><small>Dado de golpe: d${K.dg} (${L.r})${eff!==L.r?` → ${eff} por el modo heroico`:''} ${sg(cm)} Constitución</small><p>Ganas <b>${C.hpMax-O.hpMax} PG</b>: tu máximo pasa de ${O.hpMax} a ${C.hpMax}.</p></div>`}
 h+=`<h3>Lo que mejora</h3><table class="lvt"><tr><th></th><th>Nivel ${n-1}</th><th>Nivel ${n}</th></tr>
 ${row('PG máximos',O.hpMax,L.r==null?'?':C.hpMax,'lvh')}${row('Ataque base',sg(O.bab),sg(C.bab))}${row('Ataque con '+esc(C.mw.n),sg(O.ma),sg(C.ma))}${C.rw?row('Ataque con '+esc(C.rw.n),sg(O.ra),sg(C.ra)):''}
 ${row('Fortaleza',sg(O.fo),sg(C.fo))}${row('Reflejos',sg(O.re),sg(C.re))}${row('Voluntad',sg(O.vo),sg(C.vo))}${C.ff!==O.ff?row('CA desprevenido',O.ff,C.ff):''}</table>
 <p><b>Rasgos nuevos:</b></p><ul>${RS2[c.cls].map(x=>`<li>${x}</li>`).join('')}${c.cls==='pala'&&C.m.car<1?'<li>Tu Carisma no da bonificador, así que la imposición de manos no cura nada todavía.</li>':''}</ul>`;
 const left=C.sp-C.spent,per=skPer(c),mx=n+3;
 h+=`<h3>Habilidades</h3><p>Ganas ${per} punto${per>1?'s':''} (puntos de clase + Inteligencia${c.race==='humano'?', +1 por ser humano':''}). Máximo ${mx} rangos en las de clase y ${mx/2} en las demás. Lo que pusiste a nivel ${n-1} no se puede quitar.</p>
 <p class="pts">Puntos restantes: <span>${left}</span></p>
 ${[...SK].sort((x,y)=>(C.sk[y[0]].cs?1:0)-(C.sk[x[0]].cs?1:0)).map(([id,nm,a,tr])=>{const s=C.sk[id],cost=s.cs?1:2,p0=o.ranks[id]||0;return`<div class="sk"><div class="nm">${nm}<small>${ABN[a]}${s.cs?' · de clase':''}${tr?' · solo entrenada':''}</small></div><div class="ctl"><button class="mini" data-a="lsk-" data-v="${id}" ${s.p<=p0?'disabled':''} aria-label="Quitar punto a ${nm}">−</button><b>${s.rk}</b><button class="mini" data-a="lsk+" data-v="${id}" ${s.p+cost>mx||left<cost?'disabled':''} aria-label="Añadir punto a ${nm}">+</button></div><div class="tot">${s.ok?sg(s.tot):'—'}</div></div>`}).join('')}`;
 if(c.cls==='guer'){const nw=c.feats.filter(f=>!o.feats.includes(f));h+=`<h3>Dote adicional de guerrero</h3><p>Elige una dote de combate.</p><div class="pick">${Object.entries(FT).filter(([k,f])=>f.c&&!o.feats.includes(k)).map(([k,f])=>{const ok=!f.req||f.req(C),on=nw.includes(k);return`<button class="opt" data-a="lfeat" data-v="${k}" aria-pressed="${on}" ${!ok&&!on?'disabled':''}><b>${f.n}</b><small>${f.rq?'Requiere '+f.rq:'Combate'}</small><span>${f.t}</span></button>`}).join('')}</div>`}
 const sl=C.slots;if(sl){let sp='';for(const lv of [0,1]){const need=lvNeed(L,lv),have=c.spells.filter(s=>SP[s].lv===lv).length;if(!need||have>=need&&!c.spells.some(s=>SP[s].lv===lv&&!lvHas(L,s)))continue;
   sp+=`<p class="pts">Nivel ${lv}: <span>${have}</span> / ${need}</p><div class="pick">${spellPool(c,lv).map(k=>{const on=c.spells.includes(k),old=lvHas(L,k);return`<button class="opt" data-a="lspell" data-v="${k}" aria-pressed="${on}" ${old||(!on&&have>=need)?'disabled':''}><b>${SP[k].n}</b><small>${old?'Ya lo conocías':'Nuevo'}</small><span>${SP[k].t}</span></button>`}).join('')}</div>`}
  h+=`<h3>Conjuros</h3><p>Al día: ${hero?'nivel 0 a voluntad (modo heroico)':sl.s0+' de nivel 0'}${sl.s1?`, ${sl.s1} de nivel 1`:''}${sl.sd?' + 1 de dominio':''}.${c.cls==='bard'&&!sl.s1?' Con tu Carisma aún no tienes espacios de nivel 1: los conjuros que aprendas te servirán cuando los tengas.':''}</p>${sp||'<p>No tienes conjuros nuevos que elegir.</p>'}`}
 const err=lvErr();
 h+=`<div class="choices"><button class="choice" data-a="lok" ${err?'disabled':''}><span>Confirmar la subida a nivel ${n}</span><span class="ck">${esc(err)||'Listo'}</span></button><button class="choice" data-a="lcancel"><span>Ahora no</span><span class="ck">Puedes subir más tarde</span></button></div></section>`;
 return h}
function finishLevel(){const L=S.lu,g=S.g,O=calc(L.o,g),C=calc(L.c,g);const ou=dailyUses(L.o,O.m),nu=dailyUses(L.c,C.m);
 S.c=L.c;S.lu=null;g.hp+=C.hpMax-O.hpMax;for(const k in nu)g.uses[k]=Math.max(0,(g.uses[k]||0)+nu[k]-(ou[k]||0));
 glog(`¡Subes a nivel ${LV(S.c)}! PG máximos ${O.hpMax} → ${C.hpMax}, ataque base ${sg(O.bab)} → ${sg(C.bab)}.`);toast(`¡Nivel ${LV(S.c)}!`)}
