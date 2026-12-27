/* ── 쇼츠 에볼브 ?ref= 추천인 30일 자동 보관 (se_ref_partner) ──
   · 모든 진입점(/, /check/, /_wip_v2/crystal/, /_wip_v2/live/, /deals/seller/ 등)에서 맨 먼저 실행
   · URL의 ?ref=값을 정리해 localStorage se_ref_partner 에 저장 (만료 30일 = se_ref_partner_exp)
   · 상담·신청·채팅 전송 시 window.seGetRef() 로 값을 읽어 함께 첨부
   · 외부 링크에 추천인을 이어 붙일 때는 window.seRefAppend(url) 사용 */
(function () {
  'use strict';
  var KEY = 'se_ref_partner';
  var EXP = 'se_ref_partner_exp';
  var TTL = 30 * 24 * 3600 * 1000;

  function clean(v) {
    v = String(v == null ? '' : v).trim();
    try { v = decodeURIComponent(v); } catch (e) {}
    v = v.replace(/\s+/g, '-').replace(/[^\w\u00C0-\uFFFF.@+-]/g, '').slice(0, 48);
    return v;
  }

  function get() {
    try {
      var v = localStorage.getItem(KEY) || '';
      if (!v) return '';
      var exp = Number(localStorage.getItem(EXP) || 0);
      if (exp && Date.now() > exp) {
        localStorage.removeItem(KEY);
        localStorage.removeItem(EXP);
        return '';
      }
      return v;
    } catch (e) { return ''; }
  }

  function capture() {
    try {
      var q = new URLSearchParams(location.search).get('ref');
      if (q != null) {
        var c = clean(q);
        if (c) {
          localStorage.setItem(KEY, c);
          localStorage.setItem(EXP, String(Date.now() + TTL));
          return c;
        }
      }
    } catch (e) {}
    return get();
  }

  function append(url) {
    var r = get();
    if (!r) return url;
    try {
      var u = new URL(url, location.href);
      if (!u.searchParams.get('ref')) u.searchParams.set('ref', r);
      return u.toString();
    } catch (e) {
      return url + (url.indexOf('?') > -1 ? '&' : '?') + 'ref=' + encodeURIComponent(r);
    }
  }

  var cur = capture();
  window.seGetRef = get;
  window.seRefAppend = append;
  window.seRef = cur;
})();
