// Carnet 서비스 워커 — 한 번 열어 본 앱 · 지도 · 글꼴을 기억해 오프라인에서도 열리게 해요.
const CACHE = 'carnet-v2';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
const CACHEABLE = /(tile\.openstreetmap\.org|fonts\.googleapis\.com|fonts\.gstatic\.com|unpkg\.com\/leaflet|ko\.wikipedia\.org\/api)/;
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.startsWith('/itunes/')) return;       // 곡 검색은 저장하지 않고 항상 새로 받아요
  const same = url.origin === self.location.origin;
  if (!same && !CACHEABLE.test(req.url)) return;
  if (req.mode === 'navigate') {                         // 화면 문서: 네트워크 우선, 실패하면 저장본
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('index', c)); return r; }).catch(() => caches.match('index')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {   // 나머지: 저장본 우선
    if (r && (r.ok || r.type === 'opaque')) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
    return r;
  }).catch(() => hit)));
});
