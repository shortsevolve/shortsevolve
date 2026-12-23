#!/usr/bin/env python3
"""
Shorts Evolve · Evolve Gate (에볼브 게이트) Global Showroom Engine  v3.0
(Luxury boutique v3.0 · glass-bezel 3D-logo starter showcase viewer · 3-step theme · 15 languages · Korean main generated too)
========================================================================
Reads  deals/products.json  and compiles:

  /deals/{en,ja,zh,es,fr,hi,de,ar,pt,it,th,id,vi,nl}/index.html   14 global language pages
                                           (hreflang, Product & VideoObject JSON-LD · ar = RTL)
                                           + Korean main /deals/ = 15 languages in total
  /deals/{slug}/index.html                Korean product page for each ACTIVE slot
                                           (only generated in live mode; KRW JSON-LD)
  /deals/rotation.json                    one-table rotation manifest (runtime readable)
  /deals/feed.xml                         KRW Google Merchant feed (active domestic slots)
  /deals/feed-en.xml                      USD Google Merchant feed (active global slots)

One company · 3–5 products (max 5 slots) · one-table rotation
--------------------------------------------------------------
- `package`   : the single company/brand that owns the whole table (slots 01–05).
- `slots[1-5]`: that company's 3–5 products. In `standby` mode every slot is a
                placeholder ("공식 제휴사 상품 준비 중") and every page stays
                `noindex, nofollow`; no product JSON-LD or feed item is produced.
- `rotation`  : which active slot is the main hero on a given day
                (mode "one_table", order of slot slugs, interval_days, start_date).

Run:  python3 deals/build_showroom.py
      python3 deals/test_engine.py     (isolated test, does not touch live files)
"""
import json, os, re, html as html_mod
from datetime import datetime, timezone, timedelta

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
KST = timezone(timedelta(hours=9))
SITE = "https://shortsevolve.com"
MAX_SLOTS = 5
RESERVED_SLUGS = {"en", "ja", "zh", "es", "fr", "hi", "de", "ar", "pt", "it", "th", "id", "vi", "nl", "ko", "partner", "privacy", "terms", "assets"}
SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9-]{1,48}$")
GENERATOR_MARK = "se-showroom-engine:slot-page"

LANGS = {
    "en": {
        "name": "English",
        "path": "/deals/en/",
        "title": "EVOLVE GATE · Global One-Deal Showroom",
        "kicker": "EVOLVE GATE · GLOBAL ONE-DEAL SHOWROOM",
        "headline": "Curated Maker Deals · Direct Worldwide",
        "sub": "Evolve Gate is the global gateway where ordinary products evolve into masterpieces. One hero product at a time with a 17-second real demo. $0 free reservation — pay only after official launch.",
        "cta": "Free Reservation ($0)",
        "standby_price": "Revealed at Launch",
        "coming_note": "Official partner product · coming soon",
        "tab_coming": "COMING SOON",
        "video_label": "17s Product Demo Slot",
        "partner_cta": "Partner Storefront Application →",
        "modal_title": "Free Launch Reservation ($0)",
        "modal_desc": "No card required. We notify you first when the official partner deal opens.",
        "field_name": "Your Name",
        "field_email": "Email Address",
        "field_country": "Shipping Country",
        "submit": "Reserve Free ($0)",
        "done_msg": "Reservation received! We will email you first upon launch.",
        "err_msg": "Could not send just now. Please try again or email shortsevolve.ai@gmail.com.",
        "privacy_note": "By sending you agree to our <a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">Privacy Policy</a>."
    },
    "ja": {
        "name": "日本語",
        "path": "/deals/ja/",
        "title": "EVOLVE GATE · グローバル・ワンディールショールーム",
        "kicker": "EVOLVE GATE · GLOBAL ONE-DEAL SHOWROOM",
        "headline": "厳選メーカー直販タイムディール",
        "sub": "エボルブゲート（Evolve Gate）は、この門をくぐれば平凡な商品も名品に進化するグローバル成功の関門です。17秒の実演動画で魅せる厳選商品。今は0円無料予約のみ受付中、正式オープン後に決済案内をお送りします。",
        "cta": "0円 無料予約",
        "standby_price": "オープン時公開",
        "coming_note": "公式提携社商品・公開準備中",
        "tab_coming": "準備中",
        "video_label": "17秒 商品動画スロット",
        "partner_cta": "パートナーストア出店申請 →",
        "modal_title": "0円 無料オープン予約",
        "modal_desc": "決済情報は不要です。公式オープン時に最優先でご案内します。",
        "field_name": "お名前",
        "field_email": "メールアドレス",
        "field_country": "配送先の国",
        "submit": "無料で予約する",
        "done_msg": "ご予約を受け付けました。オープン時にメールでお知らせいたします。",
        "err_msg": "現在送信できません。もう一度お試しいただくか、shortsevolve.ai@gmail.com までご連絡ください。",
        "privacy_note": "送信すると <a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">プライバシーポリシー</a> に同意したものとみなされます。"
    },
    "zh": {
        "name": "中文",
        "path": "/deals/zh/",
        "title": "EVOLVE GATE · 全球精选限时特卖展厅",
        "kicker": "EVOLVE GATE · GLOBAL ONE-DEAL SHOWROOM",
        "headline": "厂家直供 · 每日精选限时特卖",
        "sub": "Evolve Gate（进化之门）是穿过这道门、平凡商品也能进化为名品的全球成功关隘。用17秒实拍短视频直击核心卖点。当前仅开放0元免费预约，正式开售后再发送付款链接。",
        "cta": "0元 免费预约",
        "standby_price": "开售时公布",
        "coming_note": "官方合作品牌商品 · 筹备中",
        "tab_coming": "即将上线",
        "video_label": "17秒 产品短视频展位",
        "partner_cta": "合作伙伴店铺入驻申请 →",
        "modal_title": "0元 开售提醒免费预约",
        "modal_desc": "无需填写银行卡。官方合作商品上线时第一时间通知您。",
        "field_name": "您的姓名",
        "field_email": "电子邮箱",
        "field_country": "收货国家/地区",
        "submit": "提交免费预约",
        "done_msg": "预约成功！商品正式上线后我们将第一时间邮件通知您。",
        "err_msg": "暂时无法发送。请再试一次，或发送邮件至 shortsevolve.ai@gmail.com。",
        "privacy_note": "提交即表示您同意我们的 <a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">隐私政策</a>。"
    },
    "es": {
        "name": "Español",
        "path": "/deals/es/",
        "title": "EVOLVE GATE · Showroom Global de Oferta Única",
        "kicker": "EVOLVE GATE · GLOBAL ONE-DEAL SHOWROOM",
        "headline": "Ofertas Directas de Fábrica · Envío Global",
        "sub": "Evolve Gate es la puerta de acceso global donde un producto común evoluciona a obra maestra. Un producto estrella a la vez con demo real de 17s. Reserva gratuita ($0) sin tarjeta.",
        "cta": "Reserva Gratis ($0)",
        "standby_price": "Al lanzamiento",
        "coming_note": "Producto de socio oficial · próximamente",
        "tab_coming": "PRÓXIMAMENTE",
        "video_label": "Espacio de Video 17s",
        "partner_cta": "Solicitud de tienda para socios →",
        "modal_title": "Reserva Gratuita ($0)",
        "modal_desc": "Sin tarjeta. Te avisamos primero cuando abra la oferta oficial.",
        "field_name": "Nombre",
        "field_email": "Correo electrónico",
        "field_country": "País de envío",
        "submit": "Reservar Gratis",
        "done_msg": "¡Reserva recibida! Te avisaremos por correo en cuanto abra.",
        "err_msg": "No se pudo enviar. Inténtalo de nuevo o escribe a shortsevolve.ai@gmail.com.",
        "privacy_note": "Al enviar aceptas nuestra <a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">Política de Privacidad</a>."
    },
    "fr": {
        "name": "Français",
        "path": "/deals/fr/",
        "title": "EVOLVE GATE · Showroom Mondial Offre Unique",
        "kicker": "EVOLVE GATE · GLOBAL ONE-DEAL SHOWROOM",
        "headline": "Ventes Directes Fabricant · Monde Entier",
        "sub": "Evolve Gate est la porte d'accès mondiale où un produit ordinaire évolue en pièce maîtresse. Un produit phare à la fois avec démo vidéo de 17s. Réservation gratuite (0 $) sans carte.",
        "cta": "Réserver Gratuitement (0 $)",
        "standby_price": "À l'ouverture",
        "coming_note": "Produit partenaire officiel · bientôt",
        "tab_coming": "BIENTÔT",
        "video_label": "Emplacement Vidéo 17s",
        "partner_cta": "Demande de boutique partenaire →",
        "modal_title": "Réservation Gratuite (0 $)",
        "modal_desc": "Aucune carte requise. Soyez informé dès le lancement officiel.",
        "field_name": "Nom",
        "field_email": "E-mail",
        "field_country": "Pays de livraison",
        "submit": "Réserver (0 $)",
        "done_msg": "Réservation enregistrée ! Vous serez prévenu par e-mail.",
        "err_msg": "Envoi impossible pour le moment. Réessayez ou écrivez à shortsevolve.ai@gmail.com.",
        "privacy_note": "En envoyant, vous acceptez notre <a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">Politique de Confidentialité</a>."
    },
    "hi": {
        "name": "हिन्दी",
        "path": "/deals/hi/",
        "title": "EVOLVE GATE · ग्लोबल वन-डील शोरूम",
        "kicker": "EVOLVE GATE · GLOBAL ONE-DEAL SHOWROOM",
        "headline": "निर्माता से सीधा · विश्वव्यापी टाइम-डील",
        "sub": "Evolve Gate वह वैश्विक प्रवेश द्वार है जहाँ साधारण उत्पाद भी उत्कृष्ट श्रेणी में विकसित होते हैं। 17-सेकंड के असली वीडियो डेमो के साथ। अभी $0 निःशुल्क बुकिंग, लॉन्च के बाद ही भुगतान।",
        "cta": "निःशुल्क बुकिंग ($0)",
        "standby_price": "लॉन्च पर घोषित",
        "coming_note": "आधिकारिक साझेदार उत्पाद · जल्द आ रहा है",
        "tab_coming": "जल्द आ रहा",
        "video_label": "17s वीडियो डेमो स्लॉट",
        "partner_cta": "पार्टनर स्टोरफ्रंट आवेदन →",
        "modal_title": "निःशुल्क लॉन्च बुकिंग ($0)",
        "modal_desc": "कोई कार्ड आवश्यक नहीं। आधिकारिक लॉन्च पर सबसे पहले सूचना पाएं।",
        "field_name": "आपका नाम",
        "field_email": "ईमेल पता",
        "field_country": "शिपिंग देश",
        "submit": "निःशुल्क बुक करें",
        "done_msg": "बुकिंग प्राप्त हुई! लॉन्च होते ही हम आपको ईमेल करेंगे।",
        "err_msg": "अभी भेजा नहीं जा सका। कृपया फिर से प्रयास करें या shortsevolve.ai@gmail.com पर लिखें।",
        "privacy_note": "भेजने पर आप हमारी <a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">गोपनीयता नीति</a> से सहमत होते हैं।"
    },
    "de": {
        "name": "Deutsch",
        "path": "/deals/de/",
        "title": "EVOLVE GATE · Globaler One-Deal-Showroom",
        "kicker": "EVOLVE GATE · GLOBAL ONE-DEAL SHOWROOM",
        "headline": "Kuratierte Manufaktur-Angebote · Direkt weltweit",
        "sub": "Evolve Gate ist das globale Tor, durch das ein gewöhnliches Produkt zum Meisterstück reift. Ein Highlight-Produkt nach dem anderen, mit einer echten 17-Sekunden-Demo. Kostenlose Vormerkung ($0) — bezahlt wird erst nach dem offiziellen Start.",
        "cta": "Kostenlos vormerken ($0)",
        "standby_price": "Preis zum Start",
        "coming_note": "Offizielles Partnerprodukt · bald verfügbar",
        "tab_coming": "BALD VERFÜGBAR",
        "video_label": "17-Sekunden-Produktvideo",
        "partner_cta": "Partner-Storefront-Bewerbung →",
        "modal_title": "Kostenlose Start-Reservierung ($0)",
        "modal_desc": "Keine Karte erforderlich. Wir benachrichtigen Sie zuerst, sobald das offizielle Partnerangebot öffnet.",
        "field_name": "Ihr Name",
        "field_email": "E-Mail-Adresse",
        "field_country": "Lieferland",
        "submit": "Kostenlos reservieren ($0)",
        "done_msg": "Reservierung eingegangen! Zum Start benachrichtigen wir Sie zuerst per E-Mail.",
        "err_msg": "Senden ist gerade nicht möglich. Bitte erneut versuchen oder an shortsevolve.ai@gmail.com schreiben.",
        "privacy_note": "Mit dem Absenden stimmen Sie unserer <a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">Datenschutzerklärung</a> zu."
    },
    "ar": {
        "name": "العربية",
        "path": "/deals/ar/",
        "title": "EVOLVE GATE · معرض عالمي لصفقة واحدة",
        "kicker": "EVOLVE GATE · GLOBAL ONE-DEAL SHOWROOM",
        "headline": "عروض مختارة من كبار المصنّعين · توصيل مباشر إلى أنحاء العالم",
        "sub": "إيفولف غيت (Evolve Gate) هي البوابة العالمية التي يتحوّل عبرها المنتج العادي إلى تحفة فنية. منتج واحد متصدّر في كل مرة، مع عرض حقيقي مدته 17 ثانية. حجز مجاني ($0) — والدفع فقط بعد الإطلاق الرسمي.",
        "cta": "حجز مجاني ($0)",
        "standby_price": "يُعلن عند الإطلاق",
        "coming_note": "منتج شريك رسمي · قريبًا",
        "tab_coming": "قريبًا",
        "video_label": "مساحة عرض المنتج 17 ثانية",
        "partner_cta": "طلب انضمام الشركاء ←",
        "modal_title": "حجز مجاني للإطلاق ($0)",
        "modal_desc": "لا حاجة إلى بطاقة. سنُعلمك أولًا عند فتح عرض الشريك الرسمي.",
        "field_name": "الاسم",
        "field_email": "البريد الإلكتروني",
        "field_country": "دولة التوصيل",
        "submit": "احجز مجانًا ($0)",
        "done_msg": "تم استلام الحجز! سنراسلك عبر البريد الإلكتروني أولًا عند الإطلاق.",
        "err_msg": "تعذّر الإرسال الآن. يُرجى المحاولة مرة أخرى أو مراسلتنا على shortsevolve.ai@gmail.com.",
        "privacy_note": "بالإرسال فإنك توافق على <a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">سياسة الخصوصية</a>."
    },
    "pt": {
        "name": "Português",
        "path": "/deals/pt/",
        "title": "EVOLVE GATE · Showroom Global de Oferta Única",
        "kicker": "EVOLVE GATE · GLOBAL ONE-DEAL SHOWROOM",
        "headline": "Ofertas Selecionadas de Fabricantes · Direto para Todo o Mundo",
        "sub": "O Evolve Gate é o portal global onde um produto comum evolui para uma obra-prima. Um produto destaque por vez, com demonstração real de 17 segundos. Reserva gratuita ($0) — o pagamento só acontece após o lançamento oficial.",
        "cta": "Reserva Grátis ($0)",
        "standby_price": "Divulgado no lançamento",
        "coming_note": "Produto de parceiro oficial · em breve",
        "tab_coming": "EM BREVE",
        "video_label": "Espaço de Vídeo 17s",
        "partner_cta": "Solicitação de Loja Parceira →",
        "modal_title": "Reserva Gratuita de Lançamento ($0)",
        "modal_desc": "Não é preciso cartão. Avisamos você primeiro quando a oferta do parceiro oficial abrir.",
        "field_name": "Seu nome",
        "field_email": "E-mail",
        "field_country": "País de entrega",
        "submit": "Reservar Grátis ($0)",
        "done_msg": "Reserva recebida! Avisaremos você primeiro por e-mail no lançamento.",
        "err_msg": "Não foi possível enviar agora. Tente novamente ou escreva para shortsevolve.ai@gmail.com.",
        "privacy_note": "Ao enviar, você concorda com nossa <a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">Política de Privacidade</a>."
    },
    "it": {
        "name": "Italiano",
        "path": "/deals/it/",
        "title": "EVOLVE GATE · Showroom Globale Offerta Unica",
        "kicker": "EVOLVE GATE · GLOBAL ONE-DEAL SHOWROOM",
        "headline": "Offerte Selezionate dei Produttori · Dirette in Tutto il Mondo",
        "sub": "Evolve Gate è la porta globale attraverso cui un prodotto comune si trasforma in un capolavoro. Un prodotto protagonista alla volta, con una demo reale di 17 secondi. Prenotazione gratuita ($0): si paga solo dopo il lancio ufficiale.",
        "cta": "Prenotazione Gratuita ($0)",
        "standby_price": "Svelato al lancio",
        "coming_note": "Prodotto ufficiale del partner · in arrivo",
        "tab_coming": "PROSSIMAMENTE",
        "video_label": "Spazio Video 17s",
        "partner_cta": "Richiesta Negozio Partner →",
        "modal_title": "Prenotazione Gratuita al Lancio ($0)",
        "modal_desc": "Nessuna carta richiesta. Ti avvisiamo per primo quando apre l'offerta ufficiale del partner.",
        "field_name": "Il tuo nome",
        "field_email": "Indirizzo e-mail",
        "field_country": "Paese di spedizione",
        "submit": "Prenota Gratis ($0)",
        "done_msg": "Prenotazione ricevuta! Ti avviseremo per primo via e-mail al lancio.",
        "err_msg": "Invio non riuscito in questo momento. Riprova o scrivi a shortsevolve.ai@gmail.com.",
        "privacy_note": "Inviando accetti la nostra <a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">Informativa sulla Privacy</a>."
    },
    "th": {
        "name": "ไทย",
        "path": "/deals/th/",
        "title": "EVOLVE GATE · โชว์รูมดีลพิเศษระดับโลก",
        "kicker": "EVOLVE GATE · GLOBAL ONE-DEAL SHOWROOM",
        "headline": "สินค้าคัดสรรจากผู้ผลิต · จัดส่งตรงทั่วโลก",
        "sub": "Evolve Gate คือประตูสู่ระดับโลกที่สินค้าธรรมดาจะยกระดับเป็นผลงานชิ้นเอก นำเสนอสินค้าไฮไลต์ครั้งละหนึ่งชิ้นพร้อมวิดีโอสาธิตจริง 17 วินาที จองฟรี ($0) — ชำระเงินเมื่อเปิดตัวอย่างเป็นทางการเท่านั้น",
        "cta": "จองฟรี ($0)",
        "standby_price": "ประกาศราคาเมื่อเปิดตัว",
        "coming_note": "สินค้าพาร์ตเนอร์ทางการ · เร็ว ๆ นี้",
        "tab_coming": "เร็ว ๆ นี้",
        "video_label": "ช่องวิดีโอสินค้า 17 วินาที",
        "partner_cta": "สมัครเข้าร่วมพาร์ตเนอร์ →",
        "modal_title": "จองฟรีแจ้งเตือนเปิดตัว ($0)",
        "modal_desc": "ไม่ต้องใช้บัตร เราจะแจ้งให้คุณทราบก่อนใครเมื่อดีลพาร์ตเนอร์ทางการเปิด",
        "field_name": "ชื่อของคุณ",
        "field_email": "อีเมล",
        "field_country": "ประเทศที่จัดส่ง",
        "submit": "จองฟรี ($0)",
        "done_msg": "ได้รับการจองแล้ว! เราจะอีเมลแจ้งคุณก่อนใครเมื่อเปิดตัว",
        "err_msg": "ไม่สามารถส่งได้ในขณะนี้ โปรดลองอีกครั้งหรืออีเมลถึง shortsevolve.ai@gmail.com",
        "privacy_note": "การส่งข้อมูลถือว่าคุณยอมรับ<a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">นโยบายความเป็นส่วนตัว</a>ของเรา"
    },
    "id": {
        "name": "Bahasa Indonesia",
        "path": "/deals/id/",
        "title": "EVOLVE GATE · Showroom Global Satu-Deal",
        "kicker": "EVOLVE GATE · GLOBAL ONE-DEAL SHOWROOM",
        "headline": "Penawaran Pilihan Produsen · Langsung ke Seluruh Dunia",
        "sub": "Evolve Gate adalah gerbang global tempat produk biasa berevolusi menjadi mahakarya. Satu produk unggulan setiap kali, dengan demo asli 17 detik. Reservasi gratis ($0) — bayar hanya setelah peluncuran resmi.",
        "cta": "Reservasi Gratis ($0)",
        "standby_price": "Diumumkan saat peluncuran",
        "coming_note": "Produk partner resmi · segera hadir",
        "tab_coming": "SEGERA HADIR",
        "video_label": "Slot Video Produk 17 Detik",
        "partner_cta": "Pengajuan Toko Partner →",
        "modal_title": "Reservasi Gratis Peluncuran ($0)",
        "modal_desc": "Tanpa kartu. Kami akan mengabari Anda lebih dulu saat penawaran partner resmi dibuka.",
        "field_name": "Nama Anda",
        "field_email": "Alamat email",
        "field_country": "Negara pengiriman",
        "submit": "Reservasi Gratis ($0)",
        "done_msg": "Reservasi diterima! Kami akan mengirim email lebih dulu saat peluncuran.",
        "err_msg": "Belum dapat dikirim. Silakan coba lagi atau kirim email ke shortsevolve.ai@gmail.com.",
        "privacy_note": "Dengan mengirim, Anda menyetujui <a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">Kebijakan Privasi</a> kami."
    },
    "vi": {
        "name": "Tiếng Việt",
        "path": "/deals/vi/",
        "title": "EVOLVE GATE · Showroom Toàn Cầu Ưu Đãi Độc Quyền",
        "kicker": "EVOLVE GATE · GLOBAL ONE-DEAL SHOWROOM",
        "headline": "Ưu Đãi Tuyển Chọn Từ Nhà Sản Xuất · Giao Trực Tiếp Toàn Cầu",
        "sub": "Evolve Gate là cánh cửa toàn cầu biến sản phẩm bình thường thành kiệt tác. Mỗi lần một sản phẩm chủ lực cùng video demo thực tế 17 giây. Đặt trước miễn phí ($0) — chỉ thanh toán sau khi ra mắt chính thức.",
        "cta": "Đặt Trước Miễn Phí ($0)",
        "standby_price": "Công bố khi ra mắt",
        "coming_note": "Sản phẩm đối tác chính thức · sắp ra mắt",
        "tab_coming": "SẮP RA MẮT",
        "video_label": "Khung Video Sản Phẩm 17 Giây",
        "partner_cta": "Đăng Ký Gian Hàng Đối Tác →",
        "modal_title": "Đặt Trước Miễn Phí Khi Ra Mắt ($0)",
        "modal_desc": "Không cần thẻ. Chúng tôi sẽ thông báo cho bạn đầu tiên khi ưu đãi đối tác chính thức mở.",
        "field_name": "Họ tên",
        "field_email": "Địa chỉ email",
        "field_country": "Quốc gia nhận hàng",
        "submit": "Đặt Trước Miễn Phí ($0)",
        "done_msg": "Đã nhận đặt trước! Chúng tôi sẽ gửi email thông báo cho bạn đầu tiên khi ra mắt.",
        "err_msg": "Hiện chưa gửi được. Vui lòng thử lại hoặc gửi email đến shortsevolve.ai@gmail.com.",
        "privacy_note": "Khi gửi, bạn đồng ý với <a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">Chính sách Quyền riêng tư</a> của chúng tôi."
    },
    "nl": {
        "name": "Nederlands",
        "path": "/deals/nl/",
        "title": "EVOLVE GATE · Wereldwijde one-deal-showroom",
        "kicker": "EVOLVE GATE · GLOBAL ONE-DEAL SHOWROOM",
        "headline": "Geselecteerde makersaanbiedingen · Direct wereldwijd",
        "sub": "Evolve Gate is de wereldwijde poort waar een gewoon product een meesterwerk wordt. Eén hoofdproduct tegelijk met een echte demo van 17 seconden. Gratis reservering ($0) — betaling pas na de officiële lancering.",
        "cta": "Gratis reserveren ($0)",
        "standby_price": "Prijs bij lancering",
        "coming_note": "Officieel partnerproduct · binnenkort",
        "tab_coming": "BINNENKORT",
        "video_label": "17 seconden productvideo",
        "partner_cta": "Aanmelding partnerstorefront →",
        "modal_title": "Gratis startreservering ($0)",
        "modal_desc": "Geen kaart nodig. Wij geven je als eerste een seintje zodra de officiële partnedeal opent.",
        "field_name": "Je naam",
        "field_email": "E-mailadres",
        "field_country": "Land van levering",
        "submit": "Gratis reserveren ($0)",
        "done_msg": "Reservering ontvangen! Bij de lancering mailen wij je als eerste.",
        "err_msg": "Verzenden lukt nu niet. Probeer het opnieuw of mail shortsevolve.ai@gmail.com.",
        "privacy_note": "Door te verzenden ga je akkoord met ons <a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">privacybeleid</a>."
    },
}

# ── v3.0 UI 확장 문구 (13개국어 · 히어로 태그 · 3D 모션 로고 쇼케이스 캡션 · 3·4·5 묶음 혜택 · 신뢰 바 · FAQ · 제휴 배너 · 도크) ──
UI_EXTRA = {
    "en": {
        "partner_short": "Partners ↗",
        "tag_partner": "Official Partner Products", "tag_ship": "Free Shipping", "tag_zero": "$0 Open Alert · No Card",
        "cf_cap": "3D Logo + Digital Card", "cf_sec": "3D Motion Logo Showcase", "cf_pill": "3D MOTION LOGO SHOWCASE",
        "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "Today's 5 Players", "show_note": "Official partner products · all free shipping",
        "chip_ship": "Free Shipping", "chip_launch": "Revealed at Launch",
        "price_sub": "$0 free launch reservation", "badge_notify": "Open Alert", "badge_buy": "Buy Now",
        "bundle_k": "3 · 4 · 5 Bundle Benefits", "bundle_full": "Order a set of 3, 4 or 5 from one partner and an extra discount, gift or free shipping opens with it.", "bundle_mini": "3·4·5 bundle benefits · revealed at launch",
        "cta_note": "The open alert is free and never asks for payment details · you hear from us first by email the moment a partner product is confirmed.",
        "coming_desc": "Revealed first once the official partner listing is confirmed", "coming_label": "17s CF video coming soon",
        "trust_1": "30-second free open alert", "trust_2": "We notify you when listed", "trust_3": "Payment link · free shipping",
        "faq_title": "Frequently Asked Questions",
        "faq": [
            ("Is the open alert really free?", "Yes, the open alert is free. We only ask for your name, contact and email — never card details. A reservation alone is never charged; you pay only when you complete the payment link we send after the official partner product is confirmed."),
            ("How do shipping and free shipping work?", "Every confirmed product ships free. Orders leave within 2–3 business days after payment (weekends and holidays excluded), and the tracking number is sent by message. International shipping is announced separately when a product is revealed."),
            ("How do I request a 7-day exchange or refund?", "You may request an exchange or refund within 7 days of delivery. Defects, wrong or damaged items are covered in full by us; for a change of mind the customer covers round-trip shipping. Contact shortsevolve.ai@gmail.com."),
            ("How do I cancel a reservation or order?", "An open alert reservation is free and costs nothing to cancel — just let us know by email and we clear it right away. Orders can be cancelled until dispatch; after delivery the 7-day exchange and refund policy applies."),
        ],
        "pb_title": "Official Partner Listing", "pb_terms": "0% commission · paid twice a month", "pb_btn": "Apply as Partner →",
        "dock_cta": "Open Alert", "dock_coming": "Coming soon",
        "foot_home": "Home", "foot_privacy": "Privacy Policy", "foot_terms": "Terms of Service", "foot_partner": "Partner Listing",
        "close": "Close",
    },
    "ja": {
        "partner_short": "出店申請 ↗",
        "tag_partner": "公式提携社商品", "tag_ship": "送料無料", "tag_zero": "0円オープン通知・カード不要",
        "cf_cap": "3Dロゴ + 名刺", "cf_sec": "3Dモーションロゴショーケース", "cf_pill": "3Dモーションロゴショーケース",
        "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "今日の5人の主役", "show_note": "公式提携社商品・すべて送料無料",
        "chip_ship": "送料無料", "chip_launch": "公開準備中",
        "price_sub": "0円 無料オープン通知", "badge_notify": "オープン通知", "badge_buy": "今すぐ購入",
        "bundle_k": "3・4・5点セット特典", "bundle_full": "1社の商品を3点・4点・5点でまとめてご注文いただくと、追加割引・特典・送料無料が一緒に解放されます。", "bundle_mini": "3・4・5点セット特典・公開時に解禁",
        "cta_note": "オープン通知は無料で、お支払い情報はいただきません · 公式提携社商品の確定後、メールで最優先にご案内します。",
        "coming_desc": "公式提携社の出店確定後に最優先で公開されます", "coming_label": "17秒CF動画 公開準備中",
        "trust_1": "30秒 無料オープン通知", "trust_2": "出店確定時にご案内", "trust_3": "決済リンク送付・送料無料",
        "faq_title": "よくある質問",
        "faq": [
            ("オープン通知は本当に無料ですか？", "はい、オープン通知は無料です。お名前・ご連絡先・メールアドレスのみで、カード情報はいただきません。予約だけでは決済されず、公式提携社商品の確定後にお送りする決済リンクでご自身が決済された時点でのみ決済されます。"),
            ("配送・送料無料はどうなりますか？", "出店が確定した商品はすべて送料無料です。決済後2〜3営業日以内に発送し（土日・祝日を除く）、追跡番号をメールでお知らせします。海外配送は商品公開時に別途ご案内します。"),
            ("7日間の交換・返品はどう申請しますか？", "お受け取り後7日以内に交換・返品をご依頼いただけます。不良・誤配送・破損は当方が全額負担して対応し、お客様都合の場合は往復送料をご負担いただきます。お問い合わせ shortsevolve.ai@gmail.com。"),
            ("予約・注文のキャンセルはどうしますか？", "オープン通知の予約は無料のため、キャンセルしても費用は発生しません。メールでお知らせいただければすぐに手続きします。ご注文後のキャンセルは発送前まで可能で、お受け取り後は7日間の交換・返品規定に従って処理します。"),
        ],
        "pb_title": "公式パートナー募集", "pb_terms": "委託手数料 0% · 月2回精算", "pb_btn": "パートナー募集に応募 →",
        "dock_cta": "オープン通知", "dock_coming": "準備中",
        "foot_home": "ホーム", "foot_privacy": "プライバシーポリシー", "foot_terms": "利用規約", "foot_partner": "パートナー登録",
        "close": "閉じる",
    },
    "zh": {
        "partner_short": "合作入驻 ↗",
        "tag_partner": "官方合作品牌商品", "tag_ship": "全场包邮", "tag_zero": "0元开售提醒 · 无需绑卡",
        "cf_cap": "3D标志 + 电子名片", "cf_sec": "3D动态标志展示", "cf_pill": "3D动态标志展示",
        "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "今日5位主角", "show_note": "官方合作商品 · 全部包邮",
        "chip_ship": "包邮", "chip_launch": "开售时公布",
        "price_sub": "0元 开售提醒", "badge_notify": "开售提醒", "badge_buy": "立即购买",
        "bundle_k": "3 · 4 · 5 件组合优惠", "bundle_full": "同一合作品牌一次选购3件、4件或5件组合，即解锁额外折扣、赠品或包邮优惠。", "bundle_mini": "3·4·5件组合优惠 · 开售时公布",
        "cta_note": "开售提醒完全免费，不收集支付信息 · 官方合作商品确认后，第一时间通过邮件通知您。",
        "coming_desc": "官方合作商品确认入驻后第一时间公布", "coming_label": "17秒 CF 短片 筹备中",
        "trust_1": "30秒 免费开售提醒", "trust_2": "确认入驻后通知", "trust_3": "发送付款链接 · 包邮",
        "faq_title": "常见问题",
        "faq": [
            ("开售提醒真的免费吗？", "是的，开售提醒免费。我们只收集姓名、联系方式和邮箱，不会收集银行卡信息。仅预约不会产生任何扣款，只有在官方合作商品确认后，您通过我们发送的付款链接完成支付时才会付款。"),
            ("配送和包邮怎么安排？", "所有确认入驻的商品均包邮。付款后2–3个工作日内发货（周末及节假日除外），并会以短信或邮件告知运单号。海外配送在商品公布时另行说明。"),
            ("7天换货·退款如何申请？", "收到商品后7天内可申请换货或退款。质量问题、错发、破损由我们全额承担并处理；非质量原因的退换由顾客承担往返运费。咨询邮箱 shortsevolve.ai@gmail.com。"),
            ("如何取消预约或订单？", "开售提醒预约免费，取消不会产生任何费用，发邮件告知我们即可立即处理。订单在发货前可取消；收到商品后按7天换货·退款规则处理。"),
        ],
        "pb_title": "官方合作入驻", "pb_terms": "委托佣金 0% · 每月结算2次", "pb_btn": "申请合作入驻 →",
        "dock_cta": "开售提醒", "dock_coming": "筹备中",
        "foot_home": "首页", "foot_privacy": "隐私政策", "foot_terms": "服务条款", "foot_partner": "合作入驻登记",
        "close": "关闭",
    },
    "es": {
        "partner_short": "Socios ↗",
        "tag_partner": "Productos de socios oficiales", "tag_ship": "Envío gratis", "tag_zero": "Aviso de apertura $0 · Sin tarjeta",
        "cf_cap": "Logo 3D + Tarjeta digital", "cf_sec": "Muestra de logo 3D en movimiento", "cf_pill": "Muestra de logo 3D en movimiento",
        "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "Los 5 protagonistas de hoy", "show_note": "Productos de socios oficiales · envío gratis",
        "chip_ship": "Envío gratis", "chip_launch": "Al lanzamiento",
        "price_sub": "Aviso de apertura $0", "badge_notify": "Avisarme", "badge_buy": "Comprar ya",
        "bundle_k": "Ventajas de pack 3 · 4 · 5", "bundle_full": "Si pides un pack de 3, 4 o 5 productos de un mismo socio, se desbloquean descuentos, regalos o envío gratis adicionales.", "bundle_mini": "Ventajas pack 3·4·5 · al lanzamiento",
        "cta_note": "El aviso de apertura es gratuito y no pide datos de pago · te avisamos primero por correo en cuanto se confirme el producto del socio oficial.",
        "coming_desc": "Se revela primero cuando se confirme la incorporación del socio oficial", "coming_label": "Vídeo CF de 17 s próximamente",
        "trust_1": "Aviso gratuito en 30 s", "trust_2": "Te avisamos al confirmarse", "trust_3": "Enlace de pago · envío gratis",
        "faq_title": "Preguntas frecuentes",
        "faq": [
            ("¿El aviso de apertura es realmente gratis?", "Sí, el aviso de apertura es gratuito. Solo pedimos nombre, contacto y correo, nunca datos de tarjeta. La reserva por sí sola no cobra nada: solo pagas cuando completas el enlace de pago que enviamos tras confirmarse el producto de socio oficial."),
            ("¿Cómo funcionan el envío y el envío gratis?", "Todos los productos confirmados se envían gratis. El pedido sale en 2–3 días hábiles tras el pago (sin fines de semana ni festivos) y el número de seguimiento se envía por mensaje. El envío internacional se anuncia aparte al revelarse cada producto."),
            ("¿Cómo solicito un cambio o reembolso de 7 días?", "Puedes solicitar cambio o reembolso dentro de los 7 días tras la entrega. Los defectos, errores o daños los cubrimos nosotros al 100%; si es por cambio de opinión, el cliente cubre el envío de ida y vuelta. Contacto: shortsevolve.ai@gmail.com."),
            ("¿Cómo cancelo una reserva o un pedido?", "El aviso de apertura es gratuito y cancelarlo no tiene coste: escríbenos por correo y lo gestionamos al instante. El pedido puede cancelarse antes del envío; tras la entrega se aplica la política de cambio y reembolso de 7 días."),
        ],
        "pb_title": "Incorporación de socios oficiales", "pb_terms": "Comisión 0% · pago dos veces al mes", "pb_btn": "Solicitar ser socio →",
        "dock_cta": "Avisarme", "dock_coming": "Próximamente",
        "foot_home": "Inicio", "foot_privacy": "Política de privacidad", "foot_terms": "Términos de servicio", "foot_partner": "Registro de socios",
        "close": "Cerrar",
    },
    "fr": {
        "partner_short": "Partenaires ↗",
        "tag_partner": "Produits de partenaires officiels", "tag_ship": "Livraison offerte", "tag_zero": "Alerte d’ouverture 0 $ · Sans carte",
        "cf_cap": "Logo 3D + Carte de visite", "cf_sec": "Vitrine de logo 3D animé", "cf_pill": "Vitrine de logo 3D animé",
        "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "Les 5 vedettes du jour", "show_note": "Produits partenaires officiels · livraison offerte",
        "chip_ship": "Livraison offerte", "chip_launch": "À l’ouverture",
        "price_sub": "Alerte d’ouverture 0 $", "badge_notify": "M’alerter", "badge_buy": "Acheter",
        "bundle_k": "Avantages pack 3 · 4 · 5", "bundle_full": "Pour une commande groupée de 3, 4 ou 5 produits d’un même partenaire, une remise, un cadeau ou la livraison offerte se débloquent en plus.", "bundle_mini": "Avantages pack 3·4·5 · à l’ouverture",
        "cta_note": "L’alerte d’ouverture est gratuite et ne demande aucune information de paiement · nous vous prévenons en premier par e-mail dès que le produit partenaire officiel est confirmé.",
        "coming_desc": "Dévoilé en premier dès que la mise en ligne du partenaire officiel est confirmée", "coming_label": "Vidéo CF 17 s bientôt",
        "trust_1": "Alerte gratuite en 30 s", "trust_2": "Prévenu dès la mise en ligne", "trust_3": "Lien de paiement · livraison offerte",
        "faq_title": "Questions fréquentes",
        "faq": [
            ("L’alerte d’ouverture est-elle vraiment gratuite ?", "Oui, l’alerte d’ouverture est gratuite. Nous demandons seulement nom, contact et e-mail, jamais de coordonnées bancaires. Une réservation seule n’entraîne aucun paiement : vous payez uniquement en validant le lien de paiement envoyé après confirmation du produit partenaire officiel."),
            ("Comment fonctionnent la livraison et la livraison offerte ?", "Tous les produits confirmés sont livrés gratuitement. La commande part sous 2 à 3 jours ouvrés après paiement (hors week-ends et jours fériés) et le numéro de suivi est envoyé par message. La livraison internationale est annoncée séparément à la publication du produit."),
            ("Comment demander un échange ou un remboursement sous 7 jours ?", "Vous pouvez demander un échange ou un remboursement dans les 7 jours suivant la réception. Les défauts, erreurs ou dommages sont pris en charge intégralement par nous ; en cas de simple changement d’avis, les frais d’aller-retour sont à la charge du client. Contact : shortsevolve.ai@gmail.com."),
            ("Comment annuler une réservation ou une commande ?", "L’alerte d’ouverture est gratuite et son annulation est sans frais : écrivez-nous par e-mail et nous la traitons aussitôt. Une commande peut être annulée avant l’expédition ; après réception, la politique d’échange et de remboursement de 7 jours s’applique."),
        ],
        "pb_title": "Référencement de partenaires officiels", "pb_terms": "Commission 0 % · versement deux fois par mois", "pb_btn": "Demander à devenir partenaire →",
        "dock_cta": "M’alerter", "dock_coming": "Bientôt",
        "foot_home": "Accueil", "foot_privacy": "Politique de confidentialité", "foot_terms": "Conditions d’utilisation", "foot_partner": "Inscription partenaire",
        "close": "Fermer",
    },
    "hi": {
        "partner_short": "साझेदार ↗",
        "tag_partner": "आधिकारिक साझेदार उत्पाद", "tag_ship": "निःशुल्क डिलीवरी", "tag_zero": "$0 लॉन्च अलर्ट · कार्ड नहीं",
        "cf_cap": "3D लोगो + डिजिटल कार्ड", "cf_sec": "3D मोशन लोगो शोकेस", "cf_pill": "3D मोशन लोगो शोकेस",
        "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "आज के 5 सितारे", "show_note": "आधिकारिक साझेदार उत्पाद · सभी निःशुल्क डिलीवरी",
        "chip_ship": "निःशुल्क डिलीवरी", "chip_launch": "लॉन्च पर घोषित",
        "price_sub": "$0 निःशुल्क लॉन्च अलर्ट", "badge_notify": "अलर्ट पाएँ", "badge_buy": "अभी खरीदें",
        "bundle_k": "3 · 4 · 5 बंडल लाभ", "bundle_full": "एक ही साझेदार के 3, 4 या 5 उत्पाद का बंडल मँगाने पर अतिरिक्त छूट, उपहार या निःशुल्क डिलीवरी साथ में खुलती है।", "bundle_mini": "3·4·5 बंडल लाभ · लॉन्च पर घोषित",
        "cta_note": "लॉन्च अलर्ट निःशुल्क है और भुगतान जानकारी नहीं मांगता · आधिकारिक साझेदार उत्पाद की पुष्टि होते ही हम आपको सबसे पहले ईमेल से सूचित करेंगे।",
        "coming_desc": "आधिकारिक साझेदार की पुष्टि होते ही सबसे पहले दिखाया जाएगा", "coming_label": "17 सेकंड CF वीडियो जल्द",
        "trust_1": "30 सेकंड में निःशुल्क अलर्ट", "trust_2": "पुष्टि होते ही सूचना", "trust_3": "भुगतान लिंक · निःशुल्क डिलीवरी",
        "faq_title": "आम सवाल",
        "faq": [
            ("क्या लॉन्च अलर्ट सचमुच निःशुल्क है?", "हाँ, लॉन्च अलर्ट निःशुल्क है। हम केवल नाम, संपर्क और ईमेल लेते हैं, कार्ड की जानकारी कभी नहीं। केवल बुकिंग से कोई भुगतान नहीं होता; भुगतान तभी होता है जब आधिकारिक साझेदार उत्पाद की पुष्टि के बाद भेजे गए भुगतान लिंक को आप पूरा करते हैं।"),
            ("डिलीवरी और निःशुल्क डिलीवरी कैसे काम करती है?", "पुष्टि हुए सभी उत्पादों की डिलीवरी निःशुल्क है। भुगतान के 2–3 कार्यदिवसों में (सप्ताहांत और छुट्टियों को छोड़कर) ऑर्डर भेज दिया जाता है और ट्रैकिंग नंबर संदेश से बताया जाता है। अंतरराष्ट्रीय शिपिंग उत्पाद जारी होने पर अलग से बताई जाएगी।"),
            ("7 दिन का बदलाव या रिफंड कैसे मांगें?", "डिलीवरी के 7 दिन के भीतर बदलाव या रिफंड मांग सकते हैं। खराबी, गलत या टूटा उत्पाद हम पूरी तरह अपने खर्च पर संभालते हैं; मन बदलने पर आने-जाने का किराया ग्राहक देता है। संपर्क: shortsevolve.ai@gmail.com।"),
            ("बुकिंग या ऑर्डर रद्द कैसे करें?", "लॉन्च अलर्ट निःशुल्क है, रद्द करने पर कोई शुल्क नहीं — ईमेल से बताइए, हम तुरंत हटा देंगे। ऑर्डर भेजे जाने से पहले तक रद्द हो सकता है; डिलीवरी के बाद 7 दिन का बदलाव-रिफंड नियम लागू होता है।"),
        ],
        "pb_title": "आधिकारिक साझेदार शामिल हों", "pb_terms": "कमीशन 0% · महीने में दो बार भुगतान", "pb_btn": "साझेदार आवेदन →",
        "dock_cta": "अलर्ट", "dock_coming": "जल्द आ रहा",
        "foot_home": "होम", "foot_privacy": "गोपनीयता नीति", "foot_terms": "सेवा की शर्तें", "foot_partner": "साझेदार पंजीकरण",
        "close": "बंद करें",
    },
    "de": {
        "partner_short": "Partner ↗",
        "tag_partner": "Offizielle Partnerprodukte", "tag_ship": "Kostenloser Versand", "tag_zero": "Start-Alarm 0 $ · Keine Karte",
        "cf_cap": "3D-Logo + Digitale Karte", "cf_sec": "3D-Bewegungslogo-Showcase", "cf_pill": "3D-Bewegungslogo-Showcase",
        "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "Die 5 Protagonisten von heute", "show_note": "Offizielle Partnerprodukte · alle mit kostenlosem Versand",
        "chip_ship": "Kostenloser Versand", "chip_launch": "Preis zum Start",
        "price_sub": "Kostenloser Start-Alarm ($0)", "badge_notify": "Benachrichtigen", "badge_buy": "Jetzt kaufen",
        "bundle_k": "Vorteile für 3 · 4 · 5 Sets", "bundle_full": "Bestellen Sie 3, 4 oder 5 Produkte eines Partners zusammen, werden zusätzlicher Rabatt, Geschenk oder kostenloser Versand freigeschaltet.", "bundle_mini": "Vorteile 3·4·5er-Sets · zum Start",
        "cta_note": "Der Start-Alarm ist kostenlos und fragt nie nach Zahlungsdaten · wir benachrichtigen Sie zuerst per E-Mail, sobald das offizielle Partnerprodukt bestätigt ist.",
        "coming_desc": "Wird zuerst veröffentlicht, sobald der offizielle Partner feststeht", "coming_label": "17-Sek.-CF-Video in Vorbereitung",
        "trust_1": "In 30 Sek. kostenlos vormerken", "trust_2": "Info, sobald bestätigt", "trust_3": "Zahlungslink · Gratisversand",
        "faq_title": "Häufige Fragen",
        "faq": [
            ("Ist der Start-Alarm wirklich kostenlos?", "Ja, der Start-Alarm ist kostenlos. Wir fragen nur Name, Kontakt und E-Mail, niemals Kartendaten. Eine Reservierung allein wird nicht berechnet; Sie zahlen erst, wenn Sie den Zahlungslink ausfüllen, den wir nach Bestätigung des offiziellen Partnerprodukts senden."),
            ("Wie funktionieren Versand und kostenloser Versand?", "Alle bestätigten Produkte werden kostenlos geliefert. Die Bestellung geht innerhalb von 2–3 Werktagen nach Zahlung raus (Wochenenden und Feiertage ausgenommen), die Sendungsnummer erhalten Sie per Nachricht. Internationaler Versand wird bei Vorstellung des Produkts gesondert genannt."),
            ("Wie beantrage ich Umtausch oder Erstattung innerhalb von 7 Tagen?", "Umtausch oder Erstattung können Sie innerhalb von 7 Tagen nach Erhalt verlangen. Mängel, Falschlieferungen oder Schäden übernehmen wir vollständig; bei reiner Meinungsänderung trägt der Kunde das Rückporto. Kontakt: shortsevolve.ai@gmail.com."),
            ("Wie storniere ich eine Reservierung oder Bestellung?", "Der Start-Alarm ist kostenlos und eine Stornierung kostet nichts: Schreiben Sie uns kurz per E-Mail, wir erledigen das sofort. Bestellungen können bis zum Versand storniert werden; nach Erhalt gilt die 7-Tage-Umtausch- und Erstattungsregel."),
        ],
        "pb_title": "Aufnahme offizieller Partner", "pb_terms": "0 % Provision · Auszahlung zweimal im Monat", "pb_btn": "Als Partner bewerben →",
        "dock_cta": "Benachrichtigen", "dock_coming": "Bald verfügbar",
        "foot_home": "Startseite", "foot_privacy": "Datenschutzerklärung", "foot_terms": "Nutzungsbedingungen", "foot_partner": "Partner-Registrierung",
        "close": "Schließen",
    },
    "ar": {
        "partner_short": "الشركاء ←",
        "tag_partner": "منتجات الشركاء الرسميين", "tag_ship": "توصيل مجاني", "tag_zero": "تنبيه الإطلاق $0 · بدون بطاقة",
        "cf_cap": "شعار 3D + بطاقة رقمية", "cf_sec": "عرض الشعار المتحرك ثلاثي الأبعاد", "cf_pill": "عرض الشعار المتحرك ثلاثي الأبعاد",
        "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "نجوم اليوم الخمسة", "show_note": "منتجات الشركاء الرسميين · جميعها بتوصيل مجاني",
        "chip_ship": "توصيل مجاني", "chip_launch": "يُعلن عند الإطلاق",
        "price_sub": "تنبيه إطلاق مجاني ($0)", "badge_notify": "أبلغني", "badge_buy": "اشترِ الآن",
        "bundle_k": "مزايا حزمة 3 · 4 · 5", "bundle_full": "عند طلب حزمة من 3 أو 4 أو 5 منتجات من الشريك نفسه، تُفتح معها خصومات إضافية أو هدايا أو توصيل مجاني.", "bundle_mini": "مزايا حزم 3·4·5 · تُعلن عند الإطلاق",
        "cta_note": "تنبيه الإطلاق مجاني ولا نطلب أي بيانات دفع · سنبلغك أولًا عبر البريد الإلكتروني فور تأكيد منتج الشريك الرسمي.",
        "coming_desc": "يُكشف أولًا فور تأكيد انضمام الشريك الرسمي", "coming_label": "فيديو CF 17 ثانية قريبًا",
        "trust_1": "تنبيه مجاني خلال 30 ثانية", "trust_2": "نبلغك عند التأكيد", "trust_3": "رابط الدفع · توصيل مجاني",
        "faq_title": "الأسئلة الشائعة",
        "faq": [
            ("هل تنبيه الإطلاق مجاني حقًا؟", "نعم، تنبيه الإطلاق مجاني. نطلب الاسم ووسيلة التواصل والبريد الإلكتروني فقط، ولا نطلب بيانات البطاقة أبدًا. الحجز وحده لا يُخصم منه شيء؛ لا تدفع إلا عند إكمال رابط الدفع الذي نرسله بعد تأكيد منتج الشريك الرسمي."),
            ("كيف يعمل التوصيل والتوصيل المجاني؟", "جميع المنتجات المؤكدة تُشحن بتوصيل مجاني. يُرسل الطلب خلال 2–3 أيام عمل بعد الدفع (باستثناء عطلات نهاية الأسبوع والعطل الرسمية)، ويُرسل رقم التتبع برسالة. يُعلن الشحن الدولي على حدة عند الكشف عن المنتج."),
            ("كيف أطلب الاستبدال أو الاسترداد خلال 7 أيام؟", "يمكنك طلب الاستبدال أو الاسترداد خلال 7 أيام من الاستلام. العيوب أو الأخطاء أو التلف نتحملها بالكامل، وعند تغيير الرأي يتحمل العميل تكلفة الشحن ذهابًا وإيابًا. للتواصل: shortsevolve.ai@gmail.com."),
            ("كيف ألغي حجزًا أو طلبًا؟", "تنبيه الإطلاق مجاني وإلغاؤه بلا أي تكلفة — أخبرنا عبر البريد ونحذفه فورًا. يمكن إلغاء الطلب قبل الشحن، وبعد الاستلام تُطبق سياسة الاستبدال والاسترداد خلال 7 أيام."),
        ],
        "pb_title": "انضمام الشركاء الرسميين", "pb_terms": "عمولة 0% · تسوية مرتين شهريًا", "pb_btn": "تقديم طلب الشراكة ←",
        "dock_cta": "أبلغني", "dock_coming": "قريبًا",
        "foot_home": "الرئيسية", "foot_privacy": "سياسة الخصوصية", "foot_terms": "شروط الخدمة", "foot_partner": "تسجيل الشركاء",
        "close": "إغلاق",
    },
    "pt": {
        "partner_short": "Parceiros ↗",
        "tag_partner": "Produtos de parceiros oficiais", "tag_ship": "Frete grátis", "tag_zero": "Aviso de abertura $0 · Sem cartão",
        "cf_cap": "Logo 3D + Cartão digital", "cf_sec": "Showcase de logo 3D em movimento", "cf_pill": "Showcase de logo 3D em movimento",
        "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "Os 5 protagonistas de hoje", "show_note": "Produtos de parceiros oficiais · frete grátis para todos",
        "chip_ship": "Frete grátis", "chip_launch": "Divulgado no lançamento",
        "price_sub": "Aviso de abertura $0", "badge_notify": "Avise-me", "badge_buy": "Comprar agora",
        "bundle_k": "Vantagens de conjunto 3 · 4 · 5", "bundle_full": "Ao pedir um conjunto de 3, 4 ou 5 produtos de um mesmo parceiro, desbloqueiam-se desconto extra, brinde ou frete grátis.", "bundle_mini": "Vantagens 3·4·5 · no lançamento",
        "cta_note": "O aviso de abertura é gratuito e nunca pede dados de pagamento · avisamos você primeiro por e-mail assim que o produto de parceiro oficial for confirmado.",
        "coming_desc": "Divulgado primeiro assim que a entrada do parceiro oficial for confirmada", "coming_label": "Vídeo CF de 17 s em breve",
        "trust_1": "Aviso grátis em 30 s", "trust_2": "Avisamos quando confirmar", "trust_3": "Link de pagamento · frete grátis",
        "faq_title": "Perguntas frequentes",
        "faq": [
            ("O aviso de abertura é mesmo gratuito?", "Sim, o aviso de abertura é gratuito. Pedimos apenas nome, contato e e-mail, nunca dados de cartão. A reserva sozinha não gera cobrança; o pagamento só acontece quando você conclui o link que enviamos após a confirmação do produto de parceiro oficial."),
            ("Como funcionam a entrega e o frete grátis?", "Todos os produtos confirmados têm frete grátis. O pedido sai em 2–3 dias úteis após o pagamento (exceto fins de semana e feriados) e o código de rastreio é enviado por mensagem. O envio internacional é informado à parte quando o produto for divulgado."),
            ("Como solicitar troca ou reembolso em 7 dias?", "Você pode pedir troca ou reembolso em até 7 dias após o recebimento. Defeitos, envios errados ou danos são custeados integralmente por nós; em caso de desistência, o cliente paga o frete de ida e volta. Contato: shortsevolve.ai@gmail.com."),
            ("Como cancelar uma reserva ou pedido?", "O aviso de abertura é gratuito e cancelar não gera custo: basta nos avisar por e-mail que resolvemos na hora. O pedido pode ser cancelado antes do envio; após o recebimento valem as regras de troca e reembolso de 7 dias."),
        ],
        "pb_title": "Entrada de parceiros oficiais", "pb_terms": "Comissão 0% · pagamento duas vezes ao mês", "pb_btn": "Solicitar cadastro de parceiro →",
        "dock_cta": "Avise-me", "dock_coming": "Em breve",
        "foot_home": "Início", "foot_privacy": "Política de Privacidade", "foot_terms": "Termos de Uso", "foot_partner": "Cadastro de parceiro",
        "close": "Fechar",
    },
    "it": {
        "partner_short": "Partner ↗",
        "tag_partner": "Prodotti di partner ufficiali", "tag_ship": "Spedizione gratuita", "tag_zero": "Avviso di apertura $0 · Nessuna carta",
        "cf_cap": "Logo 3D + Biglietto digitale", "cf_sec": "Showcase del logo 3D in movimento", "cf_pill": "Showcase del logo 3D in movimento",
        "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "I 5 protagonisti di oggi", "show_note": "Prodotti di partner ufficiali · tutti in spedizione gratuita",
        "chip_ship": "Spedizione gratuita", "chip_launch": "Svelato al lancio",
        "price_sub": "Avviso di apertura $0", "badge_notify": "Avvisami", "badge_buy": "Compra ora",
        "bundle_k": "Vantaggi set 3 · 4 · 5", "bundle_full": "Ordinando un set di 3, 4 o 5 prodotti di uno stesso partner si sbloccano sconto extra, omaggio o spedizione gratuita.", "bundle_mini": "Vantaggi set 3·4·5 · al lancio",
        "cta_note": "L’avviso di apertura è gratuito e non chiede mai dati di pagamento · ti avvisiamo per primo via e-mail appena il prodotto del partner ufficiale è confermato.",
        "coming_desc": "Svelato per primo appena l’ingresso del partner ufficiale è confermato", "coming_label": "Video CF 17 s in arrivo",
        "trust_1": "Avviso gratuito in 30 s", "trust_2": "Ti avvisiamo alla conferma", "trust_3": "Link di pagamento · spedizione gratis",
        "faq_title": "Domande frequenti",
        "faq": [
            ("L’avviso di apertura è davvero gratuito?", "Sì, l’avviso di apertura è gratuito. Chiediamo solo nome, contatto ed e-mail, mai dati della carta. La prenotazione da sola non comporta addebiti: paghi solo quando completi il link di pagamento che inviamo dopo la conferma del prodotto del partner ufficiale."),
            ("Come funzionano spedizione e spedizione gratuita?", "Tutti i prodotti confermati viaggiano gratis. L’ordine parte entro 2–3 giorni lavorativi dal pagamento (festivi esclusi) e il codice di tracciamento viene inviato via messaggio. La spedizione internazionale è comunicata a parte alla presentazione del prodotto."),
            ("Come richiedo cambio o rimborso entro 7 giorni?", "Puoi richiedere cambio o rimborso entro 7 giorni dalla consegna. Difetti, errori o danni sono coperti interamente da noi; per ripensamento le spese di andata e ritorno sono a carico del cliente. Contatto: shortsevolve.ai@gmail.com."),
            ("Come annullo una prenotazione o un ordine?", "L’avviso di apertura è gratuito e annullarlo non costa nulla: scrivici via e-mail e sistemiamo subito. L’ordine può essere annullato fino alla spedizione; dopo la consegna valgono le regole di cambio e rimborso entro 7 giorni."),
        ],
        "pb_title": "Ingresso di partner ufficiali", "pb_terms": "Commissione 0% · pagamenti due volte al mese", "pb_btn": "Richiedi come partner →",
        "dock_cta": "Avvisami", "dock_coming": "In arrivo",
        "foot_home": "Home", "foot_privacy": "Informativa sulla Privacy", "foot_terms": "Termini di Servizio", "foot_partner": "Registrazione partner",
        "close": "Chiudi",
    },
    "th": {
        "partner_short": "พาร์ตเนอร์ ↗",
        "tag_partner": "สินค้าพาร์ตเนอร์ทางการ", "tag_ship": "ส่งฟรี", "tag_zero": "แจ้งเตือนเปิดตัว $0 · ไม่ใช้บัตร",
        "cf_cap": "โลโก้ 3D + นามบัตรดิจิทัล", "cf_sec": "โชว์เคสโลโก้ 3D เคลื่อนไหว", "cf_pill": "โชว์เคสโลโก้ 3D เคลื่อนไหว",
        "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "5 ดาวเด่นวันนี้", "show_note": "สินค้าพาร์ตเนอร์ทางการ · ส่งฟรีทุกรายการ",
        "chip_ship": "ส่งฟรี", "chip_launch": "ประกาศราคาเมื่อเปิดตัว",
        "price_sub": "แจ้งเตือนเปิดตัวฟรี ($0)", "badge_notify": "แจ้งเตือนฉัน", "badge_buy": "ซื้อเลย",
        "bundle_k": "สิทธิประโยชน์ชุด 3 · 4 · 5", "bundle_full": "เมื่อสั่งสินค้าจากพาร์ตเนอร์เดียวกันครบชุด 3, 4 หรือ 5 ชิ้น จะปลดล็อกส่วนลดเพิ่ม ของแถม หรือส่งฟรีให้ด้วย", "bundle_mini": "สิทธิประโยชน์ชุด 3·4·5 · ประกาศเมื่อเปิดตัว",
        "cta_note": "การแจ้งเตือนเปิดตัวฟรีและไม่เก็บข้อมูลการชำระเงิน · เราจะแจ้งคุณก่อนใครทางอีเมลทันทีที่ยืนยันสินค้าพาร์ตเนอร์ทางการ",
        "coming_desc": "จะเผยให้เห็นก่อนใครเมื่อยืนยันการเข้าสู่พาร์ตเนอร์ทางการแล้ว", "coming_label": "วิดีโอ CF 17 วินาที เร็ว ๆ นี้",
        "trust_1": "รับแจ้งเตือนฟรีใน 30 วินาที", "trust_2": "แจ้งเมื่อยืนยันสินค้า", "trust_3": "ส่งลิงก์ชำระเงิน · ส่งฟรี",
        "faq_title": "คำถามที่พบบ่อย",
        "faq": [
            ("การแจ้งเตือนเปิดตัวฟรีจริงหรือไม่?", "ฟรีจริง เราเก็บเพียงชื่อ ช่องทางติดต่อ และอีเมล ไม่เคยขอข้อมูลบัตร การจองอย่างเดียวจะไม่มีการตัดเงิน คุณจะชำระก็ต่อเมื่อกรอกลิงก์ชำระเงินที่เราส่งให้หลังยืนยันสินค้าพาร์ตเนอร์ทางการแล้วเท่านั้น"),
            ("การจัดส่งและส่งฟรีเป็นอย่างไร?", "สินค้าที่ได้รับการยืนยันทุกรายการส่งฟรี จัดส่งภายใน 2–3 วันทำการหลังชำระเงิน (ไม่รวมเสาร์–อาทิตย์และวันหยุด) และจะแจ้งเลขพัสดุทางข้อความ การจัดส่งต่างประเทศจะแจ้งแยกเมื่อเปิดเผยสินค้า"),
            ("ขอเปลี่ยนหรือคืนสินค้าภายใน 7 วันได้อย่างไร?", "ขอเปลี่ยนหรือคืนสินค้าได้ภายใน 7 วันหลังได้รับสินค้า สินค้าชำรุด ผิดรายการ หรือเสียหาย เราเป็นผู้รับผิดชอบเต็มจำนวน ส่วนการเปลี่ยนใจลูกค้ารับผิดชอบค่าส่งไป–กลับ ติดต่อ shortsevolve.ai@gmail.com"),
            ("ยกเลิกการจองหรือคำสั่งซื้ออย่างไร?", "การแจ้งเตือนเปิดตัวฟรีและยกเลิกได้โดยไม่มีค่าใช้จ่าย แจ้งทางอีเมลแล้วเราจัดการให้ทันที คำสั่งซื้อยกเลิกได้ก่อนจัดส่ง หลังได้รับสินค้าเป็นไปตามเงื่อนไขเปลี่ยน–คืนภายใน 7 วัน"),
        ],
        "pb_title": "เข้าร่วมพาร์ตเนอร์ทางการ", "pb_terms": "ค่าคอมมิชชัน 0% · จ่ายเดือนละ 2 ครั้ง", "pb_btn": "สมัครเข้าร่วมพาร์ตเนอร์ →",
        "dock_cta": "แจ้งเตือน", "dock_coming": "เร็ว ๆ นี้",
        "foot_home": "หน้าแรก", "foot_privacy": "นโยบายความเป็นส่วนตัว", "foot_terms": "ข้อกำหนดการให้บริการ", "foot_partner": "ขึ้นทะเบียนพาร์ตเนอร์",
        "close": "ปิด",
    },
    "id": {
        "partner_short": "Partner ↗",
        "tag_partner": "Produk Partner Resmi", "tag_ship": "Gratis Ongkir", "tag_zero": "Notifikasi Pembukaan $0 · Tanpa Kartu",
        "cf_cap": "Logo 3D + Kartu Nama Digital", "cf_sec": "Showcase Logo 3D Bergerak", "cf_pill": "Showcase Logo 3D Bergerak",
        "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "5 Bintang Hari Ini", "show_note": "Produk partner resmi · semua gratis ongkir",
        "chip_ship": "Gratis ongkir", "chip_launch": "Diumumkan saat peluncuran",
        "price_sub": "Notifikasi pembukaan gratis ($0)", "badge_notify": "Beri Tahu Saya", "badge_buy": "Beli Sekarang",
        "bundle_k": "Keuntungan Paket 3 · 4 · 5", "bundle_full": "Pesan paket 3, 4, atau 5 produk dari satu partner yang sama, dan diskon tambahan, hadiah, atau gratis ongkir akan terbuka bersamanya.", "bundle_mini": "Keuntungan paket 3·4·5 · diumumkan saat peluncuran",
        "cta_note": "Notifikasi pembukaan gratis dan tidak meminta data pembayaran · kami mengabari Anda lebih dulu lewat email begitu produk partner resmi dikonfirmasi.",
        "coming_desc": "Ditampilkan lebih dulu begitu keikutsertaan partner resmi dikonfirmasi", "coming_label": "Video CF 17 dtk segera hadir",
        "trust_1": "Notifikasi gratis 30 detik", "trust_2": "Kami kabari saat dikonfirmasi", "trust_3": "Tautan pembayaran · gratis ongkir",
        "faq_title": "Pertanyaan Umum",
        "faq": [
            ("Apakah notifikasi pembukaan benar-benar gratis?", "Ya, notifikasi pembukaan gratis. Kami hanya meminta nama, kontak, dan email, tidak pernah data kartu. Reservasi saja tidak menagih apa pun; Anda membayar hanya saat menyelesaikan tautan pembayaran yang kami kirim setelah produk partner resmi dikonfirmasi."),
            ("Bagaimana pengiriman dan gratis ongkirnya?", "Semua produk yang dikonfirmasi dikirim gratis. Pesanan keluar dalam 2–3 hari kerja setelah pembayaran (kecuali akhir pekan dan hari libur) dan nomor resi dikirim lewat pesan. Pengiriman internasional diumumkan terpisah saat produk ditampilkan."),
            ("Bagaimana cara meminta tukar atau refund dalam 7 hari?", "Anda dapat meminta tukar atau refund dalam 7 hari setelah barang diterima. Cacat, salah kirim, atau rusak kami tanggung penuh; jika berubah pikiran, pelanggan menanggung ongkir pulang-pergi. Kontak: shortsevolve.ai@gmail.com."),
            ("Bagaimana membatalkan reservasi atau pesanan?", "Notifikasi pembukaan gratis dan pembatalannya tanpa biaya — kabari kami lewat email dan langsung kami hapus. Pesanan dapat dibatalkan sebelum dikirim; setelah diterima, berlaku ketentuan tukar dan refund 7 hari."),
        ],
        "pb_title": "Keikutsertaan Partner Resmi", "pb_terms": "Komisi 0% · dibayar dua kali sebulan", "pb_btn": "Ajukan Jadi Partner →",
        "dock_cta": "Beri Tahu", "dock_coming": "Segera hadir",
        "foot_home": "Beranda", "foot_privacy": "Kebijakan Privasi", "foot_terms": "Ketentuan Layanan", "foot_partner": "Pendaftaran Partner",
        "close": "Tutup",
    },
    "vi": {
        "partner_short": "Đối tác ↗",
        "tag_partner": "Sản phẩm đối tác chính thức", "tag_ship": "Miễn phí giao hàng", "tag_zero": "Thông báo mở bán $0 · Không cần thẻ",
        "cf_cap": "Logo 3D + Danh thiếp số", "cf_sec": "Showcase logo 3D chuyển động", "cf_pill": "Showcase logo 3D chuyển động",
        "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "5 ngôi sao hôm nay", "show_note": "Sản phẩm đối tác chính thức · tất cả miễn phí giao hàng",
        "chip_ship": "Miễn phí giao hàng", "chip_launch": "Công bố khi ra mắt",
        "price_sub": "Thông báo mở bán miễn phí ($0)", "badge_notify": "Thông báo cho tôi", "badge_buy": "Mua ngay",
        "bundle_k": "Ưu đãi combo 3 · 4 · 5", "bundle_full": "Đặt combo 3, 4 hoặc 5 sản phẩm từ cùng một đối tác sẽ mở khóa thêm ưu đãi giảm giá, quà tặng hoặc miễn phí giao hàng.", "bundle_mini": "Ưu đãi combo 3·4·5 · công bố khi ra mắt",
        "cta_note": "Thông báo mở bán hoàn toàn miễn phí và không thu thập thông tin thanh toán · chúng tôi sẽ thông báo cho bạn đầu tiên qua email ngay khi sản phẩm đối tác chính thức được xác nhận.",
        "coming_desc": "Được công bố đầu tiên ngay khi đối tác chính thức được xác nhận", "coming_label": "Video CF 17 giây sắp ra mắt",
        "trust_1": "Thông báo miễn phí trong 30 giây", "trust_2": "Thông báo khi có xác nhận", "trust_3": "Gửi link thanh toán · miễn phí giao hàng",
        "faq_title": "Câu hỏi thường gặp",
        "faq": [
            ("Thông báo mở bán có thực sự miễn phí không?", "Có, hoàn toàn miễn phí. Chúng tôi chỉ hỏi tên, liên hệ và email, không bao giờ hỏi thông tin thẻ. Chỉ đặt trước thì không bị trừ tiền; bạn chỉ thanh toán khi hoàn tất link thanh toán được gửi sau khi sản phẩm đối tác chính thức được xác nhận."),
            ("Giao hàng và miễn phí giao hàng thế nào?", "Mọi sản phẩm đã xác nhận đều được giao miễn phí. Đơn hàng xuất kho trong 2–3 ngày làm việc sau khi thanh toán (trừ cuối tuần và ngày lễ) và mã vận đơn được gửi qua tin nhắn. Giao hàng quốc tế sẽ được thông báo riêng khi công bố sản phẩm."),
            ("Làm sao yêu cầu đổi hoặc hoàn tiền trong 7 ngày?", "Bạn có thể yêu cầu đổi hoặc hoàn tiền trong 7 ngày sau khi nhận hàng. Hàng lỗi, giao sai hoặc hư hỏng do chúng tôi chịu hoàn toàn; nếu đổi ý, khách chịu phí vận chuyển hai chiều. Liên hệ: shortsevolve.ai@gmail.com."),
            ("Làm sao hủy đặt trước hoặc đơn hàng?", "Thông báo mở bán miễn phí nên hủy không mất phí — chỉ cần báo qua email và chúng tôi xử lý ngay. Đơn hàng có thể hủy trước khi giao; sau khi nhận hàng áp dụng quy định đổi và hoàn tiền trong 7 ngày."),
        ],
        "pb_title": "Đăng ký đối tác chính thức", "pb_terms": "Hoa hồng 0% · thanh toán 2 lần/tháng", "pb_btn": "Đăng ký đối tác →",
        "dock_cta": "Thông báo", "dock_coming": "Sắp ra mắt",
        "foot_home": "Trang chủ", "foot_privacy": "Chính sách Quyền riêng tư", "foot_terms": "Điều khoản Dịch vụ", "foot_partner": "Đăng ký đối tác",
        "close": "Đóng",
    },
    "nl": {
        "partner_short": "Partners ↗",
        "tag_partner": "Officiële partnerproducten", "tag_ship": "Gratis verzending", "tag_zero": "$0 startmelding · geen kaart",
        "cf_cap": "3D-logo + digitale kaart", "cf_sec": "3D-bewegingslogo-showcase", "cf_pill": "3D-BEWEGINGSLOGO-SHOWCASE",
        "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "De 5 spelers van vandaag", "show_note": "Officiële partnerproducten · allemaal gratis verzending",
        "chip_ship": "Gratis verzending", "chip_launch": "Bekend bij lancering",
        "price_sub": "$0 gratis startmelding", "badge_notify": "Startmelding", "badge_buy": "Nu kopen",
        "bundle_k": "Voordelen bij 3 · 4 · 5 stuks", "bundle_full": "Bestel 3, 4 of 5 producten bij één partner en ontvang extra korting, een cadeau of gratis verzending.", "bundle_mini": "3·4·5-voordelen · bekend bij lancering",
        "cta_note": "De startmelding is gratis en vraagt nooit om betaalgegevens · zodra een officieel partnerproduct bevestigd is, hoor je het als eerste per e-mail.",
        "coming_desc": "Wordt als eerste gepubliceerd zodra de officiële partnerlisting bevestigd is", "coming_label": "17s CF-video in voorbereiding",
        "trust_1": "30 seconden gratis startmelding", "trust_2": "We melden het zodra het live staat", "trust_3": "Betaallink · gratis verzending",
        "faq_title": "Veelgestelde vragen",
        "faq": [
            ("Is de startmelding echt gratis?", "Ja, de startmelding is gratis. We vragen alleen je naam, contact en e-mail — nooit kaartgegevens. Een reservering alleen wordt nooit gefactureerd; je betaalt pas wanneer je de betaallink invult die we sturen nadat het officiële partnerproduct is bevestigd."),
            ("Hoe werken verzending en gratis verzending?", "Elk bevestigd product wordt gratis verzonden. Bestellingen gaan binnen 2–3 werkdagen na betaling weg (weekenden en feestdagen uitgezonderd) en het trackingnummer ontvang je per bericht. Internationale verzending wordt apart vermeld wanneer een product wordt onthuld."),
            ("Hoe vraag ik een ruiling of terugbetaling binnen 7 dagen aan?", "Je kunt binnen 7 dagen na levering om ruiling of terugbetaling vragen. Gebreken, verkeerde of beschadigde items nemen wij volledig voor onze rekening; bij een verandering van gedachten draagt de klant de retourkosten. Contact: shortsevolve.ai@gmail.com."),
            ("Hoe annuleer ik een reservering of bestelling?", "Een startmelding is gratis en annuleren kost niets — laat het ons even per e-mail weten en wij verwijderen het direct. Bestellingen kunnen tot verzending worden geannuleerd; na levering geldt de ruil- en terugbetalingsregel van 7 dagen."),
        ],
        "pb_title": "Officiële partnerlisting", "pb_terms": "0% commissie · tweemaal per maand uitbetaald", "pb_btn": "Aanmelden als partner →",
        "dock_cta": "Startmelding", "dock_coming": "Binnenkort",
        "foot_home": "Home", "foot_privacy": "Privacybeleid", "foot_terms": "Gebruiksvoorwaarden", "foot_partner": "Partnerregistratie",
        "close": "Sluiten",
    },
}


KO_UI = {
    "name": "한국어",
    "title": "에볼브 게이트 · 공식 제휴사 상품",
    "kicker": "EVOLVE GATE · 공식 제휴사 상품",
    "standby_price": "입점 확정 후 공개",
    "coming_note": "공식 제휴사 상품 · 준비 중",
    "tab_coming": "COMING SOON",
    "cta": "오픈 알림 예약",
    "video_label": "17초 상품 영상",
    "partner_cta": "제휴사 입점 신청 →",
    "modal_title": "오픈 알림 예약",
    "modal_desc": "결제 정보는 받지 않습니다. 상품이 확정되면 예약 순서대로 안내드립니다.",
    "field_name": "성함",
    "field_email": "이메일",
    "field_country": "배송 국가",
    "submit": "예약 보내기",
    "done_msg": "예약이 접수되었습니다. 상품 오픈 시 가장 먼저 안내드립니다.",
    "err_msg": "지금 접수가 지연되고 있습니다. 다시 시도하시거나 shortsevolve.ai@gmail.com 으로 알려 주세요.",
    "privacy_note": "보내시면 <a href=\"/deals/privacy/\" style=\"color:inherit;text-decoration:underline\">개인정보처리방침</a>에 동의하는 것으로 봅니다."
}

ALL_LANG_CODES = ["ko"] + list(LANGS.keys())
SITE_PATH_FOR_LANG = {"ko": "/deals/"}
for _c, _i in LANGS.items():
    SITE_PATH_FOR_LANG[_c] = _i["path"]
OG_LOCALE = {"ko": "ko_KR", "en": "en_US", "ja": "ja_JP", "zh": "zh_CN", "es": "es_ES", "fr": "fr_FR", "hi": "hi_IN",
            "de": "de_DE", "ar": "ar_AR", "pt": "pt_BR", "it": "it_IT", "th": "th_TH", "id": "id_ID", "vi": "vi_VN", "nl": "nl_NL"}
RTL_LANGS = {"ar"}


class ValidationError(Exception):
    pass


def esc(s):
    return html_mod.escape(str(s), quote=True)


def _warn_fmt(msgs):
    return "\n".join("  - " + m for m in msgs)


def validate(data):
    """Hard errors raise ValidationError; soft problems return a warning list."""
    warnings = []
    if not isinstance(data, dict):
        raise ValidationError("products.json must be a JSON object")
    if not isinstance(data.get("slots"), list):
        raise ValidationError("products.json: `slots` must be a list")
    slots = data["slots"]
    if len(slots) < 1:
        raise ValidationError("products.json: `slots` is empty — keep at least one standby slot")
    if len(slots) > MAX_SLOTS:
        raise ValidationError(f"products.json: {len(slots)} slots — maximum is {MAX_SLOTS} (one company, 3–5 products)")

    mode = data.get("mode", "standby")
    if mode not in ("standby", "live"):
        raise ValidationError("products.json: `mode` must be \"standby\" or \"live\"")

    seen_slot, seen_id, seen_slug = set(), set(), set()
    for s in slots:
        n = s.get("slot")
        if not isinstance(n, int) or not (1 <= n <= MAX_SLOTS):
            raise ValidationError(f"slot number must be an integer 1..{MAX_SLOTS}: {n!r}")
        if n in seen_slot:
            raise ValidationError(f"duplicate slot number: {n}")
        seen_slot.add(n)
        sid = s.get("id", "")
        slug = s.get("slug", "")
        if not sid or sid in seen_id:
            raise ValidationError(f"slot {n}: `id` missing or duplicate ({sid!r})")
        seen_id.add(sid)
        if not SLUG_RE.match(slug) or slug in RESERVED_SLUGS:
            raise ValidationError(f"slot {n}: invalid or reserved `slug` ({slug!r})")
        if slug in seen_slug:
            raise ValidationError(f"slot {n}: duplicate `slug` ({slug})")
        seen_slug.add(slug)
        i18n = s.get("i18n") or {}
        for code in ALL_LANG_CODES:
            loc = i18n.get(code) or {}
            if not str(loc.get("title", "")).strip() or not str(loc.get("line", "")).strip():
                if s.get("active"):
                    raise ValidationError(f"slot {n} (active): i18n[{code}] needs both `title` and `line`")
                warnings.append(f"slot {n}: i18n[{code}] title/line is empty (standby placeholder)")
        if s.get("active"):
            if not (isinstance(s.get("price_krw"), (int, float)) and s["price_krw"] > 0):
                raise ValidationError(f"slot {n} (active): `price_krw` must be > 0")
            if not (isinstance(s.get("price_usd"), (int, float)) and s["price_usd"] > 0):
                raise ValidationError(f"slot {n} (active): `price_usd` must be > 0 (the six language pages quote in USD; set `global_shipping` to also publish the USD feed item)")
            if not str(s.get("image", "")).strip():
                raise ValidationError(f"slot {n} (active): `image` is required")
            vid = s.get("video") or {}
            if vid.get("enabled") and not str(vid.get("url", "")).strip():
                raise ValidationError(f"slot {n} (active): video.enabled is true but `video.url` is empty")

    active = [s for s in slots if s.get("active")]
    if mode == "live":
        if not active:
            raise ValidationError("mode is \"live\" but no slot is active")
        if len(active) < 3:
            warnings.append(f"live mode with only {len(active)} active product(s) — a one-company package is designed for 3–5 products")
        pkg = data.get("package") or {}
        if not str(pkg.get("company_name", "")).strip():
            warnings.append("live mode: `package.company_name` is empty")
    else:
        if active:
            warnings.append("standby mode with active slot(s) — pages stay noindex and feed items are held back (switch mode to \"live\" to publish)")

    rot = data.get("rotation") or {}
    if rot:
        if rot.get("mode", "one_table") != "one_table":
            raise ValidationError("rotation.mode must be \"one_table\"")
        order = rot.get("order") or []
        if rot.get("enabled"):
            if not (3 <= len(order) <= MAX_SLOTS):
                raise ValidationError("rotation.enabled: `order` must list 3–5 slot slugs")
            for sl in order:
                if sl not in seen_slug:
                    raise ValidationError(f"rotation.order references unknown slug: {sl}")
            if not str(rot.get("start_date", "")).strip():
                raise ValidationError("rotation.enabled: `start_date` (ISO date/time) is required")
            if mode == "live":
                active_slugs = {s["slug"] for s in active}
                missing = [sl for sl in order if sl not in active_slugs]
                if missing:
                    warnings.append(f"rotation.order lists inactive slot(s): {missing}")
        try:
            if int(rot.get("interval_days", 1)) < 1:
                raise ValueError
        except Exception:
            raise ValidationError("rotation.interval_days must be an integer >= 1")
    return warnings


def _lang_url(code):
    return SITE + SITE_PATH_FOR_LANG[code]


def build_hreflang():
    lines = ['<link rel="alternate" hreflang="ko" href="https://shortsevolve.com/deals/">']
    for code, info in LANGS.items():
        lines.append(f'<link rel="alternate" hreflang="{code}" href="https://shortsevolve.com{info["path"]}">')
    lines.append('<link rel="alternate" hreflang="x-default" href="https://shortsevolve.com/deals/en/">')
    return "\n".join(lines)


def build_lang_switcher(current_code):
    items = ['<a href="/deals/">한국어</a>']
    for code, info in LANGS.items():
        cls = ' class="active"' if code == current_code else ''
        items.append(f'<a href="{info["path"]}"{cls}>{esc(info["name"])}</a>')
    return "\n      ".join(items)


def build_lang_dropdown(current_code):
    """15개국어 — 글롭 아이콘 + 현재 언어 버튼 하나로 접히는 드롭다운(글래스 메뉴)."""
    cur_name = "한국어" if current_code == "ko" else LANGS[current_code]["name"]
    items = []
    ko_cls = ' class="active" aria-current="true"' if current_code == "ko" else ''
    items.append(f'<li><a href="/deals/"{ko_cls} lang="ko" hreflang="ko">한국어</a></li>')
    for code, info in LANGS.items():
        cls = ' class="active" aria-current="true"' if code == current_code else ''
        items.append(f'<li><a href="{info["path"]}"{cls} lang="{code}" hreflang="{code}">{esc(info["name"])}</a></li>')
    globe = ('<svg class="lang-globe" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
             'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
             '<circle cx="12" cy="12" r="9"></circle><path d="M3 12h18"></path>'
             '<path d="M12 3c2.6 2.6 4 5.7 4 9s-1.4 6.4-4 9c-2.6-2.6-4-5.7-4-9s1.4-6.4 4-9z"></path></svg>')
    caret = ('<svg class="lang-caret" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
             'stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
             '<path d="M6 9l6 6 6-6"></path></svg>')
    return ('<button type="button" class="lang-toggle" aria-expanded="false" aria-controls="langMenu" aria-haspopup="true">'
            + globe + f'<span class="lang-cur">{esc(cur_name)}</span>' + caret
            + '<span class="sr-only"> — Language</span></button>'
            + '<ul class="lang-menu" id="langMenu" hidden>' + "".join(items) + '</ul>')


def _brand_name(data, s):
    if s.get("brand"):
        return s["brand"]
    pkg = data.get("package") or {}
    if pkg.get("company_name_en"):
        return pkg["company_name_en"]
    if pkg.get("company_name"):
        return pkg["company_name"]
    return (data.get("brand") or {}).get("name_en") or ""


def _offer_availability(s):
    # schema.org / Google Merchant both accept these canonical states
    av = str(s.get("availability", "out of stock")).strip().lower()
    return {"in stock": "in_stock", "instock": "in_stock", "out of stock": "out_of_stock",
            "outofstock": "out_of_stock", "preorder": "preorder", "pre-order": "preorder",
            "backorder": "backorder", "sold out": "out_of_stock"}.get(av, "out_of_stock")


def _schema_availability(s):
    av = str(s.get("availability", "out of stock")).strip().lower()
    if av in ("preorder", "pre-order"):
        return "https://schema.org/PreOrder"
    if av in ("in stock", "instock"):
        return "https://schema.org/InStock"
    if av == "backorder":
        return "https://schema.org/BackOrder"
    return "https://schema.org/OutOfStock"


def build_json_ld(data, code, slots=None, currency="USD", page_url=None):
    """Product / VideoObject JSON-LD for active slots only (never for standby)."""
    blocks = []
    for s in (slots if slots is not None else data.get("slots", [])):
        if not s.get("active"):
            continue
        loc = (s.get("i18n") or {}).get(code) or s["i18n"]["en"]
        price = s.get("price_krw") if currency == "KRW" else s.get("price_usd")
        url = page_url or f"https://shortsevolve.com/deals/{code}/"
        prod = {
            "@context": "https://schema.org",
            "@type": "Product",
            "name": loc["title"],
            "description": loc["line"],
            "image": [s["image"]],
            "sku": s["id"],
            "offers": {
                "@type": "Offer",
                "url": url,
                "priceCurrency": currency,
                "price": str(price),
                "availability": _schema_availability(s),
                "itemCondition": "https://schema.org/NewCondition"
            }
        }
        b = _brand_name(data, s)
        if b:
            prod["brand"] = {"@type": "Brand", "name": b}
        if s.get("gtin"):
            prod["gtin13"] = s["gtin"]
        blocks.append('<script type="application/ld+json">\n' + json.dumps(prod, ensure_ascii=False, indent=2) + '\n</script>')

        vid = s.get("video", {})
        if vid.get("enabled") and vid.get("url"):
            vobj = {
                "@context": "https://schema.org",
                "@type": "VideoObject",
                "name": loc["title"],
                "description": loc["line"],
                "thumbnailUrl": vid.get("poster") or s["image"],
                "contentUrl": vid["url"],
                "duration": vid.get("duration_iso", "PT17S"),
                "uploadDate": data.get("updated_at", "2026-12-19T00:00:00+09:00")
            }
            blocks.append('<script type="application/ld+json">\n' + json.dumps(vobj, ensure_ascii=False, indent=2) + '\n</script>')
    return "\n".join(blocks)


CARD_CSS = """  /* ── 에볼브 게이트 · 글로벌 럭셔리 부티크 쇼룸 v3.0 (아이보리·샴페인 골드·딥 포레스트 · 에메랄드·골드 글래스 아틀리에) ── */
  :root{
    color-scheme: light;
    --bg:#F7ECD2; --bg2:#EFDFB9; --paper:#FFFDF7; --card:#FFF9EB;
    --ink:#0D3528; --ink2:#234A3A; --muted:#5E6048; --muted2:#776848;
    --gold:#6E5114; --gold2:#7C5C18; --gold-rgb:110,81,20; --gold2-rgb:124,92,24; --goldsoft:rgba(var(--gold2-rgb),.14); --goldline:rgba(156,118,36,.55);
    --coral:#C4452C; --coraldeep:#A8381F; --coralsoft:#FBEDE7; --coralink:#B03A22;
    --line:rgba(110,82,40,.24); --line2:rgba(110,82,40,.10); --danger:#B3261E; --ok:#0D6B4A;
    --glass:rgba(255,251,240,.82); --glass-soft:rgba(255,251,240,.58); --glass-line:rgba(156,118,36,.40); --glass-hi:rgba(255,255,255,.92);
    --glow-emerald:rgba(13,107,74,.08); --glow-gold:rgba(156,118,36,.14);
    --grid-line:rgba(110,88,54,.05);
    --shadow:0 16px 40px rgba(80,58,28,.08);
    --shadow-lg:0 32px 78px rgba(80,58,28,.12);
    --ease:cubic-bezier(.2,.7,.2,1);
    --serif:Georgia,"Noto Serif JP","Noto Serif SC","Noto Serif",serif;
    --navh:60px;
  }
  *{box-sizing:border-box}
  [hidden]{display:none!important}
  html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
  html,body{max-width:100%;overflow-x:clip}
  body{
    margin:0; background:var(--bg); color:var(--ink);
    font-family:Pretendard,"Noto Sans KR","Apple SD Gothic Neo","Noto Sans",system-ui,-apple-system,"Segoe UI",sans-serif;
    font-size:15px; line-height:1.65; -webkit-font-smoothing:antialiased;
    word-break:keep-all; overflow-wrap:break-word;
  }
  body::before{content:""; position:fixed; inset:0; z-index:0; pointer-events:none; opacity:.028;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");}
  img{max-width:100%; display:block}
  a{color:inherit; text-decoration:none}
  button{font-family:inherit}
  ::selection{background:rgba(var(--gold-rgb),.32); color:var(--ink)}
  :focus-visible{outline:2px solid var(--gold2); outline-offset:2px}
  .wrap{width:min(1120px,100% - 40px); margin-inline:auto; position:relative}
  main, .topbar, .lang-rail, footer{position:relative; z-index:1}
  .sr-only{position:absolute!important; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0}

  /* ── 상단 바 (글래스 · 골드 헤어라인) ── */
  .topbar{position:sticky; top:0; z-index:60; background:rgba(255,255,255,.90); -webkit-backdrop-filter:blur(18px) saturate(1.25); backdrop-filter:blur(18px) saturate(1.25); border-bottom:1px solid var(--line)}
  .topbar::before{content:""; position:absolute; left:0; right:0; top:0; height:1px; pointer-events:none; background:linear-gradient(90deg,transparent 2%, var(--gold2) 24%, var(--gold) 50%, var(--gold2) 76%, transparent 98%); opacity:.65}
  .nav{display:flex; align-items:center; gap:10px; min-height:var(--navh)}
  .brand{display:flex; align-items:center; gap:10px; min-width:44px; min-height:44px; text-decoration:none; color:inherit}
  .brand img{width:32px; height:32px; border-radius:50%; object-fit:cover; flex:0 0 auto; box-shadow:0 0 0 1px var(--goldline), 0 6px 14px -8px rgba(0,0,0,.5)}
  .brand-txt{display:flex; flex-direction:column; line-height:1.12; min-width:0}
  .brand-txt strong{font-size:14px; font-weight:900; letter-spacing:.02em; white-space:nowrap; color:var(--ink)}
  .brand-txt span{font-size:9px; letter-spacing:.22em; color:var(--gold2); font-weight:800; white-space:nowrap}
  .nav-spacer{flex:1 1 auto}
  .nav-partner{display:inline-flex; align-items:center; gap:5px; min-height:38px; padding:0 14px; border-radius:999px; background:var(--ink); color:#F8EEDB; font-size:12px; font-weight:800; white-space:nowrap; transition:background-color .16s ease, transform .16s var(--ease)}
  .nav-partner:hover{background:var(--coral); transform:translateY(-1px)}
  .nav-partner:active{transform:none}

  /* ── 언어 레일 (15개국어 · 글롭 드롭다운) ── */
  .lang-rail{border-bottom:1px solid var(--line); background:linear-gradient(180deg, rgba(255,255,255,.65), rgba(244,236,224,0)); z-index:55}
  .lang-nav{position:relative; display:flex; align-items:center; justify-content:flex-end; width:min(1120px,100% - 40px); margin-inline:auto; padding:7px 0}
  .lang-toggle{display:inline-flex; align-items:center; gap:7px; min-height:32px; padding:0 12px; border-radius:999px; border:1px solid var(--line); background:var(--paper); color:var(--ink); font-size:11.5px; font-weight:800; line-height:1; letter-spacing:.01em; cursor:pointer; white-space:nowrap; transition:border-color .16s ease, color .16s ease, background-color .16s ease, box-shadow .16s ease}
  .lang-toggle:hover, .lang-toggle[aria-expanded="true"]{border-color:var(--gold2)}
  .lang-toggle[aria-expanded="true"]{box-shadow:0 10px 24px -16px rgba(0,0,0,.45)}
  .lang-globe{flex:none; color:var(--gold2)}
  .lang-caret{flex:none; color:var(--muted); transition:transform .18s ease}
  .lang-toggle[aria-expanded="true"] .lang-caret{transform:rotate(180deg)}
  .lang-menu{position:absolute; inset-inline-end:0; top:calc(100% - 1px); z-index:70; display:grid; grid-template-columns:1fr 1fr; gap:2px; min-width:320px; max-height:min(66vh,420px); overflow:auto; margin:0; padding:8px; list-style:none; border-radius:16px; border:1px solid var(--goldline); background:var(--paper); box-shadow:var(--shadow-lg); text-align:start}
  .lang-menu[hidden]{display:none}
  .lang-menu li{margin:0}
  .lang-menu a{display:flex; align-items:center; min-height:38px; padding:0 12px; border-radius:10px; font-size:12.5px; font-weight:700; line-height:1.25; color:var(--ink2); text-decoration:none; white-space:nowrap; transition:background-color .14s ease, color .14s ease}
  .lang-menu a:hover{background:var(--goldsoft); color:var(--ink)}
  .lang-menu a.active{background:var(--ink); color:#F8EEDB; font-weight:800}

  /* ── 히어로: 카피 + 3D 모션 로고 쇼케이스 글래스 뷰어 ── */
  .hero{position:relative; padding:30px 0 10px; overflow:hidden}
  .hero::before{content:""; position:absolute; inset:-30px -8% -20px; pointer-events:none; background-image:linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px); background-size:56px 56px; -webkit-mask-image:radial-gradient(110% 90% at 30% 24%, #000 0%, rgba(0,0,0,.5) 46%, transparent 76%); mask-image:radial-gradient(110% 90% at 30% 24%, #000 0%, rgba(0,0,0,.5) 46%, transparent 76%)}
  .hero::after{content:""; position:absolute; inset:0; pointer-events:none; z-index:0; background:radial-gradient(540px 320px at 88% 40%, var(--glow-gold) 0%, transparent 70%), radial-gradient(460px 300px at 4% 6%, var(--glow-emerald) 0%, transparent 72%)}
  .hero-grid{display:grid; grid-template-columns:minmax(0,1fr) clamp(132px,20vw,236px); gap:clamp(16px,3.4vw,44px); align-items:center; z-index:1}
  .hero-copy{min-width:0}
  .hero-kicker{margin:0; display:flex; align-items:center; flex-wrap:wrap; gap:4px 9px; font-size:10.5px; font-weight:800; letter-spacing:.2em; color:var(--gold2); line-height:1.45}
  .hero-kicker::before{content:""; width:24px; height:1px; background:currentColor; flex:0 0 auto; opacity:.8}
  .hero h1{margin:12px 0 0; font-size:clamp(24px,3.7vw,43px); line-height:1.2; letter-spacing:-.035em; font-weight:800; color:var(--ink); text-wrap:balance}
  .hero-lead{margin:13px 0 0; max-width:36em; font-size:14px; line-height:1.78; color:var(--muted)}
  .hero-tags{display:flex; flex-wrap:wrap; gap:7px; margin-top:16px}
  .hero-tag{display:inline-flex; align-items:center; gap:6px; min-height:30px; padding:0 11px; border-radius:999px; border:1px solid var(--goldline); background:rgba(255,255,255,.66); font-size:11px; font-weight:700; color:var(--ink2); white-space:nowrap; max-width:100%; box-sizing:border-box}
  .hero-tag:first-child::before{content:""; width:5px; height:5px; border-radius:50%; background:var(--gold2); box-shadow:0 0 0 3px var(--goldsoft)}
  .hero-cf{position:relative; margin:0; width:100%; max-width:236px; justify-self:end}
  .cf-halo{position:absolute; inset:-14% -22%; z-index:0; pointer-events:none; background:radial-gradient(52% 46% at 50% 42%, var(--glow-emerald), transparent 70%), radial-gradient(42% 38% at 62% 66%, var(--glow-gold), transparent 72%); filter:blur(22px); animation:halo-pulse 6s ease-in-out infinite alternate}
  @keyframes halo-pulse{from{opacity:.72; transform:scale(.97)} to{opacity:1; transform:scale(1.03)}}
  .cf-frame{position:relative; z-index:1; aspect-ratio:9/16; padding:6px; border-radius:30px; overflow:hidden;
    background:linear-gradient(155deg, rgba(255,255,255,.96) 0%, rgba(255,255,255,.58) 24%, rgba(var(--gold-rgb),.46) 62%, rgba(255,255,255,.74) 100%);
    box-shadow:0 34px 74px rgba(46,60,48,.22), 0 0 0 1px var(--glass-line), 0 0 54px var(--glow-emerald)}
  .cf-frame video{position:relative; display:block; width:100%; height:100%; object-fit:cover; border-radius:24px; background:#0C1D36}
  .cf-glass{position:absolute; inset:6px; border-radius:24px; pointer-events:none; background:linear-gradient(150deg, rgba(255,255,255,.26) 0%, rgba(255,255,255,.05) 20%, transparent 42%, transparent 78%, rgba(var(--gold-rgb),.12) 100%); box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)}
  .cf-sheen{position:absolute; top:-20%; bottom:-20%; width:42%; left:-70%; pointer-events:none; background:linear-gradient(100deg, transparent, rgba(255,255,255,.3), transparent); transform:skewX(-16deg); animation:cf-sheen 8s ease-in-out infinite}
  @keyframes cf-sheen{0%,58%{left:-70%} 88%,100%{left:140%}}
  .cf-corner{position:absolute; z-index:2; width:22px; height:22px; border:1.5px solid var(--gold2); pointer-events:none; opacity:.9}
  .cf-corner-tl{left:-7px; top:-7px; border-right:0; border-bottom:0; border-radius:9px 0 0 0}
  .cf-corner-br{right:-7px; bottom:-7px; border-left:0; border-top:0; border-radius:0 0 9px 0}
  .cf-pill{position:absolute; z-index:3; top:16px; left:50%; transform:translateX(-50%); display:inline-flex; align-items:center; justify-content:center; gap:6px; width:max-content; max-width:calc(100% - 24px); padding:5px 10px; border-radius:999px; border:1px solid var(--glass-line); background:rgba(10,22,40,.62); -webkit-backdrop-filter:blur(12px); backdrop-filter:blur(12px); color:#F8F3E4; font-size:9.5px; font-weight:800; letter-spacing:.14em; line-height:1.25; text-align:center; white-space:normal; box-shadow:inset 0 1px 0 rgba(255,255,255,.16)}
  .cf-pill i{width:5px; height:5px; border-radius:50%; background:var(--gold-2); box-shadow:0 0 0 3px rgba(var(--gold2-rgb),.22)}
  .hero-cf figcaption{margin-top:10px; display:flex; align-items:center; justify-content:center; gap:6px; font-size:10.5px; font-weight:700; letter-spacing:.02em; color:var(--muted); text-align:center}
  .hero-cf figcaption b{color:var(--gold2); font-variant-numeric:tabular-nums; font-weight:800}
  .hero-cf figcaption i{font-style:normal; color:var(--coralink); font-size:8px}

  /* ── 공통 섹션 헤드 + 번호 칩 ── */
  .sec-head{display:flex; align-items:baseline; justify-content:space-between; flex-wrap:wrap; gap:4px 12px; margin-bottom:18px}
  .sec-head .kicker, .sec-kicker{width:100%; margin:0 0 4px; display:flex; align-items:center; gap:8px; font-size:10px; font-weight:800; letter-spacing:.2em; color:var(--gold2); line-height:1.5}
  .sec-idx{display:inline-grid; place-items:center; min-width:26px; height:21px; padding:0 6px; border-radius:7px; border:1px solid var(--goldline); background:var(--goldsoft); color:var(--gold2); font-family:var(--serif); font-size:10.5px; font-weight:800; letter-spacing:.04em; line-height:1}
  .sec-head h2{margin:0; font-size:clamp(20px,2.6vw,28px); line-height:1.28; letter-spacing:-.03em; font-weight:800; color:var(--ink); text-wrap:balance}
  .sec-note{font-size:11.5px; font-weight:600; color:var(--muted2); min-width:0; max-width:100%; overflow-wrap:anywhere; word-break:break-word}

  /* ── 1 + 4 럭셔리 부티크 쇼케이스 (원테이블 카드) ── */
  .showcase{padding-top:24px}
  .gate-show{display:block; scroll-margin-top:calc(var(--navh) + 14px)}
  .gate-show .card{display:none; background:var(--paper); border:1px solid var(--goldline); border-radius:26px; overflow:hidden; box-shadow:var(--shadow-lg)}
  .gate-show .card[data-main="1"]{display:grid; grid-template-columns:minmax(0,344px) minmax(0,1fr)}
  .card{background:var(--paper); border:1px solid var(--goldline); border-radius:26px; overflow:hidden; box-shadow:var(--shadow-lg)}
  .card .media{padding:22px 22px 24px; background:linear-gradient(180deg,#F8F1E3 0%,#F1E7D3 100%); border-inline-end:1px solid var(--goldline); display:flex; flex-direction:column; gap:14px; min-width:0; align-items:center; justify-content:center}
  .media-stage{position:relative; width:100%; max-width:300px; margin:0 auto; aspect-ratio:9/16; border-radius:18px; overflow:hidden; background:#EADCC0; border:1px solid var(--goldline); box-shadow:0 16px 36px rgba(84,62,24,.16)}
  .media-stage video, .media-stage img{width:100%; height:100%; object-fit:cover; display:block; background:#0C1D36}
  .card .body{padding:32px 36px 30px; display:flex; flex-direction:column; min-width:0}
  .card .body-top{display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap}
  .slot-tag{display:inline-flex; align-items:center; gap:6px; align-self:flex-start; font-size:11px; font-weight:800; letter-spacing:.04em; color:var(--gold2); background:var(--goldsoft); border:1px solid var(--goldline); padding:6px 12px; border-radius:999px; line-height:1.35}
  .gate-badge{flex:0 0 auto; font-size:10.5px; font-weight:800; letter-spacing:.06em; color:var(--coralink); border:1px solid rgba(196,69,44,.32); background:var(--coralsoft); padding:5px 10px; border-radius:8px; white-space:nowrap; line-height:1.35}
  .card h2{margin:16px 0 0; font-size:clamp(21px,2.7vw,32px); line-height:1.3; letter-spacing:-.03em; font-weight:800; color:var(--ink); text-wrap:balance}
  .card .desc{margin:10px 0 0; color:var(--muted); font-size:14px; line-height:1.72}
  .card .price-row{display:flex; align-items:flex-end; justify-content:space-between; gap:12px; margin-top:22px; padding-top:20px; border-top:1px solid var(--line)}
  .price-box{min-width:0}
  .card .price{margin:0; font-size:clamp(19px,2.3vw,26px); font-weight:800; letter-spacing:-.02em; color:var(--ink); line-height:1.3; font-variant-numeric:tabular-nums}
  .card .price-sub{display:block; margin-top:4px; font-size:12px; font-weight:600; color:var(--muted)}
  .bundle-box{margin-top:18px; padding:14px 16px; border-radius:14px; border:1px dashed var(--goldline); background:linear-gradient(180deg,#FCF8EF,#F8F1E4)}
  .bundle-k{display:inline-block; font-size:10.5px; font-weight:800; letter-spacing:.1em; color:var(--gold2)}
  .bundle-box p{margin:5px 0 0; font-size:12.5px; line-height:1.68; color:var(--ink2)}
  .bundle-mini-text{display:none}
  .bundle-box.is-mini{margin-top:14px; padding:0; border:0; background:none; border-radius:0}
  .bundle-box.is-mini .bundle-k, .bundle-box.is-mini .bundle-full{display:none}
  .bundle-box.is-mini .bundle-mini-text{display:inline-flex; align-items:center; gap:6px; margin:0; padding:4px 11px; border-radius:999px; border:1px solid var(--goldline); background:var(--goldsoft); font-size:10.5px; font-weight:800; letter-spacing:.02em; line-height:1.45; color:var(--gold2)}
  .bundle-box.is-mini .bundle-mini-text::before{content:""; width:5px; height:5px; border-radius:50%; background:currentColor; opacity:.7}
  .cta-wrap{margin-top:auto; padding-top:22px}
  .btn{width:100%; min-height:52px; margin:0; padding:15px 20px; border:0; border-radius:16px; background:var(--ink); color:#F8EEDB; font:inherit; font-size:15px; font-weight:800; letter-spacing:-.01em; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:8px; text-align:center; text-decoration:none; box-shadow:0 14px 28px rgba(29,26,22,.18); transition:background-color .16s ease, transform .14s var(--ease), box-shadow .16s ease}
  .btn:hover{background:var(--coral)}
  .btn:active{transform:translateY(1px)}
  .cta-note{margin:10px 0 0; font-size:11px; line-height:1.65; color:var(--muted2); text-align:center}
  .card form{margin:0}

  /* ── 타임딜 슬롯 · 샴페인 골드 럭셔리 카드 ── */
  .coming{position:relative; width:100%; height:100%; min-height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; padding:22px 16px; text-align:center; overflow:hidden;
    background:radial-gradient(120% 78% at 50% 0%, rgba(255,255,255,.9) 0%, rgba(255,255,255,0) 56%), linear-gradient(158deg,#FBF4E4 0%,#F2E2C4 46%,#E4CDA0 100%)}
  .coming::before{content:""; position:absolute; inset:10px; border:1px solid rgba(var(--gold-rgb),.4); border-radius:11px; pointer-events:none}
  .coming::after{content:""; position:absolute; inset:14px; border:1px solid rgba(var(--gold-rgb),.18); border-radius:8px; pointer-events:none}
  .coming-watermark{position:absolute; left:50%; top:45%; transform:translate(-50%,-50%); font-family:var(--serif); font-size:clamp(84px,15vw,132px); font-weight:700; letter-spacing:-.04em; color:rgba(var(--gold-rgb),.14); line-height:1; pointer-events:none; user-select:none}
  .coming-crown{position:relative; width:40px; height:auto; color:var(--gold2); margin-top:-6px}
  .coming-kicker{position:relative; margin:0; font-size:10.5px; font-weight:800; letter-spacing:.18em; color:var(--gold2); white-space:nowrap}
  .coming-orn{position:relative; display:block; width:42px; height:1px; background:var(--gold2)}
  .coming-orn::after{content:""; position:absolute; left:50%; top:50%; width:6px; height:6px; border:1px solid var(--gold2); background:#F5EAD5; transform:translate(-50%,-50%) rotate(45deg)}
  .coming-label{position:relative; margin:0; font-size:12px; font-weight:800; color:var(--ink); line-height:1.45}
  .coming-desc{position:relative; margin:0; max-width:15em; font-size:10px; font-weight:600; line-height:1.6; color:var(--muted)}

  /* ── 5게이트 슬림 가로 탭 바 [01 | 02 | 03 | 04 | 05] ── */
  .gate-tabs{display:flex; gap:8px; margin-top:12px; scroll-margin-top:calc(var(--navh) + 10px)}
  .gate-tab{flex:1 1 0; min-width:0; min-height:56px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; padding:10px 6px 9px; border:1px solid var(--line); border-radius:14px; background:var(--paper); color:var(--ink2); cursor:pointer; font:inherit; text-align:center; transition:border-color .16s ease, transform .18s var(--ease), box-shadow .18s ease, background-color .16s ease}
  .gate-tab:hover{border-color:var(--gold2); transform:translateY(-2px)}
  .gate-tab:active{transform:translateY(0)}
  .gate-tab:focus-visible{outline:2px solid var(--gold2); outline-offset:2px}
  .gate-tab .gt-top{font-size:8.5px; font-weight:800; letter-spacing:.18em; color:var(--gold2); white-space:nowrap}
  .gate-tab .gt-no{font-family:Georgia,"Times New Roman",serif; font-size:22px; line-height:1; font-weight:700; color:var(--ink); letter-spacing:.02em}
  .gate-tab .gt-state{max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:9.5px; font-weight:800; letter-spacing:.04em; color:var(--muted2)}
  .gate-tab[aria-selected="true"]{background:var(--ink); border-color:var(--ink); box-shadow:var(--shadow)}
  .gate-tab[aria-selected="true"] .gt-top{color:#E7C98B}
  .gate-tab[aria-selected="true"] .gt-no{color:#F8EEDB}
  .gate-tab[aria-selected="true"] .gt-state{color:#D9C9A8}

  /* ── 1줄 3단계 신뢰 바 ── */
  .trust-bar{margin-top:34px; border-top:1px solid var(--goldline); border-bottom:1px solid var(--goldline); background:linear-gradient(180deg,#FCF8EF,#F7F0E2)}
  .trust-in{display:flex; align-items:center; justify-content:center; gap:12px; min-height:52px; padding:10px 0; font-size:12.5px; font-weight:700; color:var(--ink2); flex-wrap:wrap}
  .trust-step{display:inline-flex; align-items:center; gap:7px; white-space:nowrap}
  .trust-step b{display:inline-grid; place-items:center; width:20px; height:20px; border-radius:50%; background:var(--ink); color:#F6E9CE; font-size:10.5px; font-weight:800; flex:0 0 auto}
  .trust-arrow{color:var(--gold2); font-weight:800}

  /* ── FAQ 아코디언 (4문 · 기본 접힘) ── */
  .faq-sec{padding:40px 0 6px}
  .faq-wrap{max-width:820px; margin:0 auto}
  .faq{border-top:1px solid var(--line)}
  .faq details{border-bottom:1px solid var(--line); transition:background-color .16s ease}
  .faq summary{cursor:pointer; list-style:none; min-height:54px; padding:18px 4px; font-size:14px; font-weight:700; color:var(--ink); display:flex; align-items:flex-start; gap:10px; line-height:1.55}
  .faq summary::-webkit-details-marker{display:none}
  .faq summary::before{content:"Q"; flex:0 0 auto; display:inline-grid; place-items:center; width:21px; height:21px; border-radius:6px; background:var(--goldsoft); color:var(--gold2); font-size:11px; font-weight:800; margin-top:2px}
  .faq summary::after{content:"+"; margin-inline-start:auto; color:var(--gold2); font-size:17px; font-weight:600; line-height:1.2; transition:transform .18s var(--ease)}
  .faq details[open] summary::after{content:"–"}
  .faq summary:hover{color:var(--gold2)}
  .faq .a{padding:0 4px 19px 35px; font-size:12.5px; line-height:1.82; color:var(--muted)}
  .faq .a b{color:var(--ink); font-weight:700}

  /* ── 맨 아래 1줄 슬림 배너 (제휴사 입점) ── */
  .partner-banner{border-top:1px solid var(--goldline); background:var(--ink); color:#EFE3CD; margin-top:34px}
  .partner-banner .wrap{display:flex; align-items:center; justify-content:space-between; gap:10px 16px; min-height:54px; padding:10px 0; flex-wrap:wrap}
  .pb-text{margin:0; font-size:12.5px; font-weight:700; color:#EFE3CD; letter-spacing:.01em}
  .pb-text b{color:#E7C98B; font-weight:800}
  .pb-text .dot{opacity:.45; margin:0 5px}
  .pb-btn{flex:0 0 auto; display:inline-flex; align-items:center; gap:5px; min-height:38px; padding:0 15px; border-radius:999px; background:#DFF2E8; color:#0E2E24; font-size:12px; font-weight:800; transition:background-color .16s ease, transform .16s var(--ease)}
  .pb-btn:hover{background:#E7C98B; transform:translateY(-1px)}

  /* ── 푸터 ── */
  footer{padding:30px 0 40px; background:var(--bg); color:var(--muted2); font-size:11.5px}
  .foot-top{display:flex; flex-wrap:wrap; gap:10px 18px; align-items:center; justify-content:space-between}
  .foot-links{display:flex; flex-wrap:wrap; gap:8px 16px; font-weight:600}
  .foot-links a{display:inline-flex; align-items:center; min-height:32px}
  .foot-links a:hover{color:var(--ink)}

  /* ── 예약 모달 ── */
  .modal{position:fixed; inset:0; z-index:120; display:none; place-items:center; padding:16px}
  .modal.open{display:grid}
  .modal::before{content:""; position:absolute; inset:0; background:rgba(20,16,10,.55); -webkit-backdrop-filter:blur(5px); backdrop-filter:blur(5px)}
  .panel{position:relative; width:min(440px,100%); max-height:88vh; overflow:auto; background:#FFFDF9; border:1px solid var(--goldline); border-radius:22px; padding:28px 26px 24px; box-shadow:0 40px 100px rgba(20,15,8,.35)}
  .panel-x{position:absolute; top:12px; inset-inline-end:12px; width:44px; height:44px; border-radius:50%; border:1px solid var(--line); background:var(--paper); color:var(--muted); font-size:14px; line-height:1; cursor:pointer; display:grid; place-items:center}
  .panel-x:hover{color:var(--ink); border-color:var(--gold2)}
  .panel-kicker{margin:0 0 6px; font-size:10px; font-weight:800; letter-spacing:.16em; color:var(--gold2)}
  .panel h3{margin:0; padding-inline-end:40px; font-size:20px; line-height:1.35; letter-spacing:-.02em; font-weight:800; color:var(--ink)}
  .panel .modal-desc{margin:8px 0 0; font-size:12.5px; line-height:1.7; color:var(--muted)}
  .panel form{margin-top:6px}
  .panel input{width:100%; min-height:46px; padding:12px 13px; margin:6px 0 0; border:1px solid var(--line); border-radius:11px; font:inherit; font-size:14px; background:#fff; color:var(--ink)}
  .panel input:focus{outline:none; border-color:var(--gold2); box-shadow:0 0 0 3px rgba(var(--gold-rgb),.16)}
  .panel .btn{margin-top:14px}
  .panel-privacy{margin:10px 0 0; font-size:10.5px; line-height:1.6; color:var(--muted2)}
  .panel-err{margin:10px 0 0; color:var(--danger); font-size:12.5px}
  .panel-err[hidden]{display:none}
  .panel-close{width:100%; min-height:44px; margin-top:6px; padding:10px; border:0; background:transparent; cursor:pointer; color:var(--muted); font:inherit; font-size:13px; font-weight:700}
  .panel-done{margin:14px 0 0; display:none; color:var(--ok); font-weight:700; font-size:13.5px; line-height:1.6}

  /* ── 하단 고정 바 (모바일 · 메인 CTA가 화면 밖이면 표시) ── */
  .dock{position:fixed; left:0; right:0; bottom:0; z-index:80; border-top:1px solid var(--goldline); background:rgba(29,26,22,.96); -webkit-backdrop-filter:blur(16px); backdrop-filter:blur(16px); transform:translateY(105%); visibility:hidden; transition:transform .22s ease, visibility 0s linear .22s}
  .dock.on{transform:translateY(0); visibility:visible; transition:transform .22s ease}
  .dock-in{display:flex; align-items:center; gap:12px; width:min(560px,100% - 28px); margin-inline:auto; padding:10px 0 calc(10px + env(safe-area-inset-bottom))}
  .dock-txt{min-width:0; line-height:1.3}
  .dock-txt span{display:block; font-size:10.5px; font-weight:600; color:#B8AA93; white-space:normal; overflow-wrap:anywhere; line-height:1.25}
  .dock-txt b{display:block; font-size:14px; font-weight:800; letter-spacing:-.02em; margin-top:2px; color:#F8EEDB; white-space:nowrap; overflow:hidden; text-overflow:ellipsis}
  .dock .dock-cta{margin-inline-start:auto; flex:0 0 auto; min-height:44px; padding:0 16px; border:0; border-radius:12px; background:var(--coral); color:#fff; font:inherit; font-size:13px; font-weight:800; cursor:pointer}
  @media (min-width:761px){ .dock{display:none} }

  /* ── 단일 상품 랜딩 (/deals/{slug}/) ── */
  .grid.single{display:grid; grid-template-columns:minmax(0,1fr); margin-top:18px}
  .grid.single .card{display:grid; grid-template-columns:minmax(0,344px) minmax(0,1fr)}
  .back-link{display:inline-flex; align-items:center; min-height:44px; margin-top:16px; color:var(--gold2); font-weight:800; text-decoration:none}

  /* ── 반응형 ── */
  @media (max-width:860px){
    :root{ --navh:52px; }
    .wrap{width:min(1120px,100% - 30px)}
    .lang-nav{width:min(1120px,100% - 30px); padding:6px 0}
    .lang-toggle{min-height:40px; padding:0 13px; font-size:12px}
    .lang-menu{min-width:min(330px,calc(100vw - 30px)); max-height:min(62vh,400px)}
    .lang-menu a{min-height:44px; font-size:13px}
    .brand-txt span{display:none}
    .brand-txt strong{font-size:13px}
    .brand img{width:28px; height:28px}
    .nav-partner{min-height:44px; padding:0 12px; font-size:11px}
    .hero{padding:18px 0 6px}
    .hero-kicker{font-size:9px; letter-spacing:.1em; gap:2px 6px}
    .hero-kicker::before{width:14px}
    .hero-lead{font-size:12.5px; line-height:1.68}
    .hero-tags{gap:5px; margin-top:12px}
    .hero-tag{padding:0 9px; min-height:28px; font-size:10px}
    .hero-cf figcaption{flex-wrap:wrap; gap:2px 5px; font-size:9px; margin-top:7px; line-height:1.35}
    .showcase{padding-top:20px}
    .gate-show .card[data-main="1"], .grid.single .card{grid-template-columns:1fr}
    .card .media{border-inline-end:0; border-bottom:1px solid var(--goldline); padding:16px 18px 20px}
    .media-stage{max-width:264px}
    .card .body{padding:22px 20px 24px}
    .card h2{margin-top:13px; font-size:22px}
    .card .price-row{margin-top:18px; padding-top:16px}
    .bundle-box{padding:13px 14px}
    .cta-wrap{padding-top:18px}
    .btn{min-height:50px; padding:14px 16px; font-size:15px}
    .gate-tabs{gap:5px; margin-top:10px}
    .gate-tab{min-height:50px; padding:8px 2px 7px; border-radius:11px; gap:1px}
    .gate-tab .gt-top{font-size:7px; letter-spacing:.1em}
    .gate-tab .gt-no{font-size:18px}
    .gate-tab .gt-state{font-size:7.5px; letter-spacing:0}
    .trust-bar{margin-top:26px}
    .trust-in{gap:5px 8px; font-size:10.5px; padding:10px 0; min-height:0}
    .trust-step{white-space:nowrap; gap:5px}
    .trust-step b{width:17px; height:17px; font-size:9.5px}
    .trust-arrow{display:none}
    .faq-sec{padding:32px 0 4px}
    .faq summary{font-size:13px; padding:16px 2px; min-height:52px}
    .faq .a{padding:0 2px 17px 31px; font-size:12px}
    .partner-banner{margin-top:28px}
    .partner-banner .wrap{padding:12px 0}
    .pb-text{font-size:11.5px}
    .pb-btn{min-height:44px; padding:0 14px; font-size:11.5px}
    footer{padding:26px 0 34px}
    body{padding-bottom:76px}
    .panel{padding:22px 17px}
    .panel input{font-size:16px}
  }
  @media (max-width:400px){
    .nav{gap:6px}
    .brand-txt{display:none}
    .nav-partner{padding:0 10px; font-size:10.5px}
    .theme-switch button{min-width:30px; min-height:44px; padding:0 4px}
  }
  @media (max-width:860px){
    .foot-links a{min-height:44px}
  }
  @media (max-width:359px){
    .hero-grid{grid-template-columns:1fr}
    .hero-cf{max-width:160px; justify-self:start}
  }

  /* ══════════════════════════════════════════════════════════
     3단계 테마 — 라이트(크림·세이지 기본) / 그린(포레스트 에메랄드) / 다크(딥 포레스트)
     루프 green → light → dark → green · 상단 [그린 | 라이트 | 다크] 알약 스위처
     ══════════════════════════════════════════════════════════ */
  .theme-switch{display:inline-flex; align-items:center; gap:2px; flex:0 0 auto; padding:3px; border:1px solid var(--line); border-radius:999px; background:var(--paper); box-shadow:inset 0 1px 2px rgba(0,0,0,.06), 0 1px 0 rgba(255,255,255,.20); transition:border-color .15s ease, background-color .15s ease}
  .theme-switch button{display:inline-flex; align-items:center; justify-content:center; gap:5px; min-height:30px; padding:0 10px 0 8px; border:0; border-radius:999px; background:transparent; color:var(--muted); font:inherit; font-size:10.5px; font-weight:800; letter-spacing:.01em; line-height:1; cursor:pointer; white-space:nowrap; transition:background-color .18s ease, color .18s ease, box-shadow .18s ease}
  .theme-switch button:hover{color:var(--ink); background:var(--bg2)}
  .theme-switch button[aria-pressed="true"]{background:var(--goldsoft); color:var(--gold2); box-shadow:inset 0 0 0 1px var(--goldline)}
  .theme-switch button:focus-visible{outline:2px solid var(--gold2); outline-offset:2px}
  .theme-switch .ts-dot{display:block; width:12px; height:12px; border-radius:50%; flex:0 0 auto; box-shadow:inset 0 0 0 1px rgba(10,20,36,.14), 0 0 0 1px rgba(255,255,255,.28)}
  .theme-switch .ts-g{background:linear-gradient(135deg,#BFE6D3 0 50%,#FFFFFF 50% 100%)}
  .theme-switch .ts-l{background:linear-gradient(135deg,#EFE5D5 0 50%,#C9A24D 50% 100%)}
  .theme-switch .ts-d{background:linear-gradient(135deg,#0E2240 0 50%,#D6B46C 50% 100%)}
  .theme-switch button[aria-pressed="true"] .ts-dot{box-shadow:inset 0 0 0 1px rgba(10,20,36,.16), 0 0 0 2px var(--goldsoft)}
  @media (max-width:640px){
    .theme-switch{padding:0 2px; gap:1px}
    .theme-switch button{min-width:32px; min-height:44px; padding:0 4px}
    .theme-switch button span{display:none}
  }

  /* ── 다크: 딥 포레스트 다크 (#0A192F ~ #0E2240 · 카드 #132B4F) ── */
  html[data-theme="dark"]{
    color-scheme:dark;
    --bg:#0A192F; --bg2:#0E2240; --paper:#132B4F; --card:#132B4F;
    --ink:#F4F7FB; --ink2:#C8D8EC; --muted:#9FB4D0; --muted2:#859BB9;
    --gold:#D6B46C; --gold2:#E6C98A; --gold-rgb:214,180,108; --gold2-rgb:230,201,138; --goldsoft:rgba(var(--gold-rgb),.16); --goldline:rgba(var(--gold-rgb),.36);
    --coral:#BE4A32; --coraldeep:#A83C26; --coralsoft:rgba(242,107,82,.16); --coralink:#FFB3A0;
    --line:rgba(244,247,251,.12); --line2:rgba(244,247,251,.07); --danger:#FF9E9E; --ok:#7FE3C0;
    --glass:rgba(10,25,47,.55); --glass-soft:rgba(244,247,251,.05); --glass-line:rgba(var(--gold-rgb),.26); --glass-hi:rgba(255,255,255,.12);
    --glow-emerald:rgba(86,144,240,.16); --glow-gold:rgba(var(--gold-rgb),.16); --grid-line:rgba(244,247,251,.05);
    --shadow:0 16px 40px rgba(0,0,0,.45); --shadow-lg:0 32px 78px rgba(0,0,0,.55);
  }
  html[data-theme="dark"] body{background:radial-gradient(900px 320px at 50% -140px, rgba(86,144,240,.10) 0%, rgba(10,25,47,0) 70%) no-repeat, var(--bg)}
  html[data-theme="dark"] .topbar{background:rgba(10,25,47,.88)}
  html[data-theme="dark"] .lang-rail{background:linear-gradient(180deg, rgba(14,34,64,.6), rgba(10,25,47,0))}
  html[data-theme="dark"] .lang-toggle{background:var(--paper); color:var(--ink); border-color:var(--line)}
  html[data-theme="dark"] .lang-menu{background:#183060; border-color:var(--goldline)}
  html[data-theme="dark"] .lang-menu a{color:var(--ink2)}
  html[data-theme="dark"] .lang-menu a:hover{background:rgba(var(--gold2-rgb),.14); color:#F4F7FB}
  html[data-theme="dark"] .lang-menu a.active{background:linear-gradient(180deg,var(--gold2),var(--gold)); color:#14110A}
  html[data-theme="dark"] .nav-partner{background:linear-gradient(180deg,var(--gold2),var(--gold)); color:#14110A}
  html[data-theme="dark"] .nav-partner:hover{background:#C9472F; color:#fff}
  html[data-theme="dark"] .hero-tag{background:rgba(244,247,251,.06)}
  html[data-theme="dark"] .cf-frame{background:linear-gradient(155deg, rgba(244,247,251,.16) 0%, rgba(244,247,251,.05) 24%, rgba(var(--gold2-rgb),.34) 62%, rgba(244,247,251,.06) 100%); box-shadow:0 34px 74px rgba(0,0,0,.65), 0 0 0 1px var(--glass-line), 0 0 54px var(--glow-emerald)}
  html[data-theme="dark"] .cf-corner{border-color:var(--gold)}
  html[data-theme="dark"] .card{box-shadow:0 32px 78px rgba(0,0,0,.55)}
  html[data-theme="dark"] .card .media{background:linear-gradient(180deg,#16325C 0%,#0E2240 100%)}
  html[data-theme="dark"] .media-stage{background:#16325C; box-shadow:0 16px 36px rgba(0,0,0,.5)}
  html[data-theme="dark"] .coming{background:radial-gradient(120% 78% at 50% 0%, rgba(var(--gold-rgb),.18) 0%, rgba(var(--gold-rgb),0) 56%), linear-gradient(158deg,#16325C 0%,#132B4F 46%,#0B1E39 100%)}
  html[data-theme="dark"] .coming::before{border-color:rgba(var(--gold-rgb),.42)}
  html[data-theme="dark"] .coming::after{border-color:rgba(var(--gold-rgb),.20)}
  html[data-theme="dark"] .coming-watermark{color:rgba(var(--gold-rgb),.10)}
  html[data-theme="dark"] .coming-orn::after{background:#132B4F}
  html[data-theme="dark"] .gate-badge{border-color:rgba(255,179,160,.42)}
  html[data-theme="dark"] .gate-tab[aria-selected="true"]{background:linear-gradient(180deg,var(--gold2),var(--gold)); border-color:var(--gold)}
  html[data-theme="dark"] .gate-tab[aria-selected="true"] .gt-top, html[data-theme="dark"] .gate-tab[aria-selected="true"] .gt-state{color:#3A2C0C}
  html[data-theme="dark"] .gate-tab[aria-selected="true"] .gt-no{color:#14110A}
  html[data-theme="dark"] .bundle-box{background:linear-gradient(180deg,#16325C,#132B4F)}
  html[data-theme="dark"] .bundle-box.is-mini{background:none; border:0; padding:0}
  html[data-theme="dark"] .btn{background:linear-gradient(180deg,var(--gold2),var(--gold)); color:#14110A; box-shadow:0 14px 28px rgba(0,0,0,.4)}
  html[data-theme="dark"] .btn:hover{background:#C9472F; color:#fff}
  html[data-theme="dark"] .dock .dock-cta, html[data-theme="dark"] .btn:hover, html[data-theme="dark"] .nav-partner:hover, html[data-theme="dark"] .pb-btn:hover{background:#C9472F; color:#fff}
  html[data-theme="dark"] .trust-bar{background:linear-gradient(180deg,#132B4F,#0E2240)}
  html[data-theme="dark"] .trust-step b{background:rgba(var(--gold-rgb),.16); color:var(--gold2); border:1px solid var(--goldline)}
  html[data-theme="dark"] .partner-banner{background:linear-gradient(90deg,#132B4F,#0A192F); color:#EFE3CD}
  html[data-theme="dark"] .pb-btn{background:var(--gold2); color:#14110A}
  html[data-theme="dark"] .modal::before{background:rgba(4,10,22,.72)}
  html[data-theme="dark"] .panel{background:#132B4F; box-shadow:0 40px 100px rgba(0,0,0,.6)}
  html[data-theme="dark"] .panel-x{background:#16325C}
  html[data-theme="dark"] .panel input{background:#0D1F3A; color:var(--ink); border-color:var(--line)}
  html[data-theme="dark"] .panel select{background-color:#0D1F3A; color:var(--ink); border-color:var(--line)}
  html[data-theme="dark"] .dock{background:rgba(10,25,47,.97); border-top-color:var(--goldline)}
  html[data-theme="dark"] .dock-txt span{color:#9FB4D0}
  html[data-theme="dark"] .dock-txt b{color:#F4F7FB}

  /* ── 그린(1단계): 연한 그린 · 소프트 민트 (#E8F5EE ~ #DDF0E6 · 화이트 카드) ── */
  html[data-theme="green"]{
    color-scheme:light;
    --bg:#E8F5EE; --bg2:#DDF0E6; --paper:#FFFFFF; --card:#FFFFFF;
    --ink:#0E2E24; --ink2:#1F4838; --muted:#3E6557; --muted2:#4F7565;
    --gold:#087A48; --gold2:#077646; --gold-rgb:10,135,80; --gold2-rgb:6,160,92; --goldsoft:rgba(var(--gold-rgb),.12); --goldline:rgba(var(--gold-rgb),.34);
    --coral:#C4452C; --coraldeep:#A8381F; --coralsoft:#FBEDE7; --coralink:#B03A22;
    --line:rgba(14,46,36,.12); --line2:rgba(14,46,36,.07); --danger:#B3261E; --ok:#087A48;
    --glass:rgba(255,255,255,.78); --glass-soft:rgba(255,255,255,.56); --glass-line:rgba(var(--gold-rgb),.28); --glass-hi:rgba(255,255,255,.90);
    --glow-emerald:rgba(10,150,90,.16); --glow-gold:rgba(var(--gold-rgb),.10); --grid-line:rgba(14,46,36,.045);
    --shadow:0 16px 40px rgba(10,45,33,.10); --shadow-lg:0 32px 78px rgba(10,45,33,.14);
  }
  /* light 테마 전용 미세 보정은 그린(소프트 민트)에도 동일 적용 */
  html[data-theme="light"] .hero h1 em, html[data-theme="green"] .hero h1 em{color:#0A7A49}
  html[data-theme="light"] .coming-kicker, html[data-theme="green"] .coming-kicker{color:#077646}
  html[data-theme="light"] .gate-badge, html[data-theme="green"] .gate-badge{color:var(--coralink)}
  html[data-theme="light"] .coming-label, html[data-theme="green"] .coming-label{color:var(--ink)}

  /* ── 아랍어 RTL · 다국어 조판 보정 (15개국어) ── */
  html[dir="rtl"] *{letter-spacing:0!important}
  html[dir="rtl"] body{direction:rtl; font-family:"Noto Sans Arabic","Segoe UI",Tahoma,system-ui,-apple-system,sans-serif; line-height:1.75}
  html[dir="rtl"] .lang-nav, html[dir="rtl"] .gate-tabs, html[dir="rtl"] .trust-in, html[dir="rtl"] .foot-top, html[dir="rtl"] .sec-head{flex-direction:row}
  html[dir="rtl"] .hero-kicker{flex-direction:row-reverse}
  html[dir="rtl"] .btn, html[dir="rtl"] .nav-partner, html[dir="rtl"] .lang-menu a, html[dir="rtl"] .gate-tab{text-align:center}
  html[dir="rtl"] .panel input, html[dir="rtl"] .panel select{text-align:right}
  html[dir="rtl"] .td-field select{padding:11px 13px 11px 34px; background-position:18px 20px,13px 20px}
  html[dir="rtl"] .panel input[name="email"]{direction:ltr; text-align:left}
  html[dir="rtl"] .faq .a{padding:0 35px 19px 4px}
  html[dir="rtl"] .coming-watermark, html[dir="rtl"] .cf-pill{direction:ltr}
  html[lang="ja"] body{font-family:"Noto Sans JP","Hiragino Sans","Yu Gothic",Pretendard,system-ui,sans-serif}
  html[lang="zh"] body{font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei",Pretendard,system-ui,sans-serif}
  html[lang="hi"] body{font-family:"Noto Sans Devanagari","Nirmala UI",system-ui,sans-serif; line-height:1.75; word-break:normal; overflow-wrap:anywhere}
  html[lang="th"] body{font-family:"Noto Sans Thai","Leelawadee UI",Tahoma,system-ui,-apple-system,sans-serif; line-height:1.7; word-break:normal; overflow-wrap:anywhere}
  @media (prefers-reduced-motion:reduce){
    *, *::before, *::after{animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important; scroll-behavior:auto!important}
  }
"""

THEME_INIT = ('<script>/* se-theme-init — 에볼브 게이트 기본: 라이트 · 3단계(그린→라이트→다크) se-theme */ '
              '(function(){var t=\'light\';try{t=localStorage.getItem(\'se-theme\')||\'light\';}catch(e){}'
              'if(t!==\'light\'&&t!==\'green\'&&t!==\'dark\'){t=\'light\';}document.documentElement.setAttribute(\'data-theme\',t);})();</script>')

THEME_LABELS = {
    "ko": ("연한 그린", "아이보리", "진한 군청"),
    "en": ("Soft Green", "Warm Ivory", "Deep Navy"),
    "ja": ("ソフトグリーン", "ウォームアイボリー", "ディープネイビー"),
    "zh": ("浅绿", "暖象牙", "深海军蓝"),
    "es": ("Verde suave", "Marfil cálido", "Azul marino profundo"),
    "fr": ("Vert doux", "Ivoire chaud", "Bleu marine profond"),
    "hi": ("सॉफ्ट ग्रीन", "वार्म आइवरी", "डीप नेवी"),
    "de": ("Sanftgrün", "Warmes Elfenbein", "Tiefes Marineblau"),
    "ar": ("أخضر ناعم", "عاجي دافئ", "كحلي داكن"),
    "pt": ("Verde suave", "Marfim quente", "Azul-marinho profundo"),
    "it": ("Verde tenue", "Avorio caldo", "Blu navy profondo"),
    "th": ("เขียวอ่อน", "ไอวอรี่อุ่น", "กรมท่าเข้ม"),
    "id": ("Hijau lembut", "Gading hangat", "Biru dongker gelap"),
    "vi": ("Xanh nhạt", "Ngà ấm", "Xanh hải quân đậm"),
    "nl": ("Zacht groen", "Warm ivoor", "Diep marineblauw"),
}

def theme_btn(code):
    g, l, d = THEME_LABELS.get(code, THEME_LABELS["en"])
    return ('<div class="theme-switch" role="group" aria-label="Theme">'
            f'<button type="button" data-se-theme="green" aria-pressed="false" aria-label="{g}" title="{g}"><i class="ts-dot ts-g" aria-hidden="true"></i><span>{g}</span></button>'
            f'<button type="button" data-se-theme="light" aria-pressed="false" aria-label="{l}" title="{l}"><i class="ts-dot ts-l" aria-hidden="true"></i><span>{l}</span></button>'
            f'<button type="button" data-se-theme="dark" aria-pressed="false" aria-label="{d}" title="{d}"><i class="ts-dot ts-d" aria-hidden="true"></i><span>{d}</span></button>'
            '</div>')

THEME_JS = """  <script>/* se-theme-switch — 3단계 테마 [그린 | 라이트 | 다크] · 루프 green → light → dark → green (기본: 라이트) */
  (function () {
    var root = document.documentElement, KEY = 'se-theme';
    var meta = document.querySelector('meta[name="theme-color"]');
    var DEFAULT = 'light';
    var LOOP = ['green', 'light', 'dark'];
    var BG = { light: '#F4ECE0', green: '#E8F5EE', dark: '#0A192F' };
    function norm(t) { return (t === 'light' || t === 'green' || t === 'dark') ? t : DEFAULT; }
    function paint(t) {
      t = norm(t);
      root.setAttribute('data-theme', t);
      if (meta) meta.setAttribute('content', BG[t]);
      var list = document.querySelectorAll('[data-se-theme]');
      for (var i = 0; i < list.length; i++) {
        list[i].setAttribute('aria-pressed', list[i].getAttribute('data-se-theme') === t ? 'true' : 'false');
      }
      return t;
    }
    var list = document.querySelectorAll('[data-se-theme]');
    for (var i = 0; i < list.length; i++) {
      list[i].addEventListener('click', function () {
        var t = paint(this.getAttribute('data-se-theme'));
        try { localStorage.setItem(KEY, t); } catch (e) {}
        if (window.gtag) { try { gtag('event', 'theme_switch', { theme: t, page: 'deals' }); } catch (e) {} }
      });
    }
    var grp = document.querySelector('.theme-switch');
    if (grp) grp.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var cur = norm(root.getAttribute('data-theme'));
      var idx = LOOP.indexOf(cur) + (e.key === 'ArrowRight' ? 1 : LOOP.length - 1);
      var t = paint(LOOP[idx % LOOP.length]);
      try { localStorage.setItem(KEY, t); } catch (err) {}
      var b = document.querySelector('[data-se-theme="' + t + '"]');
      if (b) b.focus();
      e.preventDefault();
    });
    paint(root.getAttribute('data-theme') || DEFAULT);
  })();
  </script>
  <script>/* se-lang-menu — 15개국어 글롭 드롭다운 (버튼 1개 · 바깥 클릭/Esc 닫힘 · ↑↓ 이동) */
  (function () {
    var t = document.querySelector('.lang-toggle'), m = document.querySelector('.lang-menu');
    if (!t || !m) return;
    function setOpen(open) {
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
      m.hidden = !open;
    }
    t.addEventListener('click', function (e) {
      e.stopPropagation();
      var willOpen = t.getAttribute('aria-expanded') !== 'true';
      setOpen(willOpen);
      if (willOpen) { var cur = m.querySelector('a.active') || m.querySelector('a'); if (cur) cur.focus({ preventScroll: true }); }
    });
    document.addEventListener('click', function (e) {
      if (!m.hidden && !m.contains(e.target) && !t.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !m.hidden) { setOpen(false); t.focus(); }
    });
    m.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var links = Array.prototype.slice.call(m.querySelectorAll('a'));
      var i = links.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      var n = e.key === 'ArrowDown' ? (i + 1) % links.length : (i - 1 + links.length) % links.length;
      links[n].focus();
    });
  })();
  </script>
"""

def _fill(tpl, **kw):
    out = tpl
    for k, v in kw.items():
        out = out.replace("{{" + k + "}}", str(v))
    return out


CROWN_SVG = ('<svg class="coming-crown" viewBox="0 0 64 40" fill="none" stroke="currentColor" stroke-width="2" '
             'stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M6 32L3 10l15 9L32 4l14 15 15-9-3 22z"/>'
             '<path d="M6 32h52"/><circle cx="32" cy="4" r="2.4" fill="currentColor" stroke="none"/>'
             '<circle cx="3" cy="10" r="1.9" fill="currentColor" stroke="none"/>'
             '<circle cx="61" cy="10" r="1.9" fill="currentColor" stroke="none"/></svg>')

MODAL_TPL = """
  <div class="modal" id="resModal" role="dialog" aria-modal="true" aria-labelledby="resModalTitle">
    <div class="panel" role="document">
      <button class="panel-x" type="button" aria-label="{{close}}" data-res-close>✕</button>
      <p class="panel-kicker">{{kicker}}</p>
      <h3 id="resModalTitle">{{modal_title}}</h3>
      <p class="modal-desc">{{modal_desc}}</p>
      <form id="resForm">
        <input type="hidden" name="item" id="resItem">
        <input name="name" required placeholder="{{field_name}}" aria-label="{{field_name}}" autocomplete="name">
        <input name="email" type="email" required placeholder="{{field_email}}" aria-label="{{field_email}}" autocomplete="email">
        <input name="country" required placeholder="{{field_country}}" aria-label="{{field_country}}" autocomplete="country-name">
        <button class="btn" type="submit">{{submit}}</button>
        <p class="panel-privacy">{{privacy_note}}</p>
        <p id="resErr" class="panel-err" role="alert">{{err_msg}}</p>
        <button type="button" class="panel-close" data-res-close>{{close}}</button>
      </form>
      <p id="resDone" class="panel-done">{{done_msg}}</p>
    </div>
  </div>
  <script>
    (function () {
      var modal = document.getElementById('resModal');
      var form = document.getElementById('resForm');
      if (!modal || !form) return;
      var lastFocus = null;
      window.openModal = function (item) {
        lastFocus = document.activeElement;
        document.getElementById('resItem').value = item || '';
        document.getElementById('resDone').style.display = 'none';
        form.style.display = '';
        var err = document.getElementById('resErr'); if (err) err.style.display = 'none';
        var sb = form.querySelector('button[type="submit"]'); if (sb) sb.disabled = false;
        modal.classList.add('open');
        document.documentElement.style.overflow = 'hidden';
        setTimeout(function () { try { form.elements.namedItem('name').focus({ preventScroll: true }); } catch (e) {} }, 60);
      };
      function closeModal() {
        modal.classList.remove('open');
        document.documentElement.style.overflow = '';
        if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
      }
      document.querySelectorAll('[data-reserve]').forEach(function (b) {
        b.addEventListener('click', function () { window.openModal(b.getAttribute('data-reserve')); });
      });
      document.querySelectorAll('[data-res-close]').forEach(function (b) {
        b.addEventListener('click', closeModal);
      });
      modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(form);
        var btn = form.querySelector('button[type="submit"]');
        var err = document.getElementById('resErr');
        err.style.display = 'none';
        btn.disabled = true;
        var payload = {
          _subject: '[Evolve Gate] ' + (window.__SE_RESERVE_SUBJ__ || 'Reservation') + ' — ' + (fd.get('item') || ''),
          _gotcha: '',
          'Item': fd.get('item') || '',
          'Name': fd.get('name') || '',
          'Email': fd.get('email') || '',
          'Shipping country': fd.get('country') || '',
          'Request from': window.__SE_RESERVE_FROM__ || 'Evolve Gate',
          email: fd.get('email') || '',
          name: fd.get('name') || ''
        };
        fetch('https://flowform.to/shortsevolve.ai@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            if (!r.ok || String(j.success) === 'false') throw new Error('fail');
          });
        }).then(function () {
          form.style.display = 'none';
          document.getElementById('resDone').style.display = 'block';
        }).catch(function () {
          btn.disabled = false;
          err.style.display = 'block';
        });
      });
    })();
  </script>
  <script src="/config/se-track.js" defer></script>
  <script src="/config/se-chat.js" defer></script>
"""


def _modal_html(ui, close_label="Close", kicker="FREE RESERVATION · $0"):
    return _fill(
        MODAL_TPL,
        modal_title=esc(ui["modal_title"]), modal_desc=esc(ui["modal_desc"]),
        field_name=esc(ui["field_name"]), field_email=esc(ui["field_email"]),
        field_country=esc(ui["field_country"]), submit=esc(ui["submit"]),
        privacy_note=ui["privacy_note"], err_msg=esc(ui["err_msg"]),
        done_msg=esc(ui["done_msg"]), close=esc(close_label), kicker=esc(kicker),
    )


def _card_html(data, s, code, ui, tabbed=False):
    ext = UI_EXTRA.get(code) or UI_EXTRA["en"]
    loc = (s.get("i18n") or {}).get(code) or s["i18n"]["en"]
    active = bool(s.get("active", False))
    pay_cfg = data.get("payment", {})
    global_mode = pay_cfg.get("global_mode", "reservation_0won")
    paypal_id = pay_cfg.get("paypal_merchant_id", "")
    gate_label = f'GATE {s["slot"]:02d}'
    if active and code == "ko" and s.get("price_krw"):
        price_txt = f'{int(s["price_krw"]):,}원'
    elif active and s.get("price_usd"):
        price_txt = f'${s["price_usd"]:.2f} USD'
    else:
        price_txt = ui.get("standby_price", "Revealed at Launch")
    vid = s.get("video", {})
    if active and vid.get("enabled") and vid.get("url"):
        media_block = f'''<video controls playsinline preload="metadata" poster="{esc(vid.get("poster") or s["image"])}" aria-label="{esc(loc["title"])}">
            <source src="{esc(vid["url"])}" type="video/mp4">
          </video>'''
    elif active and s.get("image"):
        media_block = f'<img src="{esc(s["image"])}" alt="{esc(loc["title"])}" loading="lazy" decoding="async">'
    else:
        # 준비 중 슬롯: 럭셔리 샴페인 골드 COMING SOON 카드 (크라운·워터마크·오너먼트)
        media_block = (f'<div class="coming" role="img" aria-label="COMING SOON · {gate_label}">'
                       f'<span class="coming-watermark" aria-hidden="true">{s["slot"]:02d}</span>{CROWN_SVG}'
                       f'<p class="coming-kicker">COMING SOON · {gate_label}</p>'
                       f'<span class="coming-orn" aria-hidden="true"></span>'
                       f'<p class="coming-label">{esc(ext["coming_label"])}</p>'
                       f'<p class="coming-desc">{esc(ext["coming_desc"])}</p></div>')

    if active and code != "ko" and global_mode == "paypal" and paypal_id and s.get("price_usd"):
        action_btn = f'''<form action="https://www.paypal.com/cgi-bin/webscr" method="post" target="_blank">
            <input type="hidden" name="cmd" value="_xclick">
            <input type="hidden" name="business" value="{esc(paypal_id)}">
            <input type="hidden" name="item_name" value="{esc(loc["title"])}">
            <input type="hidden" name="amount" value="{s["price_usd"]:.2f}">
            <input type="hidden" name="currency_code" value="USD">
            <button class="btn" type="submit">Pay with PayPal (${s["price_usd"]:.2f} USD)</button>
          </form>'''
    else:
        action_btn = f'<button class="btn" type="button" data-reserve="{esc(loc["title"])}">{esc(ui["cta"])}</button>'

    chip = f'{gate_label} · {ext["chip_ship"]} · {price_txt if active else ext["chip_launch"]}'
    badge = ext["badge_buy"] if active else ext["badge_notify"]
    price_sub = ext["chip_ship"] if active else ext["price_sub"]
    bundle_cls = "bundle-box" if active else "bundle-box is-mini"

    if tabbed:
        card_attrs = (f'id="gate-card-{s["slot"]:02d}" role="tabpanel" '
                      f'aria-labelledby="gate-tab-{s["slot"]:02d}" data-gate="{s["slot"]:02d}"')
    else:
        card_attrs = f'data-gate="{s["slot"]:02d}"'
    return f'''<article class="card" {card_attrs}>
        <div class="media"><div class="media-stage">{media_block}</div></div>
        <div class="body">
          <div class="body-top"><span class="slot-tag">{esc(chip)}</span><span class="gate-badge">{esc(badge)}</span></div>
          <h2>{esc(loc["title"])}</h2>
          <p class="desc">{esc(loc["line"])}</p>
          <div class="price-row"><div class="price-box"><p class="price">{esc(price_txt)}</p><span class="price-sub">{esc(price_sub)}</span></div></div>
          <div class="{bundle_cls}">
            <span class="bundle-k">{esc(ext["bundle_k"])}</span>
            <p class="bundle-full">{esc(ext["bundle_full"])}</p>
            <p class="bundle-mini-text">{esc(ext["bundle_mini"])}</p>
          </div>
          <div class="cta-wrap">{action_btn}<p class="cta-note">{esc(ext["cta_note"])}</p></div>
        </div>
      </article>'''


def _gate_tabs_html(data, code, ui):
    """5게이트 슬림 가로 탭 바 [01 | 02 | 03 | 04 | 05] — 메인 쇼케이스 바로 아래 1줄."""
    tabs = []
    for i, s in enumerate(data.get("slots", [])):
        loc = (s.get("i18n") or {}).get(code) or s["i18n"]["en"]
        state = loc.get("title", "") if s.get("active") else ui.get("tab_coming", "COMING SOON")
        sel = "true" if i == 0 else "false"
        tabidx = "0" if i == 0 else "-1"
        tabs.append(
            f'<button class="gate-tab" type="button" role="tab" id="gate-tab-{s["slot"]:02d}" '
            f'data-gate-tab="{i}" aria-selected="{sel}" tabindex="{tabidx}" '
            f'aria-controls="gate-card-{s["slot"]:02d}" aria-label="GATE {s["slot"]:02d} — {esc(loc.get("title", ""))}">'
            f'<span class="gt-top">GATE</span><span class="gt-no">{s["slot"]:02d}</span>'
            f'<span class="gt-state">{esc(state)}</span></button>')
    return "".join(tabs)


def _faq_html(u):
    return "".join(
        f'<details><summary>{esc(q)}</summary><div class="a">{esc(a)}</div></details>'
        for q, a in u["faq"])


def _faq_json_ld(u):
    obj = {
        "@context": "https://schema.org", "@type": "FAQPage",
        "mainEntity": [{"@type": "Question", "name": q,
                        "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in u["faq"]]
    }
    return '<script type="application/ld+json">\n' + json.dumps(obj, ensure_ascii=False, indent=2) + '\n</script>'


def _breadcrumb_json_ld(last_name, last_url):
    obj = {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "SHORTS EVOLVE", "item": "https://shortsevolve.com/"},
            {"@type": "ListItem", "position": 2, "name": last_name, "item": last_url},
        ]
    }
    return '<script type="application/ld+json">\n' + json.dumps(obj, ensure_ascii=False, indent=2) + '\n</script>'


CLOSE_LABELS = {"ja": "閉じる", "zh": "关闭", "es": "Cerrar", "fr": "Fermer", "hi": "बंद करें",
                "de": "Schließen", "ar": "إغلاق", "pt": "Fechar", "it": "Chiudi",
                "th": "ปิด", "id": "Tutup", "vi": "Đóng", "nl": "Sluiten"}


def render_lang_page(data, code, ui):
    mode = data.get("mode", "standby")
    robots = '<meta name="robots" content="noindex, nofollow">' if mode == "standby" else '<meta name="robots" content="index, follow">'
    hreflang = build_hreflang()
    switcher = build_lang_dropdown(code)
    jsonld = build_json_ld(data, code)
    ext = UI_EXTRA.get(code) or UI_EXTRA["en"]
    u = dict(ui)
    u.update(ext)
    cards_html = [_card_html(data, s, code, ui, tabbed=True) for s in data.get("slots", [])]
    tabs_html = _gate_tabs_html(data, code, ui)
    close_label = CLOSE_LABELS.get(code, "Close")
    direction = "rtl" if code in RTL_LANGS else "ltr"
    page_url = _lang_url(code)
    faq_ld = _faq_json_ld(u) + "\n" + _breadcrumb_json_ld("EVOLVE GATE", page_url)

    return f'''<!doctype html>
<html lang="{code}" dir="{direction}" data-theme="light">
<head>
<script src="/config/se-lang-auto.js"></script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#F7ECD2">
{robots}
<title>{esc(ui["title"])}</title>
<meta name="description" content="{esc(ui["sub"])}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="EVOLVE GATE · 에볼브 게이트">
<meta property="og:title" content="{esc(ui["headline"])}">
<meta property="og:description" content="{esc(ui["sub"])}">
<meta property="og:url" content="https://shortsevolve.com{ui["path"]}">
<meta property="og:image" content="https://shortsevolve.com/media/og-1200x630-en.jpg">
<meta property="og:locale" content="{OG_LOCALE.get(code, 'en_US')}">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="text/markdown" href="https://shortsevolve.com/llms.txt">
<link rel="canonical" href="https://shortsevolve.com{ui["path"]}">
{hreflang}
<link rel="icon" href="https://shortsevolve.com/deals/assets/logo.jpg">
<style>{CARD_CSS}</style>
{jsonld}
{faq_ld}
</head>
<body id="top">
<header class="topbar">
  <div class="wrap nav">
    <a class="brand" href="https://shortsevolve.com{ui["path"]}" aria-label="EVOLVE GATE">
      <img src="https://shortsevolve.com/deals/assets/logo.jpg" alt="EVOLVE GATE" width="32" height="32">
      <span class="brand-txt"><strong>EVOLVE GATE</strong><span>GLOBAL BOUTIQUE</span></span>
    </a>
    <span class="nav-spacer"></span>
    <a class="nav-partner" href="/deals/partner/">{esc(ext["partner_short"])}</a>
  </div>
</header>
<div class="lang-rail">
  <nav class="lang-nav" aria-label="Language">
      {switcher}
  </nav>
</div>
<main>
  <section class="hero" aria-labelledby="heroTitle">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="hero-kicker">{esc(ui["kicker"])}</p>
        <h1 id="heroTitle">{esc(ui["headline"])}</h1>
        <p class="hero-lead">{esc(ui["sub"])}</p>
        <div class="hero-tags">
          <span class="hero-tag">{esc(ext["tag_partner"])}</span>
          <span class="hero-tag">{esc(ext["tag_ship"])}</span>
          <span class="hero-tag">{esc(ext["tag_zero"])}</span>
        </div>
      </div>
      <figure class="hero-cf">
        <span class="cf-halo" aria-hidden="true"></span>
        <div class="cf-frame">
          <video id="brandCf" controls playsinline preload="metadata" poster="/deals/assets/starter-showcase-poster.jpg" width="720" height="1280" aria-label="{esc(ext['cf_cap'])} — Shorts Evolve · {esc(ext['cf_sec'])}">
            <source src="/deals/assets/starter-showcase-15s.mp4" type="video/mp4">
          </video>
          <span class="cf-glass" aria-hidden="true"></span>
          <span class="cf-sheen" aria-hidden="true"></span>
          <span class="cf-corner cf-corner-tl" aria-hidden="true"></span>
          <span class="cf-corner cf-corner-br" aria-hidden="true"></span>
          <span class="cf-pill"><i aria-hidden="true"></i>{esc(ext["cf_pill"])}</span>
        </div>
        <figcaption><i aria-hidden="true">▶</i> {esc(ext["cf_cap"])}</figcaption>
      </figure>
    </div>
  </section>

  <section class="showcase" id="showcase" aria-labelledby="showTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">01</span>{esc(ext["show_kicker"])}</p>
        <h2 id="showTitle">{esc(ext["show_title"])}</h2>
        <span class="sec-note">{esc(ext["show_note"])}</span>
      </div>
      <div class="gate-show" id="gateGrid" aria-label="{esc(ext["show_title"])}">
      {"".join(cards_html)}
      </div>
      <div class="gate-tabs" id="gateTabs" role="tablist" aria-label="GATE 01–05">
      {tabs_html}
      </div>
    </div>
  </section>

  <section class="trust-bar" aria-label="{esc(ext["show_title"])}">
    <div class="wrap trust-in">
      <span class="trust-step"><b aria-hidden="true">1</b>{esc(ext["trust_1"])}</span>
      <span class="trust-arrow" aria-hidden="true">→</span>
      <span class="trust-step"><b aria-hidden="true">2</b>{esc(ext["trust_2"])}</span>
      <span class="trust-arrow" aria-hidden="true">→</span>
      <span class="trust-step"><b aria-hidden="true">3</b>{esc(ext["trust_3"])}</span>
    </div>
  </section>

  <section class="faq-sec" id="faq" aria-labelledby="faqTitle">
    <div class="wrap">
      <div class="faq-wrap">
        <div class="sec-head">
          <p class="kicker"><span class="sec-idx">02</span>FAQ</p>
          <h2 id="faqTitle">{esc(ext["faq_title"])}</h2>
        </div>
        <div class="faq">
          {_faq_html(u)}
        </div>
      </div>
    </div>
  </section>

  <section class="partner-banner" aria-label="{esc(ext["pb_title"])}">
    <div class="wrap">
      <p class="pb-text"><b>{esc(ext["pb_title"])}</b><span class="dot">·</span>{esc(ext["pb_terms"])}</p>
      <a class="pb-btn" href="/deals/partner/">{esc(ui["partner_cta"])}</a>
    </div>
  </section>
</main>

<footer>
  <div class="wrap">
    <div class="foot-top">
      <span dir="ltr">© 2026 SHORTS EVOLVE · EVOLVE GATE · shortsevolve.ai@gmail.com</span>
      <div class="foot-links">
        <a href="https://shortsevolve.com/">{esc(ext["foot_home"])}</a>
        <a href="/deals/privacy/">{esc(ext["foot_privacy"])}</a>
        <a href="/deals/terms/">{esc(ext["foot_terms"])}</a>
        <a href="/deals/partner/">{esc(ext["foot_partner"])}</a>
      </div>
    </div>
  </div>
</footer>

<div class="dock" id="dock" aria-hidden="true">
  <div class="dock-in">
    <div class="dock-txt"><span id="dockName">GATE 01</span><b id="dockPrice">{esc(ui.get("standby_price", ""))}</b></div>
    <button class="dock-cta" type="button" id="dockCta">{esc(ext["dock_cta"])}</button>
  </div>
</div>

<script>window.__SE_RESERVE_SUBJ__ = 'Free launch reservation'; window.__SE_RESERVE_FROM__ = 'Evolve Gate /deals/{code}/';</script>
<script>
  (function () {{
    var grid = document.getElementById('gateGrid'); if (!grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.gate-tab'));
    if (!cards.length) return;
    var dock = document.getElementById('dock');
    var dockName = document.getElementById('dockName');
    var dockPrice = document.getElementById('dockPrice');
    var dockCta = document.getElementById('dockCta');
    function setMain(idx) {{
      cards.forEach(function (c, i) {{ if (i === idx) c.setAttribute('data-main', '1'); else c.removeAttribute('data-main'); }});
      tabs.forEach(function (t, i) {{
        var on = i === idx;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.setAttribute('tabindex', on ? '0' : '-1');
      }});
      var act = cards[idx];
      if (act && dock) {{
        var h2 = act.querySelector('h2'), pr = act.querySelector('.price'), btn = act.querySelector('.btn');
        if (dockName && h2) dockName.textContent = h2.textContent;
        if (dockPrice && pr) dockPrice.textContent = pr.textContent;
        if (dockCta && btn) dockCta.textContent = btn.textContent;
      }}
    }}
    function scrollToShow() {{
      var r = grid.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.62) {{
        try {{ grid.scrollIntoView({{ behavior: 'smooth', block: 'start' }}); }} catch (e) {{ grid.scrollIntoView(); }}
      }}
    }}
    setMain(0);
    tabs.forEach(function (t, i) {{
      t.addEventListener('click', function () {{ setMain(i); scrollToShow(); }});
      t.addEventListener('keydown', function (e) {{
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (!next) return;
        e.preventDefault();
        setMain(tabs.indexOf(next));
        if (next.focus) next.focus();
      }});
    }});
    if (dock && dockCta && 'IntersectionObserver' in window) {{
      var io = new IntersectionObserver(function (entries) {{
        var visible = entries[0] && entries[0].isIntersecting;
        dock.classList.toggle('on', !visible);
        dock.setAttribute('aria-hidden', visible ? 'true' : 'false');
      }}, {{ rootMargin: '-56px 0px 0px 0px', threshold: 0.08 }});
      io.observe(grid);
      dockCta.addEventListener('click', function () {{
        var btn = grid.querySelector('.card[data-main="1"] .btn');
        if (btn) btn.click();
      }});
    }}
  }})();
</script>
{_modal_html(u, close_label)}
</body>
</html>
'''


UI_EXTRA["ko"] = {
    "partner_short": "제휴사 입점 ↗",
    "tag_partner": "공식 제휴사 상품", "tag_ship": "무료배송", "tag_zero": "결제 0원 오픈 알림",
    "cf_cap": "3D 로고 + 명함", "cf_sec": "3D 모션 로고 쇼케이스", "cf_pill": "3D 모션 로고 쇼케이스",
    "show_kicker": "TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE", "show_title": "오늘의 5인 선수", "show_note": "공식 제휴사 상품 · 전부 무료배송",
    "chip_ship": "무료배송", "chip_launch": "입점 확정 후 공개",
    "price_sub": "결제 0원 오픈 알림", "badge_notify": "오픈 알림", "badge_buy": "바로 구매",
    "bundle_k": "3 · 4 · 5개 묶음 혜택", "bundle_full": "한 제휴사의 3종·4종·5종 묶음 구성 시 추가 할인 또는 증정·무료배송 혜택이 함께 열립니다.", "bundle_mini": "3·4·5개 묶음 혜택 · 입점 시 공개",
    "cta_note": "오픈 알림은 무료이며 결제 정보를 받지 않습니다 · 입점 확정 시 문자·이메일로 가장 먼저 안내드립니다",
    "coming_desc": "공식 제휴사 입점 확정 후 가장 먼저 공개됩니다", "coming_label": "17초 CF 영상 준비 중",
    "trust_1": "30초 무료 오픈 알림", "trust_2": "입점 확정 시 안내", "trust_3": "결제 링크 발송 · 무료배송",
    "faq_title": "자주 묻는 질문",
    "faq": [
        ("오픈 알림은 정말 무료인가요?", "네, 오픈 알림 신청은 무료입니다. 성함·연락처·이메일만 받으며 카드 정보는 받지 않습니다. 예약만으로는 결제되지 않고, 공식 제휴사 상품 입점이 확정된 뒤 보내드리는 결제 링크에서 직접 결제하실 때만 결제됩니다."),
        ("배송과 무료배송은 어떻게 되나요?", "입점이 확정된 모든 상품은 무료배송입니다. 결제 후 2~3영업일 안에 국내 택배로 출고하며(주말·공휴일 제외), 송장 번호는 문자로 알려드립니다. 해외 배송은 상품 공개 시 별도로 안내드립니다."),
        ("7일 교환·환불은 어떻게 요청하나요?", "수령 후 7일 안에 교환·환불을 요청하실 수 있습니다. 하자·오배송·파손은 저희가 전액 부담하고 직접 처리하며, 단순 변심은 왕복 배송비를 고객이 부담합니다. 문의 shortsevolve.ai@gmail.com."),
        ("예약·주문 취소는 어떻게 하나요?", "오픈 알림 예약은 무료이므로 취소하셔도 비용이 발생하지 않습니다. 이메일로 알려 주시면 바로 정리해 드립니다. 주문 후 취소는 출고 전까지 가능하며, 수령 후에는 7일 교환·환불 규정에 따라 처리합니다. 결제는 국내 계좌이체와 해외 PayPal 결제 모두 동일한 환불 원칙을 적용합니다."),
    ],
    "pb_title": "공식 제휴사 입점", "pb_terms": "위탁수수료 0% · 월 2회 정산", "pb_btn": "제휴사 입점 신청 →",
    "dock_cta": "오픈 알림", "dock_coming": "준비 중",
    "foot_home": "홈", "foot_privacy": "개인정보처리방침", "foot_terms": "이용약관", "foot_partner": "제휴사 입점 등록",
    "close": "닫기",
}

KO_FAQ_HTML_BOLD = [
    ("오픈 알림은 정말 무료인가요?",
     "네, <b>오픈 알림 신청은 무료</b>입니다. 성함·연락처·이메일만 받으며 카드 정보는 받지 않습니다. 예약만으로는 결제되지 않고, 공식 제휴사 상품 입점이 확정된 뒤 보내드리는 <b>결제 링크에서 직접 결제하실 때만</b> 결제됩니다."),
    ("배송과 무료배송은 어떻게 되나요?",
     "입점이 확정된 모든 상품은 <b>무료배송</b>입니다. 결제 후 2~3영업일 안에 국내 택배로 출고하며(주말·공휴일 제외), 송장 번호는 문자로 알려드립니다. 해외 배송은 상품 공개 시 별도로 안내드립니다."),
    ("7일 교환·환불은 어떻게 요청하나요?",
     "수령 후 <b>7일 안에 교환·환불</b>을 요청하실 수 있습니다. 하자·오배송·파손은 저희가 전액 부담하고 직접 처리하며, 단순 변심은 왕복 배송비를 고객이 부담합니다. 문의 shortsevolve.ai@gmail.com."),
    ("예약·주문 취소는 어떻게 하나요?",
     "오픈 알림 예약은 무료이므로 취소하셔도 <b>비용이 발생하지 않습니다</b>. 이메일로 알려 주시면 바로 정리해 드립니다. 주문 후 취소는 출고 전까지 가능하며, 수령 후에는 7일 교환·환불 규정에 따라 처리합니다. 결제는 국내 계좌이체와 해외 PayPal 결제 모두 동일한 환불 원칙을 적용합니다."),
]


def _ko_faq_jsonld():
    obj = {
        "@context": "https://schema.org", "@type": "FAQPage",
        "mainEntity": [{"@type": "Question", "name": q,
                        "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in UI_EXTRA["ko"]["faq"]]
    }
    return '<script type="application/ld+json">\n' + json.dumps(obj, ensure_ascii=False, indent=2) + '\n</script>'


def _ko_faq_html():
    return "\n".join(
        f'            <details>\n              <summary>{esc(q)}</summary>\n              <div class="a">{a}</div>\n            </details>'
        for q, a in KO_FAQ_HTML_BOLD)


def _ko_f_entries(data):
    entries = []
    for i, s in enumerate(data.get("slots", []), start=1):
        loc = (s.get("i18n") or {}).get("ko") or s["i18n"]["en"]
        active = bool(s.get("active")) and data.get("mode") == "live"
        no = f'{s["slot"]:02d}'
        title = loc.get("title", "")
        tail = title.split(" · ", 1)[1] if " · " in title else title
        vid = s.get("video") or {}
        price = f'{int(s["price_krw"]):,}원' if (active and s.get("price_krw")) else KO_UI["standby_price"]
        f = {
            "no": no, "gate": f"GATE {no}",
            "chip": f"GATE {no} · 무료배송 · " + (price if active else "입점 확정 후 공개"),
            "name": title,
            "short": title if active else f"{no}번 슬롯 · 준비 중",
            "line": loc.get("line", ""),
            "price": price,
            "sub": "결제 0원 오픈 알림" if not active else "무료배송 · 7일 교환·환불",
            "mode": "buy" if active else "notify",
            "buyUrl": s.get("buy_url", "") or "",
            "video": vid.get("url", "") if (active and vid.get("enabled")) else "",
            "poster": (vid.get("poster") or s.get("image") or "") if active else "",
            "photo": (s.get("image") or "") if active else "",
            "notify": f"{no}번 슬롯 오픈 알림 · {tail}",
            "key": f"f{i}",
        }
        entries.append((s["slot"], f))
    return entries


def _ko_f_object(data):
    rows = []
    for slot, f in _ko_f_entries(data):
        pairs = ", ".join(
            f"{k}: {json.dumps(v, ensure_ascii=False).replace('</', '<\\/')}" for k, v in f.items())
        rows.append(f"    {slot}: {{ {pairs} }}")
    return ",\n".join(rows)


def render_ko_main(data):
    """Korean main /deals/index.html — generated by the engine (v3.0 · same source as the 13 language pages)."""
    ui = dict(KO_UI)
    ui.update(UI_EXTRA["ko"])
    mode = data.get("mode", "standby")
    robots_val = "noindex, nofollow" if mode == "standby" else "index, follow"
    lang_opts = ['<option value="/deals/" selected>한국어</option>'] + [
        f'<option value="{info["path"]}">{esc(info["name"])}</option>' for info in LANGS.values()]
    apply_opts = [f'<option>{esc(f["notify"])}</option>' for _, f in _ko_f_entries(data)]
    stamp = datetime.now(KST).strftime("%Y-%m-%d %H:%M KST")
    return (KO_MAIN_TEMPLATE
            .replace("@@BUILD_STAMP@@", stamp)
            .replace("@@ROBOTS@@", robots_val)
            .replace("@@LANG_OPTIONS@@", "\n        ".join(lang_opts))
            .replace("@@FAQ_JSONLD@@", _ko_faq_jsonld())
            .replace("@@FAQ_HTML@@", _ko_faq_html())
            .replace("@@F_OBJECT@@", _ko_f_object(data))
            .replace("@@APPLY_OPTIONS@@", "\n            ".join(apply_opts)))


def render_ko_slot_page(data, s):
    """Korean single-product landing page for an ACTIVE slot (only in live mode)."""
    mode = data.get("mode", "standby")
    robots = '<meta name="robots" content="noindex, nofollow">' if mode == "standby" else '<meta name="robots" content="index, follow">'
    loc = (s.get("i18n") or {}).get("ko") or s["i18n"]["en"]
    ui = dict(KO_UI)
    ui.update(UI_EXTRA["ko"])
    card = _card_html(data, s, "ko", ui)
    jsonld = build_json_ld(data, "ko", slots=[s], currency="KRW",
                           page_url=f"https://shortsevolve.com/deals/{s['slug']}/")
    alts = "\n".join(
        [f'<link rel="alternate" hreflang="ko" href="https://shortsevolve.com/deals/{s["slug"]}/">'] +
        [f'<link rel="alternate" hreflang="{c}" href="https://shortsevolve.com{info["path"]}">' for c, info in LANGS.items()] +
        ['<link rel="alternate" hreflang="x-default" href="https://shortsevolve.com/deals/en/">'])
    return f'''<!doctype html>
<html lang="ko" data-theme="light">
<head>
<script src="/config/se-lang-auto.js"></script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="generator" content="{GENERATOR_MARK}">
<meta name="theme-color" content="#F7ECD2">
{robots}
<title>{esc(loc["title"])} · 에볼브 게이트 (Evolve Gate)</title>
<meta name="description" content="{esc(loc["line"])}">
<meta property="og:type" content="product">
<meta property="og:site_name" content="EVOLVE GATE · 에볼브 게이트">
<meta property="og:title" content="{esc(loc["title"])}">
<meta property="og:description" content="{esc(loc["line"])}">
<meta property="og:url" content="https://shortsevolve.com/deals/{esc(s["slug"])}/">
<meta property="og:image" content="{esc(s["image"])}">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://shortsevolve.com/deals/{esc(s["slug"])}/">
{alts}
<link rel="icon" href="https://shortsevolve.com/deals/assets/logo.jpg">
<style>{CARD_CSS}</style>
{jsonld}
</head>
<body id="top">
<header class="topbar">
  <div class="wrap nav">
    <a class="brand" href="https://shortsevolve.com/deals/" aria-label="에볼브 게이트">
      <img src="https://shortsevolve.com/deals/assets/logo.jpg" alt="에볼브 게이트" width="32" height="32">
      <span class="brand-txt"><strong>EVOLVE GATE</strong><span>GLOBAL BOUTIQUE</span></span>
    </a>
    <span class="nav-spacer"></span>
    <a class="nav-partner" href="/deals/partner/">{esc(UI_EXTRA["ko"]["partner_short"])}</a>
  </div>
</header>
<div class="lang-rail">
  <nav class="lang-nav" aria-label="Language">{build_lang_dropdown("ko")}</nav>
</div>
<main>
  <section class="hero" aria-labelledby="heroTitle">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="hero-kicker">{esc(KO_UI["kicker"])} · SLOT {s["slot"]:02d}</p>
        <h1 id="heroTitle">{esc(loc["title"])}</h1>
        <p class="hero-lead">{esc(loc["line"])}</p>
        <div class="hero-tags">
          <span class="hero-tag">{esc(UI_EXTRA["ko"]["tag_partner"])}</span>
          <span class="hero-tag">{esc(UI_EXTRA["ko"]["tag_ship"])}</span>
          <span class="hero-tag">{esc(UI_EXTRA["ko"]["tag_zero"])}</span>
        </div>
      </div>
      <figure class="hero-cf">
        <span class="cf-halo" aria-hidden="true"></span>
        <div class="cf-frame">
          <video controls playsinline preload="metadata" poster="/deals/assets/starter-showcase-poster.jpg" width="720" height="1280" aria-label="쇼츠 에볼브 스타터 쇼케이스 — 살아 움직이는 3D 로고 + 명함">
            <source src="/deals/assets/starter-showcase-15s.mp4" type="video/mp4">
          </video>
          <span class="cf-glass" aria-hidden="true"></span>
          <span class="cf-sheen" aria-hidden="true"></span>
          <span class="cf-corner cf-corner-tl" aria-hidden="true"></span>
          <span class="cf-corner cf-corner-br" aria-hidden="true"></span>
          <span class="cf-pill"><i aria-hidden="true"></i>3D 모션 로고 쇼케이스</span>
        </div>
        <figcaption><i aria-hidden="true">▶</i> 3D 로고 + 명함</figcaption>
      </figure>
    </div>
  </section>
  <section class="grid single" aria-label="{esc(loc["title"])}">
    {card}
  </section>
  <div class="wrap"><a class="back-link" href="/deals/">← 오늘의 5인 선수 전체 보기</a></div>
  <section class="partner-banner" aria-label="공식 제휴사 입점 안내">
    <div class="wrap">
      <p class="pb-text"><b>공식 제휴사 입점</b><span class="dot">·</span>위탁수수료 0%<span class="dot">·</span>월 2회 정산</p>
      <a class="pb-btn" href="/deals/partner/">제휴사 입점 신청 <span aria-hidden="true">→</span></a>
    </div>
  </section>
</main>
<footer>
  <div class="wrap">
    <div class="foot-top">
      <span>© 2026 SHORTS EVOLVE · 에볼브 게이트 (Evolve Gate) · shortsevolve.ai@gmail.com</span>
      <div class="foot-links">
        <a href="https://shortsevolve.com/">홈</a>
        <a href="/deals/privacy/">개인정보처리방침</a>
        <a href="/deals/terms/">이용약관</a>
        <a href="/deals/partner/">제휴사 입점 등록</a>
      </div>
    </div>
  </div>
</footer>
<script>window.__SE_RESERVE_SUBJ__ = '오픈 알림 예약'; window.__SE_RESERVE_FROM__ = 'Evolve Gate /deals/{esc(s["slug"])}/';</script>
{_modal_html(ui, "닫기")}
</body>
</html>
'''



KO_MAIN_TEMPLATE = r'''<!doctype html>
<html lang="ko" data-theme="light">
<head>
<script>/* se-theme-init — 에볼브 게이트 기본: 라이트 · 3단계(그린→라이트→다크) se-theme */ (function(){var t='light';try{t=localStorage.getItem('se-theme')||'light';}catch(e){}if(t!=='light'&&t!=='green'&&t!=='dark'){t='light';}document.documentElement.setAttribute('data-theme',t);})();</script>
<script src="/config/se-lang-auto.js"></script>
<script>/* 한 번 B2B 입점 링크(#oneclick)로 들어온 담당자를 전용 페이지로 안내 */
(function(){var h=(location.hash||"").toLowerCase();if(h==="#oneclick"||h==="#listform"||h==="#b2b"||h==="#partner"||h==="#partner-fee"){try{location.replace("partner/"+h);}catch(e){}}})();
</script>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-SFYTT2GVT5"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-SFYTT2GVT5');
</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="@@ROBOTS@@">
<meta name="build-stamp" content="@@BUILD_STAMP@@">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#F7ECD2">
<title>에볼브 게이트 · 평범한 제품도 명품·왕자로 진화하는 럭셔리 글로벌 쇼룸 | 쇼츠 에볼브</title>
<meta name="description" content="에볼브 게이트(Evolve Gate)는 이 문을 통과하면 평범한 제품도 명품·왕자로 진화하는 글로벌 공식 제휴사 쇼룸입니다. 3D 모션 로고 쇼케이스와 오늘의 5인 선수 1+4 쇼케이스. 지금은 결제 0원 오픈 알림만 받고 있습니다.">
<link rel="canonical" href="https://shortsevolve.com/deals/">
<link rel="alternate" hreflang="ko" href="https://shortsevolve.com/deals/">
<link rel="alternate" hreflang="en" href="https://shortsevolve.com/deals/en/">
<link rel="alternate" hreflang="ja" href="https://shortsevolve.com/deals/ja/">
<link rel="alternate" hreflang="zh" href="https://shortsevolve.com/deals/zh/">
<link rel="alternate" hreflang="es" href="https://shortsevolve.com/deals/es/">
<link rel="alternate" hreflang="fr" href="https://shortsevolve.com/deals/fr/">
<link rel="alternate" hreflang="hi" href="https://shortsevolve.com/deals/hi/">
<link rel="alternate" hreflang="de" href="https://shortsevolve.com/deals/de/">
<link rel="alternate" hreflang="ar" href="https://shortsevolve.com/deals/ar/">
<link rel="alternate" hreflang="pt" href="https://shortsevolve.com/deals/pt/">
<link rel="alternate" hreflang="it" href="https://shortsevolve.com/deals/it/">
<link rel="alternate" hreflang="th" href="https://shortsevolve.com/deals/th/">
<link rel="alternate" hreflang="id" href="https://shortsevolve.com/deals/id/">
<link rel="alternate" hreflang="vi" href="https://shortsevolve.com/deals/vi/">
<link rel="alternate" hreflang="nl" href="https://shortsevolve.com/deals/nl/">
<link rel="alternate" hreflang="x-default" href="https://shortsevolve.com/deals/en/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="에볼브 게이트 · EVOLVE GATE">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="에볼브 게이트 · 평범한 제품도 명품·왕자로 진화하는 럭셔리 글로벌 쇼룸 | 쇼츠 에볼브">
<meta property="og:description" content="이 문을 통과하면 평범한 제품도 명품·왕자로 진화하는 글로벌 성공 관문. 공식 제휴사 상품 5인 선수 · 오픈 알림 무료 예약(결제 0원).">
<meta property="og:url" content="https://shortsevolve.com/deals/">
<meta property="og:image" content="https://shortsevolve.com/media/og-1200x630.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="에볼브 게이트 · 평범한 제품도 명품·왕자로 진화하는 글로벌 쇼룸">
<meta name="twitter:description" content="이 문을 통과하면 평범한 제품도 명품·왕자로 진화하는 글로벌 성공 관문. 공식 제휴사 상품 5인 선수 · 오픈 알림 무료 예약(결제 0원).">
<meta name="twitter:image" content="https://shortsevolve.com/media/og-1200x630.jpg">
<link rel="icon" href="assets/logo.jpg">
<style>
  /* ── 에볼브 게이트 · 럭셔리 부티크 쇼룸 (아이보리 · 화이트 / 샴페인 골드 / 딥 차콜 · 포인트 코랄) ── */
  :root{
    color-scheme: light;
    --ivory:#F4ECE0; --ivory-2:#EFE5D5; --paper:#FBF7F0;
    --ink:#172A24; --ink-2:#2E423A; --muted:#5C5F50; --muted-2:#6C6553;
    --gold:#0A6F45; --gold-2:#087A48; --gold-rgb:10,111,69; --gold2-rgb:8,122,72; --gold-soft:rgba(var(--gold-rgb),.10); --gold-line:rgba(171,134,72,.44);
    --coral:#DD5238; --coral-deep:#BF3F27; --coral-soft:#FBEDE7;
    --line:rgba(110,88,54,.22); --line-2:rgba(110,88,54,.10);
    --shadow:0 16px 40px rgba(80,58,28,.08);
    --shadow-lg:0 32px 78px rgba(80,58,28,.12);
    --danger:#C0392B;
    --navh:64px;
  }
  *{box-sizing:border-box}
  [hidden]{display:none!important}
  html{scroll-behavior:smooth}
  body{
    margin:0; background:var(--ivory); color:var(--ink);
    font-family:Pretendard,"Noto Sans KR","Apple SD Gothic Neo",system-ui,-apple-system,"Segoe UI",sans-serif;
    font-size:15px; line-height:1.65; -webkit-font-smoothing:antialiased;
    word-break:keep-all; overflow-wrap:break-word;
  }
  img{max-width:100%; display:block}
  a{color:inherit; text-decoration:none}
  button{font-family:inherit}
  :focus-visible{outline:2px solid var(--coral); outline-offset:2px}
  .wrap{width:min(1120px,100% - 40px); margin-inline:auto}

  /* ── 상단 바 ── */
  .topbar{position:sticky; top:0; z-index:60; background:rgba(255,255,255,.90); backdrop-filter:blur(16px); -webkit-backdrop-filter:blur(16px); border-bottom:1px solid var(--line)}
  .nav{display:flex; align-items:center; gap:10px; height:var(--navh)}
  .brand{display:flex; align-items:center; gap:10px; min-width:44px; min-height:44px}
  .brand img{width:32px; height:32px; border-radius:50%; object-fit:cover; flex:0 0 auto; box-shadow:0 0 0 1px var(--gold-line)}
  .brand-txt{display:flex; flex-direction:column; line-height:1.15; min-width:0}
  .brand-txt strong{font-size:14px; font-weight:800; letter-spacing:-.01em; white-space:nowrap}
  .brand-txt span{font-size:9px; letter-spacing:.2em; color:var(--gold); font-weight:800; white-space:nowrap}
  .nav-spacer{flex:1 1 auto}
  .lang-wrap{position:relative; display:inline-flex; align-items:center}
  .lang-wrap select{
    appearance:none; -webkit-appearance:none;
    padding:8px 28px 8px 13px; border-radius:999px; border:1px solid var(--line);
    background:var(--paper); color:var(--ink-2); font:inherit; font-size:12px; font-weight:700;
    cursor:pointer; line-height:1.2;
  }
  .lang-wrap::after{content:"▾"; position:absolute; right:11px; top:50%; transform:translateY(-50%); font-size:10px; color:var(--gold); pointer-events:none}
  .nav-partner{display:inline-flex; align-items:center; gap:5px; padding:9px 15px; border-radius:999px; background:var(--ink); color:#F8EEDB; font-size:12px; font-weight:800; white-space:nowrap; transition:background-color .15s ease}
  .nav-partner:hover{background:var(--coral)}
  .theme-toggle{display:inline-grid; place-items:center; width:36px; height:36px; flex:0 0 auto; padding:0; border-radius:50%; border:1px solid var(--line); background:var(--paper); color:var(--ink-2); font-size:15px; line-height:1; cursor:pointer; transition:border-color .15s ease, color .15s ease, background-color .15s ease, transform .15s ease}
  .theme-toggle:hover{border-color:var(--gold-2); color:var(--gold); transform:translateY(-1px)}
  .theme-toggle[aria-pressed="true"]{background:var(--gold-soft); border-color:var(--gold-line); color:var(--gold-2)}
  .theme-toggle:active{transform:none}

  /* ── 히어로 (다이어트 · 좌: 소개 / 우: 3D 모션 로고 쇼케이스 슬롯) ── */
  .hero{padding:30px 0 8px}
  .hero-grid{display:grid; grid-template-columns:minmax(0,1fr) clamp(124px,19vw,212px); gap:clamp(14px,3vw,36px); align-items:center}
  .hero-copy{min-width:0}
  .hero-kicker{margin:0; display:flex; align-items:center; gap:9px; font-size:10.5px; font-weight:800; letter-spacing:.2em; color:var(--gold)}
  .hero-kicker::before{content:""; width:24px; height:1px; background:var(--gold); flex:0 0 auto}
  .hero h1{margin:11px 0 0; font-size:clamp(23px,3.6vw,42px); line-height:1.22; letter-spacing:-.035em; font-weight:800; color:var(--ink)}
  .hero h1 em{font-style:normal; color:var(--coral); white-space:nowrap}
  .hero-lead{margin:13px 0 0; max-width:35em; font-size:13.5px; line-height:1.75; color:var(--muted)}
  .hero-lead b{color:var(--ink); font-weight:700}
  .hero-tags{display:flex; flex-wrap:wrap; gap:7px; margin-top:15px}
  .hero-tag{padding:6px 11px; border-radius:999px; border:1px solid var(--gold-line); background:rgba(255,255,255,.72); font-size:11px; font-weight:700; color:var(--ink-2); white-space:nowrap}
  .hero-cf{margin:0; width:100%; max-width:212px; justify-self:end}
  .hero-cf-frame{position:relative; width:100%; aspect-ratio:9/16; border-radius:22px; overflow:hidden; background:#E9DCC3; border:1px solid var(--gold-line); box-shadow:var(--shadow)}
  .hero-cf-frame video{width:100%; height:100%; object-fit:cover; display:block; background:#E9DCC3}
  .hero-cf figcaption{margin-top:9px; display:flex; align-items:center; justify-content:center; gap:7px; font-size:10.5px; font-weight:700; color:var(--muted); text-align:center}
  .hero-cf figcaption b{color:var(--gold); font-variant-numeric:tabular-nums; font-weight:800}
  .hero-cf figcaption i{font-style:normal; color:var(--coral); font-size:9px}

  /* ── 공통 섹션 헤드 ── */
  .sec-head{display:flex; align-items:baseline; justify-content:space-between; flex-wrap:wrap; gap:4px 12px; margin-bottom:18px}
  .sec-head .kicker{width:100%; margin:0 0 4px; font-size:10px; font-weight:800; letter-spacing:.2em; color:var(--gold)}
  .sec-head h2{margin:0; font-size:clamp(20px,2.6vw,27px); line-height:1.3; letter-spacing:-.03em; font-weight:800; color:var(--ink)}
  .sec-note{font-size:11.5px; font-weight:600; color:var(--muted-2); min-width:0; max-width:100%; overflow-wrap:anywhere; word-break:break-word}

  /* ── 1+4 쇼케이스 ── */
  .showcase{padding-top:24px}
  .show-main{
    display:grid; grid-template-columns:minmax(0,344px) minmax(0,1fr);
    border:1px solid var(--gold-line); border-radius:26px; background:var(--paper);
    overflow:hidden; box-shadow:var(--shadow-lg);
    scroll-margin-top:calc(var(--navh) + 14px);
  }
  .show-media{padding:22px 22px 24px; background:linear-gradient(180deg,#F8F1E3 0%,#F1E7D3 100%); border-right:1px solid var(--gold-line); display:flex; flex-direction:column; gap:14px; min-width:0}
  .media-toggle{display:grid; grid-template-columns:1fr 1fr; gap:5px; padding:4px; border-radius:999px; background:rgba(255,255,255,.72); border:1px solid var(--gold-line)}
  .mt-btn{border:0; background:transparent; padding:8px 8px; border-radius:999px; font:inherit; font-size:12px; font-weight:700; color:var(--muted); cursor:pointer; white-space:nowrap; transition:background-color .15s ease, color .15s ease}
  .mt-btn.on{background:var(--ink); color:#F8EEDB}
  .media-stage{position:relative; width:100%; max-width:300px; margin:0 auto; aspect-ratio:9/16; border-radius:18px; overflow:hidden; background:#EADCC0; border:1px solid var(--gold-line); box-shadow:0 16px 36px rgba(84,62,24,.16)}
  .media-stage video, .media-stage img{width:100%; height:100%; object-fit:cover; display:block}

  /* 준비 중 슬롯 · 럭셔리 샴페인 골드 COMING SOON 카드 */
  .coming{position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:11px; padding:24px 18px; text-align:center; overflow:hidden;
    background:
      radial-gradient(120% 78% at 50% 0%, rgba(255,255,255,.9) 0%, rgba(255,255,255,0) 56%),
      linear-gradient(158deg,#FBF4E4 0%,#F2E2C4 46%,#E4CDA0 100%);
  }
  .coming::before{content:""; position:absolute; inset:10px; border:1px solid rgba(var(--gold-rgb),.38); border-radius:12px; pointer-events:none}
  .coming::after{content:""; position:absolute; inset:14px; border:1px solid rgba(var(--gold-rgb),.18); border-radius:9px; pointer-events:none}
  .coming-watermark{position:absolute; left:50%; top:46%; transform:translate(-50%,-50%); font-size:clamp(96px,17vw,150px); font-weight:900; letter-spacing:-.04em; color:rgba(var(--gold-rgb),.13); line-height:1; pointer-events:none; user-select:none}
  .coming-crown{position:relative; width:46px; height:auto; color:var(--gold); margin-top:-8px}
  .coming-kicker{position:relative; margin:0; font-size:12px; font-weight:800; letter-spacing:.2em; color:var(--gold); white-space:nowrap}
  .coming-orn{position:relative; display:block; width:46px; height:1px; background:var(--gold)}
  .coming-orn::after{content:""; position:absolute; left:50%; top:50%; width:6px; height:6px; border:1px solid var(--gold); background:#F5EAD5; transform:translate(-50%,-50%) rotate(45deg)}
  .coming-label{position:relative; margin:0; font-size:12.5px; font-weight:800; color:var(--ink)}
  .coming-desc{position:relative; margin:0; max-width:15em; font-size:10.5px; font-weight:600; line-height:1.65; color:var(--muted)}

  .show-info{padding:34px 38px 32px; display:flex; flex-direction:column; min-width:0}
  .gate-chip{align-self:flex-start; margin:0; display:inline-flex; align-items:center; padding:7px 13px; border-radius:999px; border:1px solid var(--gold-line); background:var(--gold-soft); color:var(--gold); font-size:11.5px; font-weight:800; letter-spacing:.02em}
  .gate-name{margin:16px 0 0; font-size:clamp(21px,2.7vw,32px); line-height:1.32; letter-spacing:-.03em; font-weight:800; color:var(--ink)}
  .gate-line{margin:10px 0 0; font-size:14px; line-height:1.72; color:var(--muted)}
  .gate-price-row{display:flex; align-items:flex-end; justify-content:space-between; gap:12px; margin-top:22px; padding-top:20px; border-top:1px solid var(--line)}
  .gate-price{min-width:0}
  .gate-price b{display:block; font-size:clamp(19px,2.3vw,26px); font-weight:800; letter-spacing:-.02em; color:var(--ink); line-height:1.3}
  .gate-price span{display:block; margin-top:4px; font-size:12px; font-weight:600; color:var(--muted)}
  .gate-badge{flex:0 0 auto; font-size:10.5px; font-weight:800; letter-spacing:.08em; color:var(--coral); border:1px solid rgba(221,82,56,.3); background:var(--coral-soft); padding:5px 9px; border-radius:8px; white-space:nowrap}
  .bundle-box{margin-top:18px; padding:14px 16px; border-radius:14px; border:1px dashed var(--gold-line); background:linear-gradient(180deg,#FCF8EF,#F8F1E4)}
  .bundle-k{display:inline-block; font-size:10.5px; font-weight:800; letter-spacing:.1em; color:var(--gold)}
  .bundle-box p{margin:5px 0 0; font-size:12.5px; line-height:1.68; color:var(--ink-2)}
  /* COMING SOON 빈 슬롯 상태 — 큰 점선 박스 대신 작은 1줄 배지로 축소 (실제 상품 입점 시 확장) */
  .bundle-mini-text{display:none}
  .bundle-box.is-mini{margin-top:14px; padding:0; border:0; background:none; border-radius:0}
  .bundle-box.is-mini .bundle-k,
  .bundle-box.is-mini .bundle-full{display:none}
  .bundle-box.is-mini .bundle-mini-text{display:inline-flex; align-items:center; gap:6px; margin:0; padding:4px 11px; border-radius:999px; border:1px solid var(--gold-line); background:var(--gold-soft); font-size:10.5px; font-weight:800; letter-spacing:.02em; line-height:1.45; color:var(--gold)}
  /* COMING SOON 상태 쇼케이스 카드 — 슬롯명 + 핵심 1줄 + 대형 오픈 알림 버튼 중심 여백 */
  .show-main.is-coming .show-info{justify-content:center; padding-top:40px; padding-bottom:38px}
  .show-main.is-coming .gate-price-row{display:none}
  .show-main.is-coming .cta-wrap{margin-top:0; padding-top:26px}
  .cta-wrap{margin-top:auto; padding-top:20px}
  .main-cta{
    width:100%; margin-top:0; padding:17px 20px; border:0; border-radius:16px;
    background:var(--ink); color:#F8EEDB; font:inherit; font-size:15.5px; font-weight:800;
    letter-spacing:-.01em; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:8px;
    box-shadow:0 14px 28px rgba(29,26,22,.18); transition:background-color .16s ease, transform .12s ease;
  }
  .main-cta:hover{background:var(--coral)}
  .main-cta:active{transform:translateY(1px)}
  .main-cta[data-mode="buy"]{background:var(--coral)}
  .main-cta[data-mode="buy"]:hover{background:var(--coral-deep)}
  .cta-note{margin:10px 0 0; font-size:11px; line-height:1.6; color:var(--muted-2); text-align:center}

  /* 5게이트 슬림 가로 탭 바 [01 | 02 | 03 | 04 | 05] — 메인 쇼케이스 바로 아래 1줄 · 한 화면에서 즉시 전환 */
  .gate-tabs{display:flex; gap:8px; margin-top:12px; scroll-margin-top:calc(var(--navh) + 10px)}
  .gate-tab{flex:1 1 0; min-width:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; padding:10px 6px 9px; border:1px solid var(--line); border-radius:14px; background:var(--paper); color:var(--ink-2); cursor:pointer; text-align:center; font:inherit; transition:border-color .15s ease, transform .15s ease, background-color .15s ease, box-shadow .15s ease}
  .gate-tab:hover{border-color:var(--gold-2); transform:translateY(-2px)}
  .gate-tab:focus-visible{outline:2px solid var(--coral); outline-offset:2px}
  .gate-tab .gt-top{font-size:8.5px; font-weight:800; letter-spacing:.18em; color:var(--gold); white-space:nowrap}
  .gate-tab .gt-no{font-family:Georgia,"Times New Roman",serif; font-size:22px; line-height:1; font-weight:700; color:var(--ink); letter-spacing:.02em}
  .gate-tab .gt-state{max-width:100%; overflow:hidden; text-overflow:ellipsis; font-size:9.5px; font-weight:800; letter-spacing:.04em; color:var(--muted-2); white-space:nowrap}
  .gate-tab[aria-selected="true"]{background:var(--ink); border-color:var(--ink); box-shadow:var(--shadow)}
  .gate-tab[aria-selected="true"] .gt-top{color:#E7C98B}
  .gate-tab[aria-selected="true"] .gt-no{color:#F8EEDB}
  .gate-tab[aria-selected="true"] .gt-state{color:#D9C9A8}

  /* ── 1줄 3단계 신뢰 바 ── */
  .trust-bar{margin-top:34px; border-top:1px solid var(--gold-line); border-bottom:1px solid var(--gold-line); background:linear-gradient(180deg,#FCF8EF,#F7F0E2)}
  .trust-in{display:flex; align-items:center; justify-content:center; gap:12px; min-height:52px; padding:10px 0; font-size:12.5px; font-weight:700; color:var(--ink-2)}
  .trust-step{display:inline-flex; align-items:center; gap:7px; white-space:nowrap}
  .trust-step b{display:inline-grid; place-items:center; width:20px; height:20px; border-radius:50%; background:var(--ink); color:#F6E9CE; font-size:10.5px; font-weight:800; flex:0 0 auto}
  .trust-arrow{color:var(--gold); font-weight:800}

  /* ── FAQ (4개 · 기본 접힘) ── */
  .faq-sec{padding:40px 0 6px}
  .faq-wrap{max-width:820px; margin:0 auto}
  .faq{border-top:1px solid var(--line)}
  .faq details{border-bottom:1px solid var(--line)}
  .faq summary{cursor:pointer; list-style:none; padding:18px 4px; font-size:14px; font-weight:700; color:var(--ink); display:flex; align-items:flex-start; gap:10px}
  .faq summary::-webkit-details-marker{display:none}
  .faq summary::before{content:"Q"; flex:0 0 auto; display:inline-grid; place-items:center; width:21px; height:21px; border-radius:6px; background:var(--gold-soft); color:var(--gold); font-size:11px; font-weight:800; margin-top:1px}
  .faq summary::after{content:"+"; margin-left:auto; color:var(--gold); font-size:17px; font-weight:600; line-height:1.2}
  .faq details[open] summary::after{content:"–"}
  .faq .a{padding:0 4px 19px 35px; font-size:12.5px; line-height:1.82; color:var(--muted)}
  .faq .a b{color:var(--ink); font-weight:700}

  /* ── 맨 아래 1줄 슬림 배너 (제휴사 입점) ── */
  .partner-banner{border-top:1px solid var(--gold-line); background:var(--ink); color:#EFE3CD; margin-top:34px}
  .partner-banner .wrap{display:flex; align-items:center; justify-content:space-between; gap:10px 16px; min-height:54px; padding:10px 0; flex-wrap:wrap}
  .pb-text{margin:0; font-size:12.5px; font-weight:700; color:#EFE3CD; letter-spacing:.01em}
  .pb-text b{color:#E7C98B; font-weight:800}
  .pb-text .dot{opacity:.45; margin:0 5px}
  .pb-btn{flex:0 0 auto; display:inline-flex; align-items:center; gap:5px; padding:8px 15px; border-radius:999px; background:#DFF2E8; color:var(--ink); font-size:12px; font-weight:800; transition:background-color .15s ease}
  .pb-btn:hover{background:#E7C98B}

  /* ── 푸터 ── */
  footer{padding:30px 0 40px; background:var(--ivory); color:var(--muted-2); font-size:11.5px}
  .foot-top{display:flex; flex-wrap:wrap; gap:10px 18px; align-items:center; justify-content:space-between}
  .foot-links{display:flex; flex-wrap:wrap; gap:16px; font-weight:600}
  .foot-links a:hover{color:var(--ink)}
  .biz{margin:14px 0 0; line-height:1.8}
  .biz b{color:var(--muted); font-weight:700}
  .cookie{margin:10px 0 0; opacity:.85; line-height:1.7}

  /* ── 모달 ── */
  .modal{position:fixed; inset:0; z-index:120; display:grid; place-items:center; padding:16px}
  .modal-bg{position:absolute; inset:0; background:rgba(20,16,10,.55); backdrop-filter:blur(4px)}
  .modal-panel{position:relative; width:min(470px,100%); max-height:88vh; overflow:auto; border:1px solid var(--gold-line); border-radius:22px; background:#FFFDF9; box-shadow:0 40px 100px rgba(20,15,8,.35); padding:28px 26px 24px}
  .modal-x{position:absolute; top:12px; right:12px; width:34px; height:34px; border-radius:50%; border:1px solid var(--line); background:var(--paper); color:var(--muted); font-size:13px; cursor:pointer}
  .modal-x:hover{color:var(--ink); border-color:var(--gold-2)}
  .modal-kicker{margin:0 0 6px; font-size:10px; font-weight:800; letter-spacing:.16em; color:var(--gold)}
  .modal-panel h2{margin:0; padding-right:38px; font-size:20px; line-height:1.35; letter-spacing:-.02em; font-weight:800; color:var(--ink)}
  .modal-desc{margin:9px 0 0; font-size:12.5px; line-height:1.72; color:var(--muted)}
  .field{display:grid; gap:6px; margin-top:12px}
  .field-top{display:flex; align-items:center; gap:7px; font-size:12px; font-weight:700; color:var(--ink)}
  .req{font-size:10px; font-weight:800; color:var(--coral); background:var(--coral-soft); padding:2px 6px; border-radius:5px}
  .opt{font-size:10px; font-weight:700; color:var(--muted-2); background:var(--ivory-2); padding:2px 6px; border-radius:5px}
  .field input, .field select{width:100%; padding:12px 13px; border-radius:10px; border:1px solid var(--line); background:#fff; color:var(--ink); font:inherit; font-size:14px}
  .field input:focus, .field select:focus{outline:none; border-color:var(--gold-2); box-shadow:0 0 0 3px rgba(var(--gold-rgb),.14)}
  .field input::placeholder{color:var(--muted-2)}
  .field.has-error input, .field.has-error select{border-color:var(--danger)}
  .modal-error{margin:10px 0 0; font-size:12px; font-weight:600; color:var(--danger)}
  .modal-submit{width:100%; margin-top:16px; padding:15px 18px; border:0; border-radius:14px; background:var(--ink); color:#F8EEDB; font:inherit; font-size:14.5px; font-weight:800; cursor:pointer}
  .modal-submit:hover{background:var(--coral)}
  .modal-submit:disabled{opacity:.6; cursor:default}
  .modal-privacy{margin:10px 0 0; font-size:10.5px; line-height:1.6; color:var(--muted-2)}
  .partner-check{display:flex; align-items:flex-start; gap:8px; margin-top:13px; font-size:11.5px; line-height:1.55; font-weight:600; color:var(--ink); cursor:pointer}
  .partner-check input{flex:0 0 auto; width:16px; height:16px; margin:1px 0 0; accent-color:var(--coral)}
  .partner-check b{color:var(--coral)}
  .modal-done{text-align:center; padding:8px 0 4px}
  .modal-done .mark{display:grid; place-items:center; width:48px; height:48px; margin:0 auto; border-radius:50%; background:var(--gold-soft); color:var(--gold); font-size:21px; font-weight:800}
  .modal-done h2{margin-top:12px; padding-right:0}
  .modal-fallback{margin-top:12px; padding-top:12px; border-top:1px dashed var(--gold-line); display:grid; gap:8px}
  .btn-ghost{display:inline-flex; align-items:center; justify-content:center; gap:7px; padding:12px 18px; border-radius:12px; border:1px solid var(--line); background:var(--paper); color:var(--ink); font:inherit; font-weight:700; font-size:13.5px; cursor:pointer}
  .btn-ghost:hover{border-color:var(--gold-2)}

  /* ── 하단 고정 바 (모바일) ── */
  .dock{position:fixed; left:0; right:0; bottom:0; z-index:80; border-top:1px solid var(--gold-line); background:rgba(29,26,22,.96); backdrop-filter:blur(16px); transform:translateY(105%); visibility:hidden; transition:transform .22s ease, visibility 0s linear .22s}
  .dock.on{transform:translateY(0); visibility:visible; transition:transform .22s ease}
  .dock-in{display:flex; align-items:center; gap:12px; width:min(560px,100% - 28px); margin-inline:auto; padding:10px 0 calc(10px + env(safe-area-inset-bottom))}
  .dock-txt{min-width:0; line-height:1.3}
  .dock-txt span{display:block; font-size:10.5px; font-weight:600; color:#B8AA93; white-space:normal; overflow-wrap:anywhere; line-height:1.25}
  .dock-txt b{display:block; font-size:14px; font-weight:800; letter-spacing:-.02em; margin-top:2px; color:#F8EEDB}
  .dock .dock-cta{margin-left:auto; flex:0 0 auto; padding:11px 16px; border:0; border-radius:12px; background:var(--coral); color:#fff; font:inherit; font-size:13px; font-weight:800; cursor:pointer}
  @media (min-width:761px){ .dock{display:none} }

  /* ── 반응형 ── */
  @media (max-width:860px){
    :root{ --navh:56px; }
    .wrap{width:min(1120px,100% - 32px)}
    .brand-txt span{display:none}
    .brand-txt strong{font-size:13px}
    .brand img{width:28px; height:28px}
    .nav-partner{padding:8px 12px; font-size:11.5px}
    .lang-wrap select{padding:7px 25px 7px 11px; font-size:11.5px}
    .hero{padding:18px 0 6px}
    .hero-kicker{font-size:9px; letter-spacing:.1em; gap:6px; white-space:nowrap}
    .hero-kicker::before{width:14px}
    .hero-lead{font-size:12.5px; line-height:1.68}
    .hero-tags{gap:5px; margin-top:12px}
    .hero-tag{padding:5px 9px; font-size:10px}
    .hero-cf figcaption{flex-direction:column; gap:1px; margin-top:7px; font-size:9.5px}
    .showcase{padding-top:20px}
    .show-main{grid-template-columns:1fr; border-radius:22px}
    .show-media{border-right:0; border-bottom:1px solid var(--gold-line); padding:16px 18px 20px}
    .media-stage{max-width:264px}
    .show-info{padding:22px 20px 24px}
    .gate-name{margin-top:13px}
    .gate-price-row{margin-top:18px; padding-top:16px}
    .bundle-box{padding:13px 14px}
    .cta-wrap{padding-top:18px}
    .main-cta{padding:16px 16px; font-size:15px}
    .show-main.is-coming .show-info{padding-top:26px; padding-bottom:26px}
    .show-main.is-coming .cta-wrap{padding-top:20px}
    .gate-tabs{gap:5px; margin-top:10px}
    .gate-tab{padding:8px 2px 7px; border-radius:11px; gap:1px}
    .gate-tab .gt-top{font-size:7px; letter-spacing:.1em}
    .gate-tab .gt-no{font-size:18px}
    .gate-tab .gt-state{font-size:7.5px; letter-spacing:0}
    .trust-in{flex-wrap:wrap; gap:5px 8px; font-size:10.5px; padding:10px 0; min-height:0}
    .trust-step{white-space:nowrap; gap:5px}
    .trust-step b{width:17px; height:17px; font-size:9.5px}
    .trust-arrow{display:none}
    .faq-sec{padding:32px 0 4px}
    .faq summary{font-size:13px; padding:16px 2px}
    .faq .a{padding:0 2px 17px 31px; font-size:12px}
    .partner-banner{margin-top:28px}
    .partner-banner .wrap{padding:12px 0}
    .pb-text{font-size:11.5px}
    .pb-btn{padding:8px 13px; font-size:11.5px}
    footer{padding:26px 0 34px}
    .modal{padding:10px}
    .modal-panel{padding:22px 17px}
    body{padding-bottom:76px}
  }
  @media (max-width:359px){
    .brand-txt{display:none}
    .hero-grid{grid-template-columns:1fr}
    .hero-cf{max-width:150px; justify-self:start}
  }

  /* ══════════════════════════════════════════════════════════
     3단계 테마 — 라이트(크림·세이지 기본) / 그린(포레스트 에메랄드) / 다크(딥 포레스트)
     루프 green → light → dark → green · 상단 [그린 | 라이트 | 다크] 알약 스위처
     ══════════════════════════════════════════════════════════ */
  .theme-switch{display:inline-flex; align-items:center; gap:2px; flex:0 0 auto; padding:3px; border:1px solid var(--line); border-radius:999px; background:var(--paper); box-shadow:inset 0 1px 2px rgba(0,0,0,.06), 0 1px 0 rgba(255,255,255,.20); transition:border-color .15s ease, background-color .15s ease}
  .theme-switch button{display:inline-flex; align-items:center; justify-content:center; gap:5px; min-height:28px; padding:0 10px 0 8px; border:0; border-radius:999px; background:transparent; color:var(--muted); font:inherit; font-size:10.5px; font-weight:800; letter-spacing:.01em; line-height:1; cursor:pointer; white-space:nowrap; transition:background-color .18s ease, color .18s ease, box-shadow .18s ease}
  .theme-switch button:hover{color:var(--ink); background:var(--ivory-2)}
  .theme-switch button[aria-pressed="true"]{background:var(--gold-soft); color:var(--gold-2); box-shadow:inset 0 0 0 1px var(--gold-line)}
  .theme-switch button:focus-visible{outline:2px solid var(--gold); outline-offset:2px}
  .theme-switch .ts-dot{display:block; width:12px; height:12px; border-radius:50%; flex:0 0 auto; box-shadow:inset 0 0 0 1px rgba(10,20,36,.14), 0 0 0 1px rgba(255,255,255,.28)}
  .theme-switch .ts-g{background:linear-gradient(135deg,#BFE6D3 0 50%,#FFFFFF 50% 100%)}
  .theme-switch .ts-l{background:linear-gradient(135deg,#EFE5D5 0 50%,#C9A24D 50% 100%)}
  .theme-switch .ts-d{background:linear-gradient(135deg,#0E2240 0 50%,#D6B46C 50% 100%)}
  .theme-switch button[aria-pressed="true"] .ts-dot{box-shadow:inset 0 0 0 1px rgba(10,20,36,.16), 0 0 0 2px var(--gold-soft)}

  /* ── 다크: 딥 포레스트 다크 (#0A192F ~ #0E2240 · 카드 #132B4F) ── */
  html[data-theme="dark"]{
    color-scheme:dark;
    --ivory:#0A192F; --ivory-2:#0E2240; --paper:#132B4F;
    --ink:#F4F7FB; --ink-2:#C8D8EC; --muted:#9FB4D0; --muted-2:#859BB9;
    --gold:#D6B46C; --gold-2:#E6C98A; --gold-rgb:214,180,108; --gold2-rgb:230,201,138; --gold-soft:rgba(var(--gold-rgb),.14); --gold-line:rgba(var(--gold-rgb),.34);
    --coral:#F26B52; --coral-deep:#D9553D; --coral-soft:rgba(242,107,82,.14);
    --line:rgba(244,247,251,.10); --line-2:rgba(244,247,251,.06);
    --shadow:0 16px 40px rgba(0,0,0,.45);
    --shadow-lg:0 32px 78px rgba(0,0,0,.55);
    --danger:#FF9E9E;
  }
  html[data-theme="dark"] .topbar{background:rgba(10,25,47,.88)}
  html[data-theme="dark"] .nav-partner{background:linear-gradient(180deg,var(--gold-2),var(--gold)); color:#14110A}
  html[data-theme="dark"] .nav-partner:hover{background:#C9472F; color:#fff}
  html[data-theme="dark"] .theme-switch{background:#132B4F}
  html[data-theme="dark"] .hero-tag{background:rgba(244,247,251,.06)}
  html[data-theme="dark"] .hero-cf-frame, html[data-theme="dark"] .hero-cf-frame video{background:#16325C}
  html[data-theme="dark"] .show-media{background:linear-gradient(180deg,#16325C 0%,#0E2240 100%)}
  html[data-theme="dark"] .media-toggle{background:rgba(244,247,251,.06)}
  html[data-theme="dark"] .mt-btn.on{background:linear-gradient(180deg,var(--gold-2),var(--gold)); color:#14110A}
  html[data-theme="dark"] .media-stage{background:#16325C; box-shadow:0 16px 36px rgba(0,0,0,.5)}
  html[data-theme="dark"] .coming{background:radial-gradient(120% 78% at 50% 0%, rgba(var(--gold-rgb),.18) 0%, rgba(var(--gold-rgb),0) 56%), linear-gradient(158deg,#16325C 0%,#132B4F 46%,#0B1E39 100%)}
  html[data-theme="dark"] .coming::before{border-color:rgba(var(--gold-rgb),.42)}
  html[data-theme="dark"] .coming::after{border-color:rgba(var(--gold-rgb),.20)}
  html[data-theme="dark"] .coming-watermark{color:rgba(var(--gold-rgb),.10)}
  html[data-theme="dark"] .coming-orn::after{background:#132B4F}
  html[data-theme="dark"] .gc-media{background:radial-gradient(120% 80% at 50% 0%, rgba(var(--gold-rgb),.16) 0%, rgba(var(--gold-rgb),0) 58%), linear-gradient(158deg,#16325C 0%,#132B4F 46%,#0B1E39 100%)}
  html[data-theme="dark"] .gate-badge{border-color:rgba(242,107,82,.42); color:#FFB3A0}
  html[data-theme="dark"] .gate-tab[aria-selected="true"]{background:linear-gradient(180deg,var(--gold-2),var(--gold)); border-color:var(--gold)}
  html[data-theme="dark"] .gate-tab[aria-selected="true"] .gt-top, html[data-theme="dark"] .gate-tab[aria-selected="true"] .gt-state{color:#3A2C0C}
  html[data-theme="dark"] .gate-tab[aria-selected="true"] .gt-no{color:#14110A}
  html[data-theme="dark"] .bundle-box{background:linear-gradient(180deg,#16325C,#132B4F)}
  html[data-theme="dark"] .bundle-box.is-mini{background:none; border:0; padding:0}
  html[data-theme="dark"] .main-cta, html[data-theme="dark"] .modal-submit{background:linear-gradient(180deg,var(--gold-2),var(--gold)); color:#14110A; box-shadow:0 14px 28px rgba(0,0,0,.4)}
  html[data-theme="dark"] .main-cta:hover, html[data-theme="dark"] .modal-submit:hover{background:#C9472F; color:#fff}
  html[data-theme="dark"] .main-cta[data-mode="buy"]{background:#C9472F; color:#fff}
  html[data-theme="dark"] .main-cta[data-mode="buy"]:hover{background:#B23A26}
  html[data-theme="dark"] .dock .dock-cta, html[data-theme="dark"] .main-cta[data-mode="buy"], html[data-theme="dark"] .main-cta:hover, html[data-theme="dark"] .modal-submit:hover, html[data-theme="dark"] .nav-partner:hover, html[data-theme="dark"] .pb-btn:hover{background:#C9472F; color:#fff}
  html[data-theme="dark"] .trust-bar{background:linear-gradient(180deg,#132B4F,#0E2240)}
  html[data-theme="dark"] .trust-step b{background:rgba(var(--gold-rgb),.16); color:var(--gold-2); border:1px solid var(--gold-line)}
  html[data-theme="dark"] .partner-banner{background:linear-gradient(90deg,#132B4F,#0A192F); color:#EFE3CD}
  html[data-theme="dark"] .pb-btn{background:var(--gold-2); color:#14110A}
  html[data-theme="dark"] .pb-btn:hover{background:#C9472F; color:#fff}
  html[data-theme="dark"] .modal-bg{background:rgba(4,10,22,.72)}
  html[data-theme="dark"] .modal-panel{background:#132B4F; box-shadow:0 40px 100px rgba(0,0,0,.6)}
  html[data-theme="dark"] .modal-x{background:#16325C}
  html[data-theme="dark"] .field input, html[data-theme="dark"] .field select{background:#0D1F3A; border-color:var(--line)}
  html[data-theme="dark"] .opt{background:rgba(244,247,251,.08)}
  html[data-theme="dark"] .btn-ghost{background:#16325C}
  html[data-theme="dark"] .dock{background:rgba(10,25,47,.97); border-top-color:var(--gold-line)}
  html[data-theme="dark"] .dock-txt span{color:#9FB4D0}
  html[data-theme="dark"] .dock-txt b{color:#F4F7FB}

  /* ── 그린(1단계): 연한 그린 · 소프트 민트 (#E8F5EE ~ #DDF0E6 · 화이트 카드) ── */
  html[data-theme="green"]{
    color-scheme:light;
    --ivory:#E8F5EE; --ivory-2:#DDF0E6; --paper:#FFFFFF;
    --ink:#0E2E24; --ink-2:#1F4838; --muted:#3E6557; --muted-2:#4F7565;
    --gold:#087A48; --gold-2:#077646; --gold-rgb:10,135,80; --gold2-rgb:6,160,92; --gold-soft:rgba(var(--gold-rgb),.12); --gold-line:rgba(var(--gold-rgb),.34);
    --coral:#C4452C; --coral-deep:#A8381F; --coral-soft:#FBEDE7;
    --line:rgba(14,46,36,.12); --line-2:rgba(14,46,36,.07);
    --shadow:0 16px 40px rgba(10,45,33,.10);
    --shadow-lg:0 32px 78px rgba(10,45,33,.14);
    --danger:#B3261E;
  }
  @media (max-width:860px){
    .nav{gap:8px}
    .nav-partner{padding:8px 11px; font-size:11px}
  }
  @media (max-width:640px){
    .brand-txt{display:none}
    .theme-switch{padding:2px; gap:1px}
    .theme-switch button{min-width:24px; min-height:24px; padding:0 5px}
    .theme-switch button span{display:none}
    .lang-wrap select{padding:7px 22px 7px 9px; font-size:11px}
    .nav{gap:6px}
    .nav-partner{padding:7px 10px; font-size:10.5px}
  }

  /* ══════════════════════════════════════════════════════════
     v2 · 하이엔드 럭셔리 부티크 고도화 (2026-12-21) — 에메랄드·골드 글래스 아틀리에
     · 유지: 3단계 테마(그린·라이트·다크) / [01|02|03|04|05] 탭 / 1+4 / 3·4·5 묶음 / 3D 모션 로고 쇼케이스 / noindex
     ══════════════════════════════════════════════════════════ */
  :root{
    --gold:#0A6F45; --gold-2:#087A48; --gold-rgb:10,111,69; --gold2-rgb:8,122,72; --muted:#5C5F50; --muted-2:#6C6553;
    --coral:#C4452C; --coral-deep:#A8381F; --coral-ink:#B03A22;
    --glass:rgba(255,253,248,.80); --glass-soft:rgba(255,253,248,.56); --glass-line:rgba(171,134,72,.36); --glass-hi:rgba(255,255,255,.92);
    --glow-emerald:rgba(20,130,85,.08); --glow-gold:rgba(171,134,72,.12); --grid-line:rgba(110,88,54,.05);
    --coral-txt-hover:#FFFFFF; --ease:cubic-bezier(.2,.7,.2,1);
  }
  html[data-theme="dark"]{
    --gold:#D6B46C; --gold-2:#E6C98A; --gold-rgb:214,180,108; --gold2-rgb:230,201,138; --muted:#9FB4D0; --muted-2:#859BB9; --coral-ink:#FFB3A0;
    --glass:rgba(10,25,47,.55); --glass-soft:rgba(244,247,251,.05); --glass-line:rgba(var(--gold-rgb),.26); --glass-hi:rgba(255,255,255,.12);
    --glow-emerald:rgba(86,144,240,.16); --glow-gold:rgba(var(--gold-rgb),.16); --grid-line:rgba(244,247,251,.05);
  }
  html[data-theme="green"]{
    --gold:#087A48; --gold-2:#077646; --gold-rgb:10,135,80; --gold2-rgb:6,160,92; --muted:#3E6557; --muted-2:#4F7565; --coral-ink:#B03A22;
    --glass:rgba(255,255,255,.80); --glass-soft:rgba(255,255,255,.56); --glass-line:rgba(var(--gold-rgb),.28); --glass-hi:rgba(255,255,255,.90);
    --glow-emerald:rgba(10,150,90,.16); --glow-gold:rgba(var(--gold-rgb),.10); --grid-line:rgba(14,46,36,.045);
  }
  body::before{content:""; position:fixed; inset:0; z-index:0; pointer-events:none; opacity:.028;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");}
  main, footer{position:relative; z-index:1}
  ::selection{background:rgba(var(--gold-rgb),.32); color:var(--ink)}
  .topbar::before{content:""; position:absolute; left:0; right:0; top:0; height:1px; pointer-events:none; background:linear-gradient(90deg,transparent 2%, var(--gold) 24%, var(--gold-2) 50%, var(--gold) 76%, transparent 98%); opacity:.7}
  .brand img{box-shadow:0 0 0 1px var(--gold-line), 0 6px 14px -8px rgba(0,0,0,.5)}

  /* ── 히어로: 그리드·글로우 + 3D 모션 로고 쇼케이스 글래스 베젤 ── */
  .hero{position:relative; overflow:hidden}
  .hero::before{content:""; position:absolute; inset:-30px -8% -20px; pointer-events:none; background-image:linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px); background-size:56px 56px; -webkit-mask-image:radial-gradient(110% 90% at 30% 24%, #000 0%, rgba(0,0,0,.5) 46%, transparent 76%); mask-image:radial-gradient(110% 90% at 30% 24%, #000 0%, rgba(0,0,0,.5) 46%, transparent 76%)}
  .hero::after{content:""; position:absolute; inset:0; pointer-events:none; background:radial-gradient(540px 320px at 88% 40%, var(--glow-gold) 0%, transparent 70%), radial-gradient(460px 300px at 4% 6%, var(--glow-emerald) 0%, transparent 72%)}
  .hero-grid{position:relative; z-index:1; align-items:center}
  .hero-cf{position:relative; width:100%; max-width:236px; margin:0; justify-self:end}
  .cf-halo{position:absolute; inset:-14% -22%; z-index:0; pointer-events:none; background:radial-gradient(52% 46% at 50% 42%, var(--glow-emerald), transparent 70%), radial-gradient(42% 38% at 62% 66%, var(--glow-gold), transparent 72%); filter:blur(22px); animation:halo-pulse 6s ease-in-out infinite alternate}
  @keyframes halo-pulse{from{opacity:.72; transform:scale(.97)} to{opacity:1; transform:scale(1.03)}}
  .cf-frame{position:relative; z-index:1; width:100%; aspect-ratio:9/16; padding:6px; border-radius:30px; overflow:hidden;
    background:linear-gradient(155deg, rgba(255,255,255,.96) 0%, rgba(255,255,255,.58) 24%, rgba(var(--gold-rgb),.46) 62%, rgba(255,255,255,.74) 100%);
    box-shadow:0 34px 74px rgba(46,60,48,.22), 0 0 0 1px var(--glass-line), 0 0 54px var(--glow-emerald)}
  .cf-frame video{position:relative; display:block; width:100%; height:100%; object-fit:cover; border-radius:24px; background:#0C1D36}
  .cf-glass{position:absolute; inset:6px; border-radius:24px; pointer-events:none; background:linear-gradient(150deg, rgba(255,255,255,.26) 0%, rgba(255,255,255,.05) 20%, transparent 42%, transparent 78%, rgba(var(--gold-rgb),.12) 100%); box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)}
  .cf-sheen{position:absolute; top:-20%; bottom:-20%; width:42%; left:-70%; pointer-events:none; background:linear-gradient(100deg, transparent, rgba(255,255,255,.3), transparent); transform:skewX(-16deg); animation:cf-sheen 8s ease-in-out infinite}
  @keyframes cf-sheen{0%,58%{left:-70%} 88%,100%{left:140%}}
  .cf-corner{position:absolute; z-index:2; width:22px; height:22px; border:1.5px solid var(--gold); pointer-events:none; opacity:.9}
  .cf-corner-tl{left:-7px; top:-7px; border-right:0; border-bottom:0; border-radius:9px 0 0 0}
  .cf-corner-br{right:-7px; bottom:-7px; border-left:0; border-top:0; border-radius:0 0 9px 0}
  .cf-pill{position:absolute; z-index:3; top:16px; left:50%; transform:translateX(-50%); display:inline-flex; align-items:center; justify-content:center; gap:6px; width:max-content; max-width:calc(100% - 24px); padding:5px 10px; border-radius:999px; border:1px solid var(--glass-line); background:rgba(10,22,40,.62); -webkit-backdrop-filter:blur(12px); backdrop-filter:blur(12px); color:#F8F3E4; font-size:9.5px; font-weight:800; letter-spacing:.14em; line-height:1.25; text-align:center; white-space:normal; box-shadow:inset 0 1px 0 rgba(255,255,255,.16)}
  .cf-pill i{width:5px; height:5px; border-radius:50%; background:var(--gold-2); box-shadow:0 0 0 3px rgba(var(--gold2-rgb),.22)}
  .hero-cf figcaption{margin-top:10px; flex-wrap:nowrap}
  html[data-theme="dark"] .cf-frame{background:linear-gradient(155deg, rgba(244,247,251,.16) 0%, rgba(244,247,251,.05) 24%, rgba(214,180,108,.34) 62%, rgba(244,247,251,.06) 100%); box-shadow:0 34px 74px rgba(0,0,0,.65), 0 0 0 1px var(--glass-line), 0 0 54px var(--glow-emerald)}

  /* ── 섹션 번호 칩 · 마이크로 인터랙션 ── */
  .sec-head .kicker{display:flex; align-items:center; gap:8px; flex-wrap:wrap}
  .sec-idx{display:inline-grid; place-items:center; min-width:27px; height:22px; padding:0 6px; border-radius:7px; border:1px solid var(--gold-line); background:var(--gold-soft); color:var(--gold-2); font-family:Georgia,"Times New Roman",serif; font-size:10.5px; font-weight:800; letter-spacing:.04em; line-height:1}
  .show-main{transition:box-shadow .3s ease, border-color .3s ease}
  .show-main:hover{border-color:var(--gold-2)}
  .media-stage::after{content:""; position:absolute; inset:0; border-radius:17px; pointer-events:none; box-shadow:inset 0 0 0 1px rgba(255,255,255,.16), inset 0 22px 40px -28px rgba(0,0,0,.35)}
  .main-cta{position:relative; overflow:hidden}
  .main-cta::after{content:""; position:absolute; top:0; bottom:0; left:-45%; width:34%; background:linear-gradient(100deg, transparent, rgba(255,255,255,.28), transparent); transform:skewX(-18deg); transition:left .6s var(--ease); pointer-events:none}
  .main-cta:hover::after{left:115%}
  .gate-tab:hover{box-shadow:0 12px 26px -18px rgba(46,60,48,.5)}
  .gate-tab[aria-selected="true"]{cursor:default}
  .faq summary{transition:color .16s ease}
  .faq details:hover{background:linear-gradient(90deg, transparent, rgba(var(--gold-rgb),.06) 30%, transparent)}
  .faq details[open]{background:linear-gradient(180deg, rgba(var(--gold-rgb),.06), transparent 70%)}
  .partner-banner{background:linear-gradient(90deg, var(--ink) 0%, #1E5A45 100%)}
  html[data-theme="dark"] .partner-banner{background:linear-gradient(90deg,#132B4F,#0A192F)}
  html[data-theme="dark"] .faq details:hover{background:linear-gradient(90deg, transparent, rgba(var(--gold-rgb),.08) 30%, transparent)}
  html[data-theme="light"] .hero h1 em, html[data-theme="green"] .hero h1 em{color:#0A7A49}
  html[data-theme="light"] .coming-kicker, html[data-theme="green"] .coming-kicker{color:#077646}
  html[data-theme="light"] .gate-badge, html[data-theme="green"] .gate-badge{color:var(--coral-ink)}
  .hero-cf figcaption i{color:var(--coral-ink)}
  .bundle-box.is-mini .bundle-mini-text{color:var(--gold-2)}
  html[data-theme="light"] .coming-label, html[data-theme="green"] .coming-label{color:var(--ink)}

  /* ── 터치 영역 44px+ · 접근성 ── */
  .lang-wrap select{min-height:44px}
  .mt-btn{min-height:44px}
  .pb-btn{min-height:44px}
  .btn-ghost{min-height:44px}
  .modal-x{width:44px; height:44px; font-size:15px}
  .dock-cta{min-height:44px}
  .field input, .field select{min-height:46px}
  .foot-links a{display:inline-flex; align-items:center; min-height:32px}
  .modal-panel{border-radius:24px}
  .modal-submit{position:relative; overflow:hidden}
  @media (max-width:860px){
    .hero::before{inset:-20px -6% -10px}
    .hero-cf{max-width:200px}
    .cf-frame{border-radius:26px}
    .cf-frame video{border-radius:20px}
    .cf-glass{inset:6px; border-radius:20px}
    .nav-partner{min-height:44px; padding:0 12px}
    .lang-wrap select{min-height:44px}
    .theme-switch button{min-width:32px; min-height:44px}
    .faq summary{min-height:52px}
    .mt-btn{min-height:44px}
    .pb-btn{min-height:44px}
    .foot-links a{min-height:44px}
    .brand{min-height:44px}
  }
  @media (max-width:359px){
    .hero-cf{max-width:160px}
  }
  @media (prefers-reduced-motion:reduce){
    *, *::before, *::after{animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important; scroll-behavior:auto!important}
  }
</style>
@@FAQ_JSONLD@@
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "쇼츠 에볼브", "item": "https://shortsevolve.com/" },
    { "@type": "ListItem", "position": 2, "name": "에볼브 게이트", "item": "https://shortsevolve.com/deals/" }
  ]
}
</script>
</head>
<body id="top">

<header class="topbar">
  <div class="wrap nav">
    <a class="brand" href="/deals/" aria-label="에볼브 게이트 홈으로">
      <img src="assets/logo.jpg" alt="" width="32" height="32" decoding="async">
      <span class="brand-txt"><strong>에볼브 게이트</strong><span>EVOLVE GATE</span></span>
    </a>
    <span class="nav-spacer"></span>
    <label class="lang-wrap">
      <span class="sr-only" hidden>언어 선택</span>
      <select id="langSelect" aria-label="언어 선택">
        @@LANG_OPTIONS@@
      </select>
    </label>
    <div class="theme-switch" role="group" aria-label="테마 선택 (연한 그린·아이보리·진한 군청)">
      <button type="button" data-se-theme="green" aria-pressed="false" aria-label="연한 그린 테마" title="연한 그린 — 민트 그린 바탕에 화이트 카드"><i class="ts-dot ts-g" aria-hidden="true"></i><span>연한 그린</span></button>
      <button type="button" data-se-theme="light" aria-pressed="false" aria-label="아이보리 테마" title="아이보리 — 웜 아이보리 바탕에 프레시 그린·골드 포인트"><i class="ts-dot ts-l" aria-hidden="true"></i><span>아이보리</span></button>
      <button type="button" data-se-theme="dark" aria-pressed="false" aria-label="진한 군청 테마" title="진한 군청 — 미드나잇 네이비·샴페인 골드"><i class="ts-dot ts-d" aria-hidden="true"></i><span>진한 군청</span></button>
    </div>
    <a class="nav-partner" href="partner/">제휴사 입점 <span aria-hidden="true">↗</span></a>
  </div>
</header>

<main>
  <!-- 히어로: 소개 + 3D 모션 로고 쇼케이스 영상 슬롯 -->
  <section class="hero" aria-labelledby="heroTitle">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="hero-kicker">EVOLVE GATE · 에볼브 게이트</p>
        <h1 id="heroTitle">이 문을 통과하면,<br>평범한 제품도 <em>명품·왕자로</em> 진화한다</h1>
        <p class="hero-lead"><b>에볼브 게이트(Evolve Gate)</b>는 공식 제휴사 상품이 탑승하는 글로벌 성공 관문입니다. 오늘의 5인 선수를 1+4 쇼케이스로 소개하고, 지금은 <b>결제 0원 오픈 알림</b>만 받고 있습니다.</p>
        <div class="hero-tags">
          <span class="hero-tag">공식 제휴사 상품</span>
          <span class="hero-tag">무료배송</span>
          <span class="hero-tag">결제 0원 오픈 알림</span>
        </div>
      </div>
      <figure class="hero-cf" id="heroCf">
        <span class="cf-halo" aria-hidden="true"></span>
        <div class="cf-frame">
          <video id="brandCf" controls playsinline preload="metadata" poster="assets/starter-showcase-poster.jpg" width="720" height="1280" aria-label="쇼츠 에볼브 스타터 쇼케이스 — 살아 움직이는 3D 로고 + 명함">
            <source src="assets/starter-showcase-15s.mp4" type="video/mp4">
          </video>
          <span class="cf-glass" aria-hidden="true"></span>
          <span class="cf-sheen" aria-hidden="true"></span>
          <span class="cf-corner cf-corner-tl" aria-hidden="true"></span>
          <span class="cf-corner cf-corner-br" aria-hidden="true"></span>
          <span class="cf-pill"><i aria-hidden="true"></i>3D 모션 로고 쇼케이스</span>
        </div>
        <figcaption><i aria-hidden="true">▶</i> 3D 로고 + 명함</figcaption>
      </figure>
    </div>
  </section>

  <!-- 1 + 4 단일 쇼케이스 -->
  <section class="showcase" id="showcase" aria-labelledby="showTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">01</span>TODAY'S 5 PLAYERS · 1 + 4 SHOWCASE</p>
        <h2 id="showTitle">오늘의 5인 선수</h2>
        <span class="sec-note">공식 제휴사 상품 · 전부 무료배송</span>
      </div>

      <article class="show-main" id="showMain" aria-live="polite">
        <div class="show-media">
          <div class="media-toggle" role="tablist" aria-label="미디어 보기 전환">
            <button type="button" class="mt-btn on" role="tab" aria-selected="true" data-view="video" id="tabVideo">17초 CF 영상</button>
            <button type="button" class="mt-btn" role="tab" aria-selected="false" data-view="photo" id="tabPhoto">실물 사진</button>
          </div>
          <div class="media-stage" id="mediaStage"></div>
        </div>

        <div class="show-info">
          <p class="gate-chip" id="mainChip">GATE 01 · 무료배송 · 입점 확정 후 공개</p>
          <h3 class="gate-name" id="mainName">01번 슬롯 · 공식 제휴사 상품 준비 중</h3>
          <p class="gate-line" id="mainLine">제조사 직거래 계약 및 정품 인증 완료 후 순차 공개됩니다.</p>

          <div class="gate-price-row">
            <div class="gate-price">
              <b id="mainPrice">입점 확정 후 공개</b>
              <span id="mainSub">결제 0원 오픈 알림</span>
            </div>
            <span class="gate-badge" id="mainBadge">오픈 알림</span>
          </div>

          <div class="bundle-box is-mini" id="bundleBox">
            <span class="bundle-k">3 · 4 · 5개 묶음 혜택</span>
            <p class="bundle-full">한 제휴사의 3종·4종·5종 묶음 구성 시 추가 할인 또는 증정·무료배송 혜택이 함께 열립니다.</p>
            <p class="bundle-mini-text">3·4·5개 묶음 혜택 · 입점 시 공개</p>
          </div>

          <div class="cta-wrap">
            <button class="main-cta" type="button" id="mainCta" data-mode="notify">결제 0원 · 오픈 알림 예약 <span aria-hidden="true">→</span></button>
            <p class="cta-note">오픈 알림은 무료이며 결제 정보를 받지 않습니다 · 입점 확정 시 문자·이메일로 가장 먼저 안내드립니다</p>
          </div>
        </div>
      </article>

      <div class="gate-tabs" id="gateTabs" role="tablist" aria-label="에볼브 게이트 5곳 바로 전환 [01 | 02 | 03 | 04 | 05]"></div>
    </div>
  </section>

  <!-- 1줄 3단계 신뢰 바 -->
  <section class="trust-bar" aria-label="이용 3단계">
    <div class="wrap trust-in">
      <span class="trust-step"><b aria-hidden="true">1</b>30초 무료 오픈 알림</span>
      <span class="trust-arrow" aria-hidden="true">→</span>
      <span class="trust-step"><b aria-hidden="true">2</b>입점 확정 시 안내</span>
      <span class="trust-arrow" aria-hidden="true">→</span>
      <span class="trust-step"><b aria-hidden="true">3</b>결제 링크 발송 · 무료배송</span>
    </div>
  </section>

  <!-- FAQ 4개 (전부 기본 접힘) -->
  <section class="faq-sec" id="faq" aria-labelledby="faqTitle">
    <div class="wrap">
      <div class="faq-wrap">
        <div class="sec-head">
          <p class="kicker"><span class="sec-idx">02</span>FAQ</p>
          <h2 id="faqTitle">자주 묻는 질문</h2>
        </div>
        <div class="faq">
          @@FAQ_HTML@@
        </div>
      </div>
    </div>
  </section>

  <!-- 맨 아래 1줄 슬림 배너: 공식 제휴사 입점 -->
  <section class="partner-banner" aria-label="공식 제휴사 입점 안내">
    <div class="wrap">
      <p class="pb-text"><b>공식 제휴사 입점</b><span class="dot">·</span>위탁수수료 0%<span class="dot">·</span>월 2회 정산</p>
      <a class="pb-btn" href="partner/">제휴사 입점 신청 <span aria-hidden="true">→</span></a>
    </div>
  </section>
</main>

<footer>
  <div class="wrap">
    <div class="foot-top">
      <span>© 2026 SHORTS EVOLVE · 에볼브 게이트 (Evolve Gate)</span>
      <div class="foot-links">
        <a href="https://shortsevolve.com/">홈</a>
        <a href="/deals/privacy/">개인정보처리방침</a>
        <a href="/deals/terms/">이용약관</a>
        <a href="partner/">제휴사 입점 등록</a>
      </div>
    </div>
    <p class="biz">
      <b>상호</b> 쇼츠 에볼브 · <b>대표</b> 장시헌 · <b>사업자등록번호</b> 601-03-37655<br>
      <b>문의</b> shortsevolve.ai@gmail.com<br>
      <b>통신판매업 신고</b> 면제 대상 (직전 연도 거래 50회 미만)
    </p>
    <p class="cookie">본 사이트는 방문 통계 분석을 위해 Google 애널리틱스(쿠키)를 사용하며, 개인을 식별하는 정보는 수집하지 않습니다.</p>
  </div>
</footer>

<!-- 오픈 알림 모달 (스크롤 이동 없이 즉시 표시) -->
<div class="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="applyTitle" hidden>
  <div class="modal-bg" data-close></div>
  <div class="modal-panel" role="document">
    <button class="modal-x" type="button" aria-label="닫기" data-close>✕</button>

    <div id="panelApply">
      <p class="modal-kicker">FREE NOTIFY · 결제 0원</p>
      <h2 id="applyTitle">오픈 알림 예약</h2>
      <p class="modal-desc" id="applyDesc">성함·연락처·이메일 세 칸이면 끝납니다. 결제 정보는 받지 않습니다. 공식 제휴사 상품 입점이 확정되면 문자와 이메일로 가장 먼저 안내드립니다.</p>
      <form id="applyForm" novalidate>
        <label class="field" id="f-name">
          <span class="field-top"><span>성함</span><span class="req">필수</span></span>
          <input name="name" type="text" maxlength="40" autocomplete="name" placeholder="예: 김민수">
        </label>
        <label class="field" id="f-phone">
          <span class="field-top"><span>연락처 (휴대폰 번호)</span><span class="req">필수</span></span>
          <input name="phone" type="tel" maxlength="20" inputmode="tel" autocomplete="tel" placeholder="예: 010-0000-0000">
        </label>
        <label class="field" id="f-email">
          <span class="field-top"><span>이메일</span><span class="req">필수</span></span>
          <input name="email" type="email" maxlength="100" inputmode="email" autocomplete="email" placeholder="예: hong@example.com">
        </label>
        <label class="field" id="f-item">
          <span class="field-top"><span>예약 게이트</span><span class="req">필수</span></span>
          <select name="item" id="applyItem">
            @@APPLY_OPTIONS@@
          </select>
        </label>
        <label class="field" id="f-memo">
          <span class="field-top"><span>남기실 말</span><span class="opt">선택</span></span>
          <input name="memo" type="text" maxlength="120" placeholder="예: 3종 묶음 문의 / 선물 포장 문의">
        </label>
        <label class="partner-check" for="applyAgree">
          <input type="checkbox" name="apply_agree" id="applyAgree" value="동의">
          <span>개인정보 수집·이용에 동의합니다. (성함·연락처·이메일 / 오픈 알림 및 상담 안내 목적 / 수신 거부 또는 목적 달성 시 지연 없이 파기 / 제3자 미제공) <b>(필수)</b></span>
        </label>
        <p class="modal-error" id="applyError" role="alert" hidden></p>
        <button class="modal-submit" id="applySubmit" type="submit">오픈 알림 예약 보내기</button>
        <p class="modal-privacy">남겨 주신 정보는 오픈 알림과 상담 안내에만 사용합니다.</p>
      </form>
      <div class="modal-fallback" id="applyFallback" hidden>
        <p class="modal-privacy">지금 접수가 잠시 지연되고 있습니다. 아래 방법으로 바로 연락 주시면 더 빠릅니다.</p>
        <a class="btn-ghost" id="fallbackMail" href="mailto:shortsevolve.ai@gmail.com">적은 내용으로 메일 보내기</a>
        <a class="btn-ghost" href="https://ig.me/m/shortsevolve" target="_blank" rel="noopener noreferrer">인스타그램 DM</a>
      </div>
    </div>

    <div class="modal-done" id="panelDone" hidden>
      <p class="mark" aria-hidden="true">✓</p>
      <h2 id="doneTitle">오픈 알림이 접수되었습니다</h2>
      <p class="modal-desc" id="doneDesc">예약은 결제가 아닙니다. 공식 제휴사 상품 입점이 확정되는 대로 결제 링크를 문자와 이메일로 보내드리겠습니다.</p>
      <div class="modal-actions" style="margin-top:16px">
        <button class="btn-ghost" type="button" data-close>닫기</button>
      </div>
    </div>
  </div>
</div>

<!-- 하단 고정 CTA (모바일 · 주버튼이 화면에서 사라지면 나타남) -->
<div class="dock" id="dock" aria-hidden="true">
  <div class="dock-in">
    <div class="dock-txt"><span id="dockName">01번 슬롯 · 준비 중</span><b id="dockPrice">입점 확정 후 공개</b></div>
    <button class="dock-cta" type="button" id="dockCta">오픈 알림</button>
  </div>
</div>

<script>
/* ── 오픈 알림 모달 ── */
(function () {
  'use strict';
  var modal = document.getElementById('modal');
  if (!modal) return;
  var pApply = document.getElementById('panelApply'), pDone = document.getElementById('panelDone');
  var form = document.getElementById('applyForm'), err = document.getElementById('applyError'), submit = document.getElementById('applySubmit');
  var fallback = document.getElementById('applyFallback'), fallbackMail = document.getElementById('fallbackMail');
  var applyItem = document.getElementById('applyItem'), doneTitle = document.getElementById('doneTitle'), doneDesc = document.getElementById('doneDesc');
  var ENDPOINT = 'https://flowform.to/shortsevolve.ai@gmail.com';
  var lastFocus = null;
  var IDX = { f1: 0, f2: 1, f3: 2, f4: 3, f5: 4 };

  function open(name, key) {
    lastFocus = document.activeElement;
    form.reset();
    pApply.hidden = false; pDone.hidden = true;
    err.hidden = true; fallback.hidden = true; form.hidden = false;
    submit.disabled = false; submit.textContent = '오픈 알림 예약 보내기';
    var idx = typeof IDX[key] === 'number' ? IDX[key] : -1;
    if (idx > -1) applyItem.selectedIndex = idx;
    form.querySelectorAll('.has-error').forEach(function (el) { el.classList.remove('has-error'); });
    modal.setAttribute('aria-labelledby', 'applyTitle');
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { try { form.elements.namedItem('name').focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function close() {
    modal.hidden = true;
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }
  window.seOpenReserve = open;

  document.addEventListener('click', function (ev) {
    if (ev.target.closest && ev.target.closest('[data-close]')) { ev.preventDefault(); close(); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !modal.hidden) close(); });

  form.addEventListener('input', function (ev) {
    var box = ev.target.closest('.field'); if (box) box.classList.remove('has-error');
  });

  form.addEventListener('submit', async function (ev) {
    ev.preventDefault();
    err.hidden = true;
    var g = function (k) { var el = form.elements.namedItem(k); return el && el.value ? el.value.trim() : ''; };
    var name = g('name'), phone = g('phone'), email = g('email'), item = g('item'), memo = g('memo');
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    function warn(fieldId, msg) {
      var box = document.getElementById(fieldId);
      if (box) box.classList.add('has-error');
      err.textContent = msg; err.hidden = false;
      var inp = box && box.querySelector('input, select');
      if (inp) { try { inp.focus({ preventScroll: false }); } catch (e) {} }
    }
    if (!name) return warn('f-name', '성함을 입력해 주세요.');
    if (!phone) return warn('f-phone', '연락처를 입력해 주세요.');
    if (!EMAIL_RE.test(email)) return warn('f-email', '이메일 주소를 정확히 입력해 주세요. 안내를 이 주소로 보내드립니다.');
    var agreeEl = document.getElementById('applyAgree');
    if (!agreeEl || !agreeEl.checked) {
      err.textContent = '개인정보 수집·이용 동의에 체크해 주세요. 오픈 알림과 상담 안내에만 사용합니다.';
      err.hidden = false;
      try { agreeEl.focus({ preventScroll: false }); } catch (e) {}
      return;
    }

    var payload = {
      _subject: '[오픈 알림] ' + item,
      _gotcha: '',
      '신청 구분': '오픈 알림 예약(결제 0원)',
      '신청 항목': item,
      '성함': name,
      '휴대폰 번호': phone,
      '이메일': email,
      '남기실 말': memo || '-',
      '신청 위치': 'deals 오픈 알림',
      '개인정보 동의': '동의',
      email: email, name: name, phone: phone
    };
    submit.disabled = true; submit.textContent = '보내는 중…';
    try {
      var res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) });
      var out = await res.json().catch(function () { return {}; });
      if (!res.ok || String(out.success) === 'false') throw new Error('send failed');
      if (window.gtag) { try { gtag('event', 'generate_lead', { form_id: 'deals_notify', item: item }); } catch (e) {} }
      form.hidden = true; pApply.hidden = true;
      pDone.hidden = false;
      doneTitle.textContent = '오픈 알림이 접수되었습니다';
      doneDesc.textContent = '예약은 결제가 아닙니다. 공식 제휴사 상품 입점이 확정되는 대로 결제 링크를 문자와 이메일로 보내드리겠습니다.';
      modal.setAttribute('aria-labelledby', 'doneTitle');
    } catch (e) {
      submit.disabled = false; submit.textContent = '오픈 알림 예약 보내기';
      err.textContent = '지금 접수가 잠시 지연되고 있습니다. 한 번 더 눌러 주시거나 아래 방법을 이용해 주세요.';
      err.hidden = false;
      var body = '예약 게이트: ' + item + '\n성함: ' + name + '\n연락처: ' + phone + '\n이메일: ' + email + '\n남기실 말: ' + (memo || '-');
      fallbackMail.href = 'mailto:shortsevolve.ai@gmail.com?subject=' + encodeURIComponent('[오픈 알림] ' + item) + '&body=' + encodeURIComponent(body);
      fallback.hidden = false;
    }
  });
})();

/* ── 1 + 4 쇼케이스: 위 메인 1개(2분할) + 아래 대기 4개(2×2) ──
   추후 상품 등록 시: 각 게이트의 video(개별 MP4 URL)·poster·photo·mode('buy')·buyUrl만 채우면 됩니다. */
(function () {
  'use strict';
  var CROWN_SVG = '<svg class="coming-crown" viewBox="0 0 64 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M6 32L3 10l15 9L32 4l14 15 15-9-3 22z"/><path d="M6 32h52"/><circle cx="32" cy="4" r="2.4" fill="currentColor" stroke="none"/><circle cx="3" cy="10" r="1.9" fill="currentColor" stroke="none"/><circle cx="61" cy="10" r="1.9" fill="currentColor" stroke="none"/></svg>';

  var F = {
@@F_OBJECT@@
  };
  var CURRENT_DEFAULT = 1;
  var current = CURRENT_DEFAULT, view = 'video';

  var showMainEl = document.getElementById('showMain');
  var stage = document.getElementById('mediaStage');
  var gateTabs = document.getElementById('gateTabs');
  var bundleBox = document.getElementById('bundleBox');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.mt-btn'));
  if (!showMainEl || !stage || !gateTabs) return;

  var elChip = document.getElementById('mainChip'), elName = document.getElementById('mainName'), elLine = document.getElementById('mainLine');
  var elPrice = document.getElementById('mainPrice'), elSub = document.getElementById('mainSub'), elBadge = document.getElementById('mainBadge');
  var mainCta = document.getElementById('mainCta'), dockName = document.getElementById('dockName'), dockPrice = document.getElementById('dockPrice'), dockCta = document.getElementById('dockCta');

  function comingCard(d) {
    var box = document.createElement('div');
    box.className = 'coming';
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', 'COMING SOON · ' + d.gate + ' — ' + (view === 'video' ? '17초 CF 영상 준비 중' : '실물 사진 준비 중'));
    box.innerHTML = '<span class="coming-watermark" aria-hidden="true"></span>' + CROWN_SVG +
      '<p class="coming-kicker"></p><span class="coming-orn" aria-hidden="true"></span>' +
      '<p class="coming-label"></p><p class="coming-desc">공식 제휴사 입점 확정 후 가장 먼저 공개됩니다</p>';
    box.querySelector('.coming-watermark').textContent = d.no;
    box.querySelector('.coming-kicker').textContent = 'COMING SOON · ' + d.gate;
    box.querySelector('.coming-label').textContent = view === 'video' ? '17초 CF 영상 준비 중' : '실물 사진 준비 중';
    return box;
  }

  function renderMedia() {
    var d = F[current];
    stage.innerHTML = '';
    if (view === 'video' && d.video) {
      var v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.preload = 'metadata';
      v.setAttribute('playsinline', '');
      if (d.poster) v.poster = d.poster;
      v.setAttribute('aria-label', d.name + ' 17초 CF 영상');
      var s = document.createElement('source'); s.src = d.video; s.type = 'video/mp4'; v.appendChild(s);
      stage.appendChild(v);
    } else if (view === 'photo' && d.photo) {
      var img = document.createElement('img');
      img.src = d.photo; img.alt = d.name + ' 실물 사진'; img.loading = 'lazy'; img.decoding = 'async';
      stage.appendChild(img);
    } else {
      stage.appendChild(comingCard(d));
    }
  }

  function syncTabs() {
    tabs.forEach(function (b) {
      var on = b.getAttribute('data-view') === view;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function setMain(id) {
    var d = F[id]; if (!d) return;
    elChip.textContent = d.chip;
    elName.textContent = d.name;
    elLine.textContent = d.line;
    elPrice.textContent = d.price;
    elSub.textContent = d.sub;
    elBadge.textContent = d.mode === 'buy' ? '바로 구매' : '오픈 알림';
    mainCta.setAttribute('data-mode', d.mode === 'buy' ? 'buy' : 'notify');
    mainCta.innerHTML = (d.mode === 'buy' ? '바로 구매하기' : '결제 0원 · 오픈 알림 예약') + ' <span aria-hidden="true">→</span>';
    showMainEl.classList.toggle('is-coming', d.mode !== 'buy');
    if (bundleBox) bundleBox.classList.toggle('is-mini', d.mode !== 'buy');
    if (dockName) dockName.textContent = d.short;
    if (dockPrice) dockPrice.textContent = d.price;
    if (dockCta) dockCta.textContent = d.mode === 'buy' ? '바로 구매' : '오픈 알림';
    renderMedia();
  }

  function gateTab(id) {
    var d = F[id];
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'gate-tab';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('data-gate', String(id));
    btn.setAttribute('aria-label', d.gate + ' — ' + d.name + ' — 위 쇼케이스로 보기');
    btn.innerHTML = '<span class="gt-top">GATE</span><span class="gt-no"></span><span class="gt-state"></span>';
    btn.querySelector('.gt-no').textContent = d.no;
    btn.querySelector('.gt-state').textContent = d.mode === 'buy' ? d.price : 'COMING SOON';
    return btn;
  }

  function renderTabs() {
    if (!gateTabs.children.length) {
      [1, 2, 3, 4, 5].forEach(function (id) { gateTabs.appendChild(gateTab(id)); });
    }
    Array.prototype.forEach.call(gateTabs.children, function (t) {
      var on = Number(t.getAttribute('data-gate')) === current;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
      t.classList.toggle('on', on);
    });
  }

  function renderAll() {
    setMain(current);
    renderTabs();
  }

  function switchGate(id) {
    if (!F[id] || id === current) return;
    var prev = current;
    current = id; view = 'video'; syncTabs();
    renderAll();
    var rect = showMainEl.getBoundingClientRect();
    if (rect.top < 0 || rect.top > window.innerHeight * 0.55) {
      try { showMainEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { showMainEl.scrollIntoView(); }
    }
    var activeTab = gateTabs.querySelector('[data-gate="' + id + '"]');
    if (activeTab) { try { activeTab.focus({ preventScroll: true }); } catch (e) {} }
    if (window.gtag) { try { gtag('event', 'showcase_switch', { gate: id, previous: prev }); } catch (e) {} }
  }

  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('data-view');
      if (v === view) return;
      view = v; syncTabs(); renderMedia();
      if (window.gtag) { try { gtag('event', 'media_toggle', { view: view, gate: current }); } catch (e) {} }
    });
  });

  gateTabs.addEventListener('click', function (ev) {
    var btn = ev.target.closest ? ev.target.closest('.gate-tab') : null;
    if (!btn) return;
    switchGate(Number(btn.getAttribute('data-gate')));
  });
  gateTabs.addEventListener('keydown', function (ev) {
    var cur = gateTabs.querySelector('.gate-tab[aria-selected="true"]');
    if (!cur) return;
    var ids = [1, 2, 3, 4, 5], idx = ids.indexOf(current), next = null;
    if (ev.key === 'ArrowRight') next = ids[(idx + 1) % ids.length];
    else if (ev.key === 'ArrowLeft') next = ids[(idx - 1 + ids.length) % ids.length];
    else if (ev.key === 'Home') next = ids[0];
    else if (ev.key === 'End') next = ids[ids.length - 1];
    if (next == null) return;
    ev.preventDefault();
    switchGate(next);
  });

  if (mainCta) mainCta.addEventListener('click', function () {
    var d = F[current];
    if (window.gtag) { try { gtag('event', 'notify_click', { item: d.notify, where: 'main' }); } catch (e) {} }
    if (d.mode === 'buy' && d.buyUrl) { window.location.href = d.buyUrl; return; }
    if (window.seOpenReserve) window.seOpenReserve(d.notify, d.key);
  });
  if (dockCta) dockCta.addEventListener('click', function () {
    var d = F[current];
    if (window.gtag) { try { gtag('event', 'notify_click', { item: d.notify, where: 'dock' }); } catch (e) {} }
    if (d.mode === 'buy' && d.buyUrl) { window.location.href = d.buyUrl; return; }
    if (window.seOpenReserve) window.seOpenReserve(d.notify, d.key);
  });

  /* 첫 CTA가 화면 밖으로 나가면 하단 고정 바 */
  var dock = document.getElementById('dock');
  if (dock && mainCta && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      var visible = entries[0] && entries[0].isIntersecting;
      dock.classList.toggle('on', !visible);
      dock.setAttribute('aria-hidden', visible ? 'true' : 'false');
    }, { rootMargin: '-10px 0px 0px 0px', threshold: 0.2 });
    io.observe(mainCta);
  }

  syncTabs();
  renderAll();
})();

/* ── 언어 선택 ── */
(function () {
  var sel = document.getElementById('langSelect');
  if (!sel) return;
  sel.addEventListener('change', function () { if (sel.value) window.location.href = sel.value; });
})();

/* ── 옛 #oneclick 링크로 들어와도 입점 안내를 놓치지 않게 ── */
window.addEventListener('hashchange', function () {
  var h = (location.hash || '').toLowerCase();
  if (h === '#oneclick' || h === '#listform' || h === '#b2b' || h === '#partner' || h === '#partner-fee') location.replace('partner/' + h);
});
</script>
<script>/* se-theme-switch — 3단계 테마 [그린 | 라이트 | 다크] · 루프 green → light → dark → green (기본: 라이트) */
(function () {
  var root = document.documentElement, KEY = 'se-theme';
  var meta = document.querySelector('meta[name="theme-color"]');
  var DEFAULT = 'light';
  var LOOP = ['green', 'light', 'dark'];
  var BG = { light: '#F4ECE0', green: '#E8F5EE', dark: '#0A192F' };
  function norm(t) { return (t === 'light' || t === 'green' || t === 'dark') ? t : DEFAULT; }
  function paint(t) {
    t = norm(t);
    root.setAttribute('data-theme', t);
    if (meta) meta.setAttribute('content', BG[t]);
    var list = document.querySelectorAll('[data-se-theme]');
    for (var i = 0; i < list.length; i++) {
      list[i].setAttribute('aria-pressed', list[i].getAttribute('data-se-theme') === t ? 'true' : 'false');
    }
    return t;
  }
  var list = document.querySelectorAll('[data-se-theme]');
  for (var i = 0; i < list.length; i++) {
    list[i].addEventListener('click', function () {
      var t = paint(this.getAttribute('data-se-theme'));
      try { localStorage.setItem(KEY, t); } catch (e) {}
      if (window.gtag) { try { gtag('event', 'theme_switch', { theme: t, page: 'deals' }); } catch (e) {} }
    });
  }
  var grp = document.querySelector('.theme-switch');
  if (grp) grp.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var cur = norm(root.getAttribute('data-theme'));
    var idx = LOOP.indexOf(cur) + (e.key === 'ArrowRight' ? 1 : LOOP.length - 1);
    var t = paint(LOOP[idx % LOOP.length]);
    try { localStorage.setItem(KEY, t); } catch (err) {}
    var b = document.querySelector('[data-se-theme="' + t + '"]');
    if (b) b.focus();
    e.preventDefault();
  });
  paint(root.getAttribute('data-theme') || DEFAULT);
})();
</script>
<script src="/config/se-track.js" defer></script>
<script src="/config/se-chat.js" defer></script>
<script src="/config/se-viral-loop.js" defer></script>
</body>
</html>
'''

def build_feed_xml(data, currency="KRW"):
    now_rfc = datetime.now(KST).strftime("%a, %d %b %Y %H:%M:%S %z")
    live = data.get("mode", "standby") == "live"
    # 타임딜 오픈 보류(hold) 중에는 구매 불가 상태 — 피드·JSON-LD 모두 out_of_stock
    hold = _td_on(data) and bool((data.get("timedeal") or {}).get("hold"))
    items = []
    for s in data.get("slots", []):
        if not s.get("active") or not live:
            continue
        if currency == "USD" and not s.get("global_shipping"):
            continue
        loc = s["i18n"]["ko"] if currency == "KRW" else s["i18n"]["en"]
        price_val = f'{int(s["price_krw"])} KRW' if currency == "KRW" else f'{s["price_usd"]:.2f} USD'
        if currency == "KRW":
            link = f'https://shortsevolve.com/deals/{s["slug"]}/'
        else:
            _main_td = (data.get("timedeal") or {}).get("id")
            _anchor = '' if s.get("id") == _main_td else ('#deal2' if s.get("id") == 'SE-TD-02' else '#deal3')
            link = 'https://shortsevolve.com/deals/en/' + _anchor
        gtin_block = f'      <g:gtin>{esc(s["gtin"])}</g:gtin>\n' if s.get("gtin") else '      <g:identifier_exists>no</g:identifier_exists>\n'
        brand = _brand_name(data, s)
        brand_block = f'      <g:brand>{esc(brand)}</g:brand>\n' if brand else ''
        avail = "out_of_stock" if hold else _offer_availability(s)
        avail_date = ''
        if avail == "preorder" and s.get("availability_date"):
            avail_date = f'      <g:availability_date>{esc(s["availability_date"])}</g:availability_date>\n'
        items.append(f'''    <item>
      <g:id>{esc(s["id"])}</g:id>
      <title>{esc(loc["title"])}</title>
      <description>{esc(loc["line"])}</description>
      <link>{esc(link)}</link>
      <g:image_link>{esc(s["image"])}</g:image_link>
      <g:price>{esc(price_val)}</g:price>
      <g:availability>{esc(avail)}</g:availability>
{avail_date}      <g:condition>new</g:condition>
{brand_block}{gtin_block}      <g:adult>no</g:adult>
    </item>''')

    title = "에볼브 게이트 (Evolve Gate) · 쇼츠 에볼브" if currency == "KRW" else "EVOLVE GATE · Global One-Deal Showroom"
    link = "https://shortsevolve.com/deals/" if currency == "KRW" else "https://shortsevolve.com/deals/en/"
    body = "\n".join(items) if items else "    <!-- 공식 제휴사 상품 계약 확정 후 자동 생성 · mode=live && active=true 슬롯만 게시 -->"
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>{esc(title)}</title>
    <link>{esc(link)}</link>
    <description>Evolve Gate Automated Showroom Feed ({currency})</description>
    <lastBuildDate>{now_rfc}</lastBuildDate>
{body}
  </channel>
</rss>
'''


def build_rotation_manifest(data):
    rot = data.get("rotation") or {}
    slots = data.get("slots", [])
    return {
        "generated_at": datetime.now(KST).isoformat(timespec="seconds"),
        "mode": data.get("mode", "standby"),
        "company_id": (data.get("package") or {}).get("company_id", ""),
        "company_name": (data.get("package") or {}).get("company_name", ""),
        "rotation": {
            "mode": rot.get("mode", "one_table"),
            "enabled": bool(rot.get("enabled")),
            "order": rot.get("order", []),
            "interval_days": int(rot.get("interval_days", 1)),
            "start_date": rot.get("start_date", ""),
            "timezone": rot.get("timezone", "Asia/Seoul")
        },
        "slots": [
            {
                "slot": s["slot"], "id": s["id"], "slug": s["slug"], "active": bool(s.get("active")),
                "title": {"ko": (s.get("i18n", {}).get("ko") or {}).get("title", ""),
                          "en": (s.get("i18n", {}).get("en") or {}).get("title", "")},
                "price_krw": s.get("price_krw", 0), "price_usd": s.get("price_usd", 0)
            }
            for s in slots
        ]
    }


def _cleanup_old_slot_pages(active_slugs):
    """Remove previously generated Korean slot pages that are no longer active."""
    for name in os.listdir(BASE_DIR):
        d = os.path.join(BASE_DIR, name)
        if not os.path.isdir(d) or name in RESERVED_SLUGS:
            continue
        f = os.path.join(d, "index.html")
        if os.path.isfile(f) and GENERATOR_MARK in open(f, encoding="utf-8", errors="ignore").read(4000):
            if name not in active_slugs:
                os.remove(f)
                try:
                    os.rmdir(d)
                except OSError:
                    pass


# ══════════════════════════════════════════════════════════════════════════
# 1호 72시간 타임딜 레이어 — timedeal.enabled=true 일 때 /deals/ 15개국어 + 상품 랜딩
# ══════════════════════════════════════════════════════════════════════════
TD_I18N_DIR = os.path.join(BASE_DIR, "timedeal_i18n")
_TD_I18N = {}


def _td_on(data):
    return bool((data.get("timedeal") or {}).get("enabled"))


def _td_i18n(code):
    if code not in _TD_I18N:
        p = os.path.join(TD_I18N_DIR, code + ".json")
        with open(p, "r", encoding="utf-8") as f:
            _TD_I18N[code] = json.load(f)
    return _TD_I18N[code]


def _td_fmt(s, **kw):
    out = str(s)
    for k, v in kw.items():
        out = out.replace("{" + k + "}", str(v))
    return out


TD_REVIEWS_FILE = os.path.join(BASE_DIR, "reviews.json")
_TD_REVIEWS = None


def _td_reviews():
    """실제 고객 후기·질문만 (reviews.json). 가짜 후기·허위 수치 금지 — 비어 있으면 빈 배열."""
    global _TD_REVIEWS
    if _TD_REVIEWS is None:
        try:
            with open(TD_REVIEWS_FILE, "r", encoding="utf-8") as f:
                raw = json.load(f)
            items = raw.get("reviews") if isinstance(raw, dict) else raw
            _TD_REVIEWS = [r for r in (items or []) if isinstance(r, dict) and str(r.get("text") or "").strip()]
        except Exception:
            _TD_REVIEWS = []
    return _TD_REVIEWS


def _td_short_dt(iso):
    try:
        return datetime.fromisoformat(iso).astimezone(KST).strftime("%m.%d %H:%M")
    except Exception:
        return str(iso)


TD_CSS = r"""
  /* ── 1호 72시간 타임딜 레이어 (그린·라이트·다크 공통 변수) ── */
  .td-kicker{margin:0 0 6px; font-size:10.5px; font-weight:800; letter-spacing:.18em; color:var(--gold2)}
  .td-hero h1 em{font-style:normal; color:var(--gold2)}
  .td-hero .hero-lead b{color:var(--ink); font-weight:800}
  .td-card{display:grid; grid-template-columns:minmax(0,1.02fr) minmax(0,1fr); background:var(--paper); border:1px solid var(--goldline); border-radius:26px; overflow:hidden; box-shadow:var(--shadow-lg)}
  .td-media{padding:22px; background:linear-gradient(180deg,var(--goldsoft),transparent); display:flex; align-items:center; border-inline-end:1px solid var(--goldline); min-width:0}
  .td-media img{width:100%; height:auto; aspect-ratio:1200/630; object-fit:cover; border-radius:16px; border:1px solid var(--goldline); box-shadow:var(--shadow)}
  .td-media-wrap{position:relative; width:100%; min-width:0}
  .td-media-badge{position:absolute; left:50%; bottom:10px; transform:translateX(-50%); display:inline-flex; align-items:center; justify-content:center; width:max-content; max-width:calc(100% - 18px); padding:7px 14px; border-radius:999px; background:rgba(12,24,44,.94); color:#F8EEDB; border:1.5px solid var(--gold2); font-size:13px; font-weight:800; line-height:1.3; letter-spacing:-.01em; text-align:center; white-space:normal; overflow-wrap:anywhere; box-shadow:0 8px 22px rgba(0,0,0,.32); pointer-events:none}
  .td-body{padding:30px 34px 30px; display:flex; flex-direction:column; min-width:0}
  .td-body .body-top{display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap}
  .td-name{margin:14px 0 0; font-size:clamp(21px,2.8vw,31px); line-height:1.3; letter-spacing:-.03em; font-weight:800; color:var(--ink); text-wrap:balance}
  .td-line{margin:10px 0 0; color:var(--muted); font-size:14px; line-height:1.72}
  /* ── 1호 상품 구성 3가지 · 1만 원 구매자 업그레이드 ── */
  .td-inc{margin-top:18px; padding:20px 22px 18px; border:1px solid var(--goldline); border-radius:22px; background:linear-gradient(180deg,var(--goldsoft),var(--paper)); box-shadow:var(--shadow)}
  .td-inc .td-kicker{margin:0 0 4px}
  .td-inc-title{margin:0; font-size:clamp(17px,2.2vw,21px); font-weight:800; letter-spacing:-.02em; color:var(--ink); line-height:1.4; text-wrap:balance}
  .td-inc-list{margin:14px 0 0; padding:0; list-style:none; display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px}
  .td-inc-item{display:flex; align-items:flex-start; gap:10px; padding:14px 14px 13px; border:1px solid var(--line); border-radius:16px; background:var(--paper); min-width:0}
  .td-inc-no{flex:0 0 auto; display:inline-grid; place-items:center; width:28px; height:28px; border-radius:50%; border:1px solid var(--goldline); background:var(--goldsoft); color:var(--gold2); font-family:var(--serif); font-size:14px; font-weight:800; line-height:1; direction:ltr}
  .td-inc-txt{display:flex; flex-direction:column; gap:3px; min-width:0}
  .td-inc-txt b{font-size:14px; font-weight:800; line-height:1.42; color:var(--ink); letter-spacing:-.01em; overflow-wrap:anywhere}
  .td-inc-txt > span{font-size:11.5px; font-weight:600; line-height:1.55; color:var(--muted); overflow-wrap:anywhere}
  .td-inc-tag{display:inline-flex; align-items:center; align-self:flex-start; width:max-content; max-width:100%; min-height:20px; padding:0 8px; margin-top:2px; border-radius:999px; background:var(--coralsoft); border:1px solid rgba(196,69,44,.32); color:var(--coralink); font-size:9.5px; font-weight:800; letter-spacing:.02em; line-height:1.3; white-space:normal}
  .td-inc-up{display:flex; align-items:flex-start; flex-wrap:wrap; gap:6px 8px; margin:14px 0 0; padding:12px 14px; border:1px dashed var(--goldline); border-radius:14px; background:var(--paper); font-size:12.5px; line-height:1.65; color:var(--ink2); font-weight:600}
  .td-inc-up-k{flex:0 0 auto; display:inline-flex; align-items:center; min-height:22px; padding:0 9px; border-radius:999px; background:var(--ink); color:#F8EEDB; font-size:10px; font-weight:800; letter-spacing:.02em; white-space:nowrap}
  html[data-theme="dark"] .td-inc-up-k{background:var(--gold); color:#14110A}
  .td-inc-up-txt{flex:1 1 240px; min-width:0}
  .td-tier-up{margin-top:14px}
  @media (max-width:860px){ .td-inc-list{grid-template-columns:1fr} .td-inc{padding:16px 14px 14px} }
  .td-price-row{display:flex; align-items:flex-end; justify-content:space-between; gap:12px; margin-top:20px; padding-top:18px; border-top:1px solid var(--line); flex-wrap:wrap}
  .td-price-old{margin:0; display:flex; align-items:baseline; gap:6px; font-size:12.5px; font-weight:700; color:var(--muted2)}
  .td-price-old s{text-decoration:line-through; font-size:14px}
  .td-price-now{margin:2px 0 0; font-size:clamp(30px,4.6vw,42px); font-weight:900; letter-spacing:-.03em; color:var(--ink); line-height:1.15; font-variant-numeric:tabular-nums}
  .td-save{flex:0 0 auto; display:inline-flex; align-items:center; min-height:30px; padding:0 12px; border-radius:999px; background:var(--coralsoft); border:1px solid rgba(196,69,44,.32); color:var(--coralink); font-size:11px; font-weight:800; white-space:nowrap}
  .td-price-note{margin:6px 0 0; font-size:11.5px; font-weight:600; color:var(--muted)}
  .td-price-alt{margin:4px 0 0; font-size:11.5px; font-weight:600; color:var(--muted2)}
  .td-p2-note{margin:10px 0 0; padding:10px 12px; border:1px dashed var(--goldline); border-radius:10px; background:var(--goldsoft); font-size:11.5px; line-height:1.65; color:var(--ink2)}
  .td-card-p2 .td-media-badge{font-size:12px}
  .td-body .cta-wrap{margin-top:18px; padding-top:0}
  .td-sec{padding-top:40px}
  .td-panel{background:var(--paper); border:1px solid var(--goldline); border-radius:22px; box-shadow:var(--shadow); padding:26px 24px; min-width:0}
  .td-timer{text-align:center}
  .td-timer h2{margin:0; font-size:clamp(19px,2.5vw,26px); font-weight:800; letter-spacing:-.02em; color:var(--ink)}
  .td-timer-window{margin:6px 0 0; font-size:11.5px; font-weight:700; color:var(--muted2); letter-spacing:.02em}
  .td-timer-grid{display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; max-width:540px; margin:18px auto 0}
  .td-unit{display:flex; flex-direction:column; align-items:center; gap:2px; padding:12px 4px 10px; border-radius:16px; border:1px solid var(--goldline); background:linear-gradient(180deg,var(--goldsoft),var(--paper)); min-width:0}
  .td-num{font-variant-numeric:tabular-nums; direction:ltr; unicode-bidi:isolate}
  .td-unit .td-num{font-size:clamp(26px,5vw,40px); font-weight:900; line-height:1.05; color:var(--ink); letter-spacing:-.02em}
  .td-unit span{font-size:10.5px; font-weight:800; color:var(--gold2); letter-spacing:.06em}
  .td-progress{height:6px; max-width:540px; margin:16px auto 0; border-radius:999px; background:var(--line); overflow:hidden}
  .td-progress i{display:block; height:100%; width:0; border-radius:999px; background:linear-gradient(90deg,var(--gold2),var(--coral)); transition:width .6s ease}
  .td-now{display:inline-flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:4px 6px; margin:14px auto 0; padding:8px 14px; border-radius:999px; border:1px solid var(--goldline); background:var(--goldsoft); font-size:12px; font-weight:700; color:var(--ink2)}
  .td-now i{width:6px; height:6px; border-radius:50%; background:var(--coral); box-shadow:0 0 0 3px var(--coralsoft)}
  .td-now b{color:var(--ink); font-weight:800}
  .td-ended{margin:14px 0 0; font-size:13px; font-weight:700; color:var(--coralink)}
  .td-timer.is-ended .td-timer-grid{opacity:.5}
  .td-days{display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px}
  .td-day{position:relative; display:flex; flex-direction:column; gap:4px; padding:18px 16px 16px; border:1px solid var(--line); border-radius:18px; background:var(--paper); box-shadow:var(--shadow); min-width:0}
  .td-day.is-now{border-color:var(--gold2); background:linear-gradient(180deg,var(--goldsoft),var(--paper)); box-shadow:0 0 0 1px var(--goldline),var(--shadow)}
  .td-day-top{display:flex; align-items:center; justify-content:space-between; gap:8px}
  .td-day-no{font-size:12px; font-weight:800; letter-spacing:.08em; color:var(--gold2)}
  .td-now-chip{display:inline-flex; align-items:center; min-height:22px; padding:0 8px; border-radius:999px; background:var(--coral); color:#fff; font-size:9.5px; font-weight:800; letter-spacing:.04em; white-space:nowrap}
  .td-day-rule{margin:6px 0 0; font-size:15px; font-weight:800; line-height:1.45; color:var(--ink); text-wrap:balance}
  .td-day-date{margin:2px 0 0; font-size:11.5px; font-weight:600; color:var(--muted2); letter-spacing:.01em}
  .td-tiers{display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:12px}
  .td-tier{display:flex; flex-direction:column; gap:8px; padding:20px 18px; border:1px solid var(--line); border-radius:18px; background:var(--paper); box-shadow:var(--shadow); min-width:0}
  .td-tier:first-child{border-color:var(--gold2); background:linear-gradient(180deg,var(--goldsoft),var(--paper))}
  .td-tier-top{display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap}
  .td-tier-label{display:inline-flex; align-items:center; min-height:26px; padding:0 11px; border-radius:999px; background:var(--ink); color:#F8EEDB; font-size:11px; font-weight:800; letter-spacing:.04em}
  /* 그린·다크 테마: --ink가 밝은 색(#F4F7FB)이라 배지 글자가 묻힘 → 골드 배경 + 다크 글자(그린 11.4:1 · 다크 9.0:1) */
  html[data-theme="dark"] .td-tier-label{background:var(--gold); color:#14110A}
  .td-tier-range{font-size:11.5px; font-weight:800; color:var(--gold2)}
  .td-tier-perks{margin:2px 0 0; padding:0; list-style:none; display:flex; flex-direction:column; gap:6px}
  .td-tier-perks li{position:relative; padding-inline-start:20px; font-size:13px; font-weight:700; line-height:1.55; color:var(--ink2)}
  .td-tier-perks li::before{content:"✓"; position:absolute; inset-inline-start:0; top:0; font-size:12px; font-weight:900; color:var(--gold2)}
  .td-pay{display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:14px; align-items:stretch}
  .td-pay-desc{margin:0; font-size:13.5px; line-height:1.75; color:var(--ink2)}
  .td-pay-price{display:flex; align-items:baseline; flex-wrap:wrap; gap:6px 10px; margin:16px 0 0; padding-top:14px; border-top:1px solid var(--line)}
  .td-pay-price span{font-size:11.5px; font-weight:800; color:var(--gold2); letter-spacing:.04em}
  .td-pay-price b{font-size:28px; font-weight:900; letter-spacing:-.02em; color:var(--ink); font-variant-numeric:tabular-nums}
  .td-pay-price s{font-size:13px; color:var(--muted2)}
  .td-pay .btn{margin-top:16px}
  .td-flow{display:flex; flex-direction:column}
  .td-flow-list{margin:12px 0 0; padding:0; list-style:none; display:flex; flex-direction:column; gap:10px}
  .td-flow-list li{display:flex; align-items:center; gap:10px; padding:12px; border:1px solid var(--line); border-radius:14px; background:var(--paper); min-width:0}
  .td-flow-n{flex:0 0 auto; display:inline-grid; place-items:center; width:26px; height:26px; border-radius:50%; background:var(--goldsoft); border:1px solid var(--goldline); color:var(--gold2); font-size:12px; font-weight:900; line-height:1; direction:ltr}
  .td-flow-list b{font-size:13px; font-weight:800; line-height:1.45; color:var(--ink); overflow-wrap:anywhere}
  .td-flow .td-note{margin-top:12px}

  /* ── 타임딜 신청 모달 ── */
  .td-field{display:block; margin-top:10px; min-width:0}
  .td-field > span{display:block; margin:0 0 4px; font-size:11.5px; font-weight:800; color:var(--ink2)}
  .td-field input{width:100%; min-height:46px; padding:11px 13px; border:1px solid var(--line); border-radius:11px; font:inherit; font-size:14px; background:var(--paper); color:var(--ink)}
  .td-field.has-error input{border-color:var(--danger); box-shadow:0 0 0 3px rgba(179,38,30,.12)}
  .td-check{display:flex; align-items:flex-start; gap:8px; margin-top:12px; font-size:11px; line-height:1.6; color:var(--muted)}
  .td-check input{width:18px; height:18px; margin:1px 0 0; flex:0 0 auto; accent-color:var(--coral)}
  .td-check b{color:var(--coralink)}
  .td-grp-lbl{margin:14px 0 0; font-size:10.5px; font-weight:800; letter-spacing:.08em; color:var(--gold2); display:flex; align-items:center; gap:6px}
  .td-grp-lbl span{display:inline-flex; align-items:center; min-height:18px; padding:0 7px; border-radius:999px; background:var(--goldsoft); border:1px solid var(--goldline); color:var(--ink2); font-size:9.5px; font-weight:800; letter-spacing:0}
  .td-grid{display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:0 10px; margin-top:2px}
  .td-grid .td-field{margin-top:10px}
  .td-grid .td-span{grid-column:1/-1}
  .td-field select{width:100%; min-height:46px; margin:6px 0 0; padding:11px 34px 11px 13px; border:1px solid var(--line); border-radius:11px; font:inherit; font-size:14px; background-color:var(--paper); color:var(--ink); appearance:none; -webkit-appearance:none; background-image:linear-gradient(45deg,transparent 50%,var(--muted) 50%),linear-gradient(135deg,var(--muted) 50%,transparent 50%); background-position:calc(100% - 18px) 20px,calc(100% - 13px) 20px; background-size:5px 5px,5px 5px; background-repeat:no-repeat}
  .td-field select:focus{outline:none; border-color:var(--gold2); box-shadow:0 0 0 3px rgba(var(--gold-rgb),.16)}
  .td-field.has-error select{border-color:var(--danger); box-shadow:0 0 0 3px rgba(179,38,30,.12)}
  .td-more{margin-top:14px; border:1px solid var(--line); border-radius:14px; background:var(--goldsoft)}
  .td-more > summary{list-style:none; cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:8px; min-height:48px; padding:10px 13px; font-size:12.5px; font-weight:800; color:var(--ink); border-radius:14px}
  .td-more > summary::-webkit-details-marker{display:none}
  .td-more > summary::after{content:"+"; flex:0 0 auto; width:22px; height:22px; display:grid; place-items:center; border-radius:50%; background:var(--paper); border:1px solid var(--goldline); color:var(--gold2); font-size:13px; font-weight:900; line-height:1}
  .td-more[open] > summary::after{content:"-"}
  .td-more > summary em{font-style:normal; font-weight:700; font-size:10.5px; color:var(--muted)}
  .td-more-body{padding:0 13px 14px}
  .td-more-note{margin:0 0 2px; font-size:11px; line-height:1.6; color:var(--muted)}
  .td-links-lbl{margin:12px 0 0; font-size:10.5px; font-weight:800; letter-spacing:.04em; color:var(--ink2)}
  .td-note{margin:10px 0 0; padding:8px 10px; border-radius:10px; border:1px dashed var(--goldline); background:var(--paper); font-size:10.5px; line-height:1.55; color:var(--muted)}
  .td-hold-note{margin:10px 0 0; padding:10px 12px; border-radius:12px; border:1px solid var(--goldline); background:var(--goldsoft); font-size:11.5px; line-height:1.6; color:var(--ink2)}
  .td-hold-note b{display:block; margin-top:3px; color:var(--coralink); font-weight:800}
  .td-hold-note[hidden]{display:none}
  .panel h2{margin:0; padding-inline-end:40px; font-size:20px; line-height:1.35; letter-spacing:-.02em; font-weight:800; color:var(--ink)}
  .panel .modal-desc{margin:8px 0 0; font-size:12.5px; line-height:1.7; color:var(--muted)}
  .panel .panel-kicker{margin:0 0 6px; font-size:10px; font-weight:800; letter-spacing:.16em; color:var(--gold2)}
  .panel .mark{margin:0 0 6px; width:38px; height:38px; display:grid; place-items:center; border-radius:50%; background:var(--goldsoft); color:var(--gold2); font-weight:900}
  .panel .btn{margin-top:14px; width:100%}
  .btn[disabled], .btn:disabled, button[disabled]{opacity:.55; cursor:not-allowed; box-shadow:none}
  .btn[disabled]:hover, .btn:disabled:hover{background:var(--ink); color:#F8EEDB; transform:none}
  html[data-theme="dark"] .btn[disabled]:hover, html[data-theme="dark"] .btn:disabled:hover{background:linear-gradient(180deg,var(--gold2),var(--gold)); color:#14110A}
  /* ── 실제 체험 샘플 갤러리 — 샘플 A·B·C 프리셋 탭 · 체험 버튼 · 5초 3D 모션 로고 모달 ── */
  .td-gallery-head{display:flex; align-items:baseline; justify-content:space-between; flex-wrap:wrap; gap:2px 12px; margin:26px 0 10px}
  .td-gallery-head .td-kicker{margin:0}
  .td-gallery-note{margin:0; font-size:11.5px; font-weight:600; color:var(--muted2); line-height:1.55}
  .td-presets{display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin:0 0 12px}
  .td-preset{display:flex; flex-direction:column; align-items:flex-start; gap:2px; min-width:0; min-height:54px; padding:9px 12px; border:1px solid var(--line); border-radius:14px; background:var(--paper); color:var(--ink); font:inherit; text-align:start; cursor:pointer; transition:border-color .16s ease, background-color .16s ease}
  .td-preset:hover{border-color:var(--gold2)}
  .td-preset .td-preset-k{font-size:10px; font-weight:800; letter-spacing:.04em; color:var(--gold2)}
  .td-preset b{font-size:12px; font-weight:800; line-height:1.35; color:var(--ink); overflow-wrap:anywhere}
  .td-preset.is-on{border-color:var(--gold2); background:linear-gradient(180deg,var(--goldsoft),var(--paper)); box-shadow:0 0 0 1px var(--goldline)}
  .td-gallery{display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px}
  .td-shot{margin:0; min-width:0; display:flex; flex-direction:column; gap:8px}
  .td-shot-frame{position:relative; display:block; width:100%; aspect-ratio:9/16; padding:0; border:1px solid var(--goldline); border-radius:20px; overflow:hidden; background:var(--paper); box-shadow:var(--shadow); min-width:0; cursor:pointer; font:inherit; color:inherit; text-decoration:none}
  button.td-shot-frame{appearance:none; -webkit-appearance:none; text-align:inherit}
  .td-shot-frame img{display:block; width:100%; height:100%; object-fit:cover; object-position:top center; transition:transform .25s var(--ease)}
  .td-shot-frame:hover img{transform:scale(1.03)}
  .td-shot-frame.is-motion{background:#0C1E38}
  .td-shot-play{position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); display:grid; place-items:center; width:52px; height:52px; border-radius:50%; background:rgba(255,253,249,.92); color:#1D1A16; font-size:19px; line-height:1; box-shadow:0 10px 24px rgba(0,0,0,.28)}
  .td-shot-cta{position:absolute; left:8px; right:8px; bottom:8px; display:flex; align-items:center; justify-content:center; min-height:34px; padding:5px 8px; border-radius:10px; background:rgba(29,26,22,.9); color:#F8EEDB; font-size:10.5px; font-weight:800; line-height:1.25; text-align:center}
  .td-shot-cap{display:flex; align-items:flex-start; gap:7px; min-width:0}
  .td-shot-no{flex:0 0 auto; display:inline-grid; place-items:center; width:20px; height:20px; margin-top:1px; border-radius:50%; border:1px solid var(--goldline); background:var(--goldsoft); color:var(--gold2); font-family:var(--serif); font-size:11px; font-weight:800; line-height:1; direction:ltr}
  .td-shot-txt{display:flex; flex-direction:column; min-width:0}
  .td-shot-txt b{font-size:12.5px; font-weight:800; color:var(--ink); line-height:1.35; letter-spacing:-.01em; overflow-wrap:anywhere}
  .td-shot-txt span{font-size:10.5px; font-weight:600; color:var(--muted2); line-height:1.4; overflow-wrap:anywhere}
  .td-shot-easy{margin:0; padding:9px 11px; border:1px solid var(--goldline); border-inline-start:3px solid var(--gold2); border-radius:10px; background:var(--goldsoft); font-size:11.5px; font-weight:600; line-height:1.6; color:var(--ink2); overflow-wrap:anywhere}
  .td-shot-btn{display:flex; align-items:center; justify-content:center; width:100%; min-height:44px; padding:8px 10px; border:0; border-radius:12px; background:var(--ink); color:#F8EEDB; font:inherit; font-size:12px; font-weight:800; line-height:1.3; text-align:center; text-decoration:none; cursor:pointer; transition:background-color .16s ease}
  .td-shot-btn:hover{background:var(--coral)}
  html[data-theme="dark"] .td-shot-btn{background:linear-gradient(180deg,var(--gold2),var(--gold)); color:#14110A}
  .td-shot-frame:focus-visible, .td-shot-btn:focus-visible, .td-preset:focus-visible{outline:2px solid var(--gold2); outline-offset:2px}
  @media (min-width:601px){.td-shot-btn{margin-top:auto}}
  .td-motion-panel{width:min(420px,100%); text-align:center}
  .td-motion-panel h2{padding-inline-end:40px}
  .td-motion-panel .panel-kicker{padding-inline-end:40px}
  .td-motion-panel video{display:block; width:min(260px,100%); max-height:58vh; margin:14px auto 0; border-radius:16px; background:#0C1E38; object-fit:contain}
  .td-motion-more{margin-top:14px; padding-top:12px; border-top:1px solid var(--line)}
  .td-motion-more-lbl{margin:0; font-size:11.5px; font-weight:800; color:var(--gold2); letter-spacing:.02em}
  .td-motion-more video{width:min(150px,56%); margin-top:8px}
  .td-gallery-cta{margin-top:16px}
  /* ── 실제 고객 후기 · 질문 + 도움돼요 (가짜 후기 0건) ── */
  .td-reviews{display:grid; grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr); gap:14px; align-items:start}
  .td-review-list{min-height:180px}
  .td-review-count{margin:0; font-size:11.5px; font-weight:800; color:var(--gold2); letter-spacing:.03em}
  .td-review-empty{margin-top:14px; padding:22px 14px; border:1px dashed var(--goldline); border-radius:16px; text-align:center; background:var(--goldsoft)}
  .td-review-empty[hidden]{display:none}
  .td-review-empty-ic{display:inline-grid; place-items:center; width:44px; height:44px; border-radius:50%; background:var(--paper); border:1px solid var(--goldline); font-size:18px; color:var(--gold2)}
  .td-review-empty b{display:block; margin-top:10px; font-size:15px; font-weight:800; color:var(--ink)}
  .td-review-empty p{margin:4px 0 0; font-size:12.5px; font-weight:700; color:var(--muted)}
  .td-review-card{padding:14px 14px 12px; margin-top:10px; border:1px solid var(--line); border-radius:16px; background:var(--paper); min-width:0}
  .td-review-meta{display:flex; align-items:center; flex-wrap:wrap; gap:6px 8px; min-width:0}
  .td-review-type{display:inline-flex; align-items:center; min-height:22px; padding:0 8px; border-radius:999px; background:var(--goldsoft); border:1px solid var(--goldline); color:var(--gold2); font-size:10.5px; font-weight:800}
  .td-review-meta b{font-size:12.5px; font-weight:800; color:var(--ink); overflow-wrap:anywhere}
  .td-review-date{font-size:11px; font-weight:600; color:var(--muted2)}
  .td-review-text{margin:8px 0 0; font-size:13px; line-height:1.65; color:var(--ink2); white-space:pre-wrap; overflow-wrap:anywhere}
  .td-review-like{display:inline-flex; align-items:center; gap:6px; margin-top:10px; min-height:40px; padding:0 12px; border:1px solid var(--goldline); border-radius:999px; background:var(--paper); color:var(--ink); font:inherit; font-size:12px; font-weight:800; cursor:pointer}
  .td-review-like:hover{border-color:var(--gold2); color:var(--gold2)}
  .td-review-like.is-on{border-color:var(--gold2); background:var(--goldsoft); color:var(--gold2)}
  .td-review-like-n{font-variant-numeric:tabular-nums; direction:ltr}
  .td-review-form-title{margin:0; font-size:17px; font-weight:800; color:var(--ink)}
  .td-review-form-note{margin:6px 0 0; font-size:12px; line-height:1.6; color:var(--muted)}
  .td-review-types{display:flex; gap:8px; margin-top:12px; flex-wrap:wrap}
  .td-review-types label{display:inline-flex; align-items:center; gap:6px; min-height:44px; padding:0 12px; border:1px solid var(--line); border-radius:999px; background:var(--paper); font-size:12.5px; font-weight:800; color:var(--ink2); cursor:pointer}
  .td-review-types input{width:18px; height:18px; accent-color:var(--coral)}
  .td-review-types label:has(input:checked){border-color:var(--gold2); background:var(--goldsoft); color:var(--ink)}
  .td-review-form-wrap textarea{width:100%; min-height:110px; padding:11px 13px; border:1px solid var(--line); border-radius:11px; font:inherit; font-size:14px; line-height:1.55; background:var(--paper); color:var(--ink); resize:vertical}
  .td-review-form-wrap textarea:focus{outline:none; border-color:var(--gold2); box-shadow:0 0 0 3px rgba(var(--gold-rgb),.16)}
  .td-review-form-wrap .td-field.has-error textarea{border-color:var(--danger); box-shadow:0 0 0 3px rgba(179,38,30,.12)}
  .td-review-done{margin:12px 0 0; padding:10px 12px; border-radius:12px; border:1px solid var(--goldline); background:var(--goldsoft); font-size:12.5px; font-weight:800; color:var(--ink)}
  .td-review-done[hidden]{display:none}
  .td-fallback{margin-top:10px; display:flex; flex-direction:column; gap:6px}
  .td-fallback a{display:inline-flex; align-items:center; justify-content:center; min-height:44px; padding:0 12px; border:1px solid var(--line); border-radius:12px; background:var(--paper); font-size:12.5px; font-weight:800; color:var(--ink)}
  .biz{margin:14px 0 0; font-size:11px; line-height:1.7; color:var(--muted2)}
  .biz b{color:var(--muted); font-weight:700}
  html[dir="rtl"] .td-hero .hero-kicker{flex-direction:row-reverse}
  html[dir="rtl"] .td-timer-window, html[dir="rtl"] .td-day-date{text-align:center}

  @media (max-width:860px){
    .td-card{grid-template-columns:1fr}
    .td-media{border-inline-end:0; border-bottom:1px solid var(--goldline); padding:16px 16px 18px}
    .td-body{padding:22px 20px 24px}
    .td-days{grid-template-columns:1fr}
    .td-pay{grid-template-columns:1fr}
    .td-reviews{grid-template-columns:1fr}
    .td-panel{padding:20px 16px}
    .td-sec{padding-top:30px}
    .td-timer-grid{gap:6px}
    .td-unit{padding:10px 2px 8px; border-radius:12px}
    .td-unit span{font-size:9px; letter-spacing:0}
    .td-save{min-height:26px; font-size:10px; padding:0 9px}
    .td-now{font-size:11px; padding:7px 11px}
    .td-day-rule{font-size:14px}
    .td-tier{padding:16px 14px}
    .td-gallery-head{margin:20px 0 10px}
    .td-gallery-note{font-size:10.5px; line-height:1.45}
    .td-presets{grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px}
    .td-preset{padding:8px 9px}
    .td-preset .td-preset-k{font-size:9.5px}
    .td-preset b{font-size:11px}
    .td-shot-cap{gap:4px}
    .td-shot-no{width:16px; height:16px; font-size:8.5px}
  }
  @media (max-width:600px){
    .td-gallery{grid-template-columns:1fr; gap:12px}
    .td-shot{display:grid; grid-template-columns:136px minmax(0,1fr); grid-template-areas:"frame cap" "frame btn"; column-gap:14px; row-gap:8px; align-items:center; padding:12px; border:1px solid var(--line); border-radius:18px; background:var(--paper); box-shadow:var(--shadow)}
    .td-shot:has(> .td-shot-easy){grid-template-areas:"frame cap" "frame btn" "easy easy"}
    .td-shot-easy{grid-area:easy; padding:10px 11px; font-size:12.5px; line-height:1.6}
    .td-shot-frame{grid-area:frame; aspect-ratio:9/16; border-radius:14px; align-self:start}
    .td-shot-cap{grid-area:cap; align-self:end}
    .td-shot-btn{grid-area:btn; align-self:start; min-height:50px; font-size:14px; border-radius:14px; padding:8px 12px; box-shadow:0 8px 18px rgba(var(--gold-rgb),.22)}
    .td-shot-cta{display:flex; left:6px; right:6px; bottom:6px; min-height:30px; padding:3px 5px; font-size:10.5px; border-radius:8px}
    .td-shot-play{width:46px; height:46px; font-size:16px}
    .td-shot-txt b{font-size:15.5px; line-height:1.35; letter-spacing:-.01em}
    .td-shot-txt span{font-size:12px; line-height:1.45}
    .td-presets{grid-template-columns:1fr; gap:6px}
    .td-preset{flex-direction:row; align-items:center; justify-content:flex-start; gap:8px; min-height:50px; padding:8px 12px}
    .td-preset .td-preset-k{flex:0 0 auto; font-size:11px}
    .td-preset b{font-size:13px}
    .td-gallery-cta{margin-top:12px; min-height:54px; font-size:14.5px}
    .td-kicker, .panel-kicker{font-size:11.5px}
    .td-gallery-note{font-size:11.5px}
    .td-shot-txt span, .td-shot-cap span{font-size:12px}
    .td-unit span{font-size:11px; letter-spacing:.02em}
    .td-timer-window{font-size:12.5px}
    .td-day-date{font-size:12px}
    .td-tier-range{font-size:12px}
    .td-price-note, .td-price-alt{font-size:12px}
    .td-now{min-height:36px; font-size:12px}
    .td-gate-tab, .td-chip{min-height:44px}
    .td-now-chip{min-height:26px; font-size:10.5px}
    .td-shot-no{width:20px; height:20px; font-size:10px}
    .td-tier-label{min-height:30px; font-size:12px}
    .source-link, .td-steps-chip{min-height:44px}
    .hero-kicker{font-size:11.5px; letter-spacing:.06em}
    .hero-tag{font-size:11.5px; min-height:34px; padding:0 11px}
    .sec-idx{font-size:11.5px}
    .gate-badge{font-size:11.5px}
    .td-save{font-size:11.5px; min-height:30px; padding:0 11px}
    .td-shot-cta{font-size:11px}
    .trust-step b{font-size:11.5px}
    .dock-txt span{font-size:11.5px}
    .nav-partner{font-size:11.5px; min-height:44px; display:inline-flex; align-items:center}
    .cf-pill{font-size:8px; letter-spacing:.04em; gap:4px; padding:4px 8px; top:12px; max-width:calc(100% - 14px)}
    .glass-pill{font-size:11px}
    .foot-links a, footer a{font-size:12.5px}
  }
  /* 터치 영역 44px — 타임딜 페이지의 작은 칩·링크 공통 */
  .td-hero .hero-tag{min-height:32px}
  @media (max-width:860px){
    .hero-tag{min-height:36px}
    .theme-switch button, .theme-btn, [data-se-theme]{min-height:44px; min-width:44px}
  }
  @media (max-width:600px){
    .td-field select{font-size:16px}
    .panel select{font-size:16px}
    .td-more > summary{font-size:13px}
  }
  @media (max-width:480px){
    .td-grid{grid-template-columns:1fr}
    .td-grid .td-span{grid-column:auto}
  }
  @media (max-width:340px){
    .td-shot-txt span{display:none}
    .td-shot{grid-template-columns:80px minmax(0,1fr)}
  }

  /* ── 1222 디자인 고도화 · 단순함 정리 ──
     (1) 히어로 뱃지 3개 → 사실 한 줄 텍스트  (2) 비디오 코너 장식선 제거
     (3) 카드 안 중복 칩 제거  (4) 섹션 여백 리듬 확대  (5) 모바일 히어로 제목 위계  (6) 썸네일 중복 라벨 제거 */
  .td-hero .cf-corner{display:none}
  .td-hero .hero-tags{gap:2px 8px; margin-top:12px; max-width:100%}
  .td-hero .hero-tag{border:0; background:transparent; padding:0; min-height:0; font-size:12.5px; font-weight:700; color:var(--ink2); white-space:normal; max-width:100%; box-sizing:border-box; overflow-wrap:anywhere}
  .td-hero .hero-tag:first-child::before{display:none}
  .td-hero .hero-tag:not(:last-child)::after{content:"·"; margin-left:6px; color:var(--gold2); font-weight:800}
  .td-body .slot-tag{display:none}
  .td-body .body-top{justify-content:flex-start}
  .td-sec{padding-top:56px}
  .sec-head{margin-bottom:22px}
  @media (max-width:860px){
    .td-sec{padding-top:42px}
    .sec-head{margin-bottom:18px}
  }
  @media (max-width:600px){
    .td-hero h1{font-size:clamp(25px,6.6vw,30px)}
    .td-hero .hero-tag{font-size:12px; min-height:0; padding:0}
    .td-shot-cta{display:none}
    .td-review-like{min-height:44px; font-size:13px}
    .td-review-text{font-size:14px}
    .td-review-form-wrap textarea{font-size:16px}
    .td-flow-list b{font-size:14px}
  }
"""

TD_JS = r"""
<script>
/* ── 1호 72시간 타임딜: 24시간 먼저 써 보고 결제 · 카운트다운 · 기간별 진행 표시 · 샘플/3D 모달 · 24시간 체험 신청 · 후기/질문 ── */
(function () {
  'use strict';
  var TD = window.__SE_TD__ || {};
  var I = TD.i18n || {};
  var startMs = Date.parse(TD.start), endMs = Date.parse(TD.end);
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(s, n) { return String(s == null ? '' : s).replace('{n}', n); }
  /* 09:00 오픈 전(before)·종료 후(ended)·hold 상태에서는 예약 폼을 실제 차단한다 */
  function tdPhase() {
    if (TD.hold) return 'hold';
    var now = Date.now();
    if (!isFinite(startMs) || !isFinite(endMs)) return 'ended';
    if (now < startMs) return 'before';
    if (now >= endMs) return 'ended';
    return 'live';
  }
  function tdLockCopy(phase) {
    if (phase === 'hold') return { t: I.lock_hold_title || I.timer_hold || '', d: I.lock_hold_desc || I.hold_note || '' };
    if (phase === 'before') return { t: I.lock_before_title || I.timer_before || '', d: I.lock_before_desc || I.timer_before || '' };
    return { t: I.lock_ended_title || I.timer_ended || '', d: I.lock_ended_desc || I.ended_note || '' };
  }
  function tdShowNotice(prefix, phase) {
    var pForm = document.getElementById(prefix + 'PanelForm');
    var pDone = document.getElementById(prefix + 'PanelDone');
    var pNotice = document.getElementById(prefix + 'PanelNotice');
    var tEl = document.getElementById(prefix + 'NoticeTitle');
    var dEl = document.getElementById(prefix + 'NoticeDesc');
    var copy = tdLockCopy(phase);
    if (pForm) pForm.hidden = true;
    if (pDone) pDone.hidden = true;
    if (pNotice) pNotice.hidden = false;
    if (tEl) tEl.textContent = copy.t;
    if (dEl) dEl.textContent = copy.d;
    return pNotice;
  }

  function tdPad2(n) { return (n < 10 ? '0' : '') + n; }
  function tdFmtDate(ms) {
    var dt = new Date(ms);
    return tdPad2(dt.getMonth() + 1) + '.' + tdPad2(dt.getDate()) + ' ' + tdPad2(dt.getHours()) + ':' + tdPad2(dt.getMinutes());
  }
  /* 오픈 시점 기준 실제 날짜 동적 계산 (HOLD 중에는 상대 표기 유지) */
  if (!TD.hold && isFinite(startMs)) {
    var twEl = document.getElementById('tdTimerWindow');
    if (twEl) twEl.textContent = tdFmtDate(startMs) + ' – ' + tdFmtDate(startMs + 72 * 3600000);
    Array.prototype.forEach.call(document.querySelectorAll('.td-day'), function (el, i) {
      var dd = el.querySelector('.td-day-date');
      if (dd) dd.textContent = tdFmtDate(startMs + i * 24 * 3600000) + ' – ' + tdFmtDate(startMs + (i + 1) * 24 * 3600000);
    });
  }
  var titleEl = document.getElementById('tdTimerTitle');
  var dEl = document.getElementById('tdD'), hEl = document.getElementById('tdH'), mEl = document.getElementById('tdM'), sEl = document.getElementById('tdS');
  var prog = document.getElementById('tdProg'), nowLine = document.getElementById('tdNowLine');
  var nowDay = document.getElementById('tdNowDay'), nowRule = document.getElementById('tdNowRule');
  var endedEl = document.getElementById('tdEndedNote'), timerBox = document.getElementById('tdTimer');
  var dayCards = Array.prototype.slice.call(document.querySelectorAll('[data-td-day]'));
  var dayData = TD.days || [];

  function ruleOf(d) {
    var rv = d.revisions;
    var rev;
    if (rv == null || rv === '' || isNaN(Number(rv))) rev = I.rev_cap || '';
    else if (String(rv) === '1' && I.rev_1) rev = I.rev_1;
    else if (String(rv) === '2' && I.rev_2) rev = I.rev_2;
    else rev = fmt(I.rev_n, rv);
    return rev + ' · ' + fmt(I.delivery, d.hours);
  }
  function setActiveDay(now, state) {
    var activeN = null;
    dayCards.forEach(function (c) {
      var s = Date.parse(c.getAttribute('data-start')), e = Date.parse(c.getAttribute('data-end'));
      var on = state === 'running' && now >= s && now < e;
      c.classList.toggle('is-now', on);
      var chip = c.querySelector('.td-now-chip');
      if (chip) chip.hidden = !on;
      if (on) activeN = c.getAttribute('data-td-day');
    });
    if (activeN != null && nowLine) {
      var dd = null;
      for (var i = 0; i < dayData.length; i++) { if (String(dayData[i].n) === String(activeN)) { dd = dayData[i]; break; } }
      if (dd) {
        if (nowDay) nowDay.textContent = fmt(I.day_label, dd.n);
        if (nowRule) nowRule.textContent = ruleOf(dd);
        nowLine.hidden = false;
      }
    } else if (nowLine) { nowLine.hidden = true; }
  }
  function tick() {
    var now = Date.now();
    if (TD.hold) {
      if (titleEl) titleEl.textContent = I.timer_hold || I.timer_before;
      [dEl, hEl, mEl, sEl].forEach(function (el) { if (el) el.textContent = '--'; });
      if (prog) prog.style.width = '0%';
      if (endedEl) endedEl.hidden = true;
      setActiveDay(now, 'hold');
      return;
    }
    var state = now < startMs ? 'before' : (now >= endMs ? 'ended' : 'running');
    if (state === 'ended') {
      if (titleEl) titleEl.textContent = I.timer_ended;
      [dEl, hEl, mEl, sEl].forEach(function (el) { if (el) el.textContent = '00'; });
      if (prog) prog.style.width = '100%';
      if (endedEl) endedEl.hidden = false;
      if (timerBox) timerBox.classList.add('is-ended');
      setActiveDay(now, 'ended');
      return;
    }
    var target = state === 'before' ? startMs : endMs;
    var diff = Math.max(0, Math.floor((target - now) / 1000));
    var d = Math.floor(diff / 86400), h = Math.floor(diff % 86400 / 3600), m = Math.floor(diff % 3600 / 60), s = diff % 60;
    if (dEl) dEl.textContent = pad(d);
    if (hEl) hEl.textContent = pad(h);
    if (mEl) mEl.textContent = pad(m);
    if (sEl) sEl.textContent = pad(s);
    if (titleEl) titleEl.textContent = state === 'before' ? I.timer_before : I.timer_running;
    if (prog) prog.style.width = Math.max(0, Math.min(100, ((now - startMs) / (endMs - startMs)) * 100)).toFixed(1) + '%';
    if (endedEl) endedEl.hidden = true;
    setActiveDay(now, state);
  }
  if (isFinite(startMs) && isFinite(endMs)) { tick(); setInterval(tick, 1000); }

  /* ── 실제 체험 샘플: 샘플 A·B·C 프리셋 탭 + 5초 3D 모션 로고 모달 ── */
  var SM = TD.samples || {};
  var presetTabs = Array.prototype.slice.call(document.querySelectorAll('[data-td-preset]'));
  function setPreset(p) {
    if (!SM[p]) return;
    presetTabs.forEach(function (t) {
      var on = t.getAttribute('data-td-preset') === p;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var cl = document.getElementById('tdShotCardLink'), cb = document.getElementById('tdShotCardBtn'), ci = document.getElementById('tdShotCardImg');
    var hl = document.getElementById('tdShotHubLink'), hb = document.getElementById('tdShotHubBtn'), hi = document.getElementById('tdShotHubImg');
    if (cl) cl.setAttribute('href', SM[p].card);
    if (cb) cb.setAttribute('href', SM[p].card);
    if (ci) ci.setAttribute('src', SM[p].cardImg);
    if (hl) hl.setAttribute('href', SM[p].hub);
    if (hb) hb.setAttribute('href', SM[p].hub);
    if (hi) hi.setAttribute('src', SM[p].hubImg);
  }
  presetTabs.forEach(function (t) {
    t.addEventListener('click', function () { setPreset(t.getAttribute('data-td-preset')); });
  });
  var mModal = document.getElementById('tdMotionModal');
  if (mModal) {
    var mVideo = document.getElementById('tdMotionVideo');
    var mSample = document.getElementById('tdMotionSample');
    var openMotion = function () {
      mModal.classList.add('open');
      mModal.setAttribute('aria-hidden', 'false');
      document.documentElement.style.overflow = 'hidden';
      if (mSample) { try { mSample.pause(); mSample.currentTime = 0; } catch (e) {} }
      if (mVideo) { try { mVideo.currentTime = 0; var mp = mVideo.play(); if (mp && mp.catch) mp.catch(function () {}); } catch (e) {} }
    };
    var closeMotion = function () {
      mModal.classList.remove('open');
      mModal.setAttribute('aria-hidden', 'true');
      document.documentElement.style.overflow = '';
      if (mVideo) { try { mVideo.pause(); } catch (e) {} }
      if (mSample) { try { mSample.pause(); } catch (e) {} }
    };
    Array.prototype.forEach.call(document.querySelectorAll('[data-td-motion-open]'), function (b) { b.addEventListener('click', openMotion); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-td-motion-close]'), function (b) { b.addEventListener('click', closeMotion); });
    mModal.addEventListener('click', function (e) { if (e.target === mModal) closeMotion(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mModal.classList.contains('open')) closeMotion();
    });
  }

  /* ── 실제 고객 후기 · 질문 + 도움돼요 (가짜 후기 0건 · 데이터는 reviews.json) ── */
  var RV = Array.isArray(TD.reviews) ? TD.reviews : [];
  var rvList = document.getElementById('tdReviewItems');
  var rvEmpty = document.getElementById('tdReviewEmpty');
  var rvCount = document.getElementById('tdReviewCount');
  function rvEsc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function rvLiked(id) { try { return localStorage.getItem('se_td_like_' + id) === '1'; } catch (e) { return false; } }
  function rvRender() {
    if (rvCount) rvCount.textContent = String(I.review_count || '').replace('{n}', RV.length);
    if (rvEmpty) rvEmpty.hidden = RV.length > 0;
    if (!rvList) return;
    rvList.innerHTML = RV.map(function (r) {
      var liked = rvLiked(r.id);
      var n = Number(r.helpful || 0) + (liked ? 1 : 0);
      return '<article class="td-review-card" data-review-id="' + rvEsc(r.id) + '">' +
        '<div class="td-review-meta"><span class="td-review-type">' + rvEsc(r.type === 'question' ? I.review_type_q : I.review_type_review) + '</span>' +
        '<b>' + rvEsc(r.name || I.review_anon) + '</b><span class="td-review-date" dir="ltr">' + rvEsc(r.date || '') + '</span></div>' +
        '<p class="td-review-text">' + rvEsc(r.text || '') + '</p>' +
        '<button type="button" class="td-review-like' + (liked ? ' is-on' : '') + '" data-review-like="' + rvEsc(r.id) + '" aria-pressed="' + (liked ? 'true' : 'false') + '">' +
        (liked ? rvEsc(I.review_helpful_on) : rvEsc(I.review_helpful)) + ' <span class="td-review-like-n">' + n + '</span></button></article>';
    }).join('');
    Array.prototype.forEach.call(rvList.querySelectorAll('[data-review-like]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-review-like');
        var on = !rvLiked(id);
        try { if (on) localStorage.setItem('se_td_like_' + id, '1'); else localStorage.removeItem('se_td_like_' + id); } catch (e) {}
        if (window.gtag) { try { gtag('event', 'review_helpful', { review_id: id, on: on ? 1 : 0, code: TD.code }); } catch (e) {} }
        rvRender();
      });
    });
  }
  if (rvList) rvRender();
  var rForm = document.getElementById('tdReviewForm');
  if (rForm) {
    var rErr = document.getElementById('tdReviewErr'), rSubmit = document.getElementById('tdReviewSubmit');
    var rAgree = document.getElementById('tdReviewAgree'), rDone = document.getElementById('tdReviewDone');
    var rFallback = document.getElementById('tdReviewFallback'), rFallbackMail = document.getElementById('tdReviewFallbackMail');
    rForm.addEventListener('input', function (e) {
      if (rErr) rErr.hidden = true;
      var bx = e.target && e.target.closest ? e.target.closest('.td-field') : null;
      if (bx) bx.classList.remove('has-error');
    });
    rForm.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      if (rErr) rErr.hidden = true;
      if (rDone) rDone.hidden = true;
      var getv = function (k) { var el = rForm.elements.namedItem(k); return el && el.value ? el.value.trim() : ''; };
      var rname = getv('rname'), rcontent = getv('rcontent');
      var typeEl = rForm.querySelector('input[name="rtype"]:checked');
      var rtype = typeEl ? typeEl.value : 'review';
      if (!rcontent) {
        if (rErr) { rErr.textContent = I.review_err_content; rErr.hidden = false; }
        var cbox = rForm.elements.namedItem('rcontent');
        if (cbox) { try { cbox.closest('.td-field').classList.add('has-error'); cbox.focus(); } catch (e) {} }
        return;
      }
      if (!rAgree || !rAgree.checked) {
        if (rErr) { rErr.textContent = I.review_err_agree; rErr.hidden = false; }
        try { rAgree.focus(); } catch (e) {}
        return;
      }
      var payload = {
        _subject: '[후기·질문] ' + TD.title + ' — ' + (rname || I.review_anon),
        _gotcha: '',
        '신청 구분': 'deals 고객 후기·질문',
        '구분': rtype === 'question' ? '질문' : '후기',
        '이름': rname || I.review_anon,
        '내용': rcontent,
        '신청 위치': 'deals 후기·질문 (' + TD.code + ')',
        '개인정보 동의': '동의',
        email: '', name: rname || I.review_anon, phone: ''
      };
      rSubmit.disabled = true; rSubmit.textContent = I.review_sending;
      try {
        var res = await fetch('https://flowform.to/shortsevolve.ai@gmail.com', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload)
        });
        var out = await res.json().catch(function () { return {}; });
        if (!res.ok || String(out.success) === 'false') throw new Error('send failed');
        if (window.gtag) { try { gtag('event', 'review_submit', { type: rtype, code: TD.code }); } catch (e) {} }
        rForm.reset();
        if (rFallback) rFallback.hidden = true;
        if (rDone) rDone.hidden = false;
      } catch (e) {
        if (rErr) { rErr.textContent = I.review_err_send; rErr.hidden = false; }
        if (rFallback) rFallback.hidden = false;
        if (rFallbackMail) {
          var rbody = (rtype === 'question' ? I.review_type_q : I.review_type_review) + '\n' + (rname || '') + '\n' + rcontent;
          rFallbackMail.href = 'mailto:shortsevolve.ai@gmail.com?subject=' + encodeURIComponent('[후기·질문] ' + TD.title) + '&body=' + encodeURIComponent(rbody);
        }
      }
      rSubmit.disabled = false; rSubmit.textContent = I.review_submit;
    });
  }

  /* ── 3호 시안 확인 후 결제 신청 모달 ── */
  var modal2 = document.getElementById('tdModal2');
  if (modal2) {
    var P2 = TD.p2 || {};
    var form2 = document.getElementById('td2Form'), err2 = document.getElementById('td2Err'), submit2 = document.getElementById('td2Submit');
    var pForm2 = document.getElementById('td2PanelForm'), pDone2 = document.getElementById('td2PanelDone');
    var fallback2 = document.getElementById('td2Fallback'), fallbackMail2 = document.getElementById('td2FallbackMail');
    var agree2 = document.getElementById('td2Agree');
    var lastFocus2 = null;
    var p2Title = TD.p2title || '';
    function openModal2() {
      lastFocus2 = document.activeElement;
      var phase2 = tdPhase();
      if (TD.hold || phase2 !== 'live') {
        tdShowNotice('td2', phase2);
        if (submit2) submit2.disabled = true;
        modal2.classList.add('open');
        modal2.setAttribute('aria-hidden', 'false');
        document.documentElement.style.overflow = 'hidden';
        return;
      }
      var noticeEl2 = document.getElementById('td2PanelNotice');
      if (noticeEl2) noticeEl2.hidden = true;
      if (form2) { form2.reset(); form2.hidden = false; }
      if (pDone2) pDone2.hidden = true;
      if (pForm2) pForm2.hidden = false;
      if (err2) err2.hidden = true;
      if (fallback2) fallback2.hidden = true;
      if (submit2) { submit2.disabled = false; submit2.textContent = P2.submit || ''; }
      if (form2) Array.prototype.forEach.call(form2.querySelectorAll('.has-error'), function (el) { el.classList.remove('has-error'); });
      modal2.classList.add('open');
      modal2.setAttribute('aria-hidden', 'false');
      document.documentElement.style.overflow = 'hidden';
      setTimeout(function () { try { form2.elements.namedItem('name').focus({ preventScroll: true }); } catch (e) {} }, 60);
    }
    function closeModal2() {
      modal2.classList.remove('open');
      modal2.setAttribute('aria-hidden', 'true');
      document.documentElement.style.overflow = '';
      if (lastFocus2 && lastFocus2.focus) { try { lastFocus2.focus({ preventScroll: true }); } catch (e) {} }
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-td2-open]'), function (b) {
      b.addEventListener('click', function () {
        if (window.gtag) { try { gtag('event', 'td2_apply_click', { code: TD.code }); } catch (e) {} }
        openModal2();
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-td2-close]'), function (b) { b.addEventListener('click', closeModal2); });
    modal2.addEventListener('click', function (e) { if (e.target === modal2) closeModal2(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal2.classList.contains('open')) closeModal2(); });
    if (form2) form2.addEventListener('input', function (e) { var box = e.target.closest ? e.target.closest('.td-field') : null; if (box) box.classList.remove('has-error'); });
    if (form2) form2.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      if (err2) err2.hidden = true;
      var ph = tdPhase();
      if (TD.hold || ph !== 'live') { tdShowNotice('td2', ph); if (submit2) submit2.disabled = true; return; }
      var g2 = function (k) { var el = form2.elements.namedItem(k); return el && el.value ? el.value.trim() : ''; };
      var name = g2('name'), phone = g2('phone'), email = g2('email'), brand = g2('brand'), memo = g2('memo');
      var RE2 = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      function fail2(fieldId) {
        var box = fieldId ? document.getElementById(fieldId) : null;
        if (box) { box.classList.add('has-error'); var inp = box.querySelector('input'); if (inp) { try { inp.focus({ preventScroll: false }); } catch (e) {} } }
        if (err2) { err2.textContent = I.err_form; err2.hidden = false; }
      }
      if (!name) return fail2('td2FName');
      if (!phone) return fail2('td2FPhone');
      if (!RE2.test(email)) return fail2('td2FEmail');
      if (!agree2 || !agree2.checked) {
        if (err2) { err2.textContent = I.err_agree; err2.hidden = false; }
        if (agree2) { try { agree2.focus({ preventScroll: false }); } catch (e) {} }
        return;
      }
      var payload2 = {
        _subject: '[3호 시안 확인 신청] ' + p2Title + ' — ' + name,
        _gotcha: '',
        '신청 구분': '에볼브 게이트 3호 시안 확인 신청',
        '상품': 'SE-TD-03 ' + p2Title,
        '성함': name,
        '휴대폰 번호': phone,
        '이메일': email,
        '브랜드/업체명': brand || '-',
        '로고 참고 메모': memo || '-',
        '신청 위치': 'deals 3호 시안 확인 (' + TD.code + ')',
        '개인정보 동의': '동의',
        email: email, name: name, phone: phone
      };
      submit2.disabled = true; submit2.textContent = I.sending || '';
      try {
        var res2 = await fetch('https://flowform.to/shortsevolve.ai@gmail.com', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload2)
        });
        var out2 = await res2.json().catch(function () { return {}; });
        if (!res2.ok || String(out2.success) === 'false') throw new Error('send failed');
        if (window.gtag) { try { gtag('event', 'generate_lead', { form_id: 'deals_logo2', item: p2Title }); } catch (e) {} }
        if (pForm2) pForm2.hidden = true;
        if (pDone2) pDone2.hidden = false;
      } catch (e) {
        submit2.disabled = false; submit2.textContent = P2.submit || '';
        if (err2) { err2.textContent = I.err_send; err2.hidden = false; }
        if (fallback2) fallback2.hidden = false;
        if (fallbackMail2) {
          var body2 = 'SE-TD-02 ' + p2Title + '\n' + I.f_name + ': ' + name + '\n' + I.f_phone + ': ' + phone + '\n' + I.f_email + ': ' + email +
            '\n' + (P2.f_brand || '') + ': ' + (brand || '-') + '\n' + (P2.f_memo || '') + ': ' + (memo || '-');
          fallbackMail2.href = 'mailto:shortsevolve.ai@gmail.com?subject=' + encodeURIComponent('[3호 시안 확인 신청] ' + p2Title) + '&body=' + encodeURIComponent(body2);
        }
      }
    });
  }

  /* 신청 모달 */
  var modal = document.getElementById('tdModal');
  if (!modal) return;
  var form = document.getElementById('tdForm'), err = document.getElementById('tdErr'), submit = document.getElementById('tdSubmit');
  var pForm = document.getElementById('tdPanelForm'), pDone = document.getElementById('tdPanelDone');
  var fallback = document.getElementById('tdFallback'), fallbackMail = document.getElementById('tdFallbackMail');
  var agreeEl = document.getElementById('tdAgree');
  var lastFocus = null;

  function openModal() {
    lastFocus = document.activeElement;
    var _phase = tdPhase();
    if (TD.hold || _phase !== 'live') {
      tdShowNotice('td', _phase);
      if (submit) submit.disabled = true;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.documentElement.style.overflow = 'hidden';
      return;
    }
    var noticeEl = document.getElementById('tdPanelNotice');
    if (noticeEl) noticeEl.hidden = true;
    if (form) { form.reset(); form.hidden = false; }
    if (pDone) pDone.hidden = true;
    if (pForm) pForm.hidden = false;
    if (err) err.hidden = true;
    if (fallback) fallback.hidden = true;
    var holdNote = document.getElementById('tdHoldNote');
    if (holdNote) holdNote.hidden = true;
    if (submit) { submit.disabled = false; submit.textContent = TD.i18n.submit; }
    Array.prototype.forEach.call(form.querySelectorAll('.has-error'), function (el) { el.classList.remove('has-error'); });
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { try { form.elements.namedItem('name').focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-td-open]'), function (b) {
    b.addEventListener('click', function () {
      if (window.gtag) { try { gtag('event', 'td_apply_click', { code: TD.code }); } catch (e) {} }
      openModal();
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-td-close]'), function (b) {
    b.addEventListener('click', closeModal);
  });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });
  if (form) form.addEventListener('input', function (e) { var box = e.target.closest ? e.target.closest('.td-field') : null; if (box) box.classList.remove('has-error'); });

  if (form) form.addEventListener('submit', async function (ev) {
    ev.preventDefault();
    if (err) err.hidden = true;
    var _ph = tdPhase();
    if (TD.hold || _ph !== 'live') { tdShowNotice('td', _ph); if (submit) submit.disabled = true; return; }
    var g = function (k) { var el = form.elements.namedItem(k); return el && el.value ? el.value.trim() : ''; };
    var name = g('name'), phone = g('phone'), email = g('email'), memo = g('memo');
    var role = g('role'), brand = g('brand'), address = g('address'), kakao = g('kakao');
    var yt = g('youtube'), ig = g('instagram'), tk = g('tiktok'), fb = g('facebook'), web = g('website');
    var themeEl = form.elements.namedItem('theme');
    var theme = themeEl && themeEl.value ? themeEl.value : (I.theme_default || '');
    var RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    function fail(fieldId) {
      var box = fieldId ? document.getElementById(fieldId) : null;
      if (box) { box.classList.add('has-error'); var inp = box.querySelector('input'); if (inp) { try { inp.focus({ preventScroll: false }); } catch (e) {} } }
      if (err) { err.textContent = I.err_form; err.hidden = false; }
    }
    if (!name) return fail('tdFName');
    if (!phone) return fail('tdFPhone');
    if (!RE.test(email)) return fail('tdFEmail');
    if (!agreeEl || !agreeEl.checked) {
      if (err) { err.textContent = I.err_agree; err.hidden = false; }
      if (agreeEl) { try { agreeEl.focus({ preventScroll: false }); } catch (e) {} }
      return;
    }
    var payload = {
      _subject: TD.mailSubject + ' ' + TD.title + ' — ' + name,
      _gotcha: '',
      '신청 구분': '에볼브 게이트 1호 24시간 체험 신청',
      '상품': TD.title,
      '성함': name,
      '휴대폰 번호': phone,
      '이메일': email,
      '직함·한 줄 소개': role || '-',
      '브랜드/업체명': brand || '-',
      '사업장 주소': address || '-',
      '카카오톡/상담 링크': kakao || '-',
      '유튜브': yt || '-',
      '인스타그램': ig || '-',
      '틱톡': tk || '-',
      '페이스북': fb || '-',
      '블로그/홈페이지': web || '-',
      '희망 테마': theme || '-',
      '남기실 말': memo || '-',
      '신청 위치': 'deals 24시간 체험 신청 (' + TD.code + ')',
      '개인정보 동의': '동의',
      email: email, name: name, phone: phone
    };
    submit.disabled = true; submit.textContent = TD.i18n.sending;
    try {
      var res = await fetch('https://flowform.to/shortsevolve.ai@gmail.com', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload)
      });
      var out = await res.json().catch(function () { return {}; });
      if (!res.ok || String(out.success) === 'false') throw new Error('send failed');
      if (window.gtag) { try { gtag('event', 'generate_lead', { form_id: 'deals_timedeal', item: TD.title }); } catch (e) {} }
      if (pForm) pForm.hidden = true;
      if (pDone) pDone.hidden = false;
    } catch (e) {
      submit.disabled = false; submit.textContent = TD.i18n.submit;
      if (err) { err.textContent = I.err_send; err.hidden = false; }
      if (fallback) fallback.hidden = false;
      if (fallbackMail) {
        var body = TD.title + '\n' + I.f_name + ': ' + name + '\n' + I.f_phone + ': ' + phone + '\n' + I.f_email + ': ' + email +
          '\n' + I.f_role + ': ' + (role || '-') + '\n' + I.f_brand + ': ' + (brand || '-') + '\n' + I.f_address + ': ' + (address || '-') + '\n' + I.f_kakao + ': ' + (kakao || '-') +
          '\n' + I.links_legend + ' — ' + I.f_youtube + ': ' + (yt || '-') + ' / ' + I.f_instagram + ': ' + (ig || '-') + ' / ' + I.f_tiktok + ': ' + (tk || '-') + ' / ' + I.f_facebook + ': ' + (fb || '-') + ' / ' + I.f_website + ': ' + (web || '-') +
          '\n' + I.f_theme + ': ' + (theme || '-') + '\n' + I.f_memo + ': ' + (memo || '-');
        fallbackMail.href = 'mailto:shortsevolve.ai@gmail.com?subject=' + encodeURIComponent(TD.mailSubject + ' ' + TD.title) + '&body=' + encodeURIComponent(body);
      }
    }
  });

  /* 하단 고정 바 */
  var dock = document.getElementById('dock'), mainCta = document.getElementById('tdMainCta'), dockCta = document.getElementById('dockCta');
  if (dock && mainCta && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      var visible = entries[0] && entries[0].isIntersecting;
      dock.classList.toggle('on', !visible);
      dock.setAttribute('aria-hidden', visible ? 'true' : 'false');
    }, { rootMargin: '-10px 0px 0px 0px', threshold: 0.2 });
    io.observe(mainCta);
  }
  if (dockCta) dockCta.addEventListener('click', openModal);
})();
</script>
"""


def _td_jsonld(data, code, t, canonical):
    td = data.get("timedeal") or {}
    hold = bool(td.get("hold"))
    cur = "KRW" if code == "ko" else "USD"
    price = td.get("deal_krw") if code == "ko" else td.get("deal_usd")
    prod = {
        "@context": "https://schema.org", "@type": "Product",
        "name": t["title"], "description": t["line"],
        "image": [SITE + "/deals/assets/starter-time-deal.jpg"],
        "sku": td.get("id", "TD-01"),
        "brand": {"@type": "Brand", "name": "쇼츠 에볼브" if code == "ko" else "SHORTS EVOLVE"},
        "offers": {
            "@type": "Offer", "url": canonical, "priceCurrency": cur, "price": str(price),
            "priceValidUntil": td.get("ends_at", ""),
            "availability": "https://schema.org/OutOfStock" if hold else "https://schema.org/InStock",
            "itemCondition": "https://schema.org/NewCondition",
            "seller": {"@type": "Organization", "name": "쇼츠 에볼브" if code == "ko" else "SHORTS EVOLVE"},
        },
    }
    faq = {
        "@context": "https://schema.org", "@type": "FAQPage",
        "mainEntity": [{"@type": "Question", "name": q,
                        "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in t["faq"]],
    }
    d1 = json.dumps(prod, ensure_ascii=False, indent=2).replace("</", "<\\/")
    d2 = json.dumps(faq, ensure_ascii=False, indent=2).replace("</", "<\\/")
    return ('<script type="application/ld+json">\n' + d1 + '\n</script>\n'
            '<script type="application/ld+json">\n' + d2 + '\n</script>')


def _td_slot2(data):
    """2호 상품 슬롯(C 블록 15개국어 AI 웹 쇼룸 — 타임딜 1호가 아닌 첫 active 슬롯) — 없으면 None."""
    td = data.get("timedeal") or {}
    main_id = td.get("id")
    for s in data.get("slots", []):
        if s.get("active") and s.get("id") != main_id:
            return s
    return None


def _td_slot3(data):
    """3호 상품 슬롯(전용 로고 + 5초 3D 모션 로고) — 없으면 None."""
    td = data.get("timedeal") or {}
    main_id = td.get("id")
    rest = [s for s in data.get("slots", []) if s.get("active") and s.get("id") != main_id]
    return rest[1] if len(rest) > 1 else None


def _viral_ld_json(reviews):
    """실제 제출된 후기만 담는 Review/AggregateRating JSON-LD (가짜 후기·허위 별점 0건)."""
    items = []
    rated = []
    for i, r in enumerate(reviews or []):
        text = str(r.get("text") or r.get("reviewBody") or "").strip()
        if not text:
            continue
        rev = {"@type": "Review", "reviewBody": text,
               "author": {"@type": "Person", "name": str(r.get("name") or "Anonymous")}}
        ts = str(r.get("ts") or r.get("date") or "").strip()
        if ts[:10]:
            rev["datePublished"] = ts[:10]
        try:
            rt = int(float(r.get("rating") or 0))
        except Exception:
            rt = 0
        if 1 <= rt <= 5:
            rev["reviewRating"] = {"@type": "Rating", "ratingValue": str(rt), "bestRating": "5", "worstRating": "1"}
            rated.append(rt)
        items.append({"@type": "ListItem", "position": i + 1, "item": rev})
    graph = [{"@type": "ItemList", "name": "실제 체험 후기 (actual submitted reviews only)",
              "numberOfItems": len(items), "itemListElement": items}]
    if rated:
        graph.append({"@type": "Product", "name": "쇼츠 에볼브",
                      "aggregateRating": {"@type": "AggregateRating",
                                          "ratingValue": f"{sum(rated) / len(rated):.1f}",
                                          "reviewCount": len(rated), "bestRating": "5", "worstRating": "1"}})
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False).replace("</", "<\\/")


def _viral_block(track="general", code="ko", reviews=None):
    """무한 순환 엔진(se-viral-loop.js) 마운트 + 정직한 Review JSON-LD 컨테이너."""
    builtin = []
    for r in (reviews or []):
        t = str(r.get("text") or r.get("reviewBody") or "").strip()
        if t:
            builtin.append({"text": t, "name": str(r.get("name") or ""), "rating": r.get("rating") or 0,
                            "ts": str(r.get("ts") or r.get("date") or "")})
    btxt = json.dumps(builtin, ensure_ascii=False).replace("</", "<\\/")
    ld = _viral_ld_json(builtin)
    return (f'<div data-se-viral-loop data-track="{track}" data-lang="{code}"></div>\n'
            f'<script type="application/json" id="se-viral-builtin-reviews">{btxt}</script>\n'
            f'<script type="application/ld+json" id="se-viral-review-jsonld">{ld}</script>')


def _td_money(v, code):
    if v is None:
        return ""
    if code == "ko":
        return f"{int(round(float(v))):,}원"
    return f"${float(v):g}"


def _td2_jsonld(data, slot2, code, canonical):
    td = data.get("timedeal") or {}
    hold = bool(td.get("hold"))
    cur = "KRW" if code == "ko" else "USD"
    price = slot2.get("price_krw") if code == "ko" else slot2.get("price_usd")
    loc = (slot2.get("i18n") or {}).get(code) or (slot2.get("i18n") or {}).get("ko") or {}
    prod = {
        "@context": "https://schema.org", "@type": "Product",
        "name": loc.get("title", ""), "description": loc.get("line", ""),
        "image": [slot2.get("image", "")],
        "sku": slot2.get("id", "SE-TD-02"),
        "brand": {"@type": "Brand", "name": "쇼츠 에볼브" if code == "ko" else "SHORTS EVOLVE"},
        "offers": {
            "@type": "Offer", "url": canonical, "priceCurrency": cur, "price": str(price),
            "priceValidUntil": td.get("ends_at", ""),
            "availability": "https://schema.org/OutOfStock" if hold else "https://schema.org/InStock",
            "itemCondition": "https://schema.org/NewCondition",
            "seller": {"@type": "Organization", "name": "쇼츠 에볼브" if code == "ko" else "SHORTS EVOLVE"},
        },
    }
    return '<script type="application/ld+json">\n' + json.dumps(prod, ensure_ascii=False, indent=2).replace("</", "<\\/") + '\n</script>'


def _td2_modal_html(t, p2):
    """2호 시안 확인 후 결제 신청 모달 (15개국어 공용) — 잠금 안내 패널 포함."""
    return f'''<div class="modal" id="tdModal2" role="dialog" aria-modal="true" aria-labelledby="td2ModalTitle" aria-hidden="true">
  <div class="panel" role="document">
    <button class="panel-x" type="button" aria-label="{esc(t["close"])}" data-td2-close>✕</button>
    <div id="td2PanelNotice" hidden>
      <p class="panel-kicker">{esc(p2.get("modal_kicker", ""))}</p>
      <h2 id="td2NoticeTitle"></h2>
      <p class="modal-desc" id="td2NoticeDesc"></p>
      <button class="panel-close" type="button" data-td2-close>{esc(t["close"])}</button>
    </div>
    <div id="td2PanelForm">
      <p class="panel-kicker">{esc(p2.get("modal_kicker", ""))}</p>
      <h2 id="td2ModalTitle">{esc(p2.get("modal_title", ""))}</h2>
      <p class="modal-desc">{esc(p2.get("modal_desc", ""))}</p>
      <form id="td2Form" novalidate>
        <p class="td-grp-lbl">{esc(t["grp_req"])}<span>3</span></p>
        <div class="td-grid">
          <label class="td-field" id="td2FName"><span>{esc(t["f_name"])}</span><input name="name" type="text" maxlength="40" autocomplete="name"></label>
          <label class="td-field" id="td2FPhone"><span>{esc(t["f_phone"])}</span><input name="phone" type="tel" maxlength="24" inputmode="tel" autocomplete="tel" dir="ltr"></label>
          <label class="td-field td-span" id="td2FEmail"><span>{esc(t["f_email"])}</span><input name="email" type="email" maxlength="100" inputmode="email" autocomplete="email" dir="ltr"></label>
        </div>
        <div class="td-grid">
          <label class="td-field td-span"><span>{esc(p2.get("f_brand", ""))}</span><input name="brand" type="text" maxlength="80" autocomplete="organization"></label>
          <label class="td-field td-span"><span>{esc(p2.get("f_memo", ""))}</span><input name="memo" type="text" maxlength="160" placeholder="{esc(p2.get("memo_ph", ""))}"></label>
        </div>
        <label class="td-check"><input type="checkbox" id="td2Agree" name="agree" value="1"><span>{t["agree"]}</span></label>
        <p class="panel-err" id="td2Err" role="alert" hidden></p>
        <button class="btn" type="submit" id="td2Submit">{esc(p2.get("submit", ""))}</button>
        <div class="td-fallback" id="td2Fallback" hidden>
          <a id="td2FallbackMail" href="mailto:shortsevolve.ai@gmail.com">{esc(t["mail_btn"])}</a>
          <a href="https://ig.me/m/shortsevolve" target="_blank" rel="noopener noreferrer">{esc(t["dm_btn"])}</a>
        </div>
      </form>
    </div>
    <div id="td2PanelDone" hidden>
      <p class="mark" aria-hidden="true">✓</p>
      <h2 id="td2DoneTitle">{esc(p2.get("done_title", ""))}</h2>
      <p class="modal-desc">{esc(p2.get("done_desc", ""))}</p>
      <button class="panel-close" type="button" data-td2-close>{esc(t["close"])}</button>
    </div>
  </div>
</div>

'''


MLO_I18N = {
  "ko": {
    "title": "5초 3D 모션 로고 — 업종별 4종 쇼케이스",
    "note": "업종별 샘플 로고 4종과 모션 스타일 3종을 눌러 바로 재생해 보세요. 원하시는 스타일을 골라 예약 시 요청하시면 그대로 탑재해 드립니다.",
    "indLbl": "업종별 샘플 로고 ①~④",
    "i1": "뷰티·프리랜서",
    "i1s": "스튜디오 숨 · 로즈골드 / 웜 크림 3색",
    "i2": "카페·자영업",
    "i2s": "모먼트 로스터리 · 엠버 / 포레스트그린 3색",
    "i3": "기업·병원·전문직",
    "i3s": "도현 파트너스 · 딥네이비 / 샴페인골드 3색",
    "i4": "글로벌·럭셔리",
    "i4s": "쇼츠 에볼브 · 크리스탈 에메랄드 3색",
    "mLbl": "모션 스타일 3종",
    "m1": "360° 턴어라운드 회전",
    "m2": "고정 메탈 광택",
    "m3": "입체 등장·스파크",
    "cLbl": "내 상호 입력해 보기",
    "cPh": "예: 강남스마일치과",
    "cBtn": "3초 3D 미리보기",
    "cNote": "미리보기 속 로고가 실제로 움직이는 스타일입니다. 정식 파일(고해상도 PNG·MP4 클린본)은 신청 후 입금 확인 뒤 전달됩니다.",
    "pick": "이 스타일로 예약하기 →",
    "memo": "3D 모션 로고 희망 스타일: ",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  },
  "en": {
    "title": "5-Second 3D Motion Logo — 4 Industry Showcase",
    "note": "Tap any of the 4 industry sample logos and the 3 motion styles to play them right away. Pick the style you like and mention it when you reserve — we build it exactly that way.",
    "indLbl": "Industry sample logos ①–④",
    "i1": "Beauty · Freelancer",
    "i1s": "Studio Soom · rose gold / warm cream 3-color",
    "i2": "Café · Local business",
    "i2s": "Moment Roastery · amber / forest green 3-color",
    "i3": "Corporate · Clinic · Pro",
    "i3s": "Dohyun Partners · deep navy / champagne gold 3-color",
    "i4": "Global · Luxury",
    "i4s": "Shorts Evolve · crystal emerald 3-color",
    "mLbl": "3 motion styles",
    "m1": "360° turn-around spin",
    "m2": "Fixed metal gloss",
    "m3": "3D pop-in · sparks",
    "cLbl": "Type your brand name",
    "cPh": "e.g. Smile Dental",
    "cBtn": "3s 3D preview",
    "cNote": "The logo you see here is the actual style in motion. The official file (high-res PNG · clean MP4) is delivered after application and payment confirmation.",
    "pick": "Reserve with this style →",
    "memo": "Preferred 3D motion logo style: ",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  },
  "ja": {
    "title": "5秒3Dモーションロゴ — 業種別4種ショーケース",
    "note": "業種別サンプルロゴ4種とモーションスタイル3種を押すとすぐ再生されます。お好みのスタイルを選んでご予約時にお伝えいただければ、そのまま搭載して制作します。",
    "indLbl": "業種別サンプルロゴ ①〜④",
    "i1": "ビューティー・フリーランス",
    "i1s": "スタジオ・スム · ローズゴールド / ウォームクリーム3色",
    "i2": "カフェ・個人事業主",
    "i2s": "モーメントロースタリー · アンバー / フォレストグリーン3色",
    "i3": "企業・クリニック・専門職",
    "i3s": "ドヒョンパートナーズ · ディープネイビー / シャンパンゴールド3色",
    "i4": "グローバル・ラグジュアリー",
    "i4s": "SHORTS EVOLVE · クリスタルエメラルド3色",
    "mLbl": "モーションスタイル3種",
    "m1": "360°ターンアラウンド回転",
    "m2": "固定メタル光沢",
    "m3": "立体登場・スパーク",
    "cLbl": "自社名を入力して体験",
    "cPh": "例：江南歯科",
    "cBtn": "3秒3Dプレビュー",
    "cNote": "プレビューに映るロゴが実際に動くスタイルです。正式ファイル（高解像度PNG・クリーンMP4）はお申し込み後、入金確認後に納品します。",
    "pick": "このスタイルで予約する →",
    "memo": "希望3Dモーションロゴスタイル：",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  },
  "zh": {
    "title": "5秒3D动态Logo — 4种行业展厅",
    "note": "点击4种行业样例Logo与3种动效风格即可立即播放。选中心仪的样式，在预约时告知即可按此样式制作。",
    "indLbl": "行业样例 Logo ①~④",
    "i1": "美业·自由职业",
    "i1s": "STUDIO SOOM · 玫瑰金 / 暖奶油 3色",
    "i2": "咖啡·个体经营",
    "i2s": "MOMENT ROASTERY · 琥珀 / 森林绿 3色",
    "i3": "企业·医院·专业服务",
    "i3s": "道贤合伙人 · 深海军蓝 / 香槟金 3色",
    "i4": "全球·奢华",
    "i4s": "SHORTS EVOLVE · 水晶翡翠 3色",
    "mLbl": "3种动效风格",
    "m1": "360° 环绕旋转",
    "m2": "固定金属光泽",
    "m3": "立体登场·星光",
    "cLbl": "输入您的品牌名试试",
    "cPh": "例：微笑牙科",
    "cBtn": "3秒3D预览",
    "cNote": "预览中的 Logo 就是实际运行的动效样式。正式文件（高清PNG·干净MP4）在申请并确认到账后交付。",
    "pick": "用此样式预约 →",
    "memo": "希望3D动态Logo样式：",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  },
  "es": {
    "title": "Logo 3D animado de 5 s — muestra de 4 sectores",
    "note": "Toca cualquiera de los 4 logos de sector y los 3 estilos de movimiento para reproducirlos al instante. Elige el estilo que te guste e indícalo al reservar: lo aplicamos tal cual.",
    "indLbl": "Logos de muestra por sector ①–④",
    "i1": "Belleza · Freelance",
    "i1s": "Studio Soom · oro rosa / crema cálida (3 colores)",
    "i2": "Café · Autónomo",
    "i2s": "Moment Roastery · ámbar / verde bosque (3 colores)",
    "i3": "Empresa · Clínica · Profesional",
    "i3s": "Dohyun Partners · azul marino / oro champán (3 colores)",
    "i4": "Global · Lujo",
    "i4s": "Shorts Evolve · esmeralda cristal (3 colores)",
    "mLbl": "3 estilos de movimiento",
    "m1": "Giro 360°",
    "m2": "Brillo metálico fijo",
    "m3": "Entrada 3D · destellos",
    "cLbl": "Escribe tu nombre de marca",
    "cPh": "Ej.: Clínica",
    "cBtn": "Vista previa 3D (3 s)",
    "cNote": "El logo que ves es el estilo real en movimiento. El archivo oficial (PNG en alta resolución · MP4 limpio) se entrega tras la solicitud y la confirmación del pago.",
    "pick": "Reservar con este estilo →",
    "memo": "Estilo de logo 3D preferido: ",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  },
  "fr": {
    "title": "Logo 3D animé 5 s — vitrine 4 secteurs",
    "note": "Touchez l’un des 4 logos par secteur et les 3 styles de mouvement pour les lire immédiatement. Choisissez le style qui vous plaît et indiquez-le à la réservation : nous le réalisons exactement ainsi.",
    "indLbl": "Logos d’exemple par secteur ①–④",
    "i1": "Beauté · Freelance",
    "i1s": "Studio Soom · or rose / crème chaude (3 couleurs)",
    "i2": "Café · Indépendant",
    "i2s": "Moment Roastery · ambre / vert forêt (3 couleurs)",
    "i3": "Entreprise · Clinique · Pro",
    "i3s": "Dohyun Partners · bleu marine / or champagne (3 couleurs)",
    "i4": "Global · Luxe",
    "i4s": "Shorts Evolve · émeraude cristal (3 couleurs)",
    "mLbl": "3 styles de mouvement",
    "m1": "Rotation 360°",
    "m2": "Brillance métal fixe",
    "m3": "Apparition 3D · étincelles",
    "cLbl": "Saisissez votre nom de marque",
    "cPh": "Ex. : Clinique",
    "cBtn": "Aperçu 3D 3 s",
    "cNote": "Le logo affiché est le style réel en mouvement. Le fichier officiel (PNG haute résolution · MP4 propre) est livré après la demande et la confirmation du paiement.",
    "pick": "Réserver avec ce style →",
    "memo": "Style de logo 3D souhaité : ",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  },
  "hi": {
    "title": "5-सेकंड 3D मोशन लोगो — 4 उद्योग शोकेस",
    "note": "4 उद्योग सैंपल लोगो और 3 मोशन स्टाइल पर दबाएँ और तुरंत चलता देखें। जो स्टाइल पसंद आए उसे चुनकर आरक्षण के समय बताएँ — हम उसी में बना देंगे।",
    "indLbl": "उद्योग सैंपल लोगो ①–④",
    "i1": "ब्यूटी · फ़्रीलांसर",
    "i1s": "स्टूडियो सूम · रोज़ गोल्ड / वार्म क्रीम (3 रंग)",
    "i2": "कैफ़े · स्थानीय व्यवसाय",
    "i2s": "मोमेंट रोस्टरी · एम्बर / फ़ॉरेस्ट ग्रीन (3 रंग)",
    "i3": "कॉर्पोरेट · क्लिनिक · पेशेवर",
    "i3s": "दोह्योन पार्टनर्स · डीप नेवी / शैम्पेन गोल्ड (3 रंग)",
    "i4": "ग्लोबल · लक्ज़री",
    "i4s": "SHORTS EVOLVE · क्रिस्टल एमराल्ड (3 रंग)",
    "mLbl": "3 मोशन स्टाइल",
    "m1": "360° टर्नअराउंड घुमाव",
    "m2": "फ़िक्स्ड मेटल चमक",
    "m3": "3D उभरकर आना · चिंगारी",
    "cLbl": "अपना ब्रांड नाम लिखें",
    "cPh": "उदा. क्लिनिक",
    "cBtn": "3 सेकंड 3D प्रीव्यू",
    "cNote": "यहाँ दिख रहा लोगो असली चलता स्टाइल है। आधिकारिक फ़ाइल (हाई-रेज़ PNG · क्लीन MP4) आवेदन और भुगतान की पुष्टि के बाद दी जाती है।",
    "pick": "इसी स्टाइल से आरक्षण करें →",
    "memo": "पसंदीदा 3D मोशन लोगो स्टाइल: ",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  },
  "de": {
    "title": "5-Sekunden-3D-Bewegungslogo — 4 Branchen-Showcase",
    "note": "Tippen Sie auf eines der 4 Branchen-Logos und die 3 Bewegungsstile, um sie sofort abzuspielen. Wählen Sie Ihren Stil und nennen Sie ihn bei der Reservierung — wir setzen ihn genau so um.",
    "indLbl": "Branchen-Beispiel-Logos ①–④",
    "i1": "Beauty · Freelancer",
    "i1s": "Studio Soom · Roségold / Warmcreme (3 Farben)",
    "i2": "Café · Selbstständige",
    "i2s": "Moment Roastery · Amber / Waldgrün (3 Farben)",
    "i3": "Unternehmen · Klinik · Profis",
    "i3s": "Dohyun Partners · Tiefnavy / Champagnergold (3 Farben)",
    "i4": "Global · Luxus",
    "i4s": "Shorts Evolve · Kristallemerald (3 Farben)",
    "mLbl": "3 Bewegungsstile",
    "m1": "360°-Drehung",
    "m2": "Fixierter Metallglanz",
    "m3": "3D-Auftritt · Funken",
    "cLbl": "Eigenen Markennamen eingeben",
    "cPh": "z. B. Zahnklinik",
    "cBtn": "3s-3D-Vorschau",
    "cNote": "Das gezeigte Logo ist der echte Stil in Bewegung. Die offizielle Datei (hochauflösendes PNG · sauberes MP4) wird nach Anmeldung und Zahlungsbestätigung geliefert.",
    "pick": "Mit diesem Stil reservieren →",
    "memo": "Gewünschter 3D-Bewegungslogo-Stil: ",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  },
  "ar": {
    "title": "شعار ثلاثي الأبعاد متحرك 5 ثوانٍ — 4 نماذج حسب المجال",
    "note": "اضغط على أي من شعارات المجالات الأربعة أو أنماط الحركة الثلاثة ليعمل فورًا. اختر النمط الذي يعجبك واذكره عند الحجز — ننفذه كما هو.",
    "indLbl": "شعارات نموذجية حسب المجال ①–④",
    "i1": "تجميل · عمل حر",
    "i1s": "استوديو سوم · ذهبي وردي / كريمي دافئ (3 ألوان)",
    "i2": "مقهى · عمل محلي",
    "i2s": "مومنت روستري · عنبري / أخضر غابات (3 ألوان)",
    "i3": "شركات · عيادات · محترفون",
    "i3s": "دوهيون بارتنرز · كحلي عميق / ذهبي شامبانيا (3 ألوان)",
    "i4": "عالمي · فاخر",
    "i4s": "SHORTS EVOLVE · زمردي كريستالي (3 ألوان)",
    "mLbl": "3 أنماط حركة",
    "m1": "دوران 360°",
    "m2": "لمعة معدنية ثابتة",
    "m3": "ظهور ثلاثي الأبعاد · شرارات",
    "cLbl": "اكتب اسم علامتك",
    "cPh": "مثال: عيادتي",
    "cBtn": "معاينة ثلاثية الأبعاد 3 ثوانٍ",
    "cNote": "الشعار الظاهر هو النمط الحقيقي أثناء الحركة. يُسلَّم الملف الرسمي (PNG عالي الدقة · MP4 نظيف) بعد الطلب وتأكيد الدفع.",
    "pick": "احجز بهذا النمط →",
    "memo": "نمط الشعار ثلاثي الأبعاد المطلوب: ",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  },
  "pt": {
    "title": "Logo 3D animado de 5 s — vitrine de 4 setores",
    "note": "Toque em qualquer um dos 4 logos de setor e nos 3 estilos de movimento para reproduzi-los na hora. Escolha o estilo que gostar e informe na reserva: produzimos exatamente assim.",
    "indLbl": "Logos de amostra por setor ①–④",
    "i1": "Beleza · Freelancer",
    "i1s": "Studio Soom · ouro rosé / creme quente (3 cores)",
    "i2": "Café · Autônomo",
    "i2s": "Moment Roastery · âmbar / verde floresta (3 cores)",
    "i3": "Empresa · Clínica · Profissional",
    "i3s": "Dohyun Partners · azul-marinho / ouro champanhe (3 cores)",
    "i4": "Global · Luxo",
    "i4s": "Shorts Evolve · esmeralda cristal (3 cores)",
    "mLbl": "3 estilos de movimento",
    "m1": "Giro 360°",
    "m2": "Brilho metálico fixo",
    "m3": "Entrada 3D · faíscas",
    "cLbl": "Digite o nome da sua marca",
    "cPh": "Ex.: Clínica",
    "cBtn": "Prévia 3D de 3 s",
    "cNote": "O logo exibido é o estilo real em movimento. O arquivo oficial (PNG em alta resolução · MP4 limpo) é entregue após o pedido e a confirmação do pagamento.",
    "pick": "Reservar com este estilo →",
    "memo": "Estilo de logo 3D desejado: ",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  },
  "it": {
    "title": "Logo 3D animato di 5 s — vetrina di 4 settori",
    "note": "Tocca uno dei 4 loghi di settore e i 3 stili di movimento per riprodurli subito. Scegli lo stile che preferisci e indicalo alla prenotazione: lo realizziamo esattamente così.",
    "indLbl": "Loghi di esempio per settore ①–④",
    "i1": "Bellezza · Freelance",
    "i1s": "Studio Soom · oro rosa / crema calda (3 colori)",
    "i2": "Caffè · Piccola impresa",
    "i2s": "Moment Roastery · ambra / verde bosco (3 colori)",
    "i3": "Aziende · Cliniche · Professionisti",
    "i3s": "Dohyun Partners · blu navy / oro champagne (3 colori)",
    "i4": "Globale · Lusso",
    "i4s": "Shorts Evolve · smeraldo cristallo (3 colori)",
    "mLbl": "3 stili di movimento",
    "m1": "Rotazione 360°",
    "m2": "Lucentezza metallica fissa",
    "m3": "Ingresso 3D · scintille",
    "cLbl": "Scrivi il nome del tuo marchio",
    "cPh": "Es.: Clinica",
    "cBtn": "Anteprima 3D di 3 s",
    "cNote": "Il logo mostrato è lo stile reale in movimento. Il file ufficiale (PNG ad alta risoluzione · MP4 pulito) viene consegnato dopo la richiesta e la conferma del pagamento.",
    "pick": "Prenota con questo stile →",
    "memo": "Stile logo 3D desiderato: ",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  },
  "th": {
    "title": "โลโก้ 3D เคลื่อนไหว 5 วินาที — โชว์เคส 4 อุตสาหกรรม",
    "note": "กดโลโก้ตัวอย่างทั้ง 4 อุตสาหกรรมและสไตล์การเคลื่อนไหว 3 แบบเพื่อเล่นทันที เลือกสไตล์ที่ชอบแล้วระบุตอนจอง พร้อมทำให้ตรงตามนั้น",
    "indLbl": "โลโก้ตัวอย่างตามอุตสาหกรรม ①–④",
    "i1": "ความงาม · ฟรีแลนซ์",
    "i1s": "สตูดิโอ ซูม · โรสโกลด์ / ครีมอุ่น (3 สี)",
    "i2": "คาเฟ่ · ธุรกิจส่วนตัว",
    "i2s": "โมเมนต์ โรสเทอรี่ · อำพัน / เขียวฟอเรสต์ (3 สี)",
    "i3": "องค์กร · คลินิก · วิชาชีพ",
    "i3s": "โดฮยอน พาร์ทเนอร์ส · เนวี่เข้ม / ทองแชมเปญ (3 สี)",
    "i4": "สากล · หรูหรา",
    "i4s": "SHORTS EVOLVE · คริสตัลเอเมอรัลด์ (3 สี)",
    "mLbl": "3 สไตล์การเคลื่อนไหว",
    "m1": "หมุน 360°",
    "m2": "เงาโลหะนิ่ง",
    "m3": "โผล่ 3D · ประกาย",
    "cLbl": "พิมพ์ชื่อแบรนด์ของคุณ",
    "cPh": "เช่น ร้านคุณ",
    "cBtn": "พรีวิว 3D 3 วินาที",
    "cNote": "โลโก้ที่เห็นคือสไตล์จริงที่กำลังเคลื่อนไหว ไฟล์ทางการ (PNG ความละเอียดสูง · MP4 คลีน) ส่งมอบหลังสมัครและยืนยันการชำระแล้ว",
    "pick": "จองสไตล์นี้ →",
    "memo": "สไตล์โลโก้ 3D ที่ต้องการ: ",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  },
  "id": {
    "title": "Logo 3D bergerak 5 detik — showcase 4 industri",
    "note": "Ketuk salah satu dari 4 logo industri dan 3 gaya gerak untuk langsung memutarnya. Pilih gaya yang Anda suka dan sebutkan saat reservasi — kami buat persis seperti itu.",
    "indLbl": "Logo contoh per industri ①–④",
    "i1": "Kecantikan · Pekerja lepas",
    "i1s": "Studio Soom · rose gold / krem hangat (3 warna)",
    "i2": "Kafe · Usaha mandiri",
    "i2s": "Moment Roastery · amber / hijau hutan (3 warna)",
    "i3": "Perusahaan · Klinik · Profesional",
    "i3s": "Dohyun Partners · navy tua / emas sampanye (3 warna)",
    "i4": "Global · Mewah",
    "i4s": "Shorts Evolve · zamrud kristal (3 warna)",
    "mLbl": "3 gaya gerak",
    "m1": "Putar 360°",
    "m2": "Kilap metalik diam",
    "m3": "Muncul 3D · percikan",
    "cLbl": "Ketik nama merek Anda",
    "cPh": "mis. Klinik",
    "cBtn": "Pratinjau 3D 3 detik",
    "cNote": "Logo yang tampil adalah gaya asli yang sedang bergerak. File resmi (PNG resolusi tinggi · MP4 bersih) dikirim setelah pendaftaran dan konfirmasi pembayaran.",
    "pick": "Reservasi dengan gaya ini →",
    "memo": "Gaya logo 3D yang diinginkan: ",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  },
  "vi": {
    "title": "Logo 3D chuyển động 5 giây — showroom 4 ngành",
    "note": "Nhấn bất kỳ logo ngành nào trong 4 mẫu và 3 kiểu chuyển động để xem ngay. Chọn kiểu bạn thích và ghi khi đặt chỗ — chúng tôi làm đúng như vậy.",
    "indLbl": "Logo mẫu theo ngành ①–④",
    "i1": "Làm đẹp · Freelancer",
    "i1s": "Studio Soom · vàng hồng / kem ấm (3 màu)",
    "i2": "Cà phê · Hộ kinh doanh",
    "i2s": "Moment Roastery · hổ phách / xanh rừng (3 màu)",
    "i3": "Doanh nghiệp · Phòng khám · Chuyên gia",
    "i3s": "Dohyun Partners · xanh navy / vàng sâm panh (3 màu)",
    "i4": "Toàn cầu · Sang trọng",
    "i4s": "Shorts Evolve · lục bảo pha lê (3 màu)",
    "mLbl": "3 kiểu chuyển động",
    "m1": "Xoay 360°",
    "m2": "Bóng kim loại cố định",
    "m3": "Nổi 3D · tia lửa",
    "cLbl": "Nhập tên thương hiệu của bạn",
    "cPh": "VD: Nha khoa",
    "cBtn": "Xem trước 3D 3 giây",
    "cNote": "Logo bạn thấy là kiểu thật đang chuyển động. File chính thức (PNG độ phân giải cao · MP4 sạch) được giao sau khi đăng ký và xác nhận thanh toán.",
    "pick": "Đặt chỗ với kiểu này →",
    "memo": "Kiểu logo 3D mong muốn: ",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  },
  "nl": {
    "title": "3D-bewegingslogo van 5 seconden — showcase voor 4 branches",
    "note": "Tik op een van de 4 voorbeeldlogo's per branche en op een van de 3 bewegingsstijlen om ze direct af te spelen. Kies de stijl die je mooi vindt en vermeld die bij je reservering — wij maken het precies zo.",
    "indLbl": "Voorbeeldlogo's per branche ①–④",
    "i1": "Beauty · Freelancer",
    "i1s": "Studio Soom · roségoud / warm crème (3 kleuren)",
    "i2": "Café · Zzp'er",
    "i2s": "Moment Roastery · amber / forest green (3 kleuren)",
    "i3": "Bedrijven · Klinieken · Profs",
    "i3s": "Dohyun Partners · diep marineblauw / champagnegoud (3 kleuren)",
    "i4": "Wereldwijd · Luxe",
    "i4s": "Shorts Evolve · kristal smaragd (3 kleuren)",
    "mLbl": "3 bewegingsstijlen",
    "m1": "360° draaien",
    "m2": "Vaste metalen glans",
    "m3": "3D-entree · vonken",
    "cLbl": "Voer je eigen bedrijfsnaam in",
    "cPh": "bijv. Kliniek",
    "cBtn": "3 seconden 3D-voorbeeld",
    "cNote": "Het logo in het voorbeeld beweegt echt zo. Het officiële bestand (PNG hoge resolutie · schone MP4) wordt na aanvraag en betalingsbevestiging geleverd.",
    "pick": "Reserveer met deze stijl →",
    "memo": "Gewenste 3D-bewegingslogostijl: ",
    "wm": "SAMPLE PREVIEW · SHORTS EVOLVE"
  }
}

MLO_CSS = r"""
  /* ── 5초 3D 모션 로고 쇼케이스 — 업종별 4종 × 모션 3종 × 내 상호 3초 맛보기 ── */
  .mlo-sec{padding-top:6px}
  .mlo-grid{display:grid; grid-template-columns:minmax(0,1.02fr) minmax(0,.98fr); gap:clamp(14px,2.6vw,26px); align-items:start; margin-top:14px}
  .mlo-stagecol{min-width:0}
  .mlo-stage{position:relative; overflow:hidden; border-radius:22px; border:1px solid rgba(var(--gold-rgb),.30);
    background:radial-gradient(120% 90% at 50% 10%, var(--mbg2,#40262D) 0%, var(--mbg1,#1B1214) 70%);
    min-height:310px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px;
    padding:30px 16px 36px; perspective:900px; -webkit-user-select:none; user-select:none; -webkit-user-drag:none; cursor:default;
    box-shadow:0 22px 48px rgba(8,20,16,.16)}
  .mlo-stage *{pointer-events:none; -webkit-user-drag:none; -webkit-user-select:none; user-select:none}
  .mlo-halo{position:absolute; left:-10%; right:-10%; top:-34%; height:72%; pointer-events:none;
    background:radial-gradient(closest-side, rgba(255,255,255,.16), transparent 72%)}
  .mlo-obj{position:relative; display:flex; flex-direction:column; align-items:center; gap:10px; transform-style:preserve-3d}
  .mlo-logo{position:relative; width:96px; height:96px; border-radius:26px; display:grid; place-items:center; overflow:hidden;
    background:linear-gradient(145deg, var(--mc1,#B76E79) 0%, var(--mc3,#3A3236) 100%);
    box-shadow:0 18px 34px rgba(0,0,0,.42), inset 0 1px 0 rgba(255,255,255,.35);
    transform-style:preserve-3d; will-change:transform}
  .mlo-mark{font-size:34px; font-weight:900; letter-spacing:-.02em; color:var(--mc2,#F6D9DC); text-shadow:0 2px 10px rgba(0,0,0,.35); line-height:1; padding:0 6px; text-align:center; overflow:hidden}
  .mlo-logo .mlo-sheen{position:absolute; inset:0; pointer-events:none;
    background:linear-gradient(115deg, transparent 24%, rgba(255,255,255,.78) 45%, rgba(255,255,255,.18) 55%, transparent 72%); transform:translateX(-130%)}
  .mlo-word{font-size:15px; font-weight:900; letter-spacing:.14em; color:#fff; text-align:center; text-shadow:0 2px 10px rgba(0,0,0,.5); max-width:92%; word-break:break-word}
  .mlo-name{font-size:11px; font-weight:800; letter-spacing:.02em; color:var(--mc2,#F6D9DC); opacity:.95; text-align:center}
  .mlo-pal{display:flex; gap:5px}
  .mlo-pal i{width:11px; height:11px; border-radius:50%; box-shadow:0 0 0 1px rgba(255,255,255,.35)}
  .mlo-pal .p1{background:var(--mc1)} .mlo-pal .p2{background:var(--mc2)} .mlo-pal .p3{background:var(--mc3)}
  .mlo-spark{position:absolute; width:7px; height:7px; border-radius:50%; background:#fff; opacity:0; pointer-events:none;
    box-shadow:0 0 10px 2px var(--mc1,#fff)}
  .mlo-spark.ms1{top:16%; left:18%} .mlo-spark.ms2{top:24%; right:16%} .mlo-spark.ms3{top:56%; left:10%}
  .mlo-spark.ms4{bottom:20%; right:14%} .mlo-spark.ms5{bottom:14%; left:30%} .mlo-spark.ms6{top:40%; right:8%}
  .mlo-wm{position:absolute; right:12px; bottom:9px; font-size:8.5px; font-weight:800; letter-spacing:.16em; color:rgba(255,255,255,.38); white-space:nowrap}
  .mlo-stage[data-motion="turn"] .mlo-logo{animation:mloTurn 4.2s linear infinite}
  .mlo-stage[data-motion="gloss"] .mlo-logo{animation:mloFloat 3.2s ease-in-out infinite}
  .mlo-stage[data-motion="gloss"] .mlo-sheen{animation:mloSheen 2.4s ease-in-out infinite}
  .mlo-stage[data-motion="spark"] .mlo-logo{animation:mloPop 3.4s cubic-bezier(.2,.7,.2,1) infinite}
  .mlo-stage[data-motion="spark"] .mlo-spark{animation:mloSpark 1.9s ease-out infinite}
  .mlo-stage[data-ind="3"] .mlo-spark{animation:mloSpark 1.9s ease-out infinite}
  .mlo-spark.ms2{animation-delay:.3s} .mlo-spark.ms3{animation-delay:.6s} .mlo-spark.ms4{animation-delay:.9s}
  .mlo-spark.ms5{animation-delay:1.2s} .mlo-spark.ms6{animation-delay:1.5s}
  @keyframes mloTurn{0%{transform:rotateY(0deg)}100%{transform:rotateY(360deg)}}
  @keyframes mloFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
  @keyframes mloSheen{0%{transform:translateX(-130%)}55%,100%{transform:translateX(130%)}}
  @keyframes mloPop{0%{opacity:0; transform:perspective(600px) rotateX(78deg) scale(.55)} 22%{opacity:1; transform:perspective(600px) rotateX(-8deg) scale(1.06)} 34%{transform:perspective(600px) rotateX(0) scale(1)} 86%{opacity:1; transform:none} 100%{opacity:0; transform:perspective(600px) translateZ(40px) scale(1.04)}}
  @keyframes mloSpark{0%{opacity:0; transform:scale(.2) translateY(0)} 25%{opacity:1; transform:scale(1.15) translateY(-6px)} 100%{opacity:0; transform:scale(.5) translateY(-26px)}}
  .mlo-custom{margin-top:10px; padding:12px 14px; border-radius:16px; border:1px solid var(--line); background:var(--paper)}
  .mlo-c-lbl{display:block; font-size:11px; font-weight:900; letter-spacing:.06em; color:var(--gold2)}
  .mlo-c-row{display:flex; gap:6px; margin-top:6px}
  .mlo-c-row input{flex:1 1 auto; min-width:0; height:44px; padding:0 12px; border-radius:10px; border:1px solid var(--line); background:var(--paper); color:var(--ink); font:inherit; font-size:13px; font-weight:700}
  .mlo-c-row input:focus-visible{outline:2px solid var(--gold2); outline-offset:1px}
  .mlo-c-btn{flex:0 0 auto; height:44px; padding:0 14px; border-radius:10px; border:1px solid var(--gold2); background:var(--gold); color:#fff; font:inherit; font-size:12.5px; font-weight:900; cursor:pointer; white-space:nowrap}
  .mlo-c-btn:hover{filter:brightness(1.06)}
  .mlo-c-note{margin:8px 0 0; font-size:10.5px; line-height:1.55; color:var(--muted)}
  .mlo-side{min-width:0; display:flex; flex-direction:column; gap:8px}
  .mlo-lbl{margin:0; font-size:10.5px; font-weight:900; letter-spacing:.12em; color:var(--gold2)}
  .mlo-inds{display:grid; grid-template-columns:1fr 1fr; gap:6px}
  .mlo-ind{display:flex; align-items:center; gap:8px; text-align:left; padding:10px 11px; border-radius:12px; border:1px solid var(--line); background:var(--paper); color:var(--ink); font:inherit; cursor:pointer; transition:border-color .15s ease, background .15s ease}
  .mlo-ind:hover{border-color:var(--goldline)}
  .mlo-ind.is-on{border-color:var(--gold2); background:var(--goldsoft); box-shadow:inset 0 0 0 1px var(--gold2)}
  .mlo-ind .mlo-no{flex:0 0 auto; font-size:13px; font-weight:900; color:var(--gold2)}
  .mlo-ind .mlo-t{display:flex; flex-direction:column; min-width:0}
  .mlo-ind b{font-size:12px; font-weight:900; line-height:1.3}
  .mlo-ind i{font-style:normal; font-size:10px; line-height:1.35; color:var(--muted)}
  .mlo-motions{display:flex; flex-wrap:wrap; gap:6px}
  .mlo-mo{display:inline-flex; align-items:center; gap:6px; min-height:40px; padding:0 13px; border-radius:999px; border:1px solid var(--line); background:var(--paper); color:var(--ink2); font:inherit; font-size:12px; font-weight:800; cursor:pointer}
  .mlo-mo:hover{border-color:var(--goldline)}
  .mlo-mo.is-on{border-color:var(--gold2); background:var(--gold); color:#fff}
  html[data-theme="dark"] .mlo-c-btn, html[data-theme="dark"] .mlo-mo.is-on{color:#0B1E39}
  .mlo-mo .mlo-no{font-size:11px; font-weight:900}
  .mlo-pick{align-self:flex-start; margin-top:4px}
  .mlo-pick.btn{min-height:44px; padding:0 18px; font-size:12.5px}
  @media (max-width:860px){ .mlo-grid{grid-template-columns:1fr} .mlo-stage{min-height:250px} }
  @media (max-width:480px){ .mlo-ind{padding:8px 9px} .mlo-ind i{font-size:9.5px} .mlo-mo{font-size:11.5px; padding:0 11px; min-height:38px} .mlo-stage{min-height:230px; padding:24px 14px 32px} .mlo-logo{width:84px; height:84px; border-radius:22px} .mlo-mark{font-size:30px} .mlo-word{font-size:13.5px} }
  @media (prefers-reduced-motion:reduce){.mlo-logo,.mlo-sheen,.mlo-spark{animation:none!important}}
"""

MLO_JS = r"""
<script>
/* ── 5초 3D 모션 로고 쇼케이스 — 업종 4종 · 모션 3종 · 내 상호 3초 맛보기 (우클릭·드래그 저장 방지 + SAMPLE 워터마크) ── */
(function () {
  'use strict';
  var stage = document.getElementById('mloStage');
  if (!stage) return;
  var IND = [
    { mark: '숨', word: 'STUDIO SOOM', name: '스튜디오 숨', motion: 'turn', c1: '#B76E79', c2: '#F6D9DC', c3: '#3A3236', bg1: '#1B1214', bg2: '#40262D' },
    { mark: 'M', word: 'MOMENT ROASTERY', name: '모먼트 로스터리', motion: 'gloss', c1: '#B45309', c2: '#F1C98F', c3: '#0C3B2E', bg1: '#14110A', bg2: '#3A2A10' },
    { mark: 'D', word: 'DOHYUN PARTNERS', name: '도현 파트너스', motion: 'spark', c1: '#C9A24D', c2: '#F3E4BF', c3: '#0F2544', bg1: '#070D19', bg2: '#1B3258' },
    { mark: 'SE', word: 'SHORTS EVOLVE', name: '쇼츠 에볼브', motion: 'turn', c1: '#34D399', c2: '#D1FAE5', c3: '#064E3B', bg1: '#03211B', bg2: '#0B5244' }
  ];
  var markEl = document.getElementById('mloMark'), wordEl = document.getElementById('mloWord'), nameEl = document.getElementById('mloNameTxt');
  var indBtns = Array.prototype.slice.call(document.querySelectorAll('.mlo-ind'));
  var moBtns = Array.prototype.slice.call(document.querySelectorAll('.mlo-mo'));
  var input = document.getElementById('mloInput'), form = document.getElementById('mloForm');
  var pickBtn = document.getElementById('mloPick');
  var TD = window.__SE_TD__ || {};
  var memoPrefix = (TD.mlo && TD.mlo.memo) || '3D motion logo style: ';
  var curInd = 0, curMotion = 'turn', custom = '';

  function setPalette(p) {
    stage.style.setProperty('--mc1', p.c1); stage.style.setProperty('--mc2', p.c2); stage.style.setProperty('--mc3', p.c3);
    stage.style.setProperty('--mbg1', p.bg1); stage.style.setProperty('--mbg2', p.bg2);
  }
  function paintMotions() {
    for (var i = 0; i < moBtns.length; i++) {
      var on = moBtns[i].getAttribute('data-motion') === curMotion;
      moBtns[i].classList.toggle('is-on', on);
      moBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    stage.setAttribute('data-motion', curMotion);
  }
  function paintInds() {
    for (var i = 0; i < indBtns.length; i++) {
      var on = !custom && String(indBtns[i].getAttribute('data-ind')) === String(curInd);
      indBtns[i].classList.toggle('is-on', on);
      indBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    stage.setAttribute('data-ind', String(curInd));
  }
  function showIndustry(i) {
    custom = '';
    curInd = i;
    var p = IND[i];
    markEl.textContent = p.mark; wordEl.textContent = p.word; nameEl.textContent = p.name;
    setPalette(p);
    curMotion = p.motion;
    paintInds(); paintMotions();
    if (window.gtag) { try { gtag('event', 'mlo_ind', { ind: i }); } catch (e) {} }
  }
  function setMotion(m) { curMotion = m; paintMotions(); }
  function makeMark(s) {
    var t = s.replace(/\s+/g, ' ').trim();
    var parts = t.split(' ');
    if (parts.length > 1) return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    if (/^[\x00-\x7F]+$/.test(t)) return t.replace(/[^0-9A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'SE';
    return t.charAt(0);
  }
  function restart() { stage.setAttribute('data-motion', 'none'); void stage.offsetWidth; paintMotions(); }

  for (var i = 0; i < indBtns.length; i++) {
    (function (b) { b.addEventListener('click', function () { showIndustry(Number(b.getAttribute('data-ind')) || 0); }); })(indBtns[i]);
  }
  for (var j = 0; j < moBtns.length; j++) {
    (function (b) { b.addEventListener('click', function () { setMotion(b.getAttribute('data-motion') || 'turn'); if (window.gtag) { try { gtag('event', 'mlo_motion', { motion: curMotion }); } catch (e) {} } }); })(moBtns[j]);
  }
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var v = (input && input.value || '').replace(/\s+/g, ' ').trim();
    if (!v) { if (input) input.focus(); return; }
    custom = v;
    markEl.textContent = makeMark(v);
    wordEl.textContent = v.toUpperCase();
    nameEl.textContent = v;
    setPalette(IND[curInd]);
    paintInds();
    restart();
    if (window.gtag) { try { gtag('event', 'mlo_custom_preview', { ind: curInd, motion: curMotion }); } catch (e) {} }
  });
  if (pickBtn) pickBtn.addEventListener('click', function () {
    var indBtn = document.querySelector('.mlo-ind.is-on');
    var indTxt = indBtn ? ((indBtn.querySelector('b') || indBtn).textContent || '').trim() : IND[curInd].name;
    var moBtn = document.querySelector('.mlo-mo.is-on');
    var moTxt = moBtn ? moBtn.textContent.replace(/\s+/g, ' ').trim() : '';
    var who = custom ? (custom + ' (' + indTxt + ')') : indTxt;
    var memo = (memoPrefix + who + ' · ' + moTxt).slice(0, 158);
    var cta = document.getElementById('tdMainCta');
    if (cta) cta.click();
    var more = document.getElementById('tdMore');
    if (more) more.open = true;
    var inp = document.querySelector('#tdForm input[name="memo"]');
    if (inp) inp.value = memo;
    if (window.gtag) { try { gtag('event', 'mlo_pick', { ind: curInd, motion: curMotion, custom: custom ? 1 : 0 }); } catch (e) {} }
  });
  /* 무료 유출 방지 — 우클릭 · 드래그 저장 · 선택/복사 차단 */
  ['contextmenu', 'dragstart', 'selectstart', 'copy'].forEach(function (ev) {
    stage.addEventListener(ev, function (e) { e.preventDefault(); return false; });
  });
  showIndustry(0);
})();
</script>
"""


def render_td_page(data, code, slot=None):
    td = data.get("timedeal") or {}
    t = _td_i18n(code)
    reviews = _td_reviews()
    ext = UI_EXTRA.get(code) or UI_EXTRA["en"]
    mlo = MLO_I18N.get(code) or MLO_I18N["en"]
    mode = data.get("mode", "standby")
    indexable = bool(td.get("indexable"))
    hold = bool(td.get("hold"))
    slot2 = _td_slot2(data)
    slot3 = _td_slot3(data)
    p2 = (t.get("p2") or {}) if slot2 else {}
    p3 = (t.get("p3") or {}) if slot3 else {}
    robots = '<meta name="robots" content="index, follow">' if (mode == "live" and indexable) else '<meta name="robots" content="noindex, nofollow">'
    direction = "rtl" if code in RTL_LANGS else "ltr"
    arrow = "&#8592;" if direction == "rtl" else "&#8594;"
    page_path = "/deals/" if code == "ko" else LANGS[code]["path"]
    brand_href = page_path
    slot_el = ""
    if slot is not None:
        canonical = f"{SITE}/deals/{slot['slug']}/"
        alts = [f'<link rel="alternate" hreflang="ko" href="{SITE}/deals/{slot["slug"]}/">']
        for c, info in LANGS.items():
            alts.append(f'<link rel="alternate" hreflang="{c}" href="{SITE}{info["path"]}">')
        alts.append(f'<link rel="alternate" hreflang="x-default" href="{SITE}/deals/en/">')
        hreflang = "\n".join(alts)
        slot_el = f'<meta name="generator" content="{GENERATOR_MARK}">\n'
    else:
        canonical = f"{SITE}{page_path}"
        hreflang = build_hreflang()
    jsonld = _td_jsonld(data, code, t, canonical)
    if slot2:
        jsonld = jsonld + "\n" + _td2_jsonld(data, slot2, code, canonical + "#deal2")
    if slot3:
        jsonld = jsonld + "\n" + _td2_jsonld(data, slot3, code, canonical + "#deal3")

    rail = build_lang_dropdown(code)

    tags = "".join(f'<span class="hero-tag">{esc(x)}</span>' for x in t["tags"])
    units = t["units"]

    p2_block = ""
    p3_block = ""
    modal2_html = ""
    p2_title = ""
    p3_title = ""
    if slot2:
        p2_loc = (slot2.get("i18n") or {}).get(code) or (slot2.get("i18n") or {}).get("ko") or {}
        p2_title = p2_loc.get("title", "")
        p2_line = p2_loc.get("line", "")
        p2_img = slot2.get("image", "")
        p2_price = _td_money(slot2.get("price_krw") if code == "ko" else slot2.get("price_usd"), code)
        p2_regular = _td_money(slot2.get("price_regular_krw") if code == "ko" else slot2.get("price_regular_usd"), code)
        p2_block = f'''  <section class="td-sec" id="deal2" aria-labelledby="tdDeal2Title">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">05</span>{esc(p2.get("kicker", ""))}</p>
        <h2 id="tdDeal2Title">{esc(p2.get("heading", ""))}</h2>
        <span class="sec-note">{esc(p2.get("note", ""))}</span>
      </div>
      <article class="td-card td-card-p2" id="dealCard2">
        <div class="td-media">
          <div class="td-media-wrap">
            <img src="{esc(p2_img)}" alt="{esc(p2_title)}" width="1200" height="630" loading="lazy" decoding="async">
            <span class="td-media-badge">{esc(p2.get("badge", ""))}</span>
          </div>
        </div>
        <div class="td-body">
          <div class="body-top">
            <span class="gate-badge">{esc(p2.get("badge", ""))}</span>
          </div>
          <h3 class="td-name">{esc(p2_title)}</h3>
          <p class="td-line">{esc(p2_line)}</p>
          <p class="td-p2-note">{esc(p2.get("starter_note", ""))}</p>
          <div class="td-price-row">
            <div>
              <p class="td-price-old"><span>{esc(t["regular_label"])}</span> <s>{esc(p2_regular)}</s></p>
              <p class="td-price-now">{esc(p2_price)}</p>
              <p class="td-price-note">{esc(p2.get("price_note", ""))}</p>
            </div>
            <span class="td-save">{esc(p2.get("save_label") or t["deal_label"])}</span>
          </div>
          <div class="cta-wrap">
            <a class="btn" href="/deals/showroom-72h/">{esc(p2.get("cta", ""))} <span aria-hidden="true">{arrow}</span></a>
            <p class="cta-note">{esc(p2.get("cta_note", ""))}</p>
          </div>
        </div>
      </article>
    </div>
  </section>

'''
    if slot3:
        p3_loc = (slot3.get("i18n") or {}).get(code) or (slot3.get("i18n") or {}).get("ko") or {}
        p3_title = p3_loc.get("title", "")
        p3_line = p3_loc.get("line", "")
        p3_img = slot3.get("image", "")
        p3_price = _td_money(slot3.get("price_krw") if code == "ko" else slot3.get("price_usd"), code)
        p3_regular = _td_money(slot3.get("price_regular_krw") if code == "ko" else slot3.get("price_regular_usd"), code)
        p3_block = f'''  <section class="td-sec" id="deal3" aria-labelledby="tdDeal3Title">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">06</span>{esc(p3.get("kicker", ""))}</p>
        <h2 id="tdDeal3Title">{esc(p3.get("heading", ""))}</h2>
        <span class="sec-note">{esc(p3.get("note", ""))}</span>
      </div>
      <article class="td-card td-card-p2" id="dealCard3">
        <div class="td-media">
          <div class="td-media-wrap">
            <img src="{esc(p3_img)}" alt="{esc(p3_title)}" width="1200" height="630" loading="lazy" decoding="async">
            <span class="td-media-badge">{esc(p3.get("badge", ""))}</span>
          </div>
        </div>
        <div class="td-body">
          <div class="body-top">
            <span class="gate-badge">{esc(p3.get("badge", ""))}</span>
          </div>
          <h3 class="td-name">{esc(p3_title)}</h3>
          <p class="td-line">{esc(p3_line)}</p>
          <p class="td-p2-note">{esc(p3.get("starter_note", ""))}</p>
          <div class="td-price-row">
            <div>
              <p class="td-price-old"><span>{esc(t["regular_label"])}</span> <s>{esc(p3_regular)}</s></p>
              <p class="td-price-now">{esc(p3_price)}</p>
              <p class="td-price-note">{esc(p3.get("price_note", ""))}</p>
            </div>
            <span class="td-save">{esc(p3.get("save_label") or t["deal_label"])}</span>
          </div>
          <div class="cta-wrap">
            <button class="btn" type="button" id="td3MainCta" data-td2-open>{esc(p3.get("cta", ""))} <span aria-hidden="true">{arrow}</span></button>
            <p class="cta-note">{esc(p3.get("cta_note", ""))}</p>
          </div>
        </div>
      </article>
    </div>
  </section>

'''
        modal2_html = _td2_modal_html(t, p3)

    days = td.get("days") or []
    days_html = []
    for d in days:
        n = d["day"]
        rev_raw = d.get("revisions")
        try:
            rev_num = int(rev_raw)
        except (TypeError, ValueError):
            rev_num = 0
        if rev_num <= 0:
            rev = t.get("rev_cap", t["rev_n"])
        elif rev_num == 1 and t.get("rev_1"):
            rev = t["rev_1"]
        elif rev_num == 2 and t.get("rev_2"):
            rev = t["rev_2"]
        else:
            rev = _td_fmt(t["rev_n"], n=rev_num)
        rule = rev + " · " + _td_fmt(t["delivery"], n=d["delivery_hours"])
        if hold:
            day_date = _td_fmt(t["day_rel"], a=(n - 1) * 24, b=n * 24)
        else:
            day_date = _td_short_dt(d["from"]) + " – " + _td_short_dt(d["to"])
        days_html.append(
            f'<article class="td-day" data-td-day="{n}" data-start="{esc(d["from"])}" data-end="{esc(d["to"])}">'
            f'<div class="td-day-top"><span class="td-day-no">{esc(_td_fmt(t["day_label"], n=n))}</span>'
            f'<span class="td-now-chip" hidden>{esc(t["day_now"])}</span></div>'
            f'<p class="td-day-rule">{esc(rule)}</p>'
            f'<p class="td-day-date" dir="ltr">{esc(day_date)}</p>'
            f'</article>')
    days_block = "\n        ".join(days_html)

    perk_map = {"base": t["perk_base"], "logo": t["perk_logo"], "posts": t["perk_posts"]}
    tiers = td.get("tiers") or []
    tiers_html = []
    for tier in tiers:
        label = _td_fmt(t["tier_label"], n=tier["tier"])
        rng = _td_fmt(t["tier_range"], **{"from": tier["from"], "to": tier["to"], "count": tier["count"]})
        perks = "".join(f'<li>{esc(perk_map.get(p, p))}</li>' for p in tier.get("perks", []))
        tiers_html.append(
            f'<article class="td-tier" data-td-tier="{tier["tier"]}">'
            f'<div class="td-tier-top"><span class="td-tier-label">{esc(label)}</span>'
            f'<span class="td-tier-range">{esc(rng)}</span></div>'
            f'<ul class="td-tier-perks">{perks}</ul>'
            f'</article>')
    tiers_block = "\n        ".join(tiers_html)

    faq_html = "\n          ".join(
        f'<details><summary>{esc(q)}</summary><div class="a">{esc(a)}</div></details>' for q, a in t["faq"])

    biz_no = td.get("business_number", "")
    pb_btn = ext.get("pb_btn") or "제휴사 입점 신청 →"
    company = "쇼츠 에볼브" if code == "ko" else "SHORTS EVOLVE"
    viral_block = _viral_block("general", code, reviews)

    js_days = [{"n": d["day"], "start": d["from"], "end": d["to"],
                "revisions": d.get("revisions"), "hours": d.get("delivery_hours")} for d in days]
    js_i18n = {k: t[k] for k in ("timer_running", "timer_before", "timer_ended", "timer_hold", "timer_hold_window", "units", "now_prefix", "ended_note",
                                  "day_label", "day_now", "rev_cap", "rev_n", "delivery",
                                  "submit", "sending", "err_form", "err_agree", "err_send", "f_name", "f_phone", "f_email", "f_memo",
                                  "f_role", "f_brand", "f_address", "f_kakao", "links_legend", "f_youtube", "f_instagram", "f_tiktok", "f_facebook", "f_website",
                                  "f_theme", "theme_default", "hold_btn", "hold_note",
                                  "review_count", "review_type_review", "review_type_q", "review_anon", "review_helpful", "review_helpful_on",
                                  "review_err_content", "review_err_agree", "review_err_send", "review_sending", "review_submit", "review_done")}
    for _lk in ("lock_before_title", "lock_before_desc", "lock_ended_title", "lock_ended_desc", "lock_hold_title", "lock_hold_desc"):
        js_i18n[_lk] = t.get(_lk, "")
    js_i18n["rev_1"] = t.get("rev_1", "")
    js_i18n["rev_2"] = t.get("rev_2", "")
    samples_js = {
        p: {"card": f"/deals/sample-card/?preset={p}", "hub": f"/deals/sample-hub/?preset={p}",
            "cardImg": f"/deals/assets/td-sample-card-{p}.jpg", "hubImg": f"/deals/assets/td-sample-hub-{p}.jpg"}
        for p in ("a", "b", "c", "d")
    }
    js_data = {
        "code": code, "start": td.get("starts_at"), "end": td.get("ends_at"), "hold": hold, "days": js_days, "i18n": js_i18n,
        "samples": samples_js, "reviews": reviews,
        "title": t["title"], "mailSubject": "[24-HOUR TRIAL]" if code != "ko" else "[24시간 체험 신청]",
        "p2": p3 or p2, "p2title": p3_title or p2_title,
        "mlo": {"memo": mlo["memo"]},
    }
    js_data_txt = json.dumps(js_data, ensure_ascii=False).replace("</", "<\\/")

    zero_txt = "--" if hold else "00"
    unit_labels = "".join(
        f'<div class="td-unit"><b class="td-num" id="td{u}">{zero_txt}</b><span>{esc(lbl)}</span></div>'
        for u, lbl in zip(("D", "H", "M", "S"), units))

    mlo_inds = [
        ("0", "①", mlo["i1"], mlo["i1s"]),
        ("1", "②", mlo["i2"], mlo["i2s"]),
        ("2", "③", mlo["i3"], mlo["i3s"]),
        ("3", "④", mlo["i4"], mlo["i4s"]),
    ]
    mlo_inds_html = "\n            ".join(
        f'<button type="button" class="mlo-ind{" is-on" if k == "0" else ""}" data-ind="{k}" aria-pressed="{"true" if k == "0" else "false"}">'
        f'<span class="mlo-no" aria-hidden="true">{no}</span><span class="mlo-t"><b>{esc(t1)}</b><i>{esc(t2)}</i></span></button>'
        for k, no, t1, t2 in mlo_inds)
    mlo_html = f'''
  <section class="td-sec mlo-sec" id="logoShowcase" aria-labelledby="mloTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">&#10022;</span>5-SECOND 3D MOTION LOGO &middot; 4 INDUSTRY SHOWCASE</p>
        <h2 id="mloTitle">{esc(mlo["title"])}</h2>
        <span class="sec-note">{esc(mlo["note"])}</span>
      </div>
      <div class="mlo-grid">
        <div class="mlo-stagecol">
          <div class="mlo-stage" id="mloStage" data-motion="turn" data-ind="0">
            <span class="mlo-halo" aria-hidden="true"></span>
            <div class="mlo-obj">
              <div class="mlo-logo" id="mloLogo"><span class="mlo-mark" id="mloMark">숨</span><span class="mlo-sheen" aria-hidden="true"></span></div>
              <div class="mlo-word" id="mloWord">STUDIO SOOM</div>
              <div class="mlo-name" id="mloNameTxt">스튜디오 숨</div>
              <div class="mlo-pal" aria-hidden="true"><i class="p1"></i><i class="p2"></i><i class="p3"></i></div>
            </div>
            <span class="mlo-spark ms1" aria-hidden="true"></span>
            <span class="mlo-spark ms2" aria-hidden="true"></span>
            <span class="mlo-spark ms3" aria-hidden="true"></span>
            <span class="mlo-spark ms4" aria-hidden="true"></span>
            <span class="mlo-spark ms5" aria-hidden="true"></span>
            <span class="mlo-spark ms6" aria-hidden="true"></span>
            <span class="mlo-wm" aria-hidden="true">{esc(mlo["wm"])}</span>
          </div>
          <form class="mlo-custom" id="mloForm" autocomplete="off">
            <label class="mlo-c-lbl" for="mloInput">{esc(mlo["cLbl"])}</label>
            <div class="mlo-c-row">
              <input id="mloInput" type="text" maxlength="18" placeholder="{esc(mlo["cPh"])}" aria-label="{esc(mlo["cLbl"])}">
              <button type="submit" class="mlo-c-btn" id="mloGo">{esc(mlo["cBtn"])}</button>
            </div>
            <p class="mlo-c-note">{esc(mlo["cNote"])}</p>
          </form>
        </div>
        <div class="mlo-side">
          <p class="mlo-lbl">{esc(mlo["indLbl"])}</p>
          <div class="mlo-inds" role="group" aria-label="{esc(mlo["indLbl"])}">
            {mlo_inds_html}
          </div>
          <p class="mlo-lbl">{esc(mlo["mLbl"])}</p>
          <div class="mlo-motions" role="group" aria-label="{esc(mlo["mLbl"])}">
            <button type="button" class="mlo-mo is-on" data-motion="turn" aria-pressed="true"><span class="mlo-no" aria-hidden="true">①</span>{esc(mlo["m1"])}</button>
            <button type="button" class="mlo-mo" data-motion="gloss" aria-pressed="false"><span class="mlo-no" aria-hidden="true">②</span>{esc(mlo["m2"])}</button>
            <button type="button" class="mlo-mo" data-motion="spark" aria-pressed="false"><span class="mlo-no" aria-hidden="true">③</span>{esc(mlo["m3"])}</button>
          </div>
          <button type="button" class="btn mlo-pick" id="mloPick">{esc(mlo["pick"])}</button>
        </div>
      </div>
    </div>
  </section>
'''

    return f'''<!doctype html>
<html lang="{code}" dir="{direction}" data-theme="light">
<head>
<script src="/config/se-lang-auto.js"></script>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-SFYTT2GVT5"></script>
<script>window.dataLayer = window.dataLayer || []; function gtag(){{dataLayer.push(arguments);}} gtag('js', new Date()); gtag('config', 'G-SFYTT2GVT5');</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#F7ECD2">
{robots}
{slot_el}<title>{esc(t["html_title"])}</title>
<meta name="description" content="{esc(t["meta_desc"])}">
<meta property="og:type" content="product">
<meta property="og:site_name" content="EVOLVE GATE · 에볼브 게이트">
<meta property="og:title" content="{esc(t["html_title"])}">
<meta property="og:description" content="{esc(t["meta_desc"])}">
<meta property="og:url" content="{esc(canonical)}">
<meta property="og:image" content="{SITE}/deals/assets/starter-time-deal.jpg?v=20261223b">
<meta property="og:locale" content="{OG_LOCALE.get(code, 'en_US')}">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="text/markdown" href="https://shortsevolve.com/llms.txt">
<link rel="canonical" href="{esc(canonical)}">
{hreflang}
<link rel="icon" href="/deals/assets/logo.jpg">
<style>{CARD_CSS}{TD_CSS}{MLO_CSS}</style>
{jsonld}
</head>
<body id="top">
<header class="topbar">
  <div class="wrap nav">
    <a class="brand" href="{brand_href}" aria-label="EVOLVE GATE">
      <img src="/deals/assets/logo.jpg" alt="EVOLVE GATE" width="32" height="32">
      <span class="brand-txt"><strong>EVOLVE GATE</strong><span>GLOBAL BOUTIQUE</span></span>
    </a>
    <span class="nav-spacer"></span>
    <a class="nav-partner" href="/deals/partner/">{esc(ext["partner_short"])}</a>
  </div>
</header>
<div class="lang-rail">
  <nav class="lang-nav" aria-label="Language">
      {rail}
  </nav>
</div>
<main>
  <section class="hero td-hero" aria-labelledby="heroTitle">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="hero-kicker">{esc(t["kicker"])}</p>
        <h1 id="heroTitle">{t["h1"]}</h1>
        <p class="hero-lead">{t["lead"]}</p>
        <div class="hero-tags">{tags}</div>
      </div>
      <figure class="hero-cf">
        <span class="cf-halo" aria-hidden="true"></span>
        <div class="cf-frame">
          <video controls playsinline preload="metadata" poster="/deals/assets/starter-showcase-poster.jpg" width="720" height="1280" aria-label="{esc(ext['cf_cap'])} — Shorts Evolve · {esc(ext['cf_sec'])}">
            <source src="/deals/assets/starter-showcase-15s.mp4" type="video/mp4">
          </video>
          <span class="cf-glass" aria-hidden="true"></span>
          <span class="cf-sheen" aria-hidden="true"></span>
          <span class="cf-corner cf-corner-tl" aria-hidden="true"></span>
          <span class="cf-corner cf-corner-br" aria-hidden="true"></span>
          <span class="cf-pill"><i aria-hidden="true"></i>{esc(ext["cf_pill"])}</span>
        </div>
        <figcaption><i aria-hidden="true">▶</i> {esc(ext["cf_cap"])}</figcaption>
      </figure>
    </div>
  </section>
{mlo_html}
  <section class="showcase" id="showcase" aria-labelledby="showTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">01</span>{esc(t["chip"])}</p>
        <h2 id="showTitle">{esc(t["title"])}</h2>
      </div>
      <article class="td-card" id="dealCard">
        <div class="td-media">
          <div class="td-media-wrap">
            <img src="/deals/assets/starter-time-deal.jpg" alt="{esc(t["title"])}" width="1200" height="630" decoding="async">
            <span class="td-media-badge">{esc(t["price_main"])} · {esc(t["deal_label"])}</span>
          </div>
        </div>
        <div class="td-body">
          <div class="body-top">
            <span class="slot-tag">{esc(t["chip"])}</span>
            <span class="gate-badge">{esc(t["badge"])}</span>
          </div>
          <h3 class="td-name">{esc(t["title"])}</h3>
          <p class="td-line">{esc(t["line"])}</p>
          <div class="td-price-row">
            <div>
              <p class="td-price-old"><span>{esc(t["regular_label"])}</span> <s>{esc(t["price_regular"])}</s></p>
              <p class="td-price-now">{esc(t["price_main"])}</p>
              <p class="td-price-note">{esc(t["price_note"])}</p>
            </div>
            <span class="td-save">{esc(t["deal_label"])}</span>
          </div>
          <p class="td-price-alt">{esc(t["price_alt"])}</p>
          <div class="cta-wrap">
            <button class="btn" type="button" id="tdMainCta" data-td-open>{esc(t["cta"])} <span aria-hidden="true">{arrow}</span></button>
            <p class="cta-note">{esc(t["cta_note"])}</p>
          </div>
        </div>
      </article>
      <div class="td-inc" id="tdIncluded" aria-labelledby="tdIncTitle">
        <p class="td-kicker">{esc(t["inc_kicker"])}</p>
        <h3 class="td-inc-title" id="tdIncTitle">{esc(t["inc_title"])}</h3>
        <ol class="td-inc-list">
          <li class="td-inc-item">
            <span class="td-inc-no" aria-hidden="true">1</span>
            <div class="td-inc-txt"><b>{esc(t["inc_1_t"])}</b><span>{esc(t["inc_1_d"])}</span></div>
          </li>
          <li class="td-inc-item">
            <span class="td-inc-no" aria-hidden="true">2</span>
            <div class="td-inc-txt"><b>{esc(t["inc_2_t"])}</b><span>{esc(t["inc_2_d"])}</span></div>
          </li>
          <li class="td-inc-item">
            <span class="td-inc-no" aria-hidden="true">3</span>
            <div class="td-inc-txt"><b>{esc(t["inc_3_t"])}</b><span>{esc(t["inc_3_d"])}</span><span class="td-inc-tag">{esc(t["inc_3_tag"])}</span></div>
          </li>
        </ol>
        <p class="td-inc-up"><span class="td-inc-up-k">{esc(t["upgrade_kicker"])}</span><span class="td-inc-up-txt">{esc(t["upgrade_text"])}</span></p>
      </div>
      <div class="td-gallery-head">
        <p class="td-kicker">{esc(t["gallery_kicker"])}</p>
        <p class="td-gallery-note">{esc(t["gallery_note"])}</p>
      </div>
      <div class="td-presets" role="tablist" aria-label="{esc(t["gallery_kicker"])}">
        <button type="button" class="td-preset is-on" role="tab" aria-selected="true" data-td-preset="a"><span class="td-preset-k">{esc(t["preset_label_a"])}</span><b>{esc(t["preset_name_a"])}</b></button>
        <button type="button" class="td-preset" role="tab" aria-selected="false" data-td-preset="b"><span class="td-preset-k">{esc(t["preset_label_b"])}</span><b>{esc(t["preset_name_b"])}</b></button>
        <button type="button" class="td-preset" role="tab" aria-selected="false" data-td-preset="c"><span class="td-preset-k">{esc(t["preset_label_c"])}</span><b>{esc(t["preset_name_c"])}</b></button>
        <button type="button" class="td-preset" role="tab" aria-selected="false" data-td-preset="d"><span class="td-preset-k">{esc(t["preset_label_d"])}</span><b>{esc(t["preset_name_d"])}</b></button>
      </div>
      <div class="td-gallery" role="group" aria-label="{esc(t["gallery_alt"])}">
        <figure class="td-shot">
          <a class="td-shot-frame" id="tdShotCardLink" href="/deals/sample-card/?preset=a" target="_blank" rel="noopener">
            <img id="tdShotCardImg" src="/deals/assets/td-sample-card-a.jpg" alt="{esc(t["gallery_card_t"])} — {esc(t["gallery_card_s"])}" width="780" height="1387" loading="lazy" decoding="async">
            <span class="td-shot-cta" aria-hidden="true">{esc(t["gallery_btn_card"])}</span>
          </a>
          <figcaption class="td-shot-cap"><span class="td-shot-no" aria-hidden="true">①</span><span class="td-shot-txt"><b>{esc(t["gallery_card_t"])}</b><span>{esc(t["gallery_card_s"])}</span></span></figcaption>
          <a class="td-shot-btn" id="tdShotCardBtn" href="/deals/sample-card/?preset=a" target="_blank" rel="noopener">{esc(t["gallery_btn_card"])}</a>
        </figure>
        <figure class="td-shot">
          <a class="td-shot-frame" id="tdShotHubLink" href="/deals/sample-hub/?preset=a" target="_blank" rel="noopener">
            <img id="tdShotHubImg" src="/deals/assets/td-sample-hub-a.jpg" alt="{esc(t["gallery_hub_t"])} — {esc(t["gallery_hub_s"])}" width="780" height="1387" loading="lazy" decoding="async">
            <span class="td-shot-cta" aria-hidden="true">{esc(t["gallery_btn_hub"])}</span>
          </a>
          <figcaption class="td-shot-cap"><span class="td-shot-no" aria-hidden="true">②</span><span class="td-shot-txt"><b>{esc(t["gallery_hub_t"])}</b><span>{esc(t["gallery_hub_s"])}</span></span></figcaption>
          <p class="td-shot-easy">{esc(t["gallery_hub_easy"])}</p>
          <a class="td-shot-btn" id="tdShotHubBtn" href="/deals/sample-hub/?preset=a" target="_blank" rel="noopener">{esc(t["gallery_btn_hub"])}</a>
        </figure>
        <figure class="td-shot">
          <button type="button" class="td-shot-frame is-motion" data-td-motion-open aria-label="{esc(t["gallery_btn_motion"])}">
            <img src="/deals/assets/yacht-3d-motion-poster.jpg" alt="{esc(t["gallery_motion_t"])} — {esc(t["gallery_motion_s"])}" width="720" height="1280" loading="lazy" decoding="async">
            <span class="td-shot-play" aria-hidden="true">▶</span>
            <span class="td-shot-cta" aria-hidden="true">{esc(t["gallery_btn_motion"])}</span>
          </button>
          <figcaption class="td-shot-cap"><span class="td-shot-no" aria-hidden="true">③</span><span class="td-shot-txt"><b>{esc(t["gallery_motion_t"])}</b><span>{esc(t["gallery_motion_s"])}</span></span></figcaption>
          <p class="td-shot-easy">{esc(t["gallery_motion_easy"])}</p>
          <button type="button" class="td-shot-btn" data-td-motion-open>{esc(t["gallery_btn_motion"])}</button>
        </figure>
      </div>
      <button class="btn td-gallery-cta" type="button" id="tdGalleryCta" data-td-open>{esc(t["gallery_cta"])}</button>
    </div>
  </section>

  <section class="td-sec" id="timer" aria-labelledby="tdTimerTitle">
    <div class="wrap">
      <div class="td-panel td-timer" id="tdTimer">
        <p class="td-kicker">{esc(t["timer_kicker"])}</p>
        <h2 id="tdTimerTitle">{esc(t["timer_hold"] if hold else t["timer_running"])}</h2>
        <p class="td-timer-window" id="tdTimerWindow" dir="ltr">{esc(t["timer_hold_window"] if hold else t["timer_window"])}</p>
        <div class="td-timer-grid" role="timer" aria-live="off">{unit_labels}</div>
        <div class="td-progress" aria-hidden="true"><i id="tdProg"></i></div>
        <p class="td-now" id="tdNowLine" hidden><i aria-hidden="true"></i><span>{esc(t["now_prefix"])}</span> <b id="tdNowDay"></b> · <span id="tdNowRule"></span></p>
        <p class="td-ended" id="tdEndedNote" hidden>{esc(t["ended_note"])}</p>
      </div>
    </div>
  </section>

  <section class="td-sec" id="benefits" aria-labelledby="tdDayTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">02</span>{esc(t["day_kicker"])}</p>
        <h2 id="tdDayTitle">{esc(t["day_title"])}</h2>
        <span class="sec-note">{esc(t["day_note"])}</span>
      </div>
      <div class="td-days">
        {days_block}
      </div>
    </div>
  </section>

  <section class="td-sec" id="tiers" aria-labelledby="tdTierTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">03</span>{esc(t["tier_kicker"])}</p>
        <h2 id="tdTierTitle">{esc(t["tier_title"])}</h2>
        <span class="sec-note">{esc(t["tier_note"])}</span>
      </div>
      <div class="td-tiers">
        {tiers_block}
      </div>
    </div>
  </section>

  <section class="td-sec" id="apply" aria-labelledby="tdPayTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">04</span>{esc(t["pay_kicker"])}</p>
        <h2 id="tdPayTitle">{esc(t["pay_title"])}</h2>
      </div>
      <div class="td-pay">
        <div class="td-panel td-pay-info">
          <p class="td-pay-desc">{esc(t["pay_desc"])}</p>
          <div class="td-pay-price"><span>{esc(t["deal_label"])}</span><b>{esc(t["price_main"])}</b><s>{esc(t["price_regular"])}</s></div>
          <p class="td-price-note">{esc(t["price_note"])}</p>
          <button class="btn" type="button" data-td-open>{esc(t["apply_btn"])} <span aria-hidden="true">{arrow}</span></button>
        </div>
        <div class="td-panel td-flow">
          <p class="td-kicker">{esc(t["flow_kicker"])}</p>
          <ol class="td-flow-list">
            <li><span class="td-flow-n" aria-hidden="true">1</span><b>{esc(t["step1"])}</b></li>
            <li><span class="td-flow-n" aria-hidden="true">2</span><b>{esc(t["step2"])}</b></li>
            <li><span class="td-flow-n" aria-hidden="true">3</span><b>{esc(t["step3"])}</b></li>
          </ol>
          <p class="td-note">{esc(t["flow_note"])}</p>
          <p class="td-note">{esc(t["biz_label"])} <b class="td-num" dir="ltr">{esc(biz_no)}</b> · {esc(t["intl_note"])}</p>
        </div>
      </div>
    </div>
  </section>

  {p2_block}
  {p3_block}
  <section class="faq-sec" id="faq" aria-labelledby="faqTitle">
    <div class="wrap">
      <div class="faq-wrap">
        <div class="sec-head">
          <p class="kicker"><span class="sec-idx">06</span>FAQ</p>
          <h2 id="faqTitle">{esc(t["faq_title"])}</h2>
        </div>
        <div class="faq">
          {faq_html}
        </div>
      </div>
    </div>
  </section>

  <section class="td-sec" id="reviews" aria-labelledby="tdReviewsTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">07</span>{esc(t["review_kicker"])}</p>
        <h2 id="tdReviewsTitle">{esc(t["review_title"])}</h2>
        <span class="sec-note">{esc(t["review_note"])}</span>
      </div>
      <div class="td-reviews">
        <div class="td-panel td-review-list" id="tdReviewList" aria-live="polite">
          <p class="td-review-count" id="tdReviewCount">{esc(_td_fmt(t["review_count"], n=len(reviews)))}</p>
          <div id="tdReviewItems"></div>
          <div class="td-review-empty" id="tdReviewEmpty">
            <span class="td-review-empty-ic" aria-hidden="true">✍</span>
            <b>{esc(t["review_empty_t"])}</b>
            <p>{esc(t["review_empty_s"])}</p>
          </div>
        </div>
        <div class="td-panel td-review-form-wrap">
          <h3 class="td-review-form-title">{esc(t["review_form_title"])}</h3>
          <p class="td-review-form-note">{esc(t["review_form_note"])}</p>
          <form id="tdReviewForm" novalidate>
            <div class="td-review-types" role="radiogroup" aria-label="{esc(t["review_type_lbl"])}">
              <label><input type="radio" name="rtype" value="review" checked><span>{esc(t["review_type_review"])}</span></label>
              <label><input type="radio" name="rtype" value="question"><span>{esc(t["review_type_q"])}</span></label>
            </div>
            <label class="td-field"><span>{esc(t["review_name"])}</span><input name="rname" type="text" maxlength="40" placeholder="{esc(t["review_ph_name"])}"></label>
            <label class="td-field" id="tdFReviewContent"><span>{esc(t["review_content"])}</span><textarea name="rcontent" rows="4" maxlength="1000" placeholder="{esc(t["review_ph_content"])}"></textarea></label>
            <label class="td-check"><input type="checkbox" id="tdReviewAgree" name="ragree" value="1"><span>{t["review_agree"]}</span></label>
            <p class="panel-err" id="tdReviewErr" role="alert" hidden></p>
            <button class="btn" type="submit" id="tdReviewSubmit">{esc(t["review_submit"])}</button>
            <div class="td-fallback" id="tdReviewFallback" hidden>
              <a id="tdReviewFallbackMail" href="mailto:shortsevolve.ai@gmail.com">{esc(t["mail_btn"])}</a>
              <a href="https://ig.me/m/shortsevolve" target="_blank" rel="noopener noreferrer">{esc(t["dm_btn"])}</a>
            </div>
            <p class="td-review-done" id="tdReviewDone" role="status" hidden>{esc(t["review_done"])}</p>
          </form>
        </div>
      </div>
    </div>
  </section>

  {viral_block}

  <section class="partner-banner" aria-label="{esc(ext["pb_title"])}">
    <div class="wrap">
      <p class="pb-text"><b>{esc(ext["pb_title"])}</b><span class="dot">·</span>{esc(ext["pb_terms"])}</p>
      <a class="pb-btn" href="/deals/partner/">{esc(pb_btn)}</a>
    </div>
  </section>
</main>

<footer>
  <div class="wrap">
    <div class="foot-top">
      <span dir="ltr">© 2026 SHORTS EVOLVE · EVOLVE GATE · shortsevolve.ai@gmail.com</span>
      <div class="foot-links">
        <a href="/deals/privacy/">{esc(ext["foot_privacy"])}</a>
        <a href="/deals/terms/">{esc(ext["foot_terms"])}</a>
        <a href="/deals/partner/">{esc(ext["foot_partner"])}</a>
      </div>
    </div>
    <p class="biz"><b>{company}</b> · <b>{esc(t["biz_label"])}</b> <span dir="ltr">601-03-37655</span> · <span dir="ltr">shortsevolve.ai@gmail.com</span></p>
  </div>
</footer>

<div class="dock" id="dock" aria-hidden="true">
  <div class="dock-in">
    <div class="dock-txt"><span>{esc(t["dock_name"])}</span><b>{esc(t["price_main"])}</b></div>
    <button class="dock-cta" type="button" id="dockCta">{esc(t["dock_cta"])}</button>
  </div>
</div>

<div class="modal" id="tdModal" role="dialog" aria-modal="true" aria-labelledby="tdModalTitle" aria-hidden="true">
  <div class="panel" role="document">
    <button class="panel-x" type="button" aria-label="{esc(t["close"])}" data-td-close>✕</button>
    <div id="tdPanelNotice" hidden>
      <p class="panel-kicker">{esc(t["modal_kicker"])}</p>
      <h2 id="tdNoticeTitle"></h2>
      <p class="modal-desc" id="tdNoticeDesc"></p>
      <button class="panel-close" type="button" data-td-close>{esc(t["close"])}</button>
    </div>
    <div id="tdPanelForm">
      <p class="panel-kicker">{esc(t["modal_kicker"])}</p>
      <h2 id="tdModalTitle">{esc(t["modal_title"])}</h2>
      <p class="modal-desc">{esc(t["modal_desc"])}</p>
      <p class="td-hold-note" id="tdHoldNote" hidden>{esc(t["hold_note"])} <b>{esc(t["hold_btn"])}</b></p>
      <form id="tdForm" novalidate>
        <p class="td-grp-lbl">{esc(t["grp_req"])}<span>3</span></p>
        <div class="td-grid">
          <label class="td-field" id="tdFName"><span>{esc(t["f_name"])}</span><input name="name" type="text" maxlength="40" autocomplete="name"></label>
          <label class="td-field" id="tdFPhone"><span>{esc(t["f_phone"])}</span><input name="phone" type="tel" maxlength="24" inputmode="tel" autocomplete="tel" dir="ltr"></label>
          <label class="td-field td-span" id="tdFEmail"><span>{esc(t["f_email"])}</span><input name="email" type="email" maxlength="100" inputmode="email" autocomplete="email" dir="ltr"></label>
        </div>
        <details class="td-more" id="tdMore">
          <summary><span>{esc(t["grp_opt"])}</span></summary>
          <div class="td-more-body">
            <p class="td-more-note">{esc(t["grp_opt_note"])}</p>
            <div class="td-grid">
              <label class="td-field"><span>{esc(t["f_role"])}</span><input name="role" type="text" maxlength="80" placeholder="{esc(t["ph_role"])}"></label>
              <label class="td-field"><span>{esc(t["f_brand"])}</span><input name="brand" type="text" maxlength="80" autocomplete="organization" placeholder="{esc(t["ph_brand"])}"></label>
              <label class="td-field td-span"><span>{esc(t["f_address"])}</span><input name="address" type="text" maxlength="160" placeholder="{esc(t["ph_address"])}"></label>
              <label class="td-field td-span"><span>{esc(t["f_kakao"])}</span><input name="kakao" type="text" maxlength="200" inputmode="url" dir="ltr" placeholder="https://open.kakao.com/o/..."></label>
            </div>
            <p class="td-links-lbl">{esc(t["links_legend"])}</p>
            <div class="td-grid">
              <label class="td-field"><span>{esc(t["f_youtube"])}</span><input name="youtube" type="url" maxlength="200" inputmode="url" dir="ltr" placeholder="https://youtube.com/@..."></label>
              <label class="td-field"><span>{esc(t["f_instagram"])}</span><input name="instagram" type="url" maxlength="200" inputmode="url" dir="ltr" placeholder="https://instagram.com/..."></label>
              <label class="td-field"><span>{esc(t["f_tiktok"])}</span><input name="tiktok" type="url" maxlength="200" inputmode="url" dir="ltr" placeholder="https://tiktok.com/@..."></label>
              <label class="td-field"><span>{esc(t["f_facebook"])}</span><input name="facebook" type="url" maxlength="200" inputmode="url" dir="ltr" placeholder="https://facebook.com/..."></label>
              <label class="td-field td-span"><span>{esc(t["f_website"])}</span><input name="website" type="url" maxlength="200" inputmode="url" dir="ltr" placeholder="https://..."></label>
            </div>
            <div class="td-grid">
              <label class="td-field td-span"><span>{esc(t["f_theme"])}</span><select name="theme">
                <option value="">{esc(t["theme_default"])}</option>
                <option value="그린">{esc(t["theme_green"])}</option>
                <option value="라이트">{esc(t["theme_light"])}</option>
                <option value="다크">{esc(t["theme_dark"])}</option>
              </select></label>
            </div>
            <label class="td-field td-span"><span>{esc(t["f_memo"])}</span><input name="memo" type="text" maxlength="160" placeholder="{esc(t["memo_ph"])}"></label>
            <p class="td-note">{esc(t["logo_note"])}</p>
          </div>
        </details>
        <label class="td-check"><input type="checkbox" id="tdAgree" name="agree" value="1"><span>{t["agree"]}</span></label>
        <p class="panel-err" id="tdErr" role="alert" hidden></p>
        <button class="btn" type="submit" id="tdSubmit">{esc(t["submit"])}</button>
        <div class="td-fallback" id="tdFallback" hidden>
          <a id="tdFallbackMail" href="mailto:shortsevolve.ai@gmail.com">{esc(t["mail_btn"])}</a>
          <a href="https://ig.me/m/shortsevolve" target="_blank" rel="noopener noreferrer">{esc(t["dm_btn"])}</a>
        </div>
      </form>
    </div>
    <div id="tdPanelDone" hidden>
      <p class="mark" aria-hidden="true">✓</p>
      <h2 id="tdDoneTitle">{esc(t["done_title"])}</h2>
      <p class="modal-desc">{esc(t["done_desc"])}</p>
      <button class="panel-close" type="button" data-td-close>{esc(t["close"])}</button>
    </div>
  </div>
</div>

{modal2_html}<div class="modal td-motion-modal" id="tdMotionModal" role="dialog" aria-modal="true" aria-labelledby="tdMotionTitle" aria-hidden="true">
  <div class="panel td-motion-panel" role="document">
    <button class="panel-x" type="button" aria-label="{esc(t["close"])}" data-td-motion-close>✕</button>
    <p class="panel-kicker">REAL PRODUCTION EXAMPLE · 5-SECOND 3D MOTION LOGO</p>
    <h2 id="tdMotionTitle">{esc(t["motion_title"])}</h2>
    <video id="tdMotionVideo" controls playsinline loop preload="none" poster="/deals/assets/yacht-3d-motion-poster.jpg" width="720" height="1280">
      <source src="/deals/assets/yacht-3d-motion-logo-5s.mp4" type="video/mp4">
    </video>
    <p class="modal-desc">{esc(t["motion_desc"])}</p>
    <div class="td-motion-more">
      <p class="td-motion-more-lbl">{esc(t["motion_more_lbl"])}</p>
      <video id="tdMotionSample" controls playsinline loop preload="none" poster="/deals/assets/td-sample-motion.webp" width="360" height="640">
        <source src="/deals/assets/se-3d-motion-logo-5s.mp4" type="video/mp4">
      </video>
    </div>
  </div>
</div>

<script>window.__SE_TD__ = {js_data_txt};</script>
{TD_JS}
{MLO_JS}
<script src="/config/se-track.js" defer></script>
<script src="/config/se-chat.js" defer></script>
<script src="/config/se-viral-loop.js" defer></script>
</body>
</html>
'''



LP_CSS = r"""
  .lp-examples{display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px}
  .lp-examples .td-shot-frame{aspect-ratio:9/16; cursor:default}
  .lp-examples video{display:block; width:100%; height:100%; object-fit:cover; background:#0C1E38; border-radius:14px}
  .lp-what{display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px}
  .lp-what .td-tier p{margin:8px 0 0; font-size:13px; line-height:1.65; color:var(--ink2)}
  .lp-what .td-tier-top{align-items:center}
  @media (max-width:860px){.lp-what{grid-template-columns:1fr}}
  @media (max-width:600px){.lp-examples{grid-template-columns:1fr}}
"""


def render_logo2_slot_page(data, slot2):
    """2호(SE-TD-02) 전용 한국어 상품 랜딩 — /deals/logo-3d-motion/."""
    td = data.get("timedeal") or {}
    t = _td_i18n("ko")
    p2 = t.get("p3") or {}
    lp = t.get("logo_page") or {}
    hold = bool(td.get("hold"))
    mode = data.get("mode", "standby")
    indexable = bool(td.get("indexable"))
    robots = '<meta name="robots" content="index, follow">' if (mode == "live" and indexable) else '<meta name="robots" content="noindex, nofollow">'
    canonical = f"{SITE}/deals/{slot2['slug']}/"
    alts = [f'<link rel="alternate" hreflang="ko" href="{canonical}">']
    for c, info in LANGS.items():
        alts.append(f'<link rel="alternate" hreflang="{c}" href="{SITE}{info["path"]}">')
    alts.append(f'<link rel="alternate" hreflang="x-default" href="{SITE}/deals/en/">')
    hreflang = "\n".join(alts)
    ext = UI_EXTRA["ko"]

    prod_ld = _td2_jsonld(data, slot2, "ko", canonical)
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage",
              "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in lp.get("faq", [])]}
    faq_ld_txt = json.dumps(faq_ld, ensure_ascii=False, indent=2).replace("</", "<\\/")
    jsonld = prod_ld + '\n<script type="application/ld+json">\n' + faq_ld_txt + '\n</script>'

    loc = (slot2.get("i18n") or {}).get("ko") or {}
    p2_title = loc.get("title", "")
    p2_line = loc.get("line", "")
    p2_img = slot2.get("image", "")
    p2_price = _td_money(slot2.get("price_krw"), "ko")
    p2_regular = _td_money(slot2.get("price_regular_krw"), "ko")

    rail = build_lang_dropdown("ko")

    tags = "".join(f'<span class="hero-tag">{esc(x)}</span>' for x in lp.get("tags", []))
    what_html = "\n        ".join(
        f'<article class="td-tier"><div class="td-tier-top"><span class="td-tier-label">0{i}</span><span class="td-tier-range">{esc(rng)}</span></div><p class="td-day-rule">{esc(wt)}</p><p>{esc(wd)}</p></article>'
        for i, (wt, wd, rng) in enumerate(lp.get("what", []), start=1))
    faq_html = "\n          ".join(
        f'<details><summary>{esc(q)}</summary><div class="a">{esc(a)}</div></details>' for q, a in lp.get("faq", []))
    steps_html = "\n            ".join(
        f'<li><span class="td-flow-n" aria-hidden="true">{i}</span><b>{esc(s)}</b></li>' for i, s in enumerate(lp.get("steps", []), start=1))

    units = t["units"]
    zero_txt = "--" if hold else "00"
    unit_labels = "".join(
        f'<div class="td-unit"><b class="td-num" id="td{u}">{zero_txt}</b><span>{esc(lbl)}</span></div>'
        for u, lbl in zip(("D", "H", "M", "S"), units))

    js_i18n = {k: t.get(k, "") for k in (
        "timer_running", "timer_before", "timer_ended", "timer_hold", "timer_hold_window", "now_prefix", "ended_note",
        "day_label", "day_now", "rev_cap", "rev_n", "delivery",
        "submit", "sending", "err_form", "err_agree", "err_send", "f_name", "f_phone", "f_email", "f_memo",
        "lock_before_title", "lock_before_desc", "lock_ended_title", "lock_ended_desc", "lock_hold_title", "lock_hold_desc",
        "review_count", "review_type_review", "review_type_q", "review_anon", "review_helpful", "review_helpful_on",
        "review_err_content", "review_err_agree", "review_err_send", "review_sending", "review_submit", "review_done")}
    js_i18n["units"] = units
    js_i18n["rev_1"] = t.get("rev_1", "")
    js_i18n["rev_2"] = t.get("rev_2", "")
    js_i18n["timer_running"] = p2.get("timer_running") or t.get("timer_running", "")
    js_i18n["timer_before"] = p2.get("timer_running") or t.get("timer_before", "")
    js_i18n["timer_ended"] = p2.get("timer_ended") or t.get("timer_ended", "")
    js_i18n["timer_hold"] = p2.get("timer_hold") or t.get("timer_hold", "")
    js_i18n["ended_note"] = p2.get("ended_note") or t.get("ended_note", "")
    js_data = {
        "code": "ko", "start": td.get("starts_at"), "end": td.get("ends_at"), "hold": hold, "days": [],
        "i18n": js_i18n, "samples": {}, "reviews": [],
        "p2": p2, "p2title": p2_title,
        "title": p2_title, "mailSubject": "[3호 시안 확인 신청]",
    }
    js_data_txt = json.dumps(js_data, ensure_ascii=False).replace("</", "<\\/")
    modal2_html = _td2_modal_html(t, p2)
    viral_block = _viral_block("general", "ko", _td_reviews())

    return f'''<!doctype html>
<html lang="ko" dir="ltr" data-theme="light">
<head>
<script src="/config/se-lang-auto.js"></script>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-SFYTT2GVT5"></script>
<script>window.dataLayer = window.dataLayer || []; function gtag(){{dataLayer.push(arguments);}} gtag('js', new Date()); gtag('config', 'G-SFYTT2GVT5');</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#F7ECD2">
{robots}
<meta name="generator" content="{GENERATOR_MARK}">
<title>{esc(lp.get("html_title", p2_title))}</title>
<meta name="description" content="{esc(lp.get("meta_desc", p2_line))}">
<meta property="og:type" content="product">
<meta property="og:site_name" content="EVOLVE GATE · 에볼브 게이트">
<meta property="og:title" content="{esc(lp.get("html_title", p2_title))}">
<meta property="og:description" content="{esc(lp.get("meta_desc", p2_line))}">
<meta property="og:url" content="{esc(canonical)}">
<meta property="og:image" content="{esc(p2_img)}">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="text/markdown" href="https://shortsevolve.com/llms.txt">
<link rel="canonical" href="{esc(canonical)}">
{hreflang}
<link rel="icon" href="/deals/assets/logo.jpg">
<style>{CARD_CSS}{TD_CSS}{LP_CSS}</style>
{jsonld}
</head>
<body id="top">
<header class="topbar">
  <div class="wrap nav">
    <a class="brand" href="/deals/" aria-label="EVOLVE GATE">
      <img src="/deals/assets/logo.jpg" alt="EVOLVE GATE" width="32" height="32">
      <span class="brand-txt"><strong>EVOLVE GATE</strong><span>GLOBAL BOUTIQUE</span></span>
    </a>
    <span class="nav-spacer"></span>
    <a class="nav-partner" href="/deals/partner/">{esc(ext["partner_short"])}</a>
  </div>
</header>
<div class="lang-rail">
  <nav class="lang-nav" aria-label="Language">
      {rail}
  </nav>
</div>
<main>
  <section class="hero td-hero" aria-labelledby="heroTitle">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="hero-kicker">{esc(lp.get("kicker", ""))}</p>
        <h1 id="heroTitle">{lp.get("h1", "")}</h1>
        <p class="hero-lead">{lp.get("lead", "")}</p>
        <div class="hero-tags">{tags}</div>
      </div>
      <figure class="hero-cf">
        <span class="cf-halo" aria-hidden="true"></span>
        <div class="cf-frame">
          <video controls playsinline preload="metadata" poster="/deals/assets/yacht-3d-motion-poster.jpg" width="720" height="1280" aria-label="5초 3D 모션 로고 실제 제작 예시 — 요트 공유 동호회">
            <source src="/deals/assets/yacht-3d-motion-logo-5s.mp4" type="video/mp4">
          </video>
          <span class="cf-glass" aria-hidden="true"></span>
          <span class="cf-sheen" aria-hidden="true"></span>
          <span class="cf-pill"><i aria-hidden="true"></i>5-SECOND 3D MOTION LOGO</span>
        </div>
        <figcaption><i aria-hidden="true">▶</i> 실제 제작 예시 · 요트 공유 동호회 · <b>5초 3D 모션 로고</b></figcaption>
      </figure>
    </div>
  </section>

  <section class="showcase" id="showcase" aria-labelledby="showTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">01</span>{esc(p2.get("kicker", ""))}</p>
        <h2 id="showTitle">{esc(p2.get("heading", ""))}</h2>
      </div>
      <article class="td-card td-card-p2" id="dealCard2">
        <div class="td-media">
          <div class="td-media-wrap">
            <img src="{esc(p2_img)}" alt="{esc(p2_title)}" width="1200" height="630" decoding="async">
            <span class="td-media-badge">{esc(p2.get("badge", ""))}</span>
          </div>
        </div>
        <div class="td-body">
          <div class="body-top">
            <span class="gate-badge">{esc(p2.get("badge", ""))}</span>
          </div>
          <h3 class="td-name">{esc(p2_title)}</h3>
          <p class="td-line">{esc(p2_line)}</p>
          <p class="td-p2-note">{esc(p2.get("starter_note", ""))}</p>
          <div class="td-price-row">
            <div>
              <p class="td-price-old"><span>{esc(t["regular_label"])}</span> <s>{esc(p2_regular)}</s></p>
              <p class="td-price-now">{esc(p2_price)}</p>
              <p class="td-price-note">{esc(p2.get("price_note", ""))}</p>
            </div>
            <span class="td-save">{esc(p2.get("save_label") or t["deal_label"])}</span>
          </div>
          <div class="cta-wrap">
            <button class="btn" type="button" id="td2MainCta" data-td2-open>{esc(p2.get("cta", ""))} <span aria-hidden="true">&#8594;</span></button>
            <p class="cta-note">{esc(p2.get("cta_note", ""))}</p>
          </div>
        </div>
      </article>
    </div>
  </section>

  <section class="td-sec" id="examples" aria-labelledby="lpExTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">02</span>REAL PRODUCTION EXAMPLES</p>
        <h2 id="lpExTitle">{esc(lp.get("examples_title", ""))}</h2>
        <span class="sec-note">{esc(lp.get("examples_note", ""))}</span>
      </div>
      <div class="lp-examples">
        <figure class="td-shot">
          <div class="td-shot-frame">
            <video controls playsinline preload="metadata" poster="/deals/assets/yacht-3d-motion-poster.jpg" width="720" height="1280" aria-label="5초 3D 모션 로고 실제 제작 예시 — 요트 공유 동호회">
              <source src="/deals/assets/yacht-3d-motion-logo-5s.mp4" type="video/mp4">
            </video>
          </div>
          <figcaption class="td-shot-cap"><span class="td-shot-no" aria-hidden="true">①</span><span class="td-shot-txt"><b>요트 공유 동호회</b><span>실제 제작 예시 · 5초 3D 모션 로고</span></span></figcaption>
        </figure>
        <figure class="td-shot">
          <div class="td-shot-frame">
            <video controls playsinline preload="metadata" poster="/deals/assets/td-sample-motion.webp" width="360" height="640" aria-label="샘플 — 쇼츠 에볼브 5초 3D 모션 로고">
              <source src="/deals/assets/se-3d-motion-logo-5s.mp4" type="video/mp4">
            </video>
          </div>
          <figcaption class="td-shot-cap"><span class="td-shot-no" aria-hidden="true">②</span><span class="td-shot-txt"><b>샘플 · 쇼츠 에볼브</b><span>5초 3D 모션 로고</span></span></figcaption>
        </figure>
      </div>
    </div>
  </section>

  <section class="td-sec" id="what" aria-labelledby="lpWhatTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">03</span>WHAT'S INCLUDED</p>
        <h2 id="lpWhatTitle">{esc(lp.get("what_title", ""))}</h2>
      </div>
      <div class="lp-what">
        {what_html}
      </div>
    </div>
  </section>

  <section class="td-sec" id="timer" aria-labelledby="tdTimerTitle">
    <div class="wrap">
      <div class="td-panel td-timer" id="tdTimer">
        <p class="td-kicker">{esc(t["timer_kicker"])}</p>
        <h2 id="tdTimerTitle">{esc((p2.get("timer_hold") if hold else p2.get("timer_running")) or (t["timer_hold"] if hold else t["timer_running"]))}</h2>
        <p class="td-timer-window" id="tdTimerWindow" dir="ltr">{esc(t["timer_hold_window"] if hold else t["timer_window"])}</p>
        <div class="td-timer-grid" role="timer" aria-live="off">{unit_labels}</div>
        <div class="td-progress" aria-hidden="true"><i id="tdProg"></i></div>
        <p class="td-now" id="tdNowLine" hidden><i aria-hidden="true"></i><span>{esc(t["now_prefix"])}</span> <b id="tdNowDay"></b> · <span id="tdNowRule"></span></p>
        <p class="td-ended" id="tdEndedNote" hidden>{esc(p2.get("ended_note") or t["ended_note"])}</p>
      </div>
    </div>
  </section>

  <section class="td-sec" id="apply" aria-labelledby="lpPayTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">04</span>HOW IT WORKS</p>
        <h2 id="lpPayTitle">{esc(lp.get("steps_title", ""))}</h2>
      </div>
      <div class="td-pay">
        <div class="td-panel td-pay-info">
          <p class="td-pay-desc">{esc(p2.get("modal_desc", ""))}</p>
          <div class="td-pay-price"><span>{esc(p2.get("save_label") or t["deal_label"])}</span><b>{esc(p2_price)}</b><s>{esc(p2_regular)}</s></div>
          <p class="td-price-note">{esc(p2.get("price_note", ""))}</p>
          <p class="td-p2-note">{esc(p2.get("starter_note", ""))}</p>
          <button class="btn" type="button" data-td2-open>{esc(p2.get("cta", ""))} <span aria-hidden="true">&#8594;</span></button>
        </div>
        <div class="td-panel td-flow">
          <p class="td-kicker">{esc(p2.get("modal_kicker", ""))}</p>
          <ol class="td-flow-list">
            {steps_html}
          </ol>
          <p class="td-note">{esc(p2.get("flow_note") or t["flow_note"])}</p>
          <p class="td-note">{esc(t["biz_label"])} <b class="td-num" dir="ltr">601-03-37655</b></p>
        </div>
      </div>
    </div>
  </section>

  <section class="faq-sec" id="faq" aria-labelledby="faqTitle">
    <div class="wrap">
      <div class="faq-wrap">
        <div class="sec-head">
          <p class="kicker"><span class="sec-idx">05</span>FAQ</p>
          <h2 id="faqTitle">{esc(lp.get("faq_title", ""))}</h2>
        </div>
        <div class="faq">
          {faq_html}
        </div>
      </div>
    </div>
  </section>

  {viral_block}

  <section class="partner-banner" aria-label="{esc(ext["pb_title"])}">
    <div class="wrap">
      <p class="pb-text"><b>{esc(ext["pb_title"])}</b><span class="dot">·</span>{esc(ext["pb_terms"])}</p>
      <a class="pb-btn" href="/deals/partner/">{esc(ext.get("pb_btn") or "제휴사 입점 신청 →")}</a>
    </div>
  </section>
</main>

<footer>
  <div class="wrap">
    <div class="foot-top">
      <span dir="ltr">© 2026 SHORTS EVOLVE · EVOLVE GATE · shortsevolve.ai@gmail.com</span>
      <div class="foot-links">
        <a href="/deals/privacy/">{esc(ext["foot_privacy"])}</a>
        <a href="/deals/terms/">{esc(ext["foot_terms"])}</a>
        <a href="/deals/partner/">{esc(ext["foot_partner"])}</a>
      </div>
    </div>
    <p class="biz"><b>쇼츠 에볼브</b> · <b>{esc(t["biz_label"])}</b> <span dir="ltr">601-03-37655</span> · <span dir="ltr">shortsevolve.ai@gmail.com</span></p>
  </div>
</footer>

{modal2_html}
<script>window.__SE_TD__ = {js_data_txt};</script>
{TD_JS}
<script src="/config/se-track.js" defer></script>
<script src="/config/se-chat.js" defer></script>
<script src="/config/se-viral-loop.js" defer></script>
</body>
</html>
'''



SHOWROOM_LP_CSS = r"""
  .sh-hero-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:clamp(16px,3vw,32px);align-items:center}
  .sh-hero h1{font-size:clamp(30px,5vw,52px);line-height:1.16;letter-spacing:-.04em;margin:12px 0 0;font-weight:900}
  .sh-hero h1 em{font-style:normal;color:var(--gold2)}
  .sh-hero .hero-lead{margin:14px 0 0;font-size:15px;line-height:1.75;color:var(--ink2)}
  .sh-shot{border-radius:22px;border:1px solid var(--goldline);overflow:hidden;box-shadow:var(--shadow-lg);background:var(--paper)}
  .sh-shot img{display:block;width:100%;height:auto;aspect-ratio:1200/630;object-fit:cover}
  .sh-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .sh-step{padding:18px 16px;border:1px solid var(--goldline);border-radius:18px;background:var(--paper);min-width:0}
  .sh-step .n{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--ink);color:#F8EEDB;font-size:12px;font-weight:900}
  html[data-theme="dark"] .sh-step .n{background:var(--gold);color:#14110A}
  .sh-step b{display:block;margin-top:10px;font-size:15px;font-weight:900;line-height:1.4}
  .sh-step p{margin:6px 0 0;font-size:12.5px;line-height:1.65;color:var(--muted);font-weight:600}
  .sh-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px}
  .sh-item{padding:16px;border:1px solid var(--line);border-radius:16px;background:var(--paper);min-width:0}
  .sh-item b{display:block;font-size:14.5px;font-weight:900;line-height:1.4}
  .sh-item span{display:block;margin-top:5px;font-size:12.5px;line-height:1.6;color:var(--muted);font-weight:600}
  .sh-alert{margin:14px 0 0;padding:12px 14px;border:1px dashed var(--goldline);border-radius:14px;background:var(--goldsoft);font-size:12.5px;line-height:1.65;font-weight:700;color:var(--ink2)}
  @media (max-width:860px){.sh-hero-grid{grid-template-columns:1fr}.sh-steps,.sh-list{grid-template-columns:1fr}}
"""


def render_showroom_slot_page(data, slot):
    """2호(SE-TD-02) 전용 한국어 상품 랜딩 — /deals/showroom-72h/ (C 블록 15개국어 AI 웹 쇼룸 · 72시간 먼저 써 보고 결제)."""
    td = data.get("timedeal") or {}
    t = _td_i18n("ko")
    p2 = t.get("p2") or {}
    hold = bool(td.get("hold"))
    mode = data.get("mode", "standby")
    indexable = bool(td.get("indexable"))
    robots = '<meta name="robots" content="index, follow">' if (mode == "live" and indexable) else '<meta name="robots" content="noindex, nofollow">'
    canonical = f"{SITE}/deals/{slot['slug']}/"
    alts = [f'<link rel="alternate" hreflang="ko" href="{canonical}">']
    for c, info in LANGS.items():
        alts.append(f'<link rel="alternate" hreflang="{c}" href="{SITE}{info["path"]}">')
    alts.append(f'<link rel="alternate" hreflang="x-default" href="{SITE}/deals/en/">')
    hreflang = "\n".join(alts)
    ext = UI_EXTRA["ko"]
    reviews = _td_reviews()
    viral_block = _viral_block("showroom", "ko", reviews)

    loc = (slot.get("i18n") or {}).get("ko") or {}
    p_title = loc.get("title", "")
    p_line = loc.get("line", "")
    p_img = slot.get("image", "")
    p_img_local = p_img.replace(SITE, "") if p_img.startswith(SITE) else p_img
    p_price = _td_money(slot.get("price_krw"), "ko")
    p_regular = _td_money(slot.get("price_regular_krw"), "ko")

    faq = [
        ("2호 15개국어 AI 웹 쇼룸은 무엇인가요?",
         "홈·상품·FAQ·약관으로 이루어진 쇼룸 본체를 한국어 포함 15개국어로 만들고, 국내 결제(스마트스토어·계좌이체)와 해외 결제(PayPal), 모바일 명함·5링크 허브, GEO 구조화(JSON-LD·llms.txt·hreflang)까지 한 번에 세팅해 드리는 셀프 키트입니다. 130,000원(부가세 별도)이며 대행가 130만 원의 1/10입니다."),
        ("72시간 먼저 써 보고 결제는 어떻게 하나요?",
         "선결제 0원으로 체험을 신청하시면 우리 도메인의 전용 체험 링크(shortsevolve.com/trial/내주소/)를 72시간(3일) 동안 열어 드립니다. 기간 안에 먼저 써 보시고 마음에 드실 때 130,000원을 결제하시면 원본 HTML 파일 전체와 영구 링크를 100% 인계해 드립니다."),
        ("체험 기간에는 무엇이 잠기나요?",
         "체험 중에는 원본 HTML 다운로드와 전체 코드 복사가 잠깁니다. 우리 도메인 체험 링크 안에서 쇼룸 화면·15개국어 전환·결제 동선을 모두 써 보실 수 있고, 결제가 확인되면 원본 HTML 전체·큐브 계정·처음_시작하기 안내서를 드립니다."),
        ("체험 만료가 가까워지면 알려 주나요?",
         "네. 체험 만료 24시간 전과 1시간 전에 신청하신 이메일로 만료 임박 알림을 보내 드립니다. 알림을 받으신 뒤 기간 안에 결제하시면 작성하신 내용 그대로 이어서 인계해 드립니다."),
        ("1호 스타터와 어떻게 다른가요?",
         "1호는 15개국어 디지털 명함 + 링크허브(24시간 먼저 써 보고 결제 · 99,000원 대행 / 셀프 20,000원)이고, 2호는 C 블록 쇼룸 본체까지 통째로 만드는 상품(72시간 먼저 써 보고 결제 · 130,000원)입니다. 1호를 먼저 쓴 분은 20,000원 결제분을 차감한 차액 79,000원만 추가해 1호 대행으로 업그레이드하실 수 있습니다."),
        ("타임딜 기간이 언제까지인가요?",
         "2026년 12월 26일 09:00(KST)까지입니다. 신청 순서대로 안내드리므로 기간 안에 신청하시면 동일한 혜택이 적용됩니다."),
    ]
    faq_html = "\n          ".join(f'<details><summary>{esc(q)}</summary><div class="a">{esc(a)}</div></details>' for q, a in faq)
    faq_ld = json.dumps({"@context": "https://schema.org", "@type": "FAQPage",
                         "mainEntity": [{"@type": "Question", "name": q,
                                         "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]},
                        ensure_ascii=False, indent=2).replace("</", "<\\/")
    prod_ld = _td2_jsonld(data, slot, "ko", canonical)
    jsonld = prod_ld + '\n<script type="application/ld+json">\n' + faq_ld + '\n</script>'

    rail = build_lang_dropdown("ko")
    tags = ["130,000원 셀프 키트 (부가세 별도)", "72시간(3일) 먼저 써 보고 결제", "원본 HTML은 결제 후 100% 인계", "15개국어 + 국내외 결제 + 명함·허브"]
    tags_html = "".join(f'<span class="hero-tag">{esc(x)}</span>' for x in tags)

    what = [
        ("쇼룸 본체 15개국어", "홈·상품·FAQ·약관 페이지를 한국어 포함 15개국어(아랍어 RTL 포함)와 hreflang으로 세팅합니다.", "3만 + 6만"),
        ("국내 결제 연결", "스마트스토어·계좌이체 등 국내 결제 버튼을 쇼룸의 [지금 구매하기]에 연결합니다.", "1만"),
        ("해외 결제 연결", "PayPal 등 해외 결제 버튼을 연결해 15개국 방문자가 바로 결제하게 합니다.", "1만"),
        ("모바일 명함 (.vcf)", "연락처 저장·전화·카카오톡·오시는 길이 들어간 15개국어 모바일 명함을 만듭니다.", "1만"),
        ("5링크 허브", "유튜브·인스타그램·틱톡·페이스북·X(트위터) + 블로그를 한 페이지로 묶습니다.", "1만"),
        ("GEO 구조화", "JSON-LD·llms.txt·질문형 FAQ로 AI 추천과 검색이 읽기 좋은 구조를 세팅합니다.", "포함"),
    ]
    what_html = "\n        ".join(
        f'<article class="sh-item"><b>{esc(a)}</b><span>{esc(b)}</span><span><strong>{esc(c)}</strong></span></article>'
        for a, b, c in what)

    steps = [
        ("선결제 0원 · 체험 신청", "성함·연락처·이메일만 적으시면 72시간 체험 링크를 이메일로 보내 드립니다."),
        ("72시간(3일) 먼저 써 보기", "우리 도메인 체험 링크에서 15개국어 전환·결제 동선을 직접 써 보세요. 원본은 결제 후 인계합니다."),
        ("마음에 드시면 결제 → 원본 인계", "130,000원을 결제하시면 원본 HTML 전체와 영구 링크를 100% 인계해 드립니다."),
    ]
    steps_html = "\n        ".join(
        f'<article class="sh-step"><span class="n" aria-hidden="true">{i}</span><b>{esc(a)}</b><p>{esc(b)}</p></article>'
        for i, (a, b) in enumerate(steps, start=1))

    hold_hint = '<p class="sh-alert">지금은 최종 검수 중입니다. 오픈되면 이 신청서로 바로 72시간 체험을 신청할 수 있습니다.</p>' if hold else ''

    return f'''<!doctype html>
<html lang="ko" dir="ltr" data-theme="light">
<head>
<script src="/config/se-lang-auto.js"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-SFYTT2GVT5"></script>
<script>window.dataLayer = window.dataLayer || []; function gtag(){{dataLayer.push(arguments);}} gtag('js', new Date()); gtag('config', 'G-SFYTT2GVT5');</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#F7ECD2">
{robots}
<meta name="generator" content="{GENERATOR_MARK}">
<title>2호 · 15개국어 AI 웹 쇼룸 — 72시간 먼저 써 보고 결제 · 130,000원 | 쇼츠 에볼브</title>
<meta name="description" content="C 블록 15개국어 AI 웹 쇼룸을 독립 상품으로 출격. 선결제 0원으로 72시간(3일) 먼저 써 보시고 마음에 드실 때 130,000원 결제하면 원본 HTML 전체와 영구 링크를 100% 인계합니다. 원본 다운로드·코드 복사는 결제 후에만 열립니다.">
<meta property="og:type" content="product">
<meta property="og:site_name" content="EVOLVE GATE · 에볼브 게이트">
<meta property="og:title" content="2호 · 15개국어 AI 웹 쇼룸 — 72시간 먼저 써 보고 결제">
<meta property="og:description" content="선결제 0원 · 72시간(3일) 먼저 써 보고 결제 · 130,000원 셀프 키트 · 원본 HTML은 결제 후 인계">
<meta property="og:url" content="{esc(canonical)}">
<meta property="og:image" content="{esc(p_img)}">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="text/markdown" href="https://shortsevolve.com/llms.txt">
<link rel="canonical" href="{esc(canonical)}">
{hreflang}
<link rel="icon" href="/deals/assets/logo.jpg">
<style>{CARD_CSS}{TD_CSS}{SHOWROOM_LP_CSS}</style>
{jsonld}
</head>
<body id="top">
<header class="topbar">
  <div class="wrap nav">
    <a class="brand" href="/deals/" aria-label="EVOLVE GATE">
      <img src="/deals/assets/logo.jpg" alt="EVOLVE GATE" width="32" height="32">
      <span class="brand-txt"><strong>EVOLVE GATE</strong><span>GLOBAL BOUTIQUE</span></span>
    </a>
    <span class="nav-spacer"></span>
    <a class="nav-partner" href="/deals/partner/">{esc(ext["partner_short"])}</a>
  </div>
</header>
<div class="lang-rail">
  <nav class="lang-nav" aria-label="Language">
      {rail}
  </nav>
</div>
<main>
  <section class="hero td-hero sh-hero" aria-labelledby="heroTitle">
    <div class="wrap sh-hero-grid">
      <div class="hero-copy">
        <p class="hero-kicker">2호 상품 · C 블록 · 15개국어 AI 웹 쇼룸</p>
        <h1 id="heroTitle">15개국어 AI 웹 쇼룸,<br><em>72시간 먼저 써 보고 결제</em></h1>
        <p class="hero-lead"><b>선결제 0원</b>으로 72시간(3일) 동안 우리 도메인 체험 링크에서 먼저 써 보시고, 마음에 드실 때만 결제하세요. <b>원가 0원·회수 100% 가능한 C 블록</b>만 독립 상품으로 출격했습니다. 쇼룸 본체(홈·상품·FAQ·약관) 15개국어 + 국내외 결제 연결 + 모바일 명함·링크허브 + GEO 구조화까지 포함합니다.</p>
        <div class="hero-tags">{tags_html}</div>
      </div>
      <figure class="sh-shot">
        <img src="{esc(p_img_local)}" alt="2호 · 15개국어 AI 웹 쇼룸 — 72시간(3일) 먼저 써 보고 결제" width="1200" height="630" decoding="async">
      </figure>
    </div>
  </section>

  <section class="td-sec" id="apply" aria-labelledby="shPriceTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">01</span>2호 상품 · 72시간 먼저 써 보고 결제</p>
        <h2 id="shPriceTitle">{esc(p2.get("heading", ""))}</h2>
        <span class="sec-note">{esc(p2.get("note", ""))}</span>
      </div>
      <article class="td-card td-card-p2" id="dealCard2">
        <div class="td-media">
          <div class="td-media-wrap">
            <img src="{esc(p_img_local)}" alt="{esc(p_title)}" width="1200" height="630" decoding="async">
            <span class="td-media-badge">{esc(p2.get("badge", ""))}</span>
          </div>
        </div>
        <div class="td-body">
          <div class="body-top"><span class="gate-badge">{esc(p2.get("badge", ""))}</span></div>
          <h3 class="td-name">{esc(p_title)}</h3>
          <p class="td-line">{esc(p_line)}</p>
          <p class="td-p2-note">{esc(p2.get("starter_note", ""))}</p>
          <div class="td-price-row">
            <div>
              <p class="td-price-old"><span>정가</span> <s>{esc(p_regular)}</s></p>
              <p class="td-price-now">{esc(p_price)}</p>
              <p class="td-price-note">{esc(p2.get("price_note", ""))}</p>
            </div>
            <span class="td-save">{esc(p2.get("save_label", ""))}</span>
          </div>
          <div class="cta-wrap">
            <a class="btn" href="/deals/#apply" id="shApplyCta">72시간 먼저 써 보기 신청하기 <span aria-hidden="true">&#8594;</span></a>
            <p class="cta-note">{esc(p2.get("cta_note", ""))}</p>
          </div>
          {hold_hint}
        </div>
      </article>
    </div>
  </section>

  <section class="td-sec" id="steps" aria-labelledby="shStepsTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">02</span>72-HOUR TRY, THEN PAY</p>
        <h2 id="shStepsTitle">선결제 0원 — 72시간(3일) 먼저 써 보는 3단계</h2>
      </div>
      <div class="sh-steps">
        {steps_html}
      </div>
      <p class="sh-alert">⏰ 체험 만료 24시간 전과 1시간 전, 신청하신 이메일로 만료 임박 알림을 보내 드립니다. 체험 중에는 원본 HTML 다운로드·전체 코드 복사가 잠기고, 결제 완료 시에만 원본 파일과 영구 링크를 인계합니다.</p>
    </div>
  </section>

  <section class="td-sec" id="what" aria-labelledby="shWhatTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">03</span>WHAT'S INCLUDED</p>
        <h2 id="shWhatTitle">130,000원에 포함되는 것 — 대행가 130만 원의 1/10</h2>
      </div>
      <div class="sh-list">
        {what_html}
      </div>
    </div>
  </section>

  <section class="td-sec" id="viral" aria-labelledby="shViralTitle">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker"><span class="sec-idx">04</span>GIVE &amp; TAKE · REVIEW → 3 TICKETS</p>
        <h2 id="shViralTitle">후기 한 줄 → 지인 3분께 티켓 3장</h2>
      </div>
    </div>
    {viral_block}
  </section>

  <section class="faq-sec" id="faq" aria-labelledby="faqTitle">
    <div class="wrap">
      <div class="faq-wrap">
        <div class="sec-head">
          <p class="kicker"><span class="sec-idx">05</span>FAQ</p>
          <h2 id="faqTitle">자주 묻는 질문</h2>
        </div>
        <div class="faq">
          {faq_html}
        </div>
      </div>
    </div>
  </section>

  <section class="partner-banner" aria-label="{esc(ext["pb_title"])}">
    <div class="wrap">
      <p class="pb-text"><b>{esc(ext["pb_title"])}</b><span class="dot">·</span>{esc(ext["pb_terms"])}</p>
      <a class="pb-btn" href="/deals/partner/">제휴사 입점 신청 →</a>
    </div>
  </section>
</main>

<footer>
  <div class="wrap">
    <div class="foot-top">
      <span dir="ltr">© 2026 SHORTS EVOLVE · EVOLVE GATE · shortsevolve.ai@gmail.com</span>
      <div class="foot-links">
        <a href="/deals/privacy/">{esc(ext["foot_privacy"])}</a>
        <a href="/deals/terms/">{esc(ext["foot_terms"])}</a>
        <a href="/deals/partner/">{esc(ext["foot_partner"])}</a>
      </div>
    </div>
    <p class="biz"><b>쇼츠 에볼브</b> · <b>{esc(t["biz_label"])}</b> <span dir="ltr">601-03-37655</span> · <span dir="ltr">shortsevolve.ai@gmail.com</span></p>
  </div>
</footer>

<script src="/config/se-track.js" defer></script>
<script src="/config/se-chat.js" defer></script>
<script src="/config/se-viral-loop.js" defer></script>
</body>
</html>
'''


def main():
    pfile = os.path.join(BASE_DIR, "products.json")
    with open(pfile, "r", encoding="utf-8") as f:
        data = json.load(f)

    warnings = validate(data)
    for w in warnings:
        print("WARN:", w)

    mode = data.get("mode", "standby")
    active = [s for s in data.get("slots", []) if s.get("active") and mode == "live"]

    td_mode = _td_on(data)
    if td_mode:
        # 1호 72시간 타임딜 레이어 — 한국어 메인 + 13개 언어 + 상품 랜딩(ko)
        with open(os.path.join(BASE_DIR, "index.html"), "w", encoding="utf-8") as f:
            f.write(render_td_page(data, "ko"))
        for code in LANGS:
            out_dir = os.path.join(BASE_DIR, code)
            os.makedirs(out_dir, exist_ok=True)
            with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
                f.write(render_td_page(data, code))
        for s in active:
            out_dir = os.path.join(BASE_DIR, s["slug"])
            os.makedirs(out_dir, exist_ok=True)
            with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
                if s.get("slug") == "logo-3d-motion":
                    f.write(render_logo2_slot_page(data, s))
                elif s.get("slug") == "showroom-72h":
                    f.write(render_showroom_slot_page(data, s))
                else:
                    f.write(render_td_page(data, "ko", slot=s))
    else:
        # Korean main /deals/index.html — same engine, same design tokens (v3.0)
        with open(os.path.join(BASE_DIR, "index.html"), "w", encoding="utf-8") as f:
            f.write(render_ko_main(data))

        for code, ui in LANGS.items():
            out_dir = os.path.join(BASE_DIR, code)
            os.makedirs(out_dir, exist_ok=True)
            with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
                f.write(render_lang_page(data, code, ui))

        # Korean product page per active slot — only in live mode (never for standby/fake products)
        for s in active:
            out_dir = os.path.join(BASE_DIR, s["slug"])
            os.makedirs(out_dir, exist_ok=True)
            with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
                f.write(render_ko_slot_page(data, s))
    _cleanup_old_slot_pages({s["slug"] for s in active})

    with open(os.path.join(BASE_DIR, "rotation.json"), "w", encoding="utf-8") as f:
        json.dump(build_rotation_manifest(data), f, ensure_ascii=False, indent=2)

    with open(os.path.join(BASE_DIR, "feed.xml"), "w", encoding="utf-8") as f:
        f.write(build_feed_xml(data, "KRW"))

    with open(os.path.join(BASE_DIR, "feed-en.xml"), "w", encoding="utf-8") as f:
        f.write(build_feed_xml(data, "USD"))

    # 실제 체험 샘플 페이지 — 샘플 A·B·C (/deals/sample-card/ · /deals/sample-hub/) · noindex, nofollow
    sample_msg = ""
    try:
        import sample_pages
        sample_pages.write_sample_pages(BASE_DIR)
        sample_msg = " + sample-card + sample-hub"
    except Exception as e:
        print("WARN: sample pages not written:", e)

    print(f"Built 14 global language pages + Korean main + {len(active)} Korean slot page(s) + rotation.json + feed.xml + feed-en.xml{sample_msg} "
          f"(mode={mode}, active={len(active)}/{len(data.get('slots', []))}, languages={len(ALL_LANG_CODES)})")


if __name__ == "__main__":
    main()
