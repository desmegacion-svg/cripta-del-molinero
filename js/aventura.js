/* Estado de la partida, opciones de las escenas, la aventura (N)
   y los combates de cada escena (FIGHTS). */
/* ---------- juego ---------- */
function newGame(keep){const c=S.c,C=calc(c);const m=C.m,o=S.g,mem=o&&o.mem||memNew(),pots=c.hero!==false?2:1;/* el diario, el oro y las pociones pasan de una aventura a otra; el equipo va en c */
 S.g={node:'intro',hp:C.hpMax,thp:0,xp:keep||0,gold:o?o.gold:15,pots:Math.max(pots,o?o.pots:0),sw:c.hero!==false?1:0,f:{},used:{0:0,1:0,d:0},uses:dailyUses(c,m),mage:false,fat:0,shk:0,lost:false,comp:c.cls==='drui'?compSt(c).hp:0,cmb:null,cb:{},mem,res:null,log:[],over:null,ck:null,last:null,lastTxt:''};
 S.screen='play';go('intro')}
function glog(t){const g=S.g;g.log.push(t);if(g.log.length>120)g.log.shift()}
function clog(t){S.g.cmb.lg.push(t);glog(t)}
function setDie(r,txt){qDie(20,r);S.g.last=r;S.g.lastTxt=txt||'';S.g.spin=(S.g.spin||0)+1}
function snap(){const g=S.g;const o={...g};delete o.ck;delete o.log;delete o.res;o.gear=gearOf(S.c);return JSON.parse(JSON.stringify(o))}
function go(n){const g=S.g;g.node=n;g.res=null;g.dm=null;if(N[n].enter)N[n].enter();g.ck=snap();render(true)}
function maxHp(){const C=calc(S.c,S.g);return C.hpMax+(S.g.cmb&&S.g.cb.rage?rageHp(S.c):0)+osoHp(S.c,S.g)}
function heal(x){const g=S.g;const b=g.hp;g.hp=Math.min(maxHp(),g.hp+x);return g.hp-b}
function hurtP(n){const g=S.g;const a=Math.min(g.thp,n);g.thp-=a;g.hp-=n-a}
function rest(){const g=S.g,c=S.c,m=calc(c).m;g.used={0:0,1:0,d:0};g.uses=dailyUses(c,m);g.fat=0;g.mage=false;delete g.vest;delete g.perla;g.thp=0;heal(LV(c))}
function secondWind(){const g=S.g;if(g.hp<=0&&g.sw){g.sw=0;g.hp=Math.ceil(calc(S.c,g).hpMax/2);const t=`Segundo aliento: te niegas a caer y te levantas con ${g.hp} PG.`;if(g.cmb)clog(t);else glog(t);if(g.res)g.res.txt+=` <b>${t}</b>`;return true}return false}
function checkOver(){const g=S.g;if(g.hp<=0&&!g.over&&!secondWind()){g.over={dead:g.hp<=-10}}}

/* opciones */
const res=(txt,next)=>({txt,next});
function opt(l,run,sub,dis){return{l,run,sub,dis}}
function goO(l,n,sub){return opt(l,()=>go(n),sub)}
function rO(l,txt,next,fx,sub){return opt(l,()=>{if(fx)fx();S.g.res={txt,next,line:''}},sub)}
function ckO(l,kind,id,dc,ok,ko,o={}){const C=calc(S.c,S.g);let b,name,av=true;
 if(kind==='sk'){const s=C.sk[id];b=s.tot;name=s.n;av=s.ok}
 else if(kind==='ab'){b=C.m[id];name='Prueba de '+ABN[id]}
 else{b=1+C.m.car;name='Empatía salvaje'}
 b+=o.x||0;
 return opt(l,()=>{const r=d(20),tot=r+b;let tg,lab;
  if(typeof dc==='number'){tg=dc;lab='CD'}else{tg=-99;for(let k=0;k<(dc.n||1);k++)tg=Math.max(tg,d(20)+dc.b);lab=dc.lab}
  const okk=tot>=tg;const line=`${name}: d20 (${r}) ${sg(b)} = ${tot} contra ${lab} ${tg} → ${okk?'éxito':'fallo'}`;
  setDie(r,line);glog(line);const out=(okk?ok:ko)();S.g.res={txt:out.txt,next:out.next,line:out.line?line+' · '+out.line:line,ok:okk}},
  `${name} ${sg(b)} · ${typeof dc==='number'?'CD '+dc:'enfrentada'}`,av?'':'Requiere al menos 1 rango')}

