/* Tablas de datos: razas, clases, habilidades, armas, dotes, conjuros,
   enemigos, nombres, apariencia y trasfondos. */
const AB=[['fue','Fuerza','FUE'],['des','Destreza','DES'],['con','Constitución','CON'],['int','Inteligencia','INT'],['sab','Sabiduría','SAB'],['car','Carisma','CAR']];
const ABN=Object.fromEntries(AB.map(a=>[a[0],a[1]]));

const RACES={
humano:{n:'Humano',adj:{},size:'M',vel:9,sk:{},d:'Versátiles y ambiciosos. Ganan una dote y más habilidades.',rs:['+1 dote adicional a nivel 1','+4 puntos de habilidad a nivel 1']},
enano:{n:'Enano',adj:{con:2,car:-2},size:'M',vel:6,sk:{},saveSp:2,d:'Tenaces y duros como la roca de sus montañas.',rs:['Visión en la oscuridad 18 m','+2 a las salvaciones contra conjuros y venenos','Estabilidad: +4 para resistir derribos']},
elfo:{n:'Elfo',adj:{des:2,con:-2},size:'M',vel:9,sk:{avi:2,bus:2,esc:2},sleepImm:1,d:'Gráciles y de sentidos agudos.',rs:['Visión en la penumbra','Inmune a dormir mágico; +2 contra encantamientos','+2 a Avistar, Buscar y Escuchar']},
gnomo:{n:'Gnomo',adj:{con:2,fue:-2},size:'P',vel:6,sk:{esc:2},d:'Pequeños, curiosos y resistentes.',rs:['Tamaño Pequeño: +1 a la CA y al ataque, +4 a Esconderse','Visión en la penumbra','+2 a Escuchar','+2 contra ilusiones']},
mediano:{n:'Mediano',adj:{des:2,fue:-2},size:'P',vel:6,sk:{tre:2,sal:2,mov:2,esc:2},saveAll:1,fear:2,d:'Ágiles, valientes y con suerte.',rs:['Tamaño Pequeño: +1 a la CA y al ataque, +4 a Esconderse','+1 a todas las salvaciones; +2 contra miedo','+2 a Trepar, Saltar, Moverse sigilosamente y Escuchar']},
semielfo:{n:'Semielfo',adj:{},size:'M',vel:9,sk:{avi:1,bus:1,esc:1,dip:2},sleepImm:1,d:'Entre dos mundos, diplomáticos natos.',rs:['Inmune a dormir mágico; +2 contra encantamientos','+1 a Avistar, Buscar y Escuchar','+2 a Diplomacia']},
semiorco:{n:'Semiorco',adj:{fue:2,int:-2,car:-2},size:'M',vel:9,sk:{},d:'Fuertes y feroces, a menudo marginados.',rs:['Visión en la oscuridad 18 m']}
};

const SK=[['abr','Abrir cerraduras','des',1],['ave','Averiguar intenciones','sab',0],['avi','Avistar','sab',0],['bus','Buscar','int',0],['cnc','Concentración','con',0],['arc','Conocimiento (arcano)','int',1],['nat','Conocimiento (naturaleza)','int',1],['rel','Conocimiento (religión)','int',1],['cdc','Conocimiento de conjuros','int',1],['dsc','Descifrar escritura','int',1],['dip','Diplomacia','car',0],['eng','Engañar','car',0],['equ','Equilibrio','des',0],['eso','Esconderse','des',0],['esc','Escuchar','sab',0],['itp','Interpretar','car',0],['itm','Intimidar','car',0],['inu','Inutilizar mecanismo','int',1],['mov','Moverse sigilosamente','des',0],['nad','Nadar','fue',0],['pir','Piruetas','des',1],['sal','Saltar','fue',0],['san','Sanar','sab',0],['sup','Supervivencia','sab',0],['tra','Trato con animales','car',1],['tre','Trepar','fue',0]];
const ACPS=['equ','eso','mov','pir','sal','tre','nad'];

const ARMS={
hachaGrande:{n:'Gran hacha',d:'1d12',ds:'1d10',cr:20,x:3,h:2,t:'c'},
espadaLarga:{n:'Espada larga',d:'1d8',ds:'1d6',cr:19,x:2,h:1,t:'c'},
mazaPesada:{n:'Maza pesada',d:'1d8',ds:'1d6',cr:20,x:2,h:1,t:'b'},
estoque:{n:'Estoque',d:'1d6',ds:'1d4',cr:18,x:2,h:1,t:'p'},
espadaCorta:{n:'Espada corta',d:'1d6',ds:'1d4',cr:19,x:2,h:1,t:'p'},
cimitarra:{n:'Cimitarra',d:'1d6',ds:'1d4',cr:18,x:2,h:1,t:'c'},
baston:{n:'Bastón',d:'1d6',ds:'1d4',cr:20,x:2,h:2,t:'b'},
sinArmas:{n:'Impacto sin armas',d:'1d6',ds:'1d4',cr:20,x:2,h:1,t:'b'},
daga:{n:'Daga',d:'1d4',ds:'1d3',cr:19,x:2,h:1,t:'p'},
/* solo en la tienda y en los tesoros */
mazaLigera:{n:'Maza ligera',d:'1d6',ds:'1d4',cr:20,x:2,h:1,t:'b'},
garrote:{n:'Garrote',d:'1d6',ds:'1d4',cr:20,x:2,h:1,t:'b'},
lucero:{n:'Lucero del alba',d:'1d8',ds:'1d6',cr:20,x:2,h:1,t:'b'},
lanza:{n:'Lanza',d:'1d8',ds:'1d6',cr:20,x:3,h:2,t:'p'},
hachaBatalla:{n:'Hacha de batalla',d:'1d8',ds:'1d6',cr:20,x:3,h:1,t:'c'},
martilloGuerra:{n:'Martillo de guerra',d:'1d8',ds:'1d6',cr:20,x:3,h:1,t:'b'},
espadon:{n:'Espadón',d:'2d6',ds:'1d10',cr:19,x:2,h:2,t:'c'},
arcoCorto:{n:'Arco corto',d:'1d6',ds:'1d4',cr:20,x:3,r:'arco',t:'p'},
arcoLargo:{n:'Arco largo',d:'1d8',ds:'1d6',cr:20,x:3,r:'arco',t:'p'},
ballesta:{n:'Ballesta ligera',d:'1d8',ds:'1d6',cr:19,x:2,r:'ballesta',t:'p'},
honda:{n:'Honda',d:'1d4',ds:'1d3',cr:20,x:2,r:'honda',t:'b'}
};
/* t: ligera, intermedia o pesada (las dos últimas reducen la velocidad); met: de metal; po: precio. */
const ARMOR={cuero:{n:'Armadura de cuero',ca:2,md:6,acp:0,t:'l',po:10},tachonado:{n:'Cuero tachonado',ca:3,md:5,acp:-1,t:'l',po:25,met:1},camisa:{n:'Camisa de mallas',ca:4,md:4,acp:-2,t:'l',po:100,met:1},
 pieles:{n:'Armadura de pieles',ca:3,md:4,acp:-3,t:'i',po:15},escamas:{n:'Cota de escamas',ca:4,md:3,acp:-4,t:'i',po:50,met:1},mallas:{n:'Cota de mallas',ca:5,md:2,acp:-5,t:'i',po:150,met:1},coraza:{n:'Coraza',ca:5,md:3,acp:-4,t:'i',po:200,met:1},
 bandas:{n:'Armadura de bandas',ca:6,md:1,acp:-6,t:'p',po:250,met:1},semiplacas:{n:'Media armadura',ca:7,md:0,acp:-7,t:'p',po:600,met:1},placas:{n:'Armadura completa',ca:8,md:1,acp:-6,t:'p',po:1500,met:1}};
