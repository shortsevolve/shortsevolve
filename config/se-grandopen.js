/*! se-grandopen.js — 2027 새해 그랜드 오픈 「선착순 100명」 실수 잔여 카운터 (2027-01-01 · v2.1: data-go-keep 즉시 표시)
 *  · Cloudflare Worker GET /stats/grand-open 의 실제 remaining 만 표시한다 — 허위 숫자 0
 *  · Worker 응답이 없거나 실패·기간 종료(ended)면 아무것도 바꾸지 않는다 (기존 문구 그대로 · 숫자 지어내기 0)
 *  · 대상: 홈 #homeFriendBanner · /friends/ .fr-h1 · 신상 3종 #selPageBanner
 *          + data-go-counter="text" 로 표시한 홈 본문(oh-sub·oh-dates·oh-kit-disc·FAQ) · 프렌즈 본문 .fr-deadline
 *  · 첫 페인트 깜빡임 0: 직전 성공값을 localStorage(없으면 sessionStorage)에 캐시해 즉시 그리고,
 *    캐시가 없으면 서버 응답(최대 2.5초)까지 대상 자리를 visibility:hidden 으로 두었다가 카운터와 함께 표시한다.
 *  · 15개국어 · lang 변경 시 다시 그림
 */
(function () {
  'use strict';
  var API = 'https://se-chatbot-ai.shortsevolve-ai.workers.dev/stats/grand-open';
  var LANGS = ['ko','en','ja','zh','es','fr','hi','de','ar','pt','it','th','id','vi','nl'];
  var BANNER = {
  "ko": "🎉 2027 새해 그랜드 오픈 · 미리보기 무료\n선착순 100명 중 {n}명 남음 · 1월 7일까지 →",
  "en": "🎉 2027 Grand Opening · Free preview\nFirst 100 — {n} spots left · until Jan 7 →",
  "ja": "🎉 2027 新年グランドオープン · プレビュー無料\n先着100名 残り{n}名 · 1月7日まで →",
  "zh": "🎉 2027 新年盛大开业 · 免费预览\n前100名 剩余{n}名 · 截至1月7日 →",
  "es": "🎉 Gran apertura 2027 · Vista previa gratis\nPrimeros 100 — quedan {n} · hasta 7 ene →",
  "fr": "🎉 Grande ouverture 2027 · Aperçu gratuit\n100 premiers — {n} places · jusqu’au 7 janv. →",
  "hi": "🎉 2027 नववर्ष ग्रैंड ओपनिंग · मुफ़्त प्रीव्यू\nपहले 100 में {n} स्थान शेष · 7 जनवरी तक →",
  "de": "🎉 Grand Opening 2027 · Kostenlose Vorschau\nErste 100 — noch {n} Plätze · bis 7. Januar →",
  "ar": "🎉 الافتتاح الكبير 2027 · معاينة مجانية\nأول 100 — بقيت {n} أماكن · حتى 7 يناير →",
  "pt": "🎉 Grande abertura 2027 · Prévia grátis\nPrimeiros 100 — restam {n} · até 7 de jan. →",
  "it": "🎉 Grande apertura 2027 · Anteprima gratis\nPrimi 100 — restano {n} · fino al 7 gennaio →",
  "th": "🎉 เปิดตัวใหญ่ปีใหม่ 2027 · ดูตัวอย่างฟรี\n100 คนแรก เหลือ {n} ที่ · ถึง 7 ม.ค. →",
  "id": "🎉 Grand Opening 2027 · Pratinjau gratis\n100 pertama — sisa {n} · hingga 7 Jan →",
  "vi": "🎉 Khai trương 2027 · Xem trước miễn phí\n100 suất đầu — còn {n} · đến 7/1 →",
  "nl": "🎉 Grand Opening 2027 · Gratis voorbeeld\nEerste 100 — nog {n} plekken · tot 7 jan. →"
};
  var H1 = {
  "ko": "2027 새해 그랜드 오픈 — 미리보기 무료 · 선착순 100명 중 {n}명 남음 · 1월 7일까지",
  "en": "2027 New Year Grand Opening — free preview · first 100 — {n} spots left · until Jan 7",
  "ja": "2027 新年グランドオープン — プレビュー無料 · 先着100名 残り{n}名 · 1月7日まで",
  "zh": "2027 新年盛大开业 — 免费预览 · 前100名 剩余{n}名 · 截至1月7日",
  "es": "Gran apertura de Año Nuevo 2027 — vista previa gratis · primeros 100 — quedan {n} lugares · hasta el 7 de enero",
  "fr": "Grande ouverture du Nouvel An 2027 — aperçu gratuit · 100 premiers — {n} places restantes · jusqu’au 7 janvier",
  "hi": "2027 नववर्ष ग्रैंड ओपनिंग — मुफ़्त प्रीव्यू · पहले 100 में {n} स्थान शेष · 7 जनवरी तक",
  "de": "Grand Opening zum neuen Jahr 2027 — kostenlose Vorschau · erste 100 — noch {n} Plätze · bis 7. Januar",
  "ar": "الافتتاح الكبير للعام الجديد 2027 — معاينة مجانية · أول 100 — بقيت {n} أماكن · حتى 7 يناير",
  "pt": "Grande abertura de Ano Novo 2027 — prévia grátis · primeiros 100 — restam {n} vagas · até 7 de janeiro",
  "it": "Grande apertura di Capodanno 2027 — anteprima gratuita · primi 100 — restano {n} posti · fino al 7 gennaio",
  "th": "เปิดตัวใหญ่ปีใหม่ 2027 — ดูตัวอย่างฟรี · 100 คนแรก เหลือ {n} ที่ · ถึง 7 ม.ค.",
  "id": "Grand Opening Tahun Baru 2027 — pratinjau gratis · 100 pertama — sisa {n} tempat · hingga 7 Jan",
  "vi": "Khai trương lớn đầu năm 2027 — xem trước miễn phí · 100 suất đầu — còn {n} suất · đến 7/1",
  "nl": "Nieuwjaars Grand Opening 2027 — gratis voorbeeld · eerste 100 — nog {n} plekken · tot 7 januari"
};
  /* 2027-01-03 · 잔여 100(아직 아무도 신청하지 않은 시작 상태)일 땐 「100명 중 100명 남음」처럼 어색한 숫자를 빼고 깔끔한 문구만 (15개국어)
     · 실제 카운터가 100 미만일 때만 숫자를 보여 준다 */
  var CLEAN = {
  "ko": "🎉 2027 새해 그랜드 오픈 · 미리보기 무료 · 1월 7일까지 →",
  "en": "🎉 2027 Grand Opening · Free preview · until Jan 7 →",
  "ja": "🎉 2027 新年グランドオープン · プレビュー無料 · 1月7日まで →",
  "zh": "🎉 2027 新年盛大开业 · 免费预览 · 截至1月7日 →",
  "es": "🎉 Gran apertura 2027 · Vista previa gratis · hasta el 7 de enero →",
  "fr": "🎉 Grande ouverture 2027 · Aperçu gratuit · jusqu’au 7 janvier →",
  "hi": "🎉 2027 नववर्ष ग्रैंड ओपनिंग · मुफ़्त प्रीव्यू · 7 जनवरी तक →",
  "de": "🎉 Grand Opening 2027 · Kostenlose Vorschau · bis 7. Januar →",
  "ar": "🎉 الافتتاح الكبير 2027 · معاينة مجانية · حتى 7 يناير →",
  "pt": "🎉 Grande abertura 2027 · Prévia grátis · até 7 de janeiro →",
  "it": "🎉 Grande apertura 2027 · Anteprima gratis · fino al 7 gennaio →",
  "th": "🎉 เปิดตัวใหญ่ปีใหม่ 2027 · ดูตัวอย่างฟรี · ถึง 7 ม.ค. →",
  "id": "🎉 Grand Opening 2027 · Pratinjau gratis · hingga 7 Jan →",
  "vi": "🎉 Khai trương 2027 · Xem trước miễn phí · đến 7/1 →",
  "nl": "🎉 Grand Opening 2027 · Gratis voorbeeld · tot 7 jan. →"
};
  var CLEAN_H1 = {
  "ko": "2027 새해 그랜드 오픈 — 미리보기 무료 · 1월 7일까지",
  "en": "2027 New Year Grand Opening — free preview · until Jan 7",
  "ja": "2027 新年グランドオープン — プレビュー無料 · 1月7日まで",
  "zh": "2027 新年盛大开业 — 免费预览 · 截至1月7日",
  "es": "Gran apertura de Año Nuevo 2027 — vista previa gratis · hasta el 7 de enero",
  "fr": "Grande ouverture du Nouvel An 2027 — aperçu gratuit · jusqu’au 7 janvier",
  "hi": "2027 नववर्ष ग्रैंड ओपनिंग — मुफ़्त प्रीव्यू · 7 जनवरी तक",
  "de": "Grand Opening zum neuen Jahr 2027 — kostenlose Vorschau · bis 7. Januar",
  "ar": "الافتتاح الكبير للعام الجديد 2027 — معاينة مجانية · حتى 7 يناير",
  "pt": "Grande abertura de Ano Novo 2027 — prévia grátis · até 7 de janeiro",
  "it": "Grande apertura di Capodanno 2027 — anteprima gratuita · fino al 7 gennaio",
  "th": "เปิดตัวใหญ่ปีใหม่ 2027 — ดูตัวอย่างฟรี · ถึง 7 ม.ค.",
  "id": "Grand Opening Tahun Baru 2027 — pratinjau gratis · hingga 7 Jan",
  "vi": "Khai trương lớn đầu năm 2027 — xem trước miễn phí · đến 7/1",
  "nl": "Nieuwjaars Grand Opening 2027 — gratis voorbeeld · tot 7 januari"
};
  /* data-go-counter="text" 대상: 현재 표시 중인 i18n 문구의 「선착순 100명」 자리를 실수 카운터 문구로 바꾼다 (15개국어) */
  var CNT = {
    ko: { done: /선착순 100명 중 \d+명 남음/, make: function (t, n) { return t.replace(/선착순 100명/g, '선착순 100명 중 ' + n + '명 남음'); } },
    en: { done: /first 100 — \d+ spots left/i, make: function (t, n) { return t.replace(/first 100/gi, function (m) { return (m.charAt(0) === 'F' ? 'First' : 'first') + ' 100 — ' + n + ' spots left'; }); } },
    ja: { done: /先着100名 残り\d+名/, make: function (t, n) { return t.replace(/先着100名/g, '先着100名 残り' + n + '名'); } },
    zh: { done: /前100名 剩余\d+名/, make: function (t, n) { return t.replace(/前100名/g, '前100名 剩余' + n + '名'); } },
    es: { done: /primeros 100 — quedan \d+ lugares/i, make: function (t, n) { return t.replace(/primeros 100/gi, function (m) { return (m.charAt(0) === 'P' ? 'Primeros' : 'primeros') + ' 100 — quedan ' + n + ' lugares'; }); } },
    fr: { done: /100 premiers — \d+ places restantes/, make: function (t, n) { return t.replace(/100 premiers/g, '100 premiers — ' + n + ' places restantes'); } },
    hi: { done: /पहले 100 में \d+ स्थान शेष/, make: function (t, n) { return t.replace(/पहले 100/g, 'पहले 100 में ' + n + ' स्थान शेष'); } },
    de: { done: /(erste|Erste) 100 — noch \d+ Plätze/, make: function (t, n) { return t.replace(/erste 100/gi, function (m) { return (m.charAt(0) === 'E' ? 'Erste' : 'erste') + ' 100 — noch ' + n + ' Plätze'; }); } },
    ar: { done: /أول 100 — بقيت \d+ أماكن/, make: function (t, n) { return t.replace(/أول 100/g, 'أول 100 — بقيت ' + n + ' أماكن'); } },
    pt: { done: /primeiros 100 — restam \d+ vagas/i, make: function (t, n) { return t.replace(/primeiros 100/gi, function (m) { return (m.charAt(0) === 'P' ? 'Primeiros' : 'primeiros') + ' 100 — restam ' + n + ' vagas'; }); } },
    it: { done: /primi 100 — restano \d+ posti/i, make: function (t, n) { return t.replace(/primi 100/gi, function (m) { return (m.charAt(0) === 'P' ? 'Primi' : 'primi') + ' 100 — restano ' + n + ' posti'; }); } },
    th: { done: /100 คนแรก เหลือ \d+ ที่/, make: function (t, n) { return t.replace(/100 คนแรก/g, '100 คนแรก เหลือ ' + n + ' ที่'); } },
    id: { done: /100 pertama — sisa \d+ tempat/, make: function (t, n) { return t.replace(/100 pertama/g, '100 pertama — sisa ' + n + ' tempat'); } },
    vi: { done: /100 người đầu — còn \d+ suất/, make: function (t, n) { return t.replace(/100 người đầu/g, '100 người đầu — còn ' + n + ' suất'); } },
    nl: { done: /(eerste|Eerste) 100 — nog \d+ plekken/, make: function (t, n) { return t.replace(/eerste 100/gi, function (m) { return (m.charAt(0) === 'E' ? 'Eerste' : 'eerste') + ' 100 — nog ' + n + ' plekken'; }); } }
  };
  var CACHE_KEY = 'se_go_rem_v2';
  var CACHE_TTL = 6 * 3600 * 1000;   /* 직전 실측값 — 6시간 지나면 버린다 */
  var WAIT_MS = 2500;                 /* 캐시 없음: 응답(또는 실패)까지 숨김 최대 시간 */
  var remain = null;   /* 실측 잔여 자리 — 아직 모르면 null */
  var targets = [];
  var waitTimer = null;

  function curLang() {
    var l = String(document.documentElement.getAttribute('lang') || '').toLowerCase().slice(0, 2);
    if (LANGS.indexOf(l) > -1) return l;
    try {
      var m = String(localStorage.getItem('se_lang_manual') || '').toLowerCase().slice(0, 2);
      if (LANGS.indexOf(m) > -1) return m;
    } catch (e) {}
    return 'ko';
  }
  function typeOf(el) {
    var t = el && el.getAttribute ? el.getAttribute('data-go-counter') : '';
    if (t) return t;
    if (el && el.classList && el.classList.contains('fr-h1')) return 'h1';
    if (el && (el.id === 'homeFriendBanner' || el.id === 'selPageBanner')) return 'banner';
    return 'text';
  }
  function paintEl(el) {
    if (remain === null || !el) return;
    var type = typeOf(el);
    if (type === 'banner' || type === 'h1') {
      var dict = (type === 'h1' ? H1 : BANNER);
      if (remain >= 100) {
        var cd = (type === 'h1' ? CLEAN_H1 : CLEAN);
        var clean = cd[curLang()] || cd.ko;
        if (el.textContent !== clean) el.textContent = clean;
        return;
      }
      var t = dict[curLang()] || dict.ko;
      var want = t.replace('{n}', String(remain));
      if (el.textContent !== want) el.textContent = want;
      return;
    }
    if (remain >= 100) return;   /* 시작 상태(잔여 100) — 숫자 없이 원래 문구 그대로 */
    var c = CNT[curLang()] || CNT.ko;
    var cur = el.textContent || '';
    if (c.done.test(cur)) return;
    var next = c.make(cur, remain);
    if (next !== cur) el.textContent = next;
  }
  function paint() { for (var i = 0; i < targets.length; i++) paintEl(targets[i]); }

  function bind(el) {
    if (!el || targets.indexOf(el) > -1) return;
    targets.push(el);
    try {
      new MutationObserver(function () { paintEl(el); }).observe(el, { childList: true, characterData: true, subtree: true });
    } catch (e) {}
  }
  function collect() {
    bind(document.getElementById('homeFriendBanner'));
    bind(document.getElementById('selPageBanner'));
    var hs = document.querySelectorAll('.fr-h1');
    for (var h = 0; h < hs.length; h++) bind(hs[h]);
    var gs = document.querySelectorAll('[data-go-counter]');
    for (var g = 0; g < gs.length; g++) bind(gs[g]);
  }

  /* ── 캐시: 직전 실측 remaining (localStorage → sessionStorage 순) ── */
  function readCache() {
    var stores = [];
    try { stores.push(window.localStorage); } catch (e0) {}
    try { stores.push(window.sessionStorage); } catch (e1) {}
    for (var i = 0; i < stores.length; i++) {
      try {
        var raw = stores[i].getItem(CACHE_KEY);
        if (!raw) continue;
        var o = JSON.parse(raw);
        if (!o || typeof o.n !== 'number' || !isFinite(o.n)) continue;
        if (Date.now() - (o.t || 0) > CACHE_TTL) continue;
        return Math.max(0, Math.floor(o.n));
      } catch (e2) {}
    }
    return null;
  }
  function writeCache(n) {
    var raw = JSON.stringify({ n: n, t: Date.now() });
    try { window.localStorage.setItem(CACHE_KEY, raw); } catch (e0) {}
    try { window.sessionStorage.setItem(CACHE_KEY, raw); } catch (e1) {}
  }

  /* ── 캐시 없음: 카운터 없는 문구가 먼저 번쩍이지 않게 대상 자리를 잠시 숨긴다 ── */
  function hideUntilKnown() {
    try {
      if (!document.getElementById('seGoWaitCss')) {
        var st = document.createElement('style');
        st.id = 'seGoWaitCss';
        st.textContent = '.se-go-wait{visibility:hidden !important}';
        (document.head || document.documentElement).appendChild(st);
      }
    } catch (e) {}
    for (var i = 0; i < targets.length; i++) {
      /* 2027-01-01 · 뮤즈 92→마감 팩 P1-1 — data-go-keep 이면 숨기지 않고 정적 문구를 진입 직후부터 그대로 보여 준다 (서버 응답 오면 카운터로 덧입힘) */
      if (targets[i].getAttribute && targets[i].getAttribute('data-go-keep')) continue;
      try { targets[i].classList.add('se-go-wait'); } catch (e2) {}
    }
    if (waitTimer) clearTimeout(waitTimer);
    waitTimer = window.setTimeout(function () { showAll(); }, WAIT_MS);
  }
  function showAll() {
    if (waitTimer) { clearTimeout(waitTimer); waitTimer = null; }
    for (var i = 0; i < targets.length; i++) {
      try { targets[i].classList.remove('se-go-wait'); } catch (e) {}
    }
  }

  function start() {
    /* 1) 캐시가 있으면 즉시 그린다 (첫 페인트부터 카운터 문구) */
    var cached = readCache();
    if (cached !== null) { remain = cached; }
    collect();
    if (remain !== null) { showAll(); paint(); } else { hideUntilKnown(); }
    /* 2) 언어가 바뀌면 페이지 스크립트가 배너를 다시 그린 뒤에 우리 숫자 문구로 덧입힌다 */
    try {
      new MutationObserver(function () { paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    } catch (e) {}
    ['langSel3', 'langSel'].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) s.addEventListener('change', function () { window.setTimeout(paint, 0); window.setTimeout(paint, 180); });
    });
    /* 3) 서버 실측값으로 갱신 — 실패/기간 종료면 기존 문구 유지하고 숨김만 해제 */
    try {
      fetch(API, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
        if (!d || d.ok !== true || d.active !== true || d.ended === true) { showAll(); return; }
        if (typeof d.remaining !== 'number' || !isFinite(d.remaining)) { showAll(); return; }
        remain = Math.max(0, Math.floor(d.remaining));
        writeCache(remain);
        paint();
        showAll();
      }).catch(function () { showAll(); });
    } catch (e) { showAll(); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  window.addEventListener('load', function () { collect(); paint(); });
})();
