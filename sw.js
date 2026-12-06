const CACHE = 'innovo-suite-v2';
const CORE = [
  './', './index.html', './assets/style.css', './assets/app.js', './manifest.webmanifest',
  './apps/materials-bank/', './apps/cutting-optimizer/', './apps/concrete-calculator/',
  './apps/drone-progress/', './apps/truck-booking/', './apps/safety-ai/',
  './apps/qr-inspection/', './apps/heat-stress/', './apps/solar-calculator/', './apps/carbon-dashboard/'
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
  }).catch(() => hit)));
});