const SHIELD={escL:{n:'Escudo ligero de madera',ca:1,acp:-1,po:3},escP:{n:'Escudo pesado de madera',ca:2,acp:-2,po:7},escA:{n:'Escudo pesado de acero',ca:2,acp:-2,po:20,met:1}};

const ALS=[['LB','Legal bueno'],['NB','Neutral bueno'],['CB','Caótico bueno'],['LN','Legal neutral'],['N','Neutral auténtico'],['CN','Caótico neutral'],['LM','Legal maligno'],['NM','Neutral maligno'],['CM','Caótico maligno']];
const ALL_AL=ALS.map(a=>a[0]);

const CL={
barb:{n:'Bárbaro',dg:12,bab:1,fo:2,re:0,vo:0,sp:4,sk:['tre','itm','sal','esc','sup','nad','tra'],kit:{m:'hachaGrande',r:'arcoCorto',arm:'tachonado'},ord:['fue','con','des','sab','car','int'],al:['NB','CB','N','CN','NM','CM'],d:'Guerrero salvaje que entra en furia.',rs:['Furia 1/día: +4 Fue, +4 Con, +2 Voluntad, −2 CA','Movimiento rápido (+3 m)']},
bard:{n:'Bardo',dg:6,bab:0,fo:0,re:2,vo:2,sp:6,key:'car',sk:['eng','tre','cnc','dsc','dip','eso','sal','arc','rel','nat','esc','mov','ave','cdc','nad','pir','equ','itp'],kit:{m:'estoque',r:'ballesta',arm:'cuero'},ord:['car','des','con','int','sab','fue'],al:['NB','CB','N','CN','NM','CM'],d:'Artista errante con magia y música.',rs:['Música de bardo: Inspirar valor (+1 al ataque y daño) 1/día; requiere 3 rangos en Interpretar','Conocimiento de bardo','Conjuros arcanos espontáneos (Carisma)']},
cler:{n:'Clérigo',dg:8,bab:0,fo:2,re:0,vo:2,sp:2,key:'sab',sk:['cnc','dip','san','arc','rel','cdc'],kit:{m:'mazaPesada',r:'ballesta',arm:'escamas',sh:'escP'},ord:['sab','con','fue','car','des','int'],al:ALL_AL,d:'Sacerdote armado con fe y conjuros divinos.',rs:['Expulsar muertos vivientes (3 + Carisma veces al día)','Lanzamiento espontáneo de Curar heridas leves','Conjuros divinos preparados (Sabiduría) y un dominio']},
drui:{n:'Druida',dg:8,bab:0,fo:2,re:0,vo:2,sp:4,key:'sab',sk:['cnc','dip','tra','san','nat','esc','avi','sup','nad','cdc'],kit:{m:'cimitarra',r:'honda',arm:'cuero',sh:'escP'},ord:['sab','con','des','int','fue','car'],al:['NB','LN','N','CN','NM'],d:'Guardián de la naturaleza con un compañero animal.',rs:['Compañero animal: un lobo que lucha a tu lado','Empatía salvaje','Conjuros divinos preparados (Sabiduría)']},
guer:{n:'Guerrero',dg:10,bab:1,fo:2,re:0,vo:0,sp:2,sk:['tre','tra','itm','sal','nad'],kit:{m:'espadaLarga',r:'arcoCorto',arm:'escamas',sh:'escP'},ord:['fue','con','des','sab','int','car'],al:ALL_AL,d:'Maestro de las armas y las armaduras.',rs:['Dote adicional de combate']},
monk:{n:'Monje',dg:8,bab:0,fo:2,re:2,vo:2,sp:4,sk:['equ','tre','cnc','dip','eso','sal','arc','rel','esc','mov','ave','avi','pir','nad','itp'],kit:{m:'sinArmas',r:'honda'},auto:['sinArmasMej','aturdidor'],ord:['sab','des','fue','con','int','car'],al:['LB','LN','LM'],d:'Artista marcial disciplinado.',rs:['Ráfaga de golpes: dos ataques con −2','Golpe aturdidor 1/día (Fortaleza CD 10 + Sab)','Bonificador de Sabiduría a la CA sin armadura','Impacto sin armas 1d6']},
pala:{n:'Paladín',dg:10,bab:1,fo:2,re:0,vo:0,sp:2,key:'sab',sk:['cnc','dip','tra','san','rel','ave'],kit:{m:'espadaLarga',r:'ballesta',arm:'escamas',sh:'escP'},ord:['fue','car','con','sab','des','int'],al:['LB'],d:'Campeón sagrado de la ley y el bien.',rs:['Aura de bien','Detectar el mal','Castigar el mal 1/día: +Car al ataque, +1 al daño']},
expl:{n:'Explorador',dg:8,bab:1,fo:2,re:2,vo:0,sp:6,key:'sab',sk:['tre','cnc','tra','san','eso','sal','nat','esc','mov','bus','avi','sup','nad'],kit:{m:'espadaLarga',r:'arcoLargo',arm:'tachonado'},ord:['des','fue','sab','con','int','car'],al:ALL_AL,d:'Rastreador y cazador de las tierras salvajes.',rs:['Enemigo predilecto: +2 al daño contra un tipo de criatura','Rastrear','Empatía salvaje']},
pica:{n:'Pícaro',dg:6,bab:0,fo:0,re:2,vo:0,sp:8,sk:['equ','eng','tre','dsc','dip','inu','eso','itm','sal','esc','mov','abr','bus','ave','avi','nad','pir','itp'],kit:{m:'espadaCorta',r:'ballesta',arm:'cuero'},ord:['des','int','con','car','sab','fue'],al:ALL_AL,d:'Experto en sigilo, trampas y golpes certeros.',rs:['Ataque furtivo +1d6 contra enemigos desprevenidos, flanqueados o tras una finta','Encontrar trampas']},
hech:{n:'Hechicero',dg:4,bab:0,fo:0,re:0,vo:2,sp:2,key:'car',sk:['cnc','arc','cdc','eng'],kit:{m:'daga',r:'ballesta'},ord:['car','des','con','int','sab','fue'],al:ALL_AL,d:'La magia corre por su sangre.',rs:['Conjuros arcanos espontáneos (Carisma)','Familiar opcional']},
mago:{n:'Mago',dg:4,bab:0,fo:0,re:0,vo:2,sp:2,key:'int',sk:['cnc','dsc','arc','rel','nat','cdc'],kit:{m:'baston',r:'ballesta'},ord:['int','des','con','sab','car','fue'],al:ALL_AL,d:'Estudioso de la magia arcana.',rs:['Conjuros arcanos preparados (Inteligencia)','Familiar opcional','Escribir pergaminos']}
};

