# La cripta del molinero

Juego de rol en solitario para el navegador, con reglas de la edición 3.5 (SRD).
Creas un personaje de nivel 1 (raza, clase, características, habilidades, dotes,
conjuros y trasfondo) y juegas una aventura de fantasía oscura en un molino y una
cripta, con pruebas de habilidad, combate por turnos y dados 3D. Con la experiencia
subes de nivel, de uno en uno, hasta el 5 (1000, 3000, 6000 y 10000 PX).

## Cómo jugar

- **En GitHub Pages:** publica la rama con Pages y abre la dirección del sitio.
- **En tu ordenador:** descarga el repositorio y abre `index.html` en el navegador.

No hace falta instalar nada ni compilar. Las partidas se guardan solas en el navegador
(`localStorage`); en «Partidas» se cambia de una a otra y se hace una copia de seguridad.

Los dados 3D cargan three.js y cannon.js desde cdnjs. Si no se pueden cargar, el
juego pasa al modo de dados simple. También puedes elegir el modo simple, o apagar
la animación, desde el panel de dados.

## Qué hay en cada archivo

| Archivo | Contenido |
| --- | --- |
| `index.html` | La estructura de la página: cabecera con la ilustración del molino, el contenedor del juego y la carga de los scripts |
| `css/estilos.css` | Todos los estilos |
| `js/datos.js` | Las tablas: razas, clases, habilidades, armas, armaduras, dotes, conjuros, dominios, familiares, enemigos y sus dibujos, nombres, apariencia, trasfondos, rasgos de clase, conjuros por día y dotes por nivel (1 a 5) y PX por nivel |
| `js/reglas.js` | Utilidades y reglas: dados (`d`, `dice`), modificadores, `calc` (la hoja derivada del personaje), espacios de conjuro, ataque base, salvaciones, usos diarios y lanzamiento de conjuros |
| `js/creacion.js` | La creación del personaje: los ocho pasos, la validación, la vista previa y la hoja de personaje |
| `js/aventura.js` | El estado de la partida, las opciones y pruebas de cada escena, las escenas de la aventura (`N`) y los combates de cada escena (`FIGHTS`) |
| `js/combate.js` | El combate por turnos: iniciativa, ataques, conjuros, acciones especiales, turno de los enemigos, Morvan y la pantalla de combate |
| `js/conjuros.js` | Los conjuros de nivel 2 y 3: efectos en combate, criaturas convocadas (`SUM`, en `datos.js`), conjuros que se conocen por clase o dominio y la elección de conjuros pendientes |
| `js/mapa.js` | Los mapas con casillas: terreno (`TER`), distancias, línea de efecto y cobertura, los mapas de la aventura (`MAPS`), la lectura y corrección de los que dibuja el DM y el dibujo en SVG |
| `js/tactica.js` | El combate con posiciones: movimiento, carga, retirada, ataques de oportunidad, flanqueo, alcance y áreas de los conjuros, y la táctica de enemigos (`TAC`) y aliados |
| `js/memoria.js` | La memoria del DM entre aventuras (`g.mem`) y el «Diario» que ve el jugador |
| `js/partidas.js` | Varias partidas guardadas, copia de seguridad (exportar y recuperar) y la crónica y las notas del «Diario» |
| `js/logros.js` | Los logros (`LOGROS`): condiciones, avisos y pantalla |
| `js/nivel.js` | La subida de nivel (pantalla de subida para cualquier nivel hasta el 5) |
| `js/dados3d.js` | El modo de dados (3D, simple o apagado) y el módulo `D3` de dados 3D con física |
| `js/dm.js` | El DM con IA: cuadro de texto libre en cada escena; Claude narra y da voz a los PNJ, y el juego tira los dados y limita lo que puede cambiar (salidas, PX y daño). Solo aparece dentro de Claude |
| `js/libre.js` | La aventura libre: el DM con IA inventa una aventura escena a escena (opciones, PNJ, encuentros con monstruos del SRD, tesoro, descanso y final), con los límites que pone el juego |
| `js/main.js` | El estado global, la pantalla de juego, `render`, los eventos y el arranque |
| `pruebas/` | Pruebas (ver abajo) |

Los scripts son archivos normales (sin módulos ni compilación) y comparten las
mismas variables globales. Por eso **el orden de carga en `index.html` importa**:
`datos.js` va primero y `main.js` el último, porque es el que arranca el juego.

## Pruebas

