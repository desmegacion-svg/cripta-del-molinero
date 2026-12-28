/* Subida de nivel, de uno en uno, hasta LVMAX. Si los PX alcanzan para dos niveles, al
   terminar una subida el botón vuelve a aparecer para la siguiente. */
const canLevel=()=>{const g=S.g;return g&&!g.cmb&&!g.over&&!S.lu&&LV(S.c)<LVMAX&&g.xp>=XPN[LV(S.c)+1]};
function startLevel(){const o=JSON.parse(JSON.stringify(S.c)),c=JSON.parse(JSON.stringify(S.c));c.lvl=LV(o)+1;c.hpL=[...(o.hpL||[])];S.lu={o,c,r:null};render(true)}
const lvHas=(L,k)=>L.o.spells.includes(k);
/* «Te faltan 400 PX para el nivel 2.», «El nivel 4 llega a los 6000 PX.», etc. */
function lvNext(xp,c){const L=LV(c),nx=XPN[L+1];if(L>=LVMAX)return'Es el nivel máximo del juego por ahora.';
 if(xp>=nx)return`Tienes experiencia suficiente para subir a <b>nivel ${L+1}</b>.`;return L<2?`Te faltan ${nx-xp} PX para el nivel ${L+1}.`:`El nivel ${L+1} llega a los ${nx} PX.`}
function lvNeed(L,lv){const c=L.c,sl=calc(c).slots;if(!sl)return 0;return Math.min(sl['n'+lv]||0,spellPool(c,lv).length)}
/* Dotes nuevas de este nivel: generales (gen) y adicionales de guerrero, que deben ser de combate (bon). */
const lvFeats=L=>{const n=LV(L.c),gen=genAt(n)-genAt(n-1),bon=bonAt(L.c.cls,n)-bonAt(L.c.cls,n-1);return{gen,bon,all:gen+bon}};
const lvNew=L=>L.c.feats.filter(f=>!L.o.feats.includes(f));
const lvInc=L=>incAt(LV(L.c))>incAt(LV(L.o));
function lvErr(){const L=S.lu,c=L.c,C=calc(c);if(L.pk)return'';
 if(!L.solo){
 if(L.r==null)return'Tira tu dado de golpe.';
 if(C.spent>C.sp)return'Has gastado más puntos de habilidad de los que tienes.';
 if(lvInc(L)&&!(c.inc||[])[incAt(LV(c))-1])return'Elige la característica que sube.';
 {const F=lvFeats(L),nw=lvNew(L);if(nw.length<F.all)return F.gen?'Elige tu dote nueva.':'Elige tu dote adicional de guerrero.';
  if(nw.filter(f=>FT[f].c).length<F.bon)return'La dote adicional de guerrero tiene que ser de combate.';
  if(nw.some(f=>FT[f].req&&!FT[f].req(C)))return'Una dote nueva no cumple sus requisitos.'}
 if(c.cls==='expl'&&LV(c)===5&&(!c.fav2||!c.favX))return'Elige tu segundo enemigo predilecto y contra cuál sube el bonificador.'}
 for(const lv of slotLvs(C.slots)){const n=lvNeed(L,lv),have=c.spells.filter(s=>spLv(s,c.cls)===lv).length;if(have<n)return`Elige ${n-have} conjuro${n-have>1?'s':''} más de nivel ${lv}.`}
 return''}
/* Botones para elegir conjuros, por nivel de conjuro. */
function lvSpells(L){const c=L.c,cls=c.cls;let sp='';for(const lv of slotLvs(calc(c).slots)){const need=lvNeed(L,lv),have=c.spells.filter(s=>spLv(s,cls)===lv).length;if(!need||have>=need&&!c.spells.some(s=>spLv(s,cls)===lv&&!lvHas(L,s)))continue;
  sp+=`<p class="pts">Nivel ${lv}: <span>${have}</span> / ${need}</p><div class="pick">${spellPool(c,lv).map(k=>{const on=c.spells.includes(k),old=lvHas(L,k);return`<button class="opt" data-a="lspell" data-v="${k}" aria-pressed="${on}" ${old||(!on&&have>=need)?'disabled':''}><b>${SP[k].n}</b><small>${old?'Ya lo conocías':'Nuevo'}</small><span>${SP[k].t}</span></button>`}).join('')}</div>`}
 return sp}
