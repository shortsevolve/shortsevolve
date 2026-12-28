/* SE 비밀노트 PWA — 최소 안전 서비스 워커 (2026-12-28)
   · 설치 가능 조건(매니페스트 + 서비스 워커 + fetch 핸들러)을 채운다
   · /_se_admin_vault_4f9a2c/ 안만 다룬다 — 다른 페이지·요청은 손대지 않고 그대로 통과
   · 이 폴더의 HTML 은 암호문(AES-GCM)만 들어 있어 캐시해도 평문은 없다. 네트워크 우선(항상 최신), 성공한 응답만 캐시에 덮어쓴다 */
var CACHE = 'se-vault-shell-v2';
var SCOPE = '/_se_admin_vault_4f9a2c/';
var SHELL = [SCOPE, SCOPE + 'manifest.json', SCOPE + 'manifest.webmanifest', SCOPE + 'assets/se-vault-icon-192.png'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).catch(function () {}));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf('se-vault-') === 0 && k !== CACHE;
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
