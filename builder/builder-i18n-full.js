/*! builder-i18n-full.js — Next Evolve(/builder/) 잔여 문구 15개국어 런타임 번역 (쇼츠 에볼브 · 2026-12-24)
 *  · builder-i18n.js 가 번역하지 않은 A·B·C·D 패널 본문, 체험 안내, 버튼, FAQ 하단, 안내 문구와
 *    JS 가 만드는 결과(17초 프롬프트·채널/몰 템플릿·카드허브·오류 메시지)까지 그 나라 언어로 바꾼다.
 *  · 사전: ./i18n-full/{lang}.json (한국어 원문 → 15개국어 번역). 한국어(ko)·크롤러는 아무것도 하지 않는다.
 *  · builder-i18n.js 뒤에 defer 로 읽는다. MutationObserver 로 새로 그려지는 결과도 따라 번역한다.
 */
(function () {
  'use strict';
  if (window.SEBIFull) return;
  var KEY = 'se_lang_manual';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var HTML_LANG = { zh: 'zh-CN', pt: 'pt-BR' };
  function norm(v) {
    v = String(v == null ? '' : v).toLowerCase().replace(/_/g, '-');
    var p = v.split('-')[0];
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i] === p) return p;
    return '';
  }
  function isBot() {
    try {
      var ua = navigator.userAgent || '';
      return /(googlebot|bingbot|bingpreview|yandexbot|yandex|baiduspider|duckduckbot|slurp|applebot|gptbot|oai-searchbot|chatgpt-user|claudebot|claude-web|claude-user|anthropic-ai|perplexitybot|perplexity-user|ccbot|amazonbot|facebookexternalhit|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|whatsapp|embedly|pinterestbot|redditbot|semrushbot|ahrefsbot|mj12bot|dotbot|petalbot|seznambot|bytespider|crawler|spider|crawling|bot[-_\/;\) ])/i.test(ua);
    } catch (e) { return false; }
  }
  function fromParam() {
    try { var q = norm(new URLSearchParams(location.search).get('lang')); if (q) return q; } catch (e) {}
    return '';
  }
  function fromManual() {
    try { return norm(localStorage.getItem(KEY) || sessionStorage.getItem(KEY)); } catch (e) { return ''; }
  }
  function fromNav() {
    var list = [];
    try { if (navigator.languages && navigator.languages.length) list = Array.prototype.slice.call(navigator.languages); } catch (e) {}
    try { if (navigator.language) list.push(navigator.language); } catch (e) {}
    for (var i = 0; i < list.length; i++) { var n = norm(list[i]); if (n) return n; }
    return list.length ? 'en' : '';
  }
  function detect() {
    if (isBot()) return 'ko';
    var p = fromParam(); if (p) return p;
    var m = fromManual(); if (m) return m;
    return fromNav() || 'ko';
  }
  var LANG = detect();
  /* 한국어 · 크롤러 · 사전 없는 언어는 원문(한국어) 그대로 */
  if (!LANG || LANG === 'ko') return;

  var HANGUL = /[\uac00-\ud7a3]/;
  var HAN2 = /[\uac00-\ud7a3]{2,}/;
  var PH = /\{[a-zA-Z0-9_]+\}/;
  var exact = null, rxLong = null, rxShort = null, tmpls = [];

  function normText(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function escRx(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function rxFrom(keys) {
    keys = keys.slice().sort(function (a, b) { return b.length - a.length; });
    if (!keys.length) return null;
    return new RegExp(keys.map(function (k) { return escRx(k).replace(/ /g, '\\s+'); }).join('|'), 'g');
  }
  function build() {
    exact = {};
    var longK = [], shortK = [];
    for (var k in dict) {
      if (!Object.prototype.hasOwnProperty.call(dict, k)) continue;
      var nk = normText(k);
      exact[nk] = dict[k];
      /* 4자 이상(공백 제외) 문구는 긴 문장 안에서도 치환 · 짧은 단어는 정확 일치만 */
      if (nk.replace(/\s/g, '').length >= 4) longK.push(nk); else shortK.push(nk);
    }
    rxLong = rxFrom(longK);
    rxShort = rxFrom(shortK.filter(function (k) { return k.replace(/\s/g, '').length >= 2; }));
    /* {brand}·{product}·{price} 처럼 값이 끼워 넣어지는 문장 템플릿 */
    tmpls = [];
    for (var tk in dict) {
      if (!Object.prototype.hasOwnProperty.call(dict, tk)) continue;
      if (!PH.test(tk)) continue;
      var parts = tk.split(/(\{[a-zA-Z0-9_]+\})/);
      var names = [], pat = '', lit = 0;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (!p) continue;
        if (PH.test(p)) { names.push(p.slice(1, -1)); pat += '(.+?)'; }
        else { pat += escRx(p).replace(/ /g, '\\s+'); lit += p.length; }
      }
      if (!names.length) continue;
      tmpls.push({ rx: new RegExp(pat, 'g'), names: names, val: dict[tk], lit: lit });
    }
    tmpls.sort(function (a, b) { return b.lit - a.lit; });
  }
  function subLong(s) {
    if (!rxLong || !HANGUL.test(s)) return s;
    return s.replace(rxLong, function (m) {
      var key = normText(m);
      return exact[key] != null ? exact[key] : m;
    });
  }
  function subShort(s) {
    if (!rxShort || !HANGUL.test(s)) return s;
    return s.replace(rxShort, function (m, off, str) {
      var prev = off > 0 ? str.charAt(off - 1) : '';
      var next = off + m.length < str.length ? str.charAt(off + m.length) : '';
      if (/[가-힣]/.test(prev) || /[가-힣]/.test(next)) return m;
      var key = normText(m);
      return exact[key] != null ? exact[key] : m;
    });
  }
  function subTemplates(s) {
    if (!HANGUL.test(s) || !tmpls.length) return s;
    for (var i = 0; i < tmpls.length; i++) {
      var t = tmpls[i];
      if (!HANGUL.test(s)) break;
      var out = s.replace(t.rx, function () {
        var args = arguments;
        var vals = {}, idx = 1;
        for (var j = 0; j < t.names.length; j++) { vals[t.names[j]] = args[idx++]; }
        return t.val.replace(/\{([a-zA-Z0-9_]+)\}/g, function (m2, nm) { return vals[nm] != null ? vals[nm] : m2; });
      });
      if (out !== s) s = out;
    }
    return s;
  }
  function trans(s) {
    var n = normText(s);
    if (exact[n] != null) return exact[n];
    var out = s;
    if (HANGUL.test(out)) out = subTemplates(out);
    out = subLong(out);
    out = subShort(out);
    if (HANGUL.test(out)) out = subTemplates(out);
    if (HANGUL.test(out)) out = subLong(out);
    return out;
  }
  function skipEl(el) {
    if (!el || !el.closest) return false;
    try {
      if (el.closest('script,style,noscript,.sechat-root,.svl,.notranslate,[translate="no"]')) return true;
      var r = el.closest('[data-no-i18n]');
      if (r) return true;
    } catch (e) {}
    return false;
  }
  function applyText(node) {
    var v = node.nodeValue;
    if (!v || !HANGUL.test(v)) return;
    var p = node.parentElement;
    if (p && skipEl(p)) return;
    var t = trans(v);
    if (t !== v) { try { node.nodeValue = t; } catch (e) {} }
  }
  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  function applyAttr(el) {
    if (!el || el.nodeType !== 1) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      if (!el.hasAttribute || !el.hasAttribute(a)) continue;
      var v = el.getAttribute(a);
      if (!v || !HANGUL.test(v)) continue;
      var t = trans(v);
      if (t !== v) { try { el.setAttribute(a, t); } catch (e) {} }
    }
    if (el.tagName === 'INPUT' && (el.type === 'button' || el.type === 'submit')) {
      var iv = el.value;
      if (iv && HANGUL.test(iv)) { var it = trans(iv); if (it !== iv) { try { el.value = it; } catch (e) {} } }
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { applyText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1 && skipEl(root)) return;
    try {
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
      var n; while ((n = w.nextNode())) applyText(n);
    } catch (e) {}
    try {
      if (root.nodeType === 1) applyAttr(root);
      var els = (root.querySelectorAll ? root : document).querySelectorAll('[placeholder],[aria-label],[title],[alt],input[type=button],input[type=submit]');
      for (var i = 0; i < els.length; i++) { if (!skipEl(els[i])) applyAttr(els[i]); }
    } catch (e2) {}
  }
  var queued = [], qTimer = 0, busy = false;
  function flush() {
    qTimer = 0;
    if (busy) return;
    busy = true;
    var list = queued; queued = [];
    try { for (var i = 0; i < list.length; i++) walk(list[i]); } finally { busy = false; }
  }
  function queue(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      then: {
        var tv = node.nodeValue;
        if (!tv || !HANGUL.test(tv)) break then;
        queued.push(node);
      }
    } else if (node.nodeType === 1) {
      var tx = node.textContent || '';
      var hasAttr = false;
      try { hasAttr = node.hasAttribute('placeholder') || node.hasAttribute('aria-label') || node.hasAttribute('title') || !!node.querySelector('[placeholder],[aria-label],[title]'); } catch (e) {}
      if (HANGUL.test(tx) || hasAttr) queued.push(node);
    } else if (node.nodeType === 11) {
      if (HANGUL.test(node.textContent || '')) queued.push(node);
    }
    if (queued.length > 400) queued = queued.slice(-200);
    if (!qTimer) qTimer = window.setTimeout(flush, 40);
  }
  function observe() {
    try {
      if (!window.MutationObserver) return;
      var mo = new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (m.type === 'characterData') { queue(m.target); }
          else if (m.type === 'childList') {
            for (var j = 0; j < m.addedNodes.length; j++) queue(m.addedNodes[j]);
          } else if (m.type === 'attributes') { queue(m.target); }
        }
      });
      mo.observe(document.body || document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title'] });
    } catch (e) {}
  }
  var dict = null;
  function boot() {
    if (!dict) return;
    build();
    walk(document.body || document.documentElement);
    observe();
    try { document.documentElement.setAttribute('lang', HTML_LANG[LANG] || LANG); } catch (e) {}
  }
  function load() {
    try {
      fetch('./i18n-full/' + LANG + '.json?v=20261226b', { cache: 'force-cache' })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
        .then(function (d) { dict = d; boot(); })
        .catch(function () {});
    } catch (e) {}
  }
  window.SEBIFull = { lang: LANG, ready: false, retranslate: function () { walk(document.body || document.documentElement); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();
