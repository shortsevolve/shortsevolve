/*! se-upsell.js — 1클릭 묶음 업셀 + 바로 결제 창 + 상단 결과 목업 문구 (2026-12-27 · P0-03/P0-04 부가세 별도·권하는 시작 반영)
 *  · /free/ · /check/ · /card/ 가 함께 읽는다. (se-fence.js 와 같은 4색 토큰 · 같은 15개국어 규칙)
 *  · [data-se-upsell] 자리에 결과 직후 3칸 원클릭 업셀(10,000원 · 20,000원 · 월 9,800원)을 그리고,
 *    버튼 한 번으로 그 자리에서 결제 창을 연다 — PayPal(USD) 직통 링크 + 국내 계좌이체(복사·메일).
 *  · 울타리 안쪽(/card/ /hub/ /chatbot/)과 결제(PayPal · 계좌이체) 외 바깥 링크는 넣지 않는다.
 *  · [data-su-t="키"] 글자는 html[lang] 에 맞춰 15개국어로 바꾼다.
 */
(function () {
  'use strict';
  if (window.SE_UPSELL) return;

  var L = {
    ko: {
      k: '1클릭 바로 결제', title: '이 결과, 15개국어로 바로 열기',
      gbar: '무료 미리보기 후 바로 결제 · 납품 후 7일 이내 무료 수정 및 100% 환불 가능',
      go: '바로 결제 →',
      nv: '네이버페이·카드 바로 결제 →', orpp: '또는 해외 결제 · PayPal',
      t1: '1개월 9,800원 · US$7', t2: '6개월 54,000원 · US$40', t3: '1년 79,000원 · US$59',
      p1: '10,000원', s1: '부가세 별도 · US$7', n1: '15개국어 전자명함', d1: '맞춤 URL·QR·15개국어 자동 변환',
      p2: '20,000원', s2: '부가세 별도 · US$19', n2: '명함 1장 + 링크허브 1개 세트', d2: '한 번 결제 · 약정 없음', b2: '우리가 권하는 시작',
      p3: '월 9,800원', s3: '부가세 별도 · US$7/$40/$59', n3: '15개국어 AI 상담 챗봇', d3: '1개월 9,800원 · 6개월 54,000원 · 1년 79,000원',
      foot2: '결제 수단 · 네이버페이·카드 · PayPal(USD) · 국내 계좌이체 · 세금계산서 발행',
      mk: '바로 결제', vat: '부가세 별도', mg: '무료 미리보기 후 바로 결제 · 납품 후 7일 이내 무료 수정 및 100% 환불 가능',
      pp: 'PayPal로 지금 결제 ({usd}) →', or: '또는 국내 계좌이체',
      bl: '국내 계좌이체 1:1 안내', bh: 'shortsevolve.ai@gmail.com · 에볼브 톡', bn: '이메일 또는 에볼브 톡 1:1 문의로 계좌번호를 안내해 드립니다. 입금 확인 후 바로 시작합니다.',
      copy: '복사', copied: '복사됨 ✓', mail: '계좌 안내 1:1 요청하기 →',
      mfoot: '사업자등록번호 601-03-37655 · 세금계산서 발행 가능',
      pvCard: '명함 미리보기 →', pvHub: '링크허브 미리보기 →', pvBot: '챗봇 미리보기 →',
      close: '닫기',
      vk: '가게 이름 한 칸만 넣으면 이렇게 나옵니다 · 실제 결과 화면 예시',
      v1t: '15개국어 전자명함', v1d: '맞춤 URL·QR·연락처 저장',
      v2t: 'AI 추천 적합도 정밀 분석 리포트', v2d: '5축 95점 · 처방까지 한 화면',
      v3t: 'AI 상담 챗봇', v3d: '24시간 · 15개국어 자동 응대'
    },
    en: {
      k: '1-CLICK · PAY NOW', title: 'Open this result in 15 languages',
      gbar: 'Free preview, then pay · free fixes within 7 days and a 100% refund',
      go: 'Pay now →',
      nv: 'Pay now with Naver Pay · card →', orpp: 'or pay from abroad · PayPal',
      t1: '1 month 9,800 KRW · US$7', t2: '6 months 54,000 KRW · US$40', t3: '1 year 79,000 KRW · US$59',
      p1: '$7', s1: 'VAT excluded', n1: '15-language digital card', d1: 'Custom URL · QR · auto switch to 15 languages',
      p2: '$19', s2: 'VAT excluded', n2: '1 card + 1 link hub set (15 languages)', d2: 'One-time payment · no subscription', b2: 'Recommended start',
      p3: '$7/mo', s3: 'VAT excluded · US$7/$40/$59', n3: '15-language AI consultation chatbot', d3: '1 month 9,800 · 6 months 54,000 · 1 year 79,000 KRW',
      foot2: 'Payment · Naver Pay · card · PayPal (USD) · Korean bank transfer · tax invoice',
      mk: 'Pay now', vat: 'VAT excluded', mg: 'Free preview, then pay · free fixes within 7 days and a 100% refund',
      pp: 'Pay now with PayPal ({usd}) →', or: 'or Korean bank transfer',
      bl: 'Korea bank transfer · 1:1 info', bh: 'shortsevolve.ai@gmail.com · Evolve Talk', bn: 'Email us or message Evolve Talk 1:1 and we\'ll send the account number. We start as soon as the transfer is confirmed.',
      copy: 'Copy', copied: 'Copied ✓', mail: 'Request account info 1:1 →',
      mfoot: 'Business reg. no. 601-03-37655 · tax invoice available',
      pvCard: 'Card preview →', pvHub: 'Link hub preview →', pvBot: 'Chatbot preview →',
      close: 'Close',
      vk: 'Enter just your shop name and this is what you get — real result screens',
      v1t: '15-language digital card', v1d: 'Custom URL · QR · save contact',
      v2t: 'AI recommendation report', v2d: '5 axes · 95 points · fixes on one screen',
      v3t: 'AI consultation chatbot', v3d: '24/7 automatic replies in 15 languages'
    },
    ja: {
      k: '1クリック・今すぐ決済', title: 'この結果を15言語ですぐ開く',
      gbar: '無料プレビューのあとすぐ決済 · 7日以内の無料修正と100%返金',
      go: '今すぐ決済 →',
      nv: 'Naver Pay・カードですぐ決済 →', orpp: 'または海外決済 · PayPal',
      t1: '1か月 9,800ウォン · US$7', t2: '6か月 54,000ウォン · US$40', t3: '1年 79,000ウォン · US$59',
      p1: '$7', s1: '税別', n1: '15言語のデジタル名刺', d1: '専用URL・QR・15言語に自動切替',
      p2: '$19', s2: '税別', n2: '名刺1枚 + リンクハブ1個セット（15言語）', d2: '1回払い · 契約なし', b2: 'おすすめのスタート',
      p3: '月 $7', s3: '税別 · US$7/$40/$59', n3: '15言語AI相談チャットボット', d3: '1か月 9,800 · 6か月 54,000 · 1年 79,000ウォン',
      foot2: '決済方法 · Naver Pay・カード · PayPal(USD) · 韓国国内振込 · 適格請求書発行',
      mk: '今すぐ決済', vat: '税別', mg: '無料プレビューのあとすぐ決済 · 7日以内の無料修正と100%返金',
      pp: 'PayPalで今すぐ決済 ({usd}) →', or: 'または韓国国内振込',
      bl: '韓国国内振込 · 1:1のご案内', bh: 'shortsevolve.ai@gmail.com · Evolve Talk', bn: 'メールまたは Evolve Talk の1:1チャットでお問い合わせいただければ、口座番号をご案内します。入金確認後すぐに開始します。',
      copy: 'コピー', copied: 'コピーしました ✓', mail: '口座情報を1:1で依頼する →',
      mfoot: '事業者登録番号 601-03-37655 · 適格請求書発行可',
      pvCard: '名刺を見る →', pvHub: 'リンクハブを見る →', pvBot: 'チャットボットを見る →',
      close: '閉じる',
      vk: '店名を1つ入れると、この画面が出ます — 実際の結果画面例',
      v1t: '15言語のデジタル名刺', v1d: '専用URL・QR・連絡先保存',
      v2t: 'AI推薦適合度精密分析レポート', v2d: '5軸95点 · 処方まで1画面',
      v3t: 'AI相談チャットボット', v3d: '24時間・15言語で自動応答'
    },
    zh: {
      k: '一键立即付款', title: '用15种语言立刻打开这个结果',
      gbar: '免费预览后即可付款 · 7天内免费修改并100%退款',
      go: '立即付款 →',
      nv: 'Naver Pay·银行卡 立即付款 →', orpp: '或海外支付 · PayPal',
      t1: '1个月 9,800韩元 · US$7', t2: '6个月 54,000韩元 · US$40', t3: '1年 79,000韩元 · US$59',
      p1: '$7', s1: '不含税', n1: '15种语言电子名片', d1: '专属网址·二维码·15种语言自动切换',
      p2: '$19', s2: '不含税', n2: '名片1张 + 链接中心1个套装（15种语言）', d2: '一次付款 · 无合约', b2: '我们推荐从这里开始',
      p3: '$7/月', s3: '不含税 · US$7/$40/$59', n3: '15种语言 AI 咨询聊天机器人', d3: '1个月 9,800 · 6个月 54,000 · 1年 79,000韩元',
      foot2: '支付方式 · Naver Pay·银行卡 · PayPal(USD) · 韩国银行转账 · 可开发票',
      mk: '立即付款', vat: '不含税', mg: '免费预览后即可付款 · 7天内免费修改并100%退款',
      pp: '用 PayPal 立即付款 ({usd}) →', or: '或韩国银行转账',
      bl: '韩国银行转账 · 1:1 告知', bh: 'shortsevolve.ai@gmail.com · Evolve Talk', bn: '请通过邮件或 Evolve Talk 1:1 咨询联系我们，我们会告知银行账号。确认到账后立即开始。',
      copy: '复制', copied: '已复制 ✓', mail: '1:1 申请账户告知 →',
      mfoot: '营业执照号 601-03-37655 · 可开发票',
      pvCard: '查看名片 →', pvHub: '查看链接中心 →', pvBot: '查看聊天机器人 →',
      close: '关闭',
      vk: '只填店名1栏，结果就是这样 — 实际结果画面示例',
      v1t: '15种语言电子名片', v1d: '专属网址·二维码·保存联系人',
      v2t: 'AI 推荐适配度精密分析报告', v2d: '5 轴 95 分 · 处方一屏看完',
      v3t: 'AI咨询聊天机器人', v3d: '24小时·15种语言自动回复'
    },
    es: {
      k: '1 CLIC · PAGAR YA', title: 'Abre este resultado en 15 idiomas',
      gbar: 'Vista previa gratis y luego pagas · correcciones gratis en 7 días y reembolso del 100 %',
      go: 'Pagar ahora →',
      nv: 'Pagar con Naver Pay · tarjeta →', orpp: 'o pago internacional · PayPal',
      t1: '1 mes 9.800 KRW · US$7', t2: '6 meses 54.000 KRW · US$40', t3: '1 año 79.000 KRW · US$59',
      p1: '$7', s1: 'IVA no incluido', n1: 'Tarjeta digital en 15 idiomas', d1: 'URL propia · QR · cambio automático a 15 idiomas',
      p2: '$19', s2: 'IVA no incluido', n2: '1 tarjeta + 1 hub de enlaces (set, 15 idiomas)', d2: 'Un solo pago · sin suscripción', b2: 'Lo que recomendamos para empezar',
      p3: '$7/mes', s3: 'IVA no incluido · US$7/$40/$59', n3: 'Chatbot IA de consultas en 15 idiomas', d3: '1 mes 9.800 · 6 meses 54.000 · 1 año 79.000 KRW',
      foot2: 'Pago · Naver Pay · tarjeta · PayPal (USD) · transferencia bancaria (Corea) · factura',
      mk: 'Pagar ahora', vat: 'IVA no incluido', mg: 'Vista previa gratis y luego pagas · correcciones gratis en 7 días y reembolso del 100 %',
      pp: 'Pagar ahora con PayPal ({usd}) →', or: 'o transferencia bancaria (Corea)',
      bl: 'Transferencia (Corea) · info 1:1', bh: 'shortsevolve.ai@gmail.com · Evolve Talk', bn: 'Escríbenos por correo o por Evolve Talk 1:1 y te enviamos el número de cuenta. Empezamos al confirmar la transferencia.',
      copy: 'Copiar', copied: 'Copiado ✓', mail: 'Pedir datos de cuenta 1:1 →',
      mfoot: 'N.º de registro 601-03-37655 · factura disponible',
      pvCard: 'Ver la tarjeta →', pvHub: 'Ver el hub →', pvBot: 'Ver el chatbot →',
      close: 'Cerrar',
      vk: 'Con solo el nombre de tu tienda, esto es lo que ves — pantallas reales de resultado',
      v1t: 'Tarjeta digital en 15 idiomas', v1d: 'URL propia · QR · guardar contacto',
      v2t: 'Informe de recomendación IA', v2d: '5 ejes · 95 puntos · todo en una pantalla',
      v3t: 'Chatbot de consultas IA', v3d: 'Respuesta automática 24 h en 15 idiomas'
    },
    fr: {
      k: '1 CLIC · PAYER', title: 'Ouvrez ce résultat en 15 langues',
      gbar: 'Aperçu gratuit puis paiement · corrections gratuites sous 7 jours et remboursement à 100 %',
      go: 'Payer maintenant →',
      nv: 'Payer avec Naver Pay · carte →', orpp: 'ou paiement international · PayPal',
      t1: '1 mois 9 800 KRW · US$7', t2: '6 mois 54 000 KRW · US$40', t3: '1 an 79 000 KRW · US$59',
      p1: '$7', s1: 'TVA non incluse', n1: 'Carte de visite numérique en 15 langues', d1: 'URL personnalisée · QR · bascule automatique en 15 langues',
      p2: '$19', s2: 'TVA non incluse', n2: '1 carte + 1 hub de liens (set, 15 langues)', d2: 'Paiement unique · sans abonnement', b2: 'Ce que nous recommandons pour commencer',
      p3: '7 $/mois', s3: 'TVA non incluse · US$7/$40/$59', n3: 'Chatbot IA de consultation en 15 langues', d3: '1 mois 9 800 · 6 mois 54 000 · 1 an 79 000 KRW',
      foot2: 'Paiement · Naver Pay · carte · PayPal (USD) · virement bancaire (Corée) · facture',
      mk: 'Payer maintenant', vat: 'TVA non incluse', mg: 'Aperçu gratuit puis paiement · corrections gratuites sous 7 jours et remboursement à 100 %',
      pp: 'Payer maintenant avec PayPal ({usd}) →', or: 'ou virement bancaire (Corée)',
      bl: 'Virement (Corée) · infos 1:1', bh: 'shortsevolve.ai@gmail.com · Evolve Talk', bn: 'Écrivez-nous par e-mail ou via Evolve Talk 1:1 et nous vous envoyons le numéro de compte. Nous démarrons dès confirmation du virement.',
      copy: 'Copier', copied: 'Copié ✓', mail: 'Demander les infos de compte 1:1 →',
      mfoot: 'N° d’entreprise 601-03-37655 · facture disponible',
      pvCard: 'Voir la carte →', pvHub: 'Voir le hub →', pvBot: 'Voir le chatbot →',
      close: 'Fermer',
      vk: 'Le nom de la boutique suffit pour obtenir ceci — écrans réels de résultat',
      v1t: 'Carte numérique en 15 langues', v1d: 'URL personnalisée · QR · enregistrer le contact',
      v2t: 'Bilan de recommandation IA', v2d: '5 axes · 95 points · tout sur un écran',
      v3t: 'Chatbot IA de consultation', v3d: 'Réponse automatique 24/7 en 15 langues'
    },
    hi: {
      k: '1-क्लिक · अभी भुगतान', title: 'इस नतीजे को 15 भाषाओं में खोलें',
      gbar: 'मुफ़्त प्रीव्यू के बाद भुगतान · 7 दिनों में मुफ़्त सुधार और 100% रिफ़ंड',
      go: 'अभी भुगतान →',
      nv: 'Naver Pay · कार्ड से भुगतान →', orpp: 'या विदेशी भुगतान · PayPal',
      t1: '1 माह 9,800 KRW · US$7', t2: '6 माह 54,000 KRW · US$40', t3: '1 वर्ष 79,000 KRW · US$59',
      p1: '$7', s1: 'वैट अलग', n1: '15 भाषाओं का डिजिटल कार्ड', d1: 'कस्टम URL · QR · 15 भाषाओं में ऑटो बदलाव',
      p2: '$19', s2: 'वैट अलग', n2: '1 कार्ड + 1 लिंक हब सेट (15 भाषाएँ)', d2: 'एक बार भुगतान · कोई सदस्यता नहीं', b2: 'हमारी सलाह — यहीं से शुरू करें',
      p3: '$7/माह', s3: 'वैट अलग · US$7/$40/$59', n3: '15 भाषाओं का AI सलाह चैटबॉट', d3: '1 माह 9,800 · 6 माह 54,000 · 1 वर्ष 79,000 KRW',
      foot2: 'भुगतान · Naver Pay · कार्ड · PayPal (USD) · कोरियाई बैंक ट्रांसफ़र · इनवॉइस',
      mk: 'अभी भुगतान', vat: 'वैट अलग', mg: 'मुफ़्त प्रीव्यू के बाद भुगतान · 7 दिनों में मुफ़्त सुधार और 100% रिफ़ंड',
      pp: 'PayPal से अभी भुगतान ({usd}) →', or: 'या कोरियाई बैंक ट्रांसफ़र',
      bl: 'कोरियाई बैंक ट्रांसफ़र · 1:1 जानकारी', bh: 'shortsevolve.ai@gmail.com · Evolve Talk', bn: 'ईमेल या Evolve Talk 1:1 संदेश से संपर्क करें — हम खाता संख्या भेज देंगे। भुगतान की पुष्टि होते ही शुरू कर देंगे।',
      copy: 'कॉपी', copied: 'कॉपी हो गया ✓', mail: 'खाता जानकारी 1:1 में मँगाएँ →',
      mfoot: 'बिज़नेस पंजीकरण 601-03-37655 · इनवॉइस उपलब्ध',
      pvCard: 'कार्ड देखें →', pvHub: 'लिंक हब देखें →', pvBot: 'चैटबॉट देखें →',
      close: 'बंद करें',
      vk: 'सिर्फ दुकान का नाम भरें और नतीजा ऐसा मिलेगा — असली नतीजे की स्क्रीन',
      v1t: '15 भाषाओं का डिजिटल कार्ड', v1d: 'कस्टम URL · QR · संपर्क सेव',
      v2t: 'AI सुझाव रिपोर्ट', v2d: '5 पहलू · 95 अंक · एक स्क्रीन में',
      v3t: 'AI सलाह चैटबॉट', v3d: '24/7 15 भाषाओं में ऑटो जवाब'
    },
    de: {
      k: '1 KLICK · JETZT ZAHLEN', title: 'Dieses Ergebnis in 15 Sprachen öffnen',
      gbar: 'Kostenlose Vorschau, dann bezahlen · kostenlose Korrektur innerhalb von 7 Tagen und 100 % Rückerstattung',
      go: 'Jetzt bezahlen →',
      nv: 'Mit Naver Pay · Karte bezahlen →', orpp: 'oder Auslandszahlung · PayPal',
      t1: '1 Monat 9.800 KRW · US$7', t2: '6 Monate 54.000 KRW · US$40', t3: '1 Jahr 79.000 KRW · US$59',
      p1: '$7', s1: 'zzgl. MwSt.', n1: 'Digitale Visitenkarte in 15 Sprachen', d1: 'Eigene URL · QR · automatisch 15 Sprachen',
      p2: '$19', s2: 'zzgl. MwSt.', n2: '1 Karte + 1 Link-Hub (Set, 15 Sprachen)', d2: 'Einmalige Zahlung · kein Abo', b2: 'Hiermit empfehlen wir zu starten',
      p3: '$7/Monat', s3: 'zzgl. MwSt. · US$7/$40/$59', n3: 'KI-Beratungschatbot in 15 Sprachen', d3: '1 Monat 9.800 · 6 Monate 54.000 · 1 Jahr 79.000 KRW',
      foot2: 'Zahlung · Naver Pay · Karte · PayPal (USD) · Überweisung (Korea) · Rechnung',
      mk: 'Jetzt bezahlen', vat: 'zzgl. MwSt.', mg: 'Kostenlose Vorschau, dann bezahlen · kostenlose Korrektur innerhalb von 7 Tagen und 100 % Rückerstattung',
      pp: 'Jetzt mit PayPal bezahlen ({usd}) →', or: 'oder Überweisung (Korea)',
      bl: 'Überweisung (Korea) · Info 1:1', bh: 'shortsevolve.ai@gmail.com · Evolve Talk', bn: 'Schreiben Sie per E-Mail oder über Evolve Talk 1:1 – wir nennen Ihnen die Kontonummer. Wir starten direkt nach Bestätigung der Überweisung.',
      copy: 'Kopieren', copied: 'Kopiert ✓', mail: 'Kontodaten 1:1 anfragen →',
      mfoot: 'Handelsregister-Nr. 601-03-37655 · Rechnung möglich',
      pvCard: 'Karte ansehen →', pvHub: 'Link-Hub ansehen →', pvBot: 'Chatbot ansehen →',
      close: 'Schließen',
      vk: 'Der Ladenname genügt – das ist das Ergebnis (echte Ergebnis-Screens)',
      v1t: 'Digitale Karte in 15 Sprachen', v1d: 'Eigene URL · QR · Kontakt speichern',
      v2t: 'KI-Empfehlungsbericht', v2d: '5 Achsen · 95 Punkte · alles auf einem Bild',
      v3t: 'KI-Beratungschatbot', v3d: '24/7 automatische Antworten in 15 Sprachen'
    },
    ar: {
      k: 'نقرة واحدة · ادفع الآن', title: 'افتح هذه النتيجة بـ15 لغة',
      gbar: 'معاينة مجانية ثم الدفع · تعديل مجاني خلال 7 أيام واسترداد 100%',
      go: 'ادفع الآن ←',
      nv: 'ادفع عبر Naver Pay · البطاقة ←', orpp: 'أو الدفع الدولي · PayPal',
      t1: 'شهر واحد 9,800 وون · US$7', t2: '6 أشهر 54,000 وون · US$40', t3: 'سنة واحدة 79,000 وون · US$59',
      p1: '$7', s1: 'غير شامل الضريبة', n1: 'بطاقة رقمية بـ15 لغة', d1: 'رابط مخصص · QR · تحويل تلقائي إلى 15 لغة',
      p2: '$19', s2: 'غير شامل الضريبة', n2: 'بطاقة واحدة + مركز روابط واحد (طقم، 15 لغة)', d2: 'دفعة واحدة · بلا التزام', b2: 'ما نوصي بالبدء به',
      p3: '$7/شهر', s3: 'غير شامل الضريبة · US$7/$40/$59', n3: 'روبوت دردشة ذكي للاستشارات بـ15 لغة', d3: 'شهر 9,800 · 6 أشهر 54,000 · سنة 79,000 وون',
      foot2: 'الدفع · Naver Pay · البطاقة · PayPal (USD) · تحويل بنكي (كوريا) · فاتورة',
      mk: 'ادفع الآن', vat: 'غير شامل الضريبة', mg: 'معاينة مجانية ثم الدفع · تعديل مجاني خلال 7 أيام واسترداد 100%',
      pp: 'ادفع الآن عبر PayPal ({usd}) ←', or: 'أو تحويل بنكي (كوريا)',
      bl: 'تحويل بنكي (كوريا) · تفاصيل 1:1', bh: 'shortsevolve.ai@gmail.com · Evolve Talk', bn: 'راسلنا بالبريد أو عبر Evolve Talk 1:1 وسنرسل لك رقم الحساب، ونبدأ فور تأكيد التحويل.',
      copy: 'نسخ', copied: 'تم النسخ ✓', mail: 'اطلب بيانات الحساب 1:1 ←',
      mfoot: 'رقم السجل التجاري 601-03-37655 · فاتورة متاحة',
      pvCard: 'شاهد البطاقة ←', pvHub: 'شاهد مركز الروابط ←', pvBot: 'شاهد الروبوت ←',
      close: 'إغلاق',
      vk: 'اسم المتجر فقط والنتيجة أمامك — لقطات حقيقية للنتيجة',
      v1t: 'بطاقة رقمية بـ15 لغة', v1d: 'رابط مخصص · QR · حفظ جهة الاتصال',
      v2t: 'تقرير توصية الذكاء الاصطناعي', v2d: '5 محاور · 95 نقطة · كل شيء في شاشة',
      v3t: 'روبوت استشارات ذكي', v3d: 'رد تلقائي 24/7 بـ15 لغة'
    },
    pt: {
      k: '1 CLIQUE · PAGAR AGORA', title: 'Abra este resultado em 15 idiomas',
      gbar: 'Prévia grátis e depois paga · correções grátis em até 7 dias e reembolso de 100%',
      go: 'Pagar agora →',
      nv: 'Pagar com Naver Pay · cartão →', orpp: 'ou pagamento internacional · PayPal',
      t1: '1 mês 9.800 KRW · US$7', t2: '6 meses 54.000 KRW · US$40', t3: '1 ano 79.000 KRW · US$59',
      p1: '$7', s1: 'impostos não incluídos', n1: 'Cartão digital em 15 idiomas', d1: 'URL própria · QR · mudança automática para 15 idiomas',
      p2: '$19', s2: 'impostos não incluídos', n2: '1 cartão + 1 hub de links (conjunto, 15 idiomas)', d2: 'Pagamento único · sem assinatura', b2: 'O que recomendamos para começar',
      p3: '$7/mês', s3: 'impostos não incluídos · US$7/$40/$59', n3: 'Chatbot de IA para atendimento em 15 idiomas', d3: '1 mês 9.800 · 6 meses 54.000 · 1 ano 79.000 KRW',
      foot2: 'Pagamento · Naver Pay · cartão · PayPal (USD) · transferência bancária (Coreia) · nota fiscal',
      mk: 'Pagar agora', vat: 'impostos não incluídos', mg: 'Prévia grátis e depois paga · correções grátis em até 7 dias e reembolso de 100%',
      pp: 'Pagar agora com PayPal ({usd}) →', or: 'ou transferência bancária (Coreia)',
      bl: 'Transferência (Coreia) · info 1:1', bh: 'shortsevolve.ai@gmail.com · Evolve Talk', bn: 'Fale com a gente por e-mail ou pelo Evolve Talk 1:1 e enviamos o número da conta. Começamos assim que a transferência for confirmada.',
      copy: 'Copiar', copied: 'Copiado ✓', mail: 'Pedir dados da conta 1:1 →',
      mfoot: 'Registro 601-03-37655 · nota fiscal disponível',
      pvCard: 'Ver o cartão →', pvHub: 'Ver o hub →', pvBot: 'Ver o chatbot →',
      close: 'Fechar',
      vk: 'Só o nome da loja e o resultado é este — telas reais do resultado',
      v1t: 'Cartão digital em 15 idiomas', v1d: 'URL própria · QR · salvar contato',
      v2t: 'Relatório de recomendação IA', v2d: '5 eixos · 95 pontos · tudo em uma tela',
      v3t: 'Chatbot de atendimento IA', v3d: 'Resposta automática 24 h em 15 idiomas'
    },
    it: {
      k: '1 CLIC · PAGA ORA', title: 'Apri questo risultato in 15 lingue',
      gbar: 'Anteprima gratuita e poi paghi · correzioni gratuite entro 7 giorni e rimborso del 100%',
      go: 'Paga ora →',
      nv: 'Paga con Naver Pay · carta →', orpp: 'o pagamento internazionale · PayPal',
      t1: '1 mese 9.800 KRW · US$7', t2: '6 mesi 54.000 KRW · US$40', t3: '1 anno 79.000 KRW · US$59',
      p1: '$7', s1: 'IVA esclusa', n1: 'Biglietto da visita digitale in 15 lingue', d1: 'URL personalizzato · QR · cambio automatico in 15 lingue',
      p2: '$19', s2: 'IVA esclusa', n2: '1 biglietto + 1 hub di link (set, 15 lingue)', d2: 'Pagamento unico · nessun abbonamento', b2: 'Da qui consigliamo di iniziare',
      p3: '$7/mese', s3: 'IVA esclusa · US$7/$40/$59', n3: 'Chatbot IA di consulenza in 15 lingue', d3: '1 mese 9.800 · 6 mesi 54.000 · 1 anno 79.000 KRW',
      foot2: 'Pagamento · Naver Pay · carta · PayPal (USD) · bonifico bancario (Corea) · fattura',
      mk: 'Paga ora', vat: 'IVA esclusa', mg: 'Anteprima gratuita e poi paghi · correzioni gratuite entro 7 giorni e rimborso del 100%',
      pp: 'Paga ora con PayPal ({usd}) →', or: 'o bonifico bancario (Corea)',
      bl: 'Bonifico (Corea) · info 1:1', bh: 'shortsevolve.ai@gmail.com · Evolve Talk', bn: 'Scrivici via e-mail o su Evolve Talk 1:1 e ti inviamo il numero di conto. Iniziamo appena il bonifico è confermato.',
      copy: 'Copia', copied: 'Copiato ✓', mail: 'Chiedi i dati del conto 1:1 →',
      mfoot: 'N. registrazione 601-03-37655 · fattura disponibile',
      pvCard: 'Vedi il biglietto →', pvHub: 'Vedi l’hub →', pvBot: 'Vedi il chatbot →',
      close: 'Chiudi',
      vk: 'Basta il nome del negozio: ecco il risultato — schermate reali',
      v1t: 'Biglietto digitale in 15 lingue', v1d: 'URL personalizzato · QR · salva contatto',
      v2t: 'Report di raccomandazione IA', v2d: '5 assi · 95 punti · tutto in una schermata',
      v3t: 'Chatbot di consulenza IA', v3d: 'Risposta automatica 24/7 in 15 lingue'
    },
    th: {
      k: 'คลิกเดียว · ชำระเลย', title: 'เปิดผลลัพธ์นี้ใน 15 ภาษา',
      gbar: 'ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · แก้ฟรีภายใน 7 วันและคืนเงิน 100%',
      go: 'ชำระเลย →',
      nv: 'ชำระด้วย Naver Pay · บัตร →', orpp: 'หรือชำระจากต่างประเทศ · PayPal',
      t1: '1 เดือน 9,800 วอน · US$7', t2: '6 เดือน 54,000 วอน · US$40', t3: '1 ปี 79,000 วอน · US$59',
      p1: '$7', s1: 'ไม่รวม VAT', n1: 'นามบัตรดิจิทัล 15 ภาษา', d1: 'URL เฉพาะ · QR · แปลง 15 ภาษาอัตโนมัติ',
      p2: '$19', s2: 'ไม่รวม VAT', n2: 'นามบัตร 1 ใบ + ลิงก์ฮับ 1 ชุด (เซต 15 ภาษา)', d2: 'จ่ายครั้งเดียว · ไม่มีสัญญา', b2: 'สิ่งที่เราแนะนำให้เริ่ม',
      p3: '$7/เดือน', s3: 'ไม่รวม VAT · US$7/$40/$59', n3: 'แชทบอท AI ให้คำปรึกษา 15 ภาษา', d3: '1 เดือน 9,800 · 6 เดือน 54,000 · 1 ปี 79,000 วอน',
      foot2: 'ช่องทางชำระ · Naver Pay · บัตร · PayPal (USD) · โอนธนาคาร (เกาหลี) · ใบกำกับภาษี',
      mk: 'ชำระเลย', vat: 'ไม่รวม VAT', mg: 'ดูตัวอย่างฟรีก่อนแล้วค่อยจ่าย · แก้ฟรีภายใน 7 วันและคืนเงิน 100%',
      pp: 'ชำระเลยผ่าน PayPal ({usd}) →', or: 'หรือโอนผ่านธนาคาร (เกาหลี)',
      bl: 'โอนธนาคาร (เกาหลี) · ข้อมูล 1:1', bh: 'shortsevolve.ai@gmail.com · Evolve Talk', bn: 'ติดต่อทางอีเมลหรือ Evolve Talk 1:1 แล้วเราจะส่งเลขบัญชีให้ เริ่มงานทันทีที่ยืนยันเงินเข้า',
      copy: 'คัดลอก', copied: 'คัดลอกแล้ว ✓', mail: 'ขอข้อมูลบัญชีแบบ 1:1 →',
      mfoot: 'เลขทะเบียน 601-03-37655 · ออกใบกำกับภาษีได้',
      pvCard: 'ดูนามบัตร →', pvHub: 'ดูลิงก์ฮับ →', pvBot: 'ดูแชทบอท →',
      close: 'ปิด',
      vk: 'ใส่แค่ชื่อร้าน ก็ได้ผลแบบนี้ — ภาพหน้าจอผลลัพธ์จริง',
      v1t: 'นามบัตรดิจิทัล 15 ภาษา', v1d: 'URL เฉพาะ · QR · บันทึกผู้ติดต่อ',
      v2t: 'ผลวินิจฉัย AI', v2d: '5 แกน · 95 คะแนน · ครบในหน้าจอเดียว',
      v3t: 'แชทบอทให้คำปรึกษา AI', v3d: 'ตอบอัตโนมัติ 24 ชม. ใน 15 ภาษา'
    },
    id: {
      k: '1 KLIK · BAYAR SEKARANG', title: 'Buka hasil ini dalam 15 bahasa',
      gbar: 'Pratinjau gratis lalu bayar · perbaikan gratis dalam 7 hari dan refund 100%',
      go: 'Bayar sekarang →',
      nv: 'Bayar dengan Naver Pay · kartu →', orpp: 'atau pembayaran internasional · PayPal',
      t1: '1 bulan 9.800 KRW · US$7', t2: '6 bulan 54.000 KRW · US$40', t3: '1 tahun 79.000 KRW · US$59',
      p1: '$7', s1: 'di luar PPN', n1: 'Kartu nama digital 15 bahasa', d1: 'URL khusus · QR · ubah otomatis 15 bahasa',
      p2: '$19', s2: 'di luar PPN', n2: '1 kartu + 1 link hub (set 15 bahasa)', d2: 'Bayar sekali · tanpa langganan', b2: 'Yang kami sarankan untuk memulai',
      p3: '$7/bln', s3: 'di luar PPN · US$7/$40/$59', n3: 'Chatbot AI konsultasi 15 bahasa', d3: '1 bulan 9.800 · 6 bulan 54.000 · 1 tahun 79.000 KRW',
      foot2: 'Pembayaran · Naver Pay · kartu · PayPal (USD) · transfer bank (Korea) · faktur',
      mk: 'Bayar sekarang', vat: 'di luar PPN', mg: 'Pratinjau gratis lalu bayar · perbaikan gratis dalam 7 hari dan refund 100%',
      pp: 'Bayar sekarang via PayPal ({usd}) →', or: 'atau transfer bank (Korea)',
      bl: 'Transfer bank (Korea) · info 1:1', bh: 'shortsevolve.ai@gmail.com · Evolve Talk', bn: 'Hubungi lewat email atau Evolve Talk 1:1 — kami kirimkan nomor rekening. Kami mulai begitu transfer terkonfirmasi.',
      copy: 'Salin', copied: 'Tersalin ✓', mail: 'Minta info rekening 1:1 →',
      mfoot: 'No. registrasi 601-03-37655 · faktur tersedia',
      pvCard: 'Lihat kartu →', pvHub: 'Lihat hub →', pvBot: 'Lihat chatbot →',
      close: 'Tutup',
      vk: 'Cukup isi nama toko, hasilnya seperti ini — tangkapan layar hasil nyata',
      v1t: 'Kartu nama digital 15 bahasa', v1d: 'URL khusus · QR · simpan kontak',
      v2t: 'Laporan rekomendasi AI', v2d: '5 sumbu · 95 poin · semua dalam satu layar',
      v3t: 'Chatbot konsultasi AI', v3d: 'Jawaban otomatis 24 jam dalam 15 bahasa'
    },
    vi: {
      k: '1 CHẠM · THANH TOÁN NGAY', title: 'Mở kết quả này bằng 15 ngôn ngữ',
      gbar: 'Xem trước miễn phí rồi thanh toán · sửa miễn phí trong 7 ngày và hoàn tiền 100%',
      go: 'Thanh toán ngay →',
      nv: 'Thanh toán bằng Naver Pay · thẻ →', orpp: 'hoặc thanh toán quốc tế · PayPal',
      t1: '1 tháng 9.800 KRW · US$7', t2: '6 tháng 54.000 KRW · US$40', t3: '1 năm 79.000 KRW · US$59',
      p1: '$7', s1: 'chưa gồm VAT', n1: 'Danh thiếp điện tử 15 ngôn ngữ', d1: 'URL riêng · QR · tự chuyển 15 ngôn ngữ',
      p2: '$19', s2: 'chưa gồm VAT', n2: '1 danh thiếp + 1 link hub (bộ 15 ngôn ngữ)', d2: 'Thanh toán một lần · không ràng buộc', b2: 'Điều chúng tôi khuyên bắt đầu',
      p3: '$7/tháng', s3: 'chưa gồm VAT · US$7/$40/$59', n3: 'Chatbot AI tư vấn 15 ngôn ngữ', d3: '1 tháng 9.800 · 6 tháng 54.000 · 1 năm 79.000 KRW',
      foot2: 'Thanh toán · Naver Pay · thẻ · PayPal (USD) · chuyển khoản ngân hàng (Hàn Quốc) · hóa đơn',
      mk: 'Thanh toán ngay', vat: 'chưa gồm VAT', mg: 'Xem trước miễn phí rồi thanh toán · sửa miễn phí trong 7 ngày và hoàn tiền 100%',
      pp: 'Thanh toán ngay bằng PayPal ({usd}) →', or: 'hoặc chuyển khoản ngân hàng (Hàn Quốc)',
      bl: 'Chuyển khoản (Hàn Quốc) · báo 1:1', bh: 'shortsevolve.ai@gmail.com · Evolve Talk', bn: 'Liên hệ qua email hoặc Evolve Talk 1:1 để nhận số tài khoản. Chúng tôi bắt đầu ngay khi xác nhận chuyển khoản.',
      copy: 'Sao chép', copied: 'Đã sao chép ✓', mail: 'Yêu cầu thông tin tài khoản 1:1 →',
      mfoot: 'Mã đăng ký 601-03-37655 · có hóa đơn',
      pvCard: 'Xem danh thiếp →', pvHub: 'Xem hub →', pvBot: 'Xem chatbot →',
      close: 'Đóng',
      vk: 'Chỉ nhập tên cửa hàng là có kết quả như thế này — ảnh chụp kết quả thật',
      v1t: 'Danh thiếp điện tử 15 ngôn ngữ', v1d: 'URL riêng · QR · lưu liên hệ',
      v2t: 'Báo cáo gợi ý AI', v2d: '5 trục · 95 điểm · gọn trong một màn hình',
      v3t: 'Chatbot tư vấn AI', v3d: 'Tự trả lời 24/7 bằng 15 ngôn ngữ'
    },
    nl: {
      k: '1 KLIK · NU BETALEN', title: 'Open dit resultaat in 15 talen',
      gbar: 'Gratis voorbeeld, dan betalen · gratis correcties binnen 7 dagen en 100% terugbetaling',
      go: 'Nu betalen →',
      nv: 'Betalen met Naver Pay · kaart →', orpp: 'of internationaal betalen · PayPal',
      t1: '1 maand 9.800 KRW · US$7', t2: '6 maanden 54.000 KRW · US$40', t3: '1 jaar 79.000 KRW · US$59',
      p1: '$7', s1: 'excl. btw', n1: 'Digitale kaart in 15 talen', d1: 'Eigen URL · QR · automatisch 15 talen',
      p2: '$19', s2: 'excl. btw', n2: '1 kaart + 1 linkhub (set, 15 talen)', d2: 'Eenmalige betaling · geen abonnement', b2: 'Hiermee raden wij aan te beginnen',
      p3: '$7/mnd', s3: 'excl. btw · US$7/$40/$59', n3: 'AI-advieschatbot in 15 talen', d3: '1 maand 9.800 · 6 maanden 54.000 · 1 jaar 79.000 KRW',
      foot2: 'Betaling · Naver Pay · kaart · PayPal (USD) · bankoverschrijving (Korea) · factuur',
      mk: 'Nu betalen', vat: 'excl. btw', mg: 'Gratis voorbeeld, dan betalen · gratis correcties binnen 7 dagen en 100% terugbetaling',
      pp: 'Nu betalen met PayPal ({usd}) →', or: 'of bankoverschrijving (Korea)',
      bl: 'Overschrijving (Korea) · info 1:1', bh: 'shortsevolve.ai@gmail.com · Evolve Talk', bn: 'Mail ons of stuur een 1:1 bericht via Evolve Talk — je ontvangt het rekeningnummer. We starten zodra de overschrijving is bevestigd.',
      copy: 'Kopiëren', copied: 'Gekopieerd ✓', mail: 'Rekeninggegevens 1:1 aanvragen →',
      mfoot: 'KvK-nr. 601-03-37655 · factuur mogelijk',
      pvCard: 'Bekijk de kaart →', pvHub: 'Bekijk de linkhub →', pvBot: 'Bekijk de chatbot →',
      close: 'Sluiten',
      vk: 'Vul alleen je winkelnaam in en dit krijg je — echte resultaatschermen',
      v1t: 'Digitale kaart in 15 talen', v1d: 'Eigen URL · QR · contact opslaan',
      v2t: 'AI-adviesrapport', v2d: '5 assen · 95 punten · alles op één scherm',
      v3t: 'AI-advieschatbot', v3d: '24/7 automatisch antwoord in 15 talen'
    }
  };

  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var PAYPAL = 'https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=shortsevolve.ai%40gmail.com';

  /* 상품 3칸 — 확정된 울타리 가격만 (10,000원 / 20,000원 / 월 9,800원) */
  var STORE = 'https://smartstore.naver.com/shortsevolve/products/';
  var PRODUCTS = {
    card15: { idx: 1, usd: 'US$7', amount: '7.00', item: 'Shorts Evolve - 15-Language Digital Business Card (US$7)', href: '/card/', pv: 'pvCard', nv: STORE + '13978434789' },
    kit: { idx: 2, usd: 'US$19', amount: '19.00', item: 'Shorts Evolve - 15-Language Digital Card + Link Hub Set (Self Kit) (US$19)', href: '/hub/', pv: 'pvHub', nv: STORE + '13978437487' },
    chatbot: { idx: 3, usd: 'US$7', amount: '7.00', item: 'Shorts Evolve - 15-Language 3-in-1 Consultation Chatbot - 1-Month Plan (US$7 monthly)', href: '/chatbot/', pv: 'pvBot', nv: STORE + '13978442383',
      tiers: [
        { usd: 'US$7', amount: '7.00', item: 'Shorts Evolve - 15-Language 3-in-1 Consultation Chatbot - 1-Month Plan (US$7 monthly)' },
        { usd: 'US$40', amount: '40.00', item: 'Shorts Evolve - 15-Language 3-in-1 Consultation Chatbot - 6-Month Plan (US$40)' },
        { usd: 'US$59', amount: '59.00', item: 'Shorts Evolve - 15-Language 3-in-1 Consultation Chatbot - 12-Month Plan (US$59)' }
      ] }
  };

  function lang() {
    var l = '';
    try { l = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase().split('-')[0]; } catch (e) { l = 'ko'; }
    return L[l] ? l : 'en';
  }
  function T() { return L[lang()] || L.en; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function paypalUrl(p) {
    var here = 'https://shortsevolve.com' + (location.pathname || '/');
    return PAYPAL + '&item_name=' + encodeURIComponent(p.item) + '&amount=' + p.amount +
      '&currency_code=USD&no_shipping=1&charset=UTF-8&return=' + encodeURIComponent(here) + '&cancel_return=' + encodeURIComponent(here);
  }

  /* ── 1) 3칸 원클릭 업셀 ─────────────────────────────── */
  function planHtml(t, i, id, extra) {
    return '<button type="button" class="su-plan' + extra + '" data-su-buy="' + id + '">' +
      (i === 2 ? '<em class="su-badge">' + esc(t.b2) + '</em>' : '') +
      '<span class="su-price">' + esc(t['p' + i]) + '</span>' +
      '<span class="su-n">' + esc(t['n' + i]) + '</span>' +
      '<span class="su-d">' + esc(t['d' + i]) + '<span class="su-s"> · ' + esc(t['s' + i]) + '</span></span>' +
      '<span class="su-go">' + esc(t.go) + '</span>' +
      '</button>';
  }
  function bandHtml(t) {
    return '<div class="su-in">' +
      '<p class="su-k">' + esc(t.k) + '</p>' +
      '<h3 class="su-h">' + esc(t.title) + '</h3>' +
      '<p class="su-gbar">' + esc(t.gbar) + '</p>' +
      '<div class="su-plans">' +
        planHtml(t, 1, 'card15', '') +
        planHtml(t, 2, 'kit', ' su-pop') +
        planHtml(t, 3, 'chatbot', '') +
      '</div>' +
      '<p class="su-foot2">' + esc(t.foot2) + '</p>' +
      '</div>';
  }
  function paint(el) {
    var t = T();
    el.className = 'su-band' + (el.className ? ' ' + el.className.replace(/(^|\s)su-band(\s|$)/g, ' ') : '');
    el.innerHTML = bandHtml(t);
    el.setAttribute('data-su-ready', '1');
  }
  function mount() {
    var els = document.querySelectorAll('[data-se-upsell]');
    for (var i = 0; i < els.length; i++) paint(els[i]);
    var tx = document.querySelectorAll('[data-su-t]');
    for (var j = 0; j < tx.length; j++) {
      var k = tx[j].getAttribute('data-su-t');
      var v = T()[k];
      if (v) tx[j].textContent = v;
    }
    var al = document.querySelectorAll('[data-su-alt]');
    for (var m = 0; m < al.length; m++) {
      var ak = al[m].getAttribute('data-su-alt');
      var tt = T();
      if (tt[ak + 't']) al[m].setAttribute('alt', tt[ak + 't'] + ' — ' + (tt[ak + 'd'] || ''));
    }
  }

  /* ── 2) 바로 결제 창 ────────────────────────────────── */
  var modal = null, lastFocus = null, curId = '';
  function ensureModal() {
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'suPayModal';
    modal.className = 'su-modal';
    modal.hidden = true;
    document.body.appendChild(modal);
    modal.addEventListener('click', function (ev) {
      var el = ev.target;
      while (el && el !== modal) {
        if (el.getAttribute && el.getAttribute('data-su-close') !== null) { close(); return; }
        el = el.parentNode;
      }
    });
    return modal;
  }
  function tierBox(t, p) {
    var h = '<div class="su-tierbox">';
    for (var k = 0; k < p.tiers.length; k++) {
      h += '<div class="su-tierrow' + (k === p.tiers.length - 1 ? ' su-hot' : '') + '">' + esc(t['t' + (k + 1)]) + '</div>';
    }
    return h + '</div>';
  }
  function mailHref(t, p) {
    var idx = p.idx;
    var subj = '[주문] ' + t['n' + idx] + ' · ' + t['p' + idx] + ' — 국내 계좌이체 1:1 안내 요청';
    var body = '상품: ' + t['n' + idx] + '\n금액: ' + t['p' + idx] + ' (' + t.vat + ')\n페이지: https://shortsevolve.com' + (location.pathname || '/') +
      '\n\n성함/연락처:\n사이트 주소(선택):\n';
    return 'mailto:shortsevolve.ai@gmail.com?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
  }
  function open(id) {
    var p = PRODUCTS[id]; if (!p) return;
    var t = T();
    curId = id;
    ensureModal();
    lastFocus = document.activeElement;
    var idx = p.idx;
    modal.innerHTML = '' +
      '<div class="su-mback" data-su-close></div>' +
      '<div class="su-mcard" role="dialog" aria-modal="true" aria-labelledby="suMTitle">' +
        '<button type="button" class="su-mx" data-su-close aria-label="' + esc(t.close) + '">✕</button>' +
        '<p class="su-mk2">' + esc(t.mk) + '</p>' +
        '<h3 id="suMTitle">' + esc(t['n' + idx]) + '</h3>' +
        '<p class="su-mprice"><b>' + esc(t['p' + idx]) + '</b><span>' + esc(t.vat) + '</span></p>' +
        '<p class="su-mg">' + esc(t.mg) + '</p>' +
        '<a class="su-pay su-paynv" data-su-nv href="' + esc(p.nv) + '" target="_blank" rel="noopener noreferrer">' + esc(t.nv) + '</a>' +
        (p.tiers ? tierBox(t, p) : '') +
        '<p class="su-or"><span>' + esc(t.orpp) + '</span></p>' +
        (p.tiers
          ? '<div class="su-tierlinks">' + p.tiers.map(function (ti, k) { return '<a class="su-tierpp" data-su-pp href="' + esc(paypalUrl(ti)) + '" target="_blank" rel="noopener noreferrer">' + esc(t['t' + (k + 1)]) + ' →</a>'; }).join('') + '</div>'
          : '<a class="su-pay su-paypp" data-su-pp href="' + esc(paypalUrl(p)) + '" target="_blank" rel="noopener noreferrer">' + esc(t.pp.replace('{usd}', p.usd)) + '</a>') +
        '<p class="su-or"><span>' + esc(t.or) + '</span></p>' +
        '<div class="su-bank">' +
          '<div class="su-brow"><span class="su-bl">' + esc(t.bl) + '</span><b dir="ltr">' + esc(t.bh) + '</b></div>' +
          '<p class="su-bn">' + esc(t.bn) + '</p>' +
          '<a class="su-pay su-paybk" data-su-mail href="' + esc(mailHref(t, p)) + '">' + esc(t.mail) + '</a>' +
        '</div>' +
        '<div class="su-mine">' +
          '<a class="su-pv" href="' + p.href + '">' + esc(t[p.pv]) + '</a>' +
          '<span class="su-mfoot">' + esc(t.mfoot) + '</span>' +
        '</div>' +
      '</div>';
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var x = modal.querySelector('.su-mx'); if (x) { try { x.focus(); } catch (e) {} }
    try { if (typeof gtag === 'function') gtag('event', 'su_pay_open', { item: id, page: location.pathname }); } catch (e2) {}
    var pps = modal.querySelectorAll('.su-paypp, .su-tierpp');
    for (var pk = 0; pk < pps.length; pk++) pps[pk].addEventListener('click', function () { try { if (typeof gtag === 'function') gtag('event', 'su_pay_click', { item: id, method: 'paypal' }); } catch (e3) {} });
    var nvb = modal.querySelector('.su-paynv');
    if (nvb) nvb.addEventListener('click', function () { try { if (typeof gtag === 'function') gtag('event', 'su_pay_click', { item: id, method: 'naverpay' }); } catch (e4) {} });
    var bk = modal.querySelector('.su-paybk');
    if (bk) bk.addEventListener('click', function () { try { if (typeof gtag === 'function') gtag('event', 'su_pay_click', { item: id, method: 'bank' }); } catch (e4) {} });
  }
  function close() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    modal.innerHTML = '';
    document.documentElement.style.overflow = '';
    try { if (lastFocus && lastFocus.focus) lastFocus.focus(); } catch (e) {}
  }

  /* ── 클릭 위임(다시 그려도 이벤트 하나로) ─────────────── */
  document.addEventListener('click', function (ev) {
    var el = ev.target;
    while (el && el !== document) {
      if (el.getAttribute) {
        var buy = el.getAttribute('data-su-buy');
        if (buy) { ev.preventDefault(); open(buy); return; }
      }
      el = el.parentNode;
    }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' || ev.key === 'Esc') close();
  });

  function init() {
    mount();
    try {
      if (window.MutationObserver) new MutationObserver(function () { mount(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.SE_UPSELL = { open: open, close: close, mount: mount, lang: lang, products: PRODUCTS };
})();
