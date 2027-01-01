// Rede primeiro, cache como reserva para usar sem internet.
const CACHE = 'treinos-sensoriais-v3';
const FILES = ['./', 'index.html', 'style.css', 'games.js', 'data.js', 'icones.js', 'perfil.js', 'lembrete-07.ics', 'lembrete-12.ics', 'lembrete-18.ics', 'lembrete-20.ics', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
