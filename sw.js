const prefix = 'garden:' + self.registration.scope + ':';
const key = prefix + '1798347146870';
self.oninstall = event => {
  const requests = ["./","./index.html","./icon-192.png","./icon-512.png","./manifest.webmanifest","./assets/index-B5ocqtl9.js","./assets/index-K5EdhuQa.css","./assets/Mailbox-CGDX0ucL.js","./assets/pour-DKrGqQYa.wav"].map(path => new Request(path, { cache: 'reload' }));
  event.waitUntil(caches.open(key).then(cache => cache.addAll(requests)).then(() => self.skipWaiting()));
};
self.onactivate = event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(name => name.startsWith(prefix) && name !== key).map(name => caches.delete(name))
  )).then(() => clients.claim()));
};
self.onfetch = event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(key);
    if (request.mode === 'navigate') {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      try {
        const online = await fetch(request, { cache: 'no-cache', signal: controller.signal });
        if (online.ok || online.status < 500) return online;
      } catch {
        // The previously installed app remains available offline.
      } finally {
        clearTimeout(timeout);
      }
      return await cache.match('./index.html', { ignoreVary: true }) || Response.error();
    }
    return await cache.match(request, { ignoreSearch: true, ignoreVary: true }) || fetch(request);
  })());
};
self.onpush = event => {
  event.waitUntil(self.registration.showNotification('一口花园有一封新来信', {
    icon: new URL('icon-192.png', self.registration.scope).href,
    data: { inbox: true },
    tag: 'garden-inbox'
  }));
};
self.onnotificationclick = event => {
  event.notification.close();
  const target = new URL(event.notification.data?.inbox ? './?inbox=1' : './', self.registration.scope).href;
  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = windows.find(client => client.url.startsWith(self.registration.scope));
    if (existing) {
      try {
        const opened = await existing.navigate(target);
        if (opened) { await opened.focus().catch(() => {}); return; }
      } catch {}
    }
    return clients.openWindow(target);
  })());
};