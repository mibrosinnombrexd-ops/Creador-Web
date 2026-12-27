const C='vslice-v57';
const BASE=['./','index.html','manifest.webmanifest','icono-192.png','icono-512.png'];
const EXTERNOS=/^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|unpkg\.com)$/;
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)))});
addEventListener('activate',e=>e.waitUntil(caches.keys()
 .then(k=>Promise.all(k.filter(n=>n.startsWith('vslice-')&&n!==C).map(n=>caches.delete(n))))
 .then(()=>clients.claim())));
// Primero internet (llegan las actualizaciones); sin conexión usa la copia guardada
addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 const propio=u.origin===location.origin&&u.pathname.startsWith(new URL('./',location.href).pathname);
 if(r.method!=='GET'||!(propio||EXTERNOS.test(u.hostname)))return;
 e.respondWith(fetch(r).then(res=>{
  if(res.status===200||res.type==='opaque'){const copia=res.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,copia)))}
  return res;
 }).catch(async()=>(await caches.match(r,{ignoreSearch:propio}))||(r.mode==='navigate'&&await caches.match('index.html'))||Response.error()));
});
