/*! se-grandopen.js — 2027 새해 그랜드 오픈 「선착순 100명」 실수 잔여 카운터 (2027-01-01)
 *  · Cloudflare Worker GET /stats/grand-open 의 실제 remaining 만 표시한다 — 허위 숫자 0
 *  · Worker 응답이 없거나 실패·기간 종료(ended)면 아무것도 바꾸지 않는다 (기존 문구 그대로 · 숫자 지어내기 0)
 *  · 대상: 홈 #homeFriendBanner · /friends/ .fr-h1 · 신상 3종 #selPageBanner (15개국어 · lang 변경 시 다시 그림)
 */
(function () {
  'use strict';
  var API = 'https://se-chatbot-ai.shortsevolve-ai.workers.dev/stats/grand-open';
  var LANGS = ['ko','en','ja','zh','es','fr','hi','de','ar','pt','it','th','id','vi','nl'];
  var BANNER = {
  "ko": "🎉 2027 새해 그랜드 오픈 · 미리보기 무료 · 에볼브 톡 1개월 무료(암호 「친구」) · 선착순 100명 중 {n}명 남음 · 1월 7일까지 →",
  "en": "🎉 2027 New Year Grand Opening · Free preview · Evolve Talk 1 month free (codeword 「친구」) · First 100 — {n} spots left · until Jan 7 →",
  "ja": "🎉 2027 新年グランドオープン · プレビュー無料 · エボルブ トーク1か月無料（合言葉「친구」）· 先着100名 残り{n}名 · 1月7日まで →",
  "zh": "🎉 2027 新年盛大开业 · 免费预览 · Evolve Talk 免费1个月（暗号「친구」）· 前100名 剩余{n}名 · 截至1月7日 →",
  "es": "🎉 Gran apertura de Año Nuevo 2027 · Vista previa gratis · Evolve Talk 1 mes gratis (clave 「친구」) · Primeros 100 — quedan {n} lugares · hasta el 7 de enero →",
  "fr": "🎉 Grande ouverture du Nouvel An 2027 · Aperçu gratuit · Evolve Talk 1 mois offert (code 「친구」) · 100 premiers — {n} places restantes · jusqu’au 7 janvier →",
  "hi": "🎉 2027 नववर्ष ग्रैंड ओपनिंग · मुफ़्त प्रीव्यू · इवॉल्व टॉक 1 महीना मुफ़्त (कोडवर्ड 「친구」) · पहले 100 में {n} स्थान शेष · 7 जनवरी तक →",
  "de": "🎉 Grand Opening zum neuen Jahr 2027 · Kostenlose Vorschau · Evolve Talk 1 Monat gratis (Kennwort 「친구」) · Erste 100 — noch {n} Plätze · bis 7. Januar →",
  "ar": "🎉 الافتتاح الكبير للعام الجديد 2027 · معاينة مجانية · إيفولف توك شهر مجانًا (الرمز 「친구」) · أول 100 — بقيت {n} أماكن · حتى 7 يناير →",
  "pt": "🎉 Grande abertura de Ano Novo 2027 · Prévia grátis · Evolve Talk 1 mês grátis (senha 「친구」) · Primeiros 100 — restam {n} vagas · até 7 de janeiro →",
  "it": "🎉 Grande apertura di Capodanno 2027 · Anteprima gratuita · Evolve Talk 1 mese gratis (codice 「친구」) · Primi 100 — restano {n} posti · fino al 7 gennaio →",
  "th": "🎉 เปิดตัวใหญ่ปีใหม่ 2027 · ดูตัวอย่างฟรี · Evolve Talk ฟรี 1 เดือน (รหัส 「친구」) · 100 คนแรก เหลือ {n} ที่ · ถึง 7 ม.ค. →",
  "id": "🎉 Grand Opening Tahun Baru 2027 · Pratinjau gratis · Evolve Talk gratis 1 bulan (kode 「친구」) · 100 pertama — sisa {n} tempat · hingga 7 Jan →",
  "vi": "🎉 Khai trương lớn đầu năm 2027 · Xem trước miễn phí · Evolve Talk miễn phí 1 tháng (mật danh 「친구」) · 100 suất đầu — còn {n} suất · đến 7/1 →",
  "nl": "🎉 Nieuwjaars Grand Opening 2027 · Gratis voorbeeld · Evolve Talk 1 maand gratis (wachtwoord 「친구」) · Eerste 100 — nog {n} plekken · tot 7 januari →"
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
  var remain = null;   /* 실측 잔여 자리 — fetch 성공 전엔 null (아무것도 바꾸지 않는다) */
  var targets = [];

  function curLang() {
    var l = String(document.documentElement.getAttribute('lang') || '').toLowerCase().slice(0, 2);
    if (LANGS.indexOf(l) > -1) return l;
    try {
      var m = String(localStorage.getItem('se_lang_manual') || '').toLowerCase().slice(0, 2);
      if (LANGS.indexOf(m) > -1) return m;
    } catch (e) {}
    return 'ko';
  }
  function tmplOf(el) {
    if (el && el.classList && el.classList.contains('fr-h1')) return H1;
    return BANNER;
  }
  function paintEl(el) {
    if (remain === null || !el) return;
    var t = tmplOf(el)[curLang()] || tmplOf(el).ko;
    var want = t.replace('{n}', String(remain));
    if (el.textContent !== want) el.textContent = want;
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
    bind(document.querySelector('.fr-h1'));
  }

  function start() {
    collect();
    /* 언어가 바뀌면 페이지 스크립트가 배너를 다시 그린 뒤에 우리 숫자 문구로 덧입힌다 */
    try {
      new MutationObserver(function () { paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    } catch (e) {}
    ['langSel3', 'langSel'].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) s.addEventListener('change', function () { window.setTimeout(paint, 0); window.setTimeout(paint, 180); });
    });
    try {
      fetch(API, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
        if (!d || d.ok !== true) return;
        if (d.active !== true || d.ended === true) return;
        if (typeof d.remaining !== 'number' || !isFinite(d.remaining)) return;
        remain = Math.max(0, Math.floor(d.remaining));
        paint();
      }).catch(function () {});
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  window.addEventListener('load', function () { collect(); paint(); });
})();
