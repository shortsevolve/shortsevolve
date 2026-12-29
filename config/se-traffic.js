/* ── 쇼츠 에볼브 경량 유입 · 이탈 트래커 (se-traffic.js · 2026-12-28) ──────────────
   · 입구 페이지에서만 동작: '/', '/check/', '/crystal/', '/talk/', '/logo/', '/deals/', '/deals/seller/' (+ 구 주소)
   · 보내는 것 (POST {worker}/track · 원가 0원 · 개인정보 0 — 무작위 방문자 ID만):
       view           입장 — 같은 탭에서 같은 페이지는 1회(sessionStorage)
       engage         체험/진단 실행 — /check/ 5축 점검, 크리스탈 만들기 열기, 에볼브 톡 첫 대화, 파트너 신청
       checkout_click 스마트스토어(네이버페이) 결제 버튼 클릭
       leave          이탈 — pagehide / beforeunload 에 navigator.sendBeacon
   · 유입 경로: ?utm_source= · ?ref=(파트너) · document.referrer 자동 분류 → 서버에서 다시 검증
   · 봇(User-Agent bot·crawl·spider·slurp·headless·lighthouse·pingdom)은 서버가 집계 제외
   · 회장님 비밀 노트(사령관실) 「📊 유입·이탈」 탭에서 GET /admin/traffic 으로 확인 */
