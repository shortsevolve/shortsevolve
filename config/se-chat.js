/* Shorts Evolve — 상담 안내 챗봇 + Tawk.to 실시간 1:1 채팅 (se-chat.js)
   적용: / , /check/ , /crystal/ , /talk/ , /deals/seller/ (15개국어)
   - 1차: 페이지 맥락별 버튼형 즉답 챗봇
   - 2차: '담당자 실시간 1:1 채팅' → Tawk.to 위젯 (기본 런처는 숨김)
   - 3차: 하단 전환 버튼 바 — 1:1 실시간 채팅 · 카카오톡(ko) / WhatsApp(해외) · 전화(tel:)
     · 고객사 1줄 설정(선택): window.SE_KAKAO_URL · window.SE_WHATSAPP_URL · window.SE_PHONE
     · 설정하지 않은 버튼은 표시되지 않는다(쇼츠 에볼브 본진은 SE_PHONE 비설정 · 번호 비노출)
*/
(function () {
  'use strict';
  if (window.__SE_CHAT_INIT__) return;
  window.__SE_CHAT_INIT__ = true;

  /* 쇼츠 에볼브 본진 기본 AI 상담 엔드포인트 — Cloudflare Workers(se-chatbot-ai · 2026-12-25 배포).
     페이지에서 window.SE_AI_ENDPOINT 를 미리 지정하면 그 값이 우선한다(미설정일 때만 기본값 적용). */
  if (typeof window.SE_AI_ENDPOINT !== 'string' || !window.SE_AI_ENDPOINT.trim()) {
    window.SE_AI_ENDPOINT = 'https://se-chatbot-ai.shortsevolve-ai.workers.dev/';
  }
  if (typeof window.SE_AI_SITE_ID !== 'string' || !window.SE_AI_SITE_ID.trim()) {
    window.SE_AI_SITE_ID = 'shortsevolve';
  }

  var TAWK_SRC = 'https://embed.tawk.to/6b2a077b7b432743c37d7948/1kae2qfbf';
  /* Tawk.to 로드 실패(403·차단·타임아웃) 시 사용자 언어로 띄우는 폴백 안내 */
  var LIVE_FALLBACK = {
    ko: { html: '<b>실시간 1:1 채팅을 지금 불러올 수 없습니다.</b><br>• 이메일: <a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• 또는 아래 <b>간편 문의 폼</b> 버튼을 눌러 남겨 주시면 담당자가 확인 후 바로 답변드립니다.', mail: '이메일로 문의하기', form: '간편 문의 폼 열기' },
    en: { html: '<b>Live 1:1 chat could not be loaded right now.</b><br>• Email: <a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• Or press the <b>quick enquiry form</b> button below and we will reply as soon as we check.', mail: 'Email us', form: 'Open quick enquiry form' },
    ja: { html: '<b>リアルタイム1:1チャットを現在読み込めません。</b><br>• メール: <a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• または下の<b>簡単お問い合わせフォーム</b>ボタンからご記入ください。確認後すぐにご返信します。', mail: 'メールで問い合わせる', form: '簡単お問い合わせフォームを開く' },
    zh: { html: '<b>实时 1:1 聊天暂时无法加载。</b><br>• 邮箱：<a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• 或点击下方<b>快捷咨询表单</b>按钮留言，我们会尽快回复。', mail: '发送邮件咨询', form: '打开快捷咨询表单' },
    es: { html: '<b>No se pudo cargar el chat 1:1 en vivo.</b><br>• Email: <a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• O pulsa el botón <b>formulario rápido de consulta</b> y te responderemos en cuanto lo revisemos.', mail: 'Escribir por email', form: 'Abrir formulario rápido' },
    fr: { html: '<b>Le chat 1:1 en direct n’a pas pu être chargé.</b><br>• Email : <a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• Ou appuyez sur le bouton <b>formulaire de demande rapide</b> ci-dessous.', mail: 'Nous écrire par email', form: 'Ouvrir le formulaire rapide' },
    hi: { html: '<b>लाइव 1:1 चैट अभी लोड नहीं हो सकी।</b><br>• ईमेल: <a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• या नीचे <b>त्वरित पूछताछ फ़ॉर्म</b> बटन दबाकर संदेश छोड़ें।', mail: 'ईमेल करें', form: 'त्वरित पूछताछ फ़ॉर्म खोलें' },
    de: { html: '<b>Der Live-1:1-Chat konnte gerade nicht geladen werden.</b><br>• E-Mail: <a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• Oder drücken Sie unten <b>schnelles Anfrageformular</b>.', mail: 'Per E-Mail schreiben', form: 'Schnelles Anfrageformular öffnen' },
    ar: { html: '<b>تعذّر تحميل الدردشة المباشرة 1:1 الآن.</b><br>• البريد: <a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• أو اضغط زر <b>نموذج الاستفسار السريع</b> أدناه.', mail: 'راسلنا بالبريد', form: 'فتح نموذج الاستفسار السريع' },
    pt: { html: '<b>Não foi possível carregar o chat 1:1 ao vivo.</b><br>• E-mail: <a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• Ou pressione <b>formulário rápido de contato</b>.', mail: 'Enviar e-mail', form: 'Abrir formulário rápido' },
    it: { html: '<b>Impossibile caricare la chat 1:1 in diretta.</b><br>• Email: <a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• Oppure premi <b>modulo rapido di richiesta</b>.', mail: 'Scrivici via email', form: 'Apri modulo rapido' },
    th: { html: '<b>ไม่สามารถโหลดแชต 1:1 แบบเรียลไทม์ได้ตอนนี้</b><br>• อีเมล: <a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• หรือกดปุ่ม <b>แบบฟอร์มสอบถามด่วน</b> ด้านล่าง', mail: 'ส่งอีเมล', form: 'เปิดแบบฟอร์มสอบถามด่วน' },
    id: { html: '<b>Chat 1:1 langsung tidak dapat dimuat saat ini.</b><br>• Email: <a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• Atau tekan tombol <b>formulir pertanyaan cepat</b> di bawah.', mail: 'Kirim email', form: 'Buka formulir pertanyaan cepat' },
    vi: { html: '<b>Không thể tải chat trực tiếp 1:1 lúc này.</b><br>• Email: <a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• Hoặc nhấn nút <b>biểu mẫu hỏi nhanh</b> bên dưới.', mail: 'Gửi email', form: 'Mở biểu mẫu hỏi nhanh' },
    nl: { html: '<b>Live 1:1-chat kon niet worden geladen.</b><br>• E-mail: <a href="mailto:shortsevolve.ai@gmail.com">shortsevolve.ai@gmail.com</a><br>• Of druk op <b>snel aanvraagformulier</b>.', mail: 'E-mail ons', form: 'Snel aanvraagformulier openen' }
  };

  /* 하단 고정 실시간 채팅 버튼 · 각 답변에 붙는 1:1 채팅 버튼 — 15개국어 */
  var LIVE_CTA = {
    ko: '담당자 실시간 1:1 채팅 연결',
    en: 'Live 1:1 chat with our team',
    ja: '担当者とリアルタイム1:1チャット',
    zh: '与专员实时1:1聊天',
    es: 'Chat en vivo 1:1 con el equipo',
    fr: 'Chat en direct 1:1 avec l’équipe',
    hi: 'टीम से लाइव 1:1 चैट करें',
    de: 'Live-1:1-Chat mit dem Team',
    ar: 'دردشة مباشرة 1:1 مع الفريق',
    pt: 'Chat ao vivo 1:1 com a equipe',
    it: 'Chat dal vivo 1:1 con il team',
    th: 'แชทสด 1:1 กับทีมงาน',
    id: 'Chat langsung 1:1 dengan tim',
    vi: 'Chat trực tiếp 1:1 với đội ngũ',
    nl: 'Live 1:1-chat met het team'
  };
  function liveCta() { return LIVE_CTA[LANG] || LIVE_CTA.en; }

  /* 🗣️ 15개국어 실시간 통번역 1:1 채팅(/live/) 바로가기 — 15개국어 (#118351·#118380·#118430) */
  var TRANS_L10N = {
    ko: { t: '사장님과 1:1 통번역 채팅', s: '15개국어 실시간 자동 통번역 · 원문+번역 함께' },
    en: { t: '1:1 translated chat with the owner', s: 'Live auto-translation in 15 languages · original + translation' },
    ja: { t: 'オーナーと1:1 自动翻訳チャット', s: '15言語リアルタイム自動翻訳・原文＋訳文' },
    zh: { t: '与老板 1:1 自动翻译聊天', s: '15种语言实时自动翻译 · 原文＋译文' },
    es: { t: 'Chat 1:1 traducido con el propietario', s: 'Traducción automática en vivo en 15 idiomas · original + traducción' },
    fr: { t: 'Chat 1:1 traduit avec le responsable', s: 'Traduction auto en direct en 15 langues · original + traduction' },
    hi: { t: 'मालिक से 1:1 अनुवादित चैट', s: '15 भाषाओं में रीयल-टाइम ऑटो अनुवाद · मूल + अनुवाद' },
    de: { t: 'Übersetzungs-Chat 1:1 mit dem Inhaber', s: 'Live-Auto-Übersetzung in 15 Sprachen · Original + Übersetzung' },
    ar: { t: 'دردشة مترجَمة 1:1 مع صاحب المتجر', s: 'ترجمة تلقائية فورية بـ15 لغة · الأصل + الترجمة' },
    pt: { t: 'Chat 1:1 traduzido com o responsável', s: 'Tradução automática ao vivo em 15 idiomas · original + tradução' },
    it: { t: 'Chat 1:1 tradotto con il titolare', s: 'Traduzione automatica live in 15 lingue · originale + traduzione' },
    th: { t: 'แชทแปลภาษา 1:1 กับเจ้าของร้าน', s: 'แปลอัตโนมัติ 15 ภาษาแบบเรียลไทม์ · ต้นฉบับ + คำแปล' },
    id: { t: 'Chat terjemahan 1:1 dengan pemilik', s: 'Terjemahan otomatis langsung 15 bahasa · asli + terjemahan' },
    vi: { t: 'Chat dịch 1:1 với chủ cửa hàng', s: 'Dịch tự động 15 ngôn ngữ theo thời gian thực · gốc + bản dịch' },
    nl: { t: 'Vertaalde 1:1-chat met de eigenaar', s: 'Live automatische vertaling in 15 talen · origineel + vertaling' }
  };
  function transT() { return TRANS_L10N[LANG] || TRANS_L10N.en; }
  function transLiveHref() { return '/talk/?lang=' + encodeURIComponent(LANG); }

  /* 하단 전환 버튼 바 — 1:1 실시간 채팅 · 카카오톡(ko) / WhatsApp(해외) · 전화(tel:) — 15개국어 */
  var CONV_L10N = {
    ko: { group: '사람과 바로 연결', live: '1:1 실시간 채팅', kakao: '카카오톡', wa: 'WhatsApp', tel: '전화 연결' },
    en: { group: 'Talk to a person', live: 'Live 1:1 Chat', kakao: 'KakaoTalk', wa: 'WhatsApp', tel: 'Call' },
    ja: { group: '担当者に直接つなぐ', live: '1:1チャット', kakao: 'KakaoTalk', wa: 'WhatsApp', tel: '電話' },
    zh: { group: '直接联系真人', live: '1:1 实时聊天', kakao: 'KakaoTalk', wa: 'WhatsApp', tel: '电话' },
    es: { group: 'Habla con una persona', live: 'Chat 1:1', kakao: 'KakaoTalk', wa: 'WhatsApp', tel: 'Llamar' },
    fr: { group: 'Parler à une personne', live: 'Chat 1:1', kakao: 'KakaoTalk', wa: 'WhatsApp', tel: 'Appeler' },
    hi: { group: 'किसी व्यक्ति से बात करें', live: '1:1 चैट', kakao: 'KakaoTalk', wa: 'WhatsApp', tel: 'फ़ोन' },
    de: { group: 'Mit einer Person sprechen', live: '1:1-Chat', kakao: 'KakaoTalk', wa: 'WhatsApp', tel: 'Anruf' },
    ar: { group: 'تحدث مع شخص', live: 'دردشة 1:1', kakao: 'KakaoTalk', wa: 'WhatsApp', tel: 'اتصال' },
    pt: { group: 'Fale com uma pessoa', live: 'Chat 1:1', kakao: 'KakaoTalk', wa: 'WhatsApp', tel: 'Ligar' },
    it: { group: 'Parla con una persona', live: 'Chat 1:1', kakao: 'KakaoTalk', wa: 'WhatsApp', tel: 'Chiama' },
    th: { group: 'คุยกับเจ้าหน้าที่', live: 'แชท 1:1', kakao: 'KakaoTalk', wa: 'WhatsApp', tel: 'โทร' },
    id: { group: 'Bicara dengan orang', live: 'Chat 1:1', kakao: 'KakaoTalk', wa: 'WhatsApp', tel: 'Telepon' },
    vi: { group: 'Nói chuyện với người thật', live: 'Chat 1:1', kakao: 'KakaoTalk', wa: 'WhatsApp', tel: 'Gọi' },
    nl: { group: 'Spreek met een persoon', live: '1:1-chat', kakao: 'KakaoTalk', wa: 'WhatsApp', tel: 'Bellen' }
  };
  function convT() { return CONV_L10N[LANG] || CONV_L10N.en; }
  function convUrl(v) {
    try {
      if (typeof v !== 'string') return '';
      v = v.trim();
      if (!v) return '';
      if (/^https?:\/\//i.test(v)) return v;
      if (v.indexOf('//') === 0) return 'https:' + v;
      if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(v)) return 'https://' + v;
      return '';
    } catch (e) { return ''; }
  }
  function convPhone(v) {
    try {
      if (typeof v !== 'string') return '';
      var d = v.trim().replace(/[^0-9+]/g, '');
      if (!/^\+?[0-9]{6,15}$/.test(d)) return '';
      return 'tel:' + d;
    } catch (e) { return ''; }
  }
  /* 고객사 사이트 설정 — ko: SE_KAKAO_URL · 그 외 14개 언어: SE_WHATSAPP_URL · 전 언어: SE_PHONE */
  function convState() {
    var st = { kakao: '', wa: '', tel: '' };
    if ((LANG || 'ko') === 'ko') st.kakao = convUrl(window.SE_KAKAO_URL);
    else st.wa = convUrl(window.SE_WHATSAPP_URL);
    st.tel = convPhone(window.SE_PHONE);
    return st;
  }

  /* 시작 화면 — 따뜻한 AI 인사말 · 자유 질문 입력(메인) · 접히는 빠른 질문 — 15개국어 */
  var ASK_L10N = {"ko": {"greet": "안녕하세요! 궁금한 점을 편하게 물어보세요.", "label": "AI에게 바로 물어보기", "hint": "예: 크리스탈 완전체 · 에볼브 톡 · 무료 리포트", "quick": "빠른 질문 보기", "ph": "궁금한 점을 편하게 물어보세요"}, "en": {"greet": "Hello! Feel free to ask me anything.", "label": "Ask the AI right away", "hint": "e.g. Crystal Complete · Evolve Talk · free report", "quick": "Browse quick questions", "ph": "Ask anything — type your question"}, "ja": {"greet": "こんにちは！お気軽にご質問ください。", "label": "AIにすぐ質問する", "hint": "例：クリスタル完全版 · Evolve Talk · AI推薦適合度精密分析レポート", "quick": "よくある質問を見る", "ph": "ご質問を気軽にどうぞ"}, "zh": {"greet": "你好！有什么疑问请随时问我。", "label": "直接问 AI", "hint": "例：水晶名片完整版 · Evolve Talk · AI 推荐适配度精密分析报告", "quick": "快速问题", "ph": "有问题请随时问我"}, "es": {"greet": "¡Hola! Pregúntame lo que quieras.", "label": "Pregunta a la IA ahora", "hint": "Ej.: Crystal Completo · Evolve Talk · informe gratis", "quick": "Ver preguntas rápidas", "ph": "Pregunta lo que quieras"}, "fr": {"greet": "Bonjour ! Posez-moi vos questions.", "label": "Demandez à l’IA tout de suite", "hint": "Ex. : Crystal Complet · Evolve Talk · rapport gratuit", "quick": "Voir les questions rapides", "ph": "Posez votre question librement"}, "hi": {"greet": "नमस्ते! कुछ भी पूछिए।", "label": "AI से सीधे पूछें", "hint": "जैसे: क्रिस्टल कम्प्लीट · Evolve Talk · मुफ़्त रिपोर्ट", "quick": "झटपट सवाल देखें", "ph": "जो चाहें खुलकर पूछिए"}, "de": {"greet": "Hallo! Fragen Sie einfach drauflos.", "label": "Die KI direkt fragen", "hint": "z. B. Crystal Komplett · Evolve Talk · kostenloser Bericht", "quick": "Schnellfragen ansehen", "ph": "Fragen Sie einfach drauflos"}, "ar": {"greet": "مرحبًا! اسأل عن أي شيء براحتك.", "label": "اسأل الذكاء الاصطناعي مباشرة", "hint": "مثال: كريستال الكاملة · Evolve Talk · تقرير مجاني", "quick": "عرض الأسئلة السريعة", "ph": "اسأل عن أي شيء براحتك"}, "pt": {"greet": "Olá! Pode perguntar o que quiser.", "label": "Pergunte à IA agora", "hint": "Ex.: Crystal Completo · Evolve Talk · relatório grátis", "quick": "Ver perguntas rápidas", "ph": "Pergunte o que quiser"}, "it": {"greet": "Ciao! Chiedimi pure quello che vuoi.", "label": "Chiedi subito all’IA", "hint": "Es.: Crystal Completo · Evolve Talk · report gratuito", "quick": "Vedi domande rapide", "ph": "Chiedi pure quello che vuoi"}, "th": {"greet": "สวัสดี! สอบถามอะไรก็ได้เลย", "label": "ถาม AI ได้ทันที", "hint": "เช่น คริสตัลฉบับสมบูรณ์ · Evolve Talk · รายงานฟรี", "quick": "ดูคำถามยอดนิยม", "ph": "ถามอะไรก็ได้ตามสบาย"}, "id": {"greet": "Halo! Silakan tanya apa saja.", "label": "Tanya AI langsung", "hint": "Mis.: Crystal Lengkap · Evolve Talk · laporan gratis", "quick": "Lihat pertanyaan cepat", "ph": "Tanya apa saja dengan santai"}, "vi": {"greet": "Xin chào! Cứ thoải mái hỏi nhé.", "label": "Hỏi AI ngay", "hint": "Ví dụ: Crystal Trọn Gói · Evolve Talk · báo cáo miễn phí", "quick": "Xem câu hỏi nhanh", "ph": "Cứ thoải mái đặt câu hỏi"}, "nl": {"greet": "Hallo! Vraag gerust van alles.", "label": "Vraag het de AI direct", "hint": "Bijv. Crystal Compleet · Evolve Talk · gratis rapport", "quick": "Snelle vragen bekijken", "ph": "Vraag gerust wat u wilt weten"}};
  function askT() { return ASK_L10N[LANG] || ASK_L10N.en; }

  /* ── 맥락 · 톤 · 언어 판별 ─────────────────────────────── */
  var PATH = (location.pathname || '/').toLowerCase();
  /* ── 7개 핵심 방 전담 상담 직원 (2026-12-29 · #129983 · /check/ 추가) ──
     / , /friends/ , /deals/seller/ , /crystal/ , /logo/ , /talk/ , /check/ 에서만 경로로 방을 판별한다. */
  var ROOM = '';
  if (PATH === '/' || PATH === '/index.html') ROOM = 'home';
  else if (/^\/friends(\/|$)/.test(PATH)) ROOM = 'friends';
  else if (/^\/deals\/seller(\/|$)/.test(PATH)) ROOM = 'seller';
  else if (/^\/crystal(\/|$)/.test(PATH)) ROOM = 'crystal';
  else if (/^\/logo(\/|$)/.test(PATH)) ROOM = 'logo';
  else if (/^\/talk(\/|$)/.test(PATH)) ROOM = 'talk';
  else if (/^\/check(\/|$)/.test(PATH)) ROOM = 'check';
  /* /talk/ 손님 전용 상담방(?room= · ?client=) 모드에서는 본진 챗봇 런처를 띄우지 않는다 */
  var SKIP_BOT = false;
  if (ROOM === 'talk') {
    try {
      var _seQ = String(location.search || '');
      if (/[?&](room|client)=/.test(_seQ)) SKIP_BOT = true;
    } catch (eSk) {}
  }
  var CTX = 'general';
  /* 구간(CTX) 완전 분리 — 섞임·중복 0: partner / builder / deals(둘째) / card·starter·free(명함·진단) / cube·home(첫째 스튜디오) / hospital */
  if (/\/deals\/partner\//.test(PATH)) CTX = 'partner';
  else if (/^\/builder(\/|$)/.test(PATH)) CTX = 'builder';
  else if (/^\/deals(\/(ar|de|en|es|fr|hi|id|it|ja|pt|th|vi|zh))?(\/|$)/.test(PATH)) CTX = 'deals';
  else if (/^\/(card|starter|free|check)(\/|$)/.test(PATH)) CTX = 'card';
  else if (/^\/cube(\/|$)/.test(PATH)) CTX = 'cube';
  else if (/^\/hospital(\/|$)/.test(PATH)) CTX = 'hospital';
  else if (PATH === '/' || PATH === '/index.html' || /^\/global(\/|$)/.test(PATH) || /^\/guide(\/|$)/.test(PATH) || /^\/hub(\/|$)/.test(PATH)) CTX = 'home';
  /* 신상 3종 + 무료 리포트 전용(2026-12-28 · 닫힌 깔때기) — 모든 구간에서 크리스탈 완전체 10,000원 · 에볼브 톡 월 9,800원 · 전용 로고 + 5초 3D 모션 로고 10,000원 · AI 추천 적합도 정밀 분석 리포트(/check/)만 안내한다. */
  var FENCE = /^\/($|index\.html$|free\/|check\/|card\/|hub\/|ceo\/|chatbot\/|live\/|live\/reply\/|deals\/seller\/)/.test(PATH);
  if (FENCE) CTX = 'fence';
  var TONE = (CTX === 'home' || CTX === 'cube') ? 'lux' : 'full';

  var SUPPORTED_LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  function getLang() {
    var l = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase().replace(/_/g, '-');
    var p = l.split('-')[0];
    return SUPPORTED_LANGS.indexOf(p) > -1 ? p : 'en';
  }
  var LANG = getLang();

  /* ── 문구 사전 (15개국어 · 2026-12-28 · 신상 3종 + 무료 리포트 전용) ────────────────
     크리스탈 완전체(/crystal/) · 에볼브 톡(/talk/) · 전용 로고 + 5초 3D 모션 로고(스마트스토어) · AI 추천 적합도 정밀 분석 리포트(/check/) 만 안내한다. */
  var FUNNEL_PACKS = {"ko":{"badge":"신상 3종 · 무료 리포트","fab":"상담","title":"무엇을 도와드릴까요?","greet":"안녕하세요! 쇼츠 에볼브입니다. 신상 3종과 AI 추천 적합도 정밀 분석 리포트를 안내해 드립니다.","foot":"크리스탈 완전체 · 에볼브 톡 · 3D 모션 로고 · 무료 리포트","other":"다른 항목 보기","close":"닫기","items":[{"q":"💎 크리스탈 완전체 · 10,000원","a":"<b>💎 크리스탈 완전체 · 10,000원</b><br>움직이는 동영상 전자명함 + 8링크허브 + 폰 바탕화면 앱 설치<br>내 가게 정보로 직접 만들어 본 뒤, 저장하는 순간 결제합니다.<br><b>부가세 포함 · 7일 내 무료 수정 · 100% 환불 가능</b>","act":[{"label":"크리스탈 완전체 시작하기 · 10,000원 →","href":"/crystal/"}]},{"q":"💬 에볼브 톡 · 월 9,800원","a":"<b>💬 에볼브 톡 · 월 9,800원</b><br>24시간 15개국어 AI 영업 상담원 + 사장님 실시간 무전기 통번역<br>1개월 9,800원 · 6개월 54,000원 · 1년 79,000원 · 부가세 포함<br>직접 체험해 본 뒤, 저장하는 순간 결제합니다.<br><b>7일 내 무료 수정 · 100% 환불 가능</b>","act":[{"label":"에볼브 톡 체험하기 · 월 9,800원 →","href":"/talk/?lang=ko"}]},{"q":"🎬 전용 로고 + 5초 3D 모션 로고 · 10,000원","a":"<b>🎬 전용 로고 + 5초 3D 모션 로고 · 10,000원</b><br>정식 대행 10만 원 → AI 1/10 특가<br>내 브랜드 전용 로고와 5초 3D 모션 로고를 스마트스토어에서 바로 주문합니다.<br><b>부가세 포함 · 7일 내 무료 수정 · 100% 환불 가능</b>","act":[{"label":"스마트스토어에서 주문하기 · 10,000원 →","href":"/logo/"}]}]},"en":{"badge":"3 new products · Free report","fab":"Chat","title":"How can we help?","greet":"Hi! This is SHORTS EVOLVE. I'll guide you through the 3 new products and the free AI search visibility report.","foot":"Crystal Complete · Evolve Talk · 3D Motion Logo · Free report","other":"See other items","close":"Close","items":[{"q":"💎 Crystal Complete · ₩10,000","a":"<b>💎 Crystal Complete · ₩10,000</b><br>Animated video digital card + 8-link hub + install as an app on your phone's home screen<br>Make yours with your shop info first — you pay at the moment you save.<br><b>VAT included · free edits within 7 days · 100% refundable</b>","act":[{"label":"Start Crystal Complete · ₩10,000 →","href":"/crystal/?lang=en"}]},{"q":"💬 Evolve Talk · ₩9,800 / month","a":"<b>💬 Evolve Talk · ₩9,800 / month</b><br>24/7 AI sales agent in 15 languages + live walkie-talkie interpretation for the owner<br>1 month ₩9,800 · 6 months ₩54,000 · 1 year ₩79,000 · VAT included<br>Try it live first — you pay at the moment you save.<br><b>Free edits within 7 days · 100% refundable</b>","act":[{"label":"Try Evolve Talk · ₩9,800/month →","href":"/talk/?lang=en"}]},{"q":"🎬 Custom Logo + 5-Second 3D Motion Logo · ₩10,000","a":"<b>🎬 Custom Logo + 5-Second 3D Motion Logo · ₩10,000</b><br>Full agency ₩100,000 → AI special at 1/10<br>Order your custom logo and 5-second 3D motion logo right on Smart Store.<br><b>VAT included · free edits within 7 days · 100% refundable</b>","act":[{"label":"Order on Smart Store · ₩10,000 →","href":"/logo/"}]}]},"ja":{"badge":"新商品3種 · AI推薦適合度精密分析レポート","fab":"相談","title":"ご用件は何でしょうか？","greet":"こんにちは、SHORTS EVOLVEです。新商品3種とAI推薦適合度精密分析レポートをご案内します。","foot":"クリスタル完全版 · Evolve Talk · 3Dモーションロゴ · AI推薦適合度精密分析レポート","other":"他の項目を見る","close":"閉じる","items":[{"q":"💎 クリスタル完全版 · 10,000ウォン","a":"<b>💎 クリスタル完全版 · 10,000ウォン</b><br>動く動画デジタル名刺 + 8リンクハブ + スマホのホーム画面にアプリとして追加<br>お店の情報でまず自分で作ってみて、保存する瞬間にお支払いです。<br><b>税込 · 7日以内の無料修正 · 100%返金可能</b>","act":[{"label":"クリスタル完全版を始める · 10,000ウォン →","href":"/crystal/?lang=ja"}]},{"q":"💬 Evolve Talk · 月9,800ウォン","a":"<b>💬 Evolve Talk · 月9,800ウォン</b><br>24時間15言語AI営業担当 + オーナー用リアルタイム無線通訳<br>1か月 9,800ウォン · 6か月 54,000ウォン · 1年 79,000ウォン · 税込<br>まず直接体験して、保存する瞬間にお支払いです。<br><b>7日以内の無料修正 · 100%返金可能</b>","act":[{"label":"Evolve Talkを体験する · 月9,800ウォン →","href":"/talk/?lang=ja"}]},{"q":"🎬 専用ロゴ + 5秒3Dモーションロゴ · 10,000ウォン","a":"<b>🎬 専用ロゴ + 5秒3Dモーションロゴ · 10,000ウォン</b><br>通常制作10万ウォン → AI特別価格 1/10<br>自社ブランドの専用ロゴと5秒3Dモーションロゴをスマートストアですぐ注文できます。<br><b>税込 · 7日以内の無料修正 · 100%返金可能</b>","act":[{"label":"スマートストアで注文する · 10,000ウォン →","href":"/logo/"}]}]},"zh":{"badge":"3款新品 · AI 推荐适配度精密分析报告","fab":"咨询","title":"有什么可以帮您？","greet":"您好！这里是 SHORTS EVOLVE。为您介绍3款新品与AI 推荐适配度精密分析报告。","foot":"水晶名片完整版 · Evolve Talk · 3D动态标志 · AI 推荐适配度精密分析报告","other":"查看其他项目","close":"关闭","items":[{"q":"💎 水晶名片完整版 · 10,000韩元","a":"<b>💎 水晶名片完整版 · 10,000韩元</b><br>会动的视频电子名片 + 8链接中心 + 安装到手机主屏幕<br>先用店铺信息亲手做一张，保存的瞬间再付款。<br><b>含税 · 7天内免费修改 · 100%可退款</b>","act":[{"label":"开始 水晶名片完整版 · 10,000韩元 →","href":"/crystal/?lang=zh"}]},{"q":"💬 Evolve Talk · 每月9,800韩元","a":"<b>💬 Evolve Talk · 每月9,800韩元</b><br>24小时15种语言AI销售客服 + 老板实时对讲机翻译<br>1个月 9,800韩元 · 6个月 54,000韩元 · 1年 79,000韩元 · 含税<br>先亲自体验，保存的瞬间再付款。<br><b>7天内免费修改 · 100%可退款</b>","act":[{"label":"体验 Evolve Talk · 每月9,800韩元 →","href":"/talk/?lang=zh"}]},{"q":"🎬 专属标志 + 5秒3D动态标志 · 10,000韩元","a":"<b>🎬 专属标志 + 5秒3D动态标志 · 10,000韩元</b><br>正规代理10万韩元 → AI特价 1/10<br>在 Smart Store 直接订购您的专属标志与5秒3D动态标志。<br><b>含税 · 7天内免费修改 · 100%可退款</b>","act":[{"label":"在 Smart Store 订购 · 10,000韩元 →","href":"/logo/"}]}]},"es":{"badge":"3 productos nuevos · Informe gratis","fab":"Chat","title":"¿En qué podemos ayudarte?","greet":"¡Hola! Somos SHORTS EVOLVE. Te guiamos por los 3 nuevos productos y el informe gratis de visibilidad en la búsqueda con IA.","foot":"Crystal Completo · Evolve Talk · Logo animado 3D · Informe gratis","other":"Ver otros","close":"Cerrar","items":[{"q":"💎 Crystal Completo · 10.000 KRW","a":"<b>💎 Crystal Completo · 10.000 KRW</b><br>Tarjeta de visita digital con vídeo animado + hub de 8 enlaces + instalación en la pantalla de inicio<br>Créala primero con los datos de tu tienda: pagas en el momento de guardar.<br><b>IVA incluido · correcciones gratis en 7 días · reembolso del 100 %</b>","act":[{"label":"Empezar con Crystal Completo · 10.000 KRW →","href":"/crystal/?lang=es"}]},{"q":"💬 Evolve Talk · 9.800 KRW / mes","a":"<b>💬 Evolve Talk · 9.800 KRW / mes</b><br>Agente de ventas con IA 24 h en 15 idiomas + interpretación en directo tipo radio para el dueño<br>1 mes 9.800 KRW · 6 meses 54.000 KRW · 1 año 79.000 KRW · IVA incluido<br>Pruébalo primero: pagas en el momento de guardar.<br><b>Correcciones gratis en 7 días · reembolso del 100 %</b>","act":[{"label":"Probar Evolve Talk · 9.800 KRW/mes →","href":"/talk/?lang=es"}]},{"q":"🎬 Logo exclusivo + logo animado 3D de 5 segundos · 10.000 KRW","a":"<b>🎬 Logo exclusivo + logo animado 3D de 5 segundos · 10.000 KRW</b><br>Agencia formal 100.000 KRW → oferta IA a 1/10<br>Pide tu logo exclusivo y tu logo animado 3D de 5 segundos directamente en Smart Store.<br><b>IVA incluido · correcciones gratis en 7 días · reembolso del 100 %</b>","act":[{"label":"Pedir en Smart Store · 10.000 KRW →","href":"/logo/"}]}]},"fr":{"badge":"3 nouveaux produits · Rapport gratuit","fab":"Chat","title":"Comment pouvons-nous vous aider ?","greet":"Bonjour, ici SHORTS EVOLVE. Je vous présente les 3 nouveaux produits et le rapport gratuit de visibilité dans la recherche IA.","foot":"Crystal Complet · Evolve Talk · Logo animé 3D · Rapport gratuit","other":"Voir d’autres","close":"Fermer","items":[{"q":"💎 Crystal Complet · 10 000 KRW","a":"<b>💎 Crystal Complet · 10 000 KRW</b><br>Carte de visite numérique vidéo animée + hub de 8 liens + installation sur l'écran d'accueil du téléphone<br>Créez-la d'abord avec les infos de votre boutique : vous payez au moment d'enregistrer.<br><b>TVA incluse · corrections gratuites sous 7 jours · remboursement 100 %</b>","act":[{"label":"Démarrer Crystal Complet · 10 000 KRW →","href":"/crystal/?lang=fr"}]},{"q":"💬 Evolve Talk · 9 800 KRW / mois","a":"<b>💬 Evolve Talk · 9 800 KRW / mois</b><br>Agent commercial IA 24 h/24 en 15 langues + interprétation en direct façon talkie-walkie pour le patron<br>1 mois 9 800 KRW · 6 mois 54 000 KRW · 1 an 79 000 KRW · TVA incluse<br>Essayez-le d'abord : vous payez au moment d'enregistrer.<br><b>Corrections gratuites sous 7 jours · remboursement 100 %</b>","act":[{"label":"Essayer Evolve Talk · 9 800 KRW/mois →","href":"/talk/?lang=fr"}]},{"q":"🎬 Logo sur mesure + logo animé 3D de 5 secondes · 10 000 KRW","a":"<b>🎬 Logo sur mesure + logo animé 3D de 5 secondes · 10 000 KRW</b><br>Agence classique 100 000 KRW → offre IA au 1/10<br>Commandez votre logo sur mesure et votre logo animé 3D de 5 secondes directement sur Smart Store.<br><b>TVA incluse · corrections gratuites sous 7 jours · remboursement 100 %</b>","act":[{"label":"Commander sur Smart Store · 10 000 KRW →","href":"/logo/"}]}]},"hi":{"badge":"3 नए प्रोडक्ट · मुफ़्त रिपोर्ट","fab":"चैट","title":"हम कैसे मदद करें?","greet":"नमस्ते! यह SHORTS EVOLVE है। मैं आपको 3 नए प्रोडक्ट और मुफ़्त AI सर्च विज़िबिलिटी रिपोर्ट के बारे में बताऊँगा।","foot":"क्रिस्टल कम्प्लीट · Evolve Talk · 3D मोशन लोगो · मुफ़्त रिपोर्ट","other":"अन्य देखें","close":"बंद करें","items":[{"q":"💎 क्रिस्टल कम्प्लीट · ₩10,000","a":"<b>💎 क्रिस्टल कम्प्लीट · ₩10,000</b><br>चलता वीडियो डिजिटल कार्ड + 8-लिंक हब + फ़ोन की होम स्क्रीन पर ऐप की तरह इंस्टॉल<br>पहले अपनी दुकान की जानकारी से खुद बनाकर देखें — सेव करते ही भुगतान करें।<br><b>वैट शामिल · 7 दिन में मुफ़्त सुधार · 100% रिफ़ंड संभव</b>","act":[{"label":"क्रिस्टल कम्प्लीट शुरू करें · ₩10,000 →","href":"/crystal/?lang=hi"}]},{"q":"💬 Evolve Talk · ₩9,800 / माह","a":"<b>💬 Evolve Talk · ₩9,800 / माह</b><br>24 घंटे 15 भाषाओं में AI सेल्स एजेंट + मालिक के लिए रीयल-टाइम वॉकी-टॉकी अनुवाद<br>1 माह ₩9,800 · 6 माह ₩54,000 · 1 वर्ष ₩79,000 · वैट शामिल<br>पहले खुद आज़माएँ — सेव करते ही भुगतान करें।<br><b>7 दिन में मुफ़्त सुधार · 100% रिफ़ंड संभव</b>","act":[{"label":"Evolve Talk आज़माएँ · ₩9,800/माह →","href":"/talk/?lang=hi"}]},{"q":"🎬 कस्टम लोगो + 5 सेकंड 3D मोशन लोगो · ₩10,000","a":"<b>🎬 कस्टम लोगो + 5 सेकंड 3D मोशन लोगो · ₩10,000</b><br>फुल एजेंसी ₩100,000 → AI स्पेशल 1/10 दाम<br>अपना कस्टम लोगो और 5 सेकंड 3D मोशन लोगो स्मार्ट स्टोर पर सीधे ऑर्डर करें।<br><b>वैट शामिल · 7 दिन में मुफ़्त सुधार · 100% रिफ़ंड संभव</b>","act":[{"label":"स्मार्ट स्टोर पर ऑर्डर करें · ₩10,000 →","href":"/logo/"}]}]},"de":{"badge":"3 neue Produkte · Kostenloser Bericht","fab":"Chat","title":"Wie können wir helfen?","greet":"Hallo! Hier ist SHORTS EVOLVE. Ich führe Sie durch die 3 neuen Produkte und den kostenlosen KI-Sichtbarkeitsbericht.","foot":"Crystal Komplett · Evolve Talk · 3D-Bewegungslogo · Kostenloser Bericht","other":"Andere ansehen","close":"Schließen","items":[{"q":"💎 Crystal Komplett · ₩10.000","a":"<b>💎 Crystal Komplett · ₩10.000</b><br>Bewegende digitale Videovisitenkarte + 8-Link-Hub + Installation als App auf dem Homescreen<br>Erst mit Ihren Ladeninfos selbst gestalten – bezahlt wird in dem Moment, in dem Sie speichern.<br><b>inkl. MwSt. · kostenlose Korrekturen in 7 Tagen · 100 % erstattbar</b>","act":[{"label":"Crystal Komplett starten · ₩10.000 →","href":"/crystal/?lang=de"}]},{"q":"💬 Evolve Talk · ₩9.800 / Monat","a":"<b>💬 Evolve Talk · ₩9.800 / Monat</b><br>24/7 KI-Verkaufsassistent in 15 Sprachen + Echtzeit-Walkie-Talkie-Übersetzung für den Chef<br>1 Monat ₩9.800 · 6 Monate ₩54.000 · 1 Jahr ₩79.000 · inkl. MwSt.<br>Erst live testen – bezahlt wird in dem Moment, in dem Sie speichern.<br><b>Kostenlose Korrekturen in 7 Tagen · 100 % erstattbar</b>","act":[{"label":"Evolve Talk testen · ₩9.800/Monat →","href":"/talk/?lang=de"}]},{"q":"🎬 Eigenes Logo + 5-Sekunden-3D-Bewegungslogo · ₩10.000","a":"<b>🎬 Eigenes Logo + 5-Sekunden-3D-Bewegungslogo · ₩10.000</b><br>Agenturpreis ₩100.000 → KI-Angebot zum 1/10<br>Bestellen Sie Ihr eigenes Logo und Ihr 5-Sekunden-3D-Bewegungslogo direkt im Smart Store.<br><b>inkl. MwSt. · kostenlose Korrekturen in 7 Tagen · 100 % erstattbar</b>","act":[{"label":"Im Smart Store bestellen · ₩10.000 →","href":"/logo/"}]}]},"ar":{"badge":"3 منتجات جديدة · تقرير مجاني","fab":"دردشة","title":"كيف نساعدك؟","greet":"مرحبًا! هذه SHORTS EVOLVE. أعرض عليك المنتجات الجديدة الثلاثة وتقرير ظهورك في بحث الذكاء الاصطناعي مجانًا.","foot":"كريستال الكاملة · Evolve Talk · شعار متحرك 3D · تقرير مجاني","other":"عرض أخرى","close":"إغلاق","items":[{"q":"💎 كريستال الكاملة · 10,000 وون","a":"<b>💎 كريستال الكاملة · 10,000 وون</b><br>بطاقة أعمال رقمية بفيديو متحرك + مركز روابط بـ8 روابط + تثبيت كتطبيق على شاشة الهاتف<br>اصنع بطاقتك أولًا بمعلومات متجرك، والدفع يكون لحظة الحفظ.<br><b>شامل الضريبة · تعديل مجاني خلال 7 أيام · استرداد 100%</b>","act":[{"label":"ابدأ كريستال الكاملة · 10,000 وون ←","href":"/crystal/?lang=ar"}]},{"q":"💬 Evolve Talk · 9,800 وون شهريًا","a":"<b>💬 Evolve Talk · 9,800 وون شهريًا</b><br>وكيل مبيعات بالذكاء الاصطناعي 24 ساعة بـ15 لغة + ترجمة فورية لاسلكية لصاحب العمل<br>شهر 9,800 وون · 6 أشهر 54,000 وون · سنة 79,000 وون · شامل الضريبة<br>جرّبه أولًا، والدفع يكون لحظة الحفظ.<br><b>تعديل مجاني خلال 7 أيام · استرداد 100%</b>","act":[{"label":"جرّب Evolve Talk · 9,800 وون شهريًا ←","href":"/talk/?lang=ar"}]},{"q":"🎬 شعار خاص + شعار متحرك ثلاثي الأبعاد لخمس ثوانٍ · 10,000 وون","a":"<b>🎬 شعار خاص + شعار متحرك ثلاثي الأبعاد لخمس ثوانٍ · 10,000 وون</b><br>وكالة كاملة 100,000 وون → عرض الذكاء الاصطناعي بعُشر السعر<br>اطلب شعارك الخاص وشعارك المتحرك ثلاثي الأبعاد لخمس ثوانٍ مباشرة من المتجر الذكي.<br><b>شامل الضريبة · تعديل مجاني خلال 7 أيام · استرداد 100%</b>","act":[{"label":"اطلب من المتجر الذكي · 10,000 وون ←","href":"/logo/"}]}]},"pt":{"badge":"3 produtos novos · Relatório grátis","fab":"Chat","title":"Como podemos ajudar?","greet":"Olá! Aqui é a SHORTS EVOLVE. Vou te guiar pelos 3 produtos novos e pelo relatório grátis de visibilidade na busca com IA.","foot":"Crystal Completo · Evolve Talk · Logotipo animado 3D · Relatório grátis","other":"Ver outros","close":"Fechar","items":[{"q":"💎 Crystal Completo · ₩10.000","a":"<b>💎 Crystal Completo · ₩10.000</b><br>Cartão de visita digital com vídeo animado + hub de 8 links + instalação como app na tela inicial<br>Crie primeiro com os dados da sua loja: o pagamento acontece no momento de salvar.<br><b>IVA incluído · correções grátis em 7 dias · reembolso de 100%</b>","act":[{"label":"Começar com Crystal Completo · ₩10.000 →","href":"/crystal/?lang=pt"}]},{"q":"💬 Evolve Talk · ₩9.800 / mês","a":"<b>💬 Evolve Talk · ₩9.800 / mês</b><br>Agente de vendas com IA 24h em 15 idiomas + interpretação ao vivo tipo rádio para o dono<br>1 mês ₩9.800 · 6 meses ₩54.000 · 1 ano ₩79.000 · IVA incluído<br>Teste primeiro: o pagamento acontece no momento de salvar.<br><b>Correções grátis em 7 dias · reembolso de 100%</b>","act":[{"label":"Testar Evolve Talk · ₩9.800/mês →","href":"/talk/?lang=pt"}]},{"q":"🎬 Logotipo exclusivo + logotipo animado 3D de 5 segundos · ₩10.000","a":"<b>🎬 Logotipo exclusivo + logotipo animado 3D de 5 segundos · ₩10.000</b><br>Agência tradicional ₩100.000 → oferta IA por 1/10<br>Peça seu logotipo exclusivo e o logotipo animado 3D de 5 segundos direto na Smart Store.<br><b>IVA incluído · correções grátis em 7 dias · reembolso de 100%</b>","act":[{"label":"Pedir na Smart Store · ₩10.000 →","href":"/logo/"}]}]},"it":{"badge":"3 nuovi prodotti · Report gratuito","fab":"Chat","title":"Come possiamo aiutarti?","greet":"Ciao! Sono SHORTS EVOLVE. Ti guido tra i 3 nuovi prodotti e il report gratuito di visibilità nella ricerca AI.","foot":"Crystal Completo · Evolve Talk · Logo animato 3D · Report gratuito","other":"Vedi altri","close":"Chiudi","items":[{"q":"💎 Crystal Completo · ₩10.000","a":"<b>💎 Crystal Completo · ₩10.000</b><br>Biglietto da visita digitale con video animato + hub di 8 link + installazione come app sulla schermata iniziale<br>Creane prima uno con i dati del tuo negozio: paghi nel momento in cui salvi.<br><b>IVA inclusa · modifiche gratuite entro 7 giorni · rimborso del 100%</b>","act":[{"label":"Inizia con Crystal Completo · ₩10.000 →","href":"/crystal/?lang=it"}]},{"q":"💬 Evolve Talk · ₩9.800 / mese","a":"<b>💬 Evolve Talk · ₩9.800 / mese</b><br>Agente vendite IA 24 ore su 24 in 15 lingue + interpretazione live tipo walkie-talkie per il titolare<br>1 mese ₩9.800 · 6 mesi ₩54.000 · 1 anno ₩79.000 · IVA inclusa<br>Provalo prima: paghi nel momento in cui salvi.<br><b>Modifiche gratuite entro 7 giorni · rimborso del 100%</b>","act":[{"label":"Prova Evolve Talk · ₩9.800/mese →","href":"/talk/?lang=it"}]},{"q":"🎬 Logo dedicato + logo animato 3D di 5 secondi · ₩10.000","a":"<b>🎬 Logo dedicato + logo animato 3D di 5 secondi · ₩10.000</b><br>Agenzia tradizionale ₩100.000 → offerta IA a 1/10<br>Ordina il tuo logo dedicato e il logo animato 3D di 5 secondi direttamente su Smart Store.<br><b>IVA inclusa · modifiche gratuite entro 7 giorni · rimborso del 100%</b>","act":[{"label":"Ordina su Smart Store · ₩10.000 →","href":"/logo/"}]}]},"th":{"badge":"สินค้าใหม่ 3 รายการ · รายงานฟรี","fab":"แชต","title":"ให้เราช่วยอะไรดี?","greet":"สวัสดี! นี่คือ SHORTS EVOLVE แนะนำสินค้าใหม่ 3 รายการ และรายงานการมองเห็นบนการค้นหา AI ฟรี","foot":"คริสตัลฉบับสมบูรณ์ · Evolve Talk · โลโก้เคลื่อนไหว 3D · รายงานฟรี","other":"ดูรายการอื่น","close":"ปิด","items":[{"q":"💎 คริสตัลฉบับสมบูรณ์ · ₩10,000","a":"<b>💎 คริสตัลฉบับสมบูรณ์ · ₩10,000</b><br>นามบัตรดิจิทัลวิดีโอเคลื่อนไหว + ลิงก์ฮับ 8 ลิงก์ + ติดตั้งเป็นแอปบนหน้าจอโทรศัพท์<br>ลองสร้างด้วยข้อมูลร้านก่อน แล้วชำระเงินในจังหวะที่บันทึก<br><b>รวม VAT · แก้ไขฟรีภายใน 7 วัน · คืนเงิน 100%</b>","act":[{"label":"เริ่ม คริสตัลฉบับสมบูรณ์ · ₩10,000 →","href":"/crystal/?lang=th"}]},{"q":"💬 Evolve Talk · ₩9,800 / เดือน","a":"<b>💬 Evolve Talk · ₩9,800 / เดือน</b><br>พนักงานขาย AI 24 ชั่วโมง 15 ภาษา + วอล์กกี้โทกี้แปลสดสำหรับเจ้าของ<br>1 เดือน ₩9,800 · 6 เดือน ₩54,000 · 1 ปี ₩79,000 · รวม VAT<br>ลองใช้งานจริงก่อน แล้วชำระเงินในจังหวะที่บันทึก<br><b>แก้ไขฟรีภายใน 7 วัน · คืนเงิน 100%</b>","act":[{"label":"ลอง Evolve Talk · ₩9,800/เดือน →","href":"/talk/?lang=th"}]},{"q":"🎬 โลโก้เฉพาะ + โลโก้เคลื่อนไหว 3D 5 วินาที · ₩10,000","a":"<b>🎬 โลโก้เฉพาะ + โลโก้เคลื่อนไหว 3D 5 วินาที · ₩10,000</b><br>เอเจนซี่เต็มรูปแบบ ₩100,000 → ราคาพิเศษ AI 1/10<br>สั่งโลโก้เฉพาะและโลโก้เคลื่อนไหว 3D 5 วินาทีได้ที่สมาร์ทสโตร์เลย<br><b>รวม VAT · แก้ไขฟรีภายใน 7 วัน · คืนเงิน 100%</b>","act":[{"label":"สั่งซื้อที่สมาร์ทสโตร์ · ₩10,000 →","href":"/logo/"}]}]},"id":{"badge":"3 produk baru · Laporan gratis","fab":"Chat","title":"Ada yang bisa kami bantu?","greet":"Halo! Ini SHORTS EVOLVE. Saya pandu Anda lewat 3 produk baru dan laporan visibilitas pencarian AI gratis.","foot":"Crystal Lengkap · Evolve Talk · Logo animasi 3D · Laporan gratis","other":"Lihat lainnya","close":"Tutup","items":[{"q":"💎 Crystal Lengkap · ₩10.000","a":"<b>💎 Crystal Lengkap · ₩10.000</b><br>Kartu nama digital video bergerak + hub 8 tautan + pasang sebagai aplikasi di layar beranda<br>Buat dulu dengan data toko Anda — pembayaran terjadi saat Anda menyimpan.<br><b>termasuk PPN · revisi gratis dalam 7 hari · uang kembali 100%</b>","act":[{"label":"Mulai Crystal Lengkap · ₩10.000 →","href":"/crystal/?lang=id"}]},{"q":"💬 Evolve Talk · ₩9.800 / bulan","a":"<b>💬 Evolve Talk · ₩9.800 / bulan</b><br>Agen penjualan AI 24 jam dalam 15 bahasa + penerjemah walkie-talkie langsung untuk pemilik<br>1 bulan ₩9.800 · 6 bulan ₩54.000 · 1 tahun ₩79.000 · termasuk PPN<br>Coba dulu langsung — pembayaran terjadi saat Anda menyimpan.<br><b>Revisi gratis dalam 7 hari · uang kembali 100%</b>","act":[{"label":"Coba Evolve Talk · ₩9.800/bulan →","href":"/talk/?lang=id"}]},{"q":"🎬 Logo khusus + logo animasi 3D 5 detik · ₩10.000","a":"<b>🎬 Logo khusus + logo animasi 3D 5 detik · ₩10.000</b><br>Agensi penuh ₩100.000 → harga spesial AI 1/10<br>Pesan logo khusus dan logo animasi 3D 5 detik langsung di Smart Store.<br><b>termasuk PPN · revisi gratis dalam 7 hari · uang kembali 100%</b>","act":[{"label":"Pesan di Smart Store · ₩10.000 →","href":"/logo/"}]}]},"vi":{"badge":"3 sản phẩm mới · Báo cáo miễn phí","fab":"Chat","title":"Chúng tôi giúp gì được?","greet":"Xin chào! Đây là SHORTS EVOLVE. Tôi xin giới thiệu 3 sản phẩm mới và báo cáo hiển thị tìm kiếm AI miễn phí.","foot":"Crystal Trọn Gói · Evolve Talk · Logo chuyển động 3D · Báo cáo miễn phí","other":"Xem mục khác","close":"Đóng","items":[{"q":"💎 Crystal Trọn Gói · ₩10,000","a":"<b>💎 Crystal Trọn Gói · ₩10,000</b><br>Danh thiếp điện tử video chuyển động + trung tâm 8 liên kết + cài làm ứng dụng trên màn hình điện thoại<br>Tự làm thử với thông tin cửa hàng trước — thanh toán ngay khi lưu.<br><b>đã gồm VAT · sửa miễn phí trong 7 ngày · hoàn tiền 100%</b>","act":[{"label":"Bắt đầu Crystal Trọn Gói · ₩10,000 →","href":"/crystal/?lang=vi"}]},{"q":"💬 Evolve Talk · ₩9,800 / tháng","a":"<b>💬 Evolve Talk · ₩9,800 / tháng</b><br>Nhân viên bán hàng AI 24/7 bằng 15 ngôn ngữ + phiên dịch bộ đàm trực tiếp cho chủ<br>1 tháng ₩9,800 · 6 tháng ₩54,000 · 1 năm ₩79,000 · đã gồm VAT<br>Trải nghiệm trực tiếp trước — thanh toán ngay khi lưu.<br><b>Sửa miễn phí trong 7 ngày · hoàn tiền 100%</b>","act":[{"label":"Trải nghiệm Evolve Talk · ₩9,800/tháng →","href":"/talk/?lang=vi"}]},{"q":"🎬 Logo riêng + logo chuyển động 3D 5 giây · ₩10,000","a":"<b>🎬 Logo riêng + logo chuyển động 3D 5 giây · ₩10,000</b><br>Agency chính thức ₩100,000 → giá đặc biệt AI bằng 1/10<br>Đặt logo riêng và logo chuyển động 3D 5 giây ngay trên Smart Store.<br><b>đã gồm VAT · sửa miễn phí trong 7 ngày · hoàn tiền 100%</b>","act":[{"label":"Đặt trên Smart Store · ₩10,000 →","href":"/logo/"}]}]},"nl":{"badge":"3 nieuwe producten · Gratis rapport","fab":"Chat","title":"Waarmee kunnen we helpen?","greet":"Hallo! Dit is SHORTS EVOLVE. Ik help je door de 3 nieuwe producten en het gratis AI-zoekzichtbaarheidsrapport.","foot":"Crystal Compleet · Evolve Talk · 3D-bewegend logo · Gratis rapport","other":"Andere bekijken","close":"Sluiten","items":[{"q":"💎 Crystal Compleet · ₩10.000","a":"<b>💎 Crystal Compleet · ₩10.000</b><br>Bewegende digitale videokaart + 8-links hub + installatie als app op je beginscherm<br>Maak hem eerst zelf met je winkelgegevens — je betaalt op het moment dat je opslaat.<br><b>incl. btw · gratis aanpassingen binnen 7 dagen · 100% terugbetaalbaar</b>","act":[{"label":"Start Crystal Compleet · ₩10.000 →","href":"/crystal/?lang=nl"}]},{"q":"💬 Evolve Talk · ₩9.800 / maand","a":"<b>💬 Evolve Talk · ₩9.800 / maand</b><br>24/7 AI-verkoopmedewerker in 15 talen + live walkietalkie-vertaling voor de eigenaar<br>1 maand ₩9.800 · 6 maanden ₩54.000 · 1 jaar ₩79.000 · incl. btw<br>Probeer het eerst live — je betaalt op het moment dat je opslaat.<br><b>Gratis aanpassingen binnen 7 dagen · 100% terugbetaalbaar</b>","act":[{"label":"Probeer Evolve Talk · ₩9.800/maand →","href":"/talk/?lang=nl"}]},{"q":"🎬 Eigen logo + 5 seconden 3D-bewegend logo · ₩10.000","a":"<b>🎬 Eigen logo + 5 seconden 3D-bewegend logo · ₩10.000</b><br>Volledig bureau ₩100.000 → AI-aanbieding voor 1/10<br>Bestel je eigen logo en je 5 seconden 3D-bewegende logo direct in de Smart Store.<br><b>incl. btw · gratis aanpassingen binnen 7 dagen · 100% terugbetaalbaar</b>","act":[{"label":"Bestel in de Smart Store · ₩10.000 →","href":"/logo/"}]}]}};
  var PACKS = {};
  (function () {
    for (var fi = 0; fi < SUPPORTED_LANGS.length; fi++) {
      var fl = SUPPORTED_LANGS[fi];
      var fp = FUNNEL_PACKS[fl] || FUNNEL_PACKS.en;
      PACKS[fl] = { general: fp, home: fp, cube: fp, card: fp, starter: fp, free: fp, hospital: fp, builder: fp, deals: fp, partner: fp, fence: fp };
    }
    PACKS.ko = PACKS.ko || FUNNEL_PACKS.ko;
  })();

  /* ── 빠른 질문 시나리오 트리 15개국어 데이터 (2026-12-28 · 신상 3종 + 무료 리포트 전용) ── */
  var SE_TREE = {"ko":{"ui":{"online":"온라인 · 보통 몇 초 안에 답변","back":"⬅️ 이전","home":"🏠 처음으로","reco":"질문을 바로 찾지 못했어요. 혹시 아래 중 하나를 찾으셨나요?","typing":"답변을 준비하고 있어요","step":"{n}/{total} 단계","hint":"아래에서 원하시는 항목을 골라 주세요.","ph":"궁금한 점을 편하게 물어보세요","send":"보내기","crumbHome":"처음","after":"처음으로 돌아왔습니다. 아래에서 다시 골라 주세요."},"c1":{"t":"💎 신상 3종","i":"신상 3종 중 궁금한 상품을 골라 주세요. 직접 체험해 보고 저장하는 순간 결제합니다.","k":"신상 3종 크리스탈 완전체 에볼브 톡 3D 모션 로고 crystal evolve talk"},"c2":{"t":"🔍 무료 리포트","b":"<b>🔍 AI 추천 적합도 정밀 분석 리포트 · 0원</b><br>챗GPT·제미나이·퍼플렉시티에 내 회사를 물어보면 추천이 뜰까요?<br>1분 만에 5축 리포트로 빈틈을 찾아 드립니다. 무료입니다.","c":"무료 리포트 받아 보기 →","k":"무료 리포트 AI 검색 노출 진단 챗GPT 제미나이 퍼플렉시티 check","x":"/check/"},"c3":{"t":"💳 결제·환불","b":"<b>💳 결제·환불 안내</b><br>· 먼저 직접 만들어 보고 체험한 뒤, 저장하는 순간 결제합니다.<br>· 결제 후 7일 안에 마음에 들지 않으면 100% 환불 가능해 드립니다.<br>· 7일 안의 수정은 무료이며, 모든 가격은 부가세 포함입니다.","c":"크리스탈 완전체 시작하기 →","k":"결제 환불 무료 수정 부가세 7일","x":"/crystal/"},"c4":{"t":"📩 문의·도움","b":"<b>📩 문의·도움</b><br>궁금한 점은 이메일로 편하게 남겨 주세요. 담당자가 확인 후 바로 답변드립니다.<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"문의 도움 이메일 연락","x":"mailto:shortsevolve.ai@gmail.com"}},"en":{"ui":{"online":"Online · replies in seconds","back":"⬅️ Back","home":"🏠 Start over","reco":"I couldn't find that right away. Did you mean one of these?","typing":"Preparing the answer","step":"Step {n} of {total}","hint":"Pick what you need below.","ph":"Ask anything — type your question","send":"Send","crumbHome":"Home","after":"You're back at the start. Pick again below."},"c1":{"t":"💎 3 new products","i":"Pick the product you are curious about. Try it first — you pay at the moment you save.","k":"new products Crystal Complete Evolve Talk 3D Motion Logo crystal evolve talk"},"c2":{"t":"🔍 Free report","b":"<b>🔍 Free AI search visibility report · ₩0</b><br>If you ask ChatGPT, Gemini or Perplexity about your company, will it be recommended?<br>Find the gaps with a 5-axis report in one minute. It is free.","c":"Get the free report →","k":"free report AI search visibility ChatGPT Gemini Perplexity check","x":"/check/?lang=en"},"c3":{"t":"💳 Payment & refund","b":"<b>💳 Payment & refund</b><br>· Make and try it first — you pay at the moment you save.<br>· Not happy? 100% refund within 7 days after payment.<br>· Free edits within 7 days · VAT included in every price.","c":"Start Crystal Complete →","k":"payment refund free edits VAT 7 days","x":"/crystal/?lang=en"},"c4":{"t":"📩 Help","b":"<b>📩 Help</b><br>Leave your question by email and our team will reply shortly.<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"help question email contact","x":"mailto:shortsevolve.ai@gmail.com"}},"ja":{"ui":{"online":"オンライン · 数秒以内に返信","back":"⬅️ 戻る","home":"🏠 最初から","reco":"すぐには見つかりませんでした。もしかしてこちらのどれかでしょうか？","typing":"回答を準備しています","step":"{n}/{total} ステップ","hint":"下からお選びください。","ph":"ご質問を気軽にどうぞ","send":"送信","crumbHome":"最初","after":"最初に戻りました。下からもう一度お選びください。"},"c1":{"t":"💎 新商品3種","i":"新商品3種の中から気になる商品を選んでください。直接体験して、保存する瞬間にお支払いです。","k":"新商品3種 クリスタル完全版 Evolve Talk 3Dモーションロゴ crystal evolve talk"},"c2":{"t":"🔍 AI推薦適合度精密分析レポート","b":"<b>🔍 AI推薦適合度精密分析レポート · 0ウォン</b><br>ChatGPT・Gemini・Perplexityに自社について尋ねたら、おすすめに表示されるでしょうか？<br>1分で5軸レポートから弱点を見つけます。無料です。","c":"AI推薦適合度精密分析レポートを受け取る →","k":"AI推薦適合度精密分析レポート AI検索露出 診断 ChatGPT Gemini Perplexity check","x":"/check/?lang=ja"},"c3":{"t":"💳 お支払い·返金","b":"<b>💳 お支払い・返金のご案内</b><br>· まず自分で作って体験し、保存する瞬間にお支払いです。<br>· お支払い後7日以内にご満足いただけなければ100%返金します。<br>· 7日以内の修正は無料、すべての価格は税込です。","c":"クリスタル完全版を始める →","k":"支払い 返金 無料修正 税込 7日","x":"/crystal/?lang=ja"},"c4":{"t":"📩 お問い合わせ","b":"<b>📩 お問い合わせ・サポート</b><br>ご不明な点はメールでお気軽にどうぞ。担当者が確認後すぐにご返信します。<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"問い合わせ サポート メール 連絡","x":"mailto:shortsevolve.ai@gmail.com"}},"zh":{"ui":{"online":"在线 · 几秒内回复","back":"⬅️ 返回","home":"🏠 回到首页","reco":"没找到相关答案。您要找的是下面哪一项？","typing":"正在准备回答","step":"第 {n}/{total} 步","hint":"请在下方选择。","ph":"有问题请随时问我","send":"发送","crumbHome":"首页","after":"已回到首页。请在下方重新选择。"},"c1":{"t":"💎 3款新品","i":"请选择您想了解的新品。先亲自体验，保存的瞬间再付款。","k":"3款新品 水晶名片完整版 Evolve Talk 3D动态标志 crystal evolve talk"},"c2":{"t":"🔍 AI 推荐适配度精密分析报告","b":"<b>🔍 AI 推荐适配度精密分析报告 · 0韩元</b><br>在 ChatGPT、Gemini、Perplexity 上询问我的公司，会被推荐吗？<br>1分钟免费查看5 轴报告，找出缺口。","c":"领取AI 推荐适配度精密分析报告 →","k":"AI 推荐适配度精密分析报告 AI搜索曝光 诊断 ChatGPT Gemini Perplexity check","x":"/check/?lang=zh"},"c3":{"t":"💳 付款·退款","b":"<b>💳 付款与退款说明</b><br>· 先亲手制作体验，保存的瞬间再付款。<br>· 付款后7天内不满意可100%退款。<br>· 7天内修改免费，所有价格均含税。","c":"开始 水晶名片完整版 →","k":"付款 退款 免费修改 含税 7天","x":"/crystal/?lang=zh"},"c4":{"t":"📩 咨询·帮助","b":"<b>📩 咨询·帮助</b><br>有疑问请用邮件留言，我们会尽快回复。<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"咨询 帮助 邮件 联系","x":"mailto:shortsevolve.ai@gmail.com"}},"es":{"ui":{"online":"En línea · responde en segundos","back":"⬅️ Atrás","home":"🏠 Volver al inicio","reco":"No lo encontré al instante. ¿Buscabas alguna de estas opciones?","typing":"Preparando la respuesta","step":"Paso {n} de {total}","hint":"Elige lo que necesitas abajo.","ph":"Pregunta lo que quieras","send":"Enviar","crumbHome":"Inicio","after":"Has vuelto al inicio. Elige de nuevo abajo."},"c1":{"t":"💎 3 productos nuevos","i":"Elige el producto que te interesa. Pruébalo primero: pagas en el momento de guardar.","k":"productos nuevos Crystal Completo Evolve Talk logo animado 3D crystal evolve talk"},"c2":{"t":"🔍 Informe gratis","b":"<b>🔍 Informe gratis de visibilidad en la búsqueda con IA · 0 KRW</b><br>Si preguntas a ChatGPT, Gemini o Perplexity por tu empresa, ¿aparecerá recomendada?<br>Descubre los huecos con un informe de 5 ejes en 1 minuto. Es gratis.","c":"Recibir el informe gratis →","k":"informe gratis visibilidad búsqueda IA ChatGPT Gemini Perplexity check","x":"/check/?lang=es"},"c3":{"t":"💳 Pago y reembolso","b":"<b>💳 Pago y reembolso</b><br>· Créalo y pruébalo primero: pagas en el momento de guardar.<br>· ¿No te convence? Reembolso del 100 % en 7 días tras el pago.<br>· Correcciones gratis en 7 días · IVA incluido en todos los precios.","c":"Empezar con Crystal Completo →","k":"pago reembolso correcciones gratis IVA 7 días","x":"/crystal/?lang=es"},"c4":{"t":"📩 Ayuda","b":"<b>📩 Consultas y ayuda</b><br>Escríbenos por email y te responderemos enseguida.<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"consulta ayuda email contacto","x":"mailto:shortsevolve.ai@gmail.com"}},"fr":{"ui":{"online":"En ligne · réponse en quelques secondes","back":"⬅️ Retour","home":"🏠 Revenir au début","reco":"Je n'ai pas trouvé tout de suite. Cherchiez-vous l'une de ces options ?","typing":"Je prépare la réponse","step":"Étape {n} sur {total}","hint":"Choisissez ci-dessous.","ph":"Posez votre question librement","send":"Envoyer","crumbHome":"Début","after":"Vous êtes revenu au début. Choisissez à nouveau ci-dessous."},"c1":{"t":"💎 3 nouveaux produits","i":"Choisissez le produit qui vous intéresse. Essayez-le d'abord : vous payez au moment d'enregistrer.","k":"nouveaux produits Crystal Complet Evolve Talk logo animé 3D crystal evolve talk"},"c2":{"t":"🔍 Rapport gratuit","b":"<b>🔍 Rapport gratuit de visibilité dans la recherche IA · 0 KRW</b><br>Si vous demandez à ChatGPT, Gemini ou Perplexity des informations sur votre entreprise, sera-t-elle recommandée ?<br>Repérez les failles avec un rapport en 5 axes en 1 minute. C'est gratuit.","c":"Recevoir le rapport gratuit →","k":"rapport gratuit visibilité recherche IA ChatGPT Gemini Perplexity check","x":"/check/?lang=fr"},"c3":{"t":"💳 Paiement et remboursement","b":"<b>💳 Paiement et remboursement</b><br>· Créez et essayez d'abord : vous payez au moment d'enregistrer.<br>· Pas convaincu ? Remboursement 100 % sous 7 jours après paiement.<br>· Corrections gratuites sous 7 jours · TVA incluse dans tous les prix.","c":"Démarrer Crystal Complet →","k":"paiement remboursement corrections gratuites TVA 7 jours","x":"/crystal/?lang=fr"},"c4":{"t":"📩 Aide","b":"<b>📩 Questions et aide</b><br>Écrivez-nous par email, notre équipe vous répond rapidement.<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"question aide email contact","x":"mailto:shortsevolve.ai@gmail.com"}},"hi":{"ui":{"online":"ऑनलाइन · कुछ सेकंड में जवाब","back":"⬅️ पीछे","home":"🏠 शुरुआत पर","reco":"मुझे तुरंत नहीं मिला। क्या आप इनमें से कोई एक ढूंढ रहे थे?","typing":"जवाब तैयार हो रहा है","step":"चरण {n}/{total}","hint":"नीचे से अपनी ज़रूरत चुनें।","ph":"जो चाहें खुलकर पूछिए","send":"भेजें","crumbHome":"शुरुआत","after":"आप शुरुआत पर वापस आ गए हैं। नीचे फिर से चुनें।"},"c1":{"t":"💎 3 नए प्रोडक्ट","i":"जो प्रोडक्ट जानना चाहें उसे चुनें। पहले खुद आज़माएँ — सेव करते ही भुगतान करें।","k":"नए प्रोडक्ट क्रिस्टल कम्प्लीट Evolve Talk 3D मोशन लोगो crystal evolve talk"},"c2":{"t":"🔍 मुफ़्त रिपोर्ट","b":"<b>🔍 मुफ़्त AI सर्च विज़िबिलिटी रिपोर्ट · ₩0</b><br>ChatGPT, Gemini या Perplexity से अपनी कंपनी के बारे में पूछेंगे तो क्या वह सुझाव में आएगी?<br>1 मिनट में 5-एक्सिस रिपोर्ट से कमियाँ पता करें। यह मुफ़्त है।","c":"मुफ़्त रिपोर्ट लें →","k":"मुफ़्त रिपोर्ट AI सर्च विज़िबिलिटी ChatGPT Gemini Perplexity check","x":"/check/?lang=hi"},"c3":{"t":"💳 भुगतान·रिफ़ंड","b":"<b>💳 भुगतान और रिफ़ंड</b><br>· पहले खुद बनाकर आज़माएँ — सेव करते ही भुगतान करें।<br>· भुगतान के 7 दिन में पसंद न आए तो 100% रिफ़ंड।<br>· 7 दिन में सुधार मुफ़्त · सभी कीमतों में वैट शामिल।","c":"क्रिस्टल कम्प्लीट शुरू करें →","k":"भुगतान रिफ़ंड मुफ़्त सुधार वैट 7 दिन","x":"/crystal/?lang=hi"},"c4":{"t":"📩 मदद","b":"<b>📩 पूछताछ और मदद</b><br>कोई सवाल हो तो ईमेल करें, हमारी टीम जल्द जवाब देगी।<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"पूछताछ मदद ईमेल संपर्क","x":"mailto:shortsevolve.ai@gmail.com"}},"de":{"ui":{"online":"Online · Antwort in Sekunden","back":"⬅️ Zurück","home":"🏠 Von vorn","reco":"Das habe ich nicht sofort gefunden. Meinten Sie eines davon?","typing":"Antwort wird vorbereitet","step":"Schritt {n} von {total}","hint":"Bitte unten auswählen.","ph":"Fragen Sie einfach drauflos","send":"Senden","crumbHome":"Start","after":"Sie sind wieder am Anfang. Bitte unten neu wählen."},"c1":{"t":"💎 3 neue Produkte","i":"Wählen Sie das Produkt, das Sie interessiert. Erst testen – bezahlt wird in dem Moment, in dem Sie speichern.","k":"neue Produkte Crystal Komplett Evolve Talk 3D-Bewegungslogo crystal evolve talk"},"c2":{"t":"🔍 Kostenloser Bericht","b":"<b>🔍 Kostenloser KI-Sichtbarkeitsbericht · ₩0</b><br>Wenn Sie ChatGPT, Gemini oder Perplexity nach Ihrem Unternehmen fragen — wird es empfohlen?<br>Finden Sie die Lücken in 1 Minute mit einem 5-Achsen-Bericht. Kostenlos.","c":"Kostenlosen Bericht holen →","k":"kostenloser Bericht KI Sichtbarkeit ChatGPT Gemini Perplexity check","x":"/check/?lang=de"},"c3":{"t":"💳 Zahlung & Erstattung","b":"<b>💳 Zahlung & Erstattung</b><br>· Erst selbst gestalten und testen – bezahlt wird in dem Moment, in dem Sie speichern.<br>· Nicht zufrieden? 100 % Erstattung innerhalb von 7 Tagen nach Zahlung.<br>· Korrekturen in 7 Tagen kostenlos · alle Preise inkl. MwSt.","c":"Crystal Komplett starten →","k":"Zahlung Erstattung kostenlose Korrekturen MwSt 7 Tage","x":"/crystal/?lang=de"},"c4":{"t":"📩 Hilfe","b":"<b>📩 Fragen & Hilfe</b><br>Schreiben Sie uns gern per E-Mail, unser Team antwortet schnell.<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"Frage Hilfe E-Mail Kontakt","x":"mailto:shortsevolve.ai@gmail.com"}},"ar":{"ui":{"online":"متصل الآن · يرد خلال ثوانٍ","back":"⬅️ السابق","home":"🏠 البدء من جديد","reco":"لم أجد ذلك فورًا. هل تقصد أحد هذه الخيارات؟","typing":"جارٍ تجهيز الإجابة","step":"الخطوة {n} من {total}","hint":"اختر ما تريد أدناه.","ph":"اسأل عن أي شيء براحتك","send":"إرسال","crumbHome":"البداية","after":"عدت إلى البداية. اختر مرة أخرى من الأسفل."},"c1":{"t":"💎 3 منتجات جديدة","i":"اختر المنتج الذي يهمك. جرّبه أولًا، والدفع يكون لحظة الحفظ.","k":"منتجات جديدة كريستال الكاملة Evolve Talk شعار متحرك 3D crystal evolve talk"},"c2":{"t":"🔍 تقرير مجاني","b":"<b>🔍 تقرير ظهورك في بحث الذكاء الاصطناعي مجانًا · 0 وون</b><br>إذا سألت ChatGPT أو Gemini أو Perplexity عن شركتك، فهل ستظهر في التوصيات؟<br>اكتشف الثغرات بتقرير من 5 محاور خلال دقيقة. مجانًا.","c":"احصل على التقرير المجاني ←","k":"تقرير مجاني ظهور بحث الذكاء الاصطناعي ChatGPT Gemini Perplexity check","x":"/check/?lang=ar"},"c3":{"t":"💳 الدفع والاسترداد","b":"<b>💳 الدفع والاسترداد</b><br>· اصنع وجرّب أولًا، والدفع يكون لحظة الحفظ.<br>· إن لم يعجبك، استرداد 100% خلال 7 أيام بعد الدفع.<br>· التعديل مجاني خلال 7 أيام · جميع الأسعار شاملة الضريبة.","c":"ابدأ كريستال الكاملة ←","k":"الدفع الاسترداد تعديل مجاني الضريبة 7 أيام","x":"/crystal/?lang=ar"},"c4":{"t":"📩 استفسار ومساعدة","b":"<b>📩 استفسار ومساعدة</b><br>راسلنا بالبريد وسيرد عليك فريقنا سريعًا.<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"استفسار مساعدة بريد تواصل","x":"mailto:shortsevolve.ai@gmail.com"}},"pt":{"ui":{"online":"Online · responde em segundos","back":"⬅️ Voltar","home":"🏠 Do início","reco":"Não encontrei isso na hora. Você procurava uma destas opções?","typing":"Preparando a resposta","step":"Passo {n} de {total}","hint":"Escolha abaixo.","ph":"Pergunte o que quiser","send":"Enviar","crumbHome":"Início","after":"Você voltou ao início. Escolha de novo abaixo."},"c1":{"t":"💎 3 produtos novos","i":"Escolha o produto que quiser. Teste primeiro: o pagamento acontece no momento de salvar.","k":"produtos novos Crystal Completo Evolve Talk logotipo animado 3D crystal evolve talk"},"c2":{"t":"🔍 Relatório grátis","b":"<b>🔍 Relatório grátis de visibilidade na busca com IA · ₩0</b><br>Se você perguntar ao ChatGPT, Gemini ou Perplexity sobre sua empresa, ela será recomendada?<br>Descubra as lacunas com um relatório de 5 eixos em 1 minuto. É grátis.","c":"Receber o relatório grátis →","k":"relatório grátis visibilidade busca IA ChatGPT Gemini Perplexity check","x":"/check/?lang=pt"},"c3":{"t":"💳 Pagamento e reembolso","b":"<b>💳 Pagamento e reembolso</b><br>· Crie e teste primeiro: o pagamento acontece no momento de salvar.<br>· Não gostou? Reembolso de 100% em até 7 dias após o pagamento.<br>· Correções grátis em 7 dias · IVA incluído em todos os preços.","c":"Começar com Crystal Completo →","k":"pagamento reembolso correções grátis IVA 7 dias","x":"/crystal/?lang=pt"},"c4":{"t":"📩 Ajuda","b":"<b>📩 Dúvidas e ajuda</b><br>Envie sua dúvida por e-mail que respondemos rapidinho.<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"dúvida ajuda email contato","x":"mailto:shortsevolve.ai@gmail.com"}},"it":{"ui":{"online":"Online · risponde in pochi secondi","back":"⬅️ Indietro","home":"🏠 Da capo","reco":"Non l'ho trovato subito. Cercavi una di queste voci?","typing":"Sto preparando la risposta","step":"Passo {n} di {total}","hint":"Scegli qui sotto.","ph":"Chiedi pure quello che vuoi","send":"Invia","crumbHome":"Inizio","after":"Sei tornato all'inizio. Scegli di nuovo qui sotto."},"c1":{"t":"💎 3 nuovi prodotti","i":"Scegli il prodotto che ti interessa. Provalo prima: paghi nel momento in cui salvi.","k":"nuovi prodotti Crystal Completo Evolve Talk logo animato 3D crystal evolve talk"},"c2":{"t":"🔍 Report gratuito","b":"<b>🔍 Report gratuito di visibilità nella ricerca AI · ₩0</b><br>Se chiedi a ChatGPT, Gemini o Perplexity della tua azienda, verrà consigliata?<br>Scopri i punti deboli con un report a 5 assi in 1 minuto. È gratuito.","c":"Ricevi il report gratuito →","k":"report gratuito visibilità ricerca AI ChatGPT Gemini Perplexity check","x":"/check/?lang=it"},"c3":{"t":"💳 Pagamento e rimborso","b":"<b>💳 Pagamento e rimborso</b><br>· Crea e prova prima: paghi nel momento in cui salvi.<br>· Non ti piace? Rimborso del 100% entro 7 giorni dal pagamento.<br>· Modifiche gratuite entro 7 giorni · IVA inclusa in tutti i prezzi.","c":"Inizia con Crystal Completo →","k":"pagamento rimborso modifiche gratuite IVA 7 giorni","x":"/crystal/?lang=it"},"c4":{"t":"📩 Aiuto","b":"<b>📩 Domande e aiuto</b><br>Scrivici via email, il team risponde subito.<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"domande aiuto email contatto","x":"mailto:shortsevolve.ai@gmail.com"}},"th":{"ui":{"online":"ออนไลน์ · ตอบภายในไม่กี่วินาที","back":"⬅️ ย้อนกลับ","home":"🏠 เริ่มใหม่","reco":"ไม่พบสิ่งที่ถามทันที คุณกำลังมองหาหนึ่งในตัวเลือกนี้หรือไม่?","typing":"กำลังเตรียมคำตอบ","step":"ขั้นที่ {n}/{total}","hint":"เลือกจากด้านล่าง","ph":"ถามอะไรก็ได้ตามสบาย","send":"ส่ง","crumbHome":"หน้าแรก","after":"กลับมาที่หน้าแรกแล้ว เลือกใหม่อีกครั้งด้านล่าง"},"c1":{"t":"💎 สินค้าใหม่ 3 รายการ","i":"เลือกสินค้าที่สนใจ ลองใช้งานจริงก่อน แล้วชำระเงินในจังหวะที่บันทึก","k":"สินค้าใหม่ 3 รายการ คริสตัลฉบับสมบูรณ์ Evolve Talk โลโก้เคลื่อนไหว 3D crystal evolve talk"},"c2":{"t":"🔍 รายงานฟรี","b":"<b>🔍 รายงานการมองเห็นบนการค้นหา AI ฟรี · ₩0</b><br>ถ้าถาม ChatGPT, Gemini หรือ Perplexity เกี่ยวกับบริษัทของคุณ จะมีคำแนะนำขึ้นไหม?<br>ตรวจพบจุดอ่อนด้วยรายงาน 5 แกนใน 1 นาที ฟรี","c":"รับรายงานฟรี →","k":"รายงานฟรี การมองเห็น การค้นหา AI ChatGPT Gemini Perplexity check","x":"/check/?lang=th"},"c3":{"t":"💳 การชำระเงิน·คืนเงิน","b":"<b>💳 การชำระเงินและการคืนเงิน</b><br>· สร้างและลองใช้ก่อน แล้วชำระเงินในจังหวะที่บันทึก<br>· ไม่ถูกใจคืนเงิน 100% ภายใน 7 วันหลังชำระ<br>· แก้ไขฟรีภายใน 7 วัน · ทุกราคารวม VAT","c":"เริ่ม คริสตัลฉบับสมบูรณ์ →","k":"ชำระเงิน คืนเงิน แก้ไขฟรี VAT 7 วัน","x":"/crystal/?lang=th"},"c4":{"t":"📩 สอบถาม·ช่วยเหลือ","b":"<b>📩 สอบถามและช่วยเหลือ</b><br>ส่งคำถามทางอีเมลได้เลย ทีมงานจะรีบตอบกลับ<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"สอบถาม ช่วยเหลือ อีเมล ติดต่อ","x":"mailto:shortsevolve.ai@gmail.com"}},"id":{"ui":{"online":"Online · membalas dalam hitungan detik","back":"⬅️ Kembali","home":"🏠 Mulai dari awal","reco":"Saya belum menemukannya. Mungkin Anda mencari salah satu ini?","typing":"Sedang menyiapkan jawaban","step":"Langkah {n} dari {total}","hint":"Pilih di bawah.","ph":"Tanya apa saja dengan santai","send":"Kirim","crumbHome":"Awal","after":"Anda kembali ke awal. Silakan pilih lagi di bawah."},"c1":{"t":"💎 3 produk baru","i":"Pilih produk yang ingin Anda ketahui. Coba dulu langsung — pembayaran terjadi saat Anda menyimpan.","k":"produk baru Crystal Lengkap Evolve Talk logo animasi 3D crystal evolve talk"},"c2":{"t":"🔍 Laporan gratis","b":"<b>🔍 Laporan visibilitas pencarian AI gratis · ₩0</b><br>Kalau Anda bertanya ke ChatGPT, Gemini, atau Perplexity tentang perusahaan Anda, apakah namanya muncul sebagai rekomendasi?<br>Temukan celahnya lewat laporan 5 sumbu dalam 1 menit. Gratis.","c":"Terima laporan gratis →","k":"laporan gratis visibilitas pencarian AI ChatGPT Gemini Perplexity check","x":"/check/?lang=id"},"c3":{"t":"💳 Pembayaran & refund","b":"<b>💳 Pembayaran & pengembalian dana</b><br>· Buat dan coba dulu — pembayaran terjadi saat Anda menyimpan.<br>· Tidak puas? Uang kembali 100% dalam 7 hari setelah pembayaran.<br>· Revisi gratis dalam 7 hari · semua harga termasuk PPN.","c":"Mulai Crystal Lengkap →","k":"pembayaran refund revisi gratis PPN 7 hari","x":"/crystal/?lang=id"},"c4":{"t":"📩 Tanya & bantuan","b":"<b>📩 Pertanyaan & bantuan</b><br>Kirim pertanyaan lewat email, tim kami segera membalas.<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"tanya bantuan email kontak","x":"mailto:shortsevolve.ai@gmail.com"}},"vi":{"ui":{"online":"Đang online · trả lời trong vài giây","back":"⬅️ Quay lại","home":"🏠 Về đầu","reco":"Tôi chưa tìm thấy ngay. Bạn đang tìm một trong các mục này phải không?","typing":"Đang chuẩn bị câu trả lời","step":"Bước {n}/{total}","hint":"Chọn bên dưới.","ph":"Cứ thoải mái đặt câu hỏi","send":"Gửi","crumbHome":"Đầu","after":"Bạn đã về đầu. Hãy chọn lại bên dưới."},"c1":{"t":"💎 3 sản phẩm mới","i":"Chọn sản phẩm bạn quan tâm. Trải nghiệm trực tiếp trước — thanh toán ngay khi lưu.","k":"sản phẩm mới Crystal Trọn Gói Evolve Talk logo chuyển động 3D crystal evolve talk"},"c2":{"t":"🔍 Báo cáo miễn phí","b":"<b>🔍 Báo cáo hiển thị tìm kiếm AI miễn phí · ₩0</b><br>Nếu bạn hỏi ChatGPT, Gemini hay Perplexity về công ty của mình, liệu công ty có được đề xuất không?<br>Kiểm tra điểm yếu bằng báo cáo 5 trục trong 1 phút. Miễn phí.","c":"Nhận báo cáo miễn phí →","k":"báo cáo miễn phí hiển thị tìm kiếm AI ChatGPT Gemini Perplexity check","x":"/check/?lang=vi"},"c3":{"t":"💳 Thanh toán & hoàn tiền","b":"<b>💳 Thanh toán và hoàn tiền</b><br>· Tự làm và trải nghiệm trước — thanh toán ngay khi lưu.<br>· Không hài lòng? Hoàn tiền 100% trong 7 ngày sau thanh toán.<br>· Sửa miễn phí trong 7 ngày · mọi giá đã gồm VAT.","c":"Bắt đầu Crystal Trọn Gói →","k":"thanh toán hoàn tiền sửa miễn phí VAT 7 ngày","x":"/crystal/?lang=vi"},"c4":{"t":"📩 Hỏi đáp & trợ giúp","b":"<b>📩 Hỏi đáp và trợ giúp</b><br>Gửi câu hỏi qua email, đội ngũ sẽ phản hồi nhanh.<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"hỏi đáp trợ giúp email liên hệ","x":"mailto:shortsevolve.ai@gmail.com"}},"nl":{"ui":{"online":"Online · antwoordt binnen enkele seconden","back":"⬅️ Terug","home":"🏠 Opnieuw beginnen","reco":"Ik vond het niet direct. Bedoelde u een van deze opties?","typing":"Antwoord wordt voorbereid","step":"Stap {n} van {total}","hint":"Kies hieronder.","ph":"Vraag gerust wat u wilt weten","send":"Versturen","crumbHome":"Start","after":"U bent terug bij het begin. Kies hieronder opnieuw."},"c1":{"t":"💎 3 nieuwe producten","i":"Kies het product dat je interesseert. Probeer het eerst — je betaalt op het moment dat je opslaat.","k":"nieuwe producten Crystal Compleet Evolve Talk 3D-bewegend logo crystal evolve talk"},"c2":{"t":"🔍 Gratis rapport","b":"<b>🔍 Gratis AI-zoekzichtbaarheidsrapport · ₩0</b><br>Als je ChatGPT, Gemini of Perplexity naar je bedrijf vraagt, wordt het dan aanbevolen?<br>Vind de gaten met een 5-assen rapport in 1 minuut. Het is gratis.","c":"Gratis rapport ontvangen →","k":"gratis rapport AI zoekzichtbaarheid ChatGPT Gemini Perplexity check","x":"/check/?lang=nl"},"c3":{"t":"💳 Betaling & restitutie","b":"<b>💳 Betaling en restitutie</b><br>· Maak en probeer het eerst — je betaalt op het moment dat je opslaat.<br>· Niet tevreden? 100% restitutie binnen 7 dagen na betaling.<br>· Gratis aanpassingen binnen 7 dagen · alle prijzen incl. btw.","c":"Start Crystal Compleet →","k":"betaling restitutie gratis aanpassingen btw 7 dagen","x":"/crystal/?lang=nl"},"c4":{"t":"📩 Vraag & hulp","b":"<b>📩 Vragen en hulp</b><br>Stuur je vraag per e-mail, ons team antwoordt snel.<br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"vraag hulp email contact","x":"mailto:shortsevolve.ai@gmail.com"}}};

  /* ── 6개 핵심 방 전담 상담 직원 (2026-12-29 · #129983) ──
     방별 15개국어 문안은 /config/se-room/{lang}.js 가 window.SE_ROOM_TEXT[lang] 에 담는다 (지금 언어 1개만 받아 온다).
     room = home | friends | seller | crystal | logo | talk · vipFaq/vipGreet 는 친구 VIP 상태(?vip=friend 또는 /friends/)에서만 쓴다. */
  var ROOM_TEXT = (window.SE_ROOM_TEXT = window.SE_ROOM_TEXT || {});
  var ROOM_KEYS = ['home', 'friends', 'seller', 'crystal', 'logo', 'talk'];
  var ROOM_DATA_BASE = '/config/se-room/';
  var ROOM_DATA_VER = '20261229e';
  var roomLoadQ = {};
  function ensureRoomLang(l, cb) {
    if (!ROOM) { cb(); return; }
    if (ROOM_TEXT[l]) { cb(); return; }
    if (roomLoadQ[l]) { roomLoadQ[l].push(cb); return; }
    roomLoadQ[l] = [cb];
    var sc = document.createElement('script');
    sc.src = ROOM_DATA_BASE + l + '.js?v=' + ROOM_DATA_VER;
    sc.async = true;
    sc.onload = function () { var q = roomLoadQ[l] || []; roomLoadQ[l] = null; for (var i = 0; i < q.length; i++) { try { q[i](); } catch (e) {} } };
    sc.onerror = function () { roomLoadQ[l] = null; };
    document.head.appendChild(sc);
  }
  /* 친구 VIP 상태 판별 — /friends/ 이거나 ?vip=friend 이거나 공용 VIP 세션(SEFriend.vipToken)이 살아 있을 때만 true */
  function isFriendVip() {
    try {
      if (ROOM === 'friends') return true;
      if (/[?&]vip=friend(?:&|$)/i.test(String(location.search || ''))) return true;
      if (window.SEFriend && typeof window.SEFriend.vipToken === 'function' && window.SEFriend.vipToken()) return true;
    } catch (e) {}
    return false;
  }
  function roomData() {
    if (!ROOM) return null;
    var pk = ROOM_TEXT[LANG];
    if (!pk) return null;
    return (pk && pk[ROOM]) ? pk[ROOM] : null;
  }

  /* ── 🎁 /friends/ 전용 — 선물 티켓(3→13→23→33장) 능동 말풍선 · 대화형 즉시 발급 (2026-12-29 · #132289) ──
     · 오직 ROOM === 'friends' 에서만 동작한다. 다른 방(home·seller·crystal·logo·talk·check)은 이 블록을 쓰지 않는다.
     · 상태 = /friends/ 페이지의 window.SEFRIEND_PAGE(티켓 현황판) · SEFriend.vipToken() · GET /friends/state */
  var FR_L10N = {"ko":{"zero":"🎁 3장 선물 티켓이 열렸어요! 내 링크를 카톡으로 1분께만 먼저 보내시면 +10장(총 13장)이 바로 열려요. 가게 이름표 다는 법도 물어보세요!","ready":"🎉 축하해요! 친구분이 선물을 받아 가셨네요! 혹시 드릴 분이 더 많으신가요? 지금 바로 <b>+10장 더 열어 드릴까요?</b>","wait":"🏷️ 가게 이름표(운영 링크)를 저장하시면 다음 +10장이 바로 열려요! 친구가 한 분 더 받아 가도 열려요.","next":"🔥 지금 {limit}장까지 쓰셨네요! 원하시면 <b>+10장 더(→{next}장)</b> 바로 열어 드릴게요!","max":"🏆 33장 모두 열어 주신 최우수 앰배서더시네요! 정말 감사합니다!","btnUp":"✨ 네, 지금 +10장 더 열기","btnCopy":"🔗 내 전용 링크 복사","btnName":"🏷️ 가게 이름표 칸으로 이동","btnUnlock":"🎁 0원으로 선물 받기","notVip":"먼저 0원 선물을 열어 주세요! 「🎁 0원으로 선물 받기」를 누르면 3장 선물 티켓이 바로 열려요.","needRef":"아직 친구 수령이 0명이라 1명만 내 링크로 들어오면 바로 열려요! 아래 버튼으로 내 전용 링크를 바로 복사해 보세요.","needProgress":"다음 +10장은 친구가 더 받아 가거나 가게 이름표를 저장하면 열려요!","upgNow":"지금 바로 +10장을 더 열어 드릴 수 있어요! 아래 버튼을 눌러 주세요.","upgNextNow":"+10장 더(→{next}장)를 바로 열어 드릴 수 있어요! 아래 버튼을 눌러 주세요.","upgrading":"지금 +10장을 열고 있어요…","upgDone":"🎉 총 {limit}장으로 늘었어요! 지금 현황판에 바로 반영됐습니다!","upgFail":"지금은 열 수 없어요. 잠시 후 다시 한 번 눌러 주세요.","copied":"🔗 내 전용 링크를 복사했어요! 카톡으로 1분께 먼저 보내 보세요.","copyFail":"복사가 안 되면 현황판의 「내 전용 링크」 칸을 길게 눌러 복사해 주세요.","ticketNow":"지금 내 티켓: {limit}장 중 {used}장 사용 · {left}장 남음","nameNote":"현황판 아래 「가게 / 팀 이름표」 칸에 가게·팀 이름과 운영 링크를 적고 [🏷️ 이름표 저장]을 누르면 돼요. 아래 버튼으로 바로 이동해 보세요!","playbookNote":"가게 이름표를 달면 내 링크로 들어온 손님 화면 최상단에 가게 이름이 들어간 연말 VIP 선물 배너가 15개국어로 떠요. 아래 버튼으로 바로 달아 보세요!","maxNote":"아직 33장 전이에요. 지금은 {limit}장 단계예요!"},"en":{"zero":"🎁 Your 3 gift tickets are open! Send your link to just 1 friend on KakaoTalk first and +10 more (13 total) open right away. Ask me how to add your shop nameplate too!","ready":"🎉 Congratulations! A friend has received your gift! Do you have more people to send it to? Shall I <b>open +10 more tickets for you right now?</b>","wait":"🏷️ Save your shop nameplate (business link) and the next +10 tickets open right away! They also open when one more friend receives a gift.","next":"🔥 You've used {limit} tickets so far! Want me to <b>open +10 more (→{next})</b> right now?","max":"🏆 You've opened all 33 tickets — a Top Ambassador! Thank you so much!","btnUp":"✨ Yes, open +10 more now","btnCopy":"🔗 Copy my personal link","btnName":"🏷️ Go to the nameplate field","btnUnlock":"🎁 Get the 0 KRW gift","notVip":"Please open the 0 KRW gift first! Tap 「🎁 Get the 0 KRW gift」 and your 3 gift tickets open right away.","needRef":"No friend has received a gift yet, so it opens as soon as 1 friend comes through my link! Tap the button below to copy your personal link now.","needProgress":"The next +10 tickets open when more friends receive a gift or when you save your shop nameplate!","upgNow":"I can open +10 more tickets for you right now! Tap the button below.","upgNextNow":"I can open +10 more (→{next}) right now! Tap the button below.","upgrading":"Opening +10 more tickets…","upgDone":"🎉 Your total is now {limit} tickets! It's already updated on your board!","upgFail":"Couldn't open it right now. Please tap once more in a moment.","copied":"🔗 Copied your personal link! Send it to 1 friend on KakaoTalk first.","copyFail":"If copying fails, press and hold the 「My personal link」 field on the board to copy it.","ticketNow":"Your tickets now: {used} of {limit} used · {left} left","nameNote":"In the 「Shop / team nameplate」 section below the board, enter your shop/team name and business link, then tap [🏷️ Save nameplate]. Tap the button below to jump right there!","playbookNote":"With a nameplate, a year-end VIP gift banner with your shop name shows at the top of the screen for guests coming through your link — in 15 languages. Tap below to add it now!","maxNote":"Not at 33 yet — you're on the {limit}-ticket step now!"},"ja":{"zero":"🎁 3枚のプレゼントチケットが開きました！専用リンクをカカオトークでまず1名だけに送ると、+10枚（合計13枚）がすぐに開きます。お店の名札のつけ方も聞いてみてくださいね！","ready":"🎉 おめでとうございます！お友達がプレゼントを受け取りましたね！もっと渡したい方はいますか？今すぐ<b>+10枚開けましょうか？</b>","wait":"🏷️ お店の名札（運営リンク）を保存すると、次の+10枚がすぐに開きます！お友達がもう1名受け取っても開きます。","next":"🔥 今{limit}枚まで使われましたね！よければ<b>+10枚（→{next}枚）</b>すぐ開けます！","max":"🏆 33枚すべて開いてくださった最優秀アンバサダーですね！本当にありがとうございます！","btnUp":"✨ はい、今すぐ+10枚開く","btnCopy":"🔗 専用リンクをコピー","btnName":"🏷️ お店の名札欄へ移動","btnUnlock":"🎁 0ウォンでプレゼントを受け取る","notVip":"まず0ウォンのプレゼントを開いてください！「🎁 0ウォンでプレゼントを受け取る」を押すと、3枚のプレゼントチケットがすぐに開きます。","needRef":"まだお友達の受取が0名なので、1名でも専用リンクから入ってくれたらすぐ開きます！下のボタンで専用リンクをコピーしてみてください。","needProgress":"次の+10枚は、お友達がもっと受け取るか、お店の名札を保存すると開きます！","upgNow":"今すぐ+10枚を開けられます！下のボタンを押してください。","upgNextNow":"+10枚（→{next}枚）をすぐ開けられます！下のボタンを押してください。","upgrading":"+10枚を開いています…","upgDone":"🎉 合計{limit}枚になりました！今、状況ボードにすぐ反映されました！","upgFail":"今は開けませんでした。少ししてもう一度押してください。","copied":"🔗 専用リンクをコピーしました！カカオトークでまず1名に送ってみてください。","copyFail":"コピーできないときは、ボードの「あなた専用リンク」欄を長押ししてコピーしてください。","ticketNow":"今のチケット：{limit}枚のうち{used}枚使用 · 残り{left}枚","nameNote":"ボード下の「お店・チームの名札」欄に、お店・チームの名前と運営リンクを入れて [🏷️ 名札を保存] を押すとOKです。下のボタンですぐ移動できます！","playbookNote":"名札をつけると、専用リンクから来たお客様の画面最上部に、お店の名前入りの年末VIPプレゼントバナーが15言語で表示されます。下のボタンでつけてみてください！","maxNote":"まだ33枚の前です。今は{limit}枚の段階ですよ！"},"zh":{"zero":"🎁 3张礼物门票已开启！先用专属链接发给1位朋友，立即再开+10张（共13张）。也可以问我怎么挂店铺名牌！","ready":"🎉 恭喜！有朋友领到您的礼物了！还有想送的人吗？现在<b>再为您开+10张吗？</b>","wait":"🏷️ 保存店铺名牌（运营链接），下一组+10张立即开启！再有1位朋友领取也会开启。","next":"🔥 已用到{limit}张了！需要的话，<b>立即再开+10张（→{next}张）</b>！","max":"🏆 33张全部开启——您是最优秀大使！非常感谢！","btnUp":"✨ 好，现在再开+10张","btnCopy":"🔗 复制我的专属链接","btnName":"🏷️ 前往店铺名牌栏","btnUnlock":"🎁 领取0韩元礼物","notVip":"请先领取0韩元礼物！点「🎁 领取0韩元礼物」，3张礼物门票立即开启。","needRef":"还没有朋友领取（0人），只要1位朋友通过我的链接进来就会开启！点下方按钮复制您的专属链接。","needProgress":"下一组+10张，等更多朋友领取或保存店铺名牌后就会开启！","upgNow":"现在就能再为您开+10张！请点下方按钮。","upgNextNow":"现在就能再开+10张（→{next}张）！请点下方按钮。","upgrading":"正在再开+10张…","upgDone":"🎉 总共{limit}张了！已立即反映到看板上！","upgFail":"现在暂时开不了，请稍后再点一次。","copied":"🔗 已复制专属链接！先用微信/短信发给1位朋友吧。","copyFail":"复制不了时，请长按看板上的「我的专属链接」栏复制。","ticketNow":"我的门票：{limit}张中已用{used}张 · 剩{left}张","nameNote":"在看板下方的「店铺 / 团队名牌」栏填写名称和运营链接，点[🏷️ 保存名牌]即可。点下方按钮直接跳过去！","playbookNote":"挂上名牌后，通过您链接进来的客人屏幕最上方会以15种语言显示带店名的年末VIP礼物横幅。点下方按钮现在就挂上！","maxNote":"还没到33张，现在处于{limit}张阶段！"},"es":{"zero":"🎁 ¡Tus 3 tickets de regalo ya están abiertos! Envía tu enlace a 1 amigo por KakaoTalk y se abren +10 al instante (13 en total). ¡Pregúntame también cómo poner la placa de tu tienda!","ready":"🎉 ¡Enhorabuena! ¡Un amigo ya recibió tu regalo! ¿Tienes más personas a quien enviárselo? ¿Te <b>abro +10 tickets más ahora mismo?</b>","wait":"🏷️ Si guardas la placa de tu tienda (enlace), los siguientes +10 tickets se abren al instante. También se abren cuando un amigo más recibe un regalo.","next":"🔥 ¡Ya has usado {limit} tickets! Si quieres, te <b>abro +10 más (→{next})</b> ahora mismo.","max":"🏆 ¡Has abierto los 33 tickets: Embajador Destacado! ¡Muchísimas gracias!","btnUp":"✨ Sí, abrir +10 más ahora","btnCopy":"🔗 Copiar mi enlace personal","btnName":"🏷️ Ir a la placa de mi tienda","btnUnlock":"🎁 Recibir el regalo de 0 KRW","notVip":"¡Primero abre el regalo de 0 KRW! Pulsa 「🎁 Recibir el regalo de 0 KRW」 y tus 3 tickets de regalo se abren al instante.","needRef":"Aún no hay amigos que hayan recibido el regalo: se abre en cuanto 1 amigo entre por mi enlace. Pulsa el botón de abajo para copiar tu enlace personal.","needProgress":"Los siguientes +10 tickets se abren cuando más amigos reciban un regalo o cuando guardes la placa de tu tienda.","upgNow":"¡Puedo abrirte +10 tickets más ahora mismo! Pulsa el botón de abajo.","upgNextNow":"¡Puedo abrirte +10 más (→{next}) ahora mismo! Pulsa el botón de abajo.","upgrading":"Abriendo +10 tickets más…","upgDone":"🎉 ¡Ya tienes {limit} tickets en total! ¡Se reflejó al instante en tu panel!","upgFail":"Ahora no se pudo abrir. Pulsa una vez más en un momento.","copied":"🔗 ¡Copié tu enlace personal! Envíalo primero a 1 amigo por KakaoTalk.","copyFail":"Si no se copia, mantén pulsado el campo 「Mi enlace personal」 del panel para copiarlo.","ticketNow":"Tus tickets ahora: {used} de {limit} usados · quedan {left}","nameNote":"En la sección 「Placa de tienda / equipo」 debajo del panel, escribe el nombre de tu tienda/equipo y el enlace y pulsa [🏷️ Guardar placa]. ¡Pulsa el botón de abajo para ir!","playbookNote":"Con la placa guardada, el banner de regalo VIP con el nombre de tu tienda aparece arriba del todo, en 15 idiomas, para los invitados que llegan por tu enlace. ¡Púlsalo abajo para ponerla!","maxNote":"Aún no llegas a 33. Ahora estás en el paso de {limit} tickets."},"fr":{"zero":"🎁 Vos 3 tickets cadeau sont ouverts ! Envoyez votre lien à 1 ami sur KakaoTalk et +10 s'ouvrent tout de suite (13 au total). Demandez-moi aussi comment ajouter l'enseigne de votre boutique !","ready":"🎉 Félicitations ! Un ami a reçu votre cadeau ! Avez-vous d'autres personnes à qui l'envoyer ? Je vous <b>ouvre +10 tickets de plus tout de suite ?</b>","wait":"🏷️ Enregistrez l'enseigne de votre boutique (lien) et les +10 tickets suivants s'ouvrent tout de suite ! Ils s'ouvrent aussi quand un ami de plus reçoit un cadeau.","next":"🔥 Vous avez déjà utilisé {limit} tickets ! Je vous <b>ouvre +10 de plus (→{next})</b> tout de suite ?","max":"🏆 Vous avez ouvert les 33 tickets : Ambassadeur d'exception ! Merci mille fois !","btnUp":"✨ Oui, ouvrir +10 de plus maintenant","btnCopy":"🔗 Copier mon lien personnel","btnName":"🏷️ Aller à l'enseigne de ma boutique","btnUnlock":"🎁 Recevoir le cadeau à 0 KRW","notVip":"Ouvrez d'abord le cadeau à 0 KRW ! Appuyez sur 「🎁 Recevoir le cadeau à 0 KRW」 et vos 3 tickets cadeau s'ouvrent tout de suite.","needRef":"Aucun ami n'a encore reçu de cadeau : cela s'ouvre dès qu'1 ami passe par mon lien ! Appuyez sur le bouton ci-dessous pour copier votre lien personnel.","needProgress":"Les +10 tickets suivants s'ouvrent quand d'autres amis reçoivent un cadeau ou quand vous enregistrez l'enseigne de votre boutique.","upgNow":"Je peux vous ouvrir +10 tickets de plus tout de suite ! Appuyez sur le bouton ci-dessous.","upgNextNow":"Je peux vous ouvrir +10 de plus (→{next}) tout de suite ! Appuyez sur le bouton ci-dessous.","upgrading":"Ouverture de +10 tickets…","upgDone":"🎉 Vous avez maintenant {limit} tickets au total ! C'est déjà mis à jour sur votre tableau !","upgFail":"Impossible d'ouvrir pour l'instant. Appuyez encore une fois dans un instant.","copied":"🔗 J'ai copié votre lien personnel ! Envoyez-le d'abord à 1 ami sur KakaoTalk.","copyFail":"Si la copie échoue, appuyez longuement sur le champ 「Mon lien personnel」 du tableau pour le copier.","ticketNow":"Vos tickets : {used} sur {limit} utilisés · {left} restants","nameNote":"Dans la section 「Enseigne boutique / équipe」 sous le tableau, saisissez le nom de votre boutique/équipe et le lien puis appuyez sur [🏷️ Enregistrer l'enseigne]. Appuyez sur le bouton ci-dessous pour y aller !","playbookNote":"Une fois l'enseigne enregistrée, la bannière cadeau VIP avec le nom de votre boutique s'affiche tout en haut, en 15 langues, pour les invités venus par votre lien. Appuyez ci-dessous pour la mettre !","maxNote":"Pas encore 33 : vous êtes à l'étape de {limit} tickets."},"hi":{"zero":"🎁 आपके 3 उपहार टिकट खुल गए हैं! अपना लिंक KakaoTalk पर पहले 1 दोस्त को भेजें, तो +10 (कुल 13) तुरंत खुल जाएँगे। दुकान का नामपट कैसे लगाएँ — यह भी पूछिए!","ready":"🎉 बधाई हो! एक दोस्त ने आपका उपहार ले लिया है! क्या और लोगों को देना है? क्या मैं <b>अभी +10 टिकट और खोल दूँ?</b>","wait":"🏷️ दुकान का नामपट (लिंक) सहेजिए, तो अगले +10 टिकट तुरंत खुल जाएँगे! एक और दोस्त के लेने पर भी खुलेंगे।","next":"🔥 आपने अब तक {limit} टिकट इस्तेमाल किए हैं! चाहें तो <b>+10 और (→{next})</b> अभी खोल दूँ!","max":"🏆 आपने सभी 33 टिकट खोल लिए — शीर्ष एंबेसडर! बहुत-बहुत धन्यवाद!","btnUp":"✨ हाँ, अभी +10 और खोलें","btnCopy":"🔗 मेरा निजी लिंक कॉपी करें","btnName":"🏷️ दुकान के नामपट वाले खाने पर जाएँ","btnUnlock":"🎁 0 वॉन में उपहार लें","notVip":"पहले 0 वॉन उपहार खोलिए! 「🎁 0 वॉन में उपहार लें」 दबाइए, 3 उपहार टिकट तुरंत खुल जाएँगे।","needRef":"अभी 0 दोस्तों ने उपहार लिया है — 1 दोस्त भी मेरे लिंक से आया, तो तुरंत खुल जाएगा! नीचे बटन दबाकर अपना निजी लिंक कॉपी करें।","needProgress":"अगले +10 टिकट तब खुलते हैं जब और दोस्त उपहार लें या आप दुकान का नामपट सहेजें।","upgNow":"अभी +10 टिकट और खोल सकती हूँ! नीचे बटन दबाइए।","upgNextNow":"अभी +10 और (→{next}) खोल सकती हूँ! नीचे बटन दबाइए।","upgrading":"+10 टिकट खोल रही हूँ…","upgDone":"🎉 कुल {limit} टिकट हो गए! बोर्ड पर तुरंत अपडेट हो गया!","upgFail":"अभी नहीं खुल सका। कुछ देर बाद फिर दबाइए।","copied":"🔗 आपका निजी लिंक कॉपी हो गया! KakaoTalk पर पहले 1 दोस्त को भेजिए।","copyFail":"कॉपी न हो तो बोर्ड पर 「मेरा निजी लिंक」 खाने को दबाकर रखिए।","ticketNow":"अभी आपके टिकट: {limit} में से {used} इस्तेमाल · {left} बचे","nameNote":"बोर्ड के नीचे 「दुकान / टीम नामपट」 खाने में दुकान/टीम का नाम और लिंक भरें और [🏷️ नामपट सहेजें] दबाएँ। नीचे बटन से सीधे जाइए!","playbookNote":"नामपट लगते ही आपके लिंक से आने वाले मेहमानों की स्क्रीन के सबसे ऊपर आपकी दुकान के नाम वाला VIP उपहार बैनर 15 भाषाओं में दिखता है। नीचे बटन से अभी लगाइए!","maxNote":"अभी 33 से पहले हैं — अभी {limit} टिकट वाला चरण है।"},"de":{"zero":"🎁 Ihre 3 Geschenk-Tickets sind offen! Senden Sie Ihren Link zuerst an 1 Freund per KakaoTalk – sofort öffnen sich +10 (insgesamt 13). Fragen Sie mich auch, wie Sie Ihr Shop-Schild anlegen!","ready":"🎉 Herzlichen Glückwunsch! Ein Freund hat Ihr Geschenk erhalten! Haben Sie noch mehr Leute, denen Sie es geben möchten? Soll ich <b>Ihnen sofort +10 Tickets mehr öffnen?</b>","wait":"🏷️ Speichern Sie Ihr Shop-Schild (Link), dann öffnen sich die nächsten +10 Tickets sofort! Sie öffnen sich auch, wenn noch ein Freund ein Geschenk erhält.","next":"🔥 Sie haben schon {limit} Tickets genutzt! Wenn Sie möchten, öffne ich <b>sofort +10 mehr (→{next})</b>.","max":"🏆 Sie haben alle 33 Tickets geöffnet – Top-Botschafter! Vielen herzlichen Dank!","btnUp":"✨ Ja, jetzt +10 mehr öffnen","btnCopy":"🔗 Meinen persönlichen Link kopieren","btnName":"🏷️ Zum Shop-Schild-Feld gehen","btnUnlock":"🎁 Das 0-₩-Geschenk holen","notVip":"Bitte öffnen Sie zuerst das 0-₩-Geschenk! Drücken Sie 「🎁 Das 0-₩-Geschenk holen」 – dann öffnen sich sofort 3 Geschenk-Tickets.","needRef":"Noch hat kein Freund ein Geschenk erhalten – es öffnet sich, sobald 1 Freund über meinen Link kommt! Drücken Sie unten, um Ihren persönlichen Link zu kopieren.","needProgress":"Die nächsten +10 Tickets öffnen sich, wenn mehr Freunde ein Geschenk erhalten oder Sie Ihr Shop-Schild speichern.","upgNow":"Ich kann Ihnen sofort +10 Tickets mehr öffnen! Drücken Sie den Button unten.","upgNextNow":"Ich kann Ihnen sofort +10 mehr (→{next}) öffnen! Drücken Sie den Button unten.","upgrading":"Öffne +10 Tickets mehr…","upgDone":"🎉 Insgesamt sind es jetzt {limit} Tickets! Es ist sofort im Board aktualisiert!","upgFail":"Das Öffnen hat gerade nicht geklappt. Bitte drücken Sie gleich noch einmal.","copied":"🔗 Persönlicher Link kopiert! Senden Sie ihn zuerst an 1 Freund per KakaoTalk.","copyFail":"Falls das Kopieren nicht klappt: Halten Sie das Feld 「Mein persönlicher Link」 im Board gedrückt.","ticketNow":"Ihre Tickets jetzt: {used} von {limit} genutzt · {left} übrig","nameNote":"Tragen Sie im Bereich 「Shop-/Team-Schild」 unter dem Board Name und Link ein und drücken Sie [🏷️ Schild speichern]. Der Button unten bringt Sie direkt hin!","playbookNote":"Mit dem Schild erscheint bei Gästen über Ihren Link oben auf dem Bildschirm das VIP-Geschenk-Banner mit Ihrem Shopnamen – in 15 Sprachen. Drücken Sie unten, um es anzulegen!","maxNote":"Noch nicht bei 33 – Sie sind gerade auf der Stufe {limit} Tickets."},"ar":{"zero":"🎁 تُفتحت تذاكر الهدية الثلاث! أرسل رابطك على كاكاو توك لشخص واحد أولًا، فتُفتح +10 (المجموع 13) فورًا. اسألني أيضًا عن طريقة إضافة لوحة اسم متجرك!","ready":"🎉 مبروك! لقد استلم صديق هديتك! هل لديك أشخاص آخرون تريد إهداءهم؟ هل <b>أفتح لك +10 تذاكر إضافية الآن؟</b>","wait":"🏷️ احفظ لوحة اسم متجرك (الرابط) لتُفتح الـ+10 التالية فورًا! وتُفتح أيضًا عندما يستلم صديق آخر هدية.","next":"🔥 لقد استخدمت {limit} تذكرة حتى الآن! إن أردت <b>أفتح +10 إضافية (→{next})</b> فورًا.","max":"🏆 لقد فتحت الـ33 تذكرة كلها — أفضل سفير! شكرًا جزيلًا لك!","btnUp":"✨ نعم، افتح +10 إضافية الآن","btnCopy":"🔗 انسخ رابطي الخاص","btnName":"🏷️ الانتقال إلى خانة لوحة اسم المتجر","btnUnlock":"🎁 استلم هدية الـ0 وون","notVip":"افتح هدية الـ0 وون أولًا! اضغط 「🎁 استلم هدية الـ0 وون」 لتُفتح تذاكر الهدية الثلاث فورًا.","needRef":"لا يوجد استلام بعد (0 أشخاص)، ويُفتح فور دخول شخص واحد عبر رابطي! اضغط الزر أدناه لنسخ رابطك الخاص.","needProgress":"تُفتح الـ+10 التالية عندما يستلم مزيد من الأصدقاء أو تحفظ لوحة اسم متجرك.","upgNow":"أستطيع فتح +10 تذاكر إضافية الآن! اضغط الزر أدناه.","upgNextNow":"أستطيع فتح +10 إضافية (→{next}) الآن! اضغط الزر أدناه.","upgrading":"جارٍ فتح +10 تذاكر…","upgDone":"🎉 أصبح المجموع {limit} تذكرة! وانعكس فورًا في لوحتك!","upgFail":"لم تُفتح الآن. اضغط مرة أخرى بعد قليل.","copied":"🔗 تم نسخ رابطك الخاص! أرسله أولًا لشخص واحد عبر كاكاو توك.","copyFail":"إن لم يُنسخ، اضغط مطولًا على خانة 「رابطي الخاص」 في اللوحة.","ticketNow":"تذاكرك الآن: {used} من {limit} مستخدمة · بقي {left}","nameNote":"في قسم 「لوحة اسم المتجر / الفريق」 أسفل اللوحة، اكتب اسم المتجر/الفريق والرابط ثم اضغط [🏷️ حفظ اللوحة]. الزر أدناه ينقلك مباشرة!","playbookNote":"بعد حفظ اللوحة يظهر للضيوف القادمين عبر رابطك شريط هدية VIP باسم متجرك في أعلى الشاشة بـ15 لغة. اضغط الزر أدناه لإضافتها الآن!","maxNote":"لم تصل إلى 33 بعد — أنت الآن في مرحلة {limit} تذكرة."},"pt":{"zero":"🎁 Seus 3 ingressos-presente estão abertos! Envie seu link a 1 amigo pelo KakaoTalk e +10 (total 13) abrem na hora. Pergunte também como colocar a placa da sua loja!","ready":"🎉 Parabéns! Um amigo recebeu seu presente! Tem mais gente para presentear? Quer que eu <b>abra +10 ingressos a mais agora?</b>","wait":"🏷️ Salve a placa da sua loja (link) e os próximos +10 abrem na hora! Também abrem quando mais um amigo recebe um presente.","next":"🔥 Você já usou {limit} ingressos! Se quiser, <b>abro +10 a mais (→{next})</b> agora.","max":"🏆 Você abriu todos os 33 ingressos — Melhor Embaixador! Muito obrigado!","btnUp":"✨ Sim, abrir +10 a mais agora","btnCopy":"🔗 Copiar meu link pessoal","btnName":"🏷️ Ir para o campo da placa da loja","btnUnlock":"🎁 Receber o presente de 0 KRW","notVip":"Abra primeiro o presente de 0 KRW! Toque em 「🎁 Receber o presente de 0 KRW」 e seus 3 ingressos-presente abrem na hora.","needRef":"Ainda há 0 amigos que receberam: abre assim que 1 amigo entrar pelo meu link! Toque no botão abaixo para copiar seu link pessoal.","needProgress":"Os próximos +10 abrem quando mais amigos receberem um presente ou quando você salvar a placa da sua loja.","upgNow":"Posso abrir +10 ingressos a mais agora! Toque no botão abaixo.","upgNextNow":"Posso abrir +10 a mais (→{next}) agora! Toque no botão abaixo.","upgrading":"Abrindo +10 ingressos…","upgDone":"🎉 Agora são {limit} ingressos no total! Já atualizou no seu painel!","upgFail":"Não deu para abrir agora. Toque mais uma vez em instantes.","copied":"🔗 Copiei seu link pessoal! Envie primeiro a 1 amigo pelo KakaoTalk.","copyFail":"Se não copiar, pressione e segure o campo 「Meu link pessoal」 no painel.","ticketNow":"Seus ingressos agora: {used} de {limit} usados · restam {left}","nameNote":"Na seção 「Placa da loja / equipe」 abaixo do painel, preencha o nome e o link e toque em [🏷️ Salvar placa]. O botão abaixo leva você direto para lá!","playbookNote":"Com a placa salva, o banner de presente VIP com o nome da sua loja aparece no topo da tela, em 15 idiomas, para quem chega pelo seu link. Toque abaixo para colocar já!","maxNote":"Ainda não chegou a 33 — agora você está na etapa de {limit} ingressos."},"it":{"zero":"🎁 I tuoi 3 biglietti regalo sono aperti! Invia il tuo link a 1 amico su KakaoTalk e si aprono subito +10 (13 in totale). Chiedimi anche come aggiungere l'insegna del tuo negozio!","ready":"🎉 Complimenti! Un amico ha ricevuto il tuo regalo! Hai altre persone a cui darlo? Ti <b>apro +10 biglietti in più subito?</b>","wait":"🏷️ Salva l'insegna del tuo negozio (link) e i prossimi +10 si aprono subito! Si aprono anche quando un altro amico riceve un regalo.","next":"🔥 Hai già usato {limit} biglietti! Se vuoi ti <b>apro subito +10 in più (→{next})</b>.","max":"🏆 Hai aperto tutti i 33 biglietti — Miglior Ambasciatore! Grazie mille!","btnUp":"✨ Sì, apri +10 in più ora","btnCopy":"🔗 Copia il mio link personale","btnName":"🏷️ Vai al campo dell'insegna del negozio","btnUnlock":"🎁 Ricevi il regalo a 0 KRW","notVip":"Prima apri il regalo a 0 KRW! Premi 「🎁 Ricevi il regalo a 0 KRW」 e i tuoi 3 biglietti regalo si aprono subito.","needRef":"Ancora 0 amici hanno ricevuto: si apre appena 1 amico arriva dal mio link! Premi il pulsante sotto per copiare il tuo link personale.","needProgress":"I prossimi +10 biglietti si aprono quando altri amici ricevono un regalo o quando salvi l'insegna del tuo negozio.","upgNow":"Posso aprire subito +10 biglietti in più! Premi il pulsante sotto.","upgNextNow":"Posso aprire subito +10 in più (→{next})! Premi il pulsante sotto.","upgrading":"Apro +10 biglietti in più…","upgDone":"🎉 Ora hai {limit} biglietti in totale! Già aggiornato sul tuo pannello!","upgFail":"Ora non è stato possibile aprire. Premi ancora una volta tra un attimo.","copied":"🔗 Ho copiato il tuo link personale! Invialo prima a 1 amico su KakaoTalk.","copyFail":"Se non si copia, tieni premuto il campo 「Il mio link personale」 nel pannello.","ticketNow":"I tuoi biglietti: {used} su {limit} usati · ne restano {left}","nameNote":"Nella sezione 「Insegna negozio / team」 sotto il pannello, inserisci nome e link e premi [🏷️ Salva insegna]. Il pulsante sotto ti porta subito lì!","playbookNote":"Con l'insegna salvata, in cima allo schermo degli ospiti del tuo link appare il banner regalo VIP con il nome del negozio, in 15 lingue. Premi sotto per aggiungerla subito!","maxNote":"Non ancora a 33 — ora sei alla fase di {limit} biglietti."},"th":{"zero":"🎁 ตั๋วของขวัญ 3 ใบของคุณเปิดแล้ว! ส่งลิงก์ให้เพื่อน 1 คนทาง KakaoTalk ก่อน แล้ว +10 ใบ (รวม 13 ใบ) จะเปิดทันที ถามวิธีติดป้ายชื่อร้านก็ได้นะคะ!","ready":"🎉 ยินดีด้วยค่ะ! มีเพื่อนรับของขวัญของคุณแล้ว! ยังมีคนที่อยากให้เพิ่มไหมคะ ให้ฉัน<b>เปิด +10 ใบเพิ่มตอนนี้เลยไหม?</b>","wait":"🏷️ บันทึกป้ายชื่อร้าน (ลิงก์) แล้ว +10 ใบถัดไปจะเปิดทันที! หรือมีเพื่อนรับเพิ่มอีก 1 คนก็เปิดเช่นกัน","next":"🔥 ใช้ไป {limit} ใบแล้ว! ถ้าต้องการ ฉัน<b>เปิด +10 ใบเพิ่ม (→{next})</b>ให้เลยนะคะ","max":"🏆 คุณเปิดครบทั้ง 33 ใบแล้ว — ทูตยอดเยี่ยม! ขอบคุณมาก ๆ ค่ะ","btnUp":"✨ ใช่ เปิด +10 ใบเพิ่มเลย","btnCopy":"🔗 คัดลอกลิงก์ส่วนตัว","btnName":"🏷️ ไปที่ช่องป้ายชื่อร้าน","btnUnlock":"🎁 รับของขวัญ 0 วอน","notVip":"กรุณาเปิดของขวัญ 0 วอนก่อนนะคะ! กด「🎁 รับของขวัญ 0 วอน」แล้วตั๋วของขวัญ 3 ใบจะเปิดทันที","needRef":"ยังไม่มีเพื่อนรับเลย (0 คน) แค่มี 1 คนเข้าผ่านลิงก์ก็เปิดทันที! กดปุ่มด้านล่างเพื่อคัดลอกลิงก์ส่วนตัว","needProgress":"อีก +10 ใบจะเปิดเมื่อมีเพื่อนรับเพิ่ม หรือเมื่อคุณบันทึกป้ายชื่อร้าน","upgNow":"เปิด +10 ใบเพิ่มให้คุณได้เลยตอนนี้! กดปุ่มด้านล่างนะคะ","upgNextNow":"เปิด +10 ใบเพิ่ม (→{next}) ให้ได้เลยตอนนี้! กดปุ่มด้านล่างนะคะ","upgrading":"กำลังเปิด +10 ใบ…","upgDone":"🎉 ตอนนี้เป็น {limit} ใบแล้ว! อัปเดตลงกระดานทันทีแล้วค่ะ!","upgFail":"ยังเปิดไม่ได้ในตอนนี้ ลองกดอีกครั้งในอีกสักครู่","copied":"🔗 คัดลอกลิงก์ส่วนตัวแล้ว! ส่งให้เพื่อน 1 คนทาง KakaoTalk ก่อนนะคะ","copyFail":"ถ้าคัดลอกไม่ได้ ให้กดค้างที่ช่อง「ลิงก์ส่วนตัวของฉัน」บนกระดาน","ticketNow":"ตั๋วตอนนี้: ใช้ไป {used} จาก {limit} ใบ · เหลือ {left} ใบ","nameNote":"ในช่อง「ป้ายชื่อร้าน / ทีม」ใต้กระดาน กรอกชื่อร้าน/ทีมและลิงก์ แล้วกด [🏷️ บันทึกป้ายชื่อ] กดปุ่มด้านล่างเพื่อไปทันที!","playbookNote":"ติดป้ายชื่อแล้ว แขกที่เข้าผ่านลิงก์จะเห็นแบนเนอร์ของขวัญ VIP ที่มีชื่อร้านด้านบนสุด ใน 15 ภาษา กดปุ่มด้านล่างเพื่อติดเลย!","maxNote":"ยังไม่ถึง 33 ใบ — ตอนนี้อยู่ขั้น {limit} ใบค่ะ"},"id":{"zero":"🎁 Tiket hadiah 3 Anda sudah terbuka! Kirim tautan Anda ke 1 teman lewat KakaoTalk, +10 (total 13) langsung terbuka. Tanya juga cara memasang papan nama toko Anda!","ready":"🎉 Selamat! Seorang teman sudah menerima hadiah Anda! Masih ada yang ingin diberi? Mau saya <b>buka +10 tiket lagi sekarang?</b>","wait":"🏷️ Simpan papan nama toko (tautan), +10 tiket berikutnya langsung terbuka! Juga terbuka saat satu teman lagi menerima hadiah.","next":"🔥 Anda sudah memakai {limit} tiket! Kalau mau, saya <b>buka +10 lagi (→{next})</b> sekarang.","max":"🏆 Anda membuka semua 33 tiket — Duta Terbaik! Terima kasih banyak!","btnUp":"✨ Ya, buka +10 lagi sekarang","btnCopy":"🔗 Salin tautan pribadi saya","btnName":"🏷️ Ke kolom papan nama toko","btnUnlock":"🎁 Ambil hadiah 0 KRW","notVip":"Buka dulu hadiah 0 KRW! Tekan 「🎁 Ambil hadiah 0 KRW」, tiket hadiah 3 langsung terbuka.","needRef":"Masih 0 teman yang menerima — terbuka begitu 1 teman masuk lewat tautan saya! Tekan tombol di bawah untuk menyalin tautan pribadi.","needProgress":"+10 tiket berikutnya terbuka saat lebih banyak teman menerima atau saat Anda menyimpan papan nama toko.","upgNow":"Saya bisa membuka +10 tiket lagi sekarang! Tekan tombol di bawah.","upgNextNow":"Saya bisa membuka +10 lagi (→{next}) sekarang! Tekan tombol di bawah.","upgrading":"Membuka +10 tiket…","upgDone":"🎉 Total sekarang {limit} tiket! Sudah langsung diperbarui di papan Anda!","upgFail":"Belum bisa dibuka sekarang. Tekan sekali lagi sebentar lagi.","copied":"🔗 Tautan pribadi disalin! Kirim dulu ke 1 teman lewat KakaoTalk.","copyFail":"Kalau gagal menyalin, tahan kolom 「Tautan pribadi saya」 di papan.","ticketNow":"Tiket Anda: {used} dari {limit} terpakai · sisa {left}","nameNote":"Di bagian 「Papan nama toko / tim」 di bawah papan, isi nama dan tautan lalu tekan [🏷️ Simpan papan nama]. Tekan tombol di bawah untuk langsung ke sana!","playbookNote":"Setelah papan nama terpasang, spanduk hadiah VIP dengan nama toko tampil di paling atas layar tamu lewat tautan Anda, dalam 15 bahasa. Tekan di bawah untuk memasangnya!","maxNote":"Belum sampai 33 — sekarang Anda di tahap {limit} tiket."},"vi":{"zero":"🎁 3 vé quà của bạn đã mở! Gửi liên kết cho 1 người bạn qua KakaoTalk trước, +10 (tổng 13) sẽ mở ngay. Hỏi tôi cách gắn biển tên cửa hàng nữa nhé!","ready":"🎉 Chúc mừng! Một người bạn đã nhận quà của bạn! Bạn có muốn gửi thêm cho ai không? Tôi <b>mở thêm +10 vé ngay bây giờ nhé?</b>","wait":"🏷️ Lưu biển tên cửa hàng (liên kết) thì +10 vé tiếp theo mở ngay! Thêm một người bạn nhận quà cũng sẽ mở.","next":"🔥 Bạn đã dùng {limit} vé rồi! Nếu muốn, tôi <b>mở thêm +10 (→{next})</b> ngay.","max":"🏆 Bạn đã mở đủ 33 vé — Đại sứ xuất sắc! Cảm ơn bạn rất nhiều!","btnUp":"✨ Vâng, mở thêm +10 vé ngay","btnCopy":"🔗 Sao chép liên kết riêng","btnName":"🏷️ Đến ô biển tên cửa hàng","btnUnlock":"🎁 Nhận quà 0 KRW","notVip":"Hãy mở quà 0 KRW trước! Nhấn 「🎁 Nhận quà 0 KRW」 là 3 vé quà mở ngay.","needRef":"Chưa có người bạn nào nhận (0 người) — chỉ cần 1 người bạn vào qua liên kết là mở ngay! Nhấn nút dưới để sao chép liên kết riêng.","needProgress":"+10 vé tiếp theo mở khi thêm bạn bè nhận quà hoặc khi bạn lưu biển tên cửa hàng.","upgNow":"Tôi có thể mở thêm +10 vé ngay! Nhấn nút bên dưới.","upgNextNow":"Tôi có thể mở thêm +10 (→{next}) ngay! Nhấn nút bên dưới.","upgrading":"Đang mở thêm +10 vé…","upgDone":"🎉 Tổng cộng giờ là {limit} vé! Bảng đã cập nhật ngay!","upgFail":"Chưa mở được lúc này. Hãy nhấn lại sau giây lát.","copied":"🔗 Đã sao chép liên kết riêng! Hãy gửi cho 1 người bạn qua KakaoTalk trước.","copyFail":"Nếu không sao chép được, nhấn giữ ô 「Liên kết riêng của tôi」 trên bảng.","ticketNow":"Vé hiện tại: đã dùng {used}/{limit} · còn {left}","nameNote":"Ở mục 「Biển tên cửa hàng / đội」 dưới bảng, nhập tên và liên kết rồi nhấn [🏷️ Lưu biển tên]. Nhấn nút dưới để đến ngay!","playbookNote":"Sau khi lưu biển tên, biểu ngữ quà VIP kèm tên cửa hàng hiện ở đầu màn hình cho khách vào qua liên kết của bạn, bằng 15 ngôn ngữ. Nhấn dưới để gắn ngay!","maxNote":"Chưa đến 33 — hiện bạn đang ở bước {limit} vé."},"nl":{"zero":"🎁 Je 3 cadeautickets zijn open! Stuur je link eerst naar 1 vriend via KakaoTalk en +10 (13 totaal) gaan direct open. Vraag me ook hoe je je shopnaambord instelt!","ready":"🎉 Gefeliciteerd! Een vriend heeft je cadeau ontvangen! Heb je nog meer mensen voor wie je het bedoelt? Zal ik <b>nu +10 tickets extra voor je openen?</b>","wait":"🏷️ Sla je shopnaambord (link) op en de volgende +10 tickets gaan direct open! Ze gaan ook open als er nog een vriend ontvangt.","next":"🔥 Je hebt al {limit} tickets gebruikt! Als je wilt, <b>open ik nu +10 extra (→{next})</b>.","max":"🏆 Je hebt alle 33 tickets geopend — Topambassadeur! Heel erg bedankt!","btnUp":"✨ Ja, open nu +10 extra","btnCopy":"🔗 Mijn persoonlijke link kopiëren","btnName":"🏷️ Naar het veld shopnaambord","btnUnlock":"🎁 Het cadeau van ₩0 ontvangen","notVip":"Open eerst het ₩0-cadeau! Druk op 「🎁 Het cadeau van ₩0 ontvangen」 en je 3 cadeautickets gaan direct open.","needRef":"Er heeft nog 0 vrienden ontvangen — het opent zodra 1 vriend via mijn link komt! Druk op de knop hieronder om je persoonlijke link te kopiëren.","needProgress":"De volgende +10 tickets openen als meer vrienden ontvangen of als je je shopnaambord opslaat.","upgNow":"Ik kan je nu +10 tickets extra openen! Druk op de knop hieronder.","upgNextNow":"Ik kan je nu +10 extra (→{next}) openen! Druk op de knop hieronder.","upgrading":"+10 tickets extra openen…","upgDone":"🎉 Je hebt nu {limit} tickets in totaal! Het is direct bijgewerkt op je bord!","upgFail":"Het lukte nu niet om te openen. Druk zometeen nog één keer.","copied":"🔗 Je persoonlijke link is gekopieerd! Stuur hem eerst naar 1 vriend via KakaoTalk.","copyFail":"Lukt kopiëren niet? Houd het veld 「Mijn persoonlijke link」 op het bord ingedrukt.","ticketNow":"Je tickets nu: {used} van {limit} gebruikt · {left} over","nameNote":"Vul in het vak 「Shop-/teambord」 onder het bord de naam en link in en druk op [🏷️ Naambord opslaan]. De knop hieronder brengt je er direct heen!","playbookNote":"Met het naambord verschijnt bovenaan het scherm van gasten via jouw link de VIP-cadeaubanner met je shopnaam — in 15 talen. Druk hieronder om het nu toe te voegen!","maxNote":"Nog niet bij 33 — je zit nu op de stap van {limit} tickets."}};
  var FR = { ticket: null, dismissed: false, busy: false };
  var nudgeEl = null, nudgeTxEl = null;
  function frT() { return FR_L10N[LANG] || FR_L10N.en; }
  function frUnlocked() {
    try {
      if (window.SEFRIEND_PAGE && typeof window.SEFRIEND_PAGE.isUnlocked === 'function' && window.SEFRIEND_PAGE.isUnlocked()) return true;
      if (window.SEFriend && typeof window.SEFriend.vipToken === 'function' && window.SEFriend.vipToken()) return true;
    } catch (e) {}
    return false;
  }
  function frPageTicket() {
    try { if (window.SEFRIEND_PAGE && typeof window.SEFRIEND_PAGE.ticket === 'function') return window.SEFRIEND_PAGE.ticket() || null; } catch (e) {}
    return null;
  }
  function frTicket() { var t = frPageTicket() || FR.ticket; return (t && typeof t === 'object') ? t : null; }
  /* 상태 종류 — locked(미해제) · zero(3장·0명) · ready(1명↑ 수령·+10 가능) · next(13/23장 단계·+10 가능) · wait(다음 단계 대기) · max(33장 완주) */
  function frKind(t) {
    if (!frUnlocked()) return 'locked';
    if (!t) return 'unknown';
    var stage = Number(t.stage) || 0, used = Number(t.usedCount) || 0;
    if (stage >= 3) return 'max';
    if (t.canUpgrade) return stage === 0 ? 'ready' : 'next';
    if (stage === 0) return used >= 1 ? 'ready' : 'zero';
    return 'wait';
  }
  function frNudgeText(kind, t) {
    var L = frT(); t = t || frTicket() || {};
    if (kind === 'zero') return L.zero;
    if (kind === 'ready') return L.ready;
    if (kind === 'wait') return L.wait;
    if (kind === 'next') return L.next.replace('{limit}', String(t.limit || 13)).replace('{next}', String(t.nextLimit || 23));
    if (kind === 'max') return L.max;
    return '';
  }
  /* 💬 챗봇 런처 위 능동 말풍선 — 상태에 맞춰 먼저 말을 건다 */
  function frSyncNudge() {
    if (ROOM !== 'friends' || !nudgeEl) return;
    var show = false, html = '', k = '';
    try {
      if (frUnlocked() && !FR.dismissed && panel && panel.hidden) {
        var t = frTicket(); k = frKind(t);
        html = frNudgeText(k, t);
        if (html) show = true;
      }
    } catch (e) {}
    if (show) { nudgeTxEl.innerHTML = html; nudgeEl.setAttribute('data-fr-kind', k); nudgeEl.hidden = false; }
    else { nudgeEl.hidden = true; nudgeEl.removeAttribute('data-fr-kind'); }
    try { queueMeasure(); } catch (e2) {}
  }
  function frRefreshRoot() {
    if (panel && !panel.hidden && treePath.length === 0) renderRootView();
  }
  function frLoadState() {
    if (ROOM !== 'friends') return;
    try {
      if (!window.SEFriend || typeof window.SEFriend.get !== 'function') return;
      window.SEFriend.get('/friends/state?code=' + encodeURIComponent(window.SEFriend.code())).then(function (j) {
        if (j && j.ok) { FR.ticket = j; frSyncNudge(); frRefreshRoot(); }
      }).catch(function () {});
    } catch (e) {}
  }
  function frBind() {
    if (ROOM !== 'friends') return;
    try {
      window.addEventListener('se-friend-ticket', function (ev) {
        if (ev && ev.detail) FR.ticket = ev.detail;
        frSyncNudge(); frRefreshRoot();
      });
    } catch (e) {}
    frSyncNudge();
    frLoadState();
  }
  /* 대화형 실행 버튼 — 답변 말풍선 바로 아래(상태별 안내 + 버튼) */
  function frRepaint(wrap, tk) {
    if (!wrap) return;
    wrap.innerHTML = '';
    frPaintTicketBlock(wrap, tk);
  }
  function frAppendBot(html) { var m = addMsg(html, 'bot'); try { logTurn('assistant', plainOf(html)); } catch (e) {} scrollToMsg(m); return m; }
  function frTicketBlock(tk) {
    if (ROOM !== 'friends') return;
    var wrap = el('div', 'sechat-blk sechat-fr-tk');
    wrap.id = 'sechatFrTk';
    wrap.setAttribute('data-tk', tk);
    bodyEl.appendChild(wrap);
    frPaintTicketBlock(wrap, tk);
  }
  function frPaintTicketBlock(wrap, tk) {
    var L = frT();
    var kind = frKind(frTicket());
    if (kind === 'unknown') kind = 'zero';
    var t = frTicket() || {};
    var note = '', btns = [];
    function B(label, fn) { btns.push({ label: label, fn: fn }); }
    if (kind === 'locked') {
      note = L.notVip;
      B(L.btnUnlock, function () { runAct('room:gift'); });
    } else if (tk === 'tk:more') {
      if (kind === 'zero') { note = L.needRef; B(L.btnCopy, frDoCopy); }
      else if (kind === 'ready') { note = L.upgNow; B(L.btnUp, function (b) { frDoUpgrade(wrap, b); }); B(L.btnCopy, frDoCopy); }
      else if (kind === 'next') { note = L.upgNextNow.replace('{next}', String(t.nextLimit || 23)); B(L.btnUp, function (b) { frDoUpgrade(wrap, b); }); B(L.btnCopy, frDoCopy); }
      else if (kind === 'wait') { note = L.needProgress; B(L.btnName, frGoNameplate); B(L.btnCopy, frDoCopy); }
      else { note = L.max; B(L.btnCopy, frDoCopy); }
    } else if (tk === 'tk:use') {
      if (kind !== 'locked') note = L.ticketNow.replace('{limit}', String(t.limit || 3)).replace('{used}', String(t.usedCount || 0)).replace('{left}', String(t.remaining != null ? t.remaining : Math.max(0, (Number(t.limit) || 3) - (Number(t.usedCount) || 0))));
      if (kind === 'ready' || kind === 'next') B(L.btnUp, function (b) { frDoUpgrade(wrap, b); });
      B(L.btnCopy, frDoCopy);
      B(L.btnName, frGoNameplate);
    } else if (tk === 'tk:name') {
      note = L.nameNote;
      B(L.btnName, frGoNameplate);
      if (kind === 'ready' || kind === 'next') B(L.btnUp, function (b) { frDoUpgrade(wrap, b); });
      else B(L.btnCopy, frDoCopy);
    } else if (tk === 'tk:playbook') {
      note = L.playbookNote;
      B(L.btnName, frGoNameplate);
      if (kind === 'ready' || kind === 'next') B(L.btnUp, function (b) { frDoUpgrade(wrap, b); });
      B(L.btnCopy, frDoCopy);
    } else if (tk === 'tk:max') {
      if (kind === 'max') { note = L.max; B(L.btnCopy, frDoCopy); }
      else {
        note = L.maxNote.replace('{limit}', String(t.limit || 3));
        if (kind === 'ready' || kind === 'next') B(L.btnUp, function (b) { frDoUpgrade(wrap, b); });
        else { B(L.btnCopy, frDoCopy); B(L.btnName, frGoNameplate); }
      }
    }
    if (note) wrap.appendChild(el('div', 'sechat-fr-note', note));
    if (btns.length) {
      var acts = el('div', 'sechat-fr-acts');
      for (var i = 0; i < btns.length; i++) {
        (function (it, idx) {
          var bt = el('button', 'sechat-fr-btn' + (idx === 0 ? ' primary' : ''));
          bt.type = 'button';
          bt.textContent = it.label;
          bt.addEventListener('click', function () { it.fn(bt); });
          acts.appendChild(bt);
        })(btns[i], i);
      }
      wrap.appendChild(acts);
    }
  }
  function frCopyFallback(txt) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.top = '0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }
  function frDoCopy() {
    var L = frT();
    var url = (window.SEFriend && typeof window.SEFriend.shareUrl === 'function') ? window.SEFriend.shareUrl() : '';
    function say(ok) { frAppendBot(escapeHtml(ok ? L.copied : L.copyFail)); }
    try {
      if (window.SEFRIEND_PAGE && typeof window.SEFRIEND_PAGE.copyLink === 'function') {
        window.SEFRIEND_PAGE.copyLink(function (ok) { say(!!ok); });
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText && url) {
        navigator.clipboard.writeText(url).then(function () { say(true); }, function () { say(frCopyFallback(url)); });
        return;
      }
      say(url ? frCopyFallback(url) : false);
    } catch (e) { say(false); }
  }
  function frGoNameplate() {
    closePanel();
    try {
      if (window.SEFRIEND_PAGE && typeof window.SEFRIEND_PAGE.focusNameplate === 'function') { window.SEFRIEND_PAGE.focusNameplate(); return; }
      var inp = document.getElementById('spName');
      var card = document.getElementById('ticketCard') || inp;
      if (card) { try { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e1) {} }
      if (inp) window.setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e2) {} }, 420);
    } catch (e) {}
  }
  function frDoUpgrade(wrap, btn) {
    if (FR.busy) return;
    FR.busy = true;
    var L = frT();
    if (btn) { btn.disabled = true; btn.textContent = L.upgrading; }
    var done = function (j) {
      FR.busy = false;
      if (j && j.ok) {
        FR.ticket = j;
        frSyncNudge();
        var msg = L.upgDone.replace('{limit}', String(j.limit || ''));
        if (Number(j.stage) >= 3) msg += ' ' + L.max;
        frAppendBot(escapeHtml(msg));
        frRepaint(wrap, 'tk:more');
        return;
      }
      var err = (j && j.error) || '';
      if (j && j.limit) { FR.ticket = j; frSyncNudge(); }
      if (err === 'need_referral') frAppendBot(escapeHtml(L.needRef));
      else if (err === 'need_progress') frAppendBot(escapeHtml(L.needProgress));
      else if (err === 'max_stage') frAppendBot(escapeHtml(L.max));
      else frAppendBot(escapeHtml(L.upgFail));
      frRepaint(wrap, 'tk:more');
    };
    try {
      if (window.SEFRIEND_PAGE && typeof window.SEFRIEND_PAGE.upgrade === 'function') {
        window.SEFRIEND_PAGE.upgrade().then(done, function () { done(null); });
        return;
      }
      var code = (window.SEFriend && window.SEFriend.code) ? window.SEFriend.code() : '';
      var t = frTicket() || {};
      window.SEFriend.post('/friends/upgrade', { code: code, sponsorName: t.sponsorName || '', sponsorUrl: t.sponsorUrl || '' }).then(done, function () { done(null); });
    } catch (e) { done(null); }
  }



  /* ── 상담 접수(양쪽 요약) 15개국어 사전 — se-chat.js 위젯 전용 ── */
  var LEAD_L10N = {"ko":{"cta":"📩 상담 접수 · 예약·견적 받기","title":"상담 접수 — 예약·견적 확정","desc":"이메일을 남겨 주시면 지금까지 나눈 상담 내용과 함께 담당자에게 바로 전달됩니다.","name":"이름","nameP":"예: 지니","email":"이메일 (회신받을 곳)","emailP":"you@example.com","phone":"연락처 (선택)","phoneP":"예: 010-1234-5678","topic":"원하는 품목·목적","topicP":"예: 크리스탈 완전체 · 에볼브 톡 · 무료 리포트","when":"희망 일정·수량 (선택)","whenP":"예: 이번 주 / 1개","consent":"개인정보 수집·이용에 동의합니다 (상담 응대 목적)","copyOpt":"내 상담 요약도 받아 보기","submit":"상담 접수하기","sending":"접수 중…","req":"이메일 주소와 개인정보 동의를 확인해 주세요.","err":"전송이 잠시 지연되었습니다. 잠시 후 다시 시도해 주세요.","okT":"접수되었습니다.","okD":"담당자가 남겨 주신 이메일로 곧 연락드리겠습니다. 아래 내 상담 요약을 복사하거나 저장해 두세요.","sumTitle":"내 상담 요약","copy":"복사","copied":"복사되었습니다","save":"저장 (.txt)","emailSent":"확인 메일을 {email}로 보냈습니다.","rSubject":"상담 접수 확인","rAck":"접수되었습니다. 담당자가 {email}로 곧 연락드리겠습니다. 감사합니다.","rName":"이름","rTopic":"문의","rTime":"접수 일시","rReply":"안녕하세요 {name}님, 문의 주셔서 감사합니다.\n남겨 주신 \"{topic}\" 건을 확인했습니다. 말씀하신 이메일로 담당자가 자세한 안내와 일정을 곧 보내 드리겠습니다.\n감사합니다.","rNone":"상담 내용이 접수되었습니다.","rSum":"상담 핵심 요점","rTranscript":"전체 대화 전문 (고객 ↔ AI)"},"en":{"cta":"📩 Leave your email · confirm booking/quote","title":"Enquiry intake — booking & quote confirmation","desc":"Leave your email and the whole conversation so far goes straight to our team.","name":"Name","nameP":"e.g. Jinny","email":"Email (where we reply)","emailP":"you@example.com","phone":"Phone (optional)","phoneP":"e.g. +82 10-1234-5678","topic":"What you want / purpose","topicP":"e.g. Crystal Complete · Evolve Talk · free report","when":"Preferred date / quantity (optional)","whenP":"e.g. this week / 1 site","consent":"I agree to the collection and use of my personal data (to answer this enquiry)","copyOpt":"Also show my enquiry summary","submit":"Send my enquiry","sending":"Sending…","req":"Please check your email address and the privacy consent.","err":"Sending was delayed. Please try again in a moment.","okT":"Received.","okD":"Our team will contact you at the email you left shortly. Copy or save 'My enquiry summary' below.","sumTitle":"My enquiry summary","copy":"Copy","copied":"Copied","save":"Save (.txt)","emailSent":"A confirmation email was sent to {email}.","rSubject":"Enquiry received","rAck":"We have received your enquiry. Our team will contact you at {email} shortly. Thank you.","rName":"Name","rTopic":"Topic","rTime":"Received","rReply":"Hello {name}, thank you for your message.\nWe have received your enquiry about \"{topic}\" and will send you the details and schedule at the email you left.\nBest regards,","rNone":"Your enquiry has been received.","rSum":"Key points of your enquiry","rTranscript":"Full conversation transcript (customer ↔ AI)"},"ja":{"cta":"📩 相談受付 · 予約・見積の確定","title":"相談受付 — 予約・見積の確定","desc":"メールアドレスをご記入いただくと、これまでの相談内容とあわせて担当者へすぐに届きます。","name":"お名前","nameP":"例：ジニ","email":"メールアドレス（ご返信先）","emailP":"you@example.com","phone":"電話番号（任意）","phoneP":"例：090-1234-5678","topic":"ご希望の品目・目的","topicP":"例：クリスタル完全版 · Evolve Talk · AI推薦適合度精密分析レポート","when":"ご希望の日程・数量（任意）","whenP":"例：今週 / 1件","consent":"個人情報の収集・利用に同意します（お問い合わせ対応のため）","copyOpt":"自分の相談要約も受け取る","submit":"相談を送信する","sending":"送信中…","req":"メールアドレスと個人情報の同意をご確認ください。","err":"送信が遅れています。しばらくしてからもう一度お試しください。","okT":"受け付けました。","okD":"担当者より、ご記入いただいたメールアドレスへ折り返しご連絡いたします。下の「相談要約」をコピーまたは保存してください。","sumTitle":"相談要約","copy":"コピー","copied":"コピーしました","save":"保存 (.txt)","emailSent":"確認メールを {email} へ送信しました。","rSubject":"お問い合わせ受付","rAck":"お問い合わせを受け付けました。担当者より {email} 宛に折り返しご連絡いたします。ありがとうございます。","rName":"お名前","rTopic":"お問い合わせ","rTime":"受付日時","rReply":"{name}様、お問い合わせいただきありがとうございます。\n「{topic}」の件、承りました。ご記入いただいたメールアドレスへ、担当より詳しいご案内と日程をお送りします。\nよろしくお願いいたします。","rNone":"お問い合わせを受け付けました。","rSum":"ご相談の要点","rTranscript":"全会話の全文（お客様 ↔ AI）"},"zh":{"cta":"📩 留下邮箱 · 确认预约/报价","title":"咨询登记 — 确认预约与报价","desc":"留下邮箱，之前的咨询内容会一并直接发送给我们的专员。","name":"姓名","nameP":"例：Jinny","email":"邮箱（回复用）","emailP":"you@example.com","phone":"电话（选填）","phoneP":"例：+86 138-0000-0000","topic":"想要的产品/目的","topicP":"例：水晶名片完整版 · Evolve Talk · AI 推荐适配度精密分析报告","when":"期望时间/数量（选填）","whenP":"例：本周 / 1个","consent":"我同意收集和使用我的个人信息（用于回复咨询）","copyOpt":"同时查看我的咨询摘要","submit":"提交咨询","sending":"提交中…","req":"请检查邮箱地址并勾选隐私同意。","err":"发送稍有延迟，请稍后再试。","okT":"已收到。","okD":"专员会尽快通过您留下的邮箱联系您。请复制或保存下方的“我的咨询摘要”。","sumTitle":"我的咨询摘要","copy":"复制","copied":"已复制","save":"保存 (.txt)","emailSent":"确认邮件已发送至 {email}。","rSubject":"已收到您的咨询","rAck":"我们已收到您的咨询，工作人员会尽快通过 {email} 与您联系。谢谢。","rName":"姓名","rTopic":"咨询内容","rTime":"接收时间","rReply":"{name}您好，感谢您的咨询。\n您咨询的“{topic}”我们已收到，稍后会通过您留下的邮箱发送详细说明和时间安排。\n谢谢。","rNone":"您的咨询已收到。","rSum":"咨询要点","rTranscript":"完整对话全文（客户 ↔ AI）"},"es":{"cta":"📩 Deja tu correo · confirma reserva/presupuesto","title":"Registro de consulta — confirmación de reserva y presupuesto","desc":"Deja tu correo y toda la conversación llegará directamente a nuestro equipo.","name":"Nombre","nameP":"p. ej. Jinny","email":"Correo (donde respondemos)","emailP":"you@example.com","phone":"Teléfono (opcional)","phoneP":"p. ej. +34 600 000 000","topic":"Qué desea / finalidad","topicP":"p. ej. Crystal Completo · Evolve Talk · informe gratis","when":"Fecha / cantidad preferida (opcional)","whenP":"p. ej. esta semana / 1","consent":"Acepto la recogida y el uso de mis datos personales (para responder esta consulta)","copyOpt":"Ver también el resumen de mi consulta","submit":"Enviar mi consulta","sending":"Enviando…","req":"Revisa tu correo y el consentimiento de privacidad.","err":"El envío se ha retrasado. Inténtalo de nuevo en un momento.","okT":"Recibido.","okD":"Nuestro equipo te contactará en el correo que dejaste en breve. Copia o guarda «Resumen de mi consulta» abajo.","sumTitle":"Resumen de mi consulta","copy":"Copiar","copied":"Copiado","save":"Guardar (.txt)","emailSent":"Se ha enviado un correo de confirmación a {email}.","rSubject":"Consulta recibida","rAck":"Hemos recibido su consulta. Nuestro equipo le contactará en {email} en breve. Gracias.","rName":"Nombre","rTopic":"Consulta","rTime":"Recibido","rReply":"Hola {name}, gracias por su mensaje.\nHemos recibido su consulta sobre «{topic}» y le enviaremos los detalles y la fecha al correo que nos dejó.\nSaludos cordiales.","rNone":"Su consulta ha sido recibida.","rSum":"Puntos clave de tu consulta","rTranscript":"Transcripción completa de la conversación (cliente ↔ IA)"},"fr":{"cta":"📩 Laissez votre e-mail · confirmez réservation/devis","title":"Prise de contact — confirmation de réservation et de devis","desc":"Laissez votre e-mail : toute la conversation arrive directement à notre équipe.","name":"Nom","nameP":"ex. Jinny","email":"E-mail (pour la réponse)","emailP":"you@example.com","phone":"Téléphone (facultatif)","phoneP":"ex. +33 6 00 00 00 00","topic":"Ce que vous voulez / objectif","topicP":"ex. Crystal Complet · Evolve Talk · rapport gratuit","when":"Date / quantité souhaitée (facultatif)","whenP":"ex. cette semaine / 1","consent":"J’accepte la collecte et l’utilisation de mes données personnelles (pour répondre à cette demande)","copyOpt":"Voir aussi le résumé de ma demande","submit":"Envoyer ma demande","sending":"Envoi…","req":"Vérifiez votre adresse e-mail et le consentement.","err":"L’envoi a été retardé. Réessayez dans un instant.","okT":"Bien reçu.","okD":"Notre équipe vous contactera bientôt à l’adresse laissée. Copiez ou enregistrez « Résumé de ma demande » ci-dessous.","sumTitle":"Résumé de ma demande","copy":"Copier","copied":"Copié","save":"Enregistrer (.txt)","emailSent":"Un e-mail de confirmation a été envoyé à {email}.","rSubject":"Demande reçue","rAck":"Nous avons bien reçu votre demande. Notre équipe vous contactera à {email} très vite. Merci.","rName":"Nom","rTopic":"Demande","rTime":"Reçu le","rReply":"Bonjour {name}, merci pour votre message.\nNous avons bien reçu votre demande concernant « {topic} » et vous enverrons les détails et le planning à l’adresse indiquée.\nCordialement.","rNone":"Votre demande a bien été reçue.","rSum":"Points clés de votre demande","rTranscript":"Transcription complète de la conversation (client ↔ IA)"},"hi":{"cta":"📩 ईमेल छोड़ें · बुकिंग/कोटेशन की पुष्टि पाएँ","title":"पूछताछ दर्ज करें — बुकिंग व कोटेशन की पुष्टि","desc":"अपना ईमेल छोड़ें — अब तक की पूरी बातचीत सीधे हमारी टीम तक पहुँचेगी।","name":"नाम","nameP":"जैसे: जिनी","email":"ईमेल (जवाब के लिए)","emailP":"you@example.com","phone":"फ़ोन (वैकल्पिक)","phoneP":"जैसे: +91 98765 43210","topic":"आप क्या चाहते हैं / उद्देश्य","topicP":"जैसे: क्रिस्टल कम्प्लीट · Evolve Talk · मुफ़्त रिपोर्ट","when":"पसंदीदा तारीख / मात्रा (वैकल्पिक)","whenP":"जैसे: इस सप्ताह / 1","consent":"मैं अपनी व्यक्तिगत जानकारी के संग्रह और उपयोग से सहमत हूँ (इस पूछताछ का उत्तर देने के लिए)","copyOpt":"मेरी पूछताछ का सार भी दिखाएँ","submit":"पूछताछ भेजें","sending":"भेजा जा रहा है…","req":"कृपया ईमेल पता और गोपनीयता सहमति जाँचें।","err":"भेजने में देरी हुई है। कुछ पल बाद फिर प्रयास करें।","okT":"प्राप्त हुआ।","okD":"हमारी टीम जल्द ही आपके छोड़े गए ईमेल पर संपर्क करेगी। नीचे दिया गया 'मेरी पूछताछ का सार' कॉपी या सेव कर लें।","sumTitle":"मेरी पूछताछ का सार","copy":"कॉपी","copied":"कॉपी हो गया","save":"सेव करें (.txt)","emailSent":"पुष्टि ईमेल {email} पर भेजा गया है।","rSubject":"पूछताछ प्राप्त हुई","rAck":"आपकी पूछताछ मिल गई है। हमारी टीम जल्द ही {email} पर आपसे संपर्क करेगी। धन्यवाद।","rName":"नाम","rTopic":"विषय","rTime":"प्राप्त समय","rReply":"नमस्ते {name}, संपर्क करने के लिए धन्यवाद।\n“{topic}” के बारे में आपका अनुरोध हमें मिल गया है। हम आपके ईमेल पर विस्तृत जानकारी और समय-सूची भेज देंगे।\nसादर,","rNone":"आपकी पूछताछ प्राप्त हो गई है।","rSum":"आपकी पूछताछ के मुख्य बिंदु","rTranscript":"पूरी बातचीत का पूरा लेख (ग्राहक ↔ AI)"},"de":{"cta":"📩 E-Mail hinterlassen · Buchung/Angebot bestätigen","title":"Anfrage erfassen — Buchung & Angebot bestätigen","desc":"Hinterlassen Sie Ihre E-Mail – das ganze bisherige Gespräch geht direkt an unser Team.","name":"Name","nameP":"z. B. Jinny","email":"E-Mail (für die Antwort)","emailP":"you@example.com","phone":"Telefon (optional)","phoneP":"z. B. +49 151 00000000","topic":"Was Sie möchten / Zweck","topicP":"z. B. Crystal Komplett · Evolve Talk · kostenloser Bericht","when":"Wunschtermin / Menge (optional)","whenP":"z. B. diese Woche / 1","consent":"Ich stimme der Erhebung und Nutzung meiner Daten zu (zur Beantwortung dieser Anfrage)","copyOpt":"Auch meine Anfrage-Zusammenfassung anzeigen","submit":"Anfrage senden","sending":"Wird gesendet…","req":"Bitte E-Mail-Adresse und Datenschutz-Einwilligung prüfen.","err":"Der Versand wurde verzögert. Bitte gleich noch einmal versuchen.","okT":"Erhalten.","okD":"Unser Team meldet sich in Kürze unter der angegebenen E-Mail. Kopieren oder speichern Sie unten „Meine Anfrage-Zusammenfassung“.","sumTitle":"Meine Anfrage-Zusammenfassung","copy":"Kopieren","copied":"Kopiert","save":"Speichern (.txt)","emailSent":"Eine Bestätigungs-E-Mail wurde an {email} gesendet.","rSubject":"Anfrage erhalten","rAck":"Wir haben Ihre Anfrage erhalten. Unser Team meldet sich in Kürze unter {email}. Vielen Dank.","rName":"Name","rTopic":"Anfrage","rTime":"Eingegangen","rReply":"Hallo {name}, vielen Dank für Ihre Nachricht.\nIhre Anfrage zu „{topic}“ ist bei uns eingegangen. Wir senden Ihnen Details und Termin an die angegebene E-Mail-Adresse.\nMit freundlichen Grüßen,","rNone":"Ihre Anfrage ist eingegangen.","rSum":"Kernpunkte Ihrer Anfrage","rTranscript":"Vollständiges Gesprächsprotokoll (Kunde ↔ KI)"},"ar":{"cta":"📩 اترك بريدك · أكّد الحجز/عرض السعر","title":"تسجيل الاستفسار — تأكيد الحجز وعرض السعر","desc":"اترك بريدك الإلكتروني، وستصل المحادثة كاملة إلى فريقنا مباشرة.","name":"الاسم","nameP":"مثال: جيني","email":"البريد الإلكتروني (للرد)","emailP":"you@example.com","phone":"الهاتف (اختياري)","phoneP":"مثال: +966 5x xxx xxxx","topic":"ما تريده / الغرض","topicP":"مثال: كريستال الكاملة · Evolve Talk · تقرير مجاني","when":"الموعد / الكمية المفضلة (اختياري)","whenP":"مثال: هذا الأسبوع / 1","consent":"أوافق على جمع واستخدام بياناتي الشخصية (للرد على هذا الاستفسار)","copyOpt":"عرض ملخص استفساري أيضاً","submit":"إرسال الاستفسار","sending":"جارٍ الإرسال…","req":"يرجى التحقق من البريد الإلكتروني والموافقة على الخصوصية.","err":"تأخر الإرسال قليلاً. حاول مرة أخرى بعد لحظة.","okT":"تم الاستلام.","okD":"سيتواصل فريقنا معك قريباً على البريد الذي تركته. انسخ أو احفظ «ملخص استفساري» أدناه.","sumTitle":"ملخص استفساري","copy":"نسخ","copied":"تم النسخ","save":"حفظ (.txt)","emailSent":"تم إرسال بريد تأكيد إلى {email}.","rSubject":"تم استلام استفسارك","rAck":"لقد استلمنا استفسارك، وسيتواصل معك فريقنا قريباً عبر {email}. شكراً لك.","rName":"الاسم","rTopic":"الاستفسار","rTime":"وقت الاستلام","rReply":"مرحباً {name}، شكراً لتواصلك معنا.\nلقد استلمنا استفسارك بخصوص «{topic}» وسنرسل لك التفاصيل والموعد إلى البريد الذي تركته.\nمع أطيب التحيات،","rNone":"تم استلام استفسارك.","rSum":"أهم نقاط استفسارك","rTranscript":"النص الكامل للمحادثة (العميل ↔ الذكاء الاصطناعي)"},"pt":{"cta":"📩 Deixe o seu e-mail · confirme reserva/orçamento","title":"Registo de consulta — confirmação de reserva e orçamento","desc":"Deixe o seu e-mail e toda a conversa chega diretamente à nossa equipa.","name":"Nome","nameP":"ex.: Jinny","email":"E-mail (para resposta)","emailP":"you@example.com","phone":"Telefone (opcional)","phoneP":"ex.: +351 900 000 000","topic":"O que pretende / objetivo","topicP":"ex.: Crystal Completo · Evolve Talk · relatório grátis","when":"Data / quantidade preferida (opcional)","whenP":"ex.: esta semana / 1","consent":"Aceito a recolha e utilização dos meus dados pessoais (para responder a esta consulta)","copyOpt":"Ver também o resumo da minha consulta","submit":"Enviar consulta","sending":"A enviar…","req":"Verifique o e-mail e o consentimento de privacidade.","err":"O envio atrasou-se. Tente novamente dentro de momentos.","okT":"Recebido.","okD":"A nossa equipa entrará em contacto no e-mail que deixou em breve. Copie ou guarde «Resumo da minha consulta» abaixo.","sumTitle":"Resumo da minha consulta","copy":"Copiar","copied":"Copiado","save":"Guardar (.txt)","emailSent":"Foi enviado um e-mail de confirmação para {email}.","rSubject":"Consulta recebida","rAck":"Recebemos a sua consulta. A nossa equipa entrará em contacto em {email} em breve. Obrigado.","rName":"Nome","rTopic":"Assunto","rTime":"Recebido em","rReply":"Olá {name}, obrigado pela sua mensagem.\nRecebemos a sua consulta sobre “{topic}” e enviaremos os detalhes e o prazo para o e-mail que deixou.\nAtenciosamente,","rNone":"A sua consulta foi recebida.","rSum":"Pontos principais da sua consulta","rTranscript":"Transcrição completa da conversa (cliente ↔ IA)"},"it":{"cta":"📩 Lascia la tua email · conferma prenotazione/preventivo","title":"Registrazione richiesta — conferma di prenotazione e preventivo","desc":"Lascia la tua email: tutta la conversazione arriva subito al nostro team.","name":"Nome","nameP":"es. Jinny","email":"Email (per la risposta)","emailP":"you@example.com","phone":"Telefono (facoltativo)","phoneP":"es. +39 333 000 0000","topic":"Cosa desideri / scopo","topicP":"es. Crystal Completo · Evolve Talk · report gratuito","when":"Data / quantità preferita (facoltativo)","whenP":"es. questa settimana / 1","consent":"Accetto la raccolta e l’uso dei miei dati personali (per rispondere a questa richiesta)","copyOpt":"Mostra anche il riepilogo della mia richiesta","submit":"Invia la richiesta","sending":"Invio…","req":"Controlla l’indirizzo email e il consenso privacy.","err":"L’invio è in ritardo. Riprova tra un momento.","okT":"Ricevuto.","okD":"Il nostro team ti contatterà presto all’email lasciata. Copia o salva «Riepilogo della mia richiesta» qui sotto.","sumTitle":"Riepilogo della mia richiesta","copy":"Copia","copied":"Copiato","save":"Salva (.txt)","emailSent":"Abbiamo inviato un’email di conferma a {email}.","rSubject":"Richiesta ricevuta","rAck":"Abbiamo ricevuto la tua richiesta. Il nostro team ti contatterà a {email} a breve. Grazie.","rName":"Nome","rTopic":"Richiesta","rTime":"Ricevuta il","rReply":"Ciao {name}, grazie per il tuo messaggio.\nAbbiamo ricevuto la tua richiesta su «{topic}» e ti invieremo dettagli e calendario all’indirizzo indicato.\nCordiali saluti,","rNone":"La tua richiesta è stata ricevuta.","rSum":"Punti chiave della tua richiesta","rTranscript":"Trascrizione completa della conversazione (cliente ↔ IA)"},"th":{"cta":"📩 ฝากอีเมล · ยืนยันการจอง/ใบเสนอราคา","title":"ลงทะเบียนสอบถาม — ยืนยันการจองและใบเสนอราคา","desc":"ฝากอีเมลไว้ บทสนทนาทั้งหมดจะส่งตรงถึงทีมงานทันที","name":"ชื่อ","nameP":"เช่น จินนี่","email":"อีเมล (สำหรับตอบกลับ)","emailP":"you@example.com","phone":"โทรศัพท์ (ไม่บังคับ)","phoneP":"เช่น +66 80 000 0000","topic":"สิ่งที่ต้องการ / วัตถุประสงค์","topicP":"เช่น คริสตัลฉบับสมบูรณ์ · Evolve Talk · รายงานฟรี","when":"วันที่ / จำนวนที่ต้องการ (ไม่บังคับ)","whenP":"เช่น สัปดาห์นี้ / 1","consent":"ฉันยินยอมให้เก็บและใช้ข้อมูลส่วนบุคคล (เพื่อตอบคำถามนี้)","copyOpt":"แสดงสรุปคำถามของฉันด้วย","submit":"ส่งคำถาม","sending":"กำลังส่ง…","req":"กรุณาตรวจสอบอีเมลและการยินยอมข้อมูลส่วนบุคคล","err":"การส่งล่าช้าเล็กน้อย กรุณาลองใหม่อีกครั้ง","okT":"ได้รับแล้ว","okD":"ทีมงานจะติดต่อกลับทางอีเมลที่คุณฝากไว้โดยเร็ว กรุณาคัดลอกหรือบันทึก “สรุปคำถามของฉัน” ด้านล่าง","sumTitle":"สรุปคำถามของฉัน","copy":"คัดลอก","copied":"คัดลอกแล้ว","save":"บันทึก (.txt)","emailSent":"ส่งอีเมลยืนยันไปที่ {email} แล้ว","rSubject":"ได้รับคำถามแล้ว","rAck":"เราได้รับคำถามของคุณแล้ว ทีมงานจะติดต่อกลับที่ {email} โดยเร็ว ขอบคุณ","rName":"ชื่อ","rTopic":"เรื่องที่สอบถาม","rTime":"เวลาที่รับ","rReply":"สวัสดี {name} ขอบคุณที่ติดต่อเรา\nเราได้รับคำถามเรื่อง “{topic}” แล้ว จะส่งรายละเอียดและกำหนดการไปยังอีเมลที่คุณให้ไว้\nขอบคุณ","rNone":"ได้รับคำถามของคุณแล้ว","rSum":"ประเด็นสำคัญของคำถาม","rTranscript":"บทสนทนาฉบับเต็ม (ลูกค้า ↔ AI)"},"id":{"cta":"📩 Tinggalkan email · konfirmasi booking/penawaran","title":"Pendaftaran pertanyaan — konfirmasi booking & penawaran","desc":"Tinggalkan email Anda dan seluruh percakapan langsung dikirim ke tim kami.","name":"Nama","nameP":"mis. Jinny","email":"Email (untuk balasan)","emailP":"you@example.com","phone":"Telepon (opsional)","phoneP":"mis. +62 812 0000 0000","topic":"Yang diinginkan / tujuan","topicP":"mis. Crystal Lengkap · Evolve Talk · laporan gratis","when":"Tanggal / jumlah (opsional)","whenP":"mis. minggu ini / 1","consent":"Saya setuju pengumpulan dan penggunaan data pribadi saya (untuk menjawab pertanyaan ini)","copyOpt":"Tampilkan juga ringkasan pertanyaan saya","submit":"Kirim pertanyaan","sending":"Mengirim…","req":"Periksa alamat email dan persetujuan privasi.","err":"Pengiriman tertunda. Coba lagi sebentar lagi.","okT":"Diterima.","okD":"Tim kami akan menghubungi Anda di email yang ditinggalkan segera. Salin atau simpan \"Ringkasan pertanyaan saya\" di bawah.","sumTitle":"Ringkasan pertanyaan saya","copy":"Salin","copied":"Tersalin","save":"Simpan (.txt)","emailSent":"Email konfirmasi telah dikirim ke {email}.","rSubject":"Pertanyaan diterima","rAck":"Kami telah menerima pertanyaan Anda. Tim kami akan menghubungi Anda di {email} segera. Terima kasih.","rName":"Nama","rTopic":"Pertanyaan","rTime":"Diterima","rReply":"Halo {name}, terima kasih atas pesan Anda.\nKami telah menerima pertanyaan tentang “{topic}” dan akan mengirim detail serta jadwal ke email yang Anda tinggalkan.\nSalam hangat,","rNone":"Pertanyaan Anda sudah kami terima.","rSum":"Poin penting pertanyaan Anda","rTranscript":"Transkrip percakapan lengkap (pelanggan ↔ AI)"},"vi":{"cta":"📩 Để lại email · xác nhận đặt lịch/báo giá","title":"Đăng ký tư vấn — xác nhận đặt lịch & báo giá","desc":"Để lại email, toàn bộ cuộc trò chuyện sẽ được gửi ngay tới đội ngũ của chúng tôi.","name":"Tên","nameP":"vd: Jinny","email":"Email (để trả lời)","emailP":"you@example.com","phone":"Điện thoại (tùy chọn)","phoneP":"vd: +84 90 000 0000","topic":"Bạn muốn gì / mục đích","topicP":"vd: Crystal Trọn Gói · Evolve Talk · báo cáo miễn phí","when":"Thời gian / số lượng (tùy chọn)","whenP":"vd: tuần này / 1","consent":"Tôi đồng ý thu thập và sử dụng dữ liệu cá nhân của mình (để trả lời yêu cầu này)","copyOpt":"Hiển thị bản tóm tắt yêu cầu của tôi","submit":"Gửi yêu cầu","sending":"Đang gửi…","req":"Vui lòng kiểm tra email và đồng ý bảo mật.","err":"Gửi hơi chậm. Vui lòng thử lại sau giây lát.","okT":"Đã nhận.","okD":"Đội ngũ sẽ liên hệ với bạn qua email đã để lại trong thời gian sớm nhất. Hãy sao chép hoặc lưu “Tóm tắt yêu cầu của tôi” bên dưới.","sumTitle":"Tóm tắt yêu cầu của tôi","copy":"Sao chép","copied":"Đã sao chép","save":"Lưu (.txt)","emailSent":"Đã gửi email xác nhận tới {email}.","rSubject":"Đã nhận yêu cầu","rAck":"Chúng tôi đã nhận được yêu cầu của bạn. Đội ngũ sẽ liên hệ với bạn qua {email} trong thời gian sớm nhất. Cảm ơn.","rName":"Tên","rTopic":"Nội dung","rTime":"Thời gian nhận","rReply":"Xin chào {name}, cảm ơn bạn đã liên hệ.\nChúng tôi đã nhận được yêu cầu về “{topic}” và sẽ gửi thông tin chi tiết cùng lịch trình đến email bạn để lại.\nTrân trọng,","rNone":"Yêu cầu của bạn đã được ghi nhận.","rSum":"Điểm chính trong yêu cầu của bạn","rTranscript":"Toàn bộ nội dung hội thoại (khách hàng ↔ AI)"},"nl":{"cta":"📩 Laat je e-mail achter · bevestig boeking/offerte","title":"Aanvraag vastleggen — boeking & offerte bevestigen","desc":"Laat je e-mail achter en het hele gesprek gaat direct naar ons team.","name":"Naam","nameP":"bijv. Jinny","email":"E-mail (voor het antwoord)","emailP":"you@example.com","phone":"Telefoon (optioneel)","phoneP":"bijv. +31 6 00000000","topic":"Wat je wilt / doel","topicP":"bijv. Crystal Compleet · Evolve Talk · gratis rapport","when":"Gewenste datum / aantal (optioneel)","whenP":"bijv. deze week / 1","consent":"Ik stem in met het verzamelen en gebruiken van mijn persoonsgegevens (om deze aanvraag te beantwoorden)","copyOpt":"Ook mijn aanvraagoverzicht tonen","submit":"Aanvraag versturen","sending":"Versturen…","req":"Controleer je e-mailadres en de privacy-toestemming.","err":"Verzenden duurde even. Probeer het zo opnieuw.","okT":"Ontvangen.","okD":"Ons team neemt binnenkort contact met je op via het opgegeven e-mailadres. Kopieer of bewaar hieronder ‘Mijn aanvraagoverzicht’.","sumTitle":"Mijn aanvraagoverzicht","copy":"Kopiëren","copied":"Gekopieerd","save":"Opslaan (.txt)","emailSent":"Er is een bevestigingsmail naar {email} gestuurd.","rSubject":"Aanvraag ontvangen","rAck":"We hebben je aanvraag ontvangen. Ons team neemt binnenkort contact met je op via {email}. Bedankt.","rName":"Naam","rTopic":"Vraag","rTime":"Ontvangen","rReply":"Hallo {name}, bedankt voor je bericht.\nWe hebben je aanvraag over “{topic}” ontvangen en sturen de details en planning naar het e-mailadres dat je hebt achtergelaten.\nMet vriendelijke groet,","rNone":"Je aanvraag is ontvangen.","rSum":"Kernpunten van je aanvraag","rTranscript":"Volledig gespreksverslag (klant ↔ AI)"}};
  var LEAD_LANGNAME = { ko:'Korean', en:'English', ja:'Japanese', zh:'Chinese', es:'Spanish', fr:'French', hi:'Hindi', de:'German', ar:'Arabic', pt:'Portuguese', it:'Italian', th:'Thai', id:'Indonesian', vi:'Vietnamese', nl:'Dutch' };

  function getContent() {
    var pack = PACKS[LANG] || EN;
    return pack[CTX] || pack.general;
  }

  /* ── 스타일 ───────────────────────────────────────────── */
  var CSS =
    '.sechat-root{position:fixed;right:0;bottom:0;left:0;z-index:90;pointer-events:none;font-family:inherit;color:#F2FBF7;line-height:1.5;text-align:left}' +
    '.sechat-root *,.sechat-root *::before,.sechat-root *::after{box-sizing:border-box}' +
    '.sechat-fab{pointer-events:auto;position:fixed;right:16px;bottom:calc(var(--sechat-bottom,16px) + env(safe-area-inset-bottom,0px));z-index:90;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px 0 12px;border-radius:999px;border:1px solid rgba(229,199,107,.6);background:linear-gradient(135deg,#0B4E3D 0%,#0E6B52 100%);color:#F2FBF7;font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.01em;box-shadow:0 12px 28px rgba(5,28,22,.34);cursor:pointer;transition:transform .15s ease,box-shadow .15s ease,background .15s ease}' +
    '.sechat-fab:hover{transform:translateY(-2px);box-shadow:0 16px 34px rgba(5,28,22,.42)}' +
    '.sechat-root[data-dodge="away"] .sechat-fab{opacity:0;visibility:hidden;pointer-events:none}' +
    '.sechat-fab:focus-visible{outline:2px solid #E5C76B;outline-offset:3px}' +
    '.sechat-fab svg{width:18px;height:18px;flex:0 0 auto;display:block}' +
    '.sechat-root[data-tone="lux"] .sechat-fab{min-height:38px;padding:0 14px 0 11px;font-size:11.5px;font-weight:700;letter-spacing:.08em;background:rgba(6,26,20,.72);border-color:rgba(212,175,55,.5);color:#F4EFE2;box-shadow:0 8px 22px rgba(0,0,0,.22);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}' +
    '.sechat-root[data-tone="lux"] .sechat-fab svg{width:15px;height:15px;opacity:.9}' +
    '.sechat-panel{pointer-events:auto;position:fixed;right:16px;bottom:calc(var(--sechat-bottom,16px) + env(safe-area-inset-bottom,0px));z-index:91;width:min(368px,calc(100vw - 24px));max-height:min(620px,calc(100vh - var(--sechat-bottom,16px) - 24px));max-height:min(620px,calc(100dvh - var(--sechat-bottom,16px) - 24px));display:flex;flex-direction:column;border-radius:18px;border:1px solid rgba(212,175,55,.4);background:#07261E;color:#F2FBF7;box-shadow:0 24px 60px rgba(2,14,10,.5);overflow:hidden;font-family:inherit;font-size:14px;line-height:1.55;text-align:left;animation:sechatIn .18s ease-out}' +
    '.sechat-panel[hidden]{display:none}' +
    '@keyframes sechatIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}' +
    '.sechat-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;background:linear-gradient(135deg,#0B4E3D,#093A2D);border-bottom:1px solid rgba(229,199,107,.24);flex:0 0 auto}' +
    '.sechat-brand{display:flex;flex-direction:column;gap:1px;min-width:0}' +
    '.sechat-brand strong{font-size:14px;font-weight:900;letter-spacing:-.01em;color:#F6F1E3}' +
    '.sechat-brand span{font-size:10.5px;color:#B5DCCE;letter-spacing:.04em}' +
    '.sechat-close{flex:0 0 auto;width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;border:1px solid rgba(242,251,247,.18);background:rgba(242,251,247,.06);color:#EAFBF3;font-size:16px;line-height:1;cursor:pointer;padding:0}' +
    '.sechat-close:hover{background:rgba(242,251,247,.14)}' +
    '.sechat-close:focus-visible{outline:2px solid #E5C76B;outline-offset:2px}' +
    '.sechat-body{flex:1 1 auto;min-height:0;padding:14px;overflow-y:auto;display:flex;flex-direction:column;gap:9px;background:#07261E;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}' +
    '.sechat-msg{max-width:94%;padding:10px 12px;border-radius:14px;font-size:13px;line-height:1.62;word-break:keep-all;overflow-wrap:anywhere}' +
    '.sechat-msg.bot{align-self:flex-start;border-top-left-radius:4px;background:rgba(234,251,243,.07);border:1px solid rgba(242,251,247,.12);color:#EAFBF3}' +
    '.sechat-msg.me{align-self:flex-end;border-bottom-right-radius:4px;background:#0E6B52;color:#F2FBF7;font-weight:700}' +
    '.sechat-msg b{color:#F6E7B8;font-weight:800}' +
    '.sechat-opts{display:flex;flex-direction:column;gap:7px;margin-top:2px}' +
    '.sechat-opt{display:flex;align-items:center;gap:9px;width:100%;text-align:left;padding:10px 12px;border-radius:12px;border:1px solid rgba(229,199,107,.28);background:rgba(234,251,243,.05);color:#F2FBF7;font-family:inherit;font-size:12.5px;font-weight:700;line-height:1.4;cursor:pointer;transition:background .15s ease,border-color .15s ease}' +
    '.sechat-opt:hover{background:rgba(229,199,107,.13);border-color:rgba(229,199,107,.55)}' +
    '.sechat-opt:focus-visible{outline:2px solid #E5C76B;outline-offset:2px}' +
    '.sechat-opt-n{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:19px;height:19px;border-radius:999px;background:rgba(229,199,107,.18);color:#F6E7B8;font-size:10.5px;font-weight:900;font-variant-numeric:tabular-nums}' +
    '.sechat-opt-t{flex:1 1 auto;min-width:0}' +
    '.sechat-opt-a{flex:0 0 auto;color:#E5C76B;font-weight:800}' +
    '.sechat-other{font-size:10.5px;letter-spacing:.05em;color:#8FBFAD;margin:8px 0 0;padding-top:8px;border-top:1px solid rgba(242,251,247,.09)}' +
    '.sechat-acts{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:94%}' +
    '.sechat-act{display:inline-flex;align-items:center;gap:4px;padding:8px 11px;border-radius:10px;border:1px solid rgba(229,199,107,.5);background:rgba(229,199,107,.12);color:#F6E7B8;font-family:inherit;font-size:12px;font-weight:800;line-height:1.35;text-decoration:none;cursor:pointer}' +
    '.sechat-act:hover{background:rgba(229,199,107,.22)}' +
    '.sechat-act:focus-visible{outline:2px solid #E5C76B;outline-offset:2px}' +
    '.sechat-act.primary{background:#E5C76B;border-color:#E5C76B;color:#14251E}' +
    '.sechat-act.primary:hover{background:#F0D98A}' +
    '.sechat-act--live{border-color:rgba(52,211,153,.6);background:rgba(52,211,153,.14);color:#D1FAE5}' +
    '.sechat-act--live:hover{background:rgba(52,211,153,.24);border-color:#34D399}' +
    '.sechat-foot{flex:0 0 auto;padding:8px 10px 10px;border-top:1px solid rgba(242,251,247,.08);background:#061F19}' +
    '.sechat-foot-live{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;min-height:44px;padding:10px 12px;border-radius:12px;border:1px solid rgba(52,211,153,.7);background:linear-gradient(135deg,#0B5C45 0%,#0E7A55 60%,#12A06A 100%);color:#F2FBF7;font-family:inherit;font-size:13px;font-weight:900;letter-spacing:-.01em;line-height:1.3;cursor:pointer;box-shadow:0 8px 20px rgba(3,18,13,.4);transition:background .15s ease,transform .15s ease}' +
    '.sechat-foot-live:hover{background:linear-gradient(135deg,#0E6B52 0%,#12916A 60%,#16B878 100%);border-color:#34D399;transform:translateY(-1px)}' +
    '.sechat-foot-live:active{transform:translateY(0)}' +
    '.sechat-foot-live:focus-visible{outline:2px solid #E5C76B;outline-offset:2px}' +
    '.sechat-foot-ic{flex:0 0 auto;font-size:15px;line-height:1;display:inline-block}' +
    '.sechat-foot-tx{min-width:0}' +
    '.sechat-foot-ar{flex:0 0 auto;color:#A7F3D0;font-weight:800}' +
    '.sechat-conv{display:flex;align-items:stretch;gap:6px;width:100%}' +
    '.sechat-conv .sechat-foot-live{flex:1 1 100%;width:auto}' +
    '.sechat-conv[data-multi="1"] .sechat-foot-live{flex:1 1 0;gap:4px;padding:9px 6px;font-size:12.5px;letter-spacing:-.03em;white-space:nowrap}' +
    '.sechat-conv[data-multi="1"] .sechat-foot-tx{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.sechat-conv[data-multi="1"] .sechat-foot-ar{display:none}' +
    '.sechat-conv-b{flex:1 1 0;min-width:0;min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:9px 6px;border-radius:12px;border:1px solid rgba(229,199,107,.55);background:rgba(229,199,107,.12);color:#F6E7B8;font-family:inherit;font-size:12.5px;font-weight:800;letter-spacing:-.02em;line-height:1.25;text-align:center;text-decoration:none;white-space:nowrap;cursor:pointer;box-shadow:0 8px 20px rgba(3,18,13,.25)}' +
    '.sechat-conv-b:hover{filter:brightness(1.08)}' +
    '.sechat-conv-b:focus-visible{outline:2px solid #E5C76B;outline-offset:2px}' +
    '.sechat-conv-b[hidden]{display:none}' +
    '.sechat-conv-ic{flex:0 0 auto;font-size:14px;line-height:1}' +
    '.sechat-conv-tx{min-width:0;overflow:hidden;text-overflow:ellipsis}' +
    '.sechat-conv-b--kakao{border-color:rgba(250,225,60,.65);background:rgba(250,225,60,.15);color:#FEF3A3}' +
    '.sechat-conv-b--kakao:hover{background:rgba(250,225,60,.26)}' +
    '.sechat-conv-b--wa{border-color:rgba(37,211,102,.6);background:rgba(37,211,102,.14);color:#D1FAE5}' +
    '.sechat-conv-b--wa:hover{background:rgba(37,211,102,.26)}' +
    '.sechat-conv-b--tel{border-color:rgba(147,197,253,.55);background:rgba(147,197,253,.13);color:#DBEAFE}' +
    '.sechat-conv-b--tel:hover{background:rgba(147,197,253,.26)}' +
    '.sechat-conv[data-count="3"] .sechat-conv-b{font-size:11px;padding:8px 4px;gap:3px;letter-spacing:-.03em}' +
    '.sechat-msg--hello{border-color:rgba(229,199,107,.42);background:linear-gradient(135deg,rgba(11,78,61,.55),rgba(234,251,243,.06))}' +
    '.sechat-ask{display:flex;flex-direction:column;gap:6px;padding:10px;border-radius:14px;border:1px solid rgba(229,199,107,.55);background:linear-gradient(135deg,rgba(11,78,61,.9),rgba(7,38,30,.92));box-shadow:0 10px 24px rgba(3,18,13,.35)}' +
    '.sechat-ask-lbl{display:flex;align-items:center;gap:5px;font-size:11px;font-weight:900;letter-spacing:.02em;color:#F6E7B8}' +
    '.sechat-ask .sechat-compose{margin-bottom:0}' +
    '.sechat-ask .sechat-inp{height:42px;font-size:13px;background:rgba(6,31,25,.7);border-color:rgba(229,199,107,.45)}' +
    '.sechat-ask .sechat-sendbtn{min-height:42px;padding:0 13px;font-size:12.5px;font-weight:900;background:#E5C76B;border-color:#E5C76B;color:#14251E}' +
    '.sechat-ask-hint{margin:0;font-size:10.5px;line-height:1.4;color:#9CC7B6}' +
    '.sechat-quickwrap{display:flex;flex-direction:column;gap:6px;margin-top:2px}' +
    '.sechat-quick-toggle{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;min-height:36px;padding:6px 12px;border-radius:999px;border:1px solid rgba(242,251,247,.22);background:rgba(242,251,247,.05);color:#D6EFE6;font-family:inherit;font-size:11.5px;font-weight:800;cursor:pointer}' +
    '.sechat-quick-toggle:hover{background:rgba(242,251,247,.12)}' +
    '.sechat-quick-toggle:focus-visible{outline:2px solid #E5C76B;outline-offset:2px}' +
    '.sechat-quick-n{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:rgba(229,199,107,.18);color:#F6E7B8;font-size:10px;font-weight:900}' +
    '.sechat-quick-ar{color:#E5C76B;transition:transform .15s ease}' +
    '.sechat-quickwrap.open .sechat-quick-ar{transform:rotate(180deg)}' +
    '.sechat-quick{width:100%;gap:5px;margin-top:0}' +
    '.sechat-quick[hidden]{display:none}' +
    '.sechat-quick .sechat-cat{min-height:38px;padding:7px 10px;gap:7px;border-radius:10px;background:rgba(234,251,243,.04);border-color:rgba(229,199,107,.22)}' +
    '.sechat-quick .sechat-cat-t b{font-size:12px;font-weight:700}' +
    '.sechat-quick .sechat-cat-t small{display:none}' +
    '.sechat-quick .sechat-cat-i{font-size:14px}' +
    '.sechat-quick .sechat-cat-a{font-size:11px}' +
    '.sechat-conv[data-count="3"] .sechat-conv-ic{font-size:13px}' +
    '@media (max-width:600px){' +
    '.sechat-panel{left:8px;right:8px;width:auto;max-height:min(86vh,760px);max-height:min(86dvh,760px);border-radius:16px}' +
    '.sechat-head{padding:10px 12px}' +
    '.sechat-body{padding:10px;gap:7px}' +
    '.sechat-msg{font-size:12.5px;padding:9px 11px;line-height:1.58}' +
    '.sechat-opts{gap:5px}' +
    '.sechat-opt{padding:8px 10px;font-size:12px}' +
    '.sechat-other{margin-top:4px;padding-top:6px}' +
    '.sechat-act{padding:7px 10px;font-size:11.5px}' +
    '.sechat-foot{padding:6px 8px 8px}' +
    '.sechat-foot-live{min-height:42px;padding:9px 10px;font-size:12.5px}' +
    '.sechat-conv{gap:5px}' +
    '.sechat-conv-b{min-height:42px;font-size:12px;padding:8px 4px;gap:4px}' +
    '.sechat-conv[data-count="3"] .sechat-conv-b{font-size:10.5px;padding:8px 3px;gap:2px}' +
    '.sechat-ask{padding:8px}' +
    '.sechat-ask .sechat-inp{height:40px;font-size:12.5px}' +
    '.sechat-ask .sechat-sendbtn{min-height:40px;padding:0 11px;font-size:12px}' +
    '}' +
    '@media (max-width:480px){' +
    '.sechat-panel{left:8px;right:8px;width:auto;max-height:min(86vh,760px);max-height:min(86dvh,760px)}' +
    '.sechat-fab{right:12px}' +
    '}' +
    '.sechat-root[data-active="1"] .sechat-opt{padding-top:7px;padding-bottom:7px}' +
    '.sechat-ttl{display:flex; align-items:center; gap:6px; min-width:0; flex-wrap:wrap}' +
    '.sechat-badge[hidden]{display:none}' +
    '.sechat-badge{display:inline-flex; align-items:center; padding:2px 8px; border-radius:999px; border:1px solid rgba(229,199,107,.55); background:rgba(229,199,107,.16); color:#F6E7B8; font-size:9.5px; font-weight:900; letter-spacing:.03em; white-space:nowrap}' +
    '.sechat-root[data-context="deals"] .sechat-badge{border-color:rgba(229,199,107,.6); background:rgba(229,199,107,.18); color:#F6E7B8}' +
    '.sechat-root[data-context="card"] .sechat-badge{border-color:rgba(94,234,212,.55); background:rgba(94,234,212,.14); color:#99F6E4}' +
    '.sechat-root[data-context="home"] .sechat-badge,.sechat-root[data-context="cube"] .sechat-badge,.sechat-root[data-context="general"] .sechat-badge{border-color:rgba(167,243,208,.5); background:rgba(167,243,208,.14); color:#A7F3D0}' +
    '.sechat-root[data-context="builder"] .sechat-badge{border-color:rgba(147,197,253,.5); background:rgba(147,197,253,.14); color:#BFDBFE}' +
    '.sechat-root[data-context="partner"] .sechat-badge{border-color:rgba(253,186,116,.5); background:rgba(253,186,116,.14); color:#FED7AA}' +
    '.sechat-root[data-context="hospital"] .sechat-badge{border-color:rgba(196,181,253,.5); background:rgba(196,181,253,.14); color:#DDD6FE}' +
    '.sechat-opt.sechat-opt--live{border-color:rgba(52,211,153,.65); background:linear-gradient(135deg,#0B5C45 0%,#0E7A55 65%,#12A06A 100%); color:#F2FBF7; font-weight:800}' +
    '.sechat-opt.sechat-opt--live .sechat-opt-n{background:#34D399; color:#04211A}' +
    '.sechat-opt.sechat-opt--live .sechat-opt-a{color:#A7F3D0}' +
    '.sechat-opt.sechat-opt--live:hover{background:linear-gradient(135deg,#0E6B52 0%,#12916A 65%,#16B878 100%); border-color:#34D399}' +
    '.sechat-msg.me{background:linear-gradient(135deg,#E5C76B,#C9A24D); color:#14251E; font-weight:800}' +
    '.sechat-root[data-lang="ar"] .sechat-panel,.sechat-root[data-lang="ar"] .sechat-msg,.sechat-root[data-lang="ar"] .sechat-opt{text-align:right}' +
    '.sechat-crumb{flex:0 0 auto;display:flex;align-items:center;gap:3px;padding:5px 12px;background:#061F19;border-bottom:1px solid rgba(242,251,247,.08);font-size:10.5px;color:#9CC7B6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:26px}' +
    '.sechat-crumb[hidden]{display:none}' +
    '.sechat-crumb .sc-sep{opacity:.5;margin:0 2px;flex:0 0 auto}' +
    '.sechat-crumb .sc-cur{color:#F6F1E3;font-weight:800;overflow:hidden;text-overflow:ellipsis}' +
    '.sechat-crumb .sc-step{margin-inline-start:auto;flex:0 0 auto;font-variant-numeric:tabular-nums;padding:0 6px;border-radius:999px;border:1px solid rgba(229,199,107,.45);color:#F6E7B8;font-weight:800;font-size:9.5px}' +
    '.sechat-opts--cats{gap:6px}' +
    '.sechat-cat{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:9px 10px;border-radius:12px;border:1px solid rgba(229,199,107,.30);background:rgba(234,251,243,.05);color:#F2FBF7;font-family:inherit;font-size:12.5px;font-weight:800;line-height:1.3;cursor:pointer;min-height:44px;transition:background .15s ease,border-color .15s ease}' +
    '.sechat-cat:hover{background:rgba(229,199,107,.14);border-color:rgba(229,199,107,.55)}' +
    '.sechat-cat:focus-visible{outline:2px solid #E5C76B;outline-offset:2px}' +
    '.sechat-cat-i{flex:0 0 auto;font-size:16px;line-height:1}' +
    '.sechat-cat-t{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1 1 auto}' +
    '.sechat-cat-t b{font-size:12.5px;font-weight:800}' +
    '.sechat-cat-t small{font-size:10.5px;font-weight:600;color:#9CC7B6;line-height:1.35;word-break:keep-all}' +
    '.sechat-cat-a{flex:0 0 auto;color:#E5C76B;font-weight:800}' +
    '.sechat-opts--sub{gap:6px}' +
    '.sechat-sub{justify-content:space-between;gap:8px;padding:9px 11px;min-height:42px;border-radius:11px}' +
    '.sechat-nav{display:flex;flex-wrap:wrap;gap:6px}' +
    '.sechat-navbtn{display:inline-flex;align-items:center;min-height:36px;padding:6px 11px;border-radius:999px;border:1px solid rgba(242,251,247,.22);background:rgba(242,251,247,.05);color:#D6EFE6;font-family:inherit;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap}' +
    '.sechat-navbtn:hover{background:rgba(242,251,247,.12)}' +
    '.sechat-navbtn:focus-visible{outline:2px solid #E5C76B;outline-offset:2px}' +
    '.sechat-typing{padding:10px 12px}' +
    '.sechat-dots{display:inline-flex;align-items:center;gap:4px}' +
    '.sechat-dots i{width:6px;height:6px;border-radius:50%;background:#9CC7B6;display:block;animation:sechatBlink 1s infinite ease-in-out}' +
    '.sechat-dots i:nth-child(2){animation-delay:.15s}' +
    '.sechat-dots i:nth-child(3){animation-delay:.3s}' +
    '@keyframes sechatBlink{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-2px)}}' +
    '.sechat-leaf-t{font-weight:800;color:#F6E7B8}' +
    '.sechat-msg code{display:block;margin:4px 0;padding:6px 8px;border-radius:8px;background:rgba(6,31,25,.6);border:1px solid rgba(229,199,107,.25);font-family:ui-monospace,Menlo,Consolas,monospace;font-size:10.5px;color:#F6E7B8;white-space:pre-wrap;overflow-wrap:anywhere;direction:ltr;text-align:left;unicode-bidi:embed}' +
    '.sechat-compose{display:flex;align-items:center;gap:6px;margin-bottom:7px}' +
    '.sechat-inp{flex:1 1 auto;min-width:0;height:38px;border-radius:10px;border:1px solid rgba(242,251,247,.2);background:rgba(242,251,247,.06);color:#F2FBF7;padding:0 10px;font-size:12.5px;font-family:inherit}' +
    '.sechat-inp::placeholder{color:#8FBFAD}' +
    '.sechat-inp:focus-visible{outline:2px solid #E5C76B;outline-offset:1px}' +
    '.sechat-sendbtn{flex:0 0 auto;min-height:38px;padding:0 11px;border-radius:10px;border:1px solid rgba(52,211,153,.6);background:#0E6B52;color:#F2FBF7;font-family:inherit;font-size:11.5px;font-weight:800;cursor:pointer;white-space:nowrap}' +
    '.sechat-ai{display:flex;flex-direction:column;align-items:flex-start;gap:6px}' +
    '.sechat-aibar{display:flex;align-items:center;gap:6px;max-width:100%}' +
    '.sechat-read{display:inline-flex;align-items:center;gap:4px;min-height:30px;padding:4px 10px;border-radius:999px;border:1px solid rgba(229,199,107,.45);background:rgba(229,199,107,.1);color:#F6E7B8;font-family:inherit;font-size:11px;font-weight:800;line-height:1.2;cursor:pointer}' +
    '.sechat-read:hover{background:rgba(229,199,107,.2)}' +
    '.sechat-read:focus-visible{outline:2px solid #E5C76B;outline-offset:2px}' +
    '.sechat-transcta{display:flex;align-items:center;gap:9px;margin-top:2px;padding:10px 12px;border-radius:14px;border:1px solid rgba(229,199,107,.6);background:linear-gradient(135deg,rgba(229,199,107,.2),rgba(52,211,153,.14));color:#F6E7B8;text-decoration:none}' +
    '.sechat-transcta:hover{filter:brightness(1.08)}' +
    '.sechat-transcta:focus-visible{outline:2px solid #E5C76B;outline-offset:2px}' +
    '.sechat-transcta-ic{flex:0 0 auto;font-size:16px;line-height:1}' +
    '.sechat-transcta-tx{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1 1 auto}' +
    '.sechat-transcta-tx strong{font-size:12.5px;font-weight:900;color:#F6E7B8;line-height:1.3}' +
    '.sechat-transcta-tx span{font-size:11px;color:#B5DCCE;line-height:1.35}' +
    '.sechat-transcta-ar{flex:0 0 auto;color:#E5C76B;font-weight:800}' +
    '.sechat-plusmenu .sechat-plus-trans{display:flex;align-items:center;gap:6px;width:100%;min-height:38px;padding:8px 10px;border-radius:10px;font-size:12px;font-weight:700;background:rgba(229,199,107,.16);border:1px solid rgba(229,199,107,.45);color:#F6E7B8;text-decoration:none;box-sizing:border-box}' +
    '.sechat-leadcta{display:flex;flex-direction:column;gap:6px;margin-top:2px}' +
    '.sechat-leadbtn{display:inline-flex;align-items:center;justify-content:center;gap:5px;width:100%;min-height:42px;padding:9px 12px;border-radius:12px;border:1px solid #E5C76B;background:linear-gradient(135deg,#E5C76B,#C9A24D);color:#14251E;font-family:inherit;font-size:12.5px;font-weight:900;line-height:1.3;cursor:pointer}' +
    '.sechat-leadbtn:hover{filter:brightness(1.06)}' +
    '.sechat-leadbtn:focus-visible{outline:2px solid #F6E7B8;outline-offset:2px}' +
    '.sechat-act.sechat-leadact{background:#E5C76B;border-color:#E5C76B;color:#14251E}' +
    '.sechat-act.sechat-leadact:hover{background:#F0D98A}' +
    '.sechat-leadform{align-self:stretch;display:flex;flex-direction:column;gap:7px;padding:11px 11px 12px;border-radius:14px;border:1px solid rgba(229,199,107,.45);background:rgba(234,251,243,.06)}' +
    '.sechat-leadform h4{margin:0;font-size:13px;font-weight:900;color:#F6E7B8}' +
    '.sechat-lead-d{margin:0;font-size:11.5px;line-height:1.5;color:#B5DCCE}' +
    '.sechat-leadin{width:100%;min-height:36px;border-radius:9px;border:1px solid rgba(242,251,247,.22);background:rgba(6,31,25,.55);color:#F2FBF7;padding:7px 9px;font-size:12px;font-family:inherit}' +
    '.sechat-leadin::placeholder{color:#7FAE9C}' +
    '.sechat-leadin:focus-visible{outline:2px solid #E5C76B;outline-offset:1px}' +
    '.sechat-leadchk{display:flex;align-items:flex-start;gap:6px;font-size:11px;line-height:1.45;color:#D6EFE6}' +
    '.sechat-leadchk input{flex:0 0 auto;width:15px;height:15px;margin:1px 0 0;accent-color:#E5C76B}' +
    '.sechat-leadsub{min-height:40px;border-radius:10px;border:1px solid #E5C76B;background:#E5C76B;color:#14251E;font-family:inherit;font-size:12.5px;font-weight:900;cursor:pointer}' +
    '.sechat-leadsub[disabled]{opacity:.6;cursor:default}' +
    '.sechat-leaderr{margin:0;font-size:11.5px;font-weight:700;color:#FCA5A5}' +
    '.sechat-leadok{align-self:stretch;display:flex;flex-direction:column;gap:7px;padding:11px;border-radius:14px;border:1px solid rgba(52,211,153,.5);background:rgba(52,211,153,.1)}' +
    '.sechat-leadok strong{font-size:13px;color:#A7F3D0}' +
    '.sechat-leadok p{margin:0;font-size:11.5px;line-height:1.5;color:#D6EFE6}' +
    '.sechat-leadsum{margin:0;padding:8px 9px;border-radius:9px;background:rgba(6,31,25,.55);border:1px solid rgba(242,251,247,.15);font-size:11.5px;line-height:1.5;white-space:pre-wrap;word-break:break-word;color:#EAFBF3;max-height:180px;overflow:auto}' +
    '.sechat-leadrow{display:flex;gap:6px;flex-wrap:wrap}' +
    '.sechat-leadcp{flex:1 1 auto;min-height:34px;padding:6px 10px;border-radius:9px;border:1px solid rgba(229,199,107,.5);background:rgba(229,199,107,.14);color:#F6E7B8;font-family:inherit;font-size:11.5px;font-weight:800;cursor:pointer}' +
    '.sechat-leadcp:hover{background:rgba(229,199,107,.24)}' +
    '.sechat-root[data-lang="ar"] .sechat-cat,.sechat-root[data-lang="ar"] .sechat-sub{flex-direction:row}' +
    '@media (max-width:600px){.sechat-crumb{font-size:10px;padding:4px 10px}.sechat-cat{padding:8px 9px;min-height:42px}.sechat-compose{gap:5px}.sechat-inp{height:36px;font-size:12px}.sechat-sendbtn{min-height:36px;padding:0 9px}}' +
    '@media (prefers-reduced-motion:reduce){.sechat-panel{animation:none}.sechat-fab{transition:none}}' +
    /* ── 카톡형 메신저 레이아웃 (2026-12-26): 하단 고정 입력 바 + 가벼운 빠른 질문 칩 ── */
    '.sechat-compose{display:flex;align-items:flex-end;gap:6px;margin:0 0 6px}' +
    '.sechat-inp{flex:1 1 auto;min-width:0;height:42px;border-radius:21px;border:1px solid rgba(242,251,247,.18);background:rgba(242,251,247,.07);color:#F2FBF7;padding:0 16px;font-size:13px;font-family:inherit}' +
    '.sechat-inp::placeholder{color:#8FBFAD}' +
    '.sechat-sendbtn{flex:0 0 auto;width:42px;height:42px;min-height:0;padding:0;border-radius:50%;border:1px solid #E5C76B;background:#E5C76B;color:#14251E;display:inline-flex;align-items:center;justify-content:center;font-size:17px;font-weight:900;line-height:1;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.18)}' +
    '.sechat-sendbtn svg{width:19px;height:19px;display:block}' +
    '.sechat-sendbtn:hover{filter:brightness(1.07)}' +
    '.sechat-sendbtn:active{transform:scale(.96)}' +
    '.sechat-sendbtn:focus-visible{outline:2px solid #F6E7B8;outline-offset:2px}' +
    '.sechat-conv{gap:6px}' +
    '.sechat-conv .sechat-foot-live{flex:1 1 100%;width:auto;min-height:36px;padding:6px 10px;font-size:11.5px;font-weight:800;letter-spacing:-.01em;border-radius:10px;background:rgba(52,211,153,.10);border:1px solid rgba(52,211,153,.45);color:#D1FAE5;box-shadow:none}' +
    '.sechat-conv .sechat-foot-live:hover{background:rgba(52,211,153,.18);border-color:rgba(52,211,153,.7);transform:none}' +
    '.sechat-conv[data-multi="1"] .sechat-foot-live{flex:1 1 0;min-height:36px;padding:6px 6px;font-size:11.5px}' +
    '.sechat-conv-b{min-height:36px;padding:6px 6px;font-size:11.5px;font-weight:800;border-radius:10px;letter-spacing:-.02em}' +
    '.sechat-conv[data-count="3"] .sechat-conv-b{font-size:10.5px;padding:6px 3px}' +
    '.sechat-conv-ic{font-size:12px}' +
    '.sechat-quickchips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:96%;margin-top:1px}' +
    '.sechat-chip{display:inline-flex;align-items:center;gap:5px;min-height:34px;padding:6px 12px;border-radius:999px;border:1px solid rgba(229,199,107,.38);background:rgba(234,251,243,.06);color:#EAFBF3;font-family:inherit;font-size:12px;font-weight:700;line-height:1.25;cursor:pointer;text-align:start;transition:background .15s ease,border-color .15s ease}' +
    '.sechat-chip:hover{background:rgba(229,199,107,.16);border-color:rgba(229,199,107,.65)}' +
    '.sechat-chip:active{transform:scale(.98)}' +
    '.sechat-chip:focus-visible{outline:2px solid #E5C76B;outline-offset:2px}' +
    '.sechat-chip-i{flex:0 0 auto;font-size:14px;line-height:1}' +
    '.sechat-chip-t{min-width:0}' +
    '.sechat-root[data-lang="ar"] .sechat-chip{text-align:right}' +
    '@media (max-width:600px){.sechat-compose{gap:5px;margin-bottom:5px}.sechat-inp{height:40px;border-radius:20px;padding:0 14px;font-size:12.5px}.sechat-sendbtn{width:40px;height:40px;font-size:16px}.sechat-conv .sechat-foot-live{min-height:34px;font-size:11px;padding:5px 6px}.sechat-conv-b{min-height:34px;font-size:11px;padding:5px 4px}.sechat-chip{min-height:32px;padding:5px 10px;font-size:11.5px}}' +
    '.sechat-badge{display:none!important}' +
    '.sechat-brand-sub::before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:#34D399;margin-inline-end:5px;vertical-align:middle}' +
    '.sechat-brand-sub{font-size:10.5px;color:#A7F3D0;letter-spacing:0}' +
    '.sechat-foot{position:relative}' +
    '.sechat-plus-b{flex:0 0 auto;width:40px;height:40px;border-radius:50%;border:1px solid rgba(242,251,247,.22);background:rgba(242,251,247,.08);color:#EAFBF3;font-size:19px;font-weight:700;line-height:1;cursor:pointer;padding:0}' +
    '.sechat-plus-b:hover{background:rgba(242,251,247,.16)}' +
    '.sechat-plusmenu{position:absolute;left:10px;bottom:56px;z-index:8;display:flex;flex-direction:column;gap:4px;min-width:210px;padding:8px;border-radius:14px;border:1px solid rgba(229,199,107,.4);background:#0B3328;box-shadow:0 12px 30px rgba(0,0,0,.45)}' +
    '.sechat-plusmenu[hidden]{display:none}' +
    '.sechat-plus-i{display:flex;align-items:center;gap:6px;width:100%;min-height:38px;padding:8px 10px;border-radius:10px;border:1px solid rgba(242,251,247,.14);background:rgba(242,251,247,.05);color:#F2FBF7;font-family:inherit;font-size:12px;font-weight:700;text-align:left;cursor:pointer}' +
    '.sechat-plus-i:hover{background:rgba(229,199,107,.16)}' +
    '.sechat-plusmenu .sechat-conv{flex-direction:column;gap:4px}' +
    '.sechat-plusmenu .sechat-conv .sechat-foot-live{flex:0 0 auto;width:100%;justify-content:flex-start;min-height:38px;padding:8px 10px;border-radius:10px;font-size:12px;font-weight:700;gap:6px;background:rgba(242,251,247,.05);border:1px solid rgba(242,251,247,.14);color:#F2FBF7}' +
    '.sechat-plusmenu .sechat-conv-b{flex:0 0 auto;width:100%;justify-content:flex-start;min-height:38px;padding:8px 10px;border-radius:10px;font-size:12px;font-weight:700;gap:6px;background:rgba(242,251,247,.05);border:1px solid rgba(242,251,247,.14);color:#F2FBF7}' +
    '.sechat-plusmenu .sechat-conv[data-count="1"] .sechat-foot-live,.sechat-plusmenu .sechat-conv[data-multi="1"] .sechat-foot-live{flex:0 0 auto}' +
    '.sechat-plusmenu .sechat-conv-b--kakao,.sechat-plusmenu .sechat-conv-b--wa,.sechat-plusmenu .sechat-conv-b--tel{background:rgba(242,251,247,.05);border-color:rgba(242,251,247,.14);color:#F2FBF7}' +
    '.sechat-panel{min-height:min(470px,72vh)}';
  /* ── 6개 핵심 방 전담 상담 직원 — 런처(말풍선 라벨) + 4색 구슬 테마(se-theme.css / data-theme) 반영 (2026-12-29) ── */
  var ROOM_CSS =
    '.sechat-hav{display:none}' +
    '.sechat-brand-tx{display:flex;flex-direction:column;gap:1px;min-width:0}' +
    '.sechat-root[data-room]{z-index:45;pointer-events:none;--scr-panel:#07261E;--scr-body:#07261E;--scr-head1:#0B4E3D;--scr-head2:#093A2D;--scr-ink:#EAFBF3;--scr-ink2:#B5DCCE;--scr-muted:#9CC7B6;--scr-line:rgba(242,251,247,.16);--scr-bot:rgba(234,251,243,.07);--scr-botb:rgba(242,251,247,.12);--scr-me1:#E5C76B;--scr-me2:#C9A24D;--scr-me-ink:#14251E;--scr-acc:#E5C76B;--scr-acc-ink:#14251E;--scr-chip:rgba(234,251,243,.06);--scr-chipb:rgba(229,199,107,.38);--scr-foot:#061F19;--scr-inp:rgba(242,251,247,.07);--scr-inpb:rgba(242,251,247,.2);--scr-inp-ink:#F2FBF7;--scr-fab1:#0B4E3D;--scr-fab2:#0E6B52;--scr-fab-ink:#F2FBF7;--scr-fabb:rgba(229,199,107,.6);--scr-fic1:#E5C76B;--scr-fic2:#C9A24D;--scr-fic-ink:#14251E;--scr-headink:#F6F1E3;--scr-headsub:#A7F3D0;--scr-ok:#34D399;--scr-danger:#FCA5A5;--scr-shadow:0 12px 28px rgba(5,28,22,.34)}' +
    'html[data-se-theme="light"] .sechat-root[data-room],html[data-theme="light"] .sechat-root[data-room]{--scr-panel:#FFFFFF;--scr-body:#F5FBF8;--scr-head1:#0B4E3D;--scr-head2:#0E6B52;--scr-ink:#0D211B;--scr-ink2:#1E3B31;--scr-muted:#5B7269;--scr-line:rgba(13,33,27,.14);--scr-bot:#FFFFFF;--scr-botb:rgba(13,33,27,.13);--scr-me1:#0E8A63;--scr-me2:#0B6B4F;--scr-me-ink:#FFFFFF;--scr-acc:#0E8A63;--scr-acc-ink:#FFFFFF;--scr-chip:#FFFFFF;--scr-chipb:rgba(13,33,27,.18);--scr-foot:#EAF4EF;--scr-inp:#FFFFFF;--scr-inpb:rgba(13,33,27,.18);--scr-inp-ink:#0D211B;--scr-fab1:#FFFFFF;--scr-fab2:#F1FAF6;--scr-fab-ink:#0B3B2E;--scr-fabb:rgba(14,138,99,.35);--scr-fic1:#0E6B52;--scr-fic2:#0B4E3D;--scr-fic-ink:#E5C76B;--scr-headink:#F6F1E3;--scr-headsub:#BFEBD9;--scr-ok:#0E8A63;--scr-danger:#B42318;--scr-shadow:0 12px 28px rgba(13,33,27,.16)}' +
    'html[data-se-theme="cream"] .sechat-root[data-room],html[data-theme="cream"] .sechat-root[data-room]{--scr-panel:#FFFDF7;--scr-body:#FBF5E8;--scr-head1:#8C6218;--scr-head2:#A8792A;--scr-ink:#2B2113;--scr-ink2:#4A3A24;--scr-muted:#7A6440;--scr-line:rgba(140,98,24,.22);--scr-bot:#FFFFFF;--scr-botb:rgba(140,98,24,.2);--scr-me1:#C8963E;--scr-me2:#A8792A;--scr-me-ink:#2B2113;--scr-acc:#8C6218;--scr-acc-ink:#FFFBF0;--scr-chip:#FFFFFF;--scr-chipb:rgba(140,98,24,.28);--scr-foot:#F6ECD7;--scr-inp:#FFFFFF;--scr-inpb:rgba(140,98,24,.3);--scr-inp-ink:#2B2113;--scr-fab1:#FFFDF7;--scr-fab2:#FBF3E2;--scr-fab-ink:#4A3410;--scr-fabb:rgba(140,98,24,.35);--scr-fic1:#C8963E;--scr-fic2:#8C6218;--scr-fic-ink:#FFFBF0;--scr-headink:#FFF8E7;--scr-headsub:#F6E3B0;--scr-ok:#8C6218;--scr-danger:#B03A22;--scr-shadow:0 12px 28px rgba(120,86,24,.2)}' +
    'html[data-se-theme="pink"] .sechat-root[data-room],html[data-theme="pink"] .sechat-root[data-room]{--scr-panel:#FFFBFB;--scr-body:#FDF3F5;--scr-head1:#8A3357;--scr-head2:#B5547A;--scr-ink:#3B1F2B;--scr-ink2:#5A3040;--scr-muted:#7E5966;--scr-line:rgba(168,69,106,.2);--scr-bot:#FFFFFF;--scr-botb:rgba(168,69,106,.18);--scr-me1:#D26A8E;--scr-me2:#A8456A;--scr-me-ink:#FFFFFF;--scr-acc:#A8456A;--scr-acc-ink:#FFF7FA;--scr-chip:#FFFFFF;--scr-chipb:rgba(168,69,106,.28);--scr-foot:#FBE9EF;--scr-inp:#FFFFFF;--scr-inpb:rgba(168,69,106,.3);--scr-inp-ink:#3B1F2B;--scr-fab1:#FFFFFF;--scr-fab2:#FDF2F6;--scr-fab-ink:#5E2038;--scr-fabb:rgba(168,69,106,.3);--scr-fic1:#B5547A;--scr-fic2:#8A3357;--scr-fic-ink:#FFF7FA;--scr-headink:#FFF4F8;--scr-headsub:#F8CFDD;--scr-ok:#A8456A;--scr-danger:#B03A55;--scr-shadow:0 12px 28px rgba(150,60,96,.2)}' +
    'html[data-theme="crystal"] .sechat-root[data-room]{--scr-panel:#080D2A;--scr-body:#070B24;--scr-head1:#141E5A;--scr-head2:#0B1038;--scr-ink:#F5FAFF;--scr-ink2:#C9DAF7;--scr-muted:#9FB3DE;--scr-line:rgba(255,255,255,.2);--scr-bot:rgba(255,255,255,.06);--scr-botb:rgba(255,255,255,.22);--scr-me1:#8DEBFF;--scr-me2:#BCA4FF;--scr-me-ink:#04122B;--scr-acc:#8DEBFF;--scr-acc-ink:#04122B;--scr-chip:rgba(255,255,255,.07);--scr-chipb:rgba(141,235,255,.45);--scr-foot:#050920;--scr-inp:rgba(255,255,255,.07);--scr-inpb:rgba(255,255,255,.25);--scr-inp-ink:#F5FAFF;--scr-fab1:#101A4E;--scr-fab2:#0B1038;--scr-fab-ink:#F5FAFF;--scr-fabb:rgba(141,235,255,.5);--scr-fic1:#8DEBFF;--scr-fic2:#BCA4FF;--scr-fic-ink:#04122B;--scr-headink:#F5FAFF;--scr-headsub:#9FE8FF;--scr-ok:#8DEBFF;--scr-danger:#FF9A8A;--scr-shadow:0 12px 28px rgba(0,0,0,.5)}' +
    '.sechat-root[data-room] .sechat-fab{position:fixed;display:inline-flex;align-items:center;gap:8px;min-height:46px;max-width:calc(100vw - 24px);padding:5px 15px 5px 5px;border-radius:999px;border:1px solid var(--scr-fabb);background:linear-gradient(135deg,var(--scr-fab1),var(--scr-fab2));color:var(--scr-fab-ink);font-family:inherit;font-size:12px;font-weight:800;letter-spacing:-.01em;line-height:1.2;box-shadow:var(--scr-shadow)}' +
    '.sechat-root[data-room] .sechat-fab:hover{transform:translateY(-2px);box-shadow:0 16px 34px rgba(5,28,22,.3)}' +
    '.sechat-root[data-room] .sechat-fab::after{content:"";position:absolute;left:25px;bottom:-4px;width:10px;height:10px;transform:rotate(45deg);border-radius:2px;background:var(--scr-fab2);border-right:1px solid var(--scr-fabb);border-bottom:1px solid var(--scr-fabb)}' +
    '.sechat-root[data-room] .sechat-fab-ic{flex:0 0 auto;width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:17px;line-height:1;background:linear-gradient(135deg,var(--scr-fic1),var(--scr-fic2));color:var(--scr-fic-ink);box-shadow:inset 0 1px 0 rgba(255,255,255,.32)}' +
    '.sechat-root[data-room] .sechat-fab-tx{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:normal;text-align:start;max-width:min(226px,calc(100vw - 104px));font-size:12px;line-height:1.22}' +
    '.sechat-root[data-room] .sechat-hav{display:inline-flex;flex:0 0 auto;width:34px;height:34px;border-radius:50%;align-items:center;justify-content:center;font-size:17px;line-height:1;background:linear-gradient(135deg,var(--scr-fic1),var(--scr-fic2));color:var(--scr-fic-ink)}' +
    '.sechat-root[data-room] .sechat-brand{flex-direction:row;align-items:center;gap:9px}' +
    '.sechat-root[data-room] .sechat-panel{background:var(--scr-panel);border-color:var(--scr-line);color:var(--scr-ink);box-shadow:0 24px 60px rgba(2,14,10,.35)}' +
    '.sechat-root[data-room] .sechat-head{background:linear-gradient(135deg,var(--scr-head1),var(--scr-head2));border-bottom-color:rgba(255,255,255,.14)}' +
    '.sechat-root[data-room] .sechat-brand strong{color:var(--scr-headink)}' +
    '.sechat-root[data-room] .sechat-brand-sub{color:var(--scr-headsub)}' +
    '.sechat-root[data-room] .sechat-brand-sub::before{background:var(--scr-headsub)}' +
    '.sechat-root[data-room] .sechat-close{border-color:rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:var(--scr-headink)}' +
    '.sechat-root[data-room] .sechat-body{background:var(--scr-body)}' +
    '.sechat-root[data-room] .sechat-msg.bot{background:var(--scr-bot);border-color:var(--scr-botb);color:var(--scr-ink)}' +
    '.sechat-root[data-room] .sechat-msg b{color:var(--scr-acc)}' +
    '.sechat-root[data-room] .sechat-msg.me{background:linear-gradient(135deg,var(--scr-me1),var(--scr-me2));color:var(--scr-me-ink)}' +
    '.sechat-root[data-room] .sechat-msg--hello{background:var(--scr-bot);border-color:var(--scr-botb)}' +
    '.sechat-root[data-room] .sechat-leaf-t{color:var(--scr-acc)}' +
    '.sechat-root[data-room] .sechat-opt{background:var(--scr-chip);border-color:var(--scr-chipb);color:var(--scr-ink)}' +
    '.sechat-root[data-room] .sechat-opt:hover{background:var(--scr-chip);filter:brightness(1.06)}' +
    '.sechat-root[data-room] .sechat-opt-a{color:var(--scr-acc)}' +
    '.sechat-root[data-room] .sechat-opt-t{display:flex;align-items:center;gap:8px;min-width:0}' +
    '.sechat-root[data-room] .sechat-roomfaq-i{flex:0 0 auto;font-size:15px;line-height:1}' +
    '.sechat-root[data-room] .sechat-roomfaq-t{flex:1 1 auto;min-width:0}' +
    '.sechat-root[data-room] .sechat-chip{background:var(--scr-chip);border-color:var(--scr-chipb);color:var(--scr-ink)}' +
    '.sechat-root[data-room] .sechat-act{border-color:var(--scr-chipb);background:var(--scr-chip);color:var(--scr-ink)}' +
    '.sechat-root[data-room] .sechat-act.primary,.sechat-root[data-room] .sechat-act.sechat-leadact{background:var(--scr-acc);border-color:var(--scr-acc);color:var(--scr-acc-ink)}' +
    '.sechat-root[data-room] .sechat-navbtn{border-color:var(--scr-line);background:var(--scr-bot);color:var(--scr-ink2)}' +
    '.sechat-root[data-room] .sechat-crumb{background:var(--scr-body);border-bottom-color:var(--scr-line);color:var(--scr-muted)}' +
    '.sechat-root[data-room] .sechat-crumb .sc-cur{color:var(--scr-ink)}' +
    '.sechat-root[data-room] .sechat-foot{background:var(--scr-foot);border-top-color:var(--scr-line)}' +
    '.sechat-root[data-room] .sechat-inp{background:var(--scr-inp);border-color:var(--scr-inpb);color:var(--scr-inp-ink)}' +
    '.sechat-root[data-room] .sechat-inp::placeholder{color:var(--scr-muted)}' +
    '.sechat-root[data-room] .sechat-sendbtn{background:var(--scr-acc);border-color:var(--scr-acc);color:var(--scr-acc-ink)}' +
    '.sechat-root[data-room] .sechat-plus-b{border-color:var(--scr-line);background:var(--scr-bot);color:var(--scr-ink)}' +
    '.sechat-root[data-room] .sechat-plusmenu{background:var(--scr-panel);border-color:var(--scr-line)}' +
    '.sechat-root[data-room] .sechat-plus-i{background:var(--scr-bot);border-color:var(--scr-line);color:var(--scr-ink)}' +
    '.sechat-root[data-room] .sechat-dots i{background:var(--scr-muted)}' +
    '.sechat-root[data-room] .sechat-read{border-color:var(--scr-chipb);background:var(--scr-chip);color:var(--scr-ink)}' +
    '.sechat-root[data-room] .sechat-leadform{background:var(--scr-bot);border-color:var(--scr-chipb)}' +
    '.sechat-root[data-room] .sechat-leadform h4,.sechat-root[data-room] .sechat-leadok strong{color:var(--scr-acc)}' +
    '.sechat-root[data-room] .sechat-lead-d,.sechat-root[data-room] .sechat-leadok p{color:var(--scr-muted)}' +
    '.sechat-root[data-room] .sechat-leadin{background:var(--scr-inp);border-color:var(--scr-inpb);color:var(--scr-inp-ink)}' +
    '.sechat-root[data-room] .sechat-leadin::placeholder{color:var(--scr-muted)}' +
    '.sechat-root[data-room] .sechat-leadchk{color:var(--scr-ink2)}' +
    '.sechat-root[data-room] .sechat-leadchk input{accent-color:var(--scr-acc)}' +
    '.sechat-root[data-room] .sechat-leadsub{background:var(--scr-acc);border-color:var(--scr-acc);color:var(--scr-acc-ink)}' +
    '.sechat-root[data-room] .sechat-leaderr{color:var(--scr-danger)}' +
    '.sechat-root[data-room] .sechat-leadok{border-color:var(--scr-ok);background:var(--scr-bot)}' +
    '.sechat-root[data-room] .sechat-leadsum{background:var(--scr-inp);border-color:var(--scr-line);color:var(--scr-ink)}' +
    '.sechat-root[data-room] .sechat-leadcp{border-color:var(--scr-chipb);background:var(--scr-chip);color:var(--scr-ink)}' +
    '.sechat-root[data-room] .sechat-leadbtn{background:linear-gradient(135deg,var(--scr-me1),var(--scr-me2));border-color:var(--scr-acc);color:var(--scr-me-ink)}' +
    '@media (max-width:600px){.sechat-root[data-room] .sechat-fab{right:12px;min-height:44px;padding:4px 13px 4px 4px;gap:7px}.sechat-root[data-room] .sechat-fab-ic{width:32px;height:32px;font-size:16px}.sechat-root[data-room] .sechat-fab-tx{font-size:11.5px;max-width:min(206px,calc(100vw - 100px))}}' +
    '.sechat-root[data-room="friends"] .sechat-nudge{position:fixed;right:12px;bottom:calc(var(--sechat-bottom,24px) + env(safe-area-inset-bottom,0px) + 54px);z-index:90;pointer-events:auto;display:flex;align-items:flex-start;gap:2px;max-width:min(302px,calc(100vw - 24px));padding:10px 6px 10px 12px;border-radius:14px;border:1px solid var(--scr-fabb);background:linear-gradient(135deg,var(--scr-fab1),var(--scr-fab2));color:var(--scr-fab-ink);box-shadow:0 12px 28px rgba(5,28,22,.34);font-family:inherit;font-size:12px;font-weight:700;line-height:1.45;text-align:start;animation:seNudgeIn .22s ease-out}' +
    '.sechat-root[data-room="friends"] .sechat-nudge[hidden]{display:none}' +
    '@keyframes seNudgeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}' +
    '.sechat-root[data-room="friends"] .sechat-nudge-main{flex:1 1 auto;min-width:0;display:block;padding:0;margin:0;border:0;background:none;color:inherit;font:inherit;text-align:start;cursor:pointer}' +
    '.sechat-root[data-room="friends"] .sechat-nudge-main:focus-visible{outline:2px solid var(--scr-acc);outline-offset:2px;border-radius:8px}' +
    '.sechat-root[data-room="friends"] .sechat-nudge-tx{display:block;word-break:keep-all;overflow-wrap:anywhere}' +
    '.sechat-root[data-room="friends"] .sechat-nudge b{color:var(--scr-acc);font-weight:900}' +
    '.sechat-root[data-room="friends"] .sechat-nudge-x{flex:0 0 auto;width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:999px;background:rgba(0,0,0,.12);color:inherit;font-size:11px;line-height:1;cursor:pointer;opacity:.85}' +
    '.sechat-root[data-room="friends"] .sechat-fr-note{max-width:94%;padding:9px 11px;border-radius:14px;border:1px solid var(--scr-botb);background:var(--scr-bot);color:var(--scr-ink);font-size:12.5px;line-height:1.58;word-break:keep-all;overflow-wrap:anywhere}' +
    '.sechat-root[data-room="friends"] .sechat-fr-note b{color:var(--scr-acc)}' +
    '.sechat-root[data-room="friends"] .sechat-fr-acts{display:flex;flex-direction:column;gap:6px;max-width:94%}' +
    '.sechat-root[data-room="friends"] .sechat-fr-btn{display:flex;align-items:center;justify-content:center;min-height:40px;padding:8px 12px;border-radius:12px;border:1px solid var(--scr-chipb);background:var(--scr-chip);color:var(--scr-ink);font-family:inherit;font-size:12.5px;font-weight:800;line-height:1.3;text-align:center;cursor:pointer}' +
    '.sechat-root[data-room="friends"] .sechat-fr-btn.primary{background:var(--scr-acc);border-color:var(--scr-acc);color:var(--scr-acc-ink)}' +
    '.sechat-root[data-room="friends"] .sechat-fr-btn:disabled{opacity:.6}';

  /* ── 상태 ─────────────────────────────────────────────── */
  var root, fab, panel, bodyEl, crumbEl, lastLang = LANG;
  var footEl = null, composeEl = null;
  var treePath = [], treeSeq = 0, treeObj = null;
  var chatLog = [];   // 상담 접수 요약용 대화 기록 {role:'user'|'assistant', text}
  var aiStep = 0;     // 영업 질문 3단계 진행 (0 원하는 품목·목적 → 1 일정·수량 → 2 연락처·이메일)

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function svgIcon(path) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }
  var ICON_FULL = svgIcon('<path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"/><path d="M8.5 11h.01M12.5 11h.01M16.5 11h.01"/>');
  var ICON_LUX = svgIcon('<path d="M12 3 4 8l8 5 8-5-8-5Z"/><path d="m4 13 8 5 8-5"/>');

  function build() {
    var style = document.getElementById('sechat-style');
    if (!style) {
      style = document.createElement('style');
      style.id = 'sechat-style';
      style.textContent = CSS + (ROOM ? ROOM_CSS : '');
      document.head.appendChild(style);
    }

    root = el('div', 'sechat-root');
    root.id = 'sechatRoot';
    root.setAttribute('data-context', CTX);
    if (ROOM) root.setAttribute('data-room', ROOM);
    root.setAttribute('data-tone', TONE);
    root.setAttribute('data-lang', LANG);

    fab = el('button', 'sechat-fab');
    fab.id = 'sechatFab';
    fab.type = 'button';
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'sechatPanel');
    fab.innerHTML = ROOM ? '<span class="sechat-fab-ic" aria-hidden="true"></span><span class="sechat-fab-tx"></span>' : ((TONE === 'lux' ? ICON_LUX : ICON_FULL) + '<span class="sechat-fab-tx"></span>');
    fab.addEventListener('click', openPanel);

    panel = el('section', 'sechat-panel');
    panel.id = 'sechatPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-labelledby', 'sechatTitle');
    panel.hidden = true;

    var head = el('header', 'sechat-head');
    var brand = el('div', 'sechat-brand');
    brand.innerHTML = '<span class="sechat-hav" aria-hidden="true"></span><span class="sechat-brand-tx"><span class="sechat-ttl"><strong id="sechatTitle">쇼츠 에볼브</strong><span class="sechat-badge" id="sechatBadge"></span></span><span class="sechat-brand-sub"></span></span>';
    var closeBtn = el('button', 'sechat-close', '✕');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', closePanel);
    head.appendChild(brand);
    head.appendChild(closeBtn);

    bodyEl = el('div', 'sechat-body');
    bodyEl.id = 'sechatBody';

    var foot = el('div', 'sechat-foot');
    footEl = foot;
    var footLive = el('button', 'sechat-foot-live');
    footLive.type = 'button';
    footLive.id = 'sechatFootLive';
    footLive.innerHTML = '<span class="sechat-foot-ic" aria-hidden="true">💬</span><span class="sechat-foot-tx"></span><span class="sechat-foot-ar" aria-hidden="true">→</span>';
    footLive.addEventListener('click', function () { openLiveChat(); });
    var convBar = el('div', 'sechat-conv');
    convBar.id = 'sechatConv';
    convBar.setAttribute('role', 'group');
    convBar.setAttribute('data-count', '1');
    convBar.setAttribute('data-multi', '0');
    convBar.appendChild(footLive);
    var convKakao = el('a', 'sechat-conv-b sechat-conv-b--kakao');
    convKakao.id = 'sechatFootKakao';
    convKakao.target = '_blank';
    convKakao.rel = 'noopener noreferrer';
    convKakao.hidden = true;
    convKakao.innerHTML = '<span class="sechat-conv-ic" aria-hidden="true">💛</span><span class="sechat-conv-tx"></span>';
    convBar.appendChild(convKakao);
    var convWa = el('a', 'sechat-conv-b sechat-conv-b--wa');
    convWa.id = 'sechatFootWa';
    convWa.target = '_blank';
    convWa.rel = 'noopener noreferrer';
    convWa.hidden = true;
    convWa.innerHTML = '<span class="sechat-conv-ic" aria-hidden="true">💚</span><span class="sechat-conv-tx"></span>';
    convBar.appendChild(convWa);
    var convTel = el('a', 'sechat-conv-b sechat-conv-b--tel');
    convTel.id = 'sechatFootTel';
    convTel.hidden = true;
    convTel.innerHTML = '<span class="sechat-conv-ic" aria-hidden="true">📞</span><span class="sechat-conv-tx"></span>';
    convBar.appendChild(convTel);
    var compose = el('div', 'sechat-compose');
    composeEl = compose;
    var inpC = el('input', 'sechat-inp');
    inpC.id = 'sechatInput';
    inpC.type = 'text';
    inpC.maxLength = 140;
    inpC.setAttribute('autocomplete', 'off');
    inpC.setAttribute('enterkeyhint', 'send');
    var sendC = el('button', 'sechat-sendbtn');
    sendC.type = 'button';
    sendC.id = 'sechatSend';
    sendC.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12 20 4l-6 16-3-7-7-1Z"/></svg>';
    sendC.addEventListener('click', function () { sendTyped(); });
    inpC.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.keyCode === 13) { ev.preventDefault(); sendTyped(); } });
    var plusBtn = el('button', 'sechat-plus-b', '＋');
    plusBtn.type = 'button';
    plusBtn.id = 'sechatPlusBtn';
    plusBtn.setAttribute('aria-label', 'More');
    plusBtn.setAttribute('aria-expanded', 'false');
    plusBtn.setAttribute('aria-controls', 'sechatPlusMenu');
    var plusMenu = el('div', 'sechat-plusmenu');
    plusMenu.id = 'sechatPlusMenu';
    plusMenu.hidden = true;
    var quickBtn = el('button', 'sechat-plus-i', '<span aria-hidden="true">💡</span> <span class="sechat-plus-q"></span>');
    quickBtn.type = 'button';
    quickBtn.id = 'sechatPlusQuick';
    quickBtn.addEventListener('click', function () { closePlusMenu(); showQuickCats(); });
    plusMenu.appendChild(quickBtn);
    var transLink = el('a', 'sechat-plus-i sechat-plus-trans');
    transLink.id = 'sechatPlusTrans';
    transLink.href = transLiveHref();
    transLink.innerHTML = '<span aria-hidden="true">🌐</span> <span class="sechat-plus-trans-t"></span>';
    transLink.querySelector('.sechat-plus-trans-t').textContent = transT().t;
    if (!ROOM) { plusMenu.appendChild(transLink); plusMenu.appendChild(convBar); }
    plusBtn.addEventListener('click', function (ev) { if (ev) ev.stopPropagation(); togglePlusMenu(); });
    document.addEventListener('click', function (ev) {
      if (!plusMenu || plusMenu.hidden) return;
      if (plusMenu.contains(ev.target) || ev.target === plusBtn) return;
      closePlusMenu();
    });
    compose.appendChild(plusBtn);
    compose.appendChild(inpC);
    compose.appendChild(sendC);
    foot.appendChild(compose);
    foot.appendChild(plusMenu);
    panel.appendChild(head);
    crumbEl = el('div', 'sechat-crumb');
    crumbEl.id = 'sechatCrumb';
    crumbEl.hidden = true;
    panel.appendChild(crumbEl);
    panel.appendChild(bodyEl);
    panel.appendChild(foot);

    root.appendChild(fab);
    root.appendChild(panel);
    if (ROOM === 'friends') {
      nudgeEl = el('div', 'sechat-nudge se-chat-nudge');
      nudgeEl.id = 'sechatNudge';
      nudgeEl.hidden = true;
      var nudgeMain = el('button', 'sechat-nudge-main');
      nudgeMain.type = 'button';
      nudgeMain.id = 'sechatNudgeMain';
      nudgeTxEl = el('span', 'sechat-nudge-tx');
      nudgeTxEl.id = 'sechatNudgeTx';
      nudgeMain.appendChild(nudgeTxEl);
      nudgeMain.addEventListener('click', function () { openPanel(); });
      var nudgeX = el('button', 'sechat-nudge-x', '✕');
      nudgeX.type = 'button';
      nudgeX.id = 'sechatNudgeClose';
      try { nudgeX.setAttribute('aria-label', getContent().close || 'Close'); } catch (eNc) {}
      nudgeX.addEventListener('click', function (ev) { if (ev) ev.stopPropagation(); FR.dismissed = true; nudgeEl.hidden = true; try { queueMeasure(); } catch (eQ) {} });
      nudgeEl.appendChild(nudgeMain);
      nudgeEl.appendChild(nudgeX);
      root.appendChild(nudgeEl);
    }
    document.body.appendChild(root);

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !panel.hidden) closePanel();
    });
  }

  function paintChrome() {
    var c = getContent();
    var rd = ROOM ? roomData() : null;
    root.setAttribute('data-lang', LANG);
    var brandEl = panel.querySelector('#sechatTitle');
    if (brandEl) brandEl.textContent = rd ? (rd.name || '') : ((LANG === 'ko') ? '쇼츠 에볼브' : 'SHORTS EVOLVE');
    var havEl = panel.querySelector('.sechat-hav');
    if (havEl) havEl.textContent = rd ? (rd.emoji || '💬') : '';
    var ficEl = fab.querySelector('.sechat-fab-ic');
    if (ficEl) ficEl.textContent = rd ? (rd.emoji || '💬') : '';
    var badgeEl = panel.querySelector('#sechatBadge');
    if (badgeEl) { badgeEl.textContent = rd ? '' : (c.badge || ''); badgeEl.hidden = rd ? true : !c.badge; }
    fab.querySelector('.sechat-fab-tx').textContent = rd ? (rd.bubble || '') : c.fab;
    fab.setAttribute('aria-label', rd ? ((rd.name || '') + ' · ' + (rd.bubble || '')) : c.title);
    var STATUS_L10N = { ko: '15개국어 상담', en: 'Chat in 15 languages', ja: '15言語サポート', zh: '15语种咨询', es: 'Atención en 15 idiomas', fr: 'Conseil en 15 langues', hi: '15 भाषाओं में सहायता', de: 'Beratung in 15 Sprachen', ar: 'استشارة بـ15 لغة', pt: 'Atendimento em 15 idiomas', it: 'Assistenza in 15 lingue', th: 'ให้คำปรึกษา 15 ภาษา', id: 'Layanan 15 bahasa', vi: 'Tư vấn 15 ngôn ngữ', nl: 'Advies in 15 talen' };
    panel.querySelector('.sechat-brand-sub').textContent = STATUS_L10N[LANG] || STATUS_L10N.en;
    var ql = panel.querySelector('.sechat-plus-q'); if (ql) ql.textContent = askT().quick;
    var pb = panel.querySelector('#sechatPlusBtn'); if (pb) pb.setAttribute('aria-label', askT().quick);
    var footLiveEl = panel.querySelector('.sechat-foot-live');
    var convBarEl = panel.querySelector('#sechatConv');
    var cs = convState();
    var cn = 1 + (cs.kakao ? 1 : 0) + (cs.wa ? 1 : 0) + (cs.tel ? 1 : 0);
    var ct = convT();
    if (convBarEl) {
      convBarEl.setAttribute('data-count', String(cn));
      convBarEl.setAttribute('data-multi', cn > 1 ? '1' : '0');
      convBarEl.setAttribute('aria-label', ct.group);
    }
    if (footLiveEl) {
      footLiveEl.querySelector('.sechat-foot-tx').textContent = (cn > 1) ? ct.live : liveCta();
      footLiveEl.setAttribute('aria-label', c.foot);
    }
    var tcta = panel.querySelector('#sechatTransCta');
    if (tcta) { var trT = transT(); var ts1 = tcta.querySelector('strong'); var ts2 = tcta.querySelector('.sechat-transcta-tx span'); if (ts1) ts1.textContent = trT.t; if (ts2) ts2.textContent = trT.s; tcta.href = transLiveHref(); }
    var ptl = panel.querySelector('#sechatPlusTrans .sechat-plus-trans-t');
    if (ptl) ptl.textContent = transT().t;
    function convLink(id, href, label) {
      var node = panel.querySelector('#' + id);
      if (!node) return;
      if (href) {
        node.hidden = false;
        node.setAttribute('href', href);
        var tx = node.querySelector('.sechat-conv-tx');
        if (tx) tx.textContent = label;
        node.setAttribute('aria-label', label);
      } else {
        node.hidden = true;
        node.removeAttribute('href');
      }
    }
    convLink('sechatFootKakao', cs.kakao, ct.kakao);
    convLink('sechatFootWa', cs.wa, ct.wa);
    convLink('sechatFootTel', cs.tel, ct.tel);
    var inpC = panel.querySelector('#sechatInput');
    if (inpC) { var ph = getTree().ui.ph; inpC.setAttribute('placeholder', ph); inpC.setAttribute('aria-label', ph); }
    var sendC = panel.querySelector('#sechatSend');
    if (sendC) { var stx = getTree().ui.send; sendC.setAttribute('aria-label', stx); sendC.setAttribute('title', stx); }
    panel.querySelector('.sechat-close').setAttribute('aria-label', c.close);
  }

  function scrollBody() {
    try { bodyEl.scrollTop = bodyEl.scrollHeight; } catch (e) {}
  }
  /* 답변 말풍선이 추가되면 맨 끝이 아니라 '그 답변의 첫 줄'이 보이도록 부드럽게 스크롤한다 */
  function scrollToMsg(el) {
    if (!el) { scrollBody(); return; }
    try {
      var top = el.getBoundingClientRect().top - bodyEl.getBoundingClientRect().top + bodyEl.scrollTop - 12;
      if (top < 0) top = 0;
      if (bodyEl.scrollTo) bodyEl.scrollTo({ top: top, behavior: 'smooth' });
      else bodyEl.scrollTop = top;
    } catch (e) { scrollBody(); }
  }

  function addMsg(html, who) {
    var m = el('div', 'sechat-msg ' + (who === 'me' ? 'me' : 'bot'), html);
    bodyEl.appendChild(m);
    return m;
  }

  /* ══════════ 다단계 시나리오 트리 엔진 (1 대분류 → 2 세부 → 3 요약 카드·CTA) ══════════ */
  function shortOf(t) { var i = String(t).indexOf(' '); return i > 0 ? String(t).slice(i + 1) : String(t); }
  function emojiOf(t) { var i = String(t).indexOf(' '); return i > 0 ? String(t).slice(0, i) : ''; }

  function buildTree() {
    if (ROOM) {
      var rd0 = roomData();
      var ui0 = (SE_TREE[LANG] || SE_TREE.en).ui || {};
      var ui1 = {};
      for (var uk0 in ui0) { if (Object.prototype.hasOwnProperty.call(ui0, uk0)) ui1[uk0] = ui0[uk0]; }
      if (rd0 && rd0.ph) ui1.ph = rd0.ph;
      var nodes0 = {};
      if (rd0) {
        var vip0 = isFriendVip();
        var fl0 = (vip0 && rd0.vipFaq && rd0.vipFaq.length) ? rd0.faq.concat(rd0.vipFaq) : rd0.faq;
        for (var ri0 = 0; ri0 < fl0.length; ri0++) {
          var f0 = fl0[ri0], id0 = 'r' + (ri0 + 1), cta0 = null;
          if (f0.x) cta0 = { label: f0.c || '', href: f0.x };
          else if (f0.act) cta0 = { label: f0.c || '', act: f0.act };
          nodes0[id0] = { id: id0, t: f0.q || '', s: '', i: '', b: f0.a || '', k: f0.k || f0.q || '', c: f0.c || '', kids: [], cta: cta0 };
        }
      }
      return { ui: ui1, nodes: nodes0 };
    }
    var src = SE_TREE[LANG] || SE_TREE.en;
    var nodes = {};
    var id;
    for (id in src) {
      if (id === 'ui') continue;
      var nd = src[id];
      nodes[id] = { id: id, t: nd.t || '', s: nd.s || '', i: nd.i || '', b: nd.b || '', k: nd.k || '', c: nd.c || '', kids: [], cta: null };
      if (nd.kids && nd.kids.length) nodes[id].kids = nd.kids.slice();
      if (nd.x) nodes[id].cta = { label: nd.c || '', href: nd.x };
    }
    var pack = PACKS[LANG] || PACKS.en;
    var ctxPack = pack[CTX] || pack.general;
    var ctxItems = (ctxPack && ctxPack.items) ? ctxPack.items : [];
    function fromItem(nid, it) {
      var a0 = (it.act && it.act.length) ? it.act[0] : null;
      return { id: nid, t: it.q, s: '', i: '', b: it.a, k: it.k || it.q, c: a0 ? a0.label : '', kids: [], cta: a0 ? { label: a0.label, act: a0.act, href: a0.href } : null };
    }
    /* 2026-12-28 — 닫힌 깔때기: 첫 분류(신상 3종)의 세부는 항상 FUNNEL_PACKS 의 신상 3종으로만 채운다. */
    if (nodes.c1) {
      var ks = [];
      for (var xi = 0; xi < 3 && xi < ctxItems.length; xi++) {
        var xid = 'x' + (xi + 1);
        nodes[xid] = fromItem(xid, ctxItems[xi]);
        ks.push(xid);
      }
      if (ks.length) nodes.c1.kids = ks;
    }
    return { ui: src.ui, nodes: nodes };
  }

  function getTree() {
    if (!treeObj) treeObj = buildTree();
    return treeObj;
  }

  function removeBlocks() {
    try {
      var old = bodyEl.querySelectorAll('.sechat-blk, .sechat-quickwrap');
      for (var i = 0; i < old.length; i++) {
        if (old[i].parentNode) old[i].parentNode.removeChild(old[i]);
      }
    } catch (e) {}
  }

  function addTyping() {
    var row = el('div', 'sechat-msg bot sechat-typing');
    row.setAttribute('role', 'status');
    row.setAttribute('aria-label', getTree().ui.typing);
    row.innerHTML = '<span class="sechat-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
    bodyEl.appendChild(row);
    scrollBody();
    return row;
  }

  function crumbs() {
    if (!crumbEl) return;
    if (!treePath.length) { crumbEl.hidden = true; crumbEl.innerHTML = ''; return; }
    var ui = getTree().ui;
    var sep = '<span class="sc-sep" aria-hidden="true">›</span>';
    var h = '<span class="sc-home">' + escapeHtml(ui.crumbHome) + '</span>';
    if (treePath.length >= 1) h += sep + '<span>' + escapeHtml(shortOf(getTree().nodes[treePath[0]].t)) + '</span>';
    if (treePath.length >= 2) h += sep + '<span class="sc-cur">' + escapeHtml(getTree().nodes[treePath[1]].t) + '</span>';
    if (!ROOM) {
      var n = Math.min(treePath.length + 1, 3);
      h += '<span class="sc-step">' + escapeHtml(String(ui.step).replace('{n}', String(n)).replace('{total}', '3')) + '</span>';
    }
    crumbEl.innerHTML = h;
    crumbEl.hidden = false;
  }

  /* 시작 화면: 카톡형 — 인사 말풍선 + 가벼운 빠른 질문 칩 (입력창은 맨 아래 고정 바) */
  function leaveRoot() {
    if (root) root.removeAttribute('data-root');
    if (composeEl && footEl && composeEl.parentNode !== footEl) {
      composeEl.classList.remove('sechat-compose--ask');
      footEl.insertBefore(composeEl, footEl.firstChild);
    }
  }
  function buildQuickChips() {
    if (ROOM) { var rc = buildRoomChips(); rc.id = 'sechatQuickChips'; return rc; }
    var a = askT();
    var chips = el('div', 'sechat-blk sechat-quickchips');
    chips.id = 'sechatQuickChips';
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', a.quick);
    var t = getTree();
    var cnt = 0;
    ['c1', 'c2', 'c3', 'c4'].forEach(function (id) {
      var n = t.nodes[id];
      if (!n || cnt >= 4) return;
      cnt++;
      var b = el('button', 'sechat-chip');
      b.type = 'button';
      b.setAttribute('data-cat', id);
      b.innerHTML = '<span class="sechat-chip-i" aria-hidden="true"></span><span class="sechat-chip-t"></span>';
      b.querySelector('.sechat-chip-i').textContent = emojiOf(n.t);
      b.querySelector('.sechat-chip-t').textContent = shortOf(n.t);
      b.addEventListener('click', function () { goNode([id], { userLabel: shortOf(n.t) }); });
      chips.appendChild(b);
    });
    return chips;
  }
  /* + 메뉴에서만 여는 빠른 질문 (첫 화면은 인사 말풍선 하나만) */
  function showQuickCats() {
    var old = bodyEl.querySelector('#sechatQuickChips');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    bodyEl.appendChild(buildQuickChips());
    scrollBody();
  }
  function togglePlusMenu() {
    var m = panel && panel.querySelector('#sechatPlusMenu'), b = panel && panel.querySelector('#sechatPlusBtn');
    if (!m) return;
    var willOpen = m.hidden;
    m.hidden = !willOpen;
    if (b) b.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  }
  function closePlusMenu() {
    var m = panel && panel.querySelector('#sechatPlusMenu'), b = panel && panel.querySelector('#sechatPlusBtn');
    if (m) m.hidden = true;
    if (b) b.setAttribute('aria-expanded', 'false');
  }
  /* ROOM 첫 화면 추천 질문 버튼 — 그 방 FAQ 목록을 세로 버튼으로 보여 준다 */
  function buildRoomChips() {
    var t = getTree();
    var wrap = el('div', 'sechat-blk sechat-opts sechat-opts--sub sechat-roomfaq');
    wrap.id = 'sechatRoomFaq';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', (t.ui && t.ui.hint) ? t.ui.hint : 'FAQ');
    Object.keys(t.nodes).forEach(function (id) {
      var n = t.nodes[id];
      if (!n) return;
      var b = el('button', 'sechat-opt sechat-sub sechat-roomfaq-b');
      b.type = 'button';
      b.setAttribute('data-faq', id);
      b.innerHTML = '<span class="sechat-opt-t"><span class="sechat-roomfaq-i" aria-hidden="true"></span><span class="sechat-roomfaq-t"></span></span><span class="sechat-opt-a" aria-hidden="true">→</span>';
      b.querySelector('.sechat-roomfaq-i').textContent = emojiOf(n.t);
      b.querySelector('.sechat-roomfaq-t').textContent = shortOf(n.t);
      var ul = shortOf(n.t);
      b.addEventListener('click', function () { goNode([id], { userLabel: ul }); });
      wrap.appendChild(b);
    });
    return wrap;
  }
  function renderRootView() {
    removeBlocks();
    var a = askT();
    var rd = ROOM ? roomData() : null;
    var vp = ROOM ? isFriendVip() : false;
    var helloHtml = rd ? ((vp && rd.vipGreet) ? rd.vipGreet : rd.greet) : a.greet;
    if (ROOM === 'friends' && rd) {
      var frn = frNudgeText(frKind(frTicket()), frTicket());
      if (frn) helloHtml = escapeHtml(rd.greet) + '<br><br>' + frn;
    }
    var hello = addMsg(helloHtml, 'bot');
    hello.className += ' sechat-msg--hello';
    if (root) { root.setAttribute('data-root', '1'); root.removeAttribute('data-active'); }
    crumbs();
    if (rd) { bodyEl.appendChild(buildRoomChips()); scrollToMsg(hello); return; }
    // 🌐 사장님과 1:1 통번역 채팅 — 첫 화면 바로가기
    var tr = transT();
    var cta = el('a', 'sechat-blk sechat-transcta');
    cta.id = 'sechatTransCta';
    cta.href = transLiveHref();
    cta.innerHTML = '<span class="sechat-transcta-ic" aria-hidden="true">🌐</span><span class="sechat-transcta-tx"><strong></strong><span></span></span><span class="sechat-transcta-ar" aria-hidden="true">→</span>';
    cta.querySelector('strong').textContent = tr.t;
    cta.querySelector('.sechat-transcta-tx span').textContent = tr.s;
    bodyEl.appendChild(cta);
    scrollToMsg(hello);
  }

  function renderRootOptions() { renderRootView(); }

  function addNavRow() {
    if (!treePath.length) return;
    var ui = getTree().ui;
    var nav = el('div', 'sechat-blk sechat-nav');
    var back = el('button', 'sechat-navbtn sechat-nav-back');
    back.type = 'button';
    back.textContent = ui.back;
    back.addEventListener('click', goBack);
    var home = el('button', 'sechat-navbtn sechat-nav-home');
    home.type = 'button';
    home.textContent = ui.home;
    home.addEventListener('click', goHome);
    nav.appendChild(back);
    nav.appendChild(home);
    bodyEl.appendChild(nav);
    scrollBody();
  }

  function leafParent(id) {
    if (id.charAt(0) === 'c' && id.length === 2) return id;
    if (id.charAt(0) === 'x') return 'c1';
    if (id.charAt(0) === 'g') return 'c2';
    if (id.charAt(0) === 't') return 'c3';
    if (id.charAt(0) === 'h') return 'c4';
    return 'c1';
  }

  function goNode(p, opts) {
    opts = opts || {};
    var t = getTree();
    var n = t.nodes[p[p.length - 1]];
    if (!n) return;
    treePath = p.slice();
    leaveRoot();
    removeBlocks();
    treeSeq++;
    var seq = treeSeq;
    if (opts.userLabel != null) addMsg(escapeHtml(opts.userLabel), 'me');
    if (opts.userLabel != null) logTurn('user', opts.userLabel);
    crumbs();
    var typing = addTyping();
    window.setTimeout(function () {
      if (seq !== treeSeq) return;
      if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
      if (n.kids && n.kids.length) {
        var msgC = addMsg(escapeHtml(n.i), 'bot');
        var wrap = el('div', 'sechat-blk sechat-opts sechat-opts--sub');
        n.kids.forEach(function (kid) {
          var kn = t.nodes[kid];
          if (!kn) return;
          var b = el('button', 'sechat-opt sechat-sub');
          b.type = 'button';
          b.setAttribute('data-kid', kid);
          b.innerHTML = '<span class="sechat-opt-t"></span><span class="sechat-opt-a" aria-hidden="true">→</span>';
          b.querySelector('.sechat-opt-t').textContent = kn.t;
          b.addEventListener('click', function () { goNode(p.concat([kid]), { userLabel: kn.t }); });
          wrap.appendChild(b);
        });
        bodyEl.appendChild(wrap);
        addNavRow();
        scrollToMsg(msgC);
      } else {
        var msgL = addMsg('<span class="sechat-leaf-t">' + escapeHtml(n.t) + '</span><br>' + n.b, 'bot');
        logTurn('assistant', plainOf(n.t + ' ' + n.b));
        var _frTk = (ROOM === 'friends' && n.cta && typeof n.cta.act === 'string' && n.cta.act.indexOf('tk:') === 0) ? n.cta.act : '';
        if (_frTk) { frTicketBlock(_frTk); }
        else if (n.cta || ROOM) {
          var acts = el('div', 'sechat-blk sechat-acts');
          if (n.cta && n.cta.href) {
            var a = el('a', 'sechat-act primary');
            a.href = n.cta.href;
            a.textContent = n.cta.label;
            acts.appendChild(a);
          } else if (n.cta) {
            var b2 = el('button', 'sechat-act primary');
            b2.type = 'button';
            b2.textContent = n.cta.label;
            b2.addEventListener('click', function () { runAct(n.cta.act); });
            acts.appendChild(b2);
          }
          var leadA = el('button', 'sechat-act sechat-leadact');
          leadA.type = 'button';
          leadA.setAttribute('data-leadcta', '1');
          leadA.textContent = leadT().cta;
          leadA.addEventListener('click', function () { openLeadForm(); });
          acts.appendChild(leadA);
          if (!ROOM) {
            var live = el('button', 'sechat-act sechat-act--live');
            live.type = 'button';
            live.textContent = '💬 ' + liveCta();
            live.addEventListener('click', function () { openLiveChat(); });
            acts.appendChild(live);
          }
          bodyEl.appendChild(acts);
        }
        addNavRow();
        scrollToMsg(msgL);
      }
      if (root) root.setAttribute('data-active', '1');
    }, 250);
  }

  function goBack() {
    if (!treePath.length) return;
    if (treePath.length <= 1) { goHome(); return; }
    goNode(treePath.slice(0, -1), {});
  }

  function goHome() {
    treePath = [];
    treeSeq++;
    removeBlocks();
    renderRootView();
  }

  function normStr(sx) {
    return String(sx == null ? '' : sx).toLowerCase()
      .replace(/<[^>]+>/g, ' ')
      .replace(/[\ud800-\udfff]/g, ' ')
      .replace(/[^0-9a-z\u00c0-\u024f\u0370-\u1fff\u3040-\uffff]+/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  function heapScore(text, hay) {
    var src = normStr(text);
    if (!src || !hay) return 0;
    var toks = src.split(' ');
    var sc = 0, i, j;
    for (i = 0; i < toks.length; i++) {
      var tk = toks[i];
      var minL = /^[a-z]+$/.test(tk) ? 4 : 2;
      if (tk.length >= minL && hay.indexOf(tk) > -1) sc += (tk.length >= 4 ? 5 : 3);
    }
    var grams = {};
    for (i = 0; i < toks.length; i++) {
      var t2 = toks[i];
      if (t2.length < 2) continue;
      if (/^[a-z]+$/.test(t2) && t2.length < 4) continue;
      for (j = 0; j < t2.length - 1; j++) grams[t2.substr(j, 2)] = 1;
    }
    for (var g in grams) {
      if (Object.prototype.hasOwnProperty.call(grams, g) && hay.indexOf(g) > -1) sc += 1;
    }
    return sc;
  }

  /* 핵심 키워드(k) 정밀 일치 점수 — 부분문자열이 아니라 토큰이 정확히 같을 때만 카운트 */
  function kwScore(text, k) {
    var src = normStr(text);
    var hay = normStr(k);
    if (!src || !hay) return 0;
    var toks = src.split(' ');
    var hs = hay.split(' ');
    var set = {};
    for (var h = 0; h < hs.length; h++) set[hs[h]] = 1;
    var sc = 0;
    for (var i = 0; i < toks.length; i++) {
      var tk = toks[i];
      var minL = /^[a-z]+$/.test(tk) ? 4 : 2;
      if (tk.length >= minL && set[tk]) sc += (tk.length >= 4 ? 5 : 3);
    }
    return sc;
  }

  function rankInput(text) {
    var t = getTree();
    var ranked = [];
    for (var id in t.nodes) {
      if (!Object.prototype.hasOwnProperty.call(t.nodes, id)) continue;
      var n = t.nodes[id];
      if (!n.kids.length && !n.b) continue;
      var hay = normStr([n.t, n.s, n.i, n.b, n.k].join(' '));
      ranked.push({ id: id, score: heapScore(text, hay), kw: kwScore(text, n.k) });
    }
    ranked.sort(function (a, b) { return b.score - a.score; });
    return ranked;
  }

  function recoPicks(ranked) {
    var t = getTree();
    var picks = [];
    for (var i = 0; i < ranked.length && picks.length < 3; i++) {
      var r = ranked[i];
      if (r.score > 0 && t.nodes[r.id] && picks.indexOf(r.id) === -1) picks.push(r.id);
    }
    var defs = ROOM ? Object.keys(t.nodes).slice(0, 3) : ['x1', 'c2', 'c4'];
    for (var j = 0; j < defs.length && picks.length < 3; j++) {
      if (picks.indexOf(defs[j]) === -1 && t.nodes[defs[j]]) picks.push(defs[j]);
    }
    return picks;
  }

  function appendRecoOpts(picks) {
    var t = getTree();
    var wrap = el('div', 'sechat-blk sechat-opts sechat-opts--sub');
    picks.forEach(function (id) {
      var kn = t.nodes[id];
      if (!kn) return;
      var b = el('button', 'sechat-opt sechat-sub');
      b.type = 'button';
      b.setAttribute('data-reco', id);
      b.innerHTML = '<span class="sechat-opt-t"></span><span class="sechat-opt-a" aria-hidden="true">→</span>';
      b.querySelector('.sechat-opt-t').textContent = kn.t;
      b.addEventListener('click', function () { goNode(ROOM ? [id] : ((id.charAt(0) === 'c' && id.length === 2) ? [id] : [leafParent(id), id]), { userLabel: kn.t }); });
      wrap.appendChild(b);
    });
    bodyEl.appendChild(wrap);
    addNavRow();
    if (root) root.setAttribute('data-active', '1');
  }

  function showReco(ranked) {
    leaveRoot();
    removeBlocks();
    treeSeq++;
    var seq = treeSeq;
    var typing = addTyping();
    window.setTimeout(function () {
      if (seq !== treeSeq) return;
      if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
      var msg = addMsg(escapeHtml(getTree().ui.reco), 'bot');
      appendRecoOpts(recoPicks(ranked));
      scrollToMsg(msg);
    }, 250);
  }

  /* ── 하이브리드 AI 훅 (A 구조) ─────────────────────────────────────────────
     window.SE_AI_ENDPOINT 를 설정한 사이트에서만 동작한다.
       window.SE_AI_ENDPOINT = 'https://se-chatbot-ai.<계정>.workers.dev/';   // Cloudflare 워커 주소
       window.SE_AI_MANUAL   = '상품·가격·배송·환불·영업시간 매뉴얼';          // 선택(서버 KV 매뉴얼이 있으면 그쪽 우선)
       window.SE_AI_SITE_ID  = 'my-shop';                                      // 선택(기본: 호스트 이름)
     버튼·핵심 키워드로 답하면 0원(기존 다단계 트리). 매칭 실패한 자유 문장 질문만 AI 로 보낸다.
     미설정·오류·한도 초과 시에는 지금처럼 추천 3버튼(showReco)으로 안전하게 폴백한다. */
  var AI_LOCALE = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN', es: 'es-ES', fr: 'fr-FR', hi: 'hi-IN', de: 'de-DE', ar: 'ar-SA', pt: 'pt-BR', it: 'it-IT', th: 'th-TH', id: 'id-ID', vi: 'vi-VN', nl: 'nl-NL' };
  var AI_READ = {
    ko: '답변 읽어 주기', en: 'Read aloud', ja: '読み上げ', zh: '朗读', es: 'Leer en voz alta', fr: 'Lire à voix haute',
    hi: 'पढ़कर सुनाएँ', de: 'Vorlesen', ar: 'قراءة بصوت عالٍ', pt: 'Ler em voz alta', it: 'Leggi ad alta voce',
    th: 'อ่านออกเสียง', id: 'Bacakan', vi: 'Đọc to', nl: 'Voorlezen'
  };

  function aiConfig() {
    try {
      var ep = (typeof window.SE_AI_ENDPOINT === 'string') ? window.SE_AI_ENDPOINT.trim() : '';
      if (!ep || !/^https?:\/\//i.test(ep)) return null;
      var manual = (typeof window.SE_AI_MANUAL === 'string') ? window.SE_AI_MANUAL : '';
      var sid = (typeof window.SE_AI_SITE_ID === 'string' && window.SE_AI_SITE_ID.trim()) ? window.SE_AI_SITE_ID.trim() : '';
      if (!sid) sid = 'se-' + String(location.hostname || 'site').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      return { endpoint: ep, manual: manual, siteId: sid };
    } catch (e) { return null; }
  }

  function aiReadLabel() { return AI_READ[LANG] || AI_READ.en; }

  function speakOut(txt) {
    try {
      var syn = window.speechSynthesis;
      if (!syn || typeof window.SpeechSynthesisUtterance === 'undefined') return;
      if (syn.cancel) syn.cancel();
      var u = new window.SpeechSynthesisUtterance(String(txt || ''));
      u.lang = AI_LOCALE[LANG] || 'en-US';
      u.rate = 1;
      syn.speak(u);
    } catch (e) {}
  }

  function showAIAnswer(answer, ranked) {
    var msg = el('div', 'sechat-msg bot sechat-ai');
    msg.setAttribute('data-ai', '1');
    msg.innerHTML = escapeHtml(answer).replace(/\r\n?/g, '\n').replace(/\n/g, '<br>');
    bodyEl.appendChild(msg);
    logTurn('assistant', answer);
    appendRecoOpts(recoPicks(ranked));
    appendLeadCta();
    scrollToMsg(msg);
  }

  function askAI(q, ranked) {
    leaveRoot();
    var cfg = aiConfig();
    if (!cfg) { showReco(ranked); return; }
    removeBlocks();
    treeSeq++;
    var seq = treeSeq;
    var typing = addTyping();
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = ctrl ? window.setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 12000) : null;
    var finish = function () { if (timer) { window.clearTimeout(timer); timer = null; } };
    var opts = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q, lang: LANG, manual: cfg.manual, siteId: cfg.siteId, step: Math.min(aiStep, 2), room: ROOM || undefined, vip: (ROOM && isFriendVip()) ? 1 : undefined }) };
    if (ctrl) opts.signal = ctrl.signal;
    fetch(cfg.endpoint, opts)
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (d) { return { status: r.status, data: d }; }); })
      .then(function (res) {
        finish();
        if (seq !== treeSeq) return;
        if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
        var d = res.data;
        if (res.status === 200 && d && d.ok && typeof d.answer === 'string' && d.answer.replace(/\s+/g, '')) {
          showAIAnswer(d.answer.trim(), ranked);
          if (aiStep < 2) aiStep++;
        } else {
          showReco(ranked);
        }
      })
      .catch(function () {
        finish();
        if (seq !== treeSeq) return;
        if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
        showReco(ranked);
      });
  }


  /* ══════════ 상담 접수(이메일) + 양쪽 요약 — 오더 흐름 연동 ══════════
     · 챗봇 상담 뒤 「📩 상담 접수」 → 이름·이메일·개인정보 동의 → 사장님(고객사)용 요약 + AI 추천 첫 답장 전송
     · 고객용 확인 요약은 화면에 바로(복사·저장). worker /lead + 메일 설정이 있으면 확인 메일도 발송.
     · 설정: window.SE_LEAD_ENDPOINT(접수 폼 주소 · 기본 flowform) · window.SE_LEAD_WORKER(선택 · 기본 SE_AI_ENDPOINT + '/lead') */
  var LEAD_DEFAULT_FORM = 'https://flowform.to/shortsevolve.ai@gmail.com';
  function leadT() { return LEAD_L10N[LANG] || LEAD_L10N.en; }
  function leadFill(tpl, map) { return String(tpl || '').replace(/\{(\w+)\}/g, function (m, k) { return (map && map[k] != null) ? String(map[k]) : m; }); }
  function plainOf(html) { return String(html == null ? '' : html).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim(); }
  function logTurn(role, text) {
    var t = plainOf(text);
    if (!t) return;
    chatLog.push({ role: role, text: t.slice(0, 1200) });
    if (chatLog.length > 60) chatLog.shift(); /* 최대 60개 메시지(약 30턴) 보관 */
  }
  function leadTranscript() {
    if (!chatLog.length) return '(대화 기록 없음)';
    var out = [];
    for (var i = 0; i < chatLog.length; i++) out.push((chatLog[i].role === 'user' ? '고객' : 'AI') + ': ' + chatLog[i].text);
    return out.join('\n');
  }
  function leadStamp() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function leadConfig() {
    var cfg = { form: LEAD_DEFAULT_FORM, worker: '' };
    try {
      var f = (typeof window.SE_LEAD_ENDPOINT === 'string') ? window.SE_LEAD_ENDPOINT.trim() : '';
      var w = (typeof window.SE_LEAD_WORKER === 'string') ? window.SE_LEAD_WORKER.trim() : '';
      if (/^https?:\/\//i.test(f)) cfg.form = f;
      if (/^https?:\/\//i.test(w)) cfg.worker = w;
      else {
        var ai = aiConfig();
        if (ai) cfg.worker = ai.endpoint.replace(/\/+$/, '') + '/lead';
      }
    } catch (e) {}
    return cfg;
  }
  function leadSiteName() { return (LANG === 'ko') ? '쇼츠 에볼브' : 'SHORTS EVOLVE'; }
  function leadLangName() { return LEAD_LANGNAME[LANG] || LANG; }
  /* worker /lead 없이(또는 실패·템플릿 폴백일 때) 쓰는 로컬 요약 — 지어낸 사실 없이 접수·회신 약속만 */
  function leadLocalSummary(d) {
    var T = leadT();
    var siteName = leadSiteName();
    var langName = leadLangName();
    var lastUser = '';
    for (var i = chatLog.length - 1; i >= 0; i--) { if (chatLog[i].role === 'user') { lastUser = chatLog[i].text; break; } }
    var topic = d.topic || lastUser || T.rNone;
    var visitorName = d.name || (LANG === 'ko' ? '고객' : 'there');
    var stamp = leadStamp();
    var parts = [];
    if (d.topic) parts.push('원하는 품목·목적: ' + d.topic);
    if (d.when) parts.push('희망 일정·수량: ' + d.when);
    var users = [];
    for (var j = 0; j < chatLog.length; j++) { if (chatLog[j].role === 'user') users.push(chatLog[j].text); }
    if (users.length) parts.push('고객 질문: ' + users.slice(-3).join(' / '));
    var lastBot = '';
    for (var k = chatLog.length - 1; k >= 0; k--) { if (chatLog[k].role === 'assistant') { lastBot = chatLog[k].text; break; } }
    if (lastBot) parts.push('최근 안내: ' + lastBot.slice(0, 160));
    if (!parts.length) parts.push(T.rNone);
    var summary = parts.join('\n').slice(0, 600);
    var suggestedReply = leadFill(T.rReply, { name: visitorName, topic: String(topic).slice(0, 160) });
    var transcript = leadTranscript();
    var customerSummary = '[' + siteName + '] ' + T.rSubject + '\n• ' + T.rName + ': ' + (d.name || '-') + '\n• ' + T.rTopic + ': ' + String(topic).slice(0, 160) + '\n• ' + T.rTime + ': ' + stamp + '\n\n' + leadFill(T.rAck, { email: d.email })
      + '\n\n' + T.rSum + ':\n' + summary;
    var ownerSubject = '[상담 접수][고객 언어: ' + langName + '] ' + (d.name || d.email) + (d.topic ? ' · ' + String(d.topic).slice(0, 60) : '');
    var ownerText = [
      '[고객 언어] ' + langName + ' (' + LANG + ')',
      '이름: ' + (d.name || '-'),
      '연락처/이메일: ' + d.email + (d.phone ? ' · ' + d.phone : ''),
      '원하는 품목·목적: ' + (d.topic || '(미기재)'),
      '희망 일정·수량: ' + (d.when || '(미기재)'),
      '접수 일시: ' + stamp,
      '',
      '핵심 문의·상담 요약:',
      summary,
      '',
      'AI 추천 첫 답장 (' + langName + ' · 2~3줄):',
      suggestedReply,
      '',
      '고객용 확인 요약 (' + langName + '):',
      customerSummary,
      '',
      '[전체 대화 전문 (고객 ↔ AI)]',
      transcript
    ].join('\n');
    return { ai: false, summary: summary, suggestedReply: suggestedReply, customerSummary: customerSummary, ownerSummary: { subject: ownerSubject, text: ownerText }, delivery: { owner: 'none', customer: 'none' } };
  }
  function askLeadWorker(payload) {
    var cfg = leadConfig();
    if (!cfg.worker) return Promise.resolve(null);
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = ctrl ? window.setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 6000) : null;
    var opts = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) };
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(cfg.worker, opts)
      .then(function (r) { return r.json().catch(function () { return null; }); })
      .then(function (o) { if (timer) window.clearTimeout(timer); return (o && o.ok && o.ownerSummary) ? o : null; })
      .catch(function () { if (timer) window.clearTimeout(timer); return null; });
  }
  function postLeadForm(payload, built) {
    var cfg = leadConfig();
    var body = {
      '_subject': built.ownerSummary.subject,
      '_gotcha': '',
      '문의 유형': '챗봇 상담 접수 — ' + (location.pathname || '/'),
      '고객 언어': leadLangName() + ' (' + LANG + ')',
      '이름': payload.name || '-',
      '연락처/이메일': payload.email + (payload.phone ? ' · ' + payload.phone : ''),
      '원하는 품목·목적': payload.topic || '-',
      '희망 일정·수량': payload.when || '-',
      '핵심 문의·상담 요약': built.summary || '-',
      'AI 추천 첫 답장 (2~3줄)': built.suggestedReply || '-',
      '고객용 확인 요약': built.customerSummary || '-',
      '전체 대화 전문': leadTranscript(),
      '개인정보 동의': '동의',
      '사이트': String(location.origin + (location.pathname || '/')),
      'name': payload.name || payload.email,
      'email': payload.email,
      'message': built.ownerSummary.text,
      'language': LANG
    };
    /* #118430 — 사장님 메일 쌍방 통번역: [한국어 번역] + [고객 원문] 함께 */
    if (built.bilingual && built.bilingual.ready) {
      var bi = built.bilingual, kto = bi.translated_ko || {}, ori = bi.original || {};
      body['🇰🇷 한국어 번역 · 원하는 품목·목적'] = kto.topic || '-';
      body['🇰🇷 한국어 번역 · 희망 일정·수량'] = kto.when || '-';
      if (kto.note) body['🇰🇷 한국어 번역 · 남긴 메모'] = kto.note;
      body['🌐 고객 원문 (' + leadLangName() + ')'] = [
        ori.topic ? '품목·목적: ' + ori.topic : '',
        ori.when ? '일정·수량: ' + ori.when : '',
        ori.note ? '메모: ' + ori.note : ''
      ].filter(Boolean).join('\n') || '-';
    }
    return fetch(cfg.form, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (o) { return { ok: !!(r.ok && String(o.success) !== 'false'), data: o }; }); });
  }
  function appendLeadCta() {
    if (!bodyEl) return;
    var wrap = el('div', 'sechat-blk sechat-leadcta');
    var b = el('button', 'sechat-leadbtn');
    b.type = 'button';
    b.setAttribute('data-leadcta', '1');
    b.textContent = leadT().cta;
    b.addEventListener('click', function () { openLeadForm(); });
    wrap.appendChild(b);
    bodyEl.appendChild(wrap);
    return wrap;
  }
  function openLeadForm() {
    if (!bodyEl) return;
    var old = bodyEl.querySelector('.sechat-leadform');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var T = leadT();
    var f = el('form', 'sechat-blk sechat-leadform');
    f.id = 'sechatLeadForm';
    f.setAttribute('novalidate', 'novalidate');
    f.innerHTML = '<h4 class="sechat-lead-tt"></h4><p class="sechat-lead-d"></p>' +
      '<input class="sechat-leadin" id="sechatLeadName" type="text" maxlength="60" autocomplete="name">' +
      '<input class="sechat-leadin" id="sechatLeadEmail" type="email" maxlength="120" autocomplete="email" inputmode="email">' +
      '<input class="sechat-leadin" id="sechatLeadPhone" type="tel" maxlength="40" autocomplete="tel">' +
      '<input class="sechat-leadin" id="sechatLeadTopic" type="text" maxlength="200">' +
      '<input class="sechat-leadin" id="sechatLeadWhen" type="text" maxlength="120">' +
      '<label class="sechat-leadchk"><input id="sechatLeadConsent" type="checkbox"><span class="sechat-lead-consent-t"></span></label>' +
      '<label class="sechat-leadchk"><input id="sechatLeadCopy" type="checkbox" checked><span class="sechat-lead-copy-t"></span></label>' +
      '<p class="sechat-leaderr" hidden></p>' +
      '<button class="sechat-leadsub" id="sechatLeadSubmit" type="submit"></button>';
    f.querySelector('.sechat-lead-tt').textContent = T.title;
    f.querySelector('.sechat-lead-d').textContent = T.desc;
    var setPh = function (id, ph) { var n = f.querySelector('#' + id); if (n) { n.setAttribute('placeholder', ph); n.setAttribute('aria-label', ph); } };
    setPh('sechatLeadName', T.name + ' · ' + T.nameP);
    setPh('sechatLeadEmail', T.email + ' · ' + T.emailP);
    setPh('sechatLeadPhone', T.phone + ' · ' + T.phoneP);
    setPh('sechatLeadTopic', T.topic + ' · ' + T.topicP);
    setPh('sechatLeadWhen', T.when + ' · ' + T.whenP);
    f.querySelector('.sechat-lead-consent-t').textContent = T.consent;
    f.querySelector('.sechat-lead-copy-t').textContent = T.copyOpt;
    f.querySelector('#sechatLeadSubmit').textContent = T.submit;
    f.addEventListener('submit', function (ev) { ev.preventDefault(); submitLeadForm(f); });
    bodyEl.appendChild(f);
    try { f.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (eSc) {}
    try { f.querySelector('#sechatLeadEmail').focus({ preventScroll: true }); } catch (eF) {}
  }
  function submitLeadForm(f) {
    var T = leadT();
    var q = function (id) { return f.querySelector('#' + id); };
    var name = (q('sechatLeadName').value || '').trim();
    var email = (q('sechatLeadEmail').value || '').trim();
    var phone = (q('sechatLeadPhone').value || '').trim();
    var topic = (q('sechatLeadTopic').value || '').trim();
    var when = (q('sechatLeadWhen').value || '').trim();
    var consent = q('sechatLeadConsent').checked;
    var wantCopy = q('sechatLeadCopy').checked;
    var errEl = f.querySelector('.sechat-leaderr');
    if (errEl) errEl.hidden = true;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !consent) {
      if (errEl) { errEl.textContent = T.req; errEl.hidden = false; }
      try { (consent ? q('sechatLeadEmail') : q('sechatLeadConsent')).focus(); } catch (e) {}
      return;
    }
    var btn = q('sechatLeadSubmit');
    if (btn) { btn.disabled = true; btn.textContent = T.sending; }
    var cfg = aiConfig();
    var payload = {
      siteId: cfg ? cfg.siteId : ('se-' + String(location.hostname || 'site').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')),
      lang: LANG, name: name, email: email, phone: phone, topic: topic, when: when,
      consent: true, wantCopy: wantCopy, transcript: chatLog.slice()
    };
    askLeadWorker(payload).then(function (wd) {
      var built;
      if (wd) {
        var loc = leadLocalSummary(payload);
        built = {
          ai: !!wd.ai, summary: wd.summary || loc.summary, suggestedReply: wd.suggestedReply || loc.suggestedReply,
          customerSummary: wd.customerSummary || loc.customerSummary, ownerSummary: wd.ownerSummary,
          bilingual: wd.bilingual || null,
          delivery: wd.delivery || { owner: 'none', customer: 'none' }
        };
        var trW = leadTranscript();
        if (built.ownerSummary && built.ownerSummary.text && String(built.ownerSummary.text).indexOf('[전체 대화 전문') < 0) {
          built.ownerSummary.text = String(built.ownerSummary.text) + '\n\n[전체 대화 전문 (고객 ↔ AI)]\n' + trW;
        }
        if (built.customerSummary && built.summary && String(built.customerSummary).indexOf(String(built.summary).slice(0, 30)) < 0) {
          built.customerSummary = String(built.customerSummary) + '\n\n' + T.rSum + ':\n' + built.summary;
        }
      } else {
        built = leadLocalSummary(payload);
      }
      var needPost = !(built.delivery && built.delivery.owner === 'email');
      return (needPost ? postLeadForm(payload, built) : Promise.resolve({ ok: true })).then(function (res) {
        if (!res || !res.ok) throw new Error('send failed');
        showLeadResult(f, payload, built, wantCopy);
      });
    }).catch(function () {
      if (btn) { btn.disabled = false; btn.textContent = T.submit; }
      if (errEl) { errEl.textContent = T.err; errEl.hidden = false; }
    });
  }
  function showLeadResult(f, payload, built, wantCopy) {
    var T = leadT();
    var ok = el('div', 'sechat-blk sechat-leadok');
    ok.setAttribute('data-leadok', '1');
    ok.innerHTML = '<strong class="sechat-lead-okt"></strong><p class="sechat-lead-okd"></p>';
    ok.querySelector('.sechat-lead-okt').textContent = T.okT;
    ok.querySelector('.sechat-lead-okd').textContent = T.okD;
    if (built.delivery && built.delivery.customer === 'email') {
      var em = el('p', 'sechat-lead-email');
      em.textContent = leadFill(T.emailSent, { email: payload.email });
      ok.appendChild(em);
    }
    if (wantCopy) {
      var tt = el('strong', 'sechat-lead-sumt');
      tt.textContent = T.sumTitle;
      ok.appendChild(tt);
      var pre = el('pre', 'sechat-leadsum');
      pre.textContent = built.customerSummary;
      ok.appendChild(pre);
      var row = el('div', 'sechat-leadrow');
      var cp = el('button', 'sechat-leadcp');
      cp.type = 'button';
      cp.setAttribute('data-lead-copy', '1');
      cp.textContent = '📋 ' + T.copy;
      cp.addEventListener('click', function () {
        var txt = built.customerSummary;
        var done = function () { cp.textContent = '✓ ' + T.copied; window.setTimeout(function () { cp.textContent = '📋 ' + T.copy; }, 2200); };
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(done, function () { leadFallbackCopy(txt); done(); });
          } else { leadFallbackCopy(txt); done(); }
        } catch (e) { leadFallbackCopy(txt); done(); }
      });
      var sv = el('button', 'sechat-leadcp');
      sv.type = 'button';
      sv.setAttribute('data-lead-save', '1');
      sv.textContent = '💾 ' + T.save;
      sv.addEventListener('click', function () {
        try {
          var blob = new Blob([built.customerSummary], { type: 'text/plain;charset=utf-8' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'se-chatbot-summary-' + new Date().toISOString().slice(0, 10) + '.txt';
          document.body.appendChild(a); a.click();
          window.setTimeout(function () { try { URL.revokeObjectURL(a.href); a.parentNode.removeChild(a); } catch (e2) {} }, 500);
        } catch (e) {}
      });
      row.appendChild(cp);
      row.appendChild(sv);
      ok.appendChild(row);
    }
    if (f && f.parentNode) f.parentNode.replaceChild(ok, f);
    try { ok.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e3) {}
  }
  function leadFallbackCopy(txt) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', 'readonly');
      ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    } catch (e2) {}
  }

  function handleSearch(text) {
    var q = String(text == null ? '' : text).trim();
    if (!q) return;
    addMsg(escapeHtml(q), 'me');
    logTurn('user', q);
    var ranked = rankInput(q);
    var top = ranked[0];
    var matched = (top && top.score >= 3) ? top : null;
    var cfg = aiConfig();
    if (matched && cfg) {
      // AI 가 켜져 있으면 "핵심 키워드(k)가 실제로 맞은" 경우만 0원 즉답으로 본다.
      // 영문 2글자 조각·흔한 단어의 우연 일치로 자유 문장이 버튼 답으로 새는 것을 막는다.
      // (짧은 키워드 입력 1~3단어 → 1개 일치면 충분 · 4단어 이상 긴 문장 → 2개 이상 일치해야 즉답)
      var nTok = normStr(q).split(' ').length;
      var thr = nTok >= 4 ? 6 : 3;
      var bestKw = 0, bestR = null;
      for (var i = 0; i < ranked.length; i++) {
        var kw = ranked[i].kw || 0;
        if (kw > bestKw || (kw === bestKw && bestR && ranked[i].score > bestR.score)) { bestKw = kw; bestR = ranked[i]; }
      }
      matched = (bestR && bestKw >= thr) ? bestR : null;
    }
    if (matched) {
      if (ROOM) goNode([matched.id], {});
      else if (matched.id.charAt(0) === 'c' && matched.id.length === 2) goNode([matched.id], {});
      else goNode([leafParent(matched.id), matched.id], {});
    } else if (cfg) {
      askAI(q, ranked);
    } else {
      showReco(ranked);
    }
  }

  function sendTyped() {
    var inp = panel ? panel.querySelector('#sechatInput') : null;
    if (!inp) return;
    var v = inp.value || '';
    if (!v.trim()) return;
    inp.value = '';
    handleSearch(v);
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ── 페이지 동작 연결 ─────────────────────────────────── */
  function clickOrScroll(sel) {
    var t = null;
    try { t = document.querySelector(sel); } catch (e) {}
    if (t) { try { t.click(); } catch (e) {} return true; }
    return false;
  }

  function runAct(act) {
    if (act === 'tawk') { openLiveChat(); return; }
    /* ── 6개 핵심 방 전담 상담 — 그 방의 실제 버튼을 눌러 준다 ── */
    if (act === 'room:gift') { closePanel(); if (!clickOrScroll('#giftBtn')) clickOrScroll('#pwdBtn'); return; }
    if (act === 'room:mk') { closePanel(); clickOrScroll('#mkBarBtn'); return; }
    if (act === 'room:pay') { closePanel(); if (!clickOrScroll('#payBarBtn')) clickOrScroll('#payHintCta'); return; }
    if (act === 'room:form') {
      closePanel();
      var fcr = document.getElementById('formCard');
      if (fcr) { try { fcr.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (eFc) {} }
      var brd = document.getElementById('brand');
      if (brd) { window.setTimeout(function () { try { brd.focus({ preventScroll: true }); } catch (eB) {} }, 420); }
      return;
    }
    if (act === 'consult') {
      closePanel();
      if (!clickOrScroll('[data-consult-open]')) {
        var c = document.getElementById('consult');
        if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else openLeadForm();
      }
      return;
    }
    if (act === 'scrollFaqLocal') {
      closePanel();
      var fq = document.getElementById('faq');
      if (fq) fq.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (act === 'deals') {
      closePanel();
      if (!clickOrScroll('[data-td-open]')) clickOrScroll('#tdMainCta');
      return;
    }
    if (act === 'partner') {
      closePanel();
      if (typeof window.seOpenList === 'function') { window.seOpenList(); return; }
      if (!clickOrScroll('[data-list]')) {
        var g = document.getElementById('bizNo');
        if (g) g.focus();
      }
      return;
    }
    if (act === 'scrollBlocks') {
      closePanel();
      var b = document.getElementById('blocks');
      if (b) b.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (act === 'scrollFaqDeals') {
      closePanel();
      var f = document.getElementById('faq');
      if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (act === 'scrollGate') {
      closePanel();
      var gate = document.getElementById('gate') || document.getElementById('bizNo');
      if (gate) gate.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (act === 'builderA' || act === 'builderB' || act === 'builderC' || act === 'builderD') {
      closePanel();
      var letter = act.slice(-1).toUpperCase();
      var tab = document.getElementById('cubeTab' + letter);
      if (tab) { try { tab.click(); } catch (e) {} }
      var anchor = document.getElementById('cubePicker') || document.getElementById('cubeStage');
      if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
  }

  /* ── 열기 / 닫기 ──────────────────────────────────────── */
  function openPanel() {
    panel.hidden = false;
    if (root) setBottom(baseBottom);
    fab.setAttribute('aria-expanded', 'true');
    fab.style.display = 'none';
    treeObj = null;
    bodyEl.innerHTML = '';
    treePath = [];
    treeSeq++;
    chatLog = [];
    aiStep = 0;
    renderRootOptions();
    paintChrome();
    frSyncNudge();
    try { var first = bodyEl.querySelector('.sechat-chip'); if (first) first.focus({ preventScroll: true }); } catch (e) {}
  }
  function closePanel() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    fab.setAttribute('aria-expanded', 'false');
    fab.style.display = '';
    window.setTimeout(dodgeFab, 60);
    frSyncNudge();
  }

  /* ── Tawk.to 실시간 채팅 (지연 로드 + 기본 런처 숨김) ── */
  var tawkState = 'idle';
  var tawkReady = false;
  var tawkPending = null;

  var tawkTimer = 0;
  var tawkScript = null;
  var TAWK_TIMEOUT_MS = 7000;
  function tawkFail() {
    if (tawkTimer) { window.clearTimeout(tawkTimer); tawkTimer = 0; }
    if (tawkState === 'ready') return;
    tawkState = 'idle';
    tawkPending = null;
    try { if (tawkScript && tawkScript.parentNode) tawkScript.parentNode.removeChild(tawkScript); } catch (e) {}
    tawkScript = null;
    showLiveFallback();
  }
  function ensureTawk(cb) {
    tawkPending = cb;
    if (tawkReady) { flushTawk(); return; }
    if (tawkState !== 'idle') return;
    tawkState = 'loading';
    window.Tawk_API = window.Tawk_API || {};
    window.Tawk_LoadStart = new Date();
    window.Tawk_API.onLoad = function () {
      if (tawkTimer) { window.clearTimeout(tawkTimer); tawkTimer = 0; }
      tawkReady = true;
      tawkState = 'ready';
      try { window.Tawk_API.hideWidget(); } catch (e) {}
      flushTawk();
    };
    window.Tawk_API.onChatMinimized = function () {
      try { window.Tawk_API.hideWidget(); } catch (e) {}
    };
    var s = document.createElement('script');
    s.async = true;
    s.src = TAWK_SRC;
    s.charset = 'UTF-8';
    s.setAttribute('crossorigin', '*');
    s.onerror = function () { tawkFail(); };
    tawkScript = s;
    document.body.appendChild(s);
    if (tawkTimer) window.clearTimeout(tawkTimer);
    tawkTimer = window.setTimeout(function () { if (!tawkReady) tawkFail(); }, TAWK_TIMEOUT_MS);
  }
  /* 실시간 채팅 로드 실패 시: 챗봇 패널에 이메일·간편 문의 폼 폴백 안내를 띄운다 */
  function showLiveFallback() {
    var t = LIVE_FALLBACK[LANG] || LIVE_FALLBACK.en;
    try {
      if (panel.hidden) openPanel();
      leaveRoot();
      addMsg(t.html, 'bot');
      var acts = el('div', 'sechat-acts');
      var a1 = el('a', 'sechat-act primary');
      a1.href = 'mailto:shortsevolve.ai@gmail.com';
      a1.textContent = t.mail;
      var b2 = el('button', 'sechat-act');
      b2.type = 'button';
      b2.textContent = t.form;
      b2.addEventListener('click', function () { runAct('consult'); });
      acts.appendChild(a1);
      acts.appendChild(b2);
      bodyEl.appendChild(acts);
      scrollBody();
    } catch (e) {}
  }
  function flushTawk() {
    var fn = tawkPending;
    tawkPending = null;
    if (fn) { try { fn(); } catch (e) {} }
  }
  function openLiveChat() {
    /* #118520 — ＋ 메뉴 「1:1 실시간 채팅」 → 15개국어 실시간 통번역 1:1 채팅(/live/)으로 바로 연결.
       손님은 자기 언어로 말하고, 사장님에게는 한국어 번역으로 보이며, 첫 메시지 때 사장님 전용 입장 링크가 메일로 간다. */
    closePanel();
    try { window.location.href = transLiveHref(); return; } catch (e) {}
    ensureTawk(function () {
      try { if (window.Tawk_API.showWidget) window.Tawk_API.showWidget(); } catch (e) {}
      try { window.Tawk_API.maximize(); } catch (e) {}
    });
  }

  /* ── 하단 고정 바 높이에 맞춰 버튼·패널 위치 보정 ─────── */
  var barRaf = 0;
  var baseBottom = 16;
  var dodgePx = 0;
  var dodgeTimer = 0;
  function setBottom(px) {
    if (root) root.style.setProperty('--sechat-bottom', Math.round(px) + 'px');
  }
  function measureBars() {
    barRaf = 0;
    var vw = window.innerWidth || document.documentElement.clientWidth || 0;
    var b = vw <= 640 ? 24 : 16;
    try {
      var vh = window.innerHeight || document.documentElement.clientHeight || 0;
      var bars = document.querySelectorAll('.mbar, .dock, .nx-bar' + (ROOM === 'talk' ? ', #ft, #payBar, #payHint' : ''));
      for (var i = 0; i < bars.length; i++) {
        var node = bars[i];
        if (node.classList && node.classList.contains('dock') && !node.classList.contains('on')) continue;
        if (node.hidden) continue;
        var r = node.getBoundingClientRect();
        if (r.height > 0 && r.width > 0 && r.bottom > vh - 4) {
          b = Math.max(b, Math.round(r.height) + 12);
        }
      }
    } catch (e) {}
    baseBottom = b;
    setBottom(baseBottom + ((panel && !panel.hidden) ? 0 : dodgePx));
  }
  /* ── 도움말 버튼이 본문 버튼·입력칸을 가리면 스크롤이 멈춘 뒤 빈 자리로 비켜준다 (모바일·데스크톱 공통) ── */
  function dodgeFab() {
    dodgeTimer = 0;
    if (!root || !fab || fab.style.display === 'none') return;
    if (panel && !panel.hidden) return;
    var vw = window.innerWidth || document.documentElement.clientWidth || 0;
    var vh = window.innerHeight || document.documentElement.clientHeight || 0;
    var nudgeNode = (root && root.querySelector) ? root.querySelector('#sechatNudge') : null;
    var nudgeOn = !!(nudgeNode && !nudgeNode.hidden);
    var fabH = (fab.offsetHeight || 44) + (nudgeOn ? (nudgeNode.offsetHeight + 8) : 0);
    var fabW = fab.offsetWidth || 95;
    if (nudgeOn) fabW = Math.max(fabW, nudgeNode.offsetWidth || 0);
    var right = parseFloat(window.getComputedStyle(fab).right) || 12;
    var x2 = vw - right;
    var x1 = x2 - fabW;
    var rects = [];
    var freePage = (location.pathname || '').indexOf('/free') === 0;
    var isMobile = vw <= 640;
    var sel = 'a[href],button,input,select,textarea,summary,[role="tab"],.opt, .opt span, label.consent, #geo-radar svg, .rd-lab, .rd-wrap, .bar-row, .gaps, .vs, .punch, .p-head, .box, .result, .intro-foot, .rep-foot' + (freePage ? ', .hero, #funnel, footer.foot' : '');
    var list;
    try { list = document.querySelectorAll(sel); } catch (e) { list = []; }
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n.closest && n.closest('.sechat-root')) continue;
      var r = n.getBoundingClientRect();
      if (r.width < 6 || r.height < 6) continue;
      if (r.bottom < 0 || r.top > vh) continue;
      if (r.right <= x1 - 4 || r.left >= x2 + 4) continue;
      rects.push({ t: Math.min(r.top, r.bottom), b: Math.max(r.top, r.bottom) });
    }
    /* 모바일(≤640px): 본문·제목 글자 줄과 겹치면 비켜설 자리를 찾는다(찾지 못하면 잠시 숨김) */
    if (isMobile && !ROOM) {
      try {
        var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        var tn;
        while ((tn = walker.nextNode())) {
          var tx = tn.nodeValue;
          if (!tx || !/\S/.test(tx)) continue;
          var pe = tn.parentElement;
          if (!pe || !pe.getBoundingClientRect) continue;
          if (pe.closest && pe.closest('.sechat-root')) continue;
          var pr = pe.getBoundingClientRect();
          if (pr.width < 4 || pr.height < 4 || pr.bottom < 0 || pr.top > vh) continue;
          if (pr.right <= x1 - 4 || pr.left >= x2 + 4) continue;
          var cs = window.getComputedStyle(pe);
          if (cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0') continue;
          var rng = document.createRange();
          rng.selectNodeContents(tn);
          var trs = rng.getClientRects();
          for (var k = 0; k < trs.length; k++) {
            var rr2 = trs[k];
            if (rr2.width < 4 || rr2.height < 4) continue;
            if (rr2.bottom < 0 || rr2.top > vh) continue;
            if (rr2.right <= x1 - 4 || rr2.left >= x2 + 4) continue;
            rects.push({ t: Math.min(rr2.top, rr2.bottom), b: Math.max(rr2.top, rr2.bottom) });
          }
        }
      } catch (eTxt) {}
    }
    var base = baseBottom;
    var maxUp = isMobile ? (ROOM ? Math.min(330, Math.round(vh * 0.42)) : Math.min(160, Math.round(vh * 0.22))) : Math.min(480, Math.round(vh * 0.55));
    var chosen = base;
    var found = false;
    for (var up = 0; up <= maxUp; up += 6) {
      var d = base + up;
      var fb = vh - d;
      var ft = fb - fabH;
      if (ft < 70) break;
      var hit = false;
      for (var j = 0; j < rects.length; j++) {
        var rr = rects[j];
        if (rr.b > ft - 14 && rr.t < fb + 14) { hit = true; break; }
      }
      if (!hit) { chosen = d; found = true; break; }
    }
    if (!found && ROOM) { found = true; chosen = base; }   /* 전담 방 런처는 숨기지 않는다 — 글자 위에 떠도 버튼·링크와 겹치지만 않게 */
    if (!found) {
      /* 비켜설 빈 자리가 없으면(꽉 찬 카드 묶음 등) 잠시 숨겨 본문 조작을 가리지 않는다 */
      if (dodgePx) { dodgePx = 0; setBottom(baseBottom); }
      if (root.getAttribute('data-dodge') !== 'away') root.setAttribute('data-dodge', 'away');
      return;
    }
    if (root.getAttribute('data-dodge') === 'away') root.removeAttribute('data-dodge');
    var px = Math.max(0, Math.round(chosen - base));
    if (px !== dodgePx) {
      dodgePx = px;
      setBottom(baseBottom + dodgePx);
    }
  }
  function queueDodge() {
    if (dodgeTimer) window.clearTimeout(dodgeTimer);
    dodgeTimer = window.setTimeout(dodgeFab, 150);
  }
  function queueMeasure() {
    if (barRaf) return;
    var raf = window.requestAnimationFrame || function (fn) { return window.setTimeout(fn, 50); };
    barRaf = raf(measureBars);
    queueDodge();
  }
  function watchBars() {
    window.addEventListener('scroll', queueMeasure, { passive: true });
    window.addEventListener('resize', queueMeasure);
    window.addEventListener('load', queueMeasure);
    try {
      if (window.MutationObserver) {
        var mo = new MutationObserver(queueMeasure);
        var bars = document.querySelectorAll('.mbar, .dock, .nx-bar');
        for (var i = 0; i < bars.length; i++) {
          mo.observe(bars[i], { attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
        }
      }
    } catch (e) {}
    /* #119669 — 스크롤 없이 본문이 바뀔 때(리포트 열람·탭 전환·결과·업셀 표시)도 채팅 버튼이
       버튼·글자를 가리지 않도록 다시 비켜준다. */
    try {
      if (window.MutationObserver && document.body) {
        var moDoc = new MutationObserver(function (recs) {
          for (var k = 0; k < recs.length; k++) {
            var tg = recs[k].target;
            if (tg && tg.closest && tg.closest('.sechat-root')) continue; /* 내 버튼·패널 변화는 무시(루프 방지) */
            queueMeasure(); return;
          }
        });
        moDoc.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'aria-hidden'] });
      }
    } catch (eDoc) {}
    document.addEventListener('click', function () { window.setTimeout(queueMeasure, 320); window.setTimeout(queueMeasure, 900); }, true);
    measureBars();
    queueDodge();
  }

  /* ── 외부 버튼에서 바로 열기 위한 공개 API (#118876)
     예) /ceo/ · /crystal/ 「챗봇 열기 →」 → window.SE_CHAT.open()
     아직 start() 전이면 pendingOpen 에 기억했다가 start() 직후 연다. */
  var pendingOpen = false;
  window.SE_CHAT = {
    open: function () { if (!panel) { pendingOpen = true; return; } openPanel(); },
    close: function () { if (panel) closePanel(); },
    isOpen: function () { return !!(panel && !panel.hidden); }
  };

  /* ── 시작 ─────────────────────────────────────────────── */
  function start() {
    /* 페이지가 DOMContentLoaded 뒤에 html lang 을 바꾸는 경우(예: /crystal/?lang=en) 가 있어 시작 직전에 다시 읽는다 */
    var cl0 = getLang();
    if (cl0 !== LANG) { LANG = cl0; lastLang = cl0; treeObj = null; }
    if (ROOM && !ROOM_TEXT[LANG]) { ensureRoomLang(LANG, start); return; }
    build();
    paintChrome();
    watchBars();
    frBind();
    if (pendingOpen) { pendingOpen = false; openPanel(); }

    // 파트너 페이지(15개국어 전환) 등: 페이지 언어가 바뀌면 즉시 다시 그린다
    try {
      if (window.MutationObserver) {
        var langMo = new MutationObserver(function () {
          var nl = getLang();
          if (nl === lastLang) return;
          lastLang = nl;
          LANG = nl;
          treeObj = null;
          if (ROOM && !ROOM_TEXT[LANG]) {
            ensureRoomLang(LANG, function () { treeObj = null; paintChrome(); if (panel && !panel.hidden) openPanel(); });
            return;
          }
          paintChrome();
          if (panel && !panel.hidden) openPanel();
        });
        langMo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
      }
    } catch (e) {}
  }

  /* /talk/?room= · ?client= 손님 전용 상담방에서는 본진 챗봇을 띄우지 않는다 */
  if (SKIP_BOT) return;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
