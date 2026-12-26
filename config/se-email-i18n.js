/*! se-email-i18n.js — 문의 폼 → 사장님 메일 15개국어 쌍방 통번역 (2026-12-26 · #118430)
 *  · 페이지의 문의 폼이 FlowForm(shortsevolve.ai@gmail.com)으로 제출되기 전에 가로채서,
 *    방문자가 자기 언어로 쓴 자유 입력(내용·메모 등)을 Worker /email-translate 로 한국어 번역해
 *    '🇰🇷 한국어 번역 · <항목>' 필드를 원문과 함께 덧붙인다 → 사장님 메일 = [한국어 번역 + 고객 원문].
 *  · 한국어 페이지·짧은 값(이름·이메일·번호·URL)은 건드리지 않는다. 실패하면 원래대로 그냥 보낸다.
 *  · 이미 챗봇 위젯(/lead)이 번역·요약을 끝낸 제출(AI 추천 첫 답장·한국어 번역 필드가 이미 있는 경우)은 건너뛴다.
 */
(function () {
  'use strict';
  if (window.__SE_EMAIL_I18N__) return;
  window.__SE_EMAIL_I18N__ = true;

  var API = 'https://se-chatbot-ai.shortsevolve-ai.workers.dev';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var NATIVE = {
    ko: '한국어', en: 'English', ja: '日本語', zh: '中文', es: 'Español', fr: 'Français', hi: 'हिन्दी',
    de: 'Deutsch', ar: 'العربية', pt: 'Português', it: 'Italiano', th: 'ไทย', id: 'Bahasa Indonesia', vi: 'Tiếng Việt', nl: 'Nederlands'
  };
  var MAX_FIELDS = 3;
  var MAX_CHARS = 3000;

  function pageLang() {
    var l = '';
    try { l = String(document.documentElement.lang || '').toLowerCase().replace(/_/g, '-').split('-')[0]; } catch (e) {}
    if (LANGS.indexOf(l) > -1) return l;
    try { var m = localStorage.getItem('se_lang_manual'); if (m && LANGS.indexOf(m) > -1) return m; } catch (e2) {}
    var nav = String(navigator.language || 'en').toLowerCase().split('-')[0];
    return LANGS.indexOf(nav) > -1 ? nav : 'en';
  }
  function mostlyHangul(s) {
    var t = String(s || '').replace(/\s+/g, '');
    if (!t) return true;
    var h = (t.match(/[\uac00-\ud7a3]/g) || []).length;
    return h / t.length >= 0.35;
  }
  function isStructured(v) {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;          // email
    if (/^https?:\/\//i.test(v)) return true;                          // URL
    if (/^[+()\-\d.\s]{7,}$/.test(v)) return true;                      // phone / numbers
    if (/^[\[{].*[\]}]$/.test(v.trim())) return true;                   // JSON-like
    return false;
  }
  function candidateFields(body) {
    var out = [];
    for (var k in body) {
      if (!Object.prototype.hasOwnProperty.call(body, k)) continue;
      if (k.charAt(0) === '_') continue;
      var v = body[k];
      if (typeof v !== 'string') continue;
      v = v.trim();
      if (v.length < 12) continue;
      if (!/\s/.test(v) && v.length < 24) continue;
      if (isStructured(v)) continue;
      if (mostlyHangul(v)) continue;
      out.push({ key: k, text: v.slice(0, 2000) });
      if (out.length >= MAX_FIELDS) break;
    }
    return out;
  }
  function translateToKo(text, lang) {
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 9000) : null;
    var opts = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text, from: lang, to: 'ko' })
    };
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(API + '/email-translate', opts)
      .then(function (r) { return r.json().catch(function () { return null; }); })
      .then(function (d) { if (timer) clearTimeout(timer); return (d && d.ok && d.translated_text) ? d.translated_text : ''; })
      .catch(function () { if (timer) clearTimeout(timer); return ''; });
  }
  function enrich(body) {
    var lang = pageLang();
    if (lang === 'ko') return Promise.resolve(null);
    var has = function (needle) { for (var k in body) if (k.indexOf(needle) > -1) return true; return false; };
    if (has('한국어 번역') || has('AI 추천 첫 답장')) return Promise.resolve(null); // 이미 통번역·요약된 제출
    var cands = candidateFields(body);
    if (!cands.length) return Promise.resolve(null);
    var total = 0, use = [];
    for (var i = 0; i < cands.length; i++) {
      if (total + cands[i].text.length > MAX_CHARS) continue;
      total += cands[i].text.length;
      use.push(cands[i]);
    }
    if (!use.length) return Promise.resolve(null);
    return Promise.all(use.map(function (c) { return translateToKo(c.text, lang); })).then(function (res) {
      var any = false;
      var extra = {};
      for (var j = 0; j < use.length; j++) {
        if (!res[j]) continue;
        any = true;
        var label = String(use[j].key).replace(/^[^\p{L}\p{N}]+/u, '').slice(0, 40);
        extra['🇰🇷 한국어 번역 · ' + label] = res[j];
      }
      if (!any) return null;
      if (!body['고객 언어']) extra['고객 언어 (자동 통번역)'] = (NATIVE[lang] || lang) + ' (' + lang + ')';
      var out = {};
      for (var k2 in body) if (Object.prototype.hasOwnProperty.call(body, k2)) out[k2] = body[k2];
      for (var k3 in extra) out[k3] = extra[k3];
      return out;
    }).catch(function () { return null; });
  }

  var origFetch = window.fetch;
  window.fetch = function (input, init) {
    try {
      var url = (typeof input === 'string') ? input : ((input && input.url) || '');
      var method = String((init && init.method) || (typeof input !== 'string' && input && input.method) || 'GET').toUpperCase();
      if (method === 'POST' && /^https?:\/\/([a-z0-9-]+\.)*flowform\.to\//i.test(url) && init && typeof init.body === 'string' && init.body.charAt(0) === '{') {
        var parsed = null;
        try { parsed = JSON.parse(init.body); } catch (eP) { parsed = null; }
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return enrich(parsed).then(function (enriched) {
            if (!enriched) return origFetch.call(window, input, init);
            var init2 = {};
            for (var k in init) init2[k] = init[k];
            init2.body = JSON.stringify(enriched);
            return origFetch.call(window, input, init2);
          }).catch(function () { return origFetch.call(window, input, init); });
        }
      }
    } catch (e) { /* 평소대로 전송 */ }
    return origFetch.apply(window, arguments);
  };

  window.SE_EMAIL_I18N = { pageLang: pageLang, translateToKo: translateToKo, api: API };
})();
