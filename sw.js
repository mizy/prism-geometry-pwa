const VERSION="a33a2d64516827ed", ASSETS=["icon-192.png","icon-512.png","index.html","manifest.webmanifest","pkg/prism_geometry_bg.wasm","step-tree.css","step-worker.js","step.js","three-LICENSE.txt","trim.css"];
const scope = self.registration.scope;
const prefix = 'prism-step:' + scope + ':';
const cacheName = prefix + VERSION;
const shell = ASSETS.map(path => new URL(path, scope).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(shell.map(url => new Request(url, {cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys())
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  url.search = '';
  if (event.request.method !== 'GET' || !url.href.startsWith(scope)) return;
  const key = url.href === scope ? scope + 'index.html' : url.href;
  if (!shell.includes(key)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(key)) || fetch(event.request)));
});
