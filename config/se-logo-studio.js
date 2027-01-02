/*! se-logo-studio.js — 2026-12-31 /logo/ 실시간 컬러·메탈 스튜디오 + /logo/view/ 전용 보관함
 *  · 유료 API 0원 · 0.1초: 단일 마스터 로고(crystal/se-logo.svg)를 Canvas로 실시간 재채색
 *  · 컬러/질감 칩 6종: 브러시드 24K 골드 · 블루·바이올렛 · 플래티넘 실버 · 로즈골드 · 에메랄드 · 매트 블랙
 *  · 내 로고(PNG/SVG) 업로드 → 같은 색·메탈로 변환 · 고화질 PNG(1024px) 즉시 다운로드
 *  · 별이 「말로 묻기 · 글로 쓰기」 명령("골드", "파란색", "실버" …)과 직접 연동 (SELounge.onCommand)
 *  · /logo/view/?id=… 전용 보관함: 미리보기 · 고화질 PNG · 실시간 컬러 리프레시 · 수정 요청 · 크리스탈 라운지에 얹기
 *  · 개인정보 저장 0건: 보관함 설정(색·로고 이미지)만 브라우저 localStorage에 보관
 */
(function () {
  'use strict';
  if (window.SELogoStudio) return;

  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];

  /* 컬러/질감 팔레트 — stops: 프레임 4 + 재생 3 + 별 3 (마스터 SVG의 stop-color 순서와 동일) */
  var THEMES = {
    gold: {
      sw: 'linear-gradient(135deg,#F8E3A0,#E0B45A 48%,#9A6B22)',
      tex: 'brushed',
      stops: ['#F7DF93', '#E4BC5E', '#C2913A', '#8A5E1C', '#F2D27F', '#D4A64B', '#9A6C24', '#F8E19C', '#DDB258', '#A87A2A'],
      nm: { ko: '브러시드 24K 골드', en: 'Brushed 24K Gold', ja: 'ブラッシュド24Kゴールド', zh: '拉丝24K金', es: 'Oro 24K cepillado', fr: 'Or 24K brossé', hi: 'ब्रश्ड 24K गोल्ड', de: 'Gebürstetes 24K-Gold', ar: 'ذهب 24 قيراطًا مصقول', pt: 'Ouro 24K escovado', it: 'Oro 24K spazzolato', th: 'ทอง 24K แบบขัด', id: 'Emas 24K brushed', vi: 'Vàng 24K xước', nl: 'Geborst goud 24K' }
    },
    brand: {
      sw: 'linear-gradient(135deg,#45C4FF,#339EFE 42%,#7A66FF)',
      tex: 'none',
      stops: ['#45C4FF', '#339EFE', '#3A80FF', '#7A66FF', '#45C6FF', '#2F93FE', '#4E74FF', '#47C8FF', '#3A8DFE', '#5C6BFF'],
      nm: { ko: '블루·바이올렛', en: 'Blue · Violet', ja: 'ブルー・バイオレット', zh: '蓝·紫', es: 'Azul · Violeta', fr: 'Bleu · Violet', hi: 'ब्लू · वायलेट', de: 'Blau · Violett', ar: 'أزرق · بنفسجي', pt: 'Azul · Violeta', it: 'Blu · Viola', th: 'บลู · ไวโอเลต', id: 'Biru · Violet', vi: 'Xanh · Tím', nl: 'Blauw · Violet' }
    },
    silver: {
      sw: 'linear-gradient(135deg,#F7FAFD,#C6D0DC 48%,#78879A)',
      tex: 'brushed',
      stops: ['#F4F7FB', '#D3DCE7', '#A9B5C5', '#718095', '#EEF3F9', '#BEC9D7', '#8796A8', '#F5F8FC', '#C9D3E0', '#8E9CAD'],
      nm: { ko: '플래티넘 실버', en: 'Platinum Silver', ja: 'プラチナシルバー', zh: '铂银', es: 'Plata platino', fr: 'Argent platine', hi: 'प्लैटिनम सिल्वर', de: 'Platin-Silber', ar: 'فضي بلاتيني', pt: 'Prata platina', it: 'Argento platino', th: 'แพลตินัมซิลเวอร์', id: 'Perak platinum', vi: 'Bạc bạch kim', nl: 'Platina zilver' }
    },
    rosegold: {
      sw: 'linear-gradient(135deg,#FFD9CB,#EFA890 50%,#B06A58)',
      tex: 'brushed',
      stops: ['#FFD9CB', '#F2B29B', '#D48B74', '#9C5F4F', '#FFD2C2', '#EBA58D', '#B87765', '#FFDCCC', '#EEAF98', '#BD7867'],
      nm: { ko: '로즈골드', en: 'Rose Gold', ja: 'ローズゴールド', zh: '玫瑰金', es: 'Oro rosa', fr: 'Or rose', hi: 'रोज़ गोल्ड', de: 'Roségold', ar: 'ذهب وردي', pt: 'Ouro rosé', it: 'Oro rosa', th: 'โรสโกลด์', id: 'Rose gold', vi: 'Vàng hồng', nl: 'Roségoud' }
    },
    emerald: {
      sw: 'linear-gradient(135deg,#8AF5CC,#2BCB92 50%,#0B6E54)',
      tex: 'none',
      stops: ['#8AF5CC', '#34D29C', '#129C72', '#0B6E54', '#7BF2C4', '#2BCB92', '#0F9B6E', '#86F3C8', '#2FCE96', '#118F68'],
      nm: { ko: '에메랄드', en: 'Emerald', ja: 'エメラルド', zh: '祖母绿', es: 'Esmeralda', fr: 'Émeraude', hi: 'एमराल्ड', de: 'Smaragd', ar: 'زمردي', pt: 'Esmeralda', it: 'Smeraldo', th: 'มรกต', id: 'Zamrud', vi: 'Lục bảo', nl: 'Smaragd' }
    },
    matte: {
      sw: 'linear-gradient(135deg,#5A6270,#2B3038 52%,#0D0F12)',
      tex: 'matte',
      stops: ['#4E5560', '#363C45', '#22262C', '#101317', '#49505A', '#2F353D', '#181C21', '#505863', '#343A43', '#1B1F25'],
      nm: { ko: '매트 블랙', en: 'Matte Black', ja: 'マットブラック', zh: '哑光黑', es: 'Negro mate', fr: 'Noir mat', hi: 'मैट ब्लैक', de: 'Mattes Schwarz', ar: 'أسود مطفي', pt: 'Preto fosco', it: 'Nero opaco', th: 'แมตต์แบล็ก', id: 'Hitam doff', vi: 'Đen nhám', nl: 'Mat zwart' }
    }
  };
  var THEME_ORDER = ['gold', 'brand', 'silver', 'rosegold', 'emerald', 'matte'];
  var DEFAULT_THEME = 'brand';

  var UI = {
    ko: { kick: '무료 미리보기 · 0.1초', title: '실시간 컬러·메탈 스튜디오', sub: '색 칩을 누르면 0.1초 만에 바뀝니다. 별이에게 “골드”라고 말해도 돼요.', upload: '🖼️ 내 로고 올리기 (PNG/SVG)', download: '⬇️ 고화질 PNG 다운로드', save: '🔐 내 보관함 링크 받기', vaultLabel: '내 전용 보관함 링크', copy: '복사', copied: '복사했어요!', open: '보관함 열기 →', preview: '로고 미리보기', changed: '🎨 {name} — 0.1초에 바꿨어요!', downloaded: '고화질 PNG로 저장했어요!', uploaded: '내 로고를 불러왔어요. 칩을 눌러 색을 바꿔 보세요.', badfile: 'PNG · JPG · SVG 이미지 파일을 올려 주세요 (5MB 이하).', vaultMissing: '보관함을 찾을 수 없어요. 로고 라운지에서 보관함 링크를 먼저 받아 주세요.', vaultBack: '← 로고 라운지로 가기', editReq: '✏️ 수정 요청', editPre: '로고 수정 요청 — 내 보관함 ', toCrystal: '💎 이 로고 그대로 크리스탈 라운지에 얹기 →', banner: '🎉 2027 새해 그랜드 오픈 — 신상 3종 정식 오픈 · 미리보기 무료 · 선착순 100명 · 1월 7일까지', bannerCta: '자세히 →', my: '내 로고', master: '마스터 로고', saved: '내 보관함에 저장했어요. 아래 링크를 열면 언제든 다시 바꿀 수 있어요.', noVaultYours: '아직 보관함에 저장 전이에요 — 아래 버튼으로 내 보관함 링크를 받아 보세요.', brandLb: '내 브랜드명 합성 미리보기', reset: '기본으로', timing: '{ms}ms' },
    en: { kick: 'FREE PREVIEW · 0.1s', title: 'Live color & metal studio', sub: 'Tap a color chip to change it in 0.1s. Or say “gold” to Byuri.', upload: '🖼️ Upload my logo (PNG/SVG)', download: '⬇️ Download HD PNG', save: '🔐 Get my vault link', vaultLabel: 'My private vault link', copy: 'Copy', copied: 'Copied!', open: 'Open vault →', preview: 'Logo preview', changed: '🎨 {name} — done in 0.1s!', downloaded: 'Saved as HD PNG!', uploaded: 'Your logo is loaded. Tap a chip to recolor it.', badfile: 'Please upload a PNG, JPG or SVG image (up to 5MB).', vaultMissing: 'Vault not found. Get your vault link in the Logo Lounge first.', vaultBack: '← Back to Logo Lounge', editReq: '✏️ Request a change', editPre: 'Logo change request — my vault ', toCrystal: '💎 Put this logo on the Crystal Lounge →', banner: '🎉 2027 New Year Grand Opening — all 3 new products now on sale · free preview · first 100 · until Jan 7', bannerCta: 'Learn more →', my: 'My logo', master: 'Master logo', saved: 'Saved to your vault. Open the link below to recolor it anytime.', noVaultYours: 'Not saved to a vault yet — tap the button below to get your vault link.', brandLb: 'Your brand name composited live', reset: 'Reset', timing: '{ms}ms' },
    ja: { kick: '無料プレビュー · 0.1秒', title: 'リアルタイム カラー・メタル スタジオ', sub: 'カラーチップを押せば0.1秒で変わります。ビョリに「ゴールド」と話してもOK。', upload: '🖼️ 自分のロゴを上げる (PNG/SVG)', download: '⬇️ 高画質PNGをダウンロード', save: '🔐 保管庫リンクを受け取る', vaultLabel: '専用保管庫リンク', copy: 'コピー', copied: 'コピーしました！', open: '保管庫を開く →', preview: 'ロゴプレビュー', changed: '🎨 {name} — 0.1秒で変えました！', downloaded: '高画質PNGで保存しました！', uploaded: 'ロゴを読み込みました。チップを押して色を変えてみてください。', badfile: 'PNG・JPG・SVG画像を上げてください（5MB以下）。', vaultMissing: '保管庫が見つかりません。ロゴラウンジで保管庫リンクを先に受け取ってください。', vaultBack: '← ロゴラウンジへ', editReq: '✏️ 修正依頼', editPre: 'ロゴ修正依頼 — 保管庫 ', toCrystal: '💎 このロゴをそのままクリスタルラウンジに載せる →', banner: '🎉 2027 新年グランドオープン — 新商品3種が正式オープン · プレビュー無料 · 先着100名 · 1月7日まで', bannerCta: '詳しく →', my: '自分のロゴ', master: 'マスターロゴ', saved: '保管庫に保存しました。下のリンクからいつでも変えられます。', noVaultYours: 'まだ保管庫に保存していません — 下のボタンで保管庫リンクを受け取ってください。', brandLb: 'ブランド名を合成プレビュー', reset: '基本に戻す', timing: '{ms}ms' },
    zh: { kick: '免费预览 · 0.1秒', title: '实时色彩·金属工作室', sub: '点一下色块，0.1秒换色。也可以对 Byuri 说“金色”。', upload: '🖼️ 上传我的标志 (PNG/SVG)', download: '⬇️ 下载高清 PNG', save: '🔐 获取我的保管箱链接', vaultLabel: '我的专属保管箱链接', copy: '复制', copied: '已复制！', open: '打开保管箱 →', preview: '标志预览', changed: '🎨 {name} — 0.1秒已换好！', downloaded: '已保存为高清 PNG！', uploaded: '已载入你的标志。点选色卡即可换色。', badfile: '请上传 PNG、JPG 或 SVG 图片（5MB 以内）。', vaultMissing: '找不到保管箱。请先在标志会客厅获取保管箱链接。', vaultBack: '← 回到标志会客厅', editReq: '✏️ 申请修改', editPre: '标志修改申请 — 我的保管箱 ', toCrystal: '💎 把这个标志直接放到水晶会客厅 →', banner: '🎉 2027 新年盛大开业 — 3款新品正式上线 · 免费预览 · 前100名 · 截至1月7日', bannerCta: '了解详情 →', my: '我的标志', master: '主标志', saved: '已存入你的保管箱。打开下方链接可随时更换。', noVaultYours: '尚未存入保管箱 — 点下方按钮获取你的保管箱链接。', brandLb: '品牌名实时合成预览', reset: '恢复默认', timing: '{ms}ms' },
    es: { kick: 'VISTA PREVIA GRATIS · 0,1 s', title: 'Estudio de color y metal en vivo', sub: 'Toca un color y cambia en 0,1 s. O dile “dorado” a Byuri.', upload: '🖼️ Subir mi logo (PNG/SVG)', download: '⬇️ Descargar PNG HD', save: '🔐 Obtener mi enlace de caja', vaultLabel: 'Mi enlace de caja privada', copy: 'Copiar', copied: '¡Copiado!', open: 'Abrir caja →', preview: 'Vista previa del logo', changed: '🎨 {name} — ¡listo en 0,1 s!', downloaded: '¡Guardado como PNG HD!', uploaded: 'Logo cargado. Toca un chip para cambiar el color.', badfile: 'Sube una imagen PNG, JPG o SVG (máx. 5 MB).', vaultMissing: 'No se encontró la caja. Pide primero tu enlace en la Sala de Logos.', vaultBack: '← Volver a la Sala de Logos', editReq: '✏️ Pedir un cambio', editPre: 'Solicitud de cambio de logo — mi caja ', toCrystal: '💎 Poner este logo en la Sala Cristal →', banner: '🎉 Gran apertura de Año Nuevo 2027 — los 3 productos nuevos ya a la venta · vista previa gratis · primeros 100 · hasta el 7 de enero', bannerCta: 'Ver más →', my: 'Mi logo', master: 'Logo maestro', saved: 'Guardado en tu caja. Abre el enlace de abajo para cambiar el color cuando quieras.', noVaultYours: 'Aún no está en una caja — pulsa el botón de abajo para obtener tu enlace.', brandLb: 'Tu marca compuesta en vivo', reset: 'Restablecer', timing: '{ms}ms' },
    fr: { kick: 'APERÇU GRATUIT · 0,1 s', title: 'Studio couleur & métal en direct', sub: 'Touchez une couleur : ça change en 0,1 s. Ou dites « or » à Byuri.', upload: '🖼️ Importer mon logo (PNG/SVG)', download: '⬇️ Télécharger le PNG HD', save: '🔐 Obtenir mon lien de coffre', vaultLabel: 'Mon lien de coffre privé', copy: 'Copier', copied: 'Copié !', open: 'Ouvrir le coffre →', preview: 'Aperçu du logo', changed: '🎨 {name} — fait en 0,1 s !', downloaded: 'Enregistré en PNG HD !', uploaded: 'Logo chargé. Touchez une pastille pour changer la couleur.', badfile: 'Veuillez importer une image PNG, JPG ou SVG (5 Mo max).', vaultMissing: 'Coffre introuvable. Obtenez d’abord votre lien dans le Salon Logo.', vaultBack: '← Retour au Salon Logo', editReq: '✏️ Demander une modification', editPre: 'Demande de modification du logo — mon coffre ', toCrystal: '💎 Mettre ce logo sur le Salon Cristal →', banner: '🎉 Grande ouverture du Nouvel An 2027 — les 3 nouveaux produits sont en vente · aperçu gratuit · 100 premiers · jusqu’au 7 janvier', bannerCta: 'En savoir plus →', my: 'Mon logo', master: 'Logo maître', saved: 'Enregistré dans votre coffre. Ouvrez le lien ci-dessous pour le modifier à tout moment.', noVaultYours: 'Pas encore dans un coffre — touchez le bouton ci-dessous pour obtenir votre lien.', brandLb: 'Votre marque composée en direct', reset: 'Réinitialiser', timing: '{ms}ms' },
    hi: { kick: 'मुफ़्त पूर्वावलोकन · 0.1 सेकंड', title: 'लाइव रंग-धातु स्टूडियो', sub: 'रंग चिप पर टैप करें — 0.1 सेकंड में बदल जाएगा। या ब्युरी से “गोल्ड” कहें।', upload: '🖼️ मेरा लोगो अपलोड करें (PNG/SVG)', download: '⬇️ HD PNG डाउनलोड करें', save: '🔐 मेरा तिजोरी लिंक लें', vaultLabel: 'मेरा निजी तिजोरी लिंक', copy: 'कॉपी', copied: 'कॉपी हो गया!', open: 'तिजोरी खोलें →', preview: 'लोगो पूर्वावलोकन', changed: '🎨 {name} — 0.1 सेकंड में तैयार!', downloaded: 'HD PNG में सेव हो गया!', uploaded: 'आपका लोगो लोड हो गया। रंग बदलने के लिए चिप दबाएँ।', badfile: 'कृपया PNG, JPG या SVG इमेज अपलोड करें (5MB तक)।', vaultMissing: 'तिजोरी नहीं मिली। पहले लोगो लाउंज से तिजोरी लिंक लें।', vaultBack: '← लोगो लाउंज पर वापस', editReq: '✏️ बदलाव का अनुरोध', editPre: 'लोगो बदलाव अनुरोध — मेरी तिजोरी ', toCrystal: '💎 इसी लोगो को क्रिस्टल लाउंज पर लगाएँ →', banner: '🎉 2027 नए साल का ग्रैंड ओपनिंग — तीनों नए उत्पाद अब उपलब्ध · मुफ़्त प्रीव्यू · पहले 100 · 7 जनवरी तक', bannerCta: 'और जानें →', my: 'मेरा लोगो', master: 'मास्टर लोगो', saved: 'आपकी तिजोरी में सेव हो गया। नीचे दिए लिंक से कभी भी रंग बदलें।', noVaultYours: 'अभी तिजोरी में सेव नहीं — नीचे के बटन से अपना तिजोरी लिंक लें।', brandLb: 'आपका ब्रांड नाम लाइव जुड़ा हुआ', reset: 'रीसेट', timing: '{ms}ms' },
    de: { kick: 'KOSTENLOSE VORSCHAU · 0,1 s', title: 'Live-Farb- & Metall-Studio', sub: 'Tippe auf eine Farbe – in 0,1 s geändert. Oder sag Byuri „Gold“.', upload: '🖼️ Mein Logo hochladen (PNG/SVG)', download: '⬇️ HD-PNG herunterladen', save: '🔐 Meinen Tresor-Link holen', vaultLabel: 'Mein privater Tresor-Link', copy: 'Kopieren', copied: 'Kopiert!', open: 'Tresor öffnen →', preview: 'Logo-Vorschau', changed: '🎨 {name} — in 0,1 s fertig!', downloaded: 'Als HD-PNG gespeichert!', uploaded: 'Logo geladen. Tippe auf einen Chip, um die Farbe zu ändern.', badfile: 'Bitte ein PNG-, JPG- oder SVG-Bild hochladen (max. 5 MB).', vaultMissing: 'Tresor nicht gefunden. Hol dir zuerst den Tresor-Link in der Logo-Lounge.', vaultBack: '← Zurück zur Logo-Lounge', editReq: '✏️ Änderung anfragen', editPre: 'Logo-Änderungswunsch — mein Tresor ', toCrystal: '💎 Dieses Logo auf die Kristall-Lounge setzen →', banner: '🎉 Neujahrs-Grand-Opening 2027 — alle 3 neuen Produkte jetzt erhältlich · kostenlose Vorschau · erste 100 · bis 7. Januar', bannerCta: 'Mehr →', my: 'Mein Logo', master: 'Master-Logo', saved: 'In deinem Tresor gespeichert. Öffne den Link unten, um jederzeit umzufärben.', noVaultYours: 'Noch nicht im Tresor — tippe unten, um deinen Tresor-Link zu holen.', brandLb: 'Dein Markenname live eingeblendet', reset: 'Zurücksetzen', timing: '{ms}ms' },
    ar: { kick: 'معاينة مجانية · 0.1 ثانية', title: 'استوديو اللون والمعدن المباشر', sub: 'اضغط على لون ليتغير في 0.1 ثانية، أو قل «ذهبي» لبيوري.', upload: '🖼️ رفع شعارى (PNG/SVG)', download: '⬇️ تنزيل PNG بجودة عالية', save: '🔐 احصل على رابط خزانتي', vaultLabel: 'رابط خزانتي الخاصة', copy: 'نسخ', copied: 'تم النسخ!', open: 'افتح الخزانة →', preview: 'معاينة الشعار', changed: '🎨 {name} — تم في 0.1 ثانية!', downloaded: 'تم الحفظ بصيغة PNG عالية الجودة!', uploaded: 'تم تحميل شعارك. اضغط على أي لون لتغييره.', badfile: 'يرجى رفع صورة PNG أو JPG أو SVG (حتى 5 ميجابايت).', vaultMissing: 'الخزانة غير موجودة. احصل على رابط خزانتك من صالة الشعار أولًا.', vaultBack: '← العودة إلى صالة الشعار', editReq: '✏️ طلب تعديل', editPre: 'طلب تعديل الشعار — خزانتي ', toCrystal: '💎 ضع هذا الشعار كما هو في صالة الكريستال →', banner: '🎉 الافتتاح الكبير للعام الجديد 2027 — المنتجات الثلاثة الجديدة متاحة الآن · معاينة مجانية · أول 100 · حتى 7 يناير', bannerCta: 'التفاصيل →', my: 'شعاري', master: 'الشعار الرئيسي', saved: 'تم الحفظ في خزانتك. افتح الرابط أدناه لتغيير اللون في أي وقت.', noVaultYours: 'لم يُحفظ في خزانة بعد — اضغط الزر أدناه للحصول على رابط خزانتك.', brandLb: 'اسم علامتك مركّب مباشرةً', reset: 'إعادة', timing: '{ms}ms' },
    pt: { kick: 'PRÉVIA GRÁTIS · 0,1 s', title: 'Estúdio de cor e metal ao vivo', sub: 'Toque numa cor e mude em 0,1 s. Ou diga “dourado” à Byuri.', upload: '🖼️ Enviar meu logo (PNG/SVG)', download: '⬇️ Baixar PNG em alta', save: '🔐 Receber meu link do cofre', vaultLabel: 'Meu link do cofre privado', copy: 'Copiar', copied: 'Copiado!', open: 'Abrir cofre →', preview: 'Prévia do logo', changed: '🎨 {name} — pronto em 0,1 s!', downloaded: 'Salvo em PNG de alta qualidade!', uploaded: 'Logo carregado. Toque numa opção para trocar a cor.', badfile: 'Envie uma imagem PNG, JPG ou SVG (até 5 MB).', vaultMissing: 'Cofre não encontrado. Receba primeiro o link do cofre na Sala do Logo.', vaultBack: '← Voltar à Sala do Logo', editReq: '✏️ Pedir alteração', editPre: 'Pedido de alteração do logo — meu cofre ', toCrystal: '💎 Colocar este logo na Sala Cristal →', banner: '🎉 Grande abertura de Ano Novo 2027 — os 3 produtos novos já à venda · prévia grátis · primeiros 100 · até 7 de janeiro', bannerCta: 'Saiba mais →', my: 'Meu logo', master: 'Logo mestre', saved: 'Salvo no seu cofre. Abra o link abaixo para trocar a cor quando quiser.', noVaultYours: 'Ainda não está num cofre — toque no botão abaixo para receber seu link.', brandLb: 'Sua marca composta ao vivo', reset: 'Redefinir', timing: '{ms}ms' },
    it: { kick: 'ANTEPRIMA GRATUITA · 0,1 s', title: 'Studio colore e metallo in diretta', sub: 'Tocca un colore e cambia in 0,1 s. Oppure di’ “oro” a Byuri.', upload: '🖼️ Carica il mio logo (PNG/SVG)', download: '⬇️ Scarica PNG HD', save: '🔐 Ottieni il link della mia cassaforte', vaultLabel: 'Il mio link della cassaforte', copy: 'Copia', copied: 'Copiato!', open: 'Apri la cassaforte →', preview: 'Anteprima del logo', changed: '🎨 {name} — fatto in 0,1 s!', downloaded: 'Salvato come PNG HD!', uploaded: 'Logo caricato. Tocca una pastiglia per cambiare colore.', badfile: 'Carica un’immagine PNG, JPG o SVG (max 5 MB).', vaultMissing: 'Cassaforte non trovata. Ottieni prima il link nella Lounge Logo.', vaultBack: '← Torna alla Lounge Logo', editReq: '✏️ Chiedi una modifica', editPre: 'Richiesta modifica logo — la mia cassaforte ', toCrystal: '💎 Metti questo logo sulla Lounge Cristallo →', banner: '🎉 Grande apertura del Nuovo Anno 2027 — i 3 nuovi prodotti sono in vendita · anteprima gratuita · primi 100 · fino al 7 gennaio', bannerCta: 'Scopri di più →', my: 'Il mio logo', master: 'Logo maestro', saved: 'Salvato nella tua cassaforte. Apri il link qui sotto per cambiare colore quando vuoi.', noVaultYours: 'Non è ancora in una cassaforte — tocca il pulsante qui sotto per ottenere il link.', brandLb: 'Il tuo marchio composto dal vivo', reset: 'Reimposta', timing: '{ms}ms' },
    th: { kick: 'ดูตัวอย่างฟรี · 0.1 วินาที', title: 'สตูดิโอสีและเมทัลแบบเรียลไทม์', sub: 'แตะชิปสี เปลี่ยนใน 0.1 วินาที หรือบอกบยูรีว่า “ทอง”', upload: '🖼️ อัปโหลดโลโก้ของฉัน (PNG/SVG)', download: '⬇️ ดาวน์โหลด PNG คุณภาพสูง', save: '🔐 รับลิงก์ตู้เก็บของฉัน', vaultLabel: 'ลิงก์ตู้เก็บส่วนตัวของฉัน', copy: 'คัดลอก', copied: 'คัดลอกแล้ว!', open: 'เปิดตู้เก็บ →', preview: 'ตัวอย่างโลโก้', changed: '🎨 {name} — เสร็จใน 0.1 วินาที!', downloaded: 'บันทึกเป็น PNG คุณภาพสูงแล้ว!', uploaded: 'โหลดโลโก้แล้ว แตะชิปเพื่อเปลี่ยนสี', badfile: 'กรุณาอัปโหลดภาพ PNG, JPG หรือ SVG (ไม่เกิน 5MB)', vaultMissing: 'ไม่พบตู้เก็บ กรุณารับลิงก์ตู้เก็บจากโลโก้เลานจ์ก่อน', vaultBack: '← กลับไปโลโก้เลานจ์', editReq: '✏️ ขอแก้ไข', editPre: 'ขอแก้ไขโลโก้ — ตู้เก็บ ', toCrystal: '💎 นำโลโก้นี้ไปวางที่คริสตัลเลานจ์ →', banner: '🎉 เปิดตัวปีใหม่ 2027 — สินค้าใหม่ทั้ง 3 เปิดขายแล้ว · ดูตัวอย่างฟรี · 100 คนแรกหรือถึง 7 มกราคม', bannerCta: 'ดูเพิ่มเติม →', my: 'โลโก้ของฉัน', master: 'โลโก้หลัก', saved: 'บันทึกในตู้เก็บของคุณแล้ว เปิดลิงก์ด้านล่างเพื่อเปลี่ยนสีได้ทุกเมื่อ', noVaultYours: 'ยังไม่ได้บันทึกในตู้เก็บ — กดปุ่มด้านล่างเพื่อรับลิงก์', brandLb: 'ชื่อแบรนด์ของคุณซ้อนแบบเรียลไทม์', reset: 'รีเซ็ต', timing: '{ms}ms' },
    id: { kick: 'PRATINJAU GRATIS · 0,1 dtk', title: 'Studio warna & logam langsung', sub: 'Ketuk chip warna, berubah dalam 0,1 detik. Atau bilang “emas” ke Byuri.', upload: '🖼️ Unggah logo saya (PNG/SVG)', download: '⬇️ Unduh PNG kualitas tinggi', save: '🔐 Dapatkan tautan brankas saya', vaultLabel: 'Tautan brankas pribadi saya', copy: 'Salin', copied: 'Tersalin!', open: 'Buka brankas →', preview: 'Pratinjau logo', changed: '🎨 {name} — selesai dalam 0,1 dtk!', downloaded: 'Tersimpan sebagai PNG HD!', uploaded: 'Logo dimuat. Ketuk chip untuk mengganti warna.', badfile: 'Unggah gambar PNG, JPG, atau SVG (maks. 5MB).', vaultMissing: 'Brankas tidak ditemukan. Ambil dulu tautan brankas di Lounge Logo.', vaultBack: '← Kembali ke Lounge Logo', editReq: '✏️ Minta perubahan', editPre: 'Permintaan ubah logo — brankas saya ', toCrystal: '💎 Pasang logo ini di Lounge Kristal →', banner: '🎉 Grand Opening Tahun Baru 2027 — 3 produk baru resmi dijual · pratinjau gratis · 100 pertama · hingga 7 Januari', bannerCta: 'Selengkapnya →', my: 'Logo saya', master: 'Logo utama', saved: 'Tersimpan di brankas Anda. Buka tautan di bawah untuk mengubah warna kapan saja.', noVaultYours: 'Belum tersimpan di brankas — ketuk tombol di bawah untuk mendapatkan tautan.', brandLb: 'Nama merek Anda langsung terpasang', reset: 'Atur ulang', timing: '{ms}ms' },
    vi: { kick: 'XEM TRƯỚC MIỄN PHÍ · 0,1 giây', title: 'Studio màu & kim loại trực tiếp', sub: 'Chạm vào ô màu để đổi trong 0,1 giây. Hoặc nói “vàng” với Byuri.', upload: '🖼️ Tải logo của tôi (PNG/SVG)', download: '⬇️ Tải PNG chất lượng cao', save: '🔐 Lấy liên kết kho của tôi', vaultLabel: 'Liên kết kho riêng của tôi', copy: 'Sao chép', copied: 'Đã sao chép!', open: 'Mở kho →', preview: 'Xem trước logo', changed: '🎨 {name} — xong trong 0,1 giây!', downloaded: 'Đã lưu PNG chất lượng cao!', uploaded: 'Đã tải logo. Chạm vào ô màu để đổi màu.', badfile: 'Vui lòng tải ảnh PNG, JPG hoặc SVG (tối đa 5MB).', vaultMissing: 'Không tìm thấy kho. Hãy lấy liên kết kho ở Phòng chờ Logo trước.', vaultBack: '← Quay lại Phòng chờ Logo', editReq: '✏️ Yêu cầu sửa', editPre: 'Yêu cầu sửa logo — kho của tôi ', toCrystal: '💎 Đặt logo này lên Phòng chờ Pha lê →', banner: '🎉 Khai trương Năm mới 2027 — 3 sản phẩm mới chính thức mở bán · xem trước miễn phí · 100 người đầu hoặc đến 7 tháng 1', bannerCta: 'Xem thêm →', my: 'Logo của tôi', master: 'Logo gốc', saved: 'Đã lưu vào kho của bạn. Mở liên kết bên dưới để đổi màu bất cứ lúc nào.', noVaultYours: 'Chưa lưu vào kho — nhấn nút bên dưới để lấy liên kết kho.', brandLb: 'Tên thương hiệu của bạn ghép trực tiếp', reset: 'Đặt lại', timing: '{ms}ms' },
    nl: { kick: 'GRATIS VOORBEELD · 0,1 s', title: 'Live kleur- & metaalstudio', sub: 'Tik op een kleur en het verandert in 0,1 s. Of zeg “goud” tegen Byuri.', upload: '🖼️ Mijn logo uploaden (PNG/SVG)', download: '⬇️ HD-PNG downloaden', save: '🔐 Mijn kluislink ontvangen', vaultLabel: 'Mijn privé-kluislink', copy: 'Kopiëren', copied: 'Gekopieerd!', open: 'Kluis openen →', preview: 'Logo-voorbeeld', changed: '🎨 {name} — klaar in 0,1 s!', downloaded: 'Opgeslagen als HD-PNG!', uploaded: 'Logo geladen. Tik op een chip om de kleur te wisselen.', badfile: 'Upload een PNG-, JPG- of SVG-afbeelding (max. 5 MB).', vaultMissing: 'Kluis niet gevonden. Haal eerst je kluislink in de Logo Lounge.', vaultBack: '← Terug naar de Logo Lounge', editReq: '✏️ Wijziging aanvragen', editPre: 'Logo-wijzigingsverzoek — mijn kluis ', toCrystal: '💎 Dit logo op de Kristal Lounge zetten →', banner: '🎉 Nieuwjaars-Grand-Opening 2027 — alle 3 nieuwe producten nu te koop · gratis voorbeeld · eerste 100 · tot 7 januari', bannerCta: 'Meer →', my: 'Mijn logo', master: 'Masterlogo', saved: 'Opgeslagen in je kluis. Open de link hieronder om altijd de kleur te wisselen.', noVaultYours: 'Nog niet in een kluis — tik op de knop hieronder om je kluislink te ontvangen.', brandLb: 'Je merknaam live samengevoegd', reset: 'Resetten', timing: '{ms}ms' }
  };

  function lang() {
    var l = String(document.documentElement.getAttribute('lang') || 'ko').toLowerCase().slice(0, 2);
    if (UI[l]) return l;
    try { var m = String(localStorage.getItem('se_logo_lang') || localStorage.getItem('se_lang_manual') || '').slice(0, 2).toLowerCase(); if (UI[m]) return m; } catch (e) {}
    return 'ko';
  }
  function t(k, vars) {
    var s = (UI[lang()] || UI.ko)[k];
    if (s == null) s = UI.ko[k] || '';
    if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]);
    return s;
  }
  function themeName(key) { var th = THEMES[key] || THEMES[DEFAULT_THEME]; return (th.nm[lang()] || th.nm.en || th.nm.ko); }

  /* ── 마스터 SVG 원문 (crystal/se-logo.svg 와 같은 내용 — 실시간 재채색용) ── */
  var MASTER_SVG = null;
  var MASTER_URL = '/crystal/se-logo.svg?v=20270103a';

  function fetchMaster(cb) {
    if (MASTER_SVG) { cb(MASTER_SVG); return; }
    try {
      fetch(MASTER_URL, { cache: 'force-cache' }).then(function (r) { return r.text(); }).then(function (txt) {
        if (txt && txt.indexOf('<svg') > -1) { MASTER_SVG = txt; cb(txt); } else cb(null);
      }).catch(function () { cb(null); });
    } catch (e) { cb(null); }
  }

  function themedSvg(text, stops) {
    var i = 0;
    var out = String(text).replace(/stop-color="#[0-9A-Fa-f]{3,8}"/g, function () { var c = stops[i++ % stops.length]; return 'stop-color="' + c + '"'; });
    return out;
  }

  function loadImg(src) {
    return new Promise(function (res, rej) { var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('img')); }; im.src = src; });
  }

  /* ── 캔버스 렌더 (0.1초) ── */
  function Painter(canvas) {
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.uploadedImg = null;   // HTMLImageElement | null
    this.theme = DEFAULT_THEME;
    this.svgText = null;
  }
  Painter.prototype.render = function (themeKey) {
    if (themeKey) this.theme = themeKey;
    var th = THEMES[this.theme] || THEMES[DEFAULT_THEME];
    var ctx = this.ctx, W = this.c.width, H = this.c.height;
    var self = this;
    var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
    ctx.clearRect(0, 0, W, H);
    function finish() { self.lastMs = Math.round(((window.performance && performance.now) ? performance.now() : Date.now()) - t0); return self.lastMs; }
    if (this.uploadedImg) {
      // 내 로고: 알파 마스크 그대로, 색은 테마 그라디언트(source-in)로
      var im = this.uploadedImg;
      var pad = 70, s = Math.min((W - pad * 2) / im.width, (H - pad * 2) / im.height);
      var dw = im.width * s, dh = im.height * s, dx = (W - dw) / 2, dy = (H - dh) / 2;
      ctx.save(); ctx.clearRect(0, 0, W, H); ctx.drawImage(im, dx, dy, dw, dh);
      var g = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
      g.addColorStop(0, th.stops[0]); g.addColorStop(0.4, th.stops[1]); g.addColorStop(0.75, th.stops[2]); g.addColorStop(1, th.stops[3]);
      ctx.globalCompositeOperation = 'source-in'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.restore();
      this.texture(th);
      return finish();
    }
    // 마스터 로고: 테마 색으로 바꾼 SVG를 그린다
    if (this.svgText) {
      var svg = themedSvg(this.svgText, th.stops);
      var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      loadImg(url).then(function (img) { ctx.clearRect(0, 0, W, H); ctx.drawImage(img, 0, 0, W, H); self.texture(th); }).catch(function () {});
    }
    return finish();
  };

  Painter.prototype.texture = function (th) {
    if (th.tex === 'none') return;
    var ctx = this.ctx, W = this.c.width, H = this.c.height;
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    if (th.tex === 'brushed') {
      // 가로 브러시드 메탈 결: 밝은/어두운 가는 띠를 알파 안쪽에만
      var seed = 12345;
      function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
      for (var y = 0; y < H; y += 2) {
        var v = (rnd() - 0.5) * 0.22;
        ctx.fillStyle = v > 0 ? 'rgba(255,255,255,' + v.toFixed(3) + ')' : 'rgba(0,0,0,' + (-v).toFixed(3) + ')';
        ctx.fillRect(0, y, W, 2);
      }
      var gl = ctx.createLinearGradient(0, 0, W, H);
      gl.addColorStop(0, 'rgba(255,255,255,.20)'); gl.addColorStop(0.35, 'rgba(255,255,255,0)'); gl.addColorStop(0.65, 'rgba(0,0,0,.10)'); gl.addColorStop(1, 'rgba(255,255,255,.10)');
      ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
    } else if (th.tex === 'matte') {
      ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(0, 0, W * .5, H);
    }
    ctx.restore();
  };

  Painter.prototype.download = function (filename) {
    var self = this;
    try {
      var url = this.c.toDataURL('image/png');
      var a = document.createElement('a'); a.href = url; a.download = filename || ('shorts-evolve-logo-' + this.theme + '-1024.png');
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      return true;
    } catch (e) { return false; }
  };

  /* ── 색 명령어 인식 (별이 말로/글로 묻기) ── */
  var COLOR_WORDS = [
    ['rosegold', /로즈\s*골드|로즈골드|rose\s*gold|rosegold|ローズゴールド|玫瑰金|oro\s*rosa|or\s*rose|roségold|rosé|ذهب\s*وردي|ouro\s*ros|oro\s*rosa|โรสโกลด์|rose\s*gold|hồng|roségoud/i],
    ['gold', /골드|금색|금빛|금으로|도금|gold|ゴールド|金色|金に|dorado|oro|or\b|ذهب|ذهبي|dourado|ouro|oro|ทอง|emas|vàng|goud/i],
    ['silver', /실버|은색|은빛|플래티넘|silver|platinum|シルバー|銀|银|plata|argent|silber|فضي|prata|argento|เงิน|perak|bạc|zilver/i],
    ['emerald', /에메랄드|초록|녹색|그린|emerald|green|エメラルド|緑|绿|esmeralda|émeraude|vert|smaragd|grün|زمرد|أخضر|verde|smeraldo|มรกต|เขียว|zamrud|hijau|lục bảo|xanh lá|groen/i],
    ['matte', /매트|블랙|검정|검은|까만|matte|black|マット|黒|黑|negro|mate|noir|mat|schwarz|أسود|مطفي|preto|fosco|nero|opaco|ดำ|hitam|đen|zwart/i],
    ['gold', /24k|24\s*케이|브러시드|brushed|ブラッシュ|拉丝|cepillado|brossé|gebürstet|مصقول|escovado|spazzolato|ขัด| brushed/i],
    ['brand', /블루|파랑|파란|파란색|하늘색|보라|바이올렛|기본|원래|brand|blue|violet|ブルー|青|紫|azul|violeta|bleu|blau|أزرق|بنفسجي|azul|viol|blu|vio|บลู|น้ำเงิน|biru|violet|xanh dương|tím|blauw|paars/i]
  ];
  function detectTheme(text) {
    var s = String(text || '').trim(); if (!s) return null;
    for (var i = 0; i < COLOR_WORDS.length; i++) { if (COLOR_WORDS[i][1].test(s)) return COLOR_WORDS[i][0]; }
    return null;
  }

  /* ── 보관함(localStorage) ── */
  var VKEY = 'se_logo_vault_';
  var VCUR = 'se_logo_vault_current';
  function newId() { var s = ''; var c = 'abcdefghjkmnpqrstuvwxyz23456789'; for (var i = 0; i < 8; i++) s += c[Math.floor(Math.random() * c.length)]; return s; }
  function saveVault(id, rec) { try { localStorage.setItem(VKEY + id, JSON.stringify(rec)); localStorage.setItem(VCUR, id); return true; } catch (e) { return false; } }
  function loadVault(id) { try { var r = localStorage.getItem(VKEY + id); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
  function vaultUrl(id) { return location.origin + '/logo/view/?id=' + encodeURIComponent(id); }

  /* ─────────────────────────── /logo/ 스튜디오 ─────────────────────────── */
  function isLogoPage() { return /^\/logo\/?($|index\.html)/i.test(location.pathname); }
  function isViewPage() { return /\/logo\/view/i.test(location.pathname); }

  var CSS = [
    '.sest{margin:0 auto 14px;max-width:960px;padding:16px 14px 14px;border-radius:20px;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.22);color:inherit;font-family:inherit}',
    /* 2026-12-31 · 뮤즈 4차 — 스튜디오 바로 아래 브랜드명 입력 칸 (스튜디오와 한 몸처럼 보이게) */
    '.sest-brandfld{margin:-10px auto 14px;max-width:960px;padding:2px 14px 14px;border-radius:0 0 20px 20px;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.22);border-top:0}',
    '.sest-brandfld .fl{display:block;margin:0 0 6px;font-size:12.5px;font-weight:800;opacity:.9}',
    '.sest-brandfld .fld{width:100%;box-sizing:border-box}',
    '.sest-kick{margin:0 0 4px;font-size:10.5px;letter-spacing:.16em;font-weight:800;opacity:.62}',
    '.sest h2{margin:0 0 6px;font-size:21px;line-height:1.25;font-weight:900;letter-spacing:-.01em}',
    '.sest-sub{margin:0 0 12px;font-size:13.5px;line-height:1.55;opacity:.85;word-break:keep-all}',
    '.sest-stage{position:relative;display:flex;align-items:center;justify-content:center;padding:14px;border-radius:18px;background:radial-gradient(closest-side,rgba(40,120,220,.16),rgba(0,0,0,0) 70%),rgba(127,127,127,.10);border:1px solid rgba(127,127,127,.18)}',
    '.sest-stage canvas{width:min(72vw,300px);height:auto;aspect-ratio:1/1;display:block;filter:drop-shadow(0 10px 22px rgba(0,0,0,.24))}',
    '.sest-tag{position:absolute;top:10px;inset-inline-start:12px;font-size:10.5px;font-weight:800;letter-spacing:.08em;padding:3px 8px;border-radius:999px;background:rgba(127,127,127,.18);opacity:.8}',
    /* 2026-12-31 · 뮤즈 11번 — 브랜드명 입력 즉시 로고와 함께 합성 미리보기 */
    '.sest-brand{margin:10px 0 0;text-align:center;line-height:1.25;word-break:keep-all}',
    '.sest-brand[hidden]{display:none}',
    '.sest-brand-lb{display:block;margin:0 0 2px;font-size:10.5px;font-weight:800;letter-spacing:.08em;opacity:.62}',
    '.sest-brand b{display:block;font-size:22px;font-weight:900;letter-spacing:-.02em;color:inherit}',
    '.sest-chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 10px;justify-content:center}',
    '.sest-chip{display:inline-flex;align-items:center;gap:7px;padding:7px 12px 7px 7px;border-radius:999px;border:1.5px solid rgba(127,127,127,.30);background:rgba(127,127,127,.08);color:inherit;font:800 13px/1.2 inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.sest-chip i{width:26px;height:26px;border-radius:50%;display:inline-block;flex:0 0 26px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.4),0 2px 5px rgba(0,0,0,.18)}',
    '.sest-chip[aria-pressed="true"]{border-color:#2BA8F5;box-shadow:0 0 0 2px rgba(43,168,245,.25)}',
    '.sest-acts{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}',
    '.sest-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:8px 14px;border-radius:999px;border:1.5px solid rgba(127,127,127,.30);background:rgba(127,127,127,.08);color:inherit;font:800 13.5px/1.2 inherit;cursor:pointer;text-decoration:none;-webkit-tap-highlight-color:transparent}',
    '.sest-btn.primary{background:linear-gradient(135deg,#0FD6B4,#2BA8F5 55%,#6C63FF);color:#fff;border-color:transparent}',
    '.sest-vault{margin-top:10px;padding:10px 12px;border-radius:14px;background:rgba(43,168,245,.10);border:1px solid rgba(43,168,245,.35)}',
    '.sest-vault label{display:block;font-size:12px;font-weight:800;opacity:.8;margin-bottom:5px}',
    '.sest-vrow{display:flex;gap:6px;flex-wrap:wrap}',
    '.sest-vrow input{flex:1 1 180px;min-width:0;height:40px;padding:0 10px;border-radius:10px;border:1px solid rgba(127,127,127,.35);background:rgba(255,255,255,.7);color:#0D211B;font:600 12.5px/1 ui-monospace,monospace}',
    '.sest-msg{margin:8px 0 0;min-height:18px;font-size:12.5px;font-weight:700;line-height:1.45;text-align:center;opacity:.9}',
    '.sest-banner{display:block;margin:0 auto 10px;max-width:960px;padding:9px 14px;border-radius:14px;background:linear-gradient(135deg,#FFF6D8,#FFE7A8);color:#5B4408;font-weight:800;font-size:13px;line-height:1.4;text-decoration:none;text-align:center}',
    '.sest-banner b{font-weight:900}',
    '.sest-done{margin-top:10px;padding:10px 12px;border-radius:14px;background:rgba(15,214,180,.12);border:1px solid rgba(15,214,180,.4)}',
    '@media (max-width:480px){ .sest{padding:14px 12px 12px} .sest h2{font-size:19px} .sest-chip{font-size:12px} }'
  ].join('\n');

  function injectCss() { if (document.getElementById('seStudioCss')) return; var s = document.createElement('style'); s.id = 'seStudioCss'; s.textContent = CSS; document.head.appendChild(s); }

  function chipHtml() {
    var h = '';
    for (var i = 0; i < THEME_ORDER.length; i++) {
      var k = THEME_ORDER[i], th = THEMES[k];
      h += '<button type="button" class="sest-chip" data-theme="' + k + '" aria-pressed="' + (k === DEFAULT_THEME) + '"><i style="background:' + th.sw + '"></i><span>' + esc(themeName(k)) + '</span></button>';
    }
    return h;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  /* ── /logo/ 스튜디오 구축 ── */
  var painter = null, studioEl = null, msgTimer = null;
  function buildStudio() {
    var main = document.querySelector('main'); if (!main) return;
    // 히어로 바로 아래
    studioEl = document.createElement('section');
    studioEl.id = 'seStudio'; studioEl.className = 'sest';
    studioEl.setAttribute('aria-labelledby', 'seStudioTitle');
    studioEl.innerHTML =
      '<p class="sest-kick">' + esc(t('kick')) + '</p>' +
      '<h2 id="seStudioTitle">' + esc(t('title')) + '</h2>' +
      '<p class="sest-sub">' + esc(t('sub')) + '</p>' +
      '<div class="sest-stage"><span class="sest-tag" id="seStudioTag"></span><canvas id="seStudioCanvas" width="1024" height="1024" role="img" aria-label="' + esc(t('preview')) + '"></canvas></div>' +
      '<p class="sest-brand" id="seStudioBrand" hidden><span class="sest-brand-lb" id="seStudioBrandLb"></span><b id="seStudioBrandName"></b></p>' +
      '<div class="sest-chips" role="group" aria-label="' + esc(t('title')) + '">' + chipHtml() + '</div>' +
      '<div class="sest-acts">' +
        '<button type="button" class="sest-btn" id="seStudioUpload">' + esc(t('upload')) + '</button>' +
        '<input type="file" id="seStudioFile" accept="image/png,image/jpeg,image/svg+xml,image/*" hidden>' +
        '<button type="button" class="sest-btn primary" id="seStudioDl">' + esc(t('download')) + '</button>' +
        '<button type="button" class="sest-btn" id="seStudioSave">' + esc(t('save')) + '</button>' +
      '</div>' +
      '<div class="sest-vault" id="seStudioVault" hidden><label for="seStudioVaultUrl">' + esc(t('vaultLabel')) + '</label>' +
        '<div class="sest-vrow"><input id="seStudioVaultUrl" type="text" readonly spellcheck="false"><button type="button" class="sest-btn" id="seStudioCopy">' + esc(t('copy')) + '</button><a class="sest-btn primary" id="seStudioOpen" href="#">' + esc(t('open')) + '</a></div></div>' +
      '<p class="sest-msg" id="seStudioMsg" role="status" aria-live="polite"></p>';
    /* 2026-12-31 · 뮤즈 P0 — 첫 화면 주인공은 로고 작업대. 라운지 머리글 바로 아래(맨 위)에 그린다
       2026-12-31 · 뮤즈 P0 2차 — 첫 CTA 블록(#logoVipHero)이 있으면 그 바로 아래에 그린다(맨 위 = 친구 VIP 0원 신청 CTA) */
    var lh = document.getElementById('seLoungeHead');
    var vipHero = document.getElementById('logoVipHero');
    if (vipHero && vipHero.parentNode === main) main.insertBefore(studioEl, vipHero.nextSibling);
    else if (lh && lh.parentNode === main) main.insertBefore(studioEl, lh.nextSibling);
    else main.insertBefore(studioEl, main.firstChild);

    /* ══ 2026-12-31 · 뮤즈 4차 — 브랜드명 입력칸(#brand)을 스튜디오(실시간 컬러·메탈 미리보기) 바로 아래로 끌어올린다
         · 브랜드명 입력 → 합성 미리보기 시선 1초 연결 · ID·data-i18n 은 그대로라 기존 저장·검증 로직 100% 유지 ══ */
    try {
      var blEl = document.querySelector('label[for="brand"]');
      var biEl = document.getElementById('brand');
      if (blEl && biEl && !document.getElementById('seBrandFld')) {
        var wrapB = document.createElement('div'); wrapB.id = 'seBrandFld'; wrapB.className = 'sest-brandfld';
        if (blEl.parentNode) blEl.parentNode.removeChild(blEl);
        if (biEl.parentNode) biEl.parentNode.removeChild(biEl);
        wrapB.appendChild(blEl); wrapB.appendChild(biEl);
        studioEl.parentNode.insertBefore(wrapB, studioEl.nextSibling);
      }
    } catch (eB) {}

    painter = new Painter(document.getElementById('seStudioCanvas'));
    document.getElementById('seStudioTag').textContent = t('master');
    syncBrand();

    studioEl.addEventListener('click', function (ev) {
      var chip = ev.target && ev.target.closest ? ev.target.closest('.sest-chip') : null;
      if (chip) { setTheme(chip.getAttribute('data-theme'), true); return; }
      var b = ev.target && ev.target.closest ? ev.target.closest('button') : null; if (!b) return;
      if (b.id === 'seStudioUpload') { document.getElementById('seStudioFile').click(); }
      else if (b.id === 'seStudioDl') { if (painter.download()) setMsg(t('downloaded')); }
      else if (b.id === 'seStudioSave') { persistVault(true); }
      else if (b.id === 'seStudioCopy') { copyVaultLink(); }
    });
    document.getElementById('seStudioFile').addEventListener('change', function (ev) { onFile(ev.target.files && ev.target.files[0]); });

    fetchMaster(function (txt) {
      painter.svgText = txt;
      painter.render(DEFAULT_THEME);
    });
  }

  function setMsg(s) { var el = document.getElementById('seStudioMsg'); if (!el) return; el.textContent = s || ''; if (msgTimer) clearTimeout(msgTimer); if (s) msgTimer = setTimeout(function () { if (el.textContent === s) el.textContent = ''; }, 6000); }

  /* ── 2026-12-31 · 뮤즈 11번 — 브랜드명 입력 즉시 스튜디오 미리보기에 합성 (#brand → #seStudioBrand) ── */
  function syncBrand() {
    var inp = document.getElementById('brand');
    var box = document.getElementById('seStudioBrand');
    var nm = document.getElementById('seStudioBrandName');
    var lb = document.getElementById('seStudioBrandLb');
    if (!box || !nm) return;
    if (lb) lb.textContent = t('brandLb');
    var v = inp ? String(inp.value || '').replace(/\s+/g, ' ').trim().slice(0, 60) : '';
    if (!v) { box.hidden = true; nm.textContent = ''; return; }
    nm.textContent = v;
    box.hidden = false;
  }

  function setTheme(key, announce) {
    if (!THEMES[key]) return;
    var chips = document.querySelectorAll('#seStudio .sest-chip, #seVault .sest-chip');
    for (var i = 0; i < chips.length; i++) chips[i].setAttribute('aria-pressed', chips[i].getAttribute('data-theme') === key ? 'true' : 'false');
    if (painter) { painter.render(key); }
    var label = themeName(key);
    if (announce) { try { if (window.seFunnel) window.seFunnel('preview_done', { product: 'logo', source: 'studio', theme: key, lang: lang() }); } catch (e) {} }
    if (announce) setMsg(t('changed', { name: label }));
    if (window.SELounge && announce) { try { window.SELounge.say(t('changed', { name: label }), 3500); } catch (e) {} }
  }

  function onFile(file) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024 || !/^image\//i.test(file.type)) { setMsg(t('badfile')); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var dataUrl = String(fr.result || '');
      loadImg(dataUrl).then(function (img) {
        painter.uploadedImg = img; painter.uploadedData = dataUrl;
        var tag = document.getElementById('seStudioTag'); if (tag) tag.textContent = t('my');
        painter.render(painter.theme);
        setMsg(t('uploaded'));
      }).catch(function () { setMsg(t('badfile')); });
    };
    fr.readAsDataURL(file);
  }

  function persistVault(announce) {
    var id = null;
    try { id = localStorage.getItem(VCUR); } catch (e) {}
    if (!id) id = newId();
    var rec = { t: painter ? painter.theme : DEFAULT_THEME, ts: Date.now() };
    if (painter && painter.uploadedData) rec.img = painter.uploadedData;
    if (!saveVault(id, rec)) { setMsg(t('badfile')); return null; }
    showVault(id, announce);
    return id;
  }
  function showVault(id, announce) {
    var box = document.getElementById('seStudioVault'); if (!box) return;
    box.hidden = false;
    var inp = document.getElementById('seStudioVaultUrl'); if (inp) inp.value = vaultUrl(id);
    var a = document.getElementById('seStudioOpen'); if (a) a.setAttribute('href', '/logo/view/?id=' + encodeURIComponent(id));
    if (announce) setMsg(t('saved'));
  }
  function copyVaultLink() {
    var inp = document.getElementById('seStudioVaultUrl'); if (!inp) return;
    try { inp.select(); } catch (e) {}
    var done = function () { setMsg(t('copied')); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(inp.value).then(done, function () { try { document.execCommand('copy'); done(); } catch (e) {} }); return; } } catch (e) {}
    try { document.execCommand('copy'); done(); } catch (e) {}
  }

  /* 신청 완료(#donePanel) 직후 — 내 전용 보관함 링크 즉시 안내 */
  function watchDone() {
    var done = document.getElementById('donePanel'); if (!done) return;
    if (done.hidden === false) injectDoneVault(done);
    try {
      new MutationObserver(function () { if (!done.hidden) injectDoneVault(done); }).observe(done, { attributes: true, attributeFilter: ['hidden'] });
    } catch (e) {}
  }
  function injectDoneVault(done) {
    if (done.querySelector('.sest-done')) return;
    var id = persistVault(false);
    if (!id) return;
    var box = document.createElement('div'); box.className = 'sest-done';
    box.innerHTML = '<label style="display:block;font-size:12px;font-weight:800;opacity:.8;margin-bottom:5px">🔐 ' + esc(t('vaultLabel')) + '</label>' +
      '<div class="sest-vrow"><input type="text" readonly spellcheck="false" value="' + esc(vaultUrl(id)) + '" style="flex:1 1 180px;min-width:0;height:40px;padding:0 10px;border-radius:10px;border:1px solid rgba(127,127,127,.35);background:rgba(255,255,255,.7);color:#0D211B;font:600 12.5px/1 ui-monospace,monospace">' +
      '<a class="sest-btn primary" href="/logo/view/?id=' + encodeURIComponent(id) + '">' + esc(t('open')) + '</a></div>' +
      '<p class="sest-msg" style="margin:6px 0 0">' + esc(t('saved')) + '</p>';
    var anchor = done.querySelector('.done-vip') || done.querySelector('dl.sum');
    if (anchor) done.insertBefore(box, anchor); else done.insertBefore(box, done.firstChild);
  }

  /* 별이 명령 처리기 등록 */
  function handleText(text) {
    if (!painter) return false;
    var key = detectTheme(text);
    if (!key) return false;
    setTheme(key, true);
    return true;
  }

  /* ─────────────────────────── /logo/view/ 보관함 ─────────────────────────── */
  function buildView() {
    var wrap = document.getElementById('seVault'); if (!wrap) return;
    var qs = new URLSearchParams(location.search);
    var id = String(qs.get('id') || '').replace(/[^a-z0-9]/gi, '').slice(0, 16);
    var rec = id ? loadVault(id) : null;
    var banner = document.createElement('a'); banner.className = 'sest-banner'; banner.href = '/friends/';
    banner.innerHTML = esc(t('banner')) + ' <b>' + esc(t('bannerCta')) + '</b>';
    wrap.appendChild(banner);
    if (!rec) {
      wrap.innerHTML += '<div class="sest"><p class="sest-sub" style="margin:0 0 10px">' + esc(t('vaultMissing')) + '</p><a class="sest-btn primary" href="/logo/">' + esc(t('vaultBack')) + '</a></div>';
      return;
    }
    var theme = THEMES[rec.t] ? rec.t : DEFAULT_THEME;
    var sec = document.createElement('section'); sec.className = 'sest'; sec.id = 'seVaultStudio';
    sec.innerHTML =
      '<p class="sest-kick">' + esc(t('kick')) + '</p>' +
      '<h2 id="seVaultTitle">' + esc(t('title')) + '</h2>' +
      '<div class="sest-stage"><span class="sest-tag" id="seStudioTag">' + esc(rec.img ? t('my') : t('master')) + '</span><canvas id="seStudioCanvas" width="1024" height="1024" role="img" aria-label="' + esc(t('preview')) + '"></canvas></div>' +
      '<div class="sest-chips" role="group" aria-label="' + esc(t('title')) + '">' + chipHtml() + '</div>' +
      '<div class="sest-acts">' +
        '<button type="button" class="sest-btn primary" id="seStudioDl">' + esc(t('download')) + '</button>' +
        '<button type="button" class="sest-btn" id="seVaultEdit">' + esc(t('editReq')) + '</button>' +
        '<a class="sest-btn primary" id="seVaultCrystal" href="/crystal/">' + esc(t('toCrystal')) + '</a>' +
      '</div>' +
      '<p class="sest-msg" id="seStudioMsg" role="status" aria-live="polite"></p>';
    wrap.appendChild(sec);

    painter = new Painter(document.getElementById('seStudioCanvas'));
    painter.theme = theme;
    var chips = sec.querySelectorAll('.sest-chip');
    for (var i = 0; i < chips.length; i++) chips[i].setAttribute('aria-pressed', chips[i].getAttribute('data-theme') === theme ? 'true' : 'false');

    var afterReady = function () {
      if (rec.img) {
        loadImg(rec.img).then(function (img) { painter.uploadedImg = img; painter.uploadedData = rec.img; painter.render(theme); }).catch(function () { painter.render(theme); });
      } else { painter.render(theme); }
      // 실시간 컬러 리프레시 → 보관함에 즉시 저장
      sec.addEventListener('click', function (ev) {
        var chip = ev.target && ev.target.closest ? ev.target.closest('.sest-chip') : null;
        if (chip) { var k = chip.getAttribute('data-theme'); setTheme(k, true); var r2 = { t: k, ts: Date.now() }; if (painter.uploadedData) r2.img = painter.uploadedData; saveVault(id, r2); return; }
        var b = ev.target && ev.target.closest ? ev.target.closest('button') : null; if (!b) return;
        if (b.id === 'seStudioDl') { if (painter.download()) setMsg(t('downloaded')); }
        else if (b.id === 'seVaultEdit') {
          if (window.SELounge) window.SELounge.open({ prefill: t('editPre') + '#' + id });
        }
      });
    };
    fetchMaster(function (txt) { painter.svgText = txt; afterReady(); });

    var c = document.getElementById('seVaultCrystal');
    if (c) c.setAttribute('href', '/crystal/?logo=' + encodeURIComponent(id) + '&color=' + encodeURIComponent(theme));
  }

  function repaint() {
    if (studioEl && document.getElementById('seStudio')) {
      var h2 = studioEl.querySelector('h2'); if (h2) h2.textContent = t('title');
      var sub = studioEl.querySelector('.sest-sub'); if (sub) sub.textContent = t('sub');
      var kick = studioEl.querySelector('.sest-kick'); if (kick) kick.textContent = t('kick');
      var b1 = document.getElementById('seStudioUpload'); if (b1) b1.textContent = t('upload');
      var b2 = document.getElementById('seStudioDl'); if (b2) b2.textContent = t('download');
      var b3 = document.getElementById('seStudioSave'); if (b3) b3.textContent = t('save');
      var chips = studioEl.querySelectorAll('.sest-chip');
      for (var i = 0; i < THEME_ORDER.length && i < chips.length; i++) chips[i].querySelector('span').textContent = themeName(THEME_ORDER[i]);
      var bl = document.getElementById('seStudioBrandLb'); if (bl) bl.textContent = t('brandLb');
      /* 2026-12-31 · 뮤즈 4차 — 언어를 바꾸면 스튜디오 태그(마스터/내 로고)도 그 언어로 */
      var stg = document.getElementById('seStudioTag'); if (stg) stg.textContent = (painter && painter.uploadedData) ? t('my') : t('master');
    }
  }

  function init() {
    injectCss();
    if (isLogoPage() && document.getElementById('formCard')) {
      buildStudio();
      watchDone();
      if (window.SELounge) window.SELounge.onCommand(handleText);
      fetchMaster(function (txt) { if (painter && !painter.svgText) { painter.svgText = txt; painter.render(painter.theme); } });
    }
    if (isViewPage()) {
      buildView();
      if (window.SELounge) window.SELounge.onCommand(handleText);
    }
    try { new MutationObserver(repaint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] }); } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.SELogoStudio = {
    THEMES: THEMES, detectTheme: detectTheme,
    applyFromText: function (text) { return handleText(text); },
    setTheme: function (k) { setTheme(k, true); },
    syncBrand: syncBrand,
    currentTheme: function () { return painter ? painter.theme : null; },
    lastMs: function () { return painter ? painter.lastMs : null; }
  };
})();
