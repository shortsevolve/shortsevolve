/*! se-funnel.js — 쇼츠 에볼브 핵심 퍼널 GA4 이벤트 5단계 공용 헬퍼 (2026-12-31 · 뮤즈 25번)
 *  ※ 표기 규칙: 「25번 · 핵심 퍼널 GA4 이벤트 계측 (se_funnel 5단계)」
 *  · 단계: preview_start → preview_done → share_click → vip_apply → paid_click
 *  · 페이지에 gtag(GA4)가 이미 연결돼 있으면 조용히 gtag('event', 단계, 파라미터)를 쏜다.
 *  · gtag가 없으면 아무 일도 하지 않는다 — 오류 0 · 콘솔 0 (안전한 no-op).
 *    나중에 gtag가 로드되면(예: se-track.js) 대기분을 한 번에 흘려보낸다.
 *  · 쓰는 법: window.seFunnel('preview_start', { product: 'crystal' })
 */
(function () {
  'use strict';
  if (window.seFunnel && window.seFunnel.__se) return;
  var STEPS = ['preview_start', 'preview_done', 'share_click', 'vip_apply', 'paid_click'];
  var queue = [];
  function hasGtag() { return typeof window.gtag === 'function'; }
  function baseParams(name, params) {
    var p = {
      funnel: 'se_funnel',
      step: name,
      page: (location.pathname || '/'),
      lang: (document.documentElement.getAttribute('lang') || '')
    };
    if (params) {
      for (var k in params) {
        if (Object.prototype.hasOwnProperty.call(params, k) && params[k] != null && params[k] !== '') p[k] = params[k];
      }
    }
    return p;
  }
  function send(name, params) {
    try { window.gtag('event', name, baseParams(name, params)); return true; } catch (e) { return false; }
  }
  function flush() {
    if (!hasGtag() || !queue.length) return;
    var q = queue.slice();
    queue.length = 0;
    for (var i = 0; i < q.length; i++) send(q[i][0], q[i][1]);
  }
  function seFunnel(name, params) {
    if (!name) return false;
    if (hasGtag()) return send(name, params);
    queue.push([name, params || {}]);
    if (queue.length > 40) queue.shift();
    return false;
  }
  seFunnel.__se = true;
  seFunnel.steps = STEPS;
  seFunnel.flush = flush;
  window.seFunnel = seFunnel;
  /* gtag가 뒤에 로드되는 경우 대비 — 최대 20초 가볍게 확인 후 멈춘다 (없으면 그냥 no-op) */
  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    if (hasGtag()) { flush(); clearInterval(timer); }
    else if (tries >= 16) clearInterval(timer);
  }, 1200);
  try { window.addEventListener('load', function () { try { flush(); } catch (e) {} }); } catch (e) {}
  /* 2027-01-01 · 경량 JS 오류 감시 — window.gtag가 있으면 js_error만 조용히 전송 (메시지 120자 이내 · 파일명만 · 개인정보 0 · 페이지당 최대 5건) */
  var errCount = 0;
  function reportJsError(msg, file, line) {
    try {
      if (errCount >= 5 || !hasGtag()) return;
      errCount++;
      var m = String(msg == null ? '' : msg).replace(/\s+/g, ' ').replace(/[?#].*$/, '').slice(0, 120);
      var f = String(file == null ? '' : file).replace(/[?#].*$/, '').split(/[\\/]/).pop().slice(0, 60);
      window.gtag('event', 'js_error', {
        funnel: 'se_funnel',
        step: 'js_error',
        page: (location.pathname || '/'),
        lang: (document.documentElement.getAttribute('lang') || ''),
        message: m,
        file: f,
        line: (Number(line) || 0)
      });
    } catch (e) {}
  }
  try {
    window.addEventListener('error', function (ev) {
      if (!ev || (ev.target && ev.target !== window && ev.target.tagName)) return;
      reportJsError(ev.message, ev.filename, ev.lineno);
    });
    window.addEventListener('unhandledrejection', function (ev) {
      var rs = ev && ev.reason;
      reportJsError(rs && (rs.message || rs), '', 0);
    });
  } catch (e) {}
})();
