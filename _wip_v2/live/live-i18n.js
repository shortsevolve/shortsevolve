/*! live-i18n.js — /live/ (15개국어 실시간 통번역 1:1 채팅) 15개국어 UI 사전 · 쇼츠 에볼브 · 2026-12-26
 *  · 15개 언어: ko en ja zh es fr hi de ar(RTL) pt it th id vi nl
 *  · 언어 고르기: ?lang= > 저장 선택(se_lang_manual) > 브라우저 언어 > en
 *  · 문자열은 KEYS 순서 배열 1개씩 — 항목이 하나라도 어긋나면 아래 검증에서 잡아 준다.
 */
(function () {
  'use strict';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var NATIVE = {
    ko: '한국어', en: 'English', ja: '日本語', zh: '中文', es: 'Español', fr: 'Français', hi: 'हिन्दी',
    de: 'Deutsch', ar: 'العربية', pt: 'Português', it: 'Italiano', th: 'ไทย', id: 'Bahasa Indonesia', vi: 'Tiếng Việt', nl: 'Nederlands'
  };
  var SPEECH = {
    ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN', es: 'es-ES', fr: 'fr-FR', hi: 'hi-IN',
    de: 'de-DE', ar: 'ar-SA', pt: 'pt-BR', it: 'it-IT', th: 'th-TH', id: 'id-ID', vi: 'vi-VN', nl: 'nl-NL'
  };
  var KEYS = [
    'title', 'tag', 'startTitle', 'startSub', 'pick', 'namePh', 'startBtn', 'note', 'connecting',
    'transOn', 'connected', 'ownerConnected', 'ph', 'send', 'mic', 'listening', 'micOff', 'typing',
    'transFail', 'retry', 'empty', 'rate', 'reconnecting', 'reconnected', 'err401', 'err404', 'errNet',
    'goHome', 'online', 'offline', 'guest', 'ownerWord', 'sendFail', 'translating',
    'presOk', 'lfHome', 'lfTerms', 'lfPrivacy'
  ];
  var T = {
    ko: [
      '15개국어 실시간 통번역 1:1 채팅 | 쇼츠 에볼브', '15개국어 실시간 통번역', '사장님과 1:1 통번역 채팅',
      '내 언어로 쓰면 사장님 화면에는 한국어로, 사장님 답장은 내 언어로 자동 번역됩니다.',
      '대화할 언어를 골라 주세요', '이름 (선택)', '통번역 채팅 시작', '보낸 메시지는 자동으로 번역됩니다.', '연결 중…',
      '15개국어 실시간 통번역 중', '사장님에게 연결됐어요. 편하게 메시지를 보내세요.',
      '손님과 연결됐어요. 한국어로 답장하면 손님 언어로 자동 번역됩니다.',
      '메시지를 입력하세요', '보내기', '음성 입력', '듣고 있어요… 다시 누르면 멈춰요',
      '이 브라우저는 음성 입력을 지원하지 않아요. 직접 입력해 주세요.', '입력 중…', '자동 번역에 실패했어요', '다시 번역',
      '메시지를 먼저 입력해 주세요', '너무 빨리 보냈어요. 잠시 후 다시 보내 주세요.', '다시 연결하고 있어요…', '다시 연결됐어요',
      '대화 링크가 만료됐거나 올바르지 않아요.', '대화방을 찾을 수 없어요.', '서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.',
      '새 대화 시작하기', '온라인', '오프라인', '손님', '사장님', '전송에 실패했어요. 다시 눌러 주세요.', '번역 중…',"연결됨",
      "쇼츠 에볼브 홈",
      "이용약관",
      "개인정보처리방침"
    ],
    en: [
      '15-Language Live Translation 1:1 Chat | Shorts Evolve', 'Live translation in 15 languages',
      '1:1 translated chat with the owner',
      'Write in your language and the owner sees Korean. The owner\'s reply comes back automatically in your language.',
      'Choose your language', 'Name (optional)', 'Start translated chat', 'Messages are translated automatically.', 'Connecting…',
      'Live translation in 15 languages', 'You\'re connected to the owner. Send a message anytime.',
      'Connected to your customer. Reply in Korean and it\'s translated into their language.',
      'Type a message', 'Send', 'Voice input', 'Listening… tap again to stop',
      'Voice input isn\'t supported in this browser. Please type instead.', 'typing…', 'Auto-translation failed', 'Translate again',
      'Type a message first', 'You\'re sending too fast. Please wait a moment.', 'Connection lost — reconnecting…', 'Reconnected',
      'This chat link is invalid or has expired.', 'Chat room not found.', 'Can\'t reach the server. Please try again in a moment.',
      'Start a new chat', 'Online', 'Offline', 'Customer', 'Owner', 'Couldn\'t send. Tap send again.', 'Translating…',"Connected",
      "Shorts Evolve home",
      "Terms of Service",
      "Privacy Policy"
    ],
    ja: [
      '15言語リアルタイム自動翻訳 1:1チャット | Shorts Evolve', '15言語リアルタイム翻訳', 'オーナーと1:1翻訳チャット',
      '自分の言語で入力するとオーナーの画面には韓国語で表示され、返信はあなたの言語に自動翻訳されます。',
      '話す言語を選んでください', 'お名前（任意）', '翻訳チャットを始める', '送信したメッセージは自動翻訳されます。', '接続中…',
      '15言語リアルタイム翻訳中', 'オーナーに接続しました。気軽にメッセージを送ってください。',
      'お客様と接続しました。韓国語で返信するとお客様の言語に自動翻訳されます。',
      'メッセージを入力', '送信', '音声入力', '聞き取り中…もう一度押すと停止',
      'このブラウザは音声入力に対応していません。入力してください。', '入力中…', '自動翻訳に失敗しました', '再翻訳',
      'メッセージを入力してください', '送信が速すぎます。少し待ってからお願いします。', '再接続しています…', '再接続しました',
      'チャットリンクが無効か期限切れです。', 'チャットルームが見つかりません。', 'サーバーに接続できません。少ししてからもう一度お試しください。',
      '新しいチャットを始める', 'オンライン', 'オフライン', 'お客様', 'オーナー', '送信できませんでした。もう一度押してください。', '翻訳中…',"接続済み",
      "Shorts Evolve ホーム",
      "利用規約",
      "プライバシーポリシー"
    ],
    zh: [
      '15种语言实时翻译 1:1 聊天 | Shorts Evolve', '15种语言实时翻译', '与老板 1:1 翻译聊天',
      '用您的语言书写，老板看到的是韩语；老板的回复会自动翻译成您的语言。',
      '请选择对话语言', '姓名（可选）', '开始翻译聊天', '发送的消息会自动翻译。', '连接中…',
      '15种语言实时翻译中', '已连接到老板。随时发消息吧。',
      '已连接到客户。用韩语回复会自动翻译成客户的语言。',
      '输入消息', '发送', '语音输入', '正在听…再按一次停止',
      '此浏览器不支持语音输入，请直接输入。', '正在输入…', '自动翻译失败', '重新翻译',
      '请先输入消息', '发送太快了，请稍等一下。', '正在重新连接…', '已重新连接',
      '聊天链接无效或已过期。', '找不到聊天室。', '无法连接服务器，请稍后再试。',
      '开始新对话', '在线', '离线', '客户', '老板', '发送失败，请再按一次。', '翻译中…',"已连接",
      "Shorts Evolve 首页",
      "使用条款",
      "隐私政策"
    ],
    es: [
      'Chat 1:1 con traducción en vivo en 15 idiomas | Shorts Evolve', 'Traducción en vivo en 15 idiomas',
      'Chat 1:1 traducido con el propietario',
      'Escribe en tu idioma y el propietario lo ve en coreano. Su respuesta vuelve traducida a tu idioma.',
      'Elige tu idioma', 'Nombre (opcional)', 'Empezar chat traducido', 'Los mensajes se traducen automáticamente.', 'Conectando…',
      'Traducción en vivo en 15 idiomas', 'Ya estás conectado con el propietario. Envía un mensaje cuando quieras.',
      'Conectado con tu cliente. Responde en coreano y se traduce a su idioma.',
      'Escribe un mensaje', 'Enviar', 'Entrada de voz', 'Escuchando… pulsa otra vez para detener',
      'Este navegador no admite entrada de voz. Escribe, por favor.', 'escribiendo…', 'No se pudo traducir automáticamente', 'Traducir otra vez',
      'Escribe un mensaje primero', 'Envías demasiado rápido. Espera un momento.', 'Sin conexión: reconectando…', 'Reconectado',
      'El enlace del chat no es válido o ha caducado.', 'No se encontró la sala de chat.', 'No se puede conectar al servidor. Inténtalo en un momento.',
      'Iniciar un chat nuevo', 'En línea', 'Desconectado', 'Cliente', 'Propietario', 'No se pudo enviar. Pulsa enviar otra vez.', 'Traduciendo…',"Conectado",
      "Inicio de Shorts Evolve",
      "Términos de servicio",
      "Política de privacidad"
    ],
    fr: [
      'Chat 1:1 avec traduction en direct en 15 langues | Shorts Evolve', 'Traduction en direct en 15 langues',
      'Chat 1:1 traduit avec le responsable',
      'Écrivez dans votre langue : le responsable voit le coréen. Sa réponse revient automatiquement dans votre langue.',
      'Choisissez votre langue', 'Nom (facultatif)', 'Démarrer le chat traduit', 'Les messages sont traduits automatiquement.', 'Connexion…',
      'Traduction en direct en 15 langues', 'Vous êtes connecté au responsable. Envoyez un message quand vous voulez.',
      'Connecté à votre client. Répondez en coréen : la réponse est traduite dans sa langue.',
      'Écrivez un message', 'Envoyer', 'Entrée vocale', 'Écoute… appuyez à nouveau pour arrêter',
      'Ce navigateur ne prend pas en charge la saisie vocale. Écrivez, s\'il vous plaît.', 'en train d\'écrire…',
      'Échec de la traduction automatique', 'Retraduire',
      'Écrivez d\'abord un message', 'Vous envoyez trop vite. Patientez un instant.', 'Connexion perdue — reconnexion…', 'Reconnecté',
      'Ce lien de chat est invalide ou expiré.', 'Salle de chat introuvable.', 'Impossible de joindre le serveur. Réessayez dans un instant.',
      'Démarrer un nouveau chat', 'En ligne', 'Hors ligne', 'Client', 'Responsable', 'Échec de l\'envoi. Appuyez à nouveau sur envoyer.', 'Traduction…',"Connecté",
      "Accueil Shorts Evolve",
      "Conditions d'utilisation",
      "Politique de confidentialité"
    ],
    hi: [
      '15 भाषाओं में रीयल-टाइम अनुवाद 1:1 चैट | Shorts Evolve', '15 भाषाओं में रीयल-टाइम अनुवाद',
      'मालिक से 1:1 अनुवादित चैट',
      'अपनी भाषा में लिखें, मालिक को कोरियन में दिखेगा। मालिक का जवाब अपने-आप आपकी भाषा में आएगा।',
      'अपनी भाषा चुनें', 'नाम (वैकल्पिक)', 'अनुवादित चैट शुरू करें', 'संदेश अपने-आप अनुवाद होते हैं।', 'कनेक्ट हो रहा है…',
      '15 भाषाओं में रीयल-टाइम अनुवाद चालू', 'आप मालिक से जुड़ गए हैं। कभी भी संदेश भेजें।',
      'ग्राहक से जुड़ गए हैं। कोरियन में जवाब दें, वह अपने-आप ग्राहक की भाषा में अनुवाद होगा।',
      'संदेश लिखें', 'भेजें', 'वॉइस इनपुट', 'सुन रहा है… रोकने के लिए फिर दबाएँ',
      'यह ब्राउज़र वॉइस इनपुट सपोर्ट नहीं करता। कृपया टाइप करें।', 'टाइप कर रहे हैं…', 'ऑटो अनुवाद नहीं हुआ', 'फिर से अनुवाद करें',
      'पहले संदेश लिखें', 'बहुत तेज़ भेज रहे हैं। कृपया थोड़ा रुकें।', 'कनेक्शन टूट गया — फिर से जोड़ रहे हैं…', 'फिर से जुड़ गया',
      'यह चैट लिंक अमान्य या समय-बाहर है।', 'चैट रूम नहीं मिला।', 'सर्वर से नहीं जुड़ पा रहे। थोड़ी देर बाद फिर कोशिश करें।',
      'नई चैट शुरू करें', 'ऑनलाइन', 'ऑफ़लाइन', 'ग्राहक', 'मालिक', 'भेजा नहीं गया। फिर से भेजें दबाएँ।', 'अनुवाद हो रहा है…',"कनेक्टेड",
      "Shorts Evolve होम",
      "सेवा की शर्तें",
      "गोपनीयता नीति"
    ],
    de: [
      '1:1-Chat mit Live-Übersetzung in 15 Sprachen | Shorts Evolve', 'Live-Übersetzung in 15 Sprachen',
      '1:1-Übersetzungs-Chat mit dem Inhaber',
      'Schreiben Sie in Ihrer Sprache – der Inhaber sieht Koreanisch. Die Antwort kommt automatisch in Ihrer Sprache zurück.',
      'Wählen Sie Ihre Sprache', 'Name (optional)', 'Übersetzungs-Chat starten', 'Nachrichten werden automatisch übersetzt.', 'Verbinde…',
      'Live-Übersetzung in 15 Sprachen', 'Sie sind mit dem Inhaber verbunden. Schreiben Sie jederzeit.',
      'Mit dem Kunden verbunden. Antworten Sie auf Koreanisch – es wird in die Sprache des Kunden übersetzt.',
      'Nachricht schreiben', 'Senden', 'Spracheingabe', 'Hört zu… zum Stoppen erneut tippen',
      'Dieser Browser unterstützt keine Spracheingabe. Bitte tippen Sie.', 'schreibt…', 'Automatische Übersetzung fehlgeschlagen', 'Neu übersetzen',
      'Bitte zuerst eine Nachricht schreiben', 'Sie senden zu schnell. Bitte kurz warten.', 'Verbindung weg – verbinde neu…', 'Wieder verbunden',
      'Dieser Chat-Link ist ungültig oder abgelaufen.', 'Chatraum nicht gefunden.', 'Der Server ist nicht erreichbar. Bitte gleich noch einmal versuchen.',
      'Neuen Chat starten', 'Online', 'Offline', 'Kunde', 'Inhaber', 'Senden fehlgeschlagen. Bitte erneut tippen.', 'Übersetze…',"Verbunden",
      "Shorts Evolve Startseite",
      "Nutzungsbedingungen",
      "Datenschutzrichtlinie"
    ],
    ar: [
      'دردشة 1:1 مع ترجمة فورية بـ15 لغة | Shorts Evolve', 'ترجمة فورية بـ15 لغة', 'دردشة مترجَمة 1:1 مع صاحب المتجر',
      'اكتب بلغتك وسيراه صاحب المتجر بالكورية، وستصلك ردوده مترجمة تلقائيًا إلى لغتك.',
      'اختر لغتك', 'الاسم (اختياري)', 'ابدأ الدردشة المترجَمة', 'تُترجم الرسائل تلقائيًا.', 'جارٍ الاتصال…',
      'ترجمة فورية بـ15 لغة', 'تم اتصالك بصاحب المتجر. أرسل رسالتك في أي وقت.',
      'تم اتصالك بالعميل. اكتب بالكورية وسيُترجم إلى لغته تلقائيًا.',
      'اكتب رسالة', 'إرسال', 'إدخال صوتي', 'جارٍ الاستماع… اضغط مرة أخرى للإيقاف',
      'هذا المتصفح لا يدعم الإدخال الصوتي. اكتب رسالتك.', 'يكتب…', 'تعذّرت الترجمة التلقائية', 'أعد الترجمة',
      'اكتب رسالة أولًا', 'ترسل بسرعة كبيرة. انتظر لحظة.', 'انقطع الاتصال — جارٍ إعادة الاتصال…', 'تمت إعادة الاتصال',
      'رابط الدردشة غير صالح أو منتهي الصلاحية.', 'لم يتم العثور على غرفة الدردشة.', 'تعذّر الاتصال بالخادم. حاول بعد لحظة.',
      'ابدأ دردشة جديدة', 'متصل', 'غير متصل', 'العميل', 'صاحب المتجر', 'فشل الإرسال. اضغط إرسال مرة أخرى.', 'جارٍ الترجمة…',"متصل",
      "صفحة Shorts Evolve",
      "شروط الاستخدام",
      "سياسة الخصوصية"
    ],
    pt: [
      'Chat 1:1 com tradução ao vivo em 15 idiomas | Shorts Evolve', 'Tradução ao vivo em 15 idiomas',
      'Chat 1:1 traduzido com o responsável',
      'Escreva no seu idioma e o responsável vê em coreano. A resposta volta traduzida automaticamente para o seu idioma.',
      'Escolha seu idioma', 'Nome (opcional)', 'Iniciar chat traduzido', 'As mensagens são traduzidas automaticamente.', 'Conectando…',
      'Tradução ao vivo em 15 idiomas', 'Você está conectado ao responsável. Envie uma mensagem quando quiser.',
      'Conectado ao cliente. Responda em coreano e a mensagem é traduzida para o idioma dele.',
      'Digite uma mensagem', 'Enviar', 'Entrada de voz', 'Ouvindo… toque de novo para parar',
      'Este navegador não oferece entrada de voz. Digite, por favor.', 'digitando…', 'Falha na tradução automática', 'Traduzir novamente',
      'Digite uma mensagem primeiro', 'Você está enviando rápido demais. Aguarde um momento.', 'Conexão caiu — reconectando…', 'Reconectado',
      'Este link de chat é inválido ou expirou.', 'Sala de chat não encontrada.', 'Não foi possível conectar ao servidor. Tente em um instante.',
      'Iniciar um novo chat', 'On-line', 'Off-line', 'Cliente', 'Responsável', 'Não foi possível enviar. Toque em enviar novamente.', 'Traduzindo…',"Conectado",
      "Início do Shorts Evolve",
      "Termos de serviço",
      "Política de privacidade"
    ],
    it: [
      'Chat 1:1 con traduzione live in 15 lingue | Shorts Evolve', 'Traduzione live in 15 lingue',
      'Chat 1:1 tradotta con il titolare',
      'Scrivi nella tua lingua: il titolare vede in coreano. La risposta torna automaticamente tradotta nella tua lingua.',
      'Scegli la tua lingua', 'Nome (facoltativo)', 'Inizia la chat tradotta', 'I messaggi vengono tradotti automaticamente.', 'Connessione…',
      'Traduzione live in 15 lingue', 'Sei connesso con il titolare. Invia un messaggio quando vuoi.',
      'Connesso al cliente. Rispondi in coreano: viene tradotto nella sua lingua.',
      'Scrivi un messaggio', 'Invia', 'Input vocale', 'Sto ascoltando… tocca di nuovo per fermare',
      'Questo browser non supporta l\'input vocale. Scrivi il messaggio.', 'sta scrivendo…', 'Traduzione automatica non riuscita', 'Traduci di nuovo',
      'Scrivi prima un messaggio', 'Stai inviando troppo veloce. Attendi un momento.', 'Connessione persa — riconnessione…', 'Riconnesso',
      'Questo link di chat non è valido o è scaduto.', 'Stanza di chat non trovata.', 'Impossibile raggiungere il server. Riprova tra un attimo.',
      'Inizia una nuova chat', 'Online', 'Offline', 'Cliente', 'Titolare', 'Invio non riuscito. Tocca di nuovo invia.', 'Traduzione…',"Connesso",
      "Home di Shorts Evolve",
      "Termini di servizio",
      "Informativa sulla privacy"
    ],
    th: [
      'แชท 1:1 แปลอัตโนมัติ 15 ภาษาแบบเรียลไทม์ | Shorts Evolve', 'แปลอัตโนมัติ 15 ภาษาแบบเรียลไทม์',
      'แชทแปลภาษา 1:1 กับเจ้าของร้าน',
      'พิมพ์เป็นภาษาของคุณ เจ้าของร้านจะเห็นเป็นภาษาเกาหลี และคำตอบจะถูกแปลกลับเป็นภาษาของคุณอัตโนมัติ',
      'เลือกภาษาที่จะคุย', 'ชื่อ (ไม่บังคับ)', 'เริ่มแชทแปลภาษา', 'ข้อความจะถูกแปลอัตโนมัติ', 'กำลังเชื่อมต่อ…',
      'กำลังแปลอัตโนมัติ 15 ภาษาแบบเรียลไทม์', 'เชื่อมต่อกับเจ้าของร้านแล้ว พิมพ์ข้อความได้เลย',
      'เชื่อมต่อกับลูกค้าแล้ว ตอบเป็นภาษาเกาหลี ระบบจะแปลเป็นภาษาของลูกค้าให้',
      'พิมพ์ข้อความ', 'ส่ง', 'ป้อนด้วยเสียง', 'กำลังฟัง… กดอีกครั้งเพื่อหยุด',
      'เบราว์เซอร์นี้ไม่รองรับการป้อนด้วยเสียง กรุณาพิมพ์แทน', 'กำลังพิมพ์…', 'แปลอัตโนมัติไม่สำเร็จ', 'แปลอีกครั้ง',
      'กรุณาพิมพ์ข้อความก่อน', 'ส่งเร็วเกินไป กรุณารอสักครู่', 'การเชื่อมต่อหลุด — กำลังเชื่อมต่อใหม่…', 'เชื่อมต่อใหม่แล้ว',
      'ลิงก์แชทไม่ถูกต้องหรือหมดอายุแล้ว', 'ไม่พบห้องแชท', 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้งในอีกสักครู่',
      'เริ่มแชทใหม่', 'ออนไลน์', 'ออฟไลน์', 'ลูกค้า', 'เจ้าของร้าน', 'ส่งไม่สำเร็จ กดส่งอีกครั้ง', 'กำลังแปล…',"เชื่อมต่อแล้ว",
      "หน้าแรก Shorts Evolve",
      "ข้อกำหนดการใช้งาน",
      "นโยบายความเป็นส่วนตัว"
    ],
    id: [
      'Chat 1:1 dengan terjemahan langsung 15 bahasa | Shorts Evolve', 'Terjemahan langsung 15 bahasa',
      'Chat terjemahan 1:1 dengan pemilik',
      'Tulis dalam bahasa Anda, pemilik melihatnya dalam bahasa Korea. Balasannya otomatis diterjemahkan ke bahasa Anda.',
      'Pilih bahasa Anda', 'Nama (opsional)', 'Mulai chat terjemahan', 'Pesan diterjemahkan secara otomatis.', 'Menghubungkan…',
      'Terjemahan langsung 15 bahasa', 'Anda terhubung dengan pemilik. Kirim pesan kapan saja.',
      'Terhubung dengan pelanggan. Balas dalam bahasa Korea dan otomatis diterjemahkan ke bahasanya.',
      'Tulis pesan', 'Kirim', 'Input suara', 'Mendengarkan… ketuk lagi untuk berhenti',
      'Browser ini tidak mendukung input suara. Silakan ketik.', 'sedang mengetik…', 'Terjemahan otomatis gagal', 'Terjemahkan lagi',
      'Tulis pesan terlebih dahulu', 'Anda mengirim terlalu cepat. Tunggu sebentar.', 'Koneksi terputus — menyambung ulang…', 'Tersambung kembali',
      'Tautan chat tidak valid atau sudah kedaluwarsa.', 'Ruang chat tidak ditemukan.', 'Tidak dapat terhubung ke server. Coba lagi sebentar lagi.',
      'Mulai chat baru', 'Online', 'Offline', 'Pelanggan', 'Pemilik', 'Gagal mengirim. Ketuk kirim lagi.', 'Menerjemahkan…',"Terhubung",
      "Beranda Shorts Evolve",
      "Ketentuan layanan",
      "Kebijakan privasi"
    ],
    vi: [
      'Chat 1:1 dịch tự động 15 ngôn ngữ theo thời gian thực | Shorts Evolve', 'Dịch tự động 15 ngôn ngữ theo thời gian thực',
      'Chat dịch 1:1 với chủ cửa hàng',
      'Hãy viết bằng ngôn ngữ của bạn, chủ cửa hàng sẽ thấy bằng tiếng Hàn. Phản hồi sẽ được dịch tự động về ngôn ngữ của bạn.',
      'Chọn ngôn ngữ của bạn', 'Tên (không bắt buộc)', 'Bắt đầu chat dịch', 'Tin nhắn được dịch tự động.', 'Đang kết nối…',
      'Đang dịch tự động 15 ngôn ngữ theo thời gian thực', 'Bạn đã kết nối với chủ cửa hàng. Hãy gửi tin nhắn bất cứ lúc nào.',
      'Đã kết nối với khách hàng. Hãy trả lời bằng tiếng Hàn, tin nhắn sẽ được dịch sang ngôn ngữ của khách.',
      'Nhập tin nhắn', 'Gửi', 'Nhập bằng giọng nói', 'Đang nghe… nhấn lại để dừng',
      'Trình duyệt này không hỗ trợ nhập giọng nói. Vui lòng gõ phím.', 'đang nhập…', 'Dịch tự động thất bại', 'Dịch lại',
      'Hãy nhập tin nhắn trước', 'Bạn gửi quá nhanh. Vui lòng đợi một chút.', 'Mất kết nối — đang kết nối lại…', 'Đã kết nối lại',
      'Liên kết chat không hợp lệ hoặc đã hết hạn.', 'Không tìm thấy phòng chat.', 'Không thể kết nối máy chủ. Vui lòng thử lại sau giây lát.',
      'Bắt đầu cuộc trò chuyện mới', 'Trực tuyến', 'Ngoại tuyến', 'Khách hàng', 'Chủ cửa hàng', 'Gửi thất bại. Hãy nhấn gửi lại.', 'Đang dịch…',"Đã kết nối",
      "Trang chủ Shorts Evolve",
      "Điều khoản sử dụng",
      "Chính sách bảo mật"
    ],
    nl: [
      '1:1-chat met live vertaling in 15 talen | Shorts Evolve', 'Live vertaling in 15 talen',
      'Vertaalde 1:1-chat met de eigenaar',
      'Typ in jouw taal en de eigenaar ziet het in het Koreaans. Het antwoord komt automatisch in jouw taal terug.',
      'Kies je taal', 'Naam (optioneel)', 'Vertaalde chat starten', 'Berichten worden automatisch vertaald.', 'Verbinden…',
      'Live vertaling in 15 talen', 'Je bent verbonden met de eigenaar. Stuur gerust een bericht.',
      'Verbonden met je klant. Antwoord in het Koreaans en het wordt vertaald naar de taal van de klant.',
      'Typ een bericht', 'Verzenden', 'Spraakinvoer', 'Luistert… tik opnieuw om te stoppen',
      'Deze browser ondersteunt geen spraakinvoer. Typ het bericht.', 'typt…', 'Automatische vertaling mislukt', 'Opnieuw vertalen',
      'Typ eerst een bericht', 'Je stuurt te snel. Even geduld.', 'Verbinding verbroken — opnieuw verbinden…', 'Opnieuw verbonden',
      'Deze chatlink is ongeldig of verlopen.', 'Chatruimte niet gevonden.', 'Kan de server niet bereiken. Probeer het zo opnieuw.',
      'Nieuwe chat starten', 'Online', 'Offline', 'Klant', 'Eigenaar', 'Verzenden mislukt. Tik opnieuw op verzenden.', 'Vertalen…',"Verbonden",
      "Shorts Evolve startpagina",
      "Gebruiksvoorwaarden",
      "Privacybeleid"
    ]
  };

  var STR = {};
  for (var i = 0; i < LANGS.length; i++) {
    var l = LANGS[i];
    var arr = T[l] || T.en;
    var o = {};
    for (var k = 0; k < KEYS.length; k++) o[KEYS[k]] = arr[k] != null ? arr[k] : T.en[k];
    STR[l] = o;
  }
  /* 4색 테마 스위치 라벨 (#118575 · #118588): 연한 그린 · 딥 그린 · 크림 골드 · 연한 핑크 */
  var TH = {
    ko: ['연한 그린', '딥 그린', '크림 골드', '연한 핑크', '채팅창 색 테마'],
    en: ['Light green', 'Deep green', 'Cream gold', 'Soft pink', 'Chat color theme'],
    ja: ['ライトグリーン', 'ディープグリーン', 'クリームゴールド', 'ソフトピンク', 'チャットの配色テーマ'],
    zh: ['浅绿色', '深绿色', '奶油金色', '柔和粉色', '聊天配色主题'],
    es: ['Verde claro', 'Verde profundo', 'Crema dorado', 'Rosa suave', 'Tema de color del chat'],
    fr: ['Vert clair', 'Vert profond', 'Crème doré', 'Rose poudré', 'Thème de couleur du chat'],
    hi: ['हल्का हरा', 'गहरा हरा', 'क्रीम गोल्ड', 'सॉफ्ट पिंक', 'चैट रंग थीम'],
    de: ['Hellgrün', 'Dunkelgrün', 'Cremegold', 'Zartrosa', 'Chat-Farbthema'],
    ar: ['أخضر فاتح', 'أخضر داكن', 'كريمي ذهبي', 'وردي ناعم', 'سمة ألوان الدردشة'],
    pt: ['Verde claro', 'Verde escuro', 'Creme dourado', 'Rosa suave', 'Tema de cor do chat'],
    it: ['Verde chiaro', 'Verde scuro', 'Crema oro', 'Rosa pastello', 'Tema colori della chat'],
    th: ['เขียวอ่อน', 'เขียวเข้ม', 'ครีมโกลด์', 'ชมพูอ่อน', 'ธีมสีแชท'],
    id: ['Hijau muda', 'Hijau tua', 'Krem emas', 'Merah muda lembut', 'Tema warna chat'],
    vi: ['Xanh nhạt', 'Xanh đậm', 'Kem vàng', 'Hồng nhạt', 'Chủ đề màu trò chuyện'],
    nl: ['Lichtgroen', 'Diepgroen', 'Crèmegoud', 'Zachtroze', 'Chat-kleurenthema']
  };
  for (var ti = 0; ti < LANGS.length; ti++) {
    var tl = LANGS[ti], tv = TH[tl] || TH.en;
    STR[tl]['th.light'] = tv[0]; STR[tl]['th.deep'] = tv[1]; STR[tl]['th.cream'] = tv[2]; STR[tl]['th.pink'] = tv[3]; STR[tl]['th.aria'] = tv[4];
  }
  window.SE_LIVE_I18N = { LANGS: LANGS, NATIVE: NATIVE, SPEECH: SPEECH, KEYS: KEYS, STR: STR };
})();

