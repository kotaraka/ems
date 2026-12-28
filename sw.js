// Offline support. Online, files always come fresh from the server;
// the saved copy is used only when the network is not there.
const CACHE = 'ems-v14';
const FILES = [
  './', 'index.html', 'version.txt', 'manifest.webmanifest', 'css/app.css', 'vendor/preact-htm.js',
  'js/main.js', 'js/version.js', 'js/clips.js', 'js/engine.js', 'js/grade.js', 'js/store.js', 'js/art/body.js',
  'js/stations/index.js', 'js/stations/trauma.js', 'js/stations/trauma-scenarios.js',
  'js/stations/medical.js', 'js/stations/medical-scenarios.js',
  'js/stations/bvm.js', 'js/stations/cardiac.js',
  'js/stations/bleeding.js', 'js/stations/longbone.js', 'js/stations/joint.js',
  'js/ui/common.js', 'js/ui/home.js', 'js/ui/station.js', 'js/ui/run.js', 'js/ui/stage.js',
  'js/ui/order.js', 'js/ui/live.js', 'js/ui/sound.js', 'js/ui/measure.js', 'js/ui/skills.js', 'js/ui/limb.js', 'js/ui/suction.js', 'js/ui/oral.js', 'js/ui/oxygen.js', 'js/ui/handoff.js', 'js/ui/review.js', 'js/ui/debrief.js',
  'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-500-normal.woff2',
  'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-latin-700-normal.woff2',
  'fonts/barlow-condensed-latin-500-normal.woff2', 'fonts/barlow-condensed-latin-600-normal.woff2',
  'audio/trauma.mp3', 'audio/trauma-eject.mp3', 'audio/trauma-moto.mp3', 'audio/trauma-roof.mp3',
  'audio/trauma-saw.mp3', 'audio/trauma-tree.mp3', 'audio/trauma-stab.mp3', 'audio/ready.mp3',
  'audio/medical.mp3', 'audio/medical-copd.mp3', 'audio/medical-chest.mp3', 'audio/medical-asthma.mp3',
  'audio/medical-sting.mp3', 'audio/medical-sugar.mp3', 'audio/medical-stroke.mp3', 'audio/bvm.mp3',
  'audio/bvm-apneic.mp3', 'audio/cardiac.mp3', 'audio/cardiac-arrest.mp3', 'audio/bleeding.mp3',
  'audio/bleeding-forearm.mp3', 'audio/bleeding-thigh.mp3', 'audio/bleeding-shin.mp3', 'audio/longbone.mp3',
  'audio/longbone-forearm.mp3', 'audio/longbone-lowerleg.mp3', 'audio/joint.mp3', 'audio/joint-shoulder.mp3',
  'audio/emt-bvm-approach.mp3', 'audio/emt-bvm-askspine.mp3', 'audio/emt-bvm-check.mp3', 'audio/emt-bvm-ems.mp3',
  'audio/emt-bvm-firstvent.mp3', 'audio/emt-bvm-handoff.mp3', 'audio/emt-bvm-insertcath.mp3', 'audio/emt-bvm-opa.mp3',
  'audio/emt-bvm-opasize.mp3', 'audio/emt-bvm-open.mp3', 'audio/emt-bvm-oxygen.mp3', 'audio/emt-bvm-ppe.mp3',
  'audio/emt-bvm-prepcath.mp3', 'audio/emt-bvm-recheck.mp3', 'audio/emt-bvm-reopen.mp3', 'audio/emt-bvm-responsive.mp3',
  'audio/emt-bvm-safe.mp3', 'audio/emt-bvm-suction.mp3', 'audio/emt-bvm-suctionon.mp3', 'audio/emt-bvm-vactest.mp3',
  'audio/emt-bvm-ventminute.mp3', 'audio/emt-cardiac-aedget.mp3', 'audio/emt-cardiac-analyze.mp3', 'audio/emt-cardiac-approach.mp3',
  'audio/emt-cardiac-check.mp3', 'audio/emt-cardiac-clear1.mp3', 'audio/emt-cardiac-clear2.mp3', 'audio/emt-cardiac-cpr.mp3',
  'audio/emt-cardiac-ems.mp3', 'audio/emt-cardiac-pads.mp3', 'audio/emt-cardiac-power.mp3', 'audio/emt-cardiac-ppe.mp3',
  'audio/emt-cardiac-responsive.mp3', 'audio/emt-cardiac-resumeask.mp3', 'audio/emt-cardiac-safe.mp3', 'audio/emt-cardiac-swap.mp3',
  'sounds/charging.mp3', 'sounds/shock.mp3', 'sounds/bag-in.mp3', 'sounds/bag-out.mp3',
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
