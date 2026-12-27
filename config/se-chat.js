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
  var ASK_L10N = {"ko": {"greet": "안녕하세요! 궁금한 점을 편하게 물어보세요.", "label": "AI에게 바로 물어보기", "hint": "예: 무료 명함 · 15개국어 명함 · 챗봇", "quick": "빠른 질문 보기", "ph": "궁금한 점을 편하게 물어보세요"}, "en": {"greet": "Hello! Feel free to ask me anything.", "label": "Ask the AI right away", "hint": "e.g. pricing · free preview · KakaoTalk", "quick": "Browse quick questions", "ph": "Ask anything — type your question"}, "ja": {"greet": "こんにちは！お気軽にご質問ください。", "label": "AIにすぐ質問する", "hint": "例：価格・無料プレビュー・カカオトーク", "quick": "よくある質問を見る", "ph": "ご質問を気軽にどうぞ"}, "zh": {"greet": "你好！有什么疑问请随时问我。", "label": "直接问 AI", "hint": "例：价格 · 免费预览 · KakaoTalk", "quick": "快速问题", "ph": "有问题请随时问我"}, "es": {"greet": "¡Hola! Pregúntame lo que quieras.", "label": "Pregunta a la IA ahora", "hint": "Ej.: precios · vista previa gratis · KakaoTalk", "quick": "Ver preguntas rápidas", "ph": "Pregunta lo que quieras"}, "fr": {"greet": "Bonjour ! Posez-moi vos questions.", "label": "Demandez à l’IA tout de suite", "hint": "Ex. : prix · aperçu gratuit · KakaoTalk", "quick": "Voir les questions rapides", "ph": "Posez votre question librement"}, "hi": {"greet": "नमस्ते! कुछ भी पूछिए।", "label": "AI से सीधे पूछें", "hint": "जैसे: कीमत · मुफ़्त प्रीव्यू · KakaoTalk", "quick": "झटपट सवाल देखें", "ph": "जो चाहें खुलकर पूछिए"}, "de": {"greet": "Hallo! Fragen Sie einfach drauflos.", "label": "Die KI direkt fragen", "hint": "z. B. Preis · kostenlose Vorschau · KakaoTalk", "quick": "Schnellfragen ansehen", "ph": "Fragen Sie einfach drauflos"}, "ar": {"greet": "مرحبًا! اسأل عن أي شيء براحتك.", "label": "اسأل الذكاء الاصطناعي مباشرة", "hint": "مثال: السعر · معاينة مجانية · KakaoTalk", "quick": "عرض الأسئلة السريعة", "ph": "اسأل عن أي شيء براحتك"}, "pt": {"greet": "Olá! Pode perguntar o que quiser.", "label": "Pergunte à IA agora", "hint": "Ex.: preços · prévia grátis · KakaoTalk", "quick": "Ver perguntas rápidas", "ph": "Pergunte o que quiser"}, "it": {"greet": "Ciao! Chiedimi pure quello che vuoi.", "label": "Chiedi subito all’IA", "hint": "Es.: prezzi · anteprima gratuita · KakaoTalk", "quick": "Vedi domande rapide", "ph": "Chiedi pure quello che vuoi"}, "th": {"greet": "สวัสดี! สอบถามอะไรก็ได้เลย", "label": "ถาม AI ได้ทันที", "hint": "เช่น ราคา · ดูตัวอย่างฟรี · KakaoTalk", "quick": "ดูคำถามยอดนิยม", "ph": "ถามอะไรก็ได้ตามสบาย"}, "id": {"greet": "Halo! Silakan tanya apa saja.", "label": "Tanya AI langsung", "hint": "Mis.: harga · pratinjau gratis · KakaoTalk", "quick": "Lihat pertanyaan cepat", "ph": "Tanya apa saja dengan santai"}, "vi": {"greet": "Xin chào! Cứ thoải mái hỏi nhé.", "label": "Hỏi AI ngay", "hint": "Ví dụ: giá · Xem trước miễn phí · KakaoTalk", "quick": "Xem câu hỏi nhanh", "ph": "Cứ thoải mái đặt câu hỏi"}, "nl": {"greet": "Hallo! Vraag gerust van alles.", "label": "Vraag het de AI direct", "hint": "Bijv. prijs · gratis kaart · KakaoTalk", "quick": "Snelle vragen bekijken", "ph": "Vraag gerust wat u wilt weten"}};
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
  /* 4단계 단품 도미노(2026-12-27) — 모든 구간에서 0원 무료 명함 · 15개국어 명함 10,000원 · AI 통역 챗봇 월 9,800원 · 5링크 허브 10,000원만 안내한다. */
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

  /* ── 문구 사전 (15개국어 · 2026-12-27 · 4단계 단품 도미노 전용) ────────────────
     0원 무료 명함(/free/) · 15개국어 명함 10,000원(/card/) · AI 통역 챗봇 월 9,800원(/chatbot/) · 5링크 허브 10,000원(/hub/) 만 안내한다. */
  var FUNNEL_PACKS = {"ko":{"badge":"1단계 · 무료 명함 · 0원","fab":"상담","title":"무엇을 도와드릴까요?","greet":"안녕하세요! 쇼츠 에볼브입니다. 0원 무료 명함부터 4단계 단품 순서대로 안내해 드립니다.","foot":"0원 무료 명함 · 15개국어 명함 · AI 통역 챗봇 · 5링크 허브","other":"다른 항목 보기","close":"닫기","items":[{"q":"🪪 1단계 · 무료 명함 · 0원","a":"<b>🪪 1단계 · 무료 명함 · 0원</b><br>내 무료 명함, 1분 만에 완성<br>상호·이름·직함을 넣으면 위 프레임의 내 명함이 실시간으로 채워집니다.<br><b>무료 미리보기 후 바로 결제 · 7일 내 무료 수정 및 100% 환불 · 부가세 포함</b>","act":[{"label":"1개국어 무료로 저장하기 · 0원 →","href":"/free/"}]},{"q":"🌐 2단계 · 15개국어 명함 · 10,000원","a":"<b>🌐 2단계 · 15개국어 명함 · 10,000원</b><br>내 명함이 15개국어로 바뀝니다<br>아래 언어 버튼을 눌러 15개 언어로 바뀌는 내 명함을 비교해 보세요.<br><b>무료 미리보기 후 바로 결제 · 7일 내 무료 수정 및 100% 환불 · 부가세 포함</b>","act":[{"label":"15개국어 명함 받기 · 10,000원 →","href":"/card/"}]},{"q":"🤖 3단계 · 15개국어 AI 통역 챗봇 · 월 9,800원","a":"<b>🤖 3단계 · 15개국어 AI 통역 챗봇 · 월 9,800원</b><br>1개월 9,800원 · 6개월 54,000원 · 1년 79,000원 · 부가세 포함<br>결제 후 7일 내 무료 수정 및 100% 환불 · 부가세 포함<br>무료 미리보기 후 바로 결제 · 7일 내 무료 수정 및 100% 환불 · 부가세 포함","act":[{"label":"월 9,800원 시작하기 →","href":"/chatbot/"}]},{"q":"🔗 4단계 · 5링크 허브 · 10,000원","a":"<b>🔗 4단계 · 5링크 허브 · 10,000원</b><br>내 링크 5개, 한 페이지에 모아 보세요<br>인스타·유튜브·카톡·쇼핑몰·블로그 주소를 넣으면 위 프레임에 내 미니 페이지가 실시간으로 완성됩니다.<br><b>무료 미리보기 후 바로 결제 · 7일 내 무료 수정 및 100% 환불 · 부가세 포함</b>","act":[{"label":"5링크 허브 받기 · 10,000원 →","href":"/hub/"}]}]},"en":{"badge":"Step 1 · Free card · 0 KRW","fab":"Chat","title":"How can we help?","greet":"Hi! This is SHORTS EVOLVE. We guide you through the 4 single-step products, starting with a free 0-KRW card.","foot":"Free card · 15-language card · AI translation chatbot · 5-link hub","other":"See other items","close":"Close","items":[{"q":"🪪 Step 1 · Free card · 0 KRW","a":"<b>🪪 Step 1 · Free card · 0 KRW</b><br>Your free business card in a minute<br>Type your shop name, your name and a title — the card in the frame above fills in live.<br><b>Free preview, then pay · free fixes within 7 days and a 100% refund · VAT included</b>","act":[{"label":"Save my 1-language card · free →","href":"/free/?lang=en"}]},{"q":"🌐 Step 2 · 15-language card · 10,000 KRW","a":"<b>🌐 Step 2 · 15-language card · 10,000 KRW</b><br>Your card now speaks 15 languages<br>Tap the language buttons below to compare your card in 15 languages.<br><b>Free preview, then pay · free fixes within 7 days and a 100% refund · VAT included</b>","act":[{"label":"Get my 15-language card · 10,000 KRW →","href":"/card/?lang=en"}]},{"q":"🤖 Step 3 · 15-language AI translation chatbot · 9,800 KRW/month","a":"<b>🤖 Step 3 · 15-language AI translation chatbot · 9,800 KRW/month</b><br>1 month 9,800 KRW · 6 months 54,000 KRW · 1 year 79,000 KRW · VAT included<br>Free fixes within 7 days and a 100% refund after payment · VAT included<br>Free preview, then pay · free fixes within 7 days and a 100% refund · VAT included","act":[{"label":"Start for 9,800 KRW/month →","href":"/chatbot/?lang=en"}]},{"q":"🔗 Step 4 · 5-link hub · 10,000 KRW","a":"<b>🔗 Step 4 · 5-link hub · 10,000 KRW</b><br>Put your 5 links on one page<br>Enter your Instagram, YouTube, KakaoTalk, shop and blog addresses — your mini page appears live in the frame above.<br><b>Free preview, then pay · free fixes within 7 days and a 100% refund · VAT included</b>","act":[{"label":"Get my 5-link hub · 10,000 KRW →","href":"/hub/?lang=en"}]}]},"ja":{"badge":"ステップ1 · 無料名刺 · 0円","fab":"相談","title":"ご用件は何でしょうか？","greet":"こんにちは、SHORTS EVOLVEです。0円の無料名刺から4ステップの単品を順番にご案内します。","foot":"無料名刺 · 15言語名刺 · AI通訳チャットボット · 5リンクハブ","other":"他の項目を見る","close":"閉じる","items":[{"q":"🪪 ステップ1 · 無料名刺 · 0円","a":"<b>🪪 ステップ1 · 無料名刺 · 0円</b><br>無料名刺が1分で完成<br>店名・名前・肩書きを入れると、上のフレームの名刺がリアルタイムで埋まります。<br><b>無料プレビューのあとすぐ決済 · 7日以内の無料修正と100%返金 · 税込</b>","act":[{"label":"1言語の名刺を無料で保存 · 0円 →","href":"/free/?lang=ja"}]},{"q":"🌐 ステップ2 · 15言語名刺 · 10,000ウォン","a":"<b>🌐 ステップ2 · 15言語名刺 · 10,000ウォン</b><br>あなたの名刺が15言語に変わります<br>下の言語ボタンを押して、15言語に変わる名刺を見比べてください。<br><b>無料プレビューのあとすぐ決済 · 7日以内の無料修正と100%返金 · 税込</b>","act":[{"label":"15言語名刺を受け取る · 10,000ウォン →","href":"/card/?lang=ja"}]},{"q":"🤖 STEP 3 · 15言語AI通訳チャットボット · 月9,800ウォン","a":"<b>🤖 STEP 3 · 15言語AI通訳チャットボット · 月9,800ウォン</b><br>1か月 9,800ウォン · 6か月 54,000ウォン · 1年 79,000ウォン · 税込<br>決済後7日以内の無料修正と100%返金 · 税込<br>無料プレビューのあとすぐ決済 · 7日以内の無料修正と100%返金 · 税込","act":[{"label":"月9,800ウォンで始める →","href":"/chatbot/?lang=ja"}]},{"q":"🔗 ステップ4 · 5リンクハブ · 10,000ウォン","a":"<b>🔗 ステップ4 · 5リンクハブ · 10,000ウォン</b><br>あなたのリンク5本を1ページに<br>インスタ・YouTube・カカオトーク・ショップ・ブログのアドレスを入れると、上のフレームにミニページがリアルタイムで完成します。<br><b>無料プレビューのあとすぐ決済 · 7日以内の無料修正と100%返金 · 税込</b>","act":[{"label":"5リンクハブを受け取る · 10,000ウォン →","href":"/hub/?lang=ja"}]}]},"zh":{"badge":"第1步 · 免费名片 · 0元","fab":"咨询","title":"有什么可以帮您？","greet":"您好！这里是 SHORTS EVOLVE。从0元免费名片开始，按4个单步顺序为您介绍。","foot":"免费名片 · 15种语言名片 · AI翻译聊天机器人 · 5链接主页","other":"查看其他项目","close":"关闭","items":[{"q":"🪪 第1步 · 免费名片 · 0元","a":"<b>🪪 第1步 · 免费名片 · 0元</b><br>1分钟做好免费名片<br>填写店名、姓名、头衔，上方框架里的名片就会实时填入。<br><b>免费预览后立即付款 · 7天内免费修改，不满意100%退款 · 含税</b>","act":[{"label":"免费保存 1种语言名片 · 0元 →","href":"/free/?lang=zh"}]},{"q":"🌐 第2步 · 15种语言名片 · 10,000韩元","a":"<b>🌐 第2步 · 15种语言名片 · 10,000韩元</b><br>你的名片变成15种语言<br>点击下方语言按钮，对比15种语言的个人名片。<br><b>免费预览后立即付款 · 7天内免费修改，不满意100%退款 · 含税</b>","act":[{"label":"领取15种语言名片 · 10,000韩元 →","href":"/card/?lang=zh"}]},{"q":"🤖 第3步 · 15种语言 AI 翻译聊天机器人 · 每月9,800韩元","a":"<b>🤖 第3步 · 15种语言 AI 翻译聊天机器人 · 每月9,800韩元</b><br>1个月 9,800 韩元 · 6个月 54,000 韩元 · 1年 79,000 韩元 · 含税<br>支付后7天内免费修改，不满意100%退款 · 含税<br>免费预览后立即付款 · 7天内免费修改，不满意100%退款 · 含税","act":[{"label":"每月 9,800 韩元 开始使用 →","href":"/chatbot/?lang=zh"}]},{"q":"🔗 第4步 · 5链接中心 · 10,000韩元","a":"<b>🔗 第4步 · 5链接中心 · 10,000韩元</b><br>把5个链接放在一个页面<br>填入 Instagram、YouTube、KakaoTalk、网店、博客地址，上方框架里的迷你页面就会实时完成。<br><b>免费预览后立即付款 · 7天内免费修改，不满意100%退款 · 含税</b>","act":[{"label":"领取5链接中心 · 10,000韩元 →","href":"/hub/?lang=zh"}]}]},"es":{"badge":"Paso 1 · Tarjeta gratis · 0 KRW","fab":"Chat","title":"¿En qué podemos ayudarte?","greet":"¡Hola! Somos SHORTS EVOLVE. Te guiamos por los 4 productos individuales, empezando por la tarjeta gratis de 0 KRW.","foot":"Tarjeta gratis · Tarjeta 15 idiomas · Chatbot IA · Hub de 5 enlaces","other":"Ver otros","close":"Cerrar","items":[{"q":"🪪 Paso 1 · Tarjeta gratis · 0 KRW","a":"<b>🪪 Paso 1 · Tarjeta gratis · 0 KRW</b><br>Tu tarjeta de visita gratis en un minuto<br>Escribe el nombre de tu tienda, tu nombre y tu cargo: la tarjeta del marco de arriba se rellena en vivo.<br><b>Vista previa gratis y luego pagas · correcciones gratis en 7 días y reembolso del 100 % · IVA incluido</b>","act":[{"label":"Guardar mi tarjeta en 1 idioma · gratis →","href":"/free/?lang=es"}]},{"q":"🌐 Paso 2 · Tarjeta en 15 idiomas · 10.000 KRW","a":"<b>🌐 Paso 2 · Tarjeta en 15 idiomas · 10.000 KRW</b><br>Tu tarjeta ahora habla 15 idiomas<br>Toca los botones de idioma de abajo para comparar tu tarjeta en 15 idiomas.<br><b>Vista previa gratis y luego pagas · correcciones gratis en 7 días y reembolso del 100 % · IVA incluido</b>","act":[{"label":"Recibir mi tarjeta en 15 idiomas · 10.000 KRW →","href":"/card/?lang=es"}]},{"q":"🤖 Paso 3 · Chatbot IA de traducción en 15 idiomas · 9.800 KRW/mes","a":"<b>🤖 Paso 3 · Chatbot IA de traducción en 15 idiomas · 9.800 KRW/mes</b><br>1 mes 9.800 KRW · 6 meses 54.000 KRW · 1 año 79.000 KRW · IVA incluido<br>Correcciones gratis en 7 días y reembolso del 100 % tras pagar · IVA incluido<br>Vista previa gratis y luego pagas · correcciones gratis en 7 días y reembolso del 100 % · IVA incluido","act":[{"label":"Empezar por 9.800 KRW/mes →","href":"/chatbot/?lang=es"}]},{"q":"🔗 Paso 4 · Hub de 5 enlaces · 10.000 KRW","a":"<b>🔗 Paso 4 · Hub de 5 enlaces · 10.000 KRW</b><br>Tus 5 enlaces en una sola página<br>Escribe tus direcciones de Instagram, YouTube, KakaoTalk, tienda y blog: tu mini página aparece en vivo en el marco de arriba.<br><b>Vista previa gratis y luego pagas · correcciones gratis en 7 días y reembolso del 100 % · IVA incluido</b>","act":[{"label":"Recibir mi hub de 5 enlaces · 10.000 KRW →","href":"/hub/?lang=es"}]}]},"fr":{"badge":"Étape 1 · Carte gratuite · 0 KRW","fab":"Chat","title":"Comment pouvons-nous vous aider ?","greet":"Bonjour, ici SHORTS EVOLVE. Nous vous guidons pas à pas parmi les 4 produits individuels, à commencer par la carte gratuite à 0 KRW.","foot":"Carte gratuite · Carte 15 langues · Chatbot IA · Hub de 5 liens","other":"Voir d’autres","close":"Fermer","items":[{"q":"🪪 Étape 1 · Carte gratuite · 0 KRW","a":"<b>🪪 Étape 1 · Carte gratuite · 0 KRW</b><br>Votre carte de visite gratuite en une minute<br>Saisissez le nom de votre boutique, votre nom et une fonction : la carte du cadre ci-dessus se remplit en direct.<br><b>Aperçu gratuit puis paiement · corrections gratuites sous 7 jours, remboursement 100 % sinon · TVA incluse</b>","act":[{"label":"Enregistrer ma carte en 1 langue · gratuit →","href":"/free/?lang=fr"}]},{"q":"🌐 Étape 2 · Carte en 15 langues · 10 000 KRW","a":"<b>🌐 Étape 2 · Carte en 15 langues · 10 000 KRW</b><br>Votre carte parle maintenant 15 langues<br>Touchez les boutons de langue ci-dessous pour comparer votre carte en 15 langues.<br><b>Aperçu gratuit puis paiement · corrections gratuites sous 7 jours, remboursement 100 % sinon · TVA incluse</b>","act":[{"label":"Recevoir ma carte 15 langues · 10 000 KRW →","href":"/card/?lang=fr"}]},{"q":"🤖 Étape 3 · Chatbot IA de traduction en 15 langues · 9 800 KRW/mois","a":"<b>🤖 Étape 3 · Chatbot IA de traduction en 15 langues · 9 800 KRW/mois</b><br>1 mois 9 800 KRW · 6 mois 54 000 KRW · 1 an 79 000 KRW · TVA incluse<br>Corrections gratuites sous 7 jours, remboursement 100 % sinon après paiement · TVA incluse<br>Aperçu gratuit puis paiement · corrections gratuites sous 7 jours, remboursement 100 % sinon · TVA incluse","act":[{"label":"Commencer à 9 800 KRW/mois →","href":"/chatbot/?lang=fr"}]},{"q":"🔗 Étape 4 · Hub de 5 liens · 10 000 KRW","a":"<b>🔗 Étape 4 · Hub de 5 liens · 10 000 KRW</b><br>Vos 5 liens sur une seule page<br>Saisissez vos adresses Instagram, YouTube, KakaoTalk, boutique et blog : votre mini-page apparaît en direct dans le cadre ci-dessus.<br><b>Aperçu gratuit puis paiement · corrections gratuites sous 7 jours, remboursement 100 % sinon · TVA incluse</b>","act":[{"label":"Recevoir mon hub de 5 liens · 10 000 KRW →","href":"/hub/?lang=fr"}]}]},"hi":{"badge":"चरण 1 · मुफ़्त कार्ड · 0 वॉन","fab":"चैट","title":"हम कैसे मदद करें?","greet":"नमस्ते! SHORTS EVOLVE है। हम 4 एक-एक उत्पाद क्रम से बताते हैं — 0 KRW मुफ़्त कार्ड से शुरू।","foot":"मुफ़्त कार्ड · 15 भाषा कार्ड · AI चैटबॉट · 5-लिंक हब","other":"अन्य देखें","close":"बंद करें","items":[{"q":"🪪 चरण 1 · मुफ़्त कार्ड · 0 वॉन","a":"<b>🪪 चरण 1 · मुफ़्त कार्ड · 0 वॉन</b><br>एक मिनट में मुफ़्त विज़िटिंग कार्ड<br>दुकान का नाम, अपना नाम और पद डालें — ऊपर फ़्रेम का कार्ड लाइव भरता जाएगा।<br><b>मुफ़्त प्रीव्यू के बाद भुगतान · 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल</b>","act":[{"label":"1 भाषा कार्ड मुफ़्त सेव करें · 0 वॉन →","href":"/free/?lang=hi"}]},{"q":"🌐 चरण 2 · 15 भाषा कार्ड · 10,000 वॉन","a":"<b>🌐 चरण 2 · 15 भाषा कार्ड · 10,000 वॉन</b><br>अब आपका कार्ड 15 भाषाओं में बोलता है<br>नीचे भाषा बटन दबाकर 15 भाषाओं में अपना कार्ड तुलना करें।<br><b>मुफ़्त प्रीव्यू के बाद भुगतान · 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल</b>","act":[{"label":"15 भाषा कार्ड लें · 10,000 वॉन →","href":"/card/?lang=hi"}]},{"q":"🤖 चरण 3 · 15 भाषा AI अनुवाद चैटबॉट · 9,800 KRW/माह","a":"<b>🤖 चरण 3 · 15 भाषा AI अनुवाद चैटबॉट · 9,800 KRW/माह</b><br>1 माह 9,800 वॉन · 6 माह 54,000 वॉन · 1 वर्ष 79,000 वॉन · वैट शामिल<br>भुगतान के बाद 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल<br>मुफ़्त प्रीव्यू के बाद भुगतान · 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल","act":[{"label":"9,800 वॉन/माह में शुरू करें →","href":"/chatbot/?lang=hi"}]},{"q":"🔗 चरण 4 · 5 लिंक हब · 10,000 वॉन","a":"<b>🔗 चरण 4 · 5 लिंक हब · 10,000 वॉन</b><br>आपके 5 लिंक, एक पेज पर<br>Instagram, YouTube, KakaoTalk, दुकान, ब्लॉग के पते डालें — ऊपर फ़्रेम में मिनी पेज लाइव बनता है।<br><b>मुफ़्त प्रीव्यू के बाद भुगतान · 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल</b>","act":[{"label":"5 लिंक हब लें · 10,000 वॉन →","href":"/hub/?lang=hi"}]}]},"de":{"badge":"Schritt 1 · Kostenlose Karte · 0 KRW","fab":"Chat","title":"Wie können wir helfen?","greet":"Hallo! Hier ist SHORTS EVOLVE. Wir führen Sie durch die 4 Einzelprodukte, beginnend mit der kostenlosen 0-KRW-Karte.","foot":"Gratis-Karte · 15-Sprachen-Karte · KI-Chatbot · 5-Link-Hub","other":"Andere ansehen","close":"Schließen","items":[{"q":"🪪 Schritt 1 · Kostenlose Karte · 0 KRW","a":"<b>🪪 Schritt 1 · Kostenlose Karte · 0 KRW</b><br>Ihre kostenlose Visitenkarte in einer Minute<br>Ladenname, Name und Titel eingeben – die Karte im Rahmen oben füllt sich live.<br><b>Kostenlose Vorschau, dann zahlen · kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung · inkl. MwSt.</b>","act":[{"label":"Meine 1-Sprachen-Karte kostenlos speichern →","href":"/free/?lang=de"}]},{"q":"🌐 Schritt 2 · Karte in 15 Sprachen · 10.000 KRW","a":"<b>🌐 Schritt 2 · Karte in 15 Sprachen · 10.000 KRW</b><br>Ihre Karte spricht jetzt 15 Sprachen<br>Tippen Sie unten auf die Sprachknöpfe und vergleichen Sie Ihre Karte in 15 Sprachen.<br><b>Kostenlose Vorschau, dann zahlen · kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung · inkl. MwSt.</b>","act":[{"label":"Meine 15-Sprachen-Karte holen · 10.000 KRW →","href":"/card/?lang=de"}]},{"q":"🤖 Schritt 3 · 15-sprachiger KI-Übersetzungs-Chatbot · 9.800 KRW/Monat","a":"<b>🤖 Schritt 3 · 15-sprachiger KI-Übersetzungs-Chatbot · 9.800 KRW/Monat</b><br>1 Monat 9.800 KRW · 6 Monate 54.000 KRW · 1 Jahr 79.000 KRW · inkl. MwSt.<br>Kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung nach Zahlung · inkl. MwSt.<br>Kostenlose Vorschau, dann zahlen · kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung · inkl. MwSt.","act":[{"label":"Für 9.800 KRW/Monat starten →","href":"/chatbot/?lang=de"}]},{"q":"🔗 Schritt 4 · 5-Link-Hub · 10.000 KRW","a":"<b>🔗 Schritt 4 · 5-Link-Hub · 10.000 KRW</b><br>Ihre 5 Links auf einer Seite<br>Instagram-, YouTube-, KakaoTalk-, Shop- und Blog-Adressen eingeben – Ihre Mini-Seite erscheint live im Rahmen oben.<br><b>Kostenlose Vorschau, dann zahlen · kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung · inkl. MwSt.</b>","act":[{"label":"Meinen 5-Link-Hub holen · 10.000 KRW →","href":"/hub/?lang=de"}]}]},"ar":{"badge":"الخطوة 1 · البطاقة المجانية · 0 وون","fab":"دردشة","title":"كيف نساعدك؟","greet":"مرحبًا! هذه SHORTS EVOLVE. نرشدك إلى 4 منتجات منفصلة بالترتيب بدءًا من البطاقة المجانية بـ0 وون.","foot":"بطاقة مجانية · بطاقة 15 لغة · شات بوت AI · مركز 5 روابط","other":"عرض أخرى","close":"إغلاق","items":[{"q":"🪪 الخطوة 1 · البطاقة المجانية · 0 وون","a":"<b>🪪 الخطوة 1 · البطاقة المجانية · 0 وون</b><br>بطاقتك المجانية في دقيقة<br>اكتب اسم المتجر واسمك ومسمّاك — تمتلئ بطاقة الإطار أعلاه مباشرة.<br><b>معاينة مجانية ثم الدفع · تعديل مجاني خلال 7 أيام واسترداد 100% · شامل الضريبة</b>","act":[{"label":"احفظ بطاقة بلغة واحدة مجانًا · 0 وون →","href":"/free/?lang=ar"}]},{"q":"🌐 الخطوة 2 · بطاقة بـ15 لغة · 10,000 وون","a":"<b>🌐 الخطوة 2 · بطاقة بـ15 لغة · 10,000 وون</b><br>بطاقتك تتحدث الآن 15 لغة<br>اضغط أزرار اللغة أدناه وقارن بطاقتك بـ15 لغة.<br><b>معاينة مجانية ثم الدفع · تعديل مجاني خلال 7 أيام واسترداد 100% · شامل الضريبة</b>","act":[{"label":"احصل على بطاقتي بـ15 لغة · 10,000 وون →","href":"/card/?lang=ar"}]},{"q":"🤖 الخطوة 3 · شات بوت ترجمة AI بـ15 لغة · 9,800 وون شهريًا","a":"<b>🤖 الخطوة 3 · شات بوت ترجمة AI بـ15 لغة · 9,800 وون شهريًا</b><br>شهر 9,800 وون · 6 أشهر 54,000 وون · سنة 79,000 وون · شامل الضريبة<br>تعديل مجاني خلال 7 أيام واسترداد 100% بعد الدفع · شامل الضريبة<br>معاينة مجانية ثم الدفع · تعديل مجاني خلال 7 أيام واسترداد 100% · شامل الضريبة","act":[{"label":"ابدأ بـ9,800 وون شهريًا →","href":"/chatbot/?lang=ar"}]},{"q":"🔗 الخطوة 4 · مركز 5 روابط · 10,000 وون","a":"<b>🔗 الخطوة 4 · مركز 5 روابط · 10,000 وون</b><br>روابطك الخمسة في صفحة واحدة<br>اكتب عناوين إنستغرام ويوتيوب وكاكاو توك والمتجر والمدونة — تظهر صفحتك المصغرة مباشرة في الإطار أعلاه.<br><b>معاينة مجانية ثم الدفع · تعديل مجاني خلال 7 أيام واسترداد 100% · شامل الضريبة</b>","act":[{"label":"احصل على مركز الروابط الخمسة · 10,000 وون →","href":"/hub/?lang=ar"}]}]},"pt":{"badge":"Passo 1 · Cartão grátis · 0 KRW","fab":"Chat","title":"Como podemos ajudar?","greet":"Olá! Aqui é a SHORTS EVOLVE. Guiamos você pelos 4 produtos avulsos, começando pelo cartão grátis de 0 KRW.","foot":"Cartão grátis · Cartão 15 idiomas · Chatbot IA · Hub de 5 links","other":"Ver outros","close":"Fechar","items":[{"q":"🪪 Passo 1 · Cartão grátis · 0 KRW","a":"<b>🪪 Passo 1 · Cartão grátis · 0 KRW</b><br>Seu cartão de visita grátis em 1 minuto<br>Digite o nome da loja, seu nome e cargo: o cartão no quadro acima se preenche ao vivo.<br><b>Prévia grátis e depois paga · correções grátis em 7 dias, reembolso de 100% se não gostar · IVA incluído</b>","act":[{"label":"Salvar meu cartão em 1 idioma · grátis →","href":"/free/?lang=pt"}]},{"q":"🌐 Passo 2 · Cartão em 15 idiomas · 10.000 KRW","a":"<b>🌐 Passo 2 · Cartão em 15 idiomas · 10.000 KRW</b><br>Seu cartão agora fala 15 idiomas<br>Toque nos botões de idioma abaixo para comparar seu cartão em 15 idiomas.<br><b>Prévia grátis e depois paga · correções grátis em 7 dias, reembolso de 100% se não gostar · IVA incluído</b>","act":[{"label":"Receber meu cartão em 15 idiomas · 10.000 KRW →","href":"/card/?lang=pt"}]},{"q":"🤖 Passo 3 · Chatbot IA de tradução em 15 idiomas · 9.800 KRW/mês","a":"<b>🤖 Passo 3 · Chatbot IA de tradução em 15 idiomas · 9.800 KRW/mês</b><br>1 mês 9.800 KRW · 6 meses 54.000 KRW · 1 ano 79.000 KRW · IVA incluído<br>Correções grátis em 7 dias, reembolso de 100% se não gostar após o pagamento · IVA incluído<br>Prévia grátis e depois paga · correções grátis em 7 dias, reembolso de 100% se não gostar · IVA incluído","act":[{"label":"Começar por 9.800 KRW/mês →","href":"/chatbot/?lang=pt"}]},{"q":"🔗 Passo 4 · Hub de 5 links · 10.000 KRW","a":"<b>🔗 Passo 4 · Hub de 5 links · 10.000 KRW</b><br>Seus 5 links numa só página<br>Digite seus endereços de Instagram, YouTube, KakaoTalk, loja e blog: sua mini página aparece ao vivo no quadro acima.<br><b>Prévia grátis e depois paga · correções grátis em 7 dias, reembolso de 100% se não gostar · IVA incluído</b>","act":[{"label":"Receber meu hub de 5 links · 10.000 KRW →","href":"/hub/?lang=pt"}]}]},"it":{"badge":"Passaggio 1 · Biglietto gratuito · 0 KRW","fab":"Chat","title":"Come possiamo aiutarti?","greet":"Ciao! Siamo SHORTS EVOLVE. Ti guidiamo tra i 4 prodotti singoli, partendo dal biglietto gratuito da 0 KRW.","foot":"Biglietto gratuito · Biglietto 15 lingue · Chatbot IA · Hub 5 link","other":"Vedi altri","close":"Chiudi","items":[{"q":"🪪 Passaggio 1 · Biglietto gratuito · 0 KRW","a":"<b>🪪 Passaggio 1 · Biglietto gratuito · 0 KRW</b><br>Il tuo biglietto gratuito in un minuto<br>Scrivi il nome del negozio, il tuo nome e il ruolo: il biglietto nel riquadro sopra si riempie in diretta.<br><b>Anteprima gratuita e poi paghi · modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace · IVA inclusa</b>","act":[{"label":"Salva il mio biglietto in 1 lingua · gratis →","href":"/free/?lang=it"}]},{"q":"🌐 Passaggio 2 · Biglietto in 15 lingue · 10.000 KRW","a":"<b>🌐 Passaggio 2 · Biglietto in 15 lingue · 10.000 KRW</b><br>Il tuo biglietto ora parla 15 lingue<br>Tocca i pulsanti di lingua qui sotto per confrontare il tuo biglietto in 15 lingue.<br><b>Anteprima gratuita e poi paghi · modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace · IVA inclusa</b>","act":[{"label":"Ricevi il mio biglietto in 15 lingue · 10.000 KRW →","href":"/card/?lang=it"}]},{"q":"🤖 Passo 3 · Chatbot IA di traduzione in 15 lingue · 9.800 KRW/mese","a":"<b>🤖 Passo 3 · Chatbot IA di traduzione in 15 lingue · 9.800 KRW/mese</b><br>1 mese 9.800 KRW · 6 mesi 54.000 KRW · 1 anno 79.000 KRW · IVA inclusa<br>Modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace dopo il pagamento · IVA inclusa<br>Anteprima gratuita e poi paghi · modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace · IVA inclusa","act":[{"label":"Inizia a 9.800 KRW/mese →","href":"/chatbot/?lang=it"}]},{"q":"🔗 Passaggio 4 · Hub di 5 link · 10.000 KRW","a":"<b>🔗 Passaggio 4 · Hub di 5 link · 10.000 KRW</b><br>I tuoi 5 link in una sola pagina<br>Inserisci gli indirizzi di Instagram, YouTube, KakaoTalk, negozio e blog: la mini pagina appare in diretta nel riquadro sopra.<br><b>Anteprima gratuita e poi paghi · modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace · IVA inclusa</b>","act":[{"label":"Ricevi il mio hub di 5 link · 10.000 KRW →","href":"/hub/?lang=it"}]}]},"th":{"badge":"ขั้นที่ 1 · นามบัตรฟรี · 0 วอน","fab":"แชต","title":"ให้เราช่วยอะไรดี?","greet":"สวัสดี! นี่คือ SHORTS EVOLVE เราพาไปดูสินค้าเดี่ยว 4 ขั้นตอน เริ่มจากนามบัตรฟรี 0 วอน","foot":"นามบัตรฟรี · นามบัตร 15 ภาษา · แชตบอต AI · ฮับ 5 ลิงก์","other":"ดูรายการอื่น","close":"ปิด","items":[{"q":"🪪 ขั้นที่ 1 · นามบัตรฟรี · 0 วอน","a":"<b>🪪 ขั้นที่ 1 · นามบัตรฟรี · 0 วอน</b><br>นามบัตรฟรีของคุณเสร็จใน 1 นาที<br>ใส่ชื่อร้าน ชื่อ และตำแหน่ง นามบัตรในกรอบด้านบนจะเติมให้ทันที<br><b>ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% · รวม VAT</b>","act":[{"label":"บันทึกนามบัตร 1 ภาษา ฟรี · 0 วอน →","href":"/free/?lang=th"}]},{"q":"🌐 ขั้นที่ 2 · นามบัตร 15 ภาษา · 10,000 วอน","a":"<b>🌐 ขั้นที่ 2 · นามบัตร 15 ภาษา · 10,000 วอน</b><br>นามบัตรของคุณพูดได้ 15 ภาษาแล้ว<br>กดปุ่มภาษาด้านล่างเพื่อเปรียบเทียนามบัตรของคุณใน 15 ภาษา<br><b>ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% · รวม VAT</b>","act":[{"label":"รับนามบัตร 15 ภาษา · 10,000 วอน →","href":"/card/?lang=th"}]},{"q":"🤖 ขั้นที่ 3 · แชตบอตแปลภาษา AI 15 ภาษา · 9,800 วอน/เดือน","a":"<b>🤖 ขั้นที่ 3 · แชตบอตแปลภาษา AI 15 ภาษา · 9,800 วอน/เดือน</b><br>1 เดือน 9,800 วอน · 6 เดือน 54,000 วอน · 1 ปี 79,000 วอน · รวม VAT<br>แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% หลังชำระ · รวม VAT<br>ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% · รวม VAT","act":[{"label":"เริ่มที่เดือนละ 9,800 วอน →","href":"/chatbot/?lang=th"}]},{"q":"🔗 ขั้นที่ 4 · ลิงก์ฮับ 5 ลิงก์ · 10,000 วอน","a":"<b>🔗 ขั้นที่ 4 · ลิงก์ฮับ 5 ลิงก์ · 10,000 วอน</b><br>5 ลิงก์ของคุณในหน้าเดียว<br>ใส่ที่อยู่ Instagram, YouTube, KakaoTalk, ร้านค้า, บล็อก มินิเพจจะขึ้นเรียลไทม์ในกรอบด้านบน<br><b>ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% · รวม VAT</b>","act":[{"label":"รับลิงก์ฮับ 5 ลิงก์ · 10,000 วอน →","href":"/hub/?lang=th"}]}]},"id":{"badge":"Langkah 1 · Kartu gratis · 0 KRW","fab":"Chat","title":"Ada yang bisa kami bantu?","greet":"Halo! Ini SHORTS EVOLVE. Kami memandu 4 produk terpisah berurutan, mulai dari kartu gratis 0 KRW.","foot":"Kartu gratis · Kartu 15 bahasa · Chatbot AI · Hub 5 tautan","other":"Lihat lainnya","close":"Tutup","items":[{"q":"🪪 Langkah 1 · Kartu gratis · 0 KRW","a":"<b>🪪 Langkah 1 · Kartu gratis · 0 KRW</b><br>Kartu nama gratis Anda dalam 1 menit<br>Isi nama toko, nama, dan jabatan — kartu di bingkai atas terisi langsung.<br><b>Pratinjau gratis lalu bayar · revisi gratis dalam 7 hari, tidak puas uang kembali 100% · termasuk PPN</b>","act":[{"label":"Simpan kartu 1 bahasa · gratis →","href":"/free/?lang=id"}]},{"q":"🌐 Langkah 2 · Kartu 15 bahasa · 10.000 KRW","a":"<b>🌐 Langkah 2 · Kartu 15 bahasa · 10.000 KRW</b><br>Kartu Anda kini berbicara 15 bahasa<br>Ketuk tombol bahasa di bawah untuk membandingkan kartu Anda dalam 15 bahasa.<br><b>Pratinjau gratis lalu bayar · revisi gratis dalam 7 hari, tidak puas uang kembali 100% · termasuk PPN</b>","act":[{"label":"Terima kartu 15 bahasa · 10.000 KRW →","href":"/card/?lang=id"}]},{"q":"🤖 Langkah 3 · Chatbot terjemahan AI 15 bahasa · 9.800 KRW/bulan","a":"<b>🤖 Langkah 3 · Chatbot terjemahan AI 15 bahasa · 9.800 KRW/bulan</b><br>1 bulan 9.800 KRW · 6 bulan 54.000 KRW · 1 tahun 79.000 KRW · termasuk PPN<br>Revisi gratis dalam 7 hari, tidak puas uang kembali 100% setelah bayar · termasuk PPN<br>Pratinjau gratis lalu bayar · revisi gratis dalam 7 hari, tidak puas uang kembali 100% · termasuk PPN","act":[{"label":"Mulai 9.800 KRW/bulan →","href":"/chatbot/?lang=id"}]},{"q":"🔗 Langkah 4 · Hub 5 tautan · 10.000 KRW","a":"<b>🔗 Langkah 4 · Hub 5 tautan · 10.000 KRW</b><br>5 tautan Anda dalam satu halaman<br>Isi alamat Instagram, YouTube, KakaoTalk, toko, dan blog: halaman mini muncul langsung di bingkai atas.<br><b>Pratinjau gratis lalu bayar · revisi gratis dalam 7 hari, tidak puas uang kembali 100% · termasuk PPN</b>","act":[{"label":"Terima hub 5 tautan · 10.000 KRW →","href":"/hub/?lang=id"}]}]},"vi":{"badge":"Bước 1 · Danh thiếp miễn phí · 0 KRW","fab":"Chat","title":"Chúng tôi giúp gì được?","greet":"Xin chào! Đây là SHORTS EVOLVE. Chúng tôi hướng dẫn 4 sản phẩm rời theo thứ tự, bắt đầu từ danh thiếp miễn phí 0 KRW.","foot":"Danh thiếp miễn phí · Danh thiếp 15 ngôn ngữ · Chatbot AI · Hub 5 liên kết","other":"Xem mục khác","close":"Đóng","items":[{"q":"🪪 Bước 1 · Danh thiếp miễn phí · 0 KRW","a":"<b>🪪 Bước 1 · Danh thiếp miễn phí · 0 KRW</b><br>Danh thiếp miễn phí của bạn trong 1 phút<br>Nhập tên cửa hàng, tên và chức danh — danh thiếp trong khung trên điền trực tiếp.<br><b>Xem thử miễn phí rồi thanh toán · sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% · đã gồm VAT</b>","act":[{"label":"Lưu danh thiếp 1 ngôn ngữ · miễn phí →","href":"/free/?lang=vi"}]},{"q":"🌐 Bước 2 · Danh thiếp 15 ngôn ngữ · 10.000 KRW","a":"<b>🌐 Bước 2 · Danh thiếp 15 ngôn ngữ · 10.000 KRW</b><br>Danh thiếp của bạn giờ nói 15 ngôn ngữ<br>Nhấn các nút ngôn ngữ bên dưới để so sánh danh thiếp trong 15 ngôn ngữ.<br><b>Xem thử miễn phí rồi thanh toán · sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% · đã gồm VAT</b>","act":[{"label":"Nhận danh thiếp 15 ngôn ngữ · 10.000 KRW →","href":"/card/?lang=vi"}]},{"q":"🤖 Bước 3 · Chatbot dịch AI 15 ngôn ngữ · 9.800 KRW/tháng","a":"<b>🤖 Bước 3 · Chatbot dịch AI 15 ngôn ngữ · 9.800 KRW/tháng</b><br>1 tháng 9.800 KRW · 6 tháng 54.000 KRW · 1 năm 79.000 KRW · đã gồm VAT<br>Sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% sau thanh toán · đã gồm VAT<br>Xem thử miễn phí rồi thanh toán · sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% · đã gồm VAT","act":[{"label":"Bắt đầu chỉ 9.800 KRW/tháng →","href":"/chatbot/?lang=vi"}]},{"q":"🔗 Bước 4 · Hub 5 liên kết · 10.000 KRW","a":"<b>🔗 Bước 4 · Hub 5 liên kết · 10.000 KRW</b><br>5 liên kết của bạn trên một trang<br>Nhập địa chỉ Instagram, YouTube, KakaoTalk, cửa hàng, blog — trang mini hiện trực tiếp trong khung phía trên.<br><b>Xem thử miễn phí rồi thanh toán · sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% · đã gồm VAT</b>","act":[{"label":"Nhận hub 5 liên kết · 10.000 KRW →","href":"/hub/?lang=vi"}]}]},"nl":{"badge":"Stap 1 · Gratis kaart · 0 KRW","fab":"Chat","title":"Waarmee kunnen we helpen?","greet":"Hallo! Dit is SHORTS EVOLVE. We leiden je door de 4 losse producten, te beginnen met de gratis kaart van 0 KRW.","foot":"Gratis kaart · 15-talige kaart · AI-chatbot · 5-linkhub","other":"Andere bekijken","close":"Sluiten","items":[{"q":"🪪 Stap 1 · Gratis kaart · 0 KRW","a":"<b>🪪 Stap 1 · Gratis kaart · 0 KRW</b><br>Je gratis visitekaartje in een minuut<br>Vul winkelnaam, je naam en functie in — de kaart in het kader boven vult zich live.<br><b>Gratis voorbeeld en dan betalen · gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt · incl. btw</b>","act":[{"label":"Sla mijn kaart in 1 taal op · gratis →","href":"/free/?lang=nl"}]},{"q":"🌐 Stap 2 · Kaart in 15 talen · 10.000 KRW","a":"<b>🌐 Stap 2 · Kaart in 15 talen · 10.000 KRW</b><br>Je kaart spreekt nu 15 talen<br>Tik op de taalknoppen hieronder om je kaart in 15 talen te vergelijken.<br><b>Gratis voorbeeld en dan betalen · gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt · incl. btw</b>","act":[{"label":"Ontvang mijn kaart in 15 talen · 10.000 KRW →","href":"/card/?lang=nl"}]},{"q":"🤖 Stap 3 · 15-talige AI-vertaalchatbot · 9.800 KRW/maand","a":"<b>🤖 Stap 3 · 15-talige AI-vertaalchatbot · 9.800 KRW/maand</b><br>1 maand 9.800 KRW · 6 maanden 54.000 KRW · 1 jaar 79.000 KRW · incl. btw<br>Gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt na betaling · incl. btw<br>Gratis voorbeeld en dan betalen · gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt · incl. btw","act":[{"label":"Start voor 9.800 KRW/maand →","href":"/chatbot/?lang=nl"}]},{"q":"🔗 Stap 4 · 5-linkhub · 10.000 KRW","a":"<b>🔗 Stap 4 · 5-linkhub · 10.000 KRW</b><br>Je 5 links op één pagina<br>Vul je Instagram-, YouTube-, KakaoTalk-, winkel- en blogadressen in — je minipagina verschijnt live in het kader boven.<br><b>Gratis voorbeeld en dan betalen · gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt · incl. btw</b>","act":[{"label":"Ontvang mijn 5-linkhub · 10.000 KRW →","href":"/hub/?lang=nl"}]}]}};
  var PACKS = {};
  (function () {
    for (var fi = 0; fi < SUPPORTED_LANGS.length; fi++) {
      var fl = SUPPORTED_LANGS[fi];
      var fp = FUNNEL_PACKS[fl] || FUNNEL_PACKS.en;
      PACKS[fl] = { general: fp, home: fp, cube: fp, card: fp, starter: fp, free: fp, hospital: fp, builder: fp, deals: fp, partner: fp, fence: fp };
    }
    PACKS.ko = PACKS.ko || FUNNEL_PACKS.ko;
  })();

  /* ── 다단계 시나리오 트리 15개국어 데이터 (2026-12-25 · /chatbot/과 동일 문안) ── */
  var SE_TREE = {"ko":{"ui":{"online":"온라인 · 보통 몇 초 안에 답변","back":"⬅️ 이전","home":"🏠 처음으로","reco":"질문을 바로 찾지 못했어요. 혹시 아래 중 하나를 찾으셨나요?","typing":"답변을 준비하고 있어요","step":"{n}/{total} 단계","hint":"아래에서 원하시는 항목을 골라 주세요.","ph":"궁금한 점을 편하게 물어보세요","send":"보내기","crumbHome":"처음","after":"처음으로 돌아왔습니다. 아래에서 다시 골라 주세요."},"c1":{"t":"🪪 명함","s":"1단계 · 무료 명함 · 0원 · 2단계 · 15개국어 명함 · 10,000원","i":"입력하는 즉시 위 명함이 실시간으로 바뀝니다 · 0원 · 결제 없음","k":"1단계 · 무료 명함 · 0원 2단계 · 15개국어 명함 · 10,000원 card card15"},"c2":{"t":"🤖 AI 통역 챗봇 · 월 9,800원","s":"AI 통역 챗봇 · 월 9,800원 →","i":"상호·이름·직함만 넣으면 1분 만에 내 명함이 완성됩니다. 0원, 결제 없음.","k":"ai 통역 챗봇 · 월 9,800원 → chatbot"},"c3":{"t":"🔗 5링크 허브 · 10,000원","s":"5링크 허브 · 10,000원 →","i":"인스타·유튜브·카톡·쇼핑몰·블로그 주소를 넣으면 위 프레임에 내 미니 페이지가 실시간으로 완성됩니다.","k":"5링크 허브 · 10,000원 → hub"},"c4":{"t":"📩 문의 · 도움","s":"이미 다른 명함이 필요하다면","i":"이미 다른 명함이 필요하다면","k":"contact help email faq"},"p1":{"t":"🪪 1단계 · 무료 명함 · 0원","b":"<b>🪪 1단계 · 무료 명함 · 0원</b><br>내 무료 명함, 1분 만에 완성<br>상호·이름·직함을 넣으면 위 프레임의 내 명함이 실시간으로 채워집니다.<br><b>무료 미리보기 후 바로 결제 · 7일 내 무료 수정 및 100% 환불 · 부가세 포함</b>","c":"1개국어 무료로 저장하기 · 0원 →","k":"🪪 1단계 · 무료 명함 · 0원 p1","x":"/free/"},"p2":{"t":"🌐 2단계 · 15개국어 명함 · 10,000원","b":"<b>🌐 2단계 · 15개국어 명함 · 10,000원</b><br>내 명함이 15개국어로 바뀝니다<br>아래 언어 버튼을 눌러 15개 언어로 바뀌는 내 명함을 비교해 보세요.<br><b>무료 미리보기 후 바로 결제 · 7일 내 무료 수정 및 100% 환불 · 부가세 포함</b>","c":"15개국어 명함 받기 · 10,000원 →","k":"🌐 2단계 · 15개국어 명함 · 10,000원 p2","x":"/card/"},"g1":{"t":"🤖 3단계 · 15개국어 AI 통역 챗봇 · 월 9,800원","b":"<b>🤖 3단계 · 15개국어 AI 통역 챗봇 · 월 9,800원</b><br>1개월 9,800원 · 6개월 54,000원 · 1년 79,000원 · 부가세 포함<br>결제 후 7일 내 무료 수정 및 100% 환불 · 부가세 포함<br>무료 미리보기 후 바로 결제 · 7일 내 무료 수정 및 100% 환불 · 부가세 포함","c":"월 9,800원 시작하기 →","k":"🤖 3단계 · 15개국어 ai 통역 챗봇 · 월 9,800원 g1","x":"/chatbot/"},"g2":{"t":"💰 요금 3단계","b":"<b>💰 요금 3단계</b><br>1개월 9,800원 · 6개월 54,000원 · 1년 79,000원 · 부가세 포함<br>결제 후 7일 내 무료 수정 및 100% 환불 · 부가세 포함<br>무료 미리보기 후 바로 결제 · 7일 내 무료 수정 및 100% 환불 · 부가세 포함","c":"월 9,800원 시작하기 →","k":"💰 요금 3단계 g2","x":"/chatbot/#pricing"},"g3":{"t":"💬 내 가게 정보로 체험","b":"<b>💬 내 가게 정보로 체험</b><br>AI 통역 챗봇 · 월 9,800원 →<br>무료 미리보기 후 바로 결제 · 7일 내 무료 수정 및 100% 환불 · 부가세 포함","c":"외국인 손님 응대할 월 9,800원 AI 통역 직원도 붙일까요? → →","k":"💬 내 가게 정보로 체험 g3","x":"/chatbot/#demo"},"t1":{"t":"🔗 4단계 · 5링크 허브 · 10,000원","b":"<b>🔗 4단계 · 5링크 허브 · 10,000원</b><br>내 링크 5개, 한 페이지에 모아 보세요<br>인스타·유튜브·카톡·쇼핑몰·블로그 주소를 넣으면 위 프레임에 내 미니 페이지가 실시간으로 완성됩니다.<br><b>무료 미리보기 후 바로 결제 · 7일 내 무료 수정 및 100% 환불 · 부가세 포함</b>","c":"5링크 허브 받기 · 10,000원 →","k":"🔗 4단계 · 5링크 허브 · 10,000원 t1","x":"/hub/"},"t2":{"t":"🧩 5링크 허브 — 기능 · 용도 · 해외 활용","b":"<b>🧩 5링크 허브 — 기능 · 용도 · 해외 활용</b><br><b>링크 5개를 버튼 하나씩</b> — 인스타·유튜브·카카오톡·쇼핑몰·블로그를 깔끔한 버튼으로 모읍니다.<br><b>프로필에 붙이는 링크</b> — 인스타 프로필, 명함, 영수증 QR, 문자 서명에 링크 하나만 올리면 됩니다.<br><b>해외 채널도 한 곳에</b> — 해외 고객은 언어를 몰라도 버튼만 누르면 각 채널로 바로 이동합니다.","c":"15개국어 명함도 만들어 볼까요? → →","k":"🧩 5링크 허브 — 기능 · 용도 · 해외 활용 t2","x":"/card/"},"t3":{"t":"💳 결제·환불 안내","b":"<b>💳 결제·환불 안내</b><br>무료 미리보기 후 바로 결제 · 7일 내 무료 수정 및 100% 환불 · 부가세 포함<br>부가세 포함 · 5개 링크 버튼 · 7일 내 무료 수정 및 100% 환불","c":"5링크 허브 받기 · 10,000원 →","k":"💳 결제·환불 안내 t3","x":"/hub/#paySec"},"h1":{"t":"✉️ 이메일로 문의하기","b":"<b>✉️ 이메일로 문의하기</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ 이메일로 문의하기 h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ 자주 묻는 질문","b":"<b>❓ 자주 묻는 질문</b><br>무료 미리보기 후 바로 결제 · 7일 내 무료 수정 및 100% 환불 · 부가세 포함","c":"외국인 손님 응대할 월 9,800원 AI 통역 직원도 붙일까요? → →","k":"❓ 자주 묻는 질문 h2","x":"/chatbot/"}},"en":{"ui":{"online":"Online · replies in seconds","back":"⬅️ Back","home":"🏠 Start over","reco":"I couldn't find that right away. Did you mean one of these?","typing":"Preparing the answer","step":"Step {n} of {total}","hint":"Pick what you need below.","ph":"Ask anything — type your question","send":"Send","crumbHome":"Home","after":"You're back at the start. Pick again below."},"c1":{"t":"🪪 Business card","s":"Step 1 · Free card · 0 KRW · Step 2 · 15-language card · 10,000 KRW","i":"Your card above updates live as you type · 0 KRW · no payment","k":"step 1 · free card · 0 krw step 2 · 15-language card · 10,000 krw card card15"},"c2":{"t":"🤖 AI translation chatbot · 9,800 KRW/mo","s":"AI interpreter chatbot · 9,800 KRW/mo →","i":"Type your shop name, your name and a title — your card is ready in a minute. 0 KRW, no payment.","k":"ai interpreter chatbot · 9,800 krw/mo → chatbot"},"c3":{"t":"🔗 5-link hub · 10,000 KRW","s":"5-link hub · 10,000 KRW →","i":"Enter your Instagram, YouTube, KakaoTalk, shop and blog addresses — your mini page appears live in the frame above.","k":"5-link hub · 10,000 krw → hub"},"c4":{"t":"📩 Contact · help","s":"Need another card instead?","i":"Need another card instead?","k":"contact help email faq"},"p1":{"t":"🪪 Step 1 · Free card · 0 KRW","b":"<b>🪪 Step 1 · Free card · 0 KRW</b><br>Your free business card in a minute<br>Type your shop name, your name and a title — the card in the frame above fills in live.<br><b>Free preview, then pay · free fixes within 7 days and a 100% refund · VAT included</b>","c":"Save my 1-language card · free →","k":"🪪 step 1 · free card · 0 krw p1","x":"/free/?lang=en"},"p2":{"t":"🌐 Step 2 · 15-language card · 10,000 KRW","b":"<b>🌐 Step 2 · 15-language card · 10,000 KRW</b><br>Your card now speaks 15 languages<br>Tap the language buttons below to compare your card in 15 languages.<br><b>Free preview, then pay · free fixes within 7 days and a 100% refund · VAT included</b>","c":"Get my 15-language card · 10,000 KRW →","k":"🌐 step 2 · 15-language card · 10,000 krw p2","x":"/card/?lang=en"},"g1":{"t":"🤖 Step 3 · 15-language AI translation chatbot · 9,800 KRW/month","b":"<b>🤖 Step 3 · 15-language AI translation chatbot · 9,800 KRW/month</b><br>1 month 9,800 KRW · 6 months 54,000 KRW · 1 year 79,000 KRW · VAT included<br>Free fixes within 7 days and a 100% refund after payment · VAT included<br>Free preview, then pay · free fixes within 7 days and a 100% refund · VAT included","c":"Start for 9,800 KRW/month →","k":"🤖 step 3 · 15-language ai translation chatbot · 9,800 krw/month g1","x":"/chatbot/?lang=en"},"g2":{"t":"💰 3 pricing tiers","b":"<b>💰 3 pricing tiers</b><br>1 month 9,800 KRW · 6 months 54,000 KRW · 1 year 79,000 KRW · VAT included<br>Free fixes within 7 days and a 100% refund after payment · VAT included<br>Free preview, then pay · free fixes within 7 days and a 100% refund · VAT included","c":"Start for 9,800 KRW/month →","k":"💰 3 pricing tiers g2","x":"/chatbot/?lang=en#pricing"},"g3":{"t":"💬 Try it with your shop info","b":"<b>💬 Try it with your shop info</b><br>AI interpreter chatbot · 9,800 KRW/mo →<br>Free preview, then pay · free fixes within 7 days and a 100% refund · VAT included","c":"Add a 9,800 KRW/mo AI interpreter for overseas customers? → →","k":"💬 try it with your shop info g3","x":"/chatbot/?lang=en#demo"},"t1":{"t":"🔗 Step 4 · 5-link hub · 10,000 KRW","b":"<b>🔗 Step 4 · 5-link hub · 10,000 KRW</b><br>Put your 5 links on one page<br>Enter your Instagram, YouTube, KakaoTalk, shop and blog addresses — your mini page appears live in the frame above.<br><b>Free preview, then pay · free fixes within 7 days and a 100% refund · VAT included</b>","c":"Get my 5-link hub · 10,000 KRW →","k":"🔗 step 4 · 5-link hub · 10,000 krw t1","x":"/hub/?lang=en"},"t2":{"t":"🧩 5-link hub — what it does · where it fits · overseas use","b":"<b>🧩 5-link hub — what it does · where it fits · overseas use</b><br><b>Five links, five buttons</b> — Instagram, YouTube, KakaoTalk, shop and blog in clean buttons.<br><b>One link for your profile</b> — Put one link on your Instagram profile, card, receipt QR or text signature.<br><b>Overseas channels too</b> — Overseas customers don't need your language — one tap opens each channel.","c":"Want a 15-language card too? → →","k":"🧩 5-link hub — what it does · where it fits · overseas use t2","x":"/card/?lang=en"},"t3":{"t":"💳 Payment & refunds","b":"<b>💳 Payment & refunds</b><br>Free preview, then pay · free fixes within 7 days and a 100% refund · VAT included<br>VAT included · 5 link buttons · free fixes within 7 days and a 100% refund","c":"Get my 5-link hub · 10,000 KRW →","k":"💳 payment & refunds t3","x":"/hub/?lang=en#paySec"},"h1":{"t":"✉️ Email us","b":"<b>✉️ Email us</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ email us h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ FAQ","b":"<b>❓ FAQ</b><br>Free preview, then pay · free fixes within 7 days and a 100% refund · VAT included","c":"Add a 9,800 KRW/mo AI interpreter for overseas customers? → →","k":"❓ faq h2","x":"/chatbot/?lang=en"}},"ja":{"ui":{"online":"オンライン · 数秒以内に返信","back":"⬅️ 戻る","home":"🏠 最初から","reco":"すぐには見つかりませんでした。もしかしてこちらのどれかでしょうか？","typing":"回答を準備しています","step":"{n}/{total} ステップ","hint":"下からお選びください。","ph":"ご質問を気軽にどうぞ","send":"送信","crumbHome":"最初","after":"最初に戻りました。下からもう一度お選びください。"},"c1":{"t":"🪪 名刺","s":"ステップ1 · 無料名刺 · 0円 · ステップ2 · 15言語名刺 · 10,000ウォン","i":"入力するたびに上の名刺がリアルタイムで変わります · 0円 · 決済なし","k":"ステップ1 · 無料名刺 · 0円 ステップ2 · 15言語名刺 · 10,000ウォン card card15"},"c2":{"t":"🤖 AI通訳チャットボット · 月9,800ウォン","s":"AI通訳チャットボット · 月9,800ウォン →","i":"店名・名前・肩書きを入れるだけで1分で完成。0円、決済なし。","k":"ai通訳チャットボット · 月9,800ウォン → chatbot"},"c3":{"t":"🔗 5リンクハブ · 10,000ウォン","s":"5リンクハブ · 10,000ウォン →","i":"インスタ・YouTube・カカオトーク・ショップ・ブログのアドレスを入れると、上のフレームにミニページがリアルタイムで完成します。","k":"5リンクハブ · 10,000ウォン → hub"},"c4":{"t":"📩 お問い合わせ","s":"ほかの名刺が必要なら","i":"ほかの名刺が必要なら","k":"contact help email faq"},"p1":{"t":"🪪 ステップ1 · 無料名刺 · 0円","b":"<b>🪪 ステップ1 · 無料名刺 · 0円</b><br>無料名刺が1分で完成<br>店名・名前・肩書きを入れると、上のフレームの名刺がリアルタイムで埋まります。<br><b>無料プレビューのあとすぐ決済 · 7日以内の無料修正と100%返金 · 税込</b>","c":"1言語の名刺を無料で保存 · 0円 →","k":"🪪 ステップ1 · 無料名刺 · 0円 p1","x":"/free/?lang=ja"},"p2":{"t":"🌐 ステップ2 · 15言語名刺 · 10,000ウォン","b":"<b>🌐 ステップ2 · 15言語名刺 · 10,000ウォン</b><br>あなたの名刺が15言語に変わります<br>下の言語ボタンを押して、15言語に変わる名刺を見比べてください。<br><b>無料プレビューのあとすぐ決済 · 7日以内の無料修正と100%返金 · 税込</b>","c":"15言語名刺を受け取る · 10,000ウォン →","k":"🌐 ステップ2 · 15言語名刺 · 10,000ウォン p2","x":"/card/?lang=ja"},"g1":{"t":"🤖 STEP 3 · 15言語AI通訳チャットボット · 月9,800ウォン","b":"<b>🤖 STEP 3 · 15言語AI通訳チャットボット · 月9,800ウォン</b><br>1か月 9,800ウォン · 6か月 54,000ウォン · 1年 79,000ウォン · 税込<br>決済後7日以内の無料修正と100%返金 · 税込<br>無料プレビューのあとすぐ決済 · 7日以内の無料修正と100%返金 · 税込","c":"月9,800ウォンで始める →","k":"🤖 step 3 · 15言語ai通訳チャットボット · 月9,800ウォン g1","x":"/chatbot/?lang=ja"},"g2":{"t":"💰 料金3プラン","b":"<b>💰 料金3プラン</b><br>1か月 9,800ウォン · 6か月 54,000ウォン · 1年 79,000ウォン · 税込<br>決済後7日以内の無料修正と100%返金 · 税込<br>無料プレビューのあとすぐ決済 · 7日以内の無料修正と100%返金 · 税込","c":"月9,800ウォンで始める →","k":"💰 料金3プラン g2","x":"/chatbot/?lang=ja#pricing"},"g3":{"t":"💬 お店の情報で体験","b":"<b>💬 お店の情報で体験</b><br>AI通訳チャットボット · 月9,800ウォン →<br>無料プレビューのあとすぐ決済 · 7日以内の無料修正と100%返金 · 税込","c":"海外のお客様対応に月9,800ウォンのAI通訳スタッフも付けますか？ → →","k":"💬 お店の情報で体験 g3","x":"/chatbot/?lang=ja#demo"},"t1":{"t":"🔗 ステップ4 · 5リンクハブ · 10,000ウォン","b":"<b>🔗 ステップ4 · 5リンクハブ · 10,000ウォン</b><br>あなたのリンク5本を1ページに<br>インスタ・YouTube・カカオトーク・ショップ・ブログのアドレスを入れると、上のフレームにミニページがリアルタイムで完成します。<br><b>無料プレビューのあとすぐ決済 · 7日以内の無料修正と100%返金 · 税込</b>","c":"5リンクハブを受け取る · 10,000ウォン →","k":"🔗 ステップ4 · 5リンクハブ · 10,000ウォン t1","x":"/hub/?lang=ja"},"t2":{"t":"🧩 5リンクハブ — 機能 · 用途 · 海外での活用","b":"<b>🧩 5リンクハブ — 機能 · 用途 · 海外での活用</b><br><b>5本のリンクをボタン1つずつ</b> — インスタ・YouTube・カカオトーク・ショップ・ブログをすっきりしたボタンにまとめます。<br><b>プロフィールに貼る1本</b> — インスタのプロフィール、名刺、レシートのQR、メッセージの署名にリンク1本を載せるだけ。<br><b>海外チャンネルも1か所に</b> — 海外のお客様は言葉が分からなくても、ボタンを押すだけで各チャンネルへ移動できます。","c":"15言語名刺も作ってみますか？ → →","k":"🧩 5リンクハブ — 機能 · 用途 · 海外での活用 t2","x":"/card/?lang=ja"},"t3":{"t":"💳 決済・返金のご案内","b":"<b>💳 決済・返金のご案内</b><br>無料プレビューのあとすぐ決済 · 7日以内の無料修正と100%返金 · 税込<br>税込 · リンクボタン5個 · 7日以内の無料修正と100%返金","c":"5リンクハブを受け取る · 10,000ウォン →","k":"💳 決済・返金のご案内 t3","x":"/hub/?lang=ja#paySec"},"h1":{"t":"✉️ メールで問い合わせる","b":"<b>✉️ メールで問い合わせる</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ メールで問い合わせる h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ よくある質問","b":"<b>❓ よくある質問</b><br>無料プレビューのあとすぐ決済 · 7日以内の無料修正と100%返金 · 税込","c":"海外のお客様対応に月9,800ウォンのAI通訳スタッフも付けますか？ → →","k":"❓ よくある質問 h2","x":"/chatbot/?lang=ja"}},"zh":{"ui":{"online":"在线 · 几秒内回复","back":"⬅️ 返回","home":"🏠 回到首页","reco":"没找到相关答案。您要找的是下面哪一项？","typing":"正在准备回答","step":"第 {n}/{total} 步","hint":"请在下方选择。","ph":"有问题请随时问我","send":"发送","crumbHome":"首页","after":"已回到首页。请在下方重新选择。"},"c1":{"t":"🪪 名片","s":"第1步 · 免费名片 · 0元 · 第2步 · 15种语言名片 · 10,000韩元","i":"输入时上方名片实时变化 · 0元 · 无需付款","k":"第1步 · 免费名片 · 0元 第2步 · 15种语言名片 · 10,000韩元 card card15"},"c2":{"t":"🤖 AI 翻译聊天机器人 · 每月9,800韩元","s":"AI翻译聊天机器人 · 每月9,800韩元 →","i":"只填店名、姓名、头衔，1分钟完成名片。0元，无需付款。","k":"ai翻译聊天机器人 · 每月9,800韩元 → chatbot"},"c3":{"t":"🔗 5链接主页 · 10,000韩元","s":"5链接中心 · 10,000韩元 →","i":"填入 Instagram、YouTube、KakaoTalk、网店、博客地址，上方框架里的迷你页面就会实时完成。","k":"5链接中心 · 10,000韩元 → hub"},"c4":{"t":"📩 咨询·帮助","s":"需要其他名片？","i":"需要其他名片？","k":"contact help email faq"},"p1":{"t":"🪪 第1步 · 免费名片 · 0元","b":"<b>🪪 第1步 · 免费名片 · 0元</b><br>1分钟做好免费名片<br>填写店名、姓名、头衔，上方框架里的名片就会实时填入。<br><b>免费预览后立即付款 · 7天内免费修改，不满意100%退款 · 含税</b>","c":"免费保存 1种语言名片 · 0元 →","k":"🪪 第1步 · 免费名片 · 0元 p1","x":"/free/?lang=zh"},"p2":{"t":"🌐 第2步 · 15种语言名片 · 10,000韩元","b":"<b>🌐 第2步 · 15种语言名片 · 10,000韩元</b><br>你的名片变成15种语言<br>点击下方语言按钮，对比15种语言的个人名片。<br><b>免费预览后立即付款 · 7天内免费修改，不满意100%退款 · 含税</b>","c":"领取15种语言名片 · 10,000韩元 →","k":"🌐 第2步 · 15种语言名片 · 10,000韩元 p2","x":"/card/?lang=zh"},"g1":{"t":"🤖 第3步 · 15种语言 AI 翻译聊天机器人 · 每月9,800韩元","b":"<b>🤖 第3步 · 15种语言 AI 翻译聊天机器人 · 每月9,800韩元</b><br>1个月 9,800 韩元 · 6个月 54,000 韩元 · 1年 79,000 韩元 · 含税<br>支付后7天内免费修改，不满意100%退款 · 含税<br>免费预览后立即付款 · 7天内免费修改，不满意100%退款 · 含税","c":"每月 9,800 韩元 开始使用 →","k":"🤖 第3步 · 15种语言 ai 翻译聊天机器人 · 每月9,800韩元 g1","x":"/chatbot/?lang=zh"},"g2":{"t":"💰 三档资费","b":"<b>💰 三档资费</b><br>1个月 9,800 韩元 · 6个月 54,000 韩元 · 1年 79,000 韩元 · 含税<br>支付后7天内免费修改，不满意100%退款 · 含税<br>免费预览后立即付款 · 7天内免费修改，不满意100%退款 · 含税","c":"每月 9,800 韩元 开始使用 →","k":"💰 三档资费 g2","x":"/chatbot/?lang=zh#pricing"},"g3":{"t":"💬 用我的店铺信息体验","b":"<b>💬 用我的店铺信息体验</b><br>AI翻译聊天机器人 · 每月9,800韩元 →<br>免费预览后立即付款 · 7天内免费修改，不满意100%退款 · 含税","c":"想加一位每月9,800韩元的AI翻译员工接待海外客人吗？ → →","k":"💬 用我的店铺信息体验 g3","x":"/chatbot/?lang=zh#demo"},"t1":{"t":"🔗 第4步 · 5链接中心 · 10,000韩元","b":"<b>🔗 第4步 · 5链接中心 · 10,000韩元</b><br>把5个链接放在一个页面<br>填入 Instagram、YouTube、KakaoTalk、网店、博客地址，上方框架里的迷你页面就会实时完成。<br><b>免费预览后立即付款 · 7天内免费修改，不满意100%退款 · 含税</b>","c":"领取5链接中心 · 10,000韩元 →","k":"🔗 第4步 · 5链接中心 · 10,000韩元 t1","x":"/hub/?lang=zh"},"t2":{"t":"🧩 5链接中心 — 功能 · 用途 · 海外使用","b":"<b>🧩 5链接中心 — 功能 · 用途 · 海外使用</b><br><b>5个链接，每个一个按钮</b> — 把 Instagram·YouTube·KakaoTalk·网店·博客整理成清爽的按钮。<br><b>放进个人简介的链接</b> — 在 Instagram 简介、名片、小票二维码、短信签名里放一条链接就够了。<br><b>海外渠道也集中一处</b> — 海外客人不懂语言，点一下按钮就直达各个渠道。","c":"也做一个15种语言名片吗？ → →","k":"🧩 5链接中心 — 功能 · 用途 · 海外使用 t2","x":"/card/?lang=zh"},"t3":{"t":"💳 付款·退款说明","b":"<b>💳 付款·退款说明</b><br>免费预览后立即付款 · 7天内免费修改，不满意100%退款 · 含税<br>含税 · 5个链接按钮 · 7天内免费修改，100%退款","c":"领取5链接中心 · 10,000韩元 →","k":"💳 付款·退款说明 t3","x":"/hub/?lang=zh#paySec"},"h1":{"t":"✉️ 发邮件咨询","b":"<b>✉️ 发邮件咨询</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ 发邮件咨询 h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ 常见问题","b":"<b>❓ 常见问题</b><br>免费预览后立即付款 · 7天内免费修改，不满意100%退款 · 含税","c":"想加一位每月9,800韩元的AI翻译员工接待海外客人吗？ → →","k":"❓ 常见问题 h2","x":"/chatbot/?lang=zh"}},"es":{"ui":{"online":"En línea · responde en segundos","back":"⬅️ Atrás","home":"🏠 Volver al inicio","reco":"No lo encontré al instante. ¿Buscabas alguna de estas opciones?","typing":"Preparando la respuesta","step":"Paso {n} de {total}","hint":"Elige lo que necesitas abajo.","ph":"Pregunta lo que quieras","send":"Enviar","crumbHome":"Inicio","after":"Has vuelto al inicio. Elige de nuevo abajo."},"c1":{"t":"🪪 Tarjeta","s":"Paso 1 · Tarjeta gratis · 0 KRW · Paso 2 · Tarjeta en 15 idiomas · 10.000 KRW","i":"La tarjeta de arriba cambia en vivo mientras escribes · 0 KRW · sin pago","k":"paso 1 · tarjeta gratis · 0 krw paso 2 · tarjeta en 15 idiomas · 10.000 krw card card15"},"c2":{"t":"🤖 Chatbot IA de traducción · 9.800 KRW/mes","s":"Chatbot intérprete con IA · 9.800 KRW/mes →","i":"Escribe el nombre de tu tienda, tu nombre y tu cargo: lista en un minuto. 0 KRW, sin pago.","k":"chatbot intérprete con ia · 9.800 krw/mes → chatbot"},"c3":{"t":"🔗 Hub de 5 enlaces · 10.000 KRW","s":"Hub de 5 enlaces · 10.000 KRW →","i":"Escribe tus direcciones de Instagram, YouTube, KakaoTalk, tienda y blog: tu mini página aparece en vivo en el marco de arriba.","k":"hub de 5 enlaces · 10.000 krw → hub"},"c4":{"t":"📩 Contacto · ayuda","s":"¿Necesitas otra tarjeta?","i":"¿Necesitas otra tarjeta?","k":"contact help email faq"},"p1":{"t":"🪪 Paso 1 · Tarjeta gratis · 0 KRW","b":"<b>🪪 Paso 1 · Tarjeta gratis · 0 KRW</b><br>Tu tarjeta de visita gratis en un minuto<br>Escribe el nombre de tu tienda, tu nombre y tu cargo: la tarjeta del marco de arriba se rellena en vivo.<br><b>Vista previa gratis y luego pagas · correcciones gratis en 7 días y reembolso del 100 % · IVA incluido</b>","c":"Guardar mi tarjeta en 1 idioma · gratis →","k":"🪪 paso 1 · tarjeta gratis · 0 krw p1","x":"/free/?lang=es"},"p2":{"t":"🌐 Paso 2 · Tarjeta en 15 idiomas · 10.000 KRW","b":"<b>🌐 Paso 2 · Tarjeta en 15 idiomas · 10.000 KRW</b><br>Tu tarjeta ahora habla 15 idiomas<br>Toca los botones de idioma de abajo para comparar tu tarjeta en 15 idiomas.<br><b>Vista previa gratis y luego pagas · correcciones gratis en 7 días y reembolso del 100 % · IVA incluido</b>","c":"Recibir mi tarjeta en 15 idiomas · 10.000 KRW →","k":"🌐 paso 2 · tarjeta en 15 idiomas · 10.000 krw p2","x":"/card/?lang=es"},"g1":{"t":"🤖 Paso 3 · Chatbot IA de traducción en 15 idiomas · 9.800 KRW/mes","b":"<b>🤖 Paso 3 · Chatbot IA de traducción en 15 idiomas · 9.800 KRW/mes</b><br>1 mes 9.800 KRW · 6 meses 54.000 KRW · 1 año 79.000 KRW · IVA incluido<br>Correcciones gratis en 7 días y reembolso del 100 % tras pagar · IVA incluido<br>Vista previa gratis y luego pagas · correcciones gratis en 7 días y reembolso del 100 % · IVA incluido","c":"Empezar por 9.800 KRW/mes →","k":"🤖 paso 3 · chatbot ia de traducción en 15 idiomas · 9.800 krw/mes g1","x":"/chatbot/?lang=es"},"g2":{"t":"💰 3 planes de precio","b":"<b>💰 3 planes de precio</b><br>1 mes 9.800 KRW · 6 meses 54.000 KRW · 1 año 79.000 KRW · IVA incluido<br>Correcciones gratis en 7 días y reembolso del 100 % tras pagar · IVA incluido<br>Vista previa gratis y luego pagas · correcciones gratis en 7 días y reembolso del 100 % · IVA incluido","c":"Empezar por 9.800 KRW/mes →","k":"💰 3 planes de precio g2","x":"/chatbot/?lang=es#pricing"},"g3":{"t":"💬 Probar con los datos de mi tienda","b":"<b>💬 Probar con los datos de mi tienda</b><br>Chatbot intérprete con IA · 9.800 KRW/mes →<br>Vista previa gratis y luego pagas · correcciones gratis en 7 días y reembolso del 100 % · IVA incluido","c":"¿Añadimos un intérprete con IA por 9.800 KRW/mes para atender a clientes extranjeros? → →","k":"💬 probar con los datos de mi tienda g3","x":"/chatbot/?lang=es#demo"},"t1":{"t":"🔗 Paso 4 · Hub de 5 enlaces · 10.000 KRW","b":"<b>🔗 Paso 4 · Hub de 5 enlaces · 10.000 KRW</b><br>Tus 5 enlaces en una sola página<br>Escribe tus direcciones de Instagram, YouTube, KakaoTalk, tienda y blog: tu mini página aparece en vivo en el marco de arriba.<br><b>Vista previa gratis y luego pagas · correcciones gratis en 7 días y reembolso del 100 % · IVA incluido</b>","c":"Recibir mi hub de 5 enlaces · 10.000 KRW →","k":"🔗 paso 4 · hub de 5 enlaces · 10.000 krw t1","x":"/hub/?lang=es"},"t2":{"t":"🧩 Hub de 5 enlaces — qué hace · dónde encaja · uso en el extranjero","b":"<b>🧩 Hub de 5 enlaces — qué hace · dónde encaja · uso en el extranjero</b><br><b>Cinco enlaces, cinco botones</b> — Instagram, YouTube, KakaoTalk, tienda y blog en botones limpios.<br><b>Un enlace para tu perfil</b> — Un solo enlace en tu perfil de Instagram, tarjeta, QR del recibo o firma de mensajes.<br><b>Canales del exterior también</b> — Los clientes extranjeros no necesitan tu idioma: un toque abre cada canal.","c":"¿Hacemos también una tarjeta en 15 idiomas? → →","k":"🧩 hub de 5 enlaces — qué hace · dónde encaja · uso en el extranjero t2","x":"/card/?lang=es"},"t3":{"t":"💳 Pago y reembolsos","b":"<b>💳 Pago y reembolsos</b><br>Vista previa gratis y luego pagas · correcciones gratis en 7 días y reembolso del 100 % · IVA incluido<br>IVA incluido · 5 botones de enlace · correcciones gratis en 7 días y reembolso del 100 %","c":"Recibir mi hub de 5 enlaces · 10.000 KRW →","k":"💳 pago y reembolsos t3","x":"/hub/?lang=es#paySec"},"h1":{"t":"✉️ Escríbenos por correo","b":"<b>✉️ Escríbenos por correo</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ escríbenos por correo h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ Preguntas frecuentes","b":"<b>❓ Preguntas frecuentes</b><br>Vista previa gratis y luego pagas · correcciones gratis en 7 días y reembolso del 100 % · IVA incluido","c":"¿Añadimos un intérprete con IA por 9.800 KRW/mes para atender a clientes extranjeros? → →","k":"❓ preguntas frecuentes h2","x":"/chatbot/?lang=es"}},"fr":{"ui":{"online":"En ligne · réponse en quelques secondes","back":"⬅️ Retour","home":"🏠 Revenir au début","reco":"Je n'ai pas trouvé tout de suite. Cherchiez-vous l'une de ces options ?","typing":"Je prépare la réponse","step":"Étape {n} sur {total}","hint":"Choisissez ci-dessous.","ph":"Posez votre question librement","send":"Envoyer","crumbHome":"Début","after":"Vous êtes revenu au début. Choisissez à nouveau ci-dessous."},"c1":{"t":"🪪 Carte de visite","s":"Étape 1 · Carte gratuite · 0 KRW · Étape 2 · Carte en 15 langues · 10 000 KRW","i":"La carte ci-dessus change en direct pendant la saisie · 0 KRW · sans paiement","k":"étape 1 · carte gratuite · 0 krw étape 2 · carte en 15 langues · 10 000 krw card card15"},"c2":{"t":"🤖 Chatbot IA de traduction · 9 800 KRW/mois","s":"Chatbot interprète IA · 9 800 KRW/mois →","i":"Tapez le nom de votre boutique, votre nom et une fonction : prête en une minute. 0 KRW, sans paiement.","k":"chatbot interprète ia · 9 800 krw/mois → chatbot"},"c3":{"t":"🔗 Hub de 5 liens · 10 000 KRW","s":"Hub de 5 liens · 10 000 KRW →","i":"Saisissez vos adresses Instagram, YouTube, KakaoTalk, boutique et blog : votre mini-page apparaît en direct dans le cadre ci-dessus.","k":"hub de 5 liens · 10 000 krw → hub"},"c4":{"t":"📩 Contact · aide","s":"Besoin d'une autre carte ?","i":"Besoin d'une autre carte ?","k":"contact help email faq"},"p1":{"t":"🪪 Étape 1 · Carte gratuite · 0 KRW","b":"<b>🪪 Étape 1 · Carte gratuite · 0 KRW</b><br>Votre carte de visite gratuite en une minute<br>Saisissez le nom de votre boutique, votre nom et une fonction : la carte du cadre ci-dessus se remplit en direct.<br><b>Aperçu gratuit puis paiement · corrections gratuites sous 7 jours, remboursement 100 % sinon · TVA incluse</b>","c":"Enregistrer ma carte en 1 langue · gratuit →","k":"🪪 étape 1 · carte gratuite · 0 krw p1","x":"/free/?lang=fr"},"p2":{"t":"🌐 Étape 2 · Carte en 15 langues · 10 000 KRW","b":"<b>🌐 Étape 2 · Carte en 15 langues · 10 000 KRW</b><br>Votre carte parle maintenant 15 langues<br>Touchez les boutons de langue ci-dessous pour comparer votre carte en 15 langues.<br><b>Aperçu gratuit puis paiement · corrections gratuites sous 7 jours, remboursement 100 % sinon · TVA incluse</b>","c":"Recevoir ma carte 15 langues · 10 000 KRW →","k":"🌐 étape 2 · carte en 15 langues · 10 000 krw p2","x":"/card/?lang=fr"},"g1":{"t":"🤖 Étape 3 · Chatbot IA de traduction en 15 langues · 9 800 KRW/mois","b":"<b>🤖 Étape 3 · Chatbot IA de traduction en 15 langues · 9 800 KRW/mois</b><br>1 mois 9 800 KRW · 6 mois 54 000 KRW · 1 an 79 000 KRW · TVA incluse<br>Corrections gratuites sous 7 jours, remboursement 100 % sinon après paiement · TVA incluse<br>Aperçu gratuit puis paiement · corrections gratuites sous 7 jours, remboursement 100 % sinon · TVA incluse","c":"Commencer à 9 800 KRW/mois →","k":"🤖 étape 3 · chatbot ia de traduction en 15 langues · 9 800 krw/mois g1","x":"/chatbot/?lang=fr"},"g2":{"t":"💰 3 formules","b":"<b>💰 3 formules</b><br>1 mois 9 800 KRW · 6 mois 54 000 KRW · 1 an 79 000 KRW · TVA incluse<br>Corrections gratuites sous 7 jours, remboursement 100 % sinon après paiement · TVA incluse<br>Aperçu gratuit puis paiement · corrections gratuites sous 7 jours, remboursement 100 % sinon · TVA incluse","c":"Commencer à 9 800 KRW/mois →","k":"💰 3 formules g2","x":"/chatbot/?lang=fr#pricing"},"g3":{"t":"💬 Essayer avec les infos de ma boutique","b":"<b>💬 Essayer avec les infos de ma boutique</b><br>Chatbot interprète IA · 9 800 KRW/mois →<br>Aperçu gratuit puis paiement · corrections gratuites sous 7 jours, remboursement 100 % sinon · TVA incluse","c":"Ajouter un interprète IA à 9 800 KRW/mois pour vos clients étrangers ? → →","k":"💬 essayer avec les infos de ma boutique g3","x":"/chatbot/?lang=fr#demo"},"t1":{"t":"🔗 Étape 4 · Hub de 5 liens · 10 000 KRW","b":"<b>🔗 Étape 4 · Hub de 5 liens · 10 000 KRW</b><br>Vos 5 liens sur une seule page<br>Saisissez vos adresses Instagram, YouTube, KakaoTalk, boutique et blog : votre mini-page apparaît en direct dans le cadre ci-dessus.<br><b>Aperçu gratuit puis paiement · corrections gratuites sous 7 jours, remboursement 100 % sinon · TVA incluse</b>","c":"Recevoir mon hub de 5 liens · 10 000 KRW →","k":"🔗 étape 4 · hub de 5 liens · 10 000 krw t1","x":"/hub/?lang=fr"},"t2":{"t":"🧩 Hub de 5 liens — fonction · usage · usage à l'étranger","b":"<b>🧩 Hub de 5 liens — fonction · usage · usage à l'étranger</b><br><b>Cinq liens, cinq boutons</b> — Instagram, YouTube, KakaoTalk, boutique et blog en boutons soignés.<br><b>Un lien pour votre profil</b> — Un seul lien dans votre profil Instagram, carte, QR de ticket ou signature de message.<br><b>Les canaux étrangers aussi</b> — Les clients étrangers n'ont pas besoin de votre langue : un toucher ouvre chaque canal.","c":"Créer aussi une carte en 15 langues ? → →","k":"🧩 hub de 5 liens — fonction · usage · usage à l'étranger t2","x":"/card/?lang=fr"},"t3":{"t":"💳 Paiement et remboursements","b":"<b>💳 Paiement et remboursements</b><br>Aperçu gratuit puis paiement · corrections gratuites sous 7 jours, remboursement 100 % sinon · TVA incluse<br>TVA incluse · 5 boutons de liens · corrections gratuites sous 7 jours, remboursement 100 %","c":"Recevoir mon hub de 5 liens · 10 000 KRW →","k":"💳 paiement et remboursements t3","x":"/hub/?lang=fr#paySec"},"h1":{"t":"✉️ Nous écrire par e-mail","b":"<b>✉️ Nous écrire par e-mail</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ nous écrire par e-mail h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ Questions fréquentes","b":"<b>❓ Questions fréquentes</b><br>Aperçu gratuit puis paiement · corrections gratuites sous 7 jours, remboursement 100 % sinon · TVA incluse","c":"Ajouter un interprète IA à 9 800 KRW/mois pour vos clients étrangers ? → →","k":"❓ questions fréquentes h2","x":"/chatbot/?lang=fr"}},"hi":{"ui":{"online":"ऑनलाइन · कुछ सेकंड में जवाब","back":"⬅️ पीछे","home":"🏠 शुरुआत पर","reco":"मुझे तुरंत नहीं मिला। क्या आप इनमें से कोई एक ढूंढ रहे थे?","typing":"जवाब तैयार हो रहा है","step":"चरण {n}/{total}","hint":"नीचे से अपनी ज़रूरत चुनें।","ph":"जो चाहें खुलकर पूछिए","send":"भेजें","crumbHome":"शुरुआत","after":"आप शुरुआत पर वापस आ गए हैं। नीचे फिर से चुनें।"},"c1":{"t":"🪪 कार्ड","s":"चरण 1 · मुफ़्त कार्ड · 0 वॉन · चरण 2 · 15 भाषा कार्ड · 10,000 वॉन","i":"टाइप करते ही ऊपर कार्ड लाइव बदलता है · 0 वॉन · कोई भुगतान नहीं","k":"चरण 1 · मुफ़्त कार्ड · 0 वॉन चरण 2 · 15 भाषा कार्ड · 10,000 वॉन card card15"},"c2":{"t":"🤖 AI अनुवाद चैटबॉट · 9,800 KRW/माह","s":"AI दुभाषिया चैटबॉट · 9,800 वॉन/माह →","i":"दुकान का नाम, अपना नाम और पद डालें — एक मिनट में तैयार। 0 वॉन, कोई भुगतान नहीं।","k":"ai दुभाषिया चैटबॉट · 9,800 वॉन/माह → chatbot"},"c3":{"t":"🔗 5-लिंक हब · 10,000 KRW","s":"5 लिंक हब · 10,000 वॉन →","i":"Instagram, YouTube, KakaoTalk, दुकान, ब्लॉग के पते डालें — ऊपर फ़्रेम में मिनी पेज लाइव बनता है।","k":"5 लिंक हब · 10,000 वॉन → hub"},"c4":{"t":"📩 संपर्क · सहायता","s":"कोई और कार्ड चाहिए?","i":"कोई और कार्ड चाहिए?","k":"contact help email faq"},"p1":{"t":"🪪 चरण 1 · मुफ़्त कार्ड · 0 वॉन","b":"<b>🪪 चरण 1 · मुफ़्त कार्ड · 0 वॉन</b><br>एक मिनट में मुफ़्त विज़िटिंग कार्ड<br>दुकान का नाम, अपना नाम और पद डालें — ऊपर फ़्रेम का कार्ड लाइव भरता जाएगा।<br><b>मुफ़्त प्रीव्यू के बाद भुगतान · 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल</b>","c":"1 भाषा कार्ड मुफ़्त सेव करें · 0 वॉन →","k":"🪪 चरण 1 · मुफ़्त कार्ड · 0 वॉन p1","x":"/free/?lang=hi"},"p2":{"t":"🌐 चरण 2 · 15 भाषा कार्ड · 10,000 वॉन","b":"<b>🌐 चरण 2 · 15 भाषा कार्ड · 10,000 वॉन</b><br>अब आपका कार्ड 15 भाषाओं में बोलता है<br>नीचे भाषा बटन दबाकर 15 भाषाओं में अपना कार्ड तुलना करें।<br><b>मुफ़्त प्रीव्यू के बाद भुगतान · 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल</b>","c":"15 भाषा कार्ड लें · 10,000 वॉन →","k":"🌐 चरण 2 · 15 भाषा कार्ड · 10,000 वॉन p2","x":"/card/?lang=hi"},"g1":{"t":"🤖 चरण 3 · 15 भाषा AI अनुवाद चैटबॉट · 9,800 KRW/माह","b":"<b>🤖 चरण 3 · 15 भाषा AI अनुवाद चैटबॉट · 9,800 KRW/माह</b><br>1 माह 9,800 वॉन · 6 माह 54,000 वॉन · 1 वर्ष 79,000 वॉन · वैट शामिल<br>भुगतान के बाद 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल<br>मुफ़्त प्रीव्यू के बाद भुगतान · 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल","c":"9,800 वॉन/माह में शुरू करें →","k":"🤖 चरण 3 · 15 भाषा ai अनुवाद चैटबॉट · 9,800 krw/माह g1","x":"/chatbot/?lang=hi"},"g2":{"t":"💰 3 मूल्य योजनाएँ","b":"<b>💰 3 मूल्य योजनाएँ</b><br>1 माह 9,800 वॉन · 6 माह 54,000 वॉन · 1 वर्ष 79,000 वॉन · वैट शामिल<br>भुगतान के बाद 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल<br>मुफ़्त प्रीव्यू के बाद भुगतान · 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल","c":"9,800 वॉन/माह में शुरू करें →","k":"💰 3 मूल्य योजनाएँ g2","x":"/chatbot/?lang=hi#pricing"},"g3":{"t":"💬 अपनी दुकान की जानकारी से आज़माएँ","b":"<b>💬 अपनी दुकान की जानकारी से आज़माएँ</b><br>AI दुभाषिया चैटबॉट · 9,800 वॉन/माह →<br>मुफ़्त प्रीव्यू के बाद भुगतान · 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल","c":"विदेशी ग्राहकों के लिए 9,800 वॉन/माह का AI दुभाषिया जोड़ें? → →","k":"💬 अपनी दुकान की जानकारी से आज़माएँ g3","x":"/chatbot/?lang=hi#demo"},"t1":{"t":"🔗 चरण 4 · 5 लिंक हब · 10,000 वॉन","b":"<b>🔗 चरण 4 · 5 लिंक हब · 10,000 वॉन</b><br>आपके 5 लिंक, एक पेज पर<br>Instagram, YouTube, KakaoTalk, दुकान, ब्लॉग के पते डालें — ऊपर फ़्रेम में मिनी पेज लाइव बनता है।<br><b>मुफ़्त प्रीव्यू के बाद भुगतान · 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल</b>","c":"5 लिंक हब लें · 10,000 वॉन →","k":"🔗 चरण 4 · 5 लिंक हब · 10,000 वॉन t1","x":"/hub/?lang=hi"},"t2":{"t":"🧩 5 लिंक हब — क्या करता है · उपयोग · विदेश में","b":"<b>🧩 5 लिंक हब — क्या करता है · उपयोग · विदेश में</b><br><b>पाँच लिंक, पाँच बटन</b> — Instagram, YouTube, KakaoTalk, दुकान, ब्लॉग — साफ़-सुथरे बटनों में।<br><b>प्रोफ़ाइल पर एक लिंक</b> — Instagram प्रोफ़ाइल, कार्ड, रसीद QR, मैसेज सिग्नेचर में एक लिंक लगाएँ।<br><b>विदेशी चैनल भी एक जगह</b> — विदेशी ग्राहक को भाषा नहीं आती, फिर भी बटन दबाते ही सीधे चैनल पर पहुँचते हैं।","c":"15 भाषा कार्ड भी बनाएँ? → →","k":"🧩 5 लिंक हब — क्या करता है · उपयोग · विदेश में t2","x":"/card/?lang=hi"},"t3":{"t":"💳 भुगतान · रिफ़ंड","b":"<b>💳 भुगतान · रिफ़ंड</b><br>मुफ़्त प्रीव्यू के बाद भुगतान · 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल<br>वैट शामिल · 5 लिंक बटन · 7 दिन में मुफ़्त सुधार, 100% रिफ़ंड","c":"5 लिंक हब लें · 10,000 वॉन →","k":"💳 भुगतान · रिफ़ंड t3","x":"/hub/?lang=hi#paySec"},"h1":{"t":"✉️ ईमेल करें","b":"<b>✉️ ईमेल करें</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ ईमेल करें h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ सामान्य प्रश्न","b":"<b>❓ सामान्य प्रश्न</b><br>मुफ़्त प्रीव्यू के बाद भुगतान · 7 दिन में मुफ़्त सुधार, पसंद न आए तो 100% रिफ़ंड · वैट शामिल","c":"विदेशी ग्राहकों के लिए 9,800 वॉन/माह का AI दुभाषिया जोड़ें? → →","k":"❓ सामान्य प्रश्न h2","x":"/chatbot/?lang=hi"}},"de":{"ui":{"online":"Online · Antwort in Sekunden","back":"⬅️ Zurück","home":"🏠 Von vorn","reco":"Das habe ich nicht sofort gefunden. Meinten Sie eines davon?","typing":"Antwort wird vorbereitet","step":"Schritt {n} von {total}","hint":"Bitte unten auswählen.","ph":"Fragen Sie einfach drauflos","send":"Senden","crumbHome":"Start","after":"Sie sind wieder am Anfang. Bitte unten neu wählen."},"c1":{"t":"🪪 Visitenkarte","s":"Schritt 1 · Kostenlose Karte · 0 KRW · Schritt 2 · Karte in 15 Sprachen · 10.000 KRW","i":"Die Karte oben ändert sich live beim Tippen · 0 KRW · keine Zahlung","k":"schritt 1 · kostenlose karte · 0 krw schritt 2 · karte in 15 sprachen · 10.000 krw card card15"},"c2":{"t":"🤖 KI-Übersetzungs-Chatbot · 9.800 KRW/Monat","s":"KI-Dolmetscher-Chatbot · 9.800 KRW/Monat →","i":"Ladenname, Name und Titel eingeben – in einer Minute fertig. 0 KRW, keine Zahlung.","k":"ki-dolmetscher-chatbot · 9.800 krw/monat → chatbot"},"c3":{"t":"🔗 5-Link-Hub · 10.000 KRW","s":"5-Link-Hub · 10.000 KRW →","i":"Instagram-, YouTube-, KakaoTalk-, Shop- und Blog-Adressen eingeben – Ihre Mini-Seite erscheint live im Rahmen oben.","k":"5-link-hub · 10.000 krw → hub"},"c4":{"t":"📩 Kontakt · Hilfe","s":"Brauchen Sie eine andere Karte?","i":"Brauchen Sie eine andere Karte?","k":"contact help email faq"},"p1":{"t":"🪪 Schritt 1 · Kostenlose Karte · 0 KRW","b":"<b>🪪 Schritt 1 · Kostenlose Karte · 0 KRW</b><br>Ihre kostenlose Visitenkarte in einer Minute<br>Ladenname, Name und Titel eingeben – die Karte im Rahmen oben füllt sich live.<br><b>Kostenlose Vorschau, dann zahlen · kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung · inkl. MwSt.</b>","c":"Meine 1-Sprachen-Karte kostenlos speichern →","k":"🪪 schritt 1 · kostenlose karte · 0 krw p1","x":"/free/?lang=de"},"p2":{"t":"🌐 Schritt 2 · Karte in 15 Sprachen · 10.000 KRW","b":"<b>🌐 Schritt 2 · Karte in 15 Sprachen · 10.000 KRW</b><br>Ihre Karte spricht jetzt 15 Sprachen<br>Tippen Sie unten auf die Sprachknöpfe und vergleichen Sie Ihre Karte in 15 Sprachen.<br><b>Kostenlose Vorschau, dann zahlen · kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung · inkl. MwSt.</b>","c":"Meine 15-Sprachen-Karte holen · 10.000 KRW →","k":"🌐 schritt 2 · karte in 15 sprachen · 10.000 krw p2","x":"/card/?lang=de"},"g1":{"t":"🤖 Schritt 3 · 15-sprachiger KI-Übersetzungs-Chatbot · 9.800 KRW/Monat","b":"<b>🤖 Schritt 3 · 15-sprachiger KI-Übersetzungs-Chatbot · 9.800 KRW/Monat</b><br>1 Monat 9.800 KRW · 6 Monate 54.000 KRW · 1 Jahr 79.000 KRW · inkl. MwSt.<br>Kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung nach Zahlung · inkl. MwSt.<br>Kostenlose Vorschau, dann zahlen · kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung · inkl. MwSt.","c":"Für 9.800 KRW/Monat starten →","k":"🤖 schritt 3 · 15-sprachiger ki-übersetzungs-chatbot · 9.800 krw/monat g1","x":"/chatbot/?lang=de"},"g2":{"t":"💰 3 Preistarife","b":"<b>💰 3 Preistarife</b><br>1 Monat 9.800 KRW · 6 Monate 54.000 KRW · 1 Jahr 79.000 KRW · inkl. MwSt.<br>Kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung nach Zahlung · inkl. MwSt.<br>Kostenlose Vorschau, dann zahlen · kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung · inkl. MwSt.","c":"Für 9.800 KRW/Monat starten →","k":"💰 3 preistarife g2","x":"/chatbot/?lang=de#pricing"},"g3":{"t":"💬 Mit Ihren Ladenangaben testen","b":"<b>💬 Mit Ihren Ladenangaben testen</b><br>KI-Dolmetscher-Chatbot · 9.800 KRW/Monat →<br>Kostenlose Vorschau, dann zahlen · kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung · inkl. MwSt.","c":"Einen KI-Dolmetscher für 9.800 KRW/Monat für internationale Gäste dazu? → →","k":"💬 mit ihren ladenangaben testen g3","x":"/chatbot/?lang=de#demo"},"t1":{"t":"🔗 Schritt 4 · 5-Link-Hub · 10.000 KRW","b":"<b>🔗 Schritt 4 · 5-Link-Hub · 10.000 KRW</b><br>Ihre 5 Links auf einer Seite<br>Instagram-, YouTube-, KakaoTalk-, Shop- und Blog-Adressen eingeben – Ihre Mini-Seite erscheint live im Rahmen oben.<br><b>Kostenlose Vorschau, dann zahlen · kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung · inkl. MwSt.</b>","c":"Meinen 5-Link-Hub holen · 10.000 KRW →","k":"🔗 schritt 4 · 5-link-hub · 10.000 krw t1","x":"/hub/?lang=de"},"t2":{"t":"🧩 5-Link-Hub — Funktion · Einsatz · im Ausland","b":"<b>🧩 5-Link-Hub — Funktion · Einsatz · im Ausland</b><br><b>Fünf Links, fünf Knöpfe</b> — Instagram, YouTube, KakaoTalk, Shop und Blog in klaren Knöpfen.<br><b>Ein Link fürs Profil</b> — Ein Link im Instagram-Profil, auf der Karte, im Bon-QR oder in der Signatur.<br><b>AuslandsKanäle auch</b> — Internationale Gäste brauchen Ihre Sprache nicht – ein Tipp öffnet jeden Kanal.","c":"Auch eine Karte in 15 Sprachen erstellen? → →","k":"🧩 5-link-hub — funktion · einsatz · im ausland t2","x":"/card/?lang=de"},"t3":{"t":"💳 Zahlung & Erstattung","b":"<b>💳 Zahlung & Erstattung</b><br>Kostenlose Vorschau, dann zahlen · kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung · inkl. MwSt.<br>inkl. MwSt. · 5 Link-Knöpfe · kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung","c":"Meinen 5-Link-Hub holen · 10.000 KRW →","k":"💳 zahlung & erstattung t3","x":"/hub/?lang=de#paySec"},"h1":{"t":"✉️ E-Mail schreiben","b":"<b>✉️ E-Mail schreiben</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ e-mail schreiben h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ Häufige Fragen","b":"<b>❓ Häufige Fragen</b><br>Kostenlose Vorschau, dann zahlen · kostenlose Korrekturen in 7 Tagen, sonst 100 % Rückerstattung · inkl. MwSt.","c":"Einen KI-Dolmetscher für 9.800 KRW/Monat für internationale Gäste dazu? → →","k":"❓ häufige fragen h2","x":"/chatbot/?lang=de"}},"ar":{"ui":{"online":"متصل الآن · يرد خلال ثوانٍ","back":"⬅️ السابق","home":"🏠 البدء من جديد","reco":"لم أجد ذلك فورًا. هل تقصد أحد هذه الخيارات؟","typing":"جارٍ تجهيز الإجابة","step":"الخطوة {n} من {total}","hint":"اختر ما تريد أدناه.","ph":"اسأل عن أي شيء براحتك","send":"إرسال","crumbHome":"البداية","after":"عدت إلى البداية. اختر مرة أخرى من الأسفل."},"c1":{"t":"🪪 بطاقة","s":"الخطوة 1 · البطاقة المجانية · 0 وون · الخطوة 2 · بطاقة بـ15 لغة · 10,000 وون","i":"تتغير البطاقة أعلاه مباشرة أثناء الكتابة · 0 وون · بلا دفع","k":"الخطوة 1 · البطاقة المجانية · 0 وون الخطوة 2 · بطاقة بـ15 لغة · 10,000 وون card card15"},"c2":{"t":"🤖 شات بوت ترجمة AI · 9,800 وون شهريًا","s":"روبوت محادثة مترجم AI · 9,800 وون شهريًا →","i":"اكتب اسم متجرك واسمك ومسمّاك — جاهزة في دقيقة. 0 وون، بلا دفع.","k":"روبوت محادثة مترجم ai · 9,800 وون شهريًا → chatbot"},"c3":{"t":"🔗 مركز 5 روابط · 10,000 وون","s":"مركز 5 روابط · 10,000 وون →","i":"اكتب عناوين إنستغرام ويوتيوب وكاكاو توك والمتجر والمدونة — تظهر صفحتك المصغرة مباشرة في الإطار أعلاه.","k":"مركز 5 روابط · 10,000 وون → hub"},"c4":{"t":"📩 تواصل · مساعدة","s":"تحتاج بطاقة أخرى؟","i":"تحتاج بطاقة أخرى؟","k":"contact help email faq"},"p1":{"t":"🪪 الخطوة 1 · البطاقة المجانية · 0 وون","b":"<b>🪪 الخطوة 1 · البطاقة المجانية · 0 وون</b><br>بطاقتك المجانية في دقيقة<br>اكتب اسم المتجر واسمك ومسمّاك — تمتلئ بطاقة الإطار أعلاه مباشرة.<br><b>معاينة مجانية ثم الدفع · تعديل مجاني خلال 7 أيام واسترداد 100% · شامل الضريبة</b>","c":"احفظ بطاقة بلغة واحدة مجانًا · 0 وون →","k":"🪪 الخطوة 1 · البطاقة المجانية · 0 وون p1","x":"/free/?lang=ar"},"p2":{"t":"🌐 الخطوة 2 · بطاقة بـ15 لغة · 10,000 وون","b":"<b>🌐 الخطوة 2 · بطاقة بـ15 لغة · 10,000 وون</b><br>بطاقتك تتحدث الآن 15 لغة<br>اضغط أزرار اللغة أدناه وقارن بطاقتك بـ15 لغة.<br><b>معاينة مجانية ثم الدفع · تعديل مجاني خلال 7 أيام واسترداد 100% · شامل الضريبة</b>","c":"احصل على بطاقتي بـ15 لغة · 10,000 وون →","k":"🌐 الخطوة 2 · بطاقة بـ15 لغة · 10,000 وون p2","x":"/card/?lang=ar"},"g1":{"t":"🤖 الخطوة 3 · شات بوت ترجمة AI بـ15 لغة · 9,800 وون شهريًا","b":"<b>🤖 الخطوة 3 · شات بوت ترجمة AI بـ15 لغة · 9,800 وون شهريًا</b><br>شهر 9,800 وون · 6 أشهر 54,000 وون · سنة 79,000 وون · شامل الضريبة<br>تعديل مجاني خلال 7 أيام واسترداد 100% بعد الدفع · شامل الضريبة<br>معاينة مجانية ثم الدفع · تعديل مجاني خلال 7 أيام واسترداد 100% · شامل الضريبة","c":"ابدأ بـ9,800 وون شهريًا →","k":"🤖 الخطوة 3 · شات بوت ترجمة ai بـ15 لغة · 9,800 وون شهريًا g1","x":"/chatbot/?lang=ar"},"g2":{"t":"💰 3 خطط أسعار","b":"<b>💰 3 خطط أسعار</b><br>شهر 9,800 وون · 6 أشهر 54,000 وون · سنة 79,000 وون · شامل الضريبة<br>تعديل مجاني خلال 7 أيام واسترداد 100% بعد الدفع · شامل الضريبة<br>معاينة مجانية ثم الدفع · تعديل مجاني خلال 7 أيام واسترداد 100% · شامل الضريبة","c":"ابدأ بـ9,800 وون شهريًا →","k":"💰 3 خطط أسعار g2","x":"/chatbot/?lang=ar#pricing"},"g3":{"t":"💬 جرّبه بمعلومات متجرك","b":"<b>💬 جرّبه بمعلومات متجرك</b><br>روبوت محادثة مترجم AI · 9,800 وون شهريًا →<br>معاينة مجانية ثم الدفع · تعديل مجاني خلال 7 أيام واسترداد 100% · شامل الضريبة","c":"هل تضيف مترجم AI بـ9,800 وون شهريًا للزوار الأجانب؟ → →","k":"💬 جرّبه بمعلومات متجرك g3","x":"/chatbot/?lang=ar#demo"},"t1":{"t":"🔗 الخطوة 4 · مركز 5 روابط · 10,000 وون","b":"<b>🔗 الخطوة 4 · مركز 5 روابط · 10,000 وون</b><br>روابطك الخمسة في صفحة واحدة<br>اكتب عناوين إنستغرام ويوتيوب وكاكاو توك والمتجر والمدونة — تظهر صفحتك المصغرة مباشرة في الإطار أعلاه.<br><b>معاينة مجانية ثم الدفع · تعديل مجاني خلال 7 أيام واسترداد 100% · شامل الضريبة</b>","c":"احصل على مركز الروابط الخمسة · 10,000 وون →","k":"🔗 الخطوة 4 · مركز 5 روابط · 10,000 وون t1","x":"/hub/?lang=ar"},"t2":{"t":"🧩 مركز 5 روابط — الوظيفة · الاستخدام · الاستخدام بالخارج","b":"<b>🧩 مركز 5 روابط — الوظيفة · الاستخدام · الاستخدام بالخارج</b><br><b>خمسة روابط، خمسة أزرار</b> — إنستغرام ويوتيوب وكاكاو توك والمتجر والمدونة في أزرار أنيقة.<br><b>رابط واحد للملف الشخصي</b> — ضع رابطًا واحدًا في ملف إنستغرام أو البطاقة أو QR الإيصال أو توقيع الرسائل.<br><b>قنوات الخارج أيضًا</b> — الزائر الأجنبي لا يحتاج لغتك — لمسة واحدة تفتح كل قناة.","c":"هل تصنع بطاقة بـ15 لغة أيضًا؟ → →","k":"🧩 مركز 5 روابط — الوظيفة · الاستخدام · الاستخدام بالخارج t2","x":"/card/?lang=ar"},"t3":{"t":"💳 الدفع والاسترداد","b":"<b>💳 الدفع والاسترداد</b><br>معاينة مجانية ثم الدفع · تعديل مجاني خلال 7 أيام واسترداد 100% · شامل الضريبة<br>شامل الضريبة · 5 أزرار روابط · تعديل مجاني خلال 7 أيام واسترداد 100%","c":"احصل على مركز الروابط الخمسة · 10,000 وون →","k":"💳 الدفع والاسترداد t3","x":"/hub/?lang=ar#paySec"},"h1":{"t":"✉️ راسلنا بالبريد","b":"<b>✉️ راسلنا بالبريد</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ راسلنا بالبريد h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ أسئلة شائعة","b":"<b>❓ أسئلة شائعة</b><br>معاينة مجانية ثم الدفع · تعديل مجاني خلال 7 أيام واسترداد 100% · شامل الضريبة","c":"هل تضيف مترجم AI بـ9,800 وون شهريًا للزوار الأجانب؟ → →","k":"❓ أسئلة شائعة h2","x":"/chatbot/?lang=ar"}},"pt":{"ui":{"online":"Online · responde em segundos","back":"⬅️ Voltar","home":"🏠 Do início","reco":"Não encontrei isso na hora. Você procurava uma destas opções?","typing":"Preparando a resposta","step":"Passo {n} de {total}","hint":"Escolha abaixo.","ph":"Pergunte o que quiser","send":"Enviar","crumbHome":"Início","after":"Você voltou ao início. Escolha de novo abaixo."},"c1":{"t":"🪪 Cartão","s":"Passo 1 · Cartão grátis · 0 KRW · Passo 2 · Cartão em 15 idiomas · 10.000 KRW","i":"O cartão acima muda ao vivo enquanto você digita · 0 KRW · sem pagamento","k":"passo 1 · cartão grátis · 0 krw passo 2 · cartão em 15 idiomas · 10.000 krw card card15"},"c2":{"t":"🤖 Chatbot IA de tradução · 9.800 KRW/mês","s":"Chatbot intérprete de IA · 9.800 KRW/mês →","i":"Digite o nome da loja, seu nome e cargo — pronto em 1 minuto. 0 KRW, sem pagamento.","k":"chatbot intérprete de ia · 9.800 krw/mês → chatbot"},"c3":{"t":"🔗 Hub de 5 links · 10.000 KRW","s":"Hub de 5 links · 10.000 KRW →","i":"Digite seus endereços de Instagram, YouTube, KakaoTalk, loja e blog: sua mini página aparece ao vivo no quadro acima.","k":"hub de 5 links · 10.000 krw → hub"},"c4":{"t":"📩 Contato · ajuda","s":"Precisa de outro cartão?","i":"Precisa de outro cartão?","k":"contact help email faq"},"p1":{"t":"🪪 Passo 1 · Cartão grátis · 0 KRW","b":"<b>🪪 Passo 1 · Cartão grátis · 0 KRW</b><br>Seu cartão de visita grátis em 1 minuto<br>Digite o nome da loja, seu nome e cargo: o cartão no quadro acima se preenche ao vivo.<br><b>Prévia grátis e depois paga · correções grátis em 7 dias, reembolso de 100% se não gostar · IVA incluído</b>","c":"Salvar meu cartão em 1 idioma · grátis →","k":"🪪 passo 1 · cartão grátis · 0 krw p1","x":"/free/?lang=pt"},"p2":{"t":"🌐 Passo 2 · Cartão em 15 idiomas · 10.000 KRW","b":"<b>🌐 Passo 2 · Cartão em 15 idiomas · 10.000 KRW</b><br>Seu cartão agora fala 15 idiomas<br>Toque nos botões de idioma abaixo para comparar seu cartão em 15 idiomas.<br><b>Prévia grátis e depois paga · correções grátis em 7 dias, reembolso de 100% se não gostar · IVA incluído</b>","c":"Receber meu cartão em 15 idiomas · 10.000 KRW →","k":"🌐 passo 2 · cartão em 15 idiomas · 10.000 krw p2","x":"/card/?lang=pt"},"g1":{"t":"🤖 Passo 3 · Chatbot IA de tradução em 15 idiomas · 9.800 KRW/mês","b":"<b>🤖 Passo 3 · Chatbot IA de tradução em 15 idiomas · 9.800 KRW/mês</b><br>1 mês 9.800 KRW · 6 meses 54.000 KRW · 1 ano 79.000 KRW · IVA incluído<br>Correções grátis em 7 dias, reembolso de 100% se não gostar após o pagamento · IVA incluído<br>Prévia grátis e depois paga · correções grátis em 7 dias, reembolso de 100% se não gostar · IVA incluído","c":"Começar por 9.800 KRW/mês →","k":"🤖 passo 3 · chatbot ia de tradução em 15 idiomas · 9.800 krw/mês g1","x":"/chatbot/?lang=pt"},"g2":{"t":"💰 3 planos de preço","b":"<b>💰 3 planos de preço</b><br>1 mês 9.800 KRW · 6 meses 54.000 KRW · 1 ano 79.000 KRW · IVA incluído<br>Correções grátis em 7 dias, reembolso de 100% se não gostar após o pagamento · IVA incluído<br>Prévia grátis e depois paga · correções grátis em 7 dias, reembolso de 100% se não gostar · IVA incluído","c":"Começar por 9.800 KRW/mês →","k":"💰 3 planos de preço g2","x":"/chatbot/?lang=pt#pricing"},"g3":{"t":"💬 Testar com os dados da minha loja","b":"<b>💬 Testar com os dados da minha loja</b><br>Chatbot intérprete de IA · 9.800 KRW/mês →<br>Prévia grátis e depois paga · correções grátis em 7 dias, reembolso de 100% se não gostar · IVA incluído","c":"Adicionar um intérprete IA por 9.800 KRW/mês para clientes estrangeiros? → →","k":"💬 testar com os dados da minha loja g3","x":"/chatbot/?lang=pt#demo"},"t1":{"t":"🔗 Passo 4 · Hub de 5 links · 10.000 KRW","b":"<b>🔗 Passo 4 · Hub de 5 links · 10.000 KRW</b><br>Seus 5 links numa só página<br>Digite seus endereços de Instagram, YouTube, KakaoTalk, loja e blog: sua mini página aparece ao vivo no quadro acima.<br><b>Prévia grátis e depois paga · correções grátis em 7 dias, reembolso de 100% se não gostar · IVA incluído</b>","c":"Receber meu hub de 5 links · 10.000 KRW →","k":"🔗 passo 4 · hub de 5 links · 10.000 krw t1","x":"/hub/?lang=pt"},"t2":{"t":"🧩 Hub de 5 links — função · uso · uso no exterior","b":"<b>🧩 Hub de 5 links — função · uso · uso no exterior</b><br><b>Cinco links, cinco botões</b> — Instagram, YouTube, KakaoTalk, loja e blog em botões limpos.<br><b>Um link para o perfil</b> — Um só link no perfil do Instagram, no cartão, no QR do recibo ou na assinatura.<br><b>Canais do exterior também</b> — Clientes estrangeiros não precisam do seu idioma: um toque abre cada canal.","c":"Criar também um cartão em 15 idiomas? → →","k":"🧩 hub de 5 links — função · uso · uso no exterior t2","x":"/card/?lang=pt"},"t3":{"t":"💳 Pagamento e reembolso","b":"<b>💳 Pagamento e reembolso</b><br>Prévia grátis e depois paga · correções grátis em 7 dias, reembolso de 100% se não gostar · IVA incluído<br>IVA incluído · 5 botões de link · correções grátis em 7 dias, reembolso de 100%","c":"Receber meu hub de 5 links · 10.000 KRW →","k":"💳 pagamento e reembolso t3","x":"/hub/?lang=pt#paySec"},"h1":{"t":"✉️ Fale por e-mail","b":"<b>✉️ Fale por e-mail</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ fale por e-mail h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ Perguntas frequentes","b":"<b>❓ Perguntas frequentes</b><br>Prévia grátis e depois paga · correções grátis em 7 dias, reembolso de 100% se não gostar · IVA incluído","c":"Adicionar um intérprete IA por 9.800 KRW/mês para clientes estrangeiros? → →","k":"❓ perguntas frequentes h2","x":"/chatbot/?lang=pt"}},"it":{"ui":{"online":"Online · risponde in pochi secondi","back":"⬅️ Indietro","home":"🏠 Da capo","reco":"Non l'ho trovato subito. Cercavi una di queste voci?","typing":"Sto preparando la risposta","step":"Passo {n} di {total}","hint":"Scegli qui sotto.","ph":"Chiedi pure quello che vuoi","send":"Invia","crumbHome":"Inizio","after":"Sei tornato all'inizio. Scegli di nuovo qui sotto."},"c1":{"t":"🪪 Biglietto","s":"Passaggio 1 · Biglietto gratuito · 0 KRW · Passaggio 2 · Biglietto in 15 lingue · 10.000 KRW","i":"Il biglietto sopra cambia in diretta mentre scrivi · 0 KRW · senza pagamento","k":"passaggio 1 · biglietto gratuito · 0 krw passaggio 2 · biglietto in 15 lingue · 10.000 krw card card15"},"c2":{"t":"🤖 Chatbot IA di traduzione · 9.800 KRW/mese","s":"Chatbot interprete IA · 9.800 KRW/mese →","i":"Scrivi il nome del negozio, il tuo nome e il ruolo: pronto in un minuto. 0 KRW, senza pagamento.","k":"chatbot interprete ia · 9.800 krw/mese → chatbot"},"c3":{"t":"🔗 Hub di 5 link · 10.000 KRW","s":"Hub di 5 link · 10.000 KRW →","i":"Inserisci gli indirizzi di Instagram, YouTube, KakaoTalk, negozio e blog: la mini pagina appare in diretta nel riquadro sopra.","k":"hub di 5 link · 10.000 krw → hub"},"c4":{"t":"📩 Contatti · aiuto","s":"Ti serve un altro biglietto?","i":"Ti serve un altro biglietto?","k":"contact help email faq"},"p1":{"t":"🪪 Passaggio 1 · Biglietto gratuito · 0 KRW","b":"<b>🪪 Passaggio 1 · Biglietto gratuito · 0 KRW</b><br>Il tuo biglietto gratuito in un minuto<br>Scrivi il nome del negozio, il tuo nome e il ruolo: il biglietto nel riquadro sopra si riempie in diretta.<br><b>Anteprima gratuita e poi paghi · modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace · IVA inclusa</b>","c":"Salva il mio biglietto in 1 lingua · gratis →","k":"🪪 passaggio 1 · biglietto gratuito · 0 krw p1","x":"/free/?lang=it"},"p2":{"t":"🌐 Passaggio 2 · Biglietto in 15 lingue · 10.000 KRW","b":"<b>🌐 Passaggio 2 · Biglietto in 15 lingue · 10.000 KRW</b><br>Il tuo biglietto ora parla 15 lingue<br>Tocca i pulsanti di lingua qui sotto per confrontare il tuo biglietto in 15 lingue.<br><b>Anteprima gratuita e poi paghi · modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace · IVA inclusa</b>","c":"Ricevi il mio biglietto in 15 lingue · 10.000 KRW →","k":"🌐 passaggio 2 · biglietto in 15 lingue · 10.000 krw p2","x":"/card/?lang=it"},"g1":{"t":"🤖 Passo 3 · Chatbot IA di traduzione in 15 lingue · 9.800 KRW/mese","b":"<b>🤖 Passo 3 · Chatbot IA di traduzione in 15 lingue · 9.800 KRW/mese</b><br>1 mese 9.800 KRW · 6 mesi 54.000 KRW · 1 anno 79.000 KRW · IVA inclusa<br>Modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace dopo il pagamento · IVA inclusa<br>Anteprima gratuita e poi paghi · modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace · IVA inclusa","c":"Inizia a 9.800 KRW/mese →","k":"🤖 passo 3 · chatbot ia di traduzione in 15 lingue · 9.800 krw/mese g1","x":"/chatbot/?lang=it"},"g2":{"t":"💰 3 piani di prezzo","b":"<b>💰 3 piani di prezzo</b><br>1 mese 9.800 KRW · 6 mesi 54.000 KRW · 1 anno 79.000 KRW · IVA inclusa<br>Modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace dopo il pagamento · IVA inclusa<br>Anteprima gratuita e poi paghi · modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace · IVA inclusa","c":"Inizia a 9.800 KRW/mese →","k":"💰 3 piani di prezzo g2","x":"/chatbot/?lang=it#pricing"},"g3":{"t":"💬 Prova con i dati del tuo negozio","b":"<b>💬 Prova con i dati del tuo negozio</b><br>Chatbot interprete IA · 9.800 KRW/mese →<br>Anteprima gratuita e poi paghi · modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace · IVA inclusa","c":"Aggiungi un interprete IA a 9.800 KRW/mese per i clienti esteri? → →","k":"💬 prova con i dati del tuo negozio g3","x":"/chatbot/?lang=it#demo"},"t1":{"t":"🔗 Passaggio 4 · Hub di 5 link · 10.000 KRW","b":"<b>🔗 Passaggio 4 · Hub di 5 link · 10.000 KRW</b><br>I tuoi 5 link in una sola pagina<br>Inserisci gli indirizzi di Instagram, YouTube, KakaoTalk, negozio e blog: la mini pagina appare in diretta nel riquadro sopra.<br><b>Anteprima gratuita e poi paghi · modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace · IVA inclusa</b>","c":"Ricevi il mio hub di 5 link · 10.000 KRW →","k":"🔗 passaggio 4 · hub di 5 link · 10.000 krw t1","x":"/hub/?lang=it"},"t2":{"t":"🧩 Hub di 5 link — funzione · uso · uso all'estero","b":"<b>🧩 Hub di 5 link — funzione · uso · uso all'estero</b><br><b>Cinque link, cinque pulsanti</b> — Instagram, YouTube, KakaoTalk, negozio e blog in pulsanti puliti.<br><b>Un link per il profilo</b> — Un solo link nel profilo Instagram, sul biglietto, nel QR dello scontrino o nella firma.<br><b>Anche i canali esteri</b> — I clienti esteri non conoscono la tua lingua: un tocco apre ogni canale.","c":"Creare anche un biglietto in 15 lingue? → →","k":"🧩 hub di 5 link — funzione · uso · uso all'estero t2","x":"/card/?lang=it"},"t3":{"t":"💳 Pagamento e rimborsi","b":"<b>💳 Pagamento e rimborsi</b><br>Anteprima gratuita e poi paghi · modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace · IVA inclusa<br>IVA inclusa · 5 pulsanti di link · modifiche gratuite entro 7 giorni, rimborso del 100%","c":"Ricevi il mio hub di 5 link · 10.000 KRW →","k":"💳 pagamento e rimborsi t3","x":"/hub/?lang=it#paySec"},"h1":{"t":"✉️ Scrivici via email","b":"<b>✉️ Scrivici via email</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ scrivici via email h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ Domande frequenti","b":"<b>❓ Domande frequenti</b><br>Anteprima gratuita e poi paghi · modifiche gratuite entro 7 giorni, rimborso del 100% se non ti piace · IVA inclusa","c":"Aggiungi un interprete IA a 9.800 KRW/mese per i clienti esteri? → →","k":"❓ domande frequenti h2","x":"/chatbot/?lang=it"}},"th":{"ui":{"online":"ออนไลน์ · ตอบภายในไม่กี่วินาที","back":"⬅️ ย้อนกลับ","home":"🏠 เริ่มใหม่","reco":"ไม่พบสิ่งที่ถามทันที คุณกำลังมองหาหนึ่งในตัวเลือกนี้หรือไม่?","typing":"กำลังเตรียมคำตอบ","step":"ขั้นที่ {n}/{total}","hint":"เลือกจากด้านล่าง","ph":"ถามอะไรก็ได้ตามสบาย","send":"ส่ง","crumbHome":"หน้าแรก","after":"กลับมาที่หน้าแรกแล้ว เลือกใหม่อีกครั้งด้านล่าง"},"c1":{"t":"🪪 นามบัตร","s":"ขั้นที่ 1 · นามบัตรฟรี · 0 วอน · ขั้นที่ 2 · นามบัตร 15 ภาษา · 10,000 วอน","i":"พิมพ์แล้วนามบัตรด้านบนเปลี่ยนทันที · 0 วอน · ไม่มีค่าใช้จ่าย","k":"ขั้นที่ 1 · นามบัตรฟรี · 0 วอน ขั้นที่ 2 · นามบัตร 15 ภาษา · 10,000 วอน card card15"},"c2":{"t":"🤖 แชตบอตแปล AI · 9,800 วอน/เดือน","s":"แชตบอตล่าม AI · 9,800 วอน/เดือน →","i":"ใส่แค่ชื่อร้าน ชื่อ และตำแหน่ง เสร็จใน 1 นาที 0 วอน ไม่มีค่าใช้จ่าย","k":"แชตบอตล่าม ai · 9,800 วอน/เดือน → chatbot"},"c3":{"t":"🔗 ฮับ 5 ลิงก์ · 10,000 วอน","s":"ลิงก์ฮับ 5 ลิงก์ · 10,000 วอน →","i":"ใส่ที่อยู่ Instagram, YouTube, KakaoTalk, ร้านค้า, บล็อก มินิเพจจะขึ้นเรียลไทม์ในกรอบด้านบน","k":"ลิงก์ฮับ 5 ลิงก์ · 10,000 วอน → hub"},"c4":{"t":"📩 ติดต่อ · ช่วยเหลือ","s":"ต้องการนามบัตรแบบอื่น?","i":"ต้องการนามบัตรแบบอื่น?","k":"contact help email faq"},"p1":{"t":"🪪 ขั้นที่ 1 · นามบัตรฟรี · 0 วอน","b":"<b>🪪 ขั้นที่ 1 · นามบัตรฟรี · 0 วอน</b><br>นามบัตรฟรีของคุณเสร็จใน 1 นาที<br>ใส่ชื่อร้าน ชื่อ และตำแหน่ง นามบัตรในกรอบด้านบนจะเติมให้ทันที<br><b>ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% · รวม VAT</b>","c":"บันทึกนามบัตร 1 ภาษา ฟรี · 0 วอน →","k":"🪪 ขั้นที่ 1 · นามบัตรฟรี · 0 วอน p1","x":"/free/?lang=th"},"p2":{"t":"🌐 ขั้นที่ 2 · นามบัตร 15 ภาษา · 10,000 วอน","b":"<b>🌐 ขั้นที่ 2 · นามบัตร 15 ภาษา · 10,000 วอน</b><br>นามบัตรของคุณพูดได้ 15 ภาษาแล้ว<br>กดปุ่มภาษาด้านล่างเพื่อเปรียบเทียนามบัตรของคุณใน 15 ภาษา<br><b>ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% · รวม VAT</b>","c":"รับนามบัตร 15 ภาษา · 10,000 วอน →","k":"🌐 ขั้นที่ 2 · นามบัตร 15 ภาษา · 10,000 วอน p2","x":"/card/?lang=th"},"g1":{"t":"🤖 ขั้นที่ 3 · แชตบอตแปลภาษา AI 15 ภาษา · 9,800 วอน/เดือน","b":"<b>🤖 ขั้นที่ 3 · แชตบอตแปลภาษา AI 15 ภาษา · 9,800 วอน/เดือน</b><br>1 เดือน 9,800 วอน · 6 เดือน 54,000 วอน · 1 ปี 79,000 วอน · รวม VAT<br>แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% หลังชำระ · รวม VAT<br>ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% · รวม VAT","c":"เริ่มที่เดือนละ 9,800 วอน →","k":"🤖 ขั้นที่ 3 · แชตบอตแปลภาษา ai 15 ภาษา · 9,800 วอน/เดือน g1","x":"/chatbot/?lang=th"},"g2":{"t":"💰 3 แพ็กเกจราคา","b":"<b>💰 3 แพ็กเกจราคา</b><br>1 เดือน 9,800 วอน · 6 เดือน 54,000 วอน · 1 ปี 79,000 วอน · รวม VAT<br>แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% หลังชำระ · รวม VAT<br>ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% · รวม VAT","c":"เริ่มที่เดือนละ 9,800 วอน →","k":"💰 3 แพ็กเกจราคา g2","x":"/chatbot/?lang=th#pricing"},"g3":{"t":"💬 ลองด้วยข้อมูลร้านของคุณ","b":"<b>💬 ลองด้วยข้อมูลร้านของคุณ</b><br>แชตบอตล่าม AI · 9,800 วอน/เดือน →<br>ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% · รวม VAT","c":"เพิ่มพนักงานล่าม AI เดือนละ 9,800 วอนสำหรับลูกค้าต่างชาติไหม? → →","k":"💬 ลองด้วยข้อมูลร้านของคุณ g3","x":"/chatbot/?lang=th#demo"},"t1":{"t":"🔗 ขั้นที่ 4 · ลิงก์ฮับ 5 ลิงก์ · 10,000 วอน","b":"<b>🔗 ขั้นที่ 4 · ลิงก์ฮับ 5 ลิงก์ · 10,000 วอน</b><br>5 ลิงก์ของคุณในหน้าเดียว<br>ใส่ที่อยู่ Instagram, YouTube, KakaoTalk, ร้านค้า, บล็อก มินิเพจจะขึ้นเรียลไทม์ในกรอบด้านบน<br><b>ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% · รวม VAT</b>","c":"รับลิงก์ฮับ 5 ลิงก์ · 10,000 วอน →","k":"🔗 ขั้นที่ 4 · ลิงก์ฮับ 5 ลิงก์ · 10,000 วอน t1","x":"/hub/?lang=th"},"t2":{"t":"🧩 ลิงก์ฮับ 5 ลิงก์ — ฟังก์ชัน · การใช้ · การใช้ต่างประเทศ","b":"<b>🧩 ลิงก์ฮับ 5 ลิงก์ — ฟังก์ชัน · การใช้ · การใช้ต่างประเทศ</b><br><b>5 ลิงก์ 5 ปุ่ม</b> — Instagram, YouTube, KakaoTalk, ร้านค้า, บล็อก ในปุ่มสวยงาม<br><b>ลิงก์เดียวในโปรไฟล์</b> — วางลิงก์เดียวในโปรไฟล์ Instagram นามบัตร QR ใบเสร็จ หรือลายเซ็นข้อความ<br><b>ช่องทางต่างประเทศก็รวมที่เดียว</b> — ลูกค้าต่างชาติไม่ต้องรู้ภาษาเรา แค่แตะปุ่มก็ไปยังช่องทางนั้นทันที","c":"ทำนามบัตร 15 ภาษาด้วยไหม? → →","k":"🧩 ลิงก์ฮับ 5 ลิงก์ — ฟังก์ชัน · การใช้ · การใช้ต่างประเทศ t2","x":"/card/?lang=th"},"t3":{"t":"💳 การชำระเงินและการคืนเงิน","b":"<b>💳 การชำระเงินและการคืนเงิน</b><br>ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% · รวม VAT<br>รวม VAT · ปุ่มลิงก์ 5 ปุ่ม · แก้ไขฟรีใน 7 วัน คืนเงิน 100%","c":"รับลิงก์ฮับ 5 ลิงก์ · 10,000 วอน →","k":"💳 การชำระเงินและการคืนเงิน t3","x":"/hub/?lang=th#paySec"},"h1":{"t":"✉️ อีเมลหาเรา","b":"<b>✉️ อีเมลหาเรา</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ อีเมลหาเรา h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ คำถามที่พบบ่อย","b":"<b>❓ คำถามที่พบบ่อย</b><br>ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · แก้ไขฟรีภายใน 7 วัน ไม่พอใจคืนเงิน 100% · รวม VAT","c":"เพิ่มพนักงานล่าม AI เดือนละ 9,800 วอนสำหรับลูกค้าต่างชาติไหม? → →","k":"❓ คำถามที่พบบ่อย h2","x":"/chatbot/?lang=th"}},"id":{"ui":{"online":"Online · membalas dalam hitungan detik","back":"⬅️ Kembali","home":"🏠 Mulai dari awal","reco":"Saya belum menemukannya. Mungkin Anda mencari salah satu ini?","typing":"Sedang menyiapkan jawaban","step":"Langkah {n} dari {total}","hint":"Pilih di bawah.","ph":"Tanya apa saja dengan santai","send":"Kirim","crumbHome":"Awal","after":"Anda kembali ke awal. Silakan pilih lagi di bawah."},"c1":{"t":"🪪 Kartu","s":"Langkah 1 · Kartu gratis · 0 KRW · Langkah 2 · Kartu 15 bahasa · 10.000 KRW","i":"Kartu di atas berubah langsung saat mengetik · 0 KRW · tanpa bayar","k":"langkah 1 · kartu gratis · 0 krw langkah 2 · kartu 15 bahasa · 10.000 krw card card15"},"c2":{"t":"🤖 Chatbot terjemahan AI · 9.800 KRW/bulan","s":"Chatbot penerjemah AI · 9.800 KRW/bulan →","i":"Isi nama toko, nama, dan jabatan — selesai dalam 1 menit. 0 KRW, tanpa bayar.","k":"chatbot penerjemah ai · 9.800 krw/bulan → chatbot"},"c3":{"t":"🔗 Hub 5 tautan · 10.000 KRW","s":"Hub 5 tautan · 10.000 KRW →","i":"Isi alamat Instagram, YouTube, KakaoTalk, toko, dan blog: halaman mini muncul langsung di bingkai atas.","k":"hub 5 tautan · 10.000 krw → hub"},"c4":{"t":"📩 Kontak · bantuan","s":"Butuh kartu lain?","i":"Butuh kartu lain?","k":"contact help email faq"},"p1":{"t":"🪪 Langkah 1 · Kartu gratis · 0 KRW","b":"<b>🪪 Langkah 1 · Kartu gratis · 0 KRW</b><br>Kartu nama gratis Anda dalam 1 menit<br>Isi nama toko, nama, dan jabatan — kartu di bingkai atas terisi langsung.<br><b>Pratinjau gratis lalu bayar · revisi gratis dalam 7 hari, tidak puas uang kembali 100% · termasuk PPN</b>","c":"Simpan kartu 1 bahasa · gratis →","k":"🪪 langkah 1 · kartu gratis · 0 krw p1","x":"/free/?lang=id"},"p2":{"t":"🌐 Langkah 2 · Kartu 15 bahasa · 10.000 KRW","b":"<b>🌐 Langkah 2 · Kartu 15 bahasa · 10.000 KRW</b><br>Kartu Anda kini berbicara 15 bahasa<br>Ketuk tombol bahasa di bawah untuk membandingkan kartu Anda dalam 15 bahasa.<br><b>Pratinjau gratis lalu bayar · revisi gratis dalam 7 hari, tidak puas uang kembali 100% · termasuk PPN</b>","c":"Terima kartu 15 bahasa · 10.000 KRW →","k":"🌐 langkah 2 · kartu 15 bahasa · 10.000 krw p2","x":"/card/?lang=id"},"g1":{"t":"🤖 Langkah 3 · Chatbot terjemahan AI 15 bahasa · 9.800 KRW/bulan","b":"<b>🤖 Langkah 3 · Chatbot terjemahan AI 15 bahasa · 9.800 KRW/bulan</b><br>1 bulan 9.800 KRW · 6 bulan 54.000 KRW · 1 tahun 79.000 KRW · termasuk PPN<br>Revisi gratis dalam 7 hari, tidak puas uang kembali 100% setelah bayar · termasuk PPN<br>Pratinjau gratis lalu bayar · revisi gratis dalam 7 hari, tidak puas uang kembali 100% · termasuk PPN","c":"Mulai 9.800 KRW/bulan →","k":"🤖 langkah 3 · chatbot terjemahan ai 15 bahasa · 9.800 krw/bulan g1","x":"/chatbot/?lang=id"},"g2":{"t":"💰 3 paket harga","b":"<b>💰 3 paket harga</b><br>1 bulan 9.800 KRW · 6 bulan 54.000 KRW · 1 tahun 79.000 KRW · termasuk PPN<br>Revisi gratis dalam 7 hari, tidak puas uang kembali 100% setelah bayar · termasuk PPN<br>Pratinjau gratis lalu bayar · revisi gratis dalam 7 hari, tidak puas uang kembali 100% · termasuk PPN","c":"Mulai 9.800 KRW/bulan →","k":"💰 3 paket harga g2","x":"/chatbot/?lang=id#pricing"},"g3":{"t":"💬 Coba dengan info toko Anda","b":"<b>💬 Coba dengan info toko Anda</b><br>Chatbot penerjemah AI · 9.800 KRW/bulan →<br>Pratinjau gratis lalu bayar · revisi gratis dalam 7 hari, tidak puas uang kembali 100% · termasuk PPN","c":"Tambahkan penerjemah AI 9.800 KRW/bulan untuk tamu asing? → →","k":"💬 coba dengan info toko anda g3","x":"/chatbot/?lang=id#demo"},"t1":{"t":"🔗 Langkah 4 · Hub 5 tautan · 10.000 KRW","b":"<b>🔗 Langkah 4 · Hub 5 tautan · 10.000 KRW</b><br>5 tautan Anda dalam satu halaman<br>Isi alamat Instagram, YouTube, KakaoTalk, toko, dan blog: halaman mini muncul langsung di bingkai atas.<br><b>Pratinjau gratis lalu bayar · revisi gratis dalam 7 hari, tidak puas uang kembali 100% · termasuk PPN</b>","c":"Terima hub 5 tautan · 10.000 KRW →","k":"🔗 langkah 4 · hub 5 tautan · 10.000 krw t1","x":"/hub/?lang=id"},"t2":{"t":"🧩 Hub 5 tautan — fungsi · penggunaan · pemakaian luar negeri","b":"<b>🧩 Hub 5 tautan — fungsi · penggunaan · pemakaian luar negeri</b><br><b>Lima tautan, lima tombol</b> — Instagram, YouTube, KakaoTalk, toko, dan blog dalam tombol bersih.<br><b>Satu tautan untuk profil</b> — Satu tautan di profil Instagram, kartu, QR struk, atau tanda tangan pesan.<br><b>Kanal luar negeri juga</b> — Pelanggan asing tidak perlu bahasa Anda — satu ketukan membuka tiap kanal.","c":"Buat kartu 15 bahasa juga? → →","k":"🧩 hub 5 tautan — fungsi · penggunaan · pemakaian luar negeri t2","x":"/card/?lang=id"},"t3":{"t":"💳 Pembayaran & pengembalian dana","b":"<b>💳 Pembayaran & pengembalian dana</b><br>Pratinjau gratis lalu bayar · revisi gratis dalam 7 hari, tidak puas uang kembali 100% · termasuk PPN<br>Termasuk PPN · 5 tombol tautan · revisi gratis dalam 7 hari, uang kembali 100%","c":"Terima hub 5 tautan · 10.000 KRW →","k":"💳 pembayaran & pengembalian dana t3","x":"/hub/?lang=id#paySec"},"h1":{"t":"✉️ Email kami","b":"<b>✉️ Email kami</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ email kami h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ Pertanyaan umum","b":"<b>❓ Pertanyaan umum</b><br>Pratinjau gratis lalu bayar · revisi gratis dalam 7 hari, tidak puas uang kembali 100% · termasuk PPN","c":"Tambahkan penerjemah AI 9.800 KRW/bulan untuk tamu asing? → →","k":"❓ pertanyaan umum h2","x":"/chatbot/?lang=id"}},"vi":{"ui":{"online":"Đang online · trả lời trong vài giây","back":"⬅️ Quay lại","home":"🏠 Về đầu","reco":"Tôi chưa tìm thấy ngay. Bạn đang tìm một trong các mục này phải không?","typing":"Đang chuẩn bị câu trả lời","step":"Bước {n}/{total}","hint":"Chọn bên dưới.","ph":"Cứ thoải mái đặt câu hỏi","send":"Gửi","crumbHome":"Đầu","after":"Bạn đã về đầu. Hãy chọn lại bên dưới."},"c1":{"t":"🪪 Danh thiếp","s":"Bước 1 · Danh thiếp miễn phí · 0 KRW · Bước 2 · Danh thiếp 15 ngôn ngữ · 10.000 KRW","i":"Danh thiếp phía trên đổi trực tiếp khi bạn gõ · 0 KRW · không thanh toán","k":"bước 1 · danh thiếp miễn phí · 0 krw bước 2 · danh thiếp 15 ngôn ngữ · 10.000 krw card card15"},"c2":{"t":"🤖 Chatbot dịch AI · 9.800 KRW/tháng","s":"Chatbot phiên dịch AI · 9.800 KRW/tháng →","i":"Nhập tên cửa hàng, tên và chức danh — xong trong 1 phút. 0 KRW, không thanh toán.","k":"chatbot phiên dịch ai · 9.800 krw/tháng → chatbot"},"c3":{"t":"🔗 Hub 5 liên kết · 10.000 KRW","s":"Hub 5 liên kết · 10.000 KRW →","i":"Nhập địa chỉ Instagram, YouTube, KakaoTalk, cửa hàng, blog — trang mini hiện trực tiếp trong khung phía trên.","k":"hub 5 liên kết · 10.000 krw → hub"},"c4":{"t":"📩 Liên hệ · trợ giúp","s":"Cần danh thiếp khác?","i":"Cần danh thiếp khác?","k":"contact help email faq"},"p1":{"t":"🪪 Bước 1 · Danh thiếp miễn phí · 0 KRW","b":"<b>🪪 Bước 1 · Danh thiếp miễn phí · 0 KRW</b><br>Danh thiếp miễn phí của bạn trong 1 phút<br>Nhập tên cửa hàng, tên và chức danh — danh thiếp trong khung trên điền trực tiếp.<br><b>Xem thử miễn phí rồi thanh toán · sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% · đã gồm VAT</b>","c":"Lưu danh thiếp 1 ngôn ngữ · miễn phí →","k":"🪪 bước 1 · danh thiếp miễn phí · 0 krw p1","x":"/free/?lang=vi"},"p2":{"t":"🌐 Bước 2 · Danh thiếp 15 ngôn ngữ · 10.000 KRW","b":"<b>🌐 Bước 2 · Danh thiếp 15 ngôn ngữ · 10.000 KRW</b><br>Danh thiếp của bạn giờ nói 15 ngôn ngữ<br>Nhấn các nút ngôn ngữ bên dưới để so sánh danh thiếp trong 15 ngôn ngữ.<br><b>Xem thử miễn phí rồi thanh toán · sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% · đã gồm VAT</b>","c":"Nhận danh thiếp 15 ngôn ngữ · 10.000 KRW →","k":"🌐 bước 2 · danh thiếp 15 ngôn ngữ · 10.000 krw p2","x":"/card/?lang=vi"},"g1":{"t":"🤖 Bước 3 · Chatbot dịch AI 15 ngôn ngữ · 9.800 KRW/tháng","b":"<b>🤖 Bước 3 · Chatbot dịch AI 15 ngôn ngữ · 9.800 KRW/tháng</b><br>1 tháng 9.800 KRW · 6 tháng 54.000 KRW · 1 năm 79.000 KRW · đã gồm VAT<br>Sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% sau thanh toán · đã gồm VAT<br>Xem thử miễn phí rồi thanh toán · sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% · đã gồm VAT","c":"Bắt đầu chỉ 9.800 KRW/tháng →","k":"🤖 bước 3 · chatbot dịch ai 15 ngôn ngữ · 9.800 krw/tháng g1","x":"/chatbot/?lang=vi"},"g2":{"t":"💰 3 gói giá","b":"<b>💰 3 gói giá</b><br>1 tháng 9.800 KRW · 6 tháng 54.000 KRW · 1 năm 79.000 KRW · đã gồm VAT<br>Sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% sau thanh toán · đã gồm VAT<br>Xem thử miễn phí rồi thanh toán · sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% · đã gồm VAT","c":"Bắt đầu chỉ 9.800 KRW/tháng →","k":"💰 3 gói giá g2","x":"/chatbot/?lang=vi#pricing"},"g3":{"t":"💬 Thử với thông tin cửa hàng của bạn","b":"<b>💬 Thử với thông tin cửa hàng của bạn</b><br>Chatbot phiên dịch AI · 9.800 KRW/tháng →<br>Xem thử miễn phí rồi thanh toán · sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% · đã gồm VAT","c":"Thêm trợ lý phiên dịch AI 9.800 KRW/tháng cho khách nước ngoài? → →","k":"💬 thử với thông tin cửa hàng của bạn g3","x":"/chatbot/?lang=vi#demo"},"t1":{"t":"🔗 Bước 4 · Hub 5 liên kết · 10.000 KRW","b":"<b>🔗 Bước 4 · Hub 5 liên kết · 10.000 KRW</b><br>5 liên kết của bạn trên một trang<br>Nhập địa chỉ Instagram, YouTube, KakaoTalk, cửa hàng, blog — trang mini hiện trực tiếp trong khung phía trên.<br><b>Xem thử miễn phí rồi thanh toán · sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% · đã gồm VAT</b>","c":"Nhận hub 5 liên kết · 10.000 KRW →","k":"🔗 bước 4 · hub 5 liên kết · 10.000 krw t1","x":"/hub/?lang=vi"},"t2":{"t":"🧩 Hub 5 liên kết — chức năng · công dụng · dùng ở nước ngoài","b":"<b>🧩 Hub 5 liên kết — chức năng · công dụng · dùng ở nước ngoài</b><br><b>Năm liên kết, năm nút</b> — Instagram, YouTube, KakaoTalk, cửa hàng và blog thành nút gọn gàng.<br><b>Một liên kết cho hồ sơ</b> — Một liên kết duy nhất trên hồ sơ Instagram, danh thiếp, QR hóa đơn hay chữ ký tin nhắn.<br><b>Kênh nước ngoài cũng gom một nơi</b> — Khách nước ngoài không biết tiếng của bạn vẫn chỉ một chạm mở từng kênh.","c":"Làm thêm danh thiếp 15 ngôn ngữ? → →","k":"🧩 hub 5 liên kết — chức năng · công dụng · dùng ở nước ngoài t2","x":"/card/?lang=vi"},"t3":{"t":"💳 Thanh toán & hoàn tiền","b":"<b>💳 Thanh toán & hoàn tiền</b><br>Xem thử miễn phí rồi thanh toán · sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% · đã gồm VAT<br>Đã gồm VAT · 5 nút liên kết · sửa miễn phí trong 7 ngày, hoàn tiền 100%","c":"Nhận hub 5 liên kết · 10.000 KRW →","k":"💳 thanh toán & hoàn tiền t3","x":"/hub/?lang=vi#paySec"},"h1":{"t":"✉️ Gửi email cho chúng tôi","b":"<b>✉️ Gửi email cho chúng tôi</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ gửi email cho chúng tôi h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ Câu hỏi thường gặp","b":"<b>❓ Câu hỏi thường gặp</b><br>Xem thử miễn phí rồi thanh toán · sửa miễn phí trong 7 ngày, không ưng hoàn tiền 100% · đã gồm VAT","c":"Thêm trợ lý phiên dịch AI 9.800 KRW/tháng cho khách nước ngoài? → →","k":"❓ câu hỏi thường gặp h2","x":"/chatbot/?lang=vi"}},"nl":{"ui":{"online":"Online · antwoordt binnen enkele seconden","back":"⬅️ Terug","home":"🏠 Opnieuw beginnen","reco":"Ik vond het niet direct. Bedoelde u een van deze opties?","typing":"Antwoord wordt voorbereid","step":"Stap {n} van {total}","hint":"Kies hieronder.","ph":"Vraag gerust wat u wilt weten","send":"Versturen","crumbHome":"Start","after":"U bent terug bij het begin. Kies hieronder opnieuw."},"c1":{"t":"🪪 Kaart","s":"Stap 1 · Gratis kaart · 0 KRW · Stap 2 · Kaart in 15 talen · 10.000 KRW","i":"De kaart hierboven verandert live terwijl je typt · 0 KRW · geen betaling","k":"stap 1 · gratis kaart · 0 krw stap 2 · kaart in 15 talen · 10.000 krw card card15"},"c2":{"t":"🤖 AI-vertaalchatbot · 9.800 KRW/maand","s":"AI-tolkchatbot · 9.800 KRW/maand →","i":"Vul winkelnaam, je naam en functie in — klaar in een minuut. 0 KRW, geen betaling.","k":"ai-tolkchatbot · 9.800 krw/maand → chatbot"},"c3":{"t":"🔗 5-linkhub · 10.000 KRW","s":"5-linkhub · 10.000 KRW →","i":"Vul je Instagram-, YouTube-, KakaoTalk-, winkel- en blogadressen in — je minipagina verschijnt live in het kader boven.","k":"5-linkhub · 10.000 krw → hub"},"c4":{"t":"📩 Contact · hulp","s":"Liever een andere kaart?","i":"Liever een andere kaart?","k":"contact help email faq"},"p1":{"t":"🪪 Stap 1 · Gratis kaart · 0 KRW","b":"<b>🪪 Stap 1 · Gratis kaart · 0 KRW</b><br>Je gratis visitekaartje in een minuut<br>Vul winkelnaam, je naam en functie in — de kaart in het kader boven vult zich live.<br><b>Gratis voorbeeld en dan betalen · gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt · incl. btw</b>","c":"Sla mijn kaart in 1 taal op · gratis →","k":"🪪 stap 1 · gratis kaart · 0 krw p1","x":"/free/?lang=nl"},"p2":{"t":"🌐 Stap 2 · Kaart in 15 talen · 10.000 KRW","b":"<b>🌐 Stap 2 · Kaart in 15 talen · 10.000 KRW</b><br>Je kaart spreekt nu 15 talen<br>Tik op de taalknoppen hieronder om je kaart in 15 talen te vergelijken.<br><b>Gratis voorbeeld en dan betalen · gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt · incl. btw</b>","c":"Ontvang mijn kaart in 15 talen · 10.000 KRW →","k":"🌐 stap 2 · kaart in 15 talen · 10.000 krw p2","x":"/card/?lang=nl"},"g1":{"t":"🤖 Stap 3 · 15-talige AI-vertaalchatbot · 9.800 KRW/maand","b":"<b>🤖 Stap 3 · 15-talige AI-vertaalchatbot · 9.800 KRW/maand</b><br>1 maand 9.800 KRW · 6 maanden 54.000 KRW · 1 jaar 79.000 KRW · incl. btw<br>Gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt na betaling · incl. btw<br>Gratis voorbeeld en dan betalen · gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt · incl. btw","c":"Start voor 9.800 KRW/maand →","k":"🤖 stap 3 · 15-talige ai-vertaalchatbot · 9.800 krw/maand g1","x":"/chatbot/?lang=nl"},"g2":{"t":"💰 3 prijstarieven","b":"<b>💰 3 prijstarieven</b><br>1 maand 9.800 KRW · 6 maanden 54.000 KRW · 1 jaar 79.000 KRW · incl. btw<br>Gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt na betaling · incl. btw<br>Gratis voorbeeld en dan betalen · gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt · incl. btw","c":"Start voor 9.800 KRW/maand →","k":"💰 3 prijstarieven g2","x":"/chatbot/?lang=nl#pricing"},"g3":{"t":"💬 Probeer met je winkelgegevens","b":"<b>💬 Probeer met je winkelgegevens</b><br>AI-tolkchatbot · 9.800 KRW/maand →<br>Gratis voorbeeld en dan betalen · gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt · incl. btw","c":"Een AI-tolk voor 9.800 KRW/maand voor buitenlandse gasten toevoegen? → →","k":"💬 probeer met je winkelgegevens g3","x":"/chatbot/?lang=nl#demo"},"t1":{"t":"🔗 Stap 4 · 5-linkhub · 10.000 KRW","b":"<b>🔗 Stap 4 · 5-linkhub · 10.000 KRW</b><br>Je 5 links op één pagina<br>Vul je Instagram-, YouTube-, KakaoTalk-, winkel- en blogadressen in — je minipagina verschijnt live in het kader boven.<br><b>Gratis voorbeeld en dan betalen · gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt · incl. btw</b>","c":"Ontvang mijn 5-linkhub · 10.000 KRW →","k":"🔗 stap 4 · 5-linkhub · 10.000 krw t1","x":"/hub/?lang=nl"},"t2":{"t":"🧩 5-linkhub — functie · gebruik · in het buitenland","b":"<b>🧩 5-linkhub — functie · gebruik · in het buitenland</b><br><b>Vijf links, vijf knoppen</b> — Instagram, YouTube, KakaoTalk, winkel en blog in strakke knoppen.<br><b>Eén link voor je profiel</b> — Zet één link in je Instagramprofiel, op je kaart, bon-QR of berichtsignatuur.<br><b>Buitenlandse kanalen ook</b> — Buitenlandse gasten kennen je taal niet — één tik opent elk kanaal.","c":"Ook een kaart in 15 talen maken? → →","k":"🧩 5-linkhub — functie · gebruik · in het buitenland t2","x":"/card/?lang=nl"},"t3":{"t":"💳 Betaling & terugbetaling","b":"<b>💳 Betaling & terugbetaling</b><br>Gratis voorbeeld en dan betalen · gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt · incl. btw<br>incl. btw · 5 linkknoppen · gratis correcties binnen 7 dagen, 100% terugbetaling","c":"Ontvang mijn 5-linkhub · 10.000 KRW →","k":"💳 betaling & terugbetaling t3","x":"/hub/?lang=nl#paySec"},"h1":{"t":"✉️ Mail ons","b":"<b>✉️ Mail ons</b><br>shortsevolve.ai@gmail.com","c":"✉️ shortsevolve.ai@gmail.com","k":"✉️ mail ons h1","x":"mailto:shortsevolve.ai@gmail.com"},"h2":{"t":"❓ Veelgestelde vragen","b":"<b>❓ Veelgestelde vragen</b><br>Gratis voorbeeld en dan betalen · gratis correcties binnen 7 dagen, 100% terugbetaling als het niet bevalt · incl. btw","c":"Een AI-tolk voor 9.800 KRW/maand voor buitenlandse gasten toevoegen? → →","k":"❓ veelgestelde vragen h2","x":"/chatbot/?lang=nl"}}};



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
    /* 2026-12-27 — 4단계 단품 도미노: 노드마다 지정한 href(x)를 그대로 쓴다 */
    ['p1','p2','g1','g2','g3','t1','t2','t3','h1','h2'].forEach(function (lid) {
      if (!nodes[lid]) return;
      if (src[lid] && src[lid].x) nodes[lid].cta = { label: nodes[lid].c, href: src[lid].x };
      else nodes[lid].cta = ctaFor(lid);
    });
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