const FT={
alerta:{n:'Alerta',t:'+2 a Avistar y Escuchar.',sk:{avi:2,esc:2}},
atletico:{n:'Atlético',t:'+2 a Trepar y Nadar.',sk:{tre:2,nad:2}},
sigiloso:{n:'Sigiloso',t:'+2 a Esconderse y Moverse sigilosamente.',sk:{eso:2,mov:2}},
persuasivo:{n:'Persuasivo',t:'+2 a Engañar e Intimidar.',sk:{eng:2,itm:2}},
negociador:{n:'Negociador',t:'+2 a Diplomacia y Averiguar intenciones.',sk:{dip:2,ave:2}},
autosuf:{n:'Autosuficiente',t:'+2 a Sanar y Supervivencia.',sk:{san:2,sup:2}},
dureza:{n:'Dureza',t:'+3 puntos de golpe.'},
fort:{n:'Gran fortaleza',t:'+2 a las salvaciones de Fortaleza.'},
refl:{n:'Reflejos rápidos',t:'+2 a las salvaciones de Reflejos.'},
vol:{n:'Voluntad de hierro',t:'+2 a las salvaciones de Voluntad.'},
inic:{n:'Iniciativa mejorada',t:'+4 a la iniciativa.',c:1},
esquiva:{n:'Esquiva',t:'+1 de esquiva a la CA. Requiere Des 13.',c:1,req:C=>C.ab.des>=13,rq:'Des 13'},
poder:{n:'Ataque poderoso',t:'Cambia −1 al ataque por +1 al daño (+2 a dos manos). Requiere Fue 13 y ataque base +1.',c:1,req:C=>C.ab.fue>=13&&C.bab>=1,rq:'Fue 13, ataque base +1'},
soltura:{n:'Soltura con un arma',t:'+1 al ataque con tu arma cuerpo a cuerpo. Requiere ataque base +1.',c:1,req:C=>C.bab>=1,rq:'ataque base +1'},
bocajarro:{n:'Disparo a bocajarro',t:'+1 al ataque y daño a distancia (hasta 9 m).',c:1},
rapido:{n:'Disparo rápido',t:'Dos disparos por ronda, cada uno con −2. Requiere Des 13 y Disparo a bocajarro.',c:1,req:C=>C.ab.des>=13&&C.has('bocajarro'),rq:'Des 13, Disparo a bocajarro'},
especial:{n:'Especialización con un arma',t:'+2 al daño con tu arma cuerpo a cuerpo. Requiere Soltura con un arma y guerrero de nivel 4.',c:1,req:C=>C.has('soltura')&&C.cls==='guer'&&C.lv>=4,rq:'Soltura con un arma, guerrero de nivel 4'}
};
const AUTOFT={sinArmasMej:'Golpe sin armas mejorado',aturdidor:'Golpe aturdidor'};

