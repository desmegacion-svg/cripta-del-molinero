/* Mapas con casillas (1 casilla = 1,5 m): terreno, distancias, línea de efecto y
   cobertura (SRD 3.5), los mapas de la aventura del molino, la lectura de los que
   dibuja el DM con IA y el dibujo en pantalla. El combate con posiciones está en
   js/tactica.js. Un mapa es {n:nombre, amb:ambiente, w, h, f:[filas], lab:{}}. */

/* Terreno. solid: no se puede ocupar; wall: corta la línea de efecto y no se rodea en
   diagonal; cov: da cobertura; low: obstáculo bajo; slow: terreno difícil. */
const TER={
 '.':{n:'Suelo'},
 '#':{n:'Muro o roca',solid:1,wall:1,cov:1,t:'no se pasa ni se ve a través'},
 o:{n:'Columna o árbol',solid:1,cov:1,t:'no se pasa; da cobertura (+4 a la CA)'},
 m:{n:'Obstáculo bajo',slow:1,cov:1,low:1,t:'cuesta el doble cruzarlo; da cobertura a quien se pone detrás'},
 ',':{n:'Terreno difícil',slow:1,t:'cuesta el doble; no se puede cargar por aquí'},
 '~':{n:'Agua poco profunda',slow:1,t:'cuesta el doble; no se puede cargar por aquí'},
 x:{n:'Foso',solid:1,t:'no se pasa, pero se puede disparar por encima'},
 f:{n:'Fuego',solid:1,t:'no se pasa, pero se puede disparar por encima'}};
/* Ambientes: colores del suelo (dos tonos) y si «o» se dibuja como árbol. */
const AMB={bosque:{c:['#2c3b2b','#273526'],tree:1},camino:{c:['#4b4033','#44392d'],tree:1},pantano:{c:['#2f3d35','#2a372f'],tree:1},
 cueva:{c:['#37333f','#312d39']},mazmorra:{c:['#3d3743','#36303c']},interior:{c:['#523a2b','#493326']}};
const MW=[7,10],MH=[6,12];

const terAt=(m,x,y)=>x<0||y<0||x>=m.w||y>=m.h?'#':m.f[y][x]||'.';
const T=(m,x,y)=>TER[terAt(m,x,y)];
const samePos=(a,b)=>!!a&&!!b&&a[0]===b[0]&&a[1]===b[1];
/* Distancia en casillas: una de cada dos diagonales cuenta doble. */
const mdist=(a,b)=>{const dx=Math.abs(a[0]-b[0]),dy=Math.abs(a[1]-b[1]);return Math.max(dx,dy)+Math.floor(Math.min(dx,dy)/2)};
const mts=n=>String(n*1.5).replace('.',',')+' m';
/* Casillas contiguas en las que se puede atacar cuerpo a cuerpo (no a través de dos muros en esquina). */
const madj=(m,a,b)=>{const dx=Math.abs(a[0]-b[0]),dy=Math.abs(a[1]-b[1]);return Math.max(dx,dy)===1&&!(dx&&dy&&T(m,a[0],b[1]).wall&&T(m,b[0],a[1]).wall)};
const around=(m,p)=>{const l=[];for(let y=p[1]-1;y<=p[1]+1;y++)for(let x=p[0]-1;x<=p[0]+1;x++)if((x!==p[0]||y!==p[1])&&!T(m,x,y).solid)l.push([x,y]);return l};

/* ¿El segmento a→b cruza el interior de la casilla (cx,cy)? */
function segCell(ax,ay,bx,by,cx,cy){let t0=0,t1=1;const dx=bx-ax,dy=by-ay,E=1e-6;
 for(const [p,q] of [[-dx,ax-cx-E],[dx,cx+1-E-ax],[-dy,ay-cy-E],[dy,cy+1-E-ay]]){if(Math.abs(p)<1e-12){if(q<0)return false;continue}
  const r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}}
 return t1-t0>1e-6}
/* Esquinas de una casilla, un poco hacia dentro para que una línea no corra justo por el borde. */
const corners=p=>[[.04,.04],[.96,.04],[.04,.96],[.96,.96]].map(([x,y])=>[p[0]+x,p[1]+y]);
/* Línea de efecto y cobertura de a contra b. crea: posiciones de otras criaturas (cobertura
   blanda, solo a distancia). El atacante elige la mejor de sus esquinas; hay cobertura si
   alguna línea desde ella hasta una esquina del objetivo pasa por algo que la da. */
