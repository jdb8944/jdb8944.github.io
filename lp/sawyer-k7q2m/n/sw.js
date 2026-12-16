// 촬영 노트 오프라인 저장 (설치형 웹앱)
const C='note-v2';
const fresh=new Set();
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html']).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C&&k.startsWith('note-'))await caches.delete(k);await self.clients.claim()})())});
const keyOf=req=>{const u=new URL(req.url);if(req.mode==='navigate'){u.search='';u.hash='';if(u.pathname.endsWith('/'))u.pathname+='index.html'}return u.href};
async function fromNet(req,key){const r=await fetch(req,{cache:'no-cache'});if(r&&(r.ok||r.type==='opaque')){const c=await caches.open(C);await c.put(key,r.clone())}return r}
async function swr(e,req,key){const c=await caches.open(C);const hit=await c.match(key);const net=fromNet(req,key).catch(()=>null);if(hit){e.waitUntil(net);return hit}return (await net)||new Response('',{status:504})}
async function nf(req,key){try{const r=await fromNet(req,key);if(r)return r}catch(_){}const hit=await caches.match(key);return hit||new Response('',{status:504})}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  const same=u.origin===location.origin;const fb=u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/');
  if(!same&&!fb)return;
  if(same&&/version\.txt$/.test(u.pathname))return;
  if(same&&!u.href.startsWith(self.registration.scope))return;
  const key=keyOf(req);
  if(fb){e.respondWith(caches.match(key).then(h=>h||fromNet(req,key)));return}
  if(req.mode==='navigate'){
    if(u.searchParams.has('v')){if(e.resultingClientId)fresh.add(e.resultingClientId);e.respondWith(nf(req,key));return}
    e.respondWith(swr(e,req,key));return}
  if(e.clientId&&fresh.has(e.clientId)){e.respondWith(nf(req,key));return}
  // 버전이 붙은 파일·그림은 저장된 걸 바로, 나머지는 저장된 걸 보여주고 뒤에서 새로 받기
  if(/\.(jpe?g|png|webp)$/i.test(u.pathname)||u.searchParams.has('v')){e.respondWith(caches.match(key).then(h=>h||fromNet(req,key).catch(()=>new Response('',{status:504}))));return}
  e.respondWith(swr(e,req,key));
});
// 쓰는 파일·현장 콘티 그림 미리 받아두기 (화면에서 목록을 보내줌)
const Q=[];let running=null;
async function drain(){const c=await caches.open(C);while(Q.length){const key=Q.shift();if(/version\.txt/.test(key))continue;try{if(await c.match(key))continue;const r=await fetch(key);if(r.ok)await c.put(key,r)}catch(_){Q.length=0}}}
self.addEventListener('message',e=>{const d=e.data||{};if(d.type!=='warm'||!Array.isArray(d.urls))return;
  for(const s of d.urls){try{Q.push(new URL(s,self.registration.scope).href)}catch(_){}}
  if(!running)running=drain().finally(()=>{running=null});e.waitUntil(running)});
