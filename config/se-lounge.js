/*! se-lounge.js — 2027-01-02b 방별 밝은 유리 색감(로고 밝은 민트·화이트·블루 / 톡 에메랄드·화이트 / 크리스탈 딥블루) · 전 방 첫 인사 통일(반가워요, 별이예요! ✨ [방별 활동], 제가 한 단계씩 같이 도와드릴게요!) · 카톡형 하단 1줄 [🎤][입력칸][보내기] · 🧭 투어 보기 헤더 × 옆으로 상향 · 방별 실행 버튼 2개 + 추천 질문 칩 3개(15개국어) · 투어 링 실폰 정합(보이는 영역 기준·매 프레임 추적·#langSel·결제 버튼 문구) · 카톡형 대화창(짧은 인사+칩 2개·FAQ 벽 제거·모바일 100dvh 풀시트·방 색감 통일·별이 아이콘) · 2026-12-31e 「○○ 라운지」 공식 명칭 + 40px 별이 상시 구슬(공식 5각 크리스탈 별 요정) · 채팅 아바타(말로 묻기 · 글로 쓰기)
 *  · 여섯 라운지(+ /logo/view/) 화면 맨 위에 라운지 이름·1줄 소제목·라운지 이동 네비를 그린다 (15개국어)
 *  · 40px 별이 구슬: 모든 페이지·모든 모달 위(z-index 최상위)에서 상시 노출, 스크롤을 따라다닌다
 *  · 별이 패널 안에 「🎤 말로 묻기」(Web Speech API) · 「✍️ 글로 쓰기」(기존 입력창) 버튼 주입
 *  · 🎤 말로 묻기 = 연속 대화 모드(2026-12-31d): continuous+interim · 무음 1.8초 자동 전송 · 별이 음성 종료 뒤 자동 재청취 · onend 150ms 자동 재시작(문장 중복 0)
 *  · 라운지 진입 첫인사(1~2줄) 말풍선 · sessionStorage(탭 닫으면 삭제)로 열림 상태·최근 대화만 이어 줌
 *  · /logo/ 실시간 컬러 스튜디오(se-logo-studio.js)와 색 명령("골드", "파란색" …) 직접 연동
 *  · 비용 0원: 외부 유료 API 없음 — 브라우저 내장 Web Speech API + DOM/CSS만 사용
 */
