// Tenata – service worker. Cacher appskallet for offline bruk.
// API-kall går alltid til nettverket; dataene lagres lokalt i appen.
const VERSION = 'pc-v155';
const SHELL = ['./', 'index.html', 'app.css', 'theme.js', 'i18n.js', 'i18n-data.js', 'config.js', 'app.js', 'model.js', 'exercises.js', 'pdf.js', 'personvern.html', 'manifest.webmanifest', 'tenata-192.png', 'tenata-512.png', 'vendor/fonts/inter-latin-wght-normal.woff2', 'vendor/fonts/inter-tight-latin-wght-normal.woff2'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).pathname.startsWith('/api/')) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('index.html')))
  );
});