function sight(m,a,b,crea=[],melee){if(samePos(a,b))return{los:true,cov:false};
 const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]),walls=[],cov=[];
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=[x,y];if(samePos(c,a)||samePos(c,b))continue;const t=T(m,x,y);
  if(t.wall)walls.push(c);else if(t.cov&&!(t.low&&(mdist(c,a)<mdist(c,b)||mdist(c,b)>6)))cov.push(c);
  else if(!melee&&crea.some(p=>samePos(p,c)))cov.push(c)}
 if(!walls.length&&!cov.length)return{los:true,cov:false};
 const B=corners(b);let los=false,best=false,any=false;
 for(const [ax,ay] of corners(a)){let clear=true;for(const [bx,by] of B){const w=walls.some(c=>segCell(ax,ay,bx,by,c[0],c[1]));if(!w)los=true;if(w||cov.some(c=>segCell(ax,ay,bx,by,c[0],c[1]))){clear=false;any=true}}if(clear)best=true}
 return{los,cov:melee?any:!best}}

/* Coste de dar un paso de a a b, o 0 si no se puede. par: diagonales ya dadas (0 o 1). */
function stepCost(m,a,b,par){const t=T(m,b[0],b[1]);if(t.solid)return 0;const dg=a[0]!==b[0]&&a[1]!==b[1];
 if(dg&&(T(m,a[0],b[1]).wall||T(m,b[0],a[1]).wall))return 0;
 return t.slow?(dg?3:2):dg&&par?2:1}
/* Casillas a las que se llega gastando como mucho max. occ(x,y): 0 libre, 1 se cruza pero no
   se puede parar, 2 bloquea. leave(x,y,start): true si no se quiere salir de esa casilla. */
function reach(m,s,max,occ=()=>0,leave=null){const W=m.w,N=W*m.h*2,c=new Array(N).fill(Infinity),pv=new Array(N).fill(-1),done=new Uint8Array(N),st=(s[1]*W+s[0])*2,q=[st];c[st]=0;
 while(q.length){let bi=0;for(let i=1;i<q.length;i++)if(c[q[i]]<c[q[bi]])bi=i;const k=q.splice(bi,1)[0];if(done[k])continue;done[k]=1;
  const par=k&1,x=(k>>1)%W,y=Math.floor((k>>1)/W);if(leave&&leave(x,y,k===st))continue;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy,w=stepCost(m,[x,y],[nx,ny],par);if(!w||occ(nx,ny)===2)continue;
   const nc=c[k]+w;if(nc>max)continue;const np=dx&&dy&&!T(m,nx,ny).slow?par^1:par,nk=(ny*W+nx)*2+np;if(nc<c[nk]){c[nk]=nc;pv[nk]=k;q.push(nk)}}}
 const at=(x,y)=>{if(x<0||y<0||x>=W||y>=m.h)return -1;const k=(y*W+x)*2;return c[k]<=c[k+1]?k:k+1};
 return{cost:(x,y)=>{const k=at(x,y);return k<0?Infinity:c[k]},
  can:(x,y)=>{const k=at(x,y);return k>=0&&c[k]<Infinity&&(samePos([x,y],s)||!occ(x,y))},
  path:(x,y)=>{const l=[];let k=at(x,y);if(k<0||c[k]===Infinity)return null;for(;k>=0;k=pv[k])l.push([(k>>1)%W,Math.floor((k>>1)/W)]);return l.reverse()},
  cells(){const l=[];for(let y=0;y<m.h;y++)for(let x=0;x<W;x++)if(!samePos([x,y],s)&&this.can(x,y))l.push([x,y]);return l}}}
/* Casillas por las que pasa la recta entre los centros de a y b (con los dos extremos). */
function lineCells(a,b){const l=[],n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));for(let i=0;i<=n;i++)l.push(n?[Math.round(a[0]+(b[0]-a[0])*i/n),Math.round(a[1]+(b[1]-a[1])*i/n)]:a.slice());return l}

/* ---------- mapas de la aventura del molino ----------
   J: tú. 1–4: los enemigos, en el orden de FIGHTS. js: dónde empiezas si los sorprendes. */
