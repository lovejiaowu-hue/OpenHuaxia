/* OpenHuaxia PWA 1.0 — core culture pages only */
const CACHE = 'openhuaxia-core-v1';
const SCOPE = new URL(self.registration.scope);
const CORE = [
  "./",
  "index.html",
  "upper.html",
  "ming.html",
  "lower.html",
  "extra.html",
  "revival.html",
  "workshop.html",
  "library.html",
  "about.html",
  "css/site.css",
  "css/pwa.css",
  "js/site.js",
  "js/pwa.js",
  "manifest.webmanifest",
  "offline.html",
  "assets/pwa/icon-180.png",
  "assets/pwa/icon-192.png",
  "assets/pwa/icon-512.png",
  "assets/v02/hero.webp",
  "assets/v02/history.webp",
  "assets/v02/ming.webp",
  "assets/v02/modern-history.webp",
  "assets/v02/new-ming.webp",
  "assets/v02/revival.webp",
  "assets/v02/instrument.webp",
  "assets/v02/sunset.webp"
];
const urls = new Set(CORE.map(p=>new URL(p,SCOPE).pathname));
const canonical = u=>new URL(u.pathname,SCOPE.origin).href;
self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(CORE.map(p=>new Request(new URL(p,SCOPE),{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith('openhuaxia-core-')&&k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
async function networkFirst(request,url){
  const cache=await caches.open(CACHE);
  const key=canonical(url);
  try {
    const response=await fetch(request,{cache:'no-cache'});
    if(response.ok && !response.redirected && response.type==='basic'){
      try { await cache.put(key,response.clone()); } catch(e) { /* quota: keep online response */ }
    }
    if(response.status>=500) return (await cache.match(key)) || response;
    return response;
  } catch(e){
    return (await cache.match(key)) || (request.mode==='navigate' ? await cache.match(new URL('offline.html',SCOPE)) : Response.error());
  }
}
self.addEventListener('fetch',event=>{
  const request=event.request, url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==SCOPE.origin||!url.pathname.startsWith(SCOPE.pathname)||request.headers.has('range')) return;
  if(urls.has(url.pathname)){
    // Ignore query only for known static culture resources; no exhibit data cached.
    event.respondWith(networkFirst(request,url));
  } else if(request.mode==='navigate'){
    event.respondWith(fetch(request).catch(async()=> (await caches.match(new URL('offline.html',SCOPE),{cacheName:CACHE})) || Response.error()));
  }
});