(function () {
  'use strict';
  if (window.__SE_TRAFFIC_INIT__) return;
  window.__SE_TRAFFIC_INIT__ = true;

  var EP = (typeof window.SE_AI_ENDPOINT === 'string' && window.SE_AI_ENDPOINT) || 'https://se-chatbot-ai.shortsevolve-ai.workers.dev';
  EP = String(EP).replace(/\/+$/, '');
  var PAGES = { '/': 1, '/check/': 1, '/crystal/': 1, '/talk/': 1, '/logo/': 1, '/deals/': 1, '/deals/seller/': 1, '/_wip_v2/crystal/': 1, '/_wip_v2/live/': 1 };

  function currentPage() {
    var p = String(location.pathname || '/').toLowerCase();
    if (p.slice(-11) === '/index.html') p = p.slice(0, -10) || '/';
    if (p.length > 1 && p.slice(-1) !== '/') p += '/';
    return PAGES[p] ? p : '';
  }
  var PAGE = currentPage();
  if (!PAGE) return;

  /* 체험/진단 실행 트리거 — 페이지별 핵심 버튼 */
  var ENGAGE_SEL = {
    '/check/': '#runBtn, #tryExample',
    '/crystal/': '#makerBottom, #menuMake, #menuEdit, #stepsMake, #priceCta, #mkBarBtn',
    '/talk/': '#sendBtn, #newChatBtn',
    '/logo/': '#submitBtn, #payHave, #payStore',
    '/deals/': '#p1 .cta, #p2 .cta, #p3 .cta, #seller .cta, .checkline',
    '/_wip_v2/crystal/': '#makerBottom, #menuMake, #menuEdit, #stepsMake, #priceCta',
    '/_wip_v2/live/': '#sendBtn, #newChatBtn',
    '/deals/seller/': '#aBtn'
  };
  /* 결제 버튼 — 스마트스토어(네이버페이)·페이팔·검머로드 링크 */
  var CHECKOUT_SEL = 'a[href*="smartstore.naver.com"], a[href*="pay.naver.com"], a[href*="naver.me"], a[href*="gumroad.com"], a[href*="paypal.com"], [data-se-checkout]';

  function lsGet(kind, key) {
    try { return (kind === 's' ? sessionStorage : localStorage).getItem(key) || ''; } catch (e) { return ''; }
  }
  function lsSet(kind, key, val) {
    try { (kind === 's' ? sessionStorage : localStorage).setItem(key, val); } catch (e) {}
  }
  function rnd() {
    var s = '';
    try {
      var a = new Uint8Array(6);
      crypto.getRandomValues(a);
      for (var i = 0; i < a.length; i++) s += ('0' + a[i].toString(16)).slice(-2);
    } catch (e) {
      while (s.length < 12) s += Math.floor(Math.random() * 16).toString(16);
    }
    return s.slice(0, 12);
  }
  /* 방문자 ID — 브라우저(localStorage)에 무작위 12자리만 보관 · 개인정보 아님 */
  var VID = lsGet('l', '_se_tv_id');
  if (!VID) { VID = rnd(); lsSet('l', '_se_tv_id', VID); }

  /* 유입 경로 분류 (서버 trafficClassify 와 같은 규칙) */
  function plat(s) {
    s = String(s == null ? '' : s).toLowerCase();
    if (!s) return '';
    if (s.indexOf('youtube') > -1 || s.indexOf('youtu.be') > -1) return 'youtube';
    if (s.indexOf('twitter.com') > -1 || s.indexOf('t.co/') > -1 || /(^|[^a-z0-9])x\.com([^a-z0-9]|$)/.test(s) || /^x$/.test(s)) return 'x';
    if (s.indexOf('instagram') > -1 || s.indexOf('ig.me') > -1) return 'instagram';
    if (s.indexOf('naver') > -1 || s.indexOf('blog.me') > -1) return 'naver';
    if (s.indexOf('google') > -1 || s.indexOf('goo.gl') > -1 || s.indexOf('g.co/') > -1) return 'google';
    return '';
  }
  var PARAMS = null;
  try { PARAMS = new URLSearchParams(location.search); } catch (e) {}
  var UTM = (PARAMS && PARAMS.get('utm_source')) || '';
  var REF = (PARAMS && PARAMS.get('ref')) || '';
  var REFERRER = '';
  try { REFERRER = document.referrer || ''; } catch (e) {}
  function classify() {
    var p = plat(UTM); if (p) return p;
    if (String(REF).trim()) return 'partner_ref';
    var host = '';
    try { host = new URL(REFERRER).hostname.toLowerCase(); } catch (e) {}
    p = plat(host) || plat(REFERRER); if (p) return p;
    if (host && /(^|\.)shortsevolve\.com$|(^|\.)shortsevolve\.github\.io$/.test(host)) return 'direct';
    if (UTM || (REFERRER && host)) return 'other';
    return 'direct';
  }
  /* 첫 진입 때 분류한 경로를 이 탭(sessionStorage)에 보관 — 짧은 핑(engage·checkout·leave)이 함께 보낸다 */
  var SRC = lsGet('s', '_se_tv_src');
  if (!SRC) { SRC = classify(); lsSet('s', '_se_tv_src', SRC); }

  function post(payload, beacon) {
    var body = JSON.stringify(payload);
    try {
      if (beacon && navigator.sendBeacon) {
        var blob = new Blob([body], { type: 'text/plain;charset=UTF-8' });
        if (navigator.sendBeacon(EP + '/track', blob)) return;
      }
    } catch (e) {}
    try {
      if (window.fetch) {
        fetch(EP + '/track', {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: body, keepalive: true, mode: 'cors', credentials: 'omit', cache: 'no-store'
        }).catch(function () {});
      }
    } catch (e) {}
  }

  /* 1) view — 입장 (같은 탭·같은 페이지는 1회) */
  var viewKey = '_se_tv_v_' + PAGE;
  var viewSent = false;
  if (!lsGet('s', viewKey)) {
    lsSet('s', viewKey, '1');
    viewSent = true;
    post({ event: 'view', page: PAGE, vid: VID, src: SRC, utm: UTM, ref: REF, rf: REFERRER });
  }

  /* 2) engage — 체험/진단 실행 (페이지당 1회) */
  var engageSent = false;
  function sendEngage() {
    if (engageSent) return;
    engageSent = true;
    post({ event: 'engage', page: PAGE, vid: VID, src: SRC }, true);
  }

  /* 3) checkout_click — 스마트스토어/결제 버튼 클릭 (루나 66차 · 같은 페이지에서 1회만 보내 KV·DO 쓰기 절감) */
  var checkoutCount = 0;
  function sendCheckout() {
    if (checkoutCount >= 1) return;
    checkoutCount++;
    post({ event: 'checkout_click', page: PAGE, vid: VID, src: SRC }, true);
  }

  /* 4) leave — pagehide / beforeunload 이탈 (페이지당 1회)
     · 루나 66차 — 이 탭에서 이미 본 페이지를 새로고침만 한 경우(이번 로드에 view·engage·결제 클릭 없음)는
       leave 만 따로 쌓이지 않게 보내지 않는다 (이탈률 왜곡 방지 + 쓰기 절감) */
  var left = false;
  function sendLeave() {
    if (left) return;
    if (!viewSent && !engageSent && !checkoutCount) return;
    left = true;
    post({ event: 'leave', page: PAGE, vid: VID, src: SRC }, true);
  }

  document.addEventListener('click', function (ev) {
    var el = ev.target;
    if (!el || typeof el.closest !== 'function') return;
    var pay = null;
    try { pay = el.closest(CHECKOUT_SEL); } catch (e) {}
    if (pay) { sendCheckout(); return; }
    var sel = ENGAGE_SEL[PAGE];
    if (sel) {
      var eng = null;
      try { eng = el.closest(sel); } catch (e) {}
      if (eng) sendEngage();
    }
  }, true);

  /* 폼 전송(진단 실행·채팅 전송·파트너 신청)도 체험으로 */
  if (PAGE === '/check/' || PAGE === '/talk/' || PAGE === '/_wip_v2/live/' || PAGE === '/deals/seller/') {
    document.addEventListener('submit', function () { sendEngage(); }, true);
  }

  window.addEventListener('pagehide', sendLeave);
  window.addEventListener('beforeunload', sendLeave);
})();
