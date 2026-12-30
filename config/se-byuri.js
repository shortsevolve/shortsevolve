/*! se-byuri.js — 🎨 2026-12-30 모바일 UI/UX 품격 리뉴얼: 떠 있는 '별이' 배너 → 본문 흐름 속 「별이에게 묻기」
 *  · 폰(≤768px)에서는 떠 있는 sechat-fab 를 숨기고(se-type-mobile.css), 이 버튼으로 상담 패널을 연다 → 글자·버튼 위 겹침 0
 *  · <button data-se-byuri> 에 15개국어 라벨을 채우고, 클릭하면 #sechatFab.click() (기존 별이 챗봇 100% 그대로)
 *  · <html lang> 이 바뀌면 자동으로 다시 그린다
 */
(function () {
  'use strict';
  if (window.SEByuri) return;
  var T = {
    ko: { t: '안내원 별이에게 묻기', s: '15개국어로 궁금한 점을 바로 물어보세요', a: '안내원 별이에게 묻기' },
    en: { t: 'Ask Byuri, your guide', s: 'Ask anything in 15 languages — instant answers', a: 'Ask Byuri, your guide' },
    ja: { t: '案内役ビョリに聞く', s: '15言語で何でもすぐに質問できます', a: '案内役ビョリに聞く' },
    zh: { t: '问向导 Byuri', s: '用 15 种语言随时提问，立即得到回答', a: '问向导 Byuri' },
    es: { t: 'Pregunta a Byuri, tu guía', s: 'Pregunta lo que quieras en 15 idiomas al instante', a: 'Pregunta a Byuri, tu guía' },
    fr: { t: 'Demandez à Byuri, votre guide', s: 'Posez vos questions en 15 langues, réponse immédiate', a: 'Demandez à Byuri, votre guide' },
    hi: { t: 'गाइड ब्युरी से पूछें', s: '15 भाषाओं में कुछ भी तुरंत पूछें', a: 'गाइड ब्युरी से पूछें' },
    de: { t: 'Frag Byuri, deine Begleitung', s: 'Frag alles in 15 Sprachen – sofortige Antwort', a: 'Frag Byuri, deine Begleitung' },
    ar: { t: 'اسأل المرشدة بيوري', s: 'اسأل أي شيء بـ 15 لغة واحصل على رد فوري', a: 'اسأل المرشدة بيوري' },
    pt: { t: 'Pergunte à Byuri, sua guia', s: 'Pergunte o que quiser em 15 idiomas na hora', a: 'Pergunte à Byuri, sua guia' },
    it: { t: 'Chiedi a Byuri, la tua guida', s: 'Chiedi qualsiasi cosa in 15 lingue, risposta immediata', a: 'Chiedi a Byuri, la tua guida' },
    th: { t: 'ถามไกด์บยูรี', s: 'ถามได้ทุกเรื่องใน 15 ภาษา ตอบทันที', a: 'ถามไกด์บยูรี' },
    id: { t: 'Tanya pemandu Byuri', s: 'Tanyakan apa saja dalam 15 bahasa, dijawab instan', a: 'Tanya pemandu Byuri' },
    vi: { t: 'Hỏi hướng dẫn viên Byuri', s: 'Hỏi bất cứ điều gì bằng 15 ngôn ngữ, trả lời ngay', a: 'Hỏi hướng dẫn viên Byuri' },
    nl: { t: 'Vraag het je gids Byuri', s: 'Vraag alles in 15 talen – direct antwoord', a: 'Vraag het je gids Byuri' }
  };
  function curLang() {
    var l = String(document.documentElement.getAttribute('lang') || 'ko').toLowerCase().slice(0, 2);
    if (T[l]) return l;
    var sel = document.getElementById('langSel');
    if (sel && T[String(sel.value || '').slice(0, 2)]) return String(sel.value).slice(0, 2);
    return 'ko';
  }
  function paint() {
    var d = T[curLang()];
    var list = document.querySelectorAll('[data-se-byuri]');
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      var t = b.querySelector('.se-byuri-t'); if (t) t.textContent = d.t;
      var s = b.querySelector('.se-byuri-s'); if (s) s.textContent = d.s;
      b.setAttribute('aria-label', d.a);
    }
  }
  function open() {
    var fab = document.getElementById('sechatFab');
    if (fab) { try { fab.click(); } catch (e) {} }
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-se-byuri]') : null;
    if (b) { e.preventDefault(); open(); }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
  try {
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    var sel = document.getElementById('langSel');
    if (sel) sel.addEventListener('change', function () { setTimeout(paint, 60); });
  } catch (e) {}
  window.SEByuri = { paint: paint, open: open };
})();
