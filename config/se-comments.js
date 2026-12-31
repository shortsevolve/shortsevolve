/*! se-comments.js — 💬 페이지별 자발적 사용 소감 · 응원 댓글 벽 공용 위젯 (2026-12-29 · 장 회장님 지시 #131060)
 *  · 검색 개방 5개 핵심 방: /crystal/ · /talk/ · /logo/ · / · /deals/seller/  (data-se-comments="crystal|talk|logo|home|seller")
 *  · Worker: GET /page/comments?page=<key>&limit=50 · POST /page/comments { page, name, message, role?, lang? }
 *  · 15개국어 i18n — <html lang="…"> 이 바뀌면 자동으로 다시 그린다 (MutationObserver · SEComments.setLang 도 제공)
 *  · 톤: 대가성·강요 0건 — 순수 「솔직한 한마디 · 사용 소감 남기기」. 입력값은 textContent 로만 그려 XSS 0.
 *  · 4색 구슬 테마(--se-*·--ink·--line·--panel 등 페이지 변수)를 따라가고, 390px 가로 넘침 0 · 터치 44px+.
 *  · 댓글이 쌓이면 schema.org Comment JSON-LD(script#seCmtLd-<page>)를 갱신해 AI 검색이 읽을 수 있게 한다.
 *  · 사용법: 페이지에 <section data-se-comments="crystal"></section> + <script defer src="/config/se-comments.js?v=20261229b"></script>
 */