(function () {
  'use strict';
  if (window.SELounge) return;

  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var SR_LANG = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN', es: 'es-ES', fr: 'fr-FR', hi: 'hi-IN', de: 'de-DE', ar: 'ar-SA', pt: 'pt-BR', it: 'it-IT', th: 'th-TH', id: 'id-ID', vi: 'vi-VN', nl: 'nl-NL' };

  var L = {
    ko: { mic: '말로 묻기', talk: '● 대화 중 · 눌러서 끄기', type: '글로 쓰기', listening: '듣고 있어요… 말씀해 주세요', nosupport: '이 브라우저에서는 말로 묻기를 쓸 수 없어요. ✍️ 글로 쓰기로 물어봐 주세요.', denied: '마이크를 허용해 주시면 말로 물어볼 수 있어요. ✍️ 글로 쓰기로도 물어볼 수 있어요.', nospeech: '잘 안 들렸어요. 다시 말씀해 주시거나 ✍️ 글로 써 주세요.', verr: '말로 듣기가 잠시 멈췄어요. ✍️ 글로 써 주세요.', navAria: '라운지 이동', cont: '이어서', greet: '안녕하세요, 안내 맡은 별이예요! 여기는 {tag}, {name}이에요. 말로 묻거나 글로 써 주세요!', greetHome: '안녕하세요, 안내 맡은 별이예요! 궁금한 건 말로 묻거나 글로 써 주세요!', greetEtc: '안녕하세요, 안내 맡은 별이예요! 궁금한 건 말로 묻거나 글로 써 주세요!', bead: '안내원 별이에게 묻기',
      ln: { crystal: ['크리스탈 라운지', '빛나는 15개국어 3D 명함을 만들고 꾸미는 곳'], talk: ['톡 라운지', '24시간 다국어 상담원을 켜 두는 곳'], logo: ['로고 라운지', '내 로고 색깔을 바꾸고 3D 모션까지 보관하는 곳'], friends: ['프렌즈 라운지', '2027 그랜드 오픈 — 신상 3종 정식 유료 · 에볼브 톡 1개월 무료 체험'], check: ['리포트 라운지', '내 브랜드·SNS를 한눈에 점검받는 곳'], deals: ['파트너 라운지', '함께 알리고 수익을 나누는 곳'], view: ['로고 라운지 보관함', '내 로고 색을 언제든 다시 바꾸고 고화질 PNG로 받는 곳'] } },

    en: { mic: 'Ask by voice', talk: '● In conversation · Tap to stop', type: 'Write it down', listening: 'Listening… go ahead', nosupport: 'Voice questions are not available in this browser. Please use ✍️ Write it down.', denied: 'Allow the microphone to ask by voice — or use ✍️ Write it down.', nospeech: "I didn't catch that. Please say it again or use ✍️ Write it down.", verr: 'Voice listening stopped. Please use ✍️ Write it down.', navAria: 'Go to another lounge', cont: 'Continuing', greet: "Hi, I'm Byuri, your guide! This is the {name} — {tag}. Ask by voice or write it down!", greetHome: "Hi, I'm Byuri, your guide! Ask by voice or write it down!", greetEtc: "Hi, I'm Byuri, your guide! Ask by voice or write it down!", bead: 'Ask Byuri, your guide',
      ln: { crystal: ['Crystal Lounge', 'Where you create and style a shining 15-language 3D digital card'], talk: ['Talk Lounge', 'Where your 24/7 multilingual assistant stays switched on'], logo: ['Logo Lounge', 'Where you recolor your logo and keep its 3D motion'], friends: ['Friends Lounge', '2027 Grand Opening — all 3 new products on sale · Evolve Talk 1-month free trial'], check: ['Report Lounge', 'Where your brand and socials get checked at a glance'], deals: ['Partner Lounge', 'Where we spread the word and share the revenue together'], view: ['Logo Lounge Vault', 'Where you recolor your logo again anytime and download the HD PNG'] } },

    ja: { mic: '声で聞く', talk: '● 会話中 · タップで終了', type: '文字で書く', listening: '聞き取り中…お話しください', nosupport: 'このブラウザでは音声質問を使えません。✍️ 文字で書く から質問してください。', denied: 'マイクを許可していただくと音声で質問できます。✍️ 文字で書く でも質問できます。', nospeech: 'よく聞こえませんでした。もう一度お話しいただくか、✍️ 文字で書く から質問してください。', verr: '音声の聞き取りが止まりました。✍️ 文字で書く をご利用ください。', navAria: 'ラウンジの移動', cont: '続きから', greet: 'こんにちは、案内役のビョリです！ここは{tag}、{name}です。声でも文字でも聞いてくださいね！', greetHome: 'こんにちは、案内役のビョリです！気になることは声でも文字でも聞いてくださいね！', greetEtc: 'こんにちは、案内役のビョリです！気になることは声でも文字でも聞いてくださいね！', bead: '案内役ビョリに聞く',
      ln: { crystal: ['クリスタルラウンジ', '輝く15言語の3D名刺を作って飾る場所'], talk: ['トークラウンジ', '24時間多言語スタッフを常にオンにしておく場所'], logo: ['ロゴラウンジ', 'ロゴの色を変えて3Dモーションまで保管する場所'], friends: ['フレンズラウンジ', '2027 グランドオープン — 新商品3種 正式販売 · エボルブ トーク1か月無料体験'], check: ['レポートラウンジ', '自社ブランドとSNSをひと目で点検できる場所'], deals: ['パートナーラウンジ', '一緒に広めて収益を分かち合う場所'], view: ['ロゴラウンジ保管庫', 'ロゴの色をいつでも変えて高画質PNGで受け取る場所'] } },

    zh: { mic: '语音提问', talk: '● 对话中 · 点按结束', type: '打字提问', listening: '正在听…请说', nosupport: '当前浏览器无法使用语音提问。请用 ✍️ 打字提问。', denied: '请允许使用麦克风即可语音提问，也可以用 ✍️ 打字提问。', nospeech: '没听清。请再说一次，或用 ✍️ 打字提问。', verr: '语音识别已停止。请用 ✍️ 打字提问。', navAria: '前往其他会客厅', cont: '接上文', greet: '你好，我是向导 Byuri！这里是{tag}的{name}。可以语音提问，也可以打字哦！', greetHome: '你好，我是向导 Byuri！有疑问可以语音提问，也可以打字哦！', greetEtc: '你好，我是向导 Byuri！有疑问可以语音提问，也可以打字哦！', bead: '向导 Byuri 提问',
      ln: { crystal: ['水晶会客厅', '制作并装扮闪耀的15种语言3D名片的地方'], talk: ['对话会客厅', '让24小时多语言客服一直在线的地方'], logo: ['标志会客厅', '更换标志颜色并保存3D动效的地方'], friends: ['好友会客厅', '2027 盛大开业 — 3款新品正式发售 · Evolve Talk 免费体验1个月'], check: ['报告会客厅', '一眼体检您的品牌与社交媒体账号的地方'], deals: ['伙伴会客厅', '一起宣传、一起分收益的地方'], view: ['标志会客厅 · 保管箱', '随时更换标志颜色并领取高清PNG的地方'] } },

    es: { mic: 'Preguntar hablando', talk: '● En conversación · Toca para parar', type: 'Escribir', listening: 'Escuchando… adelante', nosupport: 'Este navegador no permite preguntar por voz. Usa ✍️ Escribir.', denied: 'Permite el micrófono para preguntar por voz o usa ✍️ Escribir.', nospeech: 'No te escuché bien. Repítelo o usa ✍️ Escribir.', verr: 'El reconocimiento de voz se detuvo. Usa ✍️ Escribir.', navAria: 'Ir a otra sala', cont: 'Continuando', greet: '¡Hola! Soy Byuri, tu guía. Este es la {name}: {tag}. ¡Pregunta hablando o escribiendo!', greetHome: '¡Hola! Soy Byuri, tu guía. ¡Pregunta hablando o escribiendo!', greetEtc: '¡Hola! Soy Byuri, tu guía. ¡Pregunta hablando o escribiendo!', bead: 'Preguntar a Byuri',
      ln: { crystal: ['Sala Cristal', 'Donde creas y personalizas una brillante tarjeta digital 3D en 15 idiomas'], talk: ['Sala de Chat', 'Donde tu asistente multilingüe 24 h permanece encendido'], logo: ['Sala de Logos', 'Donde cambias el color de tu logo y guardas su animación 3D'], friends: ['Sala de Amigos', 'Gran apertura 2027 — los 3 productos nuevos a la venta · prueba gratis de 1 mes de Evolve Talk'], check: ['Sala de Informes', 'Donde revisas tu marca y tus redes de un vistazo'], deals: ['Sala de Socios', 'Donde difundimos juntos y compartimos los ingresos'], view: ['Baúl de la Sala de Logos', 'Donde vuelves a cambiar el color de tu logo y descargas el PNG en alta calidad'] } },

    fr: { mic: 'Demander à la voix', talk: '● En conversation · Touchez pour arrêter', type: 'Écrire', listening: 'J’écoute… allez-y', nosupport: 'Ce navigateur ne permet pas les questions vocales. Utilisez ✍️ Écrire.', denied: 'Autorisez le micro pour demander à la voix, ou utilisez ✍️ Écrire.', nospeech: 'Je n’ai pas bien entendu. Répétez ou utilisez ✍️ Écrire.', verr: 'La reconnaissance vocale s’est arrêtée. Utilisez ✍️ Écrire.', navAria: 'Aller à un autre salon', cont: 'Suite', greet: 'Bonjour, je suis Byuri, votre guide ! Voici le {name} — {tag}. Posez votre question à la voix ou par écrit !', greetHome: 'Bonjour, je suis Byuri, votre guide ! Posez votre question à la voix ou par écrit !', greetEtc: 'Bonjour, je suis Byuri, votre guide ! Posez votre question à la voix ou par écrit !', bead: 'Demander à Byuri',
      ln: { crystal: ['Salon Cristal', 'Là où vous créez et personnalisez une carte de visite 3D éclatante en 15 langues'], talk: ['Salon Discussion', 'Là où votre assistant multilingue 24 h/24 reste allumé'], logo: ['Salon Logo', 'Là où vous changez la couleur de votre logo et gardez son animation 3D'], friends: ['Salon Amis', 'Grande ouverture 2027 — les 3 nouveaux produits en vente · essai gratuit d’1 mois d’Evolve Talk'], check: ['Salon Rapport', 'Là où votre marque et vos réseaux sociaux sont vérifiés en un coup d’œil'], deals: ['Salon Partenaires', 'Là où nous faisons connaître ensemble et partageons les revenus'], view: ['Coffre du Salon Logo', 'Là où vous changez encore la couleur de votre logo et téléchargez le PNG haute définition'] } },

    hi: { mic: 'बोलकर पूछें', talk: '● बातचीत जारी · बंद करने के लिए दबाएँ', type: 'लिखकर पूछें', listening: 'सुन रही हूँ… बोलिए', nosupport: 'इस ब्राउज़र में आवाज़ से पूछना उपलब्ध नहीं है। ✍️ लिखकर पूछें इस्तेमाल करें।', denied: 'माइक्रोफ़ोन की अनुमति दें तो आवाज़ से पूछ सकते हैं, या ✍️ लिखकर पूछें।', nospeech: 'ठीक से सुनाई नहीं दिया। दोबारा बोलिए या ✍️ लिखकर पूछें।', verr: 'आवाज़ सुनना रुक गया। कृपया ✍️ लिखकर पूछें।', navAria: 'दूसरे लाउंज पर जाएँ', cont: 'आगे', greet: 'नमस्ते, मैं आपकी गाइड ब्युरी हूँ! यह है {name} — {tag}। बोलकर पूछें या लिखकर पूछें!', greetHome: 'नमस्ते, मैं आपकी गाइड ब्युरी हूँ! कुछ भी पूछें — बोलकर या लिखकर!', greetEtc: 'नमस्ते, मैं आपकी गाइड ब्युरी हूँ! कुछ भी पूछें — बोलकर या लिखकर!', bead: 'गाइड ब्युरी से पूछें',
      ln: { crystal: ['क्रिस्टल लाउंज', 'जहाँ आप चमकदार 15-भाषा वाला 3D डिजिटल कार्ड बनाते और सजाते हैं'], talk: ['टॉक लाउंज', 'जहाँ आपका 24 घंटे का बहुभाषी सहायक हमेशा चालू रहता है'], logo: ['लोगो लाउंज', 'जहाँ आप अपने लोगो का रंग बदलते हैं और उसकी 3D मोशन भी सहेजते हैं'], friends: ['फ्रेंड्स लाउंज', '2027 ग्रैंड ओपनिंग — तीनों नए उत्पाद बिक्री पर · इवॉल्व टॉक 1 महीना मुफ़्त ट्रायल'], check: ['रिपोर्ट लाउंज', 'जहाँ आपके ब्रांड और सोशल मीडिया की एक नज़र में जाँच होती है'], deals: ['पार्टनर लाउंज', 'जहाँ हम साथ मिलकर प्रचार करते हैं और आय साझा करते हैं'], view: ['लोगो लाउंज तिजोरी', 'जहाँ आप लोगो का रंग कभी भी बदलकर HD PNG डाउनलोड करते हैं'] } },

    de: { mic: 'Per Sprache fragen', talk: '● Im Gespräch · Zum Beenden tippen', type: 'Schreiben', listening: 'Ich höre zu… sprechen Sie', nosupport: 'Sprachfragen sind in diesem Browser nicht verfügbar. Bitte ✍️ Schreiben nutzen.', denied: 'Bitte das Mikrofon erlauben oder ✍️ Schreiben nutzen.', nospeech: 'Das war nicht klar. Bitte noch einmal sprechen oder ✍️ Schreiben nutzen.', verr: 'Die Spracherkennung wurde beendet. Bitte ✍️ Schreiben nutzen.', navAria: 'Zu einer anderen Lounge wechseln', cont: 'Weiter', greet: 'Hallo, ich bin Byuri, deine Begleitung! Hier ist {name} — {tag}. Frag per Sprache oder schreib es!', greetHome: 'Hallo, ich bin Byuri, deine Begleitung! Frag per Sprache oder schreib es!', greetEtc: 'Hallo, ich bin Byuri, deine Begleitung! Frag per Sprache oder schreib es!', bead: 'Byuri fragen',
      ln: { crystal: ['Kristall-Lounge', 'Dort erstellst und gestaltest du eine glänzende 3D-Digitalkarte in 15 Sprachen'], talk: ['Talk-Lounge', 'Wo dein mehrsprachiger Assistent rund um die Uhr eingeschaltet bleibt'], logo: ['Logo-Lounge', 'Wo du die Farbe deines Logos änderst und seine 3D-Bewegung aufbewahrst'], friends: ['Friends-Lounge', 'Grand Opening 2027 — alle 3 neuen Produkte im Verkauf · Evolve Talk 1 Monat gratis testen'], check: ['Report-Lounge', 'Wo deine Marke und deine Kanäle auf einen Blick geprüft werden'], deals: ['Partner-Lounge', 'Wo wir gemeinsam bekannt machen und die Einnahmen teilen'], view: ['Logo-Lounge-Tresor', 'Wo du die Farbe deines Logos jederzeit änderst und das HD-PNG herunterlädst'] } },

    ar: { mic: 'اسأل بالصوت', talk: '● في المحادثة · اضغط للإيقاف', type: 'اكتب سؤالك', listening: 'أستمع… تفضّل', nosupport: 'السؤال الصوتي غير متاح في هذا المتصفح. استخدم ✍️ اكتب سؤالك.', denied: 'اسمح بالمايكروفون لتسأل بالصوت، أو استخدم ✍️ اكتب سؤالك.', nospeech: 'لم أسمع جيدًا. أعد المحاولة أو استخدم ✍️ اكتب سؤالك.', verr: 'توقف الاستماع الصوتي. يرجى استخدام ✍️ اكتب سؤالك.', navAria: 'الانتقال إلى صالة أخرى', cont: 'تكملة', greet: 'مرحبًا، أنا بيوري مرشدتك! هذه {name} — {tag}. اسأل صوتيًا أو اكتب سؤالك!', greetHome: 'مرحبًا، أنا بيوري مرشدتك! اسأل صوتيًا أو اكتب سؤالك!', greetEtc: 'مرحبًا، أنا بيوري مرشدتك! اسأل صوتيًا أو اكتب سؤالك!', bead: 'اسأل المرشدة بيوري',
      ln: { crystal: ['صالة الكريستال', 'هنا تُنشئ بطاقة رقمية ثلاثية الأبعاد متلألئة بـ15 لغة وتُنسّقها'], talk: ['صالة المحادثة', 'هنا يبقى مساعدك متعدد اللغات على مدار الساعة قيد التشغيل'], logo: ['صالة الشعار', 'هنا تغيّر لون شعارك وتحفظ حركته ثلاثية الأبعاد'], friends: ['صالة الأصدقاء', 'الافتتاح الكبير 2027 — المنتجات الثلاثة الجديدة للبيع · تجربة Evolve Talk مجانًا لشهر'], check: ['صالة التقرير', 'هنا تُفحص علامتك التجارية وحساباتك في لمحة'], deals: ['صالة الشركاء', 'هنا نُعرّف معًا ونتقاسم الأرباح'], view: ['خزانة صالة الشعار', 'هنا تغيّر لون شعارك وقتما تشاء وتحمّل PNG بجودة عالية'] } },

    pt: { mic: 'Perguntar por voz', talk: '● Em conversa · Toque para encerrar', type: 'Escrever', listening: 'Ouvindo… pode falar', nosupport: 'Este navegador não permite perguntas por voz. Use ✍️ Escrever.', denied: 'Permita o microfone para perguntar por voz ou use ✍️ Escrever.', nospeech: 'Não ouvi bem. Repita ou use ✍️ Escrever.', verr: 'O reconhecimento de voz parou. Use ✍️ Escrever.', navAria: 'Ir para outra sala', cont: 'Continuando', greet: 'Olá, sou a Byuri, sua guia! Aqui é {name} — {tag}. Pergunte por voz ou por escrito!', greetHome: 'Olá, sou a Byuri, sua guia! Pergunte por voz ou por escrito!', greetEtc: 'Olá, sou a Byuri, sua guia! Pergunte por voz ou por escrito!', bead: 'Perguntar à Byuri',
      ln: { crystal: ['Sala Cristal', 'Onde você cria e personaliza um cartão digital 3D brilhante em 15 idiomas'], talk: ['Sala de Conversa', 'Onde seu atendente multilíngue 24 h fica sempre ligado'], logo: ['Sala do Logo', 'Onde você troca a cor do seu logo e guarda sua animação 3D'], friends: ['Sala dos Amigos', 'Grande abertura 2027 — os 3 produtos novos à venda · teste grátis de 1 mês do Evolve Talk'], check: ['Sala do Relatório', 'Onde sua marca e suas redes são verificadas de relance'], deals: ['Sala dos Parceiros', 'Onde divulgamos juntos e compartilhamos a receita'], view: ['Cofre da Sala do Logo', 'Onde você troca a cor do logo de novo e baixa o PNG em alta qualidade'] } },

    it: { mic: 'Chiedi a voce', talk: '● In conversazione · Tocca per fermare', type: 'Scrivi', listening: 'Sto ascoltando… dimmi', nosupport: 'In questo browser le domande vocali non sono disponibili. Usa ✍️ Scrivi.', denied: 'Consenti il microfono per chiedere a voce, oppure usa ✍️ Scrivi.', nospeech: 'Non ho sentito bene. Ripeti o usa ✍️ Scrivi.', verr: 'Il riconoscimento vocale si è fermato. Usa ✍️ Scrivi.', navAria: 'Vai a un’altra lounge', cont: 'Continua', greet: 'Ciao, sono Byuri, la tua guida! Questa è la {name} — {tag}. Chiedi a voce o scrivendo!', greetHome: 'Ciao, sono Byuri, la tua guida! Chiedi a voce o scrivendo!', greetEtc: 'Ciao, sono Byuri, la tua guida! Chiedi a voce o scrivendo!', bead: 'Chiedi a Byuri',
      ln: { crystal: ['Lounge Cristallo', 'Dove crei e personalizzi un brillante biglietto da visita digitale 3D in 15 lingue'], talk: ['Lounge Chat', 'Dove il tuo assistente multilingue 24 ore su 24 resta acceso'], logo: ['Lounge Logo', 'Dove cambi il colore del tuo logo e conservi la sua animazione 3D'], friends: ['Lounge Amici', 'Grande apertura 2027 — i 3 nuovi prodotti in vendita · prova gratuita di 1 mese di Evolve Talk'], check: ['Lounge Report', 'Dove il tuo brand e i tuoi social vengono controllati a colpo d’occhio'], deals: ['Lounge Partner', 'Dove facciamo conoscere insieme e condividiamo i ricavi'], view: ['Cassaforte del Lounge Logo', 'Dove cambi di nuovo il colore del logo e scarichi il PNG ad alta qualità'] } },

    th: { mic: 'ถามด้วยเสียง', talk: '● กำลังคุย · แตะเพื่อหยุด', type: 'พิมพ์ถาม', listening: 'กำลังฟัง… พูดได้เลย', nosupport: 'เบราว์เซอร์นี้ใช้การถามด้วยเสียงไม่ได้ กรุณาใช้ ✍️ พิมพ์ถาม', denied: 'อนุญาตไมโครโฟนเพื่อถามด้วยเสียง หรือใช้ ✍️ พิมพ์ถาม', nospeech: 'ฟังไม่ชัดค่ะ ลองพูดอีกครั้งหรือใช้ ✍️ พิมพ์ถาม', verr: 'การฟังเสียงหยุดไปแล้ว กรุณาใช้ ✍️ พิมพ์ถาม', navAria: 'ไปเลานจ์อื่น', cont: 'ต่อจากเดิม', greet: 'สวัสดี ฉันคือบยูรี ไกด์ของคุณ! นี่คือ {name} — {tag} ถามด้วยเสียงหรือพิมพ์ก็ได้!', greetHome: 'สวัสดี ฉันคือบยูรี ไกด์ของคุณ! ถามด้วยเสียงหรือพิมพ์ก็ได้!', greetEtc: 'สวัสดี ฉันคือบยูรี ไกด์ของคุณ! ถามด้วยเสียงหรือพิมพ์ก็ได้!', bead: 'ถามไกด์บยูรี',
      ln: { crystal: ['คริสตัลเลานจ์', 'ที่สำหรับสร้างและตกแต่งนามบัตรดิจิทัล 3D 15 ภาษาให้เปล่งประกาย'], talk: ['ทอล์กเลานจ์', 'ที่ที่ผู้ช่วยหลายภาษาของคุณเปิดตลอด 24 ชั่วโมง'], logo: ['โลโก้เลานจ์', 'ที่สำหรับเปลี่ยนสีโลโก้และเก็บเอฟเฟกต์ 3D ไว้'], friends: ['เฟรนด์สเลานจ์', 'เปิดตัวยิ่งใหญ่ 2027 — สินค้าใหม่ทั้ง 3 วางขายแล้ว · ทดลองใช้ Evolve Talk ฟรี 1 เดือน'], check: ['รีพอร์ตเลานจ์', 'ที่สำหรับตรวจแบรนด์และโซเชียลของคุณได้ในพริบตา'], deals: ['พาร์ตเนอร์เลานจ์', 'ที่สำหรับช่วยกันบอกต่อและแบ่งรายได้'], view: ['ตู้เก็บโลโก้เลานจ์', 'ที่สำหรับเปลี่ยนสีโลโก้อีกครั้งและดาวน์โหลด PNG คุณภาพสูง'] } },

    id: { mic: 'Tanya dengan suara', talk: '● Sedang mengobrol · Ketuk untuk berhenti', type: 'Tulis saja', listening: 'Mendengarkan… silakan', nosupport: 'Browser ini tidak mendukung pertanyaan suara. Gunakan ✍️ Tulis saja.', denied: 'Izinkan mikrofon untuk bertanya dengan suara, atau gunakan ✍️ Tulis saja.', nospeech: 'Kurang terdengar. Coba ulangi atau gunakan ✍️ Tulis saja.', verr: 'Pendengaran suara berhenti. Gunakan ✍️ Tulis saja.', navAria: 'Pindah ke lounge lain', cont: 'Lanjutan', greet: 'Halo, saya Byuri, pemandu Anda! Ini {name} — {tag}. Tanya dengan suara atau tulis saja!', greetHome: 'Halo, saya Byuri, pemandu Anda! Tanya dengan suara atau tulis saja!', greetEtc: 'Halo, saya Byuri, pemandu Anda! Tanya dengan suara atau tulis saja!', bead: 'Tanya pemandu Byuri',
      ln: { crystal: ['Lounge Kristal', 'Tempat membuat dan menghias kartu nama digital 3D 15 bahasa yang berkilau'], talk: ['Lounge Obrolan', 'Tempat asisten multibahasa 24 jam Anda selalu menyala'], logo: ['Lounge Logo', 'Tempat mengganti warna logo dan menyimpan animasi 3D-nya'], friends: ['Lounge Teman', 'Grand Opening 2027 — ketiga produk baru resmi dijual · uji coba gratis 1 bulan Evolve Talk'], check: ['Lounge Laporan', 'Tempat merek dan media sosial Anda diperiksa sekilas'], deals: ['Lounge Mitra', 'Tempat bersama memperkenalkan dan berbagi pendapatan'], view: ['Brankas Lounge Logo', 'Tempat mengganti warna logo lagi dan mengunduh PNG berkualitas tinggi'] } },

    vi: { mic: 'Hỏi bằng giọng nói', talk: '● Đang trò chuyện · Nhấn để dừng', type: 'Viết câu hỏi', listening: 'Đang nghe… mời bạn nói', nosupport: 'Trình duyệt này không hỗ trợ hỏi bằng giọng nói. Hãy dùng ✍️ Viết câu hỏi.', denied: 'Hãy cho phép micro để hỏi bằng giọng nói, hoặc dùng ✍️ Viết câu hỏi.', nospeech: 'Chưa nghe rõ. Hãy nói lại hoặc dùng ✍️ Viết câu hỏi.', verr: 'Nhận giọng nói đã dừng. Hãy dùng ✍️ Viết câu hỏi.', navAria: 'Chuyển sang phòng chờ khác', cont: 'Tiếp tục', greet: 'Xin chào, tôi là Byuri, hướng dẫn viên của bạn! Đây là {name} — {tag}. Hỏi bằng giọng nói hoặc viết ra nhé!', greetHome: 'Xin chào, tôi là Byuri, hướng dẫn viên của bạn! Hỏi bằng giọng nói hoặc viết ra nhé!', greetEtc: 'Xin chào, tôi là Byuri, hướng dẫn viên của bạn! Hỏi bằng giọng nói hoặc viết ra nhé!', bead: 'Hỏi hướng dẫn viên Byuri',
      ln: { crystal: ['Phòng chờ Pha lê', 'Nơi bạn tạo và trang trí danh thiếp số 3D 15 ngôn ngữ lấp lánh'], talk: ['Phòng chờ Trò chuyện', 'Nơi trợ lý đa ngôn ngữ 24/7 của bạn luôn bật'], logo: ['Phòng chờ Logo', 'Nơi bạn đổi màu logo và lưu cả chuyển động 3D'], friends: ['Phòng chờ Bạn bè', 'Khai trương 2027 — cả 3 sản phẩm mới đã mở bán · dùng thử miễn phí 1 tháng Evolve Talk'], check: ['Phòng chờ Báo cáo', 'Nơi thương hiệu và mạng xã hội của bạn được kiểm tra trong nháy mắt'], deals: ['Phòng chờ Đối tác', 'Nơi cùng lan tỏa và chia sẻ doanh thu'], view: ['Kho Phòng chờ Logo', 'Nơi bạn đổi lại màu logo và tải PNG chất lượng cao'] } },

    nl: { mic: 'Vraag met je stem', talk: '● In gesprek · Tik om te stoppen', type: 'Typ het', listening: 'Ik luister… ga je gang', nosupport: 'Spraakvragen werken niet in deze browser. Gebruik ✍️ Typ het.', denied: 'Sta de microfoon toe om met je stem te vragen, of gebruik ✍️ Typ het.', nospeech: 'Dat verstond ik niet. Zeg het nog eens of gebruik ✍️ Typ het.', verr: 'Spraakherkenning is gestopt. Gebruik ✍️ Typ het.', navAria: 'Naar een andere lounge', cont: 'Verder', greet: 'Hoi, ik ben Byuri, je gids! Dit is de {name} — {tag}. Vraag het met je stem of typ het!', greetHome: 'Hoi, ik ben Byuri, je gids! Vraag het met je stem of typ het!', greetEtc: 'Hoi, ik ben Byuri, je gids! Vraag het met je stem of typ het!', bead: 'Byuri vragen',
      ln: { crystal: ['Kristal Lounge', 'Waar je een glanzende 3D-digitale kaart in 15 talen maakt en aankleedt'], talk: ['Talk Lounge', 'Waar je meertalige assistent 24/7 aan blijft staan'], logo: ['Logo Lounge', 'Waar je de kleur van je logo verandert en de 3D-beweging bewaart'], friends: ['Friends Lounge', 'Grand Opening 2027 — alle 3 nieuwe producten te koop · Evolve Talk 1 maand gratis proberen'], check: ['Rapport Lounge', 'Waar je merk en socials in één oogopslag worden doorgelicht'], deals: ['Partner Lounge', 'Waar we samen bekendheid geven en de opbrengst delen'], view: ['Kluis van de Logo Lounge', 'Waar je de kleur van je logo opnieuw kiest en de HD-PNG downloadt'] } }
  };

  /* 톡 라운지 상단 안내 바 — 2027 그랜드 오픈: 에볼브 톡 1개월 무료 체험(암호 「친구」) 톤 (15개국어) */
  var VIP_LINK = {
    ko: '🎁 에볼브 톡 1개월 무료 체험(암호 「친구」) · 내 채팅 링크 바로 발급받기',
    en: '🎁 Evolve Talk 1-month free trial (codeword 「친구」) · Get my chat link instantly',
    ja: '🎁 エボルブ トーク1か月無料体験（合言葉「친구」）· マイチャットリンクをすぐ発行',
    zh: '🎁 Evolve Talk 免费体验1个月（暗号「친구」）· 立即领取我的聊天链接',
    es: '🎁 Prueba gratis de 1 mes de Evolve Talk (clave 「친구」) · Obtener mi enlace de chat al instante',
    fr: '🎁 Essai gratuit d’1 mois d’Evolve Talk (code 「친구」) · Obtenir mon lien de chat immédiatement',
    hi: '🎁 इवॉल्व टॉक 1 महीना मुफ़्त ट्रायल (कोडवर्ड 「친구」) · मेरा चैट लिंक तुरंत पाएँ',
    de: '🎁 Evolve Talk 1 Monat gratis testen (Kennwort 「친구」) · Meinen Chat-Link sofort erhalten',
    ar: '🎁 تجربة إيفولف توك المجانية لشهر (الرمز 「친구」) · احصل على رابط محادثتي فورًا',
    pt: '🎁 Teste grátis de 1 mês do Evolve Talk (senha 「친구」) · Receber meu link de chat na hora',
    it: '🎁 Prova gratuita di 1 mese di Evolve Talk (codice 「친구」) · Ottieni subito il link della mia chat',
    th: '🎁 ทดลองใช้ Evolve Talk ฟรี 1 เดือน (รหัส 「친구」) · รับลิงก์แชทของฉันทันที',
    id: '🎁 Uji coba gratis 1 bulan Evolve Talk (kode 「친구」) · Dapatkan tautan obrolan saya sekarang',
    vi: '🎁 Dùng thử miễn phí 1 tháng Evolve Talk (mật danh 「친구」) · Nhận ngay liên kết trò chuyện của tôi',
    nl: '🎁 Evolve Talk 1 maand gratis proberen (wachtwoord 「친구」) · Ontvang direct mijn chatlink'
  };

  /* 정문(/) 상단 연말 행사 1줄 배너 — /friends/ 연결 (15개국어) */
  var HOME_BANNER = {
    ko: '🎉 2027 새해 그랜드 오픈 · 미리보기 무료 · 에볼브 톡 1개월 무료(암호 「친구」) · 선착순 100명 · 1월 7일까지 →',
    en: '🎉 2027 New Year Grand Opening · Free preview · Evolve Talk 1 month free (codeword 「친구」) · First 100 · until Jan 7 →',
    ja: '🎉 2027 新年グランドオープン · プレビュー無料 · エボルブ トーク1か月無料（合言葉「친구」）· 先着100名 · 1月7日まで →',
    zh: '🎉 2027 新年盛大开业 · 免费预览 · Evolve Talk 免费1个月（暗号「친구」）· 前100名 · 截至1月7日 →',
    es: '🎉 Gran apertura de Año Nuevo 2027 · Vista previa gratis · Evolve Talk 1 mes gratis (clave 「친구」) · Primeros 100 · hasta el 7 de enero →',
    fr: '🎉 Grande ouverture du Nouvel An 2027 · Aperçu gratuit · Evolve Talk 1 mois offert (code 「친구」) · 100 premiers · jusqu’au 7 janvier →',
    hi: '🎉 2027 नववर्ष ग्रैंड ओपनिंग · मुफ़्त प्रीव्यू · इवॉल्व टॉक 1 महीना मुफ़्त (कोडवर्ड 「친구」) · पहले 100 · 7 जनवरी तक →',
    de: '🎉 Grand Opening zum neuen Jahr 2027 · Kostenlose Vorschau · Evolve Talk 1 Monat gratis (Kennwort 「친구」) · Erste 100 · bis 7. Januar →',
    ar: '🎉 الافتتاح الكبير للعام الجديد 2027 · معاينة مجانية · إيفولف توك شهر مجانًا (الرمز 「친구」) · أول 100 · حتى 7 يناير →',
    pt: '🎉 Grande abertura de Ano Novo 2027 · Prévia grátis · Evolve Talk 1 mês grátis (senha 「친구」) · Primeiros 100 · até 7 de janeiro →',
    it: '🎉 Grande apertura di Capodanno 2027 · Anteprima gratuita · Evolve Talk 1 mese gratis (codice 「친구」) · Primi 100 · fino al 7 gennaio →',
    th: '🎉 เปิดตัวใหญ่ปีใหม่ 2027 · ดูตัวอย่างฟรี · Evolve Talk ฟรี 1 เดือน (รหัส 「친구」) · 100 คนแรก · ถึง 7 ม.ค. →',
    id: '🎉 Grand Opening Tahun Baru 2027 · Pratinjau gratis · Evolve Talk gratis 1 bulan (kode 「친구」) · 100 pertama · hingga 7 Jan →',
    vi: '🎉 Khai trương lớn đầu năm 2027 · Xem trước miễn phí · Evolve Talk miễn phí 1 tháng (mật danh 「친구」) · 100 người đầu · đến 7/1 →',
    nl: '🎉 Nieuwjaars Grand Opening 2027 · Gratis voorbeeld · Evolve Talk 1 maand gratis (wachtwoord 「친구」) · Eerste 100 · tot 7 januari →'
  };

  /* 2026-12-31 · 뮤즈 P0 3차 — /crystal/ · /talk/ · /logo/ 첫 화면 상단 얇은 0원 행사 배너 (15개국어) */
  var PAGE_BANNER = {
    ko: '🎉 2027 새해 그랜드 오픈 · 미리보기 무료 · 에볼브 톡 1개월 무료(암호 「친구」) · 선착순 100명 · 1월 7일까지 →',
    en: '🎉 2027 New Year Grand Opening · Free preview · Evolve Talk 1 month free (codeword 「친구」) · First 100 · until Jan 7 →',
    ja: '🎉 2027 新年グランドオープン · プレビュー無料 · エボルブ トーク1か月無料（合言葉「친구」）· 先着100名 · 1月7日まで →',
    zh: '🎉 2027 新年盛大开业 · 免费预览 · Evolve Talk 免费1个月（暗号「친구」）· 前100名 · 截至1月7日 →',
    es: '🎉 Gran apertura de Año Nuevo 2027 · Vista previa gratis · Evolve Talk 1 mes gratis (clave 「친구」) · Primeros 100 · hasta el 7 de enero →',
    fr: '🎉 Grande ouverture du Nouvel An 2027 · Aperçu gratuit · Evolve Talk 1 mois offert (code 「친구」) · 100 premiers · jusqu’au 7 janvier →',
    hi: '🎉 2027 नववर्ष ग्रैंड ओपनिंग · मुफ़्त प्रीव्यू · इवॉल्व टॉक 1 महीना मुफ़्त (कोडवर्ड 「친구」) · पहले 100 · 7 जनवरी तक →',
    de: '🎉 Grand Opening zum neuen Jahr 2027 · Kostenlose Vorschau · Evolve Talk 1 Monat gratis (Kennwort 「친구」) · Erste 100 · bis 7. Januar →',
    ar: '🎉 الافتتاح الكبير للعام الجديد 2027 · معاينة مجانية · إيفولف توك شهر مجانًا (الرمز 「친구」) · أول 100 · حتى 7 يناير →',
    pt: '🎉 Grande abertura de Ano Novo 2027 · Prévia grátis · Evolve Talk 1 mês grátis (senha 「친구」) · Primeiros 100 · até 7 de janeiro →',
    it: '🎉 Grande apertura di Capodanno 2027 · Anteprima gratuita · Evolve Talk 1 mese gratis (codice 「친구」) · Primi 100 · fino al 7 gennaio →',
    th: '🎉 เปิดตัวใหญ่ปีใหม่ 2027 · ดูตัวอย่างฟรี · Evolve Talk ฟรี 1 เดือน (รหัส 「친구」) · 100 คนแรก · ถึง 7 ม.ค. →',
    id: '🎉 Grand Opening Tahun Baru 2027 · Pratinjau gratis · Evolve Talk gratis 1 bulan (kode 「친구」) · 100 pertama · hingga 7 Jan →',
    vi: '🎉 Khai trương lớn đầu năm 2027 · Xem trước miễn phí · Evolve Talk miễn phí 1 tháng (mật danh 「친구」) · 100 người đầu · đến 7/1 →',
    nl: '🎉 Nieuwjaars Grand Opening 2027 · Gratis voorbeeld · Evolve Talk 1 maand gratis (wachtwoord 「친구」) · Eerste 100 · tot 7 januari →'
  };

  var EMO = { crystal: '💎', talk: '💬', logo: '✨', friends: '🎁', check: '🔎', deals: '🤝', view: '🗂️' };
  var NAV = ['crystal', 'talk', 'logo', 'friends', 'check', 'deals'];
  var NAVPATH = { crystal: '/crystal/', talk: '/talk/', logo: '/logo/', friends: '/friends/', check: '/check/', deals: '/deals/' };

  function curLang() {
    var l = String(document.documentElement.getAttribute('lang') || 'ko').toLowerCase().slice(0, 2);
    if (L[l]) return l;
    try { var m = String(localStorage.getItem('se_lang_manual') || localStorage.getItem('se_logo_lang') || localStorage.getItem('se_live_lang') || '').slice(0, 2).toLowerCase(); if (L[m]) return m; } catch (e) {}
    return 'ko';
  }
  function T() { return L[curLang()] || L.ko; }

  function loungeOf() {
    var p = (location.pathname || '/').toLowerCase();
    if (/^\/crystal(\/|$)/.test(p)) return 'crystal';
    if (/^\/talk(\/|$)/.test(p)) return 'talk';
    if (/^\/logo\/view(\/|$)/.test(p)) return 'view';
    if (/^\/logo(\/|$)/.test(p)) return 'logo';
    if (/^\/friends(\/|$)/.test(p)) return 'friends';
    if (/^\/check(\/|$)/.test(p)) return 'check';
    if (/^\/deals(\/|$)/.test(p)) return 'deals';
    if (p === '/' || p === '/index.html') return 'home';
    return 'other';
  }
  var LOUNGE = loungeOf();

  /* ─────────────────────────── CSS ─────────────────────────── */
  var CSS = [
    'html body #sechatRoot.sechat-root{z-index:2147483200 !important}',
    'html body .sechat-panel{z-index:2147483300 !important}',
    'html body .sechat-root .sechat-fab{z-index:2147483290 !important}',
    'html body .sechat-root .sechat-fab,html body .sechat-root .sechat-nudge{display:none !important}',
    'html body .sechat-nudge{z-index:2147483280 !important}',
    /* ── 40px 별이 구슬 ── */
    '.sel-bead{position:fixed !important;right:12px;bottom:calc(var(--sel-bead-b,16px) + env(safe-area-inset-bottom,0px));width:40px;height:40px;min-width:40px;min-height:40px;max-width:40px;max-height:40px;padding:0;margin:0;border-radius:50%;border:1px solid rgba(226,246,255,.92);box-sizing:border-box;cursor:pointer;z-index:2147483600;display:flex;align-items:center;justify-content:center;background:conic-gradient(from 205deg,#0FD6B4,#2BA8F5 32%,#6C63FF 62%,#12C9A6 100%);box-shadow:0 0 0 1px rgba(120,200,255,.20),0 0 12px rgba(150,215,255,.45),0 8px 20px rgba(8,40,60,.34),0 2px 6px rgba(8,40,60,.22);-webkit-tap-highlight-color:transparent;transition:transform .16s ease,box-shadow .16s ease;overflow:hidden}',
    '.sel-bead:hover{transform:scale(1.07)}',
    '.sel-bead:active{transform:scale(.94)}',
    '.sel-bead:focus-visible{outline:3px solid #16a34a;outline-offset:2px}',
    '.sel-bead img{width:40px;height:40px;min-width:40px;min-height:40px;border-radius:50%;object-fit:cover;display:block;pointer-events:none;user-select:none;-webkit-user-drag:none}',
    '.sel-bead::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35),inset 0 -6px 10px rgba(0,0,0,.14);pointer-events:none}',
    '.sel-bead.is-open{box-shadow:0 0 0 3px rgba(15,214,180,.45),0 8px 20px rgba(8,40,60,.34)}',
    /* ── 별이 채팅창 프로필 아바타 — 공식 5각 크리스탈 별 요정 이미지 (2026-12-31) ── */
    /* 2027-01-01 · 실폰 /privacy/ 에서 128px 별이 이미지가 헤더를 밀어내던 버그 — 34×34 원형 아바타로 강제 고정 */
    '#sechatPanel .sechat-head .sechat-hav{width:34px !important;height:34px !important;min-width:34px !important;max-width:34px !important;min-height:34px !important;max-height:34px !important;flex:0 0 34px !important;border-radius:50% !important;overflow:hidden !important;display:block !important;box-sizing:border-box !important;background:url("/assets/byuri-mascot-128.webp") center/cover no-repeat !important;color:transparent !important;font-size:0 !important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.55)}',
    '#sechatPanel .sechat-head .sechat-hav img{width:34px !important;height:34px !important;min-width:34px !important;max-width:34px !important;min-height:34px !important;max-height:34px !important;flex:0 0 34px !important;border-radius:50% !important;overflow:hidden !important;object-fit:cover !important;display:block !important;pointer-events:none}',
    /* ── 별이 말풍선 ── */
    '.sel-say{position:fixed;right:10px;bottom:calc(var(--sel-bead-b,16px) + 50px + env(safe-area-inset-bottom,0px));max-width:min(268px,calc(100vw - 76px));padding:10px 12px;border-radius:16px 16px 4px 16px;background:#ffffff;color:#0D211B;font:600 13px/1.5 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;box-shadow:0 12px 30px rgba(8,40,60,.22),0 2px 6px rgba(8,40,60,.12);border:1px solid rgba(13,33,27,.08);z-index:2147483599;word-break:keep-all;opacity:0;transform:translateY(6px) scale(.98);transition:opacity .2s ease,transform .2s ease;pointer-events:none;text-align:start}',
    '.sel-say.on{opacity:1;transform:none;pointer-events:auto}',
    'html[dir="rtl"] .sel-say{right:auto;left:10px;border-radius:16px 16px 16px 4px;text-align:right}',
    /* ── 라운지 머리글 ── */
    '.sel-lounge{position:relative;margin:0 0 12px;padding:12px 14px 10px;border-radius:16px;background:rgba(127,127,127,.10);border:1px solid rgba(127,127,127,.22);color:inherit;font-family:inherit;text-align:start}',
    '.sel-lounge-kick{margin:0 0 2px;font-size:10.5px;letter-spacing:.16em;font-weight:800;opacity:.62;text-transform:uppercase}',
    '.sel-lounge-name{margin:0;font-size:20px;line-height:1.25;font-weight:900;letter-spacing:-.01em}',
    '.sel-lounge-name .em{font-style:normal;margin-inline-end:4px}',
    '.sel-lounge-sub{margin:3px 0 0;font-size:13px;line-height:1.45;font-weight:600;opacity:.82;word-break:keep-all}',
    '.sel-nav{display:flex;flex-wrap:wrap;gap:6px;row-gap:6px;margin-top:10px;overflow-x:visible;scrollbar-width:none;padding-bottom:2px}',
    /* 2026-12-31 · 뮤즈 P0 / 루나 82 — 390px 모바일에서 6개 라운지 탭이 잘리지 않고 100% 보이도록 줄바꿈 */
    '@media (max-width:430px){ .sel-lounge{padding:11px 12px 10px} .sel-nav{gap:5px;row-gap:5px;margin-top:9px} .sel-nav a{font-size:11px;padding:5px 8px;gap:3px;line-height:1.15} }',
    '.sel-nav::-webkit-scrollbar{display:none}',
    '.sel-nav a{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;padding:6px 10px;border-radius:999px;border:1px solid rgba(127,127,127,.28);background:rgba(127,127,127,.08);color:inherit;text-decoration:none;font-size:12px;font-weight:700;line-height:1.2;white-space:nowrap}',
    '.sel-nav a[aria-current="page"]{background:linear-gradient(135deg,#0FD6B4,#2BA8F5 55%,#6C63FF);color:#fff;border-color:transparent}',
    '.sel-lounge--slim{margin:0;border-radius:0;border:0;border-bottom:1px solid rgba(127,127,127,.22);padding:7px 12px 6px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:rgba(127,127,127,.07)}',
    '.sel-lounge--slim .sel-lounge-name{font-size:14.5px}',
    '.sel-lounge--slim .sel-lounge-sub{font-size:11.5px;margin:0;opacity:.78}',
    '.sel-lounge--slim .sel-lounge-kick{display:none}',
    /* 2027-01-02 · /logo/ — 회색 「SHORTS EVOLVE · LOUNGE」 이름표 카드 제거. 라운지 이동 6개 칩(nav)만 담는 숨은 그릇(칩은 /logo/ 스크립트가 맨 아래 #loungeNavBottom 으로 옮긴다) */
    '.sel-lounge--navonly{display:none !important}',
    /* ── 별이 패널 안 말로 묻기·글로 쓰기 ── */
    '.sel-voice{display:flex;gap:8px;padding:8px 10px 2px;background:transparent}',
    '.sel-vbtn{flex:1 1 0;min-height:38px;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:7px 8px;border-radius:999px;border:1px solid rgba(127,127,127,.28);background:rgba(127,127,127,.09);color:inherit;font:800 13.5px/1.2 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent;letter-spacing:-.01em;transition:transform .12s ease,background .15s ease}',
    '.sel-vbtn b{font-weight:800}',
    '.sel-vbtn:active{transform:scale(.97)}',
    '.sel-vbtn-mic{background:linear-gradient(135deg,rgba(15,214,180,.20),rgba(43,168,245,.20) 55%,rgba(108,99,255,.20));border-color:rgba(43,168,245,.35)}',
    '.sel-vbtn-mic[aria-pressed="true"]{background:linear-gradient(135deg,#0FD6B4,#2BA8F5 60%,#6C63FF);color:#fff;border-color:transparent;animation:selpulse 1.1s ease-in-out infinite}',
    '@keyframes selpulse{0%,100%{box-shadow:0 0 0 0 rgba(15,214,180,.45)}50%{box-shadow:0 0 0 6px rgba(15,214,180,0)}}',
    '.sel-vbtn-mic.is-live{background:linear-gradient(135deg,#ef4444,#f97316 55%,#dc2626);color:#fff;border-color:transparent;animation:selpulseLive 1.1s ease-in-out infinite}',
    '.sel-vbtn-mic.is-live > span{display:none}',
    '@keyframes selpulseLive{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.55)}50%{box-shadow:0 0 0 7px rgba(239,68,68,0)}}',
    '.sel-tip{padding:2px 12px 4px;font:600 12px/1.45 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;color:#b45309;background:transparent}',
    '.sel-tip:empty{display:none}',
    '.sel-cont{margin:0 0 8px;padding:6px 10px;border-radius:10px;background:rgba(127,127,127,.12);font:600 12px/1.45 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;opacity:.85;word-break:break-word}',
    '@media (max-width:768px){ .sel-lounge-name{font-size:18px} .sel-lounge-sub{font-size:12.5px} .sel-nav a{font-size:11.5px;padding:5px 9px} }',
    '@media (prefers-reduced-motion:reduce){ .sel-bead,.sel-say,.sel-vbtn{transition:none} .sel-vbtn-mic[aria-pressed="true"],.sel-vbtn-mic.is-live{animation:none} }',
    /* ── 2026-12-31 긴급: 상단 4색 테마 구슬(오브) 전 페이지 40px × 40px 강제 통일 ── */
    'html[lang] body .thbtn.thbtn,html[lang] body .tswatch.tswatch,html[lang] body .se-thbar--beads .se-thbtn.se-thbtn,html[lang] body .se-thbar .se-thbtn.se-thbtn[data-se-theme-btn]{box-sizing:border-box !important;width:40px !important;height:40px !important;min-width:40px !important;min-height:40px !important;max-width:40px !important;max-height:40px !important;flex:0 0 40px !important;padding:0 !important;margin:0 !important;transform:none !important}',
    'html[lang] body .thbtn.thbtn:hover,html[lang] body .thbtn.thbtn:active,html[lang] body .tswatch.tswatch:hover,html[lang] body .tswatch.tswatch:active,html[lang] body .se-thbar--beads .se-thbtn.se-thbtn:hover,html[lang] body .se-thbar--beads .se-thbtn.se-thbtn:active{transform:none !important}',
    'html[lang] body .thpill{padding:4px 9px !important;gap:8px !important}',
    'html[lang] body .thpill .thbtn.thbtn:focus-visible,html[lang] body .tswatch.tswatch:focus-visible{outline-offset:1px !important}',
    /* ── 정문(/) 연말 행사 1줄 배너 ── */
    '.sel-hbanner{display:block;margin:0 0 12px;padding:10px 14px;border-radius:14px;background:linear-gradient(135deg,#FFF3CE,#FFE29A);color:#5B4408;font:800 13px/1.45 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;text-decoration:none;text-align:center;word-break:keep-all;box-shadow:0 6px 18px rgba(120,90,10,.16);border:1px solid rgba(190,150,40,.35)}',
    '.sel-hbanner:active{transform:scale(.99)}',
    /* ── 2026-12-31 · 뮤즈 P0 3차 — /crystal/ · /talk/ · /logo/ 첫 화면 상단 얇은 0원 행사 배너 ── */
    '.sel-pbanner{display:block;box-sizing:border-box;width:100%;max-width:100%;margin:0 0 8px;padding:8px 14px;border-radius:16px;background:linear-gradient(135deg,#FFF3CE,#FFE29A);color:#5B4408;font:800 12px/1.4 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;text-decoration:none;text-align:center;white-space:normal;overflow:visible;text-overflow:clip;word-break:keep-all;overflow-wrap:break-word;text-wrap:balance;box-shadow:0 4px 12px rgba(120,90,10,.16);border:1px solid rgba(190,150,40,.42)}',
    '.sel-pbanner:active{transform:scale(.99)}',
    'main.wrap > .sel-pbanner{margin:8px 12px 2px;width:calc(100% - 24px)}',
    '#app > .sel-pbanner{margin:6px auto 4px;width:calc(100% - 20px);flex:0 0 auto}',
    'html[dir="rtl"] .sel-pbanner{direction:rtl}',
    /* 한 화면(풀스크린) 명함 모드에서는 100dvh 정렬을 지키기 위해 배너를 접는다 */
    'html[data-layout="full"] .sel-pbanner{display:none !important}',
    /* 별이 패널을 열면 40px 구슬 위로 패널을 올린다 — 구슬이 보내기 버튼을 가리지 않게 */
    'html body #sechatRoot:has(#sechatFab[aria-expanded="true"]) .sechat-panel{bottom:calc(var(--sel-bead-b,16px) + 46px) !important;max-height:calc(100dvh - var(--sel-bead-b,16px) - 64px) !important}',
    'html body #sechatRoot:has(#sechatFab[aria-expanded="true"]) .sechat-nudge{display:none !important}',
    /* 2027-01-01 · 뮤즈 82 확인 ② — 모바일(<=768px)에서 패널을 열면 구슬이 패널 머리(닫기 ×)를 가리지 않게 구슬을 잠시 숨긴다 (패널 닫으면 원래대로) */
    '@media (max-width:768px){ html body .sel-bead.is-open{visibility:hidden !important;pointer-events:none !important} }',
    /* ── 2026-12-31f · 살아 움직이는 별이 단계별 반짝 코치 (순수 CSS 키프레임) ── */
    '.sel-bead{overflow:visible}',
    '.sel-bead.sel-guide{animation:selCoachBreath 2.5s ease-in-out infinite}',
    '@keyframes selCoachBreath{0%,100%{box-shadow:0 0 0 1px rgba(120,200,255,.22),0 0 12px rgba(108,99,255,.35),0 8px 20px rgba(8,40,60,.34),0 2px 6px rgba(8,40,60,.22)}50%{box-shadow:0 0 0 4px rgba(108,99,255,.34),0 0 24px 6px rgba(43,168,245,.62),0 8px 20px rgba(8,40,60,.34),0 2px 6px rgba(8,40,60,.22)}}',
    '.sel-bead.sel-guide::before{content:"";position:absolute;inset:-5px;border-radius:50%;pointer-events:none;background:conic-gradient(from 0deg,rgba(43,168,245,0) 0deg,rgba(43,168,245,.95) 70deg,rgba(108,99,255,.95) 150deg,rgba(15,214,180,.9) 230deg,rgba(43,168,245,0) 300deg,rgba(43,168,245,0) 360deg);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px));animation:selCoachRing 3.2s linear infinite}',
    '@keyframes selCoachRing{to{transform:rotate(360deg)}}',
    '.sel-bead.sel-happy{animation:selCoachBounce .8s cubic-bezier(.34,1.56,.64,1)}',
    '@keyframes selCoachBounce{0%{transform:scale(1)}25%{transform:scale(1.18) translateY(-2px)}45%{transform:scale(.94)}65%{transform:scale(1.07)}82%{transform:scale(.99)}100%{transform:scale(1)}}',
    '.sel-bead.sel-happy::before{content:"";position:absolute;inset:-3px;border-radius:50%;pointer-events:none;animation:selCoachPrism .8s ease-out}',
    '@keyframes selCoachPrism{0%{opacity:0;transform:scale(.86);box-shadow:0 0 0 0 rgba(16,185,129,0)}25%{opacity:1;box-shadow:0 0 0 3px rgba(16,185,129,.72),0 0 20px 8px rgba(250,204,21,.85)}100%{opacity:0;transform:scale(1.5);box-shadow:0 0 0 10px rgba(250,204,21,0),0 0 30px 14px rgba(16,185,129,0)}}',
    '.sel-bead.sel-oops{animation:selCoachWobble .5s ease-in-out}',
    '@keyframes selCoachWobble{0%{transform:rotate(0)}18%{transform:rotate(-9deg) translateX(-2px)}38%{transform:rotate(8deg) translateX(2px)}58%{transform:rotate(-6deg)}78%{transform:rotate(4deg)}100%{transform:rotate(0)}}',
    '.sel-bead.sel-oops::before{content:"";position:absolute;inset:-3px;border-radius:50%;pointer-events:none;animation:selCoachCoral .5s ease-out}',
    '@keyframes selCoachCoral{0%{opacity:0;transform:scale(.9)}30%{opacity:1;box-shadow:0 0 0 3px rgba(255,107,74,.72),0 0 18px 6px rgba(255,107,74,.55)}100%{opacity:0;transform:scale(1.35);box-shadow:0 0 0 8px rgba(255,107,74,0),0 0 24px 10px rgba(255,107,74,0)}}',
    '.se-coach-next{outline:2.5px solid rgba(43,168,245,.9) !important;outline-offset:3px !important;animation:seCoachGlow 1.5s ease-in-out infinite !important}',
    '@keyframes seCoachGlow{0%,100%{outline-color:rgba(43,168,245,.9)}50%{outline-color:rgba(108,99,255,.95)}}',
    '@media (prefers-reduced-motion:reduce){ .sel-bead.sel-guide,.sel-bead.sel-happy,.sel-bead.sel-oops{animation:none !important} .sel-bead.sel-guide::before,.sel-bead.sel-happy::before,.sel-bead.sel-oops::before{animation:none !important;opacity:.6} .se-coach-next{animation:none !important;outline-color:rgba(43,168,245,.8) !important} }',
    /* ══ 2026-12-31 · 뮤즈 4차 — 별이 스포트라이트 투어 가이드 ══ */
    '#seTour{position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147483700;pointer-events:none;display:none}',
    '#seTour.on{display:block}',
    '#seTourRing{position:absolute;border-radius:16px;border:3px solid #2BA8F5;box-shadow:0 0 0 9999px rgba(6,20,30,.42),0 0 0 4px rgba(43,168,245,.28),0 0 24px 6px rgba(43,168,245,.75);animation:seTourPulse 1.4s ease-in-out infinite;transition:left .28s cubic-bezier(.2,.8,.2,1),top .28s cubic-bezier(.2,.8,.2,1),width .28s cubic-bezier(.2,.8,.2,1),height .28s cubic-bezier(.2,.8,.2,1);pointer-events:none}',
    '@keyframes seTourPulse{0%,100%{border-color:#2BA8F5;box-shadow:0 0 0 9999px rgba(6,20,30,.42),0 0 0 4px rgba(43,168,245,.28),0 0 22px 4px rgba(43,168,245,.65)}50%{border-color:#6C63FF;box-shadow:0 0 0 9999px rgba(6,20,30,.42),0 0 0 6px rgba(108,99,255,.40),0 0 34px 10px rgba(108,99,255,.85)}}',
    '#seTourBubble{position:absolute;z-index:2;pointer-events:auto;box-sizing:border-box;max-width:calc(100vw - 24px);padding:10px 12px;border-radius:14px;background:#fff;color:#0D211B;box-shadow:0 12px 30px rgba(8,40,60,.30),0 2px 6px rgba(8,40,60,.14);border:1px solid rgba(13,33,27,.10);font:700 13px/1.45 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;display:flex;flex-direction:column;gap:8px}',
    '.se-tour-step{display:inline-flex;align-self:flex-start;padding:1px 8px;border-radius:999px;background:linear-gradient(135deg,#0FD6B4,#2BA8F5 60%,#6C63FF);color:#fff;font-size:11px;font-weight:900;letter-spacing:.02em}',
    '.se-tour-tip{word-break:keep-all}',
    '.se-tour-acts{display:flex;gap:6px;justify-content:flex-end;width:100%}',
    '.se-tour-btn{flex:0 0 auto !important;width:auto !important;min-width:0 !important;white-space:nowrap;border:0;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:40px;min-width:44px;padding:0 16px;background:linear-gradient(135deg,#0FD6B4,#2BA8F5 60%,#6C63FF);color:#fff;font:800 13px/1.2 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.se-tour-btn.ghost{background:rgba(127,127,127,.16);color:#26332F}',
    '.se-tour-btn:focus-visible{outline:2px solid #16a34a;outline-offset:2px}',
    '#seTourBubble[data-side="up"]{}',
    '@media (prefers-reduced-motion:reduce){ #seTourRing{animation:none !important;transition:none !important} }',
    /* 구슬 옆 1줄 도우미 말풍선 (15초 멈칫할 때만) */
    '#selIdle{position:fixed;right:58px;bottom:calc(var(--sel-bead-b,16px) + env(safe-area-inset-bottom,0px) + 1px);max-width:calc(100vw - 78px);padding:8px 11px;border-radius:14px;background:#ffffff;color:#0D211B;border:1px solid rgba(13,33,27,.10);box-shadow:0 8px 20px rgba(8,40,60,.22);font:700 12px/1.35 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;z-index:2147483590;cursor:pointer;display:none;text-align:start}',
    '#selIdle.on{display:block;animation:selIdleIn .35s ease}',
    '@keyframes selIdleIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}',
    'html[dir="rtl"] #selIdle{right:auto;left:58px}',
    /* 패널 안 「투어 보기」 링크 */
    '.sel-tourlink{align-self:center;margin:5px 0 0;padding:4px 10px;border-radius:999px;border:1px solid rgba(127,127,127,.28);background:rgba(127,127,127,.08);color:inherit;font:700 11.5px/1.2 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;cursor:pointer}',
    /* ── 2026-12-31 · 뮤즈 4차 — 모바일 대화창 컴팩트 높이(46vh) + 내부 스크롤 · 빠른 질문 가로 스크롤(무잘림) ── */
    '@media (max-width:768px){ html:not([data-sel-kakao="1"]) body #sechatPanel.sechat-panel{max-height:46vh !important;} #sechatPanel .sechat-body{min-height:0 !important;overflow-y:auto !important;} }',
    '@media (max-width:768px){ #sechatPanel .sechat-opts--sub{display:flex !important;flex-direction:row !important;flex-wrap:nowrap !important;overflow-x:auto !important;-webkit-overflow-scrolling:touch;gap:6px !important;padding-bottom:4px;} #sechatPanel .sechat-opts--sub>.sechat-opt{flex:0 0 auto !important;width:auto !important;max-width:none !important;white-space:nowrap;padding:8px 10px !important;min-height:36px;} #sechatPanel .sechat-opts--sub .sechat-roomfaq-t{white-space:nowrap;} }',
    /* ══════════════════════════════════════════════════════════════════════
       2027-01-01 · 별이 카톡형 대화창 개편 (crystal · logo · talk 전용 · html[data-sel-kakao="1"])
       ① 큰 FAQ 박스 벽 제거 → 짧은 인사 말풍선 + 1클릭 시작 칩 2개
       ② 모바일(<=768px) 별이 창 = 카톡식 전체 화면 시트(100dvh) · × 닫기 44px
       ③ 방 색감 통일 — 크리스탈(사파이어 블루·화이트 유리) · 로고(딥 블랙·골드) · 톡(에메랄드 그린)
       ══════════════════════════════════════════════════════════════════════ */
    'html[data-sel-kakao="1"] body #sechatPanel #sechatRoomFaq{display:none !important}',
    'html[data-sel-kakao="1"] body #sechatPanel #sechatPlusBtn,html[data-sel-kakao="1"] body #sechatPanel #sechatPlusMenu{display:none !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-msg--hello{display:flex !important;align-items:flex-start !important;gap:9px !important;width:auto !important;max-width:96% !important;padding:11px 13px !important;border-radius:18px 18px 18px 6px !important;font-size:13.5px !important;line-height:1.55 !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-msg--hello img.sel-hello-av{flex:0 0 28px !important;width:28px !important;height:28px !important;min-width:28px !important;max-width:28px !important;min-height:28px !important;max-height:28px !important;border-radius:50% !important;object-fit:cover !important;display:block !important;pointer-events:none}',
    '.sel-hello-tx{flex:1 1 auto;min-width:0;white-space:pre-line;word-break:keep-all;overflow-wrap:anywhere}',
    '.sel-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0 1px}',
    '.sel-chip{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:40px;padding:8px 14px;border-radius:999px;border:1px solid var(--scr-chipb,rgba(127,127,127,.3));background:var(--scr-chip,rgba(127,127,127,.1));color:inherit;font:800 13px/1.2 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;letter-spacing:-.01em;cursor:pointer;-webkit-tap-highlight-color:transparent;white-space:nowrap;transition:transform .12s ease,filter .15s ease}',
    '.sel-chip:active{transform:scale(.96)}',
    '.sel-chip-go{background:var(--sel-go-bg,var(--scr-acc)) !important;color:var(--sel-go-ink,var(--scr-acc-ink)) !important;border-color:transparent !important;font-weight:900}',
    /* 안내 카드 아이콘 — 파란 다이아 대신 공식 별이 캐릭터 34×34px */
    '.se-byuri-ic.sel-ic-has,.byuri-cta .bc-ic.sel-ic-has{background:transparent !important;box-shadow:none !important}',
    '.se-byuri-ic img.sel-ic-img,.byuri-cta .bc-ic img.sel-ic-img{width:34px !important;height:34px !important;min-width:34px !important;min-height:34px !important;max-width:34px !important;max-height:34px !important;border-radius:50% !important;object-fit:cover !important;display:block !important;pointer-events:none}',
    /* ── 방 색감 ① 크리스탈 라운지 — 사파이어 블루 · 화이트 · 투명 유리 ── */
    'html[data-sel-room="crystal"] body #sechatRoot.sechat-root{--scr-panel:#06173D;--scr-body:#061538;--scr-head1:#1D4ED8;--scr-head2:#38BDF8;--scr-ink:#F3F9FF;--scr-ink2:#C9DEFF;--scr-muted:#A9C2EC;--scr-line:rgba(190,220,255,.32);--scr-bot:rgba(255,255,255,.09);--scr-botb:rgba(190,220,255,.30);--scr-me1:#60A5FA;--scr-me2:#2563EB;--scr-me-ink:#FFFFFF;--scr-acc:#93C5FD;--scr-acc-ink:#04122B;--scr-chip:rgba(255,255,255,.10);--scr-chipb:rgba(147,197,253,.55);--scr-foot:#041233;--scr-inp:rgba(255,255,255,.12);--scr-inpb:rgba(190,220,255,.42);--scr-inp-ink:#F5FAFF;--scr-fab1:#1D4ED8;--scr-fab2:#38BDF8;--scr-fab-ink:#FFFFFF;--scr-fabb:rgba(147,197,253,.65);--scr-fic1:#93C5FD;--scr-fic2:#3B82F6;--scr-fic-ink:#04122B;--scr-headink:#FFFFFF;--scr-headsub:#DBEAFE;--scr-ok:#7DD3FC;--scr-danger:#FCA5A5;--scr-shadow:0 24px 60px rgba(2,12,40,.55)}',
    'html[data-sel-room="crystal"] body #sechatPanel.sechat-panel{background:linear-gradient(180deg,rgba(15,46,112,.97) 0%,rgba(6,23,63,.985) 100%) !important;border:1px solid rgba(147,197,253,.42) !important;box-shadow:0 24px 60px rgba(2,12,40,.55),inset 0 1px 0 rgba(255,255,255,.18) !important}',
    'html[data-sel-room="crystal"] body #sechatPanel .sechat-head{background:linear-gradient(135deg,#1D4ED8 0%,#2563EB 45%,#38BDF8 100%) !important;border-bottom-color:rgba(255,255,255,.22) !important}',
    'html[data-sel-room="crystal"] body #sechatPanel .sechat-sendbtn{background:linear-gradient(135deg,#38BDF8,#2563EB) !important;border-color:transparent !important;color:#FFFFFF !important;box-shadow:0 6px 16px rgba(37,99,235,.45) !important}',
    'html[data-sel-room="crystal"] body #sechatPanel .sel-vbtn-mic:not([aria-pressed="true"]){background:linear-gradient(135deg,rgba(56,189,248,.26),rgba(37,99,235,.30)) !important;border-color:rgba(125,211,252,.55) !important}',
    'html[data-sel-room="crystal"] body #sechatPanel .sel-chip-go{--sel-go-bg:linear-gradient(135deg,#38BDF8,#3B82F6);--sel-go-ink:#FFFFFF}',
    /* ── 방 색감 ② 로고 라운지 — 밝은 민트 · 화이트 · 블루 (2027-01-02 검정·골드 고정 해제) ── */
    'html[data-sel-room="logo"] body #sechatRoot.sechat-root{--scr-panel:#FFFFFF;--scr-body:#F4FBF9;--scr-head1:#087A66;--scr-head2:#1B63C4;--scr-ink:#0C2A26;--scr-ink2:#27433F;--scr-muted:#5F7C77;--scr-line:rgba(16,120,110,.16);--scr-bot:#FFFFFF;--scr-botb:rgba(16,120,110,.16);--scr-me1:#1F7FE0;--scr-me2:#1259B8;--scr-me-ink:#FFFFFF;--scr-acc:#0B7A66;--scr-acc-ink:#FFFFFF;--scr-chip:#FFFFFF;--scr-chipb:rgba(16,120,110,.24);--scr-foot:#E8F6F4;--scr-inp:#FFFFFF;--scr-inpb:rgba(16,120,110,.24);--scr-inp-ink:#0C2A26;--scr-fic1:#0FD6B4;--scr-fic2:#2BA8F5;--scr-fic-ink:#FFFFFF;--scr-headink:#FFFFFF;--scr-headsub:#E6FBF6;--scr-ok:#0B7A66;--scr-danger:#B42318;--scr-shadow:0 24px 60px rgba(12,74,84,.22)}',
    'html[data-sel-room="logo"] body #sechatPanel.sechat-panel{background:linear-gradient(180deg,#FFFFFF 0%,#F0FAF7 100%) !important;border:1px solid rgba(16,150,130,.28) !important;box-shadow:0 24px 60px rgba(12,74,84,.22),inset 0 1px 0 rgba(255,255,255,.9) !important}',
    'html[data-sel-room="logo"] body #sechatPanel .sechat-head{background:linear-gradient(135deg,#087A66 0%,#1B63C4 100%) !important;border-bottom-color:rgba(255,255,255,.28) !important}',
    'html[data-sel-room="logo"] body #sechatPanel .sechat-body{background:radial-gradient(circle at 50% 38%, rgba(15,214,180,.10), rgba(15,214,180,0) 58%),linear-gradient(180deg,#F7FDFB 0%,#EFF9F6 100%) !important}',
    'html[data-sel-room="logo"] body #sechatPanel .sechat-foot{background:#E8F6F4 !important;border-top-color:rgba(16,120,110,.16) !important}',
    'html[data-sel-room="logo"] body #sechatPanel .sechat-sendbtn{background:linear-gradient(135deg,#0FA98E,#1F7FE0) !important;border-color:transparent !important;color:#FFFFFF !important;box-shadow:0 6px 16px rgba(31,127,224,.35) !important}',
    'html[data-sel-room="logo"] body #sechatPanel .sel-chip-go{--sel-go-bg:linear-gradient(135deg,#0FA98E,#1F7FE0);--sel-go-ink:#FFFFFF}',
    'html[data-sel-room="logo"] body #sechatPanel .sel-tip{color:#0B5E52 !important}',
    'html[data-sel-room="logo"] body #sechatPanel .sechat-inp:focus-visible{outline-color:#0FA98E !important}',
    /* ── 방 색감 ③ 톡 라운지 — 에메랄드 · 화이트 (2027-01-02 딥그린 고정 해제) ── */
    'html[data-sel-room="talk"] body #sechatRoot.sechat-root{--scr-panel:#FFFFFF;--scr-body:#F2FBF7;--scr-head1:#056B4F;--scr-head2:#0A7F5C;--scr-ink:#0B2A20;--scr-ink2:#1D3F34;--scr-muted:#567A6D;--scr-line:rgba(6,120,87,.16);--scr-bot:#FFFFFF;--scr-botb:rgba(6,120,87,.16);--scr-me1:#06795A;--scr-me2:#056B4F;--scr-me-ink:#FFFFFF;--scr-acc:#047857;--scr-acc-ink:#FFFFFF;--scr-chip:#FFFFFF;--scr-chipb:rgba(6,120,87,.24);--scr-foot:#E7F6EF;--scr-inp:#FFFFFF;--scr-inpb:rgba(6,120,87,.24);--scr-inp-ink:#0B2A20;--scr-fic1:#0A9E70;--scr-fic2:#047857;--scr-fic-ink:#FFFFFF;--scr-headink:#FFFFFF;--scr-headsub:#D1FAE5;--scr-ok:#047857;--scr-danger:#B42318;--scr-shadow:0 24px 60px rgba(3,54,38,.24)}',
    'html[data-sel-room="talk"] body #sechatPanel.sechat-panel{background:linear-gradient(180deg,#FFFFFF 0%,#F0FAF5 100%) !important;border:1px solid rgba(6,140,100,.26) !important;box-shadow:0 24px 60px rgba(3,54,38,.24),inset 0 1px 0 rgba(255,255,255,.9) !important}',
    'html[data-sel-room="talk"] body #sechatPanel .sechat-head{background:linear-gradient(135deg,#056B4F 0%,#0A7F5C 100%) !important;border-bottom-color:rgba(255,255,255,.26) !important}',
    'html[data-sel-room="talk"] body #sechatPanel .sechat-body{background:radial-gradient(circle at 50% 38%, rgba(16,185,129,.10), rgba(16,185,129,0) 58%),linear-gradient(180deg,#F7FDFA 0%,#EEF9F3 100%) !important}',
    'html[data-sel-room="talk"] body #sechatPanel .sechat-foot{background:#E7F6EF !important;border-top-color:rgba(6,120,87,.16) !important}',
    'html[data-sel-room="talk"] body #sechatPanel .sechat-sendbtn{background:linear-gradient(135deg,#0B9A6E,#047857) !important;border-color:transparent !important;color:#FFFFFF !important;box-shadow:0 6px 16px rgba(4,120,87,.32) !important}',
    'html[data-sel-room="talk"] body #sechatPanel .sel-chip-go{--sel-go-bg:linear-gradient(135deg,#0B9A6E,#047857);--sel-go-ink:#FFFFFF}',
    'html[data-sel-room="talk"] body #sechatPanel .sel-tip{color:#065F46 !important}',
    'html[data-sel-room="talk"] body #sechatPanel .sechat-inp:focus-visible{outline-color:#0B9A6E !important}',
    /* ── 2027-01-02 · 카톡형 하단 1줄 — [🎤] [입력칸] [보내기] · 말로 묻기/글로 쓰기 2단 알약 제거 ── */
    'html[data-sel-kakao="1"] body #sechatPanel #selVoice{display:none !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sel-vbtn-type{display:none !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-compose{align-items:center !important;margin:0 !important;gap:6px !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-compose #selMicBtn{flex:0 0 40px !important;width:40px !important;min-width:40px !important;height:40px !important;min-height:40px !important;padding:0 !important;border-radius:50% !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;border:1px solid var(--scr-inpb,rgba(16,120,110,.24)) !important;background:var(--scr-chip,#FFFFFF) !important;color:var(--scr-ink,#0C2A26) !important;box-shadow:0 2px 8px rgba(12,60,60,.10) !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-compose #selMicBtn b{display:none !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-compose #selMicBtn > span{font-size:18px !important;line-height:1 !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-compose #selMicBtn.is-live,html[data-sel-kakao="1"] body #sechatPanel .sechat-compose #selMicBtn[aria-pressed="true"]{background:linear-gradient(135deg,#ef4444,#f97316 55%,#dc2626) !important;border-color:transparent !important;box-shadow:0 0 0 4px rgba(239,68,68,.18) !important;animation:selpulseLive 1.4s infinite !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-compose .sechat-inp{height:40px !important;border-radius:20px !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-compose .sechat-sendbtn{width:40px !important;height:40px !important;min-height:40px !important;padding:0 !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-foot{padding-top:6px !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sel-tip{padding:0 4px 4px !important}',
    /* ── 2027-01-02 · 🧭 투어 보기 — 헤더 오른쪽 × 옆 슬림 알약으로 상향 ── */
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-head .sel-tourlink{flex:0 0 auto;margin:0 0 0 auto;padding:5px 9px;min-height:30px;border-radius:999px;border:1px solid rgba(255,255,255,.42);background:rgba(255,255,255,.16);color:var(--scr-headink,#FFFFFF);font:800 11px/1.15 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;letter-spacing:-.01em;white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center;gap:3px;align-self:center;margin-top:0}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-head .sel-tourlink:active{transform:scale(.96)}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-head .sechat-brand{flex:1 1 auto;min-width:0}',
    '@media (max-width:360px){ html[data-sel-kakao="1"] body #sechatPanel .sechat-head .sel-tourlink{font-size:10px !important;padding:4px 7px !important;min-height:28px !important} html[data-sel-kakao="1"] body #sechatPanel .sechat-head .sechat-brand strong{font-size:12.5px !important} }',
    /* ── 2027-01-02 · 방별 실행 버튼 2개 + 하단 추천 질문 칩 (첫 화면 휑함 해소) ── */
    '.sel-chip-act{background:var(--scr-chip,#FFFFFF) !important;border-color:var(--scr-chipb,rgba(16,120,110,.24)) !important;color:var(--scr-ink,#0C2A26) !important;font-weight:800}',
    '.sel-quick{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto;padding:10px 1px 0}',
    '.sel-qchip{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;justify-content:center;min-height:30px;padding:5px 11px;border-radius:999px;border:1px dashed var(--scr-chipb,rgba(16,120,110,.35));background:transparent;color:var(--scr-ink2,#27433F);font:600 11.5px/1.2 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;letter-spacing:-.01em;cursor:pointer;white-space:nowrap;opacity:.92}',
    '.sel-qchip:active{transform:scale(.96);opacity:1}',
    /* ── 2027-01-02 · 추천 질문 칩 자동 줄바꿈 (전 방 공통 · 322/360/390px 가로 잘림 0) ── */
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-opts--sub{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr)) !important;flex-direction:row !important;flex-wrap:wrap !important;overflow-x:visible !important;overflow-y:visible !important;gap:6px !important;width:100% !important;max-width:100% !important;box-sizing:border-box !important;padding:0 !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-opts--sub>.sechat-opt{width:100% !important;max-width:100% !important;min-width:0 !important;flex:0 1 auto !important;white-space:normal !important;box-sizing:border-box !important;height:auto !important;min-height:36px !important;padding:8px 10px !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-opts--sub .sechat-opt-t{white-space:normal !important;overflow:visible !important;text-overflow:clip !important;overflow-wrap:anywhere !important;word-break:keep-all !important;min-width:0 !important;flex:1 1 auto !important;text-align:start !important;line-height:1.3 !important}',
    'html[data-sel-kakao="1"] body #sechatPanel .sechat-opts--sub .sechat-opt-a{flex:0 0 auto !important}',
    /* ── 2027-01-02 · 크리스탈 방 — '상담 접수·예약·견적' 대신 '바로 내 명함 만들기' + 작은 '안 될 때만 문의 남기기' ── */
    'html[data-sel-room="crystal"] body #sechatPanel .sechat-leadcta{display:flex !important;flex-direction:column !important;align-items:stretch !important;gap:4px !important;width:100% !important;max-width:100% !important;margin-top:2px !important;box-sizing:border-box !important}',
    '.sel-mkgo{appearance:none;-webkit-appearance:none;display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:50px;padding:12px 16px;border-radius:14px;border:0;background:linear-gradient(135deg,#38BDF8,#2563EB);color:#FFFFFF;font:900 15px/1.25 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;letter-spacing:-.01em;cursor:pointer;box-shadow:0 8px 18px rgba(37,99,235,.35);-webkit-tap-highlight-color:transparent}',
    '.sel-mkgo:active{transform:scale(.98)}',
    '.sel-mkgo:focus-visible{outline:2px solid #93C5FD;outline-offset:2px}',
    '.sel-asklink{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;justify-content:center;align-self:center;gap:4px;min-height:32px;padding:4px 10px;border-radius:999px;border:0;background:transparent;color:var(--scr-muted,#A9C2EC);font:600 11.5px/1.3 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;letter-spacing:-.01em;text-decoration:underline;text-underline-offset:3px;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.sel-asklink:active{opacity:.75}',
    'html[data-sel-room="crystal"] body #sechatPanel .sechat-acts .sel-asklink{min-height:32px;padding:6px 10px;border-radius:10px;border:1px dashed var(--scr-chipb,rgba(147,197,253,.55));text-decoration:none;font-size:11.5px;line-height:1.2}',
    'html[data-sel-room="crystal"] body #sechatPanel #sechatLeadForm{display:none !important}',
    /* ── 2027-01-02 · 심플 3칸 문의 폼 (이름 · 이메일 · 궁금한 점 한 줄) ── */
    '.sel-sform{display:flex;flex-direction:column;gap:8px;width:100%;max-width:100%;padding:14px 13px 13px;border-radius:16px;border:1px solid var(--scr-chipb,rgba(147,197,253,.48));background:rgba(255,255,255,.08);box-sizing:border-box;color:var(--scr-ink,#F3F9FF);font-family:Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif}',
    '.sel-sform-h{margin:0 0 1px;font-size:14px;font-weight:900;line-height:1.3;color:#FFFFFF}',
    '.sel-sinput{display:block;width:100%;height:42px;padding:0 12px;border-radius:11px;border:1px solid var(--scr-inpb,rgba(190,220,255,.42));background:rgba(255,255,255,.10);color:var(--scr-inp-ink,#F5FAFF);font-family:inherit;font-size:13.5px;font-weight:600;line-height:1.2;box-sizing:border-box;-webkit-appearance:none;appearance:none}',
    '.sel-sinput::placeholder{color:var(--scr-muted,#A9C2EC);opacity:.85}',
    '.sel-sinput:focus-visible{outline:2px solid #93C5FD;outline-offset:1px}',
    '.sel-schk{display:flex;align-items:flex-start;gap:7px;margin:0;font-size:11.5px;line-height:1.45;font-weight:500;color:var(--scr-ink2,#C9DEFF);cursor:pointer}',
    '.sel-schk input{flex:0 0 auto;width:16px;height:16px;margin:1px 0 0;accent-color:#60A5FA}',
    '.sel-sferr{margin:0;font-size:11.5px;line-height:1.45;font-weight:600;color:var(--scr-danger,#FCA5A5)}',
    '.sel-sfsub{appearance:none;-webkit-appearance:none;display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;padding:10px 14px;border-radius:12px;border:0;background:linear-gradient(135deg,#38BDF8,#3B82F6);color:#FFFFFF;font-family:inherit;font-size:14px;font-weight:900;line-height:1.2;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.sel-sfsub:active{transform:scale(.98)}',
    '.sel-sfsub[disabled]{opacity:.7;cursor:default}',
    '.sel-sfok{margin:0;font-size:13px;line-height:1.55;font-weight:800;color:#F3F9FF;word-break:keep-all;overflow-wrap:anywhere}',
    '.sel-steps-msg{white-space:pre-line}',
    '@keyframes selFlash{0%,100%{box-shadow:0 0 0 0 rgba(43,168,245,0)}25%,60%{box-shadow:0 0 0 4px rgba(43,168,245,.55)}}',
    '.sel-flash{animation:selFlash 1.8s ease}',
    '@media (prefers-reduced-motion:reduce){ .sel-flash{animation:none} }',
    /* ── 모바일(<=768px) · 카톡식 전체 화면 시트 — 반만 찌그러짐 0 · × 닫기 44px ── */
    '@media (max-width:768px){ html[data-sel-kakao="1"] body #sechatRoot.sechat-root #sechatPanel.sechat-panel, html[data-sel-kakao="1"] body #sechatRoot:has(#sechatFab[aria-expanded="true"]) #sechatPanel.sechat-panel{ position:fixed !important; top:env(safe-area-inset-top,0px) !important; left:0 !important; right:0 !important; bottom:0 !important; width:100vw !important; max-width:100vw !important; height:100dvh !important; max-height:100dvh !important; min-height:0 !important; border-radius:0 !important; border:0 !important; } }',
    '@media (max-width:768px){ html[data-sel-kakao="1"] body #sechatPanel .sechat-head{ padding:12px 14px !important; min-height:60px !important; } html[data-sel-kakao="1"] body #sechatPanel .sechat-close{ width:44px !important; height:44px !important; min-width:44px !important; min-height:44px !important; font-size:22px !important; line-height:1 !important; } html[data-sel-kakao="1"] body #sechatPanel .sechat-foot{ padding-bottom:calc(10px + env(safe-area-inset-bottom,0px)) !important; } html[data-sel-kakao="1"] body #sechatPanel .sechat-body{ padding:14px 12px !important; gap:10px !important; } }',
    /* ══════════════════════════════════════════════════════════════════════
       2027-01-02 · ✨ 별이 창 5색 빛 구슬 테마 선택기 (crystal · logo · talk 공용)
       · 헤더 바로 아래 얇은 1줄 바 · 24px 입체 유리 구슬 5개 · 선택된 구슬에 밝은 흰 링
       · 누르면 별이 창 전체(헤더·배경·버튼·포커스) 색감이 0.35초 부드럽게 전환
       · html[data-sel-bead="aurora|emerald|gold|rose|sapphire"] · 저장값 없으면 각 방 기본 색감 그대로
       ══════════════════════════════════════════════════════════════════════ */
    '@property --sel-p1{syntax:"<color>";inherits:true;initial-value:#0F2E70}',
    '@property --sel-p2{syntax:"<color>";inherits:true;initial-value:#06173F}',
    '@property --sel-h1{syntax:"<color>";inherits:true;initial-value:#1D4ED8}',
    '@property --sel-h2{syntax:"<color>";inherits:true;initial-value:#2563EB}',
    '@property --sel-h3{syntax:"<color>";inherits:true;initial-value:#2183DC}',
    '@property --sel-bg{syntax:"<color>";inherits:true;initial-value:rgba(56,189,248,.10)}',
    '@property --sel-b1{syntax:"<color>";inherits:true;initial-value:#061538}',
    '@property --sel-b2{syntax:"<color>";inherits:true;initial-value:#041233}',
    '@property --sel-s1{syntax:"<color>";inherits:true;initial-value:#1E74D0}',
    '@property --sel-s2{syntax:"<color>";inherits:true;initial-value:#2563EB}',
    '@property --sel-m1{syntax:"<color>";inherits:true;initial-value:#2563EB}',
    '@property --sel-m2{syntax:"<color>";inherits:true;initial-value:#1D4ED8}',
    /* ── 빛 구슬 바 — 헤더 바로 아래 · 가로 넘침 0 ── */
    '.sel-gembar{display:flex;align-items:center;justify-content:center;gap:8px;flex:0 0 auto;width:100%;max-width:100%;height:36px;min-height:36px;max-height:36px;padding:0 10px;margin:0;box-sizing:border-box;overflow:hidden;background:var(--scr-foot,#041233);border-bottom:1px solid var(--scr-line,rgba(147,197,253,.32));box-shadow:inset 0 1px 0 rgba(255,255,255,.06);transition:background-color .35s ease,border-color .25s ease}',
    '.sel-gem{appearance:none;-webkit-appearance:none;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;min-width:34px;min-height:34px;max-width:34px;max-height:34px;padding:0;margin:0;border:0;border-radius:50%;background:transparent;cursor:pointer;-webkit-tap-highlight-color:transparent;box-sizing:border-box;transition:transform .16s ease}',
    '.sel-gem-s{position:relative;display:block;width:24px;height:24px;min-width:24px;min-height:24px;border-radius:50%;box-sizing:border-box;pointer-events:none;box-shadow:0 1px 3px rgba(0,0,0,.35),inset 0 0 0 1px rgba(255,255,255,.5),inset 0 -6px 8px rgba(0,0,0,.28),inset 0 2px 4px rgba(255,255,255,.45);transition:box-shadow .25s ease,transform .2s ease}',
    '.sel-gem-s::after{content:"";position:absolute;left:13%;top:8%;width:46%;height:36%;border-radius:50%;background:radial-gradient(ellipse at 50% 50%,rgba(255,255,255,.98) 0%,rgba(255,255,255,.55) 38%,rgba(255,255,255,0) 72%);transform:rotate(-20deg);pointer-events:none}',
    '.sel-gem[data-gem="aurora"] .sel-gem-s{background:radial-gradient(circle at 32% 28%,#FFFFFF 0%,#EAF6FF 24%,#BFE3FF 50%,#E3D6FF 74%,#9FC4E8 100%)}',
    '.sel-gem[data-gem="emerald"] .sel-gem-s{background:radial-gradient(circle at 32% 28%,#D1FAE5 0%,#34D399 24%,#059669 54%,#065F46 80%,#022C22 100%)}',
    '.sel-gem[data-gem="gold"] .sel-gem-s{background:radial-gradient(circle at 32% 28%,#FFFBE6 0%,#FFE89A 24%,#E3B84A 52%,#A6791F 80%,#5C4109 100%)}',
    '.sel-gem[data-gem="rose"] .sel-gem-s{background:radial-gradient(circle at 32% 28%,#FFF1F6 0%,#FFC2DA 24%,#F472B6 54%,#BE185D 82%,#7A0E3A 100%)}',
    '.sel-gem[data-gem="sapphire"] .sel-gem-s{background:radial-gradient(circle at 32% 28%,#E0F2FE 0%,#60A5FA 24%,#2563EB 52%,#1E3A8A 80%,#0B1E4D 100%)}',
    '.sel-gem[aria-pressed="true"] .sel-gem-s{box-shadow:0 0 0 2px #FFFFFF,0 0 0 4px rgba(8,24,44,.32),0 2px 7px rgba(0,0,0,.35),inset 0 0 0 1px rgba(255,255,255,.55),inset 0 -6px 8px rgba(0,0,0,.22)}',
    '.sel-gem:hover .sel-gem-s{transform:scale(1.08)}',
    '.sel-gem:active .sel-gem-s{transform:scale(.9)}',
    '.sel-gem:focus-visible{outline:2px solid var(--scr-acc,#93C5FD);outline-offset:1px}',
    '@media (prefers-reduced-motion:reduce){ .sel-gem,.sel-gem-s{transition:none} }',
    /* ── 5색 팔레트 — ① 투명 크리스탈(오팔·오로라) · 밝은 화이트/실버/시안 유리 + 어두운 글씨 ── */
    'html[data-sel-bead="aurora"] body #sechatRoot.sechat-root{--sel-p1:#FFFFFF;--sel-p2:#EEF5FF;--sel-h1:#D9E9FF;--sel-h2:#EAF4FF;--sel-h3:#F0E9FF;--sel-bg:rgba(125,190,255,.22);--sel-b1:#FBFDFF;--sel-b2:#EDF5FF;--sel-s1:#2563EB;--sel-s2:#4F46E5;--sel-m1:#2563EB;--sel-m2:#1E40AF;--sel-sink:#FFFFFF;--sel-hink:#0F2740;--sel-hlb:rgba(15,39,64,.12);--sel-hbtn:rgba(15,39,64,.07);--sel-hbd:rgba(15,39,64,.18);--sel-tip:#1D4ED8;--sel-focus:#2563EB;--sel-pbd:rgba(120,170,220,.45);--sel-shd:rgba(40,70,110,.22);--sel-shd2:rgba(37,99,235,.30);--scr-panel:#FFFFFF;--scr-body:#F4F9FF;--scr-head1:#D9E9FF;--scr-head2:#E3D6FF;--scr-ink:#12273A;--scr-ink2:#2C4A63;--scr-muted:#5B738A;--scr-line:rgba(90,130,180,.24);--scr-bot:#FFFFFF;--scr-botb:rgba(110,150,200,.32);--scr-me1:#2563EB;--scr-me2:#1E40AF;--scr-me-ink:#FFFFFF;--scr-acc:#1D4ED8;--scr-acc-ink:#FFFFFF;--scr-chip:#FFFFFF;--scr-chipb:rgba(100,150,205,.45);--scr-foot:#EAF3FF;--scr-inp:#FFFFFF;--scr-inpb:rgba(100,150,205,.5);--scr-inp-ink:#12273A;--scr-headink:#0F2740;--scr-headsub:#2C5573;--scr-ok:#0369A1;--scr-danger:#B42318;--scr-fic1:#60A5FA;--scr-fic2:#4F6EF7;--scr-fic-ink:#FFFFFF}',
    /* ── ② 에메랄드 — 딥그린·에메랄드 유리 + 민트 포인트 ── */
    'html[data-sel-bead="emerald"] body #sechatRoot.sechat-root{--sel-p1:#073B2D;--sel-p2:#031E17;--sel-h1:#064E3B;--sel-h2:#065F46;--sel-h3:#047857;--sel-bg:rgba(16,185,129,.16);--sel-b1:#06382B;--sel-b2:#04231B;--sel-s1:#047857;--sel-s2:#065F46;--sel-m1:#047857;--sel-m2:#065F46;--sel-sink:#FFFFFF;--sel-hink:#FFFFFF;--sel-hlb:rgba(255,255,255,.18);--sel-hbtn:rgba(255,255,255,.12);--sel-hbd:rgba(255,255,255,.40);--sel-tip:#6EE7B7;--sel-focus:#34D399;--sel-pbd:rgba(110,231,183,.32);--sel-shd:rgba(2,20,14,.55);--sel-shd2:rgba(4,120,87,.36);--scr-panel:#04261E;--scr-body:#06382B;--scr-head1:#064E3B;--scr-head2:#047857;--scr-ink:#ECFDF5;--scr-ink2:#C3F0DD;--scr-muted:#8CCBB4;--scr-line:rgba(110,231,183,.26);--scr-bot:rgba(255,255,255,.08);--scr-botb:rgba(110,231,183,.30);--scr-me1:#047857;--scr-me2:#065F46;--scr-me-ink:#FFFFFF;--scr-acc:#6EE7B7;--scr-acc-ink:#04231B;--scr-chip:rgba(255,255,255,.10);--scr-chipb:rgba(110,231,183,.48);--scr-foot:#03201A;--scr-inp:rgba(255,255,255,.10);--scr-inpb:rgba(110,231,183,.42);--scr-inp-ink:#F0FDF4;--scr-headink:#FFFFFF;--scr-headsub:#D1FAE5;--scr-ok:#6EE7B7;--scr-danger:#FCA5A5;--scr-fic1:#34D399;--scr-fic2:#059669;--scr-fic-ink:#04231B}',
    /* ── ③ 골드 — 샴페인·브러시드 골드 유리 + 딥 브라운 ── */
    'html[data-sel-bead="gold"] body #sechatRoot.sechat-root{--sel-p1:#2E2409;--sel-p2:#1A1406;--sel-h1:#F1D98A;--sel-h2:#E8C766;--sel-h3:#FBF0BF;--sel-bg:rgba(246,226,122,.12);--sel-b1:#2A2008;--sel-b2:#191305;--sel-s1:#F3D45C;--sel-s2:#C9A227;--sel-m1:#D4AF37;--sel-m2:#A97E1B;--sel-sink:#241A05;--sel-hink:#2A1D04;--sel-hlb:rgba(42,29,4,.18);--sel-hbtn:rgba(42,29,4,.10);--sel-hbd:rgba(42,29,4,.30);--sel-tip:#F6E27A;--sel-focus:#F6E27A;--sel-pbd:rgba(246,226,122,.36);--sel-shd:rgba(12,8,0,.55);--sel-shd2:rgba(201,162,39,.32);--scr-panel:#241B07;--scr-body:#2A2008;--scr-head1:#F1D98A;--scr-head2:#FBF0BF;--scr-ink:#FFF8E1;--scr-ink2:#F0DFA8;--scr-muted:#C2A970;--scr-line:rgba(246,226,122,.26);--scr-bot:rgba(255,255,255,.07);--scr-botb:rgba(246,226,122,.30);--scr-me1:#D4AF37;--scr-me2:#A97E1B;--scr-me-ink:#1E1503;--scr-acc:#F6E27A;--scr-acc-ink:#241A05;--scr-chip:rgba(255,255,255,.09);--scr-chipb:rgba(246,226,122,.50);--scr-foot:#171004;--scr-inp:rgba(255,255,255,.10);--scr-inpb:rgba(246,226,122,.42);--scr-inp-ink:#FFF8E1;--scr-headink:#2A1D04;--scr-headsub:#4A3506;--scr-ok:#F6E27A;--scr-danger:#FCA5A5;--scr-fic1:#E8C766;--scr-fic2:#B8891F;--scr-fic-ink:#241A05}',
    /* ── ④ 로즈 핑크 — 파스텔·소프트 로즈 핑크 유리 ── */
    'html[data-sel-bead="rose"] body #sechatRoot.sechat-root{--sel-p1:#FFFFFF;--sel-p2:#FFF0F5;--sel-h1:#9D174D;--sel-h2:#B3175A;--sel-h3:#BE185D;--sel-bg:rgba(244,114,182,.16);--sel-b1:#FFF8FB;--sel-b2:#FFEFF5;--sel-s1:#DB2777;--sel-s2:#BE185D;--sel-m1:#C2185B;--sel-m2:#9D174D;--sel-sink:#FFFFFF;--sel-hink:#FFFFFF;--sel-hlb:rgba(255,255,255,.20);--sel-hbtn:rgba(255,255,255,.15);--sel-hbd:rgba(255,255,255,.44);--sel-tip:#9D174D;--sel-focus:#DB2777;--sel-pbd:rgba(219,39,119,.28);--sel-shd:rgba(110,20,55,.26);--sel-shd2:rgba(190,24,93,.34);--scr-panel:#FFFFFF;--scr-body:#FFF4F8;--scr-head1:#9D174D;--scr-head2:#BE185D;--scr-ink:#3B0A1E;--scr-ink2:#5E2138;--scr-muted:#8B5B6D;--scr-line:rgba(219,39,119,.22);--scr-bot:#FFFFFF;--scr-botb:rgba(219,39,119,.24);--scr-me1:#C2185B;--scr-me2:#9D174D;--scr-me-ink:#FFFFFF;--scr-acc:#BE185D;--scr-acc-ink:#FFFFFF;--scr-chip:#FFFFFF;--scr-chipb:rgba(219,39,119,.32);--scr-foot:#FFE8F0;--scr-inp:#FFFFFF;--scr-inpb:rgba(219,39,119,.32);--scr-inp-ink:#3B0A1E;--scr-headink:#FFFFFF;--scr-headsub:#FFE0EE;--scr-ok:#9D174D;--scr-danger:#B42318;--scr-fic1:#F472B6;--scr-fic2:#BE185D;--scr-fic-ink:#FFFFFF}',
    /* ── ⑤ 사파이어 블루 — 지금 32205 의 딥 네이비·사파이어 블루 유리 ── */
    'html[data-sel-bead="sapphire"] body #sechatRoot.sechat-root{--sel-p1:#0F2E70;--sel-p2:#06173F;--sel-h1:#1D4ED8;--sel-h2:#2563EB;--sel-h3:#2183DC;--sel-bg:rgba(56,189,248,.10);--sel-b1:#061538;--sel-b2:#041233;--sel-s1:#1E74D0;--sel-s2:#2563EB;--sel-m1:#2563EB;--sel-m2:#1D4ED8;--sel-sink:#FFFFFF;--sel-hink:#FFFFFF;--sel-hlb:rgba(255,255,255,.22);--sel-hbtn:rgba(6,18,56,.30);--sel-hbd:rgba(255,255,255,.50);--sel-tip:#93C5FD;--sel-focus:#93C5FD;--sel-pbd:rgba(147,197,253,.42);--sel-shd:rgba(2,12,40,.55);--sel-shd2:rgba(37,99,235,.45);--scr-panel:#06173D;--scr-body:#061538;--scr-head1:#1D4ED8;--scr-head2:#2563EB;--scr-ink:#F3F9FF;--scr-ink2:#C9DEFF;--scr-muted:#A9C2EC;--scr-line:rgba(190,220,255,.32);--scr-bot:rgba(255,255,255,.09);--scr-botb:rgba(190,220,255,.30);--scr-me1:#2563EB;--scr-me2:#1D4ED8;--scr-me-ink:#FFFFFF;--scr-acc:#93C5FD;--scr-acc-ink:#04122B;--scr-chip:rgba(255,255,255,.10);--scr-chipb:rgba(147,197,253,.55);--scr-foot:#041233;--scr-inp:rgba(255,255,255,.12);--scr-inpb:rgba(190,220,255,.42);--scr-inp-ink:#F5FAFF;--scr-headink:#FFFFFF;--scr-headsub:#DBEAFE;--scr-ok:#7DD3FC;--scr-danger:#FCA5A5;--scr-fic1:#93C5FD;--scr-fic2:#3B82F6;--scr-fic-ink:#04122B}',
    /* ── 테마 적용 — 구슬을 누른 창 전체에 색감을 입힌다 (부드러운 전환) ── */
    'html[data-sel-bead] body #sechatRoot.sechat-root{transition:--sel-p1 .35s ease,--sel-p2 .35s ease,--sel-h1 .35s ease,--sel-h2 .35s ease,--sel-h3 .35s ease,--sel-bg .35s ease,--sel-b1 .35s ease,--sel-b2 .35s ease,--sel-s1 .35s ease,--sel-s2 .35s ease,--sel-m1 .35s ease,--sel-m2 .35s ease}',
    'html[data-sel-bead] body #sechatPanel.sechat-panel{background:linear-gradient(180deg,var(--sel-p1) 0%,var(--sel-p2) 100%) !important;border:1px solid var(--sel-pbd) !important;box-shadow:0 24px 60px var(--sel-shd),inset 0 1px 0 rgba(255,255,255,.16) !important;transition:background-color .35s ease,color .25s ease,border-color .25s ease,box-shadow .35s ease}',
    'html[data-sel-bead] body #sechatPanel .sechat-head{background:linear-gradient(135deg,var(--sel-h1) 0%,var(--sel-h2) 48%,var(--sel-h3) 100%) !important;border-bottom-color:var(--sel-hlb) !important;transition:background-color .35s ease,color .25s ease,border-color .25s ease}',
    'html[data-sel-bead] body #sechatPanel .sechat-head .sechat-close{background:var(--sel-hbtn) !important;border-color:var(--sel-hbd) !important;color:var(--sel-hink) !important;transition:background-color .35s ease,color .25s ease,border-color .25s ease}',
    'html[data-sel-bead] body #sechatPanel .sechat-head .sel-tourlink{background:var(--sel-hbtn) !important;border-color:var(--sel-hbd) !important;color:var(--sel-hink) !important;transition:background-color .35s ease,color .25s ease,border-color .25s ease}',
    'html[data-sel-bead] body #sechatPanel .sechat-body{background:radial-gradient(circle at 50% 30%,var(--sel-bg) 0%,rgba(255,255,255,0) 60%),linear-gradient(180deg,var(--sel-b1) 0%,var(--sel-b2) 100%) !important}',
    'html[data-sel-bead] body #sechatPanel .sechat-foot{background:var(--scr-foot) !important;border-top-color:var(--scr-line) !important}',
    'html[data-sel-bead] body #sechatPanel .sechat-sendbtn{background:linear-gradient(135deg,var(--sel-s1),var(--sel-s2)) !important;border-color:transparent !important;color:var(--sel-sink) !important;box-shadow:0 6px 16px var(--sel-shd2) !important}',
    'html[data-sel-bead] body #sechatPanel .sel-chip-go{--sel-go-bg:linear-gradient(135deg,var(--sel-s1),var(--sel-s2));--sel-go-ink:var(--sel-sink)}',
    'html[data-sel-bead] body #sechatRoot.sechat-root .sechat-msg.me{background:linear-gradient(135deg,var(--sel-m1),var(--sel-m2)) !important}',
    'html[data-sel-bead] body #sechatPanel .sel-tip{color:var(--sel-tip) !important}',
    'html[data-sel-bead] body #sechatPanel .sechat-inp:focus-visible{outline-color:var(--sel-focus) !important}',
    'html[data-sel-bead] body #sechatPanel .sechat-body,html[data-sel-bead] body #sechatPanel .sechat-foot,html[data-sel-bead] body #sechatPanel .sechat-msg,html[data-sel-bead] body #sechatPanel .sechat-inp,html[data-sel-bead] body #sechatPanel #selMicBtn,html[data-sel-bead] body #sechatPanel .sel-qchip,html[data-sel-bead] body #sechatPanel .sel-chip-act,html[data-sel-bead] body #sechatPanel .sel-tip,html[data-sel-bead] body #sechatPanel .sechat-plus-b,html[data-sel-bead] body #sechatPanel .sechat-brand-sub,html[data-sel-bead] body #sechatPanel .sechat-brand strong,html[data-sel-bead] body #sechatPanel .sel-gembar{transition:background-color .35s ease,color .25s ease,border-color .25s ease,box-shadow .35s ease}',
    'html[data-sel-bead] body #sechatPanel .sel-chip{transition:transform .12s ease,filter .15s ease,background-color .35s ease,color .25s ease,border-color .25s ease}',
    /* 창 안의 주요 버튼·문의 폼도 테마 색을 따라간다 (명함 만들기 CTA · 문의 폼 제출 · 폼 글씨) */
    'html[data-sel-bead] body #sechatPanel .sel-mkgo{background:linear-gradient(135deg,var(--sel-s1),var(--sel-s2)) !important;color:var(--sel-sink) !important;box-shadow:0 8px 18px var(--sel-shd2) !important;transition:background-color .35s ease,color .25s ease,box-shadow .35s ease}',
    'html[data-sel-bead] body #sechatPanel .sel-mkgo:focus-visible{outline-color:var(--sel-focus) !important}',
    'html[data-sel-bead] body #sechatPanel .sel-asklink{color:var(--scr-muted) !important;transition:color .25s ease}',
    'html[data-sel-bead] body #sechatPanel .sel-sform{background:var(--scr-chip) !important;border-color:var(--scr-chipb) !important;color:var(--scr-ink) !important;transition:background-color .35s ease,border-color .25s ease,color .25s ease}',
    'html[data-sel-bead] body #sechatPanel .sel-sform-h,html[data-sel-bead] body #sechatPanel .sel-sfok{color:var(--scr-ink) !important}',
    'html[data-sel-bead] body #sechatPanel .sel-sinput{background:var(--scr-inp) !important;border-color:var(--scr-inpb) !important;color:var(--scr-inp-ink) !important}',
    'html[data-sel-bead] body #sechatPanel .sel-sinput:focus-visible{outline-color:var(--sel-focus) !important}',
    'html[data-sel-bead] body #sechatPanel .sel-sfsub{background:linear-gradient(135deg,var(--sel-s1),var(--sel-s2)) !important;color:var(--sel-sink) !important}',
  ].join('\n');

  function injectCss() {
    if (document.getElementById('seLoungeCss')) return;
    var s = document.createElement('style'); s.id = 'seLoungeCss'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ─────────────────────────── 40px 별이 구슬 ─────────────────────────── */
  /* 2026-12-31 공식 별이 캐릭터(5각 크리스탈 별 요정) — 40px 구슬·채팅 헤더 아바타 공용 */
  var MASCOT_SRC = '/assets/byuri-mascot-128.webp';
  var MASCOT_IMG = '<img src="/assets/byuri-mascot-128.webp" alt="별이" width="40" height="40" draggable="false">';

  function makeBead() {
    if (document.getElementById('selBead')) return document.getElementById('selBead');
    var b = document.createElement('button');
    b.id = 'selBead'; b.type = 'button'; b.className = 'sel-bead'; b.setAttribute('aria-controls', 'sechatPanel');
    b.innerHTML = MASCOT_IMG;
    b.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); togglePanel(); });
    document.body.appendChild(b);
    return b;
  }

  /* 별이 말풍선(첫인사·안내) */
  var sayTimer = null;
  function sayEl() {
    var el = document.getElementById('selSay');
    if (!el) { el = document.createElement('div'); el.id = 'selSay'; el.className = 'sel-say'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); el.addEventListener('click', function () { hideSay(); }); }
    return el;
  }
  function say(text, ms) {
    if (!text) return;
    if (anyDialogOpen()) return;   /* 모달이 열려 있으면 말풍선을 띄우지 않는다 */
    /* 패널이 열려 있으면 말풍선 대신 패널 안 안내줄에 보여 준다 */
    if (isPanelOpen()) { setTip(text); if (sayTimer) clearTimeout(sayTimer); sayTimer = setTimeout(function () { var t = document.getElementById('selTip'); if (t && t.textContent === text) setTip(''); }, ms || 7000); return; }
    var el = sayEl(); el.textContent = text; el.classList.add('on');
    if (sayTimer) clearTimeout(sayTimer);
    sayTimer = setTimeout(hideSay, ms || 7000);
  }
  function hideSay() { var el = document.getElementById('selSay'); if (el) el.classList.remove('on'); if (sayTimer) { clearTimeout(sayTimer); sayTimer = null; } }

  /* ── 2026-12-31 · 루나 82 — 모달이 열리면 별이 첫인사 말풍선을 즉시 숨긴다 ── */
  function anyDialogOpen() {
    try { if (document.querySelector('.modal.open, .sheet-mask.open, dialog[open], .modal:not([hidden]) , .sheet-mask.open')) {
      var mm = document.querySelectorAll('.modal, .sheet-mask, dialog[open]');
      for (var i = 0; i < mm.length; i++) {
        var csm; try { csm = getComputedStyle(mm[i]); } catch (e2) { continue; }
        if (csm.display === 'none' || csm.visibility === 'hidden' || parseFloat(csm.opacity) === 0) continue;
        var rr = mm[i].getBoundingClientRect();
        if (rr.width > 20 && rr.height > 20 && (mm[i].classList.contains('open') || !mm[i].hidden)) return true;
      }
    } } catch (e) {}
    var ids = ['makerMask', 'resModal', 'priceModal', 'payModal', 'qrModal', 'stepsModal', 'installModal', 'mediaView', 'langModal'];
    for (var k = 0; k < ids.length; k++) {
      var el = document.getElementById(ids[k]); if (!el) continue;
      var cs; try { cs = getComputedStyle(el); } catch (e3) { continue; }
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
      if (el.classList.contains('open')) return true;
      if ('hidden' in el && !el.hidden && el.classList.contains('modal')) return true;
    }
    return false;
  }
  var sayModalRaf = 0;
  function hideSayIfModal() {
    if (sayModalRaf) return;
    sayModalRaf = requestAnimationFrame(function () {
      sayModalRaf = 0;
      if (!anyDialogOpen()) return;
      var el = document.getElementById('selSay');
      if (el && el.classList.contains('on')) hideSay();
      if (coach.pendingTip) coach.pendingTip = '';
    });
  }

  /* 구슬이 하단 입력 바·버튼을 가리지 않도록 안전 위치 계산 */
  var lastB = -1;
  function calcBeadBottom() {
    var vh = window.innerHeight || document.documentElement.clientHeight || 800;
    var vw = window.innerWidth || 390;
    var off = 16;
    var sel = '.ft,[class*="paybar"],[class*="payhint"],[class*="vipbar"],[class*="brandbar"],[class*="ambbar"],[class*="composer"],[class*="bottom-bar"],[class*="bottombar"]';
    var list = document.querySelectorAll(sel);
    for (var i = 0; i < list.length; i++) {
      var el = list[i], cs;
      try { cs = getComputedStyle(el); } catch (e) { continue; }
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
      var r = el.getBoundingClientRect();
      if (r.height < 24 || r.width < vw * 0.4) continue;
      if (r.bottom >= vh - 4 && r.top > vh - 260) off = Math.max(off, vh - r.top + 10);
      else if (cs.position === 'fixed' && r.bottom >= vh - 4) off = Math.max(off, vh - r.top + 10);
      /* 2026-12-31 · 뮤즈 4차 — 화면 아래쪽(하단 절반)에 떠 있는 버튼 줄(paybar·payhint·tryrow 등)과도 겹침 0 */
      else if (r.top > vh * 0.42 && r.bottom <= vh && r.width > vw * 0.5 && /paybar|payhint|tryrow|brandbar|ambbar|vipbar|composer|bottom/i.test(String(el.className || ''))) off = Math.max(off, vh - r.top + 10);
    }
    if (LOUNGE === 'talk' && vw <= 768) off = Math.max(off, 116);   /* 390px 모바일: 「내 가게에 달기」 버튼 위로 10px 띄움(겹침 0) — 2026-12-31 Q 15:07 */
    /* 2026-12-31 · 뮤즈 10번 — /talk/ 첫 화면 체험 예문 칸(.tryrow)이 보이면 그 위로 구슬을 올려 겹침 0 */
    try {
      var tryEl = document.querySelector('.tryrow');
      if (tryEl) {
        var tcs = getComputedStyle(tryEl);
        if (tcs.display !== 'none' && tcs.visibility !== 'hidden' && tryEl.offsetHeight > 24) {
          var tr = tryEl.getBoundingClientRect();
          if (tr.top < vh && tr.top > vh - 420) off = Math.max(off, Math.round(vh - tr.top + 10));
        }
      }
    } catch (eTry) {}
    return Math.round(off);
  }
  function applyBeadBottom() {
    var b = calcBeadBottom();
    if (b === lastB) return;
    lastB = b;
    document.documentElement.style.setProperty('--sel-bead-b', b + 'px');
  }

  /* ─────────────────────────── 별이 패널 열기/닫기 ─────────────────────────── */
  function fab() { return document.getElementById('sechatFab'); }
  function panel() { return document.getElementById('sechatPanel'); }
  function isPanelOpen() {
    var p = panel();
    if (!p) return false;
    try { var cs = getComputedStyle(p); return cs.display !== 'none' && cs.visibility !== 'hidden' && p.getBoundingClientRect().width > 10; } catch (e) { return false; }
  }
  function openPanel() {
    if (isPanelOpen()) return true;
    var f = fab(); if (!f) return false;
    try { f.click(); } catch (e) { return false; }
    return true;
  }
  function closePanel() {
    var c = document.querySelector('#sechatPanel .sechat-close');
    if (c) { try { c.click(); } catch (e) {} }
  }
  function togglePanel() {
    if (isPanelOpen()) closePanel(); else { hideSay(); openPanel(); }
  }
  function focusInput() {
    var inp = document.getElementById('sechatInput');
    if (inp) { try { inp.focus(); inp.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
    return inp;
  }

  /* sessionStorage — 탭을 닫으면 사라지는 최소 상태만(개인정보 저장 0건) */
  var SS = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };

  /* 최근 대화 1건만 이어서 보여 주기 */
  function snapshotLast() {
    try {
      var msgs = document.querySelectorAll('#sechatBody .sechat-msg');
      if (!msgs.length) return;
      var last = msgs[msgs.length - 1], prev = msgs.length > 1 ? msgs[msgs.length - 2] : null;
      var q = prev ? String(prev.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 70) : '';
      var a = String(last.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90);
      if (!a) return;
      SS.set('sel_last', JSON.stringify({ q: q, a: a }));
    } catch (e) {}
  }
  function paintContinuity() {
    return;  /* 2026-12-31 · 뮤즈 4차 — 페이지를 넘어온 이전 대화 누적 제거 */
    var raw = SS.get('sel_last'); if (!raw) return;
    var body = document.getElementById('sechatBody'); if (!body || body.querySelector('.sel-cont')) return;
    var o; try { o = JSON.parse(raw); } catch (e) { return; }
    if (!o || !o.a) return;
    var d = document.createElement('div'); d.className = 'sel-cont';
    d.textContent = '↺ ' + T().cont + ' — ' + (o.q ? ('“' + o.q + '” ') : '') + '→ ' + o.a;
    body.insertBefore(d, body.firstChild);
  }

  /* ─────────────────────────── 라운지 머리글 ─────────────────────────── */
  function paintPageBanner() {
    var a = document.getElementById('selPageBanner');
    if (!a) return;
    var txt = PAGE_BANNER[curLang()] || PAGE_BANNER.ko;
    if (a.textContent !== txt) a.textContent = txt;
  }

  function paintLoungeHead() {
    paintHomeBanner();
    paintPageBanner();
    if (LOUNGE === 'crystal') return;   /* 2027-01-01 — /crystal/ 은 자체 풀스크린 Hero 상단 바를 쓴다 (라운지 머리글 주입 0) */
    if (LOUNGE === 'home' || LOUNGE === 'other') return;
    var d = T(); var ln = d.ln[LOUNGE]; if (!ln) return;
    var el = document.getElementById('seLoungeHead');
    if (!el) {
      el = document.createElement('div'); el.id = 'seLoungeHead';
      el.className = 'sel-lounge' + (LOUNGE === 'talk' ? ' sel-lounge--slim' : '');
      el.setAttribute('data-lounge', LOUNGE);
      var inside = false;
      if (LOUNGE === 'talk') {
        var cv = document.getElementById('chatView');
        if (cv) { cv.insertBefore(el, cv.firstChild); inside = true; }
      }
      if (!inside) {
        var m = document.querySelector('main');
        if (m) {
          /* 2026-12-31 · 뮤즈 P0 3차 — 맨 위 0원 행사 배너(#selPageBanner)가 있으면 라운지 머리글은 그 아래로
             2027-01-02 · /logo/ 처럼 배너가 맨 아래(푸터 위)로 옮겨진 페이지에서는 배너를 기준으로 삼지 않고 맨 위에 둔다 */
          var pbb = document.getElementById('selPageBanner');
          if (pbb && pbb.parentNode === m && pbb === m.firstElementChild) m.insertBefore(el, pbb.nextSibling);
          else m.insertBefore(el, m.firstChild);
          inside = true;
        }
      }
      if (!inside) { return; }
    }
    var nav = '';
    if (LOUNGE !== 'talk') {
      nav = '<nav class="sel-nav" aria-label="' + esc(d.navAria) + '">';
      for (var i = 0; i < NAV.length; i++) {
        var k = NAV[i], nm = (d.ln[k] || [])[0] || k;
        var cur = (LOUNGE === k || (LOUNGE === 'view' && k === 'logo')) ? ' aria-current="page"' : '';
        nav += '<a href="' + NAVPATH[k] + '"' + cur + '>' + EMO[k] + ' ' + esc(nm) + '</a>';
      }
      nav += '</nav>';
    }
    /* 2027-01-02 · /logo/ 는 상단 바에 이미 「로고 라운지」가 있어 회색 「SHORTS EVOLVE · LOUNGE」 이름표 카드가 중복
       → 이름표 카드(제목·부제)는 그리지 않고 라운지 이동 6개 칩(nav.sel-nav)만 담아 둔다
       (/logo/ 스크립트가 이 nav 를 맨 아래 #loungeNavBottom 알약 바로 옮긴다 · 옮겨 간 빈 껍데기는 CSS 로 숨김) */
    if (LOUNGE === 'logo') {
      el.className = 'sel-lounge sel-lounge--navonly';
      el.innerHTML = nav;
      return;
    }
    el.innerHTML = '<p class="sel-lounge-kick">SHORTS EVOLVE · LOUNGE</p>' +
      '<p class="sel-lounge-name"><span class="em" aria-hidden="true">' + EMO[LOUNGE] + '</span>' + esc(ln[0]) + '</p>' +
      '<p class="sel-lounge-sub">' + esc(ln[1]) + '</p>' + nav;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  /* ─────────────────────────── 별이 패널 버튼 2개 주입 ─────────────────────────── */
  function injectVoiceBar() {
    var foot = document.querySelector('#sechatPanel .sechat-foot');
    if (!foot) return;
    if (document.getElementById('selVoice') && document.getElementById('selMicBtn')) { paintVoiceBar(); ensureTourBtn(); return; }
    var oldv = document.getElementById('selVoice'); if (oldv && oldv.parentNode) oldv.parentNode.removeChild(oldv);
    var bar = document.createElement('div'); bar.className = 'sel-voice'; bar.id = 'selVoice'; bar.setAttribute('role', 'group');
    bar.innerHTML = '<button type="button" class="sel-vbtn sel-vbtn-mic" id="selMicBtn" aria-pressed="false"><span aria-hidden="true">🎤</span> <b></b></button>' +
                    '<button type="button" class="sel-vbtn sel-vbtn-type" id="selTypeBtn"><span aria-hidden="true">✍️</span> <b></b></button>';
    var tip = document.createElement('div'); tip.className = 'sel-tip'; tip.id = 'selTip'; tip.setAttribute('role', 'status'); tip.setAttribute('aria-live', 'polite');
    foot.insertBefore(tip, foot.firstChild);
    foot.insertBefore(bar, foot.firstChild);
    /* 2027-01-02 · 카톡형 1줄 — 🎤 마이크 버튼을 입력칸 왼쪽으로 옮긴다 (글로 쓰기 알약 제거: 입력칸이 곧 글로 쓰기) */
    var mic = document.getElementById('selMicBtn'), ty = document.getElementById('selTypeBtn');
    if (mic) mic.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); startVoice(); });
    if (ty) ty.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); stopVoice(); setTip(''); focusInput(); });
    try { kakaoLayoutFooter(); } catch (e) {}
    ensureTourBtn();
    paintVoiceBar();
  }
  /* 2027-01-02 · 카톡방 = [🎤][입력칸][보내기] 1줄 슬림 · 다른 방은 기존 2버튼 유지 */
  function kakaoLayoutFooter() {
    if (!IS_KAKAO) return;
    var mic = document.getElementById('selMicBtn');
    var compose = document.querySelector('#sechatPanel .sechat-compose');
    if (mic && compose && mic.parentNode !== compose) compose.insertBefore(mic, compose.firstChild);
  }
  /* 2027-01-02 · 🧭 투어 보기 — 하단 밑바닥 → 헤더 오른쪽 × 닫기 옆 슬림 알약으로 상향 */
  function ensureTourBtn() {
    var head = document.querySelector('#sechatPanel .sechat-head');
    if (!head) return;
    if (!TOUR_SPEC[LOUNGE]) { var old = document.getElementById('selTourBtn'); if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    var tkb = document.getElementById('selTourBtn');
    if (!tkb) {
      tkb = document.createElement('button'); tkb.type = 'button'; tkb.id = 'selTourBtn'; tkb.className = 'sel-tourlink';
      tkb.innerHTML = '<span id="selTourBtnTx"></span>';
      tkb.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); setTimeout(function () { tourStart(); }, 60); });
    }
    if (tkb.parentNode !== head) {
      var close = head.querySelector('.sechat-close');
      head.insertBefore(tkb, close || null);
    }
  }
  function paintVoiceBar() {
    var d = T();
    var tbtx = document.getElementById('selTourBtnTx');
    if (tbtx) tbtx.textContent = TT().tour;
    var ty = document.getElementById('selTypeBtn');
    if (ty) { var tb = ty.querySelector('b'); if (tb) tb.textContent = d.type; ty.setAttribute('aria-label', d.type); }
    setMicUi();
  }
  function setTip(msg) { var t = document.getElementById('selTip'); if (t) t.textContent = msg || ''; }

  /* ─────────────────────────── 음성(Web Speech API) — 연속 대화 모드 ───────────────────────────
   *  · 🎤 말로 묻기 클릭 → 대화 모드 ON (rec.continuous = true · rec.interimResults = true)
   *  · 확정/임시 발화 뒤 1.8초 무음 → 지금까지 받아 적은 문장 자동 전송 (색 명령은 확정 즉시 0.1초 변환)
   *  · 전송 뒤 0.7초(또는 별이 음성 안내 종료 직후) 다시 자동으로 듣기 시작 — 버튼을 또 누를 필요 없음
   *  · 브라우저가 세션을 스스로 끝내면(onend) 150ms 뒤 자동 재시작 — baseText + finalText + interim 구조라 받아 적은 문장이 지워지거나 두 번 들어가지 않는다
   *  · 권한 거부(not-allowed · service-not-allowed · audio-capture) · 버튼 재클릭 · 패널 닫기 · 직접 전송 → 즉시 완전 정지 */
  var rec = null, listening = false, voiceMode = false;
  var silenceTimer = null, restartTimer = null, resumeTimer = null, watchTimer = null;
  var voiceAutoSend = false, ttsHold = false, ttsHoldSince = 0, rapidEnds = 0, lastStartAt = 0;
  var VB = { baseText: '', finalText: '', interimText: '', lastFinal: '', lastAt: 0 };
  var V_SILENCE = 1800, V_RESTART = 150, V_RESUME = 700, V_TTS_MAX = 25000;

  function getInputEl() { return document.getElementById('sechatInput'); }
  function partJoin(a, b) {
    a = String(a == null ? '' : a); b = String(b == null ? '' : b);
    if (!a) return b; if (!b) return a;
    return (/\s$/.test(a) || /^\s/.test(b)) ? (a + b) : (a + ' ' + b);
  }
  function voiceText() { return partJoin(partJoin(VB.baseText, VB.finalText), VB.interimText); }
  function voicePaint() {
    var inp = getInputEl(); if (!inp) return;
    var v = voiceText();
    if (inp.value !== v) inp.value = v;
  }
  function voiceResetText() {
    VB.baseText = ''; VB.finalText = ''; VB.interimText = ''; VB.lastFinal = '';
    var inp = getInputEl(); if (inp) inp.value = '';
  }
  function isTtsSpeaking() {
    try { var s = window.speechSynthesis; return !!(s && (s.speaking || s.pending)); } catch (e) { return false; }
  }
  function clearSilence() { if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = null; } }
  function clearRestart() { if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; } }
  function clearResume() { if (resumeTimer) { clearTimeout(resumeTimer); resumeTimer = null; } }
  function stopWatch() { if (watchTimer) { clearInterval(watchTimer); watchTimer = null; } }
  function startWatch() {
    if (watchTimer) return;
    watchTimer = setInterval(function () {
      if (!voiceMode) { stopWatch(); return; }
      var sp = isTtsSpeaking();
      if (sp) {
        /* 별이가 말하는 동안에는 마이크를 잠시 내려 둔다(별이 목소리를 되받아 듣지 않게) */
        if (!ttsHold) { ttsHold = true; ttsHoldSince = Date.now(); }
        if (listening) abortRec();
        clearRestart();
        if (Date.now() - ttsHoldSince > V_TTS_MAX) { ttsHold = false; clearResume(); startRec(); }
      } else if (ttsHold) {
        ttsHold = false;
        if (voiceMode && !listening && !restartTimer && !resumeTimer) {
          restartTimer = setTimeout(function () { restartTimer = null; if (voiceMode) startRec(); }, 260);
        }
      }
    }, 300);
  }
  function abortRec() {
    var r = rec; rec = null; listening = false;
    if (r) {
      try { r.onstart = null; r.onend = null; r.onerror = null; r.onresult = null; } catch (e) {}
      try { r.abort(); } catch (e) { try { r.stop(); } catch (e2) {} }
    }
  }
  function setMicUi() {
    var d = T();
    var m = document.getElementById('selMicBtn'); if (!m) return;
    var b = m.querySelector('b');
    var lbl = voiceMode ? (d.talk || d.mic) : d.mic;
    if (b && b.textContent !== lbl) b.textContent = lbl;
    m.setAttribute('aria-label', lbl);
    m.setAttribute('aria-pressed', voiceMode ? 'true' : 'false');
    if (voiceMode) m.classList.add('is-live'); else m.classList.remove('is-live');
  }
  /* 완전 정지 — 버튼 재클릭 · 패널 닫기 · 직접 전송 · 권한 거부 */
  function stopVoice() {
    voiceMode = false; ttsHold = false; rapidEnds = 0;
    clearSilence(); clearRestart(); clearResume(); stopWatch();
    abortRec();
    VB.baseText = ''; VB.finalText = ''; VB.interimText = ''; VB.lastFinal = '';
    setMicUi();
    var t = document.getElementById('selTip');
    if (t && t.textContent === T().listening) setTip('');
  }
  /* 🎤 버튼 = 대화 모드 토글 */
  function startVoice() {
    var d = T();
    if (voiceMode) { stopVoice(); return; }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setTip(d.nosupport); focusInput(); return; }
    voiceMode = true; ttsHold = false; rapidEnds = 0;
    var inp = getInputEl();
    VB.baseText = inp ? String(inp.value || '') : '';
    VB.finalText = ''; VB.interimText = ''; VB.lastFinal = '';
    setMicUi();
    startWatch();
    startRec();
  }
  function startRec() {
    if (!voiceMode || listening) return;
    var d = T();
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { stopVoice(); setTip(d.nosupport); return; }
    if (isTtsSpeaking()) { if (!ttsHold) { ttsHold = true; ttsHoldSince = Date.now(); } return; }
    abortRec();
    var r;
    try { r = new SR(); } catch (e) { stopVoice(); setTip(d.verr); return; }
    rec = r;
    try { r.lang = SR_LANG[curLang()] || 'ko-KR'; } catch (e) {}
    try { r.continuous = true; } catch (e) {}
    try { r.interimResults = true; } catch (e) {}
    try { r.maxAlternatives = 1; } catch (e) {}
    var seen = {}, errCount = 0;
    r.onstart = function () {
      if (rec !== r) return;
      listening = true; lastStartAt = Date.now();
      setTip(d.listening);
      setMicUi();
    };
    r.onresult = function (ev) {
      if (rec !== r || !voiceMode) return;
      errCount = 0; rapidEnds = 0;
      var prevInterim = VB.interimText;
      var interim = '', gotFinal = false;
      var results = ev.results || [];
      var ri = ev.resultIndex || 0;
      for (var i = ri; i < results.length; i++) {
        var res = results[i];
        var tr = res && res[0] && res[0].transcript != null ? String(res[0].transcript) : '';
        if (res && res.isFinal) {
          if (seen[i]) continue;
          seen[i] = true;
          var fin = tr.trim();
          if (!fin) continue;
          if (fin === VB.lastFinal && (Date.now() - VB.lastAt) < 1500) continue;   /* 재시작 직후 같은 문장이 다시 오면 무시 */
          VB.lastFinal = fin; VB.lastAt = Date.now();
          /* 로고 라운지 색 명령은 확정되는 즉시 0.1초 변환 */
          if (runCommands(fin)) {
            voiceResetText();
            clearSilence();
            return;
          }
          VB.finalText = partJoin(VB.finalText, fin);
          gotFinal = true;
        } else {
          interim = partJoin(interim, tr);
        }
      }
      VB.interimText = interim;
      voicePaint();
      var cur = voiceText().trim();
      if (!cur) { clearSilence(); return; }
      if (gotFinal || interim !== prevInterim) {
        clearSilence();
        silenceTimer = setTimeout(autoSendVoice, V_SILENCE);
      }
    };
    r.onerror = function (ev) {
      if (rec !== r) return;
      var e = (ev && ev.error) || '';
      if (e === 'not-allowed' || e === 'service-not-allowed' || e === 'audio-capture') {
        /* 권한 거부 — 무한 재시작 금지, 즉시 완전 정지 */
        stopVoice();
        setTip(d.denied);
        return;
      }
      if (e === 'aborted' || e === 'no-speech') return;   /* onend 가 150ms 뒤 자동 재시작 */
      errCount++;
      if (errCount >= 3) { stopVoice(); setTip(d.verr); }
    };
    r.onend = function () {
      if (rec !== r) return;
      rec = null; listening = false;
      /* 임시 문장은 버리고 확정 문장만 남긴다 — 재시작해도 이미 받아 적은 문장은 그대로 */
      if (VB.interimText) { VB.interimText = ''; voicePaint(); }
      if (!voiceMode) { setMicUi(); return; }
      if (Date.now() - (lastStartAt || 0) < 400) rapidEnds++; else rapidEnds = 0;
      if (rapidEnds >= 5) { stopVoice(); setTip(d.verr); return; }
      clearRestart();
      restartTimer = setTimeout(function () {
        restartTimer = null;
        if (voiceMode) startRec();
      }, V_RESTART);
    };
    try { r.start(); } catch (e) { rec = null; stopVoice(); setTip(d.verr); }
  }
  /* 무음 1.8초 → 자동 전송 */
  function autoSendVoice() {
    silenceTimer = null;
    if (!voiceMode) return;
    var inp = getInputEl();
    var text = (inp ? String(inp.value || '') : voiceText()).trim();
    if (!text) return;
    if (runCommands(text)) { voiceResetText(); return; }
    /* 전송 직전 버퍼를 비워 다음 말에 이전 문장이 섞이지 않게 */
    VB.baseText = ''; VB.finalText = ''; VB.interimText = ''; VB.lastFinal = '';
    clearRestart();
    abortRec();
    if (inp) inp.value = text;
    voiceAutoSend = true;
    try {
      var send = document.getElementById('sechatSend');
      if (send) send.click(); else submitText(text);
    } catch (e) {}
    voiceAutoSend = false;
    if (inp) inp.value = '';
    /* 별이 대답이 끝나면(또는 0.7초 뒤) 다시 자동으로 마이크가 열려 이어서 말할 수 있다 */
    scheduleResume(V_RESUME);
  }
  function scheduleResume(ms) {
    clearResume();
    resumeTimer = setTimeout(function () {
      resumeTimer = null;
      if (!voiceMode) return;
      if (!isPanelOpen()) { stopVoice(); return; }
      if (isTtsSpeaking()) { if (!ttsHold) { ttsHold = true; ttsHoldSince = Date.now(); } return; }
      startRec();
    }, ms);
  }

  /* 색 명령(‘골드’, ‘파란색’ …) 처리 — 등록된 처리기가 먹으면 패널로 보내지 않는다 */
  var cmdHandlers = [];
  function runCommands(text) {
    for (var i = 0; i < cmdHandlers.length; i++) {
      try { if (cmdHandlers[i](text)) return true; } catch (e) {}
    }
    return false;
  }
  function submitText(text) {
    text = String(text == null ? '' : text).trim();
    if (!text) return;
    if (runCommands(text)) {
      var inp = document.getElementById('sechatInput'); if (inp) inp.value = '';
      return;
    }
    var inp = document.getElementById('sechatInput'); if (!inp) return;
    inp.value = text;
    var send = document.getElementById('sechatSend');
    if (send) send.click();
  }

  /* 입력창 Enter / 보내기 클릭 가로채기(캡처 단계) + 직접 전송·패널 닫기 → 대화 모드 즉시 종료 */
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter' || ev.isComposing) return;
    var t = ev.target;
    if (t && t.id === 'sechatInput') {
      var text = String(t.value || '').trim();
      if (text && runCommands(text)) { ev.preventDefault(); ev.stopImmediatePropagation(); t.value = ''; voiceResetText(); return; }
      if (text && !voiceAutoSend) stopVoice();   /* 손님이 직접 전송 → 즉시 종료 */
    }
  }, true);
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('#sechatSend') : null;
    if (t) {
      var inp = document.getElementById('sechatInput');
      var text = inp ? String(inp.value || '').trim() : '';
      if (text && runCommands(text)) { ev.preventDefault(); ev.stopImmediatePropagation(); inp.value = ''; voiceResetText(); return; }
      if (text && !voiceAutoSend) stopVoice();   /* 손님이 직접 보내기 → 즉시 종료 */
      return;
    }
    var c = ev.target && ev.target.closest ? ev.target.closest('#sechatPanel .sechat-close, #selBead') : null;
    if (c && voiceMode) stopVoice();             /* 패널 X · 별이 구슬로 닫기 → 즉시 종료 */
  }, true);

  /* ─────────────────────────── 안내·연속성 유지 ─────────────────────────── */
  /* 정문(/) 상단 연말 행사 배너 */
  function paintHomeBanner() {
    if (LOUNGE !== 'home') return;
    var host = document.querySelector('main.oh-main') || document.querySelector('main');
    if (!host) return;
    /* 2026-12-31 · 뮤즈 P0 2차 — 정문(/)은 정적 HTML 배너(#homeFriendBanner · data-i18n 15개국어)를 쓴다. 중복 주입 0. */
    if (document.getElementById('homeFriendBanner')) return;
    var a = document.getElementById('selHomeBanner');
    if (!a) {
      a = document.createElement('a'); a.id = 'selHomeBanner'; a.className = 'sel-hbanner'; a.href = '/friends/';
      host.insertBefore(a, host.firstChild);
    }
    var txt = HOME_BANNER[curLang()] || HOME_BANNER.ko;
    if (a.textContent !== txt) a.textContent = txt;
  }

  /* 문서 제목에 「○○ 라운지 — 」 를 앞에 붙인다 (페이지가 제목을 바꿔도 유지) */
  function applyTitlePrefix() {
    if (LOUNGE === 'crystal') return;   /* 2027-01-01 — /crystal/ 문서 제목(크리스탈 완전체 · 링크허브) 유지 */
    if (LOUNGE === 'home' || LOUNGE === 'other') return;
    var ln = T().ln[LOUNGE]; if (!ln) return;
    var pre = ln[0] + ' — ';
    var cur = String(document.title || '');
    if (cur.indexOf(pre) === 0 || cur.indexOf(ln[0]) === 0) return;
    if (cur.indexOf(' | ') > -1) document.title = pre + cur;
    else document.title = pre + cur;
  }

  /* 톡 라운지: 상단 안내 바를 VIP 이용권 톤으로 */
  function patchTalkBanner() {
    if (LOUNGE !== 'talk') return;
    var want = VIP_LINK[curLang()] || VIP_LINK.ko;
    var vb = document.getElementById('vipBarBtn');
    if (vb && vb.textContent !== want) vb.textContent = want;
    var cta = document.getElementById('ctaBtn');
    if (cta && /0\s*원\s*선물|0원 선물/.test(cta.textContent || '')) cta.textContent = want;
    try {
      if (window.SEFriend && SEFriend.t && !SEFriend.__selWrapped) {
        var orig = SEFriend.t.bind(SEFriend);
        SEFriend.t = function (l, k) { if (k === 'vipLinkCta') return VIP_LINK[String(l || 'ko').slice(0, 2)] || VIP_LINK.en; return orig(l, k); };
        SEFriend.__selWrapped = true;
      }
    } catch (e) {}
  }

  /* 프렌즈 라운지: 참여자 0명이면 숨김 · 공유/서포터즈 유료 응원은 신청 완료(잠금 해제) 뒤에만 */
  function polishFriends() {
    if (LOUNGE !== 'friends') return;
    var j = document.getElementById('stJoined');
    if (j && j.parentElement) {
      var zero = String(j.textContent || '').trim() === '0' || String(j.textContent || '').trim() === '';
      j.parentElement.style.display = zero ? 'none' : '';
    }
    var un = document.getElementById('unlocked');
    var sup = document.getElementById('supCard');
    if (un && sup && !sup.hasAttribute('data-sel-keep')) sup.hidden = (un.hidden === true);
    /* 2026-12-31 · 뮤즈 P0 4차 — 유료(선택) 서포터즈 안내 구분선(#supSep)도 같은 조건으로 함께 숨김/표시 */
    var supSep = document.getElementById('supSep');
    if (un && supSep) supSep.hidden = (un.hidden === true);
  }

  /* 채팅창 헤더 프로필 아바타를 공식 별이 캐릭터로 (se-chat.js 가 다시 그려도 매 틱 복구) */
  function paintChatAvatar() {
    var av = document.querySelector('#sechatPanel .sechat-head .sechat-hav, #sechatPanel .sechat-hav');
    if (!av) return;
    if (av.querySelector('img[src*="byuri-mascot"]')) return;
    av.textContent = '';
    var im = document.createElement('img');
    im.src = MASCOT_SRC; im.alt = ''; im.setAttribute('aria-hidden', 'true'); im.draggable = false;
    av.appendChild(im);
  }

  function onMeshTick() {
    if (IS_KAKAO) { try { kakaoApply(); } catch (e) {} }
    hideSayIfModal();
    paintChatAvatar();
    applyBeadBottom();
    applyTitlePrefix();
    patchTalkBanner();
    polishFriends();
    if (panel() && (!document.getElementById('selVoice') || !document.getElementById('selMicBtn'))) { injectVoiceBar(); paintContinuity(); }
    if (panel()) ensureTourBtn();
    if (voiceMode && !isPanelOpen()) stopVoice();
    var openNow = isPanelOpen();
    var b = document.getElementById('selBead');
    if (b) b.classList.toggle('is-open', openNow);
    /* :has() 를 지원하지 않는 브러우저용 대체 — 열려 있을 때만 패널을 구슬 위로 */
    var pn = panel();
    if (pn) {
      /* 2026-12-31 · 뮤즈 4차 — 모바일(<=768px)은 화면 아래 10px 고정 + 높이 46vh 컴팩트(내부 스크롤) */
      var mob = (window.innerWidth || 390) <= 768;
      if (openNow) {
        try {
          if (mob && IS_KAKAO) {
            /* 2027-01-01 — 모바일 카톡형 전체 화면 시트: 인라인 높이·bottom 을 지워 CSS(100dvh 풀시트)가 그대로 적용되게 */
            pn.style.removeProperty('bottom'); pn.style.removeProperty('max-height'); pn.style.removeProperty('min-height');
          } else {
            pn.style.setProperty('bottom', mob ? '10px' : 'calc(var(--sel-bead-b,16px) + 46px)', 'important');
            pn.style.setProperty('max-height', mob ? '46vh' : 'calc(100dvh - var(--sel-bead-b,16px) - 64px)', 'important');
            if (mob) pn.style.setProperty('min-height', '0', 'important');
          }
        } catch (e) {}
      } else {
        try { pn.style.removeProperty('bottom'); pn.style.removeProperty('max-height'); pn.style.removeProperty('min-height'); } catch (e) {}
      }
    }
  }

  function greetingText() {
    var d = T();
    if (LOUNGE === 'home' || LOUNGE === 'other') return d.greetEtc;
    var ln = d.ln[LOUNGE]; if (!ln) return d.greetEtc;
    return d.greet.replace('{name}', ln[0]).replace('{tag}', ln[1]);
  }
  function showGreeting(force) {
    var key = 'sel_say_' + LOUNGE;
    if (!force && SS.get(key) === '1') return;
    SS.set(key, '1');
    say(greetingText(), 9000);
  }

  function paintBead() { var b = document.getElementById('selBead'); if (b) b.setAttribute('aria-label', T().bead + ' · ' + greetingText()); }

  function repaint() {
    if (IS_KAKAO) { try { kakaoApply(); } catch (e) {} }
    paintLoungeHead(); paintVoiceBar(); paintBead(); applyTitlePrefix(); patchTalkBanner();
    if (document.getElementById('selSay') && document.getElementById('selSay').classList.contains('on')) {
      document.getElementById('selSay').textContent = greetingText();
    }
  }

  function init() {
    injectCss();
    try { kakaoApply(); } catch (e) {}
    makeBead();
    try {
      var mo = new MutationObserver(function () { hideSayIfModal(); });
      mo.observe(document.body || document.documentElement, { attributes: true, attributeFilter: ['class', 'hidden', 'style', 'open'], subtree: true });
    } catch (e) {}
    applyBeadBottom();
    runWhenReady();
    // 언어 변경 감지
    try {
      new MutationObserver(function () { repaint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    } catch (e) {}
    try { var sel = document.getElementById('langSel'); if (sel) sel.addEventListener('change', function () { setTimeout(repaint, 80); }); } catch (e) {}
    window.addEventListener('resize', function () { lastB = -1; applyBeadBottom(); });
    window.addEventListener('scroll', function () { /* fixed 구슬 — 스크롤을 따라다닌다 */ }, { passive: true });
    setInterval(onMeshTick, 500);
    /* ══ 2026-12-31 · 뮤즈 4차 — 페이지를 옮겨도 대화창은 자동으로 닫힌 채 새 화면을 보여 준다
         (열림 상태 sel_open 복원 제거 · 이전 대화 sel_last 이어붙이기 제거) ══ */
    try { SS.set('sel_open', '0'); SS.set('sel_last', ''); } catch (e) {}
    try { tourInit(); } catch (e) {}
  }

  function runWhenReady() {
    paintLoungeHead(); paintChatAvatar();
    /* 2026-12-31 · 뮤즈 4차 — 자동 첫인사 말풍선 제거(화면 가림 0) · 첫 방문은 스포트라이트 투어, 재방문은 15초 멈칫 도우미만 */
    setTimeout(function () { injectVoiceBar(); applyBeadBottom(); }, 700);
    setTimeout(function () { injectVoiceBar(); applyBeadBottom(); }, 1800);
  }

  /* ═══════════════ 별이 단계별 반짝 코치 (2026-12-31f) ═══════════════
     · /logo/ · /crystal/ 에서만: ① 안내(Guide) ② 성공/기쁨(Happy) ③ 실수/미입력(Oops)
     · 순수 CSS 키프레임 + 바닐라 JS · 외부 라이브러리·유료 API 0건
     · 강제 차단·모달 팝업 0건 — 은은한 링(.se-coach-next) + 1줄 말풍선만
     · 사용자가 실제로 누르거나 입력을 채우면 자동으로 다음 단계로 바통 터치 */
  var COACH = {
    ko: { l1: '색 칩을 눌러 색을 바꿔 보세요!', l2: 'PNG로 받거나 보관함에 저장하세요!', l3: '보관함에서 언제든 다시 바꿀 수 있어요!', c1a: '「내 명함 만들기」를 눌러 시작하세요!', c1b: '사진과 이름을 넣어 주세요!', c2: '「저장」을 누르면 내 명함이 완성돼요!', c3: '「보내기」로 친구에게 공유하세요!', happy: '완료! 반짝반짝 ✨', oops: '여기 한 칸만 채워 주세요!', sent: '잘 보냈어요! ✨' },
    en: { l1: 'Tap a color chip to recolor your logo!', l2: 'Download the PNG or save it to your vault!', l3: 'You can recolor it anytime from your vault!', c1a: 'Tap “Create my card” to start!', c1b: 'Add a photo and your name!', c2: 'Tap “Save” to finish your card!', c3: 'Tap “Share” to send it to friends!', happy: 'Done! Sparkle ✨', oops: 'Just one field is missing!', sent: 'Sent! ✨' },
    ja: { l1: 'カラーチップを押して色を変えてみましょう！', l2: 'PNGでダウンロード、または保管庫に保存しましょう！', l3: '保管庫からいつでも色を変えられます！', c1a: '「名刺を作る」を押して始めましょう！', c1b: '写真と名前を入れてください！', c2: '「保存」を押すと名刺が完成します！', c3: '「送る」で友達にシェアしましょう！', happy: '完了！キラキラ ✨', oops: 'あと1つだけ入力してください！', sent: '送れました！ ✨' },
    zh: { l1: '点一下色块，给标志换个颜色！', l2: '下载PNG，或保存到我的保管箱！', l3: '在保管箱里随时都能改颜色！', c1a: '点「制作我的名片」开始！', c1b: '请填入照片和名字！', c2: '点「保存」就完成名片！', c3: '点「发送」分享给朋友！', happy: '完成！闪闪 ✨', oops: '还差一格，请填一下！', sent: '已发送！ ✨' },
    es: { l1: '¡Toca un color para cambiar tu logo!', l2: '¡Descarga el PNG o guárdalo en tu caja!', l3: '¡Puedes cambiar el color cuando quieras desde tu caja!', c1a: '¡Toca «Crear mi tarjeta» para empezar!', c1b: '¡Añade una foto y tu nombre!', c2: '¡Toca «Guardar» para terminar tu tarjeta!', c3: '¡Toca «Compartir» para enviarla a tus amigos!', happy: '¡Listo! ✨', oops: '¡Falta rellenar un campo!', sent: '¡Enviado! ✨' },
    fr: { l1: 'Touchez une couleur pour changer votre logo !', l2: 'Téléchargez le PNG ou enregistrez-le dans votre coffre !', l3: 'Vous pouvez changer la couleur à tout moment depuis votre coffre !', c1a: 'Touchez « Créer ma carte » pour commencer !', c1b: 'Ajoutez une photo et votre nom !', c2: 'Touchez « Enregistrer » pour terminer votre carte !', c3: 'Touchez « Partager » pour l’envoyer à vos amis !', happy: 'Terminé ! ✨', oops: 'Il manque juste un champ !', sent: 'Envoyé ! ✨' },
    hi: { l1: 'रंग चिप पर टैप करके लोगो का रंग बदलें!', l2: 'PNG डाउनलोड करें या अपने वॉल्ट में सेव करें!', l3: 'वॉल्ट से कभी भी रंग बदल सकते हैं!', c1a: 'शुरू करने के लिए 「मेरा कार्ड बनाएँ」 दबाएँ!', c1b: 'फ़ोटो और नाम भरें!', c2: '「सेव」 दबाएँ — आपका कार्ड तैयार!', c3: '「भेजें」 से दोस्तों को शेयर करें!', happy: 'हो गया! ✨', oops: 'एक खाना और भरना है!', sent: 'भेज दिया! ✨' },
    de: { l1: 'Tippe auf eine Farbe, um dein Logo umzufärben!', l2: 'Lade das PNG herunter oder speichere es in deinem Tresor!', l3: 'Im Tresor kannst du die Farbe jederzeit ändern!', c1a: 'Tippe auf „Meine Karte erstellen“, um zu starten!', c1b: 'Foto und Namen eintragen!', c2: 'Tippe auf „Speichern“ – deine Karte ist fertig!', c3: 'Tippe auf „Teilen“, um sie an Freunde zu schicken!', happy: 'Fertig! ✨', oops: 'Da fehlt noch ein Feld!', sent: 'Gesendet! ✨' },
    ar: { l1: 'اضغط على لون لتغيير لون شعارك!', l2: 'نزّل PNG أو احفظه في خزانتك!', l3: 'يمكنك تغيير اللون في أي وقت من خزانتك!', c1a: 'اضغط «أنشئ بطاقتي» للبدء!', c1b: 'أضف صورة واسمك!', c2: 'اضغط «حفظ» لتكتمل بطاقتك!', c3: 'اضغط «إرسال» لمشاركتها مع أصدقائك!', happy: 'تم! ✨', oops: 'بقي حقل واحد فقط!', sent: 'تم الإرسال! ✨' },
    pt: { l1: 'Toque num cor para mudar a cor do seu logo!', l2: 'Baixe o PNG ou salve no seu cofre!', l3: 'No cofre você muda a cor quando quiser!', c1a: 'Toque em «Criar meu cartão» para começar!', c1b: 'Adicione uma foto e seu nome!', c2: 'Toque em «Salvar» para concluir seu cartão!', c3: 'Toque em «Compartilhar» para enviar aos amigos!', happy: 'Pronto! ✨', oops: 'Falta preencher um campo!', sent: 'Enviado! ✨' },
    it: { l1: 'Tocca un colore per cambiare il tuo logo!', l2: 'Scarica il PNG o salvalo nella tua cassaforte!', l3: 'Puoi cambiare colore quando vuoi dalla cassaforte!', c1a: 'Tocca «Crea il mio biglietto» per iniziare!', c1b: 'Aggiungi una foto e il tuo nome!', c2: 'Tocca «Salva» per completare il biglietto!', c3: 'Tocca «Condividi» per inviarlo agli amici!', happy: 'Fatto! ✨', oops: 'Manca solo un campo!', sent: 'Inviato! ✨' },
    th: { l1: 'แตะชิปสีเพื่อเปลี่ยนสีโลโก้!', l2: 'ดาวน์โหลด PNG หรือบันทึกไว้ในตู้เก็บ!', l3: 'เปลี่ยนสีใหม่ได้ทุกเมื่อจากตู้เก็บ!', c1a: 'แตะ「สร้างนามบัตรของฉัน」เพื่อเริ่ม!', c1b: 'ใส่รูปและชื่อของคุณ!', c2: 'แตะ「บันทึก」เพื่อทำนามบัตรให้เสร็จ!', c3: 'แตะ「ส่ง」เพื่อแชร์ให้เพื่อน!', happy: 'เสร็จแล้ว! ✨', oops: 'ยังขาดอีกหนึ่งช่อง!', sent: 'ส่งแล้ว! ✨' },
    id: { l1: 'Ketuk chip warna untuk mengganti warna logo!', l2: 'Unduh PNG atau simpan ke brankas Anda!', l3: 'Ganti warna kapan saja dari brankas Anda!', c1a: 'Ketuk “Buat kartu saya” untuk mulai!', c1b: 'Tambahkan foto dan nama Anda!', c2: 'Ketuk “Simpan” untuk menyelesaikan kartu!', c3: 'Ketuk “Bagikan” untuk mengirim ke teman!', happy: 'Selesai! ✨', oops: 'Tinggal satu kolom lagi!', sent: 'Terkirim! ✨' },
    vi: { l1: 'Chạm vào ô màu để đổi màu logo!', l2: 'Tải PNG hoặc lưu vào kho của bạn!', l3: 'Đổi màu bất cứ lúc nào từ kho của bạn!', c1a: 'Chạm “Tạo danh thiếp của tôi” để bắt đầu!', c1b: 'Thêm ảnh và tên của bạn!', c2: 'Chạm “Lưu” để hoàn tất danh thiếp!', c3: 'Chạm “Gửi” để chia sẻ với bạn bè!', happy: 'Xong! ✨', oops: 'Còn thiếu một ô nữa!', sent: 'Đã gửi! ✨' },
    nl: { l1: 'Tik op een kleurchip om je logo te verkleuren!', l2: 'Download de PNG of sla hem op in je kluis!', l3: 'Je kunt de kleur altijd aanpassen vanuit je kluis!', c1a: 'Tik op “Mijn kaart maken” om te beginnen!', c1b: 'Voeg een foto en je naam toe!', c2: 'Tik op “Opslaan” om je kaart af te maken!', c3: 'Tik op “Delen” om hem naar vrienden te sturen!', happy: 'Klaar! ✨', oops: 'Er ontbreekt nog één veld!', sent: 'Verstuurd! ✨' }
  };

  var coach = {
    page: (LOUNGE === 'logo' || LOUNGE === 'crystal') ? LOUNGE : '',
    on: false, step: -1, done: false, moodTimer: 0, unwindTimer: 0, pendingTip: '', timer: 0,
    tag0: null, errSeen: '', linkSeen: '',
    chipHit: false, upSeen: false, upErrSeen: false, vaultSeen: false, doneSeen: false,
    savedSeen: false, sentSeen: false, sheetSeen: false
  };

  function CT() { return COACH[curLang()] || COACH.ko; }
  function cById(id) { return document.getElementById(id); }
  function cVisible(el) {
    if (!el) return false;
    try {
      var r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
      return r.width > 2 && r.height > 2;
    } catch (e) { return false; }
  }
  function coachActive() { return coach.on && !coach.done; }

  /* 별이 구슬 표정: guide(안내) · happy(성공/기쁨) · oops(실수/미입력) */
  function coachMood(mood, tip) {
    var b = cById('selBead');
    if (!b) return;
    b.classList.remove('sel-guide', 'sel-happy', 'sel-oops');
    void b.offsetWidth;                      /* 같은 표정이 연달아 와도 처음부터 다시 재생 */
    b.classList.add('sel-' + mood);
    if (coach.moodTimer) { clearTimeout(coach.moodTimer); coach.moodTimer = 0; }
    if (mood !== 'guide') {
      var ms = mood === 'happy' ? 820 : 540;
      coach.moodTimer = setTimeout(function () {
        coach.moodTimer = 0;
        var e = cById('selBead'); if (!e) return;
        e.classList.remove('sel-happy', 'sel-oops');
        if (coachActive()) e.classList.add('sel-guide');
      }, ms);
    }
    if (tip) coachSpeak(tip, false);
  }
  function coachSpeak(text, waitBubble) {
    if (!text) return;
    var el = document.getElementById('selSay');
    var bubbleOn = !!(el && el.classList.contains('on')) && !isPanelOpen();
    if (waitBubble && bubbleOn) { coach.pendingTip = text; return; }  /* 첫인사 말풍선이 끝난 뒤에 */
    coach.pendingTip = '';
    say(text, 6000);
  }
  function coachClearMarks() {
    var els = document.querySelectorAll('.se-coach-next');
    for (var i = 0; i < els.length; i++) els[i].classList.remove('se-coach-next');
  }
  function coachMark(sels) {
    coachClearMarks();
    for (var i = 0; i < sels.length; i++) {
      var list = document.querySelectorAll(sels[i]);
      for (var j = 0; j < list.length; j++) {
        if (cVisible(list[j]) && !list[j].disabled) list[j].classList.add('se-coach-next');
      }
    }
  }

  function logoVaultOn() { var v = cById('seStudioVault'); return !!(v && !v.hidden); }
  function logoDoneOn() { var d = cById('donePanel'); return !!(d && !d.hidden); }
  function logoUpReady() {
    var lp = cById('logoPrev'); if (lp && !lp.hidden) return true;
    var lu = cById('logoUp'); if (lu && !lu.hidden && /(^|\s)ok(\s|$)/.test(lu.className)) return true;
    var tag = cById('seStudioTag');
    if (tag && coach.tag0 != null && String(tag.textContent || '') !== coach.tag0) return true;
    return false;
  }

  function coachTick() {
    if (!coach.page) return;
    var t = CT();

    /* 0) 시작 — 스튜디오(로고)가 그려진 뒤 기준값을 잡고 안내(Guide) 시작 */
    if (!coach.on) {
      if (coach.page === 'logo' && !cById('seStudio')) return;
      coach.on = true; coach.step = 0; coach.done = false;
      var tag = cById('seStudioTag'); coach.tag0 = tag ? String(tag.textContent || '') : null;
      coachMood('guide', null);
      coachSpeak(coach.page === 'logo' ? t.l1 : t.c1a, true);
    }

    /* 1) 실수/미입력(Oops) 감시 */
    var fe = cById('formErr');
    var feTxt = fe ? String(fe.textContent || '').trim() : '';
    var feOn = fe ? ((coach.page === 'crystal' ? fe.classList.contains('show') : true) && feTxt !== '') : false;
    if (feOn) {
      if (feTxt !== coach.errSeen) { coach.errSeen = feTxt; coachMood('oops', t.oops); }
      return;                                 /* 오류 안내 중에는 단계 진행을 잠시 멈춘다 */
    }
    coach.errSeen = '';

    if (coach.page === 'logo') {
      var lu = cById('logoUp');
      var luErr = !!(lu && !lu.hidden && /(^|\s)err(\s|$)/.test(lu.className));
      if (luErr && !coach.upErrSeen) { coach.upErrSeen = true; coachMood('oops', t.oops); return; }
      if (!luErr) coach.upErrSeen = false;

      var up = logoUpReady(), vaultOn = logoVaultOn(), doneOn = logoDoneOn();

      if (coach.step === 0) {
        if (up) {
          if (!coach.upSeen) { coach.upSeen = true; coachMood('happy', null); coach.step = 1; coachSpeak(t.l2, false); }
        } else if (coach.chipHit) {
          coach.step = 1; coachSpeak(t.l2, true);     /* 🎨 색 변경 말풍선이 끝난 뒤에 */
        }
      }
      if (coach.step === 1) {
        if (vaultOn) {
          if (!coach.vaultSeen) { coach.vaultSeen = true; coachMood('happy', null); coach.step = 2; coachSpeak(t.l3, false); }
        } else if (doneOn && !coach.doneSeen) {
          coach.doneSeen = true; coachMood('happy', t.happy); coach.step = 2;
        }
      }
      if (coach.step === 2) {
        if (doneOn && !coach.doneSeen) { coach.doneSeen = true; coachMood('happy', t.happy); }
        if (vaultOn && !coach.vaultSeen) coach.vaultSeen = true;
      }

      if (coach.step === 0) coachMark(['#seStudio .sest-chip', '#seStudioUpload', '#logoPickBtn']);
      else if (coach.step === 1) coachMark(['#seStudioDl', '#seStudioSave', '#submitBtn']);
      else coachMark(vaultOn ? ['#seStudioOpen', '#submitBtn'] : ['#seStudioSave', '#submitBtn']);

    } else if (coach.page === 'crystal') {
      var mask = cById('makerMask'), sheetOpen = !!(mask && mask.classList.contains('open'));
      var org = cById('fOrg'), nm = cById('fName');
      var filled = !!(org && nm && org.value.trim() && nm.value.trim());
      var res = cById('resModal'), saved = !!(res && res.classList.contains('open'));

      /* 링크 추가 오류도 살짝 Oops */
      var ln = cById('lAddNote'); var lnTxt = ln ? String(ln.textContent || '').trim() : '';
      if (lnTxt && lnTxt !== coach.linkSeen) { coach.linkSeen = lnTxt; coachMood('oops', t.oops); }
      if (!lnTxt) coach.linkSeen = '';

      if (coach.done && sheetOpen && !saved) {   /* 새 명함 다시 만들기 → 코치 처음부터 */
        coach.done = false; coach.step = 0; coach.savedSeen = false; coach.sentSeen = false;
        if (coach.unwindTimer) { clearTimeout(coach.unwindTimer); coach.unwindTimer = 0; }
        coachMood('guide', null); coachSpeak(t.c1b, true);
      }

      if (!coach.done) {
        if (coach.step === 0) {
          if (sheetOpen && filled) { coach.step = 1; coachMood('happy', null); coachSpeak(t.c2, false); }
          else {
            if (sheetOpen && !coach.sheetSeen) { coach.sheetSeen = true; coachSpeak(t.c1b, true); }
            if (!sheetOpen) coach.sheetSeen = false;
            coachMark(sheetOpen ? ['label[for="phFile"]', '#fOrg', '#fName'] : ['#makerBottom', '#mkBarBtn']);
          }
        }
        if (coach.step === 1) {
          if (saved) { coach.step = 2; coach.savedSeen = true; coachMood('happy', null); coachSpeak(t.c3, false); }
          else coachMark(['#saveBtn']);
        }
        if (coach.step === 2) {
          if (coach.sentSeen) {
            coach.done = true; coachClearMarks();
            coachMood('happy', t.sent);
            if (coach.unwindTimer) clearTimeout(coach.unwindTimer);
            coach.unwindTimer = setTimeout(function () {
              coach.unwindTimer = 0;
              if (coach.done) { var e = cById('selBead'); if (e) e.classList.remove('sel-guide'); }
            }, 2400);
          } else if (!sheetOpen || saved) coachMark(['#resShare', '#resCopy', '#topShare']);
          else coachMark(['#saveBtn']);
        }
      }
    }

    /* 2) 말풍선이 비면 미뤄 둔 1줄 팁을 띄운다 */
    if (coach.pendingTip) {
      var sb = document.getElementById('selSay');
      if (isPanelOpen() || !(sb && sb.classList.contains('on'))) {
        var tx = coach.pendingTip; coach.pendingTip = ''; say(tx, 6000);
      }
    }
  }

  /* 사용자가 실제로 누른 순간 → 기쁨 표정 + 다음 단계 바통 */
  document.addEventListener('click', function (ev) {
    if (!coach.page || !coach.on) return;
    var tg = ev.target;
    if (!tg || !tg.closest) return;
    if (coach.page === 'logo') {
      if (tg.closest('#seStudio .sest-chip')) { coach.chipHit = true; coachMood('happy', null); return; }
      if (tg.closest('#seStudioDl')) { coachMood('happy', null); return; }
    } else if (coach.page === 'crystal') {
      if (tg.closest('#fThemes .fsw') || tg.closest('#themeBar .tswatch')) { coachMood('happy', null); return; }
      if (tg.closest('#resShare') || tg.closest('#resCopy') || tg.closest('#topShare')) {
        if (coach.step === 2 && !coach.done) coach.sentSeen = true;
        return;
      }
    }
  }, true);

  function coachInit() {
    if (!coach.page || coach.timer) return;
    coach.timer = setInterval(function () { try { coachTick(); } catch (e) {} }, 420);
    setTimeout(function () { try { coachTick(); } catch (e) {} }, 900);
  }

  /* ═══════════════ 2026-12-31 · 뮤즈 4차 — 별이 스포트라이트 투어 가이드 ═══════════════
     · 첫 방문(또는 패널 안 「투어 보기」) → [1/4] → [2/4] → [3/4] → [4/4]
     · 반짝이는 테두리 하이라이트 링 + 자동 스크롤 + 1줄 말풍선 + [다음] / [건너뛰기]
     · 입력·클릭 없이 15초 멈칫하면 구슬 옆에 작은 1줄 도우미 말풍선 (입력창·채팅 절대 안 가림)
     · 외부 라이브러리 0 · 순수 CSS 키프레임 + 바닐라 JS */
  var TOUR_TXT = {"ko": {"next": "다음", "skip": "건너뛰기", "done": "완료", "tour": "🧭 투어 보기", "idle": "막히셨나요? 별이에게 물어보세요 👋", "crystal": ["① 색 구슬을 누르면 명함 색이 0.1초 만에 바뀌어요", "② [✨ 한 화면] ↔ [💎 명함 보기]로 보는 방식을 바꿔요", "③ [메일]·[카톡]·[저장]·[QR] 버튼으로 손님에게 바로 보내요", "④ [＋ 내 명함 만들기]로 내 이름·연락처를 넣고 저장해요"], "logo": ["① 브랜드명을 넣어 보세요 — 미리보기에 바로 합성돼요", "② 색 칩을 누르면 로고가 0.1초 만에 바뀌어요", "③ 완성된 로고 미리보기 — PNG로 바로 받아요", "④ [로고 신청·완성하기]를 누르면 끝! (Global Pay $8 · 카드 · PayPal · Apple Pay)"], "talk": ["① 예문 칩을 눌러 1초 번역을 체험해 보세요", "② 여기에 메시지를 쓰면 자동으로 번역돼요", "③ 맨 위 [한국어] 언어 선택칸으로 15개국어를 바꿔요", "④ [내 톡 만들기 · 결제]로 내 가게에 달아요"]}, "en": {"next": "Next", "skip": "Skip", "done": "Done", "tour": "🧭 Tour", "idle": "Stuck? Ask Byuri 👋", "crystal": ["① Tap a color bead and your card recolors in 0.1s", "② Switch [✨ Full view] ↔ [💎 Card view] anytime", "③ Send it right away with [Mail], [Kakao], [Save] or [QR]", "④ Tap [＋ Create my card] to add your name and save it"], "logo": ["① Type your brand name — it blends into the preview instantly", "② Tap a color chip to recolor your logo in 0.1s", "③ Your finished logo — download the PNG right away", "④ Tap [Apply & finish] — done! (Global Pay $8 · Card · PayPal · Apple Pay)"], "talk": ["① Tap a sample chip to try 1-second translation", "② Type your message here — it translates automatically", "③ Use the [English] picker at the top to switch between 15 languages", "④ Tap [Get my own Talk · Pay] to put it in your shop"]}, "ja": {"next": "次へ", "skip": "スキップ", "done": "完了", "tour": "🧭 ツアー", "idle": "お困りですか？ビョリに聞いてみましょう 👋", "crystal": ["① 色の玉を押すと名刺の色が0.1秒で変わる", "② [✨ 全画面] ↔ [💎 名刺表示]で見せ方を切り替え", "③ [メール]・[カカオ]・[保存]・[QR]でお客様にすぐ送れる", "④ [＋ 名刺を作る]で名前・連絡先を入れて保存"], "logo": ["① ブランド名を入れてみましょう — プレビューにすぐ合成", "② 色チップを押すとロゴが0.1秒で変わる", "③ 完成したロゴのプレビュー — PNGですぐ受け取れる", "④ [ロゴ申込・完成]を押せば完了！（Global Pay $8 · カード · PayPal · Apple Pay）"], "talk": ["① 例文チップを押して1秒翻訳を体験", "② ここにメッセージを書くと自動で翻訳", "③ 上の [日本語] 選択欄で15言語を切り替え", "④ [自分のトークを作る · 支払う]でお店に設置"]}, "zh": {"next": "下一步", "skip": "跳过", "done": "完成", "tour": "🧭 导览", "idle": "遇到问题了吗？问问 Byuri 👋", "crystal": ["① 点一下色球，名片颜色0.1秒就变", "② 用[✨ 全屏] ↔ [💎 名片视图]切换查看方式", "③ 用[邮件]·[Kakao]·[保存]·[QR]立刻发给客人", "④ 点[＋ 制作我的名片]，填入名字和联系方式并保存"], "logo": ["① 输入品牌名试试 — 立刻合成到预览", "② 点颜色芯片，标志0.1秒就变", "③ 完成的标志预览 — 直接下载PNG", "④ 点[申请·完成标志]就完成！（Global Pay $8 · 银行卡 · PayPal · Apple Pay）"], "talk": ["① 点示例芯片，体验1秒翻译", "② 在这里输入消息，会自动翻译", "③ 用顶部的 [中文] 选择栏切换15种语言", "④ 点 [创建我的Talk · 付款] 挂到您的店铺"]}, "es": {"next": "Siguiente", "skip": "Saltar", "done": "Listo", "tour": "🧭 Tour", "idle": "¿Atascado? Pregúntale a Byuri 👋", "crystal": ["① Toca una bolita de color y tu tarjeta cambia en 0,1 s", "② Cambia entre [✨ Vista completa] ↔ [💎 Vista tarjeta]", "③ Envíala al instante con [Correo], [Kakao], [Guardar] o [QR]", "④ Toca [＋ Crear mi tarjeta] para poner tu nombre y guardar"], "logo": ["① Escribe tu marca — se integra al instante en la vista previa", "② Toca un chip de color y tu logo cambia en 0,1 s", "③ Vista previa del logo terminado — descarga el PNG al momento", "④ ¡Pulsa [Solicitar · finalizar logo] y listo! (Global Pay $8 · Tarjeta · PayPal · Apple Pay)"], "talk": ["① Toca un chip de ejemplo y prueba la traducción en 1 s", "② Escribe aquí tu mensaje y se traduce solo", "③ Usa el selector [Español] de arriba para cambiar entre 15 idiomas", "④ Pulsa [Crear mi Talk · Pagar] para añadirlo a tu tienda"]}, "fr": {"next": "Suivant", "skip": "Passer", "done": "Terminé", "tour": "🧭 Visite", "idle": "Bloqué ? Demandez à Byuri 👋", "crystal": ["① Touchez une pastille de couleur : la carte change en 0,1 s", "② Passez de [✨ Plein écran] ↔ [💎 Vue carte]", "③ Envoyez-la aussitôt avec [Mail], [Kakao], [Enregistrer] ou [QR]", "④ Touchez [＋ Créer ma carte] pour saisir nom et contacts, puis enregistrez"], "logo": ["① Saisissez votre marque — elle s’intègre aussitôt à l’aperçu", "② Touchez un chip de couleur : le logo change en 0,1 s", "③ Aperçu du logo terminé — téléchargez le PNG tout de suite", "④ Touchez [Demander · finaliser le logo] et c'est fini ! (Global Pay $8 · Carte · PayPal · Apple Pay)"], "talk": ["① Touchez un exemple pour essayer la traduction en 1 s", "② Écrivez ici : la traduction est automatique", "③ Utilisez le sélecteur [Français] en haut pour passer entre 15 langues", "④ Touchez [Créer mon Talk · Payer] pour l’ajouter à votre boutique"]}, "hi": {"next": "आगे", "skip": "छोड़ें", "done": "हो गया", "tour": "🧭 टूर", "idle": "अटक गए? ब्युरी से पूछें 👋", "crystal": ["① रंग बॉल दबाएँ, कार्ड का रंग 0.1 सेकंड में बदलता है", "② [✨ फुल व्यू] ↔ [💎 कार्ड व्यू] से देखने का तरीका बदलें", "③ [मेल]·[Kakao]·[सेव]·[QR] से ग्राहक को तुरंत भेजें", "④ [＋ मेरा कार्ड बनाएँ] से नाम-संपर्क भरकर सेव करें"], "logo": ["① ब्रांड नाम भरें — तुरंत प्रीव्यू में जुड़ जाता है", "② रंग चिप दबाएँ, लोगो 0.1 सेकंड में बदलता है", "③ तैयार लोगो प्रीव्यू — PNG तुरंत डाउनलोड करें", "④ [लोगो अप्लाई · पूरा करें] दबाएँ — समाप्त! (Global Pay $8 · कार्ड · PayPal · Apple Pay)"], "talk": ["① उदाहरण चिप दबाकर 1 सेकंड का अनुवाद आज़माएँ", "② यहाँ संदेश लिखें — अपने आप अनुवाद होता है", "③ ऊपर [हिन्दी] चयन बॉक्स से 15 भाषाएँ बदलें", "④ [मेरा टॉक बनाएँ · भुगतान] दबाकर अपनी दुकान पर लगाएँ"]}, "de": {"next": "Weiter", "skip": "Überspringen", "done": "Fertig", "tour": "🧭 Tour", "idle": "Hängst du fest? Frag Byuri 👋", "crystal": ["① Tippe auf eine Farbkugel: deine Karte wechselt in 0,1 s", "② Wechsle [✨ Vollbild] ↔ [💎 Kartenansicht]", "③ Mit [Mail], [Kakao], [Speichern] oder [QR] sofort senden", "④ Tippe auf [＋ Karte erstellen], Name und Kontakt eintragen, speichern"], "logo": ["① Markennamen eingeben — sofort in der Vorschau", "② Tippe auf einen Farbchip: Logo wechselt in 0,1 s", "③ Fertige Logo-Vorschau — PNG sofort herunterladen", "④ Tippe auf [Logo beantragen · fertigstellen] — fertig! (Global Pay $8 · Karte · PayPal · Apple Pay)"], "talk": ["① Tippe auf ein Beispiel für 1-Sekunden-Übersetzung", "② Nachricht hier schreiben — wird automatisch übersetzt", "③ Wähle oben im Feld [Deutsch] zwischen 15 Sprachen", "④ Tippe auf [Mein Talk erstellen · Bezahlen], um es in deinen Shop zu legen"]}, "ar": {"next": "التالي", "skip": "تخطي", "done": "تم", "tour": "🧭 جولة", "idle": "هل تحتاج مساعدة؟ اسأل بيوري 👋", "crystal": ["① اضغط كرة لون فتتغير بطاقتك في 0.1 ثانية", "② بدّل بين [✨ ملء الشاشة] ↔ [💎 عرض البطاقة]", "③ أرسلها فورًا عبر [البريد]·[Kakao]·[حفظ]·[QR]", "④ اضغط [＋ أنشئ بطاقتي] لإدخال اسمك وبياناتك ثم الحفظ"], "logo": ["① اكتب اسم علامتك — يُدمج فورًا في المعاينة", "② اضغط شريحة لون فيتغير شعارك في 0.1 ثانية", "③ معاينة الشعار الجاهز — نزّل PNG فورًا", "④ اضغط [طلب الشعار · إنهاء] وانتهى! (Global Pay $8 · بطاقة · PayPal · Apple Pay)"], "talk": ["① اضغط مثالًا لتجربة الترجمة في ثانية", "② اكتب رسالتك هنا — تُترجم تلقائيًا", "③ من قائمة [العربية] في الأعلى بدّل بين 15 لغة", "④ اضغط [إنشاء دردشتي · الدفع] لإضافته إلى متجرك"]}, "pt": {"next": "Próximo", "skip": "Pular", "done": "Concluído", "tour": "🧭 Tour", "idle": "Travou? Pergunte à Byuri 👋", "crystal": ["① Toque numa bolinha de cor e o cartão muda em 0,1 s", "② Alterne [✨ Tela cheia] ↔ [💎 Ver cartão]", "③ Envie na hora com [E-mail], [Kakao], [Salvar] ou [QR]", "④ Toque em [＋ Criar meu cartão] para pôr nome e contato e salvar"], "logo": ["① Digite o nome da marca — entra na prévia na hora", "② Toque num chip de cor e o logo muda em 0,1 s", "③ Prévia do logo pronto — baixe o PNG na hora", "④ Toque em [Solicitar · finalizar logo] e pronto! (Global Pay $8 · Cartão · PayPal · Apple Pay)"], "talk": ["① Toque num exemplo e experimente a tradução em 1 s", "② Escreva aqui — a tradução é automática", "③ Escolha [Português] no seletor do topo para trocar entre 15 idiomas", "④ Toque em [Criar meu Talk · Pagar] para colocar na sua loja"]}, "it": {"next": "Avanti", "skip": "Salta", "done": "Fatto", "tour": "🧭 Tour", "idle": "Bloccato? Chiedi a Byuri 👋", "crystal": ["① Tocca una pallina di colore: il biglietto cambia in 0,1 s", "② Passa da [✨ Schermo intero] ↔ [💎 Vista biglietto]", "③ Invia subito con [Email], [Kakao], [Salva] o [QR]", "④ Tocca [＋ Crea il mio biglietto], inserisci nome e contatti e salva"], "logo": ["① Scrivi il nome del brand — si fonde subito nell’anteprima", "② Tocca un chip di colore: il logo cambia in 0,1 s", "③ Anteprima del logo finito — scarica il PNG subito", "④ Tocca [Richiedi · completa il logo] — fatto! (Global Pay $8 · Carta · PayPal · Apple Pay)"], "talk": ["① Tocca un esempio e prova la traduzione in 1 s", "② Scrivi qui il messaggio: si traduce da solo", "③ Scegli [Italiano] nel menu in alto per cambiare tra 15 lingue", "④ Tocca [Crea il mio Talk · Paga] per metterlo nel tuo negozio"]}, "th": {"next": "ถัดไป", "skip": "ข้าม", "done": "เสร็จ", "tour": "🧭 ทัวร์", "idle": "ติดตรงไหน? ถามบยูรีได้เลย 👋", "crystal": ["① แตะลูกสี เปลี่ยนสีนามบัตรใน 0.1 วินาที", "② สลับ [✨ เต็มจอ] ↔ [💎 ดูนามบัตร] ได้ทุกเมื่อ", "③ ส่งให้ลูกค้าทันทีด้วย [อีเมล]·[Kakao]·[บันทึก]·[QR]", "④ แตะ [＋ สร้างนามบัตรของฉัน] ใส่ชื่อ·ติดต่อ แล้วบันทึก"], "logo": ["① ใส่ชื่อแบรนด์ — ผสานลงในตัวอย่างทันที", "② แตะชิปสี โลโก้เปลี่ยนใน 0.1 วินาที", "③ ตัวอย่างโลโก้ที่เสร็จแล้ว — ดาวน์โหลด PNG ได้ทันที", "④ แตะ [สมัคร · ทำโลโก้ให้เสร็จ] เป็นอันเสร็จ! (Global Pay $8 · บัตร · PayPal · Apple Pay)"], "talk": ["① แตะชิปตัวอย่างเพื่อลองแปลใน 1 วินาที", "② พิมพ์ข้อความที่นี่ — แปลอัตโนมัติ", "③ เลือก [ไทย] ที่ช่องด้านบนเพื่อสลับ 15 ภาษา", "④ แตะ [สร้าง Talk ของฉัน · ชำระเงิน] เพื่อติดตั้งในร้าน"]}, "id": {"next": "Lanjut", "skip": "Lewati", "done": "Selesai", "tour": "🧭 Tur", "idle": "Bingung? Tanya Byuri 👋", "crystal": ["① Ketuk bola warna, warna kartu berubah dalam 0,1 dtk", "② Ganti [✨ Layar penuh] ↔ [💎 Lihat kartu]", "③ Kirim langsung dengan [Email], [Kakao], [Simpan], atau [QR]", "④ Ketuk [＋ Buat kartu saya] untuk isi nama·kontak lalu simpan"], "logo": ["① Ketik nama merek — langsung menyatu di pratinjau", "② Ketuk chip warna, logo berubah dalam 0,1 dtk", "③ Pratinjau logo siap — unduh PNG langsung", "④ Ketuk [Ajukan · selesaikan logo] — selesai! (Global Pay $8 · Kartu · PayPal · Apple Pay)"], "talk": ["① Ketuk chip contoh untuk mencoba terjemahan 1 detik", "② Tulis pesan di sini — diterjemahkan otomatis", "③ Pilih [Bahasa Indonesia] di menu atas untuk berganti 15 bahasa", "④ Ketuk [Buat Talk saya · Bayar] untuk memasang di toko"]}, "vi": {"next": "Tiếp", "skip": "Bỏ qua", "done": "Xong", "tour": "🧭 Tham quan", "idle": "Vướng mắc? Hỏi Byuri nhé 👋", "crystal": ["① Chạm viên màu để đổi màu danh thiếp trong 0,1 giây", "② Đổi [✨ Toàn màn hình] ↔ [💎 Xem danh thiếp]", "③ Gửi ngay cho khách bằng [Email], [Kakao], [Lưu] hoặc [QR]", "④ Chạm [＋ Tạo danh thiếp] để điền tên·liên hệ rồi lưu"], "logo": ["① Nhập tên thương hiệu — hòa ngay vào bản xem trước", "② Chạm chip màu, logo đổi trong 0,1 giây", "③ Xem trước logo hoàn tất — tải PNG ngay", "④ Chạm [Đăng ký · hoàn tất logo] — hoàn tất! (Global Pay $8 · Thẻ · PayPal · Apple Pay)"], "talk": ["① Chạm chip ví dụ để thử dịch trong 1 giây", "② Nhập tin nhắn ở đây — tự động dịch", "③ Chọn [Tiếng Việt] ở ô trên cùng để đổi 15 ngôn ngữ", "④ Chạm [Tạo Talk của tôi · Thanh toán] để gắn vào cửa hàng"]}, "nl": {"next": "Volgende", "skip": "Overslaan", "done": "Klaar", "tour": "🧭 Rondleiding", "idle": "Vastgelopen? Vraag het Byuri 👋", "crystal": ["① Tik op een kleurbol: je kaart verandert in 0,1 s", "② Wissel [✨ Volledig scherm] ↔ [💎 Kaartweergave]", "③ Stuur meteen met [Mail], [Kakao], [Opslaan] of [QR]", "④ Tik op [＋ Mijn kaart maken], vul naam en contact in en bewaar"], "logo": ["① Typ je merknaam — meteen in de preview verwerkt", "② Tik op een kleurchip: je logo verandert in 0,1 s", "③ Je logo klaar — download direct de PNG", "④ Tik op [Aanvragen · logo afronden] — klaar! (Global Pay $8 · Kaart · PayPal · Apple Pay)"], "talk": ["① Tik op een voorbeeldchip voor 1-seconde vertaling", "② Typ hier je bericht — het vertaalt automatisch", "③ Kies [Nederlands] in het vak boven om tussen 15 talen te wisselen", "④ Tik op [Mijn Talk maken · Betalen] om het in je winkel te zetten"]}};

  var TOUR_SPEC = {
    /* 2027-01-01 — 풀스크린 Hero 개편 반영: 현재 /crystal/ 화면에 실제로 보이는 4곳 (색 구슬 → 한화면 토글 → 보내기/저장 → 내 명함 만들기) */
    crystal: ['#orbBar', '#stgFsToggle', '#fsActs', '#mkBarBtn'],
    logo: ['#brand', '#seStudio .sest-chips', '#seStudioCanvas', '#submitBtn'],
    /* 2027-01-02 — /talk/ 에는 🌐 #langBtn 이 없고 상단 머리글의 언어 선택칸 #langSel 이 그 자리다(없는 셀렉터면 [3/4]가 통째로 건너뛰어짐) */
    talk: ['#tryChips', '#inp', '#langSel', '#payBarBtn']
  };
  /* 2027-01-01 · 품질 실측 수리 — /crystal/ 명함 만들기 시트가 열려 있으면 [1/4] 타겟은 시트 안 이름칸(#fName) */
  function tourCrystalSheetOpen() {
    if (LOUNGE !== 'crystal') return false;
    var m = document.getElementById('makerMask');
    return !!(m && m.classList && m.classList.contains('open'));
  }
  function tourSpec() {
    var spec = (TOUR_SPEC[LOUNGE] || []).slice();
    if (LOUNGE === 'crystal' && tourCrystalSheetOpen() && spec.length) spec[0] = '#fName';
    return spec;
  }

  function TT() { var l = curLang(); return TOUR_TXT[l] || TOUR_TXT.ko; }
  var tour = { on: false, idx: 0, els: null, timer: 0, raf: 0, outAt: 0, scrollAt: 0 };
  function tourKey() { return 'se_tour_done_v1_' + LOUNGE; }
  function tourDone() { try { return localStorage.getItem(tourKey()) === '1'; } catch (e) { return false; } }
  function tourMarkDone() { try { localStorage.setItem(tourKey(), '1'); } catch (e) {} }

  function tourBuild() {
    if (tour.els) return tour.els;
    var root = document.createElement('div'); root.id = 'seTour'; root.setAttribute('aria-live', 'polite');
    root.innerHTML = '<div id="seTourRing" class="se-tour-ring"></div>' +
      '<div id="seTourBubble" class="se-tour-bubble" role="dialog" aria-modal="false">' +
      '<span id="seTourStep" class="se-tour-step"></span>' +
      '<span id="seTourTip" class="se-tour-tip"></span>' +
      '<span class="se-tour-acts"><button type="button" id="seTourSkip" class="se-tour-btn ghost"></button><button type="button" id="seTourNext" class="se-tour-btn"></button></span>' +
      '</div>';
    document.body.appendChild(root);
    tour.els = { root: root, ring: root.querySelector('#seTourRing'), bubble: root.querySelector('#seTourBubble'), step: root.querySelector('#seTourStep'), tip: root.querySelector('#seTourTip'), next: root.querySelector('#seTourNext'), skip: root.querySelector('#seTourSkip') };
    tour.els.next.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); tourGo(tour.idx + 1); });
    tour.els.skip.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); tourEnd(false); });
    return tour.els;
  }
  function tourFind(sel) {
    var list = []; try { list = document.querySelectorAll(sel); } catch (e) { return null; }
    for (var i = 0; i < list.length; i++) {
      var e = list[i], r = e.getBoundingClientRect(), cs;
      try { cs = getComputedStyle(e); } catch (e0) { continue; }
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
      if (r.width > 2 && r.height > 2) return e;
    }
    return null;
  }
  function tourRealIndex() {
    var spec = tourSpec();
    for (var i = tour.idx; i < spec.length; i++) { if (tourFind(spec[i])) return i; }
    return -1;
  }
  /* 2027-01-02 — 실폰의 '지금 보이는 영역' 기준. 주소창이 접히거나 키보드가 올라오면 visualViewport 가 실제 보이는 사각형이다 */
  function tourVp() {
    var w = window.innerWidth || 390, h = window.innerHeight || 800, x = 0, y = 0;
    try {
      var vv = window.visualViewport;
      if (vv && vv.width && vv.height) { w = vv.width; h = vv.height; x = vv.offsetLeft || 0; y = vv.offsetTop || 0; }
    } catch (e) {}
    return { w: w, h: h, x: x, y: y };
  }
  /* 2027-01-01 · 트랙1 — 투어 말풍선이 최상단 배너·고정 헤더·입력칸(#fPhone 등)·구슬을 가리지 않게 자동 회피 */
  function tourBox(e) {
    if (!e) return null;
    try {
      var cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return null;
      var r = e.getBoundingClientRect(), vp = tourVp();
      if (r.width < 4 || r.height < 4) return null;
      var l = r.left - vp.x, t = r.top - vp.y, rr = r.right - vp.x, bb = r.bottom - vp.y;
      if (bb <= 0 || t >= vp.h) return null;
      return { left: l, top: t, right: rr, bottom: bb, width: r.width, height: r.height };
    } catch (e0) { return null; }
  }
  function tourObstacles(target) {
    var out = [], list = [];
    try { list = document.querySelectorAll('input, textarea, select, #selPageBanner, #selBead, header, .mkbar'); } catch (e0) { list = []; }
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e === target || (target && target.contains(e))) continue;
      if (e.closest && e.closest('#seTour')) continue;
      var ty = e.getAttribute && e.getAttribute('type');
      if (e.tagName === 'INPUT' && (ty === 'hidden' || ty === 'file')) continue;
      var rr = tourBox(e);
      if (!rr) continue;
      out.push({ l: rr.left, t: rr.top, r: rr.right, b: rr.bottom });
    }
    return out;
  }
  function tourPlace() {
    if (!tour.on || !tour.els) return;
    /* 2027-01-01 — [2/4]~[4/4] 진행 중에 손님이 시트를 직접 열면 투어를 접고 카드 만들기로 넘긴다 */
    if (LOUNGE === 'crystal' && tour.idx >= 1 && tourCrystalSheetOpen()) { tourEnd(true); return; }
    var spec = tourSpec();
    var el = tourFind(spec[tour.idx]);
    if (!el) return;
    var vp = tourVp(), vw = vp.w, vh = vp.h;
    /* 2027-01-02 — 링·말풍선 판을 '지금 보이는 영역'에 맞춘다 (주소창 접힘·키보드로 판과 좌표가 어긋나던 문제) */
    var rootEl = tour.els.root;
    if (rootEl) { rootEl.style.left = vp.x + 'px'; rootEl.style.top = vp.y + 'px'; rootEl.style.width = vw + 'px'; rootEl.style.height = vh + 'px'; }
    var r = el.getBoundingClientRect();
    var rl = r.left - vp.x, rt = r.top - vp.y;
    /* 2027-01-02 — 주소창·키보드·브라우저 스크롤 복원으로 대상이 화면 밖으로 밀리면 0.7초 뒤 한 번 더 끌어온다 (연타 방지 1.2초) */
    if (rt + r.height <= 0 || rt >= vh) {
      var nowT = Date.now();
      if (!tour.outAt) tour.outAt = nowT;
      else if (nowT - tour.outAt > 700 && nowT - tour.scrollAt > 1200) { tour.scrollAt = nowT; tour.outAt = 0; try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (eS) { try { el.scrollIntoView(); } catch (eS2) {} } }
    } else tour.outAt = 0;
    var pad = 6;
    var x = Math.max(4, rl - pad), y = Math.max(4, rt - pad);
    var w = Math.min(vw - 8, r.width + pad * 2), h = Math.min(vh - 8, r.height + pad * 2);
    var ring = tour.els.ring;
    ring.style.left = x + 'px'; ring.style.top = y + 'px'; ring.style.width = w + 'px'; ring.style.height = h + 'px';
    var b = tour.els.bubble, bw = Math.min(320, vw - 24);
    b.style.width = bw + 'px';
    var bh = b.offsetHeight || 96;
    var left = Math.min(Math.max(8, rl + r.width / 2 - bw / 2), vw - bw - 8);
    /* 안전 여백 — 최상단 배너·고정 헤더(상단) / 구슬(safe-area, 하단) */
    var safeTop = 8, safeBottom = 12;
    var ban = tourBox(document.getElementById('selPageBanner'));
    if (ban && ban.bottom > safeTop && ban.top < vh * 0.5) safeTop = Math.max(safeTop, ban.bottom + 8);
    var hd = document.querySelector('body > header, header.top, header');
    var hr = tourBox(hd);
    if (hr && hr.top <= 2) safeTop = Math.max(safeTop, hr.bottom + 8);
    if (document.getElementById('selBead')) safeBottom = Math.max(safeBottom, 64);
    var maxTop = Math.max(safeTop, vh - safeBottom - bh);
    var obs = tourObstacles(el);
    var overlaps = function (tp) {
      var bl = left, br = left + bw, bt = tp, bb = tp + bh, tot = 0;
      for (var i = 0; i < obs.length; i++) {
        var o = obs[i];
        if (bl < o.r && br > o.l && bt < o.b && bb > o.t) tot += (Math.min(br, o.r) - Math.max(bl, o.l)) * (Math.min(bb, o.b) - Math.max(bt, o.t));
      }
      return tot;
    };
    var below = y + h + 10, above = y - bh - 10;
    var clampTop = function (v) { return Math.min(maxTop, Math.max(safeTop, v)); };
    /* 2027-01-01 — 반짝 링(강조 대상)도 가리지 않는다: 입력칸·헤더 다음 우선순위 */
    var ringHit = function (tp) {
      var bl = left, br = left + bw, bt = tp, bb = tp + bh;
      if (bl < x + w && br > x && bt < y + h && bb > y) return (Math.min(br, x + w) - Math.max(bl, x)) * (Math.min(bb, y + h) - Math.max(bt, y));
      return 0;
    };
    var pref = clampTop(below <= maxTop ? below : above);
    var cands = [clampTop(below), clampTop(above), safeTop, maxTop];
    for (var ci = 0; ci < obs.length; ci++) { cands.push(clampTop(obs[ci].b + 6)); cands.push(clampTop(obs[ci].t - bh - 6)); }
    var best = pref, bestScore = 1e9, bestRing = 1e9, bestDist = 1e9;
    for (var k = 0; k < cands.length; k++) {
      var tp = clampTop(cands[k]);
      var sc = overlaps(tp), rh = ringHit(tp), dist = Math.abs(tp - pref);
      if (sc < bestScore - 0.5 || (Math.abs(sc - bestScore) <= 0.5 && (rh < bestRing - 200 || (Math.abs(rh - bestRing) <= 200 && dist < bestDist)))) { bestScore = sc; bestRing = rh; bestDist = dist; best = tp; }
    }
    b.style.left = left + 'px'; b.style.top = Math.round(best) + 'px';
  }
  function tourPaint() {
    if (!tour.els) return;
    var spec = tourSpec();
    var d = TT();
    tour.els.step.textContent = '[' + (tour.idx + 1) + '/' + spec.length + ']';
    tour.els.tip.textContent = (d[LOUNGE] || [])[tour.idx] || '';
    tour.els.next.textContent = (tour.idx >= spec.length - 1) ? d.done : d.next;
    tour.els.skip.textContent = d.skip;
    tour.els.skip.hidden = (tour.idx >= spec.length - 1);
  }
  function tourGo(i) {
    var spec = tourSpec();
    if (!tour.on) return;
    if (i >= spec.length) { tourEnd(true); return; }
    /* 2027-01-01 — 시트 연 채 [1/4] 이름칸(#fName)을 본 뒤 [2/4]로 넘어가면 시트를 닫고 본문(색 구슬)부터 이어 안내 */
    if (LOUNGE === 'crystal' && i >= 1 && tourCrystalSheetOpen()) {
      var mc = document.getElementById('makerClose');
      if (mc) { try { mc.click(); } catch (e) {} }
      spec = tourSpec();
    }
    tour.idx = i;
    var real = tourRealIndex();
    if (real < 0) { tourEnd(i > 0); return; } /* 실제 대상이 나타난 뒤에만 완료 처리 — 첫 단계에 대상이 없으면 done 저장 안 함 */
    tour.idx = real;
    tourPaint();
    var el = tourFind(spec[tour.idx]);
    tour.outAt = 0;
    if (el) { tour.scrollAt = Date.now(); try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e0) { try { el.scrollIntoView(); } catch (e1) {} } }
    tourPlace();
    setTimeout(function () { if (tour.on) tourPlace(); }, 260);
    setTimeout(function () { if (tour.on) tourPlace(); }, 560);
  }
  /* 2027-01-02 — 매 프레임 링을 다시 맞춘다: 부드러운 스크롤·주소창 접힘·키보드·스크롤 복원이 겹쳐도 링이 한 프레임도 엉뚱한 곳에 남지 않게 */
  function tourLoop() {
    tour.raf = 0;
    if (!tour.on) return;
    try { tourPlace(); } catch (e) {}
    if (tour.on) { try { tour.raf = requestAnimationFrame(tourLoop); } catch (e0) { tour.raf = 0; } }
  }
  function tourStart() {
    if (!TOUR_SPEC[LOUNGE]) return false;
    hideSay(); hideIdle();
    if (isPanelOpen()) closePanel();
    tourBuild();
    tour.on = true; tour.idx = 0;
    tour.els.root.classList.add('on'); tour.els.root.style.display = 'block';
    if (tour.timer) clearInterval(tour.timer);
    tour.timer = setInterval(function () { try { tourPlace(); } catch (e) {} }, 180);
    tourGo(0);
    if (tour.on && !tour.raf) { try { tour.raf = requestAnimationFrame(tourLoop); } catch (e) {} }
    return true;
  }
  function tourEnd(seen) {
    tour.on = false;
    if (tour.timer) { clearInterval(tour.timer); tour.timer = 0; }
    if (tour.raf) { try { cancelAnimationFrame(tour.raf); } catch (eR) {} tour.raf = 0; }
    tour.outAt = 0;
    if (tour.els) { tour.els.root.classList.remove('on'); tour.els.root.style.display = 'none'; }
    if (seen) tourMarkDone();
    lastAct = Date.now();
  }
  window.addEventListener('resize', function () { if (tour.on) tourPlace(); });
  window.addEventListener('scroll', function () { if (tour.on) tourPlace(); }, { passive: true });
  try {
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', function () { if (tour.on) tourPlace(); });
      window.visualViewport.addEventListener('scroll', function () { if (tour.on) tourPlace(); });
    }
  } catch (eVV) {}
  document.addEventListener('keydown', function (ev) { if (tour.on && (ev.key === 'Escape' || ev.key === 'Esc')) tourEnd(false); });

  /* ── 15초 멈칫 → 구슬 옆 작은 1줄 도우미 말풍선 (입력창·채팅 절대 안 가림) ── */
  var lastAct = Date.now(), idleShownAt = 0;
  function hideIdle() { var el = document.getElementById('selIdle'); if (el) el.classList.remove('on'); }
  try {
    ['pointerdown', 'keydown', 'touchstart', 'scroll', 'input'].forEach(function (evn) {
      document.addEventListener(evn, function () { lastAct = Date.now(); if (evn !== 'scroll' && evn !== 'input') hideIdle(); }, true);
    });
  } catch (e) {}
  function idleEl() {
    var el = document.getElementById('selIdle');
    if (!el) {
      el = document.createElement('button'); el.id = 'selIdle'; el.type = 'button';
      document.body.appendChild(el);
      el.addEventListener('click', function (ev) {
        ev.preventDefault(); ev.stopPropagation(); hideIdle();
        if (!tourDone() && TOUR_SPEC[LOUNGE]) tourStart(); else openPanel();
      });
    }
    return el;
  }
  function idleTick() {
    if (tour.on || isPanelOpen() || anyDialogOpen()) return;
    if (LOUNGE === 'home' || LOUNGE === 'other') return;
    var el = document.getElementById('selIdle');
    if (el && el.classList.contains('on')) return;
    if (Date.now() - lastAct < 15000) return;
    if (idleShownAt && Date.now() - idleShownAt < 45000) return;
    var e = idleEl(); e.textContent = TT().idle; e.classList.add('on'); idleShownAt = Date.now();
  }
  /* 2027-01-01 · 뮤즈 04:45 P0-1 — 15초 멈칫 도우미(#selIdle) 자동 표시 중단 (손님이 직접 누를 때만) */

  /* 2027-01-01 · 뮤즈 04:45 P0-1 — 자동 투어 팝업 중단: 스크롤·지연(setTimeout)으로 공유 링크·비교표·받는 파일을 덮던 문제 해소.
     · 손님이 별이 구슬 → 패널의 「🧭 투어 보기」(#selTourBtn) 또는 window.SELounge.tour() 를 직접 눌렀을 때만 tourStart() 실행 */
  function tourInit() { /* 자동 팝업 금지 — 수동 경로만 유지 */ }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();


  /* ══════════════════════════════════════════════════════════════════════
     2027-01-01 · 별이 카톡형 대화창 (crystal · logo · talk)
     · 열자마자: 짧은 인사 말풍선 1~2줄 + 1클릭 시작 칩 2개 (FAQ 큰 박스 벽 0)
     · 「✨ 같이 만들기 시작」· 채팅 「만들기 도와줘」 → 기존 단계별 스포트라이트 투어 연결 (자동 팝업 0)
     · 「궁금한 거 물어보기」 → 입력창 포커스 · placeholder 짧게(15개국어)
     · 안내 카드 아이콘(💎) → 공식 별이 캐릭터 34×34px
     ══════════════════════════════════════════════════════════════════════ */
  var KAKAO_ROOMS = { crystal: 1, logo: 1, talk: 1 };
  var IS_KAKAO = !!KAKAO_ROOMS[LOUNGE];
  /* 2027-01-01 · 💬 톡 라운지 첫 인사 — 24시간 15개국어 상담실 3단계 스토리 (따뜻한 카톡 말풍선 · 15개국어) */
  var TALK_HELLO = {
    ko: '반가워요! 여긴 15개국어로 24시간 일하는 상담실이에요 😊\n① 처음엔 저랑 편하게 사용법 익히시고,\n② 직접 답하고 싶을 땐 ‘사장님 직접 응답 중’ 켜서 한국어로 톡!\n③ 바쁘거나 주무실 땐 ‘AI 영업 상담 중’에 맡겨 두시면 돼요.\n궁금한 거 말로 하시거나 글로 편하게 물어보세요!',
    en: 'Hi! This is a support desk that works 24/7 in 15 languages 😊\n① First, learn the ropes with me at your own pace.\n② Want to reply yourself? Turn on ‘Owner replying directly’ and chat in your language!\n③ Busy or asleep? Leave it to ‘AI sales chat active’.\nAsk me anything — by voice or by text!',
    ja: 'こんにちは！ここは15言語で24時間働く相談室です 😊\n① まずは私と使い方を気軽に覚えましょう。\n② ご自身で返事をしたいときは「オーナーが直接応答中」をオンにして日本語でチャット！\n③ 忙しいときや寝ている間は「AI営業相談中」におまかせください。\n気になることは声でも文字でも気軽に聞いてくださいね！',
    zh: '你好！这里是 15 种语言、24 小时在线的咨询室 😊\n① 先和我一起轻松学会用法，\n② 想亲自回复时，打开「老板直接回复中」用中文聊！\n③ 忙碌或睡觉时，交给「AI 销售咨询中」就好。\n有疑问可以语音或打字，随时问我！',
    es: '¡Hola! Aquí es una sala de atención que trabaja 24 h en 15 idiomas 😊\n① Primero aprende a usarla conmigo, sin prisa.\n② ¿Quieres responder tú? Activa «El dueño responde directamente» y chatea en español.\n③ ¿Ocupado o durmiendo? Deja que «Asesoría de ventas con IA activa» se encargue.\n¡Pregúntame por voz o por escrito!',
    fr: 'Bonjour ! Ici, c’est un service d’assistance ouvert 24 h/24 en 15 langues 😊\n① D’abord, apprenez le fonctionnement avec moi, tranquillement.\n② Envie de répondre vous-même ? Activez « Le propriétaire répond directement » et discutez en français !\n③ Occupé ou endormi ? Laissez « Conseil commercial IA en cours » s’en charger.\nPosez votre question à la voix ou par écrit !',
    hi: 'नमस्ते! यह 15 भाषाओं में 24 घंटे काम करने वाला सहायता कक्ष है 😊\n① पहले मेरे साथ आराम से इस्तेमाल सीखें,\n② खुद जवाब देना हो तो ‘मालिक सीधे जवाब दे रहे हैं’ चालू करके अपनी भाषा में बात करें!\n③ व्यस्त हों या सो रहे हों तो ‘AI सेल्स सलाह जारी’ पर छोड़ दें।\nकुछ भी पूछें — बोलकर या लिखकर!',
    de: 'Hallo! Hier ist eine Beratung, die rund um die Uhr in 15 Sprachen arbeitet 😊\n① Lernen Sie die Bedienung zuerst ganz entspannt mit mir.\n② Selbst antworten? Schalten Sie „Inhaber antwortet direkt“ ein und chatten Sie auf Deutsch!\n③ Beschäftigt oder am Schlafen? Überlassen Sie es „KI-Verkaufsberatung aktiv“.\nFragen Sie einfach per Sprache oder Schrift!',
    ar: 'مرحبًا! هذه غرفة دعم تعمل على مدار الساعة بـ15 لغة 😊\n① أولًا تعلّم الاستخدام معي بهدوء،\n② إن أردت الرد بنفسك فشغّل «صاحب المتجر يرد مباشرة» ودردش بلغتك!\n③ إن كنت مشغولًا أو نائمًا فاترك الأمر لـ«استشارة المبيعات بالذكاء الاصطناعي جارية».\nاسألني بالصوت أو بالكتابة!',
    pt: 'Olá! Aqui é uma central de atendimento que funciona 24 h em 15 idiomas 😊\n① Primeiro, aprenda a usar comigo com calma.\n② Quer responder você mesmo? Ative «O dono está respondendo diretamente» e converse em português!\n③ Ocupado ou dormindo? Deixe com «Consultoria de vendas com IA ativa».\nPergunte por voz ou por escrito!',
    it: 'Ciao! Qui è un centro assistenza attivo 24 ore su 24 in 15 lingue 😊\n① Prima impari l’uso con me, con calma.\n② Vuoi rispondere tu? Attiva «Il titolare risponde direttamente» e chatta in italiano!\n③ Impegnato o a dormire? Lascia fare a «Consulenza vendite IA attiva».\nChiedi a voce o scrivendo!',
    th: 'สวัสดี! ที่นี่คือห้องให้คำปรึกษาที่ทำงาน 24 ชั่วโมงใน 15 ภาษา 😊\n① เริ่มจากเรียนรู้วิธีใช้กับฉันแบบสบาย ๆ ก่อน\n② อยากตอบเอง เปิด «เจ้าของร้านตอบกลับเอง» แล้วคุยเป็นภาษาไทยได้เลย!\n③ ยุ่งหรือกำลังหลับ ปล่อยให้ «กำลังให้คำปรึกษาการขายโดย AI» ดูแลแทน\nถามได้ทั้งเสียงหรือพิมพ์เลย!',
    id: 'Halo! Ini ruang konsultasi yang bekerja 24 jam dalam 15 bahasa 😊\n① Pertama, pelajari cara pakainya bersamaku dengan santai.\n② Mau balas sendiri? Nyalakan «Pemilik membalas langsung» lalu ngobrol dalam bahasa Indonesia!\n③ Sibuk atau tidur? Serahkan ke «Konsultasi penjualan AI aktif».\nTanya apa saja — dengan suara atau tulis!',
    vi: 'Xin chào! Đây là phòng tư vấn hoạt động 24/7 bằng 15 ngôn ngữ 😊\n① Trước tiên, cùng tôi làm quen cách dùng thật nhẹ nhàng.\n② Muốn tự trả lời? Bật «Chủ cửa hàng đang trả lời trực tiếp» và nhắn tiếng Việt nhé!\n③ Bận hay đang ngủ? Cứ để «Đang tư vấn bán hàng bằng AI» lo.\nHỏi tôi bằng giọng nói hoặc viết đều được!',
    nl: 'Hoi! Dit is een supportbalie die 24/7 in 15 talen werkt 😊\n① Leer eerst rustig met mij hoe het werkt.\n② Zelf antwoorden? Zet ‘Eigenaar antwoordt direct’ aan en chat in het Nederlands!\n③ Druk of aan het slapen? Laat het over aan ‘AI-verkoopadvies actief’.\nVraag maar iets — met je stem of getypt!'
  };
  var K_CHAT = {
    ko: { greet: "반가워요, 별이예요! ✨ {task}, 제가 한 단계씩 같이 도와드릴게요!", task: {"crystal": "명함 만들기", "logo": "로고 만들기", "talk": "톡 사용법"}, go: '✨ 같이 만들기 시작', ask: '궁금한 거 물어보기', ph: '별이에게 편하게 물어보세요',
      cmd: ['같이\\s?만들', '함께\\s?만들', '만들.{0,5}도와', '만들.{0,5}같이', '만들.{0,5}시작', '만드는\\s?방법', '만드는\\s?법', '어떻게\\s?만들', '만들.{0,4}어떻게', '단계별', '순서\\s?알려', '투어', '안내해\\s?줘', '가이드\\s?해', '시작할래', '같이\\s?해\\s?줘', '같이\\s?해\\s?주세요', '도와\\s?줘', '도와\\s?주세요'] },
    en: { greet: "Hi, I'm Byuri! ✨ {task} — I'll help you step by step!", task: {"crystal": "Let’s make your card", "logo": "Let’s make your logo", "talk": "Let’s learn how to use Talk"}, go: '✨ Let’s make it together', ask: 'Ask me anything', ph: 'Ask Byuri anything',
      cmd: ['make.{0,14}(together|with me|for me)', 'help me (make|create|start)', 'how (do i|to|can i) (make|create|start)', 'step by step', 'guide me', 'walk me through', 'start (making|creating)', 'let.?s (make|go|start)', 'show me how', 'make it'] },
    ja: { greet: "こんにちは、ビョリです！✨ {task}、一歩ずつ一緒にお手伝いしますね！", task: {"crystal": "名刺づくり", "logo": "ロゴづくり", "talk": "トークの使い方"}, go: '✨ 一緒に作ってみる', ask: '聞きたいことを聞く', ph: 'ビョリに気軽に聞いてください',
      cmd: ['一緒に作', '一緒にや', '作り方', 'どうやって作', '作りましょう', '作りたい', '始め方', 'ステップ', '案内して', 'ツアー', '手伝って', '教えて'] },
    zh: { greet: "你好，我是Byuri！✨ {task}，我会一步一步帮您完成！", task: {"crystal": "制作名片", "logo": "制作标志", "talk": "Evolve Talk 用法"}, go: '✨ 一起开始制作', ask: '随便问问', ph: '有疑问随时问 Byuri',
      cmd: ['一起做', '一起制作', '怎么做', '怎么制作', '如何制作', '制作方法', '步骤', '带我', '教我', '开始制作', '导览', '帮我'] },
    es: { greet: "¡Hola, soy Byuri! ✨ {task}: ¡te ayudo paso a paso!", task: {"crystal": "Hacemos tu tarjeta", "logo": "Hacemos tu logo", "talk": "Aprende a usar Evolve Talk"}, go: '✨ Empezar juntos', ask: 'Preguntar lo que quieras', ph: 'Pregunta a Byuri sin problema',
      cmd: ['cómo (hacer|crear)', 'como (hacer|crear)', 'juntos', 'paso a paso', 'guíame', 'ayúdame a', 'empezar a (hacer|crear)', 'tour', 'hagámoslo', 'hacerlo'] },
    fr: { greet: "Bonjour, je suis Byuri ! ✨ {task}, je vous accompagne pas à pas !", task: {"crystal": "Création de votre carte", "logo": "Création de votre logo", "talk": "Utiliser Evolve Talk"}, go: '✨ Commencer ensemble', ask: 'Poser une question', ph: 'Demandez à Byuri librement',
      cmd: ['comment (faire|créer)', 'ensemble', 'étape par étape', 'guide.?moi', 'aide.?moi à', 'commencer', 'faisons', 'visite', 'montre.?moi'] },
    hi: { greet: "नमस्ते, मैं ब्युरी हूँ! ✨ {task} — मैं आपकी एक-एक कदम मदद करूँगी!", task: {"crystal": "अपना कार्ड बनाना", "logo": "अपना लोगो बनाना", "talk": "टॉक का इस्तेमाल"}, go: '✨ साथ में शुरू करें', ask: 'कुछ भी पूछें', ph: 'ब्युरी से खुलकर पूछें',
      cmd: ['कैसे बन', 'कैसे कर', 'साथ (मिलकर|में)', 'एक.?एक कदम', 'कदम', 'मदद कर', 'गाइड', 'टूर', 'शुरू कर', 'सिखाओ', 'बताओ'] },
    de: { greet: "Hallo, ich bin Byuri! ✨ {task} – ich helfe dir Schritt für Schritt!", task: {"crystal": "Deine Karte gestalten", "logo": "Dein Logo gestalten", "talk": "Evolve Talk nutzen"}, go: '✨ Gemeinsam starten', ask: 'Einfach fragen', ph: 'Frag Byuri einfach drauflos',
      cmd: ['wie (mache|erstelle) ich', 'wie man', 'zusammen (machen|erstellen)', 'schritt für schritt', 'hilf mir', 'führe mich', 'loslegen', 'tour', 'zeig mir', 'wie geht'] },
    ar: { greet: "مرحبًا، أنا بيوري! ✨ {task}، سأساعدك خطوة بخطوة!", task: {"crystal": "إنشاء بطاقتك", "logo": "إنشاء شعارك", "talk": "استخدام Evolve Talk"}, go: '✨ لنبدأ معًا', ask: 'اسأل ما تشاء', ph: 'اسأل بيوري براحتك',
      cmd: ['كيف (أصنع|أنشئ|أبدأ)', 'معًا', 'خطوة بخطوة', 'ساعدني', 'أرشدني', 'جولة', 'لنبدأ', 'علّمني'] },
    pt: { greet: "Olá, sou a Byuri! ✨ {task}, eu te ajudo passo a passo!", task: {"crystal": "Fazer seu cartão", "logo": "Fazer seu logo", "talk": "Usar o Evolve Talk"}, go: '✨ Começar juntos', ask: 'Perguntar qualquer coisa', ph: 'Pergunte à Byuri à vontade',
      cmd: ['como (fazer|criar)', 'como (faço|crio)', 'juntos', 'passo a passo', 'me ajude', 'guie.?me', 'começar', 'tour', 'mostre.?me', 'vamos'] },
    it: { greet: "Ciao, sono Byuri! ✨ {task}: ti aiuto passo passo!", task: {"crystal": "Creiamo il tuo biglietto", "logo": "Creiamo il tuo logo", "talk": "Usare Evolve Talk"}, go: '✨ Iniziamo insieme', ask: 'Chiedi quello che vuoi', ph: 'Chiedi a Byuri liberamente',
      cmd: ['come (fare|creare)', 'come (faccio|creo)', 'insieme', 'passo (per passo|dopo passo)', 'aiutami', 'guidami', 'iniziamo', 'tour', 'mostrami'] },
    th: { greet: "สวัสดี ฉันคือบยูรี! ✨ {task} — ฉันจะช่วยคุณทีละขั้นตอนนะ!", task: {"crystal": "สร้างนามบัตร", "logo": "สร้างโลโก้", "talk": "วิธีใช้ทอล์ก"}, go: '✨ เริ่มทำด้วยกัน', ask: 'ถามอะไรก็ได้', ph: 'ถามบยูรีได้ตามสบาย',
      cmd: ['ทำอย่างไร', 'วิธีทำ', 'ทำยังไง', 'ด้วยกัน', 'ทีละขั้น', 'ช่วย', 'แนะนำ', 'ทัวร์', 'เริ่มทำ', 'สอน'] },
    id: { greet: "Halo, saya Byuri! ✨ {task} — saya bantu satu langkah demi satu!", task: {"crystal": "Membuat kartu", "logo": "Membuat logo", "talk": "Cara pakai Talk"}, go: '✨ Mulai bersama', ask: 'Tanya apa saja', ph: 'Tanya Byuri dengan santai',
      cmd: ['cara (membuat|bikin)', 'bagaimana (membuat|mulai)', 'bersama', 'langkah demi langkah', 'bantu saya', 'pandu', 'tur', 'mulai', 'ajari', 'tunjukkan'] },
    vi: { greet: "Xin chào, tôi là Byuri! ✨ {task} — tôi sẽ giúp bạn từng bước một!", task: {"crystal": "Làm danh thiếp", "logo": "Làm logo", "talk": "Cách dùng Talk"}, go: '✨ Cùng bắt đầu', ask: 'Hỏi bất cứ điều gì', ph: 'Cứ hỏi Byuri thoải mái nhé',
      cmd: ['cách (làm|tạo)', 'làm (thế nào|sao)', 'cùng nhau', 'từng bước', 'giúp (tôi|mình)', 'hướng dẫn', 'bắt đầu', 'tham quan', 'chỉ (tôi|mình)'] },
    nl: { greet: "Hoi, ik ben Byuri! ✨ {task} – ik help je stap voor stap!", task: {"crystal": "Je kaart maken", "logo": "Je logo maken", "talk": "Evolve Talk gebruiken"}, go: '✨ Samen beginnen', ask: 'Vraag maar iets', ph: 'Vraag Byuri gerust iets',
      cmd: ['hoe (maak|maak ik|begin)', 'samen', 'stap voor stap', 'help me', 'begeleid', 'starten', 'rondleiding', 'laat me zien', 'wijs me'] }
  };

  /* 2027-01-02 · 방별 실행 버튼 2개 + 추천 질문 칩 3개 (15개국어 · 첫 화면 휑함 해소)
     · a = [실행 버튼 1(주 버튼), 실행 버튼 2] · q = 추천 질문 칩 3개(누르면 그대로 별이에게 전송) */
  var K_ACT = {"ko": {"a": {"logo": ["🎨 색깔 바꿔 보기", "✨ 5초 영상 보기"], "crystal": ["💎 명함 예시 보기", "✨ 내 명함 만들기"], "talk": ["💬 3단계 사용법", "🌐 15개국어 보기"]}, "q": {"logo": ["가격이 얼마예요?", "환불 되나요?", "5초 영상은 뭐예요?"], "crystal": ["가격이 얼마예요?", "환불 되나요?", "어떻게 만들어요?"], "talk": ["가격이 얼마예요?", "환불 되나요?", "무료로 쓸 수 있어요?"]}}, "en": {"a": {"logo": ["🎨 Try changing colors", "✨ Watch the 5-second video"], "crystal": ["💎 See example cards", "✨ Make my card"], "talk": ["💬 How to use in 3 steps", "🌐 See the 15 languages"]}, "q": {"logo": ["How much does it cost?", "Can I get a refund?", "What is the 5-second video?"], "crystal": ["How much does it cost?", "Can I get a refund?", "How do I make my card?"], "talk": ["How much does it cost?", "Can I get a refund?", "Can I try it free?"]}}, "ja": {"a": {"logo": ["🎨 色を変えてみる", "✨ 5秒の動画を見る"], "crystal": ["💎 名刺の例を見る", "✨ 自分の名刺を作る"], "talk": ["💬 3ステップの使い方", "🌐 15言語を見る"]}, "q": {"logo": ["料金はいくらですか？", "返金できますか？", "5秒の動画って何ですか？"], "crystal": ["料金はいくらですか？", "返金できますか？", "どうやって作りますか？"], "talk": ["料金はいくらですか？", "返金できますか？", "無料で使えますか？"]}}, "zh": {"a": {"logo": ["🎨 换个颜色试试", "✨ 看5秒视频"], "crystal": ["💎 查看名片示例", "✨ 制作我的名片"], "talk": ["💬 3步使用法", "🌐 查看15种语言"]}, "q": {"logo": ["价格是多少？", "可以退款吗？", "5秒视频是什么？"], "crystal": ["价格是多少？", "可以退款吗？", "怎么制作？"], "talk": ["价格是多少？", "可以退款吗？", "可以免费用吗？"]}}, "es": {"a": {"logo": ["🎨 Cambiar colores", "✨ Ver el video de 5 s"], "crystal": ["💎 Ver ejemplos de tarjetas", "✨ Crear mi tarjeta"], "talk": ["💬 Cómo usarlo en 3 pasos", "🌐 Ver los 15 idiomas"]}, "q": {"logo": ["¿Cuánto cuesta?", "¿Hay reembolso?", "¿Qué es el video de 5 segundos?"], "crystal": ["¿Cuánto cuesta?", "¿Hay reembolso?", "¿Cómo se hace?"], "talk": ["¿Cuánto cuesta?", "¿Hay reembolso?", "¿Se puede usar gratis?"]}}, "fr": {"a": {"logo": ["🎨 Changer les couleurs", "✨ Voir la vidéo de 5 s"], "crystal": ["💎 Voir des exemples de cartes", "✨ Créer ma carte"], "talk": ["💬 Mode d’emploi en 3 étapes", "🌐 Voir les 15 langues"]}, "q": {"logo": ["Combien ça coûte ?", "Remboursement possible ?", "C’est quoi la vidéo de 5 secondes ?"], "crystal": ["Combien ça coûte ?", "Remboursement possible ?", "Comment on fait ?"], "talk": ["Combien ça coûte ?", "Remboursement possible ?", "Peut-on l’essayer gratuitement ?"]}}, "hi": {"a": {"logo": ["🎨 रंग बदलकर देखें", "✨ 5 सेकंड का वीडियो देखें"], "crystal": ["💎 कार्ड के उदाहरण देखें", "✨ मेरा कार्ड बनाएँ"], "talk": ["💬 3 कदमों में उपयोग", "🌐 15 भाषाएँ देखें"]}, "q": {"logo": ["कीमत कितनी है?", "क्या रिफ़ंड मिलता है?", "5 सेकंड का वीडियो क्या है?"], "crystal": ["कीमत कितनी है?", "क्या रिफ़ंड मिलता है?", "कैसे बनाएँ?"], "talk": ["कीमत कितनी है?", "क्या रिफ़ंड मिलता है?", "क्या मुफ़्त में इस्तेमाल कर सकते हैं?"]}}, "de": {"a": {"logo": ["🎨 Farben ausprobieren", "✨ Das 5-Sekunden-Video ansehen"], "crystal": ["💎 Beispielkarten ansehen", "✨ Meine Karte erstellen"], "talk": ["💬 So nutzt du es in 3 Schritten", "🌐 Die 15 Sprachen ansehen"]}, "q": {"logo": ["Was kostet das?", "Gibt es eine Erstattung?", "Was ist das 5-Sekunden-Video?"], "crystal": ["Was kostet das?", "Gibt es eine Erstattung?", "Wie erstelle ich sie?"], "talk": ["Was kostet das?", "Gibt es eine Erstattung?", "Kann ich es kostenlos testen?"]}}, "ar": {"a": {"logo": ["🎨 جرّب تغيير الألوان", "✨ شاهد فيديو 5 ثوانٍ"], "crystal": ["💎 شاهد أمثلة البطاقات", "✨ أنشئ بطاقتي"], "talk": ["💬 طريقة الاستخدام في 3 خطوات", "🌐 شاهد اللغات الـ15"]}, "q": {"logo": ["كم السعر؟", "هل يوجد استرداد؟", "ما هو فيديو 5 ثوانٍ؟"], "crystal": ["كم السعر؟", "هل يوجد استرداد؟", "كيف أنشئها؟"], "talk": ["كم السعر؟", "هل يوجد استرداد؟", "هل يمكن تجربته مجانًا؟"]}}, "pt": {"a": {"logo": ["🎨 Mudar as cores", "✨ Ver o vídeo de 5 s"], "crystal": ["💎 Ver exemplos de cartões", "✨ Criar meu cartão"], "talk": ["💬 Como usar em 3 passos", "🌐 Ver os 15 idiomas"]}, "q": {"logo": ["Quanto custa?", "Tem reembolso?", "O que é o vídeo de 5 segundos?"], "crystal": ["Quanto custa?", "Tem reembolso?", "Como faço?"], "talk": ["Quanto custa?", "Tem reembolso?", "Dá para usar de graça?"]}}, "it": {"a": {"logo": ["🎨 Cambia i colori", "✨ Guarda il video di 5 secondi"], "crystal": ["💎 Vedi esempi di biglietti", "✨ Crea il mio biglietto"], "talk": ["💬 Come si usa in 3 passi", "🌐 Vedi le 15 lingue"]}, "q": {"logo": ["Quanto costa?", "Si può avere un rimborso?", "Cos’è il video di 5 secondi?"], "crystal": ["Quanto costa?", "Si può avere un rimborso?", "Come si fa?"], "talk": ["Quanto costa?", "Si può avere un rimborso?", "Si può usare gratis?"]}}, "th": {"a": {"logo": ["🎨 ลองเปลี่ยนสี", "✨ ดูวิดีโอ 5 วินาที"], "crystal": ["💎 ดูตัวอย่างนามบัตร", "✨ สร้างนามบัตรของฉัน"], "talk": ["💬 วิธีใช้ 3 ขั้นตอน", "🌐 ดู 15 ภาษา"]}, "q": {"logo": ["ราคาเท่าไหร่?", "ขอคืนเงินได้ไหม?", "วิดีโอ 5 วินาทีคืออะไร?"], "crystal": ["ราคาเท่าไหร่?", "ขอคืนเงินได้ไหม?", "ทำอย่างไร?"], "talk": ["ราคาเท่าไหร่?", "ขอคืนเงินได้ไหม?", "ใช้ฟรีได้ไหม?"]}}, "id": {"a": {"logo": ["🎨 Coba ganti warna", "✨ Lihat video 5 detik"], "crystal": ["💎 Lihat contoh kartu", "✨ Buat kartu saya"], "talk": ["💬 Cara pakai 3 langkah", "🌐 Lihat 15 bahasa"]}, "q": {"logo": ["Berapa harganya?", "Bisa refund?", "Apa itu video 5 detik?"], "crystal": ["Berapa harganya?", "Bisa refund?", "Bagaimana membuatnya?"], "talk": ["Berapa harganya?", "Bisa refund?", "Bisa dipakai gratis?"]}}, "vi": {"a": {"logo": ["🎨 Thử đổi màu", "✨ Xem video 5 giây"], "crystal": ["💎 Xem mẫu danh thiếp", "✨ Tạo danh thiếp của tôi"], "talk": ["💬 Cách dùng trong 3 bước", "🌐 Xem 15 ngôn ngữ"]}, "q": {"logo": ["Giá bao nhiêu?", "Có được hoàn tiền không?", "Video 5 giây là gì?"], "crystal": ["Giá bao nhiêu?", "Có được hoàn tiền không?", "Làm thế nào?"], "talk": ["Giá bao nhiêu?", "Có được hoàn tiền không?", "Có dùng miễn phí không?"]}}, "nl": {"a": {"logo": ["🎨 Kleuren proberen", "✨ De video van 5 seconden bekijken"], "crystal": ["💎 Voorbeeldkaarten bekijken", "✨ Mijn kaart maken"], "talk": ["💬 Zo gebruik je het in 3 stappen", "🌐 Bekijk de 15 talen"]}, "q": {"logo": ["Hoeveel kost het?", "Kan ik geld terugkrijgen?", "Wat is de video van 5 seconden?"], "crystal": ["Hoeveel kost het?", "Kan ik geld terugkrijgen?", "Hoe maak ik het?"], "talk": ["Hoeveel kost het?", "Kan ik geld terugkrijgen?", "Kan ik het gratis proberen?"]}}};

  /* 2027-01-01 · 별이 호출 카드 3개 방 공식 문구 (15개국어 · 최종 확정)
     💎 /crystal/ 별이와 함께 명함 만들기 · ✨ /logo/ 별이와 함께 로고 만들기 · 💬 /talk/ 별이와 함께 톡 사용법
     부제 3개 방 공통 — 말로 · 글로 하나씩 같이 해요 */
  var BYURI_CTA = {
    ko: { t: { crystal: '별이와 함께 명함 만들기', logo: '별이와 함께 로고 만들기', talk: '별이와 함께 톡 사용법' }, s: '말로 · 글로 하나씩 같이 해요' },
    en: { t: { crystal: 'Make a card with Byuri', logo: 'Make a logo with Byuri', talk: 'How to use Evolve Talk with Byuri' }, s: 'One step at a time — by voice or by text' },
    ja: { t: { crystal: 'ビョリと一緒に名刺づくり', logo: 'ビョリと一緒にロゴづくり', talk: 'ビョリと一緒にトークの使い方' }, s: '声でも文字でも、ひとつずつ一緒に' },
    zh: { t: { crystal: '和 Byuri 一起制作名片', logo: '和 Byuri 一起制作标志', talk: '和 Byuri 一起学 Evolve Talk 用法' }, s: '语音 · 打字，一个个一起完成' },
    es: { t: { crystal: 'Crea tu tarjeta con Byuri', logo: 'Crea tu logo con Byuri', talk: 'Cómo usar Evolve Talk con Byuri' }, s: 'Uno a uno, por voz o por escrito' },
    fr: { t: { crystal: 'Créons votre carte avec Byuri', logo: 'Créons votre logo avec Byuri', talk: 'Mode d’emploi d’Evolve Talk avec Byuri' }, s: 'Un pas à la fois, à la voix ou par écrit' },
    hi: { t: { crystal: 'ब्युरी के साथ कार्ड बनाएँ', logo: 'ब्युरी के साथ लोगो बनाएँ', talk: 'ब्युरी के साथ Evolve Talk का उपयोग' }, s: 'बोलकर या लिखकर, एक-एक करके साथ' },
    de: { t: { crystal: 'Karte mit Byuri gestalten', logo: 'Logo mit Byuri gestalten', talk: 'Evolve Talk nutzen mit Byuri' }, s: 'Eins nach dem anderen – per Sprache oder Schrift' },
    ar: { t: { crystal: 'أنشئ بطاقتك مع بيوري', logo: 'أنشئ شعارك مع بيوري', talk: 'طريقة استخدام Evolve Talk مع بيوري' }, s: 'خطوة تلو الأخرى، بالصوت أو بالكتابة' },
    pt: { t: { crystal: 'Crie seu cartão com a Byuri', logo: 'Crie seu logo com a Byuri', talk: 'Como usar o Evolve Talk com a Byuri' }, s: 'Um de cada vez, por voz ou por escrito' },
    it: { t: { crystal: 'Crea il tuo biglietto con Byuri', logo: 'Crea il tuo logo con Byuri', talk: 'Come usare Evolve Talk con Byuri' }, s: 'Uno alla volta, a voce o scrivendo' },
    th: { t: { crystal: 'สร้างนามบัตรกับบยูรี', logo: 'สร้างโลโก้กับบยูรี', talk: 'วิธีใช้ Evolve Talk กับบยูรี' }, s: 'ทีละอย่าง ด้วยเสียงหรือการพิมพ์' },
    id: { t: { crystal: 'Buat kartu bersama Byuri', logo: 'Buat logo bersama Byuri', talk: 'Cara pakai Evolve Talk bersama Byuri' }, s: 'Satu per satu, dengan suara atau tulisan' },
    vi: { t: { crystal: 'Cùng Byuri làm danh thiếp', logo: 'Cùng Byuri làm logo', talk: 'Cùng Byuri cách dùng Evolve Talk' }, s: 'Từng bước một, bằng giọng nói hoặc chữ viết' },
    nl: { t: { crystal: 'Kaart maken met Byuri', logo: 'Logo maken met Byuri', talk: 'Evolve Talk gebruiken met Byuri' }, s: 'Stap voor stap, met je stem of getypt' }
  };
  function paintByuriCardText() {
    if (!IS_KAKAO) return;
    var d = BYURI_CTA[curLang()] || BYURI_CTA.ko;
    var title = (d.t && (d.t[LOUNGE] || d.t.crystal)) || '';
    if (!title) return;
    var i, list;
    list = document.querySelectorAll('.se-byuri-t');
    for (i = 0; i < list.length; i++) { if (list[i].textContent !== title) list[i].textContent = title; }
    list = document.querySelectorAll('.se-byuri-s');
    for (i = 0; i < list.length; i++) { if (list[i].textContent !== d.s) list[i].textContent = d.s; }
    list = document.querySelectorAll('.byuri-cta b, #byuriOpen .bc-tx b');
    for (i = 0; i < list.length; i++) { if (list[i].textContent !== title) list[i].textContent = title; }
    list = document.querySelectorAll('.byuri-cta .bc-sub, #byuriOpen .bc-sub');
    for (i = 0; i < list.length; i++) { if (list[i].textContent !== d.s) list[i].textContent = d.s; }
    list = document.querySelectorAll('[data-se-byuri], #byuriOpen, #byuriBtn');
    for (i = 0; i < list.length; i++) { if (list[i].getAttribute('aria-label') !== title) list[i].setAttribute('aria-label', title); }
  }
  function KC() { return K_CHAT[curLang()] || K_CHAT.ko; }
  function kakaoGreet() {
    /* 2027-01-02 — 전 방(크리스탈 · 로고 · 톡) 첫 인사 통일: "반가워요, 별이예요! ✨ [방별 활동], 제가 한 단계씩 같이 도와드릴게요!" */
    var k = KC();
    var t = (k.task && (k.task[LOUNGE] || k.task.crystal)) || '';
    return String(k.greet || '').replace('{task}', t);
  }
  /* 안내 카드 아이콘(💎) → 공식 별이 캐릭터 34×34px (se-byuri-ic · crystal .bc-ic) */
  function paintByuriIcons() {
    var list = document.querySelectorAll('.se-byuri-ic, .byuri-cta .bc-ic');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.querySelector('img.sel-ic-img')) continue;
      el.textContent = '';
      var im = document.createElement('img');
      im.className = 'sel-ic-img'; im.src = MASCOT_SRC; im.alt = ''; im.setAttribute('aria-hidden', 'true');
      im.width = 34; im.height = 34; im.draggable = false;
      el.appendChild(im); el.classList.add('sel-ic-has');
    }
  }
  function kScrollBodyTop() { var b = document.getElementById('sechatBody'); if (b) { try { b.scrollTop = 0; } catch (e) {} } }
  /* 카톡식 본문 — 짧은 인사 말풍선(별이 얼굴 28px) + 방별 실행 버튼 2개 + 하단 추천 질문 칩 · FAQ 박스 벽은 CSS로 숨김 */
  function kakaoBody() {
    var body = document.getElementById('sechatBody'); if (!body) return;
    var k = KC();
    var ka = K_ACT[curLang()] || K_ACT.ko;
    var acts = (ka.a && (ka.a[LOUNGE] || ka.a.logo)) || ['', ''];
    var qs = (ka.q && (ka.q[LOUNGE] || ka.q.logo)) || [];
    var hello = body.querySelector('.sechat-msg--hello');
    if (hello) {
      var want = kakaoGreet();
      var tx = hello.querySelector('.sel-hello-tx');
      var av = hello.querySelector('img.sel-hello-av');
      if (!tx || !av) {
        hello.textContent = '';
        av = document.createElement('img');
        av.className = 'sel-hello-av'; av.src = MASCOT_SRC; av.alt = ''; av.setAttribute('aria-hidden', 'true');
        av.width = 28; av.height = 28; av.draggable = false;
        tx = document.createElement('span'); tx.className = 'sel-hello-tx';
        hello.appendChild(av); hello.appendChild(tx);
      }
      if (tx.textContent !== want) tx.textContent = want;
    }
    /* 언어를 바꿔도 톡 3단계 안내 말풍선 문구도 맞춰 준다 */
    var stmsg = document.getElementById('selStepsMsg');
    if (stmsg) { var stx = TALK_HELLO[curLang()] || TALK_HELLO.ko; if (stmsg.textContent !== stx) stmsg.textContent = stx; }
    /* 대화가 시작되면(손님이 한 번이라도 물으면) 첫 화면용 버튼·추천 질문은 접어 대화 공간을 시원하게 */
    var busy = !!body.querySelector('.sechat-msg.me, .sechat-msg.bot:not(.sechat-msg--hello):not(.sel-steps-msg)');
    var chips = document.getElementById('selChips');
    if (!chips) {
      chips = document.createElement('div'); chips.id = 'selChips'; chips.className = 'sel-chips'; chips.setAttribute('role', 'group');
      if (hello && hello.parentNode === body) body.insertBefore(chips, hello.nextSibling);
      else body.insertBefore(chips, body.firstChild);
    }
    var wantChips = '<button type="button" class="sel-chip sel-chip-go" id="selChipGo" data-act="' + LOUNGE + '.a1">' + esc(acts[0] || '') + '</button>' +
                    '<button type="button" class="sel-chip sel-chip-act" id="selChipAct2" data-act="' + LOUNGE + '.a2">' + esc(acts[1] || '') + '</button>';
    if (chips.__want !== wantChips) { chips.innerHTML = wantChips; chips.__want = wantChips; }
    chips.hidden = busy; chips.style.display = busy ? 'none' : '';
    /* 하단 추천 질문 칩 2~3개 — 누르면 그대로 별이에게 전송 */
    var quick = document.getElementById('selQuick');
    if (!quick) {
      quick = document.createElement('div'); quick.id = 'selQuick'; quick.className = 'sel-quick'; quick.setAttribute('role', 'group');
      body.appendChild(quick);
    }
    var wantQ = '';
    for (var qi = 0; qi < qs.length; qi++) wantQ += '<button type="button" class="sel-qchip" data-q="' + esc(qs[qi]) + '">' + esc(qs[qi]) + '</button>';
    if (quick.__want !== wantQ) { quick.innerHTML = wantQ; quick.__want = wantQ; }
    quick.hidden = busy; quick.style.display = busy ? 'none' : '';
  }
  /* 2027-01-02 · 방별 실행 버튼 — 실제 페이지의 스튜디오·영상·예시·만들기·사용법으로 연결 */
  function selFlash(el) {
    if (!el) return;
    try { el.classList.remove('sel-flash'); void el.offsetWidth; el.classList.add('sel-flash'); setTimeout(function () { try { el.classList.remove('sel-flash'); } catch (e) {} }, 1900); } catch (e) {}
  }
  function selScroll(el, block) {
    if (!el) return false;
    try { el.scrollIntoView({ behavior: 'smooth', block: block || 'center' }); } catch (e) { try { el.scrollIntoView(); } catch (e2) {} }
    selFlash(el);
    return true;
  }
  function showTalkSteps() {
    var body = document.getElementById('sechatBody'); if (!body) return;
    var old = document.getElementById('selStepsMsg');
    var txt = TALK_HELLO[curLang()] || TALK_HELLO.ko;
    if (!old) {
      old = document.createElement('div'); old.id = 'selStepsMsg';
      old.className = 'sechat-msg bot sel-steps-msg';
      old.textContent = txt;
      var q = document.getElementById('selQuick');
      if (q && q.parentNode === body) body.insertBefore(old, q); else body.appendChild(old);
    } else if (old.textContent !== txt) { old.textContent = txt; }
    try { old.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
  }
  function runRoomAction(act) {
    if (act === 'logo.a1') {
      selScroll(document.getElementById('seStudio') || document.getElementById('seStudioCanvas'), 'center');
    } else if (act === 'logo.a2') {
      selScroll(document.getElementById('sampleCard') || document.getElementById('sampleVideo'), 'center');
      var v = document.getElementById('sampleVideo');
      if (v) { try { v.muted = true; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
    } else if (act === 'crystal.a1') {
      selScroll(document.getElementById('galSec') || document.getElementById('galList'), 'start');
    } else if (act === 'crystal.a2') {
      var mb = document.getElementById('mkBarBtn'), mb2 = document.getElementById('mkBarBtnB');
      var pick = (mb && mb.getClientRects().length) ? mb : mb2;
      if (pick) { try { pick.click(); return; } catch (e) {} }
      selScroll(document.getElementById('heroStage'), 'center');
    } else if (act === 'talk.a2') {
      selScroll(document.getElementById('tryRow') || document.getElementById('tryChips'), 'center');
    } else if (act === 'talk.a1') {
      showTalkSteps();
    }
  }
  /* ══════════════════════════════════════════════════════════════════════
     2027-01-02 · 크리스탈 방 — '상담 접수 · 예약 · 견적 받기' 폼 제거
       · 큰 파란 버튼 → '✨ 바로 내 명함 만들기 →' (별이 창 닫고 명함 마법사 1/16)
       · 그 아래 작은 링크 '안 될 때만 문의 남기기' → 심플 3칸 문의 폼(이름 · 이메일 · 궁금한 점 한 줄)
       · AI 첫 인사 번역투('~랍니다') 다듬기 · 15개국어 문구 키
     ══════════════════════════════════════════════════════════════════════ */
  var C_CTA = {
    ko: { mk: '✨ 바로 내 명함 만들기 →', ask: '안 될 때만 문의 남기기', form: '간단 문의', name: '이름', email: '이메일 (회신받을 곳)', q: '궁금한 내용이나 원하는 상품', consent: '개인정보 수집·이용에 동의합니다 (상담 응대 목적)', submit: '문의 남기기', sending: '보내는 중…', err: '이메일 주소와 개인정보 동의를 확인해 주세요.', ok: '접수됐어요! 담당자가 {email}로 곧 답장드려요.', fail: '전송이 안 됐어요. 잠시 뒤 다시 시도해 주세요.' },
    en: { mk: '✨ Make my card now →', ask: 'Only if it’s not working, leave a message', form: 'Quick question', name: 'Name', email: 'Email (for our reply)', q: 'What you want to know or get', consent: 'I agree to the collection and use of my personal data (to reply to this enquiry)', submit: 'Send message', sending: 'Sending…', err: 'Please check your email address and consent.', ok: 'Received! Our team will reply to {email} shortly.', fail: 'Could not send. Please try again in a moment.' },
    ja: { mk: '✨ すぐに自分の名刺を作る →', ask: 'うまくいかないときだけお問い合わせ', form: 'かんたんお問い合わせ', name: 'お名前', email: 'メール（ご返信先）', q: '知りたいこと・ほしい商品', consent: '個人情報の収集・利用に同意します（お問い合わせ対応のため）', submit: 'お問い合わせを送る', sending: '送信中…', err: 'メールアドレスと同意をもう一度ご確認ください。', ok: '受け付けました！担当者より {email} 宛にすぐご連絡します。', fail: '送信できませんでした。少ししてからもう一度お試しください。' },
    zh: { mk: '✨ 立刻制作我的名片 →', ask: '只有用不了时才留言咨询', form: '简单咨询', name: '姓名', email: '邮箱（用于回复）', q: '想了解的内容或想要的商品', consent: '同意收集和使用个人信息（用于咨询回复）', submit: '提交咨询', sending: '发送中…', err: '请检查邮箱地址并勾选同意。', ok: '已收到！工作人员会尽快回复到 {email}。', fail: '发送失败，请稍后再试。' },
    es: { mk: '✨ Crear mi tarjeta ahora →', ask: 'Solo si algo no funciona, deja un mensaje', form: 'Consulta rápida', name: 'Nombre', email: 'Correo (para responderte)', q: 'Lo que quieres saber o recibir', consent: 'Acepto la recogida y uso de mis datos personales (para responder a esta consulta)', submit: 'Enviar mensaje', sending: 'Enviando…', err: 'Revisa tu correo y marca el consentimiento.', ok: '¡Recibido! Nuestro equipo te responderá a {email} muy pronto.', fail: 'No se pudo enviar. Inténtalo de nuevo en un momento.' },
    fr: { mk: '✨ Créer ma carte maintenant →', ask: 'Seulement en cas de souci, laissez un message', form: 'Question rapide', name: 'Nom', email: 'E-mail (pour la réponse)', q: 'Ce que vous voulez savoir ou recevoir', consent: 'J’accepte la collecte et l’utilisation de mes données (pour répondre à cette demande)', submit: 'Envoyer le message', sending: 'Envoi…', err: 'Vérifiez votre e-mail et cochez le consentement.', ok: 'Bien reçu ! Notre équipe vous répondra à {email} très vite.', fail: 'Échec de l’envoi. Réessayez dans un instant.' },
    hi: { mk: '✨ मेरा कार्ड अभी बनाएँ →', ask: 'सिर्फ़ दिक्कत हो तभी संदेश छोड़ें', form: 'छोटी पूछताछ', name: 'नाम', email: 'ईमेल (जवाब के लिए)', q: 'जानना चाहते हैं या चाहिए वाला सामान', consent: 'मैं अपनी व्यक्तिगत जानकारी एकत्र व उपयोग करने से सहमत हूँ (जवाब देने के लिए)', submit: 'संदेश भेजें', sending: 'भेजा जा रहा है…', err: 'ईमेल और सहमति की जाँच करें।', ok: 'मिल गया! हमारी टीम जल्द ही {email} पर जवाब देगी।', fail: 'भेजा नहीं जा सका। थोड़ी देर बाद फिर कोशिश करें।' },
    de: { mk: '✨ Meine Karte jetzt erstellen →', ask: 'Nur wenn etwas nicht klappt: Nachricht hinterlassen', form: 'Kurze Frage', name: 'Name', email: 'E-Mail (für die Antwort)', q: 'Was du wissen oder haben möchtest', consent: 'Ich stimme der Erhebung und Nutzung meiner Daten zu (zur Beantwortung)', submit: 'Nachricht senden', sending: 'Wird gesendet…', err: 'Bitte E-Mail-Adresse und Zustimmung prüfen.', ok: 'Erhalten! Unser Team antwortet dir bald unter {email}.', fail: 'Senden fehlgeschlagen. Bitte gleich noch einmal versuchen.' },
    ar: { mk: '✨ أنشئ بطاقتي الآن →', ask: 'فقط إذا لم يعمل، اترك رسالة', form: 'سؤال سريع', name: 'الاسم', email: 'البريد الإلكتروني (للرد)', q: 'ما تريد معرفته أو الحصول عليه', consent: 'أوافق على جمع واستخدام بياناتي الشخصية (للرد على الاستفسار)', submit: 'إرسال الرسالة', sending: 'جارٍ الإرسال…', err: 'يرجى التحقق من البريد الإلكتروني والموافقة.', ok: 'تم الاستلام! سيرد عليك فريقنا قريبًا عبر {email}.', fail: 'تعذّر الإرسال. حاول مرة أخرى بعد قليل.' },
    pt: { mk: '✨ Criar meu cartão agora →', ask: 'Só se não estiver funcionando, deixe uma mensagem', form: 'Dúvida rápida', name: 'Nome', email: 'E-mail (para resposta)', q: 'O que você quer saber ou receber', consent: 'Concordo com a coleta e o uso dos meus dados (para responder a esta consulta)', submit: 'Enviar mensagem', sending: 'Enviando…', err: 'Verifique o e-mail e marque o consentimento.', ok: 'Recebido! Nossa equipe responderá em {email} em breve.', fail: 'Não foi possível enviar. Tente novamente em instantes.' },
    it: { mk: '✨ Crea subito il mio biglietto →', ask: 'Solo se qualcosa non funziona, lascia un messaggio', form: 'Domanda veloce', name: 'Nome', email: 'Email (per la risposta)', q: 'Cosa vuoi sapere o ricevere', consent: 'Acconsento alla raccolta e all’uso dei miei dati (per rispondere alla richiesta)', submit: 'Invia messaggio', sending: 'Invio…', err: 'Controlla l’email e spunta il consenso.', ok: 'Ricevuto! Il nostro team ti risponderà a {email} a breve.', fail: 'Invio non riuscito. Riprova tra un momento.' },
    th: { mk: '✨ สร้างนามบัตรของฉันเลย →', ask: 'ถ้าใช้งานไม่ได้ค่อยทิ้งข้อความไว้', form: 'คำถามสั้น ๆ', name: 'ชื่อ', email: 'อีเมล (สำหรับติดต่อกลับ)', q: 'สิ่งที่อยากรู้หรืออยากได้', consent: 'ยินยอมให้เก็บและใช้ข้อมูลส่วนบุคคล (เพื่อตอบกลับ)', submit: 'ส่งข้อความ', sending: 'กำลังส่ง…', err: 'กรุณาตรวจสอบอีเมลและติ๊กยินยอม', ok: 'ได้รับแล้ว! ทีมงานจะตอบกลับทาง {email} เร็ว ๆ นี้', fail: 'ส่งไม่สำเร็จ ลองใหม่อีกครั้งอีกสักครู่' },
    id: { mk: '✨ Buat kartu saya sekarang →', ask: 'Hanya jika tidak berjalan, tinggalkan pesan', form: 'Pertanyaan singkat', name: 'Nama', email: 'Email (untuk dibalas)', q: 'Yang ingin Anda ketahui atau inginkan', consent: 'Saya setuju pengumpulan dan penggunaan data pribadi saya (untuk membalas)', submit: 'Kirim pesan', sending: 'Mengirim…', err: 'Periksa email dan centang persetujuan.', ok: 'Diterima! Tim kami akan membalas ke {email} segera.', fail: 'Gagal mengirim. Coba lagi sebentar lagi.' },
    vi: { mk: '✨ Tạo danh thiếp của tôi ngay →', ask: 'Chỉ khi không dùng được mới để lại lời nhắn', form: 'Hỏi nhanh', name: 'Tên', email: 'Email (để trả lời)', q: 'Điều bạn muốn biết hoặc muốn nhận', consent: 'Tôi đồng ý việc thu thập và sử dụng thông tin cá nhân (để phản hồi)', submit: 'Gửi lời nhắn', sending: 'Đang gửi…', err: 'Vui lòng kiểm tra email và tích đồng ý.', ok: 'Đã nhận! Đội ngũ sẽ phản hồi tới {email} sớm thôi.', fail: 'Không gửi được. Vui lòng thử lại sau ít phút.' },
    nl: { mk: '✨ Maak nu mijn kaart →', ask: 'Alleen als het niet lukt, laat een berichtje achter', form: 'Korte vraag', name: 'Naam', email: 'E-mail (voor antwoord)', q: 'Wat je wilt weten of ontvangen', consent: 'Ik stem in met het verzamelen en gebruiken van mijn gegevens (om te antwoorden)', submit: 'Bericht versturen', sending: 'Versturen…', err: 'Controleer je e-mailadres en vink toestemming aan.', ok: 'Ontvangen! Ons team antwoordt je snel op {email}.', fail: 'Versturen mislukt. Probeer het zo opnieuw.' }
  };
  /* 2027-01-02 · 별이 AI 첫 인사 번역투 정리 (15개국어 키) — 한국어는 '좋아한답니다' 같은 번역투 문장을 짧고 살아있는 문장으로 */
  var BYURI_GREET_CLEAN = {
    ko: '반짝이는 15개국어 3D 명함, 제가 10초 만에 같이 도와드릴게요!',
    en: 'Shining 15-language 3D cards — I’ll help you make yours in 10 seconds!',
    ja: '輝く15言語の3D名刺、10秒で一緒に作りますね！',
    zh: '闪耀的15种语言3D名片，我来10秒内帮您一起搞定！',
    es: 'Una tarjeta 3D brillante en 15 idiomas: ¡te ayudo a crearla en 10 segundos!',
    fr: 'Une carte 3D éclatante en 15 langues : je vous aide à la créer en 10 secondes !',
    hi: 'चमकती 15-भाषा 3D कार्ड — 10 सेकंड में मैं आपके साथ बना दूँगी!',
    de: 'Eine glänzende 3D-Karte in 15 Sprachen – ich helfe dir, sie in 10 Sekunden zu erstellen!',
    ar: 'بطاقة ثلاثية الأبعاد متلألئة بـ15 لغة — أساعدك على إنشائها في 10 ثوانٍ!',
    pt: 'Um cartão 3D brilhante em 15 idiomas — eu te ajudo a criar o seu em 10 segundos!',
    it: 'Un biglietto 3D brillante in 15 lingue: ti aiuto a crearlo in 10 secondi!',
    th: 'นามบัตร 3D 15 ภาษาที่เปล่งประกาย ฉันช่วยคุณสร้างใน 10 วินาที!',
    id: 'Kartu 3D 15 bahasa yang berkilau — saya bantu buatkan dalam 10 detik!',
    vi: 'Danh thiếp 3D 15 ngôn ngữ lấp lánh — tôi giúp bạn tạo trong 10 giây!',
    nl: 'Een glanzende 3D-kaart in 15 talen — ik help je om hem in 10 seconden te maken!'
  };
  function crystalTx() { return C_CTA[curLang()] || C_CTA.ko; }
  function crystalKoPolish(str) {
    var s = String(str == null ? '' : str);
    if (!/[가-힣]/.test(s)) return s;
    if (/좋아한답니다|스카이블루/.test(s)) {
      s = s.replace(/[^.!?\n]*(?:좋아한답니다|스카이블루)[^.!?\n]*[.!?]?/g, BYURI_GREET_CLEAN.ko);
    }
    return s.replace(/아니랍니다/g, '아니에요').replace(/이랍니다/g, '이에요').replace(/한답니다/g, '해요').replace(/된답니다/g, '돼요').replace(/있답니다/g, '있어요').replace(/없답니다/g, '없어요').replace(/랍니다/g, '어요');
  }
  /* AI 첫 인사(자기소개) 말풍선 — 번역투 정리 */
  function crystalPolishAi() {
    if (LOUNGE !== 'crystal') return;
    var list = document.querySelectorAll('#sechatBody .sechat-msg.sechat-ai');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.getAttribute('data-sel-polished') === '1') continue;
      var raw = String(el.textContent || '');
      var selfIntro = (/디자이너|designer|designerin|デザイナー|设计师|設計師|diseñador|diseñadora|डिज़ाइनर|डिजाइनर|مصمم|مصممة|ดีไซเนอร์|desainer|thiết kế|ontwerper/i.test(raw) && /크리스탈|Crystal|クリスタル|水晶|Cristal|Kristall|كريستال|คริสตัล|Pha lê|Kristal|क्रिस्टल/i.test(raw) && raw.length <= 320);
      if (selfIntro || (/좋아한답니다|스카이블루|명함 아이디어/.test(raw) && raw.length <= 320)) {
        el.setAttribute('data-sel-polished', '1');
        el.textContent = BYURI_GREET_CLEAN[curLang()] || BYURI_GREET_CLEAN.ko;
        continue;
      }
      if (!/[가-힣]/.test(raw)) continue;
      el.setAttribute('data-sel-polished', '1');
      try {
        var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false), n;
        while ((n = w.nextNode())) {
          var s0 = n.nodeValue || '';
          if (!/[가-힣]/.test(s0)) continue;
          var s1 = crystalKoPolish(s0);
          if (s1 !== s0) n.nodeValue = s1;
        }
      } catch (e) {}
    }
  }
  /* 상담 접수 · 예약 · 견적 CTA → 바로 내 명함 만들기 + 작은 '안 될 때만 문의 남기기' */
  function crystalPatchCta() {
    if (LOUNGE !== 'crystal') return;
    var body = document.getElementById('sechatBody'); if (!body) return;
    var d = crystalTx(), i, list;
    list = body.querySelectorAll('.sechat-leadcta');
    for (i = 0; i < list.length; i++) {
      var blk = list[i];
      if (blk.getAttribute('data-sel-cta') !== '1') {
        blk.setAttribute('data-sel-cta', '1');
        blk.innerHTML = '<button type="button" class="sel-mkgo" data-sel-mkgo="1"></button><button type="button" class="sel-asklink" data-sel-asklink="1"></button>';
      }
      var mk = blk.querySelector('[data-sel-mkgo]');
      if (mk && mk.textContent !== d.mk) mk.textContent = d.mk;
      var ask = blk.querySelector('[data-sel-asklink]');
      if (ask && ask.textContent !== d.ask) ask.textContent = d.ask;
    }
    list = body.querySelectorAll('.sechat-acts [data-leadcta]');
    for (i = 0; i < list.length; i++) {
      var b = list[i];
      if (b.getAttribute('data-sel-cta') === '1') continue;
      var a2 = document.createElement('button');
      a2.type = 'button'; a2.className = 'sel-asklink sel-asklink-in'; a2.setAttribute('data-sel-asklink', '1'); a2.setAttribute('data-sel-cta', '1');
      a2.textContent = d.ask;
      if (b.parentNode) b.parentNode.replaceChild(a2, b);
    }
  }
  /* 바로 내 명함 만들기 — 별이 창 닫고 크리스탈 마법사 1/16 (기존 #mkBarBtn 트리거) */
  function crystalMakeGo() {
    hideSay();
    if (isPanelOpen()) closePanel();
    setTimeout(function () { runRoomAction('crystal.a2'); }, 110);
  }
  function crystalPaintSimpleForm(f) {
    if (!f) return;
    var d = crystalTx();
    var map = { form: d.form, consent: d.consent, submit: d.submit };
    var list = f.querySelectorAll('[data-sf]');
    for (var i = 0; i < list.length; i++) {
      var k = list[i].getAttribute('data-sf'); if (map[k] && list[i].textContent !== map[k]) list[i].textContent = map[k];
    }
    var n = f.querySelector('#selSFName'), e2 = f.querySelector('#selSFEmail'), q = f.querySelector('#selSFQ');
    if (n) { n.placeholder = d.name; n.setAttribute('aria-label', d.name); }
    if (e2) { e2.placeholder = d.email; e2.setAttribute('aria-label', d.email); }
    if (q) { q.placeholder = d.q; q.setAttribute('aria-label', d.q); }
  }
  /* 안 될 때만 문의 남기기 → 심플 3칸 문의 폼 (이름 · 이메일 · 궁금한 점 한 줄) */
  function crystalSimpleFormOpen() {
    var body = document.getElementById('sechatBody'); if (!body) return;
    var f = document.getElementById('selSimpleForm');
    if (!f) {
      f = document.createElement('form');
      f.id = 'selSimpleForm'; f.className = 'sel-sform'; f.setAttribute('novalidate', '');
      f.innerHTML = '<div class="sel-sform-h" data-sf="form"></div>' +
        '<input class="sel-sinput" id="selSFName" type="text" maxlength="60" autocomplete="name">' +
        '<input class="sel-sinput" id="selSFEmail" type="email" maxlength="120" autocomplete="email" inputmode="email">' +
        '<input class="sel-sinput" id="selSFQ" type="text" maxlength="200">' +
        '<label class="sel-schk"><input type="checkbox" id="selSFConsent"><span data-sf="consent"></span></label>' +
        '<p class="sel-sferr" hidden></p>' +
        '<button class="sel-sfsub" id="selSFSubmit" type="submit" data-sf="submit"></button>';
      f.addEventListener('submit', function (ev) { ev.preventDefault(); crystalSimpleFormSubmit(f); });
      body.appendChild(f);
    }
    crystalPaintSimpleForm(f);
    try { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { try { f.scrollIntoView(); } catch (e2) {} }
    try { var n = document.getElementById('selSFName'); if (n) n.focus({ preventScroll: true }); } catch (e3) {}
  }
  function crystalSimpleFormSubmit(f) {
    var d = crystalTx();
    var nameEl = f.querySelector('#selSFName'), emailEl = f.querySelector('#selSFEmail'), qEl = f.querySelector('#selSFQ'), cEl = f.querySelector('#selSFConsent'), errEl = f.querySelector('.sel-sferr'), btn = f.querySelector('#selSFSubmit');
    var name = String(nameEl && nameEl.value || '').trim().slice(0, 60);
    var email = String(emailEl && emailEl.value || '').trim().slice(0, 120);
    var q = String(qEl && qEl.value || '').trim().slice(0, 200);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !(cEl && cEl.checked)) {
      if (errEl) { errEl.textContent = d.err; errEl.hidden = false; }
      try { (cEl && cEl.checked ? emailEl : (email ? cEl : emailEl)).focus(); } catch (e) {}
      return;
    }
    if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
    if (btn) { btn.disabled = true; btn.textContent = d.sending; }
    var transcript = [];
    try {
      var msgs = document.querySelectorAll('#sechatBody .sechat-msg');
      for (var i = Math.max(0, msgs.length - 12); i < msgs.length; i++) {
        var m = msgs[i];
        var tx = String(m.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 600);
        if (tx) transcript.push({ role: m.classList.contains('me') ? 'user' : 'assistant', text: tx });
      }
    } catch (e) {}
    var lang = curLang();
    var ep = String(window.SE_AI_ENDPOINT || 'https://se-chatbot-ai.shortsevolve-ai.workers.dev/').replace(/\/+$/, '');
    var siteId = window.SE_AI_SITE_ID || 'shortsevolve';
    var pLead = fetch(ep + '/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ siteId: siteId, lang: lang, name: name, email: email, phone: '', topic: q, when: '', consent: true, wantCopy: false, transcript: transcript }) }).then(function (r) { return r.json().catch(function () { return null; }); }).catch(function () { return null; });
    var trText = '';
    for (var j = 0; j < transcript.length; j++) trText += (transcript[j].role === 'user' ? '고객: ' : 'AI: ') + transcript[j].text + '\n';
    var mail = {
      _subject: '간단 문의 — 크리스탈 라운지 (' + email + ')', _gotcha: '',
      '문의 유형': '챗봇 간단 문의 — ' + (location.pathname || '/'),
      '고객 언어': lang, '이름': name || '-', '연락처/이메일': email,
      '원하는 품목·목적': q || '-', '핵심 문의·상담 요약': q || '-',
      '전체 대화 전문': trText || '-', '개인정보 동의': '동의',
      '사이트': String(location.host + (location.pathname || '/')),
      name: name || email, email: email, message: q || '-', language: lang
    };
    var pMail = fetch('https://flowform.to/shortsevolve.ai@gmail.com', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(mail) }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: !!(r.ok && String(j && j.success) !== 'false'), data: j }; }); }).catch(function () { return { ok: false }; });
    Promise.all([pLead, pMail]).then(function (res) {
      var leadOk = !!(res[0] && res[0].ok);
      var mailOk = !!(res[1] && res[1].ok);
      var d2 = crystalTx();
      if (leadOk || mailOk) {
        var okTx = String(d2.ok || '').replace('{email}', esc(email));
        f.innerHTML = '<p class="sel-sfok">✅ ' + esc(okTx) + '</p>';
      } else {
        if (btn) { btn.disabled = false; btn.textContent = d2.submit; }
        if (errEl) { errEl.textContent = d2.fail; errEl.hidden = false; }
      }
    });
  }
  function kakaoApply() {
    if (!IS_KAKAO) return;
    var de = document.documentElement;
    if (de.getAttribute('data-sel-kakao') !== '1') de.setAttribute('data-sel-kakao', '1');
    if (de.getAttribute('data-sel-room') !== LOUNGE) de.setAttribute('data-sel-room', LOUNGE);
    try { ensureGemBar(); } catch (e) {}
    paintByuriIcons();
    paintByuriCardText();
    var inp = getInputEl();
    if (inp) { var ph = KC().ph; if (ph && inp.placeholder !== ph) inp.placeholder = ph; }
    kakaoBody();
    if (LOUNGE === 'crystal') {
      try { crystalPatchCta(); } catch (e) {}
      try { crystalPolishAi(); } catch (e) {}
      try { var sf = document.getElementById('selSimpleForm'); if (sf) crystalPaintSimpleForm(sf); } catch (e) {}
    }
    var pn = document.getElementById('sechatPanel');
    if (pn) {
      if (isPanelOpen()) {
        if (!pn.__selTop) { pn.__selTop = 1; kScrollBodyTop(); setTimeout(kScrollBodyTop, 120); setTimeout(kScrollBodyTop, 380); }
      } else if (pn.__selTop) { pn.__selTop = 0; }
    }
  }
  /* ══════════════════════════════════════════════════════════════════════
     2027-01-02 · ✨ 별이 창 5색 빛 구슬 테마 선택기 (crystal · logo · talk 공용)
       · 헤더 바로 아래 얇은 1줄 바 · 24px 입체 유리 구슬 5개 (선택된 구슬에 밝은 흰 링)
       · 구슬을 누르면 별이 창 전체(헤더 · 배경 · 버튼 · 포커스) 색감이 0.35초 부드럽게 전환
       · localStorage 'se_byuri_bead' 에 기억 — 다음에 열어도 유지 · 저장값이 없으면 각 방 기본 색감
         (크리스탈 → 사파이어 블루 · 톡 → 에메랄드 · 로고 → 에메랄드)
     ══════════════════════════════════════════════════════════════════════ */
  var GEM_IDS = ['aurora', 'emerald', 'gold', 'rose', 'sapphire'];
  var GEM_DEFAULT = { crystal: 'sapphire', talk: 'emerald', logo: 'emerald' };
  var GEM_KEY = 'se_byuri_bead';
  var GEM_T = {
    ko: { bar: '별이 창 빛 구슬 테마', aurora: '투명 크리스탈', emerald: '에메랄드', gold: '골드', rose: '로즈 핑크', sapphire: '사파이어 블루' },
    en: { bar: 'Byuri window light-bead theme', aurora: 'Crystal Clear', emerald: 'Emerald', gold: 'Gold', rose: 'Rose Pink', sapphire: 'Sapphire Blue' },
    ja: { bar: 'ビョリ窓の光の玉テーマ', aurora: '透明クリスタル', emerald: 'エメラルド', gold: 'ゴールド', rose: 'ローズピンク', sapphire: 'サファイアブルー' },
    zh: { bar: 'Byuri 窗口光珠主题', aurora: '透明水晶', emerald: '翡翠绿', gold: '金色', rose: '玫瑰粉', sapphire: '宝石蓝' },
    es: { bar: 'Tema de cuentas de luz de Byuri', aurora: 'Cristal transparente', emerald: 'Esmeralda', gold: 'Oro', rose: 'Rosa', sapphire: 'Azul zafiro' },
    fr: { bar: 'Thème perles de lumière de Byuri', aurora: 'Cristal transparent', emerald: 'Émeraude', gold: 'Or', rose: 'Rose poudré', sapphire: 'Bleu saphir' },
    hi: { bar: 'ब्युरी विंडो लाइट बीड थीम', aurora: 'पारदर्शी क्रिस्टल', emerald: 'पन्ना', gold: 'सुनहरा', rose: 'गुलाबी', sapphire: 'नीलम नीला' },
    de: { bar: 'Byuri-Fenster Lichtperlen-Design', aurora: 'Klarkristall', emerald: 'Smaragd', gold: 'Gold', rose: 'Rosarot', sapphire: 'Saphirblau' },
    ar: { bar: 'سمة خرزات الضوء لنافذة بيوري', aurora: 'كريستال شفاف', emerald: 'زمردي', gold: 'ذهبي', rose: 'وردي', sapphire: 'أزرق ياقوتي' },
    pt: { bar: 'Tema de contas de luz da Byuri', aurora: 'Cristal transparente', emerald: 'Esmeralda', gold: 'Ouro', rose: 'Rosa', sapphire: 'Azul safira' },
    it: { bar: 'Tema perle di luce di Byuri', aurora: 'Cristallo trasparente', emerald: 'Smeraldo', gold: 'Oro', rose: 'Rosa', sapphire: 'Blu zaffiro' },
    th: { bar: 'ธีมลูกแก้วแสงหน้าต่างบยูรี', aurora: 'คริสตัลใส', emerald: 'มรกต', gold: 'ทอง', rose: 'ชมพูกุหลาบ', sapphire: 'แซฟไฟร์บลู' },
    id: { bar: 'Tema manik cahaya jendela Byuri', aurora: 'Kristal Bening', emerald: 'Zamrud', gold: 'Emas', rose: 'Merah Muda', sapphire: 'Biru Safir' },
    vi: { bar: 'Chủ đề viên sáng cửa sổ Byuri', aurora: 'Pha lê trong', emerald: 'Ngọc lục bảo', gold: 'Vàng', rose: 'Hồng phấn', sapphire: 'Xanh sapphire' },
    nl: { bar: 'Byuri-venster lichtparel-thema', aurora: 'Helder kristal', emerald: 'Smaragd', gold: 'Goud', rose: 'Rozeroze', sapphire: 'Saffierblauw' }
  };
  function gemTx() { return GEM_T[curLang()] || GEM_T.en; }
  function gemGet() { try { var v = localStorage.getItem(GEM_KEY); return GEM_IDS.indexOf(v) >= 0 ? v : ''; } catch (e) { return ''; } }
  function gemSet(v) { try { if (v && GEM_IDS.indexOf(v) >= 0) localStorage.setItem(GEM_KEY, v); else localStorage.removeItem(GEM_KEY); } catch (e) {} }
  function gemActive() { return gemGet() || GEM_DEFAULT[LOUNGE] || 'sapphire'; }
  function gemApply(v) {
    var de = document.documentElement;
    if (v && GEM_IDS.indexOf(v) >= 0) { if (de.getAttribute('data-sel-bead') !== v) de.setAttribute('data-sel-bead', v); }
    else if (de.hasAttribute('data-sel-bead')) de.removeAttribute('data-sel-bead');
    paintGemBar();
  }
  function ensureGemBar() {
    if (!IS_KAKAO) return;
    var pn = document.getElementById('sechatPanel'); if (!pn) return;
    var head = pn.querySelector('.sechat-head'); if (!head) return;
    var bar = document.getElementById('selGemBar');
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'selGemBar'; bar.className = 'sel-gembar'; bar.setAttribute('role', 'group');
      var html = '';
      for (var i = 0; i < GEM_IDS.length; i++) html += '<button type="button" class="sel-gem" data-gem="' + GEM_IDS[i] + '"><span class="sel-gem-s" aria-hidden="true"></span></button>';
      bar.innerHTML = html;
    }
    if (bar.parentNode !== pn || bar.previousElementSibling !== head) head.insertAdjacentElement('afterend', bar);
    paintGemBar();
  }
  function paintGemBar() {
    var bar = document.getElementById('selGemBar'); if (!bar) return;
    var d = gemTx(), cur = gemActive();
    if (bar.getAttribute('aria-label') !== d.bar) bar.setAttribute('aria-label', d.bar);
    var bs = bar.querySelectorAll('.sel-gem');
    for (var i = 0; i < bs.length; i++) {
      var id = bs[i].getAttribute('data-gem'), nm = d[id] || id;
      if (bs[i].getAttribute('aria-label') !== nm) { bs[i].setAttribute('aria-label', nm); bs[i].setAttribute('title', nm); }
      var on = (id === cur) ? 'true' : 'false';
      if (bs[i].getAttribute('aria-pressed') !== on) bs[i].setAttribute('aria-pressed', on);
    }
  }
  if (IS_KAKAO) {
    try { var gem0 = gemGet(); if (gem0) document.documentElement.setAttribute('data-sel-bead', gem0); } catch (e) {}
    document.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('#selGemBar .sel-gem') : null;
      if (!t) return;
      ev.preventDefault(); ev.stopPropagation();
      var id = t.getAttribute('data-gem'); if (!id) return;
      gemSet(id); gemApply(id);
      try { coachMood('happy', null); } catch (e) {}
    }, false);
  }

  /* 채팅으로 「만들기 도와줘」 등을 보내면 — 메시지를 AI로 보내지 않고 기존 단계별 투어를 바로 시작 */
  var kReCache = null, kReLang = '';
  function kakaoCmdRe() {
    var l = curLang(); if (kReCache && kReLang === l) return kReCache;
    var list = KC().cmd || []; kReLang = l; kReCache = null;
    try { kReCache = new RegExp(list.join('|'), 'i'); } catch (e) { kReCache = null; }
    return kReCache;
  }
  function kakaoCommand(text) {
    if (!IS_KAKAO) return false;
    var s = String(text == null ? '' : text).trim();
    if (!s || s.length > 90) return false;
    var re = kakaoCmdRe(); if (!re || !re.test(s)) return false;
    setTimeout(function () {
      hideSay();
      if (isPanelOpen()) closePanel();
      setTimeout(function () { tourStart(); }, 90);
    }, 30);
    return true;
  }
  if (IS_KAKAO) {
    cmdHandlers.push(kakaoCommand);
    /* 2027-01-02 — 방별 실행 버튼 2개 + 추천 질문 칩 */
    document.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('#selChips .sel-chip, #selQuick .sel-qchip') : null;
      if (!t) return;
      ev.preventDefault(); ev.stopPropagation();
      var q = t.getAttribute('data-q');
      if (q) { setTip(''); stopVoice(); submitText(q); return; }
      var act = t.getAttribute('data-act') || '';
      if (!act) return;
      if (act === 'talk.a1') { showTalkSteps(); return; }
      hideSay();
      if (isPanelOpen()) closePanel();
      setTimeout(function () { runRoomAction(act); }, 90);
    }, false);
    /* 2027-01-02 — 크리스탈 방: 바로 내 명함 만들기 · 안 될 때만 문의 남기기 */
    document.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('[data-sel-mkgo], [data-sel-asklink]') : null;
      if (!t || LOUNGE !== 'crystal') return;
      ev.preventDefault(); ev.stopPropagation();
      if (t.hasAttribute('data-sel-mkgo')) { crystalMakeGo(); return; }
      crystalSimpleFormOpen();
    }, false);
  }

  window.SELounge = {
    lounge: LOUNGE,
    lang: curLang,
    T: T,
    say: say,
    greet: greetingText,
    open: function (opt) { opt = opt || {}; hideSay(); if (openPanel()) { setTimeout(function () { injectVoiceBar(); if (opt.prefill) { var inp = focusInput(); if (inp) { inp.value = opt.prefill; try { inp.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} } } else if (opt.focusInput !== false) focusInput(); }, 250); } },
    close: closePanel,
    isOpen: isPanelOpen,
    submit: submitText,
    onCommand: function (fn) { if (typeof fn === 'function') cmdHandlers.push(fn); },
    setTip: setTip,
    isVoice: function () { return voiceMode; },
    stopVoice: stopVoice,
    repaint: repaint,
    mood: function (m, tip) { coachMood(m || 'guide', tip || null); },
    tour: function () { return tourStart(); },
    tourDone: tourDone,
    bead: gemActive,
    setBead: function (v) { if (v && GEM_IDS.indexOf(v) >= 0) { gemSet(v); gemApply(v); } else { gemSet(''); gemApply(''); } }
  };
})();
