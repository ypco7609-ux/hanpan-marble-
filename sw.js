/* 팔도유랑 거상 (마블) v2.8.6 (조선 마스터 에셋 누끼 · 상평통보 엽전 · 조선 주사위 · 관광지 4대 시장 · 한양 고정 100냥 · 시작 금액 선택) — network-first 서비스 워커 (항상 최신 네트워크 우선, 오프라인일 때만 캐시) */
const CACHE = 'hanpan-marble-v286';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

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