function rLevel(){if(S.lu.pk)return rPickScr();if(S.lu.solo)return rSpells();const L=S.lu,c=L.c,o=L.o,K=CL[c.cls],g=S.g,C=calc(c,g),O=calc(o,g),n=LV(c),hero=c.hero!==false,avg=K.dg/2+1,cm=md(C.base.con);
 const row=(a,b,x,cls)=>`<tr><td>${a}</td><td>${b}</td><td${cls?` class="${cls}"`:''}>${x}</td></tr>`;
 let h=`<section class="scene"><h2>Subida a nivel ${n}</h2><p>${esc(c.name)} ha reunido ${g.xp} PX. Según el SRD 3.5, al llegar a ${XPN[n]} PX un personaje sube a nivel ${n}. Revisa lo que ganas y elige lo que falte.</p>
 <h3>Puntos de golpe</h3>`;
 if(L.r==null)h+=`<p>Ganas un dado de golpe de ${K.n.toLowerCase()} (d${K.dg}) más tu modificador de Constitución (${sg(cm)}), mínimo 1.${hero?` En modo heroico, si sacas menos de ${avg}, cuenta como ${avg}.`:''}</p><div class="choices"><button class="choice" data-a="lroll"><span>Tirar el dado de golpe (d${K.dg})</span><span class="ck">d${K.dg}</span></button></div>`;
 else{const eff=c.hpL[c.hpL.length-1];h+=`<div class="result ok"><small>Dado de golpe: d${K.dg} (${L.r})${eff!==L.r?` → ${eff} por el modo heroico`:''} ${sg(cm)} Constitución</small><p>Ganas <b>${C.hpMax-O.hpMax} PG</b>: tu máximo pasa de ${O.hpMax} a ${C.hpMax}.${cm>md(O.base.con)?` Incluye ${(cm-md(O.base.con))*n} por subir la Constitución (1 por nivel, también los anteriores).`:''}</p></div>`}
 if(lvInc(L)){const i=incAt(n)-1,ch=(c.inc||[])[i];h+=`<h3>Característica</h3><p>A nivel ${n} sube en 1 la característica que elijas. Si es la Constitución, ganas 1 PG más por cada nivel cuando el modificador sube; si es la Inteligencia, más puntos de habilidad desde este nivel.</p>
 <div class="pick">${AB.map(([k,nm])=>{const a=O.base[k],up=md(a+1)>md(a);return`<button class="opt" data-a="linc" data-v="${k}" aria-pressed="${ch===k}"><b>${nm}</b><small>${a} → ${a+1}${up?` · modificador ${sg(md(a+1))}`:''}</small></button>`}).join('')}</div>`}
 h+=`<h3>Lo que mejora</h3><table class="lvt"><tr><th></th><th>Nivel ${n-1}</th><th>Nivel ${n}</th></tr>
 ${row('PG máximos',O.hpMax,L.r==null?'?':C.hpMax,'lvh')}${row('Ataque base',sg(O.bab),sg(C.bab))}${row('Ataque con '+esc(C.mw.n),sg(O.ma),sg(C.ma))}${C.rw?row('Ataque con '+esc(C.rw.n),sg(O.ra),sg(C.ra)):''}
 ${row('Fortaleza',sg(O.fo),sg(C.fo))}${row('Reflejos',sg(O.re),sg(C.re))}${row('Voluntad',sg(O.vo),sg(C.vo))}${C.ff!==O.ff?row('CA desprevenido',O.ff,C.ff):''}${lvRows(L,C,O,row)}</table>
 <p><b>Rasgos nuevos:</b></p><ul>${rsNew(c,n).map(x=>`<li>${x}</li>`).join('')||'<li>Ningún rasgo de clase nuevo en este nivel.</li>'}${c.cls==='pala'&&C.m.car<1?'<li>Tu Carisma no da bonificador, así que la imposición de manos no cura nada todavía.</li>':''}</ul>`;
 const left=C.sp-C.spent,per=skPer(c),mx=n+3;
 h+=`<h3>Habilidades</h3><p>Ganas ${per} punto${per>1?'s':''} (puntos de clase + Inteligencia${c.race==='humano'?', +1 por ser humano':''}). Máximo ${mx} rangos en las de clase y ${String(mx/2).replace('.',',')} en las demás. Lo que pusiste a nivel ${n-1} no se puede quitar.</p>
 <p class="pts">Puntos restantes: <span>${left}</span></p>
 ${[...SK].sort((x,y)=>(C.sk[y[0]].cs?1:0)-(C.sk[x[0]].cs?1:0)).map(([id,nm,a,tr])=>{const s=C.sk[id],cost=s.cs?1:2,p0=o.ranks[id]||0;return`<div class="sk"><div class="nm">${nm}<small>${ABN[a]}${s.cs?' · de clase':''}${tr?' · solo entrenada':''}</small></div><div class="ctl"><button class="mini" data-a="lsk-" data-v="${id}" ${s.p<=p0?'disabled':''} aria-label="Quitar punto a ${nm}">−</button><b>${s.rk}</b><button class="mini" data-a="lsk+" data-v="${id}" ${s.p+cost>mx||left<cost?'disabled':''} aria-label="Añadir punto a ${nm}">+</button></div><div class="tot">${s.ok?sg(s.tot):'—'}</div></div>`}).join('')}`;
 {const F=lvFeats(L);if(F.all){const nw=lvNew(L),onlyC=!F.gen;
  h+=onlyC?`<h3>Dote adicional de guerrero</h3><p>Elige una dote de combate.</p>`:`<h3>Dote nueva</h3><p>A nivel ${n} ganas una dote: puedes elegir cualquiera cuyos requisitos cumplas.</p>`;
  h+=`<div class="pick">${Object.entries(FT).filter(([k,f])=>(f.c||!onlyC)&&!o.feats.includes(k)).map(([k,f])=>{const ok=!f.req||f.req(C),on=nw.includes(k);return`<button class="opt" data-a="lfeat" data-v="${k}" aria-pressed="${on}" ${!ok&&!on?'disabled':''}><b>${f.n}</b><small>${f.rq?'Requiere '+f.rq:f.c?'Combate':'General'}</small><span>${f.t}</span></button>`}).join('')}</div>`}}
 if(c.cls==='expl'&&n===5){const nm=k=>FAV.find(f=>f[0]===k)[1];
  h+=`<h3>Segundo enemigo predilecto</h3><p>Elige otro tipo de criatura. Además, el bonificador contra uno de tus enemigos predilectos (el nuevo o ${esc(nm(c.fav))}) sube de +2 a +4.</p><div class="pick">${FAV.filter(([k])=>k!==c.fav).map(([k,nmk])=>`<button class="opt" data-a="lfav2" data-v="${k}" aria-pressed="${c.fav2===k}"><b>${nmk}</b><span>+2 al daño contra ellos.</span></button>`).join('')}</div>`;
  if(c.fav2)h+=`<p>¿Contra cuál sube a +4?</p><div class="pick">${[c.fav,c.fav2].map(k=>`<button class="opt" data-a="lfavx" data-v="${k}" aria-pressed="${c.favX===k}"><b>${esc(nm(k))}</b><span>+4 al daño contra ellos.</span></button>`).join('')}</div>`}
 h+=rPicks(c,lvPicks(c));
 const sl=C.slots;if(sl){const sp=lvSpells(L);
  const al=slotParts(c,sl,null,'nivel 0 a voluntad (modo heroico)');
  h+=`<h3>Conjuros</h3><p>Al día: ${al.join(', ')||'ninguno'}${sl.sd?` + ${sl.sd} de dominio`:''}.${c.cls==='bard'&&!sl.s1?' Con tu Carisma aún no tienes espacios de nivel 1: los conjuros que aprendas te servirán cuando los tengas.':''}${['pala','expl'].includes(c.cls)&&!sl.s1?` Con tu ${ABN[sl.k]} aún no tienes espacios de nivel 1: necesitas ${ABN[sl.k]} 12 o más.`:''}</p>${sl.s2!=null?`<p>${HIGHSP}. En combate, cuando no te quedan espacios del nivel del conjuro, se gasta el siguiente que tengas.</p>`:''}${autoTxt(c)}${sp||'<p>No tienes conjuros nuevos que elegir.</p>'}`}
 const err=lvErr();
 h+=`<div class="choices"><button class="choice" data-a="lok" ${err?'disabled':''}><span>Confirmar la subida a nivel ${n}</span><span class="ck">${esc(err)||'Listo'}</span></button><button class="choice" data-a="lcancel"><span>Ahora no</span><span class="ck">Puedes subir más tarde</span></button></div></section>`;
 return h}
