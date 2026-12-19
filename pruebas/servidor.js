/* Servidor estático mínimo para las pruebas. Con file:// Chromium a veces pierde
   localStorage y sessionStorage al recargar la página, y las pruebas de guardado
   fallaban al azar; con http://127.0.0.1 no pasa. Solo sirve archivos de «raiz». */
const http=require('http'),fs=require('fs'),path=require('path');
const TIPOS={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
function servir(raiz){raiz=path.resolve(raiz);
 const s=http.createServer((q,r)=>{const f=path.resolve(raiz,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));
  if(f!==raiz&&!f.startsWith(raiz+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TIPOS[path.extname(f)]||'application/octet-stream'});r.end(b)})});
 return new Promise(ok=>s.listen(0,'127.0.0.1',()=>ok({url:'http://127.0.0.1:'+s.address().port,close:()=>s.close()})))}
module.exports={servir};
