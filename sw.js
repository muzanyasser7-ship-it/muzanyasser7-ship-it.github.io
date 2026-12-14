/* Service worker: app shell cache so the site reopens offline after first
   load. Slide images are cached (decoded) by the page itself in
   'hema-sheets-offline-v1' — not duplicated here. */
var SHELL_CACHE = 'hema-shell-a10b385aa24e';
var SHELL = ['./', 'index.html'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SHELL_CACHE).then(function (c) { return c.addAll(SHELL); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) {
      return k.indexOf('hema-shell-') === 0 && k !== SHELL_CACHE;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (e.request.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname)) {
    // network-first for the page itself, cache fallback offline
    e.respondWith(fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(SHELL_CACHE).then(function (c) { c.put('index.html', copy); });
      return res;
    }).catch(function () {
      return caches.match('index.html', { ignoreSearch: true });
    }));
  }
  // .webp.txt slides: pass through; page caches decoded blobs itself.
});
