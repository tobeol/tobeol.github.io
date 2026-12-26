// Keeps the door itself (never the game, that lies in the drawer of index.html), so that it opens without a net.
// What is kept answers at once, and a newer one is fetched for the next time. The ranking (rank.html, rank.png) and the page with the files (game/) are none of its business: always from the net.
const BOX='door-3',OURS=['./','app.webmanifest','hero-180.png','hero-512.png'],NET=/\/(rank|game)\b/;
// Without the door itself nothing is installed: the edition before stays, and so does its box, until the net is better
addEventListener('install',e=>e.waitUntil(caches.open(BOX).then(c=>Promise.all(OURS.map((u,i)=>{const p=c.add(new Request(u,{cache:'reload'}));return i?p.catch(()=>{}):p}))).then(()=>skipWaiting())));
// The editions before answered more addresses with the door (door-1 all of them, door-2 game/): whoever came for one of those pages and got the door is sent there once more
addEventListener('activate',e=>e.waitUntil((async()=>{
 const old=(await caches.keys()).filter(k=>k!==BOX);await Promise.all(old.map(k=>caches.delete(k)));await clients.claim();
 if(old.length)for(const c of await clients.matchAll({type:'window'})){const u=new URL(c.url);if(NET.test(u.pathname)){u.search='?1';c.navigate(u.href).catch(()=>{})}} // not awaited: its own request waits for the end of this very step
})()));
addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||NET.test(u.pathname))return;
 const key=e.request.mode==='navigate'?'./':u.pathname,fresh=fetch(e.request).then(async r=>{if(r.ok)await (await caches.open(BOX)).put(key,r.clone());return r});
 e.waitUntil(fresh.catch(()=>{}));
 e.respondWith(caches.match(key).then(r=>r||fresh))
});