const MAPS={
bosque:{n:'La senda entre robles',amb:'bosque',lab:{o:'Roble',m:'Tronco caído',',':'Helechos'},f:[
 'oo.,,..oo','o...,...o','...1....,',',..,o...,','.o....,..','..,....o.','o...m....','..o....,.','....J...o','oo..,..oo']},
hoguera:{n:'La puerta del molino',amb:'camino',lab:{'#':'Molino',o:'Poste',m:'Sacos',f:'Hoguera',',':'Barro'},js:[4,5],f:[
 '##########','####..####','###....###','..o....o..','...1.f..,.','.....2..,.','.m......o.','.m..,.....','....,....o',',...J....,']},
pasillo:{n:'El pasillo de los nichos',amb:'mazmorra',lab:{o:'Columna',',':'Huesos y cascotes'},js:[4,5],f:[
 '####.####','##.....##','#1.o.o.2#','##.....##','##.o.o.##','##.....##','#,.o.o.,#','##..,..##','##..J..##']},
camara:{n:'La cámara del molinero',amb:'mazmorra',lab:{o:'Pilar',m:'Sarcófago',',':'Tierra removida'},js:[4,6],f:[
 '##########','#,.,1...,#','#...mm...#','#o..mm..o#','#..2..3..#','#........#','#o......o#','#...,....#','#,......,#','####J.####']}};

/* Separa las marcas (J, 1–4, A–H) del terreno. */
function readRows(rows){const o={f:[],j:null,en:{},poi:{}};rows.forEach((r,y)=>{let l='';[...r].forEach((ch,x)=>{
 if(ch==='J'||ch==='@'){o.j=[x,y];ch='.'}else if(/[1-4]/.test(ch)){o.en[ch]=[x,y];ch='.'}else if(/[A-H]/.test(ch)){o.poi[ch]=[x,y];ch='.'}else if(ch==='O')ch='o';
 l+=TER[ch]?ch:'.'});o.f.push(l)});return o}
function mapOf(id){const M=MAPS[id],r=readRows(M.f);return{n:M.n,amb:M.amb,w:r.f[0].length,h:r.f.length,f:r.f,lab:M.lab,j:r.j,js:M.js,en:Object.values(r.en)}}

/* ---------- mapas del DM con IA ----------
   Lee lo que dibuja Claude y siempre devuelve un mapa jugable (o null si no hay nada que
   aprovechar). err explica lo que se ha tenido que corregir, para pedirle otro. */
const POIT=['pnj','salida','objeto','lugar'];
function parseMap(a){if(!a||!Array.isArray(a.filas))return{map:null,err:'Falta «filas» en el mapa.'};
 let rows=a.filas.map(r=>String(r??'').replace(/\s+$/,'')).filter(r=>r.length);const err=[];if(!rows.length)return{map:null,err:'El mapa está vacío.'};
 const w0=Math.max(...rows.map(r=>r.length));
 if(w0>MW[1]||w0<MW[0]||rows.length>MH[1]||rows.length<MH[0])err.push(`El mapa mide ${w0}×${rows.length}: debe tener de ${MW[0]} a ${MW[1]} columnas y de ${MH[0]} a ${MH[1]} filas.`);
 if(rows.some(r=>r.length!==w0))err.push('Todas las filas deben tener el mismo número de caracteres.');
 const w=Math.max(MW[0],Math.min(MW[1],w0));rows=rows.slice(0,MH[1]);while(rows.length<MH[0])rows.push('');rows=rows.map(r=>r.slice(0,w).replace(/ /g,'.').padEnd(w,'.'));
 const R=readRows(rows),amb=AMB[a.ambiente]?a.ambiente:'mazmorra',m={n:String(a.nombre||'').trim().slice(0,50),amb,w,h:rows.length,f:R.f,lab:{},poi:[]};
 if(a.leyenda&&typeof a.leyenda==='object')for(const k of Object.keys(a.leyenda))if(TER[k]&&k!=='.')m.lab[k]=String(a.leyenda[k]).trim().slice(0,30);
 const free=(x,y)=>x>=0&&y>=0&&x<m.w&&y<m.h&&!T(m,x,y).solid;
 if(!R.j){err.push('Falta la J (la posición del personaje).');for(let y=m.h-1;y>=0&&!R.j;y--)for(const x of [4,3,5,2,6,1,7,0,8,9])if(!R.j&&free(x,y))R.j=[x,y]}
 if(!R.j)return{map:null,err:'En el mapa no hay suelo libre.'};
 m.j=R.j;const r=reach(m,m.j,Infinity),ok=r.cells();if(ok.length<18){err.push('Hay muy poco espacio al que se pueda llegar andando.');return{map:null,err:err.join(' ')}}
 const used=[m.j],near=p=>{const c=ok.filter(q=>!used.some(u=>samePos(u,q))).sort((x,y)=>mdist(x,p)-mdist(y,p))[0]||p;used.push(c);return c};
 const fix=(p,what)=>{if(r.can(p[0],p[1])&&!used.some(u=>samePos(u,p))){used.push(p);return p}err.push(`No se puede llegar andando a ${what}.`);return near(p)};
 for(const q of (Array.isArray(a.puntos)?a.puntos:[]).slice(0,8)){const l=String(q&&q.letra||'').trim().toUpperCase(),n=String(q&&q.nombre||'').trim().slice(0,40);if(!R.poi[l]||!n||m.poi.some(z=>z.l===l))continue;m.poi.push({l,n,t:POIT.includes(q.tipo)?q.tipo:'lugar',p:fix(R.poi[l],l)})}
 m.en=Object.keys(R.en).sort().map(k=>fix(R.en[k],'el enemigo '+k));
 return{map:m,err:err.join(' ')}}

