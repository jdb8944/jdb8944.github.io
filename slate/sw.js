// 인터넷이 되면 항상 새 버전을 먼저 받고, 안 되면 저장본으로 엶
const CACHE='slate-v42';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-512.png','./lib/mqtt.min.js','./lib/qrcode.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const sameOrigin=new URL(r.url).origin===location.origin;
  if(sameOrigin){
    // 페이지·아이콘: 네트워크 먼저 (새 버전 바로 반영), 실패하면 저장본
    e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(h=>h||caches.match('./index.html'))));
  }else{
    // 글꼴: 저장본 먼저
    e.respondWith(caches.match(r).then(h=>h||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})));
  }
});
