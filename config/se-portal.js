/*! se-portal.js — 🌌 다차원 포털 교차연동 (의도된 결핍 × 알맹이) · 2027-01-02
 *
 *  회장님 공식 승인(#156759 · #156762) 「유입 경로별 의도된 결핍 × 다차원 포털」 단일 진실 소스.
 *  · /crystal/ · /logo/ · /talk/ 세 세계가 서로 건너갈 때 '방금 고른 것'을 진짜로 들고 간다.
 *
 *  ① 첫 진입 세계 ............ localStorage 'se_entry_world' (crystal | logo | talk)
 *  ② 교차 이동 표시 .......... 모든 내부 라운지 링크(/crystal/ · /logo/ · /talk/)에 ?from=<현재세계> 자동 부착
 *                              (기존 쿼리 파라미터 보존 · #loungeNavBottom · 다리 배너 · 쇼케이스 링크 전부)
 *  ③ 건너온 손님에게만 열리는 포털 보물 (?from= 이 있을 때만 · 직접 온 손님은 결핍 유지 = 아무것도 안 보인다)
 *       /logo/?from=crystal  → 포털 도착 카드 1장 (이름·빛깔 자동 반영 + 5초 포털 감성 문구 + 5초 모션 미리보기)
 *       /crystal/?from=logo  → 포털 도착 카드 1장 (브랜드·빛깔 자동 프리필 + 만화·실사·3D 스타일 미니 카드 + 마법사 1/16)
 *       /talk/?from=crystal|logo → 1줄 포털 환영 알약 + 빛 구슬 테마 동기화
 *  ④ 들고 가는 실제 데이터 ... localStorage 'se_portal_data' = { name, role, theme, brand, person, ts }
 *       name  : 명함 이름(crystal) / 로고 브랜드명(logo)  — 서로의 입력칸에 실제로 채워진다
 *       role  : 직함(crystal)
 *       theme : 5색 구슬 테마 (light · deep · cream · pink · sapphire) — 도착 세계의 구슬이 실제로 눌린다
 *  ⑤ 15개국어(ko,en,ja,zh,es,fr,de,pt,ru,ar,hi,vi,th,id,tr + 사이트 it,nl) — html[lang] 을 따라간다
 *
 *  · 외부 API 0 · 가격 문구 0 · 없는 버튼 0 · 자동 변환 엔진이 없는 스타일은 「제작 신청 시 스타일 반영」으로 정직 표기
 *  · 이 파일 하나가 단일 진실 소스 — 페이지별 코드는 <script defer src="/config/se-portal.js"> 한 줄뿐
 */
