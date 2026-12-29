/*!
 * 쇼츠 에볼브 · 회장님 전용 「🔐 비밀 노트로 보내기」 — 모바일 영업 수첩(/deals/seller/note/) → 비밀 노트 핵심 메모 (2026-12-29)
 * ─────────────────────────────────────────────────────────────────────────────
 * · 이 스크립트는 회장님 인증(비밀 노트에서 발급된 8시간 토큰 · localStorage 'se_note_cred')이
 *   확인된 경우에만 note/index.html 부트스트랩이 불러온다. 일반 셀러에게는 이 UI(버튼·문구)가 전혀 나타나지 않는다.
 * · 보내기: POST {API}/vault/notes  헤더 x-se-vault-token  { title, content, source:'/deals/seller/note/' }
 * · 조회(개수 확인): GET {API}/vault/notes  ·  직접 입장(#se-admin): POST {API}/vault/auth { pin }
 * · 비밀 노트 쪽(/_se_admin_vault_4f9a2c/ → 💡 확장 금고)에서 GET /vault/notes 로 실시간 열람·삭제한다.
 */
(function () {
  'use strict';
  if (window.__SE_ADMIN_NOTE__) return;
  window.__SE_ADMIN_NOTE__ = true;

  var API = 'https://se-chatbot-ai.shortsevolve-ai.workers.dev';
  var CRED_KEY = 'se_note_cred';            /* { token, exp(초) } — 비밀 노트가 발급 */
  var SRC = '/deals/seller/note/';
  var STATUS_LABEL = { contact: '접촉', interest: '관심', paid: '결제완료' };

  var state = { cred: null, count: 0, mounted: false, busy: false, ctrlGroup: 'seller', ctrl: null, ctrlAt: 0, ctrlMounted: false };

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* ── 자격 증명 (비밀 노트에서 발급한 8시간 HMAC 토큰) ───────────────────── */
  function readCred() {
    try { var c = JSON.parse(localStorage.getItem(CRED_KEY) || 'null'); if (c && c.token && c.exp && c.exp * 1000 > Date.now()) return c; } catch (e) {}
    return null;
  }
  function writeCred(c) { try { localStorage.setItem(CRED_KEY, JSON.stringify(c)); } catch (e) {} }
  function clearCred() { try { localStorage.removeItem(CRED_KEY); } catch (e) {} state.cred = null; }
  function credFromToken(token) {
    var p = String(token || '').split('.');
    if (p.length !== 4 || p[0] !== 'v1') return null;
    var exp = parseInt(p[1], 10);
    if (!exp || exp * 1000 <= Date.now()) return null;
    return { token: token, exp: exp };
  }

  function kstTime(ms) {
    try { var d = new Date(Number(ms) + 9 * 3600 * 1000); return d.toISOString().slice(5, 16).replace('T', ' '); } catch (e) { return ''; }
  }

  /* ── Worker API ─────────────────────────────────────────────────────────── */
  function apiGetNotes() {
    return fetch(API + '/vault/notes', { headers: { 'x-se-vault-token': state.cred.token }, cache: 'no-store' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { r: r, j: j }; }); });
  }
  function apiSendNote(title, content) {
    return fetch(API + '/vault/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-se-vault-token': state.cred.token },
      body: JSON.stringify({ title: title || '', content: content, source: SRC })
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { r: r, j: j }; }); });
  }
  function apiPinAuth(pin) {
    return fetch(API + '/vault/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: pin })
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { r: r, j: j }; }); });
  }

  /* ── 스타일 (한 번만 주입 · 수첩의 4색 테마 변수를 따라간다) ─────────────── */
  function injectCss() {
    if ($('seanCss')) return;
    var css = [
      '.sean-fab{position:fixed; left:14px; bottom:calc(16px + env(safe-area-inset-bottom,0px)); z-index:85; display:inline-flex; align-items:center; gap:6px; min-height:46px; max-width:calc(100vw - 28px); padding:10px 16px; border-radius:999px; border:1px solid var(--gold-line,rgba(233,197,106,.34)); background:linear-gradient(135deg,#0E3D2F,#09271D); color:#F4D98C; font-family:inherit; font-size:14px; font-weight:850; letter-spacing:.01em; line-height:1.2; box-shadow:0 10px 26px rgba(9,39,29,.34); cursor:pointer; word-break:keep-all;}',
      '.sean-fab:active{transform:translateY(1px);}',
      '.sean-mask{position:fixed; inset:0; z-index:130; background:rgba(4,16,12,.58); display:flex; align-items:flex-end; justify-content:center;}',
      '.sean-mask[hidden]{display:none;}',
      '.sean-sheet{width:100%; max-width:520px; max-height:88vh; overflow-y:auto; -webkit-overflow-scrolling:touch; background:var(--card,#0d2a20); color:var(--ink,#EAF6F0); border:1px solid var(--line); border-radius:22px 22px 0 0; padding:16px 16px calc(18px + env(safe-area-inset-bottom,0px)); box-shadow:0 -14px 40px rgba(0,0,0,.3); box-sizing:border-box;}',
      '@media (min-width:560px){ .sean-mask{align-items:center; padding:18px;} .sean-sheet{border-radius:22px;} }',
      '.sean-head{display:flex; align-items:flex-start; gap:10px; justify-content:space-between;}',
      '.sean-kick{margin:0 0 4px; font-size:11px; font-weight:850; letter-spacing:.1em; color:var(--gold);}',
      '.sean-sheet h2{margin:0; font-size:19px; font-weight:900; line-height:1.3; color:var(--strong,#ffffff); letter-spacing:-.01em;}',
      '.sean-x{flex:0 0 auto; width:42px; height:42px; border-radius:12px; border:1px solid var(--line); background:var(--btn-bg); color:var(--ink); font-size:16px; font-weight:800; cursor:pointer;}',
      '.sean-sub{margin:8px 0 12px; font-size:13.5px; font-weight:700; color:var(--mut); line-height:1.5;}',
      '.sean-lbl{display:block; margin:10px 0 5px; font-size:13.5px; font-weight:800; color:var(--ink);}',
      '.sean-lbl small{font-weight:600; color:var(--mut); font-size:12px;}',
      '.sean-in{width:100%; height:46px; border:1.5px solid var(--input-line); border-radius:12px; padding:0 12px; font:inherit; font-size:15px; font-weight:600; color:var(--input-ink); background:var(--input-bg); box-sizing:border-box; outline:none;}',
      '.sean-ta{width:100%; min-height:112px; border:1.5px solid var(--input-line); border-radius:12px; padding:10px 12px; font:inherit; font-size:15px; line-height:1.55; font-weight:600; color:var(--input-ink); background:var(--input-bg); box-sizing:border-box; resize:vertical; outline:none;}',
      '.sean-in:focus,.sean-ta:focus{border-color:var(--gold); box-shadow:0 0 0 3px var(--input-focus);}',
      '.sean-btns{display:flex; flex-wrap:wrap; gap:8px; margin-top:12px;}',
      '.sean-btn{flex:1 1 190px; min-height:48px; border-radius:13px; padding:10px 12px; border:1.5px solid var(--line); background:var(--btn-bg); color:var(--ink); font:inherit; font-size:14.5px; font-weight:850; line-height:1.3; cursor:pointer; word-break:keep-all;}',
      '.sean-btn.primary{border-color:transparent; background:linear-gradient(135deg,var(--gold,#E9C56A),var(--gold2,#C29A3B)); color:var(--gold-ink,#14260f);}',
      '.sean-btn[disabled]{opacity:.6; cursor:default;}',
      '.sean-hint{margin:8px 0 0; font-size:12px; font-weight:600; color:var(--mut); line-height:1.5;}',
      '.sean-sendrow{margin-top:8px;}',
      '.mbtn.sean-send{width:100%; flex:none; min-height:44px; border-color:var(--gold-line,rgba(233,197,106,.34)); color:var(--gold,#E9C56A); font-weight:850;}',
      '.mbtn.sean-send.is-done{color:var(--ink); border-color:var(--line);}',
      '.hitem .mbtn.sean-send{margin-top:9px;}',
      '.sean-formbtn{width:100%; min-height:46px; margin-top:10px; border-radius:12px; border:1.5px solid var(--gold-line,rgba(233,197,106,.34)); background:var(--btn-bg); color:var(--gold,#E9C56A); font:inherit; font-size:14px; font-weight:850; line-height:1.3; cursor:pointer; word-break:keep-all;}',
      '.sean-formbtn[disabled]{opacity:.6;}',
      '.sean-toast{position:fixed; left:50%; top:14px; transform:translate(-50%,-12px); z-index:160; max-width:calc(100vw - 32px); padding:11px 16px; border-radius:999px; background:rgba(9,31,23,.94); color:#FFFFFF; font-size:13.5px; font-weight:800; line-height:1.35; text-align:center; box-shadow:0 10px 26px rgba(0,0,0,.28); opacity:0; pointer-events:none; transition:opacity .18s ease, transform .18s ease;}',
      '.sean-toast.show{opacity:1; transform:translate(-50%,0);}',
      '.sean-pinmask{position:fixed; inset:0; z-index:140; background:rgba(4,16,12,.66); display:flex; align-items:center; justify-content:center; padding:18px;}',
      '.sean-pinmask[hidden]{display:none;}',
      '.sean-pincard{width:100%; max-width:360px; background:var(--card,#0d2a20); color:var(--ink,#EAF6F0); border:1px solid var(--line); border-radius:20px; padding:18px 16px; box-shadow:0 18px 44px rgba(0,0,0,.35); box-sizing:border-box;}',
      '.sean-pincard h2{margin:0 0 6px; font-size:18px; font-weight:900; color:var(--strong,#ffffff);}',
      '.sean-pincard p{margin:0 0 12px; font-size:13.5px; font-weight:650; line-height:1.5; color:var(--mut);}',
      '.sean-pinerr{margin:8px 0 0; font-size:13px; font-weight:800; color:var(--red-ink,#FFB2A5); min-height:18px;}',
      '/* 🫡 선봉대장 컨트롤 · 3대 파트너 관리 */',
      '.sean-fab.ctrl{bottom:calc(72px + env(safe-area-inset-bottom,0px));}',
      '.sean-gtabs{display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; margin:10px 0 0;}',
      '.sean-gtab{min-height:46px; padding:6px 4px; border-radius:12px; border:1px solid var(--line); background:var(--btn-bg); color:var(--ink); font:inherit; font-size:13px; font-weight:850; line-height:1.25; cursor:pointer; word-break:keep-all;}',
      '.sean-gtab.is-on{background:linear-gradient(135deg,var(--gold,#E9C56A),var(--gold2,#C29A3B)); color:var(--gold-ink,#14260f); border-color:transparent;}',
      '.sean-csec{margin-top:12px; padding:12px; border:1px solid var(--line); border-radius:14px; background:var(--chip,rgba(255,255,255,.04));}',
      '.sean-csec h3{margin:0 0 6px; font-size:14.5px; font-weight:900; color:var(--strong,#ffffff);}',
      '.sean-stat{margin:0 0 8px; font-size:14px; font-weight:800; color:var(--gold); line-height:1.45; overflow-wrap:anywhere;}',
      '.sean-links{display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px;}',
      '.sean-link{display:inline-flex; align-items:center; min-height:40px; padding:6px 11px; border-radius:10px; border:1px solid var(--line); background:var(--btn-bg); color:var(--ink); font-size:12.5px; font-weight:800; text-decoration:none;}',
      '.sean-row{display:flex; align-items:center; gap:8px; justify-content:space-between; padding:9px 10px; border:1px solid var(--line2); border-radius:11px; background:var(--btn-bg); margin-top:6px;}',
      '.sean-row-main{min-width:0; flex:1 1 auto;}',
      '.sean-row-t{font-size:13.5px; font-weight:850; color:var(--strong,#ffffff); overflow-wrap:anywhere;}',
      '.sean-row-s{font-size:12px; font-weight:650; color:var(--mut); overflow-wrap:anywhere;}',
      '.sean-row .sean-mini{flex:0 0 auto;}',
      '.sean-in.sm{height:42px; font-size:14px;}',
      '.sean-ta.sm{min-height:70px; font-size:14px; margin-top:6px;}',
      '.sean-cmemo{margin-top:8px; padding:10px; border:1px solid var(--line); border-radius:12px; background:var(--btn-bg);}',
      '.sean-cmemo-head{display:flex; align-items:baseline; justify-content:space-between; gap:8px;}',
      '.sean-cmemo-head b{font-size:13.5px; font-weight:850; color:var(--strong,#ffffff); overflow-wrap:anywhere;}',
      '.sean-cmemo-head span{flex:0 0 auto; font-size:11.5px; font-weight:650; color:var(--mut);}',
      '.sean-cmemo-body{margin:5px 0 0; font-size:13.5px; font-weight:600; line-height:1.55; color:var(--ink); white-space:pre-wrap; overflow-wrap:anywhere;}',
      '.sean-item-foot{display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-top:8px;}',
      '.sean-empty{margin:6px 0 0; font-size:12.5px; font-weight:600; color:var(--mut); line-height:1.5;}',
      '.sean-mini{flex:0 0 auto; min-height:38px; padding:6px 10px; border-radius:10px; border:1px solid var(--line); background:var(--btn-bg); color:var(--ink); font:inherit; font-size:12.5px; font-weight:800; line-height:1.2; cursor:pointer; word-break:keep-all;}',
      '.sean-mini.send{border-color:var(--gold-line); color:var(--gold); background:var(--gold-soft);}',
      '.sean-mini.del{color:var(--red-ink);}',
      '.sean-mini[disabled]{opacity:.55;}'
    ].join('\n');
    var st = document.createElement('style'); st.id = 'seanCss'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 토스트 ─────────────────────────────────────────────────────────────── */
  var toastT = 0;
  function toast(msg) {
    var t = $('seanToast');
    if (!t) { t = el('div', 'sean-toast'); t.id = 'seanToast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  /* ── 전송 (공통) ────────────────────────────────────────────────────────── */
  function send(title, content, btn) {
    if (!content || !String(content).trim()) { toast('보낼 내용이 비어 있습니다.'); return; }
    if (state.busy) return;
    state.busy = true;
    var oldTxt = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = '보내는 중…'; }
    apiSendNote(title, String(content).trim()).then(function (x) {
      state.busy = false;
      if (x.r.ok && x.j && x.j.ok) {
        state.count = x.j.count || (state.count + 1);
        updateCount();
        toast('비밀 노트 금고로 저장 완료!');
        if (btn) { btn.disabled = false; btn.classList.add('is-done'); btn.textContent = '비밀 노트에 저장됨 ✓'; }
        refreshCount();
      } else if (x.r.status === 401) {
        authLost();
      } else {
        if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
        toast('저장 실패: ' + ((x.j && x.j.error) || ('http_' + x.r.status)));
      }
    }).catch(function () {
      state.busy = false;
      if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
      toast('저장 실패 — 네트워크를 확인해 주세요.');
    });
  }

  function updateCount() {
    var c = $('seanCount'); if (c) c.textContent = '비밀 노트 금고에 저장된 핵심 메모 — 총 ' + (state.count || 0) + '개';
  }
  function refreshCount() {
    if (!state.cred) return;
    apiGetNotes().then(function (x) {
      if (x.r.ok && x.j && x.j.ok) { state.count = x.j.count || 0; updateCount(); }
      else if (x.r.status === 401) authLost();
    }).catch(function () {});
  }

  /* ── 본문 조립 도우미 ───────────────────────────────────────────────────── */
  function noteData() { try { return (typeof window.__SE_NOTE_DATA__ === 'function') ? window.__SE_NOTE_DATA__() : null; } catch (e) { return null; } }

  function memoText(m) {
    var lines = [];
    lines.push('고객: ' + (m.name || ''));
    if (m.contact) lines.push('연락처: ' + m.contact);
    lines.push('상태: ' + (STATUS_LABEL[m.status] || m.status || '접촉'));
    if (m.memo) lines.push('메모: ' + m.memo);
    if (m.createdAt) lines.push('기록: ' + kstTime(m.createdAt) + ' KST');
    return lines.join('\n');
  }
  function logText(g) {
    var lines = [];
    lines.push('날짜: ' + (g.date || '') + ' · 접촉 ' + (g.contactsCount || 0) + '곳');
    if (g.note) lines.push(g.note);
    if (g.ts) lines.push('전송: ' + kstTime(g.ts) + ' KST');
    return lines.join('\n');
  }

  /* ── 화면 구성: 플로팅 버튼 + 직접 입력 시트 ─────────────────────────────── */
  function buildUi() {
    if (state.mounted) return;
    state.mounted = true;
    window.__SE_NOTE_ADMIN_DECORATE__ = decorate;
    injectCss();

    var fab = el('button', 'sean-fab', '🔐 비밀 노트로 보내기');
    fab.id = 'seanFab'; fab.type = 'button';
    fab.setAttribute('aria-label', '회장님 전용 — 비밀 노트로 핵심 메모 보내기');
    document.body.appendChild(fab);
    buildCtrlUi();

    var mask = el('div', 'sean-mask'); mask.id = 'seanMask'; mask.hidden = true;
    mask.innerHTML =
      '<div class="sean-sheet" role="dialog" aria-modal="true" aria-labelledby="seanTitle" id="seanSheet">' +
        '<div class="sean-head">' +
          '<div>' +
            '<p class="sean-kick">회장님 전용 · 영업사원 노트 → 비밀 노트</p>' +
            '<h2 id="seanTitle">🔐 비밀 노트로 보내기</h2>' +
          '</div>' +
          '<button type="button" class="sean-x" id="seanClose" aria-label="닫기">✕</button>' +
        '</div>' +
        '<p class="sean-sub" id="seanCount">비밀 노트 금고에 저장된 핵심 메모 — 확인 중…</p>' +
        '<form id="seanForm" autocomplete="off">' +
          '<label class="sean-lbl" for="seanTitleIn">제목 <small>(선택 — 비우면 첫 줄이 제목)</small></label>' +
          '<input class="sean-in" id="seanTitleIn" type="text" maxlength="120" placeholder="예: 부산하늘안과 반응 · 다음 주 재통화">' +
          '<label class="sean-lbl" for="seanBody">내용 <small>(필수)</small></label>' +
          '<textarea class="sean-ta" id="seanBody" maxlength="6000" placeholder="비밀 노트에 옮겨 둘 핵심 내용을 적어 주세요."></textarea>' +
          '<div class="sean-btns">' +
            '<button type="submit" class="sean-btn primary" id="seanSend">🔐 비밀 노트로 보내기</button>' +
          '</div>' +
          '<p class="sean-hint">여기 적은 내용은 [🔐 비밀 노트로 보내기]를 누르는 순간 비밀 노트 금고(💡 확장 금고)에 저장됩니다.</p>' +
        '</form>' +
      '</div>';
    document.body.appendChild(mask);

    fab.addEventListener('click', openSheet);
    $('seanClose').addEventListener('click', closeSheet);
    mask.addEventListener('click', function (ev) { if (ev.target === mask) closeSheet(); });
    $('seanForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var t = $('seanTitleIn'), b = $('seanBody');
      var content = String(b.value || '').trim();
      if (!content) { toast('내용을 입력해 주세요.'); try { b.focus(); } catch (e) {} return; }
      var btn = $('seanSend');
      apiSendNote(String(t.value || '').trim(), content).then(function (x) {
        if (x.r.ok && x.j && x.j.ok) {
          state.count = x.j.count || (state.count + 1);
          updateCount(); refreshCount();
          t.value = ''; b.value = '';
          toast('비밀 노트 금고로 저장 완료!');
        } else if (x.r.status === 401) { authLost(); }
        else { toast('저장 실패: ' + ((x.j && x.j.error) || ('http_' + x.r.status))); }
      }).catch(function () { toast('저장 실패 — 네트워크를 확인해 주세요.'); });
    });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !$('seanMask').hidden) closeSheet(); });

    updateCount();
    decorate();
  }

  function openSheet() {
    var m = $('seanMask'); if (!m) return;
    m.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    try { $('seanBody').focus({ preventScroll: true }); } catch (e) {}
    refreshCount();
  }
  function closeSheet() {
    var m = $('seanMask'); if (!m) return;
    m.hidden = true;
    document.documentElement.style.overflow = '';
  }

  /* ── 각 메모 · 영업 기록 · 직접 입력 칸 옆에 [🔐 비밀 노트로 보내기] 탑재 ── */
  function decorate() {
    if (!state.cred) return;
    var data = noteData() || { memos: [], sentLogs: [] };

    /* ① 내 고객 메모장 — 메모 카드마다 */
    var list = $('memoList');
    if (list) {
      var items = list.querySelectorAll('.mitem');
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (it.getAttribute('data-sean') === '1') continue;
        var idBtn = it.querySelector('[data-mid]');
        var id = idBtn ? idBtn.getAttribute('data-mid') : '';
        if (!id) continue;
        it.setAttribute('data-sean', '1');
        var row = el('div', 'sean-sendrow');
        var mb = el('button', 'mbtn sean-send', '🔐 비밀 노트로 보내기');
        mb.type = 'button'; mb.setAttribute('data-sean-do', 'memo'); mb.setAttribute('data-sean-id', id);
        row.appendChild(mb);
        it.appendChild(row);
      }
    }

    /* ② 내가 보낸 일지 — 기록마다 */
    var lbox = $('myLogList');
    if (lbox) {
      var hits = lbox.querySelectorAll('.hitem');
      for (var j = 0; j < hits.length; j++) {
        var hit = hits[j];
        if (hit.getAttribute('data-sean') === '1') continue;
        hit.setAttribute('data-sean', '1');
        var hb = el('button', 'mbtn sean-send', '🔐 비밀 노트로 보내기');
        hb.type = 'button'; hb.setAttribute('data-sean-do', 'log'); hb.setAttribute('data-sean-idx', String(j));
        hit.appendChild(hb);
      }
    }

    /* ③ 직접 입력 칸 — 고객 메모 입력 폼 */
    var mForm = $('memoForm');
    if (mForm && !$('seanSendMemoForm')) {
      var fbn = el('button', 'sean-formbtn', '🔐 지금 적은 메모를 비밀 노트로 보내기');
      fbn.type = 'button'; fbn.id = 'seanSendMemoForm';
      var mMsg = $('mMsg');
      if (mMsg && mMsg.parentNode === mForm) mForm.insertBefore(fbn, mMsg); else mForm.appendChild(fbn);
      fbn.addEventListener('click', function () { sendMemoForm(fbn); });
    }

    /* ④ 직접 입력 칸 — 오늘 영업 일지 입력 칸 */
    var dBtn = $('dSendBtn');
    if (dBtn && !$('seanSendDiaryForm')) {
      var dbn = el('button', 'sean-formbtn', '🔐 지금 적은 일지를 비밀 노트로 보내기');
      dbn.type = 'button'; dbn.id = 'seanSendDiaryForm';
      if (dBtn.parentNode) dBtn.parentNode.insertBefore(dbn, dBtn.nextSibling);
      dbn.addEventListener('click', function () { sendDiaryForm(dbn); });
    }
  }

  function sendMemoForm(btn) {
    var name = String(($('mName') || {}).value || '').trim();
    var contact = String(($('mContact') || {}).value || '').trim();
    var memo = String(($('mMemo') || {}).value || '').trim();
    var stSel = $('mStatus'); var st = stSel ? stSel.value : 'contact';
    if (!name && !contact && !memo) { toast('먼저 고객 이름·메모를 적어 주세요.'); return; }
    var content = memoText({ name: name || '(이름 없음)', contact: contact, memo: memo, status: st, createdAt: 0 });
    send('고객 메모 · ' + (name || '이름 없음'), content, btn);
  }

  function sendDiaryForm(btn) {
    var cnt = parseInt(String(($('dCount') || {}).value || '0'), 10); if (!isFinite(cnt) || cnt < 0) cnt = 0;
    var react = String(($('dReact') || {}).value || '').trim();
    var sug = String(($('dSug') || {}).value || '').trim();
    if (!cnt && !react && !sug) { toast('먼저 접촉 건수·반응을 적어 주세요.'); return; }
    var dEl = $('diaryDate'); var date = dEl ? String(dEl.textContent || '').trim() : '';
    var parts = ['날짜: ' + (date || '오늘') + ' · 접촉 ' + cnt + '곳'];
    if (react) parts.push('[고객 반응·질문]\n' + react);
    if (sug) parts.push('[건의사항]\n' + sug);
    send('영업 일지 · ' + (date || '오늘') + ' · 접촉 ' + cnt + '곳', parts.join('\n\n'), btn);
  }


  /* ── 🫡 선봉대장 컨트롤 · 3대 파트너 관리 (셀러 · 앰배서더 · 크리에이터) — 회장님 인증 시에만 ── */
  var CTRL_KEY = 'se_note_leader_memos_v1';
  var CTL_BASE = 'https://shortsevolve.com';
  var CTL_GROUPS = [
    { id: 'seller', label: '📤 셀러', name: '셀러', links: [['📒 내 영업 수첩', '/deals/seller/note/'], ['📤 파트너 프로그램', '/deals/seller/']] },
    { id: 'ambassador', label: '🎟️ 앰배서더', name: '앰배서더', links: [['🎁 「친구」 릴레이', '/friends/'], ['📤 파트너 프로그램', '/deals/seller/']] },
    { id: 'creator', label: '🎬 크리에이터', name: '크리에이터', links: [['📤 파트너 신청', '/deals/seller/'], ['💎 크리스탈 완전체', '/crystal/'], ['💬 에볼브 톡', '/talk/']] }
  ];
  function ctlGroupDef(id) { for (var i = 0; i < CTL_GROUPS.length; i++) if (CTL_GROUPS[i].id === id) return CTL_GROUPS[i]; return CTL_GROUPS[0]; }
  function readCtrlMemos() {
    var o = null;
    try { o = JSON.parse(localStorage.getItem(CTRL_KEY) || 'null'); } catch (e) { o = null; }
    if (!o || typeof o !== 'object') o = {};
    ['seller', 'ambassador', 'creator'].forEach(function (k) { if (!Array.isArray(o[k])) o[k] = []; });
    return o;
  }
  function writeCtrlMemos(o) { try { localStorage.setItem(CTRL_KEY, JSON.stringify(o)); } catch (e) {} }
  function ctlMemos(g) { return readCtrlMemos()[g] || []; }

  function buildCtrlUi() {
    if (state.ctrlMounted) return;
    state.ctrlMounted = true;
    var cfb = el('button', 'sean-fab ctrl', '🫡 선봉대장');
    cfb.id = 'seanCtrlFab'; cfb.type = 'button';
    cfb.setAttribute('aria-label', '회장님 전용 — 선봉대장 컨트롤 · 3대 파트너 관리');
    document.body.appendChild(cfb);
    var cm = el('div', 'sean-mask'); cm.id = 'seanCtrlMask'; cm.hidden = true;
    cm.innerHTML =
      '<div class="sean-sheet" role="dialog" aria-modal="true" aria-labelledby="seanCtrlTitle" id="seanCtrlSheet">' +
        '<div class="sean-head">' +
          '<div>' +
            '<p class="sean-kick">회장님 전용 · 선봉대장 컨트롤</p>' +
            '<h2 id="seanCtrlTitle">🫡 3대 파트너 관리</h2>' +
          '</div>' +
          '<button type="button" class="sean-x" id="seanCtrlClose" aria-label="닫기">✕</button>' +
        '</div>' +
        '<p class="sean-sub" id="seanCtrlMeta">셀러 · 앰배서더 · 크리에이터 — 일반 셀러에게는 보이지 않습니다.</p>' +
        '<div class="sean-gtabs" id="seanCtrlTabs" role="tablist" aria-label="3대 파트너 그룹"></div>' +
        '<div id="seanCtrlBody"></div>' +
      '</div>';
    document.body.appendChild(cm);
    var tabsBox = $('seanCtrlTabs');
    for (var i = 0; i < CTL_GROUPS.length; i++) {
      (function (gd) {
        var b = el('button', 'sean-gtab' + (gd.id === state.ctrlGroup ? ' is-on' : ''), gd.label);
        b.type = 'button'; b.setAttribute('data-grp', gd.id); b.setAttribute('role', 'tab');
        b.addEventListener('click', function () { state.ctrlGroup = gd.id; renderCtrl(); });
        tabsBox.appendChild(b);
      })(CTL_GROUPS[i]);
    }
    cfb.addEventListener('click', openCtrl);
    $('seanCtrlClose').addEventListener('click', closeCtrl);
    cm.addEventListener('click', function (ev) { if (ev.target === cm) closeCtrl(); });
  }

  function openCtrl() {
    var m = $('seanCtrlMask'); if (!m) return;
    m.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    renderCtrl();
    loadPartners(false);
  }
  function closeCtrl() {
    var m = $('seanCtrlMask'); if (!m) return;
    m.hidden = true;
    document.documentElement.style.overflow = '';
  }

  function loadPartners(force) {
    if (!state.cred) return;
    if (!force && state.ctrl && (Date.now() - state.ctrlAt < 30000)) return;
    fetch(API + '/vault/partners', { headers: { 'x-se-vault-token': state.cred.token }, cache: 'no-store' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { r: r, j: j }; }); })
      .then(function (x) {
        if (x.r.ok && x.j && x.j.ok) {
          state.ctrl = x.j; state.ctrlAt = Date.now();
          if ($('seanCtrlMask') && !$('seanCtrlMask').hidden) renderCtrl();
        } else if (x.r.status === 401) { authLost(); }
      }).catch(function () {});
  }

  function renderCtrl() {
    var body = $('seanCtrlBody'); if (!body) return;
    var g = state.ctrlGroup;
    var def = ctlGroupDef(g);
    var tabs = document.querySelectorAll('#seanCtrlTabs .sean-gtab');
    for (var ti = 0; ti < tabs.length; ti++) tabs[ti].classList.toggle('is-on', tabs[ti].getAttribute('data-grp') === g);
    var meta = $('seanCtrlMeta');
    if (meta) meta.textContent = '회장님 전용 · ' + def.name + ' 그룹 · 일반 셀러에게는 보이지 않습니다.';
    body.innerHTML = '';
    var c = state.ctrl;

    /* ① 현황 */
    var s1 = el('div', 'sean-csec');
    s1.appendChild(el('h3', null, '📊 현황 — ' + def.name));
    var stat = '불러오는 중…';
    if (g === 'seller' && c) stat = '활동 셀러 ' + (c.seller.sellerCount || 0) + '명 · 영업 일지 ' + (c.seller.totalLogs || 0) + '건';
    else if (g === 'ambassador' && c) stat = '앰배서더 ' + (c.ambassador.total || 0) + '명 · 지급 대상 ' + (c.ambassador.rewardDue || 0) + '명';
    else if (g === 'creator') stat = '이 기기에 적은 크리에이터 메모 ' + ctlMemos('creator').length + '건 · 서버 신청 목록 API 없음(수동 관리)' + (c && c.modelPool ? ' · 광고 모델 풀 ' + (c.modelPool.count || 0) + '명' : '');
    s1.appendChild(el('p', 'sean-stat', stat));
    var links = el('div', 'sean-links');
    for (var li = 0; li < def.links.length; li++) {
      var a = el('a', 'sean-link', def.links[li][0]);
      a.href = CTL_BASE + def.links[li][1]; a.target = '_blank'; a.rel = 'noopener';
      links.appendChild(a);
    }
    s1.appendChild(links);
    var rf = el('button', 'sean-mini', '🔄 현황 새로고침'); rf.type = 'button'; rf.id = 'seanCtrlRefresh';
    rf.addEventListener('click', function () { state.ctrlAt = 0; loadPartners(true); });
    s1.appendChild(rf);
    body.appendChild(s1);

    /* ② 실시간 목록 (셀러 · 앰배서더) */
    if (g === 'seller' || g === 'ambassador') {
      var s2 = el('div', 'sean-csec');
      s2.appendChild(el('h3', null, g === 'seller' ? '🧑‍💼 활동 셀러 (영업 일지)' : '🎟️ 앰배서더 목록'));
      var items = c ? ((g === 'seller' ? (c.seller.items || []) : (c.ambassador.items || []))) : null;
      if (!c) s2.appendChild(el('p', 'sean-empty', '불러오는 중…'));
      else if (!items.length) s2.appendChild(el('p', 'sean-empty', g === 'seller' ? '아직 본사로 보낸 영업 일지가 없습니다.' : '아직 발급된 앰배서더 코드가 없습니다.'));
      else {
        var lim = Math.min(items.length, 30);
        for (var i = 0; i < lim; i++) {
          var it = items[i];
          var row = el('div', 'sean-row');
          var main = el('div', 'sean-row-main');
          if (g === 'seller') {
            main.appendChild(el('div', 'sean-row-t', it.sellerId));
            main.appendChild(el('div', 'sean-row-s', '일지 ' + it.logs + '건 · 접촉 ' + it.contacts + '곳 · 최근 ' + (it.lastDate || '') + (it.lastNote ? ' · ' + it.lastNote : '')));
          } else {
            main.appendChild(el('div', 'sean-row-t', it.code));
            main.appendChild(el('div', 'sean-row-s', '지인 방문 ' + it.visits + ' · 친구 결제 ' + it.friends + ' · 보상 ' + it.rewardStatus));
          }
          row.appendChild(main);
          var b = el('button', 'sean-mini send', '🔐 보내기'); b.type = 'button';
          b.setAttribute('data-sean-do', g === 'seller' ? 'ctl-seller' : 'ctl-amb');
          b.setAttribute('data-sean-idx', String(i));
          row.appendChild(b);
          s2.appendChild(row);
        }
        if (items.length > lim) s2.appendChild(el('p', 'sean-empty', '최신 ' + lim + '건만 표시 (' + items.length + '건 중)'));
      }
      body.appendChild(s2);
    }

    /* ③ 그룹별 메모 관리 (이 기기) */
    var s3 = el('div', 'sean-csec');
    s3.appendChild(el('h3', null, '📝 ' + def.name + ' 메모 관리 (이 기기)'));
    var ti1 = el('input', 'sean-in sm'); ti1.id = 'seanCtlMTitle'; ti1.type = 'text'; ti1.maxLength = 100; ti1.placeholder = '제목 (예: 행복미용실 김 사장님 · 재통화)';
    var tarea = el('textarea', 'sean-ta sm'); tarea.id = 'seanCtlMBody'; tarea.maxLength = 2000; tarea.rows = 2; tarea.placeholder = '이 그룹에 대한 메모 — 저장 후 [🔐 비밀 노트로 보내기]로 금고에 옮길 수 있습니다.';
    var add = el('button', 'sean-btn primary', '＋ ' + def.name + ' 메모 추가'); add.type = 'button'; add.id = 'seanCtlMAdd';
    add.addEventListener('click', function () { ctrlAddMemo(def.id); });
    s3.appendChild(ti1); s3.appendChild(tarea); s3.appendChild(add);
    var mm = ctlMemos(g);
    if (!mm.length) s3.appendChild(el('p', 'sean-empty', '아직 ' + def.name + ' 메모가 없습니다.'));
    for (var mi = 0; mi < mm.length; mi++) {
      var m = mm[mi];
      var box = el('div', 'sean-cmemo');
      var hd = el('div', 'sean-cmemo-head');
      hd.appendChild(el('b', null, m.title || '(제목 없음)'));
      hd.appendChild(el('span', null, kstTime(m.ts)));
      box.appendChild(hd);
      box.appendChild(el('p', 'sean-cmemo-body', m.content));
      var acts = el('div', 'sean-item-foot');
      var sb2 = el('button', 'sean-mini send', '🔐 비밀 노트로 보내기'); sb2.type = 'button';
      sb2.setAttribute('data-sean-do', 'ctl-memo-send'); sb2.setAttribute('data-sean-id', m.id);
      var db2 = el('button', 'sean-mini del', '🗑'); db2.type = 'button';
      db2.setAttribute('data-sean-do', 'ctl-memo-del'); db2.setAttribute('data-sean-id', m.id);
      acts.appendChild(sb2); acts.appendChild(db2);
      box.appendChild(acts);
      s3.appendChild(box);
    }
    body.appendChild(s3);
  }

  function ctrlSendSeller(btn) {
    var c = state.ctrl; if (!c) return;
    var idx = parseInt(btn.getAttribute('data-sean-idx'), 10);
    var it = (c.seller.items || [])[idx]; if (!it) return;
    var content = '셀러: ' + it.sellerId + '\n영업 일지: ' + it.logs + '건 · 접촉 ' + it.contacts + '곳\n최근 일지: ' + (it.lastDate || '') + (it.lastNote ? ' · ' + it.lastNote : '');
    send('선봉대장 · 셀러 · ' + it.sellerId, content, btn);
  }
  function ctrlSendAmb(btn) {
    var c = state.ctrl; if (!c) return;
    var idx = parseInt(btn.getAttribute('data-sean-idx'), 10);
    var it = (c.ambassador.items || [])[idx]; if (!it) return;
    var content = '앰배서더 코드: ' + it.code + '\n지인 방문: ' + it.visits + ' · 친구 결제: ' + it.friends + '\n보상 상태: ' + it.rewardStatus;
    send('선봉대장 · 앰배서더 · ' + it.code, content, btn);
  }
  function ctrlAddMemo(g) {
    var t = $('seanCtlMTitle'), b = $('seanCtlMBody');
    var title = String(t.value || '').trim(), content = String(b.value || '').trim();
    if (!content && !title) { toast('메모 내용을 적어 주세요.'); return; }
    var o = readCtrlMemos();
    o[g].unshift({ id: 'cm_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6), title: title || content.split('\n')[0].slice(0, 40), content: content || title, ts: Date.now() });
    if (o[g].length > 100) o[g] = o[g].slice(0, 100);
    writeCtrlMemos(o);
    t.value = ''; b.value = '';
    renderCtrl();
    toast(ctlGroupDef(g).name + ' 메모를 추가했습니다.');
  }
  function ctrlFindMemo(g, id) { var mm = ctlMemos(g); for (var i = 0; i < mm.length; i++) if (mm[i].id === id) return mm[i]; return null; }
  function ctrlSendMemo(btn) {
    var id = btn.getAttribute('data-sean-id'); var m = ctrlFindMemo(state.ctrlGroup, id); if (!m) return;
    send('선봉대장 · ' + ctlGroupDef(state.ctrlGroup).name + ' · ' + (m.title || ''), '[선봉대장 · ' + ctlGroupDef(state.ctrlGroup).name + ']\n' + (m.title ? m.title + '\n' : '') + (m.content || ''), btn);
  }
  function ctrlDelMemo(btn) {
    var id = btn.getAttribute('data-sean-id');
    if (btn.getAttribute('data-armed') !== '1') {
      btn.setAttribute('data-armed', '1'); btn.textContent = '정말 삭제?';
      clearTimeout(btn._t);
      btn._t = setTimeout(function () { try { btn.removeAttribute('data-armed'); btn.textContent = '🗑'; } catch (e) {} }, 3500);
      return;
    }
    clearTimeout(btn._t);
    var o = readCtrlMemos();
    o[state.ctrlGroup] = (o[state.ctrlGroup] || []).filter(function (x) { return x.id !== id; });
    writeCtrlMemos(o);
    renderCtrl();
    toast('메모를 지웠습니다.');
  }

  /* ── 목록 버튼 클릭 (위임) ──────────────────────────────────────────────── */
  document.addEventListener('click', function (ev) {
    if (!state.cred) return;
    var t = ev.target;
    while (t && t !== document && !(t.getAttribute && t.getAttribute('data-sean-do'))) t = t.parentNode;
    if (!t || t === document || !t.getAttribute) return;
    var kind = t.getAttribute('data-sean-do');
    var data = noteData() || { memos: [], sentLogs: [] };
    if (kind === 'memo') {
      var id = t.getAttribute('data-sean-id'), m = null;
      for (var i = 0; i < (data.memos || []).length; i++) if (data.memos[i].id === id) { m = data.memos[i]; break; }
      if (!m) { toast('메모를 찾지 못했습니다.'); return; }
      send('고객 메모 · ' + (m.name || ''), memoText(m), t);
    } else if (kind === 'log') {
      var idx = parseInt(t.getAttribute('data-sean-idx'), 10);
      var g = (data.sentLogs || [])[idx];
      if (!g) { toast('기록을 찾지 못했습니다.'); return; }
      send('영업 일지 · ' + (g.date || '') + ' · 접촉 ' + (g.contactsCount || 0) + '곳', logText(g), t);
    } else if (kind === 'ctl-seller') { ctrlSendSeller(t); }
    else if (kind === 'ctl-amb') { ctrlSendAmb(t); }
    else if (kind === 'ctl-memo-send') { ctrlSendMemo(t); }
    else if (kind === 'ctl-memo-del') { ctrlDelMemo(t); }
  });

  /* ── 인증 만료 ──────────────────────────────────────────────────────────── */
  function authLost() {
    clearCred();
    closeSheet();
    try { closeCtrl(); } catch (e) {}
    var fab = $('seanFab'); if (fab) fab.remove();
    var cfb = $('seanCtrlFab'); if (cfb) cfb.remove();
    var mask = $('seanMask'); if (mask) mask.remove();
    var cmask = $('seanCtrlMask'); if (cmask) cmask.remove();
    toast('인증이 만료됐습니다. 비밀 노트에서 「📤 영업사원 노트 열기」로 다시 열어 주세요.');
  }

  /* ── 직접 입장(#se-admin) — 회장님 PIN 입력 → 8시간 토큰 ───────────────── */
  function showPinModal() {
    injectCss();
    if ($('seanPinMask')) { $('seanPinMask').hidden = false; return; }
    var m = el('div', 'sean-pinmask'); m.id = 'seanPinMask';
    m.innerHTML =
      '<div class="sean-pincard" role="dialog" aria-modal="true" aria-labelledby="seanPinTitle">' +
        '<h2 id="seanPinTitle">🔐 회장님 전용 인증</h2>' +
        '<p>비밀 노트 비밀번호(PIN)를 입력하면 이 기기에서 8시간 동안 「비밀 노트로 보내기」가 열립니다.</p>' +
        '<input class="sean-in" id="seanPinInput" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="64" placeholder="비밀 번호 (PIN)" aria-label="비밀 번호 (PIN)">' +
        '<div class="sean-btns">' +
          '<button type="button" class="sean-btn primary" id="seanPinGo">열기</button>' +
          '<button type="button" class="sean-btn" id="seanPinCancel">닫기</button>' +
        '</div>' +
        '<p class="sean-pinerr" id="seanPinErr" role="alert" aria-live="polite"></p>' +
      '</div>';
    document.body.appendChild(m);
    var inp = $('seanPinInput'), go = $('seanPinGo'), err = $('seanPinErr');
    function submit() {
      var pin = String(inp.value || '').trim();
      if (!pin) { err.textContent = '비밀번호를 입력해 주세요.'; return; }
      go.disabled = true; err.textContent = '확인 중…';
      apiPinAuth(pin).then(function (x) {
        go.disabled = false;
        if (x.r.ok && x.j && x.j.ok && x.j.token) {
          var c = credFromToken(x.j.token) || { token: x.j.token, exp: x.j.exp };
          writeCred(c); state.cred = c;
          m.remove();
          apiGetNotes().then(function (y) {
            if (y.r.ok && y.j && y.j.ok) { state.count = y.j.count || 0; activate(); openSheet(); }
            else { clearCred(); toast('인증에 실패했습니다. 다시 시도해 주세요.'); }
          }).catch(function () { clearCred(); toast('네트워크 오류 — 잠시 후 다시 시도해 주세요.'); });
        } else if (x.r.status === 429) {
          err.textContent = '잠시 후 다시 시도해 주세요. (시도 횟수 제한)';
        } else {
          err.textContent = '비밀번호가 맞지 않습니다.';
          inp.value = ''; try { inp.focus(); } catch (e) {}
        }
      }).catch(function () { go.disabled = false; err.textContent = '네트워크 오류 — 잠시 후 다시 시도해 주세요.'; });
    }
    go.addEventListener('click', submit);
    $('seanPinCancel').addEventListener('click', function () { m.remove(); });
    inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); submit(); } });
    try { inp.focus({ preventScroll: true }); } catch (e) {}
  }

  /* ── 시작 ──────────────────────────────────────────────────────────────── */
  function stripHash() {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  }
  function activate() {
    window.__SE_NOTE_ADMIN_DECORATE__ = decorate;
    buildUi();
  }
  function boot() {
    var h = String(location.hash || '');
    var mt = h.match(/[#&]se_note=([^&]+)/);
    if (mt) {
      var tok = '';
      try { tok = decodeURIComponent(mt[1]); } catch (e) { tok = mt[1]; }
      var c = credFromToken(tok);
      if (c) writeCred(c);
      stripHash();
    }
    state.cred = readCred();
    if (state.cred) {
      apiGetNotes().then(function (x) {
        if (x.r.ok && x.j && x.j.ok) { state.count = x.j.count || 0; activate(); }
        else { clearCred(); if (h === '#se-admin' || h === '#se_admin') { stripHash(); showPinModal(); } }
      }).catch(function () { /* 네트워크 오류: 조용히 대기 */ });
    } else if (h === '#se-admin' || h === '#se_admin') {
      stripHash();
      showPinModal();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.SEAdminNote = { open: function () { if (!state.mounted) buildUi(); openSheet(); }, verify: boot };
})();
