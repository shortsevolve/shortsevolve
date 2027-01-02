/* Crystal Card PWA — 최소 안전 서비스 워커 (2026-12-27 · 2026-12-30 v3 · 2027-01-01 v22 · 2027-01-02 v27 첫 화면 배지·버튼바 + 노치0px 로고)
   · 설치 가능 조건(매니페스트 + 서비스 워커 + fetch 핸들러)을 채운다
   · 같은 출처의 /crystal/ 안만 다룬다 — API(POST·외부 Worker)·동영상·폰트·다른 페이지는 손대지 않고 그대로 통과
   · 네트워크 우선 + 페이지·스크립트·CSS 는 HTTP 캐시까지 무시(no-store) → 항상 최신을 받는다
   · 성공한 응답만 캐시에 덮어쓴다(오프라인일 때만 캐시 사용)
   · CACHE 이름을 올리면(v23) activate 에서 옛 캐시를 즉시 삭제하고 새 워커가 바로 제어를 넘겨받는다(skipWaiting + clients.claim) */
var CACHE = 'crystal-card-shell-v27';
var SCOPE = '/crystal/';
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

  // 페이지·스크립트·스타일·매니페스트: HTTP 캐시(max-age=600)까지 무시하고 네트워크에서 새로 받는다.
  // 이미지 등 나머지: 일반 네트워크 우선 요청(브라우저 캐시 허용). 실패(오프라인) 시에만 캐시 폴백.
  var path = u.pathname;
  var isDoc = req.mode === 'navigate' || path === SCOPE || path === SCOPE + 'index.html' || /\.html?$/i.test(path);
  var isCode = /\.(js|css|webmanifest)$/i.test(path);
  var netPromise;
  if (isDoc && req.mode === 'navigate') {
    // navigate 요청은 Request 로 다시 만들 수 없으므로 URL 로 직접 새로 받는다
    netPromise = fetch(u.href, { cache: 'no-store', credentials: 'same-origin' });
  } else if (isDoc || isCode) {
    netPromise = fetch(req, { cache: 'no-store' });
  } else {
    netPromise = fetch(req);
  }

  e.respondWith(
    netPromise.then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        var key = (req.mode === 'navigate') ? new Request(SCOPE) : req;
        caches.open(CACHE).then(function (c) { return c.put(key, copy); }).catch(function () {});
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
