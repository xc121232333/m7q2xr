const CACHE='guo-app-v3';
const CORE=['./','./index.html','./manifest.webmanifest',
  './assets/fonts/zpix.woff2','./assets/icon_hua.png',
  './assets/icons/icon-192.png','./assets/icons/icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
async function cacheFirst(req){
  const hit=await caches.match(req);
  if(hit) return hit;
  const resp=await fetch(req);
  if(resp.ok){ const c=await caches.open(CACHE); c.put(req,resp.clone()); }
  return resp;
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin) return;
  if(/\.lrc$/i.test(u.pathname)) return;
  if(/\.(mp3|mp4)$/i.test(u.pathname)){
    e.respondWith(cacheFirst(e.request).catch(()=>caches.match(e.request)));
    return;
  }
  if(e.request.mode==='navigate' || /\/index\.html$/.test(u.pathname)){
    e.respondWith((async()=>{
      try{
        const resp=await fetch(e.request,{cache:'no-store'});
        const c=await caches.open(CACHE); c.put('./index.html',resp.clone());
        return resp;
      }catch(err){
        return (await caches.match(e.request)) || (await caches.match('./index.html'));
      }
    })());
    return;
  }
  e.respondWith(cacheFirst(e.request).catch(()=>caches.match(e.request)));
});