(function () {
  'use strict';
  if (window.SEComments) return;
  var API = 'https://se-chatbot-ai.shortsevolve-ai.workers.dev';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var PAGES = ['crystal', 'talk', 'logo', 'home', 'seller'];
  var MIN_NAME = 2, MAX_NAME = 24, MIN_MSG = 4, MAX_MSG = 300, MAX_ROLE = 24, GET_LIMIT = 50;

  var STR = {
    ko: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 솔직한 한마디 — 사용 소감',
      sub: '써 보시고 좋았던 점, 아쉬웠던 점, 응원 한마디를 자유롭게 남겨 주세요. 남겨 주신 소감은 이 페이지에 바로 보입니다.',
      nameLb: '이름 (필수)', namePh: '이름 / 닉네임 (2~24자)',
      roleLb: '역할 · 업종 (선택)', rolePh: '예) 카페 사장님',
      msgLb: '사용 소감 (필수)', msgPh: '사용 소감을 4자 이상 남겨 주세요 (최대 300자)',
      btn: '소감 남기기', sending: '남기는 중…', ok: '등록됐어요. 솔직한 한마디 감사합니다.',
      count: '{n}개의 소감',
      empty: '아직 남겨진 소감이 없어요. 첫 번째 한마디를 남겨 주세요.',
      loading: '소감을 불러오는 중…',
      note: '이름과 소감은 이 페이지에 공개돼요. 전화번호·이메일 같은 개인정보는 적지 마세요.',
      anon: '방문자', justNow: '방금',
      errNameShort: '이름은 2자 이상 입력해 주세요.', errNameLong: '이름은 24자까지 입력할 수 있어요.',
      errMsgShort: '소감은 4자 이상 입력해 주세요.', errMsgLong: '소감은 300자까지 입력할 수 있어요.',
      errBad: '서로를 존중하는 말로 다시 남겨 주세요.', errSpam: '링크나 반복 글자는 조금만 써 주세요.',
      errBusy: '잠시 후 다시 남겨 주세요.', errNet: '연결이 잠시 불안정해요. 다시 한 번 눌러 주세요.',
      errPage: '이 페이지에는 소감을 남길 수 없어요.'
    },
    en: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 Honest one-liners — What users say',
      sub: 'Share what you liked, what could be better, or a word of cheer. Your note appears right on this page.',
      nameLb: 'Name (required)', namePh: 'Name / nickname (2–24 characters)',
      roleLb: 'Role · Business (optional)', rolePh: 'e.g. Café owner',
      msgLb: 'Your note (required)', msgPh: 'Write at least 4 characters (up to 300)',
      btn: 'Post my note', sending: 'Posting…', ok: 'Posted. Thank you for your honest words.',
      count: '{n} notes',
      empty: 'No notes yet. Be the first to leave one.',
      loading: 'Loading notes…',
      note: 'Your name and note are public on this page. Please do not include personal details such as phone numbers or emails.',
      anon: 'Visitor', justNow: 'just now',
      errNameShort: 'Please enter a name of at least 2 characters.', errNameLong: 'Name can be up to 24 characters.',
      errMsgShort: 'Please write at least 4 characters.', errMsgLong: 'A note can be up to 300 characters.',
      errBad: 'Please keep it respectful and try again.', errSpam: 'Please use fewer links or repeated characters.',
      errBusy: 'Please try again in a moment.', errNet: 'The connection was unstable. Please tap once more.',
      errPage: 'Notes cannot be posted on this page.'
    },
    ja: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 率直なひとこと — 使ってみた感想',
      sub: '使ってみて良かった点、気になった点、応援のひとことを自由にお聞かせください。いただいた感想はこのページにすぐ表示されます。',
      nameLb: 'お名前（必須）', namePh: 'お名前 / ニックネーム（2〜24文字）',
      roleLb: '役割・業種（任意）', rolePh: '例）カフェオーナー',
      msgLb: '使ってみた感想（必須）', msgPh: '4文字以上でご入力ください（最大300文字）',
      btn: '感想を送る', sending: '送信中…', ok: '投稿しました。率直なひとこと、ありがとうございます。',
      count: '{n}件の感想',
      empty: 'まだ感想はありません。最初のひとことをお待ちしています。',
      loading: '感想を読み込み中…',
      note: 'お名前と感想はこのページに公開されます。電話番号やメールアドレスなどの個人情報は書かないでください。',
      anon: '訪問者', justNow: 'たった今',
      errNameShort: 'お名前は2文字以上で入力してください。', errNameLong: 'お名前は24文字までです。',
      errMsgShort: '感想は4文字以上で入力してください。', errMsgLong: '感想は300文字までです。',
      errBad: '相手を尊重する言葉で、もう一度お願いします。', errSpam: 'リンクや同じ文字の繰り返しは控えめにしてください。',
      errBusy: '少ししてからもう一度お試しください。', errNet: '接続が一時的に不安定です。もう一度押してください。',
      errPage: 'このページには感想を投稿できません。'
    },
    zh: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 说实话的一句话 — 使用感想',
      sub: '使用后有哪些满意之处、还有哪些不足，或者想留一句鼓励，都欢迎写下来。您的感想会立刻显示在本页面。',
      nameLb: '姓名（必填）', namePh: '姓名 / 昵称（2~24个字符）',
      roleLb: '身份 · 行业（选填）', rolePh: '例如：咖啡店老板',
      msgLb: '使用感想（必填）', msgPh: '请写至少4个字符（最多300字）',
      btn: '发表感想', sending: '发送中…', ok: '已发布。感谢您的真心话。',
      count: '{n}条感想',
      empty: '还没有感想。欢迎留下第一条。',
      loading: '正在加载感想…',
      note: '姓名与感想会公开显示在本页面。请勿填写电话号码、邮箱等个人信息。',
      anon: '访客', justNow: '刚刚',
      errNameShort: '姓名至少需要2个字符。', errNameLong: '姓名最多24个字符。',
      errMsgShort: '请至少写4个字符。', errMsgLong: '感想最多300个字符。',
      errBad: '请用尊重他人的话语重新填写。', errSpam: '请少写链接或重复字符。',
      errBusy: '请稍后再试。', errNet: '连接暂时不稳定，请再按一次。',
      errPage: '此页面不能发表感想。'
    },
    es: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 Una línea sincera — Lo que dicen quienes lo usaron',
      sub: 'Cuéntanos qué te gustó, qué se podría mejorar o deja unas palabras de ánimo. Tu opinión aparece al instante en esta página.',
      nameLb: 'Nombre (obligatorio)', namePh: 'Nombre / apodo (2–24 caracteres)',
      roleLb: 'Rol · Sector (opcional)', rolePh: 'Ej.: dueño de una cafetería',
      msgLb: 'Tu opinión (obligatorio)', msgPh: 'Escribe al menos 4 caracteres (máx. 300)',
      btn: 'Publicar mi opinión', sending: 'Publicando…', ok: 'Publicado. Gracias por tu sinceridad.',
      count: '{n} opiniones',
      empty: 'Aún no hay opiniones. ¡Sé el primero en dejar la tuya!',
      loading: 'Cargando opiniones…',
      note: 'Tu nombre y opinión son públicos en esta página. No escribas datos personales como teléfono o correo.',
      anon: 'Visitante', justNow: 'ahora mismo',
      errNameShort: 'Escribe un nombre de al menos 2 caracteres.', errNameLong: 'El nombre puede tener hasta 24 caracteres.',
      errMsgShort: 'Escribe al menos 4 caracteres.', errMsgLong: 'La opinión puede tener hasta 300 caracteres.',
      errBad: 'Escribe con respeto e inténtalo de nuevo.', errSpam: 'Usa menos enlaces o caracteres repetidos.',
      errBusy: 'Inténtalo de nuevo en un momento.', errNet: 'La conexión fue inestable. Pulsa una vez más.',
      errPage: 'No se pueden publicar opiniones en esta página.'
    },
    fr: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 Une ligne sincère — Avis des utilisateurs',
      sub: "Dites-nous ce qui vous a plu, ce qui pourrait être amélioré, ou laissez un mot d'encouragement. Votre avis s'affiche aussitôt sur cette page.",
      nameLb: 'Nom (obligatoire)', namePh: 'Nom / pseudo (2 à 24 caractères)',
      roleLb: 'Rôle · Secteur (facultatif)', rolePh: 'Ex. : patron de café',
      msgLb: 'Votre avis (obligatoire)', msgPh: 'Écrivez au moins 4 caractères (300 max.)',
      btn: 'Publier mon avis', sending: 'Envoi…', ok: 'Publié. Merci pour votre franchise.',
      count: '{n} avis',
      empty: "Aucun avis pour l'instant. Soyez le premier à en laisser un.",
      loading: 'Chargement des avis…',
      note: "Votre nom et votre avis sont publics sur cette page. N'indiquez pas de données personnelles comme un téléphone ou un e-mail.",
      anon: 'Visiteur', justNow: "à l'instant",
      errNameShort: "Veuillez saisir un nom d'au moins 2 caractères.", errNameLong: "Le nom peut comporter jusqu'à 24 caractères.",
      errMsgShort: 'Veuillez écrire au moins 4 caractères.', errMsgLong: "L'avis peut comporter jusqu'à 300 caractères.",
      errBad: 'Merci de rester respectueux et de réessayer.', errSpam: 'Limitez les liens et les caractères répétés.',
      errBusy: 'Veuillez réessayer dans un instant.', errNet: 'La connexion a été instable. Appuyez encore une fois.',
      errPage: "Il n'est pas possible de publier un avis sur cette page."
    },
    hi: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 एक ईमानदार बात — उपयोगकर्ताओं के अनुभव',
      sub: 'आपको क्या अच्छा लगा, क्या बेहतर हो सकता है, या प्रोत्साहन का एक शब्द — खुलकर लिखें। आपकी राय तुरंत इस पेज पर दिखाई देगी।',
      nameLb: 'नाम (आवश्यक)', namePh: 'नाम / उपनाम (2–24 अक्षर)',
      roleLb: 'भूमिका · व्यवसाय (वैकल्पिक)', rolePh: 'उदा. कैफ़े के मालिक',
      msgLb: 'आपकी राय (आवश्यक)', msgPh: 'कम से कम 4 अक्षर लिखें (अधिकतम 300)',
      btn: 'राय भेजें', sending: 'भेजा जा रहा है…', ok: 'दर्ज हो गया। ईमानदार शब्दों के लिए धन्यवाद।',
      count: '{n} राय',
      empty: 'अभी कोई राय नहीं। पहली राय आप ही लिखें।',
      loading: 'राय लोड हो रही हैं…',
      note: 'आपका नाम और राय इस पेज पर सार्वजनिक होंगे। फ़ोन नंबर, ईमेल जैसी निजी जानकारी न लिखें।',
      anon: 'आगंतुक', justNow: 'अभी',
      errNameShort: 'नाम कम से कम 2 अक्षर का लिखें।', errNameLong: 'नाम अधिकतम 24 अक्षरों का हो सकता है।',
      errMsgShort: 'कम से कम 4 अक्षर लिखें।', errMsgLong: 'राय अधिकतम 300 अक्षरों की हो सकती है।',
      errBad: 'कृपया सम्मानजनक शब्दों में फिर से लिखें।', errSpam: 'लिंक या दोहराए गए अक्षर कम रखें।',
      errBusy: 'थोड़ी देर बाद फिर कोशिश करें।', errNet: 'कनेक्शन थोड़ा कमज़ोर रहा। एक बार फिर दबाएँ।',
      errPage: 'इस पेज पर राय दर्ज नहीं की जा सकती।'
    },
    de: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 Ehrliche Worte — Was Nutzer sagen',
      sub: 'Schreib uns, was dir gefallen hat, was besser sein könnte, oder ein aufmunterndes Wort. Dein Beitrag erscheint sofort auf dieser Seite.',
      nameLb: 'Name (erforderlich)', namePh: 'Name / Spitzname (2–24 Zeichen)',
      roleLb: 'Rolle · Branche (optional)', rolePh: 'z. B. Café-Inhaber',
      msgLb: 'Dein Beitrag (erforderlich)', msgPh: 'Mindestens 4 Zeichen (max. 300)',
      btn: 'Beitrag posten', sending: 'Wird gesendet…', ok: 'Gepostet. Danke für deine ehrlichen Worte.',
      count: '{n} Beiträge',
      empty: 'Noch keine Beiträge. Schreib den ersten.',
      loading: 'Beiträge werden geladen…',
      note: 'Name und Beitrag sind auf dieser Seite öffentlich. Bitte keine persönlichen Daten wie Telefonnummer oder E-Mail angeben.',
      anon: 'Besucher', justNow: 'gerade eben',
      errNameShort: 'Bitte mindestens 2 Zeichen für den Namen.', errNameLong: 'Der Name darf höchstens 24 Zeichen lang sein.',
      errMsgShort: 'Bitte mindestens 4 Zeichen schreiben.', errMsgLong: 'Der Beitrag darf höchstens 300 Zeichen lang sein.',
      errBad: 'Bitte respektvoll formulieren und erneut versuchen.', errSpam: 'Bitte weniger Links oder wiederholte Zeichen verwenden.',
      errBusy: 'Bitte gleich noch einmal versuchen.', errNet: 'Die Verbindung war instabil. Bitte noch einmal tippen.',
      errPage: 'Auf dieser Seite können keine Beiträge gepostet werden.'
    },
    ar: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 كلمة صادقة — رأي المستخدمين',
      sub: 'شاركنا ما أعجبك، وما يمكن تحسينه، أو كلمة تشجيع. يظهر رأيك فورًا على هذه الصفحة.',
      nameLb: 'الاسم (مطلوب)', namePh: 'الاسم / اللقب (2–24 حرفًا)',
      roleLb: 'الدور · النشاط (اختياري)', rolePh: 'مثال: صاحب مقهى',
      msgLb: 'رأيك (مطلوب)', msgPh: 'اكتب 4 أحرف على الأقل (حتى 300 حرف)',
      btn: 'نشر رأيي', sending: 'جارٍ النشر…', ok: 'تم النشر. شكرًا لكلمتك الصادقة.',
      count: '{n} رأيًا',
      empty: 'لا توجد آراء بعد. كن أول من يترك كلمة.',
      loading: 'جارٍ تحميل الآراء…',
      note: 'يظهر اسمك ورأيك علنًا على هذه الصفحة. لا تكتب معلومات شخصية مثل رقم الهاتف أو البريد الإلكتروني.',
      anon: 'زائر', justNow: 'الآن',
      errNameShort: 'اكتب اسمًا من حرفين على الأقل.', errNameLong: 'يمكن أن يكون الاسم حتى 24 حرفًا.',
      errMsgShort: 'اكتب 4 أحرف على الأقل.', errMsgLong: 'يمكن أن يكون الرأي حتى 300 حرف.',
      errBad: 'اكتب بكلمات محترمة وحاول مرة أخرى.', errSpam: 'قلّل الروابط أو الأحرف المكررة.',
      errBusy: 'حاول مرة أخرى بعد قليل.', errNet: 'كان الاتصال غير مستقر. اضغط مرة أخرى.',
      errPage: 'لا يمكن نشر الآراء على هذه الصفحة.'
    },
    pt: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 Uma linha sincera — O que dizem os usuários',
      sub: 'Conte o que gostou, o que poderia melhorar ou deixe uma palavra de incentivo. Sua opinião aparece na hora nesta página.',
      nameLb: 'Nome (obrigatório)', namePh: 'Nome / apelido (2–24 caracteres)',
      roleLb: 'Função · Segmento (opcional)', rolePh: 'Ex.: dono de cafeteria',
      msgLb: 'Sua opinião (obrigatório)', msgPh: 'Escreva pelo menos 4 caracteres (até 300)',
      btn: 'Publicar minha opinião', sending: 'Enviando…', ok: 'Publicado. Obrigado pela sinceridade.',
      count: '{n} opiniões',
      empty: 'Ainda não há opiniões. Deixe a primeira.',
      loading: 'Carregando opiniões…',
      note: 'Seu nome e opinião ficam públicos nesta página. Não escreva dados pessoais como telefone ou e-mail.',
      anon: 'Visitante', justNow: 'agora mesmo',
      errNameShort: 'Digite um nome com pelo menos 2 caracteres.', errNameLong: 'O nome pode ter até 24 caracteres.',
      errMsgShort: 'Escreva pelo menos 4 caracteres.', errMsgLong: 'A opinião pode ter até 300 caracteres.',
      errBad: 'Mantenha o respeito e tente de novo.', errSpam: 'Use menos links ou caracteres repetidos.',
      errBusy: 'Tente novamente em instantes.', errNet: 'A conexão ficou instável. Toque mais uma vez.',
      errPage: 'Não é possível publicar opiniões nesta página.'
    },
    it: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 Una riga sincera — Cosa dicono gli utenti',
      sub: 'Raccontaci cosa ti è piaciuto, cosa si potrebbe migliorare o lascia una parola di incoraggiamento. La tua opinione compare subito su questa pagina.',
      nameLb: 'Nome (obbligatorio)', namePh: 'Nome / nickname (2–24 caratteri)',
      roleLb: 'Ruolo · Settore (facoltativo)', rolePh: 'Es. titolare di bar',
      msgLb: 'La tua opinione (obbligatorio)', msgPh: 'Scrivi almeno 4 caratteri (max 300)',
      btn: 'Pubblica la mia opinione', sending: 'Invio…', ok: 'Pubblicato. Grazie per la sincerità.',
      count: '{n} opinioni',
      empty: 'Ancora nessuna opinione. Lascia la prima.',
      loading: 'Caricamento opinioni…',
      note: 'Nome e opinione sono pubblici su questa pagina. Non inserire dati personali come telefono o email.',
      anon: 'Visitatore', justNow: 'adesso',
      errNameShort: 'Inserisci un nome di almeno 2 caratteri.', errNameLong: 'Il nome può avere fino a 24 caratteri.',
      errMsgShort: 'Scrivi almeno 4 caratteri.', errMsgLong: "L'opinione può avere fino a 300 caratteri.",
      errBad: 'Usa parole rispettose e riprova.', errSpam: 'Riduci link o caratteri ripetuti.',
      errBusy: 'Riprova tra un momento.', errNet: 'La connessione è stata instabile. Tocca ancora una volta.',
      errPage: 'Non è possibile pubblicare opinioni su questa pagina.'
    },
    th: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 หนึ่งบรรทัดอย่างตรงไปตรงมา — เสียงจากผู้ใช้',
      sub: 'เล่าสิ่งที่คุณชอบ สิ่งที่อยากให้ปรับปรุง หรือฝากกำลังใจสั้น ๆ ได้เลย ความคิดเห็นจะปรากฏบนหน้านี้ทันที',
      nameLb: 'ชื่อ (จำเป็น)', namePh: 'ชื่อ / ชื่อเล่น (2–24 ตัวอักษร)',
      roleLb: 'บทบาท · ธุรกิจ (ไม่บังคับ)', rolePh: 'เช่น เจ้าของคาเฟ่',
      msgLb: 'ความคิดเห็น (จำเป็น)', msgPh: 'พิมพ์อย่างน้อย 4 ตัวอักษร (สูงสุด 300)',
      btn: 'ส่งความคิดเห็น', sending: 'กำลังส่ง…', ok: 'บันทึกแล้ว ขอบคุณสำหรับคำพูดตรงไปตรงมา',
      count: '{n} ความคิดเห็น',
      empty: 'ยังไม่มีความคิดเห็น มาเป็นคนแรกกัน',
      loading: 'กำลังโหลดความคิดเห็น…',
      note: 'ชื่อและความคิดเห็นจะแสดงต่อสาธารณะบนหน้านี้ อย่าใส่ข้อมูลส่วนตัว เช่น เบอร์โทรหรืออีเมล',
      anon: 'ผู้เยี่ยมชม', justNow: 'เมื่อสักครู่',
      errNameShort: 'กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร', errNameLong: 'ชื่อยาวได้สูงสุด 24 ตัวอักษร',
      errMsgShort: 'กรุณาพิมพ์อย่างน้อย 4 ตัวอักษร', errMsgLong: 'ความคิดเห็นยาวได้สูงสุด 300 ตัวอักษร',
      errBad: 'กรุณาใช้ถ้อยคำที่ให้เกียรติแล้วลองอีกครั้ง', errSpam: 'กรุณาลดลิงก์หรือตัวอักษรที่ซ้ำกัน',
      errBusy: 'กรุณาลองใหม่อีกสักครู่', errNet: 'การเชื่อมต่อไม่เสถียรชั่วคราว กรุณากดอีกครั้ง',
      errPage: 'ไม่สามารถส่งความคิดเห็นในหน้านี้ได้'
    },
    id: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 Satu baris jujur — Kata pengguna',
      sub: 'Ceritakan apa yang Anda suka, apa yang bisa lebih baik, atau tinggalkan kata penyemangat. Pendapat Anda langsung tampil di halaman ini.',
      nameLb: 'Nama (wajib)', namePh: 'Nama / nama panggilan (2–24 karakter)',
      roleLb: 'Peran · Bidang (opsional)', rolePh: 'Contoh: pemilik kafe',
      msgLb: 'Pendapat Anda (wajib)', msgPh: 'Tulis minimal 4 karakter (maks. 300)',
      btn: 'Kirim pendapat', sending: 'Mengirim…', ok: 'Terkirim. Terima kasih atas kata-kata jujurnya.',
      count: '{n} pendapat',
      empty: 'Belum ada pendapat. Jadilah yang pertama.',
      loading: 'Memuat pendapat…',
      note: 'Nama dan pendapat Anda tampil publik di halaman ini. Jangan tulis data pribadi seperti nomor telepon atau email.',
      anon: 'Pengunjung', justNow: 'baru saja',
      errNameShort: 'Tulis nama minimal 2 karakter.', errNameLong: 'Nama maksimal 24 karakter.',
      errMsgShort: 'Tulis minimal 4 karakter.', errMsgLong: 'Pendapat maksimal 300 karakter.',
      errBad: 'Gunakan kata-kata yang menghargai lalu coba lagi.', errSpam: 'Kurangi tautan atau karakter berulang.',
      errBusy: 'Coba lagi sebentar lagi.', errNet: 'Koneksi sempat tidak stabil. Silakan tekan sekali lagi.',
      errPage: 'Pendapat tidak dapat dikirim di halaman ini.'
    },
    vi: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 Một dòng thẳng thắn — Người dùng nói gì',
      sub: 'Hãy chia sẻ điều bạn thích, điều có thể tốt hơn, hoặc một lời cổ vũ. Cảm nhận của bạn hiện ngay trên trang này.',
      nameLb: 'Tên (bắt buộc)', namePh: 'Tên / biệt danh (2–24 ký tự)',
      roleLb: 'Vai trò · Ngành (không bắt buộc)', rolePh: 'VD: chủ quán cà phê',
      msgLb: 'Cảm nhận của bạn (bắt buộc)', msgPh: 'Viết ít nhất 4 ký tự (tối đa 300)',
      btn: 'Gửi cảm nhận', sending: 'Đang gửi…', ok: 'Đã đăng. Cảm ơn lời chia sẻ thẳng thắn của bạn.',
      count: '{n} cảm nhận',
      empty: 'Chưa có cảm nhận nào. Hãy là người đầu tiên.',
      loading: 'Đang tải cảm nhận…',
      note: 'Tên và cảm nhận của bạn được công khai trên trang này. Vui lòng không ghi thông tin cá nhân như số điện thoại hay email.',
      anon: 'Khách truy cập', justNow: 'vừa xong',
      errNameShort: 'Vui lòng nhập tên ít nhất 2 ký tự.', errNameLong: 'Tên tối đa 24 ký tự.',
      errMsgShort: 'Vui lòng viết ít nhất 4 ký tự.', errMsgLong: 'Cảm nhận tối đa 300 ký tự.',
      errBad: 'Hãy dùng lời lẽ tôn trọng và thử lại.', errSpam: 'Hãy bớt liên kết hoặc ký tự lặp lại.',
      errBusy: 'Vui lòng thử lại sau giây lát.', errNet: 'Kết nối tạm thời không ổn định. Vui lòng nhấn thêm một lần.',
      errPage: 'Không thể gửi cảm nhận trên trang này.'
    },
    nl: {
      kicker: 'COMMUNITY NOTES',
      title: '💬 Eerlijke regel — Wat gebruikers zeggen',
      sub: 'Deel wat je goed vond, wat beter kan, of laat een bemoedigend woord achter. Je reactie verschijnt direct op deze pagina.',
      nameLb: 'Naam (verplicht)', namePh: 'Naam / bijnaam (2–24 tekens)',
      roleLb: 'Rol · Branche (optioneel)', rolePh: 'Bijv. café-eigenaar',
      msgLb: 'Je reactie (verplicht)', msgPh: 'Schrijf minstens 4 tekens (max. 300)',
      btn: 'Reactie plaatsen', sending: 'Versturen…', ok: 'Geplaatst. Bedankt voor je eerlijke woorden.',
      count: '{n} reacties',
      empty: 'Nog geen reacties. Schrijf jij de eerste.',
      loading: 'Reacties laden…',
      note: 'Je naam en reactie zijn openbaar op deze pagina. Zet geen persoonlijke gegevens zoals telefoonnummer of e-mail erbij.',
      anon: 'Bezoeker', justNow: 'net nu',
      errNameShort: 'Vul een naam van minstens 2 tekens in.', errNameLong: 'De naam mag maximaal 24 tekens zijn.',
      errMsgShort: 'Schrijf minstens 4 tekens.', errMsgLong: 'De reactie mag maximaal 300 tekens zijn.',
      errBad: 'Blijf respectvol en probeer het opnieuw.', errSpam: 'Gebruik minder links of herhaalde tekens.',
      errBusy: 'Probeer het een moment later opnieuw.', errNet: 'De verbinding was instabiel. Tik nog één keer.',
      errPage: 'Op deze pagina kunnen geen reacties worden geplaatst.'
    }
  };

  var state = { lang: '', ready: false, seq: 0 };
  var widgets = [];
  /* 루나 66차 · KV 읽기·Worker 호출 절감 — 같은 페이지 GET /page/comments 는 진행 중이거나 15초 안에 받은 응답(공유 Promise)을 재사용해 페이지당 1회만 요청한다 */
  var pageLoads = {};
  var LOAD_TTL = 15000;
  function fetchPageComments(page, force) {
    var now = Date.now(), c = pageLoads[page];
    if (!force && c && (c.pending || (now - c.ts) < LOAD_TTL)) return c.promise;
    var promise = fetch(API + '/page/comments?page=' + encodeURIComponent(page) + '&limit=' + GET_LIMIT, { method: 'GET', headers: { 'Accept': 'application/json' } })
      .then(function (res) { return res.json().catch(function () { return { ok: false }; }); })
      .then(function (j) { if (pageLoads[page] && pageLoads[page].promise === promise) { pageLoads[page].pending = false; pageLoads[page].ts = Date.now(); } return j; })
      .catch(function (err) { if (pageLoads[page] && pageLoads[page].promise === promise) delete pageLoads[page]; throw err; });
    pageLoads[page] = { promise: promise, ts: now, pending: true };
    return promise;
  }

  function normLang(l) {
    var s = String(l == null ? '' : l).toLowerCase().split('-')[0];
    return LANGS.indexOf(s) > -1 ? s : '';
  }
  function curLang() {
    if (state.lang) return state.lang;
    var l = '';
    try { l = normLang(document.documentElement.getAttribute('lang')); } catch (e) {}
    if (!l) { try { l = normLang(navigator.language); } catch (e2) {} }
    return l || 'en';
  }
  function t(key) {
    var lang = curLang();
    var d = STR[lang] || STR.en;
    var v = d[key];
    if (v == null) v = STR.en[key];
    if (v == null) v = STR.ko[key];
    return v == null ? key : v;
  }
  function collapse(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }

  /* ── CSS ── */
  var CSS = ''
    + 'html{}'
    + '[data-se-comments].se-cmt{box-sizing:border-box; width:100%; max-width:100%; font-family:inherit; color:var(--sc-ink); -webkit-text-size-adjust:100%;}'
    + '[data-se-comments].se-cmt *,[data-se-comments].se-cmt *::before,[data-se-comments].se-cmt *::after{box-sizing:border-box;}'
    + '[data-se-comments="crystal"].se-cmt{max-width:440px; margin:8px auto 0; padding:0 14px;}'
    + '[data-se-comments="talk"].se-cmt{max-width:600px; width:100%; margin:14px auto 0; padding:0 14px;}'
    + '[data-se-comments="logo"].se-cmt{margin:6px 0 20px; padding:0;}'
    + '[data-se-comments="seller"].se-cmt{width:min(760px, calc(100% - 32px)); margin:0 auto 10px; padding:0;}'
    + '[data-se-comments="home"].se-cmt{margin:12px 0 8px; padding:0;}'
    + '@media (max-width:640px){[data-se-comments="seller"].se-cmt{width:calc(100% - 22px);}}'
    + '[data-se-comments].se-cmt{'
    +   '--sc-ink:var(--ink, var(--se-ink, #0D211B));'
    +   '--sc-ink2:var(--ink2, var(--se-ink2, var(--se-ink, #26453A)));'
    +   '--sc-mut:var(--muted, var(--mut, var(--se-muted, #5B7269)));'
    +   '--sc-faint:var(--faint, var(--se-faint, #8AA198));'
    +   '--sc-line:var(--line, var(--se-line, rgba(13,33,27,.12)));'
    +   '--sc-line2:var(--line2, var(--se-line2, var(--line, var(--se-line, rgba(13,33,27,.18)))));'
    +   '--sc-accent:var(--accent, var(--brand, var(--se-accent, #0E8A63)));'
    +   '--sc-panel:var(--panel, var(--card, var(--sheet-bg, var(--se-panel, #FFFFFF))));'
    +   '--sc-inp:var(--inp-bg, var(--input, var(--field-bg, var(--panel, var(--card, var(--se-panel, #FFFFFF))))));'
    +   '--sc-focus:var(--focus, var(--se-soft, rgba(14,138,99,.18)));'
    +   '--sc-btn-bg:linear-gradient(135deg, var(--accent, var(--brand, #0E8A63)), var(--accent2, var(--brand2, var(--brand, #0B6B4F))));'
    +   '--sc-btn-ink:var(--on-accent, var(--on-brand, var(--se-cta-ink, #FFFFFF)));'
    + '}'
    + '[data-se-comments="home"].se-cmt{--sc-btn-bg:linear-gradient(135deg, var(--se-cta1, #0E8A63), var(--se-cta2, #0B6B4F)); --sc-btn-ink:var(--se-cta-ink, #FFFFFF); --sc-accent:var(--se-accent, var(--se-brand, #0E8A63));}'
    + '[data-se-comments="talk"].se-cmt{--sc-btn-bg:linear-gradient(135deg, var(--me1, #0B6B4F), var(--me2, #0E8A63)); --sc-btn-ink:var(--me-ink, #FFFFFF); --sc-accent:var(--brand, #0B6B4F);}'
    + '[data-se-comments="logo"].se-cmt{--sc-btn-bg:linear-gradient(135deg, var(--cta1, #0E8A63), var(--cta2, #0B6B4F)); --sc-btn-ink:var(--cta-ink, #FFFFFF);}'
    + '[data-se-comments="seller"].se-cmt{--sc-btn-bg:linear-gradient(135deg, var(--green, #0E3D2F), var(--green2, #145941)); --sc-btn-ink:var(--on-green, #FFFFFF); --sc-accent:var(--green3, #1E8E6E);}'
    + '.se-cmt-card{position:relative; border-radius:22px; padding:18px 16px 16px; background:var(--sc-panel); border:1px solid var(--sc-line); box-shadow:0 10px 26px rgba(11,47,36,.08); color:var(--sc-ink);}'
    + '.se-cmt-kick{margin:0 0 6px; font-size:12.5px; line-height:1.4; font-weight:800; letter-spacing:.18em; color:var(--sc-accent);}'
    + '.se-cmt-title{margin:0; font-size:21px; line-height:1.36; font-weight:850; letter-spacing:-.02em; color:var(--sc-ink); word-break:keep-all; overflow-wrap:anywhere;}'
    + '.se-cmt-sub{margin:8px 0 0; font-size:14.5px; line-height:1.62; color:var(--sc-mut); word-break:keep-all; overflow-wrap:anywhere;}'
    + '.se-cmt-form{margin:14px 0 0;}'
    + '.se-cmt-row{display:flex; flex-wrap:wrap; gap:8px;}'
    + '.se-cmt-field{display:flex; flex-direction:column; gap:4px; flex:1 1 140px; min-width:0;}'
    + '.se-cmt-field.se-cmt-full{flex-basis:100%; margin-top:8px;}'
    + '.se-cmt-lb{font-size:13.5px; line-height:1.4; font-weight:750; color:var(--sc-mut);}'
    + '.se-cmt-in,.se-cmt-ta{display:block; width:100%; max-width:100%; min-width:0; border-radius:13px; border:1.5px solid var(--sc-line2); background:var(--sc-inp); color:var(--sc-ink); font-family:inherit; font-size:16px; font-weight:600; outline:none; transition:border-color .15s ease, box-shadow .15s ease;}'
    + '.se-cmt-in{height:46px; padding:0 12px;}'
    + '.se-cmt-ta{min-height:96px; padding:11px 12px; line-height:1.55; resize:vertical;}'
    + '.se-cmt-in::placeholder,.se-cmt-ta::placeholder{color:var(--sc-faint); opacity:.95; font-weight:500;}'
    + '.se-cmt-in:focus,.se-cmt-ta:focus{border-color:var(--sc-accent); box-shadow:0 0 0 3px var(--sc-focus);}'
    + '.se-cmt-act{display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-top:10px;}'
    + '.se-cmt-count{font-size:13.5px; font-weight:750; color:var(--sc-mut);}'
    + '.se-cmt-btn{display:inline-flex; align-items:center; justify-content:center; min-height:48px; padding:0 20px; border:0; border-radius:14px; background:var(--sc-btn-bg); color:var(--sc-btn-ink); font-family:inherit; font-size:16px; font-weight:850; letter-spacing:-.01em; cursor:pointer; box-shadow:0 8px 18px rgba(11,47,36,.18); touch-action:manipulation; -webkit-tap-highlight-color:transparent;}'
    + '.se-cmt-btn:disabled{opacity:.6; cursor:default;}'
    + '.se-cmt-btn:focus-visible{outline:3px solid var(--sc-accent); outline-offset:3px;}'
    + '.se-cmt-msg{margin:8px 0 0; font-size:13.5px; line-height:1.55; font-weight:700; color:var(--sc-mut); word-break:keep-all; overflow-wrap:anywhere;}'
    + '.se-cmt-msg:empty{display:none;}'
    + '.se-cmt-msg.err{color:#C0392B;}'
    + 'html[data-theme="deep"] .se-cmt-msg.err,html[data-se-theme="deep"] .se-cmt-msg.err{color:#FF9B8A;}'
    + '.se-cmt-msg.ok{color:var(--sc-accent);}'
    + '.se-cmt-note{margin:8px 0 0; font-size:13px; line-height:1.6; color:var(--sc-faint); word-break:keep-all; overflow-wrap:anywhere;}'
    + '.se-cmt-list{list-style:none; margin:14px 0 0; padding:0; display:flex; flex-direction:column; gap:8px; max-height:520px; overflow-y:auto; overscroll-behavior:contain;}'
    + '.se-cmt-item{display:flex; gap:10px; padding:12px; border-radius:15px; background:rgba(127,127,127,.075); border:1px solid var(--sc-line);}'
    + '.se-cmt-av{flex:0 0 auto; display:inline-flex; width:32px; height:32px; border-radius:50%; align-items:center; justify-content:center; font-size:14px; font-weight:850; color:var(--sc-btn-ink); background:var(--sc-btn-bg);}'
    + '.se-cmt-body{flex:1 1 auto; min-width:0;}'
    + '.se-cmt-head{display:flex; align-items:center; flex-wrap:wrap; gap:5px 7px;}'
    + '.se-cmt-name{font-size:14.5px; line-height:1.4; font-weight:850; color:var(--sc-ink); overflow-wrap:anywhere;}'
    + '.se-cmt-role{display:inline-block; max-width:100%; padding:1px 8px; border-radius:999px; border:1px solid var(--sc-line2); font-size:12px; line-height:1.5; font-weight:750; color:var(--sc-mut); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;}'
    + '.se-cmt-time{margin-inline-start:auto; font-size:12.5px; font-weight:600; color:var(--sc-faint); white-space:nowrap;}'
    + '.se-cmt-text{margin:4px 0 0; font-size:15px; line-height:1.62; font-weight:600; color:var(--sc-ink2); white-space:pre-wrap; overflow-wrap:anywhere; word-break:break-word;}'
    + '.se-cmt-empty{margin:12px 0 0; padding:16px 12px; text-align:center; font-size:14.5px; line-height:1.55; font-weight:650; color:var(--sc-mut); border-radius:15px; border:1px dashed var(--sc-line2); word-break:keep-all;}'
    + '.se-cmt-empty[hidden]{display:none;}'
    + '[data-se-comments].se-cmt-hide{display:none !important;}'
    + '@media (max-width:380px){.se-cmt-card{padding:16px 12px 14px;} .se-cmt-act .se-cmt-btn{width:100%;}}';

  function injectCss() {
    if (document.getElementById('se-comments-css')) return;
    var st = document.createElement('style');
    st.id = 'se-comments-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function skeleton(rid) {
    return ''
      + '<div class="se-cmt-card">'
      + '<p class="se-cmt-kick" data-sc-k="kicker"></p>'
      + '<h2 class="se-cmt-title" id="' + rid + 'T" data-sc-k="title"></h2>'
      + '<p class="se-cmt-sub" data-sc-k="sub"></p>'
      + '<form class="se-cmt-form" novalidate>'
      + '<div class="se-cmt-row">'
      + '<div class="se-cmt-field"><label class="se-cmt-lb" for="' + rid + 'N" data-sc-k="nameLb"></label>'
      + '<input class="se-cmt-in" id="' + rid + 'N" name="name" type="text" maxlength="24" minlength="2" required autocomplete="off" enterkeyhint="next"></div>'
      + '<div class="se-cmt-field"><label class="se-cmt-lb" for="' + rid + 'R" data-sc-k="roleLb"></label>'
      + '<input class="se-cmt-in" id="' + rid + 'R" name="role" type="text" maxlength="24" autocomplete="off"></div>'
      + '</div>'
      + '<div class="se-cmt-field se-cmt-full"><label class="se-cmt-lb" for="' + rid + 'M" data-sc-k="msgLb"></label>'
      + '<textarea class="se-cmt-ta" id="' + rid + 'M" name="message" maxlength="300" minlength="4" required rows="3"></textarea></div>'
      + '<div class="se-cmt-act"><span class="se-cmt-count" data-sc-count></span>'
      + '<button type="submit" class="se-cmt-btn" data-sc-k="btn"></button></div>'
      + '<p class="se-cmt-msg" role="status" aria-live="polite"></p>'
      + '<p class="se-cmt-note" data-sc-k="note"></p>'
      + '</form>'
      + '<ul class="se-cmt-list" aria-live="polite"></ul>'
      + '<p class="se-cmt-empty" data-sc-empty></p>'
      + '</div>';
  }

  function fmtWhen(ts) {
    if (!ts) return '';
    if (Date.now() - ts < 120000) return t('justNow');
    try {
      var d = new Date(ts);
      var lang = curLang();
      return d.toLocaleDateString(lang, { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      try { return new Date(ts).toISOString().slice(0, 10); } catch (e2) { return ''; }
    }
  }

  function itemNode(c) {
    var li = document.createElement('li');
    li.className = 'se-cmt-item';
    var nm = String(c.name || '').trim() || t('anon');
    var av = document.createElement('span');
    av.className = 'se-cmt-av';
    av.setAttribute('aria-hidden', 'true');
    av.textContent = nm.charAt(0).toUpperCase();
    var body = document.createElement('div');
    body.className = 'se-cmt-body';
    var hd = document.createElement('div');
    hd.className = 'se-cmt-head';
    var nb = document.createElement('b');
    nb.className = 'se-cmt-name';
    nb.textContent = nm;
    hd.appendChild(nb);
    if (c.role) {
      var rl = document.createElement('span');
      rl.className = 'se-cmt-role';
      rl.textContent = String(c.role);
      hd.appendChild(rl);
    }
    var tm = document.createElement('time');
    tm.className = 'se-cmt-time';
    if (c.ts) {
      try { tm.setAttribute('datetime', new Date(c.ts).toISOString()); } catch (e) {}
      tm.textContent = fmtWhen(c.ts);
    }
    hd.appendChild(tm);
    var tx = document.createElement('p');
    tx.className = 'se-cmt-text';
    tx.textContent = String(c.message || '');
    body.appendChild(hd);
    body.appendChild(tx);
    li.appendChild(av);
    li.appendChild(body);
    return li;
  }

  function updateLd(w) {
    var id = 'seCmtLd-' + w.page;
    var old = document.getElementById(id);
    if (!w.comments.length) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    var s = old;
    if (!s) {
      s = document.createElement('script');
      s.type = 'application/ld+json';
      s.id = id;
      (document.head || document.documentElement).appendChild(s);
    }
    var base = String(location.href || '').split('#')[0];
    var obj = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': base,
      url: base,
      name: document.title || '',
      inLanguage: curLang(),
      comment: w.comments.slice(0, GET_LIMIT).map(function (c) {
        return {
          '@type': 'Comment',
          text: String(c.message || ''),
          author: { '@type': 'Person', name: String(c.name || '').trim() || t('anon') },
          dateCreated: new Date(Number(c.ts) || Date.now()).toISOString()
        };
      })
    };
    s.textContent = JSON.stringify(obj).replace(/</g, '\\u003c');
  }

  function paintEmpty(w) {
    var e = w.el.querySelector('[data-sc-empty]');
    if (!e) return;
    if (w.comments.length) { e.hidden = true; e.textContent = ''; return; }
    e.hidden = false;
    if (!w.loaded && !w.failed) e.textContent = t('loading');
    else if (w.failed) e.textContent = t('errNet');
    else e.textContent = t('empty');
  }
  function paintCount(w) {
    var c = w.el.querySelector('[data-sc-count]');
    if (!c) return;
    c.textContent = w.total > 0 ? t('count').replace('{n}', String(w.total)) : '';
  }
  /* 2027-01-01 — 뮤즈 82%→88%: 페이지 안 Showcase 등이 실제 댓글 수를 그대로 받아 쓸 수 있게 알린다 (0이면 0) */
  function notifyCount(w) {
    try {
      if (typeof CustomEvent === 'function' && typeof document.dispatchEvent === 'function') {
        document.dispatchEvent(new CustomEvent('se-comments-count', { detail: { page: w.page, total: Number(w.total) || 0, loaded: !!w.loaded, failed: !!w.failed } }));
      }
    } catch (e) {}
  }
  function renderList(w) {
    var list = w.el.querySelector('.se-cmt-list');
    if (!list) return;
    list.textContent = '';
    for (var i = 0; i < w.comments.length; i++) list.appendChild(itemNode(w.comments[i]));
    paintEmpty(w);
    updateLd(w);
    /* 2027-01-01 — 소감이 1건 이상 쌓였을 때만 벽을 보여 준다 (빈 벽 복귀 방지) */
    if (w.comments.length) w.el.classList.remove('se-cmt-hide');
    else w.el.classList.add('se-cmt-hide');
  }
  function setMsg(w, text, kind) {
    var m = w.el.querySelector('.se-cmt-msg');
    if (!m) return;
    m.textContent = text || '';
    m.className = 'se-cmt-msg' + (kind === 'ok' ? ' ok' : kind === 'err' ? ' err' : '');
  }
  function paintWidget(w) {
    var lang = curLang();
    w.el.setAttribute('lang', lang);
    w.el.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    var ks = w.el.querySelectorAll('[data-sc-k]');
    for (var i = 0; i < ks.length; i++) ks[i].textContent = t(ks[i].getAttribute('data-sc-k'));
    var n = w.el.querySelector('[name="name"]');
    var r = w.el.querySelector('[name="role"]');
    var m = w.el.querySelector('[name="message"]');
    if (n) { n.placeholder = t('namePh'); n.setAttribute('aria-label', t('nameLb')); }
    if (r) { r.placeholder = t('rolePh'); r.setAttribute('aria-label', t('roleLb')); }
    if (m) { m.placeholder = t('msgPh'); m.setAttribute('aria-label', t('msgLb')); }
    var b = w.el.querySelector('.se-cmt-btn');
    if (b && w.busy) b.textContent = t('sending');
    paintCount(w);
    renderList(w);
  }
  function paintAll() {
    for (var i = 0; i < widgets.length; i++) paintWidget(widgets[i]);
  }

  function loadComments(w, force) {
    fetchPageComments(w.page, !!force)
      .then(function (j) {
        if (j && j.ok && Array.isArray(j.comments)) {
          w.comments = j.comments;
          w.total = typeof j.total === 'number' ? j.total : j.comments.length;
          w.loaded = true; w.failed = false;
          renderList(w); paintCount(w); notifyCount(w);
        } else {
          if (pageLoads[w.page]) delete pageLoads[w.page];
          w.failed = true; paintEmpty(w);
        }
      })
      .catch(function () {
        w.failed = true; paintEmpty(w);
        if (!w.retried) { w.retried = true; setTimeout(function () { loadComments(w, true); }, 2500); }
      });
  }

  function submitComment(w, ev) {
    if (ev) ev.preventDefault();
    if (w.busy) return;
    var n = w.el.querySelector('[name="name"]');
    var r = w.el.querySelector('[name="role"]');
    var m = w.el.querySelector('[name="message"]');
    var b = w.el.querySelector('.se-cmt-btn');
    var name = collapse(n && n.value);
    var role = collapse(r && r.value).slice(0, MAX_ROLE);
    var message = collapse(m && m.value);
    if (name.length < MIN_NAME) { setMsg(w, t('errNameShort'), 'err'); try { n.focus(); } catch (e) {} return; }
    if (name.length > MAX_NAME) { setMsg(w, t('errNameLong'), 'err'); return; }
    if (message.length < MIN_MSG) { setMsg(w, t('errMsgShort'), 'err'); try { m.focus(); } catch (e2) {} return; }
    if (message.length > MAX_MSG) { setMsg(w, t('errMsgLong'), 'err'); return; }
    w.busy = true;
    if (b) { b.disabled = true; b.textContent = t('sending'); }
    setMsg(w, t('sending'), '');
    fetch(API + '/page/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page: w.page, name: name, role: role, message: message, lang: curLang() })
    })
      .then(function (res) { return res.json().catch(function () { return { ok: false }; }); })
      .then(function (j) {
        w.busy = false;
        if (b) { b.disabled = false; b.textContent = t('btn'); }
        if (j && j.ok && j.comment) {
          w.comments.unshift(j.comment);
          if (w.comments.length > GET_LIMIT) w.comments.length = GET_LIMIT;
          w.total = typeof j.total === 'number' ? j.total : (w.total + 1);
          w.loaded = true; w.failed = false;
          if (pageLoads[w.page]) delete pageLoads[w.page];   /* 새 소감이 들어왔으니 다음 조회는 새로 받는다 */
          if (m) m.value = '';
          renderList(w); paintCount(w); notifyCount(w);
          setMsg(w, t('ok'), 'ok');
          try { if (typeof window.gtag === 'function') window.gtag('event', 'page_comment', { page_key: w.page, lang: curLang() }); } catch (e) {}
          return;
        }
        var err = (j && j.error) || '';
        if (err === 'name_too_short') setMsg(w, t('errNameShort'), 'err');
        else if (err === 'name_too_long') setMsg(w, t('errNameLong'), 'err');
        else if (err === 'message_too_short') setMsg(w, t('errMsgShort'), 'err');
        else if (err === 'message_too_long') setMsg(w, t('errMsgLong'), 'err');
        else if (err === 'bad_words') setMsg(w, t('errBad'), 'err');
        else if (err === 'spam') setMsg(w, t('errSpam'), 'err');
        else if (err === 'rate_limited') setMsg(w, t('errBusy'), 'err');
        else if (err === 'bad_page') setMsg(w, t('errPage'), 'err');
        else setMsg(w, t('errNet'), 'err');
      })
      .catch(function () {
        w.busy = false;
        if (b) { b.disabled = false; b.textContent = t('btn'); }
        setMsg(w, t('errNet'), 'err');
      });
  }

  function mount(el) {
    if (el.getAttribute('data-se-ready') === '1') return;
    var page = String(el.getAttribute('data-se-comments') || '').trim().toLowerCase();
    if (PAGES.indexOf(page) < 0) return;
    el.setAttribute('data-se-ready', '1');
    state.seq++;
    var rid = 'seCmt' + state.seq + page;
    var w = { el: el, page: page, rid: rid, comments: [], total: 0, loaded: false, failed: false, busy: false, retried: false };
    el.classList.add('se-cmt');
    el.setAttribute('role', 'region');
    el.setAttribute('aria-labelledby', rid + 'T');
    el.innerHTML = skeleton(rid);
    el.classList.add('se-cmt-hide');   /* 2027-01-01 — 소감이 쌓일 때까지 빈 소감 벽은 숨김 */
    var f = el.querySelector('.se-cmt-form');
    if (f) f.addEventListener('submit', function (ev) { submitComment(w, ev); });
    var ins = el.querySelectorAll('.se-cmt-in,.se-cmt-ta');
    for (var i = 0; i < ins.length; i++) {
      ins[i].addEventListener('input', function () { var m = el.querySelector('.se-cmt-msg'); if (m && m.textContent) setMsg(w, '', ''); });
    }
    widgets.push(w);
    paintWidget(w);
    loadComments(w);
  }

  function mountAll() {
    var els = document.querySelectorAll('[data-se-comments]');
    for (var i = 0; i < els.length; i++) mount(els[i]);
  }

  function observeLang() {
    try {
      if (typeof MutationObserver !== 'function') return;
      var last = document.documentElement.getAttribute('lang');
      var mo = new MutationObserver(function () {
        var now = document.documentElement.getAttribute('lang');
        if (now !== last) { last = now; if (!state.lang) paintAll(); }
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    } catch (e) {}
  }

  function init() {
    if (state.ready) return;
    state.ready = true;
    injectCss();
    mountAll();
    observeLang();
  }

  window.SEComments = {
    setLang: function (l) { state.lang = normLang(l) || ''; paintAll(); },
    refresh: function () { for (var i = 0; i < widgets.length; i++) loadComments(widgets[i], true); },
    pages: PAGES,
    t: t
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