function finishLevel(){if(S.lu.pk){endPicks();return}if(S.lu.solo){S.c=S.lu.c;S.lu=null;glog('Eliges conjuros nuevos.');toast('Conjuros listos');return}
 const L=S.lu,g=S.g,O=calc(L.o,g),C=calc(L.c,g);const ou=dailyUses(L.o,O.m),nu=dailyUses(L.c,C.m);
 S.c=L.c;S.lu=null;g.hp+=C.hpMax-O.hpMax;lvPets(L.o,L.c);for(const k in nu)g.uses[k]=Math.max(0,(g.uses[k]||0)+nu[k]-(ou[k]||0));
 glog(`¡Subes a nivel ${LV(S.c)}! PG máximos ${O.hpMax} → ${C.hpMax}, ataque base ${sg(O.bab)} → ${sg(C.bab)}.`);toast(`¡Nivel ${LV(S.c)}!`)}
/* Filas extra de la tabla de la subida: solo lo que cambia en este nivel. */
function lvRows(L,C,O,row){const c=L.c,o=L.o,n=LV(c),r=[],u=dailyUses(c,C.m),uo=dailyUses(o,O.m);
 if(C.ac!==O.ac)r.push(row('Clase de armadura',O.ac,C.ac));
 if(C.mw.die!==O.mw.die)r.push(row(esc(C.mw.n)+' (daño)',O.mw.die,C.mw.die));
 if(c.cls==='pica'&&sneakD(c)!==sneakD(o))r.push(row('Ataque furtivo',sneakD(o)+'d6',sneakD(c)+'d6'));
 if(c.cls==='monk'&&flurryPen(c)!==flurryPen(o))r.push(row('Ráfaga de golpes',flurryPen(o),flurryPen(c)));
 if(c.cls==='drui'&&compSt(c).hp!==compSt(o).hp){const a=compSt(o),b=compSt(c);r.push(row(cap(b.n)+' (PG · ataque · CA)',`${a.hp} · ${sg(a.atk)} · ${a.ac}`,`${b.hp} · ${sg(b.atk)} · ${b.ac}`))}
 const UN={rage:'Furia (al día)',smite:'Castigar el mal (al día)',turn:'Expulsar muertos vivientes (al día)',music:'Música de bardo (al día)',stun:'Golpe aturdidor (al día)',loh:'Imposición de manos (PG al día)'};
 for(const k in UN)if(u[k]!==uo[k])r.push(row(UN[k],uo[k],u[k]));
 const sl=C.slots,so=O.slots;if(sl)for(const l of [1,2,3]){const a=so?so['s'+l]||0:0,b=sl['s'+l]||0;if(a!==b)r.push(row(`Conjuros de nivel ${l} (al día)`,a,b))}
 return r.join('')}
