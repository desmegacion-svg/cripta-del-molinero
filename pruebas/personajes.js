/* Personajes de ejemplo para las pruebas de calc() y de algunas reglas de la partida
   (descanso y furia). Los resultados esperados están en esperado.js. */
const PRUEBA_BUFOS={cmb:{},cb:{valor:1,bend:1,favor:1,armaMag:1,resist:1,def:1,prone:1,escFe:1,escudo:1}};
const PERSONAJES=[
 {id:'guerrero-humano',race:'humano',cls:'guer',c:{name:'Aldric',feats:['poder','soltura','esquiva'],ranks:{tre:4,sal:4,itm:4}},
  g:[{cmb:{},cb:{rage:0,def:1}},PRUEBA_BUFOS,{shk:2},{fat:1}]},
 {id:'mago-elfo',race:'elfo',cls:'mago',c:{name:'Sylvara',feats:['inic'],fam:'buho',spells:['rayo','detMag','luz','proy','dormir'],ranks:{cnc:4,arc:4,cdc:4,rel:4}},
  g:[{mage:true},{mage:true,cmb:{},cb:{escudo:1}}]},
 {id:'clerigo-enano',race:'enano',cls:'cler',c:{name:'Dorgan',feats:['dureza'],domain:'curacion',spells:['curarMen','orient','resist','bendecir','escFe'],ranks:{san:4}},
  g:[PRUEBA_BUFOS]},
 {id:'picaro-mediano',race:'mediano',cls:'pica',c:{name:'Pip Hojarasca',feats:['sigiloso'],ranks:{eso:4,mov:4,abr:4,inu:4,bus:4,avi:4,esc:4,eng:4,equ:4,pir:4}},
  g:[{shk:1}]},
 {id:'barbaro-humano',race:'humano',cls:'barb',c:{name:'Bruno',feats:['poder','dureza'],ranks:{tre:4,itm:4,sal:4,esc:4}},
  g:[{cmb:{},cb:{rage:1}}]},
 {id:'barbaro-semiorco-n2',race:'semiorco',cls:'barb',c:{name:'Grusk',lvl:2,hpL:[9],feats:['poder'],ranks:{tre:5,itm:5,sal:5,sup:1}},
  g:[{cmb:{},cb:{rage:1}},{cmb:{},cb:{rage:1,prone:1}},{fat:1}]},
 {id:'monje-gnomo-estricto',race:'gnomo',cls:'monk',c:{name:'Fizwin',hero:false,feats:['esquiva'],ranks:{equ:4,pir:4,sal:4,esc:4}},
  g:[{cmb:{},cb:{def:1}}]},
 {id:'paladin-semielfo-n2',race:'semielfo',cls:'pala',c:{name:'Kael',lvl:2,hpL:[6],feats:['soltura'],ranks:{dip:4,san:3,rel:2}},
  g:[PRUEBA_BUFOS]},
 {id:'druida-humano',race:'humano',cls:'drui',c:{name:'Mirela',feats:['autosuf','alerta'],spells:['resist','curarMen','orient','llama','enmar'],ranks:{nat:4,sup:4,san:4,tra:4}},
  g:[{cmb:{},cb:{resist:1}}]},
 {id:'bardo-semielfo-tirada',race:'semielfo',cls:'bard',c:{name:'Liria',method:'roll',rolls:[{t:16,ds:[6,5,5,1]},{t:14,ds:[6,4,4,2]},{t:13,ds:[5,4,4,3]},{t:12,ds:[6,3,3,1]},{t:11,ds:[4,4,3,2]},{t:9,ds:[4,3,2,1]}],assign:{car:0,des:1,con:2,int:3,sab:4,fue:5},feats:['negociador'],spells:['aturdir','resist','luz','detMag'],ranks:{itp:4,dip:4,eng:4,arc:4,esc:4,mov:4,ave:4}},
  g:[{cmb:{},cb:{valor:1}}]},
 {id:'explorador-elfo-n2',race:'elfo',cls:'expl',c:{name:'Faelan',lvl:2,hpL:[5],fav:'goblinoide',feats:['bocajarro'],ranks:{avi:5,esc:5,bus:5,sup:5,mov:5,eso:5}},
  g:[{shk:1}]},
 {id:'hechicero-gnomo',race:'gnomo',cls:'hech',c:{name:'Nimra',fam:'sapo',feats:['dureza'],spells:['rayo','acido','aturdir','resist','proy','escudo'],ranks:{cnc:4,eng:4}},
  g:[{mage:true,cmb:{},cb:{escudo:1}},{shk:2}]},
 {id:'mago-humano-estricto-n2',race:'humano',cls:'mago',c:{name:'Teodora',hero:false,lvl:2,hpL:[3],fam:'rata',feats:['vol','refl'],spells:['rayo','acido','resist','luz','proy','armMago'],ranks:{cnc:5,arc:5,cdc:5,dsc:5}},
  g:[{mage:true}]},
 {id:'clerigo-mediano-destruccion',race:'mediano',cls:'cler',c:{name:'Lila Robledo',domain:'destruccion',feats:['fort'],spells:['virtud','orient','luz','favor'],ranks:{cnc:4}},
  g:[]},
 {id:'guerrero-enano-comadreja',race:'enano',cls:'guer',c:{name:'Torvek',feats:['inic'],fam:'comadreja',base:{fue:18,con:14,des:8,sab:10,int:10,car:8},pbT:1},
  g:[]}
];