const SP={
rayo:{n:'Rayo de escarcha',lv:0,cl:['mago','hech'],of:1,t:'Ataque de toque a distancia: 1d3 de frío.'},
acido:{n:'Salpicadura de ácido',lv:0,cl:['mago','hech'],of:1,t:'Ataque de toque a distancia: 1d3 de ácido.'},
aturdir:{n:'Aturdir',lv:0,cl:['mago','hech','bard'],of:1,t:'Un humanoide de 4 DG o menos pierde su siguiente acción (Voluntad niega).'},
resist:{n:'Resistencia',lv:0,cl:['mago','hech','bard','cler','drui'],t:'+1 a tus salvaciones durante el combate.'},
luz:{n:'Luz',lv:0,cl:['mago','hech','bard','cler','drui'],t:'Un objeto brilla como una antorcha.'},
detMag:{n:'Detectar magia',lv:0,cl:['mago','hech','bard','cler','drui'],t:'Percibes auras mágicas cercanas.'},
curarMen:{n:'Curar heridas menores',lv:0,cl:['cler','drui'],t:'Cura 1 PG.'},
virtud:{n:'Virtud',lv:0,cl:['cler','drui'],t:'Ganas 1 PG temporal.'},
orient:{n:'Orientación divina',lv:0,cl:['cler','drui'],t:'+1 a tu siguiente tirada de ataque.'},
proy:{n:'Proyectil mágico',lv:1,cl:['mago','hech'],of:1,t:'Impacta siempre: 1d4+1 de fuerza.'},
dormir:{n:'Dormir',lv:1,cl:['mago','hech','bard'],of:1,t:'Duerme hasta 4 DG de criaturas vivas en 3 m a la redonda (Voluntad niega). Una criatura dormida puede ser rematada.'},
manos:{n:'Manos ardientes',lv:1,cl:['mago','hech'],of:1,t:'Cono de fuego de 4,5 m: 1d4 (Reflejos mitad).'},
armMago:{n:'Armadura de mago',lv:1,cl:['mago','hech'],t:'+4 de armadura a la CA hasta tu próximo descanso.'},
escudo:{n:'Escudo',lv:1,cl:['mago','hech'],t:'+4 de escudo a la CA durante el combate.'},
miedo:{n:'Causar miedo',lv:1,cl:['mago','hech','cler','bard'],of:1,t:'Una criatura viva de 5 DG o menos huye (Voluntad: solo queda sacudida).'},
curarLev:{n:'Curar heridas leves',lv:1,cl:['cler','drui','bard','pala'],t:'Cura 1d8+1 PG. Contra un muerto viviente, inflige ese daño (toque; Voluntad mitad).'},
bendecir:{n:'Bendecir',lv:1,cl:['cler','pala'],t:'+1 al ataque durante el combate.'},
favor:{n:'Favor divino',lv:1,cl:['cler','pala'],t:'+1 al ataque y al daño durante el combate.'},
escFe:{n:'Escudo de la fe',lv:1,cl:['cler'],t:'+2 de desvío a la CA durante el combate.'},
llama:{n:'Producir llama',lv:1,cl:['drui'],t:'Llamas en tu mano: después puedes arrojarlas cada ronda (toque a distancia, 1d6+1 de fuego).'},
enmar:{n:'Enmarañar',lv:1,cl:['drui','expl'],of:1,t:'Las plantas atrapan a los enemigos (Reflejos niega): no se mueven, −2 al ataque y a la CA.'},
colmillo:{n:'Colmillo mágico',lv:1,cl:['drui'],t:'Tu compañero animal gana +1 al ataque y al daño en este combate.'},
armaMag:{n:'Arma mágica',lv:1,cl:['pala'],t:'+1 al ataque y al daño durante el combate.'},
infligir:{n:'Infligir heridas leves',lv:1,cl:[],of:1,t:'Toque: 1d8+1 de daño (Voluntad mitad). Cura a los muertos vivientes.'},
/* Nivel 2 y 3. lvc: nivel distinto para una clase; al: descriptor de alineamiento;
   auto: nunca se elige (se conoce por clase o dominio); of: va contra un enemigo (rompe la invisibilidad). */
rayoAbr:{n:'Rayo abrasador',lv:2,cl:['mago','hech'],of:1,t:'Ataque de toque a distancia: 4d6 de fuego.'},
flecha:{n:'Flecha ácida',lv:2,cl:['mago','hech'],of:1,t:'Ataque de toque a distancia: 2d4 de ácido, y otros 2d4 en la ronda siguiente.'},
esfera:{n:'Esfera flamígera',lv:2,cl:['mago','hech','drui'],of:1,t:'Una bola de fuego ataca sola cada ronda: 2d6 (Reflejos niega). Dura 1 ronda por nivel.'},
armaEsp:{n:'Arma espiritual',lv:2,cl:['cler'],of:1,t:'Un arma de fuerza ataca sola cada ronda (ataque base + Sabiduría): 1d8+1. Dura 1 ronda por nivel.'},
sonido:{n:'Explosión de sonido',lv:2,cl:['cler','bard'],of:1,t:'1d8 en 3 m a la redonda; los vivos quedan aturdidos 1 ronda (Fortaleza niega).'},
polvo:{n:'Polvo centelleante',lv:2,cl:['mago','hech','bard'],of:1,t:'Ciega a los enemigos que estén en 3 m a la redonda 1 ronda por nivel (Voluntad niega): −2 a la CA, sin Destreza, y fallan la mitad de sus golpes.'},
inmov:{n:'Inmovilizar persona',lv:2,lvc:{mago:3,hech:3},cl:['cler','bard','mago','hech'],of:1,t:'Paraliza a un humanoide (Voluntad niega; repite la salvación cada ronda). Puedes rematarlo.'},
estallar:{n:'Estallar',lv:2,cl:['cler','bard','mago','hech'],of:1,t:'Rompe el arma de un enemigo (Voluntad niega): desde entonces pelea sin ella, con 1d3 o 1d4.'},
calentar:{n:'Calentar metal',lv:2,cl:['drui'],of:1,t:'Quema durante 7 rondas a un enemigo que lleve metal (Voluntad niega): hasta 2d4 por ronda con armadura de metal, 1 o 2 si solo lleva el arma.'},
imagen:{n:'Imagen múltiple',lv:2,cl:['mago','hech','bard'],t:'1d4+1 copias de ti confunden a los enemigos; cada golpe a una copia la destruye.'},
borroso:{n:'Contorno borroso',lv:2,cl:['mago','hech','bard'],t:'Los golpes contra ti fallan un 20 % de las veces durante el combate.'},
invis:{n:'Invisibilidad',lv:2,cl:['mago','hech','bard'],t:'Casi nunca te encuentran hasta que ataques. Ese primer ataque tiene +2 y pilla al enemigo desprevenido.'},
vidaFalsa:{n:'Vida falsa',lv:2,cl:['mago','hech'],t:'Ganas 1d10 + tu nivel de PG temporales, hasta que los pierdas o descanses.'},
auxilio:{n:'Auxilio',lv:2,cl:['cler'],t:'+1 al ataque y contra el miedo, y 1d8 + tu nivel de PG temporales, durante el combate.'},
toro:{n:'Fuerza de toro',lv:2,cl:['cler','drui','mago','hech'],t:'+4 a la Fuerza durante el combate.'},
gracia:{n:'Gracia felina',lv:2,cl:['drui','bard','mago','hech'],t:'+4 a la Destreza durante el combate (la armadura puede limitar la CA).'},
oso:{n:'Resistencia de oso',lv:2,cl:['cler','drui','mago','hech'],t:'+4 a la Constitución durante el combate: +2 PG por nivel y +2 a Fortaleza.'},
robliza:{n:'Piel robliza',lv:2,cl:['drui'],t:'+2 de armadura natural a la CA durante el combate.'},
heroismo:{n:'Heroísmo',lv:2,lvc:{mago:3,hech:3},cl:['bard','mago','hech'],t:'+2 al ataque, a las salvaciones y a las habilidades durante el combate.'},
curarMod:{n:'Curar heridas moderadas',lv:2,lvc:{drui:3},cl:['cler','bard','drui'],t:'Cura 2d8 + tu nivel de lanzador.'},
convM2:{n:'Convocar monstruo II',lv:2,cl:['cler','bard','mago','hech'],t:'Una criatura lucha a tu lado 1 ronda por nivel. Eliges cuál al lanzarlo; llega al final de la ronda.'},
convA2:{n:'Convocar aliado natural II',lv:2,cl:['drui'],t:'Un animal lucha a tu lado 1 ronda por nivel. Eliges cuál al lanzarlo; llega al final de la ronda.'},
bola:{n:'Bola de fuego',lv:3,cl:['mago','hech'],of:1,t:'1d6 de fuego por nivel en 6 m a la redonda (Reflejos mitad). Puede alcanzarte.'},
relamp:{n:'Relámpago',lv:3,cl:['mago','hech'],of:1,t:'1d6 de electricidad por nivel en línea recta desde ti (Reflejos mitad).'},
llamarRel:{n:'Llamar al relámpago',lv:3,cl:['drui'],of:1,t:'Un rayo de 3d6 a un enemigo (Reflejos mitad). Después puedes llamar otro cada ronda, uno por nivel en total.'},
luzAbr:{n:'Luz abrasadora',lv:3,cl:['cler'],of:1,t:'Ataque de toque a distancia: 1d8 cada dos niveles, o 1d6 por nivel contra muertos vivientes.'},
infligirGrav:{n:'Infligir heridas graves',lv:3,cl:['cler'],of:1,t:'Toque: 3d8 + tu nivel de daño (Voluntad mitad). Cura a los muertos vivientes.'},
contagio:{n:'Contagio',lv:3,cl:['cler','drui'],al:'M',of:1,t:'Toque a una criatura viva: pierde 1d6 de Fuerza (Fortaleza niega). Conjuro maligno.'},
vampiro:{n:'Toque vampírico',lv:3,cl:['mago','hech'],of:1,t:'Toque a una criatura viva: 1d6 cada dos niveles, y ganas esos PG como temporales.'},
despl:{n:'Desplazamiento',lv:3,cl:['mago','hech'],t:'Los golpes contra ti fallan la mitad de las veces. Dura 1 ronda por nivel.'},
acelerar:{n:'Acelerar',lv:3,cl:['mago','hech'],t:'Un ataque extra cada vez que atacas con armas, y +1 al ataque, a la CA y a Reflejos. Dura 1 ronda por nivel.'},
plegaria:{n:'Plegaria',lv:3,cl:['cler'],of:1,t:'+1 a tus ataques, daño, salvaciones y habilidades, y −1 a los de tus enemigos. Dura 1 ronda por nivel.'},
vest:{n:'Vestidura mágica',lv:3,cl:['cler'],t:'+1 a la CA de tu armadura hasta tu próximo descanso.'},
curarGrav:{n:'Curar heridas graves',lv:3,cl:['cler'],t:'Cura 3d8 + tu nivel de lanzador.'},
convM3:{n:'Convocar monstruo III',lv:3,cl:['cler','mago','hech'],t:'Una criatura más fuerte lucha a tu lado 1 ronda por nivel. Eliges cuál al lanzarlo; llega al final de la ronda.'},
convA3:{n:'Convocar aliado natural III',lv:3,cl:['drui'],t:'Un animal más fuerte lucha a tu lado 1 ronda por nivel. Eliges cuál al lanzarlo; llega al final de la ronda.'}
};
/* Nivel de un conjuro para una clase (Inmovilizar persona es 2 para el clérigo y 3 para el mago). */
const spLv=(id,cls)=>{const s=SP[id];return s.lvc&&s.lvc[cls]||s.lv};
/* Criaturas que se pueden convocar (SRD 3.5). in: conjuros; al: alineamiento del conjuro al convocarla;
   at: ataques completos [bono, daño, tipo, fuego extra]. Sin aptitudes especiales (derribo, veneno, aliento…). */
