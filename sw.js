/* 팔도유랑 거상 (마블) v2.8.6c · 보부상 앱 아이콘 교체(?v=bobusang1) (구석 4곳 160% 확대·바닥 밀착 · 6대 랜드마크 정중앙 147% 확대 · 3D 원목 주사위 · 4색 지붕 틴트 · 바깥 통행료 가격표) — network-first 서비스 워커 (항상 최신 네트워크 우선, 오프라인일 때만 캐시) */
const CACHE = 'hanpan-marble-v286c-icon';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png?v=bobusang1', './icon-512.png?v=bobusang1', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {})));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;   /* Supabase 실시간 대전 등 외부 요청은 그대로 통과 */
  e.respondWith(
    fetch(e.request, { cache: 'no-store' })
      .then(resp => {
        if (resp && resp.ok) {
          const cp = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, cp).catch(() => {}));
        }
        return resp;
      })
      .catch(() => caches.match(e.request).then(m => m || caches.match('./index.html')))
  );
});