/*! 하이브리드 추가 사전 (2026-12-27) — AI 자동 응대 ↔ 사장님 개입 · 무전기(듣기/자동 읽기/말하기) · QR · 언어 선택
 *  「🤖 AI 상담원 ↔ 👤 사장님」 합체 채팅방(_wip_v2/live/) 전용. 기존 STR 위에 EXTRA 로 덧씌운다. */
(function () {
  'use strict';
  var E = {
    ko: {
      aiMode: '🤖 AI 상담원이 답하고 있어요', ownerMode: '👤 담당자가 직접 답하고 있어요',
      aiTyping: 'AI가 답하는 중…', aiFail: 'AI 응대를 불러오지 못했어요. 직접 답장해 주세요.',
      aiLimit: '이번 달 AI 응대 한도를 다 썼어요. 직접 답장해 주세요.',
      handoffNote: '🤖 AI가 답을 찾지 못했어요 — 직접 답장해 주세요.',
      modeToOwner: '👤 사장님이 직접 답장을 시작했어요.', modeToAi: '🤖 AI 자동 응대가 다시 시작됐어요.',
      listen: '🔊 듣기', autoReadOn: '🔊 자동 읽기 ON', autoReadOff: '🔇 자동 읽기 OFF',
      qrBtn: '📱 QR', qrTitle: '손님용 채팅 링크 QR', qrEntry: 'QR을 찍으면 이 대화방이 바로 열립니다.',
      copyLink: '링크 복사', copied: '복사됐어요', close: '닫기',
      langBtn: '🌐 언어', langTitle: '대화 언어 선택', newChat: '새 대화 시작',
      starting: '시작 중…', tryAgain: '다시 시도',
      swAi: '🤖 AI 자동 응대 중', swOwner: '👤 내가 직접 답장하기',
      swAiHint: '누르면 사장님이 직접 답장합니다', swOwnerHint: '누르면 AI가 다시 자동 응대합니다',
      ownerPh: '한국어로 답장하세요 — 손님 언어로 자동 번역됩니다',
      ownerTab: '👤 사장님 화면', guestTab: '👤 손님 화면', aiBadge: 'AI'
    },
    en: {
      aiMode: '🤖 AI assistant is answering', ownerMode: '👤 The owner is replying',
      aiTyping: 'AI is typing…', aiFail: 'The AI reply failed. Please reply directly.',
      aiLimit: 'Monthly AI replies are used up. Please reply directly.',
      handoffNote: '🤖 The AI couldn\'t answer — please reply directly.',
      modeToOwner: '👤 The owner has taken over the chat.', modeToAi: '🤖 The AI assistant has resumed.',
      listen: '🔊 Listen', autoReadOn: '🔊 Auto-read ON', autoReadOff: '🔇 Auto-read OFF',
      qrBtn: '📱 QR', qrTitle: 'QR for the customer chat link', qrEntry: 'Scan the QR to open this chat right away.',
      copyLink: 'Copy link', copied: 'Copied', close: 'Close',
      langBtn: '🌐 Language', langTitle: 'Choose chat language', newChat: 'Start a new chat',
      starting: 'Starting…', tryAgain: 'Try again',
      ownerTab: '👤 Owner view', guestTab: '👤 Guest view', aiBadge: 'AI'
    },
    ja: {
      aiMode: '🤖 AIスタッフが応答中', ownerMode: '👤 担当者が直接返信中',
      aiTyping: 'AIが入力中…', modeToOwner: '👤 オーナーが直接返信を始めました。', modeToAi: '🤖 AIの自動応答が再開しました。',
      listen: '🔊 聞く', autoReadOn: '🔊 自動読み上げ ON', autoReadOff: '🔇 自動読み上げ OFF',
      qrBtn: '📱 QR', qrTitle: 'お客様用チャットリンクのQR', qrEntry: 'QRを読み取ると、このチャットがすぐに開きます。',
      copyLink: 'リンクをコピー', copied: 'コピーしました', close: '閉じる',
      langBtn: '🌐 言語', langTitle: 'チャットの言語を選択', newChat: '新しいチャットを始める',
      starting: '開始中…', tryAgain: 'もう一度試す'
    },
    zh: {
      aiMode: '🤖 AI 客服正在回复', ownerMode: '👤 老板正在直接回复',
      aiTyping: 'AI 正在输入…', modeToOwner: '👤 老板已开始直接回复。', modeToAi: '🤖 AI 自动回复已恢复。',
      listen: '🔊 收听', autoReadOn: '🔊 自动朗读 ON', autoReadOff: '🔇 自动朗读 OFF',
      qrBtn: '📱 QR', qrTitle: '客户聊天链接二维码', qrEntry: '扫码即可直接打开此聊天。',
      copyLink: '复制链接', copied: '已复制', close: '关闭',
      langBtn: '🌐 语言', langTitle: '选择聊天语言', newChat: '开始新对话',
      starting: '正在开始…', tryAgain: '重试'
    },
    es: {
      aiMode: '🤖 El asistente de IA está respondiendo', ownerMode: '👤 El propietario está respondiendo',
      aiTyping: 'La IA está escribiendo…', modeToOwner: '👤 El propietario ha tomado el chat.', modeToAi: '🤖 El asistente de IA ha retomado la conversación.',
      listen: '🔊 Escuchar', autoReadOn: '🔊 Lectura automática ON', autoReadOff: '🔇 Lectura automática OFF',
      qrBtn: '📱 QR', qrTitle: 'QR del enlace de chat para el cliente', qrEntry: 'Escanea el QR para abrir este chat al instante.',
      copyLink: 'Copiar enlace', copied: 'Copiado', close: 'Cerrar',
      langBtn: '🌐 Idioma', langTitle: 'Elige el idioma del chat', newChat: 'Iniciar un chat nuevo',
      starting: 'Iniciando…', tryAgain: 'Reintentar'
    },
    fr: {
      aiMode: '🤖 L\'assistant IA répond', ownerMode: '👤 Le responsable répond',
      aiTyping: 'L\'IA écrit…', modeToOwner: '👤 Le responsable a pris le relais.', modeToAi: '🤖 L\'assistant IA a repris la conversation.',
      listen: '🔊 Écouter', autoReadOn: '🔊 Lecture auto ON', autoReadOff: '🔇 Lecture auto OFF',
      qrBtn: '📱 QR', qrTitle: 'QR du lien de chat client', qrEntry: 'Scannez le QR pour ouvrir ce chat immédiatement.',
      copyLink: 'Copier le lien', copied: 'Copié', close: 'Fermer',
      langBtn: '🌐 Langue', langTitle: 'Choisissez la langue du chat', newChat: 'Démarrer un nouveau chat',
      starting: 'Démarrage…', tryAgain: 'Réessayer'
    },
    hi: {
      aiMode: '🤖 AI सहायक जवाब दे रहा है', ownerMode: '👤 मालिक स्वयं जवाब दे रहे हैं',
      aiTyping: 'AI लिख रहा है…', modeToOwner: '👤 मालिक ने सीधे जवाब देना शुरू किया।', modeToAi: '🤖 AI सहायक ने फिर से जवाब देना शुरू किया।',
      listen: '🔊 सुनें', autoReadOn: '🔊 ऑटो-रीड ON', autoReadOff: '🔇 ऑटो-रीड OFF',
      qrBtn: '📱 QR', qrTitle: 'ग्राहक चैट लिंक का QR', qrEntry: 'इस चैट को सीधे खोलने के लिए QR स्कैन करें।',
      copyLink: 'लिंक कॉपी करें', copied: 'कॉपी हो गया', close: 'बंद करें',
      langBtn: '🌐 भाषा', langTitle: 'चैट की भाषा चुनें', newChat: 'नई चैट शुरू करें',
      starting: 'शुरू हो रहा है…', tryAgain: 'फिर कोशिश करें'
    },
    de: {
      aiMode: '🤖 KI-Assistent antwortet', ownerMode: '👤 Der Inhaber antwortet persönlich',
      aiTyping: 'KI schreibt…', modeToOwner: '👤 Der Inhaber hat den Chat übernommen.', modeToAi: '🤖 Der KI-Assistent antwortet wieder.',
      listen: '🔊 Anhören', autoReadOn: '🔊 Vorlesen AN', autoReadOff: '🔇 Vorlesen AUS',
      qrBtn: '📱 QR', qrTitle: 'QR für den Kunden-Chatlink', qrEntry: 'QR scannen und diesen Chat sofort öffnen.',
      copyLink: 'Link kopieren', copied: 'Kopiert', close: 'Schließen',
      langBtn: '🌐 Sprache', langTitle: 'Chatsprache wählen', newChat: 'Neuen Chat starten',
      starting: 'Startet…', tryAgain: 'Erneut versuchen'
    },
    ar: {
      aiMode: '🤖 مساعد الذكاء الاصطناعي يرد', ownerMode: '👤 صاحب المتجر يرد بنفسه',
      aiTyping: 'الذكاء الاصطناعي يكتب…', modeToOwner: '👤 بدأ صاحب المتجر بالرد مباشرة.', modeToAi: '🤖 استأنف مساعد الذكاء الاصطناعي الرد.',
      listen: '🔊 استمع', autoReadOn: '🔊 قراءة تلقائية ON', autoReadOff: '🔇 قراءة تلقائية OFF',
      qrBtn: '📱 QR', qrTitle: 'رمز QR لرابط دردشة العميل', qrEntry: 'امسح رمز QR لفتح هذه الدردشة فوراً.',
      copyLink: 'نسخ الرابط', copied: 'تم النسخ', close: 'إغلاق',
      langBtn: '🌐 اللغة', langTitle: 'اختر لغة الدردشة', newChat: 'بدء دردشة جديدة',
      starting: 'جارٍ البدء…', tryAgain: 'حاول مرة أخرى'
    },
    pt: {
      aiMode: '🤖 O assistente de IA está respondendo', ownerMode: '👤 O proprietário está respondendo',
      aiTyping: 'A IA está digitando…', modeToOwner: '👤 O proprietário assumiu a conversa.', modeToAi: '🤖 O assistente de IA voltou a responder.',
      listen: '🔊 Ouvir', autoReadOn: '🔊 Leitura automática ON', autoReadOff: '🔇 Leitura automática OFF',
      qrBtn: '📱 QR', qrTitle: 'QR do link de chat do cliente', qrEntry: 'Escaneie o QR para abrir este chat na hora.',
      copyLink: 'Copiar link', copied: 'Copiado', close: 'Fechar',
      langBtn: '🌐 Idioma', langTitle: 'Escolha o idioma do chat', newChat: 'Iniciar uma nova conversa',
      starting: 'Iniciando…', tryAgain: 'Tentar novamente'
    },
    it: {
      aiMode: '🤖 L\'assistente IA sta rispondendo', ownerMode: '👤 Il titolare sta rispondendo',
      aiTyping: 'L\'IA sta scrivendo…', modeToOwner: '👤 Il titolare ha preso in mano la chat.', modeToAi: '🤖 L\'assistente IA ha ripreso a rispondere.',
      listen: '🔊 Ascolta', autoReadOn: '🔊 Lettura automatica ON', autoReadOff: '🔇 Lettura automatica OFF',
      qrBtn: '📱 QR', qrTitle: 'QR del link chat per il cliente', qrEntry: 'Scansiona il QR per aprire subito questa chat.',
      copyLink: 'Copia link', copied: 'Copiato', close: 'Chiudi',
      langBtn: '🌐 Lingua', langTitle: 'Scegli la lingua della chat', newChat: 'Inizia una nuova chat',
      starting: 'Avvio…', tryAgain: 'Riprova'
    },
    th: {
      aiMode: '🤖 ผู้ช่วย AI กำลังตอบ', ownerMode: '👤 เจ้าของร้านกำลังตอบเอง',
      aiTyping: 'AI กำลังพิมพ์…', modeToOwner: '👤 เจ้าของร้านเริ่มตอบเองแล้ว', modeToAi: '🤖 ผู้ช่วย AI กลับมาตอบแล้ว',
      listen: '🔊 ฟัง', autoReadOn: '🔊 อ่านอัตโนมัติ ON', autoReadOff: '🔇 อ่านอัตโนมัติ OFF',
      qrBtn: '📱 QR', qrTitle: 'QR ลิงก์แชทสำหรับลูกค้า', qrEntry: 'สแกน QR เพื่อเปิดแชทนี้ได้ทันที',
      copyLink: 'คัดลอกลิงก์', copied: 'คัดลอกแล้ว', close: 'ปิด',
      langBtn: '🌐 ภาษา', langTitle: 'เลือกภาษาที่จะคุย', newChat: 'เริ่มแชทใหม่',
      starting: 'กำลังเริ่ม…', tryAgain: 'ลองอีกครั้ง'
    },
    id: {
      aiMode: '🤖 Asisten AI sedang menjawab', ownerMode: '👤 Pemilik sedang membalas langsung',
      aiTyping: 'AI sedang mengetik…', modeToOwner: '👤 Pemilik mulai membalas langsung.', modeToAi: '🤖 Asisten AI kembali menjawab.',
      listen: '🔊 Dengarkan', autoReadOn: '🔊 Baca otomatis ON', autoReadOff: '🔇 Baca otomatis OFF',
      qrBtn: '📱 QR', qrTitle: 'QR tautan chat pelanggan', qrEntry: 'Pindai QR untuk langsung membuka chat ini.',
      copyLink: 'Salin tautan', copied: 'Tersalin', close: 'Tutup',
      langBtn: '🌐 Bahasa', langTitle: 'Pilih bahasa chat', newChat: 'Mulai chat baru',
      starting: 'Memulai…', tryAgain: 'Coba lagi'
    },
    vi: {
      aiMode: '🤖 Trợ lý AI đang trả lời', ownerMode: '👤 Chủ cửa hàng đang trả lời trực tiếp',
      aiTyping: 'AI đang nhập…', modeToOwner: '👤 Chủ cửa hàng đã bắt đầu trả lời trực tiếp.', modeToAi: '🤖 Trợ lý AI đã tiếp tục trả lời.',
      listen: '🔊 Nghe', autoReadOn: '🔊 Tự động đọc ON', autoReadOff: '🔇 Tự động đọc OFF',
      qrBtn: '📱 QR', qrTitle: 'Mã QR link chat cho khách', qrEntry: 'Quét mã QR để mở ngay cuộc trò chuyện này.',
      copyLink: 'Sao chép liên kết', copied: 'Đã sao chép', close: 'Đóng',
      langBtn: '🌐 Ngôn ngữ', langTitle: 'Chọn ngôn ngữ trò chuyện', newChat: 'Bắt đầu cuộc trò chuyện mới',
      starting: 'Đang bắt đầu…', tryAgain: 'Thử lại'
    },
    nl: {
      aiMode: '🤖 AI-assistent antwoordt', ownerMode: '👤 De eigenaar antwoordt zelf',
      aiTyping: 'AI typt…', modeToOwner: '👤 De eigenaar neemt het gesprek over.', modeToAi: '🤖 De AI-assistent is weer actief.',
      listen: '🔊 Luisteren', autoReadOn: '🔊 Automatisch voorlezen AAN', autoReadOff: '🔇 Automatisch voorlezen UIT',
      qrBtn: '📱 QR', qrTitle: 'QR voor de klantchatlink', qrEntry: 'Scan de QR om deze chat direct te openen.',
      copyLink: 'Link kopiëren', copied: 'Gekopieerd', close: 'Sluiten',
      langBtn: '🌐 Taal', langTitle: 'Kies de chatttaal', newChat: 'Nieuwe chat starten',
      starting: 'Starten…', tryAgain: 'Opnieuw proberen'
    }
  };
  if (window.SE_LIVE_I18N) window.SE_LIVE_I18N.EXTRA = E;
})();
