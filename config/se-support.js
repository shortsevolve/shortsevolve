/*! se-support.js — 💛 공식 서포터즈 응원 리워드 공용 위젯 (2026-12-29 · 장 회장님 지시 #129869)
 *  · /crystal/ · /talk/ · /logo/ 3개 상품 페이지 공용 — /friends/ 의 서포터즈 모달과 같은 백엔드(POST /support/record) 재사용
 *  · 노출: 친구 VIP(0원 선물) 상태일 때만 — 완료 화면(inline) · 페이지 하단 배너(banner) · /logo/ VIP 안내 카드(event 모드)
 *  · 15개국어 i18n: 문안은 se-friend.js 의 STR(supTitle·supSub·supLegal·supB1T…·supPayT…·supDoneT) + supBtn 키를 그대로 사용
 *  · 4색 구슬 테마와 어울리는 골드 강조 카드/바텀시트 — 페이지 테마 변수(--ink·--panel/--card/--sheet-bg·--line)를 따라간다
 *  · 사용법: 페이지에 <script src="/config/se-support.js?v=20261229a"></script> 후
 *      <div data-se-support="banner" data-se-source="crystal"></div>  ← 위젯이 카드/버튼을 채운다
 *      <div data-se-support="inline" data-se-source="talk" data-se-mode="vip"></div>  (완료 화면 안)
 *    언어가 바뀌면 페이지에서 SESupport.setLang(lang) 호출. VIP 해제(markVip)도 자동 감지(refresh).
 */