const SUM={
perroCel:{n:'Perro de monta celestial',in:['convM2'],al:'B',hp:13,ac:16,at:[[3,'1d6+3','p']]},
loboInf:{n:'Lobo infernal',in:['convM2'],al:'LM',hp:13,ac:14,at:[[3,'1d6+1','p']]},
aranaInf:{n:'Araña monstruosa infernal',in:['convM2'],al:'CM',hp:11,ac:14,at:[[4,'1d6','p']]},
osoCel:{n:'Oso negro celestial',in:['convM3'],al:'LB',hp:19,ac:13,at:[[6,'1d4+4','c'],[6,'1d4+4','c'],[1,'1d6+2','p']]},
hipoCel:{n:'Hipogrifo celestial',in:['convM3'],al:'CB',hp:25,ac:15,at:[[6,'1d4+4','c'],[6,'1d4+4','c'],[1,'1d8+2','p']]},
tierra:{n:'Elemental de tierra pequeño',in:['convM3','convA2'],al:'',hp:11,ac:17,at:[[5,'1d6+4','b']]},
can:{n:'Can del infierno',in:['convM3'],al:'LM',hp:22,ac:16,at:[[5,'1d8+1','p','1d6']]},
jabaliInf:{n:'Jabalí infernal',in:['convM3'],al:'M',hp:25,ac:16,at:[[4,'1d8+3','p']]},
osoNegro:{n:'Oso negro',in:['convA2'],al:'',hp:19,ac:13,at:[[6,'1d4+4','c'],[6,'1d4+4','c'],[1,'1d6+2','p']]},
cocodrilo:{n:'Cocodrilo',in:['convA2'],al:'',hp:22,ac:15,at:[[6,'1d12+6','b']]},
loboTer:{n:'Lobo terrible',in:['convA3'],al:'',hp:45,ac:14,at:[[11,'1d8+10','p']]},
leon:{n:'León',in:['convA3'],al:'',hp:32,ac:15,at:[[7,'1d4+5','c'],[7,'1d4+5','c'],[2,'1d8+2','p']]},
simio:{n:'Simio',in:['convA3'],al:'',hp:29,ac:14,at:[[7,'1d6+5','c'],[7,'1d6+5','c'],[2,'1d6+2','p']]}
};
const DOM={
curacion:{n:'Curación',sp:'curarLev',s2:'curarMod',s3:'curarGrav',t:'Tus curaciones suman +1 nivel de lanzador.'},
guerra:{n:'Guerra',sp:'armaMag',s2:'armaEsp',s3:'vest',t:'Soltura con un arma gratuita (+1 al ataque).'},
destruccion:{n:'Destrucción',sp:'infligir',s2:'estallar',s3:'contagio',t:'Golpe destructor 1/día: +4 al ataque y +1 al daño.'},
sol:{n:'Sol',sp:'manos',s2:'calentar',s3:'luzAbr',t:'Expulsión mayor 1/día: los muertos vivientes que expulses quedan destruidos.'}
};
const FAV=[['animal','Animales'],['goblinoide','Humanoides (goblinoides)'],['muerto','Muertos vivientes'],['humano','Humanoides (humanos)']];
const FAM={'':'Sin familiar',sapo:'Sapo (+3 PG)',gato:'Gato (+3 Moverse sigilosamente)',buho:'Búho (+3 Avistar)',murcielago:'Murciélago (+3 Escuchar)',rata:'Rata (+2 Fortaleza)',comadreja:'Comadreja (+2 Reflejos)',serpiente:'Serpiente (+3 Engañar)',lagarto:'Lagarto (+3 Trepar)'};
const FAMSK={gato:['mov',3],buho:['avi',3],murcielago:['esc',3],serpiente:['eng',3],lagarto:['tre',3]};

const EN={
lobo:{n:'Lobo',hd:2,hp:13,ac:14,tac:12,ff:12,atk:3,dmg:'1d6+1',cr:20,x:2,f:5,r:5,v:1,xp:300,type:'animal',evil:false,init:2,trip:1,fb:2,fpen:-8},
goblin:{n:'Goblin',hd:1,hp:5,ac:15,tac:12,ff:14,atk:2,dmg:'1d6',cr:20,x:2,f:3,r:1,v:-1,xp:100,type:'goblinoide',evil:true,init:1,hum:1,fb:0,fpen:0},
esq:{n:'Esqueleto',hd:1,hp:6,ac:15,tac:11,ff:14,atk:1,dmg:'1d6+1',cr:18,x:2,f:0,r:1,v:2,xp:100,type:'muerto',evil:true,init:5,und:1,dr:{n:5,t:'b',l:'contundente'},immC:1},
zombi:{n:'Zombi',hd:2,hp:16,ac:11,tac:9,ff:11,atk:2,dmg:'1d6+1',cr:20,x:2,f:0,r:-1,v:3,xp:150,type:'muerto',evil:true,init:-1,und:1,dr:{n:5,t:'c',l:'cortante'}},
morvan:{n:'Morvan',hd:2,hp:9,ac:12,tac:11,ff:11,atk:0,dmg:'1d4',cr:19,x:2,f:1,r:1,v:4,xp:300,type:'humano',evil:true,init:1,hum:1,fb:3,fpen:0},
/* Monstruos del SRD para las aventuras libres del DM con IA (VD 1/4 a 2). */
kobold:{n:'Kobold',hd:1,hp:4,ac:15,tac:12,ff:14,atk:1,dmg:'1d6-1',cr:20,x:3,f:2,r:1,v:-1,xp:75,type:'reptiliano',evil:true,init:1,hum:1,fb:-1,fpen:0},
rata:{n:'Rata gigante',hd:1,hp:5,ac:15,tac:14,ff:12,atk:4,dmg:'1d4',cr:20,x:2,f:3,r:5,v:3,xp:100,type:'animal',evil:false,init:3,fb:1,fpen:-8},
orco:{n:'Orco',hd:1,hp:5,ac:13,tac:10,ff:13,atk:4,dmg:'2d4+4',cr:18,x:2,f:3,r:0,v:-2,xp:150,type:'orco',evil:true,init:0,hum:1,fb:-1,fpen:0},
hobgoblin:{n:'Hobgoblin',hd:1,hp:6,ac:15,tac:11,ff:14,atk:2,dmg:'1d8+1',cr:19,x:2,f:4,r:1,v:-1,xp:150,type:'goblinoide',evil:true,init:1,hum:1,fb:0,fpen:0},
bandido:{n:'Bandido',hd:1,hp:6,ac:15,tac:10,ff:15,atk:2,dmg:'1d8+1',cr:19,x:2,f:3,r:0,v:-1,xp:150,type:'humano',evil:true,init:0,hum:1,fb:0,fpen:0},
gnoll:{n:'Gnoll',hd:2,hp:11,ac:15,tac:10,ff:15,atk:3,dmg:'1d8+2',cr:20,x:3,f:4,r:0,v:0,xp:300,type:'gnoll',evil:true,init:0,hum:1,fb:0,fpen:0},
arana:{n:'Araña monstruosa',hd:2,hp:11,ac:14,tac:13,ff:11,atk:4,dmg:'1d6',cr:20,x:2,f:4,r:4,v:1,xp:300,type:'sabandija',evil:false,init:3,fb:0,fpen:-8},
osgo:{n:'Osgo',hd:3,hp:16,ac:17,tac:11,ff:16,atk:5,dmg:'1d8+2',cr:20,x:2,f:2,r:4,v:1,xp:600,type:'goblinoide',evil:true,init:1,hum:1,fb:1,fpen:0}
};
/* Equipo de los enemigos que Estallar y Calentar metal pueden afectar. Fuera de EN para no cambiar las
   partidas guardadas. arma: lleva un arma que se puede romper; metal: 2 con armadura de metal, 1 solo el arma. */
