/* Logo Studio PWA — 최소 안전 서비스 워커 (2026-12-28 · 2027-01-02 v14 노치0px 정본 로고·5초 모션)
   · 설치 가능 조건(매니페스트 + 서비스 워커 + fetch 핸들러)을 채운다
   · 같은 출처의 /logo/ 안만 다룬다 — API(POST·외부 FlowForm)·동영상·폰트·다른 페이지는 손대지 않고 그대로 통과
   · 네트워크 우선: 항상 최신을 받고, 성공한 응답만 캐시에 덮어쓴다(오프라인일 때만 캐시 사용) → 캐시 꼬임 없음 */
var CACHE = 'se-logo-shell-v16';
var SCOPE = '/logo/';
var SHELL = [SCOPE, SCOPE + 'manifest.json', SCOPE + 'assets/icon-192.png'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).catch(function () {}));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf('se-logo-shell-') === 0 && k !== CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;                       // 신청(POST) 등은 그대로 통과
  var u;
  try { u = new URL(req.url); } catch (err) { return; }
  if (u.origin !== self.location.origin) return;          // FlowForm 등 외부 요청 그대로 통과
  if (u.pathname.indexOf(SCOPE) !== 0) return;            // 로고 스튜디오 폴더 밖은 손대지 않는다
  if (/\.(mp4|mov|webm|m4v|woff2?|ttf|otf)$/i.test(u.pathname)) return;  // 동영상·폰트는 브라우저가 직접 받게 둔다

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