(function () {
  'use strict';

  var WORLDS = ['crystal', 'logo', 'talk'];
  var K_ENTRY = 'se_entry_world';
  var K_DATA = 'se_portal_data';

  function worldOf(path) {
    if (!path) return '';
    if (/^\/crystal(\/|$)/.test(path)) return 'crystal';
    if (/^\/logo(\/|$)/.test(path)) return 'logo';
    if (/^\/talk(\/|$)/.test(path)) return 'talk';
    return '';
  }

  var WORLD = worldOf(location.pathname);
  if (!WORLD) return;

  /* ?from= 은 스크립트가 실행되는 바로 이 순간의 URL 에서 읽는다 (다른 스크립트가 history.replaceState 로 지우기 전에)
     · 테스트 때 ?from=crystal|logo|talk 만으로도 동작한다 */
  var FROM = '';
  try {
    var qf = String(new URLSearchParams(location.search).get('from') || '').toLowerCase().replace(/[^a-z]/g, '');
    if (WORLDS.indexOf(qf) > -1 && qf !== WORLD) FROM = qf;
  } catch (e) { FROM = ''; }

  /* ═══════════════════════════════════════════════════════════
     ① 5색 구슬 테마 — 세계를 건너도 같은 '빛'을 들고 간다
     canonical : light · deep · cream · pink · sapphire  (/logo/ · /talk/ 의 5색 구슬 이름)
     /crystal/ 의 5색 구슬 : light(민트 라이트) · deep(에메랄드) · cream(샴페인 골드) · pink(로즈 핑크) · crystal(투명 크리스탈)
       → crystal 의 'crystal'(딥 네이비 + 사파이어 빛)은 다른 방의 5번째 구슬 'sapphire'(사파이어 블루 · 딥 네이비)와
         빛깔이 같아 1:1 로 맞물린다 (crystal ↔ sapphire · light ↔ light · deep ↔ deep · cream ↔ cream · pink ↔ pink)
     ═══════════════════════════════════════════════════════════ */
  var THEME_CANON = ['light', 'deep', 'cream', 'pink', 'sapphire'];
  var TO_CANON = {
    crystal: { light: 'light', deep: 'deep', cream: 'cream', pink: 'pink', crystal: 'sapphire' },
    logo: { light: 'light', deep: 'deep', cream: 'cream', pink: 'pink', sapphire: 'sapphire' },
    talk: { light: 'light', deep: 'deep', cream: 'cream', pink: 'pink', sapphire: 'sapphire' }
  };
  var FROM_CANON = {
    crystal: { light: 'light', deep: 'deep', cream: 'cream', pink: 'pink', sapphire: 'crystal' },
    logo: { light: 'light', deep: 'deep', cream: 'cream', pink: 'pink', sapphire: 'sapphire' },
    talk: { light: 'light', deep: 'deep', cream: 'cream', pink: 'pink', sapphire: 'sapphire' }
  };

  /* ═══════════════════════════════════════════════════════════
     ② 15개국어 문장 (ko,en,ja,zh,es,fr,de,pt,ru,ar,hi,vi,th,id,tr + it,nl)
     ═══════════════════════════════════════════════════════════ */
  var I18N = {
    ko: {
      lAria: '포털 도착 안내', cAria: '포털 도착 안내', tAria: '포털 환영 안내',
      lTitle: '✨ 명함 세계에서 건너오셨네요',
      lSub: '방금 고른 이름·빛깔을 그대로 가져왔습니다.',
      lSubName: '방금 고른 이름 「{name}」·빛깔을 그대로 가져왔습니다.',
      lPortal: '당신은 새로운 세계로 넘어갈 수 있습니다 — 모델 · 배우 · 크리에이터의 문',
      lPreview: '🎬 5초 포털 미리보기',
      lBrandCta: '바로 내 브랜드 입히기',
      cTitle: '✨ 로고 세계에서 건너오셨네요',
      cSub: '방금 고른 브랜드·빛깔을 명함에 그대로 담았습니다.',
      cSubName: '방금 고른 브랜드 「{name}」·빛깔을 명함에 그대로 담았습니다.',
      cPrefill: '회사명에 「{name}」{j} 미리 채워 두었습니다.',
      cStyleH: '캐릭터 스타일',
      cStyle1: '만화', cStyle1d: '그려진 캐릭터',
      cStyle2: '실사', cStyle2d: '실제 얼굴 사진',
      cStyle3: '3D', cStyle3d: '입체 캐릭터',
      cNote: '제작 신청 시 스타일 반영',
      cCta: '✨ 이대로 내 명함 완성하기 →',
      tPill: '방금 만드신 브랜드로 24시간 다국어 상담 켜기'
    },
    en: {
      lAria: 'Portal arrival', cAria: 'Portal arrival', tAria: 'Portal welcome',
      lTitle: "✨ You've crossed over from the Card world",
      lSub: 'The name and color you just chose came with you.',
      lSubName: 'The name you just chose, “{name}”, and its color came with you.',
      lPortal: 'You can step into a new world — the door for models, actors, and creators',
      lPreview: '🎬 5-second portal preview',
      lBrandCta: 'Apply it to my brand now',
      cTitle: "✨ You've crossed over from the Logo world",
      cSub: 'The brand and color you just chose are already on your card.',
      cSubName: 'The brand you just chose, “{name}”, and its color are already on your card.',
      cPrefill: 'Company name pre-filled with “{name}”.',
      cStyleH: 'Character styles',
      cStyle1: 'Cartoon', cStyle1d: 'Drawn character',
      cStyle2: 'Photo', cStyle2d: 'Real face photo',
      cStyle3: '3D', cStyle3d: '3D character',
      cNote: 'Style is applied when you place the order',
      cCta: '✨ Finish my card like this →',
      tPill: '24/7 multilingual chat with your new brand'
    },
    ja: {
      lAria: 'ポータル到着のご案内', cAria: 'ポータル到着のご案内', tAria: 'ポータル歓迎のご案内',
      lTitle: '✨ 名刺の世界から来られましたね',
      lSub: '選んだばかりの名前と色をそのまま持ってきました。',
      lSubName: '選んだばかりの名前「{name}」と色をそのまま持ってきました。',
      lPortal: 'あなたは新しい世界へ踏み出せます — モデル・俳優・クリエイターの扉',
      lPreview: '🎬 5秒ポータルプレビュー',
      lBrandCta: 'すぐにマイブランドへ反映',
      cTitle: '✨ ロゴの世界から来られましたね',
      cSub: '選んだばかりのブランドと色を名刺にそのまま入れました。',
      cSubName: '選んだばかりのブランド「{name}」と色を名刺にそのまま入れました。',
      cPrefill: '会社名に「{name}」を先に入れておきました。',
      cStyleH: 'キャラクタースタイル',
      cStyle1: '漫画', cStyle1d: '描かれたキャラクター',
      cStyle2: '実写', cStyle2d: '実際の顔写真',
      cStyle3: '3D', cStyle3d: '立体キャラクター',
      cNote: 'スタイルは制作お申し込み時に反映されます',
      cCta: '✨ このまま名刺を完成させる →',
      tPill: 'いま作ったブランドで24時間多言語チャットをオンに'
    },
    zh: {
      lAria: '门户到达提示', cAria: '门户到达提示', tAria: '门户欢迎提示',
      lTitle: '✨ 您是从名片世界过来的',
      lSub: '您刚选好的名字和颜色，原样一起带过来了。',
      lSubName: '您刚选好的名字「{name}」和颜色，原样一起带过来了。',
      lPortal: '您可以走进一个新的世界 — 模特、演员、创作者之门',
      lPreview: '🎬 5秒门户预览',
      lBrandCta: '直接套用到我的品牌',
      cTitle: '✨ 您是从标志世界过来的',
      cSub: '您刚选好的品牌和颜色，已经原样放进名片。',
      cSubName: '您刚选好的品牌「{name}」和颜色，已经原样放进名片。',
      cPrefill: '公司名已预填「{name}」。',
      cStyleH: '角色风格',
      cStyle1: '漫画', cStyle1d: '手绘角色',
      cStyle2: '真人', cStyle2d: '真实面孔照片',
      cStyle3: '3D', cStyle3d: '立体角色',
      cNote: '风格在提交制作申请时体现',
      cCta: '✨ 就这样完成我的名片 →',
      tPill: '用刚做好的品牌开启24小时多语言咨询'
    },
    es: {
      lAria: 'Llegada al portal', cAria: 'Llegada al portal', tAria: 'Bienvenida al portal',
      lTitle: '✨ Ha llegado desde el mundo de la Tarjeta',
      lSub: 'El nombre y el color que acaba de elegir vinieron con usted.',
      lSubName: 'El nombre que acaba de elegir, «{name}», y su color vinieron con usted.',
      lPortal: 'Puede pasar a un nuevo mundo — la puerta de modelos, actores y creadores',
      lPreview: '🎬 Vista previa del portal de 5 segundos',
      lBrandCta: 'Aplicar ya a mi marca',
      cTitle: '✨ Ha llegado desde el mundo del Logotipo',
      cSub: 'La marca y el color que acaba de elegir ya están en su tarjeta.',
      cSubName: 'La marca que acaba de elegir, «{name}», y su color ya están en su tarjeta.',
      cPrefill: 'Nombre de la empresa rellenado con «{name}».',
      cStyleH: 'Estilos de personaje',
      cStyle1: 'Cómic', cStyle1d: 'Personaje dibujado',
      cStyle2: 'Foto', cStyle2d: 'Foto de rostro real',
      cStyle3: '3D', cStyle3d: 'Personaje 3D',
      cNote: 'El estilo se aplica al solicitar la producción',
      cCta: '✨ Terminar así mi tarjeta →',
      tPill: 'Atención multilingüe 24 h con tu nueva marca'
    },
    fr: {
      lAria: 'Arrivée au portail', cAria: 'Arrivée au portail', tAria: 'Bienvenue au portail',
      lTitle: '✨ Vous arrivez du monde de la Carte',
      lSub: 'Le nom et la couleur que vous venez de choisir sont venus avec vous.',
      lSubName: 'Le nom que vous venez de choisir, « {name} », et sa couleur sont venus avec vous.',
      lPortal: 'Vous pouvez passer dans un nouveau monde — la porte des mannequins, acteurs et créateurs',
      lPreview: '🎬 Aperçu du portail de 5 secondes',
      lBrandCta: 'Appliquer tout de suite à ma marque',
      cTitle: '✨ Vous arrivez du monde du Logo',
      cSub: 'La marque et la couleur que vous venez de choisir sont déjà sur votre carte.',
      cSubName: 'La marque que vous venez de choisir, « {name} », et sa couleur sont déjà sur votre carte.',
      cPrefill: "Nom de l'entreprise prérempli avec « {name} ».",
      cStyleH: 'Styles de personnage',
      cStyle1: 'Cartoon', cStyle1d: 'Personnage dessiné',
      cStyle2: 'Photo', cStyle2d: 'Photo de visage réel',
      cStyle3: '3D', cStyle3d: 'Personnage 3D',
      cNote: 'Le style est appliqué lors de la demande de création',
      cCta: '✨ Terminer ma carte ainsi →',
      tPill: 'Multilingue 24 h avec votre nouvelle marque'
    },
    de: {
      lAria: 'Portal-Ankunft', cAria: 'Portal-Ankunft', tAria: 'Portal-Willkommen',
      lTitle: '✨ Sie kommen aus der Welt der Karte',
      lSub: 'Name und Farbe, die Sie gerade gewählt haben, sind mitgekommen.',
      lSubName: 'Der Name, den Sie gerade gewählt haben – „{name}“ – und seine Farbe sind mitgekommen.',
      lPortal: 'Sie können in eine neue Welt treten — die Tür für Models, Schauspieler und Creator',
      lPreview: '🎬 5-Sekunden-Portalvorschau',
      lBrandCta: 'Jetzt auf meine Marke anwenden',
      cTitle: '✨ Sie kommen aus der Welt des Logos',
      cSub: 'Marke und Farbe, die Sie gerade gewählt haben, stehen schon auf Ihrer Karte.',
      cSubName: 'Die Marke, die Sie gerade gewählt haben – „{name}“ – und ihre Farbe stehen schon auf Ihrer Karte.',
      cPrefill: 'Firmenname mit „{name}“ vorausgefüllt.',
      cStyleH: 'Charakter-Stile',
      cStyle1: 'Comic', cStyle1d: 'Gezeichnete Figur',
      cStyle2: 'Foto', cStyle2d: 'Echtes Gesichtsfoto',
      cStyle3: '3D', cStyle3d: '3D-Figur',
      cNote: 'Der Stil wird bei der Bestellung umgesetzt',
      cCta: '✨ Meine Karte so fertigstellen →',
      tPill: '24/7 mehrsprachige Beratung mit Ihrer Marke'
    },
    pt: {
      lAria: 'Chegada ao portal', cAria: 'Chegada ao portal', tAria: 'Boas-vindas ao portal',
      lTitle: '✨ Você chegou do mundo do Cartão',
      lSub: 'O nome e a cor que você acabou de escolher vieram junto.',
      lSubName: 'O nome que você acabou de escolher, “{name}”, e a cor vieram junto.',
      lPortal: 'Você pode passar para um novo mundo — a porta de modelos, atores e criadores',
      lPreview: '🎬 Prévia do portal de 5 segundos',
      lBrandCta: 'Aplicar já na minha marca',
      cTitle: '✨ Você chegou do mundo do Logotipo',
      cSub: 'A marca e a cor que você acabou de escolher já estão no seu cartão.',
      cSubName: 'A marca que você acabou de escolher, “{name}”, e a cor já estão no seu cartão.',
      cPrefill: 'Nome da empresa preenchido com “{name}”.',
      cStyleH: 'Estilos de personagem',
      cStyle1: 'Cartum', cStyle1d: 'Personagem desenhado',
      cStyle2: 'Foto', cStyle2d: 'Foto de rosto real',
      cStyle3: '3D', cStyle3d: 'Personagem 3D',
      cNote: 'O estilo é aplicado ao solicitar a produção',
      cCta: '✨ Finalizar meu cartão assim →',
      tPill: 'Atendimento multilíngue 24 h com sua nova marca'
    },
    ru: {
      lAria: 'Прибытие в портал', cAria: 'Прибытие в портал', tAria: 'Приветствие портала',
      lTitle: '✨ Вы пришли из мира Визитки',
      lSub: 'Имя и цвет, которые вы только что выбрали, перешли вместе с вами.',
      lSubName: 'Имя, которое вы только что выбрали, — «{name}» — и его цвет перешли вместе с вами.',
      lPortal: 'Вы можете шагнуть в новый мир — дверь для моделей, актёров и креаторов',
      lPreview: '🎬 Превью портала на 5 секунд',
      lBrandCta: 'Сразу применить к моему бренду',
      cTitle: '✨ Вы пришли из мира Логотипа',
      cSub: 'Бренд и цвет, которые вы только что выбрали, уже на вашей визитке.',
      cSubName: 'Бренд, который вы только что выбрали, — «{name}» — и его цвет уже на вашей визитке.',
      cPrefill: 'Название компании заполнено: «{name}».',
      cStyleH: 'Стили персонажа',
      cStyle1: 'Мультфильм', cStyle1d: 'Нарисованный персонаж',
      cStyle2: 'Фото', cStyle2d: 'Фото реального лица',
      cStyle3: '3D', cStyle3d: '3D-персонаж',
      cNote: 'Стиль учитывается при оформлении заказа',
      cCta: '✨ Завершить мою визитку так →',
      tPill: 'Консультация 24/7 на всех языках с вашим брендом'
    },
    ar: {
      lAria: 'وصول البوابة', cAria: 'وصول البوابة', tAria: 'ترحيب البوابة',
      lTitle: '✨ لقد جئت من عالم البطاقة',
      lSub: 'الاسم واللون اللذان اخترتهما للتو جاءا معك كما هما.',
      lSubName: 'الاسم الذي اخترته للتو «{name}» ولونه جاءا معك كما هما.',
      lPortal: 'يمكنك أن تعبر إلى عالم جديد — باب العارضين والممثلين والمبدعين',
      lPreview: '🎬 معاينة البوابة لخمس ثوانٍ',
      lBrandCta: 'طبّق على علامتي الآن',
      cTitle: '✨ لقد جئت من عالم الشعار',
      cSub: 'العلامة واللون اللذان اخترتهما للتو أصبحا على بطاقتك كما هما.',
      cSubName: 'العلامة التي اخترتها للتو «{name}» ولونها أصبحا على بطاقتك كما هما.',
      cPrefill: 'تمت تعبئة اسم الشركة مسبقًا بـ «{name}».',
      cStyleH: 'أنماط الشخصية',
      cStyle1: 'كرتون', cStyle1d: 'شخصية مرسومة',
      cStyle2: 'صورة حقيقية', cStyle2d: 'صورة وجه حقيقي',
      cStyle3: '3D', cStyle3d: 'شخصية ثلاثية الأبعاد',
      cNote: 'يُطبَّق النمط عند طلب التصنيع',
      cCta: '✨ أكمل بطاقتي هكذا →',
      tPill: 'استشارة متعددة اللغات 24 ساعة بعلامتك الجديدة'
    },
    hi: {
      lAria: 'पोर्टल आगमन', cAria: 'पोर्टल आगमन', tAria: 'पोर्टल स्वागत',
      lTitle: '✨ आप कार्ड की दुनिया से आए हैं',
      lSub: 'अभी चुने हुए नाम और रंग साथ ही आ गए हैं।',
      lSubName: 'अभी चुना नाम «{name}» और उसका रंग साथ ही आ गए हैं।',
      lPortal: 'आप एक नई दुनिया में कदम रख सकते हैं — मॉडल, अभिनेता और क्रिएटर का द्वार',
      lPreview: '🎬 5 सेकंड पोर्टल प्रीव्यू',
      lBrandCta: 'अभी मेरे ब्रांड पर लगाएँ',
      cTitle: '✨ आप लोगो की दुनिया से आए हैं',
      cSub: 'अभी चुने हुए ब्रांड और रंग आपके कार्ड में साथ आ गए हैं।',
      cSubName: 'अभी चुना ब्रांड «{name}» और उसका रंग आपके कार्ड में साथ आ गए हैं।',
      cPrefill: 'कंपनी नाम में «{name}» पहले से भर दिया गया है।',
      cStyleH: 'कैरेक्टर स्टाइल',
      cStyle1: 'कार्टून', cStyle1d: 'बना हुआ कैरेक्टर',
      cStyle2: 'फ़ोटो', cStyle2d: 'असली चेहरे की फ़ोटो',
      cStyle3: '3D', cStyle3d: '3D कैरेक्टर',
      cNote: 'स्टाइल ऑर्डर करते समय लागू होगा',
      cCta: '✨ मेरा कार्ड ऐसे ही पूरा करें →',
      tPill: 'अभी बनाए ब्रांड के साथ 24 घंटे बहुभाषी सलाह चालू करें'
    },
    vi: {
      lAria: 'Đã đến cổng', cAria: 'Đã đến cổng', tAria: 'Chào mừng qua cổng',
      lTitle: '✨ Bạn vừa đến từ thế giới Danh thiếp',
      lSub: 'Tên và màu bạn vừa chọn đã được mang theo nguyên vẹn.',
      lSubName: 'Tên bạn vừa chọn «{name}» và màu sắc đã được mang theo nguyên vẹn.',
      lPortal: 'Bạn có thể bước sang một thế giới mới — cánh cửa của người mẫu, diễn viên và nhà sáng tạo',
      lPreview: '🎬 Xem trước cổng 5 giây',
      lBrandCta: 'Áp dụng ngay cho thương hiệu của tôi',
      cTitle: '✨ Bạn vừa đến từ thế giới Logo',
      cSub: 'Thương hiệu và màu bạn vừa chọn đã có sẵn trên danh thiếp.',
      cSubName: 'Thương hiệu bạn vừa chọn «{name}» và màu sắc đã có sẵn trên danh thiếp.',
      cPrefill: 'Đã điền sẵn tên công ty: «{name}».',
      cStyleH: 'Phong cách nhân vật',
      cStyle1: 'Truyện tranh', cStyle1d: 'Nhân vật vẽ tay',
      cStyle2: 'Ảnh thật', cStyle2d: 'Ảnh gương mặt thật',
      cStyle3: '3D', cStyle3d: 'Nhân vật 3D',
      cNote: 'Phong cách được áp dụng khi đặt làm',
      cCta: '✨ Hoàn tất danh thiếp của tôi như vậy →',
      tPill: 'Bật tư vấn đa ngôn ngữ 24/7 với thương hiệu bạn vừa tạo'
    },
    th: {
      lAria: 'ถึงพอร์ทัลแล้ว', cAria: 'ถึงพอร์ทัลแล้ว', tAria: 'ยินดีต้อนรับสู่พอร์ทัล',
      lTitle: '✨ คุณเพิ่งข้ามมาจากโลกนามบัตร',
      lSub: 'ชื่อและสีที่คุณเพิ่งเลือกมาด้วยกันอย่างครบถ้วน',
      lSubName: 'ชื่อที่คุณเพิ่งเลือก «{name}» และสีมาด้วยกันอย่างครบถ้วน',
      lPortal: 'คุณก้าวเข้าสู่โลกใหม่ได้ — ประตูของนางแบบ นักแสดง และครีเอเตอร์',
      lPreview: '🎬 ดูตัวอย่างพอร์ทัล 5 วินาที',
      lBrandCta: 'ใส่กับแบรนด์ของฉันทันที',
      cTitle: '✨ คุณเพิ่งข้ามมาจากโลกโลโก้',
      cSub: 'แบรนด์และสีที่คุณเพิ่งเลือกอยู่ในนามบัตรแล้ว',
      cSubName: 'แบรนด์ที่คุณเพิ่งเลือก «{name}» และสีอยู่ในนามบัตรแล้ว',
      cPrefill: 'กรอกชื่อบริษัทไว้ล่วงหน้าเป็น «{name}» แล้ว',
      cStyleH: 'สไตล์ตัวละคร',
      cStyle1: 'การ์ตูน', cStyle1d: 'ตัวละครแบบวาด',
      cStyle2: 'ภาพจริง', cStyle2d: 'ภาพถ่ายใบหน้าจริง',
      cStyle3: '3D', cStyle3d: 'ตัวละคร 3D',
      cNote: 'สไตล์จะถูกนำไปใช้เมื่อสั่งผลิต',
      cCta: '✨ ทำนามบัตรของฉันให้เสร็จแบบนี้ →',
      tPill: 'เปิดที่ปรึกษาหลายภาษา 24 ชม. ด้วยแบรนด์ที่คุณเพิ่งทำ'
    },
    id: {
      lAria: 'Tiba di portal', cAria: 'Tiba di portal', tAria: 'Sambutan portal',
      lTitle: '✨ Anda datang dari dunia Kartu Nama',
      lSub: 'Nama dan warna yang baru Anda pilih ikut terbawa apa adanya.',
      lSubName: 'Nama yang baru Anda pilih “{name}” dan warnanya ikut terbawa apa adanya.',
      lPortal: 'Anda bisa melangkah ke dunia baru — pintu untuk model, aktor, dan kreator',
      lPreview: '🎬 Pratinjau portal 5 detik',
      lBrandCta: 'Terapkan ke merek saya sekarang',
      cTitle: '✨ Anda datang dari dunia Logo',
      cSub: 'Merek dan warna yang baru Anda pilih sudah ada di kartu Anda.',
      cSubName: 'Merek yang baru Anda pilih “{name}” dan warnanya sudah ada di kartu Anda.',
      cPrefill: 'Nama perusahaan diisi otomatis dengan “{name}”.',
      cStyleH: 'Gaya karakter',
      cStyle1: 'Kartun', cStyle1d: 'Karakter gambar',
      cStyle2: 'Foto', cStyle2d: 'Foto wajah asli',
      cStyle3: '3D', cStyle3d: 'Karakter 3D',
      cNote: 'Gaya diterapkan saat mengajukan produksi',
      cCta: '✨ Selesaikan kartu saya seperti ini →',
      tPill: 'Konsultasi multibahasa 24 jam dengan merek Anda'
    },
    tr: {
      lAria: 'Portala varış', cAria: 'Portala varış', tAria: 'Portal karşılaması',
      lTitle: '✨ Kartvizit dünyasından geldiniz',
      lSub: 'Az önce seçtiğiniz isim ve renk yanınızda geldi.',
      lSubName: 'Az önce seçtiğiniz isim “{name}” ve rengi yanınızda geldi.',
      lPortal: 'Yeni bir dünyaya adım atabilirsiniz — model, oyuncu ve içerik üreticilerinin kapısı',
      lPreview: '🎬 5 saniyelik portal önizlemesi',
      lBrandCta: 'Hemen markama uygula',
      cTitle: '✨ Logo dünyasından geldiniz',
      cSub: 'Az önce seçtiğiniz marka ve renk kartınıza eklendi.',
      cSubName: 'Az önce seçtiğiniz marka “{name}” ve rengi kartınıza eklendi.',
      cPrefill: 'Şirket adı “{name}” ile önceden dolduruldu.',
      cStyleH: 'Karakter stilleri',
      cStyle1: 'Çizgi film', cStyle1d: 'Çizilmiş karakter',
      cStyle2: 'Fotoğraf', cStyle2d: 'Gerçek yüz fotoğrafı',
      cStyle3: '3D', cStyle3d: '3D karakter',
      cNote: 'Stil, üretim talebinde uygulanır',
      cCta: '✨ Kartımı böyle tamamla →',
      tPill: 'Yeni markanızla 7/24 çok dilli görüşmeyi açın'
    },
    it: {
      lAria: 'Arrivo al portale', cAria: 'Arrivo al portale', tAria: 'Benvenuto al portale',
      lTitle: '✨ Arrivi dal mondo del Biglietto',
      lSub: 'Il nome e il colore che hai appena scelto sono arrivati con te.',
      lSubName: 'Il nome che hai appena scelto, «{name}», e il suo colore sono arrivati con te.',
      lPortal: 'Puoi varcare un nuovo mondo — la porta di modelli, attori e creator',
      lPreview: '🎬 Anteprima del portale di 5 secondi',
      lBrandCta: 'Applica subito al mio brand',
      cTitle: '✨ Arrivi dal mondo del Logo',
      cSub: 'Il brand e il colore che hai appena scelto sono già sul tuo biglietto.',
      cSubName: 'Il brand che hai appena scelto, «{name}», e il suo colore sono già sul tuo biglietto.',
      cPrefill: 'Nome azienda precompilato con «{name}».',
      cStyleH: 'Stili del personaggio',
      cStyle1: 'Fumetto', cStyle1d: 'Personaggio disegnato',
      cStyle2: 'Foto', cStyle2d: 'Foto di un volto reale',
      cStyle3: '3D', cStyle3d: 'Personaggio 3D',
      cNote: "Lo stile si applica al momento dell'ordine",
      cCta: '✨ Completa il mio biglietto così →',
      tPill: 'Consulenza multilingue 24 h con il tuo nuovo brand'
    },
    nl: {
      lAria: 'Aankomst op het portaal', cAria: 'Aankomst op het portaal', tAria: 'Portaalwelkom',
      lTitle: '✨ Je komt uit de wereld van de Kaart',
      lSub: 'De naam en kleur die je net koos, zijn met je meegekomen.',
      lSubName: 'De naam die je net koos, “{name}”, en de kleur zijn met je meegekomen.',
      lPortal: 'Je kunt een nieuwe wereld binnenstappen — de deur voor modellen, acteurs en creators',
      lPreview: '🎬 5-seconden portaalvoorbeeld',
      lBrandCta: 'Direct op mijn merk toepassen',
      cTitle: '✨ Je komt uit de wereld van het Logo',
      cSub: 'Het merk en de kleur die je net koos, staan al op je kaart.',
      cSubName: 'Het merk dat je net koos, “{name}”, en de kleur staan al op je kaart.',
      cPrefill: 'Bedrijfsnaam vooraf ingevuld met “{name}”.',
      cStyleH: 'Personagestijlen',
      cStyle1: 'Cartoon', cStyle1d: 'Getekend personage',
      cStyle2: 'Foto', cStyle2d: 'Foto van een echt gezicht',
      cStyle3: '3D', cStyle3d: '3D-personage',
      cNote: 'Stijl wordt toegepast bij de bestelling',
      cCta: '✨ Mijn kaart zo afronden →',
      tPill: 'Meertalige hulp 24/7 met je nieuwe merk'
    }
  };

  function pageLang() {
    var l = 'ko';
    try { l = String(document.documentElement.getAttribute('lang') || 'ko').toLowerCase().split('-')[0]; } catch (e) { l = 'ko'; }
    return I18N[l] ? l : 'en';
  }
  function tr(key) {
    var d = I18N[pageLang()] || I18N.en;
    return d[key] || I18N.en[key] || I18N.ko[key] || '';
  }

  /* ═══════════════════════════════════════════════════════════
     ③ 저장소 — se_portal_data (실패해도 조용히 no-op)
     ═══════════════════════════════════════════════════════════ */
  function clean(v) {
    return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  }
  function readData() {
    var o = null;
    try { o = JSON.parse(localStorage.getItem(K_DATA) || 'null'); } catch (e) { o = null; }
    if (!o || typeof o !== 'object') o = {};
    return o;
  }
  function writeData(o) {
    try { localStorage.setItem(K_DATA, JSON.stringify(o)); } catch (e) {}
  }
  function patchData(patch) {
    var d = readData(), k, changed = false;
    for (k in patch) {
      if (!Object.prototype.hasOwnProperty.call(patch, k)) continue;
      if (patch[k] === undefined) continue;
      if (d[k] !== patch[k]) { d[k] = patch[k]; changed = true; }
    }
    if (changed) { d.ts = Date.now(); writeData(d); }
    return d;
  }
  function ensureEntry() {
    try { if (!localStorage.getItem(K_ENTRY)) localStorage.setItem(K_ENTRY, WORLD); } catch (e) {}
  }

  /* 첫 진입 이후 ?from= 으로 건너온 순간의 이름을 카드 문구용으로 기억해 둔다 (뒤에 입력칸을 고쳐도 카드 문구는 그대로) */
  var arrivalName = '';
  function snapshotName() {
    var d = readData();
    /* 카드 문구의 「이름」은 그 세계의 입력칸에 실제로 채우는 값과 같아야 한다
       · /logo/  : #brand ← name (명함 이름 · 로고 브랜드명)
       · /crystal/: #fOrg ← brand(있으면) · 없으면 name */
    arrivalName = (WORLD === 'crystal') ? clean(d.brand || d.name || '') : clean(d.name || d.brand || '');
  }

  /* ═══════════════════════════════════════════════════════════
     ④ 테마 — 지금 세계의 구슬 상태 읽기 / 도착 세계의 구슬 실제로 누르기
     ═══════════════════════════════════════════════════════════ */
  function currentWorldTheme() {
    try {
      if (WORLD === 'crystal') {
        var o = document.querySelector('#orbBar .orb-btn[aria-pressed="true"]');
        return o ? String(o.getAttribute('data-th') || '') : 'crystal';
      }
      var b = document.querySelector('#thBar .thbtn[aria-pressed="true"]');
      if (b) return String(b.getAttribute('data-theme-btn') || '');
      return String(document.documentElement.getAttribute('data-theme') || '');
    } catch (e) { return ''; }
  }
  function syncThemeOut() {
    var w = currentWorldTheme();
    var c = (TO_CANON[WORLD] || {})[w] || '';
    if (c) patchData({ theme: c });
  }
  function themeButton(canon) {
    var key = (FROM_CANON[WORLD] || {})[canon];
    if (!key) return null;
    try {
      if (WORLD === 'crystal') return document.querySelector('#orbBar .orb-btn[data-th="' + key + '"]');
      return document.querySelector('#thBar .thbtn[data-theme-btn="' + key + '"]');
    } catch (e) { return null; }
  }
  function applyTheme(canon) {
    var btn = themeButton(canon);
    if (!btn) return false;
    if (btn.getAttribute('aria-pressed') === 'true') return true;
    try { btn.click(); } catch (e) { return false; }
    return true;
  }

  /* ═══════════════════════════════════════════════════════════
     ⑤ 링크 표식 — 라운지로 건너가는 모든 <a> 에 ?from=<현재세계> (기존 쿼리 보존)
     ═══════════════════════════════════════════════════════════ */
  function tagAnchor(a) {
    var raw = a.getAttribute('href');
    if (!raw || raw.charAt(0) === '#') return;
    if (/^javascript:/i.test(raw)) return;
    var u;
    try { u = new URL(raw, location.href); } catch (e) { return; }
    if (u.origin !== location.origin) return;
    var w = worldOf(u.pathname);
    if (!w || w === WORLD) return;
    if (u.searchParams.get('from') === WORLD) return;
    u.searchParams.set('from', WORLD);
    var next = u.pathname + '?' + u.searchParams.toString() + (u.hash || '');
    try { a.setAttribute('href', next); } catch (e) {}
  }
  function tagLinks() {
    var list;
    try { list = document.querySelectorAll('a[href]'); } catch (e) { return; }
    for (var i = 0; i < list.length; i++) tagAnchor(list[i]);
  }
  var tagTimer = null;
  function scheduleTag() {
    if (tagTimer) return;
    tagTimer = setTimeout(function () { tagTimer = null; try { tagLinks(); } catch (e) {} }, 120);
  }
  function watchLinks() {
    tagLinks();
    if (!window.MutationObserver) return;
    try {
      var mo = new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var mu = muts[i];
          if (mu.type === 'attributes') { scheduleTag(); return; }
          if (mu.addedNodes && mu.addedNodes.length) { scheduleTag(); return; }
        }
      });
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════
     ⑥ 포털 카드 CSS (세계별 토큰은 각 방의 기존 CSS 변수를 그대로 상속)
     ═══════════════════════════════════════════════════════════ */
  function injectCss() {
    if (document.getElementById('sePortalCss')) return;
    var css = '' +
      '#sePortalCard.se-portal{--sp-card:#fff;--sp-card2:#f1f5ff;--sp-ink:#0B1438;--sp-sub:#39497A;--sp-line:#DEE5F8;--sp-brand:#1F4BE0;--sp-chip:#EEF3FF;--sp-cta:linear-gradient(135deg,#2A5CF2 0%,#173FBF 100%);--sp-cta-ink:#fff;--sp-glow:rgba(72,110,255,.20);--sp-shadow:0 18px 44px rgba(16,42,120,.14);' +
        'position:relative;display:block;width:100%;margin:2px 0 0;padding:12px 13px 12px;border-radius:20px;box-sizing:border-box;overflow:hidden;text-align:start;word-break:keep-all;overflow-wrap:anywhere;' +
        'background:linear-gradient(135deg,var(--sp-card2) 0%,var(--sp-card) 52%,var(--sp-card2) 100%);border:1px solid var(--sp-line);box-shadow:var(--sp-shadow);-webkit-tap-highlight-color:transparent;}' +
      '#sePortalCard[data-world="crystal"]{--sp-card:#FFFFFF;--sp-card2:#F1F5FF;--sp-ink:var(--r-ink,#0B1438);--sp-sub:var(--r-ink2,#39497A);--sp-line:var(--r-line,#DEE5F8);--sp-brand:var(--sap,#1F4BE0);--sp-chip:#EEF3FF;--sp-cta:var(--r-grad,linear-gradient(135deg,#2A5CF2 0%,#173FBF 100%));--sp-cta-ink:#FFFFFF;--sp-glow:rgba(72,110,255,.20);--sp-shadow:var(--r-shadow,0 18px 44px rgba(16,42,120,.14));}' +
      '#sePortalCard[data-world="logo"]{--sp-card:var(--card,#0b2a20);--sp-card2:var(--card2,#0e3a2c);--sp-ink:var(--ink,#f2fbf6);--sp-sub:var(--mut,#9dbfb0);--sp-line:var(--line,rgba(233,197,106,.24));--sp-brand:var(--brand,#E9C56A);--sp-chip:var(--chip,rgba(255,255,255,.05));--sp-cta:linear-gradient(135deg,var(--cta1,#E9C56A),var(--cta2,#C29A3B));--sp-cta-ink:var(--cta-ink,#14260f);--sp-glow:var(--hero-glow,rgba(233,197,106,.22));--sp-shadow:var(--shadow,0 16px 40px rgba(0,0,0,.36));}' +
      '#sePortalCard *{box-sizing:border-box;}' +
      '#sePortalCard::before{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,transparent 0%,var(--sp-brand) 50%,transparent 100%);opacity:.85;pointer-events:none;}' +
      '#sePortalCard::after{content:"";position:absolute;width:150px;height:150px;top:-80px;inset-inline-end:-54px;border-radius:50%;background:radial-gradient(circle,var(--sp-glow) 0%,transparent 70%);pointer-events:none;}' +
      '#sePortalCard .sp-top{position:relative;z-index:1;display:flex;align-items:flex-start;gap:9px;}' +
      '#sePortalCard .sp-orb{flex:none;width:30px;height:30px;margin-top:1px;border-radius:50%;border:1px solid var(--sp-line);box-shadow:0 2px 8px var(--sp-glow),inset 0 0 0 1px rgba(255,255,255,.45),inset 0 -5px 8px rgba(0,0,0,.14);background:radial-gradient(ellipse 34% 28% at 36% 24%,rgba(255,255,255,.95) 0%,rgba(255,255,255,.35) 55%,rgba(255,255,255,0) 100%),radial-gradient(circle at 32% 28%,#FFFFFF 0%,var(--sp-brand) 38%,#0B1438 92%);opacity:.95;}' +
      '#sePortalCard .sp-tx{flex:1 1 auto;min-width:0;}' +
      '#sePortalCard .sp-title{margin:0;font-size:13.5px;font-weight:900;line-height:1.34;letter-spacing:-.01em;color:var(--sp-ink);}' +
      '#sePortalCard .sp-sub{margin:3px 0 0;font-size:11.5px;font-weight:700;line-height:1.5;color:var(--sp-sub);}' +
      '#sePortalCard .sp-portal{position:relative;z-index:1;margin:9px 0 0;padding:8px 10px;border-radius:13px;border:1px dashed var(--sp-line);background:var(--sp-chip);font-size:11.5px;font-weight:850;line-height:1.48;letter-spacing:-.005em;color:var(--sp-ink);text-align:center;}' +
      '#sePortalCard .sp-prefill{position:relative;z-index:1;margin:7px 0 0;padding:5px 10px;border-radius:11px;background:var(--sp-chip);border:1px solid var(--sp-line);font-size:11px;font-weight:800;line-height:1.4;color:var(--sp-brand);text-align:center;}' +
      '#sePortalCard .sp-prefill[hidden]{display:none !important;}' +
      '#sePortalCard .sp-styleh{position:relative;z-index:1;margin:10px 0 0;font-size:11px;font-weight:900;line-height:1.3;letter-spacing:.01em;color:var(--sp-sub);text-align:center;}' +
      '#sePortalCard .sp-styles{position:relative;z-index:1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:6px 0 0;}' +
      '#sePortalCard .sp-style{margin:0;min-width:0;padding:5px 5px 6px;border-radius:13px;border:1px solid var(--sp-line);background:var(--sp-chip);text-align:center;}' +
      '#sePortalCard .sp-style img{display:block;width:100%;height:auto;aspect-ratio:1/1;object-fit:cover;border-radius:9px;margin:0 0 4px;background:#E9EEFF;}' +
      '#sePortalCard .sp-style b{display:block;font-size:11.5px;font-weight:900;line-height:1.2;color:var(--sp-ink);}' +
      '#sePortalCard .sp-style span{display:block;margin-top:1px;font-size:9.5px;font-weight:700;line-height:1.28;color:var(--sp-sub);}' +
      '#sePortalCard .sp-note{position:relative;z-index:1;margin:6px 0 0;font-size:10px;font-weight:700;line-height:1.35;color:var(--sp-sub);text-align:center;}' +
      '#sePortalCard .sp-btns{position:relative;z-index:1;display:flex;flex-wrap:wrap;gap:7px;margin:9px 0 0;}' +
      '#sePortalCard .sp-btn{flex:1 1 120px;min-width:0;min-height:42px;margin:0;padding:8px 9px;border-radius:13px;display:flex;align-items:center;justify-content:center;gap:4px;font-family:inherit;font-size:12px;font-weight:900;line-height:1.24;letter-spacing:-.01em;text-align:center;cursor:pointer;touch-action:manipulation;word-break:keep-all;overflow-wrap:anywhere;}' +
      '#sePortalCard .sp-btn--ghost{background:var(--sp-chip);color:var(--sp-ink);border:1px solid var(--sp-line);}' +
      '#sePortalCard .sp-btn--solid{background:var(--sp-cta);color:var(--sp-cta-ink);border:0;box-shadow:0 8px 18px var(--sp-glow);}' +
      '#sePortalCard .sp-btn:active{transform:scale(.97);}' +
      '#sePortalCard .sp-btn:focus-visible{outline:2px solid var(--sp-brand);outline-offset:2px;}' +
      '@media (max-width:340px){#sePortalCard.se-portal{padding:11px 11px 11px;border-radius:18px;}#sePortalCard .sp-title{font-size:12.5px;}#sePortalCard .sp-sub{font-size:11px;}#sePortalCard .sp-portal{font-size:11px;}#sePortalCard .sp-btn{font-size:11.5px;}}' +
      /* /talk/ 1줄 포털 환영 알약 */
      '#sePortalPill.se-portal-pill{flex:0 0 auto;display:flex;align-items:center;justify-content:center;gap:5px;margin:3px 10px 2px;padding:5px 12px;border-radius:999px;border:1px solid var(--line,rgba(0,0,0,.12));background:var(--sys-bg,rgba(0,0,0,.05));color:var(--sys-ink,var(--ink,#222));font-size:clamp(10.5px,3vw,11.5px);font-weight:850;line-height:1.3;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;word-break:keep-all;}' +
      '#sePortalPill .spp-ic{flex:none;font-size:12px;line-height:1;}' +
      '#sePortalPill .spp-tx{min-width:0;overflow:hidden;text-overflow:ellipsis;}' +
      '@keyframes sePortalHit{0%{outline:2px solid var(--sp-brand);outline-offset:3px;border-radius:18px;}100%{outline:2px solid transparent;outline-offset:3px;border-radius:18px;}}' +
      '.se-portal-hit{animation:sePortalHit 1.4s ease-out 1;}';
    var st = document.createElement('style');
    st.id = 'sePortalCss';
    st.appendChild(document.createTextNode(css));
    (document.head || document.documentElement).appendChild(st);
  }

  /* ═══════════════════════════════════════════════════════════
     ⑦ 문장 그리기 — html[lang] 이 바뀌면 15개국어로 다시 칠한다
     ═══════════════════════════════════════════════════════════ */
  /* 한국어 조사 을/를 — 이름 끝 글자의 받침으로 고른다 (「쇼츠 에볼브」를 · 「한유진」을) */
  function koJosa(name, afterConsonant, afterVowel) {
    var s = String(name || '').replace(/\s+$/, '');
    if (!s) return afterConsonant;
    var c0 = s.charAt(s.length - 1), ch = s.charCodeAt(s.length - 1);
    if (ch >= 0xAC00 && ch <= 0xD7A3) return ((ch - 0xAC00) % 28) ? afterConsonant : afterVowel;
    if (ch >= 48 && ch <= 57) return ('013678'.indexOf(c0) > -1) ? afterConsonant : afterVowel;
    if (/[a-z]/i.test(c0)) return /[aeiou]/i.test(c0) ? afterVowel : afterConsonant;
    return afterConsonant;
  }
  function paintTexts(root) {
    root = root || document;
    var lang = pageLang();
    var D = I18N[lang] || I18N.en, F = I18N.en, K = I18N.ko;
    var els = root.querySelectorAll('[data-spt]');
    var nm = arrivalName;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var k = el.getAttribute('data-spt');
      var kn = el.getAttribute('data-spt-name');
      var key = (kn && nm) ? kn : k;
      var s = D[key] || F[key] || K[key] || '';
      s = s.replace(/\{name\}/g, nm || '');
      if (s.indexOf('{j}') > -1) s = s.replace(/\{j\}/g, koJosa(nm, '을', '를'));
      el.textContent = s;
    }
    var ariaEls = root.querySelectorAll('[data-spt-aria]');
    for (var j = 0; j < ariaEls.length; j++) {
      var a = ariaEls[j];
      var ak = a.getAttribute('data-spt-aria');
      a.setAttribute('aria-label', D[ak] || F[ak] || K[ak] || '');
    }
    if (document.getElementById('sePortalPill')) fitTalkPill();
  }
  /* /talk/ 알약은 어떤 언어·어떤 폭에서도 '딱 1줄' — 넘치면 글자만 살짝 줄인다 (9px 까지) */
  function fitTalkPill() {
    var p = document.getElementById('sePortalPill');
    if (!p) return;
    var tx = p.querySelector('.spp-tx');
    if (!tx) return;
    var fs = 11.5, min = 9, guard = 0;
    p.style.fontSize = fs + 'px';
    while (tx.scrollWidth > tx.clientWidth + 1 && fs > min && guard++ < 12) {
      fs -= 0.5;
      p.style.fontSize = fs + 'px';
    }
  }
  var fitTimer = null;
  function scheduleFit() {
    if (fitTimer) clearTimeout(fitTimer);
    fitTimer = setTimeout(fitTalkPill, 120);
  }

  /* ═══════════════════════════════════════════════════════════
     ⑧ /logo/ — 명함(/crystal/)에서 건너온 손님에게만 열리는 포털 도착 카드
     ═══════════════════════════════════════════════════════════ */
  function buildLogoCard() {
    var sec = document.createElement('section');
    sec.className = 'se-portal se-portal--logo';
    sec.id = 'sePortalCard';
    sec.setAttribute('data-world', 'logo');
    sec.setAttribute('data-from', FROM);
    sec.setAttribute('data-spt-aria', 'lAria');
    sec.setAttribute('role', 'region');
    sec.innerHTML =
      '<div class="sp-top">' +
        '<span class="sp-orb" aria-hidden="true"></span>' +
        '<div class="sp-tx">' +
          '<p class="sp-title" data-spt="lTitle"></p>' +
          '<p class="sp-sub" data-spt="lSub" data-spt-name="lSubName"></p>' +
        '</div>' +
      '</div>' +
      '<p class="sp-portal" data-spt="lPortal"></p>' +
      '<div class="sp-btns">' +
        '<button type="button" class="sp-btn sp-btn--ghost" id="spPreviewBtn"><span data-spt="lPreview"></span></button>' +
        '<button type="button" class="sp-btn sp-btn--solid" id="spBrandBtn"><span data-spt="lBrandCta"></span></button>' +
      '</div>';
    return sec;
  }
  function placeLogoCard(card) {
    if (card.parentNode) return true;
    var main = document.querySelector('main.wrap') || document.querySelector('main') || document.body;
    var st = document.getElementById('seStudio');
    if (st && st.parentNode) { st.parentNode.insertBefore(card, st); return true; }
    var hero = document.getElementById('logoVipHero');
    if (hero && hero.parentNode === main) { main.insertBefore(card, hero.nextSibling); return true; }
    main.insertBefore(card, main.firstChild);
    return true;
  }
  /* /logo/ 브랜드명 자동 입력 — #brand 에 실제 값 + input 이벤트(스튜디오 미리보기 합성까지 실제로 갱신) */
  function prefillLogo() {
    var d = readData();
    var nm = clean(d.name || d.brand || '');
    if (!nm) return false;
    var b = document.getElementById('brand');
    if (!b) return false;
    if (String(b.value || '').trim()) return false;
    b.value = nm;
    try { b.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    return true;
  }
  /* 🎬 5초 포털 미리보기 — 기존 /logo/ 5초 3D 모션 로고 탭·영상(#sampleCard · #sampleVideo)을 실제로 재생 */
  function playFiveSecondPortal() {
    var card = document.getElementById('sampleCard');
    var v = document.getElementById('sampleVideo');
    try {
      var stabs = document.querySelectorAll('#sampleCard .stab');
      if (stabs && stabs.length && stabs[0].getAttribute('aria-pressed') !== 'true') { stabs[0].click(); }
    } catch (e) {}
    if (card) { try { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e2) { try { card.scrollIntoView(); } catch (e3) {} } }
    if (!v) return false;
    try {
      v.muted = true;
      try { v.currentTime = 0; } catch (e4) {}
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e5) {}
    try {
      card.classList.remove('se-portal-hit'); void card.offsetWidth; card.classList.add('se-portal-hit');
      setTimeout(function () { try { card.classList.remove('se-portal-hit'); } catch (e6) {} }, 1500);
    } catch (e7) {}
    return true;
  }
  /* 바로 내 브랜드 입히기 — 스튜디오로 이동, 브랜드명이 비어 있으면 포털 이름으로 채우고 미리보기 합성 */
  function applyBrandToStudio() {
    var st = document.getElementById('seStudio');
    if (st) {
      try { st.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { try { st.scrollIntoView(); } catch (e2) {} }
      try {
        st.classList.remove('se-portal-hit'); void st.offsetWidth; st.classList.add('se-portal-hit');
        setTimeout(function () { try { st.classList.remove('se-portal-hit'); } catch (e3) {} }, 1500);
      } catch (e4) {}
    }
    prefillLogo();
    try { if (window.SELogoStudio && typeof window.SELogoStudio.syncBrand === 'function') window.SELogoStudio.syncBrand(); } catch (e5) {}
    var b = document.getElementById('brand');
    if (b) { setTimeout(function () { try { b.focus({ preventScroll: true }); } catch (e6) {} }, 320); }
    return true;
  }

  /* ═══════════════════════════════════════════════════════════
     ⑨ /crystal/ — 로고(/logo/)에서 건너온 손님에게만 열리는 포털 도착 카드
     ═══════════════════════════════════════════════════════════ */
  var STYLE_TILES = [
    { k: 'cStyle1', kd: 'cStyle1d', src: '/media/gangmaeul-evolve-collab-6s-poster.jpg', w: 540, h: 960 },
    { k: 'cStyle2', kd: 'cStyle2d', src: '/deals/seller/media/poster_byuri_3d.jpg', w: 720, h: 1280 },
    { k: 'cStyle3', kd: 'cStyle3d', src: '/assets/byuri-mascot-256.png', w: 256, h: 256 }
  ];
  function buildCrystalCard() {
    var sec = document.createElement('section');
    sec.className = 'se-portal se-portal--crystal';
    sec.id = 'sePortalCard';
    sec.setAttribute('data-world', 'crystal');
    sec.setAttribute('data-from', FROM);
    sec.setAttribute('data-spt-aria', 'cAria');
    sec.setAttribute('role', 'region');
    var styles = '';
    for (var i = 0; i < STYLE_TILES.length; i++) {
      var s = STYLE_TILES[i];
      styles += '<figure class="sp-style">' +
        '<img src="' + s.src + '" alt="" width="' + s.w + '" height="' + s.h + '" loading="lazy" decoding="async">' +
        '<b data-spt="' + s.k + '"></b><span data-spt="' + s.kd + '"></span>' +
        '</figure>';
    }
    sec.innerHTML =
      '<div class="sp-top">' +
        '<span class="sp-orb" aria-hidden="true"></span>' +
        '<div class="sp-tx">' +
          '<p class="sp-title" data-spt="cTitle"></p>' +
          '<p class="sp-sub" data-spt="cSub" data-spt-name="cSubName"></p>' +
        '</div>' +
      '</div>' +
      '<p class="sp-prefill" id="spPrefillNote" data-spt="cPrefill" hidden></p>' +
      '<p class="sp-styleh" data-spt="cStyleH"></p>' +
      '<div class="sp-styles">' + styles + '</div>' +
      '<p class="sp-note" data-spt="cNote"></p>' +
      '<div class="sp-btns">' +
        '<button type="button" class="sp-btn sp-btn--solid" id="spFinishBtn"><span data-spt="cCta"></span></button>' +
      '</div>';
    return sec;
  }
  function placeCrystalCard(card) {
    if (card.parentNode) return true;
    var land = document.querySelector('#wizHome .land') || document.querySelector('.home-rwrap .land');
    if (!land) return false;
    var hc = land.querySelector('.hero-copy');
    if (hc && hc.parentNode === land) land.insertBefore(card, hc);
    else land.insertBefore(card, land.firstChild);
    return true;
  }
  /* 실제 입력칸(#fName · #fOrg · #fTitle)에 값 + input 이벤트 → crystal 마법사 내부 상태(W)까지 실제로 채워진다
     · force=false : 이미 사람이 적어 둔 칸은 건드리지 않는다 (도착 순간 프리필)
     · force=true  : startNew() 가 W 를 새로 만든 직후(1/16) — 칸에 같은 글자가 남아 있어도 input 을 다시 보내 W 를 채운다 */
  function setCrystalField(id, v, force) {
    if (!v) return false;
    var el = document.getElementById(id);
    if (!el) return false;
    var cur = String(el.value || '').trim();
    if (cur && !force) return false;
    if (cur !== v) el.value = v;
    try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    return true;
  }
  function prefillCrystal(force) {
    if (FROM !== 'logo') return false;
    var d = readData();
    var org = clean(d.brand || d.name || '');
    var person = clean(d.person || '');
    var role = clean(d.role || '');
    var a = setCrystalField('fOrg', org, force);
    var b = setCrystalField('fName', person, force);
    var c = setCrystalField('fTitle', role, force);
    return !!(a || b || c);
  }
  /* 마법사가 막 1/16 으로 열린 순간에만 force 프리필 (그 뒤 단계에서 사람이 고친 값을 덮지 않는다) */
  function postStartPrefill() {
    var wiz = document.getElementById('wiz');
    if (!wiz || wiz.hidden) return;
    var lbl = document.getElementById('wStepLabel');
    var m = /^\s*(\d+)/.exec(String((lbl && lbl.textContent) || ''));
    prefillCrystal(!!(m && m[1] === '1'));
  }
  /* ✨ 이대로 내 명함 완성하기 → 1/16 마법사로 실제 진입 + 프리필 유지 */
  function crystalFinish() {
    var btn = document.querySelector('#wizHome [data-start]') || document.querySelector('[data-start]');
    if (btn) { try { btn.click(); } catch (e) {} }
    setTimeout(postStartPrefill, 80);
    setTimeout(postStartPrefill, 320);
    try { window.scrollTo(0, 0); } catch (e2) {}
    return !!btn;
  }

  /* ═══════════════════════════════════════════════════════════
     ⑩ /talk/ — 1줄 포털 환영 알약
     ═══════════════════════════════════════════════════════════ */
  function buildTalkPill() {
    var d = document.createElement('div');
    d.className = 'se-portal-pill';
    d.id = 'sePortalPill';
    d.setAttribute('data-world', 'talk');
    d.setAttribute('data-from', FROM);
    d.setAttribute('role', 'status');
    d.setAttribute('data-spt-aria', 'tAria');
    d.innerHTML = '<span class="spp-ic" aria-hidden="true">' + (FROM === 'crystal' ? '💎' : '✨') + '</span>' +
      '<span class="spp-tx" data-spt="tPill"></span>';
    return d;
  }
  function placeTalkPill(pill) {
    if (pill.parentNode) return true;
    var bar = document.getElementById('thBar');
    if (bar && bar.parentNode) { bar.parentNode.insertBefore(pill, bar.nextSibling); return true; }
    var app = document.getElementById('app');
    if (app) { app.insertBefore(pill, app.firstChild); return true; }
    return false;
  }

  /* ═══════════════════════════════════════════════════════════
     ⑪ 입력 동기화 — 지금 세계에서 고른 것을 se_portal_data 로
     ═══════════════════════════════════════════════════════════ */
  function onInput(ev) {
    var t = ev && ev.target;
    if (!t || !t.id) return;
    if (WORLD === 'crystal') {
      if (t.id === 'fName') { var a = clean(t.value); patchData({ name: a, person: a }); }
      else if (t.id === 'fOrg') { patchData({ brand: clean(t.value) }); }
      else if (t.id === 'fTitle') { patchData({ role: clean(t.value) }); }
    } else if (WORLD === 'logo') {
      if (t.id === 'brand') { var b = clean(t.value); patchData({ name: b, brand: b }); }
    }
  }
  function onThemeClick(ev) {
    var t = ev && ev.target;
    if (!t || !t.closest) return;
    var hit = null;
    try { hit = t.closest('#orbBar .orb-btn, #colorGrid .color, #thBar .thbtn'); } catch (e) { hit = null; }
    if (!hit) return;
    setTimeout(syncThemeOut, 140);
  }

  /* ═══════════════════════════════════════════════════════════
     ⑫ 시작
     ═══════════════════════════════════════════════════════════ */
  function watchLang() {
    if (!window.MutationObserver) return;
    try {
      new MutationObserver(function () { paintTexts(document); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    } catch (e) {}
  }

  function init() {
    ensureEntry();
    injectCss();
    snapshotName();

    var d = readData();
    if (!d.theme) syncThemeOut();            /* 처음이면 지금 세계의 빛을 기록해 둔다 */

    if (FROM) {
      /* 1) 빛 구슬 동기화 — 도착 세계의 구슬을 실제로 누른다 */
      if (d.theme) {
        applyTheme(d.theme);
        setTimeout(function () { applyTheme(d.theme); }, 260);
      }
      /* 2) 세계별 포털 보물 */
      if (WORLD === 'logo') {
        var lc = buildLogoCard();
        placeLogoCard(lc);
        paintTexts(lc);
        prefillLogo();
        try { lc.querySelector('#spPreviewBtn').addEventListener('click', playFiveSecondPortal); } catch (e1) {}
        try { lc.querySelector('#spBrandBtn').addEventListener('click', applyBrandToStudio); } catch (e2) {}
        /* 스튜디오(#seStudio)가 늦게 그려지는 경우에도 포털 카드는 스튜디오 '바로 위' */
        setTimeout(function () { placeLogoCard(lc); }, 400);
        setTimeout(function () { placeLogoCard(lc); }, 1200);
      } else if (WORLD === 'crystal') {
        var cc = buildCrystalCard();
        if (!placeCrystalCard(cc)) setTimeout(function () { placeCrystalCard(cc); }, 300);
        paintTexts(cc);
        if (prefillCrystal()) {
          var note = cc.querySelector('#spPrefillNote');
          if (note) note.hidden = false;
        }
        setTimeout(function () {
          if (prefillCrystal()) {
            var n2 = document.getElementById('spPrefillNote');
            if (n2) n2.hidden = false;
          }
        }, 300);
        try { cc.querySelector('#spFinishBtn').addEventListener('click', crystalFinish); } catch (e3) {}
      } else if (WORLD === 'talk') {
        var tp = buildTalkPill();
        if (!placeTalkPill(tp)) setTimeout(function () { placeTalkPill(tp); }, 300);
        paintTexts(tp);
      }
    }

    /* 3) 링크에 ?from=<현재세계> 자동 부착 */
    watchLinks();
    /* 4) 이후의 선택을 계속 se_portal_data 로 동기화 */
    document.addEventListener('input', onInput, true);
    document.addEventListener('change', onInput, true);
    document.addEventListener('click', onThemeClick, true);
    /* 5) /crystal/ 마법사 진입([data-start] 등) 뒤에도 프리필이 살아남게 */
    if (WORLD === 'crystal' && FROM === 'logo') {
      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var hit = null;
        try { hit = t.closest('[data-start], #mkBarBtn, #mkBarBtnB, #vMake, #priceCta, #spFinishBtn'); } catch (e) { hit = null; }
        if (!hit) return;
        setTimeout(postStartPrefill, 90);
        setTimeout(postStartPrefill, 360);
      }, true);
    }
    /* 6) 언어가 바뀌면 포털 문장도 15개국어로 */
    watchLang();
    window.addEventListener('resize', scheduleFit);
    scheduleFit();
  }

  /* window.SEPortal — 검증·디버그용 읽기 전용 창구 */
  window.SEPortal = {
    world: WORLD,
    from: FROM,
    entry: function () { try { return localStorage.getItem(K_ENTRY) || ''; } catch (e) { return ''; } },
    data: readData,
    theme: currentWorldTheme
  };

  if (document.readyState === 'complete') init();
  else if (document.readyState === 'interactive') setTimeout(init, 0);
  else document.addEventListener('DOMContentLoaded', init);
  if (document.readyState !== 'complete') window.addEventListener('load', function () { setTimeout(function () { try { paintTexts(document); } catch (e) {} }, 60); });
})();
