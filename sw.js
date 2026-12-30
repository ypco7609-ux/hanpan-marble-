/* 한판 마블 v2.6 — 최소 서비스 워커 (홈 화면 추가 시 완전 풀스크린 WebAPK 설치 + 오프라인 실행) */
const CACHE = 'hanpan-marble-v26';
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
    fetch(e.request)
      .then(resp => {
        const cp = resp.clone();
        caches.open(CACHE).then(c => c.put(e.request, cp).catch(() => {}));
        return resp;
      })
      .catch(() => caches.match(e.request).then(m => m || caches.match('./index.html')))
  );
});
