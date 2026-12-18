const V='icf-finder-32',A=['./','index.html','style.css','core.js','meter.js','sun.js','mag.js','tz.js','sunx.js','leaflet.js','leaflet.css','gl.js','draw.js','app.js','sound.wav','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('icf-finder')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// 인터넷이 되면 새 버전, 안 되면 저장본
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(V);try{const r=await fetch(e.request,{cache:'no-cache',signal:AbortSignal.timeout(2500)});if(r.ok)c.put(e.request,r.clone());return r}
 catch{return await c.match(e.request,{ignoreSearch:true})||await c.match('index.html')}})())});
