/* =========================================================
   쇼츠 에볼브 카카오톡 채널 상담 링크 보정 — se-kakao.js (2026-12-26 · #118914)
   - 모든 a[href*="pf.kakao.com"] 링크를 한 곳에서 처리 (직접 건 링크 + se-chat.js 가 만든 카카오 버튼 모두)
   - 공식 1:1 채팅 주소: https://pf.kakao.com/_xahqxmX/chat (채널 확인: pf.kakao.com/_xahqxmX = 쇼츠 에볼브, 1:1 채팅 ON)
   - 안드로이드: 중간 안내 페이지 없이 카카오톡 앱 1:1 채팅방으로 바로 이동 (intent)
   - 카카오톡 인앱브라우저: kakaotalk:// 스킴으로 채팅방 열기 (새 탭·중간 페이지 막힘 방지)
   - 아이폰·PC: https://pf.kakao.com/_xahqxmX/chat 그대로 (카카오가 앱을 호출하는 공식 방식)
   ========================================================= */
(function () {
  'use strict';
  var CHANNEL_ID = '_xahqxmX';

  function idOf(href) {
    var m = String(href || '').match(/pf\.kakao\.com\/([^\/?#]+)/);
    return (m && m[1]) ? m[1] : CHANNEL_ID;
  }

  function go(a, e) {
    var id = idOf(a.getAttribute('href'));
    var ua = navigator.userAgent || '';
    var isKakao = /KAKAOTALK/i.test(ua);
    var isAndroid = /Android/i.test(ua);
    if (isKakao) {
      /* 카카오톡 인앱브라우저 — 앱 안이므로 kakaotalk:// 스킴이 바로 열린다 */
      e.preventDefault();
      window.location.href = 'kakaotalk://plusfriend/chat/' + id;
      return;
    }
    if (isAndroid) {
      /* 안드로이드 브라우저 — 카카오톡 앱으로 바로(없으면 공식 채팅 안내 페이지로) */
      e.preventDefault();
      window.location.href = 'intent://plusfriend/chat/' + id +
        '#Intent;scheme=kakaotalk;package=com.kakao.talk;S.browser_fallback_url=' +
        encodeURIComponent('https://pf.kakao.com/' + id + '/chat') + ';end';
      return;
    }
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented) return;
    var t = e.target;
    var a = (t && t.closest) ? t.closest('a[href*="pf.kakao.com"]') : null;
    if (!a) return;
    go(a, e);
  }, true);
})();
