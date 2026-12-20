var CACHE = 'cotiza-v1';
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(['./', 'index.html']); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (guardado) {
      var red = fetch(e.request).then(function (r) {
        if (r.ok) c.put(e.request, r.clone());
        return r;
      });
      if (!guardado) return red;
      e.waitUntil(red.catch(function () {}));
      return guardado;
    });
  }));
});