(function () {
  'use strict';
  if (window.SESupport) return;
  var API = 'https://se-chatbot-ai.shortsevolve-ai.workers.dev';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var SUP = { basic: { won: 10000, usd: 7 }, plus: { won: 50000, usd: 35 }, vip: { won: 100000, usd: 70 } };
  /* se-friend.js 가 없을 때만 쓰는 최소 폴백 (ko·en) — 실사용은 se-friend.js STR 15개국어 */
  var FALLBACK = {
    ko: {
      supTitle: "💛 공식 서포터즈 응원 리워드",
      supSub: "소상공인·1인 창업가를 돕는 도구가 오래 가길 바라는 마음으로 응원해 주세요. 보내 주신 응원은 더 많은 분께 닿는 데 쓰이고, 행사가 끝나면 응원에 감사하는 마음을 담아 제작·세팅 감사 리워드(1만~10만 원대 맞춤형 감사 혜택)로 보답해 드립니다.",
      supLegal: "법·세무상 정식 '감사 리워드 구매'입니다 (기부금·후원금이 아닙니다).",
      supB1T: "기본 응원 · 10,000원",
      supB1D: "$7 (USD) · 기본 응원 — 행사 후 감사 리워드로 보답",
      supB2T: "서포터즈 · 50,000원",
      supB2D: "$35 (USD) · 서포터즈 응원 — 행사 후 맞춤형 감사 혜택으로 보답",
      supB3T: "VIP 서포터즈 · 100,000원",
      supB3D: "$70 (USD) · 제작·세팅 감사 리워드 · 1만~10만 원대 맞춤형 감사 혜택",
      supPayT: "응원 결제",
      supPaySub: "해외 카드는 PayPal 결제창에서 결제를 마친 뒤 아래 연락처를 남겨 주세요. 결제 확인 후 최종 확정됩니다.",
      supPayPal: "PayPal로 결제하기",
      supFx: "해외 결제는 USD 기준이며, 환율에 따라 원화 금액과 차이가 있을 수 있습니다.",
      supBankReq: "국내 계좌이체 1:1 안내 요청",
      supBankNote: "연락처를 남기고 요청하시면 shortsevolve.ai@gmail.com에서 1:1로 계좌번호를 안내해 드립니다. 입금 확인 후 최종 확정됩니다.",
      supContactLbl: "연락처 (이메일 또는 카카오톡 ID)",
      supContactPh: "you@email.com 또는 KakaoTalk ID",
      supConsent: "개인정보 수집·이용에 동의합니다 (연락처, 접수·계좌 안내·환불 응대 목적, 행사 종료 후 6개월 보관)",
      supErrConsent: "개인정보 수집·이용에 동의해 주세요.",
      supSubmit: "PayPal 결제 접수 요청",
      supClose: "닫기",
      supDoneT: "응원해 주셔서 감사합니다 💛",
      supDoneD: "행사가 끝나면 약속한 감사 리워드를 보내 드립니다.",
      supDonePayPal: "접수 요청 번호 {id}가 발급되었습니다. 확인 후 최종 확정됩니다. PayPal 결제가 확인되면 처리해 드립니다.",
      supDoneBank: "접수 요청 번호 {id}가 발급되었습니다. 확인 후 최종 확정됩니다. 남겨주신 연락처로 계좌 안내를 1:1로 보내드립니다.",
      supBiz: "쇼츠 에볼브 · 대표 장시헌 · 사업자등록번호 601-03-37655 · shortsevolve.ai@gmail.com",
      supRefund: "결제일부터 7일 내 100% 환불·청약철회 가능 · 현금영수증·세금계산서는 이메일 문의 시 발급",
      supBtn: "💛 유료와 100% 똑같은 0원 선물! 마음이 움직이셨다면 공식 서포터즈로 응원해 주세요 (1만·5만·10만 원 감사 리워드)",
      wallErrShort: "두 글자 이상 써 주세요.",
      wallErrNet: "연결이 잠시 불안정해요. 다시 한 번 눌러 주세요.",
      relayCopied: "복사됐어요 ✓"
    },
    en: {
      supTitle: "💛 Official Supporters Cheer Reward",
      supSub: "Cheer on the tools that help small businesses and solo founders last. Your cheer is used to reach more people — and when the event ends, we thank you with a production & setup thank-you reward (a tailored thank-you benefit in the ₩10,000–₩100,000 range).",
      supLegal: "This is a formal 'thank-you reward purchase' — not a donation.",
      supB1T: "Basic cheer · ₩10,000",
      supB1D: "$7 (USD) · Basic cheer — a thank-you reward after the event",
      supB2T: "Supporter · ₩50,000",
      supB2D: "$35 (USD) · Supporter cheer — a tailored thank-you benefit after the event",
      supB3T: "VIP Supporter · ₩100,000",
      supB3D: "$70 (USD) · Production & setup thank-you reward — a tailored thank-you benefit in the ₩10,000–₩100,000 range",
      supPayT: "Send your cheer",
      supPaySub: "For international cards, finish payment in the PayPal window, then leave your contact below. Your cheer is finalized once payment is confirmed.",
      supPayPal: "Pay with PayPal",
      supFx: "Overseas payments are charged in USD; the KRW amount may differ slightly with the exchange rate.",
      supBankReq: "Request 1:1 Korea bank-transfer info",
      supBankNote: "Leave your contact and request — we'll send the account number 1:1 from shortsevolve.ai@gmail.com. Finalized after the transfer is confirmed.",
      supContactLbl: "Your contact (email or KakaoTalk ID)",
      supContactPh: "you@email.com or KakaoTalk ID",
      supConsent: "I agree to the collection and use of my personal data (contact — for records, bank info and refunds; kept 6 months after the event)",
      supErrConsent: "Please agree to the collection and use of personal data.",
      supSubmit: "Send PayPal payment record request",
      supClose: "Close",
      supDoneT: "Thank you for cheering 💛",
      supDoneD: "After the event we'll send the promised thank-you reward.",
      supDonePayPal: "Request number {id} has been issued. It is finalized once confirmed. We'll process it after your PayPal payment is verified.",
      supDoneBank: "Request number {id} has been issued. It is finalized once confirmed. We'll send the account info 1:1 to the contact you left.",
      supBiz: "Shorts Evolve · CEO Siheon Jang · Business Registration No. 601-03-37655 · shortsevolve.ai@gmail.com",
      supRefund: "100% refund / right to cancel within 7 days of payment · Cash receipt & tax invoice issued on email request",
      supBtn: "💛 A ₩0 gift — 100% the same as paid! If it moved your heart, cheer as an official supporter (₩10k · ₩50k · ₩100k thank-you rewards)",
      wallErrShort: "Please write at least 2 characters.",
      wallErrNet: "The connection was unstable. Please tap once more.",
      relayCopied: "Copied ✓"
    }
  };
  var state = { lang: '', tier: '', busy: false, done: false, source: '', page: '', ready: false, prevOverflow: '' };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function curLang() {
    if (state.lang && LANGS.indexOf(state.lang) > -1) return state.lang;
    var h = '';
    try { h = String(document.documentElement.getAttribute('lang') || '').toLowerCase().split('-')[0]; } catch (e) {}
    if (LANGS.indexOf(h) > -1) return h;
    try { if (window.SEFriend && typeof SEFriend.detectLang === 'function') { var d = SEFriend.detectLang(); if (LANGS.indexOf(d) > -1) return d; } } catch (e) {}
    return 'ko';
  }
  function t(key) {
    var l = curLang();
    try {
      if (window.SEFriend && typeof SEFriend.t === 'function') {
        var v = SEFriend.t(l, key);
        if (v && v !== key) return v;
      }
    } catch (e) {}
    var d = FALLBACK[l] || FALLBACK.en;
    return (d && d[key]) || FALLBACK.ko[key] || key;
  }
  function eventEnded() {
    try { if (window.SEFriend && typeof SEFriend.localEnded === 'function') return SEFriend.localEnded(); } catch (e) {}
    return Date.now() > new Date(2026, 11, 31, 23, 59, 59, 999).getTime();
  }
  /* 친구 VIP(0원 선물) 상태 — 공용 VIP 토큰 또는 ?vip=friend 진입 */
  function isVip() {
    if (eventEnded()) return false;
    try { if (window.SEFriend && SEFriend.vipToken && SEFriend.vipToken()) return true; } catch (e) {}
    try { var p = String(new URLSearchParams(location.search).get('vip') || '').toLowerCase(); if (p === 'friend') return true; } catch (e) {}
    return false;
  }
  function pageName() {
    if (state.page) return state.page;
    var p = String(location.pathname || '').toLowerCase();
    if (p.indexOf('/crystal') === 0) return 'crystal';
    if (p.indexOf('/talk') === 0) return 'talk';
    if (p.indexOf('/logo') === 0) return 'logo';
    return '';
  }
  function paypalUrl(tier) {
    var x = SUP[tier]; if (!x) return '#';
    var pg = pageName();
    var item = 'Shorts Evolve Official Supporters Cheer Reward (' + tier + ')';
    var ret = 'https://shortsevolve.com/' + (pg || 'friends') + '/?sup=done';
    var cancel = 'https://shortsevolve.com/' + (pg || 'friends') + '/';
    return 'https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=shortsevolve.ai%40gmail.com&item_name=' + encodeURIComponent(item) + '&amount=' + x.usd + '.00&currency_code=USD&no_shipping=1&charset=UTF-8&return=' + encodeURIComponent(ret) + '&cancel_return=' + encodeURIComponent(cancel);
  }

  /* ── CSS 주입 ── */
  function injectCss() {
    if ($('sesup-css')) return;
    var css = ''
      + '.sesup,.sesup-modal{--sesup-panel:var(--panel,var(--card,var(--sheet-bg,#FFFFFF)));--sesup-panel2:var(--card2,var(--modal-bg,var(--sesup-panel)));--sesup-ink:var(--ink,#0D211B);--sesup-mut:var(--muted,var(--mut,#5B7269));--sesup-line:var(--line,rgba(13,33,27,.14));--sesup-gold:#E5C76B;--sesup-gold-deep:#A9812A;--sesup-gold-soft:rgba(229,199,107,.16);font-family:inherit;color:var(--sesup-ink);text-align:start;box-sizing:border-box;letter-spacing:-.01em;}'
      + '.sesup *,.sesup-modal *{box-sizing:border-box;}'
      + '.sesup .sesup-kick,.sesup-modal .sesup-kick{margin:0 0 4px;font-size:10px;font-weight:850;letter-spacing:.2em;color:var(--sesup-gold-deep);text-align:center;}'
      + '.sesup-banner{margin:18px auto 0;max-width:440px;padding:16px 15px 15px;border-radius:22px;border:1.5px solid var(--sesup-gold);background:linear-gradient(180deg,var(--sesup-panel) 0%,rgba(229,199,107,.18) 100%);box-shadow:0 12px 30px rgba(120,86,24,.12),inset 0 1px 0 rgba(255,255,255,.45);text-align:center;}'
      + '.sesup-banner[hidden],.sesup-inline[hidden]{display:none !important;}'
      + '.sesup .sesup-h{margin:0 0 6px;font-size:16.5px;line-height:1.3;font-weight:900;color:var(--sesup-ink);word-break:keep-all;text-align:center;}'
      + '.sesup .sesup-sub{margin:0 auto 12px;max-width:420px;font-size:12.5px;line-height:1.6;font-weight:650;color:var(--sesup-mut);word-break:keep-all;text-align:center;}'
      + '.sesup .sesup-legal{margin:9px 0 0;font-size:10.5px;line-height:1.5;font-weight:700;color:var(--sesup-mut);word-break:keep-all;text-align:center;}'
      + '.sesup .sesup-btn,.sesup-modal .sesup-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:50px;padding:12px 14px;border-radius:16px;border:1.5px solid #FFF3CE;background:linear-gradient(135deg,#FFE98A 0%,#F7C948 45%,#FFB938 100%);color:#3B2A00;font-family:inherit;font-size:14px;font-weight:900;line-height:1.4;letter-spacing:-.01em;box-shadow:0 8px 20px rgba(215,150,0,.30),inset 0 2px 0 rgba(255,255,255,.6);cursor:pointer;word-break:keep-all;text-align:center;}'
      + '.sesup .sesup-btn:active,.sesup-modal .sesup-btn:active{transform:scale(.985);}'
      + '.sesup .sesup-btn:focus-visible,.sesup-modal .sesup-btn:focus-visible{outline:3px solid var(--accent,var(--me2,#0E8A63));outline-offset:2px;}'
      + '.sesup-inline{margin:12px 0 0;padding:12px 12px 11px;border-radius:16px;border:1.5px solid var(--sesup-gold);background:linear-gradient(180deg,var(--sesup-panel2) 0%,rgba(229,199,107,.16) 100%);text-align:center;}'
      + '.sesup-inline .sesup-kick{margin-bottom:6px;}'
      + '.sesup-inline .sesup-btn{font-size:13.5px;min-height:46px;}'
      + '.sesup-modal{position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-end;justify-content:center;background:rgba(6,20,16,.58);}'
      + '.sesup-modal[hidden]{display:none !important;}'
      + '.sesup-modal .sesup-sheet{position:relative;width:100%;max-width:520px;max-height:92vh;overflow-y:auto;-webkit-overflow-scrolling:touch;background:var(--sesup-panel);border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 40px rgba(0,0,0,.28);color:var(--sesup-ink);text-align:start;}'
      + '.sesup-modal .sesup-x{position:absolute;top:12px;inset-inline-end:12px;width:34px;height:34px;border-radius:50%;border:1px solid var(--sesup-line);background:var(--sesup-panel);color:var(--sesup-ink);font-size:14px;font-weight:800;cursor:pointer;line-height:1;}'
      + '.sesup-modal .sesup-mh{margin:0 0 6px;padding-inline-end:34px;font-size:17px;line-height:1.3;font-weight:900;color:var(--sesup-ink);word-break:keep-all;text-align:start;}'
      + '.sesup-modal .sesup-msub{margin:0 0 10px;font-size:12px;line-height:1.55;font-weight:650;color:var(--sesup-mut);word-break:keep-all;}'
      + '.sesup-modal .sesup-opts{display:flex;flex-direction:column;gap:8px;margin-top:10px;}'
      + '.sesup-modal .sesup-opt{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;padding:12px 14px;border-radius:15px;border:1.5px solid var(--sesup-line);background:var(--sesup-panel);color:var(--sesup-ink);font-family:inherit;text-align:start;cursor:pointer;}'
      + '.sesup-modal .sesup-opt b{font-size:14.5px;font-weight:900;word-break:keep-all;}'
      + '.sesup-modal .sesup-opt span{font-size:11.5px;font-weight:650;color:var(--sesup-mut);word-break:keep-all;}'
      + '.sesup-modal .sesup-opt.vip{border-color:var(--sesup-gold);background:linear-gradient(180deg,rgba(229,199,107,.05),rgba(229,199,107,.18));}'
      + '.sesup-modal .sesup-opt[aria-pressed="true"]{border-color:var(--sesup-gold-deep);box-shadow:0 0 0 2px rgba(229,199,107,.45);}'
      + '.sesup-modal .sesup-opt:active{transform:scale(.99);}'
      + '.sesup-modal .sesup-pay{margin-top:12px;padding-top:12px;border-top:1px dashed var(--sesup-line);}'
      + '.sesup-modal .sesup-pay[hidden]{display:none !important;}'
      + '.sesup-modal .sesup-amt{margin:0 0 8px;font-size:14px;font-weight:900;color:var(--sesup-ink);}'
      + '.sesup-modal .sesup-paypal{display:flex;align-items:center;justify-content:center;width:100%;min-height:46px;border-radius:14px;background:linear-gradient(135deg,#003087 0%,#0070BA 100%);color:#FFFFFF;font-weight:900;font-size:14px;text-decoration:none;}'
      + '.sesup-modal .sesup-fx{margin:5px 0 10px;font-size:10.5px;line-height:1.45;font-weight:650;color:var(--sesup-mut);word-break:keep-all;}'
      + '.sesup-modal .sesup-banknote{margin:0 0 10px;padding:10px 12px;border-radius:13px;border:1px dashed var(--sesup-line);background:var(--sesup-gold-soft);font-size:11.5px;line-height:1.5;font-weight:700;color:var(--sesup-ink);word-break:keep-all;}'
      + '.sesup-modal .sesup-consent{display:flex;align-items:flex-start;gap:8px;margin:9px 0 0;font-size:11.5px;line-height:1.5;font-weight:650;color:var(--sesup-ink);word-break:keep-all;cursor:pointer;}'
      + '.sesup-modal .sesup-consent input{flex:0 0 auto;width:17px;height:17px;margin:1px 0 0;accent-color:var(--sesup-gold-deep);}'
      + '.sesup-modal .sesup-bankreq{display:inline-flex;align-items:center;justify-content:center;width:100%;margin-top:8px;min-height:46px;padding:11px 14px;border-radius:15px;border:1.5px solid var(--sesup-line);background:var(--sesup-panel);color:var(--sesup-ink);font-family:inherit;font-size:13.5px;font-weight:850;cursor:pointer;box-shadow:none;word-break:keep-all;}'
      + '.sesup-modal .sesup-bankreq:active{transform:scale(.985);}'
      + '.sesup-modal .sesup-submit[disabled],.sesup-modal .sesup-bankreq[disabled]{opacity:.5;cursor:default;}'
      + '.sesup-modal .sesup-law{margin:10px 0 2px;padding-top:9px;border-top:1px dashed var(--sesup-line);}'
      + '.sesup-modal .sesup-law p{margin:0 0 3px;font-size:10.5px;line-height:1.5;font-weight:650;color:var(--sesup-mut);word-break:keep-all;}'
      + '.sesup-modal .sesup-law .sesup-legal{margin:0 0 3px;text-align:start;}'
      + '.sesup-modal .sesup-paysub{margin:8px 0 8px;font-size:11.5px;line-height:1.55;font-weight:650;color:var(--sesup-mut);word-break:keep-all;}'
      + '.sesup-modal .sesup-bank{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:13px;border:1px dashed var(--sesup-line);background:var(--sesup-gold-soft);margin-bottom:10px;}'
      + '.sesup-modal .sesup-bank span{font-size:11.5px;font-weight:750;line-height:1.45;word-break:keep-all;color:var(--sesup-ink);}'
      + '.sesup-modal .sesup-bankcopy{align-self:flex-start;padding:6px 12px;border-radius:999px;border:1px solid var(--sesup-line);background:var(--sesup-panel);color:var(--sesup-ink);font-family:inherit;font-size:11.5px;font-weight:800;cursor:pointer;}'
      + '.sesup-modal .sesup-lb{display:block;margin:0 0 5px;font-size:11.5px;font-weight:800;color:var(--sesup-ink);}'
      + '.sesup-modal .sesup-inp{width:100%;padding:11px 12px;border-radius:13px;border:1.5px solid var(--sesup-line);background:var(--sesup-panel);color:var(--sesup-ink);font-family:inherit;font-size:14px;}'
      + '.sesup-modal .sesup-inp:focus{outline:none;border-color:var(--sesup-gold-deep);}'
      + '.sesup-modal .sesup-msg{margin:8px 0 0;font-size:11.5px;font-weight:700;color:#B42318;line-height:1.45;min-height:1em;}'
      + '.sesup-modal .sesup-msg.ok{color:#0B7A52;}'
      + '.sesup-modal .sesup-submit{display:inline-flex;align-items:center;justify-content:center;width:100%;margin-top:8px;min-height:48px;padding:12px 14px;border-radius:15px;border:1.5px solid #FFF3CE;background:linear-gradient(135deg,#FFE98A 0%,#F7C948 45%,#FFB938 100%);color:#3B2A00;font-family:inherit;font-size:14.5px;font-weight:900;cursor:pointer;box-shadow:0 8px 20px rgba(215,150,0,.26),inset 0 2px 0 rgba(255,255,255,.6);}'
      + '.sesup-modal .sesup-close{width:100%;margin-top:8px;min-height:44px;border-radius:15px;border:1px solid var(--sesup-line);background:transparent;color:var(--sesup-ink);font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer;}'
      + '@media (prefers-reduced-motion:reduce){.sesup .sesup-btn,.sesup-modal .sesup-btn,.sesup-modal .sesup-opt{transition:none;}}';
    var st = document.createElement('style');
    st.id = 'sesup-css';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 모달 (한 번만 생성) ── */
  function ensureModal() {
    if ($('sesupModal')) return;
    var d = document.createElement('div');
    d.className = 'sesup-modal';
    d.id = 'sesupModal';
    d.hidden = true;
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-labelledby', 'sesupModalTitle');
    d.innerHTML = ''
      + '<div class="sesup-sheet" id="sesupSheet">'
      + '  <button type="button" class="sesup-x" id="sesupX" aria-label="close">✕</button>'
      + '  <p class="sesup-kick">OFFICIAL SUPPORTERS</p>'
      + '  <h3 class="sesup-mh" id="sesupModalTitle" data-sesup-i18n="supTitle"></h3>'
      + '  <p class="sesup-msub" data-sesup-i18n="supSub"></p>'
      + '  <div class="sesup-opts" id="sesupOpts" role="group">'
      + '    <button type="button" class="sesup-opt" data-tier="basic" aria-pressed="false"><b data-sesup-i18n="supB1T"></b><span data-sesup-i18n="supB1D"></span></button>'
      + '    <button type="button" class="sesup-opt" data-tier="plus" aria-pressed="false"><b data-sesup-i18n="supB2T"></b><span data-sesup-i18n="supB2D"></span></button>'
      + '    <button type="button" class="sesup-opt vip" data-tier="vip" aria-pressed="false"><b data-sesup-i18n="supB3T"></b><span data-sesup-i18n="supB3D"></span></button>'
      + '  </div>'
      + '  <div class="sesup-pay" id="sesupPay" hidden>'
      + '    <p class="sesup-amt" id="sesupAmt"></p>'
      + '    <p class="sesup-paysub" data-sesup-i18n="supPaySub"></p>'
      + '    <a class="sesup-paypal" id="sesupPayPal" href="#" target="_blank" rel="noopener noreferrer" data-sesup-i18n="supPayPal"></a>'
      + '    <p class="sesup-fx" data-sesup-i18n="supFx"></p>'
      + '    <p class="sesup-banknote" data-sesup-i18n="supBankNote"></p>'
      + '    <label class="sesup-lb" for="sesupContact" data-sesup-i18n="supContactLbl"></label>'
      + '    <input class="sesup-inp" id="sesupContact" type="text" maxlength="120" autocomplete="email" spellcheck="false" data-sesup-ph="supContactPh">'
      + '    <label class="sesup-consent" for="sesupConsent"><input type="checkbox" id="sesupConsent"><span data-sesup-i18n="supConsent"></span></label>'
      + '    <p class="sesup-msg" id="sesupMsg" role="status" aria-live="polite"></p>'
      + '    <button type="button" class="sesup-submit" id="sesupSubmit" data-sesup-i18n="supSubmit"></button>'
      + '    <button type="button" class="sesup-bankreq" id="sesupBankReq" data-sesup-i18n="supBankReq"></button>'
      + '  </div>'
      + '  <div class="sesup-law">'
      + '    <p data-sesup-i18n="supRefund"></p>'
      + '    <p class="sesup-legal" data-sesup-i18n="supLegal"></p>'
      + '    <p data-sesup-i18n="supBiz"></p>'
      + '  </div>'
      + '  <button type="button" class="sesup-close" id="sesupClose" data-sesup-i18n="supClose"></button>'
      + '</div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (ev) { if (ev.target === d) closeModal(); });
    $('sesupX').addEventListener('click', closeModal);
    $('sesupClose').addEventListener('click', closeModal);
    $('sesupOpts').addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-tier]') : null;
      if (!b) return;
      state.tier = b.getAttribute('data-tier') || '';
      state.done = false; state.busy = false;
      var sb = $('sesupSubmit'), bb = $('sesupBankReq'); if (sb) sb.disabled = false; if (bb) bb.disabled = false;
      setMsg('', false);
      paint();
      var pay = $('sesupPay');
      if (pay && !pay.hidden) { try { pay.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
    });
    $('sesupSubmit').addEventListener('click', function () { submit('paypal'); });
    $('sesupBankReq').addEventListener('click', function () { submit('bank'); });
    $('sesupContact').addEventListener('input', function () { var mm = $('sesupMsg'); if (mm && mm.textContent) setMsg('', false); });
    $('sesupConsent').addEventListener('change', function () { var mm = $('sesupMsg'); if (mm && mm.textContent) setMsg('', false); });
    document.addEventListener('keydown', function (ev) { if ((ev.key === 'Escape' || ev.key === 'Esc') && !$('sesupModal').hidden) closeModal(); });
  }

  function openModal(tier) {
    ensureModal();
    state.tier = (tier && SUP[tier]) ? tier : '';
    state.busy = false; state.done = false;
    var cc = $('sesupContact'); if (cc) cc.value = '';
    var kk = $('sesupConsent'); if (kk) kk.checked = false;
    var sb0 = $('sesupSubmit'), bb0 = $('sesupBankReq'); if (sb0) sb0.disabled = false; if (bb0) bb0.disabled = false;
    setMsg('', false);
    paint();
    var d = $('sesupModal');
    d.hidden = false;
    try { state.prevOverflow = document.documentElement.style.overflow || ''; document.documentElement.style.overflow = 'hidden'; } catch (e) {}
    var sh = $('sesupSheet'); if (sh) { try { sh.scrollTop = 0; } catch (e) {} }
    var c = $('sesupContact'); if (c && state.tier) { try { c.focus(); } catch (e) {} }
  }
  function closeModal() {
    var d = $('sesupModal'); if (!d) return;
    d.hidden = true;
    try { document.documentElement.style.overflow = state.prevOverflow || ''; } catch (e) {}
  }

  function setMsg(key, ok) {
    var m = $('sesupMsg'); if (!m) return;
    m.className = 'sesup-msg' + (ok ? ' ok' : '');
    m.textContent = key ? t(key) : '';
  }
  function submit(method) {
    if (state.busy || state.done || !state.tier) return;
    var inp = $('sesupContact');
    var contact = String((inp && inp.value) || '').replace(/\s+/g, ' ').trim();
    if (contact.length < 3) { setMsg('wallErrShort', false); try { inp.focus(); } catch (e) {} return; }
    var chk = $('sesupConsent');
    if (!chk || !chk.checked) { setMsg('supErrConsent', false); try { if (chk) chk.focus(); } catch (e) {} return; }
    var m = (method === 'bank') ? 'bank' : 'paypal';
    state.busy = true;
    var btn = $('sesupSubmit'), b2 = $('sesupBankReq');
    if (btn) btn.disabled = true; if (b2) b2.disabled = true;
    try {
      fetch(API + '/support/record', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tier: state.tier, method: m, contact: contact, consent: true, lang: curLang(), source: state.source || pageName() || 'support' }) })
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (j) {
          state.busy = false;
          if (j && j.ok) {
            state.done = true;
            var st = j.status || (m === 'bank' ? 'transfer_requested' : 'paypal_redirected');
            var key = (st === 'transfer_requested') ? 'supDoneBank' : 'supDonePayPal';
            var mm = $('sesupMsg');
            if (mm) { mm.className = 'sesup-msg ok'; mm.textContent = t('supDoneT') + ' ' + t(key).replace('{id}', j.id) + ' ' + t('supDoneD'); }
            try { if (typeof gtag === 'function') gtag('event', 'support_cheer_request', { tier: state.tier, value: SUP[state.tier].won, method: m, status: st, source: state.source || pageName() }); } catch (e) {}
            return;
          }
          if (btn) btn.disabled = false; if (b2) b2.disabled = false;
          setMsg('wallErrNet', false);
        })
        .catch(function () { state.busy = false; if (btn) btn.disabled = false; if (b2) b2.disabled = false; setMsg('wallErrNet', false); });
    } catch (e) { state.busy = false; if (btn) btn.disabled = false; if (b2) b2.disabled = false; setMsg('wallErrNet', false); }
  }

  /* ── 문안 페인트 (15개국어) ── */
  function paint() {
    var i18 = document.querySelectorAll('[data-sesup-i18n]');
    for (var i = 0; i < i18.length; i++) {
      var k = i18[i].getAttribute('data-sesup-i18n');
      i18[i].textContent = t(k);
    }
    var phs = document.querySelectorAll('[data-sesup-ph]');
    for (var j = 0; j < phs.length; j++) phs[j].setAttribute('placeholder', t(phs[j].getAttribute('data-sesup-ph')));
    var modal = $('sesupModal');
    if (modal) {
      var opts = modal.querySelectorAll('[data-tier]');
      for (var n = 0; n < opts.length; n++) opts[n].setAttribute('aria-pressed', opts[n].getAttribute('data-tier') === state.tier ? 'true' : 'false');
      var pay = $('sesupPay');
      if (pay) pay.hidden = !state.tier;
      if (state.tier && SUP[state.tier]) {
        var x = SUP[state.tier];
        var amt = $('sesupAmt'); if (amt) amt.textContent = t('supPayT') + ' · ' + x.won.toLocaleString('en-US') + '원 · $' + x.usd + ' (USD)';
        var pp = $('sesupPayPal'); if (pp) { pp.setAttribute('href', paypalUrl(state.tier)); pp.textContent = t('supPayPal') + ' · $' + x.usd; }
      }
    }
  }

  /* ── VIP 상태에 따라 배너·인라인 표시 ── */
  function refresh() {
    var vip = isVip();
    var ended = eventEnded();
    var els = document.querySelectorAll('[data-se-support]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var mode = el.getAttribute('data-se-mode') || 'vip';
      var show = (mode === 'event') ? (!ended && !!window.SEFriend) : vip;
      el.hidden = !show;
    }
  }

  function renderPlaceholder(el) {
    var kind = el.getAttribute('data-se-support') || 'banner';
    var src = el.getAttribute('data-se-source') || '';
    if (kind === 'banner') {
      el.className = 'sesup sesup-banner';
      el.setAttribute('role', 'region');
      el.innerHTML = ''
        + '<p class="sesup-kick">OFFICIAL SUPPORTERS</p>'
        + '<h2 class="sesup-h" data-sesup-i18n="supTitle"></h2>'
        + '<p class="sesup-sub" data-sesup-i18n="supSub"></p>'
        + '<button type="button" class="sesup-btn" data-sesup-open data-se-source="' + esc(src) + '"><span data-sesup-i18n="supBtn"></span></button>'
        + '<p class="sesup-legal" data-sesup-i18n="supLegal"></p>';
    } else {
      el.className = 'sesup sesup-inline';
      el.innerHTML = ''
        + '<p class="sesup-kick">OFFICIAL SUPPORTERS</p>'
        + '<button type="button" class="sesup-btn" data-sesup-open data-se-source="' + esc(src) + '"><span data-sesup-i18n="supBtn"></span></button>';
    }
  }

  function init() {
    if (state.ready) return;
    state.ready = true;
    injectCss();
    ensureModal();
    var els = document.querySelectorAll('[data-se-support]');
    for (var i = 0; i < els.length; i++) renderPlaceholder(els[i]);
    /* 버튼 클릭 → 모달 (이벤트 위임) */
    document.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-sesup-open]') : null;
      if (!b) return;
      ev.preventDefault();
      state.source = b.getAttribute('data-se-source') || pageName() || 'support';
      openModal('');
    });
    /* VIP 해제 시점 자동 감지 — SEFriend.markVip 래핑 + storage/가시성 변화 */
    try {
      if (window.SEFriend && typeof SEFriend.markVip === 'function' && !SEFriend.__sesupWrapped) {
        var orig = SEFriend.markVip;
        SEFriend.markVip = function () { var r = orig.apply(this, arguments); try { refresh(); } catch (e) {} return r; };
        SEFriend.__sesupWrapped = true;
      }
    } catch (e) {}
    try { window.addEventListener('storage', function () { refresh(); }); } catch (e) {}
    try { document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); }); } catch (e) {}
    paint();
    refresh();
    setTimeout(refresh, 1200);
    setTimeout(refresh, 3000);
  }

  window.SESupport = {
    setLang: function (l) {
      var s = String(l == null ? '' : l).toLowerCase().split('-')[0];
      state.lang = LANGS.indexOf(s) > -1 ? s : '';
      if (state.ready) paint();
    },
    refresh: function () { if (state.ready) refresh(); },
    open: function (tier) { if (!state.ready) init(); openModal(tier || ''); },
    close: closeModal,
    isVip: isVip,
    t: t
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
