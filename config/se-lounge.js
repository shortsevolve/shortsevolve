/*! se-lounge.js — 2026-12-31e 「○○ 라운지」 공식 명칭 + 40px 별이 상시 구슬(공식 5각 크리스탈 별 요정) · 채팅 아바타(말로 묻기 · 글로 쓰기)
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
      ln: { crystal: ['크리스탈 라운지', '빛나는 15개국어 3D 명함을 만들고 꾸미는 곳'], talk: ['톡 라운지', '24시간 다국어 상담원을 켜 두는 곳'], logo: ['로고 라운지', '내 로고 색깔을 바꾸고 3D 모션까지 보관하는 곳'], friends: ['프렌즈 라운지', 'VIP 이용권으로 신상 3종을 먼저 경험하는 곳'], check: ['리포트 라운지', '내 브랜드·SNS를 한눈에 점검받는 곳'], deals: ['파트너 라운지', '함께 알리고 수익을 나누는 곳'], view: ['로고 라운지 보관함', '내 로고 색을 언제든 다시 바꾸고 고화질 PNG로 받는 곳'] } },

    en: { mic: 'Ask by voice', talk: '● In conversation · Tap to stop', type: 'Write it down', listening: 'Listening… go ahead', nosupport: 'Voice questions are not available in this browser. Please use ✍️ Write it down.', denied: 'Allow the microphone to ask by voice — or use ✍️ Write it down.', nospeech: "I didn't catch that. Please say it again or use ✍️ Write it down.", verr: 'Voice listening stopped. Please use ✍️ Write it down.', navAria: 'Go to another lounge', cont: 'Continuing', greet: "Hi, I'm Byuri, your guide! This is the {name} — {tag}. Ask by voice or write it down!", greetHome: "Hi, I'm Byuri, your guide! Ask by voice or write it down!", greetEtc: "Hi, I'm Byuri, your guide! Ask by voice or write it down!", bead: 'Ask Byuri, your guide',
      ln: { crystal: ['Crystal Lounge', 'Where you create and style a shining 15-language 3D digital card'], talk: ['Talk Lounge', 'Where your 24/7 multilingual assistant stays switched on'], logo: ['Logo Lounge', 'Where you recolor your logo and keep its 3D motion'], friends: ['Friends Lounge', 'Where you try all 3 new products first with a VIP pass'], check: ['Report Lounge', 'Where your brand and socials get checked at a glance'], deals: ['Partner Lounge', 'Where we spread the word and share the revenue together'], view: ['Logo Lounge Vault', 'Where you recolor your logo again anytime and download the HD PNG'] } },

    ja: { mic: '声で聞く', talk: '● 会話中 · タップで終了', type: '文字で書く', listening: '聞き取り中…お話しください', nosupport: 'このブラウザでは音声質問を使えません。✍️ 文字で書く から質問してください。', denied: 'マイクを許可していただくと音声で質問できます。✍️ 文字で書く でも質問できます。', nospeech: 'よく聞こえませんでした。もう一度お話しいただくか、✍️ 文字で書く から質問してください。', verr: '音声の聞き取りが止まりました。✍️ 文字で書く をご利用ください。', navAria: 'ラウンジの移動', cont: '続きから', greet: 'こんにちは、案内役のビョリです！ここは{tag}、{name}です。声でも文字でも聞いてくださいね！', greetHome: 'こんにちは、案内役のビョリです！気になることは声でも文字でも聞いてくださいね！', greetEtc: 'こんにちは、案内役のビョリです！気になることは声でも文字でも聞いてくださいね！', bead: '案内役ビョリに聞く',
      ln: { crystal: ['クリスタルラウンジ', '輝く15言語の3D名刺を作って飾る場所'], talk: ['トークラウンジ', '24時間多言語スタッフを常にオンにしておく場所'], logo: ['ロゴラウンジ', 'ロゴの色を変えて3Dモーションまで保管する場所'], friends: ['フレンズラウンジ', 'VIPパスで新商品3種をいち早く試せる場所'], check: ['レポートラウンジ', '自社ブランドとSNSをひと目で点検できる場所'], deals: ['パートナーラウンジ', '一緒に広めて収益を分かち合う場所'], view: ['ロゴラウンジ保管庫', 'ロゴの色をいつでも変えて高画質PNGで受け取る場所'] } },

    zh: { mic: '语音提问', talk: '● 对话中 · 点按结束', type: '打字提问', listening: '正在听…请说', nosupport: '当前浏览器无法使用语音提问。请用 ✍️ 打字提问。', denied: '请允许使用麦克风即可语音提问，也可以用 ✍️ 打字提问。', nospeech: '没听清。请再说一次，或用 ✍️ 打字提问。', verr: '语音识别已停止。请用 ✍️ 打字提问。', navAria: '前往其他会客厅', cont: '接上文', greet: '你好，我是向导 Byuri！这里是{tag}的{name}。可以语音提问，也可以打字哦！', greetHome: '你好，我是向导 Byuri！有疑问可以语音提问，也可以打字哦！', greetEtc: '你好，我是向导 Byuri！有疑问可以语音提问，也可以打字哦！', bead: '向导 Byuri 提问',
      ln: { crystal: ['水晶会客厅', '制作并装扮闪耀的15种语言3D名片的地方'], talk: ['对话会客厅', '让24小时多语言客服一直在线的地方'], logo: ['标志会客厅', '更换标志颜色并保存3D动效的地方'], friends: ['好友会客厅', '用VIP通行证抢先体验3款新品的地方'], check: ['报告会客厅', '一眼体检您的品牌与社交媒体账号的地方'], deals: ['伙伴会客厅', '一起宣传、一起分收益的地方'], view: ['标志会客厅 · 保管箱', '随时更换标志颜色并领取高清PNG的地方'] } },

    es: { mic: 'Preguntar hablando', talk: '● En conversación · Toca para parar', type: 'Escribir', listening: 'Escuchando… adelante', nosupport: 'Este navegador no permite preguntar por voz. Usa ✍️ Escribir.', denied: 'Permite el micrófono para preguntar por voz o usa ✍️ Escribir.', nospeech: 'No te escuché bien. Repítelo o usa ✍️ Escribir.', verr: 'El reconocimiento de voz se detuvo. Usa ✍️ Escribir.', navAria: 'Ir a otra sala', cont: 'Continuando', greet: '¡Hola! Soy Byuri, tu guía. Este es la {name}: {tag}. ¡Pregunta hablando o escribiendo!', greetHome: '¡Hola! Soy Byuri, tu guía. ¡Pregunta hablando o escribiendo!', greetEtc: '¡Hola! Soy Byuri, tu guía. ¡Pregunta hablando o escribiendo!', bead: 'Preguntar a Byuri',
      ln: { crystal: ['Sala Cristal', 'Donde creas y personalizas una brillante tarjeta digital 3D en 15 idiomas'], talk: ['Sala de Chat', 'Donde tu asistente multilingüe 24 h permanece encendido'], logo: ['Sala de Logos', 'Donde cambias el color de tu logo y guardas su animación 3D'], friends: ['Sala de Amigos', 'Donde pruebas primero los 3 productos nuevos con un pase VIP'], check: ['Sala de Informes', 'Donde revisas tu marca y tus redes de un vistazo'], deals: ['Sala de Socios', 'Donde difundimos juntos y compartimos los ingresos'], view: ['Baúl de la Sala de Logos', 'Donde vuelves a cambiar el color de tu logo y descargas el PNG en alta calidad'] } },

    fr: { mic: 'Demander à la voix', talk: '● En conversation · Touchez pour arrêter', type: 'Écrire', listening: 'J’écoute… allez-y', nosupport: 'Ce navigateur ne permet pas les questions vocales. Utilisez ✍️ Écrire.', denied: 'Autorisez le micro pour demander à la voix, ou utilisez ✍️ Écrire.', nospeech: 'Je n’ai pas bien entendu. Répétez ou utilisez ✍️ Écrire.', verr: 'La reconnaissance vocale s’est arrêtée. Utilisez ✍️ Écrire.', navAria: 'Aller à un autre salon', cont: 'Suite', greet: 'Bonjour, je suis Byuri, votre guide ! Voici le {name} — {tag}. Posez votre question à la voix ou par écrit !', greetHome: 'Bonjour, je suis Byuri, votre guide ! Posez votre question à la voix ou par écrit !', greetEtc: 'Bonjour, je suis Byuri, votre guide ! Posez votre question à la voix ou par écrit !', bead: 'Demander à Byuri',
      ln: { crystal: ['Salon Cristal', 'Là où vous créez et personnalisez une carte de visite 3D éclatante en 15 langues'], talk: ['Salon Discussion', 'Là où votre assistant multilingue 24 h/24 reste allumé'], logo: ['Salon Logo', 'Là où vous changez la couleur de votre logo et gardez son animation 3D'], friends: ['Salon Amis', 'Là où vous essayez d’abord les 3 nouveaux produits avec un pass VIP'], check: ['Salon Rapport', 'Là où votre marque et vos réseaux sociaux sont vérifiés en un coup d’œil'], deals: ['Salon Partenaires', 'Là où nous faisons connaître ensemble et partageons les revenus'], view: ['Coffre du Salon Logo', 'Là où vous changez encore la couleur de votre logo et téléchargez le PNG haute définition'] } },

    hi: { mic: 'बोलकर पूछें', talk: '● बातचीत जारी · बंद करने के लिए दबाएँ', type: 'लिखकर पूछें', listening: 'सुन रही हूँ… बोलिए', nosupport: 'इस ब्राउज़र में आवाज़ से पूछना उपलब्ध नहीं है। ✍️ लिखकर पूछें इस्तेमाल करें।', denied: 'माइक्रोफ़ोन की अनुमति दें तो आवाज़ से पूछ सकते हैं, या ✍️ लिखकर पूछें।', nospeech: 'ठीक से सुनाई नहीं दिया। दोबारा बोलिए या ✍️ लिखकर पूछें।', verr: 'आवाज़ सुनना रुक गया। कृपया ✍️ लिखकर पूछें।', navAria: 'दूसरे लाउंज पर जाएँ', cont: 'आगे', greet: 'नमस्ते, मैं आपकी गाइड ब्युरी हूँ! यह है {name} — {tag}। बोलकर पूछें या लिखकर पूछें!', greetHome: 'नमस्ते, मैं आपकी गाइड ब्युरी हूँ! कुछ भी पूछें — बोलकर या लिखकर!', greetEtc: 'नमस्ते, मैं आपकी गाइड ब्युरी हूँ! कुछ भी पूछें — बोलकर या लिखकर!', bead: 'गाइड ब्युरी से पूछें',
      ln: { crystal: ['क्रिस्टल लाउंज', 'जहाँ आप चमकदार 15-भाषा वाला 3D डिजिटल कार्ड बनाते और सजाते हैं'], talk: ['टॉक लाउंज', 'जहाँ आपका 24 घंटे का बहुभाषी सहायक हमेशा चालू रहता है'], logo: ['लोगो लाउंज', 'जहाँ आप अपने लोगो का रंग बदलते हैं और उसकी 3D मोशन भी सहेजते हैं'], friends: ['फ्रेंड्स लाउंज', 'जहाँ आप VIP पास से तीनों नए उत्पाद पहले आज़माते हैं'], check: ['रिपोर्ट लाउंज', 'जहाँ आपके ब्रांड और सोशल मीडिया की एक नज़र में जाँच होती है'], deals: ['पार्टनर लाउंज', 'जहाँ हम साथ मिलकर प्रचार करते हैं और आय साझा करते हैं'], view: ['लोगो लाउंज तिजोरी', 'जहाँ आप लोगो का रंग कभी भी बदलकर HD PNG डाउनलोड करते हैं'] } },

    de: { mic: 'Per Sprache fragen', talk: '● Im Gespräch · Zum Beenden tippen', type: 'Schreiben', listening: 'Ich höre zu… sprechen Sie', nosupport: 'Sprachfragen sind in diesem Browser nicht verfügbar. Bitte ✍️ Schreiben nutzen.', denied: 'Bitte das Mikrofon erlauben oder ✍️ Schreiben nutzen.', nospeech: 'Das war nicht klar. Bitte noch einmal sprechen oder ✍️ Schreiben nutzen.', verr: 'Die Spracherkennung wurde beendet. Bitte ✍️ Schreiben nutzen.', navAria: 'Zu einer anderen Lounge wechseln', cont: 'Weiter', greet: 'Hallo, ich bin Byuri, deine Begleitung! Hier ist {name} — {tag}. Frag per Sprache oder schreib es!', greetHome: 'Hallo, ich bin Byuri, deine Begleitung! Frag per Sprache oder schreib es!', greetEtc: 'Hallo, ich bin Byuri, deine Begleitung! Frag per Sprache oder schreib es!', bead: 'Byuri fragen',
      ln: { crystal: ['Kristall-Lounge', 'Dort erstellst und gestaltest du eine glänzende 3D-Digitalkarte in 15 Sprachen'], talk: ['Talk-Lounge', 'Wo dein mehrsprachiger Assistent rund um die Uhr eingeschaltet bleibt'], logo: ['Logo-Lounge', 'Wo du die Farbe deines Logos änderst und seine 3D-Bewegung aufbewahrst'], friends: ['Friends-Lounge', 'Wo du mit einem VIP-Pass zuerst alle 3 neuen Produkte testest'], check: ['Report-Lounge', 'Wo deine Marke und deine Kanäle auf einen Blick geprüft werden'], deals: ['Partner-Lounge', 'Wo wir gemeinsam bekannt machen und die Einnahmen teilen'], view: ['Logo-Lounge-Tresor', 'Wo du die Farbe deines Logos jederzeit änderst und das HD-PNG herunterlädst'] } },

    ar: { mic: 'اسأل بالصوت', talk: '● في المحادثة · اضغط للإيقاف', type: 'اكتب سؤالك', listening: 'أستمع… تفضّل', nosupport: 'السؤال الصوتي غير متاح في هذا المتصفح. استخدم ✍️ اكتب سؤالك.', denied: 'اسمح بالمايكروفون لتسأل بالصوت، أو استخدم ✍️ اكتب سؤالك.', nospeech: 'لم أسمع جيدًا. أعد المحاولة أو استخدم ✍️ اكتب سؤالك.', verr: 'توقف الاستماع الصوتي. يرجى استخدام ✍️ اكتب سؤالك.', navAria: 'الانتقال إلى صالة أخرى', cont: 'تكملة', greet: 'مرحبًا، أنا بيوري مرشدتك! هذه {name} — {tag}. اسأل صوتيًا أو اكتب سؤالك!', greetHome: 'مرحبًا، أنا بيوري مرشدتك! اسأل صوتيًا أو اكتب سؤالك!', greetEtc: 'مرحبًا، أنا بيوري مرشدتك! اسأل صوتيًا أو اكتب سؤالك!', bead: 'اسأل المرشدة بيوري',
      ln: { crystal: ['صالة الكريستال', 'هنا تُنشئ بطاقة رقمية ثلاثية الأبعاد متلألئة بـ15 لغة وتُنسّقها'], talk: ['صالة المحادثة', 'هنا يبقى مساعدك متعدد اللغات على مدار الساعة قيد التشغيل'], logo: ['صالة الشعار', 'هنا تغيّر لون شعارك وتحفظ حركته ثلاثية الأبعاد'], friends: ['صالة الأصدقاء', 'هنا تجرّب المنتجات الثلاثة الجديدة أولًا ببطاقة VIP'], check: ['صالة التقرير', 'هنا تُفحص علامتك التجارية وحساباتك في لمحة'], deals: ['صالة الشركاء', 'هنا نُعرّف معًا ونتقاسم الأرباح'], view: ['خزانة صالة الشعار', 'هنا تغيّر لون شعارك وقتما تشاء وتحمّل PNG بجودة عالية'] } },

    pt: { mic: 'Perguntar por voz', talk: '● Em conversa · Toque para encerrar', type: 'Escrever', listening: 'Ouvindo… pode falar', nosupport: 'Este navegador não permite perguntas por voz. Use ✍️ Escrever.', denied: 'Permita o microfone para perguntar por voz ou use ✍️ Escrever.', nospeech: 'Não ouvi bem. Repita ou use ✍️ Escrever.', verr: 'O reconhecimento de voz parou. Use ✍️ Escrever.', navAria: 'Ir para outra sala', cont: 'Continuando', greet: 'Olá, sou a Byuri, sua guia! Aqui é {name} — {tag}. Pergunte por voz ou por escrito!', greetHome: 'Olá, sou a Byuri, sua guia! Pergunte por voz ou por escrito!', greetEtc: 'Olá, sou a Byuri, sua guia! Pergunte por voz ou por escrito!', bead: 'Perguntar à Byuri',
      ln: { crystal: ['Sala Cristal', 'Onde você cria e personaliza um cartão digital 3D brilhante em 15 idiomas'], talk: ['Sala de Conversa', 'Onde seu atendente multilíngue 24 h fica sempre ligado'], logo: ['Sala do Logo', 'Onde você troca a cor do seu logo e guarda sua animação 3D'], friends: ['Sala dos Amigos', 'Onde você experimenta primeiro os 3 produtos novos com um passe VIP'], check: ['Sala do Relatório', 'Onde sua marca e suas redes são verificadas de relance'], deals: ['Sala dos Parceiros', 'Onde divulgamos juntos e compartilhamos a receita'], view: ['Cofre da Sala do Logo', 'Onde você troca a cor do logo de novo e baixa o PNG em alta qualidade'] } },

    it: { mic: 'Chiedi a voce', talk: '● In conversazione · Tocca per fermare', type: 'Scrivi', listening: 'Sto ascoltando… dimmi', nosupport: 'In questo browser le domande vocali non sono disponibili. Usa ✍️ Scrivi.', denied: 'Consenti il microfono per chiedere a voce, oppure usa ✍️ Scrivi.', nospeech: 'Non ho sentito bene. Ripeti o usa ✍️ Scrivi.', verr: 'Il riconoscimento vocale si è fermato. Usa ✍️ Scrivi.', navAria: 'Vai a un’altra lounge', cont: 'Continua', greet: 'Ciao, sono Byuri, la tua guida! Questa è la {name} — {tag}. Chiedi a voce o scrivendo!', greetHome: 'Ciao, sono Byuri, la tua guida! Chiedi a voce o scrivendo!', greetEtc: 'Ciao, sono Byuri, la tua guida! Chiedi a voce o scrivendo!', bead: 'Chiedi a Byuri',
      ln: { crystal: ['Lounge Cristallo', 'Dove crei e personalizzi un brillante biglietto da visita digitale 3D in 15 lingue'], talk: ['Lounge Chat', 'Dove il tuo assistente multilingue 24 ore su 24 resta acceso'], logo: ['Lounge Logo', 'Dove cambi il colore del tuo logo e conservi la sua animazione 3D'], friends: ['Lounge Amici', 'Dove provi prima i 3 nuovi prodotti con un pass VIP'], check: ['Lounge Report', 'Dove il tuo brand e i tuoi social vengono controllati a colpo d’occhio'], deals: ['Lounge Partner', 'Dove facciamo conoscere insieme e condividiamo i ricavi'], view: ['Cassaforte del Lounge Logo', 'Dove cambi di nuovo il colore del logo e scarichi il PNG ad alta qualità'] } },

    th: { mic: 'ถามด้วยเสียง', talk: '● กำลังคุย · แตะเพื่อหยุด', type: 'พิมพ์ถาม', listening: 'กำลังฟัง… พูดได้เลย', nosupport: 'เบราว์เซอร์นี้ใช้การถามด้วยเสียงไม่ได้ กรุณาใช้ ✍️ พิมพ์ถาม', denied: 'อนุญาตไมโครโฟนเพื่อถามด้วยเสียง หรือใช้ ✍️ พิมพ์ถาม', nospeech: 'ฟังไม่ชัดค่ะ ลองพูดอีกครั้งหรือใช้ ✍️ พิมพ์ถาม', verr: 'การฟังเสียงหยุดไปแล้ว กรุณาใช้ ✍️ พิมพ์ถาม', navAria: 'ไปเลานจ์อื่น', cont: 'ต่อจากเดิม', greet: 'สวัสดี ฉันคือบยูรี ไกด์ของคุณ! นี่คือ {name} — {tag} ถามด้วยเสียงหรือพิมพ์ก็ได้!', greetHome: 'สวัสดี ฉันคือบยูรี ไกด์ของคุณ! ถามด้วยเสียงหรือพิมพ์ก็ได้!', greetEtc: 'สวัสดี ฉันคือบยูรี ไกด์ของคุณ! ถามด้วยเสียงหรือพิมพ์ก็ได้!', bead: 'ถามไกด์บยูรี',
      ln: { crystal: ['คริสตัลเลานจ์', 'ที่สำหรับสร้างและตกแต่งนามบัตรดิจิทัล 3D 15 ภาษาให้เปล่งประกาย'], talk: ['ทอล์กเลานจ์', 'ที่ที่ผู้ช่วยหลายภาษาของคุณเปิดตลอด 24 ชั่วโมง'], logo: ['โลโก้เลานจ์', 'ที่สำหรับเปลี่ยนสีโลโก้และเก็บเอฟเฟกต์ 3D ไว้'], friends: ['เฟรนด์สเลานจ์', 'ที่สำหรับลองสินค้าใหม่ทั้ง 3 อย่างก่อนใครด้วยบัตร VIP'], check: ['รีพอร์ตเลานจ์', 'ที่สำหรับตรวจแบรนด์และโซเชียลของคุณได้ในพริบตา'], deals: ['พาร์ตเนอร์เลานจ์', 'ที่สำหรับช่วยกันบอกต่อและแบ่งรายได้'], view: ['ตู้เก็บโลโก้เลานจ์', 'ที่สำหรับเปลี่ยนสีโลโก้อีกครั้งและดาวน์โหลด PNG คุณภาพสูง'] } },

    id: { mic: 'Tanya dengan suara', talk: '● Sedang mengobrol · Ketuk untuk berhenti', type: 'Tulis saja', listening: 'Mendengarkan… silakan', nosupport: 'Browser ini tidak mendukung pertanyaan suara. Gunakan ✍️ Tulis saja.', denied: 'Izinkan mikrofon untuk bertanya dengan suara, atau gunakan ✍️ Tulis saja.', nospeech: 'Kurang terdengar. Coba ulangi atau gunakan ✍️ Tulis saja.', verr: 'Pendengaran suara berhenti. Gunakan ✍️ Tulis saja.', navAria: 'Pindah ke lounge lain', cont: 'Lanjutan', greet: 'Halo, saya Byuri, pemandu Anda! Ini {name} — {tag}. Tanya dengan suara atau tulis saja!', greetHome: 'Halo, saya Byuri, pemandu Anda! Tanya dengan suara atau tulis saja!', greetEtc: 'Halo, saya Byuri, pemandu Anda! Tanya dengan suara atau tulis saja!', bead: 'Tanya pemandu Byuri',
      ln: { crystal: ['Lounge Kristal', 'Tempat membuat dan menghias kartu nama digital 3D 15 bahasa yang berkilau'], talk: ['Lounge Obrolan', 'Tempat asisten multibahasa 24 jam Anda selalu menyala'], logo: ['Lounge Logo', 'Tempat mengganti warna logo dan menyimpan animasi 3D-nya'], friends: ['Lounge Teman', 'Tempat mencoba ketiga produk baru lebih dulu dengan pas VIP'], check: ['Lounge Laporan', 'Tempat merek dan media sosial Anda diperiksa sekilas'], deals: ['Lounge Mitra', 'Tempat bersama memperkenalkan dan berbagi pendapatan'], view: ['Brankas Lounge Logo', 'Tempat mengganti warna logo lagi dan mengunduh PNG berkualitas tinggi'] } },

    vi: { mic: 'Hỏi bằng giọng nói', talk: '● Đang trò chuyện · Nhấn để dừng', type: 'Viết câu hỏi', listening: 'Đang nghe… mời bạn nói', nosupport: 'Trình duyệt này không hỗ trợ hỏi bằng giọng nói. Hãy dùng ✍️ Viết câu hỏi.', denied: 'Hãy cho phép micro để hỏi bằng giọng nói, hoặc dùng ✍️ Viết câu hỏi.', nospeech: 'Chưa nghe rõ. Hãy nói lại hoặc dùng ✍️ Viết câu hỏi.', verr: 'Nhận giọng nói đã dừng. Hãy dùng ✍️ Viết câu hỏi.', navAria: 'Chuyển sang phòng chờ khác', cont: 'Tiếp tục', greet: 'Xin chào, tôi là Byuri, hướng dẫn viên của bạn! Đây là {name} — {tag}. Hỏi bằng giọng nói hoặc viết ra nhé!', greetHome: 'Xin chào, tôi là Byuri, hướng dẫn viên của bạn! Hỏi bằng giọng nói hoặc viết ra nhé!', greetEtc: 'Xin chào, tôi là Byuri, hướng dẫn viên của bạn! Hỏi bằng giọng nói hoặc viết ra nhé!', bead: 'Hỏi hướng dẫn viên Byuri',
      ln: { crystal: ['Phòng chờ Pha lê', 'Nơi bạn tạo và trang trí danh thiếp số 3D 15 ngôn ngữ lấp lánh'], talk: ['Phòng chờ Trò chuyện', 'Nơi trợ lý đa ngôn ngữ 24/7 của bạn luôn bật'], logo: ['Phòng chờ Logo', 'Nơi bạn đổi màu logo và lưu cả chuyển động 3D'], friends: ['Phòng chờ Bạn bè', 'Nơi bạn trải nghiệm trước cả 3 sản phẩm mới bằng thẻ VIP'], check: ['Phòng chờ Báo cáo', 'Nơi thương hiệu và mạng xã hội của bạn được kiểm tra trong nháy mắt'], deals: ['Phòng chờ Đối tác', 'Nơi cùng lan tỏa và chia sẻ doanh thu'], view: ['Kho Phòng chờ Logo', 'Nơi bạn đổi lại màu logo và tải PNG chất lượng cao'] } },

    nl: { mic: 'Vraag met je stem', talk: '● In gesprek · Tik om te stoppen', type: 'Typ het', listening: 'Ik luister… ga je gang', nosupport: 'Spraakvragen werken niet in deze browser. Gebruik ✍️ Typ het.', denied: 'Sta de microfoon toe om met je stem te vragen, of gebruik ✍️ Typ het.', nospeech: 'Dat verstond ik niet. Zeg het nog eens of gebruik ✍️ Typ het.', verr: 'Spraakherkenning is gestopt. Gebruik ✍️ Typ het.', navAria: 'Naar een andere lounge', cont: 'Verder', greet: 'Hoi, ik ben Byuri, je gids! Dit is de {name} — {tag}. Vraag het met je stem of typ het!', greetHome: 'Hoi, ik ben Byuri, je gids! Vraag het met je stem of typ het!', greetEtc: 'Hoi, ik ben Byuri, je gids! Vraag het met je stem of typ het!', bead: 'Byuri vragen',
      ln: { crystal: ['Kristal Lounge', 'Waar je een glanzende 3D-digitale kaart in 15 talen maakt en aankleedt'], talk: ['Talk Lounge', 'Waar je meertalige assistent 24/7 aan blijft staan'], logo: ['Logo Lounge', 'Waar je de kleur van je logo verandert en de 3D-beweging bewaart'], friends: ['Friends Lounge', 'Waar je met een VIP-pas als eerste alle 3 nieuwe producten probeert'], check: ['Rapport Lounge', 'Waar je merk en socials in één oogopslag worden doorgelicht'], deals: ['Partner Lounge', 'Waar we samen bekendheid geven en de opbrengst delen'], view: ['Kluis van de Logo Lounge', 'Waar je de kleur van je logo opnieuw kiest en de HD-PNG downloadt'] } }
  };

  /* 톡 라운지 상단 VIP 안내 바 — 「0원 선물」 예전 표현을 「VIP 이용권」 톤으로 (15개국어) */
  var VIP_LINK = {
    ko: '🎟️ VIP 이용권 · 내 채팅 링크 바로 발급받기',
    en: '🎟️ VIP pass · Get my chat link instantly',
    ja: '🎟️ VIPパス · マイチャットリンクをすぐ発行',
    zh: '🎟️ VIP通行证 · 立即领取我的聊天链接',
    es: '🎟️ Pase VIP · Obtener mi enlace de chat al instante',
    fr: '🎟️ Pass VIP · Obtenir mon lien de chat immédiatement',
    hi: '🎟️ VIP पास · मेरा चैट लिंक तुरंत पाएँ',
    de: '🎟️ VIP-Pass · Meinen Chat-Link sofort erhalten',
    ar: '🎟️ بطاقة VIP · احصل على رابط محادثتي فورًا',
    pt: '🎟️ Passe VIP · Receber meu link de chat na hora',
    it: '🎟️ Pass VIP · Ottieni subito il link della mia chat',
    th: '🎟️ บัตร VIP · รับลิงก์แชทของฉันทันที',
    id: '🎟️ Pas VIP · Dapatkan tautan obrolan saya sekarang',
    vi: '🎟️ Thẻ VIP · Nhận ngay liên kết trò chuyện của tôi',
    nl: '🎟️ VIP-pas · Ontvang direct mijn chatlink'
  };

  /* 정문(/) 상단 연말 행사 1줄 배너 — /friends/ 연결 (15개국어) */
  var HOME_BANNER = {
    ko: '🎁 연말 「친구」 VIP 이용권 — 오늘 자정(12/31)까지 신상 3종 모두 0원 · 프렌즈 라운지 →',
    en: '🎁 Year-end “Friend” VIP pass — all 3 new products ₩0 until midnight tonight (12/31) · Friends Lounge →',
    ja: '🎁 年末「友達」VIPパス — 今日の深夜0時(12/31)まで新商品3種すべて0円 · フレンズラウンジ →',
    zh: '🎁 年末「好友」VIP通行证 — 今晚午夜(12/31)前 3 款新品全部 0 元 · 好友会客厅 →',
    es: '🎁 Pase VIP «Amigo» de fin de año — los 3 productos nuevos a ₩0 hasta la medianoche de hoy (31/12) · Sala de Amigos →',
    fr: '🎁 Pass VIP « Ami » de fin d’année — les 3 nouveaux produits à 0 ₩ jusqu’à minuit ce soir (31/12) · Salon Amis →',
    hi: '🎁 साल के अंत का “दोस्त” VIP पास — आज आधी रात (12/31) तक तीनों नए उत्पाद ₩0 · फ्रेंड्स लाउंज →',
    de: '🎁 Jahresend-„Freunde“-VIP-Pass — alle 3 neuen Produkte ₩0 bis heute Mitternacht (31.12.) · Friends-Lounge →',
    ar: '🎁 بطاقة VIP «صديق» لنهاية العام — المنتجات الثلاثة الجديدة بـ0 وون حتى منتصف ليلة اليوم (31/12) · صالة الأصدقاء →',
    pt: '🎁 Passe VIP “Amigo” de fim de ano — os 3 produtos novos por ₩0 até a meia-noite de hoje (31/12) · Sala dos Amigos →',
    it: '🎁 Pass VIP “Amico” di fine anno — tutti e 3 i nuovi prodotti a ₩0 fino alla mezzanotte di oggi (31/12) · Lounge Amici →',
    th: '🎁 บัตร VIP “เพื่อน” สิ้นปี — สินค้าใหม่ทั้ง 3 อย่าง ₩0 ถึงเที่ยงคืนวันนี้ (31/12) · เฟรนด์สเลานจ์ →',
    id: '🎁 Pas VIP “Teman” akhir tahun — ketiga produk baru ₩0 hingga tengah malam nanti (31/12) · Lounge Teman →',
    vi: '🎁 Thẻ VIP “Bạn bè” cuối năm — cả 3 sản phẩm mới đều ₩0 đến nửa đêm hôm nay (31/12) · Phòng chờ Bạn bè →',
    nl: '🎁 Eindejaars-„Vrienden“-VIP-pas — alle 3 nieuwe producten ₩0 tot middernacht vannacht (31/12) · Friends Lounge →'
  };

  /* 2026-12-31 · 뮤즈 P0 3차 — /crystal/ · /talk/ · /logo/ 첫 화면 상단 얇은 0원 행사 배너 (15개국어) */
  var PAGE_BANNER = {
    ko: '🎁 오늘 자정까지 · 암호 「친구」 입력 시 0원 →',
    en: '🎁 Until midnight · codeword 「친구」 → ₩0',
    ja: '🎁 今日の深夜0時まで · 合言葉「친구」で0円 →',
    zh: '🎁 今晚午夜前 · 输入暗号「친구」→ 0元 →',
    es: '🎁 Hasta medianoche · clave 「친구」 → ₩0',
    fr: '🎁 Jusqu’à minuit ce soir · code 「친구」 → 0 ₩',
    hi: '🎁 आज आधी रात तक · कोडवर्ड 「친구」 → ₩0',
    de: '🎁 Bis Mitternacht · Kennwort 「친구」 → ₩0',
    ar: '🎁 حتى منتصف الليلة · الرمز 「친구」 → 0 وون',
    pt: '🎁 Até à meia-noite · senha 「친구」 → ₩0',
    it: '🎁 Fino a mezzanotte · codice 「친구」 → ₩0',
    th: '🎁 ถึงเที่ยงคืนวันนี้ · ใส่รหัส「친구」รับ 0 วอน →',
    id: '🎁 Hingga tengah malam · kode 「친구」 → ₩0',
    vi: '🎁 Đến nửa đêm nay · mật danh 「친구」 → ₩0',
    nl: '🎁 Tot middernacht · wachtwoord 「친구」 → ₩0'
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
    '#sechatPanel .sechat-head .sechat-hav{background:url("/assets/byuri-mascot-128.webp") center/cover no-repeat !important;color:transparent !important;font-size:0 !important;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.55)}',
    '#sechatPanel .sechat-head .sechat-hav img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;pointer-events:none}',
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
    '.sel-pbanner{display:block;box-sizing:border-box;width:100%;max-width:100%;margin:0 0 8px;padding:7px 12px;border-radius:999px;background:linear-gradient(135deg,#FFF3CE,#FFE29A);color:#5B4408;font:800 12px/1.35 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;text-decoration:none;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;word-break:keep-all;box-shadow:0 4px 12px rgba(120,90,10,.16);border:1px solid rgba(190,150,40,.42)}',
    '.sel-pbanner:active{transform:scale(.99)}',
    'main.wrap > .sel-pbanner{margin:8px 12px 2px;width:calc(100% - 24px)}',
    '#app > .sel-pbanner{margin:6px auto 4px;width:calc(100% - 20px);flex:0 0 auto}',
    'html[dir="rtl"] .sel-pbanner{direction:rtl}',
    /* 한 화면(풀스크린) 명함 모드에서는 100dvh 정렬을 지키기 위해 배너를 접는다 */
    'html[data-layout="full"] .sel-pbanner{display:none !important}',
    /* 별이 패널을 열면 40px 구슬 위로 패널을 올린다 — 구슬이 보내기 버튼을 가리지 않게 */
    'html body #sechatRoot:has(#sechatFab[aria-expanded="true"]) .sechat-panel{bottom:calc(var(--sel-bead-b,16px) + 46px) !important;max-height:calc(100dvh - var(--sel-bead-b,16px) - 64px) !important}',
    'html body #sechatRoot:has(#sechatFab[aria-expanded="true"]) .sechat-nudge{display:none !important}',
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
          /* 2026-12-31 · 뮤즈 P0 3차 — 맨 위 0원 행사 배너(#selPageBanner)가 있으면 라운지 머리글은 그 아래로 */
          var pbb = document.getElementById('selPageBanner');
          if (pbb && pbb.parentNode === m) m.insertBefore(el, pbb.nextSibling);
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
    el.innerHTML = '<p class="sel-lounge-kick">SHORTS EVOLVE · LOUNGE</p>' +
      '<p class="sel-lounge-name"><span class="em" aria-hidden="true">' + EMO[LOUNGE] + '</span>' + esc(ln[0]) + '</p>' +
      '<p class="sel-lounge-sub">' + esc(ln[1]) + '</p>' + nav;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  /* ─────────────────────────── 별이 패널 버튼 2개 주입 ─────────────────────────── */
  function injectVoiceBar() {
    var foot = document.querySelector('#sechatPanel .sechat-foot');
    if (!foot) return;
    if (document.getElementById('selVoice')) { paintVoiceBar(); return; }
    var bar = document.createElement('div'); bar.className = 'sel-voice'; bar.id = 'selVoice'; bar.setAttribute('role', 'group');
    bar.innerHTML = '<button type="button" class="sel-vbtn sel-vbtn-mic" id="selMicBtn" aria-pressed="false"><span aria-hidden="true">🎤</span> <b></b></button>' +
                    '<button type="button" class="sel-vbtn sel-vbtn-type" id="selTypeBtn"><span aria-hidden="true">✍️</span> <b></b></button>';
    var tip = document.createElement('div'); tip.className = 'sel-tip'; tip.id = 'selTip'; tip.setAttribute('role', 'status'); tip.setAttribute('aria-live', 'polite');
    foot.insertBefore(tip, foot.firstChild);
    foot.insertBefore(bar, foot.firstChild);
    paintVoiceBar();
    bar.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('button') : null; if (!t) return;
      if (t.id === 'selMicBtn') startVoice(); else { stopVoice(); setTip(''); focusInput(); }
    });
  }
  function paintVoiceBar() {
    var d = T();
    var ty = document.getElementById('selTypeBtn');
    if (ty) { ty.querySelector('b').textContent = d.type; ty.setAttribute('aria-label', d.type); }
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
    hideSayIfModal();
    paintChatAvatar();
    applyBeadBottom();
    applyTitlePrefix();
    patchTalkBanner();
    polishFriends();
    if (panel() && !document.getElementById('selVoice')) { injectVoiceBar(); paintContinuity(); }
    if (voiceMode && !isPanelOpen()) stopVoice();
    var openNow = isPanelOpen();
    var b = document.getElementById('selBead');
    if (b) b.classList.toggle('is-open', openNow);
    /* :has() 를 지원하지 않는 브러우저용 대체 — 열려 있을 때만 패널을 구슬 위로 */
    var pn = panel();
    if (pn) {
      if (openNow) {
        if (pn.style.bottom !== 'var(--sel-bead-b,16px)' || true) {
          try { pn.style.setProperty('bottom', 'calc(var(--sel-bead-b,16px) + 46px)', 'important'); } catch (e) {}
        }
      } else if (pn.style.bottom) { try { pn.style.removeProperty('bottom'); } catch (e) {} }
    }
    SS.set('sel_open', openNow ? '1' : '0');
    if (openNow) snapshotLast();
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
    paintLoungeHead(); paintVoiceBar(); paintBead(); applyTitlePrefix(); patchTalkBanner();
    if (document.getElementById('selSay') && document.getElementById('selSay').classList.contains('on')) {
      document.getElementById('selSay').textContent = greetingText();
    }
  }

  function init() {
    injectCss();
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
    // 세션 연속성: 직전에 패널을 열어 두고 떠났다면 다시 열어 준다
    if (SS.get('sel_open') === '1') {
      var tries = 0;
      var iv = setInterval(function () {
        tries++;
        if (fab() && !isPanelOpen()) { try { fab().click(); } catch (e) {} }
        if (isPanelOpen() || tries > 12) clearInterval(iv);
      }, 300);
    }
    try { coachInit(); } catch (e) {}
  }

  function runWhenReady() {
    paintLoungeHead(); paintChatAvatar();
    setTimeout(function () { injectVoiceBar(); paintContinuity(); applyBeadBottom(); showGreeting(false); }, 700);
    setTimeout(function () { injectVoiceBar(); paintContinuity(); applyBeadBottom(); }, 1800);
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

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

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
    mood: function (m, tip) { coachMood(m || 'guide', tip || null); }
  };
})();