function crearPersonaje(p){const c=newChar();c.race=p.race;c.cls=p.cls;c.base={};defaultBase(c);
 const o=JSON.parse(JSON.stringify(p.c));if(o.base)o.base={...c.base,...o.base};Object.assign(c,o);return c}

function resumenCalc(c,g){const C=calc(c,g);
 return{ab:C.ab,base:C.base,m:C.m,pg:C.hpMax,ca:C.ac,toque:C.touch,desprevenido:C.ff,iniciativa:C.init,ataqueBase:C.bab,
  cuerpoACuerpo:{arma:C.mw.n,ataque:C.ma,dado:C.mw.die,dano:C.mw.st,critico:C.mw.cr,mult:C.mw.x},
  distancia:C.rw?{arma:C.rw.n,ataque:C.ra,dado:C.rw.die,dano:C.rw.st,critico:C.rw.cr,mult:C.rw.x}:null,
  salvaciones:{fortaleza:C.fo,reflejos:C.re,voluntad:C.vo},
  habilidades:Object.fromEntries(Object.entries(C.sk).map(([k,s])=>[k,{rangos:s.rk,total:s.tot,usable:s.ok,clase:s.cs}])),
  puntosHab:{gastados:C.spent,total:C.sp},penArmadura:C.acp,tamPeq:C.sm,conjuros:C.slots,ataquePoderoso:C.paOk}}

/* Simula momentos de la partida con las funciones reales del juego (newGame, rest, pAct,
   endRage, maxHp, sheetHTML). Necesita que la página de pruebas defina S y un render() vacío,
   porque main.js no se carga. */
function resumenPartida(c){
 const pgDe=h=>(/PG (-?\d+) \/ (\d+)/.exec(h)||[]).slice(1).map(Number);
 S={screen:'play',step:0,c,g:null};newGame();const g=S.g;
 g.hp=1;rest();const descanso={desde:1,pg:g.hp};
 if(c.cls!=='barb')return{descanso};
 g.hp=calc(c,g).hpMax;g.cmb={lg:[],en:[]};g.cb={};const antes=g.hp;
 pAct('rage');const enFuria={pg:g.hp,pgMax:maxHp(),hoja:pgDe(sheetHTML(c,g))};
 endRage(true);
 return{descanso,furia:{pgAntes:antes,enFuria,pgAlTerminar:g.hp}}}

function resumenPersonaje(p){const c=crearPersonaje(p),C=calc(c);
 return{id:p.id,base:resumenCalc(c,null),variantes:p.g.map(g=>({g,r:resumenCalc(c,JSON.parse(JSON.stringify(g)))})),
  usosDiarios:dailyUses(c,C.m),conjurosConocidos:knownSpells(c),hoja:sheetHTML(c,null),
  partida:resumenPartida(crearPersonaje(p))}}

function resumenTodos(){return PERSONAJES.map(resumenPersonaje)}
