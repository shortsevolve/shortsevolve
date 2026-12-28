/*!
 * se-guide-bot.js — /crystal/ · /logo/ 초보자용 카톡형 사용법 도우미 (2026-12-28)
 * ─────────────────────────────────────────────────────────────────────────────
 *  · 화면 오른쪽 아래 플로팅 말풍선 「💬 사용법이 헷갈리면 물어보세요!」 + 자주 묻는 질문 칩 3개
 *  · 질문은 Worker se-chatbot-ai 의 POST /guide/ask → 실제 Gemini 가 페이지별 실제 버튼명·순서로 답한다.
 *  · 15개국어 UI (페이지의 <html lang> 을 따라 자동 전환) · 카톡 대화창 스타일 패널
 *  · 모바일 390px: 핵심 버튼([📱 앱으로 깔기]·[📤 보내기]·[💾 저장]·[☰])을 절대 가리지 않는다.
 *      - z-index 를 페이지 헤더(.top) 보다 낮게 둔다 → 헤더 위에 그려지지 않음
 *      - 시트·모달·메뉴가 열려 있으면 숨김
 *      - 스크롤 중에는 접어서 숨기고, 멈추면 버튼·입력칸·링크와 겹치지 않는 자리를 찾아(최대 30% 위로)
 *        말풍선이 안 들어가면 작은 💬 원형으로 접고, 그것도 안 되면 잠시 숨긴다 (initFabDodge)
 *  · 사용: <script src="/config/se-guide-bot.js?v=20261228a" defer data-page="crystal"></script>
 *          data-page 생략 시 경로(/logo/…)로 자동 판별.
 *  · 공개 API: window.SE_GUIDE_BOT.open() / .close() / .isOpen() / .setLang('ko')
 */