const GEAR={goblin:{arma:1,metal:1},esq:{arma:1,metal:1},kobold:{arma:1,metal:1},orco:{arma:1,metal:1},hobgoblin:{arma:1,metal:1},bandido:{arma:1,metal:2},gnoll:{arma:1,metal:2},osgo:{arma:1,metal:1},morvan:{arma:1}};
const FOE_SVG={
lobo:'<path d="M12 16l10 14h20l10-14 4 22-8 16-8 6H22l-8-6-8-16z" fill="#4a4250"/><path d="M24 44q8 6 16 0l-3 10h-10z" fill="#6b6170"/><circle cx="25" cy="35" r="3" fill="#2fa696"/><circle cx="39" cy="35" r="3" fill="#2fa696"/><path d="M29 48h6l-3 4z" fill="#16121a"/>',
goblin:'<path d="M6 22l17 9M58 22l-17 9" stroke="#8a7a3a" stroke-width="8" stroke-linecap="round"/><ellipse cx="32" cy="36" rx="16" ry="18" fill="#8a7a3a"/><circle cx="26" cy="32" r="3" fill="#e2b93b"/><circle cx="38" cy="32" r="3" fill="#e2b93b"/><path d="M23 44q9 7 18 0" stroke="#2a1d22" stroke-width="2" fill="none"/><path d="M27 45l2 3 2-3M33 45l2 3 2-3" fill="#fff"/>',
esq:'<path d="M16 30a16 16 0 1 1 32 0v8l-4 4v8H20v-8l-4-4z" fill="#e4d7c0" stroke="#8d7d68"/><circle cx="25" cy="31" r="5" fill="#16121a"/><circle cx="39" cy="31" r="5" fill="#16121a"/><path d="M32 37l-3 5h6z" fill="#16121a"/><path d="M24 50v-5M29 50v-5M35 50v-5M40 50v-5" stroke="#16121a" stroke-width="2"/>',
zombi:'<path d="M18 20h28l4 13-2 17-8 8H24l-8-8-2-17z" fill="#7d8a86"/><circle cx="26" cy="33" r="3" fill="#16121a"/><circle cx="39" cy="34" r="2" fill="#16121a"/><path d="M23 47q9-3 18 1" stroke="#3b2430" stroke-width="3" fill="none"/><path d="M20 25l8 4M37 23v7M34 26h6" stroke="#3b2430" stroke-width="2"/>',
morvan:'<path d="M32 5l21 21v33H11V26z" fill="#2c2332"/><ellipse cx="32" cy="34" rx="10" ry="12" fill="#c9b6a0"/><circle cx="28" cy="32" r="2" fill="#2fa696"/><circle cx="36" cy="32" r="2" fill="#2fa696"/><path d="M28 42h8" stroke="#2a1d22" stroke-width="2"/>',
kobold:'<path d="M14 16l10 10M50 16L40 26" stroke="#9a5b3a" stroke-width="5" stroke-linecap="round"/><path d="M18 26q14-10 28 0l2 14-8 8H24l-8-8z" fill="#9a5b3a"/><path d="M26 44h12l-6 12z" fill="#9a5b3a"/><circle cx="26" cy="34" r="3" fill="#e2b93b"/><circle cx="38" cy="34" r="3" fill="#e2b93b"/><path d="M29 50l3 4 3-4" stroke="#fff" stroke-width="2" fill="none"/>',
rata:'<path d="M8 50q4-24 26-24 20 0 24 18l-6 6z" fill="#6b5a52"/><circle cx="20" cy="26" r="7" fill="#8a7268"/><circle cx="40" cy="38" r="2.5" fill="#d0414f"/><circle cx="50" cy="44" r="2" fill="#16121a"/><path d="M8 50Q2 58 12 60" stroke="#c99a8a" stroke-width="3" fill="none"/><path d="M52 47l4 4" stroke="#fff" stroke-width="2"/>',
orco:'<ellipse cx="32" cy="34" rx="17" ry="19" fill="#5f7a4a"/><path d="M15 26l-8-6M49 26l8-6" stroke="#5f7a4a" stroke-width="6" stroke-linecap="round"/><circle cx="25" cy="30" r="3" fill="#d0414f"/><circle cx="39" cy="30" r="3" fill="#d0414f"/><path d="M22 44q10 4 20 0" stroke="#2a1d22" stroke-width="2" fill="none"/><path d="M24 45l2-6 2 6M36 45l2-6 2 6" fill="#f3e7d4"/>',
hobgoblin:'<path d="M8 20l16 10M56 20L40 30" stroke="#b0602e" stroke-width="7" stroke-linecap="round"/><ellipse cx="32" cy="36" rx="16" ry="18" fill="#b0602e"/><path d="M16 26q16-14 32 0v-6q-16-10-32 0z" fill="#3a3540"/><circle cx="26" cy="34" r="3" fill="#e2b93b"/><circle cx="38" cy="34" r="3" fill="#e2b93b"/><path d="M25 46h14" stroke="#2a1d22" stroke-width="2"/>',
bandido:'<path d="M12 60V40q20-10 40 0v20z" fill="#4a3a32"/><ellipse cx="32" cy="28" rx="12" ry="14" fill="#c9a084"/><path d="M18 26q14-18 28 0l-2-6q-12-10-24 0z" fill="#2a1d22"/><path d="M20 30h24v6H20z" fill="#7a1322"/><circle cx="27" cy="27" r="2" fill="#16121a"/><circle cx="37" cy="27" r="2" fill="#16121a"/>',
gnoll:'<path d="M14 18l6 14M50 18l-6 14" stroke="#a08850" stroke-width="7" stroke-linecap="round"/><path d="M18 30q14-12 28 0l4 16-10 10H24L14 46z" fill="#a08850"/><path d="M26 42h12l-2 12h-8z" fill="#7a6438"/><circle cx="25" cy="36" r="2.5" fill="#16121a"/><circle cx="39" cy="36" r="2.5" fill="#16121a"/><circle cx="32" cy="44" r="2.5" fill="#16121a"/><path d="M22 26l3-4 3 4 4-5 4 5 3-4 3 4" stroke="#5a4830" stroke-width="2" fill="none"/>',
arana:'<g stroke="#2c2332" stroke-width="3" fill="none" stroke-linecap="round"><path d="M24 34L8 22M24 38L6 38M26 42L10 54M28 44L20 60M40 34l16-12M40 38l18 0M38 42l16 12M36 44l8 16"/></g><ellipse cx="32" cy="44" rx="10" ry="12" fill="#3a2f3e"/><circle cx="32" cy="30" r="8" fill="#4a3f4e"/><circle cx="29" cy="29" r="1.8" fill="#d0414f"/><circle cx="35" cy="29" r="1.8" fill="#d0414f"/><circle cx="32" cy="26" r="1.5" fill="#d0414f"/><path d="M30 44h4" stroke="#9e1e2c" stroke-width="3"/>',
osgo:'<ellipse cx="32" cy="36" rx="20" ry="21" fill="#7a5a3a"/><path d="M12 28l-4-10 10 6M52 28l4-10-10 6" fill="#7a5a3a"/><circle cx="25" cy="32" r="3" fill="#e2b93b"/><circle cx="39" cy="32" r="3" fill="#e2b93b"/><ellipse cx="32" cy="42" rx="6" ry="4" fill="#4a3424"/><path d="M24 50q8 4 16 0" stroke="#2a1d22" stroke-width="2" fill="none"/><path d="M14 30q18-16 36 0" stroke="#4a3424" stroke-width="3" fill="none"/>'
};

