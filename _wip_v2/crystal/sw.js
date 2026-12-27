/* Crystal Card PWA — 최소 안전 서비스 워커 (2026-12-27)
   · 설치 가능 조건(매니페스트 + 서비스 워커 + fetch 핸들러)을 채운다
   · 같은 출처의 /_wip_v2/crystal/ 안만 다룬다 — API(POST·외부 Worker)·동영상·폰트·다른 페이지는 손대지 않고 그대로 통과
   · 네트워크 우선: 항상 최신을 받고, 성공한 응답만 캐시에 덮어쓴다(오프라인일 때만 캐시 사용) → 캐시 꼬임 없음 */
var CACHE = 'crystal-card-shell-v1';
var SCOPE = '/_wip_v2/crystal/';
var SHELL = [SCOPE, SCOPE + 'manifest.webmanifest', SCOPE + 'assets/se-icon-192.png'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).catch(function () {}));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf('crystal-card-') === 0 && k !== CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;                       // 저장(POST) 등은 그대로 통과
  var u;
  try { u = new URL(req.url); } catch (err) { return; }
  if (u.origin !== self.location.origin) return;          // API Worker · jsDelivr 등 외부 요청 그대로 통과
  if (u.pathname.indexOf(SCOPE) !== 0) return;            // 크리스탈 명함 폴더 밖은 손대지 않는다
  if (/\.(mp4|mov|webm|m4v|woff2?|ttf|otf)$/i.test(u.pathname)) return;  // 동영상·폰트는 브라우저가 직접 받게 둔다(대용량 캐시 금지)

  // 페이지 · 스크립트 · 매니페스트 · 이미지: 네트워크 우선(항상 최신), 오프라인일 때만 캐시 폴백
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match(SCOPE).then(function (home) { return home || Response.error(); });
        return Response.error();
      });
    })
  );
});
