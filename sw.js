/* 얼쑤! 땅따먹기 v2.8.5d (⚙️ 옵션창 — BGM 볼륨 슬라이더·효과음·보이스·턴 타이머 60초·자동 매각 · HUD 상단 여백·태블릿 카드 확대) — network-first 서비스 워커 (항상 최신 네트워크 우선, 오프라인일 때만 캐시) */
const CACHE = 'hanpan-marble-v285d';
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
