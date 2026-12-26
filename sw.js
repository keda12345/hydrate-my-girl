const prefix='garden:'+self.registration.scope+':',key=prefix+'1798253920331'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(["./","./index.html","./icon-192.png","./icon-512.png","./manifest.webmanifest","./assets/index-Bzkun0d0.css","./assets/index-fo7TmHsU.js","./assets/Mailbox-x3EtoPDY.js"])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==key).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(key).then(async c=>await c.match(e.request,{ignoreSearch:true,ignoreVary:true})||fetch(e.request)))}
self.onnotificationclick=e=>{e.notification.close();e.waitUntil(clients.openWindow('./'))}