/* Sentido de las trampas: +1 a la CA contra el dardo (bárbaro y pícaro de nivel 3). */
function trap(pre){const g=S.g,C=calc(S.c,g),ac=C.ac+trapSense(S.c);const r=d(20),tot=r+10,hit=r===20||(r!==1&&tot>=ac);
 const line=`Trampa de dardo: d20 (${r}) +10 = ${tot} contra tu CA ${ac}`;glog(line);let txt=pre+' Al levantar la trampilla oyes un chasquido: un dardo sale disparado desde la viga. ';
 if(hit){const dm=dice('1d4+1').t;hurtP(dm);txt+=`Se te clava en el hombro: <b>${dm} de daño</b>.`}else txt+='Silba junto a tu oreja y se clava en la pared.';
 g.res={txt,next:'cripta',line,ok:!hit}}

const N={
intro:{t:'La posada del Jabalí Tuerto',p:()=>[`Lleva tres días lloviendo sobre Valdehondo. En la posada del Jabalí Tuerto, la alcaldesa Irene Malvar se sienta frente a ti sin quitarse la capa empapada.`,`—Dos críos, Tomé y Lía, no volvieron anoche. Un pastor los vio subir hacia el molino viejo siguiendo una luz verde. Nadie se atreve a ir: allí enterraron al molinero Anselmo, y desde hace semanas se ven antorchas pequeñas entre las ruinas.`,`Deja una bolsa sobre la mesa: <em>cien monedas de oro si me traes a los niños con vida.</em>`],
 o:()=>[ckO('Preguntarle con calma qué más sabe','sk','dip',12,()=>{const g=S.g;g.f.morvan=1;g.pots++;return res('Irene baja la voz. Hace un mes expulsaron del pueblo a Morvan, el sepulturero, por abrir tumbas de noche, y juró que Valdehondo se lo pagaría. Antes de que te vayas te pone en la mano un frasquito: <b>una poción de curar heridas leves</b>.','cruce')},()=>res('Irene se impacienta y no te cuenta nada más: solo repite que cada hora cuenta.','cruce')),
  ckO('Fijarte en lo que calla','sk','ave',12,()=>{S.g.f.morvan=1;return res('Notas que evita un nombre cada vez que habla. Cuando insistes, confiesa: hace un mes echaron del pueblo a <b>Morvan</b>, el sepulturero, por profanar tumbas.','cruce')},()=>res('Si oculta algo, no sabes verlo.','cruce')),
  shopO(),
  goO('Partir hacia el molino sin perder tiempo','cruce'),
  ...(DM?[opt('Dejar este encargo y vivir otra aventura',()=>startLibre(),'La inventa el DM con IA')]:[])]},
cruce:{t:'Al pie de la colina',p:()=>['La lluvia afloja al pie de la colina. El camino se parte en dos: la senda del bosque sube recta entre robles negros; el camino de carros rodea la ladera y tardarás casi el doble.'],
 o:()=>[goO('Tomar la senda del bosque','lobo'),goO('Seguir el camino de carros','carros')]},
lobo:{t:'Ojos verdes en el bosque',p:()=>['A mitad de la subida, un lobo flaco sale de entre los helechos y te corta el paso. Tiene el pelo apelmazado y en los ojos le brilla una luz verdosa que no es natural. Gruñe con el lomo erizado, pero todavía no ataca.'],
 o:()=>{const l=[];if(['drui','expl'].includes(S.c.cls))l.push(ckO('Calmarlo con empatía salvaje','emp','',15,()=>{S.g.xp+=300;S.g.f.atajo=1;return res('Te agachas despacio y le hablas en voz baja. El lobo deja de gruñir, te olfatea la mano y echa a andar colina arriba, mirando atrás para que lo sigas. Te guía por un atajo hasta la parte trasera del molino. <b>+300 PX</b>','molino')},()=>res('El lobo enseña los colmillos y salta sobre ti.','F:lobo')));
  l.push(rO('Lanzarle tus raciones','Tiras la carne seca a un lado del camino. El lobo duda, pero el hambre puede más: se lanza sobre la comida y te deja pasar.','molino'));
  l.push(ckO('Espantarlo','sk','itm',{b:3,lab:'nivel del lobo'},()=>{S.g.xp+=300;return res('Das un paso al frente, golpeas el suelo y le gritas. El lobo retrocede con la cola entre las patas y desaparece en la espesura. <b>+300 PX</b>','molino')},()=>res('El lobo no se deja amedrentar: se lanza a por tu garganta.','F:lobo')));
  l.push(opt('Luchar',()=>startFight('lobo')));return l}},
lobo_win:{t:'Pelaje frío',p:()=>['El lobo cae de lado. Al tocarlo notas que su pelaje está frío, como el de un animal muerto hace días: alguien está jugando con magia oscura en esta colina.'],o:()=>[goO('Seguir subiendo','molino')]},
carros:{t:'El camino de carros',p:()=>['El camino es largo y está lleno de barro. Cuando por fin coronas la colina, la luna asoma entre las nubes y ves el molino: la torre torcida, las aspas rotas y el resplandor de una hoguera junto a la puerta.'],
 o:()=>[ckO('Observar desde lejos antes de acercarte','sk','avi',13,()=>res('Distingues a un goblin vigía en la ventana del primer piso. Al rato bosteza y baja a calentarse junto al fuego. Nadie te ha visto.','molino'),()=>{S.g.f.alerta=1;return res('Mientras miras, un chillido agudo rompe el silencio: un vigía goblin te ha visto desde la ventana.','molino')}),
  rO('Acercarte sin más','Caminas hacia el molino. Un chillido agudo desde la ventana te avisa de que ya no eres un secreto.','molino',()=>{S.g.f.alerta=1})]},
molino:{t:'El molino viejo',p:()=>{const f=S.g.f;return[f.atajo?'El lobo te deja tras el molino y se esfuma entre la maleza. A pocos pasos, dos goblins discuten junto a una hoguera, de espaldas a ti.':f.alerta?'Dos goblins te esperan junto a la puerta del molino, armas en mano, chillando insultos.':'Junto a la puerta del molino arde una hoguera. Dos goblins se calientan las manos: uno afila un lucero del alba y el otro roe un hueso.']},
 o:()=>{const f=S.g.f,l=[];
  if(f.atajo)l.push(opt('Caer sobre ellos por sorpresa',()=>startFight('gobS')));
  else if(!f.alerta)l.push(ckO('Acercarte en sigilo','sk','mov',{b:2,n:2,lab:'Escuchar goblin'},()=>res('Te deslizas entre las sombras hasta quedar a un paso de ellos. No te han oído.','F:gobS'),()=>res('Una piedra rueda bajo tu bota. Los goblins se giran de golpe, armas en mano.','F:gob')));
  if(f.morvan)l.push(ckO('Hacerte pasar por un enviado de Morvan','sk','eng',{b:-1,lab:'Averiguar intenciones'},()=>res('—Morvan me manda a ver cómo vigiláis —dices, con tono aburrido. Los goblins se miran, se encogen de hombros y te abren paso. «El amo está abajo, con los mocosos», gruñe uno.','molino_int'),()=>res('Uno de los goblins entrecierra los ojos: —¡Morvan no tiene amigos! —chilla, y los dos cargan contra ti.','F:gob'),{x:S.c.fav==='goblinoide'?2:0}));
  l.push(ckO('Asustarlos para que huyan','sk','itm',{b:0,lab:'nivel goblin'},()=>{S.g.xp+=200;return res('Tu grito rebota en las ruinas. Los goblins sueltan las armas y huyen colina abajo entre aullidos. <b>+200 PX</b>','molino_int')},()=>res('Los goblins se ríen, nerviosos... y atacan.','F:gob')));
  l.push(opt('Atacar',()=>startFight('gob')));return l}},
gob_win:{t:'Junto a la hoguera',p:()=>['Los goblins quedan tendidos junto al fuego. Uno lleva al cuello un amuleto de hueso tallado con una calavera sonriente. La puerta del molino está entreabierta.'],o:()=>[goO('Entrar en el molino','molino_int')]},
molino_int:{t:'Dentro del molino',p:()=>['Huele a harina podrida y a cera quemada. La gran muela de piedra está partida en dos y, en el suelo, hay una trampilla de tablas nuevas rodeada de huellas pequeñas de goblin... y de otras, de pie descalzo: de niño.',...(S.g.f.tarde?['Has descansado aquí. Desde abajo, el cántico no se ha detenido en toda la noche.']:[])],
 o:()=>{const f=S.g.f,l=[];
  const found=()=>{const g=S.g;g.f.llave=1;g.pots++;g.gold+=14};
  if(!f.busc){l.push(ckO('Registrar el molino','sk','bus',15,()=>{S.g.f.busc=1;found();return res('Entre sacos rotos encuentras el hatillo de los goblins: <b>una poción de curar heridas leves, 14 po y una llave de hierro</b> grande y nueva.','molino_int')},()=>{S.g.f.busc=1;return res('Solo encuentras ratones y harina húmeda.','molino_int')}));
   if(knownSpells(S.c).includes('detMag')&&canCast('detMag'))l.push(rO('Lanzar Detectar magia','Una tenue aura brilla bajo un montón de sacos rotos. Debajo está el hatillo de los goblins: <b>una poción de curar heridas leves, 14 po y una llave de hierro</b>.','molino_int',()=>{useSlot('detMag');S.g.f.busc=1;found()},'Conjuro de nivel 0'))}
  if(!f.tarde)l.push(rO('Descansar ocho horas',`Duermes a ratos junto a la muela, con un ojo abierto. Al alba has recuperado tus conjuros y usos diarios (+${LV(S.c)} PG). Desde abajo, el cántico no ha parado en toda la noche.`,'molino_int',()=>{rest();S.g.f.tarde=1},'Recuperas conjuros, pero los niños siguen abajo'));
  l.push(goO('Examinar la trampilla','trampilla'));return l}},
trampilla:{t:'La trampilla',p:()=>['La trampilla no tiene cerrojo. Las bisagras relucen de grasa reciente, y por la rendija sube un aire frío que huele a tierra removida.'],
 o:()=>[ckO('Buscar trampas','sk','bus',20,()=>res('Descubres un hilo finísimo atado a la trampilla. Llega hasta un tubo escondido en la viga: una trampa de dardos. Abres desde un lado, fuera de su línea de tiro, y el dardo se clava en el suelo sin tocarte.','cripta'),()=>{trap('No ves nada raro.');return S.g.res}),
  opt('Abrirla sin más',()=>trap(''))]},
cripta:{t:'La cripta',p:()=>['Unos peldaños de piedra bajan a un pasillo abovedado. A ambos lados hay nichos, y en cada nicho un esqueleto envuelto en jirones. Al fondo, una puerta de roble con herrajes nuevos. Sobre el arco de entrada, alguien grabó una inscripción hace mucho tiempo.'],
 o:()=>{const f=S.g.f,l=[];const ok=()=>{S.g.f.pass=1;S.g.f.leido=1;return res('Es una oración funeraria antigua: pide a los muertos que descansen «en nombre de Anselmo, que molió el pan de todos». Sospechas que el nombre del molinero sirve de palabra de paso.','cripta')},ko=()=>{S.g.f.leido=1;return res('Las letras están demasiado gastadas para entenderlas.','cripta')};
  if(!f.leido){l.push(ckO('Leer la inscripción','sk','rel',12,ok,ko));l.push(ckO('Descifrar la inscripción','sk','dsc',12,ok,ko))}
  l.push(f.pass?goO('Avanzar por el pasillo','pasillo'):rO('Avanzar por el pasillo','A tu paso, dos esqueletos giran la cabeza con un chasquido y salen de sus nichos, cimitarra en mano.','F:esq'));return l}},
pasillo:{t:'Huesos que despiertan',p:()=>['Dos esqueletos se agitan en sus nichos cuando te acercas. Los huesos crujen y las cuencas vacías se vuelven hacia ti.'],
 o:()=>[rO('Pronunciar «Anselmo»','Al oír el nombre, los esqueletos se quedan quietos y vuelven a recostarse en sus nichos. Pasas entre ellos conteniendo el aliento.','puerta'),opt('Destrozarlos antes de que se levanten',()=>startFight('esqS'))]},
esq_win:{t:'Polvo y huesos',p:()=>['Los huesos se desmoronan sobre las losas. Al otro lado de la puerta, el cántico se interrumpe un instante... y continúa.'],o:()=>[goO('Ir hacia la puerta','puerta')]},
puerta:{t:'La puerta de roble',p:()=>[S.g.f.alerta2?'El cántico se ha detenido. Al otro lado, alguien te espera.':'La puerta está cerrada con un candado nuevo y grueso. Al otro lado se oye una voz de hombre que canturrea en una lengua que no entiendes, y el llanto ahogado de un niño.'],
 o:()=>{const f=S.g.f,l=[];if(f.llave)l.push(rO('Usar la llave de hierro','La llave gira sin ruido. El candado cae en tu mano.','jefe'));
  l.push(ckO('Abrir el candado','sk','abr',20,()=>res('Tras un rato de trabajo paciente, el candado cede con un clic.','jefe'),()=>res('Las ganzúas resbalan. Puedes volver a intentarlo con calma.','puerta')));
  l.push(ckO('Echar la puerta abajo','ab','fue',18,()=>{S.g.f.alerta2=1;return res('La puerta revienta hacia dentro con un estruendo que hace temblar la cripta.','jefe')},()=>{S.g.f.alerta2=1;return res('La puerta cruje pero aguanta. Al otro lado, el cántico se detiene en seco.','puerta')}));return l}},
jefe:{t:'La cámara del molinero',p:()=>{const f=S.g.f;return['Velas de llama verde rodean un sarcófago abierto. En un rincón, Tomé y Lía están atados y dormidos, muy pálidos.',`Junto al sarcófago, un hombre flaco con túnica de sepulturero alza una daga de hueso${f.morvan?': es <b>Morvan</b>':''}. A su lado, ${f.tarde?'dos cadáveres se incorporan':'un cadáver se incorpora'} con movimientos torpes.`,...(f.alerta2?['—Llegas tarde —sisea él—. Te estaba esperando.']:[])]},
 o:()=>{const f=S.g.f,l=[];const sur=()=>{S.g.f.rindio=1;S.g.xp+=300};
  l.push(ckO('Convencerle de que se rinda','sk','dip',20,()=>{sur();return res('—Esto no te devolverá nada —le dices—. Suelta la daga y aún saldrás vivo de aquí. A Morvan le tiembla la mano. La daga cae al suelo... pero los muertos que alzó ya no le obedecen y siguen avanzando. <b>+300 PX</b>','F:jefeR')},()=>res('Morvan se ríe con amargura: —Valdehondo me lo quitó todo. Esta noche me devolverá algo. —Y alza las manos para lanzar un conjuro.','F:jefe')));
  l.push(ckO(f.morvan?'Intimidarle llamándole por su nombre':'Intimidarle','sk','itm',{b:3,lab:'nivel de Morvan'},()=>{sur();return res(`—${f.morvan?'Morvan':'Sepulturero'}. Todo el pueblo sabe que estás aquí —mientes—. Suéltalos o no saldrás de esta cripta. Él retrocede hasta la pared y deja caer la daga. Sus muertos, en cambio, no entienden de amenazas. <b>+300 PX</b>`,'F:jefeR')},()=>res('Morvan no se inmuta. —Aquí abajo mando yo —susurra, y alza las manos.','F:jefe'),{x:(f.morvan?2:0)+favB(S.c,'humano')}));
  l.push(opt(f.alerta2?'Atacar':'Atacar antes de que reaccione',()=>startFight(f.alerta2?'jefe':'jefeS')));return l}},
final:{t:'Amanecer en Valdehondo',enter:()=>{const g=S.g;if(!g.f.cobrado){g.f.cobrado=1;g.gold+=100;g.f.hall=findItem();memMolino(g)}},
 p:()=>{const g=S.g,f=g.f;return[f.rindio?'Atas a Morvan con sus propias cuerdas. No opone resistencia: solo mira las velas apagarse una a una.':'Morvan cae junto al sarcófago y las velas verdes se apagan todas a la vez.','Desatas a Tomé y a Lía. Despiertan aturdidos, con frío, pero vivos. Bajas la colina con un niño de cada mano mientras el cielo empieza a clarear y, por primera vez en días, deja de llover.',`En la plaza, Irene Malvar te abraza antes de acordarse de pagarte. Cumple su palabra: <b>cien monedas de oro</b>.`,...(itemOf(f.hall)?[`Entre las cosas de Morvan encontraste algo que nadie reclama: <b>${low(itemOf(f.hall).n)}</b>. ${itemOf(f.hall).t||''} Está en tu mochila.`]:[]),`Experiencia total: <b>${g.xp} PX</b>. ${LV(S.c)>=2?'Eres de <b>nivel '+LV(S.c)+'</b>. '+lvNext(g.xp,S.c):lvNext(g.xp,S.c)}`]},
 o:()=>[...(canLevel()?[opt('Subir a nivel '+(LV(S.c)+1),()=>startLevel(),'Reglas SRD 3.5')]:[]),opt(LV(S.c)>=2?'Jugar otra vez con tu personaje de nivel '+LV(S.c):'Jugar otra vez con este personaje',()=>newGame(S.g.xp),'Conservas experiencia, oro y equipo'),shopO(),...(DM?[opt('Vivir otra aventura con el DM',()=>startLibre(),'La inventa el DM con IA · conservas PX, oro y equipo')]:[]),opt('Crear otro personaje',()=>{S={screen:'create',step:0,c:newChar(),g:null};render(true)})]}
};

const FIGHTS={lobo:{en:()=>['lobo'],win:'lobo_win',map:'bosque'},gob:{en:()=>['goblin','goblin'],win:'gob_win',map:'hoguera'},gobS:{en:()=>['goblin','goblin'],win:'gob_win',sur:1,map:'hoguera'},esq:{en:()=>['esq','esq'],win:'esq_win',map:'pasillo'},esqS:{en:()=>['esq','esq'],win:'esq_win',sur:1,map:'pasillo'},
 jefe:{en:()=>S.g.f.tarde?['morvan','zombi','zombi']:['morvan','zombi'],win:'final',map:'camara'},jefeS:{en:()=>S.g.f.tarde?['morvan','zombi','zombi']:['morvan','zombi'],win:'final',sur:1,map:'camara'},jefeR:{en:()=>S.g.f.tarde?['zombi','zombi']:['zombi'],win:'final',map:'camara',off:1}};
