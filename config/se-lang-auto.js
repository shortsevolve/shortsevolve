/* Shorts Evolve — 방문자 브라우저 언어 자동 감지 → 15개국어 페이지 자동 전환 (se-lang-auto.js)
   ---------------------------------------------------------------------------------------
   · 한국어 기본(루트) 페이지(/deals/, /tape/, /)에 들어온 외국어 브라우저를 해당 언어 경로로 자동 전환
     예) navigator.language = ja-JP → /deals/ja/ · de-DE → /deals/de/ · pl-PL(미지원) → en
   · 필수 안전장치
     ① navigator.webdriver 자동화 도구 · 검색·AI 크롤러(Googlebot·Bingbot·GPTBot·ClaudeBot·PerplexityBot…)는
        전혀 리다이렉트하지 않는다 → SEO·GEO 색인 영향 0
     ② 사용자가 상단 언어 스위처로 직접 언어를 고른 경우 localStorage/sessionStorage 'se_lang_manual' 에
        기록해 두고 자동 전환을 멈춘다(무한 루프·강제 이동 방지)
     ③ 쿼리 파라미터(?utm=…)와 해시(#…)는 그대로 유지한 채 이동, 이미 해당 언어 경로면 아무것도 하지 않음
   · 적용 경로는 아래 ROUTES 한 곳에서만 관리한다. (새 다국어 라우트가 생기면 여기에 한 줄 추가)
*/
(function () {
  'use strict';
  try {
    var SUPPORTED = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
    var ROUTES = {
      '/deals/': {
        en: '/deals/en/', ja: '/deals/ja/', zh: '/deals/zh/', es: '/deals/es/', fr: '/deals/fr/',
        hi: '/deals/hi/', de: '/deals/de/', ar: '/deals/ar/', pt: '/deals/pt/', it: '/deals/it/',
        th: '/deals/th/', id: '/deals/id/', vi: '/deals/vi/', nl: '/deals/nl/'
      },
      '/tape/': {
        en: '/tape/en/', ja: '/tape/ja/', zh: '/tape/zh/', es: '/tape/es/', fr: '/tape/fr/', hi: '/tape/hi/'
      },
      '/': { en: '/global/' }
    };
    var KEY = 'se_lang_manual';

    /* ① 자동화 도구(웹드라이버)는 건너뛴다 */
    try { if (navigator.webdriver) return; } catch (e) {}

    /* ① 검색·AI 크롤러 User-Agent 는 절대 리다이렉트하지 않는다 */
    var ua = (navigator.userAgent || '');
    if (/(googlebot|bingbot|bingpreview|yandexbot|yandex|baiduspider|duckduckbot|slurp|applebot|gptbot|oai-searchbot|chatgpt-user|claudebot|claude-web|claude-user|anthropic-ai|perplexitybot|perplexity-user|ccbot|amazonbot|facebookexternalhit|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|whatsapp|embedly|pinterestbot|redditbot|semrushbot|ahrefsbot|mj12bot|dotbot|petalbot|seznambot|bytespider|crawler|spider|crawling|bot[-_\/;\) ])/i.test(ua)) return;

    /* 이 스크립트를 심은 경로 중 '한국어 기본 페이지' 에서만 동작한다 */
    var p = (location.pathname || '/').toLowerCase().replace(/\/index\.html?$/, '/');
    if (p.charAt(p.length - 1) !== '/') p += '/';
    var map = ROUTES[p];
    if (!map) return;

    /* ?lang=xx 쿼리로 들어오면 그 언어 경로로 리다이렉트한다 — 예: /deals/?lang=en → /deals/en/ (ko 면 그대로) */
    var lm = /(?:^|[?&])lang=([a-zA-Z]{2,5}(?:[-_][a-zA-Z0-9]+)?)/.exec(location.search || '');
    if (lm) {
      var lc = String(lm[1]).toLowerCase().replace(/_/g, '-').split('-')[0];
      if (lc === 'ko') return;
      if (SUPPORTED.indexOf(lc) > -1) {
        var lt = map[lc] || (lc === 'en' ? map.en : '');
        if (lt) {
          var hereL = location.pathname.replace(/\/index\.html?$/, '/');
          if (lt !== hereL) {
            var qs = '';
            try {
              var usp = new URLSearchParams(location.search || '');
              usp.delete('lang');
              var qstr = usp.toString();
              qs = qstr ? ('?' + qstr) : '';
            } catch (eq) { qs = ''; }
            location.replace(lt + qs + (location.hash || ''));
          }
        }
      }
      return;
    }

    /* ② 사용자가 직접 언어를 고른 기록이 있으면 자동 전환하지 않는다 */
    try {
      if (localStorage.getItem(KEY) || sessionStorage.getItem(KEY)) return;
    } catch (e2) {}

    /* 브라우저 언어 목록에서 첫 지원 언어를 고른다 — 미지원 외국어는 en 으로 */
    var list = [];
    try { if (navigator.languages && navigator.languages.length) list = Array.prototype.slice.call(navigator.languages); } catch (e3) {}
    try { if (navigator.language) list.push(navigator.language); } catch (e4) {}
    var pick = '';
    for (var i = 0; i < list.length; i++) {
      var raw = String(list[i] || '').toLowerCase().replace(/_/g, '-');
      if (!raw) continue;
      var code = raw.split('-')[0];
      if (code === 'ko') { pick = 'ko'; break; }
      if (SUPPORTED.indexOf(code) > -1) { pick = code; break; }
      pick = 'en';
      break;
    }
    if (!pick || pick === 'ko') return;

    var target = map[pick] || map.en;
    if (!target) return;
    var here = location.pathname.replace(/\/index\.html?$/, '/');
    if (target === here) return;

    /* ③ 쿼리 파라미터·해시 유지 */
    location.replace(target + (location.search || '') + (location.hash || ''));
  } catch (err) {}
})();

