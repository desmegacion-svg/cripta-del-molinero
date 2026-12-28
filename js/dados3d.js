/* Dados: modo (Lanzar, 3D, simple o apagado), cola de dados,
   módulo D3 con three.js y cannon.js, minijuego de lanzamiento y tirada de prueba.
   «Lanzar»: el jugador arrastra y suelta los dados; el número sale de la física. */
/* ---------- dados 3D ---------- */
const DK='cripta35-dados';
let DMODE=(()=>{try{const v=localStorage.getItem(DK);if(['mano','3d','simple','off'].includes(v))return v}catch(e){}return matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'mano'})();
let pendingDice=[],spinNow=false;
/* n: caras (4,6,8,10,12,20); k: 'dp' decenas del d%, 'du' unidades del d% */
function qDie(n,v,k){const it={n,v,k:k||String(n)};pendingDice.push(it);if(RNG.on)RNG.pl.push(it)}
const D3=(()=>{
 const LIBS=window.__DICE_LIBS||['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://cdnjs.cloudflare.com/ajax/libs/cannon.js/0.6.2/cannon.min.js'];
 const PHI=(1+Math.sqrt(5))/2,IP=1/PHI,MAXD=8;
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};
 const sg3=[-1,1];
 const RAW={
  4:{V:[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]],r:1.35},
  6:{V:sg3.flatMap(a=>sg3.flatMap(b=>sg3.map(c=>[a,b,c]))),r:1.2},
  8:{V:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],r:1.15},
  10:{V:(()=>{const a=.11,h=a*(1+Math.cos(Math.PI/5))/(1-Math.cos(Math.PI/5)),v=[[0,h,0],[0,-h,0]];for(let i=0;i<5;i++){const t=i*2*Math.PI/5,b=t+Math.PI/5;v.push([Math.cos(t),a,Math.sin(t)],[Math.cos(b),-a,Math.sin(b)])}return v})(),r:1.05},
  12:{V:[...sg3.flatMap(a=>sg3.flatMap(b=>sg3.map(c=>[a,b,c]))),...sg3.flatMap(a=>sg3.flatMap(b=>[[0,a*IP,b*PHI],[a*IP,b*PHI,0],[a*PHI,0,b*IP]]))],r:1.08},
  20:{V:[[-1,PHI,0],[1,PHI,0],[-1,-PHI,0],[1,-PHI,0],[0,-1,PHI],[0,1,PHI],[0,-1,-PHI],[0,1,-PHI],[PHI,0,-1],[PHI,0,1],[-PHI,0,-1],[-PHI,0,1]],r:1.05}};
 function hull(V){const F=[],seen=new Set(),n=V.length;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){let N=crs(sub(V[j],V[i]),sub(V[k],V[i]));const l=Math.hypot(...N);if(l<1e-9)continue;N=N.map(x=>x/l);const d0=dot(N,V[i]);let pos=0,neg=0;const on=[];
   V.forEach((p,q)=>{const s=dot(N,p)-d0;if(s>1e-6)pos++;else if(s<-1e-6)neg++;else on.push(q)});
   if(pos&&neg)continue;if(pos)N=N.map(x=>-x);const key=on.join(',');if(seen.has(key))continue;seen.add(key);
   const c=[0,1,2].map(a=>on.reduce((s,q)=>s+V[q][a],0)/on.length),u0=nrm(sub(V[on[0]],c)),w0=crs(N,u0),ang=q=>{const p=sub(V[q],c);return Math.atan2(dot(p,w0),dot(p,u0))};
   on.sort((a,b)=>ang(a)-ang(b));
   let up=0,best=-1;on.forEach((q,ix)=>{const dd=Math.hypot(...sub(V[q],c));if(dd>best+1e-6){best=dd;up=ix}});
   F.push({v:[...on.slice(up),...on.slice(0,up)],n:N,c})}
  return F}
 const SPEC={};
 function spec(n){if(SPEC[n])return SPEC[n];const T=THREE,R=RAW[n],m=Math.max(...R.V.map(v=>Math.hypot(...v))),V=R.V.map(v=>v.map(x=>x/m*R.r)),F=hull(V);
  const opp=F.map(f=>F.findIndex(g=>dot(f.n,g.n)<-.99));
  const g=new T.BufferGeometry(),pos=[],uv=[];let uv0=null,vi=0;
  F.forEach((f,i)=>{const up=nrm(sub(V[f.v[0]],f.c)),rt=crs(up,f.n),Rm=Math.max(...f.v.map(q=>Math.hypot(...sub(V[q],f.c)))),UV=f.v.map(q=>{const p=sub(V[q],f.c);return[.5+dot(p,rt)/Rm*.48,.5+dot(p,up)/Rm*.48]});
   if(!uv0)uv0=UV;const st=vi;for(let t=1;t<f.v.length-1;t++)for(const ix of[0,t,t+1]){pos.push(...V[f.v[ix]]);uv.push(...UV[ix]);vi++}g.addGroup(st,vi-st,i)});
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const N=n===4?4:F.length,lab=new Array(N);
  if(n===4)for(let i=0;i<4;i++)lab[i]=i+1;else{let k=1;F.forEach((_,i)=>{if(lab[i])return;lab[i]=k;lab[opp[i]]=N+1-k;k++})}
  return SPEC[n]={n,V,F,opp,geo:g,uv0,lab}}
 const MATS={};
 const COL={d20:{bg:'#9e1e2c',ink:'#ece2d2',ln:'rgba(236,226,210,.4)'},bone:{bg:'#ece2d2',ink:'#7a1322',ln:'rgba(122,19,34,.35)'},dark:{bg:'#2a1d22',ink:'#ece2d2',ln:'rgba(236,226,210,.35)'}};
 function paint(uvs,col,draw){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=col.bg;x.fillRect(0,0,256,256);
  const P=uvs.map(([s,t])=>[s*256,(1-t)*256]);x.strokeStyle=col.ln;x.lineWidth=5;x.beginPath();P.forEach(([px,py],i)=>{const q=[128+(px-128)*.86,128+(py-128)*.86];i?x.lineTo(...q):x.moveTo(...q)});x.closePath();x.stroke();
  let inr=999;P.forEach((a,i)=>{const b=P[(i+1)%P.length],ex=b[0]-a[0],ey=b[1]-a[1];inr=Math.min(inr,Math.abs(ex*(a[1]-128)-ey*(a[0]-128))/Math.hypot(ex,ey))});
  x.fillStyle=col.ink;x.textAlign='center';x.textBaseline='middle';draw(x,P,inr);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return new THREE.MeshStandardMaterial({map:t,roughness:.42,metalness:.08,flatShading:true})}
 const txt=(k,l)=>k==='dp'?String((l%10)*10).padStart(2,'0'):k==='du'?String(l%10):String(l);
 function mat(k,l,sp){const key=k+':'+l;if(MATS[key])return MATS[key];
  const col=k==='20'?(l===20?{...COL.d20,bg:'#127a6f'}:l===1?{...COL.d20,bg:'#3a1016'}:COL.d20):k==='dp'?COL.dark:COL.bone;
  return MATS[key]=paint(sp.uv0,col,(x,P,inr)=>{if(k==='4'){String(l).split(',').forEach((t,i)=>{const dx=P[i][0]-128,dy=P[i][1]-128;x.save();x.translate(128+dx*.56,128+dy*.56);x.rotate(Math.atan2(dx,-dy));x.font=`700 ${Math.round(inr*.95)}px Cinzel, Georgia, serif`;x.fillText(t,0,0);x.restore()});return}
   const s=txt(k,l),f=Math.round(Math.min(104,inr*(s.length>1?1.2:1.5)));x.font=`700 ${f}px Cinzel, Georgia, serif`;x.fillText(s,128,134);if(s==='6'||s==='9')x.fillRect(128-f*.2,134+f*.45,f*.4,Math.max(4,f*.07))})}
 let choques=[];/* golpes de la tirada simulada: [fotograma, velocidad], para el sonido */
 let libP=null,ok=false,X=null,raf=0,tm=0,fin=null,meshes=[],lastV=[];
 const load=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)});
 function prep(){if(!libP)libP=LIBS.reduce((p,s)=>p.then(()=>load(s)),Promise.resolve()).then(()=>document.fonts?document.fonts.load('700 90px Cinzel').catch(()=>{}):0).then(()=>{init();ok=true}).catch(e=>{libP=null;throw e});return libP}
 function init(){const T=THREE;
  const cv=document.createElement('canvas');cv.className='dice3d';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
  const rd=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});rd.setClearColor(0,0);rd.setPixelRatio(Math.min(2,window.devicePixelRatio||1));rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,100);cam.position.set(0,24,9);cam.lookAt(0,0,0);cam.updateMatrixWorld();
  sc.add(new T.HemisphereLight(0xfff1e0,0x3a1420,.75));
  const dl=new T.DirectionalLight(0xffffff,.85);dl.position.set(-6,20,8);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);Object.assign(dl.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:60});sc.add(dl);
  const fl=new T.Mesh(new T.PlaneGeometry(120,120),new T.ShadowMaterial({opacity:.4}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);
  X={T,cv,rd,sc,cam};addEventListener('resize',size)}
 function size(){if(!X)return;const w=innerWidth,h=innerHeight;X.rd.setSize(w,h,false);X.cam.aspect=w/h;X.cam.updateProjectionMatrix();if(meshes.length)X.rd.render(X.sc,X.cam)}
 function gp(nx,ny,h=0){const T=X.T,c=X.cam,v=new T.Vector3(nx,ny,.5).unproject(c).sub(c.position).normalize();return c.position.clone().add(v.multiplyScalar((h-c.position.y)/v.y))}
 /* mundo físico: suelo y cuatro paredes en el borde de la pantalla */
 function world(){const C=CANNON,w=new C.World();w.gravity.set(0,-50,0);w.broadphase=new C.NaiveBroadphase();w.solver.iterations=14;w.allowSleep=true;
  const xh=Math.max(2.4,gp(.88,-.82).x),zn=gp(0,-.82).z,zf=gp(0,.75).z;
  const mD=new C.Material(),mF=new C.Material();w.addContactMaterial(new C.ContactMaterial(mD,mF,{friction:.3,restitution:.42}));w.addContactMaterial(new C.ContactMaterial(mD,mD,{friction:.2,restitution:.3}));
  const wall=(n,p)=>{const b=new C.Body({mass:0,material:mF});b.addShape(new C.Plane());b.quaternion.setFromVectors(new C.Vec3(0,0,1),new C.Vec3(...n));b.position.set(...p);w.addBody(b)};
  wall([0,1,0],[0,0,0]);wall([1,0,0],[-xh,0,0]);wall([-1,0,0],[xh,0,0]);wall([0,0,1],[0,0,zf]);wall([0,0,-1],[0,0,zn]);
  const body=n=>{const sp=spec(n),b=new C.Body({mass:1,material:mD,shape:new C.ConvexPolyhedron(sp.V.map(v=>new C.Vec3(...v)),sp.F.map(f=>f.v))});
   b.sleepSpeedLimit=.12;b.sleepTimeLimit=.25;b.linearDamping=.25;b.angularDamping=.2;return b};
  return{w,xh,zn,zf,body}}
 function sim(list){const C=CANNON,{w,xh,zn,body}=world();
  const s=Math.random()<.5?-1:1,r=n=>(Math.random()*2-1)*n;
  const B=list.map((it,i)=>{const b=body(it.n);
   b.position.set(s*(xh-1.2-Math.floor(i/3)*1.2),2.5+i*1.5,zn-1.2-(i%3)*1.4);
   b.velocity.set(-s*(5+Math.random()*5),-2,-(5+Math.random()*5));
   b.angularVelocity.set(r(22),r(22),r(22));b.quaternion.setFromEuler(Math.random()*6.3,Math.random()*6.3,Math.random()*6.3);w.addBody(b);return b});
  const fr=[];choques=[];
  B.forEach(b=>b.addEventListener('collide',e=>choques.push([fr.length,e.contact.getImpactVelocityAlongNormal()])));
  for(let i=0;i<420;i++){w.step(1/60);fr.push(B.map(b=>[b.position.x,b.position.y,b.position.z,b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w]));if(i>30&&B.every(b=>b.sleepState===C.Body.SLEEPING))break}
  return fr}
 /* índice de la cara (o del vértice del d4) que mira hacia arriba, y cuánto: 1 = plano */
 function readY(sp,q){const T=X.T,Q=new T.Quaternion(q[3],q[4],q[5],q[6]);let bi=0,by=-9;
  (sp.n===4?sp.V:sp.F.map(f=>f.n)).forEach((v,i)=>{const y=new T.Vector3(...v).normalize().applyQuaternion(Q).y;if(y>by){by=y;bi=i}});return[bi,by]}
 const read=(sp,q)=>readY(sp,q)[0];
 function relabel(sp,lab,top,want){const g=lab.indexOf(want);if(g===top||g<0)return;const sw=(a,b)=>{const t=lab[a];lab[a]=lab[b];lab[b]=t};sw(top,g);if(sp.n!==4&&g!==sp.opp[top])sw(sp.opp[top],sp.opp[g])}
 const want=it=>it.k==='dp'?(it.v===0?10:it.v/10):it.k==='du'?(it.v===0?10:it.v):it.v;
 function build(it,lab){const sp=spec(it.n),g=sp.geo.clone();let ms;
  if(it.n===4){ms=sp.F.map(f=>mat('4',f.v.map(q=>lab[q]).join(','),sp));g.groups.forEach((gr,i)=>gr.materialIndex=i)}
  else{ms=lab.map((_,i)=>mat(it.k,i+1,sp));g.groups.forEach((gr,i)=>gr.materialIndex=lab[i]-1)}
  const m=new X.T.Mesh(g,ms);m.castShadow=true;X.sc.add(m);return m}
 function clear(){meshes.forEach(m=>{X.sc.remove(m);m.geometry.dispose()});meshes=[]}
 function stop(){cancelAnimationFrame(raf);clearTimeout(tm);document.body.classList.remove('rolling')}
 function roll(list){if(!ok||!list.length)return false;stop();clear();size();list=list.slice(0,MAXD);
  const fr=sim(list),end=fr[fr.length-1];
  lastV=list.map((it,i)=>{const sp=spec(it.n),lab=sp.lab.slice(),top=read(sp,end[i]);relabel(sp,lab,top,want(it));meshes.push(build(it,lab));return lab[top]});
  const {cv,rd,sc,cam}=X,show=ix=>{fr[ix].forEach((f,i)=>{meshes[i].position.set(f[0],f[1],f[2]);meshes[i].quaternion.set(f[3],f[4],f[5],f[6])});rd.render(sc,cam)};
  show(0);cv.classList.add('on');document.body.classList.add('rolling');
  const t0=performance.now();
  const land=()=>{cancelAnimationFrame(raf);show(fr.length-1);document.body.classList.remove('rolling');fin=null;tm=setTimeout(()=>{cv.classList.remove('on');tm=setTimeout(clear,400)},1050)};
  fin=land;
  const step=t=>{const i=Math.max(0,Math.floor((t-t0)/1000*75));while(choques.length&&choques[0][0]<=i)SND.dado(choques.shift()[1]);if(i>=fr.length-1){land();return}show(i);raf=requestAnimationFrame(step)};
  raf=requestAnimationFrame(step);return true}
 function skip(){if(fin)fin()}
 /* Minijuego: los dados flotan en la mano; el jugador los arrastra y los suelta
    con impulso. La física decide el número. Devuelve una promesa con los valores
    (etiquetas 1..n; en el d% la decena «00» es 10 y la unidad «0» es 10). */
 function throwLive(list,title,sub){if(!ok)return Promise.resolve(null);stop();clear();size();list=list.slice(0,MAXD);
  const C=CANNON,T=X.T,{cv,rd,sc,cam}=X,W=world(),r=n=>(Math.random()*2-1)*n,H=2.6;
  const lim=p=>{p.x=Math.max(-W.xh+1,Math.min(W.xh-1,p.x));p.z=Math.max(W.zf+1,Math.min(W.zn-1.2,p.z));return p};
  const home=lim(gp(0,-.38,H)),off=i=>{const c=Math.min(list.length,4),row=Math.floor(i/4),col=i%4,cn=row?list.length-4:c;return[(col-(cn-1)/2)*1.45,0,row*1.4]};
  meshes=list.map(it=>build(it,spec(it.n).lab.slice()));
  const spin=meshes.map(()=>new T.Vector3(r(1),r(1),r(1)).normalize()),tgt=home.clone(),cur=home.clone(),hist=[];
  meshes.forEach(m=>m.quaternion.setFromEuler(new T.Euler(Math.random()*6.3,Math.random()*6.3,Math.random()*6.3)));
  const ui=document.createElement('div');ui.className='throwui';
  ui.innerHTML=`<div class="tbox" role="dialog" aria-label="Lanzar los dados"><b></b><span class="tsub"></span><span class="thint">Arrastra los dados y suéltalos con impulso</span><button type="button">Tirar por mí</button></div>`;
  ui.querySelector('b').textContent=title;ui.querySelector('.tsub').textContent=sub||'';if(!sub)ui.querySelector('.tsub').remove();
  document.body.appendChild(ui);cv.classList.add('on');document.body.classList.add('throwing');
  const btn=ui.querySelector('button'),hint=ui.querySelector('.thint');btn.focus({preventScroll:true});
  let ph='wait',B=[],t0=performance.now(),last=t0,acc=0,fly=0,nudge=0,calm=0,done=null;
  const ptr=ev=>{const R=cv.getBoundingClientRect();return lim(gp((ev.clientX-R.left)/R.width*2-1,-(ev.clientY-R.top)/R.height*2+1,H))};
  const release=(vx,vz)=>{if(ph!=='wait'&&ph!=='hold')return;ph='fly';fly=0;hint.textContent='¡Rodando!';btn.disabled=true;ui.classList.add('go');
   let s=Math.hypot(vx,vz);if(s<.5){vx=r(2);vz=-8;s=Math.hypot(vx,vz)}
   const k=Math.max(9,Math.min(42,s))/s;vx*=k;vz*=k;s=Math.hypot(vx,vz);
   B=meshes.map((m,i)=>{const b=W.body(list[i].n);b.position.set(m.position.x,m.position.y,m.position.z);b.quaternion.set(m.quaternion.x,m.quaternion.y,m.quaternion.z,m.quaternion.w);
    b.velocity.set(vx*(.9+Math.random()*.2)+r(1.5),3+s*.12,vz*(.9+Math.random()*.2)+r(1.5));
    const a=spin[i].clone().multiplyScalar(10+s*.45);b.angularVelocity.set(a.x+r(6),a.y+r(6),a.z+r(6));W.w.addBody(b);b.addEventListener('collide',e=>SND.dado(e.contact.getImpactVelocityAlongNormal()));return b})};
  const auto=()=>release(r(7),-(18+Math.random()*14));
  const down=ev=>{if(ph!=='wait'||ev.target===btn)return;ev.preventDefault();ph='hold';ui.setPointerCapture?.(ev.pointerId);tgt.copy(ptr(ev));hist.length=0;hist.push([performance.now(),tgt.x,tgt.z]);ui.classList.add('hold');hint.textContent='Suelta para lanzar'};
  const move=ev=>{if(ph!=='hold')return;tgt.copy(ptr(ev));const n=performance.now();hist.push([n,tgt.x,tgt.z]);while(hist.length>2&&n-hist[0][0]>110)hist.shift()};
  const up=ev=>{if(ph!=='hold')return;move(ev);const a=hist[0],b=hist[hist.length-1],dt=Math.max(.016,(b[0]-a[0])/1000);ui.classList.remove('hold');release((b[1]-a[1])/dt,(b[2]-a[2])/dt)};
  const key=ev=>{if(ph==='wait'&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();auto()}};
  ui.addEventListener('pointerdown',down);ui.addEventListener('pointermove',move);ui.addEventListener('pointerup',up);ui.addEventListener('pointercancel',up);
  btn.addEventListener('click',auto);ui.addEventListener('keydown',key);
  const vals=()=>B.map((b,i)=>{const sp=spec(list[i].n),q=[0,0,0,b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w],[ix,y]=readY(sp,q);return{v:sp.lab[ix],y,b}});
  const tick=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;
   if(ph==='wait'||ph==='hold'){if(ph==='wait')tgt.copy(home);cur.lerp(tgt,ph==='hold'?.45:.2);
    meshes.forEach((m,i)=>{const o=off(i),bob=Math.sin(t/260+i*1.7)*.18;m.position.set(cur.x+o[0],H+bob+(i%2)*.15,cur.z+o[2]);
     m.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(spin[i],dt*(ph==='hold'?9:2.2)));if(ph==='hold'&&Math.random()<.04)spin[i].set(r(1),r(1),r(1)).normalize()})}
   else if(ph==='fly'){acc+=dt;fly+=dt;while(acc>=1/60){W.w.step(1/60);acc-=1/60}
    B.forEach((b,i)=>{meshes[i].position.set(b.position.x,b.position.y,b.position.z);meshes[i].quaternion.set(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w)});
    const still=B.every(b=>b.sleepState===C.Body.SLEEPING||(b.velocity.length()<.08&&b.angularVelocity.length()<.15));calm=still?calm+dt:0;
    if(fly>.6&&(calm>.3||fly>7)){const R=vals(),bad=R.filter(x=>x.y<.97);
     if(bad.length&&nudge<3){nudge++;calm=0;fly=.4;hint.textContent='Un dado quedó montado: se asienta';bad.forEach(x=>{x.b.wakeUp();x.b.velocity.set(r(2),5,r(2));x.b.angularVelocity.set(r(9),r(9),r(9))})}
     else{ph='rest';done=R.map(x=>x.v);const lbl=done.map((v,i)=>{const k=list[i].k;return k==='dp'?String((v%10)*10).padStart(2,'0'):k==='du'?String(v%10):String(v)});
      hint.textContent='Sale '+lbl.join(' · ');ui.classList.add('rest');
      tm=setTimeout(()=>{ui.remove();cv.classList.remove('on');document.body.classList.remove('throwing');tm=setTimeout(clear,400);res(done)},1100)}}}
   rd.render(sc,cam);if(ph!=='rest')raf=requestAnimationFrame(tick)};
  let res;return new Promise(f=>{res=f;raf=requestAnimationFrame(tick)})}
 return{prep,roll,skip,throwLive,ready:()=>ok,shown:()=>lastV.slice()}
})();
const d3fail=()=>{if(DMODE!=='3d'&&DMODE!=='mano')return;DMODE='simple';toast('No se pudieron cargar los dados 3D: uso el modo simple.');render()};
const rolling=()=>document.body.classList.contains('rolling');
for(const t of['click','keydown'])addEventListener(t,ev=>{if(!rolling())return;if(t==='keydown'&&!['Enter',' ','Escape'].includes(ev.key))return;ev.preventDefault();ev.stopPropagation();D3.skip()},true);
function testRoll(){const L=[];for(const n of[4,6,8,10,12]){const v=d(n);L.push(`d${n} ${v}`);qDie(n,v)}
 /* d%: decenas y unidades con dos d10 (00 y 0 = 100); el d20 va el último para lanzarlo con los demás */
 const t=d(10)%10*10,u=d(10)%10,p=t+u||100;qDie(10,t,'dp');qDie(10,u,'du');
 const v20=d(20);L.push(`d20 ${v20}`,`d% ${p}`);setDie(v20,'Prueba: '+L.join(' · '))}
