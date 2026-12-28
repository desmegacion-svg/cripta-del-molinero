/* Solo para la copia de prueba de la campaña: añade a la posada del principio atajos para empezar
   en cualquier capítulo, con el molino resuelto. El juego no carga este archivo; en la copia de
   prueba se incluye en index.html antes de js/main.js. */
{const o0=N.intro.o,ir=cap=>()=>{const g=S.g;g.xp=Math.max(g.xp,[1000,3000,6000][cap]);g.gold=Math.max(g.gold,115+cap*175);g.f.rindio=1;if(!g.mem.av.length)memMolino(g);if(!g.vh)vhStart();const v=g.vh,f=v.f;
  if(cap>v.cap){v.cap=cap;f.cuerpos=f.rufoLibre=1;recuerda('Rufo Tresdedos','amistoso','Contrabandista de cadáveres. Lo dejaste marchar a cambio de su libro de cuentas y te debe la vida.');promete('Rufo Tresdedos te debe la vida: prometió pagar su deuda.');gana('Casilda',1,'Sacerdotisa de la Madre del Trigo. Le devolviste los cuerpos robados.');
   if(cap>1){f.sabela=f.fiebre=f.odon=f.carta=f.hablo=f.libro=1;recuerda('Hermano Odón','aliado','Último monje de la abadía hundida, ciego. Lo sacaste de su celda.');hecho('Tiene la última carta de Anselmo a Sabela, que ella nunca recibió.')}}
  vhStart()};
 N.intro.o=()=>[...o0(),...(S.g.vh?[]:CAPS.map((q,i)=>opt(`Prueba: empezar en el capítulo ${i+1}, ${q.t}`,ir(i),`Molino resuelto · PX para subir a nivel ${q.nv}`)))]}