(function () {
  'use strict';
  if (window.__SE_GUIDE_BOT_LOADED__) return;
  window.__SE_GUIDE_BOT_LOADED__ = true;

  var API = 'https://se-chatbot-ai.shortsevolve-ai.workers.dev/guide/ask';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var I18N = {"ko": {"teaser": "사용법이 헷갈리면 물어보세요!", "openAria": "사용법 도우미 열기", "title": "사용법 도우미", "sub": "쇼츠 에볼브 · 바로 답해 드려요", "greet": "안녕하세요! 이 화면 사용법이 헷갈리시면 편하게 물어보세요. 버튼 위치부터 결제·주문번호까지 하나하나 알려드릴게요.", "chips": ["이름·사진은 어디서 바꿔요?", "5초 3D 모션 로고는 어떻게 받아요?", "결제 후 주문번호는 어디에 넣어요?"], "ph": "궁금한 점을 적어 주세요", "send": "전송", "close": "닫기", "typing": "답변을 쓰고 있어요…", "err": "잠시 연결이 원활하지 않아요. 다시 한 번 보내 보시거나 shortsevolve.ai@gmail.com으로 여쭤봐 주세요.", "rate": "질문이 잠깐 많았어요. 조금 뒤에 다시 보내 주세요."}, "en": {"teaser": "Not sure how to use it? Ask me!", "openAria": "Open the how-to helper", "title": "How-to helper", "sub": "SHORTS EVOLVE · instant answers", "greet": "Hi! If anything on this screen is confusing, just ask. From where the buttons are to payment and order numbers, I will walk you through it step by step.", "chips": ["Where do I change my name and photo?", "How do I get the 5-second 3D motion logo?", "After paying, where do I enter the order number?"], "ph": "Type your question", "send": "Send", "close": "Close", "typing": "Writing a reply…", "err": "The connection is slow right now. Please try sending again, or email shortsevolve.ai@gmail.com.", "rate": "That was a lot of questions at once. Please try again in a moment."}, "ja": {"teaser": "使い方が分からなければ聞いてください！", "openAria": "使い方ヘルパーを開く", "title": "使い方ヘルパー", "sub": "SHORTS EVOLVE · すぐに回答", "greet": "こんにちは！この画面の使い方で迷ったら、お気軽に聞いてください。ボタンの場所から支払い・注文番号まで、ひとつずつご案内します。", "chips": ["名前・写真はどこで変えられますか？", "5秒3Dモーションロゴはどうやってもらえますか？", "支払い後、注文番号はどこに入れますか？"], "ph": "質問を入力してください", "send": "送信", "close": "閉じる", "typing": "回答を作成中…", "err": "今は接続が不安定です。もう一度送ってみるか、shortsevolve.ai@gmail.com までお問い合わせください。", "rate": "質問が続いたようです。少し時間をおいてからもう一度お送りください。"}, "zh": {"teaser": "不会用？随时问我！", "openAria": "打开使用帮助", "title": "使用帮助", "sub": "SHORTS EVOLVE · 立即解答", "greet": "您好！这个界面的用法有疑问就尽管问。从按钮位置到付款、订单号，我都会一步一步告诉您。", "chips": ["名字·照片在哪里改？", "5秒3D动态标志怎么领取？", "付款后订单号填在哪里？"], "ph": "请写下您的疑问", "send": "发送", "close": "关闭", "typing": "正在写回答…", "err": "连接暂时不太顺畅。请再发送一次，或发邮件到 shortsevolve.ai@gmail.com。", "rate": "问题问得有点快。请稍后再发送一次。"}, "es": {"teaser": "¿Dudas con el uso? ¡Pregúntame!", "openAria": "Abrir el ayudante de uso", "title": "Ayudante de uso", "sub": "SHORTS EVOLVE · respuesta inmediata", "greet": "¡Hola! Si algo de esta pantalla te resulta confuso, pregunta sin miedo. Desde dónde están los botones hasta el pago y el número de pedido, te lo explico paso a paso.", "chips": ["¿Dónde cambio mi nombre y mi foto?", "¿Cómo recibo el logo animado 3D de 5 segundos?", "Después de pagar, ¿dónde pongo el número de pedido?"], "ph": "Escribe tu pregunta", "send": "Enviar", "close": "Cerrar", "typing": "Escribiendo respuesta…", "err": "La conexión no responde bien ahora. Intenta enviarlo otra vez o escribe a shortsevolve.ai@gmail.com.", "rate": "Han sido muchas preguntas seguidas. Inténtalo de nuevo en un momento."}, "fr": {"teaser": "Un doute sur l'utilisation ? Demandez-moi !", "openAria": "Ouvrir l'aide d'utilisation", "title": "Aide d'utilisation", "sub": "SHORTS EVOLVE · réponse immédiate", "greet": "Bonjour ! Si un élément de cet écran vous paraît flou, posez votre question. Des boutons au paiement et au numéro de commande, je vous explique pas à pas.", "chips": ["Où modifier mon nom et ma photo ?", "Comment recevoir le logo animé 3D de 5 secondes ?", "Après le paiement, où saisir le numéro de commande ?"], "ph": "Écrivez votre question", "send": "Envoyer", "close": "Fermer", "typing": "Rédaction de la réponse…", "err": "La connexion est un peu lente. Réessayez d'envoyer ou écrivez à shortsevolve.ai@gmail.com.", "rate": "Cela fait beaucoup de questions d'un coup. Réessayez dans un instant."}, "hi": {"teaser": "इस्तेमाल में उलझन हो तो पूछिए!", "openAria": "इस्तेमाल सहायक खोलें", "title": "इस्तेमाल सहायक", "sub": "SHORTS EVOLVE · तुरंत जवाब", "greet": "नमस्ते! इस स्क्रीन का इस्तेमाल समझ न आए तो बेझिझक पूछिए। बटन कहाँ हैं से लेकर भुगतान और ऑर्डर नंबर तक, सब कुछ एक-एक करके बताऊँगा।", "chips": ["नाम·फ़ोटो कहाँ बदलें?", "5 सेकंड 3D मोशन लोगो कैसे मिलेगा?", "भुगतान के बाद ऑर्डर नंबर कहाँ डालें?"], "ph": "अपना सवाल लिखें", "send": "भेजें", "close": "बंद करें", "typing": "जवाब लिखा जा रहा है…", "err": "अभी कनेक्शन ठीक नहीं है। दोबारा भेजकर देखिए या shortsevolve.ai@gmail.com पर लिखिए।", "rate": "सवाल कुछ ज़्यादा तेज़ी से आए। थोड़ी देर बाद फिर भेजिए।"}, "de": {"teaser": "Unsicher bei der Bedienung? Frag mich!", "openAria": "Bedienhilfe öffnen", "title": "Bedienhilfe", "sub": "SHORTS EVOLVE · sofortige Antwort", "greet": "Hallo! Wenn auf diesem Bildschirm etwas unklar ist, fragen Sie einfach. Von den Buttons bis zu Zahlung und Bestellnummer erkläre ich Ihnen alles Schritt für Schritt.", "chips": ["Wo ändere ich Name und Foto?", "Wie bekomme ich das 5-Sekunden-3D-Bewegungslogo?", "Wo gebe ich nach der Zahlung die Bestellnummer ein?"], "ph": "Schreiben Sie Ihre Frage", "send": "Senden", "close": "Schließen", "typing": "Antwort wird geschrieben…", "err": "Die Verbindung ist gerade nicht stabil. Bitte noch einmal senden oder an shortsevolve.ai@gmail.com schreiben.", "rate": "Das waren viele Fragen auf einmal. Bitte versuchen Sie es gleich noch einmal."}, "ar": {"teaser": "هل استخدام الصفحة محيّر؟ اسألني!", "openAria": "فتح مساعد الاستخدام", "title": "مساعد الاستخدام", "sub": "SHORTS EVOLVE · إجابة فورية", "greet": "مرحبًا! إن كان شيء في هذه الشاشة غير واضح فاسأل بكل راحة. من أماكن الأزرار إلى الدفع ورقم الطلب، سأشرح لك خطوة بخطوة.", "chips": ["أين أغيّر الاسم والصورة؟", "كيف أحصل على شعار متحرك ثلاثي الأبعاد لخمس ثوانٍ؟", "بعد الدفع، أين أدخل رقم الطلب؟"], "ph": "اكتب سؤالك", "send": "إرسال", "close": "إغلاق", "typing": "جارٍ كتابة الرد…", "err": "الاتصال غير مستقر الآن. أعد الإرسال أو راسلنا على shortsevolve.ai@gmail.com.", "rate": "أرسلت أسئلة كثيرة بسرعة. حاول مرة أخرى بعد قليل."}, "pt": {"teaser": "Dúvidas de como usar? Pergunte!", "openAria": "Abrir o assistente de uso", "title": "Assistente de uso", "sub": "SHORTS EVOLVE · resposta na hora", "greet": "Olá! Se algo nesta tela ficar confuso, pergunte à vontade. De onde ficam os botões ao pagamento e ao número do pedido, eu explico passo a passo.", "chips": ["Onde mudo meu nome e minha foto?", "Como recebo o logotipo animado 3D de 5 segundos?", "Depois de pagar, onde coloco o número do pedido?"], "ph": "Escreva sua pergunta", "send": "Enviar", "close": "Fechar", "typing": "Escrevendo a resposta…", "err": "A conexão está instável agora. Tente enviar de novo ou escreva para shortsevolve.ai@gmail.com.", "rate": "Foram muitas perguntas seguidas. Tente novamente daqui a pouco."}, "it": {"teaser": "Dubbi sull'uso? Chiedimi!", "openAria": "Apri l'assistente all'uso", "title": "Assistente all'uso", "sub": "SHORTS EVOLVE · risposta immediata", "greet": "Ciao! Se qualcosa in questa schermata non è chiaro, chiedi pure. Dai pulsanti al pagamento e al numero d'ordine, ti spiego tutto passo per passo.", "chips": ["Dove cambio nome e foto?", "Come ricevo il logo animato 3D di 5 secondi?", "Dopo il pagamento, dove inserisco il numero d'ordine?"], "ph": "Scrivi la tua domanda", "send": "Invia", "close": "Chiudi", "typing": "Sto scrivendo la risposta…", "err": "La connessione è instabile in questo momento. Riprova a inviare o scrivi a shortsevolve.ai@gmail.com.", "rate": "Sono arrivate molte domande di fila. Riprova tra poco."}, "th": {"teaser": "ใช้ไม่เป็น? ถามได้เลย!", "openAria": "เปิดผู้ช่วยการใช้งาน", "title": "ผู้ช่วยการใช้งาน", "sub": "SHORTS EVOLVE · ตอบทันที", "greet": "สวัสดี! ถ้าหน้าจอนี้ใช้ไม่ค่อยเป็น ถามได้เลยนะ ตั้งแต่ปุ่มอยู่ตรงไหน ไปจนถึงการชำระเงินและเลขที่คำสั่งซื้อ เราอธิบายให้ทีละขั้นเลย", "chips": ["เปลี่ยนชื่อกับรูปได้ที่ไหน?", "จะรับโลโก้เคลื่อนไหว 3D 5 วินาทีได้ยังไง?", "หลังชำระเงินแล้วใส่เลขที่คำสั่งซื้อตรงไหน?"], "ph": "พิมพ์คำถามของคุณ", "send": "ส่ง", "close": "ปิด", "typing": "กำลังเขียนคำตอบ…", "err": "ตอนนี้การเชื่อมต่อไม่ค่อยดี ลองส่งอีกครั้ง หรืออีเมลมาที่ shortsevolve.ai@gmail.com", "rate": "ถามติดกันหลายข้อเลย ลองใหม่อีกสักครู่"}, "id": {"teaser": "Bingung cara pakainya? Tanya saja!", "openAria": "Buka asisten cara pakai", "title": "Asisten cara pakai", "sub": "SHORTS EVOLVE · jawaban instan", "greet": "Halo! Kalau ada yang membingungkan di layar ini, tanya saja. Dari letak tombol sampai pembayaran dan nomor pesanan, saya jelaskan satu per satu.", "chips": ["Di mana saya ganti nama dan foto?", "Bagaimana cara mendapat logo animasi 3D 5 detik?", "Setelah bayar, nomor pesanan dimasukkan di mana?"], "ph": "Tulis pertanyaanmu", "send": "Kirim", "close": "Tutup", "typing": "Sedang menulis jawaban…", "err": "Koneksi sedang kurang lancar. Coba kirim lagi, atau email ke shortsevolve.ai@gmail.com.", "rate": "Pertanyaannya banyak sekali sekaligus. Coba lagi sebentar lagi."}, "vi": {"teaser": "Chưa biết dùng? Cứ hỏi nhé!", "openAria": "Mở trợ lý hướng dẫn", "title": "Trợ lý hướng dẫn", "sub": "SHORTS EVOLVE · trả lời ngay", "greet": "Xin chào! Nếu màn hình này có chỗ nào chưa rõ, bạn cứ hỏi. Từ vị trí nút bấm đến thanh toán và mã đơn hàng, tôi hướng dẫn từng bước.", "chips": ["Đổi tên và ảnh ở đâu?", "Làm sao nhận logo chuyển động 3D 5 giây?", "Sau khi thanh toán, nhập mã đơn hàng ở đâu?"], "ph": "Nhập câu hỏi của bạn", "send": "Gửi", "close": "Đóng", "typing": "Đang soạn câu trả lời…", "err": "Kết nối đang chập chờn. Hãy gửi lại hoặc email tới shortsevolve.ai@gmail.com.", "rate": "Bạn hỏi hơi nhanh. Vui lòng thử lại sau giây lát."}, "nl": {"teaser": "Weet je niet hoe het werkt? Vraag het me!", "openAria": "Open de gebruikshelper", "title": "Gebruikshelper", "sub": "SHORTS EVOLVE · direct antwoord", "greet": "Hallo! Als iets op dit scherm onduidelijk is, vraag het gerust. Van de knoppen tot betalen en het bestelnummer, ik leg het stap voor stap uit.", "chips": ["Waar wijzig ik mijn naam en foto?", "Hoe krijg ik het 5 seconden 3D-bewegingslogo?", "Waar voer ik na betaling het bestelnummer in?"], "ph": "Typ je vraag", "send": "Verzenden", "close": "Sluiten", "typing": "Antwoord wordt geschreven…", "err": "De verbinding is nu niet stabiel. Probeer opnieuw te verzenden of mail naar shortsevolve.ai@gmail.com.", "rate": "Dat waren veel vragen achter elkaar. Probeer het zo opnieuw."}};
  var MAX_MSGS_SENT = 6;      /* 서버로 보내는 히스토리 최대 턴 수 (user+bot 합산) */
  var FETCH_TIMEOUT_MS = 16000;

  var CSS = `
.sg-root{position:fixed;left:0;top:0;width:0;height:0;z-index:30;font-family:"Pretendard",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans KR","Noto Sans JP","Noto Sans SC","Noto Sans Thai","Noto Sans Arabic","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;-webkit-text-size-adjust:100%;}
.sg-root[data-page="logo"]{z-index:25;}
.sg-root *{box-sizing:border-box;}
.sg-fab{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom, 0px) + var(--sg-up, 0px));display:flex;justify-content:flex-end;align-items:flex-end;pointer-events:none;}
.sg-fab > *{pointer-events:auto;}
.sg-teaser{display:inline-flex;align-items:center;gap:6px;border:0;margin:0;padding:10px 15px 10px 12px;border-radius:999px;background:#FFFFFF;color:#1B2622;font-family:inherit;font-size:13.5px;font-weight:800;line-height:1.25;letter-spacing:-.01em;white-space:nowrap;cursor:pointer;box-shadow:0 10px 26px rgba(0,0,0,.26),0 0 0 1px rgba(0,0,0,.05);}
.sg-teaser:active{transform:scale(.97);}
.sg-teaser .sg-ic{font-size:15px;line-height:1;}
.sg-mini{display:none;width:46px;height:46px;padding:0;border:0;border-radius:50%;background:#FEE500;color:#3B1D0E;font-family:inherit;font-size:21px;line-height:1;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.28),0 0 0 1px rgba(0,0,0,.06);align-items:center;justify-content:center;}
.sg-root[data-mode="mini"] .sg-teaser{display:none;}
.sg-root[data-mode="mini"] .sg-mini{display:inline-flex;}
.sg-root[data-mode="away"] .sg-fab,.sg-root[data-mode="open"] .sg-fab,.sg-root[data-mode=""] .sg-fab{display:none;}
.sg-panel{position:fixed;left:0;right:0;bottom:0;margin:0 auto;width:100%;max-width:440px;height:min(560px,74dvh);display:flex;flex-direction:column;background:#B2C7D9;border-radius:20px 20px 0 0;overflow:hidden;box-shadow:0 -12px 44px rgba(0,0,0,.38);}
.sg-panel[hidden]{display:none;}
.sg-hd{display:flex;align-items:center;gap:9px;padding:10px 12px 10px 14px;background:#FFFFFF;border-bottom:1px solid rgba(0,0,0,.06);flex:none;}
.sg-av{width:34px;height:34px;border-radius:50%;background:#FEE500;display:grid;place-items:center;font-size:17px;flex:none;}
.sg-hd-tx{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.2;}
.sg-hd-tx b{font-size:14.5px;font-weight:800;color:#1B1F1E;letter-spacing:-.01em;}
.sg-hd-tx span{font-size:11.5px;color:#6B7C86;font-weight:600;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.sg-x{flex:none;width:36px;height:36px;border:0;border-radius:50%;background:rgba(0,0,0,.05);color:#3A4A52;font-size:15px;cursor:pointer;font-family:inherit;}
.sg-body{flex:1;min-height:0;overflow-y:auto;padding:12px 12px 6px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch;}
.sg-row{display:flex;}
.sg-row.user{justify-content:flex-end;}
.sg-bub{max-width:82%;padding:9px 12px;border-radius:14px;font-size:13.5px;line-height:1.5;white-space:pre-wrap;word-break:break-word;box-shadow:0 1px 2px rgba(0,0,0,.08);}
.sg-row.bot .sg-bub{background:#FFFFFF;color:#1E2723;border-top-left-radius:4px;}
.sg-row.user .sg-bub{background:#FEE500;color:#2A1D05;border-top-right-radius:4px;}
.sg-bub.typing{color:#5E6E77;}
.sg-chips{flex:none;display:flex;gap:6px;overflow-x:auto;padding:8px 12px 6px;scrollbar-width:none;}
.sg-chips::-webkit-scrollbar{display:none;}
.sg-chip{flex:none;border:0;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.94);color:#1E3A46;font-family:inherit;font-size:12.5px;font-weight:700;line-height:1.2;white-space:nowrap;cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.08);}
.sg-chip:active{transform:scale(.97);}
.sg-form{flex:none;display:flex;gap:6px;padding:6px 10px calc(10px + env(safe-area-inset-bottom, 0px));background:#B2C7D9;}
.sg-inp{flex:1;min-width:0;height:42px;border:0;border-radius:999px;padding:0 15px;background:#FFFFFF;color:#1B1F1E;font-family:inherit;font-size:14px;outline:none;}
.sg-inp:focus{box-shadow:0 0 0 2px rgba(0,0,0,.12);}
.sg-send{flex:none;height:42px;padding:0 16px;border:0;border-radius:999px;background:#FEE500;color:#2A1D05;font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer;}
.sg-send[disabled]{opacity:.55;cursor:default;}
@media (min-width:600px){
  .sg-panel{left:auto;right:20px;bottom:20px;width:380px;height:min(540px,calc(100dvh - 40px));border-radius:20px;}
  .sg-form{padding-bottom:10px;}
}
`;

  var SC = document.currentScript;
  var PAGE = (SC && SC.getAttribute && SC.getAttribute('data-page')) || '';
  if (PAGE !== 'crystal' && PAGE !== 'logo') PAGE = /^\/logo(\/|$)/.test(location.pathname || '') ? 'logo' : 'crystal';

  var CUR = 'ko';
  var mode = '';              /* '' | 'teaser' | 'mini' | 'away' | 'open' */
  var msgs = [];              /* { role:'user'|'bot', text, err?:true } — 인사말은 히스토리에 넣지 않는다 */
  var busy = false;
  var typing = false;

  var root, fab, teaser, teaserTx, mini, panel, hdTitle, hdSub, closeBtn, body, chips, form, inp, sendBtn;
  var dodgeTimer = 0, rafId = 0, scrollTimer = 0;

  function normLang(v) {
    var s = String(v == null ? '' : v).toLowerCase().replace(/_/g, '-').split('-')[0];
    return LANGS.indexOf(s) > -1 ? s : '';
  }
  function detectLang() {
    try { var q = normLang(new URLSearchParams(location.search).get('lang')); if (q) return q; } catch (e) {}
    var h = normLang(document.documentElement.getAttribute('lang')); if (h) return h;
    return normLang(navigator.language || '') || 'ko';
  }
  function t() { return I18N[CUR] || I18N.ko || I18N.en; }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  /* ── DOM 만들기 ─────────────────────────────────────────────── */
  function build() {
    if (!document.getElementById('seGuideStyle')) {
      var st = document.createElement('style');
      st.id = 'seGuideStyle';
      st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    }
    root = el('div', 'sg-root');
    root.id = 'seGuideRoot';
    root.setAttribute('data-page', PAGE);
    root.setAttribute('data-mode', '');

    fab = el('div', 'sg-fab');
    fab.id = 'seGuideFab';

    teaser = el('button', 'sg-teaser');
    teaser.type = 'button';
    teaser.id = 'seGuideTeaser';
    var ic = el('span', 'sg-ic', '💬');
    ic.setAttribute('aria-hidden', 'true');
    teaserTx = el('span', 'sg-tx', '');
    teaser.appendChild(ic);
    teaser.appendChild(teaserTx);

    mini = el('button', 'sg-mini', '💬');
    mini.type = 'button';
    mini.id = 'seGuideMini';

    fab.appendChild(teaser);
    fab.appendChild(mini);
    root.appendChild(fab);

    panel = el('section', 'sg-panel');
    panel.id = 'seGuidePanel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-labelledby', 'sgTitle');

    var hd = el('div', 'sg-hd');
    var av = el('span', 'sg-av', '💬');
    av.setAttribute('aria-hidden', 'true');
    var hdTx = el('div', 'sg-hd-tx');
    hdTitle = el('b', '', '');
    hdTitle.id = 'sgTitle';
    hdSub = el('span', '', '');
    hdTx.appendChild(hdTitle);
    hdTx.appendChild(hdSub);
    closeBtn = el('button', 'sg-x', '✕');
    closeBtn.type = 'button';
    closeBtn.id = 'sgClose';
    hd.appendChild(av);
    hd.appendChild(hdTx);
    hd.appendChild(closeBtn);

    body = el('div', 'sg-body');
    body.id = 'sgBody';
    body.setAttribute('aria-live', 'polite');

    chips = el('div', 'sg-chips');
    chips.id = 'sgChips';

    form = el('form', 'sg-form');
    form.id = 'sgForm';
    form.setAttribute('novalidate', 'novalidate');
    inp = el('input', 'sg-inp');
    inp.type = 'text';
    inp.id = 'sgInput';
    inp.maxLength = 400;
    inp.setAttribute('autocomplete', 'off');
    inp.setAttribute('enterkeyhint', 'send');
    sendBtn = el('button', 'sg-send', '');
    sendBtn.type = 'submit';
    sendBtn.id = 'sgSend';
    form.appendChild(inp);
    form.appendChild(sendBtn);

    panel.appendChild(hd);
    panel.appendChild(body);
    panel.appendChild(chips);
    panel.appendChild(form);
    root.appendChild(panel);

    document.body.appendChild(root);

    teaser.addEventListener('click', openPanel);
    mini.addEventListener('click', openPanel);
    closeBtn.addEventListener('click', closePanel);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      send(inp.value);
    });
    inp.addEventListener('input', function () { if (inp.value.length > 400) inp.value = inp.value.slice(0, 400); });
  }

  /* ── 15개국어 UI 적용 ───────────────────────────────────────── */
  function applyLang() {
    var d = t();
    root.setAttribute('data-lang', CUR);
    root.setAttribute('dir', CUR === 'ar' ? 'rtl' : 'ltr');
    teaserTx.textContent = d.teaser;
    teaser.setAttribute('aria-label', d.openAria + ' — ' + d.teaser);
    mini.setAttribute('aria-label', d.openAria);
    hdTitle.textContent = d.title;
    hdSub.textContent = d.sub;
    closeBtn.setAttribute('aria-label', d.close);
    inp.setAttribute('placeholder', d.ph);
    inp.setAttribute('aria-label', d.ph);
    sendBtn.textContent = d.send;
    chips.innerHTML = '';
    for (var i = 0; i < d.chips.length; i++) {
      (function (qtext) {
        var c = el('button', 'sg-chip', qtext);
        c.type = 'button';
        c.setAttribute('data-chip', String(i + 1));
        c.addEventListener('click', function () { send(qtext); });
        chips.appendChild(c);
      })(d.chips[i]);
    }
    if (mode === 'open') renderBody();
    else queueMeasure(40);   /* 언어가 바뀌면 글자 길이가 달라진다 → 말풍선 자리를 다시 잡는다 */
  }

  function setLang(l) {
    var n = normLang(l);
    if (!n || n === CUR) return;
    CUR = n;
    applyLang();
  }

  /* ── 대화 본문 ─────────────────────────────────────────────── */
  function addRow(role, text, extraCls) {
    var row = el('div', 'sg-row ' + (role === 'user' ? 'user' : 'bot'));
    var bub = el('div', 'sg-bub' + (extraCls ? ' ' + extraCls : ''), text);
    row.appendChild(bub);
    body.appendChild(row);
    return bub;
  }
  function scrollBody() {
    try { body.scrollTop = body.scrollHeight; } catch (e) {}
  }
  function renderBody() {
    var d = t();
    body.innerHTML = '';
    addRow('bot', d.greet, 'greet');
    for (var i = 0; i < msgs.length; i++) addRow(msgs[i].role, msgs[i].text);
    if (typing) {
      var tb = addRow('bot', d.typing, 'typing');
      tb.setAttribute('data-typing', '1');
    }
    scrollBody();
  }
  function setBusy(on) {
    busy = !!on;
    sendBtn.disabled = !!on;
  }

  function send(text) {
    var q = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!q || busy) return;
    if (q.length > 400) q = q.slice(0, 400);
    if (inp.value) inp.value = '';
    var hist = [];
    for (var i = Math.max(0, msgs.length - MAX_MSGS_SENT); i < msgs.length; i++) {
      if (msgs[i].err) continue;
      hist.push({ role: msgs[i].role === 'user' ? 'user' : 'bot', text: msgs[i].text });
    }
    msgs.push({ role: 'user', text: q });
    setBusy(true);
    typing = true;
    renderBody();

    var ctrl = null, timer = null;
    try {
      if (typeof AbortController !== 'undefined') {
        ctrl = new AbortController();
        timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, FETCH_TIMEOUT_MS);
      }
    } catch (e) {}

    var opts = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page: PAGE, lang: CUR, message: q, history: hist })
    };
    if (ctrl) opts.signal = ctrl.signal;

    var done = function (ok, data) {
      if (timer) { clearTimeout(timer); timer = null; }
      setBusy(false);
      typing = false;
      if (ok && data && data.ok && data.answer) {
        msgs.push({ role: 'bot', text: String(data.answer) });
      } else {
        var errText = (data && data.error === 'rate_limit') ? t().rate : t().err;
        msgs.push({ role: 'bot', text: errText, err: true });
      }
      if (mode === 'open') renderBody();
    };

    try {
      fetch(API, opts).then(function (r) {
        return r.json().then(function (j) { return { ok: r.ok, data: j }; }, function () { return { ok: false, data: null }; });
      }).then(function (res) {
        done(res.ok, res.data);
      }).catch(function () {
        done(false, null);
      });
    } catch (e) {
      done(false, null);
    }
  }

  /* ── 열기 / 닫기 ───────────────────────────────────────────── */
  function openPanel() {
    if (mode === 'open') return;
    mode = 'open';
    root.setAttribute('data-mode', 'open');
    panel.hidden = false;
    renderBody();
    try { inp.focus({ preventScroll: true }); } catch (e) { try { inp.focus(); } catch (e2) {} }
  }
  function closePanel() {
    if (mode !== 'open') return;
    panel.hidden = true;
    mode = '';
    root.setAttribute('data-mode', '');
    queueMeasure(60);
  }

  /* ── 플로팅 말풍선이 핵심 버튼을 가리지 않게: 접기 + 비켜서기 ───────── */
  var CTRL_SEL = 'a[href],button,input,select,textarea,summary,[role="button"]';
  function overlaps(a, r, pad) {
    return !(a.right <= r.left - pad || a.left >= r.right + pad || a.bottom <= r.top - pad || a.top >= r.bottom + pad);
  }
  function blocked(box) {
    var vw = window.innerWidth || document.documentElement.clientWidth || 0;
    var vh = window.innerHeight || document.documentElement.clientHeight || 0;
    var list;
    try { list = document.querySelectorAll(CTRL_SEL); } catch (e) { list = []; }
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n.closest && n.closest('.sg-root')) continue;
      var r = n.getBoundingClientRect();
      if (r.width < 6 || r.height < 6) continue;
      if (r.height > 220 || r.width * r.height > 28000) continue;   /* 카드 전체처럼 큰 클릭 영역은 제외 — 작은 버튼·링크·입력칸만 비켜준다 */
      if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
      var cs;
      try { cs = window.getComputedStyle(n); } catch (e) { cs = null; }
      if (cs && (cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0')) continue;
      if (overlaps(box, r, 6)) return true;
    }
    return false;
  }
  function overlayOpen() {
    try {
      if (PAGE === 'logo') {
        /* /logo/ 모달은 hidden 속성으로 열고 닫는다 (.modal[hidden]) */
        if (document.querySelector('.modal:not([hidden])')) return true;
      } else {
        /* /crystal/ 시트·모달은 .open 클래스, ≡ 메뉴는 hidden 속성 */
        if (document.querySelector('.sheet-mask.open, .modal.open, .hm-menu:not([hidden])')) return true;
      }
    } catch (e) {}
    return false;
  }
  function setMode(m) {
    mode = m;
    root.setAttribute('data-mode', m || '');
  }

  function measure() {
    rafId = 0;
    if (!root || mode === 'open') return;
    if (overlayOpen() || !document.body) { setMode('away'); return; }
    var vw = window.innerWidth || document.documentElement.clientWidth || 0;
    var vh = window.innerHeight || document.documentElement.clientHeight || 0;
    if (vw < 280 || vh < 320) { setMode('away'); return; }
    var maxUp = Math.min(240, Math.round(vh * 0.30));

    root.style.setProperty('--sg-up', '0px');
    /* 두 모양의 크기를 읽는다 (숨김 상태여도 잠깐 모드를 바꿔 측정) */
    root.setAttribute('data-mode', 'teaser');
    var tw = teaser.offsetWidth, th = teaser.offsetHeight;
    root.setAttribute('data-mode', 'mini');
    var mw = mini.offsetWidth || 46, mh = mini.offsetHeight || 46;
    var b0 = fab.getBoundingClientRect().bottom;   /* --sg-up:0 일 때의 아랫변 */

    var x2 = vw - 12;
    function findUp(w, h) {
      var x1 = x2 - w;
      for (var up = 0; up <= maxUp; up += 6) {
        var bottom = b0 - up, top = bottom - h;
        if (top < 6) break;
        if (!blocked({ left: x1, top: top, right: x2, bottom: bottom })) return up;
      }
      return -1;
    }

    var upT = (tw > 0 && th > 0) ? findUp(tw, th) : -1;
    var upM = upT >= 0 ? -2 : findUp(mw, mh);
    if (window.SE_GUIDE_DEBUG) { try { console.log('[guide] measure ' + JSON.stringify({ t: Math.round(performance.now()), vw: vw, vh: vh, tw: tw, th: th, mw: mw, mh: mh, b0: Math.round(b0), upT: upT, upM: upM, hrows: document.querySelectorAll('.hrow').length })); } catch (e) {} }
    if (upT >= 0) { root.style.setProperty('--sg-up', upT + 'px'); setMode('teaser'); return; }
    if (upM >= 0) { root.style.setProperty('--sg-up', upM + 'px'); setMode('mini'); return; }
    root.style.setProperty('--sg-up', '0px');
    setMode('away');
  }

  function queueMeasure(delay) {
    if (dodgeTimer) clearTimeout(dodgeTimer);
    dodgeTimer = setTimeout(function () {
      dodgeTimer = 0;
      if (rafId) return;
      rafId = (window.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); })(measure);
    }, delay == null ? 90 : delay);
  }

  function onScroll() {
    /* 스크롤 중에는 말풍선을 접어 숨긴다 → 지나가는 버튼을 가리지 않는다 */
    if (mode !== 'open') {
      if (mode !== 'away') { setMode('away'); root.style.setProperty('--sg-up', '0px'); }
    }
    if (scrollTimer) clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () { scrollTimer = 0; queueMeasure(0); }, 160);
  }

  function watch() {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { if (mode !== 'open') queueMeasure(160); });
    window.addEventListener('load', function () { queueMeasure(200); });
    window.addEventListener('orientationchange', function () { queueMeasure(220); });
    document.addEventListener('click', function () { queueMeasure(360); }, true);
    /* 페이지 언어가 바뀌면 UI 도 따라 바꾼다 */
    try {
      if (window.MutationObserver) {
        var moLang = new MutationObserver(function () { setLang(document.documentElement.getAttribute('lang')); });
        moLang.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
      }
    } catch (e) {}
    /* 시트·모달·메뉴 열림/닫힘, 본문 변화 → 다시 자리 계산 (우리 DOM 변화는 무시) */
    try {
      if (window.MutationObserver && document.body) {
        var moDoc = new MutationObserver(function (recs) {
          for (var i = 0; i < recs.length; i++) {
            var tg = recs[i].target;
            if (tg && tg.closest && tg.closest('.sg-root')) continue;
            if (mode === 'open') return;
            queueMeasure(120);
            return;
          }
        });
        moDoc.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'aria-hidden'] });
      }
    } catch (e) {}
    queueMeasure(260);
  }

  function start() {
    if (!document.body) return;
    build();
    CUR = detectLang();
    applyLang();
    watch();
  }

  window.SE_GUIDE_BOT = {
    open: function () { openPanel(); },
    close: function () { closePanel(); },
    isOpen: function () { return mode === 'open'; },
    setLang: function (l) { setLang(l); },
    page: PAGE,
    _measure: function () { measure(); },
    _mode: function () { return mode; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
