/* =========================================================
   쇼츠 에볼브 4색 페이지 테마 — 공통 모듈 (2026-12-26 · #118632/#118639/#118644 · #118862)
   - 각 방의 기본 색은 그대로 두고, 상단에 4색 버튼을 모두 표시
   - 지금 선택된 색 버튼에만 active(진한 테두리·굵은 글씨) 강조
   - 연한 그린(light) · 딥 그린(deep) · 크림 골드(cream) · 연한 핑크(pink)
   - 사용법:
       <html lang="ko" data-se-page="magazine" data-se-default="light">
       <head> ... <link rel="stylesheet" href="/config/se-theme.css?v=20261226b">
                  <script src="/config/se-theme.js?v=20261226b"></script>
   - 색 규칙은 /config/se-theme.css (html[data-se-page="…"][data-se-theme="…"]) 에 있음
   ========================================================= */
(function () {
  'use strict';
  var THEMES = ['light', 'deep', 'cream', 'pink'];
  /* [연한 그린, 딥 그린, 크림 골드, 연한 핑크, 그룹 이름] — /live/ 15개국어 라벨과 같은 톤 */
  var LABELS = {
    ko: ['연한 그린', '딥 그린', '크림 골드', '연한 핑크', '페이지 색상 테마', '테마'],
    en: ['Light green', 'Deep green', 'Cream gold', 'Soft pink', 'Page color theme', 'Theme'],
    ja: ['ライトグリーン', 'ディープグリーン', 'クリームゴールド', 'ソフトピンク', 'ページの配色テーマ', 'テーマ'],
    zh: ['浅绿色', '深绿色', '奶油金色', '柔和粉色', '页面配色主题', '主题'],
    es: ['Verde claro', 'Verde profundo', 'Crema dorado', 'Rosa suave', 'Tema de color de la página', 'Tema'],
    fr: ['Vert clair', 'Vert profond', 'Crème doré', 'Rose poudré', 'Thème de couleur de la page', 'Thème'],
    hi: ['हल्का हरा', 'गहरा हरा', 'क्रीम गोल्ड', 'सॉफ्ट पिंक', 'पृष्ठ रंग थीम', 'थीम'],
    de: ['Hellgrün', 'Dunkelgrün', 'Cremegold', 'Zartrosa', 'Seiten-Farbthema', 'Thema'],
    ar: ['أخضر فاتح', 'أخضر داكن', 'كريمي ذهبي', 'وردي ناعم', 'سمة ألوان الصفحة', 'السمة'],
    pt: ['Verde claro', 'Verde escuro', 'Creme dourado', 'Rosa suave', 'Tema de cor da página', 'Tema'],
    it: ['Verde chiaro', 'Verde scuro', 'Crema oro', 'Rosa pastello', 'Tema colori della pagina', 'Tema'],
    th: ['เขียวอ่อน', 'เขียวเข้ม', 'ครีมโกลด์', 'ชมพูอ่อน', 'ธีมสีหน้าเว็บ', 'ธีม'],
    id: ['Hijau muda', 'Hijau tua', 'Krem emas', 'Merah muda lembut', 'Tema warna halaman', 'Tema'],
    vi: ['Xanh nhạt', 'Xanh đậm', 'Kem vàng', 'Hồng nhạt', 'Chủ đề màu trang', 'Chủ đề'],
    nl: ['Lichtgroen', 'Diepgroen', 'Crèmegoud', 'Zachtroze', 'Paginakleurenthema', 'Thema']
  };
  /* 2027-01-02 — 5색 구슬 표준(투명 크리스탈 · 에메랄드 · 골드 · 로즈 핑크 · 사파이어 블루) — /crystal/·별이 창(se-lounge.js) 5색과 같은 이름·색.
     html[data-se-theme5="1"] 인 페이지(대문)에서만 5번째 sapphire 구슬을 더한다. 나머지 페이지는 기존 4색 그대로. */
  var LABELS5 = {
    ko: ['투명 크리스탈', '에메랄드', '골드', '로즈 핑크', '사파이어 블루', '페이지 색상 테마', '테마'],
    en: ['Crystal Clear', 'Emerald', 'Gold', 'Rose Pink', 'Sapphire Blue', 'Page color theme', 'Theme'],
    ja: ['透明クリスタル', 'エメラルド', 'ゴールド', 'ローズピンク', 'サファイアブルー', 'ページの配色テーマ', 'テーマ'],
    zh: ['透明水晶', '翡翠绿', '金色', '玫瑰粉', '宝石蓝', '页面配色主题', '主题'],
    es: ['Cristal transparente', 'Esmeralda', 'Oro', 'Rosa', 'Azul zafiro', 'Tema de color de la página', 'Tema'],
    fr: ['Cristal transparent', 'Émeraude', 'Or', 'Rose poudré', 'Bleu saphir', 'Thème de couleur de la page', 'Thème'],
    hi: ['पारदर्शी क्रिस्टल', 'पन्ना', 'सुनहरा', 'गुलाबी', 'नीलम नीला', 'पृष्ठ रंग थीम', 'थीम'],
    de: ['Klarkristall', 'Smaragd', 'Gold', 'Rosarot', 'Saphirblau', 'Seiten-Farbthema', 'Thema'],
    ar: ['كريستال شفاف', 'زمردي', 'ذهبي', 'وردي', 'أزرق ياقوتي', 'سمة ألوان الصفحة', 'السمة'],
    pt: ['Cristal transparente', 'Esmeralda', 'Ouro', 'Rosa', 'Azul safira', 'Tema de cor da página', 'Tema'],
    it: ['Cristallo trasparente', 'Smeraldo', 'Oro', 'Rosa', 'Blu zaffiro', 'Tema colori della pagina', 'Tema'],
    th: ['คริสตัลใส', 'มรกต', 'ทอง', 'ชมพูกุหลาบ', 'แซฟไฟร์บลู', 'ธีมสีหน้าเว็บ', 'ธีม'],
    id: ['Kristal Bening', 'Zamrud', 'Emas', 'Merah Muda', 'Biru Safir', 'Tema warna halaman', 'Tema'],
    vi: ['Pha lê trong', 'Ngọc lục bảo', 'Vàng', 'Hồng phấn', 'Xanh sapphire', 'Chủ đề màu trang', 'Chủ đề'],
    nl: ['Helder kristal', 'Smaragd', 'Goud', 'Rozeroze', 'Saffierblauw', 'Paginakleurenthema', 'Thema']
  };
  var root = document.documentElement;
  var page = root.getAttribute('data-se-page') || '';
  var FIVE = root.getAttribute('data-se-theme5') === '1';
  if (FIVE) THEMES.push('sapphire');
  /* 2026-12-28 — /check/ · /deals/seller/ 상단 테마 바는 크리스탈 명함 스타일 4색 원형 구슬(라벨 없음·항상 펼침·⚙ 테마 버튼 없음). 다른 페이지는 기존 알약 칩 그대로. */
  var isBeads = page === 'check' || page === 'seller' || page === 'home' || page === 'friends';
  var dflt = root.getAttribute('data-se-default') || 'cream';
  if (THEMES.indexOf(dflt) < 0) dflt = 'cream';
  var STORE = 'se_page_theme:' + (page || location.pathname);
  var current = dflt;

  function readSaved() {
    try {
      var v = localStorage.getItem(STORE);
      if (v && THEMES.indexOf(v) > -1) return v;
    } catch (e) {}
    return '';
  }
  function langKey() {
    var l = '';
    try { l = (root.getAttribute('lang') || 'ko').toLowerCase(); } catch (e) { l = 'ko'; }
    l = String(l).slice(0, 2);
    return LABELS[l] ? l : 'en';
  }
  function labels() { return FIVE ? (LABELS5[langKey()] || LABELS5.en) : (LABELS[langKey()] || LABELS.en); }

  function apply(th, save) {
    if (THEMES.indexOf(th) < 0) th = dflt;
    current = th;
    root.setAttribute('data-se-theme', th);
    try { root.style.colorScheme = (th === 'deep' || th === 'sapphire') ? 'dark' : 'light'; } catch (e) {}
    if (save) { try { localStorage.setItem(STORE, th); } catch (e) {} }
    paint();
    try { document.dispatchEvent(new CustomEvent('se-theme-change', { detail: { page: page, theme: th } })); } catch (e) {}
  }

  var bar = null, box = null, tg = null;
  function paint() {
    if (!bar) return;
    var L = labels();
    var NAMES = FIVE ? L.slice(0, 5) : L.slice(0, 4);
    var L_ARIA = FIVE ? L[5] : L[4];
    var L_SHORT = FIVE ? L[6] : L[5];
    bar.setAttribute('aria-label', L_ARIA);
    if (tg) {
      tg.setAttribute('aria-label', L_ARIA);
      tg.setAttribute('title', L_ARIA);
      var lab = tg.querySelector('.se-ths');
      if (lab) lab.textContent = L_SHORT || '테마';
    }
    if (!box) return;
    while (box.firstChild) box.removeChild(box.firstChild);
    /* 4색 버튼을 모두 표시하고, 지금 적용된 색 버튼에 active(진한 테두리·굵은 글씨) 강조 */
    for (var i = 0; i < THEMES.length; i++) {
      var th = THEMES[i];
      var on = th === current;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'se-thbtn notranslate' + (isBeads ? ' se-bead' : '') + (on ? ' active' : '');
      b.setAttribute('translate', 'no');
      b.setAttribute('data-se-theme-btn', th);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var nm = NAMES[i] || th;
      b.setAttribute('aria-label', nm);
      b.setAttribute('title', nm);
      var dot = document.createElement('i');
      dot.setAttribute('aria-hidden', 'true');
      b.appendChild(dot);
      if (!isBeads) {
        var sp = document.createElement('span');
        sp.textContent = nm;
        b.appendChild(sp);
      }
      b.addEventListener('click', function () {
        var t = this.getAttribute('data-se-theme-btn');
        if (t === current) return;
        apply(t, true);
        try { if (typeof gtag === 'function') gtag('event', 'se_theme', { page: page, theme: t }); } catch (e) {}
      });
      box.appendChild(b);
    }
  }

  function setOpen(on) {
    if (!bar || !box || !tg) return;
    box.hidden = !on;
    bar.setAttribute('data-open', on ? '1' : '0');
    tg.setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  function build() {
    if (bar || !document.body) return;
    bar = document.createElement('div');
    bar.className = 'se-thbar notranslate';
    bar.setAttribute('translate', 'no');
    bar.setAttribute('role', 'group');
    bar.setAttribute('data-se-thbar', '');
    bar.setAttribute('data-open', '0');
    box = document.createElement('span');
    box.className = 'se-thbtns';
    box.id = 'seThBtns';
    box.hidden = true;
    bar.appendChild(box);
    if (isBeads) {
      /* 2026-12-28 — /check/ 전용: ⚙ 테마 버튼·글자 라벨 없이 4색 원형 구슬만 한 줄 중앙에 항상 펼쳐 둔다. */
      bar.classList.add('se-thbar--beads');
      box.hidden = false;
      bar.setAttribute('data-open', '1');
      /* 2026-12-28 — data-se-beads-after="선택자" 가 있으면 그 요소 바로 아래(예: seller 헤더 바로 아래)에 끼워 넣는다. 없으면 body 맨 위(/check/). */
      var afterSel = root.getAttribute('data-se-beads-after') || '';
      var anchor = null;
      if (afterSel) { try { anchor = document.querySelector(afterSel); } catch (e) { anchor = null; } }
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
      else { var firstBead = document.body.firstElementChild; if (firstBead) document.body.insertBefore(bar, firstBead); else document.body.appendChild(bar); }
      paint();
      try {
        if (window.MutationObserver) {
          new MutationObserver(function () { paint(); }).observe(root, { attributes: true, attributeFilter: ['lang'] });
        }
      } catch (e) {}
      return;
    }
    /* 2026-12-27 P0-01 — 4색 칩은 기본 접힘. ⚙ 테마 버튼을 누르면 펼쳐진다. */
    tg = document.createElement('button');
    tg.type = 'button';
    tg.className = 'se-thtoggle notranslate';
    tg.setAttribute('translate', 'no');
    tg.setAttribute('data-se-thtoggle', '');
    tg.setAttribute('aria-expanded', 'false');
    tg.setAttribute('aria-controls', 'seThBtns');
    var ic = document.createElement('span');
    ic.className = 'se-thic';
    ic.setAttribute('aria-hidden', 'true');
    ic.textContent = '⚙';
    var txs = document.createElement('span');
    txs.className = 'se-ths';
    tg.appendChild(ic);
    tg.appendChild(txs);
    tg.addEventListener('click', function () { setOpen(box.hidden); });
    bar.appendChild(tg);
    var first = document.body.firstElementChild;
    if (first) document.body.insertBefore(bar, first); else document.body.appendChild(bar);
    paint();
    document.addEventListener('click', function (ev) {
      if (!bar || box.hidden) return;
      var el = ev.target;
      while (el) { if (el === bar) return; el = el.parentNode; }
      setOpen(false);
    });
    document.addEventListener('keydown', function (ev) {
      if ((ev.key === 'Escape' || ev.key === 'Esc') && box && !box.hidden) { setOpen(false); try { tg.focus(); } catch (e) {} }
    });
    try {
      if (window.MutationObserver) {
        new MutationObserver(function () { paint(); }).observe(root, { attributes: true, attributeFilter: ['lang'] });
      }
    } catch (e) {}
  }

  /* 1) 저장된 테마를 첫 페인트 전에 즉시 적용 (깜빡임 방지) */
  var sv = readSaved();
  current = sv || dflt;
  root.setAttribute('data-se-theme', current);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }

  window.SE_THEME = {
    themes: THEMES, page: page, defaultTheme: dflt,
    get: function () { return current; },
    set: function (th, save) { apply(th, save !== false); },
    reset: function () { apply(dflt, false); try { localStorage.removeItem(STORE); } catch (e) {} }
  };
})();
