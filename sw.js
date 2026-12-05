const C='csa-study-v3';
const PRE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
// Cache first (fast on slow networks), refreshed in the background for the next visit.
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),ok=u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!ok)return;
  if(u.pathname.endsWith('revisao.json')){const key=u.origin+u.pathname;e.respondWith(fetch(r).then(x=>{if(x.ok){const cp=x.clone();caches.open(C).then(c=>c.put(key,cp));}return x;}).catch(()=>caches.match(key)));return;}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>{const net=fetch(r).then(x=>{if(x&&(x.ok||x.type==='opaque')){const cp=x.clone();caches.open(C).then(c=>c.put(r,cp));}return x;}).catch(()=>m||caches.match('./index.html'));return m||net;}));});