/* ② 수동 언어 선택 기록 — 상단 언어 스위처(15개국어 드롭다운 · 테이프 언어바 · KR/EN 토글 등)의
   <a lang="…"> 링크를 누르면 'se_lang_manual' 에 저장해, 다음부터 강제 자동 전환을 멈춘다. */
(function () {
  'use strict';
  var KEY = 'se_lang_manual';
  var SUPPORTED = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  function save(code) {
    if (code && SUPPORTED.indexOf(code) > -1) {
      try { localStorage.setItem(KEY, code); } catch (e) {}
      try { sessionStorage.setItem(KEY, code); } catch (e2) {}
    }
  }
  try {
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      var a = null;
      while (t && t !== document && t.nodeType === 1) {
        if (t.tagName === 'A') { a = t; break; }
        t = t.parentNode;
      }
      if (!a) return;
      var code = String(a.getAttribute('lang') || '').toLowerCase().replace(/_/g, '-').split('-')[0];
      if (!code) code = String(a.getAttribute('hreflang') || '').toLowerCase().split('-')[0];
      if (!code) {
        var m = /[?&]lang=([a-z]{2})/i.exec(a.getAttribute('href') || '');
        if (m) code = m[1].toLowerCase();
      }
      save(code);
    }, true);
  } catch (e) {}
  window.SELangAuto = { key: KEY, supported: SUPPORTED };
})();

/* ③ 15개국어 드롭다운 토글 — button.lang-toggle[aria-controls] ↔ #langMenu
   · 클릭하면 hidden 해제/복원 + aria-expanded 동기화
   · 바깥 클릭·Esc 로 닫기 (여러 드롭다운이 있어도 한 번에 하나만 열림) */
(function () {
  'use strict';
  function closeMenus(except) {
    var btns = document.querySelectorAll('button.lang-toggle[aria-controls]');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b === except) continue;
      var id = b.getAttribute('aria-controls');
      var m = id ? document.getElementById(id) : null;
      if (m) m.hidden = true;
      b.setAttribute('aria-expanded', 'false');
    }
  }
  function closestBy(node, test) {
    var t = node;
    while (t && t !== document && t.nodeType === 1) {
      if (test(t)) return t;
      t = t.parentNode;
    }
    return null;
  }
  function isLangToggle(el) {
    return el.tagName === 'BUTTON' && el.classList && el.classList.contains('lang-toggle');
  }
  function isLangMenu(el) {
    return el.classList && el.classList.contains('lang-menu');
  }
  try {
    document.addEventListener('click', function (ev) {
      var btn = closestBy(ev.target, isLangToggle);
      if (btn) {
        var id = btn.getAttribute('aria-controls');
        var menu = id ? document.getElementById(id) : null;
        if (!menu) return;
        var willOpen = menu.hidden;
        closeMenus(btn);
        menu.hidden = !willOpen;
        btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        if (willOpen) {
          var first = menu.querySelector('a');
          if (first) { try { first.focus(); } catch (e0) {} }
        }
        return;
      }
      if (closestBy(ev.target, isLangMenu)) return;
      closeMenus(null);
    }, false);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' || ev.key === 'Esc' || ev.keyCode === 27) closeMenus(null);
    }, false);
  } catch (e) {}
})();