- **`pruebas/index.html`**: ábrelo en el navegador. Calcula la hoja de 27 personajes
  de ejemplo (todas las clases y razas, con variantes de nivel 2 a 5, modo estricto y
  bonificadores de combate) y compara PG, CA, ataques, salvaciones y habilidades con
  los resultados guardados en `pruebas/esperado.js`. Esos resultados se generaron
  con la versión original del juego, la de un solo archivo.
- **`pruebas/ejecutar.js`** (opcional, necesita Node y Playwright): ejecuta lo
  anterior en un navegador sin interfaz y juega partidas automáticas. Con
  `--original <archivo.html>` compara pantalla a pantalla con otra versión del juego,
  con el mismo azar. También sube a cuatro personajes de nivel 1 a 5 desde la
  pantalla de subida, con un combate en cada nivel.

- **`pruebas/conjuros.js`** (opcional, igual que el anterior): comprueba con dados fijados
  los conjuros de nivel 2 y 3, los espacios de dominio y las partidas guardadas de antes,
  y juega combates al azar en los que se lanzan todos.

- **`pruebas/mapas.js`** (opcional, igual que los anteriores): comprueba con dados fijados las
  reglas de posición, los mapas del DM y la memoria, y juega combates al azar en todos los mapas.

- **`pruebas/partidas.js`** (opcional, igual que los anteriores): comprueba que la partida de antes
  se conserva, cambiar de partida, la copia de seguridad, la crónica y los logros.

Si cambias una regla a propósito, los resultados esperados dejarán de coincidir:
revisa las diferencias y regenera `pruebas/esperado.js` con
`node pruebas/ejecutar.js --generar`.

## DM con IA

Dentro de Claude, el juego puede usar a Claude como Dungeon Master (capacidad
`sample` del artefacto; fuera de Claude no aparece):

- **Modo mixto** (`js/dm.js`): en cada escena de la aventura del molino puedes escribir
  lo que haces o dices. Claude narra y da voz a los PNJ; lo que descubres desbloquea opciones.
- **Memoria** (`js/memoria.js`): con la herramienta «recordar», el DM guarda personas y su
  actitud, promesas y consecuencias, que pasan de una aventura a otra del mismo personaje.
  Se ven en el «Diario». Dentro de cada aventura recibe además una crónica con una frase por turno.
- **Escenarios** (`js/mapa.js`): en la aventura libre dibuja cada lugar como un mapa de casillas
  con puntos de interés. El juego lo valida (tamaño, que se llegue a todo), le pide otro si está
  mal y lo usa también para los combates.
- **Aventura libre** (`js/libre.js`): desde la posada o al terminar la aventura, Claude
  inventa una aventura nueva. Propone opciones, elige los encuentros entre los monstruos
  del SRD de `EN` y da tesoro.

En los dos casos el juego tira los dados con los bonos reales del personaje y limita lo
que Claude puede cambiar (salidas, PX, oro, pociones, daño, descanso y dificultad de los
encuentros). `node pruebas/dm-ia.js` lo prueba con un Claude simulado.

## Partidas, diario y logros

- La partida abierta se guarda en `cripta35-v1`, como siempre, y cada partida además en
  `cripta35-p-<id>`. Una partida de una versión anterior entra sola en la lista al abrirla.
- Lo que no debe perderse al «Volver a intentarlo» ni al empezar otra aventura va en `S.pt`
  (crónica, notas y cuentas para los logros). Se copia todo `S`, así que los datos que se añadan
  a la partida entran solos en la copia de seguridad.
- Para que una escena nueva salga en la crónica, añade su frase a `CRO`; las aventuras se
  cierran con `memAdv`, que también cierra el capítulo.
- Los logros van aparte, en `cripta35-logros`, y se comprueban mirando el estado guardado: para
  añadir uno basta con una línea en `LOGROS`.
- Una copia recuperada nunca sustituye a una partida, y su texto se limpia antes de usarlo.

## Combate con casillas

Cada casilla mide 1,5 m. En tu turno tienes un movimiento y una acción, en el orden que quieras,
o una acción que gasta el turno (cargar, retirarse, doble movimiento, ráfaga). Toca una casilla
para ver cómo llegar y si provocas ataques; toca otra vez para ir. Los conjuros de área se apuntan
en el mapa y pueden alcanzarte.

Simplificaciones: todas las criaturas ocupan una casilla; tus aliados se mueven solos, buscando
flanquear, y no hacen ni provocan ataques de oportunidad; las áreas de radio se centran en una
casilla y no en una intersección; el arma espiritual, la esfera flamígera y quien huye no se
mueven por el mapa. Los combates guardados antes de los mapas se terminan sin mapa.
