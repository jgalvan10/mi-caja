// Guarda la página para que abra sin internet (solo funciona publicada con https).
var CACHE = 'micaja-v2';
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(['./', 'index.html']); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (nombres) {
    return Promise.all(nombres.map(function (n) { return n === CACHE ? null : caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
// Primero la copia guardada (abre al instante, aun con mala señal);
// la versión nueva se descarga aparte y se ve la siguiente vez que se abra.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var guardada = caches.open(CACHE).then(function (c) { return c.match(e.request, { ignoreSearch: true }); });
  var red = fetch(e.request).then(function (r) {
    if (!r.ok) return r;
    var copia = r.clone();
    return caches.open(CACHE).then(function (c) { return c.put(e.request, copia); }).then(function () { return r; });
  });
  e.waitUntil(red.catch(function () {}));
  e.respondWith(guardada.then(function (g) { return g || red; }));
});
