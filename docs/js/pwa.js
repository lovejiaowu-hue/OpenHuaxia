/* OpenHuaxia PWA — progressive enhancement */
(function(){
  'use strict';
  const script=document.currentScript;
  const root=new URL('../',script.src);
  const cacheName='openhuaxia-core-v1';
  const core=["./","index.html","upper.html","ming.html","lower.html","extra.html","revival.html","workshop.html","library.html","about.html","css/site.css","css/pwa.css","js/site.js","js/pwa.js","manifest.webmanifest","offline.html","assets/pwa/icon-180.png","assets/pwa/icon-192.png","assets/pwa/icon-512.png","assets/v02/hero.webp","assets/v02/history.webp","assets/v02/ming.webp","assets/v02/modern-history.webp","assets/v02/new-ming.webp","assets/v02/revival.webp","assets/v02/instrument.webp","assets/v02/sunset.webp"];
  const host=document.querySelector('footer')||document.body;
  const note=document.createElement('p');
  note.className='pwa-note';
  note.setAttribute('role','status');
  const standalone=window.matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const status=document.createElement('span');
  note.appendChild(status);
  if(!standalone && apple){
    const hint=document.createElement('span');
    hint.textContent=' · Safari 分享 → 添加到主屏幕 → 作为 Web App 打开';
    note.appendChild(hint);
  }
  host.appendChild(note);
  if(!('serviceWorker' in navigator)||!('caches' in window)||!window.isSecureContext){
    status.textContent='当前浏览器不支持离线阅读';
    return;
  }
  const refresh=async()=>{
    try{
      const cache=await caches.open(cacheName);
      const ready=(await Promise.all(core.map(p=>cache.match(new URL(p,root))))).every(Boolean);
      status.textContent=ready && navigator.serviceWorker.controller
        ? (navigator.onLine?'核心文化页面已可离线阅读':'离线阅读中 · 数字展品需联网')
        : '正在准备离线阅读资源…';
    }catch(e){status.textContent='离线存储不可用，请联网阅读';}
  };
  status.textContent='正在准备离线阅读资源…';
  navigator.serviceWorker.addEventListener('controllerchange',refresh);
  window.addEventListener('online',refresh);
  window.addEventListener('offline',refresh);
  navigator.serviceWorker.register(new URL('sw.js',root),{scope:root.pathname,updateViaCache:'none'})
    .then(reg=>{if(reg.installing) reg.installing.addEventListener('statechange',()=>{if(reg.installing?.state==='redundant') status.textContent='离线资源准备失败，请联网重新打开';});return navigator.serviceWorker.ready;})
    .then(refresh).catch(()=>{status.textContent='离线资源准备失败，请联网重新打开';});
})();
