// Service worker : le portail reste consultable sans réseau.
// Stratégie : pages = réseau d'abord puis cache ; fichiers statiques = cache d'abord.
const VERSION = 'mc-v1';
const CORE = ['/', '/services', '/suivi', '/carte', '/mairie', '/mon-espace', '/connexion', '/offline', '/images/logo-bangui.png', '/manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Tuiles de carte : cache d'abord (économie de données)
  if (url.hostname.endsWith('tile.openstreetmap.org')) {
    e.respondWith(
      caches.open('mc-tiles').then(async (c) => (await c.match(req)) || fetch(req).then((r) => (c.put(req, r.clone()), r))),
    );
    return;
  }
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((r) => {
          const copy = r.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
          return r;
        })
        .catch(async () => (await caches.match(req)) || (await caches.match('/offline')) || Response.error()),
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((r) => {
          if (r.ok) {
            const copy = r.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return r;
        }),
    ),
  );
});
