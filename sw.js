// Keeps the door itself (never the game, that lies in the drawer of index.html), so that it opens without a net.
// What is kept answers at once, and a newer one is fetched for the next time.
const BOX='door-1',OURS=['./','app.webmanifest','icon-180.png','icon-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(BOX).then(c=>Promise.all(OURS.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const key=e.request.mode==='navigate'?'./':u.pathname,fresh=fetch(e.request).then(async r=>{if(r.ok)await (await caches.open(BOX)).put(key,r.clone());return r});
 e.waitUntil(fresh.catch(()=>{}));
 e.respondWith(caches.match(key).then(r=>r||fresh))
});