/* Mapa al azar para un combate cuando el DM no ha dibujado ninguno. */
function genMap(amb){const A=AMB[amb]?amb:pick(Object.keys(AMB)),out=!!AMB[A].tree,w=9,h=10;
 for(let k=0;k<12;k++){const g=[];for(let y=0;y<h;y++){let l='';for(let x=0;x<w;x++){const e=!out&&(x===0||y===0||x===w-1||y===h-1),r=d(100);l+=e?'#':y>h-3&&x>2&&x<6?'.':r<=(out?12:8)?'o':r<=(out?18:16)?'m':r<=(out?32:26)?(A==='pantano'?'~':','):'.'}g.push(l)}
  g[h-2]=g[h-2].slice(0,4)+'J'+g[h-2].slice(5);const P=parseMap({filas:g,ambiente:A});if(P.map&&!P.err&&reach(P.map,P.map.j,Infinity).cells().length>=45){P.map.n='';return P.map}}
 return parseMap({filas:['.........','..o...o..','.........','....m....','.........','..o...o..','.........','....J....','.........'],ambiente:A}).map}

/* Sitio de salida de n enemigos: a distancia de carga, a la vista y separados; más cerca si hay
   sorpresa. want: casillas pedidas por el DM (se ajustan a la libre más cercana). */
function placeFoes(m,j,n,sur,want=[]){const r=reach(m,j,Infinity),ok=r.cells(),l=[],free=p=>!l.some(q=>samePos(p,q)),lo=sur?1:3,hi=sur?3:7;
 for(let i=0;i<n;i++){const v=want[i];let c;if(v){c=ok.filter(p=>free(p)&&mdist(p,j)>=(sur?1:2)).sort((a,b)=>mdist(a,v)-mdist(b,v))[0]}
  else{const sc=p=>{const q=mdist(p,j);return(q<lo?(lo-q)*5:q>hi?q-hi:0)+(sight(m,j,p).los?0:3)+(l.some(z=>mdist(z,p)<2)?1.5:0)+(j[1]-p[1]<0?1:0)};c=ok.filter(free).map(p=>[sc(p)+rnd(),p]).sort((a,b)=>a[0]-b[0]).map(z=>z[1])[0]}
  l.push(c||ok.filter(free)[0]||j)}
 return l}

/* El mapa en texto, para el DM: con la J, los puntos y sus nombres. */
function mapText(m){const g=m.f.map(r=>[...r]);(m.poi||[]).forEach(q=>g[q.p[1]][q.p[0]]=q.l);g[m.j[1]][m.j[0]]='J';
 const near=(m.poi||[]).map(q=>`${q.l}: ${q.n} (${q.t}), a ${mts(mdist(m.j,q.p))} del personaje${samePos(m.j,q.p)||mdist(m.j,q.p)<=1?', junto a él':''}`);
 return `${m.n?m.n+' · ':''}ambiente ${m.amb}\n${g.map(r=>r.join('')).join('\n')}${near.length?'\n'+near.join('\n'):''}`}

