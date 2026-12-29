/*! se-ambassador.js — 「지인 3명 30% 할인 티켓(7,000원)」 앰배서더 팝업 · 사장님 추천 버튼 (2026-12-28)
 *  · /crystal/ (명함 저장·발급 완료 직후) · /talk/ (사장님 화면 전용 버튼 · 구독/방 완료 직후) · /logo/ (주문 완료 직후)
 *  · 공개 API: window.SEAmbassador.open({page,lang,linkBase}) · celebrate({page,lang,wait,waitHidden,delay}) · close()
 *  · 추천 링크 = <linkBase>?ref=AMBxxxxx&t=30&k=1..3 → 기존 config/se-ref.js 가 ?ref= 를 30일 보관하고
 *    주문 검증(/order/verify)·신청서(/order/apply)에 함께 실어 보낸다 → Worker /ambassador/* 가 추천인 기록.
 *  · 결제 증빙(localStorage 의 se_*_paid_v1 토큰 · 내 크리스탈 명함)으로 Worker POST /ambassador/issue 코드 발급(멱등).
 *  · 15개국어: ko en ja zh es fr hi de ar pt it th id vi nl
 */
(function () {
  'use strict';
  if (window.SEAmbassador && window.SEAmbassador.ready) return;

  var API = 'https://se-chatbot-ai.shortsevolve-ai.workers.dev';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var CODE_RE = /^AMB[2-9A-HJ-NP-Z]{5}$/;
  var CODE_KEY = 'se_amb_code_v1';
  var SENT_KEY = 'se_amb_sent_v1';
  var TICKETS = 3;

  var L = {
    ko: {
      title: '🎉 완성 축하해요! 친한 지인 3명에게만 30% 할인권(7,000원)을 쏴 주세요',
      perk: '지인 중 딱 1명만 시작해도, 사장님 에볼브 톡 1개월 무료 연장!',
      ticket: '티켓 {n}', off: '30% 할인', won: '7,000원',
      copy: '복사', copied: '복사됨 ✓', send: '💬 보내기',
      main: '💬 카톡·문자로 바로 보내기',
      copyAll: '3장 링크 한꺼번에 복사', close: '닫기',
      note: '티켓 1장 = 지인 1명 · 지인이 이 링크로 들어오면 내 추천으로 자동 기록됩니다.',
      msg: '🎉 쇼츠 에볼브 30% 할인권(7,000원)이에요!\n10,000원짜리 상품이 7,000원 — 이 링크로 들어가면 할인 티켓이 열려요 👇\n{url}',
      msgTitle: '🎉 30% 할인권 도착',
      toastCopied: '복붙 멘트가 복사됐어요 — 카톡·문자에 붙여넣기만 하세요',
      toastSent: '티켓 {n} 보냈어요 ✓ 다음은 티켓 {m}',
      toastSentLast: '티켓 {n} 보냈어요 ✓ 3장 모두 보냈어요!',
      toastAllCopied: '3장 링크와 멘트를 한꺼번에 복사했어요',
      toastCodeCopied: '추천 링크를 복사했어요 ✓',
      claim: '🎟️ 30% 할인권(7,000원)으로 오셨어요! 결제 후 주문번호를 넣으시면 할인권이 함께 확인됩니다.',
      done: '✅ 지인 {n}명 시작 완료 — 에볼브 톡 1개월 무료 연장 예정!',
      loading: '코드 준비 중…'
    },
    en: {
      title: '🎉 Done — congratulations! Send a 30% discount ticket (₩7,000) to just 3 close friends',
      perk: 'If even 1 friend starts, your Evolve Talk gets 1 month free!',
      ticket: 'Ticket {n}', off: '30% off', won: '₩7,000',
      copy: 'Copy', copied: 'Copied ✓', send: '💬 Send',
      main: '💬 Send via KakaoTalk · SMS',
      copyAll: 'Copy all 3 links', close: 'Close',
      note: '1 ticket = 1 friend · When a friend enters via this link, it is recorded as your referral.',
      msg: '🎉 Here is a 30% discount ticket (₩7,000) from Shorts Evolve!\nA ₩10,000 product for ₩7,000 — open this link to get your discount ticket 👇\n{url}',
      msgTitle: '🎉 30% discount ticket',
      toastCopied: 'Message copied — just paste it into KakaoTalk or SMS',
      toastSent: 'Ticket {n} sent ✓ Next: ticket {m}',
      toastSentLast: 'Ticket {n} sent ✓ All 3 sent!',
      toastAllCopied: 'All 3 links and messages copied',
      toastCodeCopied: 'Referral link copied ✓',
      claim: '🎟️ You arrived with a 30% discount ticket (₩7,000)! Enter your order number after payment and the ticket is confirmed with it.',
      done: '✅ {n} friend(s) started — your Evolve Talk 1-month free extension is on the way!',
      loading: 'Preparing your code…'
    },
    ja: {
      title: '🎉 完成おめでとうございます！親しい友人3名にだけ30%割引券（7,000ウォン）を贈りましょう',
      perk: '友人のうち1名だけでも始めれば、あなたのエボルブ トークが1か月無料延長！',
      ticket: 'チケット {n}', off: '30%オフ', won: '7,000ウォン',
      copy: 'コピー', copied: 'コピー済み ✓', send: '💬 送る',
      main: '💬 カカオ·SMSで今すぐ送る',
      copyAll: '3枚のリンクをまとめてコピー', close: '閉じる',
      note: 'チケット1枚 = 友人1名 · 友人がこのリンクから入るとあなたの紹介として記録されます。',
      msg: '🎉 ショーツエボルブ 30%割引券（7,000ウォン）です！\n10,000ウォンの商品が7,000ウォン — このリンクから割引チケットが開きます 👇\n{url}',
      msgTitle: '🎉 30%割引チケット',
      toastCopied: 'メッセージをコピーしました — カカオやSMSに貼り付けるだけ',
      toastSent: 'チケット{n}を送りました ✓ 次はチケット{m}',
      toastSentLast: 'チケット{n}を送りました ✓ 3枚すべて送信完了！',
      toastAllCopied: '3枚のリンクとメッセージをまとめてコピーしました',
      toastCodeCopied: '紹介リンクをコピーしました ✓',
      claim: '🎟️ 30%割引券（7,000ウォン）でお越しいただきました！決済後に注文番号を入力すると割引券が一緒に確認されます。',
      done: '✅ 友人{n}名が開始しました — エボルブ トーク1か月無料延長予定！',
      loading: 'コードを準備中…'
    },
    zh: {
      title: '🎉 完成啦，恭喜！把30%折扣券（7,000韩元）送给3位最亲近的朋友吧',
      perk: '只要有1位朋友开始，您的 Evolve Talk 就免费延长1个月！',
      ticket: '票券 {n}', off: '30% 折扣', won: '7,000韩元',
      copy: '复制', copied: '已复制 ✓', send: '💬 发送',
      main: '💬 立即通过 KakaoTalk·短信发送',
      copyAll: '一键复制3张链接', close: '关闭',
      note: '1张票券 = 1位朋友 · 朋友通过此链接进入后会自动记为您的推荐。',
      msg: '🎉 这是 Shorts Evolve 30%折扣券（7,000韩元）！\n10,000韩元的商品只要7,000韩元 — 点开此链接即可打开折扣票 👇\n{url}',
      msgTitle: '🎉 30%折扣券',
      toastCopied: '已复制文案 — 直接粘贴到 KakaoTalk 或短信即可',
      toastSent: '已发送票券 {n} ✓ 接下来是票券 {m}',
      toastSentLast: '已发送票券 {n} ✓ 3张全部发送完毕！',
      toastAllCopied: '已一次复制3张链接和文案',
      toastCodeCopied: '已复制推荐链接 ✓',
      claim: '🎟️ 您带着30%折扣券（7,000韩元）来了！付款后输入订单号，折扣券会一起确认。',
      done: '✅ 已有 {n} 位朋友开始 — Evolve Talk 将免费延长1个月！',
      loading: '正在准备代码…'
    },
    es: {
      title: '🎉 ¡Listo, felicidades! Envía una tarjeta de descuento del 30 % (7.000 ₩) solo a 3 amigos cercanos',
      perk: '¡Si solo 1 amigo empieza, tu Evolve Talk se amplía gratis 1 mes!',
      ticket: 'Ticket {n}', off: '30 % de desc.', won: '7.000 ₩',
      copy: 'Copiar', copied: 'Copiado ✓', send: '💬 Enviar',
      main: '💬 Enviar por KakaoTalk · SMS',
      copyAll: 'Copiar los 3 enlaces', close: 'Cerrar',
      note: '1 ticket = 1 amigo · Cuando tu amigo entra por este enlace, queda registrado como tu recomendado.',
      msg: '🎉 ¡Tienes una tarjeta de descuento del 30 % (7.000 ₩) de Shorts Evolve!\nUn producto de 10.000 ₩ por 7.000 ₩: abre este enlace para ver tu cupón 👇\n{url}',
      msgTitle: '🎉 Cupón de descuento del 30 %',
      toastCopied: 'Mensaje copiado: solo pégalo en KakaoTalk o SMS',
      toastSent: 'Ticket {n} enviado ✓ Siguiente: ticket {m}',
      toastSentLast: 'Ticket {n} enviado ✓ ¡Los 3 enviados!',
      toastAllCopied: 'Los 3 enlaces y mensajes copiados',
      toastCodeCopied: 'Enlace de recomendación copiado ✓',
      claim: '🎟️ ¡Llegaste con una tarjeta de descuento del 30 % (7.000 ₩)! Ingresa tu número de pedido tras pagar y el cupón se confirma contigo.',
      done: '✅ {n} amigo(s) empezaron: ¡tu Evolve Talk se amplía 1 mes gratis!',
      loading: 'Preparando tu código…'
    },
    fr: {
      title: '🎉 C\'est fait, félicitations ! Offrez un bon de réduction de 30 % (7 000 ₩) à seulement 3 proches',
      perk: 'Si un seul ami commence, votre Evolve Talk est prolongé gratuitement d\'un mois !',
      ticket: 'Ticket {n}', off: '−30 %', won: '7 000 ₩',
      copy: 'Copier', copied: 'Copié ✓', send: '💬 Envoyer',
      main: '💬 Envoyer par KakaoTalk · SMS',
      copyAll: 'Copier les 3 liens', close: 'Fermer',
      note: '1 ticket = 1 ami · Quand votre ami arrive par ce lien, il est enregistré comme votre filleul.',
      msg: '🎉 Voici un bon de réduction de 30 % (7 000 ₩) Shorts Evolve !\nUn produit à 10 000 ₩ pour 7 000 ₩ — ouvrez ce lien pour activer votre bon 👇\n{url}',
      msgTitle: '🎉 Bon de réduction de 30 %',
      toastCopied: 'Message copié — collez-le dans KakaoTalk ou un SMS',
      toastSent: 'Ticket {n} envoyé ✓ Ensuite : ticket {m}',
      toastSentLast: 'Ticket {n} envoyé ✓ Les 3 sont envoyés !',
      toastAllCopied: 'Les 3 liens et messages sont copiés',
      toastCodeCopied: 'Lien de parrainage copié ✓',
      claim: '🎟️ Vous arrivez avec un bon de réduction de 30 % (7 000 ₩) ! Saisissez votre numéro de commande après paiement pour confirmer le bon.',
      done: '✅ {n} ami(s) ont commencé — votre Evolve Talk est prolongé d\'un mois offert !',
      loading: 'Préparation du code…'
    },
    hi: {
      title: '🎉 पूरा हो गया, बधाई हो! सिर्फ़ 3 करीबी दोस्तों को 30% छूट टिकट (7,000 वॉन) भेजें',
      perk: 'सिर्फ़ 1 दोस्त के शुरू करने पर भी आपका Evolve Talk 1 महीने मुफ़्त बढ़ेगा!',
      ticket: 'टिकट {n}', off: '30% छूट', won: '7,000 वॉन',
      copy: 'कॉपी', copied: 'कॉपी हुआ ✓', send: '💬 भेजें',
      main: '💬 KakaoTalk · SMS से तुरंत भेजें',
      copyAll: 'तीनों लिंक एक साथ कॉपी करें', close: 'बंद करें',
      note: '1 टिकट = 1 दोस्त · दोस्त इस लिंक से आए तो आपके रेफ़रल के रूप में दर्ज होगा।',
      msg: '🎉 यह Shorts Evolve का 30% छूट टिकट (7,000 वॉन) है!\n10,000 वॉन का प्रोडक्ट सिर्फ़ 7,000 वॉन में — इस लिंक से छूट टिकट खुलेगा 👇\n{url}',
      msgTitle: '🎉 30% छूट टिकट',
      toastCopied: 'संदेश कॉपी हो गया — KakaoTalk या SMS में पेस्ट करें',
      toastSent: 'टिकट {n} भेजा ✓ अगला: टिकट {m}',
      toastSentLast: 'टिकट {n} भेजा ✓ तीनों भेज दिए!',
      toastAllCopied: 'तीनों लिंक और संदेश कॉपी हो गए',
      toastCodeCopied: 'रेफ़रल लिंक कॉपी हुआ ✓',
      claim: '🎟️ आप 30% छूट टिकट (7,000 वॉन) के साथ आए हैं! भुगतान के बाद ऑर्डर नंबर डालें, टिकट साथ में दर्ज होगा।',
      done: '✅ {n} दोस्त शुरू हो गए — Evolve Talk 1 महीना मुफ़्त बढ़ाया जाएगा!',
      loading: 'कोड तैयार हो रहा है…'
    },
    de: {
      title: '🎉 Fertig, herzlichen Glückwunsch! Schenke nur 3 engen Freunden einen 30%-Rabattgutschein (7.000 ₩)',
      perk: 'Wenn nur 1 Freund startet, wird dein Evolve Talk 1 Monat kostenlos verlängert!',
      ticket: 'Ticket {n}', off: '30 % Rabatt', won: '7.000 ₩',
      copy: 'Kopieren', copied: 'Kopiert ✓', send: '💬 Senden',
      main: '💬 Sofort per KakaoTalk · SMS senden',
      copyAll: 'Alle 3 Links kopieren', close: 'Schließen',
      note: '1 Ticket = 1 Freund · Wenn dein Freund über diesen Link kommt, wird er als deine Empfehlung gespeichert.',
      msg: '🎉 Hier ist ein 30%-Rabattgutschein (7.000 ₩) von Shorts Evolve!\nEin Produkt für 10.000 ₩ für nur 7.000 ₩ — über diesen Link öffnet sich dein Gutschein 👇\n{url}',
      msgTitle: '🎉 30%-Rabattgutschein',
      toastCopied: 'Nachricht kopiert – einfach in KakaoTalk oder SMS einfügen',
      toastSent: 'Ticket {n} gesendet ✓ Weiter mit Ticket {m}',
      toastSentLast: 'Ticket {n} gesendet ✓ Alle 3 versendet!',
      toastAllCopied: 'Alle 3 Links und Nachrichten kopiert',
      toastCodeCopied: 'Empfehlungslink kopiert ✓',
      claim: '🎟️ Du bist mit einem 30%-Rabattgutschein (7.000 ₩) gekommen! Gib nach der Zahlung deine Bestellnummer ein, dann wird der Gutschein bestätigt.',
      done: '✅ {n} Freund(e) gestartet – dein Evolve Talk wird 1 Monat gratis verlängert!',
      loading: 'Code wird vorbereitet…'
    },
    ar: {
      title: '🎉 تم الإنجاز، مبروك! أرسل بطاقة خصم 30% (7,000 وون) إلى 3 أصدقاء مقربين فقط',
      perk: 'يكفي أن يبدأ صديق واحد فقط ليتم تمديد Evolve Talk شهرًا مجانًا!',
      ticket: 'تذكرة {n}', off: 'خصم 30%', won: '7,000 وون',
      copy: 'نسخ', copied: 'تم النسخ ✓', send: '💬 إرسال',
      main: '💬 أرسل عبر KakaoTalk · الرسائل النصية',
      copyAll: 'نسخ الروابط الثلاثة معًا', close: 'إغلاق',
      note: 'تذكرة واحدة = صديق واحد · عند دخول صديقك عبر هذا الرابط يُسجَّل كإحالة خاصة بك.',
      msg: '🎉 هذه بطاقة خصم 30% (7,000 وون) من Shorts Evolve!\nمنتج بـ10,000 وون بسعر 7,000 وون — افتح هذا الرابط لتحصل على تذكرتك 👇\n{url}',
      msgTitle: '🎉 بطاقة خصم 30%',
      toastCopied: 'تم نسخ الرسالة — الصقها في KakaoTalk أو الرسائل النصية',
      toastSent: 'تم إرسال التذكرة {n} ✓ التالية: التذكرة {m}',
      toastSentLast: 'تم إرسال التذكرة {n} ✓ أُرسلت الثلاث!',
      toastAllCopied: 'تم نسخ الروابط الثلاثة والرسائل معًا',
      toastCodeCopied: 'تم نسخ رابط الإحالة ✓',
      claim: '🎟️ لقد وصلت ببطاقة خصم 30% (7,000 وون)! أدخل رقم الطلب بعد الدفع وسيتم تأكيد البطاقة معه.',
      done: '✅ بدأ {n} من الأصدقاء — سيتم تمديد Evolve Talk شهرًا مجانًا!',
      loading: 'جارٍ تجهيز الرمز…'
    },
    pt: {
      title: '🎉 Pronto, parabéns! Envie um cupom de 30% de desconto (₩7.000) só para 3 amigos próximos',
      perk: 'Basta 1 amigo começar para seu Evolve Talk ganhar +1 mês grátis!',
      ticket: 'Ingresso {n}', off: '30% off', won: '₩7.000',
      copy: 'Copiar', copied: 'Copiado ✓', send: '💬 Enviar',
      main: '💬 Enviar pelo KakaoTalk · SMS',
      copyAll: 'Copiar os 3 links', close: 'Fechar',
      note: '1 ingresso = 1 amigo · Quando seu amigo entra por este link, fica registrado como sua indicação.',
      msg: '🎉 Aqui está um cupom de 30% de desconto (₩7.000) do Shorts Evolve!\nUm produto de ₩10.000 por ₩7.000 — abra este link para ver seu cupom 👇\n{url}',
      msgTitle: '🎉 Cupom de 30% de desconto',
      toastCopied: 'Mensagem copiada — é só colar no KakaoTalk ou SMS',
      toastSent: 'Ingresso {n} enviado ✓ Próximo: ingresso {m}',
      toastSentLast: 'Ingresso {n} enviado ✓ Todos os 3 enviados!',
      toastAllCopied: 'Os 3 links e mensagens foram copiados',
      toastCodeCopied: 'Link de indicação copiado ✓',
      claim: '🎟️ Você chegou com um cupom de 30% (₩7.000)! Digite o número do pedido após o pagamento para confirmar o cupom.',
      done: '✅ {n} amigo(s) começaram — seu Evolve Talk ganha +1 mês grátis!',
      loading: 'Preparando o código…'
    },
    it: {
      title: '🎉 Fatto, complimenti! Regala un buono sconto del 30% (7.000 ₩) solo a 3 amici stretti',
      perk: 'Basta che 1 amico inizi e il tuo Evolve Talk si estende gratis per 1 mese!',
      ticket: 'Biglietto {n}', off: '30% di sconto', won: '7.000 ₩',
      copy: 'Copia', copied: 'Copiato ✓', send: '💬 Invia',
      main: '💬 Invia subito con KakaoTalk · SMS',
      copyAll: 'Copia tutti e 3 i link', close: 'Chiudi',
      note: '1 biglietto = 1 amico · Quando l\'amico entra da questo link viene registrato come tuo referral.',
      msg: '🎉 Ecco un buono sconto del 30% (7.000 ₩) di Shorts Evolve!\nUn prodotto da 10.000 ₩ a 7.000 ₩ — apri questo link per il tuo buono 👇\n{url}',
      msgTitle: '🎉 Buono sconto del 30%',
      toastCopied: 'Messaggio copiato: incollalo in KakaoTalk o SMS',
      toastSent: 'Biglietto {n} inviato ✓ Prossimo: biglietto {m}',
      toastSentLast: 'Biglietto {n} inviato ✓ Inviati tutti e 3!',
      toastAllCopied: 'Copiati i 3 link e i messaggi',
      toastCodeCopied: 'Link di invito copiato ✓',
      claim: '🎟️ Sei arrivato con un buono sconto del 30% (7.000 ₩)! Inserisci il numero d\'ordine dopo il pagamento per confermare il buono.',
      done: '✅ {n} amico/i hanno iniziato: il tuo Evolve Talk si estende 1 mese gratis!',
      loading: 'Preparazione del codice…'
    },
    th: {
      title: '🎉 เสร็จแล้ว ยินดีด้วย! ส่งคูปองส่วนลด 30% (7,000 วอน) ให้เพื่อนสนิทเพียง 3 คน',
      perk: 'แค่เพื่อน 1 คนเริ่มใช้ Evolve Talk ของคุณก็ต่อฟรี 1 เดือน!',
      ticket: 'ตั๋ว {n}', off: 'ลด 30%', won: '7,000 วอน',
      copy: 'คัดลอก', copied: 'คัดลอกแล้ว ✓', send: '💬 ส่ง',
      main: '💬 ส่งทาง KakaoTalk · SMS ทันที',
      copyAll: 'คัดลอกทั้ง 3 ลิงก์', close: 'ปิด',
      note: '1 ตั๋ว = 1 เพื่อน · เมื่อเพื่อนเข้ามาผ่านลิงก์นี้จะบันทึกเป็นการแนะนำของคุณ',
      msg: '🎉 นี่คือคูปองส่วนลด 30% (7,000 วอน) จาก Shorts Evolve!\nสินค้าราคา 10,000 วอน เหลือ 7,000 วอน — เปิดลิงก์นี้เพื่อรับตั๋วส่วนลด 👇\n{url}',
      msgTitle: '🎉 ตั๋วส่วนลด 30%',
      toastCopied: 'คัดลอกข้อความแล้ว — แค่วางใน KakaoTalk หรือ SMS',
      toastSent: 'ส่งตั๋ว {n} แล้ว ✓ ต่อไป: ตั๋ว {m}',
      toastSentLast: 'ส่งตั๋ว {n} แล้ว ✓ ส่งครบทั้ง 3 ใบ!',
      toastAllCopied: 'คัดลอกทั้ง 3 ลิงก์และข้อความแล้ว',
      toastCodeCopied: 'คัดลอกลิงก์แนะนำแล้ว ✓',
      claim: '🎟️ คุณมาพร้อมคูปองส่วนลด 30% (7,000 วอน)! หลังชำระเงินใส่เลขที่คำสั่งซื้อ คูปองจะถูกยืนยันพร้อมกัน',
      done: '✅ เพื่อน {n} คนเริ่มแล้ว — Evolve Talk จะต่อฟรี 1 เดือน!',
      loading: 'กำลังเตรียมรหัส…'
    },
    id: {
      title: '🎉 Selesai, selamat! Kirim kupon diskon 30% (₩7.000) hanya untuk 3 teman dekat',
      perk: 'Cukup 1 teman mulai, Evolve Talk Anda diperpanjang gratis 1 bulan!',
      ticket: 'Tiket {n}', off: 'Diskon 30%', won: '₩7.000',
      copy: 'Salin', copied: 'Tersalin ✓', send: '💬 Kirim',
      main: '💬 Kirim lewat KakaoTalk · SMS',
      copyAll: 'Salin ketiga tautan', close: 'Tutup',
      note: '1 tiket = 1 teman · Saat teman masuk lewat tautan ini, tercatat sebagai referal Anda.',
      msg: '🎉 Ini kupon diskon 30% (₩7.000) dari Shorts Evolve!\nProduk ₩10.000 jadi ₩7.000 — buka tautan ini untuk tiket diskon Anda 👇\n{url}',
      msgTitle: '🎉 Tiket diskon 30%',
      toastCopied: 'Pesan tersalin — tinggal tempel di KakaoTalk atau SMS',
      toastSent: 'Tiket {n} terkirim ✓ Berikutnya: tiket {m}',
      toastSentLast: 'Tiket {n} terkirim ✓ Ketiganya terkirim!',
      toastAllCopied: 'Ketiga tautan dan pesan tersalin',
      toastCodeCopied: 'Tautan referal tersalin ✓',
      claim: '🎟️ Anda datang dengan kupon diskon 30% (₩7.000)! Masukkan nomor pesanan setelah pembayaran, kupon ikut dikonfirmasi.',
      done: '✅ {n} teman mulai — Evolve Talk Anda diperpanjang gratis 1 bulan!',
      loading: 'Menyiapkan kode…'
    },
    vi: {
      title: '🎉 Xong rồi, chúc mừng! Gửi phiếu giảm giá 30% (7.000 ₩) cho đúng 3 người bạn thân',
      perk: 'Chỉ cần 1 người bạn bắt đầu, Evolve Talk của bạn được gia hạn miễn phí 1 tháng!',
      ticket: 'Vé {n}', off: 'Giảm 30%', won: '7.000 ₩',
      copy: 'Sao chép', copied: 'Đã chép ✓', send: '💬 Gửi',
      main: '💬 Gửi ngay qua KakaoTalk · SMS',
      copyAll: 'Sao chép cả 3 liên kết', close: 'Đóng',
      note: '1 vé = 1 người bạn · Khi bạn bè vào qua liên kết này sẽ được ghi nhận là người bạn giới thiệu.',
      msg: '🎉 Đây là phiếu giảm giá 30% (7.000 ₩) từ Shorts Evolve!\nSản phẩm 10.000 ₩ chỉ còn 7.000 ₩ — mở liên kết này để nhận vé giảm giá 👇\n{url}',
      msgTitle: '🎉 Vé giảm giá 30%',
      toastCopied: 'Đã sao chép lời nhắn — chỉ cần dán vào KakaoTalk hoặc SMS',
      toastSent: 'Đã gửi vé {n} ✓ Tiếp theo: vé {m}',
      toastSentLast: 'Đã gửi vé {n} ✓ Đã gửi cả 3 vé!',
      toastAllCopied: 'Đã sao chép cả 3 liên kết và lời nhắn',
      toastCodeCopied: 'Đã sao chép liên kết giới thiệu ✓',
      claim: '🎟️ Bạn đã đến với phiếu giảm giá 30% (7.000 ₩)! Sau khi thanh toán, nhập số đơn hàng để phiếu được xác nhận.',
      done: '✅ {n} người bạn đã bắt đầu — Evolve Talk của bạn được gia hạn miễn phí 1 tháng!',
      loading: 'Đang chuẩn bị mã…'
    },
    nl: {
      title: '🎉 Klaar, gefeliciteerd! Stuur een 30%-kortingsvoucher (₩7.000) naar alleen 3 goede vrienden',
      perk: 'Als maar 1 vriend start, wordt je Evolve Talk 1 maand gratis verlengd!',
      ticket: 'Ticket {n}', off: '30% korting', won: '₩7.000',
      copy: 'Kopiëren', copied: 'Gekopieerd ✓', send: '💬 Versturen',
      main: '💬 Direct via KakaoTalk · sms sturen',
      copyAll: 'Alle 3 links kopiëren', close: 'Sluiten',
      note: '1 ticket = 1 vriend · Als je vriend via deze link komt, wordt hij als jouw aanbeveling geregistreerd.',
      msg: '🎉 Hier is een 30%-kortingsvoucher (₩7.000) van Shorts Evolve!\nEen product van ₩10.000 voor ₩7.000 — open deze link voor je kortingsticket 👇\n{url}',
      msgTitle: '🎉 30%-kortingsvoucher',
      toastCopied: 'Bericht gekopieerd — plak het in KakaoTalk of sms',
      toastSent: 'Ticket {n} verstuurd ✓ Volgende: ticket {m}',
      toastSentLast: 'Ticket {n} verstuurd ✓ Alle 3 verstuurd!',
      toastAllCopied: 'Alle 3 links en berichten gekopieerd',
      toastCodeCopied: 'Aanbevelingslink gekopieerd ✓',
      claim: '🎟️ Je bent gekomen met een 30%-kortingsvoucher (₩7.000)! Vul na betaling je bestelnummer in, dan wordt de voucher bevestigd.',
      done: '✅ {n} vriend(en) gestart — je Evolve Talk wordt 1 maand gratis verlengd!',
      loading: 'Code wordt voorbereid…'
    }
  };

  var CSS = [
    '.sea-mask{position:fixed;inset:0;z-index:130;background:rgba(7,10,28,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:flex-end;justify-content:center;opacity:0;pointer-events:none;transition:opacity .18s ease}',
    '.sea-mask.on{opacity:1;pointer-events:auto}',
    '.sea-sheet{position:relative;width:100%;max-width:440px;max-height:92dvh;overflow-y:auto;overscroll-behavior:contain;background:linear-gradient(180deg,#FFFFFF 0%,#FFF9EC 100%);color:#17203A;border-radius:26px 26px 0 0;padding:18px 14px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -20px 60px rgba(0,0,0,.35);transform:translateY(18px);transition:transform .22s cubic-bezier(.2,.8,.2,1);text-align:center;box-sizing:border-box}',
    '.sea-mask.on .sea-sheet{transform:translateY(0)}',
    '@media(min-width:560px){.sea-mask{align-items:center;padding:20px}.sea-sheet{border-radius:28px}}',
    '.sea-x{position:absolute;top:10px;inset-inline-end:10px;width:34px;height:34px;border-radius:50%;border:1px solid #E6D9B8;background:#fff;color:#6B5A2B;font-size:18px;line-height:1;cursor:pointer}',
    '.sea-burst{font-size:32px;line-height:1;margin:2px 0 4px}',
    '.sea-title{margin:0 4px;font-size:17px;line-height:1.42;font-weight:900;letter-spacing:-.01em;word-break:keep-all}',
    '.sea-perk{display:inline-block;margin:10px 0 0;padding:8px 12px;border-radius:14px;background:linear-gradient(135deg,#FFE9A8,#FFD35E);color:#5A3E00;font-size:12.8px;font-weight:900;line-height:1.38;word-break:keep-all}',
    '.sea-done{margin:8px 0 0;font-size:12.5px;font-weight:900;color:#0E7A4E;line-height:1.4}',
    '.sea-tks{display:flex;flex-direction:column;gap:8px;margin:13px 0 12px;text-align:start}',
    '.sea-tk{position:relative;display:flex;align-items:center;gap:8px;padding:9px 10px 9px 13px;border-radius:16px;background:linear-gradient(135deg,#FFF0BE,#FFD35E);border:1.5px dashed #D8A600}',
    '.sea-tk::before,.sea-tk::after{content:"";position:absolute;width:14px;height:14px;border-radius:50%;background:#FFFDF7;top:50%;transform:translateY(-50%)}',
    '.sea-tk::before{left:-8px}.sea-tk::after{right:-8px}',
    '.sea-tk-l{flex:1;min-width:0}',
    '.sea-tk-n{display:block;font-size:11.5px;font-weight:900;color:#7A5A00;letter-spacing:.02em}',
    '.sea-tk-c{display:block;margin-top:1px;padding:0;border:0;background:transparent;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:17px;font-weight:900;color:#2B1E00;letter-spacing:.07em;cursor:pointer;text-align:start}',
    '.sea-tk-m{display:block;font-size:11px;font-weight:800;color:#6B5200;line-height:1.35}',
    '.sea-tk-u{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;font-weight:700;color:#7A5A00;opacity:.9}',
    '.sea-tk-b{display:flex;flex-direction:column;gap:4px;flex:none}',
    '.sea-sbtn{min-height:30px;padding:4px 9px;border-radius:10px;border:1px solid rgba(122,90,0,.35);background:rgba(255,255,255,.7);color:#4A3600;font-size:11.5px;font-weight:900;cursor:pointer;white-space:nowrap;font-family:inherit}',
    '.sea-main{width:100%;min-height:54px;border:0;border-radius:16px;background:#FEE500;color:#3B1E1E;font-size:15.5px;font-weight:900;letter-spacing:-.01em;cursor:pointer;box-shadow:0 10px 22px rgba(216,166,0,.35);padding:10px 12px;font-family:inherit}',
    '.sea-main:active{transform:scale(.99)}',
    '.sea-copyall{display:block;margin:9px auto 0;border:0;background:none;color:#5F6F92;font-size:12px;font-weight:800;text-decoration:underline;cursor:pointer;padding:6px 8px;font-family:inherit}',
    '.sea-note{margin:8px 4px 0;font-size:11.5px;line-height:1.5;color:#7A86A0;word-break:keep-all}',
    '.sea-close{width:100%;min-height:44px;margin-top:8px;border-radius:14px;border:1px solid #E4E7F0;background:transparent;color:#55617A;font-size:13px;font-weight:800;cursor:pointer;font-family:inherit}',
    '.sea-toast{position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));transform:translate(-50%,14px);z-index:150;max-width:90vw;padding:11px 16px;border-radius:18px;background:rgba(12,20,40,.94);color:#fff;font-size:12.8px;font-weight:800;text-align:center;line-height:1.4;box-shadow:0 12px 30px rgba(0,0,0,.3);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}',
    '.sea-toast.on{opacity:1;transform:translate(-50%,0)}',
    '.sea-claim{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translate(-50%,14px);z-index:140;width:calc(100% - 24px);max-width:420px;display:flex;align-items:center;gap:8px;padding:11px 12px;border-radius:16px;background:#FFF6D6;border:1.5px solid #E9BE2F;color:#4A3600;font-size:12.8px;font-weight:800;line-height:1.4;box-shadow:0 12px 30px rgba(0,0,0,.18);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;text-align:start;box-sizing:border-box}',
    '.sea-claim.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}',
    '.sea-claim button{flex:none;border:0;background:rgba(0,0,0,.08);border-radius:999px;width:28px;height:28px;font-size:14px;cursor:pointer;color:#4A3600}'
  ].join('');

  var state = { code: '', verified: false, friends: 0, lang: 'ko', page: 'crystal', linkBase: '', sent: {}, stats: null };
  var waitTimer = 0, pending = null, toastTimer = 0;

  function $(id) { return document.getElementById(id); }
  function normLang(v) {
    var s = String(v == null ? '' : v).toLowerCase().replace(/_/g, '-').split('-')[0];
    return LANGS.indexOf(s) > -1 ? s : '';
  }
  function detectLang() {
    var l = normLang(state.lang);
    if (l) return l;
    try { l = normLang(localStorage.getItem('se_lang_manual')); if (l) return l; } catch (e) {}
    l = normLang(document.documentElement.getAttribute('lang'));
    if (l) return l;
    try { l = normLang((navigator.languages && navigator.languages[0]) || navigator.language); if (l) return l; } catch (e) {}
    return 'ko';
  }
  function S() { return L[state.lang] || L.en || L.ko; }
  function fill(s, n, m) { return String(s == null ? '' : s).replace(/\{n\}/g, String(n)).replace(/\{m\}/g, String(m)); }
  function readJSON(k) { try { var o = JSON.parse(localStorage.getItem(k) || 'null'); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  function writeJSON(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  /* ── 🎁 친구 VIP(0원 선물) 가드 (2026-12-29) ──
     · 0원 선물 손님에게는 「지인 3명 30% 할인권」 팝업도, /ambassador/issue 코드 발급도 0건
     · 일반 유료 결제 고객(PAID 기록이 vip 아님)은 기존처럼 정상 동작 */
  function friendVipActive() {
    try { if (Date.now() > new Date(2026, 11, 31, 23, 59, 59, 999).getTime()) return false; } catch (e) {}
    try { var fv = readJSON('se_friend_vip_v1'); if (fv && fv.token) return true; } catch (e) {}
    try { if (String(new URLSearchParams(location.search).get('vip') || '').toLowerCase() === 'friend') return true; } catch (e) {}
    try {
      var keys = ['se_crystal_paid_v1', 'se_live_paid_v1', 'se_logo_paid_v1'];
      for (var i = 0; i < keys.length; i++) {
        var o = readJSON(keys[i]);
        if (o && (o.vip === true || o.friend === true || /^SEVIP/i.test(String(o.orderNo || '')))) return true;
      }
    } catch (e) {}
    return false;
  }
  function postJSON(url, body, cb) {
    try {
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (j) { cb && cb(j); })
        .catch(function () { cb && cb(null); });
    } catch (e) { cb && cb(null); }
  }

  /* ── 스타일 주입 ── */
  function injectCss() {
    if ($('seAmbCss')) return;
    var st = document.createElement('style');
    st.id = 'seAmbCss';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 토스트 ── */
  function toast(msg) {
    if (!msg) return;
    injectCss();
    var el = $('seAmbToast');
    if (!el) { el = document.createElement('div'); el.id = 'seAmbToast'; el.className = 'sea-toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add('on');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, 3600);
  }

  /* ── 클립보드 (복붙 멘트 자동 복사) ── */
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-999px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { ta.setSelectionRange(0, text.length); } catch (e) {}
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }
  function copyText(text, cb) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { cb && cb(true); }, function () { cb && cb(legacyCopy(text)); });
        return;
      }
    } catch (e) {}
    cb && cb(legacyCopy(text));
  }

  /* ── 추천 링크 ── */
  function defaultBase(page) {
    var o = (location.protocol === 'http:' || location.protocol === 'https:') ? location.origin : 'https://shortsevolve.com';
    if (page === 'logo') return o + '/logo/';
    return o + '/crystal/';
  }
  function ticketUrl(code, n) {
    var base = state.linkBase || defaultBase(state.page);
    return base + (base.indexOf('?') > -1 ? '&' : '?') + 'ref=' + encodeURIComponent(code) + '&t=30&k=' + n;
  }
  function shortLink(code) {
    var base = state.linkBase || defaultBase(state.page);
    return String(base).replace(/^https?:\/\//, '') + (base.indexOf('?') > -1 ? '&' : '?') + 'ref=' + code;
  }
  function msgFor(code, n) {
    return fill(S().msg, 0, 0).replace('{url}', ticketUrl(code, n));
  }

  /* ── 추천 코드 확보 ──
     · localStorage 에 이미 있으면 그대로
     · 없으면 결제 기록(se_crystal_paid_v1 · se_live_paid_v1 · se_logo_paid_v1)의 서명 토큰 또는 내 크리스탈 명함으로 Worker 가 발급
     · 증빙이 없으면(다른 기기에서 결제 등) 이 기기에서 만든 코드(AMB+5자리)를 Worker 에 등록해 사용 */
  function cachedCode() {
    var o = readJSON(CODE_KEY);
    if (o && CODE_RE.test(String(o.code || ''))) return o;
    return null;
  }
  function genLocalCode() {
    var A = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', s = 'AMB';
    try {
      var a = new Uint8Array(5);
      if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
      for (var i = 0; i < 5; i++) s += A.charAt(a[i] % A.length);
    } catch (e) {
      for (var j = 0; j < 5; j++) s += A.charAt(Math.floor(Math.random() * A.length));
    }
    return s;
  }
  function paidProof() {
    var keys = [['se_crystal_paid_v1', 'crystal'], ['se_live_paid_v1', 'talk'], ['se_logo_paid_v1', 'logo']];
    var best = null;
    for (var i = 0; i < keys.length; i++) {
      var o = readJSON(keys[i][0]);
      if (o && o.orderNo && o.token && (!best || (o.ts || 0) > (best.ts || 0))) best = { orderNo: String(o.orderNo), token: String(o.token), product: keys[i][1], ts: o.ts || 0 };
    }
    return best;
  }
  function saveCode(code, extra) {
    var rec = Object.assign({ code: code, ts: Date.now() }, extra || {});
    writeJSON(CODE_KEY, rec);
    state.code = code;
    return rec;
  }
  function ensureCode(cb) {
    var cur = cachedCode();
    if (cur && !cur.local) { state.code = cur.code; state.verified = !!cur.verified; cb && cb(cur.code); return; }
    var proof = paidProof();
    var body = null;
    if (cur) {
      /* 로컬 코드가 이미 있으면 — 결제 증빙이 생겼을 때만 verified 승격 시도 */
      if (!proof) { state.code = cur.code; cb && cb(cur.code); return; }
      body = { code: cur.code, orderNo: proof.orderNo, token: proof.token, product: proof.product };
    } else if (proof) {
      body = { orderNo: proof.orderNo, token: proof.token, product: proof.product };
    } else {
      var own = readJSON('se_crystal_own_v1');
      if (own && own.id) body = { cardId: String(own.id), product: 'crystal' };
      else body = { code: genLocalCode(), product: (state.page === 'logo' ? 'logo' : (state.page === 'talk' ? 'talk' : 'crystal')) };
    }
    postJSON(API + '/ambassador/issue', body, function (j) {
      if (j && j.ok && j.code && CODE_RE.test(String(j.code))) {
        var rec = saveCode(j.code, { verified: !!j.verified, product: j.product || body.product || '', local: !j.verified });
        state.verified = !!j.verified;
        state.friends = Number(j.friends) || 0;
        state.stats = { friends: state.friends, reward: j.reward || null, visits: Number(j.visits) || 0 };
        cb && cb(rec.code);
        return;
      }
      var fallback = (cur && cur.code) || body.code || genLocalCode();
      saveCode(fallback, { verified: false, local: true });
      cb && cb(fallback);
    });
  }
  function sentMap() { var o = readJSON(SENT_KEY); return (o && typeof o === 'object') ? o : {}; }
  function markSent(code, n) {
    var all = sentMap(); var arr = Array.isArray(all[code]) ? all[code] : [];
    if (arr.indexOf(n) < 0) arr.push(n);
    all[code] = arr; writeJSON(SENT_KEY, all);
  }

  /* ── 팝업 DOM ── */
  function buildModal() {
    injectCss();
    if ($('seAmbMask')) return;
    var mask = document.createElement('div');
    mask.id = 'seAmbMask';
    mask.className = 'sea-mask';
    mask.setAttribute('role', 'dialog');
    mask.setAttribute('aria-modal', 'true');
    mask.setAttribute('aria-labelledby', 'seAmbTitle');
    mask.innerHTML =
      '<div class="sea-sheet" id="seAmbSheet">' +
        '<button type="button" class="sea-x" id="seAmbX" aria-label="Close">×</button>' +
        '<div class="sea-burst" aria-hidden="true">🎊</div>' +
        '<h3 class="sea-title" id="seAmbTitle"></h3>' +
        '<p class="sea-perk" id="seAmbPerk"></p>' +
        '<p class="sea-done" id="seAmbDone" hidden></p>' +
        '<div class="sea-tks" id="seAmbTks"></div>' +
        '<button type="button" class="sea-main" id="seAmbMain"></button>' +
        '<button type="button" class="sea-copyall" id="seAmbCopyAll"></button>' +
        '<p class="sea-note" id="seAmbNote"></p>' +
        '<button type="button" class="sea-close" id="seAmbClose"></button>' +
      '</div>';
    document.body.appendChild(mask);
    mask.addEventListener('click', function (e) { if (e.target === mask) close(); });
    $('seAmbX').addEventListener('click', close);
    $('seAmbClose').addEventListener('click', close);
    $('seAmbMain').addEventListener('click', function () { sendTicket(nextTicket()); });
    $('seAmbCopyAll').addEventListener('click', copyAll);
    $('seAmbTks').addEventListener('click', function (e) {
      var c = e.target.closest ? e.target.closest('[data-sea-copy]') : null;
      if (c) { var n1 = parseInt(c.getAttribute('data-sea-copy'), 10); copyTicketCode(n1); return; }
      var ct = e.target.closest ? e.target.closest('[data-sea-code]') : null;
      if (ct) { var n2 = parseInt(ct.getAttribute('data-sea-code'), 10); copyTicketLink(n2); return; }
      var s = e.target.closest ? e.target.closest('[data-sea-send]') : null;
      if (s) { var n3 = parseInt(s.getAttribute('data-sea-send'), 10); sendTicket(n3); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && $('seAmbMask') && $('seAmbMask').classList.contains('on')) close();
    });
  }

  function paint() {
    buildModal();
    var d = S();
    var sheet = $('seAmbSheet');
    if (sheet) sheet.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
    $('seAmbTitle').textContent = d.title;
    $('seAmbPerk').textContent = d.perk;
    $('seAmbMain').textContent = d.main;
    $('seAmbCopyAll').textContent = d.copyAll;
    $('seAmbNote').textContent = d.note;
    $('seAmbClose').textContent = d.close;
    $('seAmbX').setAttribute('aria-label', d.close);
    var doneEl = $('seAmbDone');
    if (state.friends >= 1) { doneEl.hidden = false; doneEl.textContent = fill(d.done, state.friends, 0); } else { doneEl.hidden = true; doneEl.textContent = ''; }

    var box = $('seAmbTks');
    var sent = state.code ? (sentMap()[state.code] || []) : [];
    var host = '';
    var html = '';
    for (var n = 1; n <= TICKETS; n++) {
      var code = state.code || d.loading;
      var isSent = sent.indexOf(n) > -1;
      html +=
        '<div class="sea-tk" data-tk="' + n + '">' +
          '<div class="sea-tk-l">' +
            '<span class="sea-tk-n">' + fill(d.ticket, n, 0) + (isSent ? ' ✓' : '') + '</span>' +
            '<button type="button" class="sea-tk-c" data-sea-code="' + n + '" title="' + (state.lang === 'ar' ? 'نسخ الرابط' : (d.copy || 'Copy')) + '">' + code + '</button>' +
            '<span class="sea-tk-m">' + d.off + ' · ' + d.won + '</span>' +
            (state.code ? '<span class="sea-tk-u">' + shortLink(state.code) + '&amp;k=' + n + '</span>' : '') +
          '</div>' +
          '<div class="sea-tk-b">' +
            '<button type="button" class="sea-sbtn" data-sea-copy="' + n + '">' + d.copy + '</button>' +
            '<button type="button" class="sea-sbtn" data-sea-send="' + n + '">' + d.send + '</button>' +
          '</div>' +
        '</div>';
    }
    box.innerHTML = html;
  }

  function refreshStats() {
    if (!state.code) return;
    try {
      fetch(API + '/ambassador/stats?code=' + encodeURIComponent(state.code))
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (j) {
          if (j && j.ok && j.exists) {
            state.friends = Number(j.friends) || 0;
            state.stats = j;
            var doneEl = $('seAmbDone');
            if (doneEl) {
              if (state.friends >= 1) { doneEl.hidden = false; doneEl.textContent = fill(S().done, state.friends, 0); }
              else { doneEl.hidden = true; }
            }
          }
        })
        .catch(function () {});
    } catch (e) {}
  }

  function nextTicket() {
    var sent = state.code ? (sentMap()[state.code] || []) : [];
    for (var n = 1; n <= TICKETS; n++) if (sent.indexOf(n) < 0) return n;
    return 1;
  }

  function copyTicketLink(n) {
    if (!state.code) { toast(S().loading); return; }
    copyText(ticketUrl(state.code, n), function (ok) { toast(ok ? S().toastCodeCopied : S().toastCopied); });
  }
  function copyTicketCode(n) {
    /* 코드를 누르면 링크를 복사 — 같은 동작 */
    copyTicketLink(n);
  }

  function afterSendToast(n) {
    var d = S();
    var sent = state.code ? (sentMap()[state.code] || []) : [];
    var remaining = 0;
    for (var i = 1; i <= TICKETS; i++) if (sent.indexOf(i) < 0) remaining++;
    if (remaining === 0 || sent.length >= TICKETS) toast(fill(d.toastSentLast, n, n));
    else toast(fill(d.toastSent, n, nextTicket()));
  }

  function sendTicket(n) {
    if (!state.code) { toast(S().loading); return; }
    n = n || 1;
    var d = S();
    var url = ticketUrl(state.code, n);
    var text = msgFor(state.code, n);
    copyText(text, function () {});          /* 원클릭 복붙 멘트 자동 복사 */
    markSent(state.code, n);
    paint();
    if (navigator.share) {
      try {
        navigator.share({ title: d.msgTitle, text: text }).then(function () {
          afterSendToast(n);
        }, function (err) {
          if (err && err.name === 'AbortError') return;
          toast(d.toastCopied);
        });
        toast(d.toastCopied);
        return;
      } catch (e) { /* share 실패 → 복사됨 안내 */ }
    }
    toast(d.toastCopied);
    void url;
  }

  function copyAll() {
    if (!state.code) { toast(S().loading); return; }
    var parts = [];
    for (var n = 1; n <= TICKETS; n++) parts.push(fill(S().ticket, n, 0) + '\n' + msgFor(state.code, n));
    copyText(parts.join('\n\n'), function () { toast(S().toastAllCopied); });
    for (var m = 1; m <= TICKETS; m++) markSent(state.code, m);
    paint();
  }

  /* ── 열기/닫기 ── */
  function open(opts) {
    if (friendVipActive()) return;   /* 🎁 친구 VIP(0원 선물) — 유료 앰배서더 팝업·/ambassador/issue 0건 (이중 가드) */
    opts = opts || {};
    state.page = opts.page || state.page || 'crystal';
    if (opts.lang) state.lang = normLang(opts.lang) || state.lang;
    state.lang = detectLang();
    state.linkBase = opts.linkBase || defaultBase(state.page);
    buildModal();
    paint();
    $('seAmbMask').classList.add('on');
    try { document.body.style.overflow = 'hidden'; } catch (e) {}
    ensureCode(function (code) {
      paint();
      if (code) refreshStats();
    });
  }

  function close() {
    var m = $('seAmbMask');
    if (m) m.classList.remove('on');
    try { document.body.style.overflow = ''; } catch (e) {}
  }

  /* ── 완료 직후 자동 노출 ──
     · wait: '#resModal' → 그 요소의 class="open" 이 사라진 뒤에 연다 (크리스탈 결과 모달 닫으면)
     · waitHidden: '#payModal' → hidden 이 될 때까지 기다린다 (에볼브 톡 구독 완료 모달 닫으면)
     · 없으면 delay(기본 600ms) 뒤 연다 (로고 주문 완료 패널) */
  function celebrate(opts) {
    if (friendVipActive()) { pending = null; if (waitTimer) { clearInterval(waitTimer); waitTimer = 0; } return; }
    opts = opts || {};
    pending = opts;
    if (waitTimer) { clearInterval(waitTimer); waitTimer = 0; }
    if (opts.wait || opts.waitHidden) {
      var check = function () {
        var el = document.querySelector(opts.wait || opts.waitHidden);
        var isOpen = false;
        if (el) isOpen = opts.wait ? el.classList.contains('open') : !el.hidden;
        if (!isOpen) { clearInterval(waitTimer); waitTimer = 0; var p = pending; pending = null; if (p) open(p); }
      };
      waitTimer = setInterval(check, 250);
      return;
    }
    setTimeout(function () { open(opts); }, opts.delay == null ? 600 : opts.delay);
  }

  /* ── 지인이 티켓 링크(?ref=AMB…&t=30)로 들어오면 추천인 방문 기록 + 안내 바 ── */
  function claimCheck() {
    try {
      var q = new URLSearchParams(location.search);
      var ref = String(q.get('ref') || '').trim().toUpperCase();
      if (!CODE_RE.test(ref)) return;
      var lang = detectLang();
      var k = String(q.get('k') || '');
      var sk = 'se_amb_visited_' + ref;
      var first = true;
      try { if (sessionStorage.getItem(sk) === '1') first = false; else sessionStorage.setItem(sk, '1'); } catch (e) {}
      if (first) postJSON(API + '/ambassador/visit', { ref: ref, page: location.pathname || '/', lang: lang, k: k }, function () {});
      var d = L[lang] || L.ko;
      injectCss();
      var bar = $('seAmbClaim');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'seAmbClaim';
        bar.className = 'sea-claim';
        bar.setAttribute('role', 'status');
        bar.innerHTML = '<span id="seAmbClaimTx"></span><button type="button" id="seAmbClaimX" aria-label="Close">×</button>';
        document.body.appendChild(bar);
        $('seAmbClaimX').addEventListener('click', function () { bar.classList.remove('on'); });
      }
      if (lang === 'ar') bar.setAttribute('dir', 'rtl');
      $('seAmbClaimTx').textContent = d.claim;
      setTimeout(function () { bar.classList.add('on'); }, 400);
      setTimeout(function () { bar.classList.remove('on'); }, 11000);
    } catch (e) {}
  }

  window.SEAmbassador = {
    ready: true,
    version: '1.0.0',
    open: open,
    close: close,
    celebrate: celebrate,
    code: function () { return state.code; },
    ticketUrl: ticketUrl,
    isAmbassadorCode: function (v) { return CODE_RE.test(String(v || '').trim().toUpperCase()); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', claimCheck);
  else claimCheck();
})();
