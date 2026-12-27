/*! se-domino.js — 4단계 단품 도미노 공용 엔진 (2026-12-27)
 *  무료 명함(/free/) · 15개국어 명함(/card/) · 5링크 허브(/hub/) 가 함께 쓴다.
 *  · 데이터 저장(localStorage 'se_domino_card_v1') · URL 승계(?d=base64url)
 *  · 명함/허브 미리보기 HTML · vCard(.vcf) · QR(SVG · qrcode-generator MIT) · 공유
 *  · 결제 모달(네이버페이·카드 / PayPal USD / 국내 계좌이체)
 */
(function () {
  'use strict';
  if (window.SED) return;

  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var NATIVE = {
    ko: '한국어', en: 'English', ja: '日本語', zh: '简体中文', es: 'Español', fr: 'Français', hi: 'हिन्दी',
    de: 'Deutsch', ar: 'العربية', pt: 'Português', it: 'Italiano', th: 'ไทย', id: 'Bahasa Indonesia',
    vi: 'Tiếng Việt', nl: 'Nederlands'
  };
  var HTML_LANG = { zh: 'zh-CN', pt: 'pt-BR' };
  var KEY = 'se_domino_card_v1';
  var THEMES = ['light', 'deep', 'cream', 'pink'];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function curLang() {
    var l = '';
    try { l = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase().split('-')[0]; } catch (e) {}
    return LANGS.indexOf(l) > -1 ? l : 'ko';
  }
  function norm(v) {
    v = String(v == null ? '' : v).toLowerCase().replace(/_/g, '-');
    var p = v.split('-')[0];
    return LANGS.indexOf(p) > -1 ? p : '';
  }

  /* ── 저장 · 승계 ── */
  function blank() { return { shop: '', name: '', role: '', theme: 'light', phone: '', email: '', kakao: '', insta: '', tagline: '' }; }
  function clean(d) {
    d = d && typeof d === 'object' ? d : {};
    var o = blank();
    o.shop = String(d.shop || '').slice(0, 40);
    o.name = String(d.name || '').slice(0, 30);
    o.role = String(d.role || '').slice(0, 30);
    o.theme = THEMES.indexOf(d.theme) > -1 ? d.theme : 'light';
    o.phone = String(d.phone || '').slice(0, 30);
    o.email = String(d.email || '').slice(0, 60);
    o.kakao = String(d.kakao || '').slice(0, 40);
    o.insta = String(d.insta || '').slice(0, 40);
    o.tagline = String(d.tagline || '').slice(0, 60);
    return o;
  }
  function load() {
    try { return clean(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return blank(); }
  }
  function save(d) {
    try { localStorage.setItem(KEY, JSON.stringify(clean(d))); } catch (e) {}
  }
  function b64e(str) {
    try { return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); } catch (e) { return ''; }
  }
  function b64d(str) {
    try {
      str = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
      while (str.length % 4) str += '=';
      return decodeURIComponent(escape(atob(str)));
    } catch (e) { return ''; }
  }
  function fromQuery() {
    try {
      var q = new URLSearchParams(location.search).get('d');
      if (!q) return null;
      var o = JSON.parse(b64d(q));
      return o && typeof o === 'object' ? clean(o) : null;
    } catch (e) { return null; }
  }
  function data() {
    var q = fromQuery();
    if (q) { save(q); return q; }
    return load();
  }

  /* ── 명함 미리보기 HTML ── */
  function telHref(v) { return 'tel:' + String(v || '').replace(/[^\d+]/g, ''); }
  function mailHref(v) { return 'mailto:' + String(v || '').trim(); }
  function instaHref(v) {
    v = String(v || '').trim();
    if (/^https?:\/\//i.test(v)) return v;
    return 'https://instagram.com/' + v.replace(/^@/, '');
  }
  function kakaoHref(v) {
    v = String(v || '').trim();
    if (/^https?:\/\//i.test(v)) return v;
    return 'https://pf.kakao.com/' + v.replace(/^@/, '');
  }

  /* kind: 'free' (1개국어) | 'card' (15개국어) */
  function cardHTML(d, cardLang, CARD, kind, ph) {
    d = clean(d);
    var cd = (CARD && (CARD[cardLang] || CARD.ko)) || {};
    cardLang = LANGS.indexOf(cardLang) > -1 ? cardLang : 'ko';
    var has = !!(d.shop || d.name);
    ph = ph || {};
    var tag = d.tagline ? d.tagline : (kind === 'free' ? (cd.tag1 || '') : (cd.tag15 || ''));
    var shop = d.shop || ph.shop || '';
    var name = d.name || ph.name || '';
    var role = d.role || ph.role || '';
    var chips = [];
    if (d.phone) chips.push('<span class="bc-chip"><b>' + esc(cd.phone || 'Tel') + '</b> ' + esc(d.phone) + '</span>');
    if (d.email) chips.push('<span class="bc-chip"><b>' + esc(cd.email || 'Email') + '</b> ' + esc(d.email) + '</span>');
    if (d.kakao) chips.push('<span class="bc-chip"><b>' + esc(cd.kakao || 'KakaoTalk') + '</b> ' + esc(d.kakao) + '</span>');
    if (d.insta) chips.push('<span class="bc-chip"><b>' + esc(cd.insta || 'Instagram') + '</b> ' + esc(d.insta) + '</span>');
    if (!chips.length) chips.push('<span class="bc-chip"><b>' + esc(cd.phone || 'Tel') + '</b> ···</span>');
    var dir = cardLang === 'ar' ? 'rtl' : 'ltr';
    return '<div class="bc' + (has ? '' : ' bc-empty') + '" data-theme="' + esc(d.theme) + '" lang="' + esc(HTML_LANG[cardLang] || cardLang) + '" dir="' + dir + '">' +
      '<span class="bc-orn" aria-hidden="true"></span>' +
      '<div class="bc-top"><div class="bc-brand">' + esc(shop || (ph.shop || '')) + '</div><div class="bc-kicker">DIGITAL BUSINESS CARD</div></div>' +
      '<div class="bc-mid"><div class="bc-name">' + esc(name || (ph.name || '')) + '</div>' +
        '<div class="bc-role">' + esc(role || (ph.role || '')) + '</div>' +
        '<div class="bc-tagline">' + esc(tag) + '</div></div>' +
      '<div><div class="bc-contacts">' + chips.join('') + '</div></div>' +
      '</div>';
  }

  /* ── 5링크 허브 미리보기 ── */
  var HUB_ICONS = ['📷', '▶️', '💬', '🛍️', '📝'];
  function domainOf(u) {
    try { return String(u || '').replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0].slice(0, 30); } catch (e) { return ''; }
  }
  function hubHTML(d, T, CARD) {
    d = d && typeof d === 'object' ? d : {};
    var links = Array.isArray(d.links) ? d.links : [];
    var filled = 0;
    var rows = '';
    for (var i = 0; i < 5; i++) {
      var lk = links[i] || {};
      var has = !!(lk && String(lk.u || '').trim());
      if (has) filled++;
      var label = (T && T['hL' + (i + 1)]) || '';
      rows += '<div class="hubv-btn' + (has ? '' : ' empty') + '">' +
        '<span class="ic" aria-hidden="true">' + HUB_ICONS[i] + '</span>' +
        '<span class="tx"><b>' + esc(label) + '</b>' + (has ? '<em>' + esc(domainOf(lk.u)) + '</em>' : '') + '</span>' +
        '<span class="go" aria-hidden="true">→</span></div>';
    }
    var nm = d.shop || d.name || (T && T.hName) || '';
    var ch = String(nm || '?').trim().charAt(0).toUpperCase() || '?';
    return '<div class="hubv' + (filled ? '' : ' hubv-empty') + '">' +
      '<div class="hubv-av" aria-hidden="true">' + esc(ch) + '</div>' +
      '<div class="hubv-name">' + esc(nm) + '</div>' +
      '<div class="hubv-sub">' + esc((T && T.hMyLinks) || 'MY LINKS') + '</div>' +
      '<div class="hubv-list">' + rows + '</div>' +
      '</div>';
  }

  /* ── vCard · 저장 · QR · 공유 ── */
  function vcard(d, cardLang) {
    d = clean(d);
    cardLang = LANGS.indexOf(cardLang) > -1 ? cardLang : 'ko';
    function e(s) { return String(s == null ? '' : s).replace(/\r?\n/g, ' ').replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;'); }
    var out = ['BEGIN:VCARD', 'VERSION:3.0'];
    out.push('N:' + e(d.name) + ';;;;');
    out.push('FN:' + e(d.name || d.shop));
    if (d.shop) out.push('ORG:' + e(d.shop));
    if (d.role) out.push('TITLE:' + e(d.role));
    if (d.phone) out.push('TEL;TYPE=CELL:' + String(d.phone).replace(/[^\d+]/g, ''));
    if (d.email) out.push('EMAIL;TYPE=WORK:' + e(d.email));
    if (d.kakao) out.push('X-SOCIALPROFILE;TYPE=kakaotalk:' + kakaoHref(d.kakao));
    if (d.insta) out.push('X-SOCIALPROFILE;TYPE=instagram:' + instaHref(d.insta));
    if (d.tagline) out.push('NOTE:' + e(d.tagline));
    out.push('END:VCARD');
    return out.join('\r\n') + '\r\n';
  }
  function download(name, mime, text) {
    try {
      var blob = new Blob([text], { type: mime });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 1500);
      return true;
    } catch (e) { return false; }
  }
  function qrSvg(text) {
    try {
      if (typeof qrcode !== 'function') return '';
      var qr = qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    } catch (e) { try { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"></svg>'; } catch (e2) { return ''; } }
  }
  /* QR 을 <img> 로 그린다 (2026-12-27) — 폰에서 손가락으로 꾹 누르면 [이미지 저장/공유]가 떠서
     카톡으로 받은 QR 그림도 그대로 인식할 수 있다. */
  function qrImg(text) {
    try {
      if (typeof qrcode !== 'function') return '';
      var qr = qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      return qr.createImgTag(6, 6, 'QR code');
    } catch (e) { return qrSvg(text); }
  }
  function toast(msg) {
    var el = document.getElementById('dToast');
    if (!el) { el = document.createElement('div'); el.id = 'dToast'; el.className = 'd-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('on'); }, 2400);
  }
  function share(title, text, url) {
    try {
      if (navigator.share) {
        navigator.share({ title: title, text: text, url: url }).catch(function () {});
        return 'share';
      }
    } catch (e) {}
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url); return 'copy'; }
    } catch (e2) {}
    return 'none';
  }

  /* ── 결제 모달 ──
     opts: { item, price, usd, naver, paypal, bank, T (dict), payNote } */
  function pay(opts) {
    opts = opts || {};
    var T = opts.T || {};
    var modal = document.getElementById('payModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'payModal'; modal.className = 'paym'; modal.hidden = true;
      document.body.appendChild(modal);
    }
    var html = '<div class="paym-card" role="dialog" aria-modal="true" aria-labelledby="paymT">' +
      '<button type="button" class="paym-x" data-pay-close aria-label="' + esc(T.close || 'Close') + '">✕</button>' +
      '<p class="paym-k">' + esc(T.payTitle || 'Pay') + '</p>' +
      '<h3 class="paym-t" id="paymT">' + esc(opts.item || '') + '</h3>' +
      '<p class="paym-l">' + esc(opts.price || '') + '</p>' +
      '<div class="paym-list">';
    if (opts.naver) html += '<a class="paym-btn paym-nv" href="' + esc(opts.naver) + '" target="_blank" rel="noopener noreferrer">' + esc(T.payNaver || 'Naver Pay') + '</a>';
    if (opts.paypal) html += '<a class="paym-btn paym-pp" href="' + esc(opts.paypal) + '" target="_blank" rel="noopener noreferrer">' + esc((T.payPaypal || 'PayPal {usd}').replace('{usd}', opts.usd || '')) + '</a>';
    if (opts.bank) {
      html += '<p class="paym-or"><span>' + esc(T.payOr || 'or bank transfer') + '</span></p>' +
        '<div class="paym-bank"><span class="bl">' + esc(T.payBankLbl || 'Bank') + '</span><b dir="ltr">' + esc(T.payBankName || '') + '</b>' +
        '<p>' + esc(T.payBankNote || '') + '</p>' +
        '<div class="row"><button type="button" data-pay-copy>' + esc(T.payCopy || 'Copy') + '</button>' +
        '<a href="' + esc(mailHref('shortsevolve.ai@gmail.com') + '?subject=' + encodeURIComponent((T.payMailSubj || 'Payment confirmation') + ' — ' + (opts.item || ''))) + '">' + esc(T.payMail || 'Email us →') + '</a></div></div>';
    }
    html += '</div>' +
      '<p class="paym-note">' + esc(opts.note || T.payNote || '') + '</p>' +
      '<p class="paym-biz">' + esc(T.payBiz || '') + '</p>' +
      '</div>';
    modal.innerHTML = html;
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var x = modal.querySelector('[data-pay-close]'); if (x) { try { x.focus(); } catch (e) {} }
  }
  function closePay() {
    var modal = document.getElementById('payModal');
    if (!modal || modal.hidden) return;
    modal.hidden = true; modal.innerHTML = '';
    document.documentElement.style.overflow = '';
  }
  document.addEventListener('click', function (ev) {
    var el = ev.target;
    while (el && el !== document) {
      if (el.getAttribute) {
        if (el.hasAttribute('data-pay-close')) { closePay(); return; }
        if (el.hasAttribute('data-pay-copy')) {
          var num = '100223567388';
          var btn = el;
          var done = function () { var T = (window.SED_T || {}); btn.textContent = T.payCopied || 'Copied ✓'; setTimeout(function () { btn.textContent = T.payCopy || 'Copy'; }, 1800); };
          try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(num).then(done, done); else done(); } catch (e) { done(); }
          return;
        }
      }
      el = el.parentNode;
    }
    if (ev.target && ev.target.id === 'payModal') closePay();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closePay(); });

  window.SED = {
    LANGS: LANGS, NATIVE: NATIVE, HTML_LANG: HTML_LANG, THEMES: THEMES,
    $: $, $$: $$, esc: esc, curLang: curLang, norm: norm,
    blank: blank, clean: clean, load: load, save: save, data: data, fromQuery: fromQuery, b64e: b64e, b64d: b64d,
    telHref: telHref, mailHref: mailHref, instaHref: instaHref, kakaoHref: kakaoHref,
    cardHTML: cardHTML, hubHTML: hubHTML, vcard: vcard, download: download, qrSvg: qrSvg, qrImg: qrImg,
    toast: toast, share: share, pay: pay, closePay: closePay
  };
})();
