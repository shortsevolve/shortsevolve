/* Shorts Evolve — 상담 안내 챗봇 + Tawk.to 실시간 1:1 채팅 (se-chat.js)
   적용: / , /card/ , /cube/ , /deals/ (15개국어) , /deals/partner/ , /builder/ , /hospital/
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
  function transLiveHref() { return '/live/?lang=' + encodeURIComponent(LANG); }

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
  var ASK_L10N = {"ko": {"greet": "안녕하세요! 궁금한 점을 편하게 물어보세요.", "label": "AI에게 바로 물어보기", "hint": "예: 가격 · 무료 미리보기 · 카톡 연결", "quick": "빠른 질문 보기", "ph": "궁금한 점을 편하게 물어보세요"}, "en": {"greet": "Hello! Feel free to ask me anything.", "label": "Ask the AI right away", "hint": "e.g. pricing · free preview · KakaoTalk", "quick": "Browse quick questions", "ph": "Ask anything — type your question"}, "ja": {"greet": "こんにちは！お気軽にご質問ください。", "label": "AIにすぐ質問する", "hint": "例：価格・無料プレビュー・カカオトーク", "quick": "よくある質問を見る", "ph": "ご質問を気軽にどうぞ"}, "zh": {"greet": "你好！有什么疑问请随时问我。", "label": "直接问 AI", "hint": "例：价格 · 免费预览 · KakaoTalk", "quick": "快速问题", "ph": "有问题请随时问我"}, "es": {"greet": "¡Hola! Pregúntame lo que quieras.", "label": "Pregunta a la IA ahora", "hint": "Ej.: precios · vista previa gratis · KakaoTalk", "quick": "Ver preguntas rápidas", "ph": "Pregunta lo que quieras"}, "fr": {"greet": "Bonjour ! Posez-moi vos questions.", "label": "Demandez à l’IA tout de suite", "hint": "Ex. : prix · aperçu gratuit · KakaoTalk", "quick": "Voir les questions rapides", "ph": "Posez votre question librement"}, "hi": {"greet": "नमस्ते! कुछ भी पूछिए।", "label": "AI से सीधे पूछें", "hint": "जैसे: कीमत · मुफ़्त प्रीव्यू · KakaoTalk", "quick": "झटपट सवाल देखें", "ph": "जो चाहें खुलकर पूछिए"}, "de": {"greet": "Hallo! Fragen Sie einfach drauflos.", "label": "Die KI direkt fragen", "hint": "z. B. Preis · kostenlose Vorschau · KakaoTalk", "quick": "Schnellfragen ansehen", "ph": "Fragen Sie einfach drauflos"}, "ar": {"greet": "مرحبًا! اسأل عن أي شيء براحتك.", "label": "اسأل الذكاء الاصطناعي مباشرة", "hint": "مثال: السعر · معاينة مجانية · KakaoTalk", "quick": "عرض الأسئلة السريعة", "ph": "اسأل عن أي شيء براحتك"}, "pt": {"greet": "Olá! Pode perguntar o que quiser.", "label": "Pergunte à IA agora", "hint": "Ex.: preços · prévia grátis · KakaoTalk", "quick": "Ver perguntas rápidas", "ph": "Pergunte o que quiser"}, "it": {"greet": "Ciao! Chiedimi pure quello che vuoi.", "label": "Chiedi subito all’IA", "hint": "Es.: prezzi · anteprima gratuita · KakaoTalk", "quick": "Vedi domande rapide", "ph": "Chiedi pure quello che vuoi"}, "th": {"greet": "สวัสดี! สอบถามอะไรก็ได้เลย", "label": "ถาม AI ได้ทันที", "hint": "เช่น ราคา · ดูตัวอย่างฟรี · KakaoTalk", "quick": "ดูคำถามยอดนิยม", "ph": "ถามอะไรก็ได้ตามสบาย"}, "id": {"greet": "Halo! Silakan tanya apa saja.", "label": "Tanya AI langsung", "hint": "Mis.: harga · pratinjau gratis · KakaoTalk", "quick": "Lihat pertanyaan cepat", "ph": "Tanya apa saja dengan santai"}, "vi": {"greet": "Xin chào! Cứ thoải mái hỏi nhé.", "label": "Hỏi AI ngay", "hint": "Ví dụ: giá · Xem trước miễn phí · KakaoTalk", "quick": "Xem câu hỏi nhanh", "ph": "Cứ thoải mái đặt câu hỏi"}, "nl": {"greet": "Hallo! Vraag gerust van alles.", "label": "Vraag het de AI direct", "hint": "Bijv. prijs · 7-daagse test · KakaoTalk", "quick": "Snelle vragen bekijken", "ph": "Vraag gerust wat u wilt weten"}};
  function askT() { return ASK_L10N[LANG] || ASK_L10N.en; }

  /* ── 맥락 · 톤 · 언어 판별 ─────────────────────────────── */
  var PATH = (location.pathname || '/').toLowerCase();
  var CTX = 'general';
  /* 구간(CTX) 완전 분리 — 섞임·중복 0: partner / builder / deals(둘째) / card·starter·free(명함·진단) / cube·home(첫째 스튜디오) / hospital */
  if (/\/deals\/partner\//.test(PATH)) CTX = 'partner';
  else if (/^\/builder(\/|$)/.test(PATH)) CTX = 'builder';
  else if (/^\/deals(\/(ar|de|en|es|fr|hi|id|it|ja|pt|th|vi|zh))?(\/|$)/.test(PATH)) CTX = 'deals';
  else if (/^\/(card|starter|free|check)(\/|$)/.test(PATH)) CTX = 'card';
  else if (/^\/cube(\/|$)/.test(PATH)) CTX = 'cube';
  else if (/^\/hospital(\/|$)/.test(PATH)) CTX = 'hospital';
  else if (PATH === '/' || PATH === '/index.html' || /^\/global(\/|$)/.test(PATH) || /^\/guide(\/|$)/.test(PATH) || /^\/hub(\/|$)/.test(PATH)) CTX = 'home';
  /* 🔒 집중 판매 울타리(2026-12-26 · #119415) — 10개 핵심 방에서는 이번 집중 상품(0원 무료 체험 → 명함 1만 · 명함+허브 2만 · 월 9,800원 AI 챗봇 · 맞춤대행 9.9만) 안에서만 안내한다.
     울타리 밖(옛 가격표 490만·다른 상품·다른 방)으로 나가는 버튼은 그리지 않는다. */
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

  /* ── 문구 사전 (ko / en) ──────────────────────────────── */
  var GEN_PRICE_KO =
    '<b>모듈형 패키지 — 필요한 단계만 골라 담습니다</b><br>' +
    '• <b>A · 영상</b> — A-1 80만 원(본편 2편 + 17초 1편) / A-2 160만 원 / A-3 240만 원<br>' +
    '• <b>B · 5채널 확산</b> — 채널당 10만 원 (5개 모두 50만 원)<br>' +
    '• <b>C · 15개국어 쇼룸·GEO</b> — C-1 30만 원부터 · C 풀 옵션 150만 원<br>' +
    '• <b>D · 글로벌 쇼핑몰</b> — 몰당 10만 원 (5대 몰 50만 원)<br>' +
    '• <b>A·B·C·D 완전체 490만 원($3,590)</b> · 부가세 별도 · 세팅 후 인계(월 대행 없음)<br>' +
    '• C 풀 옵션에는 63초 기업 마스터 쇼릴이 선물로 포함되고, C-7 전용 로고 + 5초 3D 모션 로고가 포함됩니다.';
  var GEN_SAMPLE_KO =
    '• 담당자 성함·연락처·이메일과 원하시는 콘셉트를 남겨 주시면 <b>맞춤 견적과 제작 일정</b>을 안내해 드립니다.<br>' +
    '• 쇼츠 에볼브는 A·B·C·D 모듈형 패키지입니다 — 필요한 단계만 골라 담습니다(영상 A-1 80만 원부터).<br>' +
    '• 가격·제작 기준은 제작 표준·가격 안내에서 확인하시고, 상담은 상담·견적 신청서로 남겨 주세요.<br>' +
    '• 로고·사진 2~3장이면 촬영 없이 제작하고, 15개국어 자막이 기본 포함됩니다.';
  var GEN_REV_KO =
    '• <b>수정</b> — 합의된 기획 범위(자막·컷·속도·색감) 안의 수정은 <b>기본 2회 무료</b>, 3회차부터는 회당 비용이 발생합니다. 기획 전면 변경·재촬영·현장 방문은 별도 견적입니다.<br>' +
    '• <b>납품</b> — 완성본은 <b>검수·승인 후 납품</b>합니다. 대금 완납 시 계약한 채널·목적·기간 범위에서 상업적 사용권이 고객님께 귀속됩니다.<br>' +
    '• <b>규격</b> — 17초 서비스 1편 · 본편 22~25초 · 15개국어 자막 기본 포함. 제작 기간은 상담에서 일정표로 확정합니다.';
  var GEN_LIVE_KO =
    '담당자 실시간 1:1 채팅으로 연결합니다. 잠시만 기다려 주세요.<br>지금 담당자가 자리하지 않으면 이메일 주소를 함께 남겨 주시면 확인 후 바로 답변드립니다.';

  var GEN_PRICE_EN =
    '<b>Modular packages — pick only the stages you need</b><br>' +
    '• <b>A · Video</b> — A-1 800,000 KRW (2 main cuts + one 17s cut) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>' +
    '• <b>B · 5-channel rollout</b> — 100,000 KRW per channel (all 5: 500,000 KRW)<br>' +
    '• <b>C · 15-language GEO showroom</b> — from 300,000 KRW · full C option 1,500,000 KRW<br>' +
    '• <b>D · Global marketplaces</b> — 100,000 KRW per marketplace (5 marketplaces: 500,000 KRW)<br>' +
    '• <b>A+B+C+D complete package 4,900,000 KRW ($3,590)</b> · VAT excluded · setup &amp; handover (no monthly retainer)<br>' +
    '• Full C includes a 63-second master showreel as a gift, plus C-7 custom logo + 5s 3D motion logo.';
  var GEN_SAMPLE_EN =
    '• Leave your name, phone, email and the concept you want — we reply with a <b>custom quote and production schedule</b>.<br>' +
    '• Shorts Evolve sells modular packages (A·B·C·D) — pick only the stages you need (video A-1 from 800,000 KRW).<br>' +
    '• See the production standard &amp; pricing guide for prices and terms, or leave the consultation form to talk to our team.<br>' +
    '• Built from 2–3 photos or a logo — no shooting — with 15-language subtitles included.';
  var GEN_REV_EN =
    '• <b>Revisions</b> — within the agreed scope (subtitles, cuts, pace, color): <b>2 free revisions</b>; from the 3rd, a per-round fee applies. Full concept changes, reshoots and on-site shoots are quoted separately.<br>' +
    '• <b>Delivery</b> — final videos are delivered after review and approval. On full payment, commercial usage rights belong to you within the agreed channels, purpose and term.<br>' +
    '• <b>Spec</b> — 17-second service cut · main cuts 22–25s · 15-language subtitles included. Schedule confirmed in consultation.';
  var GEN_LIVE_EN =
    'Connecting you to live 1:1 chat with our team. One moment please.<br>If no one is available right now, leave your email address and we will reply as soon as we check.';

  function genKo(fab) {
    return {
      fab: fab || '실시간 채팅',
      title: '상담 안내',
      greet: '안녕하세요, 쇼츠 에볼브 제작총괄팀입니다.<br>궁금하신 항목을 선택해 주시면 바로 안내해 드립니다.',
      foot: '안내 챗봇 · 담당자 실시간 1:1 채팅 연결',
      other: '다른 질문 선택',
      close: '상담 안내 닫기',
      items: [
        { q: '가격·패키지 안내', a: GEN_PRICE_KO, act: [{ label: '상담·견적 신청서 열기 →', act: 'consult' }, { label: '전체 가격표 보기 →', href: '/cube/' }] },
        { q: '맞춤 제작 상담·견적', a: GEN_SAMPLE_KO, act: [{ label: '상담·견적 신청서 열기 →', act: 'consult' }] },
        { q: '수정·납품 기준', a: GEN_REV_KO, act: [{ label: '제작 표준·가격 안내 보기 →', href: '/guide/production-standard-price.html' }] },
        { q: '담당자 실시간 1:1 채팅 연결', live: true, a: GEN_LIVE_KO }
      ]
    };
  }
  function genEn(fab) {
    return {
      fab: fab || 'Help & chat',
      title: 'Quick help',
      greet: 'Hello — this is the Shorts Evolve production team.<br>Pick a question below for an instant answer.',
      foot: 'Help bot · Live 1:1 chat available',
      other: 'Choose another question',
      close: 'Close help',
      items: [
        { q: 'Pricing & packages', a: GEN_PRICE_EN, act: [{ label: 'Open consultation & quote form →', act: 'consult' }, { label: 'See full price list →', href: '/cube/' }] },
        { q: 'Custom production consultation & quote', a: GEN_SAMPLE_EN, act: [{ label: 'Open consultation & quote form →', act: 'consult' }] },
        { q: 'Revision & delivery policy', a: GEN_REV_EN, act: [{ label: 'Production standard & pricing guide →', href: '/guide/production-standard-price.html' }] },
        { q: 'Live 1:1 chat with our team', live: true, a: GEN_LIVE_EN }
      ]
    };
  }

  var KO = {
    general: genKo(),

    home: genKo(),

    cube: (function () {
      var c = genKo();
      c.items[0].act = [{ label: '가격표 자세히 보기 →', act: 'scrollBlocks' }, { label: '상담·견적 신청서 열기 →', act: 'consult' }];
      return c;
    })(),

    card: genKo(),

    hospital: (function () {
      var c = genKo();
      c.items[0].a =
        '<b>병원·클리닉 17~25초 AI 전문 스튜디오 — 모듈형 패키지</b><br>' +
        '• <b>A · 영상</b> — A-1 80만 원(본편 2편 + 17초 1편) / A-2 160만 원 / A-3 240만 원<br>' +
        '• <b>B · 5대 SNS 채널</b> — 채널당 10만 원 (5개 모두 50만 원)<br>' +
        '• <b>C · 15개국어 쇼룸·GEO</b> — C-1 30만 원부터 · C 풀 옵션 150만 원<br>' +
        '• <b>D · 글로벌 쇼핑몰</b> — 몰당 10만 원 (5대 몰 50만 원)<br>' +
        '• <b>A·B·C·D 완전체 490만 원($3,590)</b> · 부가세 별도 · 세팅 후 인계(월 대행 없음)';
      c.items[1].a =
        '• 담당자 성함·휴대폰·이메일 3가지만 남겨 주시면 확인 후 <b>귀원 맞춤 제작 상담과 견적</b>을 안내해 드립니다.<br>' +
        '• 원장님 얼굴·병원 이름·진료과목을 반영하며, 촬영·배우·스튜디오 없이 제작합니다.<br>' +
        '• 의료법상 제한되는 표현은 처음부터 쓰지 않고, 원고·영상은 병원 확인·승인 후 확정합니다.<br>' +
        '• 개원 3~4주 전에 샘플을 만들고 개원일에 맞춰 5대 SNS 채널에 배포하는 일정이 가장 안정적입니다.';
      c.items[1].act = [{ label: '병원 상담·견적 신청서 열기 →', act: 'consult' }];
      c.items[2].a =
        '• <b>확인·승인</b> — 원고와 영상은 병원의 확인·승인을 거쳐 확정합니다. 의료광고 사전심의 대상 여부와 절차는 병원·심의위원회 기준을 따릅니다.<br>' +
        '• <b>수정</b> — 합의된 기획 범위(자막·컷·속도·색감) 안의 수정은 기본 2회 무료, 3회차부터는 회당 비용이 발생합니다. 기획 전면 변경·재촬영은 별도 견적입니다.<br>' +
        '• <b>납품</b> — 검수·승인 후 납품하며, 대금 완납 시 계약한 채널·목적·기간 범위에서 상업적 사용권이 고객님께 귀속됩니다.<br>' +
        '• 의료법상 제한되는 표현은 처음부터 쓰지 않습니다.';
      return c;
    })(),

    deals: {
      fab: '실시간 채팅',
      title: '상담 안내',
      greet: '안녕하세요, 쇼츠 에볼브 제작총괄팀입니다.<br>무료 미리보기 후 바로 결제·가격·제작 기준을 바로 안내해 드립니다.',
      foot: '안내 챗봇 · 담당자 실시간 1:1 채팅 연결',
      other: '다른 질문 선택',
      close: '상담 안내 닫기',
      items: [
        {
          q: '가격·패키지 안내',
          a:
            '<b>지금 이 페이지 — 에볼브 게이트 1호 · 무료 미리보기 후 바로 결제</b><br>' +
            '• 15개국어 디지털 명함 + 5링크 통합 링크허브 1+1 스타터 — 무료 미리보기 후 바로 결제 <b>99,000원</b>(부가세 별도 · 해외 US$75)<br>' +
            '• <b>무료 미리보기 · 무료로 실제 링크를 미리 보고 결제</b> · 선착순 30명 (1~30번 얼리버드: 전용 로고 + 5초 3D 모션 로고 무료)<br>' +
            '• 신청 순서대로 이메일로 무료 미리보기 링크·제작·결제 안내 — 결제 전에는 0원입니다.<br><br>' +
            '<b>정식 대행 패키지 (모듈형)</b><br>' +
            '• A-1 80만 원부터 · B 채널당 10만 원 · C-1 30만 원부터 · C 풀 150만 원 · D 몰당 10만 원 · 완전체 490만 원',
          act: [{ label: '무료 미리보기 신청서 열기 →', act: 'deals' }, { label: '전체 가격표 보기 →', href: '/cube/' }]
        },
        {
          q: '입점 선정 시 · 전용 세일즈 영상',
          a:
            '• <b>입점 계약이 확정된 브랜드·기업에 한해</b> 전용 세일즈 영상(17초~25초) 제작과 5채널 배포를 지원합니다.<br>' +
            '• 입점 전에는 별도의 선제작 영상 시안을 드리지 않습니다. 먼저 <b>무료 미리보기 후 바로 결제</b>로 쇼룸을 체험해 보시고 결정하세요.<br>' +
            '• 이 페이지의 무료 미리보기 신청(무료 미리보기)은 15개국어 디지털 명함 + 링크허브 스타터 대상입니다.',
          act: [{ label: '무료 미리보기 신청서 열기 →', act: 'deals' }, { label: '제휴사 입점 페이지 열기 →', href: '/deals/partner/' }]
        },
        {
          q: '수정·납품 기준',
          a:
            '• <b>쇼룸 스타터</b> — 결과물 전달 전에는 전액 환불이 가능합니다. 전달 후에는 잘못된 링크 수정과 당사 제작 오탈자를 수정 3회 차감 없이 무상으로 고쳐 드립니다.<br>' +
            '• <b>영상 대행</b> — 합의된 기획 범위(자막·컷·속도·색감) 안의 수정은 기본 2회 무료, 3회차부터는 회당 비용이 발생합니다. 기획 전면 변경·재촬영은 별도 견적입니다.<br>' +
            '• 완성본은 검수·승인 후 납품하며, 대금 완납 시 계약한 채널·목적·기간 범위에서 상업적 사용권이 고객님께 귀속됩니다.',
          act: [{ label: '자주 묻는 질문 보기 →', act: 'scrollFaqDeals' }]
        },
        { q: '담당자 실시간 1:1 채팅 연결', live: true, a: GEN_LIVE_KO }
      ]
    },

    partner: {
      fab: '입점 상담',
      title: '제휴사 입점 안내',
      greet: '안녕하세요, 쇼츠 에볼브 제휴사 입점 담당팀입니다.<br>입점 조건·혜택·신청 방법을 바로 안내해 드립니다.',
      foot: '안내 챗봇 · 담당자 실시간 1:1 채팅 연결',
      other: '다른 질문 선택',
      close: '입점 안내 닫기',
      items: [
        {
          q: '입점 조건 (선매입 없음 · 직배송)',
          a:
            '• <b>선납금·월 이용료·입점비 0원</b>, 위탁수수료 구조 없음 — 안 팔리면 0원입니다.<br>' +
            '• 결제·주문은 에볼브 게이트 <b>15개국어 쇼룸</b>에서 받고, 해외 배송은 각국 현지 제휴사가 <b>직접 발송(직배송)</b>합니다. 국내 상품은 국내 물류로 바로 배송합니다(배송비 기본 3,000원 고객 부담).<br>' +
            '• 공급 단가는 제조사 직계약으로 정하고, 구매확정일 기준 <b>월 2회 정산</b>(당월 25일·익월 10일)합니다.<br>' +
            '• 공급 단가·정산·배송비·반품·계약 세부 조건은 접수 후 이메일로 협의해 별도 직계약을 체결합니다.',
          act: [{ label: '입점 조건 자세히 보기 →', act: 'scrollGate' }]
        },
        {
          q: '15개국어 쇼룸 · 영상 혜택',
          a:
            '• <b>15개국어 GEO 쇼룸</b>에 제품 3~5개를 한 패키지로 올려 <b>24시간 원테이블 순환</b>으로 집중 소개합니다.<br>' +
            '• <b>입점 계약이 확정된 파트너사</b>에는 전용 세일즈 영상 지원 + 5채널 배포, <b>구글 쇼핑 무료 목록(상품 피드)</b> 등록까지 진행합니다.<br>' +
            '• 쇼룸 세팅은 <b>5일 안에 운영법까지 인계</b>합니다. (홈페이지 30만 원 · 영상 2편 + 17초 1편 80만 원)',
          act: [{ label: '쇼룸 샘플 보기 →', href: '/deals/' }]
        },
        {
          q: '5칸 간편 입점 신청 안내',
          a:
            '• <b>사업자등록번호·Tax ID 인증</b> 후 <b>회사명 · 연락처 · 이메일 · 대표 상품(또는 홈페이지 주소)</b> 4칸, 총 <b>5칸</b>과 동의 체크 하나면 접수 끝 — 10초면 됩니다.<br>' +
            '• 공급 단가·제품 원본 사진·정산 계좌는 접수 후 이메일로 주고받습니다.<br>' +
            '• 접수 후 2~3일 심사하여 선정되면 이메일·전화로 연락드립니다.',
          act: [{ label: '5칸 입점 신청서 열기 →', act: 'partner' }]
        },
        { q: '담당자 실시간 1:1 채팅 연결', live: true, a: GEN_LIVE_KO }
      ]
    },

    builder: {
      fab: '도움말',
      title: '넥스트 에볼브 도움말',
      greet: '넥스트 에볼브 진행 중 막히신 부분을 바로 도와드립니다.<br>어느 단계에서 막히셨나요?',
      foot: '안내 챗봇 · 담당자 실시간 1:1 질문 연결',
      other: '다른 질문 선택',
      close: '도움말 닫기',
      items: [
        {
          q: 'A(영상 프롬프트) 막힘 해결',
          a:
            '• <b>①</b> STEP 1에 브랜드·상품명을 넣고 [0–5초 훅 무료 미리보기 →]를 누르면 STEP 2에 훅 프롬프트가 나옵니다. [복사하기]를 누르세요.<br>' +
            '• <b>②</b> 캡컷·컷 같은 편집 앱이나 영상 생성 툴의 입력 칸에 그대로 붙여넣습니다. 내 로고(투명 배경 PNG)·상품 사진을 함께 첨부하면 브랜드에 맞는 장면이 나옵니다.<br>' +
            '• <b>③</b> 6–17초 본편 프롬프트·검수표는 A 블록(편당 4만 원) 결제 후 열립니다.<br>' +
            '• A 탭의 「영상 만드는 4단계 안내」를 펼치면 순서대로 확인할 수 있습니다.',
          act: [{ label: 'A 큐브 열기 →', act: 'builderA' }]
        },
        {
          q: 'B(5채널) · D(5대 몰) 진행 막힘 해결',
          a:
            '• <b>B · 5채널</b> — 최적화할 채널을 체크하면 1번 유튜브 맛보기가 무료로 열립니다. 나머지 4채널 직통 링크·칸별 복사 자판기·세팅 템플릿은 채널당 1만 원 결제 후 열립니다.<br>' +
            '• <b>D · 5대 몰</b> — 입점할 몰을 체크하면 1번 아마존 US 맛보기가 무료로 열립니다. 나머지 4대 몰 직통 링크·서류 체크리스트는 몰당 1만 원(5대 몰 전체 5만 원) 결제 후 열립니다.<br>' +
            '• 체크하기 전에는 결과 칸이 비어 있습니다. 먼저 채널·몰을 체크해 주세요.',
          act: [{ label: 'B 큐브 열기 →', act: 'builderB' }, { label: 'D 큐브 열기 →', act: 'builderD' }]
        },
        {
          q: 'C(쇼룸 생성) · 다운로드 막힘 해결',
          a:
            '• 6칸을 채우면 오른쪽 <b>15개국어 쇼룸 미리보기</b>가 실시간으로 만들어집니다. 비어 있으면 STEP 1의 6칸(브랜드·상품·가격 등)을 먼저 채워 주세요.<br>' +
            '• <b>무료 미리보기</b>은 [7일 무료 미리보기 링크 신청]으로 전용 임시 링크를 이메일로 받습니다.<br>' +
            '• <b>원본 HTML 다운로드·전체 코드 복사</b>는 C 블록(15만 원) 확정·입금 후 100% 열립니다. 미리보기 기간에는 미리보기·1절·GEO 구조만 열립니다.<br>' +
            '• 이미지가 안 보이면 사진 파일이 아니라 <b>이미지 주소(URL)</b>를 넣어 주세요.',
          act: [{ label: 'C 큐브 열기 →', act: 'builderC' }]
        },
        {
          q: '담당자 1:1 질문',
          a: '막히신 단계와 이메일을 함께 남겨 주시면 확인 후 바로 답변드립니다.<br>아래 버튼을 누르면 담당자 1:1 실시간 채팅이 열립니다.',
          act: [{ label: '담당자 1:1 질문 시작 →', act: 'tawk', primary: true }]
        }
      ]
    }
  };

  var EN = {
    general: genEn(),
    home: genEn(),
    cube: (function () {
      var c = genEn();
      c.items[0].act = [{ label: 'See price table →', act: 'scrollBlocks' }, { label: 'Open consultation & quote form →', act: 'consult' }];
      return c;
    })(),
    card: genEn(),
    hospital: (function () {
      var c = genEn();
      c.items[1].a =
        '• Leave your name, phone and email — we reply with <b>a custom production consultation and quote</b> for your clinic.<br>' +
        '• We add the director, clinic name and specialty; no shooting, actors or studio needed.<br>' +
        '• We never use expressions restricted by medical advertising law; scripts and videos are confirmed with the clinic before finalizing.<br>' +
        '• Most stable schedule: build the sample 3–4 weeks before opening and distribute to 5 social channels on opening day.';
      c.items[1].act = [{ label: 'Open clinic consultation & quote form →', act: 'consult' }];
      return c;
    })(),
    deals: {
      fab: 'Quick help',
      title: 'Quick help',
      greet: 'Hello — this is the Shorts Evolve production team.<br>Instant answers on the $0-upfront try-first, pricing and production terms.',
      foot: 'Help bot · Live 1:1 chat available',
      other: 'Choose another question',
      close: 'Close help',
      items: [
        {
          q: 'Pricing & packages',
          a:
            '<b>On this page — Evolve Gate Deal 01 · Free preview, then pay</b><br>' +
            '• 15-language digital business card + 5-link hub 1+1 starter — Free preview, THEN PAY <b>99,000 KRW</b> (VAT excluded · US$75)<br>' +
            '• <b>Free preview, then pay</b> · first 30 (1–30 early bird: custom logo + 5s 3D motion logo free)<br>' +
            '• In application order: we email a real free preview link, production and payment details — no charge until you decide.<br><br>' +
            '<b>Agency packages (modular)</b><br>' +
            '• A-1 from 800,000 KRW · B 100,000 KRW/channel · C-1 from 300,000 KRW · full C 1,500,000 KRW · D 100,000 KRW/marketplace · complete 4,900,000 KRW',
          act: [{ label: 'Open free preview form →', act: 'deals' }, { label: 'See full price list →', href: '/cube/' }]
        },
        {
          q: 'When selected for a listing · dedicated sales video',
          a:
            '• <b>Only for brands and companies with a confirmed listing contract</b> — we produce a dedicated sales video (17–25s) and 5-channel distribution.<br>' +
            '• No pre-production sample before a listing. First try the showroom with <b>Free preview / free preview first, then pay</b>.<br>' +
            '• The free preview application on this page  is for the 15-language digital business card + link hub starter.',
          act: [{ label: 'Open free preview form →', act: 'deals' }, { label: 'Open the partner listing page →', href: '/deals/partner/' }]
        },
        {
          q: 'Revision & delivery policy',
          a:
            '• <b>Showroom starter</b> — full refund before delivery. After delivery, broken links and our typos are fixed free of charge (no revision-count deduction).<br>' +
            '• <b>Video production</b> — 2 free revisions within the agreed scope (subtitles, cuts, pace, color); from the 3rd, a per-round fee applies. Full concept changes and reshoots are quoted separately.<br>' +
            '• Final videos are delivered after review and approval; on full payment, usage rights belong to you within the agreed channels, purpose and term.',
          act: [{ label: 'Read the FAQ →', act: 'scrollFaqDeals' }]
        },
        { q: 'Live 1:1 chat with our team', live: true, a: GEN_LIVE_EN }
      ]
    },
    partner: {
      fab: 'Partner help',
      title: 'Partner listing help',
      greet: 'Hello — this is the Shorts Evolve partner team.<br>Instant answers on listing terms, benefits and how to apply.',
      foot: 'Help bot · Live 1:1 chat available',
      other: 'Choose another question',
      close: 'Close partner help',
      items: [
        {
          q: 'Listing terms (no upfront stock · direct shipping)',
          a:
            '• <b>No deposit, no monthly fee, no listing fee</b> — and no consignment commission. If it doesn\'t sell, you pay nothing.<br>' +
            '• Orders and payments are taken on the <b>15-language Evolve Gate showroom</b>. Overseas shipping is fulfilled directly by each country\'s partner <b>(direct delivery)</b>. Domestic goods ship via local logistics (basic 3,000 KRW shipping paid by customer).<br>' +
            '• Supply price is set by a direct manufacturer contract; settlement twice a month (25th · 10th of next month) based on confirmed purchases.<br>' +
            '• Supply price, settlement, shipping, returns and contract terms are agreed by email after application.',
          act: [{ label: 'See listing conditions →', act: 'scrollGate' }]
        },
        {
          q: '15-language showroom · video benefits',
          a:
            '• Your 3–5 products are presented as one package on the <b>15-language GEO showroom</b>, rotating on the 24-hour one-table.<br>' +
            '• <b>Partners with a confirmed listing contract</b> get a dedicated sales video, 5-channel distribution and a free Google Shopping product feed listing.<br>' +
            '• Showroom setup is handed over with operating know-how within 5 days. (Website 300,000 KRW · 2 main films + one 17s cut 800,000 KRW)',
          act: [{ label: 'See showroom sample →', href: '/deals/' }]
        },
        {
          q: '5-field quick listing form',
          a:
            '• Verify your business registration number / Tax ID, then fill 4 fields — company name, phone, email, main product (or website) — plus one consent checkbox. <b>5 fields, 10 seconds.</b><br>' +
            '• Supply price, original product photos and settlement account are exchanged by email after submission.<br>' +
            '• We review within 2–3 days and contact selected partners by email or phone.',
          act: [{ label: 'Open 5-field listing form →', act: 'partner' }]
        },
        { q: 'Live 1:1 chat with our team', live: true, a: GEN_LIVE_EN }
      ]
    },
    builder: {
      fab: 'Help',
      title: 'Next Evolve help',
      greet: 'Stuck somewhere in Next Evolve? Get an instant answer.<br>Which step is blocking you?',
      foot: 'Help bot · Live 1:1 chat available',
      other: 'Choose another question',
      close: 'Close help',
      items: [
        {
          q: 'Stuck on A (video prompts)',
          a:
            '• <b>1</b> Enter your brand and product in Step 1, press [Free 0–5s hook →]. The hook prompt appears in Step 2 — press [Copy].<br>' +
            '• <b>2</b> Paste it into a video editor (CapCut, etc.) or a video generation tool. Add your logo (transparent PNG) and product photos for a brand-matched scene.<br>' +
            '• <b>3</b> The 6–17s main prompt and checklist unlock after purchasing the A block (40,000 KRW per video).<br>' +
            '• Expand the "4-step video guide" inside the A tab to follow the order.',
          act: [{ label: 'Open A cube →', act: 'builderA' }]
        },
        {
          q: 'Stuck on B (5 channels) · D (5 marketplaces)',
          a:
            '• <b>B · 5 channels</b> — tick the channels you want: the YouTube preview is free. Direct links, copy palettes and templates for the other 4 unlock after payment (10,000 KRW per channel).<br>' +
            '• <b>D · 5 marketplaces</b> — tick the marketplaces: the Amazon US preview is free. Direct links and document checklists for the other 4 unlock after payment (10,000 KRW per marketplace · 50,000 KRW for all 5).<br>' +
            '• The result area stays empty until you tick at least one channel or marketplace.',
          act: [{ label: 'Open B cube →', act: 'builderB' }, { label: 'Open D cube →', act: 'builderD' }]
        },
        {
          q: 'Stuck on C (showroom build) · download',
          a:
            '• Fill the 6 fields and the <b>15-language showroom preview</b> builds instantly on the right. If blank, fill the 6 Step 1 fields first (brand, product, price, etc.).<br>' +
            '• <b>free preview</b> — press [free preview link request] to get a private trial link by email.<br>' +
            '• <b>HTML download / full code copy</b> unlocks 100% after confirming and paying the C block (150,000 KRW). During the trial, only the preview, section 1 and GEO structure are open.<br>' +
            '• If an image doesn\'t show, paste the <b>image URL</b> (not the file).',
          act: [{ label: 'Open C cube →', act: 'builderC' }]
        },
        {
          q: '1:1 question for our team',
          a: 'Leave the step you\'re stuck on and your email — we\'ll reply as soon as we check.<br>Press the button below to open live 1:1 chat.',
          act: [{ label: 'Start 1:1 chat →', act: 'tawk', primary: true }]
        }
      ]
    }
  };

  /* ══════════════════════════════════════════════════════════════════
     구간별 메뉴 완전 분리 (ko · en) — 2026-12-23 지시
     ① 스튜디오 (home · cube · general): 17초·63초 AI 영상 스튜디오 · 모듈형 패키지(80~490만) · 납품/수정 기준 + 실시간 채팅
     ② 명함·진단 (card · starter · free): 전자명함 사용법 · 5링크 링크허브 · GEO 진단 결과 활용·배지 제거 업그레이드 + 실시간 채팅
     ③ 에볼브 게이트 (deals): 99,000원 1호 구성 3가지 · 무료 미리보기 후 바로 결제 절차 · 2호 AI 웹 쇼룸 + 실시간 채팅
     ④ 셀프 빌더 (builder): 무료 미리보기 · 4색 큐브 · 1초 복사/HTML 다운로드 + 실시간 채팅
     ══════════════════════════════════════════════════════════════════ */
  var STUDIO_VIDEO_KO =
    '<b>쇼츠 에볼브 — 17초 쇼츠부터 가로 롱폼까지 AI 전문 영상 스튜디오</b><br>' +
    '• <b>17초 서비스</b> — 로고·사진 2~3장으로 촬영 없이 제작 · 15개국어 자막 기본 포함<br>' +
    '• <b>63초 기업 마스터 쇼릴</b> — 회사·브랜드 소개용(전체 C 옵션에 선물 포함)<br>' +
    '• <b>본편 22~25초</b> · 5채널 배포 · 15개국어 GEO 쇼룸까지 모듈로 조합<br>' +
    '• 맞춤 제작 상담·견적은 상담·견적 신청서로 남겨 주시면 담당자가 확인 후 안내해 드립니다.';
  var STUDIO_VIDEO_EN =
    '<b>Shorts Evolve — an AI film & short-form studio from 17-second Shorts to landscape long-form</b><br>' +
    '• <b>17-second service</b> — built from a logo and 2–3 photos, no shooting, 15-language subtitles included<br>' +
    '• <b>63-second corporate master showreel</b> — company and brand introduction (included as a gift in the full C option)<br>' +
    '• <b>Main cuts 22–25s</b> · 5-channel distribution · 15-language GEO showroom, combined as modules<br>' +
    '• Leave the consultation & quote form and our team will reply with a custom quote and schedule.';

  var CARD_1_KO =
    '<b>15개국어 디지털 명함 — 한 장으로 15개 언어</b><br>' +
    '• 한국어·영어·일본어·중국어·스페인어·프랑스어·힌디어·독일어·아랍어·포르투갈어·이탈리아어·태국어·인도네시아어·베트남어·네덜란드어 15개 언어로 바로 전환됩니다.<br>' +
    '• 이름·직함·소개·연락처를 한 페이지에 담고, <b>.vcf 연락처 저장</b> 버튼으로 상대 휴대폰 주소록에 바로 저장됩니다.<br>' +
    '• <b>QR 코드</b>를 스캔하면 명함이 즉시 열립니다.<br>' +
    '• 월 이용료 0원 · 완납 후 결과물 파일 전달 + 계약 범위 내 상업적 사용권 · 수정 요청은 담당자가 직접 처리합니다.';
  var CARD_1_EN =
    '<b>15-language digital card — one page, fifteen languages</b><br>' +
    '• Switch instantly between Korean · English · Japanese · Chinese · Spanish · French · Hindi · German · Arabic · Portuguese · Italian · Thai · Indonesian · Vietnamese · Dutch.<br>' +
    '• Name, title, intro and contacts on one page — the <b>.vcf save</b> button adds you straight to the phone address book.<br>' +
    '• Scan the <b>QR code</b> and the card opens instantly.<br>' +
    '• $0 monthly fee · result files delivered with commercial usage rights within the contracted scope · edits handled directly by our team.';
  var CARD_2_KO =
    '<b>5링크 통합 링크허브</b><br>' +
    '• 유튜브·인스타그램·틱톡·페이스북·블로그/홈페이지 <b>5개 링크를 한 페이지에</b> 모읍니다.<br>' +
    '• 인스타그램·틱톡 프로필에는 링크를 1개만 넣을 수 있어서, 허브 주소 하나만 걸어 두면 5개 채널로 한 번에 연결됩니다.<br>' +
    '• 버튼 하나로 전화·카카오톡·이메일 상담까지 바로 이어집니다.';
  var CARD_2_EN =
    '<b>5-link integrated link hub</b><br>' +
    '• YouTube · Instagram · TikTok · Facebook · blog/website — <b>five links on one page</b>.<br>' +
    '• Instagram and TikTok profiles allow only one link — post just the hub address and connect to all five channels at once.<br>' +
    '• One tap opens call, KakaoTalk and email contact.';
  var CARD_3_KO =
    '<b>무료 GEO 진단 결과 활용 · 배지 제거 업그레이드</b><br>' +
    '• 1분이면 우리 브랜드가 생성형 검색(GEO)에 잡히는지 무료 점수 진단을 받아 볼 수 있습니다.<br>' +
    '• <b>0원(에볼브 링크)</b> — 1개국어 셀프 체험판 · 하단 <b>Powered by Evolve Link · Shorts Evolve 배지</b> 포함<br>' +
    '• <b>10,000원(크몽·재능넷)</b> — 전문가 1:1 GEO 정밀 진단 보고서 + <b>배지 없는 1개국어 전자명함</b><br>' +
    '• <b>99,000원(에볼브 게이트)</b> — 15개국어 디지털 명함 + 링크허브 + 3색 전용 로고 + 5초 3D 모션 로고 세트 · 셀프·입문 키트(20,000원) 구매자는 차액 79,000원으로 업그레이드';
  var CARD_3_EN =
    '<b>GEO diagnosis results · badge-removal upgrade</b><br>' +
    '• In about a minute, get a free score check on whether your brand is found in generative search (GEO).<br>' +
    '• <b>$0 (Evolve Link)</b> — 1-language self-serve card · includes the bottom <b>Powered by Evolve Link · Shorts Evolve badge</b><br>' +
    '• <b>10,000 KRW (Kmong · JaeNeungNet)</b> — expert 1:1 GEO diagnosis report + <b>badge-free 1-language digital card</b><br>' +
    '• <b>99,000 KRW (Evolve Gate)</b> — 15-language digital card + link hub + 3-colour logo + 5s 3D motion logo set · Self/Entry Kit (KRW 20,000) buyers upgrade for the KRW 79,000 difference';

  var DEALS_1_KO =
    '<b>99,000원 1호 · 무료 미리보기 후 바로 결제 — 이 3가지가 함께 들어갑니다</b> (부가세 별도 · 해외 US$75)<br>' +
    '• <b>① 15개국어 디지털 명함</b> — .vcf 연락처 저장 · QR 코드<br>' +
    '• <b>② 링크허브</b> — 5채널 통합 링크허브(본진 큐브 10만 원 상품 포함)<br>' +
    '• <b>③ 전용 로고(3색 컬러 구성) + 5초 3D 모션 로고</b> — 선착순 1~30번 얼리버드 무료 제작<br>' +
    '• 월 이용료 0원 · 계약 범위 내 상업적 사용권 · 선착순 30명 · 무료 미리보기 후 바로 결제';
  var DEALS_1_EN =
    '<b>Deal 1 · Free preview, THEN PAY · 99,000 KRW — these 3 come together</b> (VAT excluded · US$75 abroad)<br>' +
    '• <b>① 15-language digital business card</b> — .vcf contact save · QR code<br>' +
    '• <b>② Link hub</b> — 5-channel integrated link hub (includes the 100,000 KRW main-cube link hub)<br>' +
    '• <b>③ Custom logo (3-colour) + 5-second 3D motion logo</b> — free for early birds No. 1–30<br>' +
    '• $0 monthly fee · commercial usage rights within the contracted scope · first 30 · Free preview, THEN PAY';
  var DEALS_2_KO =
    '• <b>지금은 무료 미리보기</b> — 무료 미리보기 신청만 받습니다. 무료 미리보기만으로는 결제가 이루어지지 않습니다.<br>' +
    '• 신청 순서대로 이메일로 실제 링크(무료 미리보기) 안내 → 마음에 드실 때 결제 → 입금 확인 후 100% 수작업·검수 제작 → 이메일 납품<br>' +
    '• <b>1~30번 얼리버드</b>: 전용 로고(3색 컬러 구성) + 5초 3D 모션 로고 무료<br>' +
    '• 결과물 전달 전 전액 환불 가능 · 사업자등록번호 601-03-37655로 세금계산서 발행';
  var DEALS_2_EN =
    '• <b>Free preview now</b> — apply for a free preview; trying alone never charges you.<br>' +
    '• In application order: a real free preview link, production and payment instructions by email → after payment confirmation, 100% hand-built and checked → delivered by email<br>' +
    '• <b>No. 1–30 early bird</b>: custom logo (3 colours) + 5s 3D motion logo free<br>' +
    '• Full refund any time before delivery · VAT invoice available (Business No. 601-03-37655)';
  var DEALS_3_KO =
    '• <b>업그레이드</b> — 셀프·입문 키트(20,000원, 부가세 별도 · 15개국어 디지털 명함 + 5링크 허브 1+1)로 먼저 시작하신 분이 1호 스타터(99,000원)로 올라가시면 20,000원 결제분을 차감한 차액 <b>79,000원</b>만 추가 결제하시면 됩니다.<br>' +
    '• <b>2호 · 15개국어 AI 웹 쇼룸(150,000원 · 해외 US$110)</b> — 홈·상품·FAQ·약관 쇼룸 본체를 15개국어로 세팅하는 셀프 키트입니다. 무료로 미리 보시고, 마음에 드실 때 결제하시면 완성 HTML 파일과 영구 링크를 전달(계약 범위 내 상업적 사용권)해 드립니다.<br>' +
    '• 자세한 구성은 에볼브 게이트 2호 상세 페이지에서 확인하실 수 있습니다.';
  var DEALS_3_EN =
    '• <b>Upgrade</b> — buyers of the Self/Entry Kit (KRW 20,000, VAT separate · 15-language digital card + 5-link hub 1+1) who move up to Deal 01 (KRW 99,000) pay only the <b>KRW 79,000</b> difference after deducting the KRW 20,000 already paid.<br>' +
    '• <b>Deal 02 · 15-Language AI Web Showroom (KRW 150,000 · US$110)</b> — a self kit setting up the showroom body (home, products, FAQ, terms) in 15 languages. Get a free preview with a free preview; pay when you love it and receive the full original HTML and a permanent link.<br>' +
    '• Full details are on the Evolve Gate Deal 02 page.';

  var BLDR_1_KO =
    '• C(쇼룸) 6칸 — 브랜드·상품·가격 등을 채우면 오른쪽 <b>15개국어 쇼룸 미리보기</b>가 실시간으로 만들어집니다.<br>' +
    '• [7일 무료 미리보기 링크 신청]을 누르면 전용 임시 링크를 이메일로 보내 드립니다.<br>' +
    '• 미리보기 기간에는 미리보기·1절·GEO 구조까지 열립니다.';
  var BLDR_1_EN =
    '• Fill the 6 fields (brand, product, price, etc.) and the <b>15-language showroom preview</b> builds in real time on the right.<br>' +
    '• Press [free preview link request] to receive a private trial link by email.<br>' +
    '• During the trial, the preview, section 1 and the GEO structure are open.';
  var BLDR_2_KO =
    '• <b>A · 영상(레드)</b> — 0~5초 훅 프롬프트는 무료. 6~17초 본편 프롬프트·검수표는 A 블록(편당 4만 원) 후 열립니다.<br>' +
    '• <b>B · 5채널(오렌지)</b> — 채널을 체크하면 1번 유튜브 맛보기가 무료. 나머지 4채널 링크·복사 자판기는 채널당 1만 원.<br>' +
    '• <b>C · 쇼룸(블루)</b> — 6칸을 채우면 15개국어 쇼룸 미리보기 생성. 원본 HTML·전체 코드는 C 블록(15만 원) 확정·입금 후 100%.<br>' +
    '• <b>D · 5대 몰(그린)</b> — 1번 아마존 US 맛보기는 무료. 나머지 4대 몰 링크·서류 체크리스트는 몰당 1만 원(5대 몰 5만 원).';
  var BLDR_2_EN =
    '• <b>A · Video (red)</b> — the 0–5s hook prompt is free; the 6–17s main prompt and checklist unlock after the A block (40,000 KRW per video).<br>' +
    '• <b>B · 5 channels (orange)</b> — tick channels; the YouTube preview is free, the other 4 unlock at 10,000 KRW per channel.<br>' +
    '• <b>C · Showroom (blue)</b> — fill the 6 fields and the 15-language showroom preview builds instantly; full code after the C block (150,000 KRW).<br>' +
    '• <b>D · 5 marketplaces (green)</b> — the Amazon US preview is free, the remaining 4 at 10,000 KRW each (50,000 KRW for all 5).';
  var BLDR_3_KO =
    '• [복사하기] 버튼을 누르면 프롬프트·코드를 <b>1초 만에 복사</b>해 편집 앱·영상 툴 입력 칸에 그대로 붙여넣습니다.<br>' +
    '• C 블록(15만 원)을 확정·입금하시면 <b>원본 HTML 다운로드 · 전체 코드 복사</b>가 100% 열립니다.<br>' +
    '• 이미지가 안 보이면 사진 파일이 아니라 <b>이미지 주소(URL)</b>를 넣어 주세요.';
  var BLDR_3_EN =
    '• Press [Copy] to copy a prompt or code in one second — paste it straight into your editor or video tool.<br>' +
    '• After the C block is confirmed and paid: <b>download the original HTML / copy the full code</b> unlocks 100%.<br>' +
    '• If an image does not show, paste the image <b>URL</b> (not the file).';

  function studioKo() {
    return {
      badge: '쇼츠 에볼브 스튜디오', fab: '실시간 채팅', title: '쇼츠 에볼브 스튜디오 상담 안내',
      greet: '안녕하세요, 쇼츠 에볼브 제작총괄팀입니다.<br>AI 전문 영상 스튜디오·패키지·제작 기준을 바로 안내해 드립니다.',
      foot: '안내 챗봇 · 담당자 실시간 1:1 채팅 연결', other: '다른 질문 선택', close: '상담 안내 닫기',
      items: [
        { q: '17초·63초 AI 영상 스튜디오 안내', a: STUDIO_VIDEO_KO, act: [{ label: '상담·견적 신청서 열기 →', act: 'consult' }, { label: '홈페이지 보기 →', href: '/' }] },
        { q: '모듈형 패키지 (80~490만 원)', a: GEN_PRICE_KO, act: [{ label: '전체 가격표 보기 →', href: '/cube/' }, { label: '상담·견적 신청서 열기 →', act: 'consult' }] },
        { q: '납품·수정 기준', a: GEN_REV_KO, act: [{ label: '제작 표준·가격 안내 보기 →', href: '/guide/production-standard-price.html' }] },
        { q: '담당자 실시간 1:1 채팅 연결', live: true, a: GEN_LIVE_KO }
      ]
    };
  }
  function studioEn() {
    return {
      badge: 'Shorts Evolve Studio', fab: 'Help & chat', title: 'Shorts Evolve Studio help',
      greet: 'Hello — this is the Shorts Evolve production team.<br>Instant answers on the AI film & short-form studio, packages and production standards.',
      foot: 'Help bot · Live 1:1 chat available', other: 'Choose another question', close: 'Close help',
      items: [
        { q: '17s · 63s AI video studio', a: STUDIO_VIDEO_EN, act: [{ label: 'Open consultation & quote form →', act: 'consult' }] },
        { q: 'Modular packages (800k–4.9M KRW)', a: GEN_PRICE_EN, act: [{ label: 'See full price list →', href: '/cube/' }, { label: 'Open consultation & quote form →', act: 'consult' }] },
        { q: 'Delivery & revision policy', a: GEN_REV_EN, act: [{ label: 'Production standard & pricing guide →', href: '/guide/production-standard-price.html' }] },
        { q: 'Live 1:1 chat with our team', live: true, a: GEN_LIVE_EN }
      ]
    };
  }
  function cardKo() {
    return {
      badge: '명함·진단 안내', fab: '실시간 채팅', title: '명함·진단 안내',
      greet: '안녕하세요, 에볼브 링크·명함 담당팀입니다.<br>전자명함·링크허브·GEO 진단에 대해 바로 안내해 드립니다.',
      foot: '안내 챗봇 · 담당자 실시간 1:1 채팅 연결', other: '다른 질문 선택', close: '안내 닫기',
      items: [
        { q: '전자명함 사용법 (.vcf 저장·QR·15개국어)', a: CARD_1_KO, act: [{ label: '전자명함 체험하기 →', href: '/card/' }] },
        { q: '5링크 통합 링크허브', a: CARD_2_KO, act: [{ label: '99,000원 스타터 보기 →', href: '/starter/' }] },
        { q: 'GEO 진단 결과 활용 · 배지 제거 업그레이드', a: CARD_3_KO, act: [{ label: '무료 GEO 진단 받기 →', href: '/free/' }] },
        { q: '담당자 실시간 1:1 채팅 연결', live: true, a: GEN_LIVE_KO }
      ]
    };
  }
  function cardEn() {
    return {
      badge: 'Card & GEO diagnosis', fab: 'Help & chat', title: 'Card & GEO diagnosis help',
      greet: 'Hello — this is the Evolve Link and digital card team.<br>Instant answers on the digital card, link hub and GEO diagnosis.',
      foot: 'Help bot · Live 1:1 chat available', other: 'Choose another question', close: 'Close help',
      items: [
        { q: 'Using the digital card (.vcf · QR · 15 languages)', a: CARD_1_EN, act: [{ label: 'Try the digital card →', href: '/card/' }] },
        { q: '5-link integrated link hub', a: CARD_2_EN, act: [{ label: 'See the 99,000 KRW starter →', href: '/starter/' }] },
        { q: 'GEO diagnosis results · badge-removal upgrade', a: CARD_3_EN, act: [{ label: 'Get the free GEO check →', href: '/free/' }] },
        { q: 'Live 1:1 chat with our team', live: true, a: GEN_LIVE_EN }
      ]
    };
  }
  function dealsKo() {
    return {
      badge: '에볼브 게이트 상담', fab: '실시간 채팅', title: '에볼브 게이트 상담 안내',
      greet: '안녕하세요, 에볼브 게이트 담당팀입니다.<br>99,000원 1호 무료 미리보기 후 바로 결제·업그레이드·2호 AI 웹 쇼룸을 바로 안내해 드립니다.',
      foot: '안내 챗봇 · 담당자 실시간 1:1 채팅 연결', other: '다른 질문 선택', close: '상담 안내 닫기',
      items: [
        { q: '99,000원 1호 구성 3가지', a: DEALS_1_KO, act: [{ label: '무료 미리보기 신청서 열기 →', act: 'deals' }] },
        { q: '무료 미리보기 후 바로 결제 절차', a: DEALS_2_KO, act: [{ label: '무료 미리보기 신청서 열기 →', act: 'deals' }] },
        { q: '2만 원→79,000원 업그레이드 · 2호 AI 웹 쇼룸(150,000원)', a: DEALS_3_KO, act: [{ label: '자주 묻는 질문 보기 →', act: 'scrollFaqDeals' }] },
        { q: '담당자 실시간 1:1 채팅 연결', live: true, a: GEN_LIVE_KO }
      ]
    };
  }
  function dealsEn() {
    return {
      badge: 'Evolve Gate help', fab: 'Quick help', title: 'Evolve Gate help',
      greet: 'Hello — this is the Evolve Gate team.<br>Instant answers on the 99,000 KRW Deal 1, upgrades and the Deal 2 AI web showroom.',
      foot: 'Help bot · Live 1:1 chat available', other: 'Choose another question', close: 'Close help',
      items: [
        { q: 'What the 99,000 KRW Deal 1 includes (3 items)', a: DEALS_1_EN, act: [{ label: 'Open free preview form →', act: 'deals' }] },
        { q: 'get a free preview & payment steps', a: DEALS_2_EN, act: [{ label: 'Open free preview form →', act: 'deals' }] },
        { q: '20,000 → 79,000 KRW upgrade · Deal 2 AI web showroom (KRW 150,000)', a: DEALS_3_EN, act: [{ label: 'Read the FAQ →', act: 'scrollFaqDeals' }] },
        { q: 'Live 1:1 chat with our team', live: true, a: GEN_LIVE_EN }
      ]
    };
  }
  function builderKo() {
    return {
      badge: '넥스트 에볼브 셀프 빌더', fab: '도움말', title: '넥스트 에볼브 도움말',
      greet: '넥스트 에볼브 진행 중 막히신 부분을 바로 도와드립니다.<br>어느 단계에서 막히셨나요?',
      foot: '안내 챗봇 · 담당자 실시간 1:1 질문 연결', other: '다른 질문 선택', close: '도움말 닫기',
      items: [
        { q: '무료 미리보기', a: BLDR_1_KO, act: [{ label: 'C 큐브 열기 →', act: 'builderC' }] },
        { q: '4색 큐브 사용법 (A·B·C·D)', a: BLDR_2_KO, act: [{ label: 'A 큐브 →', act: 'builderA' }, { label: 'B 큐브 →', act: 'builderB' }, { label: 'D 큐브 →', act: 'builderD' }] },
        { q: '1초 복사 · HTML 다운로드', a: BLDR_3_KO, act: [{ label: 'C 큐브 열기 →', act: 'builderC' }] },
        { q: '담당자 실시간 1:1 채팅 연결', live: true, a: GEN_LIVE_KO }
      ]
    };
  }
  function builderEn() {
    return {
      badge: 'Next Evolve self-builder', fab: 'Help', title: 'Next Evolve help',
      greet: 'Stuck somewhere in Next Evolve? Get an instant answer.<br>Which step is blocking you?',
      foot: 'Help bot · Live 1:1 chat available', other: 'Choose another question', close: 'Close help',
      items: [
        { q: 'free preview', a: BLDR_1_EN, act: [{ label: 'Open C cube →', act: 'builderC' }] },
        { q: '4-colour cubes (A · B · C · D)', a: BLDR_2_EN, act: [{ label: 'A cube →', act: 'builderA' }, { label: 'B cube →', act: 'builderB' }, { label: 'D cube →', act: 'builderD' }] },
        { q: '1-second copy · HTML download', a: BLDR_3_EN, act: [{ label: 'Open C cube →', act: 'builderC' }] },
        { q: 'Live 1:1 chat with our team', live: true, a: GEN_LIVE_EN }
      ]
    };
  }

  KO.general = KO.home = KO.cube = studioKo();
  KO.card = cardKo(); KO.starter = cardKo(); KO.free = cardKo();
  KO.deals = dealsKo(); KO.builder = builderKo();
  EN.general = EN.home = EN.cube = studioEn();
  EN.card = cardEn(); EN.starter = cardEn(); EN.free = cardEn();
  EN.deals = dealsEn(); EN.builder = builderEn();
  if (KO.hospital && !KO.hospital.badge) KO.hospital.badge = '병원·클리닉 상담';
  if (KO.partner && !KO.partner.badge) KO.partner.badge = '제휴사 입점 안내';
  if (EN.hospital && !EN.hospital.badge) EN.hospital.badge = 'Clinic help';
  if (EN.partner && !EN.partner.badge) EN.partner.badge = 'Partner listing help';

  /* ── 12개국어(ja·zh·es·fr·hi·de·ar·pt·it·th·id·vi) 문구 사전 ──
     ko · en 은 위의 KO · EN 팩을 그대로 쓰고, 나머지 12개국어는 아래 LANG_T 로 생성한다. */
  var LANG_T = {
  "ja": {
    "fab": "チャット相談",
    "title": "ご相談窓口",
    "greet": "こんにちは、SHORTS EVOLVE 制作チームです。<br>気になる項目をお選びいただければ、すぐにご案内します。",
    "foot": "ご案内チャット · 担当者とリアルタイム1:1チャット",
    "other": "別の質問を選ぶ",
    "close": "ご案内を閉じる",
    "lForm": "相談・見積フォームを開く →",
    "lFormDeals": "無料プレビューフォームを開く →",
    "lPrice": "料金・FAQを見る →",
    "lGuide": "制作基準・料金ガイドを見る →",
    "lFaq": "よくある質問を見る →",
    "q1": "料金・パッケージ案内",
    "a1": "<b>モジュール型パッケージ — 必要な段階だけお選びいただけます</b><br>• <b>A · 動画</b> — A-1 800,000 KRW(本編2本 + 17秒1本) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>• <b>B · 5チャンネル展開</b> — 1チャンネル 100,000 KRW(5つすべて 500,000 KRW)<br>• <b>C · 15言語ショールーム・GEO</b> — C-1 300,000 KRWから · C フルオプション 1,500,000 KRW<br>• <b>D · グローバルモール</b> — 1モール 100,000 KRW(5モール 500,000 KRW)<br>• <b>A・B・C・D フルパッケージ 4,900,000 KRW($3,590)</b> · 消費税別 · セットアップ後引き渡し(月額なし)<br>• C フルオプションには63秒の企業マスターショーリールがプレゼントに含まれ、C-7 専用ロゴ＋5秒3Dモーションロゴも含まれます。",
    "q2": "制作相談・お見積り",
    "a2": "• ご担当者名・電話番号・メールアドレスとご希望のコンセプトをお知らせいただければ、<b>お見積りと制作スケジュール</b>をご案内します。<br>• Shorts Evolve は A・B・C・D のモジュール型パッケージです — 必要な段階だけをお選びいただけます(動画 A-1 800,000 KRWから)。<br>• 料金・制作基準は「制作基準・料金ガイド」でご確認いただけます。<br>• ロゴ・写真2〜3枚で撮影なしで制作し、15言語字幕が基本付属します。",
    "q3": "修正・納品基準",
    "a3": "• <b>修正</b> — 合意した企画範囲(字幕・カット・速度・色味)内の修正は<b>基本2回無料</b>、3回目からは1回ごとに費用が発生します。企画の全面変更・再撮影・現場訪問は別途お見積りです。<br>• <b>納品</b> — 完成品は<b>検収・承認後に納品</b>します。全額お支払い後、契約したチャンネル・目的・期間の範囲で商用利用権がお客様に帰属します。<br>• <b>仕様</b> — 17秒サービス1本 · 本編22〜25秒 · 15言語字幕基本付属。制作期間はご相談の中でスケジュール表で確定します。",
    "q4": "担当者とリアルタイム1:1チャット",
    "aLive": "担当者のリアルタイム1:1チャットに接続します。少々お待ちください。<br>ただいま担当者が不在の場合は、メールアドレスを一緒にご記入いただければ、確認後すぐにご返信します。",
    "dGreet": "こんにちは、SHORTS EVOLVE 制作チームです。<br>無料プレビュー・無料プレビューのあとすぐ決済・料金・制作基準をすぐにご案内します。",
    "dq1": "99,000 KRW 第1弾の構成3点",
    "da1": "<b>第1弾 無料プレビューのあとすぐ決済・99,000 KRW — この3つがセットです</b>(税別 · 海外 US$75)<br>• <b>① 15言語デジタル名刺</b> — .vcf連絡先保存 · QRコード<br>• <b>② リンクハブ</b> — 5チャンネル統合リンクハブ(本編キューブ10万ウォン単品を含む)<br>• <b>③ 専用ロゴ(3色カラー構成) + 5秒3Dモーションロゴ</b> — 先着1〜30番アーリーバード無料制作<br>• 月額0円 · 契約範囲内の商用利用権 · 先着30名 · 無料プレビューのあとすぐ決済",
    "dq2": "無料プレビューのあとすぐ決済 · 決済と流れ",
    "da2": "• <b>今は無料プレビュー</b> — 無料プレビューを見る申し込みのみ受付中。試すだけで決済されません。<br>• 申込順にメールで実際のリンク(無料プレビュー)・制作・決済のご案内 → 気に入ったら決済 → 入金確認後に100%手作業・検品で制作 → メール納品<br>• <b>1〜30番アーリーバード</b>: 専用ロゴ(3色)+5秒3Dモーションロゴ無料<br>• 納品前は全額返金可能 · 事業者登録番号 601-03-37655 で税金計算書発行",
    "dq3": "2万ウォン→79,000 KRW アップグレード · 第2弾 AIウェブショールーム(150,000 KRW)",
    "da3": "• <b>アップグレード</b> — セルフ・入門キット(20,000 KRW、税別 · 15言語デジタル名刺 + 5リンクハブ 1+1)から始められた方が第1弾(99,000 KRW)へ進むと、お支払い済み20,000 KRWを差し引いた差額<b>79,000 KRW</b>のみでご利用いただけます。<br>• <b>第2弾 · 15言語AIウェブショールーム(150,000 KRW · 海外 US$110)</b> — ホーム・商品・FAQ・規約のショールーム本体を15言語で設定するセルフキットです。無料プレビューで無料プレビューで先に見てから決済。",
    "dq4": "担当者とリアルタイム1:1チャット",
    "daLive": "担当者のリアルタイム1:1チャットに接続します。少々お待ちください。<br>ただいま担当者が不在の場合は、メールアドレスを一緒にご記入いただければ、確認後すぐにご返信します。",
    "pFab": "出店相談",
    "pTitle": "パートナー出店のご案内",
    "pClose": "出店案内を閉じる",
    "pGreet": "こんにちは、SHORTS EVOLVE パートナー出店担当チームです。<br>出店条件・特典・お申し込み方法をすぐにご案内します。",
    "pq1": "出店条件(事前仕入れなし · 直送)",
    "pa1": "• <b>前払金・月額利用料・出店料 0円</b>、委託手数料もありません — 売れなければ0円です。<br>• 決済・注文はエボルブゲートの<b>15言語ショールーム</b>で受け付け、海外配送は各国の現地パートナーが<b>直接発送(直送)</b>します。国内商品は国内物流ですぐ配送します(送料基本3,000 KRWはお客様負担)。<br>• 供給単価はメーカーとの直接契約で決め、購入確定日基準で<b>月2回精算</b>(当月25日・翌月10日)します。<br>• 供給単価・精算・送料・返品・契約の詳細条件は、お申し込み後にメールで協議し別途契約を締結します。",
    "pAct1": "出店条件を詳しく見る →",
    "pq2": "15言語ショールーム・動画特典",
    "pa2": "• <b>15言語GEOショールーム</b>に商品3〜5点を1パッケージとして掲載し、<b>7日ワンテーブル循環</b>で集中的に紹介します。<br>• <b>入店契約が確定したパートナー</b>には専用セールス動画の支援 + 5チャンネル配信、<b>Googleショッピング無料掲載(商品フィード)</b>登録まで対応します。<br>• ショールームのセットアップは<b>5日以内に運営方法まで引き渡し</b>ます。(ホームページ300,000 KRW · 動画2本 + 17秒サンプル800,000 KRW)",
    "pAct2": "ショールームサンプルを見る →",
    "pq3": "5項目のかんたん出店申込",
    "pa3": "• <b>事業者登録番号・Tax ID認証</b>後、<b>会社名・連絡先・メールアドレス・代表商品(またはホームページURL)</b>の4項目、計<b>5項目</b>と同意チェック1つで受付完了 — 10秒で終わります。<br>• 供給単価・商品の原本写真・精算口座は受付後にメールでやり取りします。<br>• 受付後2〜3日で審査し、選定された方にはメール・電話でご連絡します。",
    "pAct3": "5項目の出店申込フォームを開く →",
    "badge": "SHORTS EVOLVE スタジオ",
    "dBadge": "EVOLVE GATE ご案内"
  },
  "zh": {
    "fab": "在线咨询",
    "title": "咨询指南",
    "greet": "您好，这里是 SHORTS EVOLVE 制作团队。<br>请选择您想了解的项目，我们会立即为您解答。",
    "foot": "咨询机器人 · 可转接专员实时1:1聊天",
    "other": "选择其他问题",
    "close": "关闭咨询",
    "lForm": "打开咨询·报价申请表 →",
    "lFormDeals": "打开免费预览申请表 →",
    "lPrice": "查看价格·常见问题 →",
    "lGuide": "查看制作标准·价格指南 →",
    "lFaq": "查看常见问题 →",
    "q1": "价格·套餐介绍",
    "a1": "<b>模块化套餐 — 只选您需要的阶段</b><br>• <b>A · 视频</b> — A-1 800,000 KRW(正片2条 + 17秒1条) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>• <b>B · 5渠道分发</b> — 每渠道 100,000 KRW(5个全部 500,000 KRW)<br>• <b>C · 15语言展厅·GEO</b> — C-1 300,000 KRW起 · C 完整选项 1,500,000 KRW<br>• <b>D · 全球商城</b> — 每商城 100,000 KRW(5大商城 500,000 KRW)<br>• <b>A·B·C·D 完整套餐 4,900,000 KRW($3,590)</b> · 不含税 · 设置后交接(无月费)<br>• C 完整选项赠送63秒企业主片，并包含 C-7 专属Logo + 5秒3D动感Logo。",
    "q2": "定制制作咨询·报价",
    "a2": "• 留下负责人姓名·电话·邮箱和想要的概念，我们将为您提供<b>定制报价和制作日程</b>。<br>• Shorts Evolve 采用 A·B·C·D 模块化套餐 — 只选您需要的阶段即可(视频 A-1 起 800,000 KRW)。<br>• 价格与制作标准可在「制作标准·价格指南」中查看。<br>• 提供标志·照片2~3张即可，无需拍摄，默认含15语言字幕。",
    "q3": "修改·交付标准",
    "a3": "• <b>修改</b> — 在商定的策划范围内(字幕·镜头·速度·色调)的修改<b>基本2次免费</b>，第3次起每次收费。策划全面变更·重拍·现场拍摄另行报价。<br>• <b>交付</b> — 成片<b>经审核·批准后交付</b>。全额付款后，在约定的渠道·用途·期限内，商业使用权归您所有。<br>• <b>规格</b> — 17秒服务1条 · 正片22~25秒 · 默认含15语言字幕。制作周期在咨询中以日程表确认。",
    "q4": "与专员实时1:1聊天",
    "aLive": "正在为您接通专员的实时1:1聊天，请稍候。<br>若专员暂时不在，请一并留下邮箱地址，我们查看后会立即回复。",
    "dGreet": "您好，这里是 SHORTS EVOLVE 制作团队。<br>为您即时解答免费预览后即可付款·价格·制作标准。",
    "dq1": "99,000 KRW 第1号套餐含哪3项",
    "da1": "<b>第1号 免费预览后即可付款 · 99,000 KRW — 这3项一起包含</b>(不含税 · 海外 US$75)<br>• <b>① 15语言数字名片</b> — .vcf 保存联系人 · 二维码<br>• <b>② 链接中心</b> — 5渠道整合链接中心(含本馆立方体10万韩元单品)<br>• <b>③ 专属标志(3色配色) + 5秒3D动态Logo</b> — 前1~30名早鸟免费制作<br>• 月费0元 · 合同范围内商业使用权 · 前30名 · 免费预览后即可付款",
    "dq2": "免费预览后即可付款·先付与流程",
    "da2": "• <b>现在免费预览</b> — 仅接受免费预览的申请，仅试用不会扣款。<br>• 按申请顺序通过邮件告知真实链接(免费预览)·制作·付款 → 满意再付款 → 确认到账后100%手工·检验制作 → 邮件交付<br>• <b>1~30号早鸟</b>：专属标志(3色)+5秒3D动态Logo免费<br>• 交付前可全额退款 · 营业执照号 601-03-37655 可开具发票",
    "dq3": "2万韩元→79,000 KRW 升级 · 第2号 AI 网页展厅(150,000 KRW)",
    "da3": "• <b>升级</b> — 先购买自助·入门套件(20,000 KRW，不含税 · 15语言数字名片 + 5链接中心 1+1)的客户办理第1号(99,000 KRW)时，可抵扣已付的20,000 KRW，只需补差额<b>79,000 KRW</b>。<br>• <b>第2号 · 15语种 AI 网页展厅(150,000 KRW · 海外 US$110)</b> — 将首页·商品·FAQ·条款的展厅本体以15语种配置的自助套件。免费预览，免费预览后即可付款。",
    "dq4": "与专员实时1:1聊天",
    "daLive": "正在为您接通专员的实时1:1聊天，请稍候。<br>若专员暂时不在，请一并留下邮箱地址，我们查看后会立即回复。",
    "pFab": "入驻咨询",
    "pTitle": "合作入驻指南",
    "pClose": "关闭入驻指南",
    "pGreet": "您好，这里是 SHORTS EVOLVE 合作入驻负责团队。<br>为您即时解答入驻条件·权益·申请方法。",
    "pq1": "入驻条件(无前置进货 · 直发)",
    "pa1": "• <b>预付款·月费·入驻费 0元</b>，无委托佣金 — 卖不出去就是0元。<br>• 付款·订单在进化门<b>15语言展厅</b>受理，海外配送由各国当地合作方<b>直接发货(直发)</b>。国内商品走国内物流直接配送(运费基本3,000 KRW由客户承担)。<br>• 供货单价按与制造商直接签约确定，以购买确定日为基准<b>每月结算2次</b>(当月25日·次月10日)。<br>• 供货单价·结算·运费·退货·合同细项在申请后通过邮件协商并另行签约。",
    "pAct1": "查看入驻条件详情 →",
    "pq2": "15语言展厅·视频权益",
    "pa2": "• 将3~5款商品作为一个套餐上架到<b>15语言GEO展厅</b>，以<b>7天一桌轮播</b>集中介绍。<br>• <b>入驻合同确定的合作方</b>获专属销售视频支持 + 5渠道分发，并办理<b>Google购物免费收录(商品Feed)</b>。<br>• 展厅设置在<b>5天内连运营方法一并交接</b>。(官网300,000 KRW · 视频2条 + 17秒样片800,000 KRW)",
    "pAct2": "查看展厅样例 →",
    "pq3": "5栏快速入驻申请",
    "pa3": "• <b>营业执照号·Tax ID认证</b>后，填写<b>公司名·联系方式·邮箱·代表商品(或官网地址)</b>4栏，共<b>5栏</b>加1个同意勾选即可提交 — 10秒完成。<br>• 供货单价·商品原图·结算账户在申请后通过邮件往来。<br>• 申请后2~3天审核，入选者将通过邮件·电话联系您。",
    "pAct3": "打开5栏入驻申请表 →",
    "badge": "SHORTS EVOLVE 工作室",
    "dBadge": "EVOLVE GATE 咨询"
  },
  "es": {
    "fab": "Chat en vivo",
    "title": "Ayuda rápida",
    "greet": "Hola, somos el equipo de producción de Shorts Evolve.<br>Elige una pregunta y te respondemos al instante.",
    "foot": "Bot de ayuda · Chat en vivo 1:1 con el equipo",
    "other": "Elegir otra pregunta",
    "close": "Cerrar ayuda",
    "lForm": "Abrir formulario de consulta y presupuesto →",
    "lFormDeals": "Abrir formulario de vista previa gratis →",
    "lPrice": "Ver precios y preguntas frecuentes →",
    "lGuide": "Ver guía de estándares y precios →",
    "lFaq": "Ver preguntas frecuentes →",
    "q1": "Precios y paquetes",
    "a1": "<b>Paquetes modulares — elige solo las etapas que necesitas</b><br>• <b>A · Vídeo</b> — A-1 800,000 KRW (2 cortes principales + 1 corte de 17s) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>• <b>B · Difusión en 5 canales</b> — 100,000 KRW por canal (los 5: 500,000 KRW)<br>• <b>C · Escaparate GEO en 15 idiomas</b> — desde 300,000 KRW · opción C completa 1,500,000 KRW<br>• <b>D · Marketplaces globales</b> — 100,000 KRW por marketplace (5: 500,000 KRW)<br>• <b>Paquete completo A+B+C+D 4,900,000 KRW ($3,590)</b> · IVA no incluido · configuración y entrega (sin cuota mensual)<br>• La opción C completa incluye de regalo un showreel maestro de 63 segundos, además de C-7 logotipo exclusivo + logotipo animado 3D de 5 s.",
    "q2": "Consulta y presupuesto a medida",
    "a2": "• Déjanos tu nombre, teléfono, email y el concepto que quieres y te enviamos un <b>presupuesto a medida y el calendario de producción</b>.<br>• Shorts Evolve vende paquetes modulares A·B·C·D — elige solo las etapas que necesitas (vídeo A-1 desde 800,000 KRW).<br>• Consulta precios y estándares en la guía de estándar de producción y precios.<br>• Se produce con un logo y 2–3 fotos, sin rodaje, con subtítulos en 15 idiomas incluidos.",
    "q3": "Política de revisiones y entrega",
    "a3": "• <b>Revisiones</b> — dentro del alcance acordado (subtítulos, cortes, ritmo, color): <b>2 revisiones gratis</b>; desde la 3.ª, se cobra por ronda. Cambios totales de concepto, regrabaciones y rodajes en ubicación se cotizan aparte.<br>• <b>Entrega</b> — los vídeos finales se entregan tras revisión y aprobación. Con el pago completo, los derechos de uso comercial son tuyos dentro de los canales, fines y plazo acordados.<br>• <b>Formato</b> — corte de servicio de 17s · cortes principales de 22–25s · subtítulos en 15 idiomas incluidos. El calendario se confirma en la consulta.",
    "q4": "Chat en vivo 1:1 con el equipo",
    "aLive": "Te conectamos al chat en vivo 1:1 con nuestro equipo. Un momento, por favor.<br>Si no hay nadie disponible ahora, deja tu correo y te responderemos en cuanto lo veamos.",
    "dGreet": "Hola, somos el equipo de producción de Shorts Evolve.<br>Respuestas al instante sobre Vista previa gratis, vista previa gratis antes de pagar, precios y condiciones de producción.",
    "dq1": "Qué incluye la Oferta 1 de 99,000 KRW (3 piezas)",
    "da1": "<b>Oferta 1 · 99,000 KRW — estas 3 piezas van juntas</b> (IVA no incluido · US$75 internacional)<br>• <b>① Tarjeta digital en 15 idiomas</b> — guardar contacto .vcf · código QR<br>• <b>② Link hub</b> — hub de 5 canales integrado (incluye el producto individual del cubo principal de 100,000 KRW)<br>• <b>③ Logo exclusivo (3 colores) + logo 3D animado de 5 s</b> — gratis para los primeros n.º 1–30<br>• Cuota mensual $0 · derechos de uso comercial dentro del alcance acordado · primeros 30 · vista previa gratis primero y luego paga",
    "dq2": "vista previa gratis primero · Vista previa gratis y pasos",
    "da2": "• <b>Ahora Vista previa gratis</b> — solo aceptamos solicitudes para probar vista previa gratis; probar no cobra nada.<br>• En orden de solicitud: por email enviamos el enlace real de prueba (7 días), instrucciones de producción y pago → si te gusta, pagas → tras confirmar el pago, producción 100% manual y revisada → entrega por email<br>• <b>N.º 1–30 early bird</b>: logo exclusivo (3 colores) + logo 3D de 5 s gratis<br>• Reembolso total antes de la entrega · factura fiscal disponible (n.º de empresa 601-03-37655)",
    "dq3": "Mejora 20,000 → 79,000 KRW · showroom web IA Oferta 2 (150,000 KRW)",
    "da3": "• <b>Mejora</b> — quien empieza con el Kit Self/Entrada (20,000 KRW, IVA no incluido · tarjeta digital en 15 idiomas + link hub 1+1) y pasa a la Oferta 1 (99,000 KRW) abona solo la diferencia de <b>79,000 KRW</b> tras descontar los 20,000 KRW pagados.<br>• <b>Producto 02 — Showroom web AI en 15 idiomas (150,000 KRW · US$110)</b> — kit self para configurar el cuerpo del showroom (inicio, productos, FAQ, termos) en 15 idiomas. Vista previa gratis: vista previa gratis antes de pagar.",
    "dq4": "Chat en vivo 1:1 con el equipo",
    "daLive": "Te conectamos al chat en vivo 1:1 con nuestro equipo. Un momento, por favor.<br>Si no hay nadie disponible ahora, deja tu correo y te responderemos en cuanto lo veamos.",
    "pFab": "Baja de socios",
    "pTitle": "Ayuda para socios",
    "pClose": "Cerrar ayuda de socios",
    "pGreet": "Hola, somos el equipo de socios de Shorts Evolve.<br>Respuestas al instante sobre condiciones, ventajas y cómo solicitarlo.",
    "pq1": "Condiciones de listado (sin stock inicial · envío directo)",
    "pa1": "• <b>Sin depósito, sin cuota mensual, sin tarifa de listado</b> — y sin comisión de consignación. Si no se vende, no pagas nada.<br>• Los pedidos y pagos se gestionan en el <b>escaparate Evolve Gate en 15 idiomas</b>. El envío internacional lo realiza directamente el socio de cada país <b>(envío directo)</b>. Los productos nacionales salen por logística local (envío básico de 3,000 KRW a cargo del cliente).<br>• El precio de suministro se fija por contrato directo con el fabricante; liquidación dos veces al mes (día 25 · día 10 del mes siguiente) según compras confirmadas.<br>• Precio de suministro, liquidación, envíos, devoluciones y condiciones se acuerdan por email tras la solicitud.",
    "pAct1": "Ver condiciones de listado →",
    "pq2": "Escaparate 15 idiomas · ventajas en vídeo",
    "pa2": "• Tus 3–5 productos se presentan como un paquete en el <b>escaparate GEO en 15 idiomas</b>, rotando en la mesa única 24 horas.<br>• <b>Los socios con contrato de listado confirmado</b> reciben un vídeo de ventas dedicado + difusión en 5 canales y la inclusión gratuita en Google Shopping (feed de productos).<br>• El escaparate se entrega con el método de operación en 5 días. (Web 300,000 KRW · 2 vídeos + muestra de 17s 800,000 KRW)",
    "pAct2": "Ver muestra del escaparate →",
    "pq3": "Formulario rápido de 5 campos",
    "pa3": "• Verifica tu número de registro mercantil / Tax ID y completa 4 campos — nombre de empresa, teléfono, email, producto principal (o web) — más una casilla de consentimiento. <b>5 campos, 10 segundos.</b><br>• Precio de suministro, fotos originales y cuenta de liquidación se intercambian por email tras el envío.<br>• Revisamos en 2–3 días y contactamos a los socios seleccionados por email o teléfono.",
    "pAct3": "Abrir formulario de 5 campos →",
    "badge": "Shorts Evolve Studio",
    "dBadge": "Evolve Gate · Ayuda"
  },
  "fr": {
    "fab": "Chat en direct",
    "title": "Aide rapide",
    "greet": "Bonjour, ici l’équipe de production Shorts Evolve.<br>Choisissez une question pour une réponse immédiate.",
    "foot": "Bot d’aide · Chat en direct 1:1 avec l’équipe",
    "other": "Choisir une autre question",
    "close": "Fermer l’aide",
    "lForm": "Ouvrir le formulaire de devis et consultation →",
    "lFormDeals": "Ouvrir le formulaire d’aperçu gratuit →",
    "lPrice": "Voir les tarifs et la FAQ →",
    "lGuide": "Voir le guide des standards et tarifs →",
    "lFaq": "Voir la FAQ →",
    "q1": "Tarifs et packs",
    "a1": "<b>Packs modulaires — choisissez uniquement les étapes dont vous avez besoin</b><br>• <b>A · Vidéo</b> — A-1 800,000 KRW (2 plans principaux + 1 plan de 17s) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>• <b>B · Diffusion sur 5 canaux</b> — 100,000 KRW par canal (les 5 : 500,000 KRW)<br>• <b>C · Showroom GEO en 15 langues</b> — à partir de 300,000 KRW · option C complète 1,500,000 KRW<br>• <b>D · Marketplaces mondiaux</b> — 100,000 KRW par marketplace (5 : 500,000 KRW)<br>• <b>Pack complet A+B+C+D 4,900,000 KRW ($3,590)</b> · TVA non incluse · mise en place et remise (sans abonnement mensuel)<br>• L’option C complète inclut en cadeau un showreel maître de 63 secondes, ainsi que C-7 logo sur mesure + logo 3D animé de 5 s.",
    "q2": "Devis et consultation sur mesure",
    "a2": "• Laissez votre nom, téléphone, email et le concept souhaité : nous vous envoyons un <b>devis sur mesure et le calendrier de production</b>.<br>• Shorts Evolve propose des formules modulaires A·B·C·D — choisissez seulement les étapes dont vous avez besoin (vidéo A-1 à partir de 800,000 KRW).<br>• Consultez les tarifs et standards dans le guide des standards de production et tarifs.<br>• Réalisé à partir d’un logo et de 2–3 photos, sans tournage, sous-titres en 15 langues inclus.",
    "q3": "Politique de modifications et livraison",
    "a3": "• <b>Modifications</b> — dans le périmètre convenu (sous-titres, plans, rythme, couleur) : <b>2 modifications gratuites</b> ; à partir de la 3e, un forfait par tour s’applique. Changement complet de concept, tournages supplémentaires et tournages sur site sont devisés séparément.<br>• <b>Livraison</b> — les vidéos finales sont livrées après vérification et validation. Après paiement intégral, les droits d’usage commercial vous appartiennent dans les canaux, l’usage et la durée convenus.<br>• <b>Format</b> — plan de service de 17s · plans principaux de 22–25s · sous-titres en 15 langues inclus. Le calendrier est confirmé lors de la consultation.",
    "q4": "Chat en direct 1:1 avec l’équipe",
    "aLive": "Vous êtes mis en relation avec le chat en direct 1:1 de notre équipe. Un instant s’il vous plaît.<br>Si personne n’est disponible pour l’instant, laissez votre adresse email et nous vous répondrons dès que nous la verrons.",
    "dGreet": "Bonjour, ici l’équipe de production Shorts Evolve.<br>Réponses immédiates sur Aperçu gratuit, l’aperçu gratuit avant paiement, les tarifs et les conditions de production.",
    "dq1": "Ce que comprend l’offre n°1 à 99,000 KRW (3 éléments)",
    "da1": "<b>Offre 1 · 99,000 KRW — ces 3 éléments sont réunis</b> (TVA non incluse · US$75 à l’international)<br>• <b>① Carte de visite numérique en 15 langues</b> — enregistrement .vcf · QR code<br>• <b>② Link hub</b> — hub de 5 canaux intégré (inclut le produit unitaire du cube principal à 100,000 KRW)<br>• <b>③ Logo sur mesure (3 couleurs) + logo 3D animé de 5 s</b> — offert aux n° 1–30 early bird<br>• 0 $/mois · droits d’utilisation commerciale dans le périmètre prévu · 30 premiers · aperçu gratuit d’abord, puis paiement",
    "dq2": "aperçu gratuit d’abord · Aperçu gratuit et étapes",
    "da2": "• <b>Aperçu gratuit pour l’instant</b> — nous ne prenons que des demandes d’aperçu gratuit ; essayer ne prélève rien.<br>• Dans l’ordre des demandes : lien d’essai réel (7 jours), consignes de production et de paiement par email → si cela vous plaît, vous payez → après confirmation du paiement, production 100 % manuelle et vérifiée → livraison par email<br>• <b>N° 1–30 early bird</b> : logo sur mesure (3 couleurs) + logo 3D animé 5 s offerts<br>• Remboursement intégral avant livraison · facture fiscale possible (n° d’entreprise 601-03-37655)",
    "dq3": "Passerelle 20,000 → 79,000 KRW · showroom web IA offre n°2 (150,000 KRW)",
    "da3": "• <b>Passerelle</b> — ceux qui commencent par le Kit Self/Entrée (20,000 KRW, hors TVA · carte numérique 15 langues + link hub 1+1) et passent à l’offre n°1 (99,000 KRW) ne paient que la différence de <b>79,000 KRW</b> après déduction des 20,000 KRW.<br>• <b>Produit 02 — Showroom web IA en 15 langues (150,000 KRW · US$110)</b> — kit self pour configurer le corps du showroom (accueil, produits, FAQ, conditions) en 15 langues. Aperçu gratuit : essayez d’abord 7 jours, puis payez.",
    "dq4": "Chat en direct 1:1 avec l’équipe",
    "daLive": "Vous êtes mis en relation avec le chat en direct 1:1 de notre équipe. Un instant s’il vous plaît.<br>Si personne n’est disponible pour l’instant, laissez votre adresse email et nous vous répondrons dès que nous la verrons.",
    "pFab": "Devenir partenaire",
    "pTitle": "Aide partenaire",
    "pClose": "Fermer l’aide partenaire",
    "pGreet": "Bonjour, ici l’équipe partenaires de Shorts Evolve.<br>Réponses immédiates sur les conditions, les avantages et la façon de candidater.",
    "pq1": "Conditions de référencement (sans stock initial · expédition directe)",
    "pa1": "• <b>Aucun dépôt, aucune mensualité, aucun frais de référencement</b> — et aucune commission de dépôt-vente. Si ça ne se vend pas, vous ne payez rien.<br>• Commandes et paiements sont pris en charge sur le <b>showroom Evolve Gate en 15 langues</b>. L’expédition à l’étranger est assurée directement par le partenaire de chaque pays <b>(livraison directe)</b>. Les produits locaux partent par la logistique locale (frais de port de base 3,000 KRW à la charge du client).<br>• Le prix d’approvisionnement est fixé par contrat direct avec le fabricant ; règlement deux fois par mois (le 25 · le 10 du mois suivant) selon les achats confirmés.<br>• Prix, règlement, expédition, retours et conditions sont convenus par email après candidature.",
    "pAct1": "Voir les conditions de référencement →",
    "pq2": "Showroom 15 langues · avantages vidéo",
    "pa2": "• Vos 3–5 produits sont présentés en un pack sur le <b>showroom GEO en 15 langues</b>, en rotation sur la table unique 24 h/24.<br>• <b>Les partenaires avec un contrat de listing confirmé</b> reçoivent une vidéo de vente dédiée + une diffusion sur 5 canaux et l’inclusion gratuite dans Google Shopping (flux produits).<br>• Le showroom est remis avec la méthode d’exploitation en 5 jours. (Site 300,000 KRW · 2 vidéos + échantillon 17s 800,000 KRW)",
    "pAct2": "Voir un exemple de showroom →",
    "pq3": "Formulaire rapide en 5 champs",
    "pa3": "• Vérifiez votre numéro d’enregistrement d’entreprise / Tax ID, puis remplissez 4 champs — nom de l’entreprise, téléphone, email, produit principal (ou site web) — et une case de consentement. <b>5 champs, 10 secondes.</b><br>• Prix d’approvisionnement, photos originales et compte de règlement sont échangés par email après envoi.<br>• Nous examinons sous 2–3 jours et contactons les partenaires sélectionnés par email ou téléphone.",
    "pAct3": "Ouvrir le formulaire en 5 champs →",
    "badge": "Shorts Evolve Studio",
    "dBadge": "Evolve Gate · Aide"
  },
  "hi": {
    "fab": "लाइव चैट",
    "title": "सहायता केंद्र",
    "greet": "नमस्ते, यह SHORTS EVOLVE प्रोडक्शन टीम है।<br>अपना सवाल चुनें, हम तुरंत जवाब देंगे।",
    "foot": "हेल्प बॉट · टीम से लाइव 1:1 चैट उपलब्ध",
    "other": "दूसरा सवाल चुनें",
    "close": "सहायता बंद करें",
    "lForm": "सलाह·कोटेशन फ़ॉर्म खोलें →",
    "lFormDeals": "24-घंटे ट्रायल फ़ॉर्म खोलें →",
    "lPrice": "कीमतें और सामान्य प्रश्न देखें →",
    "lGuide": "प्रोडक्शन मानक और मूल्य गाइड देखें →",
    "lFaq": "सामान्य प्रश्न देखें →",
    "q1": "कीमतें और पैकेज",
    "a1": "<b>मॉड्यूलर पैकेज — सिर्फ़ ज़रूरी चरण चुनें</b><br>• <b>A · वीडियो</b> — A-1 800,000 KRW (2 मुख्य कट + 17 सेकंड का 1 कट) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>• <b>B · 5-चैनल वितरण</b> — प्रति चैनल 100,000 KRW (सभी 5: 500,000 KRW)<br>• <b>C · 15-भाषा GEO शोरूम</b> — 300,000 KRW से · पूरा C विकल्प 1,500,000 KRW<br>• <b>D · वैश्विक मार्केटप्लेस</b> — प्रति मार्केटप्लेस 100,000 KRW (5 मार्केटप्लेस: 500,000 KRW)<br>• <b>A+B+C+D पूरा पैकेज 4,900,000 KRW ($3,590)</b> · GST/टैक्स अलग · सेटअप के बाद हैंडओवर (मासिक शुल्क नहीं)<br>• पूरे C में 63-सेकंड मास्टर शोरील उपहार में मिलता है, साथ में C-7 कस्टम लोगो + 5-सेकंड 3D मोशन लोगो शामिल है।",
    "q2": "कस्टम प्रोडक्शन सलाह·कोटेशन",
    "a2": "• अपना नाम, फ़ोन, ईमेल और मनचाहा कॉन्सेप्ट छोड़ें — हम <b>कस्टम कोटेशन और प्रोडक्शन शेड्यूल</b> भेजते हैं।<br>• Shorts Evolve A·B·C·D मॉड्यूलर पैकेज बेचता है — सिर्फ़ ज़रूरी चरण चुनें (वीडियो A-1 800,000 KRW से)।<br>• कीमत और प्रोडक्शन मानक प्रोडक्शन स्टैंडर्ड·प्राइस गाइड में देखें।<br>• लोगो और 2–3 फ़ोटो से बिना शूटिंग बनता है; 15-भाषा सबटाइटल डिफ़ॉल्ट रूप से शामिल।",
    "q3": "संशोधन और डिलीवरी नियम",
    "a3": "• <b>संशोधन</b> — तय स्कोप (सबटाइटल, कट, गति, रंग) में <b>2 बार मुफ़्त संशोधन</b>; तीसरी बार से प्रति राउंड शुल्क। पूरा कॉन्सेप्ट बदलना, दोबारा शूटिंग, ऑन-साइट शूट अलग कोटेशन।<br>• <b>डिलीवरी</b> — अंतिम वीडियो समीक्षा और स्वीकृति के बाद दिए जाते हैं। पूरा भुगतान होने पर तय चैनल, उद्देश्य और अवधि में व्यावसायिक उपयोग अधिकार आपके होते हैं।<br>• <b>स्पेक</b> — 17-सेकंड सर्विस कट · मुख्य कट 22–25 सेकंड · 15-भाषा सबटाइटल शामिल। समय-सारिणी परामर्श में तय होती है।",
    "q4": "टीम से लाइव 1:1 चैट",
    "aLive": "आपको हमारी टीम की लाइव 1:1 चैट से जोड़ा जा रहा है। कृपया एक पल रुकें।<br>अभी कोई उपलब्ध न हो तो अपना ईमेल भी लिख दें, देखते ही हम जवाब देंगे।",
    "dGreet": "नमस्ते, यह SHORTS EVOLVE प्रोडक्शन टीम है।<br>मुफ़्त प्रीव्यू · पहले 7 दिन आज़माएँ फिर भुगतान · कीमत · प्रोडक्शन मानक का तुरंत जवाब पाएँ।",
    "dq1": "99,000 KRW डील 1 में क्या-क्या (3 चीज़ें)",
    "da1": "<b>डील 1 · पहले 7 दिन आज़माएँ, फिर भुगतान · 99,000 KRW — ये 3 चीज़ें साथ आती हैं</b> (टैक्स अलग · विदेश US$75)<br>• <b>① 15-भाषा डिजिटल कार्ड</b> — .vcf कॉन्टैक्ट सेव · QR कोड<br>• <b>② लिंक हब</b> — 5-चैनल इंटीग्रेटेड लिंक हब (मेन क्यूब का 100,000 KRW सिंगल प्रोडक्ट शामिल)<br>• <b>③ कस्टम लोगो (3 रंग) + 5-सेकंड 3D मोशन लोगो</b> — क्रम 1–30 अर्ली बर्ड मुफ़्त<br>• मासिक शुल्क $0 · अनुबंधित सीमा में व्यावसायिक उपयोग अधिकार · पहले 30 · पहले 7 दिन आज़माएँ, फिर भुगतान",
    "dq2": "पहले 7 दिन आज़माएँ · अग्रिम भुगतान और प्रक्रिया",
    "da2": "• <b>अभी मुफ़्त प्रीव्यू</b> — सिर्फ़ 7 दिन पहले आज़माने के आवेदन ले रहे हैं; आज़माने से कोई शुल्क नहीं।<br>• आवेदन क्रम से ईमेल पर असली लिंक (मुफ़्त प्रीव्यू), प्रोडक्शन व भुगतान जानकारी → पसंद आने पर भुगतान → भुगतान की पुष्टि के बाद 100% हस्तनिर्मित व जाँच → ईमेल पर डिलीवरी<br>• <b>क्रम 1–30 अर्ली बर्ड</b>: कस्टम लोगो (3 रंग) + 5-सेकंड 3D मोशन लोगो मुफ़्त<br>• डिलीवरी से पहले पूरा रिफ़ंड · बिज़नेस नंबर 601-03-37655 से टैक्स इनवॉइस",
    "dq3": "20,000 → 79,000 KRW अपग्रेड · डील 2 AI वेब शोरूम (150,000 KRW)",
    "da3": "• <b>अपग्रेड</b> — सेल्फ़·एंट्री किट (20,000 KRW, टैक्स अलग · 15-भाषा डिजिटल कार्ड + 5-लिंक हब 1+1) से शुरू करने वाले डील 1 (99,000 KRW) पर जाएँ तो पहले चुकाए 20,000 KRW काटकर सिर्फ़ <b>79,000 KRW</b> अंतर दें।<br>• <b>प्रोडक्ट 02 — 15-भाषा AI वेब शोरूम (150,000 KRW · US$110)</b> — होम·उत्पाद·FAQ·नियम का शोरूम बॉडी 15 भाषाओं में सेट करने वाला सेल्फ़ किट। मुफ़्त प्रीव्यू, पहले 7 दिन आज़माएँ फिर भुगतान करें।",
    "dq4": "टीम से लाइव 1:1 चैट",
    "daLive": "आपको हमारी टीम की लाइव 1:1 चैट से जोड़ा जा रहा है। कृपया एक पल रुकें।<br>अभी कोई उपलब्ध न हो तो अपना ईमेल भी लिख दें, देखते ही हम जवाब देंगे।",
    "pFab": "पार्टनर सहायता",
    "pTitle": "पार्टनर लिस्टिंग सहायता",
    "pClose": "पार्टनर सहायता बंद करें",
    "pGreet": "नमस्ते, यह SHORTS EVOLVE पार्टनर टीम है।<br>लिस्टिंग शर्तों, लाभ और आवेदन के तरीके का तुरंत जवाब पाएँ।",
    "pq1": "लिस्टिंग शर्तें (कोई अग्रिम स्टॉक नहीं · डायरेक्ट शिपिंग)",
    "pa1": "• <b>कोई डिपॉज़िट नहीं, मासिक शुल्क नहीं, लिस्टिंग फ़ीस नहीं</b> — और कोई कंसाइनमेंट कमीशन नहीं। बिका नहीं तो कुछ नहीं लगता।<br>• ऑर्डर और भुगतान <b>15-भाषा इवॉल्व गेट शोरूम</b> पर लिए जाते हैं। विदेशी शिपिंग उस देश का स्थानीय पार्टनर <b>सीधे भेजता है (डायरेक्ट डिलीवरी)</b>। घरेलू सामान स्थानीय लॉजिस्टिक्स से जाता है (बेसिक शिपिंग 3,000 KRW ग्राहक द्वारा)।<br>• सप्लाई कीमत निर्माता से सीधे अनुबंध से तय होती है; पुष्ट खरीद के आधार पर <b>महीने में 2 बार सेटलमेंट</b> (25 तारीख · अगले महीने की 10 तारीख)।<br>• सप्लाई कीमत, सेटलमेंट, शिपिंग, रिटर्न और अनुबंध की शर्तें आवेदन के बाद ईमेल से तय होती हैं।",
    "pAct1": "लिस्टिंग शर्तें देखें →",
    "pq2": "15-भाषा शोरूम · वीडियो लाभ",
    "pa2": "• आपके 3–5 उत्पाद <b>15-भाषा GEO शोरूम</b> पर एक पैकेज के रूप में, <b>24-घंटे वन-टेबल रोटेशन</b> से दिखाए जाते हैं।<br>• <b>लिस्टिंग अनुबंध पक्का होने पर</b> समर्पित सेल्स वीडियो + 5-चैनल वितरण और <b>Google Shopping मुफ़्त लिस्टिंग (प्रोडक्ट फ़ीड)</b> मिलती है।<br>• शोरूम सेटअप <b>5 दिन के भीतर संचालन तरीके सहित हैंडओवर</b> होता है। (वेबसाइट 300,000 KRW · 2 वीडियो + 17-सेकंड सैंपल 800,000 KRW)",
    "pAct2": "शोरूम सैंपल देखें →",
    "pq3": "5-फ़ील्ड आसान लिस्टिंग फ़ॉर्म",
    "pa3": "• <b>बिज़नेस रजिस्ट्रेशन नंबर / Tax ID सत्यापित</b> करें, फिर 4 फ़ील्ड — कंपनी का नाम, फ़ोन, ईमेल, मुख्य उत्पाद (या वेबसाइट) — और एक सहमति चेकबॉक्स भरें। <b>5 फ़ील्ड, 10 सेकंड।</b><br>• सप्लाई कीमत, उत्पाद की असली फ़ोटो और सेटलमेंट खाता आवेदन के बाद ईमेल से लिए जाते हैं।<br>• हम 2–3 दिन में समीक्षा करते हैं और चयनित पार्टनर से ईमेल या फ़ोन पर संपर्क करते हैं।",
    "pAct3": "5-फ़ील्ड लिस्टिंग फ़ॉर्म खोलें →",
    "badge": "Shorts Evolve स्टूडियो",
    "dBadge": "Evolve Gate सहायता"
  },
  "de": {
    "fab": "Live-Chat",
    "title": "Schnelle Hilfe",
    "greet": "Hallo, hier ist das Shorts-Evolve-Produktionsteam.<br>Wählen Sie eine Frage – Sie erhalten sofort eine Antwort.",
    "foot": "Hilfe-Bot · Live-1:1-Chat mit dem Team",
    "other": "Andere Frage wählen",
    "close": "Hilfe schließen",
    "lForm": "Beratungs- und Angebotsformular öffnen →",
    "lFormDeals": "Formular für kostenlose Vorschau öffnen →",
    "lPrice": "Preise & FAQ ansehen →",
    "lGuide": "Leitfaden zu Standards & Preisen ansehen →",
    "lFaq": "FAQ ansehen →",
    "q1": "Preise & Pakete",
    "a1": "<b>Modulare Pakete — wählen Sie nur die gewünschten Stufen</b><br>• <b>A · Video</b> — A-1 800.000 KRW (2 Hauptschnitte + ein 17s-Schnitt) / A-2 1.600.000 KRW / A-3 2.400.000 KRW<br>• <b>B · 5-Kanal-Rollout</b> — 100.000 KRW pro Kanal (alle 5: 500.000 KRW)<br>• <b>C · 15-Sprachen-GEO-Showroom</b> — ab 300.000 KRW · volle C-Option 1.500.000 KRW<br>• <b>D · Globale Marktplätze</b> — 100.000 KRW pro Marktplatz (5 Marktplätze: 500.000 KRW)<br>• <b>A+B+C+D Komplettpaket 4.900.000 KRW ($3.520)</b> · zzgl. MwSt. · Einrichtung & Übergabe (keine Monatsgebühr)<br>• Die volle C-Option enthält ein 63-Sekunden-Master-Showreel als Geschenk sowie C-7 eigenes Logo + 5s-3D-Bewegungslogo.",
    "q2": "Individuelle Beratung & Angebot",
    "a2": "• Nennen Sie Name, Telefon, E-Mail und Ihr Wunschkonzept — wir senden Ihnen ein <b>individuelles Angebot und den Produktionsplan</b>.<br>• Shorts Evolve verkauft modulare Pakete A·B·C·D — wählen Sie nur die Schritte, die Sie brauchen (Video A-1 ab 800,000 KRW).<br>• Preise und Standards finden Sie im Produktionsstandard- und Preis-Leitfaden.<br>• Aus Logo und 2–3 Fotos, ohne Dreh, 15-Sprachen-Untertitel inklusive.",
    "q3": "Korrektur- & Lieferbedingungen",
    "a3": "• <b>Korrekturen</b> — innerhalb des vereinbarten Umfangs (Untertitel, Schnitte, Tempo, Farbe): <b>2 kostenlose Korrekturen</b>; ab der 3. Runde fällt eine Gebühr an. Vollständige Konzeptänderungen, Neudrehs und Drehs vor Ort werden separat angeboten.<br>• <b>Lieferung</b> — fertige Videos werden nach Prüfung und Freigabe geliefert. Nach vollständiger Zahlung gehen die kommerziellen Nutzungsrechte innerhalb der vereinbarten Kanäle, Zwecke und Laufzeit auf Sie über.<br>• <b>Format</b> — 17s-Service-Schnitt · Hauptschnitte 22–25s · 15-Sprachen-Untertitel inklusive. Der Zeitplan wird im Beratungsgespräch bestätigt.",
    "q4": "Live-1:1-Chat mit unserem Team",
    "aLive": "Wir verbinden Sie mit dem Live-1:1-Chat unseres Teams. Einen Moment bitte.<br>Ist gerade niemand da, hinterlassen Sie bitte auch Ihre E-Mail-Adresse – wir antworten, sobald wir nachsehen.",
    "dGreet": "Hallo, hier ist das Shorts-Evolve-Produktionsteam.<br>Sofortige Antworten zu Kostenlose Vorschau, dann bezahlen · Preisen und Produktionsstandards.",
    "dq1": "Was Angebot 1 zu 99,000 KRW enthält (3 Teile)",
    "da1": "<b>Angebot 1 · Kostenlose Vorschau, dann bezahlen · 99,000 KRW — diese 3 Teile kommen zusammen</b> (zzgl. MwSt. · international US$75)<br>• <b>① Digitale Visitenkarte in 15 Sprachen</b> — .vcf-Kontakt speichern · QR-Code<br>• <b>② Link-Hub</b> — integrierter 5-Kanal-Link-Hub (inkl. Einzelprodukt Haupt-Cube 100,000 KRW)<br>• <b>③ Eigenes Logo (3 Farben) + 5s-3D-Motion-Logo</b> — für Early Birds Nr. 1–30 kostenlos<br>• 0 $/Monat · kommerzielle Nutzungsrechte im vereinbarten Umfang · erste 30 · Kostenlose Vorschau, dann bezahlen",
    "dq2": "Erst kostenlose Vorschau ansehen · Vorauszahlung & Ablauf",
    "da2": "• <b>Jetzt Kostenlose Vorschau</b> — wir nehmen nur Anträge für den kostenlose Vorschau an; das Testen allein kostet nichts.<br>• In Antragsreihenfolge: echter Testlink (7 Tage), Produktions- und Zahlungsinfos per E-Mail → wenn es Ihnen gefällt, zahlen Sie → nach Zahlungsbestätigung 100 % Handarbeit und Prüfung → Lieferung per E-Mail<br>• <b>Nr. 1–30 Early Bird</b>: eigenes Logo (3 Farben) + 5s-3D-Motion-Logo gratis<br>• Vollerstattung vor Lieferung · Rechnung über Registernr. 601-03-37655",
    "dq3": "Upgrade 20.000 → 79.000 KRW · Angebot-2 KI-Web-Showroom (150.000 KRW)",
    "da3": "• <b>Upgrade</b> — wer mit dem Self-/Einstiegs-Kit (20.000 KRW, zzgl. MwSt. · 15-sprachige Visitenkarte + 5-Link-Hub 1+1) startet und auf Angebot 1 (99.000 KRW) wechselt, zahlt nach Abzug der 20.000 KRW nur die Differenz von <b>79.000 KRW</b>.<br>• <b>Produkt 02 — KI-Web-Showroom in 15 Sprachen (150.000 KRW · US$110)</b> — Self-Kit, das den Showroom (Start, Produkte, FAQ, AGB) in 15 Sprachen einrichtet. Kostenlose Vorschau: Kostenlose Vorschau, dann bezahlen.",
    "dq4": "Live-1:1-Chat mit unserem Team",
    "daLive": "Wir verbinden Sie mit dem Live-1:1-Chat unseres Teams. Einen Moment bitte.<br>Ist gerade niemand da, hinterlassen Sie bitte auch Ihre E-Mail-Adresse – wir antworten, sobald wir nachsehen.",
    "pFab": "Partner-Hilfe",
    "pTitle": "Hilfe zum Partner-Listing",
    "pClose": "Partner-Hilfe schließen",
    "pGreet": "Hallo, hier ist das Shorts-Evolve-Partnerteam.<br>Sofortige Antworten zu Listing-Bedingungen, Vorteilen und Bewerbung.",
    "pq1": "Listing-Bedingungen (kein Vorab-Lager · Direktversand)",
    "pa1": "• <b>Keine Kaution, keine Monatsgebühr, keine Listing-Gebühr</b> — und keine Kommissionsgebühr. Verkauft es sich nicht, zahlen Sie nichts.<br>• Bestellungen und Zahlungen laufen über den <b>15-Sprachen-Evolve-Gate-Showroom</b>. Der Auslandsversand erfolgt direkt durch den Partner des jeweiligen Landes <b>(Direktlieferung)</b>. Inlandsware geht über lokale Logistik (Basisversand 3.000 KRW zahlt der Kunde).<br>• Der Lieferpreis wird per Direktvertrag mit dem Hersteller festgelegt; Abrechnung zweimal im Monat (25. · 10. des Folgemonats) nach bestätigten Käufen.<br>• Lieferpreis, Abrechnung, Versand, Rückgaben und Vertragsbedingungen werden nach Bewerbung per E-Mail vereinbart.",
    "pAct1": "Listing-Bedingungen ansehen →",
    "pq2": "15-Sprachen-Showroom · Video-Vorteile",
    "pa2": "• Ihre 3–5 Produkte werden als ein Paket im <b>15-Sprachen-GEO-Showroom</b> präsentiert und im <b>24-Stunden-One-Table-Rotation</b> vorgestellt.<br>• <b>Partner mit bestätigtem Listing-Vertrag</b> erhalten ein dediziertes Sales-Video + 5-Kanal-Distribution und die kostenlose <b>Google-Shopping-Listung (Produkt-Feed)</b>.<br>• Der Showroom wird <b>innerhalb von 5 Tagen inklusive Betriebsanleitung übergeben</b>. (Website 300.000 KRW · 2 Videos + 17s-Muster 800.000 KRW)",
    "pAct2": "Showroom-Beispiel ansehen →",
    "pq3": "5-Felder-Schnellformular",
    "pa3": "• <b>Handelsregisternummer / Tax ID verifizieren</b>, dann 4 Felder — Firmenname, Telefon, E-Mail, Hauptprodukt (oder Website) — plus eine Zustimmungs-Checkbox. <b>5 Felder, 10 Sekunden.</b><br>• Lieferpreis, Originalproduktfotos und Abrechnungskonto werden nach Absenden per E-Mail ausgetauscht.<br>• Wir prüfen innerhalb von 2–3 Tagen und kontaktieren ausgewählte Partner per E-Mail oder Telefon.",
    "pAct3": "5-Felder-Listing-Formular öffnen →",
    "badge": "Shorts Evolve Studio",
    "dBadge": "Evolve Gate · Hilfe"
  },
  "ar": {
    "fab": "دردشة مباشرة",
    "title": "مساعدة سريعة",
    "greet": "مرحبًا، هذا فريق إنتاج Shorts Evolve.<br>اختر سؤالًا وسنجيبك فورًا.",
    "foot": "مساعد آلي · دردشة مباشرة 1:1 مع الفريق",
    "other": "اختر سؤالًا آخر",
    "close": "إغلاق المساعدة",
    "lForm": "فتح نموذج الاستشارة وعرض السعر →",
    "lFormDeals": "فتح نموذج معاينة مجانية →",
    "lPrice": "عرض الأسعار والأسئلة الشائعة →",
    "lGuide": "عرض دليل المعايير والأسعار →",
    "lFaq": "عرض الأسئلة الشائعة →",
    "q1": "الأسعار والباقات",
    "a1": "<b>باقات مرنة — اختر المراحل التي تحتاجها فقط</b><br>• <b>A · الفيديو</b> — A-1 800,000 KRW (مقطعان رئيسيان + مقطع 17 ثانية) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>• <b>B · النشر على 5 قنوات</b> — 100,000 KRW لكل قناة (الخمس 500,000 KRW)<br>• <b>C · معرض GEO بـ15 لغة</b> — من 300,000 KRW · خيار C الكامل 1,500,000 KRW<br>• <b>D · المتاجر العالمية</b> — 100,000 KRW لكل متجر (5 متاجر 500,000 KRW)<br>• <b>الباقة الكاملة A+B+C+D 4,900,000 KRW ($3,590)</b> · الضريبة غير مشمولة · التجهيز ثم التسليم (بدون رسوم شهرية)<br>• يشمل خيار C الكامل هدية شوريل رئيسي 63 ثانية، مع شعار C-7 المخصص + شعار ثلاثي الأبعاد متحرك 5 ثوانٍ.",
    "q2": "استشارة وعرض سعر مخصص",
    "a2": "• اترك الاسم والهاتف والبريد والفكرة المطلوبة — نرسل لك <b>عرض سعر مخصص وجدول الإنتاج</b>.<br>• تقدم Shorts Evolve باقات معيارية A·B·C·D — اختر المراحل التي تحتاجها فقط (فيديو A-1 من 800,000 KRW).<br>• اطلع على الأسعار والمعايير في دليل معايير الإنتاج والأسعار.<br>• تُصنع من الشعار و2–3 صور دون تصوير، مع ترجمة بـ15 لغة أساسًا.",
    "q3": "سياسة التعديل والتسليم",
    "a3": "• <b>التعديلات</b> — ضمن النطاق المتفق عليه (الترجمة، اللقطات، الإيقاع، اللون): <b>تعديلان مجانيان</b>؛ ومن الثالث توجد رسوم لكل جولة. تغيير الفكرة بالكامل وإعادة التصوير والتصوير الميداني تُسعَّر منفصلة.<br>• <b>التسليم</b> — تُسلَّم النسخ النهائية بعد المراجعة والموافقة. وبعد السداد الكامل تنتقل حقوق الاستخدام التجاري إليك ضمن القنوات والغرض والمدة المتفق عليها.<br>• <b>المواصفات</b> — مقطع خدمة 17 ثانية · المقاطع الرئيسية 22–25 ثانية · ترجمة 15 لغة مشمولة. يُثبَّت الجدول الزمني في الاستشارة.",
    "q4": "دردشة مباشرة 1:1 مع الفريق",
    "aLive": "نوصلك الآن بالدردشة المباشرة 1:1 مع فريقنا. لحظة من فضلك.<br>إن لم يكن أحد متاحًا الآن فاترك بريدك الإلكتروني وسنرد فور اطّلاعنا.",
    "dGreet": "مرحبًا، هذا فريق إنتاج Shorts Evolve.<br>إجابات فورية عن الدفع المسبق $0 · معاينة مجانية ثم تدفع · الأسعار ومعايير الإنتاج.",
    "dq1": "ماذا يشمل عرض 99,000 KRW رقم 1 (3 عناصر)",
    "da1": "<b>عرض 1 · جرّب 7 أيام ثم ادفع · 99,000 KRW — هذه الثلاثة معًا</b> (الضريبة غير مشمولة · خارجيًا US$75)<br>• <b>① بطاقة عمل رقمية بـ15 لغة</b> — حفظ جهة الاتصال .vcf · رمز QR<br>• <b>② مركز الروابط</b> — مركز 5 قنوات متكامل (يشمل منتج المكعب الرئيسي المنفرد بـ100,000 KRW)<br>• <b>③ شعار مخصص (3 ألوان) + شعار ثلاثي الأبعاد متحرك 5 ثوانٍ</b> — مجانًا للحجز المبكر 1–30<br>• $0 شهريًا · حقوق استخدام تجاري ضمن نطاق العقد · أول 30 · معاينة مجانية ثم تدفع",
    "dq2": "شاهد المعاينة المجانية · الدفع المسبق والخطوات",
    "da2": "• <b>الآن معاينة مجانية</b> — نستقبل طلبات معاينة مجانية فقط؛ التجربة وحدها لا تفرض أي مبلغ.<br>• حسب ترتيب الطلب: نرسل بالبريد الرابط الحقيقي للتجربة (7 أيام) وتفاصيل التنفيذ والدفع → إن أعجبك تدفع → بعد تأكيد الدفع، تنفيذ يدوي 100% وفحص → تسليم بالبريد<br>• <b>الحجز المبكر 1–30</b>: شعار مخصص (3 ألوان) + شعار 3D متحرك 5 ثوانٍ مجانًا<br>• استرداد كامل قبل التسليم · فاتورة ضريبية برقم السجل 601-03-37655",
    "dq3": "ترقية 20,000 → 79,000 KRW · صالة عرض ويب بالذكاء الاصطناعي للعرض 2 (150,000 KRW)",
    "da3": "• <b>الترقية</b> — من يبدأ بالحزمة الذاتية/التمهيدية (20,000 KRW، دون الضريبة · بطاقة رقمية بـ15 لغة + مركز روابط 1+1) ثم ينتقل إلى العرض 1 (99,000 KRW) يدفع فقط فرق <b>79,000 KRW</b> بعد خصم الـ20,000 KRW المدفوعة.<br>• <b>المنتج 02 — صالة عرض ويب بالذكاء الاصطناعي بـ15 لغة (150,000 KRW · US$110)</b> — حزمة ذاتية لتهيئة جسم صالة العرض (الرئيسية·المنتجات·الأسئلة·الشروط) بـ15 لغة. معاينة مجانية: جرّبها 7 أيام أولًا ثم ادفع.",
    "dq4": "دردشة مباشرة 1:1 مع الفريق",
    "daLive": "نوصلك الآن بالدردشة المباشرة 1:1 مع فريقنا. لحظة من فضلك.<br>إن لم يكن أحد متاحًا الآن فاترك بريدك الإلكتروني وسنرد فور اطّلاعنا.",
    "pFab": "استفسار الشركاء",
    "pTitle": "دليل إدراج الشركاء",
    "pClose": "إغلاق دليل الشركاء",
    "pGreet": "مرحبًا، هذه team شركاء Shorts Evolve.<br>إجابات فورية عن شروط الإدراج والمزايا وطريقة التقديم.",
    "pq1": "شروط الإدراج (لا شراء مسبق · شحن مباشر)",
    "pa1": "• <b>لا دفعة مقدمة ولا رسوم شهرية ولا رسوم إدراج</b>، ولا عمولة أمانة — إن لم يُبَع فلا تدفع شيئًا.<br>• تُستقبل الطلبات والمدفوعات عبر <b>معرض إيفولڤ جيت بـ15 لغة</b>، والشحن الخارجي يقوم به شريك كل دولة <b>مباشرةً (شحن مباشر)</b>. المنتجات المحلية تُشحن بالخدمات المحلية (الشحن الأساسي 3,000 KRW على العميل).<br>• يُحدَّد سعر التوريد بعقد مباشر مع المصنع، والتسوية <b>مرتان شهريًا</b> (25 · 10 من الشهر التالي) بحسب المشتريات المؤكدة.<br>• سعر التوريد والتسوية والشحن والإرجاع وشروط العقد تُتفق عبر البريد بعد التقديم.",
    "pAct1": "عرض شروط الإدراج →",
    "pq2": "معرض 15 لغة · مزايا الفيديو",
    "pa2": "• تُعرض منتجاتك (3–5) كباقة واحدة في <b>معرض GEO بـ15 لغة</b> بدوران <b>طاولة واحدة على مدار 24 ساعة</b>.<br>• <b>الشركاء أصحاب عقد إدراج مؤكد</b> يحصلون على فيديو مبيعات مخصص + نشر على 5 قنوات، بالإضافة إلى <b>إدراج مجاني في Google Shopping (feed المنتجات)</b>.<br>• يُسلَّم المعرض <b>خلال 5 أيام مع طريقة التشغيل</b>. (موقع 300,000 KRW · فيديوهان + عينة 17 ثانية 800,000 KRW)",
    "pAct2": "عرض نموذج المعرض →",
    "pq3": "نموذج إدراج سريع من 5 خانات",
    "pa3": "• بعد <b>توثيق رقم السجل التجاري / Tax ID</b> املأ 4 خانات — اسم الشركة، الهاتف، البريد، المنتج الرئيسي (أو الموقع) — مع مربع موافقة واحد. <b>5 خانات، 10 ثوانٍ.</b><br>• سعر التوريد وصور المنتجات الأصلية وحساب التسوية تُتبادل بالبريد بعد الإرسال.<br>• نراجع خلال 2–3 أيام ونتواصل مع الشركاء المختارين بالبريد أو الهاتف.",
    "pAct3": "فتح نموذج الإدراج بـ5 خانات →",
    "badge": "استوديو Shorts Evolve",
    "dBadge": "مساعدة Evolve Gate"
  },
  "pt": {
    "fab": "Chat ao vivo",
    "title": "Ajuda rápida",
    "greet": "Olá, aqui é a equipe de produção da Shorts Evolve.<br>Escolha uma pergunta e respondemos na hora.",
    "foot": "Bot de ajuda · Chat ao vivo 1:1 com a equipe",
    "other": "Escolher outra pergunta",
    "close": "Fechar ajuda",
    "lForm": "Abrir formulário de consulta e orçamento →",
    "lFormDeals": "Abrir formulário de prévia grátis →",
    "lPrice": "Ver preços e perguntas frequentes →",
    "lGuide": "Ver guia de padrões e preços →",
    "lFaq": "Ver perguntas frequentes →",
    "q1": "Preços e pacotes",
    "a1": "<b>Pacotes modulares — escolha só as etapas que precisa</b><br>• <b>A · Vídeo</b> — A-1 800.000 KRW (2 cortes principais + 1 corte de 17s) / A-2 1.600.000 KRW / A-3 2.400.000 KRW<br>• <b>B · Distribuição em 5 canais</b> — 100.000 KRW por canal (os 5: 500.000 KRW)<br>• <b>C · Showroom GEO em 15 idiomas</b> — a partir de 300.000 KRW · opção C completa 1.500.000 KRW<br>• <b>D · Marketplaces globais</b> — 100.000 KRW por marketplace (5: 500.000 KRW)<br>• <b>Pacote completo A+B+C+D 4.900.000 KRW (US$3.520)</b> · impostos à parte · configuração e entrega (sem mensalidade)<br>• A opção C completa inclui de brinde um showreel master de 63 segundos, além de C-7 logotipo exclusivo + logotipo animado 3D de 5 s.",
    "q2": "Consulta e orçamento sob medida",
    "a2": "• Deixe seu nome, telefone, e-mail e o conceito desejado — enviamos um <b>orçamento sob medida e o cronograma de produção</b>.<br>• A Shorts Evolve vende pacotes modulares A·B·C·D — escolha só as etapas que precisa (vídeo A-1 a partir de 800.000 KRW).<br>• Veja preços e padrões no guia de padrão de produção e preços.<br>• Produzido com logo e 2–3 fotos, sem gravação, com legendas em 15 idiomas incluídas.",
    "q3": "Política de revisões e entrega",
    "a3": "• <b>Revisões</b> — dentro do escopo acordado (legendas, cortes, ritmo, cor): <b>2 revisões grátis</b>; a partir da 3.ª, há uma taxa por rodada. Mudança total de conceito, regravações e gravações em loco são orçadas à parte.<br>• <b>Entrega</b> — os vídeos finais são entregues após revisão e aprovação. Com o pagamento integral, os direitos de uso comercial são seus nos canais, fins e prazo acordados.<br>• <b>Formato</b> — corte de serviço de 17s · cortes principais de 22–25s · legendas em 15 idiomas incluídas. O cronograma é confirmado na consulta.",
    "q4": "Chat ao vivo 1:1 com a equipe",
    "aLive": "Conectando você ao chat ao vivo 1:1 com a equipe. Só um instante.<br>Se não houver ninguém disponível agora, deixe seu e-mail e responderemos assim que verificarmos.",
    "dGreet": "Olá, aqui é a equipe de produção da Shorts Evolve.<br>Respostas na hora sobre Prévia grátis · experimente 7 dias primeiro e depois pague · preços e padrões de produção.",
    "dq1": "O que a Oferta 1 de 99.000 KRW inclui (3 itens)",
    "da1": "<b>Oferta 1 · Prévia grátis e depois paga · 99.000 KRW — estes 3 itens vêm juntos</b> (impostos à parte · US$75 internacional)<br>• <b>① Cartão digital em 15 idiomas</b> — salvar contato .vcf · QR code<br>• <b>② Link hub</b> — hub de 5 canais integrado (inclui o produto avulso do cubo principal de 100.000 KRW)<br>• <b>③ Logo exclusivo (3 cores) + logo 3D animado de 5 s</b> — grátis para os n.º 1–30 early bird<br>• Mensalidade $0 · direitos de uso comercial dentro do escopo contratado · primeiros 30 · experimente 7 dias primeiro e depois pague",
    "dq2": "Experimente 7 dias primeiro · pagamento adiantado e etapas",
    "da2": "• <b>Agora Prévia grátis</b> — só recebemos pedidos de prévia grátis primeiro; testar não cobra nada.<br>• Na ordem dos pedidos: enviamos por e-mail o link real de teste (7 dias) e as instruções de produção e pagamento → se gostar, paga → após confirmar o pagamento, produção 100% manual e revisada → entrega por e-mail<br>• <b>N.º 1–30 early bird</b>: logo exclusivo (3 cores) + logo 3D de 5 s grátis<br>• Reembolso total antes da entrega · nota fiscal disponível (CNPJ 601-03-37655)",
    "dq3": "Upgrade 20.000 → 79.000 KRW · showroom web IA Oferta 2 (150.000 KRW)",
    "da3": "• <b>Upgrade</b> — quem começa com o Kit Self/Entrada (20.000 KRW, impostos à parte · cartão digital em 15 idiomas + link hub 1+1) e passa para a Oferta 1 (99.000 KRW) paga só a diferença de <b>79.000 KRW</b> após descontar os 20.000 KRW já pagos.<br>• <b>Produto 02 — Showroom web de IA em 15 idiomas (150.000 KRW · US$110)</b> — kit self que configura o corpo do showroom (início, produtos, FAQ, termos) em 15 idiomas. Prévia grátis: experimente 7 dias primeiro e depois pague.",
    "dq4": "Chat ao vivo 1:1 com a equipe",
    "daLive": "Conectando você ao chat ao vivo 1:1 com a equipe. Só um instante.<br>Se não houver ninguém disponível agora, deixe seu e-mail e responderemos assim que verificarmos.",
    "pFab": "Ajuda a parceiros",
    "pTitle": "Ajuda de cadastro de parceiros",
    "pClose": "Fechar ajuda a parceiros",
    "pGreet": "Olá, aqui é a equipe de parceiros da Shorts Evolve.<br>Respostas na hora sobre condições, benefícios e como se cadastrar.",
    "pq1": "Condições de cadastro (sem estoque inicial · envio direto)",
    "pa1": "• <b>Sem depósito, sem mensalidade, sem taxa de cadastro</b> — e sem comissão de consignação. Se não vender, você não paga nada.<br>• Pedidos e pagamentos são feitos no <b>showroom Evolve Gate em 15 idiomas</b>. O envio internacional é feito diretamente pelo parceiro de cada país <b>(entrega direta)</b>. Produtos nacionais saem pela logística local (frete básico de 3.000 KRW pago pelo cliente).<br>• O preço de fornecimento é definido por contrato direto com o fabricante; liquidação duas vezes ao mês (dia 25 · dia 10 do mês seguinte) conforme compras confirmadas.<br>• Preço, liquidação, frete, devoluções e condições são combinados por e-mail após o cadastro.",
    "pAct1": "Ver condições de cadastro →",
    "pq2": "Showroom 15 idiomas · benefícios em vídeo",
    "pa2": "• Seus 3–5 produtos são apresentados como um pacote no <b>showroom GEO em 15 idiomas</b>, em rotação na mesa única por 24 horas.<br>• <b>Parceiros com contrato de listagem confirmado</b> recebem vídeo de vendas dedicado + distribuição em 5 canais e inclusão grátis no Google Shopping (feed de produtos).<br>• A configuração do showroom é entregue com o modo de operação em 5 dias. (Site 300.000 KRW · 2 vídeos + amostra 17s 800.000 KRW)",
    "pAct2": "Ver exemplo de showroom →",
    "pq3": "Formulário rápido de 5 campos",
    "pa3": "• Verifique seu número de registro comercial / Tax ID e preencha 4 campos — nome da empresa, telefone, e-mail, produto principal (ou site) — mais uma caixa de consentimento. <b>5 campos, 10 segundos.</b><br>• Preço de fornecimento, fotos originais e conta de liquidação são combinados por e-mail após o envio.<br>• Revisamos em 2–3 dias e contatamos os parceiros selecionados por e-mail ou telefone.",
    "pAct3": "Abrir formulário de 5 campos →",
    "badge": "Shorts Evolve Studio",
    "dBadge": "Evolve Gate · Ajuda"
  },
  "it": {
    "fab": "Chat dal vivo",
    "title": "Guida rapida",
    "greet": "Ciao, siamo il team di produzione di Shorts Evolve.<br>Scegli una domanda e ti rispondiamo subito.",
    "foot": "Bot di assistenza · Chat dal vivo 1:1 con il team",
    "other": "Scegli un’altra domanda",
    "close": "Chiudi guida",
    "lForm": "Apri il modulo di consulenza e preventivo →",
    "lFormDeals": "Apri il modulo di anteprima gratuita →",
    "lPrice": "Vedi prezzi e FAQ →",
    "lGuide": "Vedi la guida a standard e prezzi →",
    "lFaq": "Vedi le FAQ →",
    "q1": "Prezzi e pacchetti",
    "a1": "<b>Pacchetti modulari — scegli solo le fasi che ti servono</b><br>• <b>A · Video</b> — A-1 800.000 KRW (2 tagli principali + 1 taglio da 17s) / A-2 1.600.000 KRW / A-3 2.400.000 KRW<br>• <b>B · Diffusione su 5 canali</b> — 100.000 KRW per canale (tutti e 5: 500.000 KRW)<br>• <b>C · Showroom GEO in 15 lingue</b> — da 300.000 KRW · opzione C completa 1.500.000 KRW<br>• <b>D · Marketplace globali</b> — 100.000 KRW per marketplace (5: 500.000 KRW)<br>• <b>Pacchetto completo A+B+C+D 4.900.000 KRW ($3.520)</b> · IVA esclusa · setup e consegna (nessun canone mensile)<br>• L’opzione C completa include in omaggio uno showreel master di 63 secondi, più C-7 logo dedicato + logo 3D animato di 5 s.",
    "q2": "Consulenza e preventivo su misura",
    "a2": "• Lascia nome, telefono, email e il concept che desideri: ti inviamo un <b>preventivo su misura e il calendario di produzione</b>.<br>• Shorts Evolve vende pacchetti modulari A·B·C·D — scegli solo le fasi che ti servono (video A-1 da 800.000 KRW).<br>• Prezzi e standard sono nella guida standard di produzione e prezzi.<br>• Realizzato da logo e 2–3 foto, senza riprese, con sottotitoli in 15 lingue inclusi.",
    "q3": "Politica di revisioni e consegna",
    "a3": "• <b>Revisioni</b> — nell’ambito concordato (sottotitoli, tagli, ritmo, colore): <b>2 revisioni gratuite</b>; dalla 3ª si applica un costo per giro. Cambi totali di concept, nuove riprese e riprese in loco sono quotati a parte.<br>• <b>Consegna</b> — i video finali vengono consegnati dopo verifica e approvazione. Con il pagamento integrale i diritti d’uso commerciale sono tuoi nei canali, finalità e durata concordati.<br>• <b>Formato</b> — taglio servizio 17s · tagli principali 22–25s · sottotitoli in 15 lingue inclusi. Il calendario si conferma in consulenza.",
    "q4": "Chat dal vivo 1:1 con il team",
    "aLive": "Ti stiamo collegando alla chat dal vivo 1:1 con il team. Un attimo.<br>Se ora non c’è nessuno disponibile, lascia la tua email e ti risponderemo appena controlliamo.",
    "dGreet": "Ciao, siamo il team di produzione di Shorts Evolve.<br>Risposte immediate su Anteprima gratuita · anteprima gratuita prima, poi paghi · prezzi e standard di produzione.",
    "dq1": "Cosa include l’Offerta 1 da 99.000 KRW (3 elementi)",
    "da1": "<b>Offerta 1 · anteprima gratuita e poi paga · 99.000 KRW — questi 3 elementi insieme</b> (IVA esclusa · internazionale US$75)<br>• <b>① Biglietto digitale in 15 lingue</b> — salva contatto .vcf · codice QR<br>• <b>② Link hub</b> — hub integrato di 5 canali (include il prodotto singolo del cubo principale da 100.000 KRW)<br>• <b>③ Logo dedicato (3 colori) + logo 3D animato di 5 s</b> — gratis per gli early bird n. 1–30<br>• Canone $0 · diritti d’uso commerciale nell’ambito concordato · primi 30 · prova prima 7 giorni, poi paga",
    "dq2": "Prova prima 7 giorni · pagamento anticipato e passi",
    "da2": "• <b>Ora Anteprima gratuita</b> — accettiamo solo richieste per provare 7 giorni prima; provare non addebita nulla.<br>• In ordine di richiesta: inviamo via email il link reale di prova (7 giorni), istruzioni di produzione e pagamento → se ti piace, paghi → dopo la conferma del pagamento, produzione 100% manuale e verificata → consegna via email<br>• <b>N. 1–30 early bird</b>: logo dedicato (3 colori) + logo 3D di 5 s gratis<br>• Rimborso totale prima della consegna · fattura fiscale disponibile (n. azienda 601-03-37655)",
    "dq3": "Upgrade 20.000 → 79.000 KRW · showroom web IA Offerta 2 (150.000 KRW)",
    "da3": "• <b>Upgrade</b> — chi parte dal Kit Self/Ingresso (20.000 KRW, IVA esclusa · biglietto digitale in 15 lingue + link hub 1+1) e passa all’Offerta 1 (99.000 KRW) paga solo la differenza di <b>79.000 KRW</b> dopo lo sconto dei 20.000 KRW già versati.<br>• <b>Prodotto 02 — Showroom web IA in 15 lingue (150.000 KRW · US$110)</b> — kit self che imposta il corpo dello showroom (home, prodotti, FAQ, termini) in 15 lingue. Anteprima gratuita: prova prima 7 giorni, poi paghi.",
    "dq4": "Chat dal vivo 1:1 con il team",
    "daLive": "Ti stiamo collegando alla chat dal vivo 1:1 con il team. Un attimo.<br>Se ora non c’è nessuno disponibile, lascia la tua email e ti risponderemo appena controlliamo.",
    "pFab": "Assistenza partner",
    "pTitle": "Assistenza inserimento partner",
    "pClose": "Chiudi assistenza partner",
    "pGreet": "Ciao, siamo il team partner di Shorts Evolve.<br>Risposte immediate su condizioni, vantaggi e come candidarsi.",
    "pq1": "Condizioni di inserimento (nessuno stock iniziale · spedizione diretta)",
    "pa1": "• <b>Nessun deposito, nessun canone mensile, nessuna quota di inserimento</b> — e nessuna provvigione in conto vendita. Se non vende, non paghi nulla.<br>• Ordini e pagamenti sono gestiti sullo <b>showroom Evolve Gate in 15 lingue</b>. La spedizione estera è curata direttamente dal partner di ogni paese <b>(consegna diretta)</b>. I prodotti nazionali partono con logistica locale (spedizione base 3.000 KRW a carico del cliente).<br>• Il prezzo di fornitura è fissato con contratto diretto col produttore; liquidazione due volte al mese (giorno 25 · giorno 10 del mese successivo) sugli acquisti confermati.<br>• Prezzo di fornitura, liquidazione, spedizioni, resi e condizioni contrattuali si concordano via email dopo la candidatura.",
    "pAct1": "Vedi le condizioni di inserimento →",
    "pq2": "Showroom 15 lingue · vantaggi video",
    "pa2": "• I tuoi 3–5 prodotti sono presentati in un unico pacchetto sullo <b>showroom GEO in 15 lingue</b>, in rotazione sul tavolo unico 24 ore su 24.<br>• <b>I partner con contratto di listing confermato</b> ricevono un video di vendita dedicato + diffusione su 5 canali e l’inserimento gratuito su Google Shopping (feed prodotti).<br>• Lo showroom viene consegnato con il metodo di gestione entro 5 giorni. (Sito 300.000 KRW · 2 video + campione 17s 800.000 KRW)",
    "pAct2": "Vedi esempio di showroom →",
    "pq3": "Modulo rapido in 5 campi",
    "pa3": "• Verifica il numero di registrazione commerciale / Tax ID, poi compila 4 campi — ragione sociale, telefono, email, prodotto principale (o sito) — più una casella di consenso. <b>5 campi, 10 secondi.</b><br>• Prezzo di fornitura, foto originali e conto di liquidazione si scambiano via email dopo l’invio.<br>• Valutiamo entro 2–3 giorni e contattiamo i partner selezionati via email o telefono.",
    "pAct3": "Apri il modulo in 5 campi →",
    "badge": "Shorts Evolve Studio",
    "dBadge": "Evolve Gate · Guida"
  },
  "th": {
    "fab": "แชทสด",
    "title": "ช่วยเหลือด่วน",
    "greet": "สวัสดี นี่คือทีมผลิต Shorts Evolve<br>เลือกคำถามด้านล่างได้เลย เรามีคำตอบให้ทันที",
    "foot": "บอทช่วยเหลือ · แชทสด 1:1 กับทีมงาน",
    "other": "เลือกคำถามอื่น",
    "close": "ปิดช่วยเหลือ",
    "lForm": "เปิดแบบฟอร์มปรึกษา·ขอใบเสนอราคา →",
    "lFormDeals": "เปิดแบบฟอร์มดูตัวอย่างฟรี →",
    "lPrice": "ดูราคาและคำถามที่พบบ่อย →",
    "lGuide": "ดูมาตรฐานการผลิตและราคา →",
    "lFaq": "ดูคำถามที่พบบ่อย →",
    "q1": "ราคาและแพ็กเกจ",
    "a1": "<b>แพ็กเกจแบบโมดูล — เลือกเฉพาะขั้นตอนที่ต้องการ</b><br>• <b>A · วิดีโอ</b> — A-1 800,000 KRW (คลิปหลัก 2 + คลิป 17 วิ) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>• <b>B · เผยแพร่ 5 ช่องทาง</b> — ช่องละ 100,000 KRW (ครบ 5 ช่อง 500,000 KRW)<br>• <b>C · โชว์รูม GEO 15 ภาษา</b> — เริ่ม 300,000 KRW · ตัวเลือก C ครบชุด 1,500,000 KRW<br>• <b>D · มาร์เก็ตเพลสทั่วโลก</b> — แห่งละ 100,000 KRW (5 แห่ง 500,000 KRW)<br>• <b>แพ็กเกจครบ A+B+C+D 4,900,000 KRW ($3,590)</b> · ไม่รวมภาษี · ติดตั้งและส่งมอบ (ไม่มีค่าธรรมเนียมรายเดือน)<br>• ตัวเลือก C ครบชุดแถมโชว์รีลหลัก 63 วินาที และรวม C-7 โลโก้เฉพาะ + โลโก้ 3D เคลื่อนไหว 5 วินาที",
    "q2": "ปรึกษา·ใบเสนอราคาเฉพาะแบรนด์",
    "a2": "• ฝากชื่อ เบอร์โทร อีเมล และคอนเซปต์ที่ต้องการ แล้วเราจะส่ง<b>ใบเสนอราคาและกำหนดการผลิตเฉพาะแบรนด์</b>ให้<br>• Shorts Evolve ขายแพ็กเกจโมดูล A·B·C·D — เลือกเฉพาะขั้นที่ต้องการ (วิดีโอ A-1 เริ่ม 800,000 KRW)<br>• ดูราคาและมาตรฐานได้ที่คู่มือมาตรฐานการผลิต·ราคา<br>• ใช้โลโก้และรูป 2–3 รูป ทำโดยไม่ต้องถ่าย และมีคำบรรยาย 15 ภาษาให้เป็นค่าเริ่มต้น",
    "q3": "เกณฑ์การแก้ไขและส่งมอบ",
    "a3": "• <b>การแก้ไข</b> — ในขอบเขตที่ตกลง (คำบรรยาย คัต จังหวะ สี) <b>แก้ฟรี 2 ครั้ง</b> ครั้งที่ 3 เป็นต้นไปคิดตามรอบ เปลี่ยนคอนเซปต์ทั้งหมด ถ่ายใหม่ หรือถ่ายหน้างาน คิดราคาแยก<br>• <b>การส่งมอบ</b> — ส่งไฟล์จริงหลังตรวจสอบและอนุมัติ ชำระครบแล้วสิทธิ์ใช้เชิงพาณิชย์เป็นของคุณตามช่องทาง วัตถุประสงค์ และระยะเวลาที่ตกลง<br>• <b>สเปก</b> — คลิปบริการ 17 วิ · คลิปหลัก 22–25 วิ · คำบรรยาย 15 ภาษามาให้ กำหนดการยืนยันในการปรึกษา",
    "q4": "แชทสด 1:1 กับทีมงาน",
    "aLive": "กำลังเชื่อมต่อแชทสด 1:1 กับทีมงาน โปรดรอสักครู่<br>ถ้าขณะนี้ไม่มีเจ้าหน้าที่ ฝากอีเมลไว้ด้วย แล้วเราจะตอบกลับทันทีที่ตรวจสอบ",
    "dGreet": "สวัสดี นี่คือทีมผลิต Shorts Evolve<br>ตอบทันทีเรื่องดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · ราคา และมาตรฐานการผลิต",
    "dq1": "ดีล 1 ราคา 99,000 KRW มีอะไรบ้าง (3 อย่าง)",
    "da1": "<b>ดีล 1 · ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · 99,000 KRW — สามอย่างนี้มาด้วยกัน</b> (ไม่รวมภาษี · ต่างประเทศ US$75)<br>• <b>① นามบัตรดิจิทัล 15 ภาษา</b> — บันทึกผู้ติดต่อ .vcf · QR โค้ด<br>• <b>② ลิงก์ฮับ</b> — ฮับรวม 5 ช่องทาง (รวมสินค้าเดี่ยวคิวบ์หลัก 100,000 KRW)<br>• <b>③ โลโก้เฉพาะ (3 สี) + โลโก้ 3D เคลื่อนไหว 5 วินาที</b> — ฟรีสำหรับ early bird ลำดับ 1–30<br>• รายเดือน $0 · สิทธิ์การใช้งานเชิงพาณิชย์ภายในขอบเขตสัญญา · 30 คนแรก · ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย",
    "dq2": "ดูตัวอย่างฟรีก่อน · การจ่ายล่วงหน้าและขั้นตอน",
    "da2": "• <b>ตอนนี้ดูตัวอย่างฟรี</b> — รับเฉพาะคำขอดูตัวอย่างฟรี การทดลองอย่างเดียวไม่มีการคิดเงิน<br>• ตามลำดับคำขอ: อีเมลส่งลิงก์ทดลองจริง (24 ชม.) และขั้นตอนผลิต·ชำระ → พอใจแล้วค่อยจ่าย → เมื่อยืนยันยอด ผลิตและตรวจ 100% ด้วยมือ → ส่งมอบทางอีเมล<br>• <b>early bird 1–30</b>: โลโก้เฉพาะ (3 สี) + โลโก้ 3D 5 วิ ฟรี<br>• คืนเงินเต็มก่อนส่งมอบ · ออกใบกำกับภาษีได้ (เลขทะเบียน 601-03-37655)",
    "dq3": "อัปเกรด 20,000 → 79,000 KRW · โชว์รูมเว็บ AI ดีล 2 (150,000 KRW)",
    "da3": "• <b>อัปเกรด</b> — ผู้ที่เริ่มด้วยชุดเซลฟ์/เริ่มต้น (20,000 KRW ไม่รวม VAT · นามบัตรดิจิทัล 15 ภาษา + ลิงก์ฮับ 1+1) แล้วอัปไปดีล 1 (99,000 KRW) จ่ายเพิ่มเฉพาะส่วนต่าง <b>79,000 KRW</b> หลังหัก 20,000 KRW ที่จ่ายแล้ว<br>• <b>สินค้า 02 — โชว์รูมเว็บ AI 15 ภาษา (150,000 KRW · US$110)</b> — ชุดเซลฟ์ตั้งค่าตัวโชว์รูม (หน้าแรก·สินค้า·FAQ·ข้อกำหนด) เป็น 15 ภาษา ดูตัวอย่างฟรี ลองใช้ 7 วัน ก่อนแล้วค่อยจ่าย",
    "dq4": "แชทสด 1:1 กับทีมงาน",
    "daLive": "กำลังเชื่อมต่อแชทสด 1:1 กับทีมงาน โปรดรอสักครู่<br>ถ้าขณะนี้ไม่มีเจ้าหน้าที่ ฝากอีเมลไว้ด้วย แล้วเราจะตอบกลับทันทีที่ตรวจสอบ",
    "pFab": "ปรึกษาพาร์ทเนอร์",
    "pTitle": "คู่มือลงขายพาร์ทเนอร์",
    "pClose": "ปิดคู่มือพาร์ทเนอร์",
    "pGreet": "สวัสดี นี่คือทีมพาร์ทเนอร์ Shorts Evolve<br>ตอบทันทีเรื่องเงื่อนไข สิทธิประโยชน์ และวิธีสมัคร",
    "pq1": "เงื่อนไขลงขาย (ไม่ต้องซื้อสต็อก · ส่งตรง)",
    "pa1": "• <b>ไม่มีเงินมัดจำ ไม่มีรายเดือน ไม่มีค่าลงขาย</b> และไม่มีค่าคอมฝากขาย — ขายไม่ได้จ่าย 0<br>• รับชำระและออเดอร์ที่<b>โชว์รูม Evolve Gate 15 ภาษา</b> จัดส่งต่างประเทศโดยพาร์ทเนอร์ในแต่ละประเทศ<b>ส่งตรง</b> สินค้าในประเทศส่งด้วยขนส่งในประเทศ (ค่าส่งพื้นฐาน 3,000 KRW ลูกค้าจ่าย)<br>• ราคาส่งกำหนดโดยสัญญาตรงกับผู้ผลิต ชำระ<b>เดือนละ 2 ครั้ง</b> (วันที่ 25 · วันที่ 10 เดือนถัดไป) ตามยอดยืนยันซื้อ<br>• ราคาส่ง การชำระ ค่าส่ง การคืนสินค้า และรายละเอียดสัญญา ตกลงทางอีเมลหลังสมัคร",
    "pAct1": "ดูเงื่อนไขลงขาย →",
    "pq2": "โชว์รูม 15 ภาษา · สิทธิประโยชน์วิดีโอ",
    "pa2": "• สินค้า 3–5 รายการถูกนำเสนอเป็นแพ็กเกจเดียวบน<b>โชว์รูม GEO 15 ภาษา</b> หมุนเวียน<b>โต๊ะเดียว 24 ชั่วโมง</b><br>• <b>พาร์ทเนอร์ที่ยืนยันสัญญาเข้าพื้นที่แล้ว</b>ได้วิดีโอขายเฉพาะ + เผยแพร่ 5 ช่องทาง และลง<b>Google Shopping ฟรี (ฟีดสินค้า)</b><br>• ตั้งโชว์รูมและส่งมอบวิธีปฏิบัติภายใน <b>5 วัน</b> (เว็บไซต์ 300,000 KRW · วิดีโอ 2 + ตัวอย่าง 17 วิ 800,000 KRW)",
    "pAct2": "ดูตัวอย่างโชว์รูม →",
    "pq3": "แบบฟอร์มลงขาย 5 ช่อง",
    "pa3": "• <b>ยืนยันเลขทะเบียนการค้า / Tax ID</b> แล้วกรอก 4 ช่อง — ชื่อบริษัท เบอร์โทร อีเมล สินค้าหลัก (หรือเว็บไซต์) — และติ๊กยินยอม 1 ช่อง <b>รวม 5 ช่อง 10 วินาที</b><br>• ราคาส่ง รูปสินค้าต้นฉบับ และบัญชีรับเงิน แลกเปลี่ยนทางอีเมลหลังส่ง<br>• ตรวจสอบภายใน 2–3 วัน และติดต่อผู้ที่ได้รับคัดเลือกทางอีเมลหรือโทรศัพท์",
    "pAct3": "เปิดแบบฟอร์มลงขาย 5 ช่อง →",
    "badge": "สตูดิโอ Shorts Evolve",
    "dBadge": "ช่วยเหลือ Evolve Gate"
  },
  "id": {
    "fab": "Chat langsung",
    "title": "Bantuan cepat",
    "greet": "Halo, ini tim produksi Shorts Evolve.<br>Pilih pertanyaan Anda dan kami jawab segera.",
    "foot": "Bot bantuan · Chat langsung 1:1 dengan tim",
    "other": "Pilih pertanyaan lain",
    "close": "Tutup bantuan",
    "lForm": "Buka formulir konsultasi & penawaran →",
    "lFormDeals": "Buka formulir pratinjau gratis →",
    "lPrice": "Lihat harga & FAQ →",
    "lGuide": "Lihat panduan standar & harga →",
    "lFaq": "Lihat FAQ →",
    "q1": "Harga & paket",
    "a1": "<b>Paket modular — pilih tahap yang Anda butuhkan saja</b><br>• <b>A · Video</b> — A-1 800.000 KRW (2 potongan utama + 1 potongan 17 detik) / A-2 1.600.000 KRW / A-3 2.400.000 KRW<br>• <b>B · Distribusi 5 kanal</b> — 100.000 KRW per kanal (kelimanya 500.000 KRW)<br>• <b>C · Showroom GEO 15 bahasa</b> — mulai 300.000 KRW · opsi C lengkap 1.500.000 KRW<br>• <b>D · Marketplace global</b> — 100.000 KRW per marketplace (5 marketplace 500.000 KRW)<br>• <b>Paket lengkap A+B+C+D 4.900.000 KRW ($3.520)</b> · belum termasuk PPN · setup dan serah terima (tanpa biaya bulanan)<br>• Opsi C lengkap menyertakan showreel master 63 detik gratis, plus C-7 logo khusus + logo 3D bergerak 5 detik.",
    "q2": "Konsultasi & penawaran khusus",
    "a2": "• Tinggalkan nama, telepon, email dan konsep yang diinginkan — kami kirimkan <b>penawaran khusus dan jadwal produksi</b>.<br>• Shorts Evolve menjual paket modular A·B·C·D — pilih hanya tahap yang Anda butuhkan (video A-1 mulai 800.000 KRW).<br>• Lihat harga dan standar di panduan standar produksi & harga.<br>• Dibuat dari logo dan 2–3 foto, tanpa syuting, dengan subjudul 15 bahasa.",
    "q3": "Kebijakan revisi & pengiriman",
    "a3": "• <b>Revisi</b> — dalam lingkup yang disepakati (subjudul, potongan, tempo, warna): <b>2 revisi gratis</b>; mulai ke-3 ada biaya per putaran. Perubahan konsep menyeluruh, syuting ulang, dan syuting di lokasi dihitung terpisah.<br>• <b>Pengiriman</b> — video akhir dikirim setelah pemeriksaan dan persetujuan. Setelah pelunasan, hak pakai komersial menjadi milik Anda dalam kanal, tujuan, dan jangka waktu yang disepakati.<br>• <b>Spesifikasi</b> — potongan layanan 17 detik · potongan utama 22–25 detik · subjudul 15 bahasa disertakan. Jadwal dikonfirmasi saat konsultasi.",
    "q4": "Chat langsung 1:1 dengan tim",
    "aLive": "Menghubungkan Anda ke chat langsung 1:1 dengan tim kami. Mohon tunggu sebentar.<br>Jika saat ini tidak ada yang tersedia, tinggalkan email Anda dan kami balas begitu kami cek.",
    "dGreet": "Halo, ini tim produksi Shorts Evolve.<br>Jawaban instan untuk Pratinjau gratis · coba 7 hari dulu, baru bayar · harga dan standar produksi.",
    "dq1": "Isi Deal 1 seharga 99.000 KRW (3 item)",
    "da1": "<b>Deal 1 · coba 7 hari lalu bayar · 99.000 KRW — ketiganya datang bersama</b> (belum termasuk PPN · luar negeri US$75)<br>• <b>① Kartu nama digital 15 bahasa</b> — simpan kontak .vcf · kode QR<br>• <b>② Link hub</b> — hub 5 kanal terpadu (termasuk produk tunggal kubus utama 100.000 KRW)<br>• <b>③ Logo khusus (3 warna) + logo 3D bergerak 5 detik</b> — gratis untuk early bird No. 1–30<br>• Biaya bulanan $0 · hak penggunaan komersial dalam lingkup kontrak · 30 pertama · coba 7 hari dulu, baru bayar",
    "dq2": "Coba 7 hari dulu · pembayaran di muka dan tahapannya",
    "da2": "• <b>Sekarang Pratinjau gratis</b> — kami hanya menerima permintaan pratinjau gratis dulu; mencoba saja tidak menagih apa pun.<br>• Sesuai urutan permintaan: email berisi tautan uji asli (7 hari), panduan produksi dan pembayaran → kalau suka, bayar → setelah konfirmasi pembayaran, produksi 100% manual dan diperiksa → dikirim lewat email<br>• <b>No. 1–30 early bird</b>: logo khusus (3 warna) + logo 3D 5 detik gratis<br>• Refund penuh sebelum dikirim · bisa terbit faktur pajak (No. usaha 601-03-37655)",
    "dq3": "Upgrade 20.000 → 79.000 KRW · showroom web AI Deal 2 (150.000 KRW)",
    "da3": "• <b>Upgrade</b> — yang mulai dari Kit Self/Entry (20.000 KRW, belum termasuk PPN · kartu digital 15 bahasa + link hub 1+1) lalu naik ke Deal 1 (99.000 KRW) cukup membayar selisih <b>79.000 KRW</b> setelah dipotong 20.000 KRW yang sudah dibayar.<br>• <b>Produk 02 — Showroom web AI 15 bahasa (150.000 KRW · US$110)</b> — kit self untuk menyetel badan showroom (beranda, produk, FAQ, ketentuan) dalam 15 bahasa. Pratinjau gratis: Pratinjau gratis lalu bayar.",
    "dq4": "Chat langsung 1:1 dengan tim",
    "daLive": "Menghubungkan Anda ke chat langsung 1:1 dengan tim kami. Mohon tunggu sebentar.<br>Jika saat ini tidak ada yang tersedia, tinggalkan email Anda dan kami balas begitu kami cek.",
    "pFab": "Bantuan partner",
    "pTitle": "Bantuan pendaftaran partner",
    "pClose": "Tutup bantuan partner",
    "pGreet": "Halo, ini tim partner Shorts Evolve.<br>Jawaban instan tentang syarat, manfaat, dan cara mendaftar.",
    "pq1": "Syarat pendaftaran (tanpa stok awal · kirim langsung)",
    "pa1": "• <b>Tanpa deposit, tanpa biaya bulanan, tanpa biaya pendaftaran</b> — dan tanpa komisi konsinyasi. Jika tidak terjual, Anda tidak bayar apa pun.<br>• Pesanan dan pembayaran diterima di <b>showroom Evolve Gate 15 bahasa</b>. Pengiriman luar negeri dilakukan langsung oleh partner masing-masing negara <b>(kirim langsung)</b>. Produk domestik dikirim lewat logistik lokal (ongkir dasar 3.000 KRW ditanggung pembeli).<br>• Harga pasok ditetapkan lewat kontrak langsung dengan produsen; penyelesaian dua kali sebulan (tanggal 25 · tanggal 10 bulan berikutnya) berdasarkan pembelian yang dikonfirmasi.<br>• Harga pasok, penyelesaian, ongkir, retur, dan syarat kontrak disepakati lewat email setelah pendaftaran.",
    "pAct1": "Lihat syarat pendaftaran →",
    "pq2": "Showroom 15 bahasa · manfaat video",
    "pa2": "• 3–5 produk Anda ditampilkan sebagai satu paket di <b>showroom GEO 15 bahasa</b>, bergiliran di meja tunggal 24 jam.<br>• <b>Partner dengan kontrak listing yang sudah pasti</b> mendapat video penjualan khusus + distribusi 5 kanal dan pendaftaran gratis di Google Shopping (feed produk).<br>• Showroom disiapkan dan diserahkan beserta cara operasinya dalam 5 hari. (Website 300.000 KRW · 2 video + sampel 17 detik 800.000 KRW)",
    "pAct2": "Lihat contoh showroom →",
    "pq3": "Formulir pendaftaran 5 kolom",
    "pa3": "• Verifikasi nomor registrasi usaha / Tax ID, lalu isi 4 kolom — nama perusahaan, telepon, email, produk utama (atau website) — ditambah satu centang persetujuan. <b>5 kolom, 10 detik.</b><br>• Harga pasok, foto asli produk, dan rekening penyelesaian dipertukarkan lewat email setelah dikirim.<br>• Kami meninjau dalam 2–3 hari dan menghubungi partner terpilih lewat email atau telepon.",
    "pAct3": "Buka formulir pendaftaran 5 kolom →",
    "badge": "Studio Shorts Evolve",
    "dBadge": "Bantuan Evolve Gate"
  },
  "vi": {
    "fab": "Chat trực tiếp",
    "title": "Hỗ trợ nhanh",
    "greet": "Xin chào, đây là đội sản xuất Shorts Evolve.<br>Chọn câu hỏi bên dưới để nhận câu trả lời ngay.",
    "foot": "Bot hỗ trợ · Chat trực tiếp 1:1 với đội ngũ",
    "other": "Chọn câu hỏi khác",
    "close": "Đóng hỗ trợ",
    "lForm": "Mở biểu mẫu tư vấn & báo giá →",
    "lFormDeals": "Mở biểu mẫu Xem trước miễn phí →",
    "lPrice": "Xem giá và câu hỏi thường gặp →",
    "lGuide": "Xem tiêu chuẩn sản xuất và giá →",
    "lFaq": "Xem câu hỏi thường gặp →",
    "q1": "Giá và gói",
    "a1": "<b>Gói mô-đun — chọn đúng bước bạn cần</b><br>• <b>A · Video</b> — A-1 800.000 KRW (2 cảnh chính + 1 cảnh 17 giây) / A-2 1.600.000 KRW / A-3 2.400.000 KRW<br>• <b>B · Phát 5 kênh</b> — 100.000 KRW mỗi kênh (cả 5: 500.000 KRW)<br>• <b>C · Showroom GEO 15 ngôn ngữ</b> — từ 300.000 KRW · tùy chọn C đầy đủ 1.500.000 KRW<br>• <b>D · Sàn toàn cầu</b> — 100.000 KRW mỗi sàn (5 sàn: 500.000 KRW)<br>• <b>Gói đầy đủ A+B+C+D 4.900.000 KRW ($3.520)</b> · chưa gồm VAT · cài đặt và bàn giao (không phí hằng tháng)<br>• Tùy chọn C đầy đủ tặng showreel tổng 63 giây, kèm C-7 logo riêng + logo 3D chuyển động 5 giây.",
    "q2": "Tư vấn & báo giá riêng",
    "a2": "• Để lại tên, điện thoại, email và ý tưởng mong muốn — chúng tôi gửi <b>báo giá riêng và lịch sản xuất</b>.<br>• Shorts Evolve bán gói mô-đun A·B·C·D — chọn đúng giai đoạn bạn cần (video A-1 từ 800.000 KRW).<br>• Xem giá và tiêu chuẩn trong hướng dẫn tiêu chuẩn sản xuất & giá.<br>• Làm từ logo và 2–3 ảnh, không cần quay, kèm phụ đề 15 ngôn ngữ.",
    "q3": "Chính sách chỉnh sửa và bàn giao",
    "a3": "• <b>Chỉnh sửa</b> — trong phạm vi đã thống nhất (phụ đề, cảnh, nhịp, màu): <b>2 lần miễn phí</b>; từ lần thứ 3 thu phí mỗi vòng. Đổi toàn bộ ý tưởng, quay lại, quay tại chỗ báo giá riêng.<br>• <b>Bàn giao</b> — video hoàn chỉnh bàn giao sau kiểm tra và duyệt. Sau khi thanh toán đủ, quyền sử dụng thương mại thuộc về bạn trong kênh, mục đích và thời hạn đã thống nhất.<br>• <b>Quy cách</b> — cảnh dịch vụ 17 giây · cảnh chính 22–25 giây · kèm phụ đề 15 ngôn ngữ. Lịch xác nhận khi tư vấn.",
    "q4": "Chat trực tiếp 1:1 với đội ngũ",
    "aLive": "Đang kết nối bạn tới chat trực tiếp 1:1 của đội ngũ. Vui lòng chờ một chút.<br>Nếu hiện chưa có người, hãy để lại email, chúng tôi sẽ trả lời ngay khi kiểm tra.",
    "dGreet": "Xin chào, đây là đội sản xuất Shorts Evolve.<br>Trả lời ngay về Xem trước miễn phí rồi hãy thanh toán · giá và tiêu chuẩn sản xuất.",
    "dq1": "Deal 1 giá 99.000 KRW gồm những gì (3 mục)",
    "da1": "<b>Deal 1 · Xem trước miễn phí rồi thanh toán · 99.000 KRW — ba mục này đi cùng nhau</b> (chưa gồm VAT · quốc tế US$75)<br>• <b>① Danh thiếp số 15 ngôn ngữ</b> — lưu danh bạ .vcf · mã QR<br>• <b>② Link hub</b> — hub 5 kênh tích hợp (gồm sản phẩm lẻ khối chính 100.000 KRW)<br>• <b>③ Logo riêng (3 màu) + logo 3D chuyển động 5 giây</b> — miễn phí cho early bird số 1–30<br>• Phí tháng $0 · quyền sử dụng thương mại trong phạm vi hợp đồng · 30 người đầu · Xem trước miễn phí, rồi thanh toán",
    "dq2": "Xem trước miễn phí · trả trước và các bước",
    "da2": "• <b>Hiện Xem trước miễn phí</b> — chúng tôi chỉ nhận đơn Xem trước miễn phí; dùng thử không thu phí.<br>• Theo thứ tự đơn: email gửi liên kết dùng thử thật (7 ngày) và hướng dẫn sản xuất, thanh toán → thích thì thanh toán → sau khi xác nhận thanh toán, sản xuất và kiểm tra 100% thủ công → giao qua email<br>• <b>Số 1–30 early bird</b>: logo riêng (3 màu) + logo 3D 5 giây miễn phí<br>• Hoàn tiền toàn bộ trước khi giao · xuất hóa đơn thuế (MST 601-03-37655)",
    "dq3": "Nâng cấp 20.000 → 79.000 KRW · showroom web AI Deal 2 (150.000 KRW)",
    "da3": "• <b>Nâng cấp</b> — khách bắt đầu bằng Bộ Self/Nhập môn (20.000 KRW, chưa gồm VAT · danh thiếp số 15 ngôn ngữ + link hub 1+1) rồi lên Deal 1 (99.000 KRW) chỉ trả thêm phần chênh <b>79.000 KRW</b> sau khi trừ 20.000 KRW đã trả.<br>• <b>Sản phẩm 02 — Showroom web AI 15 ngôn ngữ (150.000 KRW · US$110)</b> — bộ self thiết lập phần thân showroom (trang chủ, sản phẩm, FAQ, điều khoản) bằng 15 ngôn ngữ. Xem trước miễn phí: Xem trước miễn phí rồi hãy thanh toán.",
    "dq4": "Chat trực tiếp 1:1 với đội ngũ",
    "daLive": "Đang kết nối bạn tới chat trực tiếp 1:1 của đội ngũ. Vui lòng chờ một chút.<br>Nếu hiện chưa có người, hãy để lại email, chúng tôi sẽ trả lời ngay khi kiểm tra.",
    "pFab": "Hỗ trợ đối tác",
    "pTitle": "Hướng dẫn đăng bán đối tác",
    "pClose": "Đóng hướng dẫn đối tác",
    "pGreet": "Xin chào, đây là đội đối tác Shorts Evolve.<br>Trả lời ngay về điều kiện, quyền lợi và cách đăng ký.",
    "pq1": "Điều kiện đăng bán (không nhập hàng trước · giao thẳng)",
    "pa1": "• <b>Không tiền cọc, không phí tháng, không phí đăng bán</b> — và không hoa hồng ký gửi. Không bán được thì trả 0.<br>• Đơn hàng và thanh toán được nhận tại <b>showroom Evolve Gate 15 ngôn ngữ</b>. Giao nước ngoài do đối tác từng nước <b>giao thẳng</b>. Hàng trong nước đi logistics nội địa (phí giao cơ bản 3.000 KRW khách trả).<br>• Giá cung cấp chốt bằng hợp đồng trực tiếp với nhà sản xuất; quyết toán <b>2 lần/tháng</b> (ngày 25 · ngày 10 tháng sau) theo đơn xác nhận mua.<br>• Giá cung, quyết toán, phí giao, trả hàng và điều khoản hợp đồng thỏa thuận qua email sau khi đăng ký.",
    "pAct1": "Xem điều kiện đăng bán →",
    "pq2": "Showroom 15 ngôn ngữ · quyền lợi video",
    "pa2": "• 3–5 sản phẩm của bạn được giới thiệu thành một gói trên <b>showroom GEO 15 ngôn ngữ</b>, xoay vòng <b>bàn đơn 24 giờ</b>.<br>• <b>Đối tác đã xác nhận hợp đồng lên sàn</b> nhận video bán hàng riêng + phát 5 kênh và đăng <b>Google Shopping miễn phí (feed sản phẩm)</b>.<br>• Showroom được cài đặt và bàn giao kèm cách vận hành trong <b>5 ngày</b>. (Website 300.000 KRW · 2 video + mẫu 17 giây 800.000 KRW)",
    "pAct2": "Xem mẫu showroom →",
    "pq3": "Biểu mẫu đăng bán 5 ô",
    "pa3": "• <b>Xác minh mã số đăng ký kinh doanh / Tax ID</b>, rồi điền 4 ô — tên công ty, điện thoại, email, sản phẩm chính (hoặc website) — và 1 ô đồng ý. <b>5 ô, 10 giây.</b><br>• Giá cung, ảnh gốc sản phẩm và tài khoản quyết toán trao đổi qua email sau khi gửi.<br>• Chúng tôi duyệt trong 2–3 ngày và liên hệ đối tác được chọn qua email hoặc điện thoại.",
    "pAct3": "Mở biểu mẫu đăng bán 5 ô →",
    "badge": "Studio Shorts Evolve",
    "dBadge": "Hỗ trợ Evolve Gate"
  },
  "nl": {
    "fab": "Chat met ons",
    "title": "Snel antwoord",
    "greet": "Hallo, dit is het productieteam van Shorts Evolve.<br>Kies een vraag en je krijgt direct antwoord.",
    "foot": "Help-bot · Live 1:1-chat met het team",
    "other": "Kies een andere vraag",
    "close": "Hulp sluiten",
    "lForm": "Formulier voor advies en offerte openen →",
    "lFormDeals": "Formulier voor 7-daagse test openen →",
    "lPrice": "Bekijk prijzen & FAQ →",
    "lGuide": "Bekijk standaarden en prijsgids →",
    "lFaq": "Bekijk veelgestelde vragen →",
    "q1": "Prijzen & Pakketten",
    "a1": "<b>Modulaire pakketten — kies alleen de gewenste niveaus</b><br>• <b>A · Video</b> — A-1 800.000 KRW (2 hoofdversies + een 17s-versie) / A-2 1.600.000 KRW / A-3 2.400.000 KRW<br>• <b>B · Uitrol van 5 kanalen</b> — 100.000 KRW per kanaal (alle 5: 500.000 KRW)<br>• <b>C · 15-talige GEO-showroom</b> — vanaf 300.000 KRW · volledige C-optie 1.500.000 KRW<br>• <b>D · Mondiale marktplaatsen</b> — 100.000 KRW per marktplaats (5 marktplaatsen: 500.000 KRW)<br>• <b>A+B+C+D compleet pakket 4.900.000 KRW ($3.520)</b> · plus BTW · Installatie en overdracht (geen maandelijkse kosten)<br>• Volledige C-optie omvat 63 seconden master showreel als cadeau, plus C-7 eigen logo + 5s 3D-bewegingslogo.",
    "q2": "Advies & offerte op maat",
    "a2": "• Laat je naam, telefoonnummer, e-mail en gewenste concept achter — wij sturen je een <b>offerte op maat en het productieplan</b>.<br>• Shorts Evolve verkoopt modulaire pakketten A·B·C·D — kies alleen de stappen die je nodig hebt (video A-1 vanaf 800.000 KRW).<br>• Zie prijzen en normen in de gids productienorm & prijzen.<br>• Met je logo en 2–3 foto's, zonder opnames, ondertitels in 15 talen standaard inbegrepen.",
    "q3": "Correctie & leveringsvoorwaarden",
    "a3": "• <b>Correcties</b> — binnen de afgesproken reikwijdte (ondertitels, fragmenten, tempo, kleur): <b>2 gratis correcties</b>; Vanaf de 3e ronde geldt een toeslag. Volledige conceptwijzigingen, nieuwe opnames en opnames op locatie worden afzonderlijk aangeboden.<br>• <b>Levering</b> — voltooide video's worden na beoordeling en goedkeuring afgeleverd. Na volledige betaling worden de commerciële gebruiksrechten binnen de overeengekomen kanalen, doeleinden en termijn aan u overgedragen.<br>• <b>Formaat</b> — 17s service cut · Belangrijkste cuts 22–25s · Inclusief ondertitels in 15 talen. Het schema wordt tijdens het consultatiegesprek bevestigd.",
    "q4": "Live 1:1-chat met ons team",
    "aLive": "We verbinden u met de live 1:1-chat van ons team. Een moment alstublieft.<br>Als er op dit moment niemand aanwezig is, laat dan ook uw e-mailadres achter - wij antwoorden zodra we het controleren.",
    "dGreet": "Hallo, dit is het productieteam van Shorts Evolve.<br>Onmiddellijke antwoorden over Gratis voorbeeld · Bekijk eerst gratis het voorbeeld, betaal daarna · prijzen en productienormen.",
    "dq1": "Wat Deal 1 van 99.000 KRW bevat (3 onderdelen)",
    "da1": "<b>Deal 1 · Gratis voorbeeld, dan betalen · 99.000 KRW — deze 3 onderdelen komen samen</b> (excl. btw · internationaal US$75)<br>• <b>① Digitaal visitekaartje in 15 talen</b> — .vcf-contact opslaan · QR-code<br>• <b>② Linkhub</b> — geïntegreerde 5-kanaals linkhub (inclusief hoofd-Cube-linkhub van ₩100.000)<br>• <b>③ Logo op maat (3 kleuren) + 3D-bewegingslogo van 5 seconden</b> — gratis voor early bird Nr. 1–30<br>• $0 per maand · commerciële gebruiksrechten binnen de overeengekomen scope · eerste 30 · eerst gratis voorbeeld, dan betalen",
    "dq2": "Eerst 7 dagen proberen · vooruitbetaling & stappen",
    "da2": "• <b>Nu Gratis voorbeeld</b> — wij nemen alleen aanvragen voor de 7-daagse test aan; proberen kost niets.<br>• Op aanvraagvolgorde: per e-mail een echte testlink (7 dagen) en productie- en betaalinformatie → als je het bevalt, betaal je → na betalingsbevestiging 100% handgemaakt en gecontroleerd → levering per e-mail<br>• <b>Nr. 1–30 early bird</b>: logo op maat (3 kleuren) + 3D-logo van 5 seconden gratis<br>• Volledige terugbetaling vóór levering · factuur mogelijk (KvK-nr. 601-03-37655)",
    "dq3": "Upgrade 20.000 → 79.000 KRW · Deal 2 AI-webshowroom (150.000 KRW)",
    "da3": "• <b>Upgrade</b> — wie start met de Self/Instap-kit (20.000 KRW, excl. btw · 15-talig digitaal visitekaartje + 5-linkhub 1+1) en doorgaat naar Deal 1 (99.000 KRW), betaalt na aftrek van de betaalde 20.000 KRW alleen het verschil van <b>79.000 KRW</b>.<br>• <b>Product 02 — AI-webshowroom in 15 talen (150.000 KRW · US$110)</b> — selfkit die de showroom (home, producten, FAQ, voorwaarden) in 15 talen instelt. Gratis voorbeeld: Bekijk eerst gratis het voorbeeld, betaal daarna.",
    "dq4": "Live 1:1-chat met ons team",
    "daLive": "We verbinden u met de live 1:1-chat van ons team. Een moment alstublieft.<br>Als er op dit moment niemand aanwezig is, laat dan ook uw e-mailadres achter - wij antwoorden zodra we het controleren.",
    "pFab": "Partnerhulp",
    "pTitle": "Hulp bij partnerlisting",
    "pClose": "Partnerhulp sluiten",
    "pGreet": "Hallo, dit is het partnenteam van Shorts Evolve.<br>Direct antwoord op listingvoorwaarden, voordelen en aanmelding.",
    "pq1": "Listingvoorwaarden (geen voorraad vooraf · directe verzending)",
    "pa1": "• <b>Geen aanbetaling, geen maandelijkse kosten, geen listingkosten</b> — en geen consignatiecommissie. Verkoopt het niet, dan betaal je 0.<br>• Bestellingen en betalingen lopen via de <b>15-talige Evolve Gate-showroom</b>. Internationale verzending wordt rechtstreeks door de lokale partner <b>verzonden</b>. Binnenlandse producten gaan via binnenlandse logistiek (basisverzendkosten ₩3.000 voor de klant).<br>• De leveringsprijs staat vast in een direct contract met de fabrikant; afrekening <b>2 keer per maand</b> (de 25e · de 10e van de volgende maand) op basis van bevestigde bestellingen.",
    "pAct1": "Bekijk advertentievoorwaarden →",
    "pq2": "15-talige showroom · videovoordelen",
    "pa2": "• Je 3–5 producten worden als één pakket gepresenteerd in de <b>15-talige GEO-showroom</b>, in <b>7-daagse  one-table-rotatie</b>.<br>• <b>Partners met een bevestigd listingcontract</b> krijgen een eigen verkoopvideo + verspreiding op 5 kanalen en gratis <b>vermelding op Google Shopping (productfeed)</b>.<br>• De showroom wordt binnen <b>5 dagen</b> ingesteld en overgedragen inclusief werkwijze. (Website ₩300.000 · 2 video's + 17s-voorbeeld ₩800.000)",
    "pAct2": "Bekijk showroomvoorbeeld →",
    "pq3": "5-velden snelformulier",
    "pa3": "• <b>Verifieer je bedrijfsregistratienummer / Tax ID</b> en vul 4 velden in — bedrijfsnaam, telefoon, e-mail, hoofdproduct (of website) — plus 1 toestemmingsvakje. <b>5 velden, 10 seconden.</b><br>• Leveringsprijs, originele productfoto's en afrekeningsrekening worden per e-mail uitgewisseld na verzending.<br>• Wij beoordelen binnen 2–3 dagen en nemen contact op met de geselecteerde partner per e-mail of telefoon.",
    "pAct3": "Open een lijstformulier met 5 velden →",
    "badge": "Shorts Evolve Studio",
    "dBadge": "Evolve Gate · Hulp"
  }
};

  function buildLangPack(s) {
    var gen = {
      badge: s.badge || s.title, fab: s.fab, title: s.title, greet: s.greet, foot: s.foot, other: s.other, close: s.close,
      items: [
        { q: s.q1, a: s.a1, act: [{ label: s.lForm, act: 'consult' }, { label: s.lPrice, act: 'scrollFaqDeals' }] },
        { q: s.q2, a: s.a2, act: [{ label: s.lForm, act: 'consult' }] },
        { q: s.q3, a: s.a3, act: [{ label: s.lGuide, href: '/guide/production-standard-price.html' }] },
        { q: s.q4, live: true, a: s.aLive }
      ]
    };
    /* deals(둘째) — 99,000원 1호 구성 3가지 · 무료 미리보기 후 바로 결제 절차 · 2호 AI 웹 쇼룸 + 실시간 채팅만 */
    var deals = {
      badge: s.dBadge || s.title, fab: s.fab, title: s.title, greet: s.dGreet, foot: s.foot, other: s.other, close: s.close,
      items: [
        { q: s.dq1, a: s.da1, act: [{ label: s.lFormDeals, act: 'deals' }] },
        { q: s.dq2, a: s.da2, act: [{ label: s.lFormDeals, act: 'deals' }] },
        { q: s.dq3, a: s.da3, act: [{ label: s.lFaq, act: 'scrollFaqDeals' }] },
        { q: s.dq4, live: true, a: s.daLive }
      ]
    };
    var partner = {
      badge: s.pTitle, fab: s.pFab, title: s.pTitle, greet: s.pGreet, foot: s.foot, other: s.other, close: s.pClose,
      items: [
        { q: s.pq1, a: s.pa1, act: [{ label: s.pAct1, act: 'scrollGate' }] },
        { q: s.pq2, a: s.pa2, act: [{ label: s.pAct2, href: '/deals/' }] },
        { q: s.pq3, a: s.pa3, act: [{ label: s.pAct3, act: 'partner' }] },
        { q: s.dq4, live: true, a: s.daLive }
      ]
    };
    /* 12개국어 페이지는 /deals/{lang}/ · /deals/partner/ 뿐 — 나머지 구간은 한국어 전용 페이지라 studio 팩을 폴백으로 둔다 */
    return { general: gen, home: gen, cube: gen, card: gen, starter: gen, free: gen, hospital: gen, builder: gen, deals: deals, partner: partner };
  }

  var PACKS = { ko: KO, en: EN };
  (function () {
    for (var k in LANG_T) {
      if (Object.prototype.hasOwnProperty.call(LANG_T, k)) PACKS[k] = buildLangPack(LANG_T[k]);
    }
  })();

  /* ── 다단계 시나리오 트리 15개국어 데이터 (2026-12-25 · /chatbot/과 동일 문안) ── */
  var SE_TREE = {"ko":{"ui":{"online":"온라인 · 보통 몇 초 안에 답변","back":"⬅️ 이전","home":"🏠 처음으로","reco":"질문을 바로 찾지 못했어요. 혹시 아래 중 하나를 찾으셨나요?","typing":"답변을 준비하고 있어요","step":"{n}/{total} 단계","hint":"아래에서 원하시는 항목을 골라 주세요.","ph":"궁금한 점을 편하게 물어보세요","send":"보내기","crumbHome":"처음","after":"처음으로 돌아왔습니다. 아래에서 다시 골라 주세요."},"c1":{"t":"🏷️ 상품·가격 안내","s":"9,800원 챗봇 · 2만 원 명함·허브","i":"가격과 구성이 궁금하신 상품을 아래에서 골라 주세요.","k":"상품 가격 요금 패키지 플랜 견적 챗봇 명함 허브 설치"},"p1":{"t":"월 구독 9,800원 챗봇","b":"<b>월 구독 · ₩9,800/월</b> (부가세 별도)<br>• 무료 미리보기 후 바로 결제<br>• 15개국어 3-in-1 — 자동 응대 챗봇 · 실시간 채팅 · 이메일 자동 접수<br>• 브랜드 맞춤 FAQ 15개 · 코드 1줄 설치 · 🎙️ 음성 질문 · 🔊 답변 읽어 주기<br>• 무료 옵션: 카카오톡(한국) · WhatsApp(해외) 버튼 연결<br>• 1년 이용권 연 ₩79,000 (약 33% 할인 · 4개월 무료)<br>• 🤖 자유 질문 AI 하이브리드 월 1,000회 포함 (버튼 안내는 0원)","c":"🎁 무료 미리보기 신청 →","k":"9800 9,800 구독 월정액 챗봇 월 구독 79000 79,000 1년 연간 이용권"},"p2":{"t":"2만 원 전자명함·링크허브","b":"<b>셀프·입문 키트 · ₩20,000</b> (부가세 별도)<br>• 15개국어 디지털 명함 + 5링크 통합 링크허브 1+1<br>• .vcf 연락처 저장 · QR 코드 · 직접 세팅하는 입문 상품<br>• 99,000원 1호 스타터로 업그레이드하면 20,000원을 차감합니다","c":"2만 원 명함·허브 보러 가기 →","k":"2만 20000 20,000 명함 링크허브 허브 링크"},"c2":{"t":"🌍 15개국어·해외 수출","s":"자동 언어 전환 · 카톡·WhatsApp 연동 · 🎙️음성·🔊읽기","i":"해외 방문자 응대 기능을 아래에서 골라 주세요.","k":"15개국어 해외 수출 글로벌 언어 번역 전환"},"g1":{"t":"자동 언어 전환 (15개국어)","b":"방문자의 브라우저 언어를 자동으로 감지해 15개 언어로 바로 안내합니다 — 한국어·영어·일본어·중국어·스페인어·프랑스어·힌디어·독일어·아랍어·포르투갈어·이탈리아어·태국어·인도네시아어·베트남어·네덜란드어.<br>• 방문자가 직접 언어를 고를 수도 있습니다.<br>• 아랍어(RTL) 화면도 지원합니다.","c":"🌐 데모에서 언어 바꿔 보기 →","k":"15개국어 언어 전환 번역 자동 language"},"g2":{"t":"카톡·WhatsApp 연동","b":"카카오톡(한국) · WhatsApp(해외) 버튼 연결은 희망하시면 <b>무료 옵션</b>으로 붙여 드립니다.<br>• 챗봇에서 시작한 대화가 카톡·WhatsApp에서 그대로 이어집니다.<br>• 채널·계정은 고객님 명의로 개설되어 있어야 합니다.<br>• 실시간 채팅(Tawk.to)과 이메일 자동 접수는 기본 포함입니다.","c":"무료 옵션으로 신청·문의 →","k":"카톡 카카오톡 왓츠앱 whatsapp 연동 실시간 채팅"},"g3":{"t":"🎙️ 음성 질문 · 🔊 읽어 주기","b":"타이핑 없이 말로 묻고, 답변을 소리로 들을 수 있습니다.<br>• 브라우저에 내장된 음성 인식(Web Speech API)과 읽어 주기 기능을 씁니다.<br>• 음성 인식을 지원하지 않는 인앱 브라우저에서는 타자 입력으로 자동 전환됩니다.","c":"🎙️ 데모에서 말로 물어 보기 →","k":"음성 말하기 읽기 소리 마이크 voice"},"c3":{"t":"🎁 무료 미리보기","s":"신청 절차 · 코드 1줄 설치 · 결제·환불","i":"무료로 미리 보는 방법을 아래에서 골라 주세요.","k":"무료 미리보기 무료 트라이얼 trial"},"t1":{"t":"신청 절차 (4단계)","b":"<b>무료 미리보기</b><br>① 30초 신청서 — 업종과 사이트 주소만 남겨 주세요<br>② 담당자가 이메일·채팅으로 무료 미리보기 링크와 설치 방법 안내<br>③ 코드 1줄을 붙여 7일 동안 직접 사용<br>④ 마음에 드시면 1개월 9,800원 · 6개월 54,000원 · 1년 79,000원 구독 중에 결제","c":"🎁 무료 미리보기 신청 →","k":"신청 절차 방법 체험 7일 0원"},"t2":{"t":"코드 1줄 설치","b":"<b>설치 코드는 한 줄입니다.</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• HTML 코드 한 줄을 넣을 수 있는 사이트(쇼핑몰·병원·학원·브랜드 홈페이지)면 어디든 붙습니다.<br>• 쓰시는 홈페이지 제작 도구나 플랫폼을 알려 주시면 설치 방법을 함께 안내해 드립니다.","c":"설치 방법 보기 →","k":"코드 설치 스크립트 한줄 script"},"t3":{"t":"결제·환불 안내","b":"• 국내 — 계좌이체(케이뱅크) 또는 스마트스토어(신청 후 링크 안내) · 세금계산서 발행(사업자등록번호 601-03-37655)<br>• 해외 — PayPal(USD) · 1개월 US$7 · 6개월 US$40 · 1년 US$59<br>• 결제 후 코드·설치를 받기 전에는 전액 환불이 가능합니다. 납품 후에는 저희 측 제작 오류와 잘못된 링크를 무상으로 수정해 드립니다.<br>• 모든 가격은 부가세 별도입니다.","c":"가격표 보기 →","k":"결제 환불 계좌 페이팔 paypal 세금계산서"},"c4":{"t":"💬 1:1 담당자·이메일 연결","s":"바로 문의 남기기 · 자주 묻는 질문","i":"담당자에게 연결하는 방법을 아래에서 골라 주세요.","k":"상담 담당자 문의 연락 이메일 1:1"},"h1":{"t":"바로 문의 남기기","b":"신청서를 남겨 주시면 담당자가 이메일·채팅으로 답변드립니다.<br>• 회신 시간: 평일 09:00–22:00 (KST) · 주말·야간 접수도 순서대로 회신드립니다.<br>• 급하시면 shortsevolve.ai@gmail.com 으로 메일을 보내 주세요.","c":"📝 30초 문의서 작성 →","k":"문의 상담 신청서 이메일 연락"},"h2":{"t":"자주 묻는 질문","b":"• <b>정말 15개국어로 답하나요?</b> — 네, 브라우저 언어를 자동으로 감지해 15개 언어로 바뀝니다.<br>• <b>AI가 알아서 답을 만드는 챗봇인가요?</b> — 버튼·키워드로 답할 수 있는 질문은 0원으로 안내하고, 자유 질문만 AI가 고객사 매뉴얼을 바탕으로 월 1,000회까지 답합니다. 매뉴얼에 없는 질문은 실시간 채팅·이메일·카카오톡으로 상담원에게 연결합니다.<br>• <b>환불은 어떻게 되나요?</b> — 코드·설치 전에는 전액 환불이 가능합니다.<br>• 그 밖의 질문 10가지는 아래 FAQ에서 확인하실 수 있습니다.","c":"자주 묻는 질문 보기 →","k":"faq 자주 질문 환불"}},"en":{"ui":{"online":"Online · replies in seconds","back":"⬅️ Back","home":"🏠 Start over","reco":"I couldn't find that right away. Did you mean one of these?","typing":"Preparing the answer","step":"Step {n} of {total}","hint":"Pick what you need below.","ph":"Ask anything — type your question","send":"Send","crumbHome":"Home","after":"You're back at the start. Pick again below."},"c1":{"t":"🏷️ Products & pricing","s":"$7 chatbot · $19 card·hub","i":"Pick the product you'd like to know about.","k":"product price pricing package plan cost chatbot card hub setup"},"p1":{"t":"Monthly subscription — US$7 chatbot","b":"<b>Monthly subscription · US$7/mo</b> (VAT excluded)<br>• Free preview, then pay<br>• 15-language 3-in-1 — auto-answer chatbot · live chat · email auto-intake<br>• 15 brand FAQs · one-line install code · 🎙️ voice questions · 🔊 read-aloud answers<br>• Free option: KakaoTalk (Korea) · WhatsApp (global) button link<br>• 1-Year Pass US$59/yr (about 33% off) · 🤖 free-question AI up to 1,000/month","c":"🎁 Start my free preview →","k":"7 9800 monthly subscription chatbot price 59 79000 annual yearly 1-year pass"},"p2":{"t":"US$19 digital card & link hub","b":"<b>Self-serve starter kit · US$19</b> (VAT excluded)<br>• 15-language digital business card + 5-link hub, 1+1<br>• .vcf contact save · QR code · a do-it-yourself starter kit<br>• Upgrade to the US$75 Starter #1 and US$19 is deducted","c":"See the US$19 card & hub →","k":"card hub link digital card 20000 19"},"c2":{"t":"🌍 15 languages & global sales","s":"Auto language switch · KakaoTalk·WhatsApp link · 🎙️voice·🔊read-aloud","i":"Pick the feature you'd like to know about.","k":"15 languages global export language translate"},"g1":{"t":"Auto language switch (15 languages)","b":"We detect the visitor's browser language and answer instantly in 15 languages — Korean, English, Japanese, Chinese, Spanish, French, Hindi, German, Arabic, Portuguese, Italian, Thai, Indonesian, Vietnamese and Dutch.<br>• Visitors can also pick the language themselves.<br>• Arabic (RTL) layout is supported.","c":"🌐 Try switching languages in the demo →","k":"15 languages language switch translate auto"},"g2":{"t":"KakaoTalk · WhatsApp link","b":"<b>Free option</b> on request: a KakaoTalk (Korea) or WhatsApp (global) button link.<br>• A conversation started in the chatbot continues in KakaoTalk or WhatsApp.<br>• The channel and account must be opened in your name.<br>• Live chat (Tawk.to) and email auto-intake are included by default.","c":"Apply for the free option →","k":"kakaotalk whatsapp live chat link"},"g3":{"t":"🎙️ Voice questions · 🔊 read-aloud","b":"Ask by voice without typing, and hear the answer read aloud.<br>• Uses the browser's built-in speech recognition (Web Speech API) and read-aloud.<br>• In in-app browsers without speech recognition, it switches to typing automatically.","c":"🎙️ Ask by voice in the demo →","k":"voice speech read aloud mic tts"},"c3":{"t":"🎁 Free preview","s":"How to apply · one-line install code · payment & refunds","i":"Pick how you'd like to see the free preview.","k":"free trial 7 days upfront zero"},"t1":{"t":"How to apply (4 steps)","b":"<b>Free preview · see the free preview</b><br>① 30-second form — just your industry and site address<br>② We email or chat you the free preview link and install guide<br>③ Paste one line of code and use it for 7 days<br>④ If you like it, pay one of the plans: $7/month, 6 months $40 or 1 year $59","c":"🎁 Start my free preview →","k":"apply steps how trial 72"},"t2":{"t":"One-line install code","b":"<b>The install code is one line.</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• Works on any site where you can paste one line of HTML (shops, clinics, academies, brand sites).<br>• Tell us your builder or platform and we'll walk you through the install.","c":"See the install guide →","k":"code install script one line snippet"},"t3":{"t":"Payment & refunds","b":"• Korea — bank transfer (K bank) or SmartStore (link sent after you apply) · tax invoice (business no. 601-03-37655)<br>• Global — PayPal (USD) · 1 month US$7 · 6 months US$40 · 1 year US$59<br>• Full refund before the code and install are delivered. After delivery, our production errors and broken links are fixed free of charge.<br>• All prices exclude VAT.","c":"See the price list →","k":"payment refund paypal bank tax invoice"},"c4":{"t":"💬 1:1 team · email","s":"Leave a message · frequently asked questions","i":"Pick how you'd like to reach our team.","k":"contact team message email 1:1 support"},"h1":{"t":"Leave a message now","b":"Leave the form and our team replies by email or chat.<br>• Reply hours: Mon–Fri 09:00–22:00 (KST) · weekend and night requests are answered in order.<br>• In a hurry, email shortsevolve.ai@gmail.com.","c":"📝 Write a 30-second message →","k":"contact message form email support"},"h2":{"t":"Frequently asked questions","b":"• <b>Does it really answer in 15 languages?</b> — Yes, it detects the browser language and switches automatically.<br>• <b>Does AI write the answers?</b> — Questions that buttons or keywords can answer are guided at $0; only free-form questions are answered by AI from your site manual, up to 1,000 a month. Questions outside the manual go to live chat, email or KakaoTalk.<br>• <b>What about refunds?</b> — Full refund before the code and install are delivered.<br>• Ten more questions are in the FAQ below.","c":"Open the FAQ →","k":"faq questions refund"}},"ja":{"ui":{"online":"オンライン · 数秒以内に返信","back":"⬅️ 戻る","home":"🏠 最初から","reco":"すぐには見つかりませんでした。もしかしてこちらのどれかでしょうか？","typing":"回答を準備しています","step":"{n}/{total} ステップ","hint":"下からお選びください。","ph":"ご質問を気軽にどうぞ","send":"送信","crumbHome":"最初","after":"最初に戻りました。下からもう一度お選びください。"},"c1":{"t":"🏷️ 商品・価格のご案内","s":"9,800ウォンのチャットボット・2万ウォンの名刺・ハブ","i":"価格や内容が知りたい商品を下からお選びください。","k":"価格 料金 商品 プラン チャットボット 名刺 ハブ 設置"},"p1":{"t":"月額9,800ウォンのチャットボット","b":"<b>月額プラン · ₩9,800/月</b>（税別）<br>• 無料プレビューのあとすぐ決済<br>• 15言語対応3-in-1 — 自動応答チャットボット · リアルタイムチャット · メール自動受付<br>• ブランド専用FAQ 15件 · コード1行設置 · 🎙️音声質問 · 🔊回答読み上げ<br>• 無料オプション：KakaoTalk（韓国）· WhatsApp（海外）ボタン連携<br>• 1年パス 年額 US$59（約33%オフ）· 🤖 自由質問AI 月1,000回込み","c":"🎁 無料プレビューを申し込む →","k":"9800 月額 サブスク チャットボット 価格 79000 59 1年 年額 年パス"},"p2":{"t":"2万ウォンのデジタル名刺·リンクハブ","b":"<b>セルフ入門キット · ₩20,000</b>（税別）<br>• 15言語デジタル名刺 + 5リンク統合ハブ 1+1<br>• .vcf 連絡先保存 · QRコード · 自分で設定する入門商品<br>• 99,000ウォンの1号スターターへアップグレードすると20,000ウォンを差し引きます","c":"2万ウォンの名刺·ハブを見る →","k":"2万 20000 名刺 ハブ リンク"},"c2":{"t":"🌍 15言語・海外展開","s":"言語の自動切替 · KakaoTalk·WhatsApp連携 · 🎙️音声·🔊読み上げ","i":"海外からの訪問者対応の機能を下からお選びください。","k":"15言語 海外 輸出 グローバル 翻訳 言語"},"g1":{"t":"言語の自動切替（15言語）","b":"訪問者のブラウザ言語を自動で判定し、15言語ですぐにご案内します — 韓国語·英語·日本語·中国語·スペイン語·フランス語·ヒンディー語·ドイツ語·アラビア語·ポルトガル語·イタリア語·タイ語·インドネシア語·ベトナム語·オランダ語。<br>• 訪問者が自分で言語を選ぶこともできます。<br>• アラビア語（RTL）表示にも対応します。","c":"🌐 デモで言語を切り替えてみる →","k":"15言語 言語 切替 翻訳 自動"},"g2":{"t":"KakaoTalk·WhatsApp連携","b":"KakaoTalk（韓国）· WhatsApp（海外）のボタン連携は、ご希望により<b>無料オプション</b>で追加します。<br>• チャットボットで始まった会話がKakaoTalk·WhatsAppでそのまま続きます。<br>• チャンネル·アカウントはお客様名義で開設されている必要があります。<br>• リアルタイムチャット（Tawk.to）とメール自動受付は基本で含まれます。","c":"無料オプションで申し込む →","k":"カカオトーク カカオ whatsapp 連携 チャット"},"g3":{"t":"🎙️ 音声質問 · 🔊 読み上げ","b":"タイピングなしで声で質問し、回答を音声で聞けます。<br>• ブラウザ内蔵の音声認識（Web Speech API）と読み上げ機能を使います。<br>• 音声認識に対応しないアプリ内ブラウザでは、自動的にキーボード入力に切り替わります。","c":"🎙️ デモで声で質問してみる →","k":"音声 読み上げ マイク ボイス"},"c3":{"t":"🎁 無料プレビュー","s":"申込手順 · コード1行設置 · 決済·返金","i":"無料プレビューで無料プレビューで先に試す方法を下からお選びください。","k":"0円 7日 無料 体験 トライアル"},"t1":{"t":"申込手順（4ステップ）","b":"<b>無料プレビュー・無料プレビューを見る</b><br>① 30秒の申込書 — 業種とサイトURLだけ<br>② 担当者がメール・チャットで無料プレビューリンクと設置方法をご案内<br>③ コード1行を貼って7日そのまま使用<br>④ 気に入ったら1ヶ月9,800ウォン・6ヶ月54,000ウォン・1年79,000ウォンから決済","c":"🎁 無料プレビューを申し込む →","k":"申込 手順 方法 体験 7日"},"t2":{"t":"コード1行の設置","b":"<b>設置コードは1行です。</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• HTMLコードを1行入れられるサイト（ショップ·病院·スクール·ブランドサイト）ならどこでも設置できます。<br>• お使いのビルダーやプラットフォームを教えていただければ、設置方法をあわせてご案内します。","c":"設置方法を見る →","k":"コード 設置 スクリプト script"},"t3":{"t":"決済·返金のご案内","b":"• 韓国 — 口座振込（Kバンク）またはスマートストア（申込後にリンク案内）・税金計算書発行（事業者番号 601-03-37655）<br>• 海外 — PayPal(USD)・1ヶ月 US$7・6ヶ月 US$40・1年 US$59<br>• コード・設置を受け取る前は全額返金可能。納品後は当社の制作ミスと誤リンクを無償修正します。<br>• すべて税別価格です。","c":"価格表を見る →","k":"決済 返金 振込 ペイパル 請求書"},"c4":{"t":"💬 1:1担当者·メール連絡","s":"お問い合わせ記入 · よくある質問","i":"担当者への連絡方法を下からお選びください。","k":"問い合わせ 担当者 連絡 メール サポート"},"h1":{"t":"今すぐ問い合わせる","b":"申込フォームを残していただければ、担当者がメール·チャットで返信します。<br>• 返信時間：平日 09:00–22:00（KST）· 週末·夜間の受付も順番に返信します。<br>• お急ぎの場合は shortsevolve.ai@gmail.com までメールしてください。","c":"📝 30秒の問い合わせフォームへ →","k":"問い合わせ メール 連絡 フォーム"},"h2":{"t":"よくある質問","b":"• <b>本当に15言語で答えますか？</b> — はい、ブラウザ言語を自動で検出し15言語に切り替わります。<br>• <b>AIが自分で答えを作るチャットボットですか？</b> — ボタンやキーワードで答えられる質問は0円で案内し、自由質問だけをAIがサイトのマニュアルをもとに月1,000回まで答えます。マニュアルにない質問はリアルタイムチャット・メール・KakaoTalkで担当者につなぎます。<br>• <b>返金はどうなりますか？</b> — コード·設置の前は全額返金が可能です。<br>• その他の質問10件は下のFAQで確認できます。","c":"よくある質問を見る →","k":"faq 質問 返金"}},"zh":{"ui":{"online":"在线 · 几秒内回复","back":"⬅️ 返回","home":"🏠 回到首页","reco":"没找到相关答案。您要找的是下面哪一项？","typing":"正在准备回答","step":"第 {n}/{total} 步","hint":"请在下方选择。","ph":"有问题请随时问我","send":"发送","crumbHome":"首页","after":"已回到首页。请在下方重新选择。"},"c1":{"t":"🏷️ 产品·价格介绍","s":"9,800韩元聊天机器人 · 2万韩元名片·链接中心","i":"请选择您想了解价格和配置的产品。","k":"价格 费用 产品 套餐 聊天机器人 名片 链接"},"p1":{"t":"月费9,800韩元聊天机器人","b":"<b>月度订阅 · ₩9,800/月</b>（不含税）<br>• 0元预付款 · 先免费免费预览，满意再付款<br>• 15种语言三合一 — 自动应答聊天机器人 · 实时聊天 · 邮件自动接收<br>• 品牌专属FAQ 15条 · 一行代码安装 · 🎙️语音提问 · 🔊朗读回答<br>• 免费选项：KakaoTalk（韩国）· WhatsApp（海外）按钮连接<br>• 1 年会员 US$59/年（约33%优惠）· 🤖 自由提问 AI 每月 1,000 次","c":"🎁 申请7天免费试用 →","k":"9800 月费 订阅 聊天机器人 价格 79000 59 1年 年费 会员"},"p2":{"t":"2万韩元电子名片·链接页","b":"<b>自助入门套装 · ₩20,000</b>（不含税）<br>• 15种语言电子名片 + 5链接整合页 1+1<br>• .vcf 保存联系人 · 二维码 · 自己动手设置的入门产品<br>• 升级到99,000韩元的1号起步版可抵扣20,000韩元","c":"查看2万韩元名片·链接页 →","k":"2万 20000 名片 链接 链接页"},"c2":{"t":"🌍 15种语言·海外出口","s":"自动切换语言 · KakaoTalk·WhatsApp连接 · 🎙️语音·🔊朗读","i":"请选择您想了解的海外访客接待功能。","k":"15种语言 海外 出口 全球 翻译 语言"},"g1":{"t":"自动切换语言（15种语言）","b":"自动识别访客的浏览器语言，用15种语言即时解答 — 韩语·英语·日语·中文·西班牙语·法语·印地语·德语·阿拉伯语·葡萄牙语·意大利语·泰语·印度尼西亚语·越南语·荷兰语。<br>• 访客也可以自己选择语言。<br>• 支持阿拉伯语（RTL）显示。","c":"🌐 在演示中切换语言看看 →","k":"15种语言 语言 切换 翻译 自动"},"g2":{"t":"KakaoTalk·WhatsApp连接","b":"KakaoTalk（韩国）· WhatsApp（海外）按钮连接可按需作为<b>免费选项</b>添加。<br>• 在聊天机器人中开始的对话可在KakaoTalk·WhatsApp中继续。<br>• 渠道·账号需以客户名义开通。<br>• 实时聊天（Tawk.to）和邮件自动接收默认包含。","c":"申请免费选项 →","k":"kakao whatsapp 连接 实时聊天"},"g3":{"t":"🎙️ 语音提问 · 🔊 朗读","b":"不用打字，用语音提问，还能听回答朗读。<br>• 使用浏览器内置的语音识别（Web Speech API）和朗读功能。<br>• 在不支持语音识别的应用内浏览器中会自动切换为打字输入。","c":"🎙️ 在演示中用语音提问 →","k":"语音 朗读 麦克风 声音"},"c3":{"t":"🎁 0元预付款 · 免费预览","s":"申请流程 · 一行代码安装 · 付款·退款","i":"请选择0元预付款、免费预览的方法。","k":"0元 7天 免费 体验 试用"},"t1":{"t":"申请流程（4步）","b":"<b>免费预览</b><br>① 30秒申请表 — 只填行业和网站地址<br>② 我们通过邮件·聊天发送免费预览链接和安装方法<br>③ 粘贴一行代码，直接使用7天<br>④ 满意后从1个月9,800韩元·6个月54,000韩元·1年79,000韩元中付款","c":"🎁 申请7天免费试用 →","k":"申请 流程 方法 免费预览"},"t2":{"t":"一行代码安装","b":"<b>安装代码只有一行。</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• 只要能粘贴一行HTML代码的网站（商城·医院·学院·品牌官网）都可以安装。<br>• 告诉我们您使用的建站工具或平台，我们会一起指导安装方法。","c":"查看安装方法 →","k":"代码 安装 脚本 script"},"t3":{"t":"付款·退款说明","b":"• 韩国 — 银行转账（K银行）或SmartStore（申请后发送链接）· 可开发票（营业执照号 601-03-37655）<br>• 海外 — PayPal(USD) · 1个月 US$7 · 6个月 US$40 · 1年 US$59<br>• 获取代码和安装前可全额退款。交付后我方制作错误和错误链接免费修正。<br>• 所有价格不含税。","c":"查看价格表 →","k":"付款 退款 转账 paypal 发票"},"c4":{"t":"💬 1:1负责人·邮件联系","s":"直接留言 · 常见问题","i":"请选择联系负责人的方式。","k":"咨询 负责人 联系 邮件 客服"},"h1":{"t":"直接留言","b":"留下申请表后，负责人会通过邮件·聊天回复。<br>• 回复时间：工作日 09:00–22:00（KST）· 周末·夜间留言也会按顺序回复。<br>• 着急请发邮件至 shortsevolve.ai@gmail.com。","c":"📝 填写30秒留言表 →","k":"咨询 邮件 联系 表单"},"h2":{"t":"常见问题","b":"• <b>真的能用15种语言回答吗？</b> — 是的，自动识别浏览器语言并切换为15种语言。<br>• <b>是AI自己生成答案的聊天机器人吗？</b> — 能用按钮或关键词回答的问题 0 元引导；只有自由提问才由 AI 根据客户手册每月最多回答 1,000 次。手册里没有的问题会通过实时聊天·邮件·KakaoTalk 转给负责人。<br>• <b>退款怎么办理？</b> — 在收到代码·安装之前可全额退款。<br>• 其他10个问题可在下方FAQ查看。","c":"查看常见问题 →","k":"faq 问题 退款"}},"es":{"ui":{"online":"En línea · responde en segundos","back":"⬅️ Atrás","home":"🏠 Volver al inicio","reco":"No lo encontré al instante. ¿Buscabas alguna de estas opciones?","typing":"Preparando la respuesta","step":"Paso {n} de {total}","hint":"Elige lo que necesitas abajo.","ph":"Pregunta lo que quieras","send":"Enviar","crumbHome":"Inicio","after":"Has vuelto al inicio. Elige de nuevo abajo."},"c1":{"t":"🏷️ Productos y precios","s":"Chatbot $7 · tarjeta·hub $19","i":"Elige el producto sobre el que quieres saber el precio y el contenido.","k":"precio precios producto paquete plan chatbot tarjeta hub instalación"},"p1":{"t":"Chatbot por suscripción mensual (US$7)","b":"<b>Suscripción mensual · US$7/mes</b> (sin IVA)<br>• Vista previa gratis y luego pagass<br>• 3 en 1 en 15 idiomas — chatbot de respuesta automática · chat en vivo · recepción automática de correos<br>• 15 preguntas frecuentes de tu marca · instalación con una línea de código · 🎙️ preguntas por voz · 🔊 lectura de respuestas<br>• Opción gratuita: botón de KakaoTalk (Corea) · WhatsApp (internacional)<br>• Pase de 1 año US$59/año (~33 % de descuento) · 🤖 IA para preguntas libres hasta 1.000/mes","c":"🎁 Empezar mi vista previa gratis →","k":"7 9800 mensual suscripción chatbot precio 59 79000 anual año pase"},"p2":{"t":"Tarjeta digital y link hub (US$19)","b":"<b>Kit inicial autogestionado · US$19</b> (sin IVA)<br>• Tarjeta digital en 15 idiomas + link hub de 5 enlaces 1+1<br>• Guardar contacto .vcf · código QR · producto inicial para configurar tú mismo<br>• Si subes al Starter n.º 1 de US$75 se descuentan US$19","c":"Ver la tarjeta y link hub →","k":"tarjeta hub enlaces 19 20000"},"c2":{"t":"🌍 15 idiomas y exportación","s":"Cambio automático de idioma · KakaoTalk·WhatsApp · 🎙️voz·🔊lectura","i":"Elige la función para visitantes internacionales que quieres conocer.","k":"15 idiomas global exportación idioma traducción"},"g1":{"t":"Cambio automático de idioma (15 idiomas)","b":"Detectamos el idioma del navegador del visitante y respondemos al instante en 15 idiomas: coreano, inglés, japonés, chino, español, francés, hindi, alemán, árabe, portugués, italiano, tailandés, indonesio, vietnamita y neerlandés.<br>• El visitante también puede elegir el idioma.<br>• Se admite la vista en árabe (RTL).","c":"🌐 Probar el cambio de idioma en la demo →","k":"15 idiomas idioma cambio traducción automático"},"g2":{"t":"Conexión con KakaoTalk · WhatsApp","b":"La conexión del botón de KakaoTalk (Corea) y WhatsApp (internacional) es una <b>opción gratuita</b> si la solicitas.<br>• La conversación que empieza en el chatbot continúa en KakaoTalk o WhatsApp.<br>• El canal y la cuenta deben abrirse a nombre del cliente.<br>• El chat en vivo (Tawk.to) y la recepción automática de correos están incluidos.","c":"Solicitar la opción gratuita →","k":"kakaotalk whatsapp chat en vivo conexión"},"g3":{"t":"🎙️ Preguntas por voz · 🔊 lectura","b":"Pregunta hablando sin escribir y escucha la respuesta en voz alta.<br>• Usa el reconocimiento de voz del navegador (Web Speech API) y la lectura en voz alta.<br>• En navegadores integrados sin reconocimiento de voz cambia automáticamente a escritura.","c":"🎙️ Preguntar por voz en la demo →","k":"voz hablar micrófono lectura audio"},"c3":{"t":"🎁 Vista previa gratis · vista previa gratis","s":"Cómo solicitarla · instalación en una línea · pago y reembolso","i":"Elige cómo quieres probarlo primero durante 7 días.","k":"gratis vista previa gratis 0"},"t1":{"t":"Cómo solicitarla (4 pasos)","b":"<b>Vista previa gratis · prueba primero 7 días</b><br>① Formulario de 30 segundos — solo su sector y dirección web<br>② Le enviamos por correo o chat el enlace de vista previa gratis y la guía<br>③ Pegue una línea de código y úselo 7 días<br>④ Si le gusta, pague 1 mes $7, 6 meses $40 o 1 año $59","c":"🎁 Empezar mi vista previa gratis →","k":"solicitar pasos cómo prueba 72"},"t2":{"t":"Instalación con una línea de código","b":"<b>El código de instalación es una línea.</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• Funciona en cualquier sitio donde puedas pegar una línea de HTML (tiendas, clínicas, academias, webs de marca).<br>• Dinos qué constructor o plataforma usas y te guiamos con la instalación.","c":"Ver la guía de instalación →","k":"código instalación script línea"},"t3":{"t":"Pago y reembolsos","b":"• Corea — transferencia bancaria (K bank) o SmartStore (enlace tras solicitar) · factura (n.º de empresa 601-03-37655)<br>• Global — PayPal (USD) · 1 mes US$7 · 6 meses US$40 · 1 año US$59<br>• Reembolso total antes de entregar el código y la instalación. Después, los errores nuestros y enlaces rotos se corrigen gratis.<br>• Precios sin IVA.","c":"Ver la lista de precios →","k":"pago reembolso paypal banco factura"},"c4":{"t":"💬 Contacto 1:1 · correo","s":"Dejar un mensaje · preguntas frecuentes","i":"Elige cómo quieres contactar con nuestro equipo.","k":"contacto equipo mensaje correo soporte"},"h1":{"t":"Dejar un mensaje ahora","b":"Déjanos el formulario y nuestro equipo responde por correo o chat.<br>• Horario de respuesta: lun–vie 09:00–22:00 (KST) · los mensajes de fin de semana y noche se responden por orden.<br>• Si tienes prisa, escribe a shortsevolve.ai@gmail.com.","c":"📝 Escribir un mensaje de 30 segundos →","k":"contacto mensaje formulario correo"},"h2":{"t":"Preguntas frecuentes","b":"• <b>¿De verdad responde en 15 idiomas?</b> — Sí, detecta el idioma del navegador y cambia automáticamente.<br>• <b>¿Es un chatbot en el que la IA escribe las respuestas?</b> — Lo que responden los botones o palabras clave se guía a $0; solo las preguntas libres las contesta la IA a partir del manual de tu sitio, hasta 1.000 al mes. Lo que no está en el manual pasa a chat en vivo, correo o KakaoTalk.<br>• <b>¿Cómo funcionan los reembolsos?</b> — Reembolso total antes de recibir el código y la instalación.<br>• Otras 10 preguntas están en las preguntas frecuentes de abajo.","c":"Abrir las preguntas frecuentes →","k":"faq preguntas reembolso"}},"fr":{"ui":{"online":"En ligne · réponse en quelques secondes","back":"⬅️ Retour","home":"🏠 Revenir au début","reco":"Je n'ai pas trouvé tout de suite. Cherchiez-vous l'une de ces options ?","typing":"Je prépare la réponse","step":"Étape {n} sur {total}","hint":"Choisissez ci-dessous.","ph":"Posez votre question librement","send":"Envoyer","crumbHome":"Début","after":"Vous êtes revenu au début. Choisissez à nouveau ci-dessous."},"c1":{"t":"🏷️ Produits et prix","s":"Chatbot 7 $ · carte·hub 19 $","i":"Choisissez le produit dont vous voulez connaître le prix et le contenu.","k":"prix tarif produit offre forfait chatbot carte hub installation"},"p1":{"t":"Chatbot par abonnement mensuel (US$7)","b":"<b>Abonnement mensuel · US$7/mois</b> (hors TVA)<br>• Aperçu gratuit, puis vous payez<br>• 3 en 1 en 15 langues — chatbot à réponse automatique · chat en direct · réception automatique des e-mails<br>• 15 FAQ de votre marque · installation en une ligne de code · 🎙️ questions vocales · 🔊 lecture des réponses<br>• Option gratuite : bouton KakaoTalk (Corée) · WhatsApp (international)<br>• Pass 1 an US$59/an (≈ 33 % de réduction) · 🤖 IA pour questions libres jusqu'à 1 000/mois","c":"🎁 Commencer mon aperçu gratuit →","k":"7 9800 mensuel abonnement chatbot prix 59 79000 annuel an pass"},"p2":{"t":"Carte digitale et link hub (US$19)","b":"<b>Kit d'entrée en autonomie · US$19</b> (hors TVA)<br>• Carte digitale en 15 langues + link hub de 5 liens 1+1<br>• Enregistrement du contact .vcf · code QR · produit d'entrée à configurer soi-même<br>• Si vous passez au Starter n° 1 à US$75, US$19 sont déduits","c":"Voir la carte et le link hub →","k":"carte hub liens 19 20000"},"c2":{"t":"🌍 15 langues et export","s":"Changement automatique de langue · KakaoTalk·WhatsApp · 🎙️voix·🔊lecture","i":"Choisissez la fonction pour les visiteurs internationaux.","k":"15 langues export international langue traduction"},"g1":{"t":"Changement automatique de langue (15 langues)","b":"Nous détectons la langue du navigateur du visiteur et répondons aussitôt en 15 langues : coréen, anglais, japonais, chinois, espagnol, français, hindi, allemand, arabe, portugais, italien, thaï, indonésien, vietnamien et néerlandais.<br>• Le visiteur peut aussi choisir la langue lui-même.<br>• L'affichage en arabe (RTL) est pris en charge.","c":"🌐 Essayer le changement de langue dans la démo →","k":"15 langues langue changement traduction automatique"},"g2":{"t":"Lien KakaoTalk · WhatsApp","b":"Le bouton KakaoTalk (Corée) et WhatsApp (international) est une <b>option gratuite</b> sur demande.<br>• La conversation commencée dans le chatbot continue dans KakaoTalk ou WhatsApp.<br>• Le canal et le compte doivent être ouverts au nom du client.<br>• Le chat en direct (Tawk.to) et la réception automatique des e-mails sont inclus.","c":"Demander l'option gratuite →","k":"kakaotalk whatsapp chat en direct lien"},"g3":{"t":"🎙️ Questions vocales · 🔊 lecture","b":"Posez votre question à la voix sans taper, et écoutez la réponse lue à haute voix.<br>• Utilise la reconnaissance vocale intégrée du navigateur (Web Speech API) et la lecture.<br>• Dans les navigateurs intégrés sans reconnaissance vocale, le clavier est proposé automatiquement.","c":"🎙️ Poser une question à la voix dans la démo →","k":"voix micro lecture audio"},"c3":{"t":"🎁 Aperçu gratuit · aperçu gratuit","s":"Comment demander · installation en une ligne · paiement et remboursement","i":"Choisissez comment l'essayer d'abord pendant 7 jours.","k":"gratuit aperçu gratuit 0"},"t1":{"t":"Comment demander (4 étapes)","b":"<b>Aperçu gratuit · essayez d'abord 7 jours</b><br>① Formulaire de 30 secondes — secteur et adresse du site<br>② Nous vous envoyons le lien d'aperçu gratuit et le guide par e-mail ou chat<br>③ Collez une ligne de code et utilisez-le 7 jours<br>④ Si cela vous plaît, payez 1 mois 7 $, 6 mois 40 $ ou 1 an 59 $","c":"🎁 Commencer mon aperçu gratuit →","k":"demander étapes comment essai 72"},"t2":{"t":"Installation en une ligne de code","b":"<b>Le code d'installation tient en une ligne.</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• Fonctionne sur tout site où vous pouvez coller une ligne de HTML (boutiques, cliniques, écoles, sites de marque).<br>• Dites-nous quel constructeur ou plateforme vous utilisez et nous vous guidons.","c":"Voir le guide d'installation →","k":"code installation script ligne"},"t3":{"t":"Paiement et remboursements","b":"• Corée — virement bancaire (K bank) ou SmartStore (lien envoyé après demande) · facture (n° 601-03-37655)<br>• International — PayPal (USD) · 1 mois 7 $ · 6 mois 40 $ · 1 an 59 $<br>• Remboursement intégral avant la livraison du code et de l'installation. Après, nos erreurs et liens cassés sont corrigés gratuitement.<br>• Prix HT.","c":"Voir la grille tarifaire →","k":"paiement remboursement paypal banque facture"},"c4":{"t":"💬 Contact 1:1 · e-mail","s":"Laisser un message · questions fréquentes","i":"Choisissez comment joindre notre équipe.","k":"contact équipe message e-mail support"},"h1":{"t":"Laisser un message maintenant","b":"Laissez le formulaire et notre équipe répond par e-mail ou chat.<br>• Horaires : lun–ven 09:00–22:00 (KST) · les demandes du week-end et de la nuit sont traitées dans l'ordre.<br>• En urgence, écrivez à shortsevolve.ai@gmail.com.","c":"📝 Écrire un message de 30 secondes →","k":"contact message formulaire e-mail"},"h2":{"t":"Questions fréquentes","b":"• <b>Répond-il vraiment en 15 langues ?</b> — Oui, il détecte la langue du navigateur et bascule automatiquement.<br>• <b>Est-ce un chatbot où l'IA rédige les réponses ?</b> — Ce à quoi les boutons ou mots-clés peuvent répondre est guidé à 0 $ ; seules les questions libres sont traitées par l'IA à partir du manuel de votre site, jusqu'à 1 000 par mois. Ce qui n'y figure pas va au chat en direct, à l'e-mail ou à KakaoTalk.<br>• <b>Comment se passent les remboursements ?</b> — Remboursement intégral avant la livraison du code et de l'installation.<br>• Dix autres questions figurent dans la FAQ ci-dessous.","c":"Ouvrir la FAQ →","k":"faq questions remboursement"}},"hi":{"ui":{"online":"ऑनलाइन · कुछ सेकंड में जवाब","back":"⬅️ पीछे","home":"🏠 शुरुआत पर","reco":"मुझे तुरंत नहीं मिला। क्या आप इनमें से कोई एक ढूंढ रहे थे?","typing":"जवाब तैयार हो रहा है","step":"चरण {n}/{total}","hint":"नीचे से अपनी ज़रूरत चुनें।","ph":"जो चाहें खुलकर पूछिए","send":"भेजें","crumbHome":"शुरुआत","after":"आप शुरुआत पर वापस आ गए हैं। नीचे फिर से चुनें।"},"c1":{"t":"🏷️ उत्पाद · कीमत","s":"$7 चैटबॉट · $19 कार्ड·हब","i":"जिस उत्पाद की कीमत और जानकारी चाहिए, उसे नीचे चुनें।","k":"कीमत दाम उत्पाद पैकेज चैटबॉट कार्ड हब सेटअप"},"p1":{"t":"मासिक सदस्यता चैटबॉट (US$7)","b":"<b>मासिक सदस्यता · US$7/माह</b> (VAT अतिरिक्त)<br>• मुफ़्त प्रीव्यू · पहले 7 दिन मुफ़्त आज़माएँ, फिर भुगतान करें<br>• 15 भाषाओं में 3-इन-1 — ऑटो जवाब चैटबॉट · लाइव चैट · ईमेल ऑटो रिसेप्शन<br>• आपके ब्रांड के 15 FAQ · एक लाइन का इंस्टॉल कोड · 🎙️ आवाज़ से सवाल · 🔊 जवाब सुनें<br>• मुफ़्त विकल्प: KakaoTalk (कोरिया) · WhatsApp (दुनिया) बटन लिंक<br>• 1 वर्ष पास US$59/वर्ष (लगभग 33% छूट) · 🤖 फ्री-प्रश्न AI हर माह 1,000","c":"🎁 मेरा 7 दिन का ट्रायल शुरू करें →","k":"7 9800 मासिक सदस्यता चैटबॉट कीमत 59 79000 वार्षिक वर्ष पास"},"p2":{"t":"US$19 डिजिटल कार्ड और लिंक हब","b":"<b>सेल्फ स्टार्टर किट · US$19</b> (VAT अतिरिक्त)<br>• 15 भाषाओं का डिजिटल कार्ड + 5-लिंक हब 1+1<br>• .vcf संपर्क सेव · QR कोड · खुद सेट करने वाला शुरुआती उत्पाद<br>• US$75 वाले स्टार्टर नं. 1 में अपग्रेड करने पर US$19 घटा दिए जाते हैं","c":"US$19 कार्ड और हब देखें →","k":"कार्ड हब लिंक 19 20000"},"c2":{"t":"🌍 15 भाषाएँ · विदेशी बिक्री","s":"भाषा ऑटो बदलाव · KakaoTalk·WhatsApp लिंक · 🎙️आवाज़·🔊पढ़कर सुनाना","i":"विदेशी मेहमानों के लिए सुविधा नीचे से चुनें।","k":"15 भाषाएँ विदेश निर्यात भाषा अनुवाद"},"g1":{"t":"भाषा ऑटो बदलाव (15 भाषाएँ)","b":"हम विज़िटर के ब्राउज़र की भाषा पहचानकर 15 भाषाओं में तुरंत जवाब देते हैं — कोरियन, अंग्रेज़ी, जापानी, चीनी, स्पेनिश, फ़्रेंच, हिंदी, जर्मन, अरबी, पुर्तगाली, इतालवी, थाई, इंडोनेशियाई, वियतनामी और डच।<br>• विज़िटर खुद भी भाषा चुन सकता है।<br>• अरबी (RTL) दिखावट भी समर्थित है।","c":"🌐 डेमो में भाषा बदलकर देखें →","k":"15 भाषाएँ भाषा बदलाव अनुवाद"},"g2":{"t":"KakaoTalk · WhatsApp लिंक","b":"KakaoTalk (कोरिया) और WhatsApp (दुनिया) बटन लिंक चाहें तो <b>मुफ़्त विकल्प</b> के रूप में लगा देते हैं।<br>• चैटबॉट में शुरू हुई बातचीत KakaoTalk या WhatsApp में वैसे ही आगे बढ़ती है।<br>• चैनल और अकाउंट आपके नाम पर खुले होने चाहिए।<br>• लाइव चैट (Tawk.to) और ईमेल ऑटो रिसेप्शन पहले से शामिल हैं।","c":"मुफ़्त विकल्प के लिए आवेदन करें →","k":"kakaotalk whatsapp लाइव चैट लिंक"},"g3":{"t":"🎙️ आवाज़ से सवाल · 🔊 पढ़कर सुनाना","b":"बिना टाइप किए बोलकर पूछें और जवाब आवाज़ में सुनें।<br>• ब्राउज़र में बना स्पीच रिकग्निशन (Web Speech API) और पढ़कर सुनाने की सुविधा इस्तेमाल होती है।<br>• स्पीच रिकग्निशन न होने वाले इन-ऐप ब्राउज़र में अपने-आप टाइपिंग पर आ जाता है।","c":"🎙️ डेमो में बोलकर पूछें →","k":"आवाज़ माइक बोलना पढ़ना"},"c3":{"t":"🎁 मुफ़्त प्रीव्यू","s":"आवेदन प्रक्रिया · एक लाइन इंस्टॉल · भुगतान·रिफंड","i":"बिना अग्रिम भुगतान 7 दिन पहले आज़माने का तरीका चुनें।","k":"मुफ्त ट्रायल 7 दिन 0"},"t1":{"t":"आवेदन प्रक्रिया (4 चरण)","b":"<b>मुफ़्त प्रीव्यू · पहले 7 दिन आज़माएँ</b><br>① 30-सेकंड फ़ॉर्म — केवल उद्योग और साइट पता<br>② हम ईमेल/चैट से 72-घंटे ट्रायल लिंक और इंस्टॉल गाइड भेजते हैं<br>③ कोड की एक पंक्ति पेस्ट करें और 7 दिन उपयोग करें<br>④ पसंद आए तो $7/माह, 6 महीने $40 या 1 वर्ष $59 में भुगतान करें","c":"🎁 मेरा 7 दिन का ट्रायल शुरू करें →","k":"आवेदन चरण तरीका ट्रायल 72"},"t2":{"t":"एक लाइन का इंस्टॉल कोड","b":"<b>इंस्टॉल कोड सिर्फ़ एक लाइन है।</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• जहाँ HTML की एक लाइन डाल सकते हैं (शॉप, क्लिनिक, अकादमी, ब्रांड साइट), वहाँ काम करता है।<br>• आप कौन-सा बिल्डर या प्लेटफ़ॉर्म इस्तेमाल करते हैं बताएँ, हम इंस्टॉल में साथ चलेंगे।","c":"इंस्टॉल तरीका देखें →","k":"कोड इंस्टॉल स्क्रिप्ट लाइन"},"t3":{"t":"भुगतान · रिफंड","b":"• कोरिया — बैंक ट्रांसफर (K bank) या SmartStore (आवेदन के बाद लिंक) · टैक्स इनवॉइस (व्यवसाय नं. 601-03-37655)<br>• वैश्विक — PayPal (USD) · 1 महीना US$7 · 6 महीने US$40 · 1 वर्ष US$59<br>• कोड व इंस्टॉल मिलने से पहले पूरा रिफ़ंड। डिलीवरी के बाद हमारी गलतियाँ और टूटे लिंक मुफ़्त ठीक।<br>• सभी कीमतें टैक्स रहित।","c":"कीमत सूची देखें →","k":"भुगतान रिफंड paypal बैंक इनवॉइस"},"c4":{"t":"💬 1:1 टीम · ईमेल संपर्क","s":"सीधे संदेश छोड़ें · अक्सर पूछे सवाल","i":"टीम से संपर्क का तरीका नीचे से चुनें।","k":"संपर्क टीम संदेश ईमेल सपोर्ट"},"h1":{"t":"अभी संदेश छोड़ें","b":"फ़ॉर्म छोड़ जाएँ, टीम ईमेल या चैट से जवाब देगी।<br>• जवाब का समय: सोम–शुक्र 09:00–22:00 (KST) · वीकेंड और रात के संदेश भी क्रम से जवाब पाते हैं।<br>• जल्दी हो तो shortsevolve.ai@gmail.com पर ईमेल करें।","c":"📝 30 सेकंड का संदेश लिखें →","k":"संपर्क संदेश फ़ॉर्म ईमेल"},"h2":{"t":"अक्सर पूछे जाने वाले सवाल","b":"• <b>क्या सच में 15 भाषाओं में जवाब देता है?</b> — हाँ, ब्राउज़र की भाषा पहचानकर अपने-आप बदल जाता है।<br>• <b>क्या AI खुद जवाब बनाता है?</b> — बटन या कीवर्ड से मिलने वाले जवाब 0 लागत में दिखते हैं; सिर्फ़ मुक्त सवालों का जवाब AI आपकी साइट मैनुअल के आधार पर हर माह 1,000 तक देता है। मैनुअल से बाहर के सवाल लाइव चैट, ईमेल या KakaoTalk से टीम को जाते हैं।<br>• <b>रिफंड कैसे होता है?</b> — कोड और इंस्टॉल मिलने से पहले पूरा रिफंड होता है।<br>• बाकी 10 सवाल नीचे FAQ में हैं।","c":"अक्सर पूछे सवाल देखें →","k":"faq सवाल रिफंड"}},"de":{"ui":{"online":"Online · Antwort in Sekunden","back":"⬅️ Zurück","home":"🏠 Von vorn","reco":"Das habe ich nicht sofort gefunden. Meinten Sie eines davon?","typing":"Antwort wird vorbereitet","step":"Schritt {n} von {total}","hint":"Bitte unten auswählen.","ph":"Fragen Sie einfach drauflos","send":"Senden","crumbHome":"Start","after":"Sie sind wieder am Anfang. Bitte unten neu wählen."},"c1":{"t":"🏷️ Produkte & Preise","s":"7 $ Chatbot · 19 $ Karte·Hub","i":"Bitte wählen Sie das Produkt, dessen Preis und Umfang Sie wissen möchten.","k":"preis kosten produkt paket chatbot karte hub einrichtung"},"p1":{"t":"Monatsabo-Chatbot (US$7)","b":"<b>Monatsabo · US$7/Monat</b> (zzgl. MwSt.)<br>• Kostenlose Vorschau, dann bezahlen<br>• 15-sprachiges 3-in-1 — Chatbot mit automatischer Antwort · Live-Chat · automatischer E-Mail-Eingang<br>• 15 FAQ für Ihre Marke · Installation mit einer Codezeile · 🎙️ Sprachfragen · 🔊 Antworten vorlesen<br>• Kostenlose Option: KakaoTalk-Button (Korea) · WhatsApp (weltweit)<br>• 1-Jahres-Pass US$59/Jahr (ca. 33 % Rabatt) · 🤖 KI für freie Fragen bis 1.000/Monat","c":"🎁 kostenlose Vorschau starten →","k":"7 9800 monat abo chatbot preis 59 79000 jahr jahres pass"},"p2":{"t":"US$19 Digitalkarte & Link-Hub","b":"<b>Selbstbedienungs-Starterkit · US$19</b> (zzgl. MwSt.)<br>• 15-sprachige digitale Visitenkarte + 5-Link-Hub 1+1<br>• .vcf-Kontakt speichern · QR-Code · Einstiegsprodukt zum Selbst-Einrichten<br>• Beim Upgrade auf Starter Nr. 1 zu US$75 werden US$19 angerechnet","c":"Karte & Hub für US$19 ansehen →","k":"karte hub links 19 20000"},"c2":{"t":"🌍 15 Sprachen & Export","s":"Automatischer Sprachwechsel · KakaoTalk·WhatsApp · 🎙️Stimme·🔊Vorlesen","i":"Bitte wählen Sie die Funktion für internationale Besucher.","k":"15 sprachen export international sprache übersetzung"},"g1":{"t":"Automatischer Sprachwechsel (15 Sprachen)","b":"Wir erkennen die Browsersprache des Besuchers und antworten sofort in 15 Sprachen — Koreanisch, Englisch, Japanisch, Chinesisch, Spanisch, Französisch, Hindi, Deutsch, Arabisch, Portugiesisch, Italienisch, Thailändisch, Indonesisch, Vietnamesisch und Niederländisch.<br>• Besucher können die Sprache auch selbst wählen.<br>• Arabische Darstellung (RTL) wird unterstützt.","c":"🌐 Sprachwechsel in der Demo ausprobieren →","k":"15 sprachen sprache wechsel übersetzung"},"g2":{"t":"KakaoTalk · WhatsApp anbinden","b":"Die Button-Anbindung von KakaoTalk (Korea) und WhatsApp (weltweit) ist auf Wunsch eine <b>kostenlose Option</b>.<br>• Ein im Chatbot begonnenes Gespräch läuft in KakaoTalk oder WhatsApp weiter.<br>• Kanal und Konto müssen auf den Namen des Kunden eröffnet sein.<br>• Live-Chat (Tawk.to) und automatischer E-Mail-Eingang sind inklusive.","c":"Kostenlose Option anfragen →","k":"kakaotalk whatsapp live chat anbindung"},"g3":{"t":"🎙️ Sprachfragen · 🔊 Vorlesen","b":"Fragen Sie per Stimme ohne Tippen und lassen Sie die Antwort vorlesen.<br>• Nutzt die im Browser eingebaute Spracherkennung (Web Speech API) und Vorlesefunktion.<br>• In In-App-Browsern ohne Spracherkennung schaltet es automatisch auf Tippen um.","c":"🎙️ In der Demo per Stimme fragen →","k":"stimme sprache mikrofon vorlesen"},"c3":{"t":"🎁 Kostenlose Vorschau · kostenlose Vorschau","s":"Ablauf · Installation mit einer Codezeile · Zahlung & Erstattung","i":"Bitte wählen Sie, wie Sie es zuerst kostenlose Vorschau ansehen möchten.","k":"kostenlos test 7 Tage 0"},"t1":{"t":"Ablauf (4 Schritte)","b":"<b>0 $ vorab · erst kostenlose Vorschau ansehen</b><br>① 30-Sekunden-Formular — nur Branche und Website-Adresse<br>② Wir senden Ihnen den kostenlose Vorschaulink und die Anleitung per E-Mail oder Chat<br>③ Eine Codezeile einfügen und 7 Tage nutzen<br>④ Wenn es gefällt: 1 Monat 7 $, 6 Monate 40 $ oder 1 Jahr 59 $ zahlen","c":"🎁 kostenlose Vorschau starten →","k":"anfrage ablauf wie test 72"},"t2":{"t":"Installation mit einer Codezeile","b":"<b>Der Installationscode ist eine Zeile.</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• Funktioniert auf jeder Website, wo Sie eine Zeile HTML einfügen können (Shops, Kliniken, Akademien, Markenwebsites).<br>• Nennen Sie uns Ihren Builder oder Ihre Plattform — wir begleiten die Installation.","c":"Installationsanleitung ansehen →","k":"code installation skript zeile"},"t3":{"t":"Zahlung & Erstattung","b":"• Korea — Banküberweisung (K bank) oder SmartStore (Link nach Antrag) · Rechnung (Nr. 601-03-37655)<br>• Weltweit — PayPal (USD) · 1 Monat US$7 · 6 Monate US$40 · 1 Jahr US$59<br>• Volle Erstattung vor Lieferung von Code und Installation. Danach werden unsere Fehler und defekte Links kostenlos korrigiert.<br>• Alle Preise zzgl. MwSt.","c":"Preisliste ansehen →","k":"zahlung erstattung paypal bank rechnung"},"c4":{"t":"💬 1:1-Team · E-Mail","s":"Direkt Nachricht hinterlassen · Häufige Fragen","i":"Bitte wählen Sie, wie Sie unser Team erreichen möchten.","k":"kontakt team nachricht e-mail support"},"h1":{"t":"Jetzt Nachricht hinterlassen","b":"Hinterlassen Sie das Formular — unser Team antwortet per E-Mail oder Chat.<br>• Antwortzeiten: Mo–Fr 09:00–22:00 (KST) · Wochenend- und Nacht-Anfragen werden der Reihe nach beantwortet.<br>• Eilig? Schreiben Sie an shortsevolve.ai@gmail.com.","c":"📝 30-Sekunden-Nachricht schreiben →","k":"kontakt nachricht formular e-mail"},"h2":{"t":"Häufige Fragen","b":"• <b>Antwortet es wirklich in 15 Sprachen?</b> — Ja, es erkennt die Browsersprache und wechselt automatisch.<br>• <b>Schreibt eine KI die Antworten?</b> — Was Buttons oder Stichworte beantworten können, wird mit 0 $ geführt; nur freie Fragen beantwortet die KI anhand Ihres Site-Handbuchs, bis 1.000 pro Monat. Was nicht im Handbuch steht, geht an Live-Chat, E-Mail oder KakaoTalk.<br>• <b>Wie läuft die Erstattung?</b> — Vollständig vor Lieferung von Code und Installation.<br>• Zehn weitere Fragen finden Sie in der FAQ unten.","c":"FAQ öffnen →","k":"faq fragen erstattung"}},"ar":{"ui":{"online":"متصل الآن · يرد خلال ثوانٍ","back":"⬅️ السابق","home":"🏠 البدء من جديد","reco":"لم أجد ذلك فورًا. هل تقصد أحد هذه الخيارات؟","typing":"جارٍ تجهيز الإجابة","step":"الخطوة {n} من {total}","hint":"اختر ما تريد أدناه.","ph":"اسأل عن أي شيء براحتك","send":"إرسال","crumbHome":"البداية","after":"عدت إلى البداية. اختر مرة أخرى من الأسفل."},"c1":{"t":"🏷️ المنتجات والأسعار","s":"روبوت محادثة بـ7 دولار · بطاقة·مركز روابط بـ19 دولارًا","i":"اختر المنتج الذي تريد معرفة سعره ومحتواه.","k":"السعر الأسعار منتج باقة روبوت محادثة بطاقة مركز روابط إعداد"},"p1":{"t":"روبوت محادثة باشتراك شهري (US$7)","b":"<b>اشتراك شهري · US$7/شهر</b> (بدون ضريبة القيمة المضافة)<br>• 0 دولار مقدمًا · جرّبه 7 أيام ثم ادفع<br>• 3 في 1 بـ 15 لغة — روبوت رد آلي · دردشة مباشرة · استقبال بريد تلقائي<br>• 15 سؤالًا شائعًا لعلامتك · تركيب بسطر كود واحد · 🎙️ أسئلة صوتية · 🔊 قراءة الإجابات بصوت مسموع<br>• خيار مجاني: زر KakaoTalk (كوريا) · WhatsApp (العالم)<br>• بطاقة سنة واحدة US$59/سنة (خصم نحو 33%) · 🤖 ذكاء اصطناعي للأسئلة الحرة حتى 1,000 شهريًا","c":"🎁 ابدأ تجربتي المجانية 7 أيام →","k":"7 9800 شهري اشتراك روبوت محادثة سعر 59 79000 سنوي سنة بطاقة"},"p2":{"t":"بطاقة رقمية ومركز روابط (US$19)","b":"<b>حزمة بداية ذاتية · US$19</b> (بدون ضريبة)<br>• بطاقة رقمية بـ 15 لغة + مركز روابط من 5 روابط 1+1<br>• حفظ جهة الاتصال .vcf · رمز QR · منتج بداية تضبطه بنفسك<br>• عند الترقية إلى باقة البداية رقم 1 بـ US$75 يُخصم US$19","c":"شاهد البطاقة ومركز الروابط →","k":"بطاقة روابط مركز 19 20000"},"c2":{"t":"🌍 15 لغة والتصدير","s":"تبديل اللغة التلقائي · ربط KakaoTalk·WhatsApp · 🎙️صوت·🔊قراءة","i":"اختر الميزة الخاصة بالزوار الدوليين.","k":"15 لغة عالمي تصدير لغة ترجمة"},"g1":{"t":"تبديل اللغة التلقائي (15 لغة)","b":"نتعرّف على لغة متصفح الزائر ونرد فورًا بـ 15 لغة — الكورية والإنجليزية واليابانية والصينية والإسبانية والفرنسية والهندية والألمانية والعربية والبرتغالية والإيطالية والتايلاندية والإندونيسية والفيتنامية والهولندية.<br>• يمكن للزائر اختيار اللغة بنفسه.<br>• ندعم عرض العربية (RTL).","c":"🌐 جرّب تبديل اللغة في العرض التجريبي →","k":"15 لغة تبديل ترجمة تلقائي"},"g2":{"t":"ربط KakaoTalk · WhatsApp","b":"ربط زر KakaoTalk (كوريا) وWhatsApp (العالم) <b>خيار مجاني</b> عند الطلب.<br>• المحادثة التي تبدأ في الروبوت تكمل في KakaoTalk أو WhatsApp.<br>• يجب أن تُفتح القناة والحساب باسم العميل.<br>• الدردشة المباشرة (Tawk.to) واستقبال البريد التلقائي مشمولان أساسًا.","c":"اطلب الخيار المجاني →","k":"كاكاو واتساب دردشة مباشرة ربط"},"g3":{"t":"🎙️ أسئلة صوتية · 🔊 قراءة","b":"اسأل بصوتك دون كتابة، واستمع إلى الإجابة بصوت مسموع.<br>• يستخدم التعرّف على الصوت المدمج في المتصفح (Web Speech API) وقراءة النص.<br>• في المتصفحات المدمجة داخل التطبيقات التي لا تدعم الصوت يتحول تلقائيًا إلى الكتابة.","c":"🎙️ اسأل بصوتك في العرض التجريبي →","k":"صوت ميكروفون قراءة نطق"},"c3":{"t":"🎁 0 مقدمًا · معاينة مجانية","s":"خطوات الطلب · تركيب بسطر كود · الدفع والاسترداد","i":"اختر كيف تريد تجربته أولًا 7 أيام.","k":"مجاني معاينة مجانية صفر"},"t1":{"t":"خطوات الطلب (4 خطوات)","b":"<b>0 دولار مقدمًا · جرّب أولًا 7 أيام</b><br>① نموذج 30 ثانية — فقط المجال وعنوان الموقع<br>② نرسل لك رابط المعاينة مجانية ودليل الإعداد عبر البريد أو المحادثة<br>③ الصق سطرًا واحدًا من الكود واستخدمه 7 أيام<br>④ إن أعجبك ادفع: شهر $7 أو 6 أشهر $40 أو سنة $59","c":"🎁 ابدأ تجربتي المجانية 7 أيام →","k":"طلب خطوات طريقة تجربة 72"},"t2":{"t":"التركيب بسطر كود واحد","b":"<b>كود التركيب سطر واحد.</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• يعمل على أي موقع يمكنك لصق سطر HTML فيه (متاجر، عيادات، أكاديميات، مواقع علامات تجارية).<br>• أخبرنا بالمنصة التي تستخدمها ونرافقك في طريقة التركيب.","c":"شاهد طريقة التركيب →","k":"كود تركيب سكربت سطر"},"t3":{"t":"الدفع والاسترداد","b":"• كوريا — تحويل بنكي (K bank) أو SmartStore (رابط بعد الطلب) · فاتورة ضريبية (رقم 601-03-37655)<br>• عالميًا — PayPal (USD) · شهر US$7 · 6 أشهر US$40 · سنة US$59<br>• استرداد كامل قبل تسليم الكود والتركيب. بعد التسليم نصلح أخطاءنا والروابط المعطلة مجانًا.<br>• الأسعار دون ضريبة.","c":"شاهد قائمة الأسعار →","k":"دفع استرداد باي بال بنك فاتورة"},"c4":{"t":"💬 تواصل 1:1 · البريد","s":"اترك رسالة · الأسئلة الشائعة","i":"اختر كيف تريد التواصل مع فريقنا.","k":"تواصل فريق رسالة بريد دعم"},"h1":{"t":"اترك رسالة الآن","b":"اترك النموذج ويرد فريقنا عبر البريد أو الدردشة.<br>• أوقات الرد: الإثنين–الجمعة 09:00–22:00 (KST) · طلبات نهاية الأسبوع والليل تُجاب بالترتيب.<br>• إن كان الأمر عاجلًا راسلنا على shortsevolve.ai@gmail.com.","c":"📝 اكتب رسالة 30 ثانية →","k":"تواصل رسالة نموذج بريد"},"h2":{"t":"الأسئلة الشائعة","b":"• <b>هل يرد فعلًا بـ 15 لغة؟</b> — نعم، يتعرّف على لغة المتصفح ويبدّل تلقائيًا.<br>• <b>هل الذكاء الاصطناعي هو من يكتب الإجابات؟</b> — ما تجيب عنه الأزرار أو الكلمات المفتاحية يُعرض بـ 0 $، والذكاء الاصطناعي يجيب فقط عن الأسئلة الحرة اعتمادًا على دليل موقعك حتى 1,000 شهريًا. وما ليس في الدليل ينتقل إلى الدردشة المباشرة أو البريد أو KakaoTalk.<br>• <b>كيف يكون الاسترداد؟</b> — استرداد كامل قبل الكود والتركيب.<br>• تجد عشرة أسئلة أخرى في قسم الأسئلة الشائعة بالأسفل.","c":"افتح الأسئلة الشائعة →","k":"أسئلة شائعة استرداد"}},"pt":{"ui":{"online":"Online · responde em segundos","back":"⬅️ Voltar","home":"🏠 Do início","reco":"Não encontrei isso na hora. Você procurava uma destas opções?","typing":"Preparando a resposta","step":"Passo {n} de {total}","hint":"Escolha abaixo.","ph":"Pergunte o que quiser","send":"Enviar","crumbHome":"Início","after":"Você voltou ao início. Escolha de novo abaixo."},"c1":{"t":"🏷️ Produtos e preços","s":"Chatbot $7 · cartão·hub $19","i":"Escolha o produto cujo preço e conteúdo você quer conhecer.","k":"preço preços produto pacote plano chatbot cartão hub instalação"},"p1":{"t":"Chatbot por assinatura mensal (US$7)","b":"<b>Assinatura mensal · US$7/mês</b> (sem impostos)<br>• Prévia grátis e depois paga<br>• 3 em 1 em 15 idiomas — chatbot de resposta automática · chat ao vivo · recebimento automático de e-mails<br>• 15 perguntas frequentes da sua marca · instalação com uma linha de código · 🎙️ perguntas por voz · 🔊 leitura das respostas<br>• Opção gratuita: botão KakaoTalk (Coreia) · WhatsApp (internacional)<br>• Passe de 1 ano US$59/ano (≈ 33% de desconto) · 🤖 IA para perguntas livres até 1.000/mês","c":"🎁 Começar meu prévia grátis →","k":"7 9800 mensal assinatura chatbot preço 59 79000 anual ano passe"},"p2":{"t":"Cartão digital e link hub (US$19)","b":"<b>Kit inicial autogerenciado · US$19</b> (sem impostos)<br>• Cartão digital em 15 idiomas + link hub de 5 links 1+1<br>• Salvar contato .vcf · código QR · produto inicial para configurar sozinho<br>• Ao subir para o Starter nº 1 de US$75 são descontados US$19","c":"Ver o cartão e o link hub →","k":"cartão hub links 19 20000"},"c2":{"t":"🌍 15 idiomas e exportação","s":"Troca automática de idioma · KakaoTalk·WhatsApp · 🎙️voz·🔊leitura","i":"Escolha o recurso para visitantes internacionais.","k":"15 idiomas global exportação idioma tradução"},"g1":{"t":"Troca automática de idioma (15 idiomas)","b":"Detectamos o idioma do navegador do visitante e respondemos na hora em 15 idiomas — coreano, inglês, japonês, chinês, espanhol, francês, híndi, alemão, árabe, português, italiano, tailandês, indonésio, vietnamita e neerlandês.<br>• O visitante também pode escolher o idioma.<br>• O layout em árabe (RTL) é suportado.","c":"🌐 Testar a troca de idioma na demonstração →","k":"15 idiomas idioma troca tradução automática"},"g2":{"t":"Conexão KakaoTalk · WhatsApp","b":"A conexão do botão KakaoTalk (Coreia) e WhatsApp (internacional) é uma <b>opção gratuita</b> se solicitada.<br>• A conversa iniciada no chatbot continua no KakaoTalk ou WhatsApp.<br>• O canal e a conta devem ser abertos no nome do cliente.<br>• O chat ao vivo (Tawk.to) e o recebimento automático de e-mails estão incluídos.","c":"Solicitar a opção gratuita →","k":"kakaotalk whatsapp chat ao vivo conexão"},"g3":{"t":"🎙️ Perguntas por voz · 🔊 leitura","b":"Pergunte falando sem digitar e ouça a resposta em voz alta.<br>• Usa o reconhecimento de voz embutido no navegador (Web Speech API) e a leitura em voz alta.<br>• Em navegadores integrados sem reconhecimento de voz, muda sozinho para digitação.","c":"🎙️ Perguntar por voz na demonstração →","k":"voz microfone leitura áudio"},"c3":{"t":"🎁 Prévia grátis · prévia grátis","s":"Como pedir · instalação em uma linha · pagamento e reembolso","i":"Escolha como quer testar primeiro por 7 dias.","k":"grátis Veja a prévia grátis zero"},"t1":{"t":"Como pedir (4 passos)","b":"<b>Prévia grátis · teste primeiro 7 dias</b><br>① Formulário de 30 segundos — só o setor e o endereço do site<br>② Enviamos o link de prévia grátis e o guia por e-mail ou chat<br>③ Cole uma linha de código e use por 7 dias<br>④ Se gostar, pague 1 mês $7, 6 meses $40 ou 1 ano $59","c":"🎁 Começar meu prévia grátis →","k":"pedir passos como teste 72"},"t2":{"t":"Instalação com uma linha de código","b":"<b>O código de instalação é uma linha.</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• Funciona em qualquer site onde você possa colar uma linha de HTML (lojas, clínicas, escolas, sites de marca).<br>• Diga qual construtor ou plataforma você usa e orientamos a instalação.","c":"Ver o guia de instalação →","k":"código instalação script linha"},"t3":{"t":"Pagamento e reembolso","b":"• Coreia — transferência bancária (K bank) ou SmartStore (link após pedido) · nota fiscal (nº 601-03-37655)<br>• Global — PayPal (USD) · 1 mês US$7 · 6 meses US$40 · 1 ano US$59<br>• Reembolso total antes da entrega do código e instalação. Depois, nossos erros e links quebrados são corrigidos grátis.<br>• Preços sem impostos.","c":"Ver a tabela de preços →","k":"pagamento reembolso paypal banco nota fiscal"},"c4":{"t":"💬 Contato 1:1 · e-mail","s":"Deixar mensagem · perguntas frequentes","i":"Escolha como falar com nossa equipe.","k":"contato equipe mensagem e-mail suporte"},"h1":{"t":"Deixar uma mensagem agora","b":"Deixe o formulário e nossa equipe responde por e-mail ou chat.<br>• Horário de resposta: seg–sex 09:00–22:00 (KST) · pedidos de fim de semana e madrugada são respondidos em ordem.<br>• Se for urgente, escreva para shortsevolve.ai@gmail.com.","c":"📝 Escrever mensagem de 30 segundos →","k":"contato mensagem formulário e-mail"},"h2":{"t":"Perguntas frequentes","b":"• <b>Responde mesmo em 15 idiomas?</b> — Sim, detecta o idioma do navegador e troca automaticamente.<br>• <b>É um chatbot em que a IA escreve as respostas?</b> — O que os botões ou palavras-chave respondem é guiado a US$ 0; só as perguntas livres são respondidas pela IA com base no manual do seu site, até 1.000 por mês. O que não está no manual vai para chat ao vivo, e-mail ou KakaoTalk.<br>• <b>Como é o reembolso?</b> — Total antes de receber o código e a instalação.<br>• Mais dez perguntas estão nas perguntas frequentes abaixo.","c":"Abrir as perguntas frequentes →","k":"faq perguntas reembolso"}},"it":{"ui":{"online":"Online · risponde in pochi secondi","back":"⬅️ Indietro","home":"🏠 Da capo","reco":"Non l'ho trovato subito. Cercavi una di queste voci?","typing":"Sto preparando la risposta","step":"Passo {n} di {total}","hint":"Scegli qui sotto.","ph":"Chiedi pure quello che vuoi","send":"Invia","crumbHome":"Inizio","after":"Sei tornato all'inizio. Scegli di nuovo qui sotto."},"c1":{"t":"🏷️ Prodotti e prezzi","s":"Chatbot $7 · biglietto·hub $19","i":"Scegli il prodotto di cui vuoi sapere prezzo e contenuto.","k":"prezzo prezzi prodotto pacchetto piano chatbot biglietto hub installazione"},"p1":{"t":"Chatbot con abbonamento mensile (US$7)","b":"<b>Abbonamento mensile · US$7/mese</b> (IVA esclusa)<br>• Anteprima gratuita · Vedi l'anteprima gratuita, poi paghi<br>• 3 in 1 in 15 lingue — chatbot a risposta automatica · chat dal vivo · ricezione automatica delle email<br>• 15 FAQ del tuo marchio · installazione con una riga di codice · 🎙️ domande vocali · 🔊 lettura delle risposte<br>• Opzione gratuita: pulsante KakaoTalk (Corea) · WhatsApp (internazionale)<br>• Pass 1 anno US$59/anno (≈ 33% di sconto) · 🤖 IA per domande libere fino a 1.000/mese","c":"🎁 Inizia la mia anteprima gratuita →","k":"7 9800 mensile abbonamento chatbot prezzo 59 79000 annuale anno pass"},"p2":{"t":"Biglietto da visita digitale e link hub (US$19)","b":"<b>Kit iniziale fai-da-te · US$19</b> (IVA esclusa)<br>• Biglietto digitale in 15 lingue + link hub da 5 link 1+1<br>• Salvataggio contatto .vcf · codice QR · prodotto iniziale da configurare da soli<br>• Passando allo Starter n. 1 da US$75 vengono scalati US$19","c":"Vedi il biglietto e il link hub →","k":"biglietto hub link 19 20000"},"c2":{"t":"🌍 15 lingue ed export","s":"Cambio lingua automatico · KakaoTalk·WhatsApp · 🎙️voce·🔊lettura","i":"Scegli la funzione per i visitatori internazionali.","k":"15 lingue globale export lingua traduzione"},"g1":{"t":"Cambio lingua automatico (15 lingue)","b":"Rileviamo la lingua del browser del visitatore e rispondiamo subito in 15 lingue — coreano, inglese, giapponese, cinese, spagnolo, francese, hindi, tedesco, arabo, portoghese, italiano, tailandese, indonesiano, vietnamita e olandese.<br>• Il visitatore può anche scegliere la lingua.<br>• Supportata la visualizzazione in arabo (RTL).","c":"🌐 Prova il cambio lingua nella demo →","k":"15 lingue lingua cambio traduzione automatico"},"g2":{"t":"Collegamento KakaoTalk · WhatsApp","b":"Il collegamento del pulsante KakaoTalk (Corea) e WhatsApp (internazionale) è un'<b>opzione gratuita</b> su richiesta.<br>• La conversazione iniziata nel chatbot continua su KakaoTalk o WhatsApp.<br>• Canale e account devono essere aperti a nome del cliente.<br>• Chat dal vivo (Tawk.to) e ricezione automatica delle email sono incluse.","c":"Richiedi l'opzione gratuita →","k":"kakaotalk whatsapp chat dal vivo collegamento"},"g3":{"t":"🎙️ Domande vocali · 🔊 lettura","b":"Fai la domanda a voce senza digitare e ascolta la risposta ad alta voce.<br>• Usa il riconoscimento vocale integrato nel browser (Web Speech API) e la lettura ad alta voce.<br>• Nei browser integrati senza riconoscimento vocale passa da solo alla digitazione.","c":"🎙️ Fai una domanda a voce nella demo →","k":"voce microfono lettura audio"},"c3":{"t":"🎁 Anteprima gratuita · anteprima gratuita","s":"Come richiedere · installazione in una riga · pagamento e rimborso","i":"Scegli come provarlo prima per 7 giorni.","k":"gratis anteprima gratuita zero"},"t1":{"t":"Come richiedere (4 passi)","b":"<b>Anteprima gratuita · prova prima 7 giorni</b><br>① Modulo di 30 secondi — solo settore e indirizzo del sito<br>② Ti inviamo il link di anteprima gratuita e la guida via e-mail o chat<br>③ Incolla una riga di codice e usalo per 7 giorni<br>④ Se ti piace, paga 1 mese $7, 6 mesi $40 o 1 anno $59","c":"🎁 Inizia la mia anteprima gratuita →","k":"richiedere passi come prova 72"},"t2":{"t":"Installazione con una riga di codice","b":"<b>Il codice di installazione è una riga.</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• Funziona su qualsiasi sito dove puoi incollare una riga di HTML (e-commerce, cliniche, scuole, siti di marca).<br>• Dicci quale builder o piattaforma usi e ti guidiamo nell'installazione.","c":"Vedi la guida all'installazione →","k":"codice installazione script riga"},"t3":{"t":"Pagamento e rimborsi","b":"• Corea — bonifico (K bank) o SmartStore (link dopo la richiesta) · fattura (n. 601-03-37655)<br>• Globale — PayPal (USD) · 1 mese US$7 · 6 mesi US$40 · 1 anno US$59<br>• Rimborso totale prima di codice e installazione. Dopo, i nostri errori e link rotti sono corretti gratis.<br>• Prezzi IVA esclusa.","c":"Vedi il listino →","k":"pagamento rimborso paypal banca fattura"},"c4":{"t":"💬 Contatto 1:1 · email","s":"Lascia un messaggio · domande frequenti","i":"Scegli come contattare il nostro team.","k":"contatto team messaggio email supporto"},"h1":{"t":"Lascia un messaggio adesso","b":"Lascia il modulo e il nostro team risponde via email o chat.<br>• Orari di risposta: lun–ven 09:00–22:00 (KST) · le richieste nel fine settimana e di notte ricevono risposta in ordine.<br>• Se hai fretta, scrivi a shortsevolve.ai@gmail.com.","c":"📝 Scrivi un messaggio di 30 secondi →","k":"contatto messaggio modulo email"},"h2":{"t":"Domande frequenti","b":"• <b>Risponde davvero in 15 lingue?</b> — Sì, rileva la lingua del browser e cambia automaticamente.<br>• <b>È un chatbot in cui l'IA scrive le risposte?</b> — Ciò che i pulsanti o le parole chiave sanno rispondere è guidato a 0 $; solo le domande libere sono risolte dall'IA in base al manuale del tuo sito, fino a 1.000 al mese. Ciò che non è nel manuale va a chat dal vivo, email o KakaoTalk.<br>• <b>Come funzionano i rimborsi?</b> — Totali prima di codice e installazione.<br>• Altre dieci domande sono nelle FAQ qui sotto.","c":"Apri le domande frequenti →","k":"faq domande rimborso"}},"th":{"ui":{"online":"ออนไลน์ · ตอบภายในไม่กี่วินาที","back":"⬅️ ย้อนกลับ","home":"🏠 เริ่มใหม่","reco":"ไม่พบสิ่งที่ถามทันที คุณกำลังมองหาหนึ่งในตัวเลือกนี้หรือไม่?","typing":"กำลังเตรียมคำตอบ","step":"ขั้นที่ {n}/{total}","hint":"เลือกจากด้านล่าง","ph":"ถามอะไรก็ได้ตามสบาย","send":"ส่ง","crumbHome":"หน้าแรก","after":"กลับมาที่หน้าแรกแล้ว เลือกใหม่อีกครั้งด้านล่าง"},"c1":{"t":"🏷️ สินค้า · ราคา","s":"แชตบอต $7 · นามบัตร·ฮับ $19","i":"เลือกสินค้าที่ต้องการทราบราคาและรายละเอียดด้านล่าง","k":"ราคา สินค้า แพ็กเกจ แชตบอต นามบัตร ฮับ ติดตั้ง"},"p1":{"t":"แชตบอตรายเดือน (US$7)","b":"<b>รายเดือน · US$7/เดือน</b> (ยังไม่รวม VAT)<br>• จ่ายล่วงหน้า 0 วอน · ทดดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย<br>• 3-in-1 รองรับ 15 ภาษา — แชตบอตตอบอัตโนมัติ · แชตสด · รับอีเมลอัตโนมัติ<br>• FAQ เฉพาะแบรนด์ 15 ข้อ · ติดตั้งด้วยโค้ด 1 บรรทัด · 🎙️ถามด้วยเสียง · 🔊อ่านคำตอบออกเสียง<br>• ตัวเลือกฟรี: ลิงก์ปุ่ม KakaoTalk (เกาหลี) · WhatsApp (ทั่วโลก)<br>• บัตร 1 ปี US$59/ปี (ลดประมาณ 33%) · 🤖 AI ตอบคำถามอิสระเดือนละ 1,000 ครั้ง","c":"🎁 เริ่มทดลองใช้ฟรี 7 วัน →","k":"7 9800 รายเดือน แชตบอต ราคา 59 79000 ปี รายปี บัตร"},"p2":{"t":"นามบัตรดิจิทัล + ลิงก์ฮับ (US$19)","b":"<b>ชุดเริ่มต้นตั้งเอง · US$19</b> (ยังไม่รวม VAT)<br>• นามบัตรดิจิทัล 15 ภาษา + ลิงก์ฮับรวม 5 ลิงก์ 1+1<br>• บันทึกผู้ติดต่อ .vcf · คิวอาร์โค้ด · สินค้าเริ่มต้นที่ตั้งค่าเองได้<br>• อัปเกรดเป็นสตาร์ทเตอร์หมายเลข 1 (US$75) จะหัก US$19 ออกให้","c":"ดูนามบัตรและลิงก์ฮับ →","k":"นามบัตร ฮับ ลิงก์ 19 20000"},"c2":{"t":"🌍 15 ภาษา · ส่งออกต่างประเทศ","s":"เปลี่ยนภาษาอัตโนมัติ · ลิงก์ KakaoTalk·WhatsApp · 🎙️เสียง·🔊อ่านออกเสียง","i":"เลือกฟีเจอร์สำหรับผู้เข้าชมต่างประเทศด้านล่าง","k":"15 ภาษา ต่างประเทศ ส่งออก ภาษา แปล"},"g1":{"t":"เปลี่ยนภาษาอัตโนมัติ (15 ภาษา)","b":"เราตรวจสอบภาษาของเบราว์เซอร์ผู้เข้าชมและตอบทันทีใน 15 ภาษา — เกาหลี อังกฤษ ญี่ปุ่น จีน สเปน ฝรั่งเศส ฮินดี เยอรมัน อาหรับ โปรตุเกส อิตาลี ไทย อินโดนีเซีย เวียดนาม และดัตช์<br>• ผู้เข้าชมเลือกภาษาเองได้<br>• รองรับหน้าจอภาษาอาหรับ (RTL)","c":"🌐 ลองเปลี่ยนภาษาในเดโม →","k":"15 ภาษา เปลี่ยนภาษา แปล"},"g2":{"t":"ลิงก์ KakaoTalk · WhatsApp","b":"ลิงก์ปุ่ม KakaoTalk (เกาหลี) และ WhatsApp (ทั่วโลก) เป็น<b>ตัวเลือกฟรี</b>เมื่อต้องการ<br>• การสนทนาที่เริ่มในแชตบอตจะต่อเนื่องใน KakaoTalk หรือ WhatsApp<br>• ช่องทางและบัญชีต้องเปิดในชื่อลูกค้า<br>• แชตสด (Tawk.to) และรับอีเมลอัตโนมัติรวมอยู่แล้ว","c":"สมัครตัวเลือกฟรี →","k":"kakao whatsapp แชตสด ลิงก์"},"g3":{"t":"🎙️ ถามด้วยเสียง · 🔊 อ่านออกเสียง","b":"ถามด้วยเสียงโดยไม่ต้องพิมพ์ และฟังคำตอบแบบอ่านออกเสียง<br>• ใช้การรู้จำเสียงในเบราว์เซอร์ (Web Speech API) และฟังก์ชันอ่านออกเสียง<br>• เบราว์เซอร์ในแอปที่ไม่รองรับเสียงจะสลับเป็นพิมพ์อัตโนมัติ","c":"🎙️ ลองถามด้วยเสียงในเดโม →","k":"เสียง ไมโครโฟน อ่าน พูด"},"c3":{"t":"🎁 จ่ายล่วงหน้า 0 วอน · ดูตัวอย่างฟรี","s":"ขั้นตอนสมัคร · ติดตั้งโค้ด 1 บรรทัด · ชำระเงิน·คืนเงิน","i":"เลือกวิธีทดลองใช้ฟรีก่อน 7 วันด้านล่าง","k":"ฟรี ดูตัวอย่างฟรี 0"},"t1":{"t":"ขั้นตอนสมัคร (4 ขั้น)","b":"<b>ดูตัวอย่างฟรีก่อน</b><br>① ฟอร์ม 30 วินาที — แค่ประเภทธุรกิจและที่อยู่เว็บ<br>② เราส่งลิงก์ดูตัวอย่างฟรีและวิธีติดตั้งทางอีเมล/แชต<br>③ วางโค้ด 1 บรรทัด ใช้ได้ 7 วัน<br>④ ชอบแล้วค่อยจ่าย 1 เดือน $7 · 6 เดือน $40 · 1 ปี $59","c":"🎁 เริ่มทดลองใช้ฟรี 7 วัน →","k":"สมัคร ขั้นตอน วิธี ทดลอง 72"},"t2":{"t":"ติดตั้งด้วยโค้ด 1 บรรทัด","b":"<b>โค้ดติดตั้งมีแค่บรรทัดเดียว</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• ใช้ได้กับทุกเว็บไซต์ที่วางโค้ด HTML 1 บรรทัดได้ (ร้านค้า คลินิก โรงเรียน เว็บแบรนด์)<br>• บอกผู้ให้บริการสร้างเว็บหรือแพลตฟอร์มที่ใช้ แล้วเราจะแนะนำวิธีติดตั้งให้","c":"ดูวิธีติดตั้ง →","k":"โค้ด ติดตั้ง สคริปต์ บรรทัด"},"t3":{"t":"การชำระเงิน · คืนเงิน","b":"• เกาหลี — โอนผ่านธนาคาร (K bank) หรือ SmartStore (ส่งลิงก์หลังสมัคร) · ออกใบกำกับภาษี (เลข 601-03-37655)<br>• ต่างประเทศ — PayPal (USD) · 1 เดือน US$7 · 6 เดือน US$40 · 1 ปี US$59<br>• คืนเงินเต็มก่อนส่งโค้ดและติดตั้ง หลังส่งมอบ แก้ไขข้อผิดพลาดและลิงก์เสียของเราฟรี<br>• ราคาไม่รวม VAT","c":"ดูตารางราคา →","k":"ชำระเงิน คืนเงิน paypal ธนาคาร"},"c4":{"t":"💬 ติดต่อ 1:1 · อีเมล","s":"ฝากข้อความ · คำถามที่พบบ่อย","i":"เลือกวิธีติดต่อทีมงานด้านล่าง","k":"ติดต่อ ทีม ข้อความ อีเมล ซัพพอร์ต"},"h1":{"t":"ฝากข้อความตอนนี้","b":"ฝากแบบฟอร์มไว้ ทีมงานจะตอบกลับทางอีเมลหรือแชต<br>• เวลาตอบกลับ: จ–ศ 09:00–22:00 (KST) · ข้อความช่วงสุดสัปดาห์และกลางคืนจะตอบตามลำดับ<br>• ถ้าเร่งด่วน ส่งอีเมลมาที่ shortsevolve.ai@gmail.com","c":"📝 เขียนข้อความ 30 วินาที →","k":"ติดต่อ ข้อความ แบบฟอร์ม อีเมล"},"h2":{"t":"คำถามที่พบบ่อย","b":"• <b>ตอบได้ 15 ภาษาจริงหรือ?</b> — ใช่ ตรวจภาษาของเบราว์เซอร์และเปลี่ยนอัตโนมัติ<br>• <b>เป็นแชตบอตที่ AI คิดคำตอบเองหรือ?</b> — คำถามที่ปุ่มหรือคีย์เวิร์ดตอบได้จะแนะนำด้วยต้นทุน 0 และเฉพาะคำถามอิสระ AI จึงตอบจากคู่มือเว็บของคุณเดือนละไม่เกิน 1,000 ครั้ง คำถามที่ไม่มีในคู่มือจะส่งต่อให้ทีมทางแชตสด อีเมล หรือ KakaoTalk<br>• <b>คืนเงินอย่างไร?</b> — คืนเต็มจำนวนก่อนได้รับโค้ดและติดตั้ง<br>• ดูคำถามอีก 10 ข้อได้ใน FAQ ด้านล่าง","c":"ดูคำถามที่พบบ่อย →","k":"faq คำถาม คืนเงิน"}},"id":{"ui":{"online":"Online · membalas dalam hitungan detik","back":"⬅️ Kembali","home":"🏠 Mulai dari awal","reco":"Saya belum menemukannya. Mungkin Anda mencari salah satu ini?","typing":"Sedang menyiapkan jawaban","step":"Langkah {n} dari {total}","hint":"Pilih di bawah.","ph":"Tanya apa saja dengan santai","send":"Kirim","crumbHome":"Awal","after":"Anda kembali ke awal. Silakan pilih lagi di bawah."},"c1":{"t":"🏷️ Produk & harga","s":"Chatbot $7 · kartu·hub $19","i":"Pilih produk yang ingin Anda ketahui harga dan isinya.","k":"harga produk paket chatbot kartu hub pemasangan"},"p1":{"t":"Chatbot langganan bulanan (US$7)","b":"<b>Langganan bulanan · US$7/bulan</b> (tanpa PPN)<br>• Pratinjau gratis · Lihat pratinjau gratis, lalu bayar<br>• 3-in-1 dalam 15 bahasa — chatbot jawab otomatis · live chat · penerimaan email otomatis<br>• 15 FAQ merek Anda · pemasangan satu baris kode · 🎙️ tanya dengan suara · 🔊 baca jawaban<br>• Opsi gratis: tombol KakaoTalk (Korea) · WhatsApp (global)<br>• Pass 1 Tahun US$59/tahun (diskon ~33%) · 🤖 AI pertanyaan bebas hingga 1.000/bulan","c":"🎁 Mulai pratinjau gratis →","k":"7 9800 bulanan langganan chatbot harga 59 79000 tahunan tahun pass"},"p2":{"t":"Kartu digital & link hub (US$19)","b":"<b>Kit pemula mandiri · US$19</b> (tanpa PPN)<br>• Kartu digital 15 bahasa + link hub 5 tautan 1+1<br>• Simpan kontak .vcf · kode QR · produk pemula yang diatur sendiri<br>• Naik ke Starter No. 1 seharga US$75, US$19 dipotong","c":"Lihat kartu & link hub →","k":"kartu hub tautan 19 20000"},"c2":{"t":"🌍 15 bahasa & ekspor","s":"Ganti bahasa otomatis · tautan KakaoTalk·WhatsApp · 🎙️suara·🔊baca","i":"Pilih fitur untuk pengunjung internasional di bawah.","k":"15 bahasa global ekspor bahasa terjemahan"},"g1":{"t":"Ganti bahasa otomatis (15 bahasa)","b":"Kami mendeteksi bahasa browser pengunjung dan menjawab seketika dalam 15 bahasa — Korea, Inggris, Jepang, Mandarin, Spanyol, Prancis, Hindi, Jerman, Arab, Portugis, Italia, Thai, Indonesia, Vietnam, dan Belanda.<br>• Pengunjung juga bisa memilih bahasanya sendiri.<br>• Tampilan bahasa Arab (RTL) didukung.","c":"🌐 Coba ganti bahasa di demo →","k":"15 bahasa ganti bahasa terjemahan otomatis"},"g2":{"t":"Tautan KakaoTalk · WhatsApp","b":"Tautan tombol KakaoTalk (Korea) dan WhatsApp (global) adalah <b>opsi gratis</b> bila diminta.<br>• Percakapan yang dimulai di chatbot berlanjut di KakaoTalk atau WhatsApp.<br>• Kanal dan akun harus dibuka atas nama pelanggan.<br>• Live chat (Tawk.to) dan penerimaan email otomatis sudah termasuk.","c":"Ajukan opsi gratis →","k":"kakaotalk whatsapp live chat tautan"},"g3":{"t":"🎙️ Tanya dengan suara · 🔊 baca","b":"Tanya dengan suara tanpa mengetik, dan dengarkan jawaban dibacakan.<br>• Memakai pengenalan suara bawaan browser (Web Speech API) dan fitur baca.<br>• Di browser dalam aplikasi tanpa pengenalan suara, otomatis beralih ke ketik.","c":"🎙️ Tanya dengan suara di demo →","k":"suara mikrofon baca audio"},"c3":{"t":"🎁 Pratinjau gratis · pratinjau gratis","s":"Cara mengajukan · pemasangan satu baris · pembayaran·refund","i":"Pilih cara mencobanya dulu selama 7 hari.","k":"gratis pratinjau gratis nol"},"t1":{"t":"Cara mengajukan (4 langkah)","b":"<b>Pratinjau gratis · Lihat pratinjau gratis</b><br>① Formulir 30 detik — cukup bidang usaha dan alamat situs<br>② Kami kirim tautan uji 7 hari dan panduan via email atau chat<br>③ Tempel satu baris kode dan pakai 7 hari<br>④ Jika cocok, bayar 1 bulan $7, 6 bulan $40, atau 1 tahun $59","c":"🎁 Mulai pratinjau gratis →","k":"ajukan langkah cara uji coba 72"},"t2":{"t":"Pemasangan satu baris kode","b":"<b>Kode pemasangan hanya satu baris.</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• Berfungsi di situs mana pun yang bisa menempel satu baris HTML (toko, klinik, kursus, situs merek).<br>• Sebutkan builder atau platform Anda dan kami pandu pemasangannya.","c":"Lihat panduan pemasangan →","k":"kode pemasangan skrip baris"},"t3":{"t":"Pembayaran & refund","b":"• Korea — transfer bank (K bank) atau SmartStore (tautan setelah mendaftar) · faktur pajak (no. 601-03-37655)<br>• Global — PayPal (USD) · 1 bulan US$7 · 6 bulan US$40 · 1 tahun US$59<br>• Refund penuh sebelum kode dan pemasangan dikirim. Setelahnya, kesalahan kami dan tautan rusak diperbaiki gratis.<br>• Semua harga belum termasuk PPN.","c":"Lihat daftar harga →","k":"pembayaran refund paypal bank faktur"},"c4":{"t":"💬 Kontak 1:1 · email","s":"Tinggalkan pesan · pertanyaan umum","i":"Pilih cara menghubungi tim kami.","k":"kontak tim pesan email dukungan"},"h1":{"t":"Tinggalkan pesan sekarang","b":"Tinggalkan formulir dan tim kami membalas lewat email atau chat.<br>• Jam balasan: Sen–Jum 09:00–22:00 (KST) · pesan akhir pekan dan malam dijawab berurutan.<br>• Kalau mendesak, email ke shortsevolve.ai@gmail.com.","c":"📝 Tulis pesan 30 detik →","k":"kontak pesan formulir email"},"h2":{"t":"Pertanyaan umum","b":"• <b>Benarkah menjawab dalam 15 bahasa?</b> — Ya, bahasa browser dideteksi dan diganti otomatis.<br>• <b>Apakah AI yang menulis jawabannya?</b> — Yang bisa dijawab tombol atau kata kunci dituntun dengan $0; hanya pertanyaan bebas yang dijawab AI berdasarkan manual situs Anda, hingga 1.000 per bulan. Yang di luar manual diteruskan ke live chat, email, atau KakaoTalk.<br>• <b>Bagaimana refund?</b> — Penuh sebelum kode dan pemasangan diterima.<br>• Sepuluh pertanyaan lain ada di FAQ di bawah.","c":"Buka pertanyaan umum →","k":"faq pertanyaan refund"}},"vi":{"ui":{"online":"Đang online · trả lời trong vài giây","back":"⬅️ Quay lại","home":"🏠 Về đầu","reco":"Tôi chưa tìm thấy ngay. Bạn đang tìm một trong các mục này phải không?","typing":"Đang chuẩn bị câu trả lời","step":"Bước {n}/{total}","hint":"Chọn bên dưới.","ph":"Cứ thoải mái đặt câu hỏi","send":"Gửi","crumbHome":"Đầu","after":"Bạn đã về đầu. Hãy chọn lại bên dưới."},"c1":{"t":"🏷️ Sản phẩm & giá","s":"Chatbot $7 · danh thiếp·hub $19","i":"Chọn sản phẩm bạn muốn biết giá và nội dung.","k":"giá sản phẩm gói chatbot danh thiếp hub cài đặt"},"p1":{"t":"Chatbot gói tháng (US$7)","b":"<b>Gói tháng · US$7/tháng</b> (chưa VAT)<br>• Xem trước miễn phí rồi mới trả<br>• 3-trong-1 15 ngôn ngữ — chatbot trả lời tự động · chat trực tuyến · nhận email tự động<br>• 15 FAQ riêng của thương hiệu · cài bằng 1 dòng mã · 🎙️ hỏi bằng giọng nói · 🔊 đọc câu trả lời<br>• Tùy chọn miễn phí: nút KakaoTalk (Hàn Quốc) · WhatsApp (quốc tế)<br>• Thẻ 1 năm US$59/năm (giảm ~33%) · 🤖 AI câu hỏi tự do tối đa 1.000/tháng","c":"🎁 Bắt đầu Xem trước miễn phí →","k":"7 9800 tháng gói chatbot giá 59 79000 năm thẻ"},"p2":{"t":"Danh thiếp số & link hub (US$19)","b":"<b>Bộ khởi đầu tự làm · US$19</b> (chưa VAT)<br>• Danh thiếp số 15 ngôn ngữ + link hub 5 liên kết 1+1<br>• Lưu danh bạ .vcf · mã QR · sản phẩm khởi đầu tự cài đặt<br>• Nâng lên Starter số 1 giá US$75 thì được trừ US$19","c":"Xem danh thiếp & link hub →","k":"danh thiếp hub liên kết 19 20000"},"c2":{"t":"🌍 15 ngôn ngữ & xuất khẩu","s":"Tự đổi ngôn ngữ · liên kết KakaoTalk·WhatsApp · 🎙️giọng nói·🔊đọc","i":"Chọn tính năng cho khách quốc tế bên dưới.","k":"15 ngôn ngữ toàn cầu xuất khẩu ngôn ngữ dịch"},"g1":{"t":"Tự động đổi ngôn ngữ (15 ngôn ngữ)","b":"Chúng tôi nhận diện ngôn ngữ trình duyệt của khách và trả lời ngay bằng 15 ngôn ngữ — Hàn, Anh, Nhật, Trung, Tây Ban Nha, Pháp, Hindi, Đức, Ả Rập, Bồ Đào Nha, Ý, Thái, Indonesia, Việt và Hà Lan.<br>• Khách cũng có thể tự chọn ngôn ngữ.<br>• Hỗ trợ hiển thị tiếng Ả Rập (RTL).","c":"🌐 Thử đổi ngôn ngữ trong bản demo →","k":"15 ngôn ngữ đổi ngôn ngữ dịch tự động"},"g2":{"t":"Liên kết KakaoTalk · WhatsApp","b":"Liên kết nút KakaoTalk (Hàn Quốc) và WhatsApp (quốc tế) là <b>tùy chọn miễn phí</b> khi có yêu cầu.<br>• Cuộc trò chuyện bắt đầu ở chatbot tiếp tục ngay trên KakaoTalk hoặc WhatsApp.<br>• Kênh và tài khoản phải mở dưới tên khách hàng.<br>• Chat trực tuyến (Tawk.to) và nhận email tự động đã có sẵn.","c":"Đăng ký tùy chọn miễn phí →","k":"kakaotalk whatsapp chat trực tuyến liên kết"},"g3":{"t":"🎙️ Hỏi bằng giọng nói · 🔊 đọc","b":"Hỏi bằng giọng nói không cần gõ và nghe câu trả lời được đọc lên.<br>• Dùng nhận dạng giọng nói tích hợp trong trình duyệt (Web Speech API) và đọc văn bản.<br>• Trình duyệt trong ứng dụng không hỗ trợ giọng nói sẽ tự chuyển sang gõ.","c":"🎙️ Hỏi bằng giọng nói trong demo →","k":"giọng nói micro đọc âm thanh"},"c3":{"t":"🎁 Xem trước miễn phí","s":"Quy trình đăng ký · cài 1 dòng mã · thanh toán·hoàn tiền","i":"Chọn cách dùng thử trước 7 ngày.","k":"miễn phí Xem trước miễn phí 0"},"t1":{"t":"Quy trình đăng ký (4 bước)","b":"<b>Xem trước miễn phí</b><br>① Biểu mẫu 30 giây — chỉ ngành nghề và địa chỉ web<br>② Chúng tôi gửi link Xem trước miễn phí và hướng dẫn qua email/chat<br>③ Dán một dòng mã và dùng 7 ngày<br>④ Ưng ý rồi thanh toán: 1 tháng $7, 6 tháng $40 hoặc 1 năm $59","c":"🎁 Bắt đầu Xem trước miễn phí →","k":"đăng ký bước cách dùng thử 72"},"t2":{"t":"Cài đặt bằng 1 dòng mã","b":"<b>Mã cài đặt chỉ 1 dòng.</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• Chạy trên mọi website có thể dán 1 dòng HTML (cửa hàng, phòng khám, trung tâm, site thương hiệu).<br>• Cho biết bạn dùng nền tảng nào, chúng tôi hướng dẫn cài đặt.","c":"Xem cách cài đặt →","k":"mã cài đặt script dòng"},"t3":{"t":"Thanh toán & hoàn tiền","b":"• Hàn Quốc — chuyển khoản (K bank) hoặc SmartStore (gửi link sau khi đăng ký) · hóa đơn (số 601-03-37655)<br>• Toàn cầu — PayPal (USD) · 1 tháng US$7 · 6 tháng US$40 · 1 năm US$59<br>• Hoàn tiền toàn bộ trước khi giao mã và cài đặt. Sau đó lỗi của chúng tôi và link hỏng được sửa miễn phí.<br>• Giá chưa gồm VAT.","c":"Xem bảng giá →","k":"thanh toán hoàn tiền paypal ngân hàng"},"c4":{"t":"💬 Liên hệ 1:1 · email","s":"Để lại lời nhắn · câu hỏi thường gặp","i":"Chọn cách liên hệ với đội ngũ bên dưới.","k":"liên hệ đội ngũ tin nhắn email hỗ trợ"},"h1":{"t":"Để lại lời nhắn ngay","b":"Để lại biểu mẫu, đội ngũ trả lời qua email hoặc chat.<br>• Giờ trả lời: T2–T6 09:00–22:00 (KST) · tin cuối tuần, ban đêm được trả theo thứ tự.<br>• Nếu gấp, gửi email tới shortsevolve.ai@gmail.com.","c":"📝 Viết lời nhắn 30 giây →","k":"liên hệ tin nhắn biểu mẫu email"},"h2":{"t":"Câu hỏi thường gặp","b":"• <b>Có thật trả lời bằng 15 ngôn ngữ?</b> — Có, nhận diện ngôn ngữ trình duyệt và tự đổi.<br>• <b>Có phải AI tự viết câu trả lời?</b> — Câu mà nút hoặc từ khóa trả lời được hướng dẫn với chi phí 0; chỉ câu hỏi tự do mới do AI trả lời dựa trên cẩm nang website của bạn, tối đa 1.000 câu mỗi tháng. Câu ngoài cẩm nang được chuyển qua chat trực tuyến, email hoặc KakaoTalk.<br>• <b>Hoàn tiền thế nào?</b> — Hoàn toàn bộ trước khi nhận mã và cài đặt.<br>• Mười câu hỏi khác có trong FAQ bên dưới.","c":"Xem câu hỏi thường gặp →","k":"faq câu hỏi hoàn tiền"}},"nl":{"ui":{"online":"Online · antwoordt binnen enkele seconden","back":"⬅️ Terug","home":"🏠 Opnieuw beginnen","reco":"Ik vond het niet direct. Bedoelde u een van deze opties?","typing":"Antwoord wordt voorbereid","step":"Stap {n} van {total}","hint":"Kies hieronder.","ph":"Vraag gerust wat u wilt weten","send":"Versturen","crumbHome":"Start","after":"U bent terug bij het begin. Kies hieronder opnieuw."},"c1":{"t":"🏷️ Producten & prijzen","s":"Chatbot $7 · kaart·hub $19","i":"Kies het product waarvan u de prijs en inhoud wilt weten.","k":"prijs kosten product pakket chatbot kaartje hub installatie"},"p1":{"t":"Chatbot met maandabonnement (US$7)","b":"<b>Maandabonnement · US$7/maand</b> (excl. btw)<br>• Gratis voorbeeld · Bekijk eerst gratis het voorbeeld, betaal daarna<br>• 3-in-1 in 15 talen — chatbot met automatisch antwoord · livechat · automatische e-mailontvangst<br>• 15 FAQ voor uw merk · installatie met één regel code · 🎙️ vragen met uw stem · 🔊 antwoorden voorlezen<br>• Gratis optie: KakaoTalk-knop (Korea) · WhatsApp (wereldwijd)<br>• 1-jaarpas US$59/jaar (ca. 33% korting) · 🤖 AI voor vrije vragen tot 1.000/maand","c":"🎁 Mijn proefperiode van 7 dagen starten →","k":"7 9800 maand abonnement chatbot prijs 59 79000 jaar jaarpas"},"p2":{"t":"Digitaal kaartje & linkhub (US$19)","b":"<b>Zelfstandige startset · US$19</b> (excl. btw)<br>• Digitaal kaartje in 15 talen + linkhub met 5 links 1+1<br>• Contact opslaan als .vcf · QR-code · instapproduct dat u zelf instelt<br>• Bij upgrade naar Starter nr. 1 van US$75 wordt US$19 in mindering gebracht","c":"Bekijk het kaartje & de linkhub →","k":"kaartje hub links 19 20000"},"c2":{"t":"🌍 15 talen & export","s":"Automatische taalwissel · KakaoTalk·WhatsApp · 🎙️stem·🔊voorlezen","i":"Kies de functie voor internationale bezoekers.","k":"15 talen wereldwijd export taal vertaling"},"g1":{"t":"Automatische taalwissel (15 talen)","b":"We herkennen de browsertaal van de bezoeker en antwoorden direct in 15 talen — Koreaans, Engels, Japans, Chinees, Spaans, Frans, Hindi, Duits, Arabisch, Portugees, Italiaans, Thai, Indonesisch, Vietnamees en Nederlands.<br>• De bezoeker kan ook zelf de taal kiezen.<br>• Arabische weergave (RTL) wordt ondersteund.","c":"🌐 Probeer de taalwissel in de demo →","k":"15 talen taal wissel vertaling automatisch"},"g2":{"t":"KakaoTalk · WhatsApp koppelen","b":"De knopkoppeling van KakaoTalk (Korea) en WhatsApp (wereldwijd) is op verzoek een <b>gratis optie</b>.<br>• Een gesprek dat in de chatbot begint, loopt door in KakaoTalk of WhatsApp.<br>• Kanaal en account moeten op naam van de klant zijn geopend.<br>• Livechat (Tawk.to) en automatische e-mailontvangst zijn inbegrepen.","c":"Gratis optie aanvragen →","k":"kakaotalk whatsapp livechat koppelen"},"g3":{"t":"🎙️ Vragen met stem · 🔊 voorlezen","b":"Stel uw vraag met uw stem zonder te typen en hoor het antwoord voorlezen.<br>• Gebruikt spraakherkenning in de browser (Web Speech API) en voorleesfunctie.<br>• In in-app browsers zonder spraakherkenning schakelt het automatisch over op typen.","c":"🎙️ Stel een vraag met stem in de demo →","k":"stem microfoon voorlezen audio"},"c3":{"t":"🎁 Gratis voorbeeld · proefperiode 7 dagen","s":"Aanvraagstappen · installatie met één regel · betaling·terugbetaling","i":"Kies hoe u het eerst 7 dagen wilt proberen.","k":"gratis proef 7 dagen nul"},"t1":{"t":"Aanvraagstappen (4 stappen)","b":"<b>Gratis voorbeeld · Bekijk eerst gratis het voorbeeld</b><br>① Formulier van 30 seconden — alleen branche en websiteadres<br>② Wij sturen u de 7-daagse  proeflink en handleiding via e-mail of chat<br>③ Eén regel code plakken en 7 dagen gebruiken<br>④ Bevalt het? Betaal 1 maand $7, 6 maanden $40 of 1 jaar $59","c":"🎁 Mijn proefperiode van 7 dagen starten →","k":"aanvragen stappen hoe proef 72"},"t2":{"t":"Installatie met één regel code","b":"<b>De installatiecode is één regel.</b><br><code>&lt;script src=\"https://cdn.example.com/se-chatbot/YOUR-ID.js\" defer&gt;&lt;/script&gt;</code><br>• Werkt op elke site waar u één regel HTML kunt plakken (shops, klinieken, academies, merksites).<br>• Vertel welke builder of welk platform u gebruikt en we begeleiden de installatie.","c":"Bekijk de installatiegids →","k":"code installatie script regel"},"t3":{"t":"Betaling & terugbetaling","b":"• Korea — bankoverschrijving (K bank) of SmartStore (link na aanvraag) · factuur (nr. 601-03-37655)<br>• Wereldwijd — PayPal (USD) · 1 maand US$7 · 6 maanden US$40 · 1 jaar US$59<br>• Volledige restitutie vóór levering van code en installatie. Daarna worden onze fouten en kapotte links gratis hersteld.<br>• Alle prijzen excl. btw.","c":"Bekijk de prijslijst →","k":"betaling terugbetaling paypal bank factuur"},"c4":{"t":"💬 1:1-contact · e-mail","s":"Laat een bericht achter · veelgestelde vragen","i":"Kies hoe u ons team bereikt.","k":"contact team bericht e-mail support"},"h1":{"t":"Laat nu een bericht achter","b":"Laat het formulier achter en ons team antwoordt per e-mail of chat.<br>• Reactietijd: ma–vr 09:00–22:00 (KST) · berichten in het weekend en 's nachts worden op volgorde beantwoord.<br>• Haast? Mail naar shortsevolve.ai@gmail.com.","c":"📝 Schrijf een bericht van 30 seconden →","k":"contact bericht formulier e-mail"},"h2":{"t":"Veelgestelde vragen","b":"• <b>Antwoordt het echt in 15 talen?</b> — Ja, het herkent de browsertaal en schakelt automatisch.<br>• <b>Schrijft AI de antwoorden?</b> — Wat knoppen of trefwoorden kunnen beantwoorden wordt met $ 0 begeleid; alleen vrije vragen worden door AI beantwoord op basis van je site-handboek, tot 1.000 per maand. Wat niet in het handboek staat, gaat naar livechat, e-mail of KakaoTalk.<br>• <b>Hoe werkt terugbetaling?</b> — Volledig vóór code en installatie.<br>• Tien extra vragen staan in de FAQ hieronder.","c":"Open de veelgestelde vragen →","k":"faq vragen terugbetaling"}}};

  /* 🔒 집중 판매 울타리(2026-12-26 · #119415) — 15개국어 모두 SE_TREE의 같은 문안을 재사용해 조립한다.
     울타리 페이지의 챗봇은 이 팩만 쓴다(옛 490만 원 가격표·다른 방 링크 0건). 링크는 전부 울타리 안쪽. */
  (function () {
    function fencePack(lang) {
      var tr = SE_TREE[lang] || SE_TREE.en;
      var base = PACKS[lang] || EN;
      var g = base.general || EN.general;
      return {
        badge: g.badge, fab: g.fab, title: g.title, greet: g.greet, foot: g.foot, other: g.other, close: g.close,
        items: [
          { q: tr.t1.t, a: tr.t1.b, act: [{ label: tr.t1.c, href: '/chatbot/?pkg=m1#order' }] },
          { q: tr.p1.t, a: tr.p1.b, act: [{ label: tr.p1.c, href: '/chatbot/?pkg=1#order' }] },
          { q: tr.p2.t, a: tr.p2.b, act: [{ label: tr.p2.c, href: '/chatbot/?pkg=kit#order' }] }
        ]
      };
    }
    for (var k in PACKS) {
      if (Object.prototype.hasOwnProperty.call(PACKS, k)) PACKS[k].fence = fencePack(k);
    }
  })();


  /* ── 상담 접수(양쪽 요약) 15개국어 사전 — se-chat.js 위젯 전용 ── */
  var LEAD_L10N = {"ko":{"cta":"📩 상담 접수 · 예약·견적 받기","title":"상담 접수 — 예약·견적 확정","desc":"이메일을 남겨 주시면 지금까지 나눈 상담 내용과 함께 담당자에게 바로 전달됩니다.","name":"이름","nameP":"예: 지니","email":"이메일 (회신받을 곳)","emailP":"you@example.com","phone":"연락처 (선택)","phoneP":"예: 010-1234-5678","topic":"원하는 품목·목적","topicP":"예: 15개국어 챗봇 무료 미리보기","when":"희망 일정·수량 (선택)","whenP":"예: 이번 주 / 1개","consent":"개인정보 수집·이용에 동의합니다 (상담 응대 목적)","copyOpt":"내 상담 요약도 받아 보기","submit":"상담 접수하기","sending":"접수 중…","req":"이메일 주소와 개인정보 동의를 확인해 주세요.","err":"전송이 잠시 지연되었습니다. 잠시 후 다시 시도해 주세요.","okT":"접수되었습니다.","okD":"담당자가 남겨 주신 이메일로 곧 연락드리겠습니다. 아래 내 상담 요약을 복사하거나 저장해 두세요.","sumTitle":"내 상담 요약","copy":"복사","copied":"복사되었습니다","save":"저장 (.txt)","emailSent":"확인 메일을 {email}로 보냈습니다.","rSubject":"상담 접수 확인","rAck":"접수되었습니다. 담당자가 {email}로 곧 연락드리겠습니다. 감사합니다.","rName":"이름","rTopic":"문의","rTime":"접수 일시","rReply":"안녕하세요 {name}님, 문의 주셔서 감사합니다.\n남겨 주신 \"{topic}\" 건을 확인했습니다. 말씀하신 이메일로 담당자가 자세한 안내와 일정을 곧 보내 드리겠습니다.\n감사합니다.","rNone":"상담 내용이 접수되었습니다.","rSum":"상담 핵심 요점","rTranscript":"전체 대화 전문 (고객 ↔ AI)"},"en":{"cta":"📩 Leave your email · confirm booking/quote","title":"Enquiry intake — booking & quote confirmation","desc":"Leave your email and the whole conversation so far goes straight to our team.","name":"Name","nameP":"e.g. Jinny","email":"Email (where we reply)","emailP":"you@example.com","phone":"Phone (optional)","phoneP":"e.g. +82 10-1234-5678","topic":"What you want / purpose","topicP":"e.g. 15-language chatbot free preview","when":"Preferred date / quantity (optional)","whenP":"e.g. this week / 1 site","consent":"I agree to the collection and use of my personal data (to answer this enquiry)","copyOpt":"Also show my enquiry summary","submit":"Send my enquiry","sending":"Sending…","req":"Please check your email address and the privacy consent.","err":"Sending was delayed. Please try again in a moment.","okT":"Received.","okD":"Our team will contact you at the email you left shortly. Copy or save 'My enquiry summary' below.","sumTitle":"My enquiry summary","copy":"Copy","copied":"Copied","save":"Save (.txt)","emailSent":"A confirmation email was sent to {email}.","rSubject":"Enquiry received","rAck":"We have received your enquiry. Our team will contact you at {email} shortly. Thank you.","rName":"Name","rTopic":"Topic","rTime":"Received","rReply":"Hello {name}, thank you for your message.\nWe have received your enquiry about \"{topic}\" and will send you the details and schedule at the email you left.\nBest regards,","rNone":"Your enquiry has been received.","rSum":"Key points of your enquiry","rTranscript":"Full conversation transcript (customer ↔ AI)"},"ja":{"cta":"📩 相談受付 · 予約・見積の確定","title":"相談受付 — 予約・見積の確定","desc":"メールアドレスをご記入いただくと、これまでの相談内容とあわせて担当者へすぐに届きます。","name":"お名前","nameP":"例：ジニ","email":"メールアドレス（ご返信先）","emailP":"you@example.com","phone":"電話番号（任意）","phoneP":"例：090-1234-5678","topic":"ご希望の品目・目的","topicP":"例：15言語チャットボット 無料プレビュー","when":"ご希望の日程・数量（任意）","whenP":"例：今週 / 1件","consent":"個人情報の収集・利用に同意します（お問い合わせ対応のため）","copyOpt":"自分の相談要約も受け取る","submit":"相談を送信する","sending":"送信中…","req":"メールアドレスと個人情報の同意をご確認ください。","err":"送信が遅れています。しばらくしてからもう一度お試しください。","okT":"受け付けました。","okD":"担当者より、ご記入いただいたメールアドレスへ折り返しご連絡いたします。下の「相談要約」をコピーまたは保存してください。","sumTitle":"相談要約","copy":"コピー","copied":"コピーしました","save":"保存 (.txt)","emailSent":"確認メールを {email} へ送信しました。","rSubject":"お問い合わせ受付","rAck":"お問い合わせを受け付けました。担当者より {email} 宛に折り返しご連絡いたします。ありがとうございます。","rName":"お名前","rTopic":"お問い合わせ","rTime":"受付日時","rReply":"{name}様、お問い合わせいただきありがとうございます。\n「{topic}」の件、承りました。ご記入いただいたメールアドレスへ、担当より詳しいご案内と日程をお送りします。\nよろしくお願いいたします。","rNone":"お問い合わせを受け付けました。","rSum":"ご相談の要点","rTranscript":"全会話の全文（お客様 ↔ AI）"},"zh":{"cta":"📩 留下邮箱 · 确认预约/报价","title":"咨询登记 — 确认预约与报价","desc":"留下邮箱，之前的咨询内容会一并直接发送给我们的专员。","name":"姓名","nameP":"例：Jinny","email":"邮箱（回复用）","emailP":"you@example.com","phone":"电话（选填）","phoneP":"例：+86 138-0000-0000","topic":"想要的产品/目的","topicP":"例：15种语言聊天机器人 免费预览","when":"期望时间/数量（选填）","whenP":"例：本周 / 1个","consent":"我同意收集和使用我的个人信息（用于回复咨询）","copyOpt":"同时查看我的咨询摘要","submit":"提交咨询","sending":"提交中…","req":"请检查邮箱地址并勾选隐私同意。","err":"发送稍有延迟，请稍后再试。","okT":"已收到。","okD":"专员会尽快通过您留下的邮箱联系您。请复制或保存下方的“我的咨询摘要”。","sumTitle":"我的咨询摘要","copy":"复制","copied":"已复制","save":"保存 (.txt)","emailSent":"确认邮件已发送至 {email}。","rSubject":"已收到您的咨询","rAck":"我们已收到您的咨询，工作人员会尽快通过 {email} 与您联系。谢谢。","rName":"姓名","rTopic":"咨询内容","rTime":"接收时间","rReply":"{name}您好，感谢您的咨询。\n您咨询的“{topic}”我们已收到，稍后会通过您留下的邮箱发送详细说明和时间安排。\n谢谢。","rNone":"您的咨询已收到。","rSum":"咨询要点","rTranscript":"完整对话全文（客户 ↔ AI）"},"es":{"cta":"📩 Deja tu correo · confirma reserva/presupuesto","title":"Registro de consulta — confirmación de reserva y presupuesto","desc":"Deja tu correo y toda la conversación llegará directamente a nuestro equipo.","name":"Nombre","nameP":"p. ej. Jinny","email":"Correo (donde respondemos)","emailP":"you@example.com","phone":"Teléfono (opcional)","phoneP":"p. ej. +34 600 000 000","topic":"Qué desea / finalidad","topicP":"p. ej. chatbot en 15 idiomas, vista previa gratis","when":"Fecha / cantidad preferida (opcional)","whenP":"p. ej. esta semana / 1","consent":"Acepto la recogida y el uso de mis datos personales (para responder esta consulta)","copyOpt":"Ver también el resumen de mi consulta","submit":"Enviar mi consulta","sending":"Enviando…","req":"Revisa tu correo y el consentimiento de privacidad.","err":"El envío se ha retrasado. Inténtalo de nuevo en un momento.","okT":"Recibido.","okD":"Nuestro equipo te contactará en el correo que dejaste en breve. Copia o guarda «Resumen de mi consulta» abajo.","sumTitle":"Resumen de mi consulta","copy":"Copiar","copied":"Copiado","save":"Guardar (.txt)","emailSent":"Se ha enviado un correo de confirmación a {email}.","rSubject":"Consulta recibida","rAck":"Hemos recibido su consulta. Nuestro equipo le contactará en {email} en breve. Gracias.","rName":"Nombre","rTopic":"Consulta","rTime":"Recibido","rReply":"Hola {name}, gracias por su mensaje.\nHemos recibido su consulta sobre «{topic}» y le enviaremos los detalles y la fecha al correo que nos dejó.\nSaludos cordiales.","rNone":"Su consulta ha sido recibida.","rSum":"Puntos clave de tu consulta","rTranscript":"Transcripción completa de la conversación (cliente ↔ IA)"},"fr":{"cta":"📩 Laissez votre e-mail · confirmez réservation/devis","title":"Prise de contact — confirmation de réservation et de devis","desc":"Laissez votre e-mail : toute la conversation arrive directement à notre équipe.","name":"Nom","nameP":"ex. Jinny","email":"E-mail (pour la réponse)","emailP":"you@example.com","phone":"Téléphone (facultatif)","phoneP":"ex. +33 6 00 00 00 00","topic":"Ce que vous voulez / objectif","topicP":"ex. chatbot 15 langues, aperçu gratuit","when":"Date / quantité souhaitée (facultatif)","whenP":"ex. cette semaine / 1","consent":"J’accepte la collecte et l’utilisation de mes données personnelles (pour répondre à cette demande)","copyOpt":"Voir aussi le résumé de ma demande","submit":"Envoyer ma demande","sending":"Envoi…","req":"Vérifiez votre adresse e-mail et le consentement.","err":"L’envoi a été retardé. Réessayez dans un instant.","okT":"Bien reçu.","okD":"Notre équipe vous contactera bientôt à l’adresse laissée. Copiez ou enregistrez « Résumé de ma demande » ci-dessous.","sumTitle":"Résumé de ma demande","copy":"Copier","copied":"Copié","save":"Enregistrer (.txt)","emailSent":"Un e-mail de confirmation a été envoyé à {email}.","rSubject":"Demande reçue","rAck":"Nous avons bien reçu votre demande. Notre équipe vous contactera à {email} très vite. Merci.","rName":"Nom","rTopic":"Demande","rTime":"Reçu le","rReply":"Bonjour {name}, merci pour votre message.\nNous avons bien reçu votre demande concernant « {topic} » et vous enverrons les détails et le planning à l’adresse indiquée.\nCordialement.","rNone":"Votre demande a bien été reçue.","rSum":"Points clés de votre demande","rTranscript":"Transcription complète de la conversation (client ↔ IA)"},"hi":{"cta":"📩 ईमेल छोड़ें · बुकिंग/कोटेशन की पुष्टि पाएँ","title":"पूछताछ दर्ज करें — बुकिंग व कोटेशन की पुष्टि","desc":"अपना ईमेल छोड़ें — अब तक की पूरी बातचीत सीधे हमारी टीम तक पहुँचेगी।","name":"नाम","nameP":"जैसे: जिनी","email":"ईमेल (जवाब के लिए)","emailP":"you@example.com","phone":"फ़ोन (वैकल्पिक)","phoneP":"जैसे: +91 98765 43210","topic":"आप क्या चाहते हैं / उद्देश्य","topicP":"जैसे: 15 भाषा चैटबॉट मुफ़्त प्रीव्यू","when":"पसंदीदा तारीख / मात्रा (वैकल्पिक)","whenP":"जैसे: इस सप्ताह / 1","consent":"मैं अपनी व्यक्तिगत जानकारी के संग्रह और उपयोग से सहमत हूँ (इस पूछताछ का उत्तर देने के लिए)","copyOpt":"मेरी पूछताछ का सार भी दिखाएँ","submit":"पूछताछ भेजें","sending":"भेजा जा रहा है…","req":"कृपया ईमेल पता और गोपनीयता सहमति जाँचें।","err":"भेजने में देरी हुई है। कुछ पल बाद फिर प्रयास करें।","okT":"प्राप्त हुआ।","okD":"हमारी टीम जल्द ही आपके छोड़े गए ईमेल पर संपर्क करेगी। नीचे दिया गया 'मेरी पूछताछ का सार' कॉपी या सेव कर लें।","sumTitle":"मेरी पूछताछ का सार","copy":"कॉपी","copied":"कॉपी हो गया","save":"सेव करें (.txt)","emailSent":"पुष्टि ईमेल {email} पर भेजा गया है।","rSubject":"पूछताछ प्राप्त हुई","rAck":"आपकी पूछताछ मिल गई है। हमारी टीम जल्द ही {email} पर आपसे संपर्क करेगी। धन्यवाद।","rName":"नाम","rTopic":"विषय","rTime":"प्राप्त समय","rReply":"नमस्ते {name}, संपर्क करने के लिए धन्यवाद।\n“{topic}” के बारे में आपका अनुरोध हमें मिल गया है। हम आपके ईमेल पर विस्तृत जानकारी और समय-सूची भेज देंगे।\nसादर,","rNone":"आपकी पूछताछ प्राप्त हो गई है।","rSum":"आपकी पूछताछ के मुख्य बिंदु","rTranscript":"पूरी बातचीत का पूरा लेख (ग्राहक ↔ AI)"},"de":{"cta":"📩 E-Mail hinterlassen · Buchung/Angebot bestätigen","title":"Anfrage erfassen — Buchung & Angebot bestätigen","desc":"Hinterlassen Sie Ihre E-Mail – das ganze bisherige Gespräch geht direkt an unser Team.","name":"Name","nameP":"z. B. Jinny","email":"E-Mail (für die Antwort)","emailP":"you@example.com","phone":"Telefon (optional)","phoneP":"z. B. +49 151 00000000","topic":"Was Sie möchten / Zweck","topicP":"z. B. 15-Sprachen-Chatbot, kostenlose Vorschau","when":"Wunschtermin / Menge (optional)","whenP":"z. B. diese Woche / 1","consent":"Ich stimme der Erhebung und Nutzung meiner Daten zu (zur Beantwortung dieser Anfrage)","copyOpt":"Auch meine Anfrage-Zusammenfassung anzeigen","submit":"Anfrage senden","sending":"Wird gesendet…","req":"Bitte E-Mail-Adresse und Datenschutz-Einwilligung prüfen.","err":"Der Versand wurde verzögert. Bitte gleich noch einmal versuchen.","okT":"Erhalten.","okD":"Unser Team meldet sich in Kürze unter der angegebenen E-Mail. Kopieren oder speichern Sie unten „Meine Anfrage-Zusammenfassung“.","sumTitle":"Meine Anfrage-Zusammenfassung","copy":"Kopieren","copied":"Kopiert","save":"Speichern (.txt)","emailSent":"Eine Bestätigungs-E-Mail wurde an {email} gesendet.","rSubject":"Anfrage erhalten","rAck":"Wir haben Ihre Anfrage erhalten. Unser Team meldet sich in Kürze unter {email}. Vielen Dank.","rName":"Name","rTopic":"Anfrage","rTime":"Eingegangen","rReply":"Hallo {name}, vielen Dank für Ihre Nachricht.\nIhre Anfrage zu „{topic}“ ist bei uns eingegangen. Wir senden Ihnen Details und Termin an die angegebene E-Mail-Adresse.\nMit freundlichen Grüßen,","rNone":"Ihre Anfrage ist eingegangen.","rSum":"Kernpunkte Ihrer Anfrage","rTranscript":"Vollständiges Gesprächsprotokoll (Kunde ↔ KI)"},"ar":{"cta":"📩 اترك بريدك · أكّد الحجز/عرض السعر","title":"تسجيل الاستفسار — تأكيد الحجز وعرض السعر","desc":"اترك بريدك الإلكتروني، وستصل المحادثة كاملة إلى فريقنا مباشرة.","name":"الاسم","nameP":"مثال: جيني","email":"البريد الإلكتروني (للرد)","emailP":"you@example.com","phone":"الهاتف (اختياري)","phoneP":"مثال: +966 5x xxx xxxx","topic":"ما تريده / الغرض","topicP":"مثال: روبوت محادثة بـ15 لغة، معاينة مجانية","when":"الموعد / الكمية المفضلة (اختياري)","whenP":"مثال: هذا الأسبوع / 1","consent":"أوافق على جمع واستخدام بياناتي الشخصية (للرد على هذا الاستفسار)","copyOpt":"عرض ملخص استفساري أيضاً","submit":"إرسال الاستفسار","sending":"جارٍ الإرسال…","req":"يرجى التحقق من البريد الإلكتروني والموافقة على الخصوصية.","err":"تأخر الإرسال قليلاً. حاول مرة أخرى بعد لحظة.","okT":"تم الاستلام.","okD":"سيتواصل فريقنا معك قريباً على البريد الذي تركته. انسخ أو احفظ «ملخص استفساري» أدناه.","sumTitle":"ملخص استفساري","copy":"نسخ","copied":"تم النسخ","save":"حفظ (.txt)","emailSent":"تم إرسال بريد تأكيد إلى {email}.","rSubject":"تم استلام استفسارك","rAck":"لقد استلمنا استفسارك، وسيتواصل معك فريقنا قريباً عبر {email}. شكراً لك.","rName":"الاسم","rTopic":"الاستفسار","rTime":"وقت الاستلام","rReply":"مرحباً {name}، شكراً لتواصلك معنا.\nلقد استلمنا استفسارك بخصوص «{topic}» وسنرسل لك التفاصيل والموعد إلى البريد الذي تركته.\nمع أطيب التحيات،","rNone":"تم استلام استفسارك.","rSum":"أهم نقاط استفسارك","rTranscript":"النص الكامل للمحادثة (العميل ↔ الذكاء الاصطناعي)"},"pt":{"cta":"📩 Deixe o seu e-mail · confirme reserva/orçamento","title":"Registo de consulta — confirmação de reserva e orçamento","desc":"Deixe o seu e-mail e toda a conversa chega diretamente à nossa equipa.","name":"Nome","nameP":"ex.: Jinny","email":"E-mail (para resposta)","emailP":"you@example.com","phone":"Telefone (opcional)","phoneP":"ex.: +351 900 000 000","topic":"O que pretende / objetivo","topicP":"ex.: chatbot 15 idiomas, prévia grátis","when":"Data / quantidade preferida (opcional)","whenP":"ex.: esta semana / 1","consent":"Aceito a recolha e utilização dos meus dados pessoais (para responder a esta consulta)","copyOpt":"Ver também o resumo da minha consulta","submit":"Enviar consulta","sending":"A enviar…","req":"Verifique o e-mail e o consentimento de privacidade.","err":"O envio atrasou-se. Tente novamente dentro de momentos.","okT":"Recebido.","okD":"A nossa equipa entrará em contacto no e-mail que deixou em breve. Copie ou guarde «Resumo da minha consulta» abaixo.","sumTitle":"Resumo da minha consulta","copy":"Copiar","copied":"Copiado","save":"Guardar (.txt)","emailSent":"Foi enviado um e-mail de confirmação para {email}.","rSubject":"Consulta recebida","rAck":"Recebemos a sua consulta. A nossa equipa entrará em contacto em {email} em breve. Obrigado.","rName":"Nome","rTopic":"Assunto","rTime":"Recebido em","rReply":"Olá {name}, obrigado pela sua mensagem.\nRecebemos a sua consulta sobre “{topic}” e enviaremos os detalhes e o prazo para o e-mail que deixou.\nAtenciosamente,","rNone":"A sua consulta foi recebida.","rSum":"Pontos principais da sua consulta","rTranscript":"Transcrição completa da conversa (cliente ↔ IA)"},"it":{"cta":"📩 Lascia la tua email · conferma prenotazione/preventivo","title":"Registrazione richiesta — conferma di prenotazione e preventivo","desc":"Lascia la tua email: tutta la conversazione arriva subito al nostro team.","name":"Nome","nameP":"es. Jinny","email":"Email (per la risposta)","emailP":"you@example.com","phone":"Telefono (facoltativo)","phoneP":"es. +39 333 000 0000","topic":"Cosa desideri / scopo","topicP":"es. chatbot in 15 lingue, prova 7 días","when":"Data / quantità preferita (facoltativo)","whenP":"es. questa settimana / 1","consent":"Accetto la raccolta e l’uso dei miei dati personali (per rispondere a questa richiesta)","copyOpt":"Mostra anche il riepilogo della mia richiesta","submit":"Invia la richiesta","sending":"Invio…","req":"Controlla l’indirizzo email e il consenso privacy.","err":"L’invio è in ritardo. Riprova tra un momento.","okT":"Ricevuto.","okD":"Il nostro team ti contatterà presto all’email lasciata. Copia o salva «Riepilogo della mia richiesta» qui sotto.","sumTitle":"Riepilogo della mia richiesta","copy":"Copia","copied":"Copiato","save":"Salva (.txt)","emailSent":"Abbiamo inviato un’email di conferma a {email}.","rSubject":"Richiesta ricevuta","rAck":"Abbiamo ricevuto la tua richiesta. Il nostro team ti contatterà a {email} a breve. Grazie.","rName":"Nome","rTopic":"Richiesta","rTime":"Ricevuta il","rReply":"Ciao {name}, grazie per il tuo messaggio.\nAbbiamo ricevuto la tua richiesta su «{topic}» e ti invieremo dettagli e calendario all’indirizzo indicato.\nCordiali saluti,","rNone":"La tua richiesta è stata ricevuta.","rSum":"Punti chiave della tua richiesta","rTranscript":"Trascrizione completa della conversazione (cliente ↔ IA)"},"th":{"cta":"📩 ฝากอีเมล · ยืนยันการจอง/ใบเสนอราคา","title":"ลงทะเบียนสอบถาม — ยืนยันการจองและใบเสนอราคา","desc":"ฝากอีเมลไว้ บทสนทนาทั้งหมดจะส่งตรงถึงทีมงานทันที","name":"ชื่อ","nameP":"เช่น จินนี่","email":"อีเมล (สำหรับตอบกลับ)","emailP":"you@example.com","phone":"โทรศัพท์ (ไม่บังคับ)","phoneP":"เช่น +66 80 000 0000","topic":"สิ่งที่ต้องการ / วัตถุประสงค์","topicP":"เช่น แชทบอท 15 ภาษา ทดลอง 72 ชม.","when":"วันที่ / จำนวนที่ต้องการ (ไม่บังคับ)","whenP":"เช่น สัปดาห์นี้ / 1","consent":"ฉันยินยอมให้เก็บและใช้ข้อมูลส่วนบุคคล (เพื่อตอบคำถามนี้)","copyOpt":"แสดงสรุปคำถามของฉันด้วย","submit":"ส่งคำถาม","sending":"กำลังส่ง…","req":"กรุณาตรวจสอบอีเมลและการยินยอมข้อมูลส่วนบุคคล","err":"การส่งล่าช้าเล็กน้อย กรุณาลองใหม่อีกครั้ง","okT":"ได้รับแล้ว","okD":"ทีมงานจะติดต่อกลับทางอีเมลที่คุณฝากไว้โดยเร็ว กรุณาคัดลอกหรือบันทึก “สรุปคำถามของฉัน” ด้านล่าง","sumTitle":"สรุปคำถามของฉัน","copy":"คัดลอก","copied":"คัดลอกแล้ว","save":"บันทึก (.txt)","emailSent":"ส่งอีเมลยืนยันไปที่ {email} แล้ว","rSubject":"ได้รับคำถามแล้ว","rAck":"เราได้รับคำถามของคุณแล้ว ทีมงานจะติดต่อกลับที่ {email} โดยเร็ว ขอบคุณ","rName":"ชื่อ","rTopic":"เรื่องที่สอบถาม","rTime":"เวลาที่รับ","rReply":"สวัสดี {name} ขอบคุณที่ติดต่อเรา\nเราได้รับคำถามเรื่อง “{topic}” แล้ว จะส่งรายละเอียดและกำหนดการไปยังอีเมลที่คุณให้ไว้\nขอบคุณ","rNone":"ได้รับคำถามของคุณแล้ว","rSum":"ประเด็นสำคัญของคำถาม","rTranscript":"บทสนทนาฉบับเต็ม (ลูกค้า ↔ AI)"},"id":{"cta":"📩 Tinggalkan email · konfirmasi booking/penawaran","title":"Pendaftaran pertanyaan — konfirmasi booking & penawaran","desc":"Tinggalkan email Anda dan seluruh percakapan langsung dikirim ke tim kami.","name":"Nama","nameP":"mis. Jinny","email":"Email (untuk balasan)","emailP":"you@example.com","phone":"Telepon (opsional)","phoneP":"mis. +62 812 0000 0000","topic":"Yang diinginkan / tujuan","topicP":"mis. chatbot 15 bahasa, pratinjau gratis","when":"Tanggal / jumlah (opsional)","whenP":"mis. minggu ini / 1","consent":"Saya setuju pengumpulan dan penggunaan data pribadi saya (untuk menjawab pertanyaan ini)","copyOpt":"Tampilkan juga ringkasan pertanyaan saya","submit":"Kirim pertanyaan","sending":"Mengirim…","req":"Periksa alamat email dan persetujuan privasi.","err":"Pengiriman tertunda. Coba lagi sebentar lagi.","okT":"Diterima.","okD":"Tim kami akan menghubungi Anda di email yang ditinggalkan segera. Salin atau simpan \"Ringkasan pertanyaan saya\" di bawah.","sumTitle":"Ringkasan pertanyaan saya","copy":"Salin","copied":"Tersalin","save":"Simpan (.txt)","emailSent":"Email konfirmasi telah dikirim ke {email}.","rSubject":"Pertanyaan diterima","rAck":"Kami telah menerima pertanyaan Anda. Tim kami akan menghubungi Anda di {email} segera. Terima kasih.","rName":"Nama","rTopic":"Pertanyaan","rTime":"Diterima","rReply":"Halo {name}, terima kasih atas pesan Anda.\nKami telah menerima pertanyaan tentang “{topic}” dan akan mengirim detail serta jadwal ke email yang Anda tinggalkan.\nSalam hangat,","rNone":"Pertanyaan Anda sudah kami terima.","rSum":"Poin penting pertanyaan Anda","rTranscript":"Transkrip percakapan lengkap (pelanggan ↔ AI)"},"vi":{"cta":"📩 Để lại email · xác nhận đặt lịch/báo giá","title":"Đăng ký tư vấn — xác nhận đặt lịch & báo giá","desc":"Để lại email, toàn bộ cuộc trò chuyện sẽ được gửi ngay tới đội ngũ của chúng tôi.","name":"Tên","nameP":"vd: Jinny","email":"Email (để trả lời)","emailP":"you@example.com","phone":"Điện thoại (tùy chọn)","phoneP":"vd: +84 90 000 0000","topic":"Bạn muốn gì / mục đích","topicP":"vd: chatbot 15 ngôn ngữ, Xem trước miễn phí","when":"Thời gian / số lượng (tùy chọn)","whenP":"vd: tuần này / 1","consent":"Tôi đồng ý thu thập và sử dụng dữ liệu cá nhân của mình (để trả lời yêu cầu này)","copyOpt":"Hiển thị bản tóm tắt yêu cầu của tôi","submit":"Gửi yêu cầu","sending":"Đang gửi…","req":"Vui lòng kiểm tra email và đồng ý bảo mật.","err":"Gửi hơi chậm. Vui lòng thử lại sau giây lát.","okT":"Đã nhận.","okD":"Đội ngũ sẽ liên hệ với bạn qua email đã để lại trong thời gian sớm nhất. Hãy sao chép hoặc lưu “Tóm tắt yêu cầu của tôi” bên dưới.","sumTitle":"Tóm tắt yêu cầu của tôi","copy":"Sao chép","copied":"Đã sao chép","save":"Lưu (.txt)","emailSent":"Đã gửi email xác nhận tới {email}.","rSubject":"Đã nhận yêu cầu","rAck":"Chúng tôi đã nhận được yêu cầu của bạn. Đội ngũ sẽ liên hệ với bạn qua {email} trong thời gian sớm nhất. Cảm ơn.","rName":"Tên","rTopic":"Nội dung","rTime":"Thời gian nhận","rReply":"Xin chào {name}, cảm ơn bạn đã liên hệ.\nChúng tôi đã nhận được yêu cầu về “{topic}” và sẽ gửi thông tin chi tiết cùng lịch trình đến email bạn để lại.\nTrân trọng,","rNone":"Yêu cầu của bạn đã được ghi nhận.","rSum":"Điểm chính trong yêu cầu của bạn","rTranscript":"Toàn bộ nội dung hội thoại (khách hàng ↔ AI)"},"nl":{"cta":"📩 Laat je e-mail achter · bevestig boeking/offerte","title":"Aanvraag vastleggen — boeking & offerte bevestigen","desc":"Laat je e-mail achter en het hele gesprek gaat direct naar ons team.","name":"Naam","nameP":"bijv. Jinny","email":"E-mail (voor het antwoord)","emailP":"you@example.com","phone":"Telefoon (optioneel)","phoneP":"bijv. +31 6 00000000","topic":"Wat je wilt / doel","topicP":"bijv. 15-talige chatbot, proef 7 dagen","when":"Gewenste datum / aantal (optioneel)","whenP":"bijv. deze week / 1","consent":"Ik stem in met het verzamelen en gebruiken van mijn persoonsgegevens (om deze aanvraag te beantwoorden)","copyOpt":"Ook mijn aanvraagoverzicht tonen","submit":"Aanvraag versturen","sending":"Versturen…","req":"Controleer je e-mailadres en de privacy-toestemming.","err":"Verzenden duurde even. Probeer het zo opnieuw.","okT":"Ontvangen.","okD":"Ons team neemt binnenkort contact met je op via het opgegeven e-mailadres. Kopieer of bewaar hieronder ‘Mijn aanvraagoverzicht’.","sumTitle":"Mijn aanvraagoverzicht","copy":"Kopiëren","copied":"Gekopieerd","save":"Opslaan (.txt)","emailSent":"Er is een bevestigingsmail naar {email} gestuurd.","rSubject":"Aanvraag ontvangen","rAck":"We hebben je aanvraag ontvangen. Ons team neemt binnenkort contact met je op via {email}. Bedankt.","rName":"Naam","rTopic":"Vraag","rTime":"Ontvangen","rReply":"Hallo {name}, bedankt voor je bericht.\nWe hebben je aanvraag over “{topic}” ontvangen en sturen de details en planning naar het e-mailadres dat je hebt achtergelaten.\nMet vriendelijke groet,","rNone":"Je aanvraag is ontvangen.","rSum":"Kernpunten van je aanvraag","rTranscript":"Volledig gespreksverslag (klant ↔ AI)"}};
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
      style.textContent = CSS;
      document.head.appendChild(style);
    }

    root = el('div', 'sechat-root');
    root.id = 'sechatRoot';
    root.setAttribute('data-context', CTX);
    root.setAttribute('data-tone', TONE);
    root.setAttribute('data-lang', LANG);

    fab = el('button', 'sechat-fab');
    fab.id = 'sechatFab';
    fab.type = 'button';
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'sechatPanel');
    fab.innerHTML = (TONE === 'lux' ? ICON_LUX : ICON_FULL) + '<span class="sechat-fab-tx"></span>';
    fab.addEventListener('click', openPanel);

    panel = el('section', 'sechat-panel');
    panel.id = 'sechatPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-labelledby', 'sechatTitle');
    panel.hidden = true;

    var head = el('header', 'sechat-head');
    var brand = el('div', 'sechat-brand');
    brand.innerHTML = '<span class="sechat-ttl"><strong id="sechatTitle">쇼츠 에볼브</strong><span class="sechat-badge" id="sechatBadge"></span></span><span class="sechat-brand-sub"></span>';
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
    plusMenu.appendChild(transLink);
    plusMenu.appendChild(convBar);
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
    document.body.appendChild(root);

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !panel.hidden) closePanel();
    });
  }

  function paintChrome() {
    var c = getContent();
    root.setAttribute('data-lang', LANG);
    var brandEl = panel.querySelector('#sechatTitle');
    if (brandEl) brandEl.textContent = (LANG === 'ko') ? '쇼츠 에볼브' : 'SHORTS EVOLVE';
    var badgeEl = panel.querySelector('#sechatBadge');
    if (badgeEl) { badgeEl.textContent = c.badge || ''; badgeEl.hidden = !c.badge; }
    fab.querySelector('.sechat-fab-tx').textContent = c.fab;
    fab.setAttribute('aria-label', c.title);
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

  function chatbotHref(hash, pkg) {
    var q = [];
    if (LANG !== 'ko') q.push('lang=' + LANG);
    if (pkg) q.push('pkg=' + pkg);
    return '/chatbot/' + (q.length ? ('?' + q.join('&')) : '') + (hash || '');
  }

  function ctaFor(id) {
    var dealsCtx = (CTX === 'deals');
    if (id === 'p1') return dealsCtx ? { act: 'deals' } : { href: chatbotHref('#order', '1') };
    if (id === 'p2') return (CTX === 'fence') ? { href: ((LANG === 'ko') ? '/chatbot/?pkg=kit#order' : ('/chatbot/?lang=' + LANG + '&pkg=kit#order')) } : { href: (LANG === 'ko') ? '/deals/' : ('/deals/' + LANG + '/') };
        if (id === 'g1') return { href: chatbotHref('#demo') };
    if (id === 'g2') return dealsCtx ? { act: 'deals' } : { href: chatbotHref('#order') };
    if (id === 'g3') return { href: chatbotHref('#demo') };
    if (id === 't1') return dealsCtx ? { act: 'deals' } : { href: chatbotHref('#order', '1') };
    if (id === 't2') return { href: chatbotHref('#how') };
    if (id === 't3') return { href: chatbotHref('#pricing') };
    if (id === 'h1') return dealsCtx ? { act: 'deals' } : { act: 'consult' };
    if (id === 'h2') return { act: 'scrollFaqLocal' };
    return null;
  }

  function buildTree() {
    var src = SE_TREE[LANG] || SE_TREE.en;
    var nodes = {};
    var id;
    for (id in src) {
      if (id === 'ui') continue;
      var nd = src[id];
      nodes[id] = { id: id, t: nd.t, s: nd.s || '', i: nd.i || '', b: nd.b || '', k: nd.k || '', c: nd.c || '', kids: [] };
    }
    nodes.c1.kids = ['p1', 'p2'];
    nodes.c2.kids = ['g1', 'g2', 'g3'];
    nodes.c3.kids = ['t1', 't2', 't3'];
    nodes.c4.kids = ['h1', 'h2'];
    nodes.p1.cta = ctaFor('p1'); nodes.p2.cta = ctaFor('p2');
    nodes.g1.cta = ctaFor('g1'); nodes.g2.cta = ctaFor('g2'); nodes.g3.cta = ctaFor('g3');
    nodes.t1.cta = ctaFor('t1'); nodes.t2.cta = ctaFor('t2'); nodes.t3.cta = ctaFor('t3');
    nodes.h1.cta = ctaFor('h1'); nodes.h2.cta = ctaFor('h2');
    ['p1', 'p2', 'g1', 'g2', 'g3', 't1', 't2', 't3', 'h1', 'h2'].forEach(function (lid) {
      if (nodes[lid] && nodes[lid].cta && !nodes[lid].cta.label) nodes[lid].cta.label = nodes[lid].c;
    });

    var pack = PACKS[LANG] || PACKS.en;
    var ctxPack = pack[CTX] || pack.general;
    var ctxItems = (ctxPack && ctxPack.items) ? ctxPack.items : [];
    function fromItem(nid, it) {
      var a0 = (it.act && it.act.length) ? it.act[0] : null;
      return { id: nid, t: it.q, s: '', i: '', b: it.a, k: '', c: a0 ? a0.label : '', kids: [], cta: a0 ? { label: a0.label, act: a0.act, href: a0.href } : null };
    }
    var isCtx1 = (CTX === 'deals' || CTX === 'partner' || CTX === 'fence' || (CTX === 'builder' && (LANG === 'ko' || LANG === 'en')) || (CTX === 'hospital' && LANG === 'ko'));
    if (isCtx1 && ctxItems.length >= 3) {
      var ks = [];
      for (var xi = 0; xi < 3; xi++) {
        var xid = 'x' + (xi + 1);
        nodes[xid] = fromItem(xid, ctxItems[xi]);
        ks.push(xid);
      }
      nodes.c1.kids = ks;
    } else {
      /* 스튜디오 영상 패키지 안내 — 기존 general 팩의 첫 항목을 4번째 세부로 유지 */
      var gi = (pack.general && pack.general.items) ? pack.general.items[0] : null;
      if (gi) {
        nodes.p4 = fromItem('p4', gi);
        nodes.p4.t = '🎬 ' + nodes.p4.t;
        if (nodes.c1.kids.indexOf('p4') === -1) nodes.c1.kids.push('p4');
      }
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
    var n = Math.min(treePath.length + 1, 3);
    h += '<span class="sc-step">' + escapeHtml(String(ui.step).replace('{n}', String(n)).replace('{total}', '3')) + '</span>';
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
  function renderRootView() {
    removeBlocks();
    var a = askT();
    var hello = addMsg(a.greet, 'bot');
    hello.className += ' sechat-msg--hello';
    if (root) { root.setAttribute('data-root', '1'); root.removeAttribute('data-active'); }
    crumbs();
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
    if (id === 'p1' || id === 'p2' || id === 'p4' || id.charAt(0) === 'x') return 'c1';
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
        if (n.cta) {
          var acts = el('div', 'sechat-blk sechat-acts');
          if (n.cta.href) {
            var a = el('a', 'sechat-act primary');
            a.href = n.cta.href;
            a.textContent = n.cta.label;
            acts.appendChild(a);
          } else {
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
          var live = el('button', 'sechat-act sechat-act--live');
          live.type = 'button';
          live.textContent = '💬 ' + liveCta();
          live.addEventListener('click', function () { openLiveChat(); });
          acts.appendChild(live);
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
      if (r.score > 0 && r.id.charAt(0) !== 'c' && t.nodes[r.id] && picks.indexOf(r.id) === -1) picks.push(r.id);
    }
    var defs = ['p1', 't1', 'h1'];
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
      b.addEventListener('click', function () { goNode([leafParent(id), id], { userLabel: kn.t }); });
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
    var opts = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q, lang: LANG, manual: cfg.manual, siteId: cfg.siteId, step: Math.min(aiStep, 2) }) };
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
      if (matched.id.charAt(0) === 'c' && matched.id.length === 2) goNode([matched.id], {});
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
    if (act === 'consult') {
      closePanel();
      if (!clickOrScroll('[data-consult-open]')) {
        var c = document.getElementById('consult');
        if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.location.href = chatbotHref('#order');
      }
      return;
    }
    if (act === 'scrollFaqLocal') {
      closePanel();
      var fq = document.getElementById('faq');
      if (fq) fq.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else window.location.href = chatbotHref('#faq');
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
    try { var first = bodyEl.querySelector('.sechat-chip'); if (first) first.focus({ preventScroll: true }); } catch (e) {}
  }
  function closePanel() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    fab.setAttribute('aria-expanded', 'false');
    fab.style.display = '';
    window.setTimeout(dodgeFab, 60);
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
      var bars = document.querySelectorAll('.mbar, .dock, .nx-bar');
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
    var fabH = fab.offsetHeight || 44;
    var fabW = fab.offsetWidth || 95;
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
    if (isMobile) {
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
    var maxUp = isMobile ? Math.min(160, Math.round(vh * 0.22)) : Math.min(480, Math.round(vh * 0.55));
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
    /* #119669 — 스크롤 없이 본문이 바뀔 때(진단서 열람·탭 전환·결과·업셀 표시)도 채팅 버튼이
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
     예) /ceo/ · /card/ 「챗봇 열기 →」 → window.SE_CHAT.open()
     아직 start() 전이면 pendingOpen 에 기억했다가 start() 직후 연다. */
  var pendingOpen = false;
  window.SE_CHAT = {
    open: function () { if (!panel) { pendingOpen = true; return; } openPanel(); },
    close: function () { if (panel) closePanel(); },
    isOpen: function () { return !!(panel && !panel.hidden); }
  };

  /* ── 시작 ─────────────────────────────────────────────── */
  function start() {
    build();
    paintChrome();
    watchBars();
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
          paintChrome();
          if (panel && !panel.hidden) openPanel();
        });
        langMo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