/* ---------- dibujo ---------- */
const CU=40;
function terSvg(m,x,y){const t=terAt(m,x,y),X=x*CU,Y=y*CU,A=AMB[m.amb]||AMB.mazmorra,v=(x*7+y*13)%5,fl=`<rect x="${X}" y="${Y}" width="40" height="40" fill="${A.c[(x+y)%2]}"/>`,g=s=>`${fl}<g transform="translate(${X} ${Y})">${s}</g>`;
 switch(t){
 case '#':{const S=(a,b)=>!T(m,x+a,y+b).wall&&x+a>=0&&y+b>=0&&x+a<m.w&&y+b<m.h;return`<rect x="${X}" y="${Y}" width="40" height="40" fill="#141016"/><path d="M${X+6+v} ${Y+12}h14M${X+16} ${Y+24+v%3}h16M${X+5} ${Y+34}h10" stroke="#2b2330" stroke-width="2"/>${S(0,1)?`<rect x="${X}" y="${Y+33}" width="40" height="7" fill="#5c4e58"/>`:''}${S(0,-1)?`<rect x="${X}" y="${Y}" width="40" height="3" fill="#4a3f4a"/>`:''}${S(1,0)?`<rect x="${X+37}" y="${Y}" width="3" height="40" fill="#4a3f4a"/>`:''}${S(-1,0)?`<rect x="${X}" y="${Y}" width="3" height="40" fill="#4a3f4a"/>`:''}`}
 case 'o':return g(A.tree?`<circle cx="20" cy="21" r="${17-v%3}" fill="#16241a"/><circle cx="17" cy="17" r="11" fill="#24402b"/><circle cx="24" cy="22" r="8" fill="#1d3423"/><circle cx="19" cy="20" r="3" fill="#5a4030"/>`:`<circle cx="21" cy="23" r="15" fill="#0008"/><circle cx="20" cy="20" r="14" fill="#8d8078"/><circle cx="20" cy="20" r="9.5" fill="#a99b90"/>`);
 case 'm':return g(`<rect x="3" y="9" width="34" height="25" rx="4" fill="#0007"/><rect x="3" y="6" width="34" height="25" rx="4" fill="${A.tree?'#6d5238':m.amb==='interior'?'#8a6440':'#867a78'}"/><path d="M8 14h24M8 22h24" stroke="#0004" stroke-width="2"/>`);
 case ',':return g(`<g fill="${A.tree?'#4d6a44':'#7a6d6a'}"><circle cx="${9+v}" cy="12" r="3.5"/><circle cx="26" cy="${10+v}" r="2.5"/><circle cx="30" cy="27" r="4"/><circle cx="${14+v}" cy="29" r="3"/><circle cx="20" cy="20" r="2.5"/></g>`);
 case '~':return g(`<rect width="40" height="40" fill="#1d4a57"/><path d="M4 13q6-6 12 0t12 0 8 0M2 26q6-6 12 0t12 0 10 0" fill="none" stroke="#5fa3b0" stroke-width="2" opacity=".7"/>`);
 case 'x':return g('<ellipse cx="20" cy="20" rx="18" ry="17" fill="#6d5f62"/><ellipse cx="20" cy="22" rx="15" ry="14" fill="#050406"/>');
 case 'f':return g('<ellipse cx="20" cy="30" rx="15" ry="6" fill="#2a1d16"/><path d="M20 4q9 10 9 18a9 9 0 0 1-18 0q0-5 4-9 1 4 3 5 1-8 2-14z" fill="#e8762c"/><path d="M20 15q5 5 5 10a5 5 0 0 1-10 0q0-4 5-10z" fill="#f6d365"/>')}
 return fl+(v===2?`<path d="M${X+9} ${Y+27}l7-3 5 4" fill="none" stroke="#0003" stroke-width="2"/>`:'')}

