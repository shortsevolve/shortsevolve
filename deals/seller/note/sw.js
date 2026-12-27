/* SE 영업 수첩 PWA — 최소 안전 서비스 워커 (2026-12-28)
   · 설치 가능 조건(매니페스트 + 서비스 워커 + fetch 핸들러)을 채운다
   · /deals/seller/note/ 안만 다룬다 — 다른 페이지·요청은 손대지 않고 그대로 통과
   · 고객 메모·영업 일지 같은 개인 데이터는 localStorage 에만 있고 여기(캐시)에는 없다.
     캐시에는 정적 껍데기(HTML·매니페스트·아이콘)만 담는다. 네트워크 우선(항상 최신). */
var CACHE = 'se-note-shell-v1';
var SCOPE = '/deals/seller/note/';
var SHELL = [SCOPE, SCOPE + 'manifest.webmanifest', SCOPE + 'assets/note-icon-192.png'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).catch(function () {}));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf('se-note-') === 0 && k !== CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u;
  try { u = new URL(req.url); } catch (err) { return; }
  if (u.origin !== self.location.origin) return;
  if (u.pathname.indexOf(SCOPE) !== 0) return;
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
