// Offline support. Online, files always come fresh from the server;
// the saved copy is used only when the network is not there.
const CACHE = 'ems-v7';
const FILES = [
  './', 'index.html', 'version.txt', 'manifest.webmanifest', 'css/app.css', 'vendor/preact-htm.js',
  'js/main.js', 'js/engine.js', 'js/grade.js', 'js/store.js', 'js/art/body.js',
  'js/stations/index.js', 'js/stations/trauma.js', 'js/stations/trauma-scenarios.js',
  'js/stations/medical.js', 'js/stations/medical-scenarios.js',
  'js/stations/bvm.js', 'js/stations/cardiac.js',
  'js/stations/bleeding.js', 'js/stations/longbone.js', 'js/stations/joint.js',
  'js/ui/common.js', 'js/ui/home.js', 'js/ui/station.js', 'js/ui/run.js', 'js/ui/stage.js',
  'js/ui/order.js', 'js/ui/live.js', 'js/ui/measure.js', 'js/ui/skills.js', 'js/ui/limb.js', 'js/ui/suction.js', 'js/ui/oral.js', 'js/ui/oxygen.js', 'js/ui/handoff.js', 'js/ui/review.js', 'js/ui/debrief.js',
  'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-500-normal.woff2',
  'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-latin-700-normal.woff2',
  'fonts/barlow-condensed-latin-500-normal.woff2', 'fonts/barlow-condensed-latin-600-normal.woff2',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ems-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))),
  );
});