const NAMES={humano:['Aldric','Mirela','Bruno','Teodora','Iván','Selene','Ramiro','Ximena'],enano:['Dorgan','Brunhilda','Torvek','Hilda','Bárgoth','Grenda'],elfo:['Elarion','Sylvara','Thaliel','Ilyndra','Faelan','Liriel'],gnomo:['Fizwin','Nimra','Bodrik','Tila','Quillo','Pelnna'],mediano:['Pip Hojarasca','Rosa Bajacolina','Tomás Pieligero','Lila Robledo'],semielfo:['Kael','Liria','Darian','Nerea','Aiden'],semiorco:['Grusk','Ugra','Thokk','Varga','Murk']};
const LOOK={
humano:{h:[160,190],w:[55,95],a:[16,45]},enano:{h:[120,135],w:[60,90],a:[40,120]},elfo:{h:[145,170],w:[40,60],a:[110,300]},gnomo:{h:[95,110],w:[18,22],a:[40,150]},mediano:{h:[85,100],w:[14,18],a:[20,60]},semielfo:{h:[150,180],w:[45,80],a:[20,60]},semiorco:{h:[165,200],w:[70,130],a:[14,35]}};
const OJOS=['castaños','verdes','grises','azules','ámbar','negros','avellana'];
const PELO=['negro','castaño','cobrizo','rubio ceniza','canoso','rapado','pelirrojo trenzado'];
const PIEL=['clara','morena','curtida por el sol','pecosa','oliva','pálida'];
const MARCA=['Cicatriz que le parte la ceja izquierda.','Tatuaje de una golondrina en la muñeca.','Nariz rota que soldó torcida.','Un mechón completamente blanco.','Voz ronca, casi un susurro.','Siempre huele un poco a humo.','Un diente de oro que asoma al sonreír.'];
const ORIG=['Pasó la infancia en la forja de una aldea fronteriza.','Se crio en un templo, entre velas y libros de oraciones.','Sirvió tres años en la guardia del camino real.','Le expulsaron de una academia por hacer demasiadas preguntas.','Aprendió a cazar en las colinas antes que a leer.','Su familia tuvo tierras y títulos, y los perdió todos.','Durante años pasó mercancía de contrabando por la frontera.'];
const SUCE=['Un incendio se llevó su casa y a casi todos los suyos.','Debe dinero a gente que no perdona.','Cada luna nueva sueña con una puerta de piedra que no sabe abrir.','Su hermano menor desapareció hace dos inviernos.','Juró a un moribundo terminar lo que él no pudo.'];
const MOTI=['Busca redimirse de un error del que nunca habla.','Quiere que su nombre se cante en las posadas.','Necesita oro, y pronto.','Persigue un rumor sobre su verdadero origen.','Cree que una fuerza superior guía sus pasos.'];
const PERS=['Habla poco y observa mucho.','Bromea en los peores momentos.','Desconfía de quien sonríe demasiado.','No soporta ver sufrir a un animal.','Siempre cumple su palabra, aunque le cueste caro.','Es generoso hasta la imprudencia.'];
const DEI=['Aurel, el Sol Velado (luz y protección)','La Madre del Trigo (cosecha y hogar)','El Herrero Silencioso (oficio y esfuerzo)','Vey, la Errante (caminos y suerte)','La Dama de Ceniza (muerte justa y descanso)','Ninguna'];

const PB={8:0,9:1,10:2,11:3,12:4,13:5,14:6,15:8,16:10,17:13,18:16};
const ARR=[15,14,13,12,10,8];


/* PX para llegar a cada nivel (SRD 3.5): XPN[n] es lo que hace falta para el nivel n. */
const XPN=[0,0,1000,3000,6000,10000];
const LVMAX=5;
/* Ataque base: fracción del nivel (buena 1, media 3/4, mala 1/2), redondeando hacia abajo. */
const BABT={barb:1,guer:1,pala:1,expl:1,bard:.75,cler:.75,drui:.75,monk:.75,pica:.75,hech:.5,mago:.5};

/* Dotes por nivel (SRD 3.5): una general a nivel 1 y cada 3 niveles; las adicionales de
   guerrero (de combate) a nivel 1 y en cada nivel par; +1 a una característica cada 4 niveles. */
const genAt=L=>1+Math.floor(L/3);
const bonAt=(cls,L)=>cls==='guer'?1+Math.floor(L/2):0;
const incAt=L=>Math.floor(L/4);

/* Conjuros por día, por nivel del personaje (fila n−1) y nivel de conjuro (0, 1, 2, 3).
   Sin valor: la clase aún no tiene ese nivel de conjuro; 0: solo los extra por característica alta. */
const SPD={
 mago:[[3,1],[4,2],[4,2,1],[4,3,2],[4,3,2,1]],
 hech:[[5,3],[6,4],[6,5],[6,6,3],[6,6,4]],
 cler:[[3,1],[4,2],[4,2,1],[5,3,2],[5,3,2,1]],
 drui:[[3,1],[4,2],[4,2,1],[5,3,2],[5,3,2,1]],
 bard:[[2],[3,0],[3,1],[3,2,0],[3,3,1]],
 pala:[null,null,null,[null,0],[null,0]],
 expl:[null,null,null,[null,0],[null,0]]};
/* Conjuros conocidos de los lanzadores espontáneos (hechicero y bardo). */
const SPK={hech:[[4,2],[5,2],[5,3],[6,3,1],[6,4,2]],bard:[[4],[5,2],[6,3],[6,3,2],[6,4,3]]};