const tokSvg=(p,o)=>`<g class="tk" data-tk="${o.id}" transform="translate(${p[0]*CU} ${p[1]*CU})"${o.dim?' opacity=".6"':''}><g${o.big?' transform="translate(-4 -4) scale(1.2)"':''}><circle cx="20" cy="20" r="17.5" fill="${o.bg}" stroke="${o.ring}" stroke-width="${o.w||2.5}"/>${o.in}${o.hp!=null?`<rect x="6" y="34" width="28" height="4" rx="2" fill="#120d15"/><rect x="6" y="34" width="${Math.max(0,Math.min(1,o.hp))*28}" height="4" rx="2" fill="${o.hpc||'#e04a5a'}"/>`:''}${o.tag?`<circle cx="33" cy="7" r="7" fill="#efe7ea"/><text x="33" y="10.5" text-anchor="middle" font-size="10" font-weight="700" fill="#2a1d22">${o.tag}</text>`:''}</g></g>`;
/* Tu ficha: casco y capa. */
const ME_IN='<path d="M9 33q1-12 11-12t11 12z" fill="#7a1322"/><path d="M12 17a8 8 0 0 1 16 0v5l-3 3h-10l-3-3z" fill="#d8cfc4"/><path d="M14 17h12v3h-4v5h-4v-5h-4z" fill="#241a20"/><path d="M20 8V4" stroke="#d0414f" stroke-width="3" stroke-linecap="round"/>';
const PAW='<g fill="#efe0c8"><ellipse cx="20" cy="24" rx="7" ry="6"/><circle cx="11" cy="17" r="3.2"/><circle cx="17" cy="12" r="3.2"/><circle cx="24" cy="12" r="3.2"/><circle cx="29.5" cy="17.5" r="3.2"/></g>';
/* o: act (data-a de las casillas), cells(x,y) → {fill,line,lab,on}, tokens, over (svg encima). */
function drawMap(m,o){let bg='',ov='',bt='';
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){bg+=terSvg(m,x,y);const c=o.cells(x,y)||{};
  if(c.fill)ov+=`<rect x="${x*CU+1.5}" y="${y*CU+1.5}" width="37" height="37" rx="5" fill="${c.fill}"${c.line?` stroke="${c.line}" stroke-width="2"`:''}/>`;
  const k=terAt(m,x,y);bt+=c.off?'<span></span>':`<button class="mc" data-a="${o.act}" data-v="${x},${y}"${c.go?'':' tabindex="-1"'} aria-label="Columna ${x+1}, fila ${y+1}: ${esc(c.lab||m.lab&&m.lab[k]||TER[k].n)}"></button>`}
 return`<div class="mapa" style="--w:${m.w};--h:${m.h}"><svg viewBox="0 0 ${m.w*CU} ${m.h*CU}" aria-hidden="true">${bg}<g stroke="#0000003a" stroke-width="1">${Array.from({length:m.w-1},(_,i)=>`<path d="M${(i+1)*CU} 0V${m.h*CU}"/>`).join('')}${Array.from({length:m.h-1},(_,i)=>`<path d="M0 ${(i+1)*CU}H${m.w*CU}"/>`).join('')}</g>${ov}${o.over||''}${o.tokens}</svg><div class="mcs">${bt}</div></div>`}
/* Qué significa cada terreno que hay en el mapa. */
function legend(m){const ks=[...new Set(m.f.join(''))].filter(k=>k!=='.'&&TER[k]&&TER[k].t);if(!ks.length)return'';
 return`<details class="leg" data-det="leg"${DETS.leg?' open':''}><summary>Qué hay en el mapa</summary><ul>${ks.map(k=>`<li><svg viewBox="0 0 40 40" aria-hidden="true">${terSvg({w:1,h:1,f:[k],amb:m.amb},0,0)}</svg><span><b>${esc(m.lab&&m.lab[k]||TER[k].n)}</b>: ${TER[k].t}.</span></li>`).join('')}</ul></details>`}
/* Los desplegables siguen abiertos cuando la pantalla se vuelve a pintar. */
const DETS={};
app0().addEventListener('toggle',ev=>{const k=ev.target.dataset&&ev.target.dataset.det;if(k)DETS[k]=ev.target.open},true);
function app0(){return document.getElementById('app')||document}
/* Desliza las fichas desde donde estaban en el pintado anterior. */
let TKPOS={};
function mapFx(root){const now={},still=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 root.querySelectorAll('.tk').forEach(t=>{const p=(/translate\(([\d.]+) ([\d.]+)\)/.exec(t.getAttribute('transform'))||[]).slice(1).map(Number),id=t.dataset.tk,q=TKPOS[id];now[id]=p;
  if(!still&&q&&(q[0]!==p[0]||q[1]!==p[1])&&t.firstElementChild.animate)t.firstElementChild.animate([{transform:`translate(${q[0]-p[0]}px,${q[1]-p[1]}px)`},{transform:'none'}],{duration:320,easing:'ease-out'})});
 TKPOS=now}
