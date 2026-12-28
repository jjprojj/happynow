// 화면 파일은 새것 먼저, 그림·소리는 저장해 둔 것 먼저(인터넷 없이도 실행)
const C='onetwo-1189635c',L=["./", "font/black-han-sans-korean.woff2", "font/black-han-sans-latin.woff2", "font/do-hyeon-korean.woff2", "font/do-hyeon-latin.woff2", "font/nanum-pen-script-korean.woff2", "font/nanum-pen-script-latin.woff2", "icon/icon_192.png", "icon/icon_512.png", "manifest.json"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(L.map(u=>c.add(u)))));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('onetwo-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range'))return;
 const put=x=>{if(x.status===200){const y=x.clone();caches.open(C).then(c=>c.put(r,y));}return x;};
 if(r.mode==='navigate'||/\.(js|json|html)$/.test(u.pathname))e.respondWith(fetch(r).then(put).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))));
 else e.respondWith(caches.match(r).then(m=>m||fetch(r).then(put)));});