const RS2={barb:['Esquiva asombrosa: conservas tu Destreza a la CA aunque te pillen desprevenido'],
 bard:['Música de bardo 2/día','Aprendes conjuros de nivel 1 (para lanzarlos a nivel 2 necesitas Carisma 12 o más)'],
 cler:['Más conjuros: 4 de nivel 0 y 2 de nivel 1, más el de dominio','Expulsas como clérigo de nivel 2','Nivel de lanzador 2: curas 1d8+2'],
 drui:['Paso forestal','Más conjuros: 4 de nivel 0 y 2 de nivel 1','Nivel de lanzador 2: Producir llama hace 1d6+2'],
 guer:['Dote adicional de combate'],
 monk:['Evasión: si salvas por Reflejos contra un efecto de mitad de daño, no recibes nada','Dote adicional: Desviar flechas','Golpe aturdidor 2/día, CD 11 + Sabiduría'],
 pala:['Gracia divina: sumas tu Carisma a las salvaciones','Imposición de manos: curas Carisma × 2 PG al día','Castigar el mal: +2 al daño'],
 expl:['Estilo de combate (tiro con arco): Disparo rápido, dos disparos a −2'],
 pica:['Evasión: si salvas por Reflejos contra un efecto de mitad de daño, no recibes nada'],
 hech:['Más conjuros: 6 de nivel 0 y 4 de nivel 1; conoces 5 y 2'],
 mago:['Más conjuros: 4 de nivel 0 y 2 de nivel 1; añades conjuros a tu libro']};

/* Rasgos de clase de los niveles 3 a 5. Una entrada {r,t} sustituye a los rasgos anteriores
   que empiezan por r (por ejemplo, «Furia 1/día» pasa a «Furia 2/día»). Los rasgos que el juego
   no puede usar (no hay aliados humanos ni viajes) se muestran con SE. */
const SE=' (sin efecto en este juego)';
const RSL={
 barb:{3:['Sentido de las trampas +1: +1 a la CA y a los Reflejos contra trampas'],
  4:[{r:'Furia 1/día',t:'Furia 2/día: +4 Fue, +4 Con, +2 Voluntad, −2 CA'}],
  5:['Esquiva asombrosa mejorada: no se te puede flanquear']},
 bard:{3:[{r:'Música de bardo 2/día',t:'Música de bardo 3/día'},'Inspirar competencia: +2 a las pruebas de habilidad de un aliado'+SE],
  4:[{r:'Música de bardo 3/día',t:'Música de bardo 4/día'}],
  5:[{r:'Música de bardo 4/día',t:'Música de bardo 5/día'}]},
 cler:{3:[{r:'Expulsas como',t:'Expulsas como clérigo de nivel 3'},{r:'Nivel de lanzador',t:'Nivel de lanzador 3: curas 1d8+3'}],
  4:[{r:'Expulsas como',t:'Expulsas como clérigo de nivel 4'},{r:'Nivel de lanzador',t:'Nivel de lanzador 4: curas 1d8+4'}],
  5:[{r:'Expulsas como',t:'Expulsas como clérigo de nivel 5'},{r:'Nivel de lanzador',t:'Nivel de lanzador 5: curas 1d8+5'}]},
 drui:{3:['Rastro invisible: no dejas huellas en la naturaleza'+SE,'Compañero animal mejorado: tu lobo tiene 26 PG, +6 al ataque, 1d6+3 de daño y CA 17',{r:'Nivel de lanzador',t:'Nivel de lanzador 3: Producir llama hace 1d6+3'}],
  4:['Resistir la tentación de la naturaleza: +4 contra las aptitudes de los feéricos'+SE,{r:'Nivel de lanzador',t:'Nivel de lanzador 4: Producir llama hace 1d6+4'}],
  5:['Forma salvaje 1/día'+SE,{r:'Nivel de lanzador',t:'Nivel de lanzador 5: Producir llama hace 1d6+5'}]},
 guer:{4:[{r:'Dote adicional de combate',t:'Dotes adicionales de combate a nivel 1, 2 y 4'}]},
 monk:{3:['Movimiento rápido (+3 m)','Mente en calma: +2 a las salvaciones contra encantamientos'+SE,{r:'Golpe aturdidor',t:'Golpe aturdidor 3/día, CD 11 + Sabiduría'}],
  4:[{r:'Impacto sin armas',t:'Impacto sin armas 1d8 (1d6 si eres Pequeño)'},{r:'Golpe aturdidor',t:'Golpe aturdidor 4/día, CD 12 + Sabiduría'},'Golpe ki: tus impactos sin armas cuentan como mágicos'+SE,'Caída lenta (6 m)'+SE],
  5:[{r:'Ráfaga de golpes',t:'Ráfaga de golpes: dos ataques con −1'},{r:'Bonificador de Sabiduría a la CA',t:'Bonificador de Sabiduría a la CA sin armadura, y +1 más'},{r:'Golpe aturdidor',t:'Golpe aturdidor 5/día, CD 12 + Sabiduría'},'Pureza corporal: inmune a las enfermedades'+SE]},
 pala:{3:['Aura de valor: inmune al miedo','Salud divina: inmune a las enfermedades'+SE,{r:'Imposición de manos',t:'Imposición de manos: curas Carisma × 3 PG al día'},{r:'Castigar el mal',t:'Castigar el mal 1/día: +Car al ataque, +3 al daño'}],
  4:[{r:'Imposición de manos',t:'Imposición de manos: curas Carisma × 4 PG al día'},{r:'Castigar el mal',t:'Castigar el mal 1/día: +Car al ataque, +4 al daño'},'Expulsar muertos vivientes como un clérigo de nivel 1 (3 + Carisma veces al día)','Conjuros divinos preparados (Sabiduría): a nivel 4 y 5 solo los espacios extra por Sabiduría alta (12 o más)'],
  5:[{r:'Imposición de manos',t:'Imposición de manos: curas Carisma × 5 PG al día'},{r:'Castigar el mal',t:'Castigar el mal 2/día: +Car al ataque, +5 al daño'},{r:'Expulsar muertos vivientes',t:'Expulsar muertos vivientes como un clérigo de nivel 2 (3 + Carisma veces al día)'},'Montura especial'+SE]},
 expl:{3:['Aguante: +4 para resistir el cansancio y la marcha forzada'+SE],
  4:['Compañero animal'+SE,'Conjuros divinos preparados (Sabiduría): a nivel 4 y 5 solo los espacios extra por Sabiduría alta (12 o más)'],
  5:[{r:'Enemigo predilecto',t:'Enemigos predilectos: dos tipos de criatura, +4 al daño contra uno y +2 contra el otro'}]},
 pica:{3:[{r:'Ataque furtivo',t:'Ataque furtivo +2d6 contra enemigos desprevenidos o tras una finta'},'Sentido de las trampas +1: +1 a la CA y a los Reflejos contra trampas'],
  4:['Esquiva asombrosa: conservas tu Destreza a la CA aunque te pillen desprevenido'],
  5:[{r:'Ataque furtivo',t:'Ataque furtivo +3d6 contra enemigos desprevenidos o tras una finta'}]},
 hech:{},
 mago:{5:['Dote adicional de mago (metamágica o de creación de objetos)'+SE]}};
