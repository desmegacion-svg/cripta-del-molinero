/* Sonido: todo se genera en el momento con Web Audio, sin archivos.
   - Ambiente: capas (CAPAS) que se mezclan según la escena y cambian con un fundido.
   - Efectos: sonidos cortos (FX) que se piden por su nombre.
   El navegador solo deja sonar después de un toque: por eso el audio se crea con el primero
   (SND.despierta). No usa Math.random: el azar del juego (y de sus pruebas) no se toca. */
const SND=(()=>{
 let X=null,M,A,F,RV,seco,ruidoB,pardoB,viv={},meta={},sala=.1,vol={son:true,amb:.7,fx:.8},reloj=0,ultDado=0;
 let sem=20261228;const rz=()=>{sem=(sem+0x6D2B79F5)>>>0;let t=sem;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
 const en=(a,b)=>a+rz()*(b-a),una=l=>l[Math.floor(rz()*l.length)];
 /* ---------- nodos ---------- */
 const gan=(v,d)=>{const n=X.createGain();n.gain.value=v;if(d)n.connect(d);return n};
 const fil=(t,f,q,d)=>{const n=X.createBiquadFilter();n.type=t;n.frequency.value=f;if(q)n.Q.value=q;if(d)n.connect(d);return n};
 const osc=(t,f,d)=>{const n=X.createOscillator();n.type=t;n.frequency.value=f;if(d)n.connect(d);return n};
 const bucle=(b,d)=>{const n=X.createBufferSource();n.buffer=b;n.loop=true;n.connect(d);return n};
 function bufRuido(s,pardo){const n=Math.floor(X.sampleRate*s),b=X.createBuffer(1,n,X.sampleRate),c=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=rz()*2-1;if(pardo){l=(l+.02*w)/1.02;c[i]=l*3.5}else c[i]=w}
  /* une el final con el principio para que el bucle no chasquee */
  const k=Math.floor(n*.05);for(let i=0;i<k;i++){const a=i/k;c[i]=c[i]*a+c[n-k+i]*(1-a)}return b}
 function eco(s){const n=Math.floor(X.sampleRate*s),b=X.createBuffer(2,n,X.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){l+=.35*((rz()*2-1)-l);d[i]=l*Math.pow(1-i/n,2.6)}}return b}
 function monta(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;X=new AC();
  const cp=X.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.connect(X.destination);
  M=gan(0,cp);A=gan(vol.amb,M);F=gan(vol.fx,M);RV=X.createConvolver();RV.buffer=eco(2.4);const r=gan(1.6,M);RV.connect(r);seco=gan(sala,RV);A.connect(seco);F.connect(seco);
  ruidoB=bufRuido(3.1);pardoB=bufRuido(4.3,true);return true}

 /* ---------- notas y ruidos cortos ---------- */
 /* Tono con ataque a y caída d; f1: frecuencia final. */
 function tono(t,f,{v=.2,a=.005,d=.3,f1,tipo='sine',s=F,lp}={}){const e=gan(0,lp?fil('lowpass',lp,.7,s):s),o=osc(tipo,f,e);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+a);e.gain.exponentialRampToValueAtTime(.0004,t+a+d);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+a+d);o.start(t);o.stop(t+a+d+.05);return o}
 function soplo(t,{v=.3,a=.004,d=.15,f=1200,f1,q=.8,tipo='bandpass',pardo,s=F}={}){const e=gan(0,s),l=fil(tipo,f,q,e),b=X.createBufferSource();b.buffer=pardo?pardoB:ruidoB;b.connect(l);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+a);e.gain.exponentialRampToValueAtTime(.0004,t+a+d);if(f1)l.frequency.exponentialRampToValueAtTime(f1,t+a+d);b.start(t,rz()*2);b.stop(t+a+d+.05)}
 /* Voz: diente de sierra con dos formantes; sirve para gruñidos, chillidos y el cántico. */
 function voz(t,f,{v=.2,a=.05,d=.6,f1=f,f2=f1,F1=500,F2=1100,vib=0,s=F}={}){const e=gan(0,s),o=osc('sawtooth',f),p=fil('bandpass',F1,5,e),q=fil('bandpass',F2,7,gan(.6,e));o.connect(p);o.connect(q);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+a);e.gain.setValueAtTime(v,t+a+d*.4);e.gain.linearRampToValueAtTime(0,t+a+d);o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f1,t+a+d*.4);o.frequency.linearRampToValueAtTime(f2,t+a+d);
  if(vib){const l=osc('sine',vib,gan(f*.12,o.frequency));l.start(t);l.stop(t+a+d)}o.start(t);o.stop(t+a+d+.05)}

 /* ---------- capas de ambiente ----------
    Cada una recibe su salida y devuelve los nodos que hay que parar y, si tiene sucesos
    sueltos (gotas, truenos, pájaros…), cada cuánto ocurren y cómo suenan. */
 const lfo=(f,prof,par)=>{const o=osc('sine',f,gan(prof,par));o.start();return o};
 const CAPAS={
 lluvia:s=>{const n=bucle(ruidoB,fil('highpass',700,.3,fil('lowpass',6500,.3,gan(.16,s)))),m=bucle(pardoB,fil('lowpass',420,.3,gan(.3,s)));n.start();m.start();return{nodos:[n,m],cada:()=>en(.05,.22),toca:t=>soplo(t,{v:en(.02,.09),d:.03,f:en(1800,5200),q:4,s})}},
 truenos:s=>({nodos:[],cada:()=>en(14,34),toca:t=>{soplo(t,{v:.9,a:.25,d:3.6,f:190,f1:60,q:.4,tipo:'lowpass',pardo:1,s});soplo(t+.7,{v:.6,a:.3,d:3,f:120,q:.4,tipo:'lowpass',pardo:1,s})}}),
 viento:s=>{const e=gan(.32,s),f=fil('bandpass',420,1.6,e),n=bucle(ruidoB,f);n.start();return{nodos:[n,lfo(.07,190,f.frequency),lfo(.19,70,f.frequency),lfo(.11,.14,e.gain)]}},
 fuego:s=>{const n=bucle(pardoB,fil('lowpass',300,.4,gan(.4,s)));n.start();return{nodos:[n],cada:()=>rz()<.3?en(.02,.08):en(.1,.5),toca:t=>soplo(t,{v:en(.05,.3),a:.001,d:en(.01,.05),f:en(900,3800),q:2,s})}},
 grillos:s=>({nodos:[],cada:()=>en(.7,1.7),toca:t=>{const f=una([3900,4250,4500]),v=en(.012,.03);for(let i=0;i<4;i++)tono(t+i*.055,f,{v,a:.008,d:.035,s})}}),
 noche:s=>({nodos:[],cada:()=>en(9,20),toca:t=>{if(rz()<.68)for(const[k,d]of[[0,.35],[.55,.18],[.78,.55]])tono(t+k,390,{v:.075,a:.06,d,f1:345,s});
  else voz(t,290,{v:.05,a:.5,d:3,f1:460,f2:330,F1:480,F2:900,vib:5,s})}}),
 aspas:s=>({nodos:[],cada:()=>en(3.2,6.5),toca:t=>{const f=en(70,105);for(let i=0;i<9;i++)soplo(t+i*en(.05,.09),{v:.07+.05*Math.sin(i/3),a:.004,d:.05,f:f*en(6,8),q:14,s});tono(t+.8,62,{v:.16,d:.35,f1:44,s})}}),
 grave:s=>{const l=fil('lowpass',360,.8,gan(.17,s)),o=[osc('sawtooth',55,l),osc('sawtooth',55.35,l),osc('triangle',82.6,l)];o.forEach(x=>x.start());return{nodos:[...o,lfo(.06,80,l.frequency)]}},
 goteo:s=>({nodos:[],cada:()=>en(1.2,4.5),toca:t=>{const f=en(900,1700);tono(t,f,{v:en(.09,.22),a:.002,d:.09,f1:f*1.6,s});if(rz()<.4)tono(t+.17,f*.8,{v:.04,a:.002,d:.07,f1:f*1.2,s})}}),
 cantico:s=>{let i=0;const m=[110,110,116.5,110,98,110,130.8,116.5];return{nodos:[],cada:()=>1.9,toca:t=>{const f=m[i++%m.length],o=i%2?[430,820]:[320,1100];for(const[k,v]of[[1,.34],[1.006,.26],[1.5,.13],[.5,.3]])voz(t,f*k,{v,a:.5,d:1.75,F1:o[0],F2:o[1],vib:k===1?4.5:0,s})}}},
 taberna:s=>({nodos:[],cada:()=>en(.09,.2),toca:t=>{const f=en(120,230);voz(t,f,{v:en(.04,.13),a:.03,d:en(.08,.2),f1:f*en(.85,1.2),F1:en(350,700),F2:en(900,1500),s});if(rz()<.012){tono(t,en(1900,2600),{v:.035,d:.16,s});tono(t,en(3100,3900),{v:.02,d:.1,s})}}}),
 aves:s=>({nodos:[],cada:()=>en(.5,2),toca:t=>{const f=en(2300,3700),n=1+Math.floor(rz()*5);for(let i=0;i<n;i++)tono(t+i*.12,f*en(.9,1.12),{v:en(.04,.1),a:.015,d:.07,f1:f*en(1.05,1.35),s})}}),
 pantano:s=>({nodos:[],cada:()=>en(.8,2.6),toca:t=>{if(rz()<.55){const f=en(85,130);for(let i=0;i<7;i++)voz(t+i*.045,f,{v:.4,a:.005,d:.035,F1:480,F2:1000,s})}else tono(t,en(180,300),{v:.2,a:.01,d:.1,f1:en(420,640),s})}}),
 /* música: arpa lenta en re dórico para el amanecer y los respiros; tambores para el combate */
 arpa:s=>{let i=0;const m=[146.8,220,293.7,349.2,440,349.2,293.7,220,130.8,196,261.6,329.6,392,329.6,261.6,196];return{nodos:[],cada:()=>.42,toca:t=>{const f=m[i++%16];if(rz()<.86)tono(t,f,{v:.13,a:.006,d:1.5,tipo:'triangle',lp:1800,s});if(i%8===1)tono(t,f/2,{v:.1,a:.02,d:2.6,s})}}},
 tambor:s=>{let i=0;const p=[1,0,.35,.5,.8,0,.5,.3];return{nodos:[],cada:()=>.29,toca:t=>{const k=i++%8,v=p[k];if(v){tono(t,96,{v:.62*v,a:.003,d:.26,f1:46,s});soplo(t,{v:.3*v,d:.06,f:420,q:.7,s})}if(k===0){const f=i%32<16?73.4:77.8;tono(t,f,{v:.13,a:.06,d:1.9,tipo:'sawtooth',lp:260,s})}}}}};

 /* ---------- efectos ---------- */
 const FX={
 toque:t=>{soplo(t,{v:.13,d:.035,f:1500,q:1.5});tono(t,210,{v:.07,d:.05,f1:150})},
 pagina:t=>{soplo(t,{v:.13,a:.05,d:.2,f:2600,f1:5200,q:.7});soplo(t+.12,{v:.08,a:.02,d:.12,f:3800,q:.8})},
 silbido:t=>soplo(t,{v:.3,a:.05,d:.16,f:700,f1:2600,q:2.2}),
 acero:t=>{soplo(t,{v:.4,d:.07,f:3200,q:.8});for(const f of[1320,2210,3480])tono(t,f*en(.97,1.03),{v:.055,a:.001,d:.24});tono(t,150,{v:.4,d:.1,f1:70})},
 golpe:t=>{tono(t,170,{v:.6,a:.002,d:.15,f1:55});soplo(t,{v:.4,d:.07,f:700,q:.7})},
 flecha:t=>{soplo(t,{v:.25,a:.01,d:.13,f:3200,f1:1300,q:3});tono(t+.12,190,{v:.4,a:.002,d:.1,f1:80})},
 herida:t=>{tono(t,120,{v:.75,a:.002,d:.22,f1:42});soplo(t,{v:.35,d:.1,f:480,q:.7});voz(t+.03,150,{v:.22,a:.02,d:.22,f1:120,f2:90,F1:600,F2:1100})},
 critico:t=>{FX.acero(t);tono(t,70,{v:.8,a:.002,d:.5,f1:34});for(const f of[880,1318])tono(t+.05,f,{v:.06,d:.7})},
 huesos:t=>{for(let i=0;i<9;i++)tono(t+i*en(.03,.06),en(650,1500),{v:.14,a:.001,d:.045,tipo:'triangle'})},
 caida:t=>{tono(t,110,{v:.6,a:.004,d:.24,f1:40});soplo(t+.02,{v:.3,d:.18,f:300,q:.6,pardo:1})},
 magia:t=>{[587,740,880,1175,1480].forEach((f,i)=>tono(t+i*.05,f,{v:.075,a:.01,d:.5,f1:f*1.02}));soplo(t,{v:.08,a:.15,d:.4,f:3000,f1:7000,q:1.5})},
 fuego:t=>{soplo(t,{v:.7,a:.07,d:.65,f:380,f1:1500,q:.6});tono(t,90,{v:.4,a:.03,d:.5,f1:45});for(let i=0;i<8;i++)soplo(t+.1+i*.06,{v:.15,a:.001,d:.03,f:en(1500,4000),q:2})},
 rayo:t=>{for(let i=0;i<6;i++)soplo(t+i*.03,{v:.4,a:.001,d:.05,f:en(2000,6500),q:1.2});tono(t,1700,{v:.12,a:.001,d:.22,f1:110,tipo:'sawtooth'});soplo(t+.1,{v:.5,a:.02,d:.8,f:160,q:.5,tipo:'lowpass',pardo:1})},
 cura:t=>[440,554,659,880].forEach((f,i)=>tono(t+i*.1,f,{v:.11,a:.03,d:.75})),
 pocion:t=>{for(let i=0;i<4;i++)tono(t+i*.12,en(260,340),{v:.16,a:.01,d:.07,f1:en(480,640)});[659,880].forEach((f,i)=>tono(t+.5+i*.1,f,{v:.08,a:.02,d:.5}))},
 furia:t=>voz(t,105,{v:.75,a:.08,d:.8,f1:150,f2:85,F1:620,F2:1250,vib:19}),
 miedo:t=>{for(const f of[311,330,466])tono(t,f,{v:.08,a:.3,d:1.1,f1:f*.86,tipo:'triangle'})},
 exito:t=>[523,784].forEach((f,i)=>tono(t+i*.09,f,{v:.12,a:.008,d:.35,tipo:'triangle'})),
 fallo:t=>[247,185].forEach((f,i)=>tono(t+i*.12,f,{v:.14,a:.01,d:.32,tipo:'triangle'})),
 combate:t=>{for(const k of[0,.2,.4])tono(t+k,100,{v:.7,a:.003,d:.3,f1:44});for(const f of[146.8,155.6,220])tono(t+.4,f,{v:.09,a:.03,d:1.1,tipo:'sawtooth',lp:900})},
 victoria:t=>[[0,293.7],[.13,370],[.26,440],[.42,587.3]].forEach(([k,f],i)=>{tono(t+k,f,{v:.22,a:.012,d:i===3?1.3:.3,tipo:'triangle'});tono(t+k,f/2,{v:.07,a:.012,d:i===3?1.3:.3,tipo:'sawtooth',lp:1000})}),
 derrota:t=>{[220,207.6,174.6,146.8].forEach((f,i)=>tono(t+i*.36,f,{v:.14,a:.04,d:i===3?2.2:.6,tipo:'triangle'}));tono(t+1.1,73.4,{v:.4,a:.02,d:2,f1:36})},
 nivel:t=>{[293.7,370,440,587.3,740,880].forEach((f,i)=>tono(t+i*.1,f,{v:.11,a:.01,d:.9,tipo:'triangle'}));soplo(t+.4,{v:.05,a:.4,d:1,f:5000,f1:9000,q:1})},
 monedas:t=>{for(let i=0;i<6;i++){const f=en(2600,4300);tono(t+i*en(.05,.09),f,{v:.055,a:.001,d:.16});tono(t+i*.07,f*1.52,{v:.025,a:.001,d:.1})}},
 puerta:t=>{for(let i=0;i<16;i++)soplo(t+i*.055,{v:.13,a:.004,d:.05,f:en(420,640)+i*22,q:13});tono(t+1,82,{v:.6,a:.003,d:.35,f1:40})},
 lobo:t=>voz(t,78,{v:.6,a:.15,d:1.1,f1:92,f2:70,F1:380,F2:850,vib:24}),
 goblin:t=>{voz(t,420,{v:.55,a:.02,d:.2,f1:640,f2:520,F1:900,F2:2200,vib:14});voz(t+.26,380,{v:.5,a:.02,d:.26,f1:700,f2:410,F1:1000,F2:2400,vib:16})},
 zombi:t=>voz(t,82,{v:.45,a:.3,d:1.3,f1:98,f2:66,F1:420,F2:760,vib:7}),
 descanso:t=>[392,329.6,261.6,196].forEach((f,i)=>tono(t+i*.28,f,{v:.1,a:.03,d:1}))};

 /* ---------- mezcla ---------- */
 const listo=()=>X&&vol.son&&X.state==='running';
 function mezcla(){if(!X)return;const t=X.currentTime;
  M.gain.setTargetAtTime(vol.son?.9:0,t,.08);A.gain.setTargetAtTime(vol.amb,t,.1);F.gain.setTargetAtTime(vol.fx,t,.05);seco.gain.setTargetAtTime(sala,t,.4);
  for(const k in meta)if(meta[k]>0&&!viv[k]){const s=gan(0,A),c=CAPAS[k](s);viv[k]={s,c,sig:t+en(.1,.6)*(c.cada?Math.min(4,c.cada()):1)}}
  for(const k in viv){const v=viv[k],m=meta[k]||0;v.s.gain.setTargetAtTime(m,t,.7);
   if(m)v.fin=0;else if(!v.fin)v.fin=t+4}}
 /* Prepara los sucesos sueltos hasta el instante h y retira las capas ya apagadas. */
 function programa(h){for(const k in viv){const v=viv[k];if(v.fin&&X.currentTime>v.fin){v.c.nodos.forEach(n=>n.stop());v.s.disconnect();delete viv[k];continue}
  if(!v.c.cada||v.fin)continue;if(v.sig<X.currentTime-.2)v.sig=X.currentTime+.05;while(v.sig<h){v.c.toca(v.sig);v.sig+=v.c.cada()}}}
 function despierta(){if(!vol.son||document.hidden)return;if(!X&&!monta())return;if(X.state!=='running')X.resume().catch(()=>{});mezcla();if(!reloj)reloj=setInterval(()=>{if(X.state==='running')programa(X.currentTime+.7)},250)}
 function duerme(){clearInterval(reloj);reloj=0;if(X&&X.state==='running')X.suspend().catch(()=>{})}
 document.addEventListener('visibilitychange',()=>document.hidden?duerme():X&&despierta());
 return{
  despierta,programa,
  /* c: {capa: volumen}; r: cuánta reverberación tiene el lugar (0 a 1) */
  ambiente(c,r){meta=c;sala=r;if(X)mezcla()},
  volumen(v){vol=v;if(v.son)despierta();else if(X){mezcla();setTimeout(()=>{if(!vol.son)duerme()},400)}},
  fx(n,dt=0){if(listo()&&FX[n])FX[n](X.currentTime+.01+dt)},
  dado(v){if(!listo()||!(v>1.2))return;const t=X.currentTime;if(t-ultDado<.028)return;ultDado=t;const k=Math.min(1,v/22);soplo(t,{v:.08+.5*k,a:.001,d:.035,f:en(1500,2500),q:1.6});tono(t,en(340,520),{v:.05+.28*k,a:.001,d:.06,f1:210,tipo:'triangle'})},
  estado:()=>({activo:!!listo(),capas:Object.keys(viv).filter(k=>!viv[k].fin)}),CAPAS:Object.keys(CAPAS),FX:Object.keys(FX)}})();
