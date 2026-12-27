'use strict';
// Only remember static assets from this app. Imported scores stay in IndexedDB.
const base=self.registration.scope, cacheName='puya-static-'+base;
function asset(url){
  if(!url.startsWith(base))return;
  const path=new URL(url).pathname.slice(new URL(base).pathname.length);
  if(!path||path==='index.html')return base;
  if(/^(?:[a-z-]+\.(?:js|css|svg)|samples\/\d+\.js|vendor\/(?:opensheetmusicdisplay\.min\.js|fflate\/umd\/index\.js|bravura\/[\w-]+\.woff2))$/.test(path))return url
}
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// Populate from this visit's HTTP cache without fetching an unopened feature.
self.addEventListener('message',e=>{
  if(e.data?.type!=='remember')return;
  e.waitUntil(caches.open(cacheName).then(cache=>Promise.allSettled(
    [...new Set(e.data.urls)].filter(url=>asset(url)).map(async url=>{
      const response=await fetch(url,{mode:'same-origin',cache:'only-if-cached'});
      if(response.ok)await cache.put(asset(url),response)
    })
  )))
});
self.addEventListener('fetch',e=>{
  const req=e.request,key=asset(req.url);
  if(!key||req.method!=='GET'||req.headers.has('range'))return;
  // Use the browser's normal update policy, falling back to the last good copy offline.
  const network=fetch(req);
  e.respondWith(network.catch(async err=>{
    const saved=await caches.match(key,{cacheName});
    if(saved)return saved;
    throw err
  }));
  e.waitUntil(network.then(async res=>{
    if(res.ok&&!res.redirected){
      const copy=res.clone();
      await (await caches.open(cacheName)).put(key,copy)
    }
  }).catch(()=>{}))
});
