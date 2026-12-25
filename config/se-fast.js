/*!
 * se-fast.js — SHORTS EVOLVE 초경량 로딩 엔진 v1.0 (2026-12-26)
 * 화면·디자인·섹션 순서는 그대로 두고, 뷰포트 아래 미디어의 초기 다운로드만 미룬다.
 *
 * 사용법 (HTML 마크업):
 *   <video data-se-lazy-video preload="none" data-poster="/media/poster.jpg" [autoplay] ...>
 *     <source src="..." type="video/mp4">
 *   </video>
 *
 * 동작:
 *   1) 첫 화면(히어로) 밖의 영상은 preload="none" + poster 지연(data-poster) 상태로 HTML에 존재.
 *   2) IntersectionObserver(rootMargin: '300px')로 뷰포트 300px 근처에 들어오면
 *      poster 적용 → preload="metadata" → (autoplay 속성이 있는 영상만, 모션 최소화 설정이 아니면) 재생 시작.
 *   3) 사용자가 직접 재생 버튼을 누르거나 play 이벤트가 발생하면 즉시 활성화(로드/재생).
 *   4) IntersectionObserver 미지원 브라우저는 전부 즉시 활성화(기존과 동일 동작).
 */
(function () {
  'use strict';
  if (window.__seFast) return;
  window.__seFast = true;

  var reduce = false;
  try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  function wantsAutoplay(v) {
    if (reduce) return false;
    if (v.getAttribute('data-autoplay') === 'off') return false;
    return v.hasAttribute('autoplay') || v.getAttribute('data-autoplay') === 'on';
  }

  function playVideo(v) {
    if (!wantsAutoplay(v)) return;
    try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }

  /* noLoad=true: 사용자가 이미 재생을 시작한 경우(play()/클릭) — load()로 재생을 끊지 않는다. */
  function activate(v, noLoad) {
    if (!v) return;
    var fresh = !v.__seOn;
    if (fresh) {
      v.__seOn = true;
      var poster = v.getAttribute('data-poster');
      if (poster && !v.getAttribute('poster')) v.setAttribute('poster', poster);
      if (v.getAttribute('preload') === 'none') v.setAttribute('preload', 'metadata');
      if (!noLoad && v.networkState === 0) { try { v.load(); } catch (e) {} }
    }
  }

  function setup(v) {
    v.addEventListener('play', function () { activate(v, true); }, true);
    v.addEventListener('pointerdown', function () { activate(v, true); }, { passive: true, capture: true });
    v.addEventListener('click', function () { activate(v, true); }, { passive: true, capture: true });
  }

  function boot() {
    var list = [].slice.call(document.querySelectorAll('video[data-se-lazy-video]'));
    if (!list.length) return;
    list.forEach(setup);

    if (!('IntersectionObserver' in window)) {
      list.forEach(function (v) { activate(v, false); playVideo(v); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var en = entries[i];
        if (!en.isIntersecting) continue;
        var v = en.target;
        io.unobserve(v);
        var already = !!v.__seOn;
        activate(v, false);
        if (!already) playVideo(v);
      }
    }, { rootMargin: '300px 0px', threshold: 0 });

    list.forEach(function (v) { io.observe(v); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  window.SEFast = { activate: activate };
})();
