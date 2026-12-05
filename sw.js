const C='csa-study-v4';
const PRE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
const sig=x=>x.headers.get('etag')||x.headers.get('last-modified')||'';
// Feed: network first, cached copy as fallback. Everything else: cache first, refreshed in the background.
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),same=u.origin===location.origin;if(!(same||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
  if(same&&u.pathname.endsWith('revisao.json')){const key=u.origin+u.pathname;e.respondWith(fetch(r).then(x=>{if(x.ok){const cp=x.clone();caches.open(C).then(c=>c.put(key,cp));}return x;}).catch(()=>caches.match(key)));return;}
  const isDoc=same&&(u.pathname.endsWith('/')||u.pathname.endsWith('index.html'));
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>{const net=fetch(r).then(x=>{if(x&&(x.ok||x.type==='opaque')){const cp=x.clone();caches.open(C).then(c=>c.put(r,cp));
      if(m&&isDoc&&x.ok&&sig(x)&&sig(m)&&sig(x)!==sig(m))self.clients.matchAll().then(cl=>cl.forEach(c=>c.postMessage({type:'updated'})));}return x;}).catch(()=>m||caches.match('./index.html'));return m||net;}));});