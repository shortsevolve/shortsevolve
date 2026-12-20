#!/usr/bin/env python3
"""
Shorts Evolve · Evolve Gate (에볼브 게이트) Global Showroom Engine  v2.3
(Luxury boutique template: ivory · champagne gold · deep charcoal · coral accent · 1 + 4 gate showcase)
========================================================================
Reads  deals/products.json  and compiles:

  /deals/{en,ja,zh,es,fr,hi,de,ar,pt,it,th,id,vi}/index.html   13 global language pages
                                           (hreflang, Product & VideoObject JSON-LD · ar = RTL)
                                           + Korean main /deals/ = 14 languages in total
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
RESERVED_SLUGS = {"en", "ja", "zh", "es", "fr", "hi", "de", "ar", "pt", "it", "th", "id", "vi", "ko", "partner", "privacy", "terms", "assets"}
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
    }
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
OG_LOCALE = {"en": "en_US", "ja": "ja_JP", "zh": "zh_CN", "es": "es_ES", "fr": "fr_FR", "hi": "hi_IN",
            "de": "de_DE", "ar": "ar_AR", "pt": "pt_BR", "it": "it_IT", "th": "th_TH", "id": "id_ID", "vi": "vi_VN"}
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


CARD_CSS = """
  :root{--bg:#F5F7F3;--card:#FCFAF4;--ink:#1D1A16;--ink2:#4A4237;--muted:#5E6659;--muted2:#7D8478;--gold:#8A6A1E;--gold2:#A8842F;--goldsoft:#EFEBDD;--goldline:rgba(138,106,30,.30);--coral:#DD5238;--coraldeep:#BF3F27;--coralsoft:#FBEDE7;--line:#E2E8E1;--danger:#B91C1C}
  *{box-sizing:border-box}
  [hidden]{display:none!important}
  body{margin:0;background:var(--bg);color:var(--ink);font-family:Pretendard,"Noto Sans KR",system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1.6;word-break:keep-all;overflow-wrap:break-word}
  .wrap{width:min(1040px,100% - 32px);margin:0 auto;padding:20px 0 60px}
  .top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding-bottom:16px;border-bottom:1px solid var(--line)}
  .top-right{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .brand{display:flex;align-items:center;gap:10px;font-weight:900;text-decoration:none;color:inherit;letter-spacing:.02em}
  .brand img{width:32px;height:32px;border-radius:50%;box-shadow:0 0 0 1px var(--goldline)}
  .langs{display:flex;flex-wrap:wrap;gap:5px}
  .langs a{padding:5px 9px;border-radius:999px;border:1px solid var(--line);font-size:11.5px;text-decoration:none;color:var(--muted);background:var(--card)}
  .langs a.active{background:var(--ink);color:#F8EEDB;border-color:var(--ink);font-weight:700}
  .top-cta{padding:8px 13px;border-radius:999px;background:var(--ink);color:#F8EEDB;font-size:11.5px;font-weight:800;text-decoration:none}
  .top-cta:hover{background:var(--coral)}
  .hero{padding:26px 0 18px}
  .kicker{font-size:10.5px;font-weight:800;letter-spacing:.18em;color:var(--gold);margin:0 0 6px}
  h1{margin:0 0 10px;font-size:clamp(24px,4vw,38px);line-height:1.2;letter-spacing:-.02em}
  .sub{margin:0;color:var(--muted);max-width:640px;font-size:14px}
  .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:18px}
  .grid.single{grid-template-columns:minmax(0,620px)}
  .card{background:var(--card);border:1px solid var(--goldline);border-radius:20px;padding:0;overflow:hidden;box-shadow:0 16px 40px rgba(74,56,25,.08);display:flex;flex-direction:column;transition:border-color .15s ease,box-shadow .15s ease}
  .grid:not(.single) .card{cursor:pointer}
  .grid:not(.single) .card:hover{border-color:var(--gold2)}
  .grid:not(.single) .card[data-main="1"]{grid-column:1 / -1;order:-1;display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);cursor:default;box-shadow:0 30px 70px rgba(74,56,25,.14);border-color:var(--gold2)}
  .card .media{position:relative;background:#F4EAD8;overflow:hidden}
  .card .media img,.card .media video{display:block;width:100%;height:100%;object-fit:cover}
  .card .media > img{aspect-ratio:1/1}
  .card .body{padding:16px 16px 18px;display:flex;flex-direction:column;flex:1;min-width:0}
  .card[data-main="1"] .body{padding:24px 26px}
  .slot-tag{display:inline-block;align-self:flex-start;font-size:10.5px;font-weight:800;letter-spacing:.06em;color:var(--gold);background:var(--goldsoft);border:1px solid var(--goldline);padding:4px 10px;border-radius:999px}
  .card h2{margin:9px 0 6px;font-size:17px;line-height:1.35;letter-spacing:-.01em}
  .card[data-main="1"] h2{font-size:clamp(20px,2.4vw,28px);letter-spacing:-.02em}
  .desc{margin:0 0 12px;color:var(--muted);font-size:13.5px}
  .price{margin:0 0 14px;font-size:19px;font-weight:900;color:var(--ink)}
  .card[data-main="1"] .price{font-size:24px;margin-top:auto}
  .btn{width:100%;padding:14px 18px;border:0;border-radius:12px;background:var(--ink);color:#F8EEDB;font:inherit;font-weight:800;cursor:pointer;text-align:center;text-decoration:none;display:block;margin-top:auto}
  .btn:hover{background:var(--coral)}
  .coming{position:relative;aspect-ratio:1/1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:14px;overflow:hidden;background:radial-gradient(120% 80% at 50% 0%, rgba(255,255,255,.88) 0%, rgba(255,255,255,0) 58%), linear-gradient(158deg,#FBF4E4 0%,#F2E2C4 46%,#E4CDA0 100%)}
  .coming::before{content:"";position:absolute;inset:9px;border:1px solid rgba(169,133,75,.36);border-radius:12px;pointer-events:none}
  .coming b{position:relative;font-size:10.5px;font-weight:800;letter-spacing:.16em;color:var(--gold);white-space:nowrap}
  .coming span{position:relative;font-size:clamp(20px,3vw,32px);font-weight:900;letter-spacing:.05em;color:var(--ink);line-height:1.1;white-space:nowrap}
  .coming small{position:relative;font-size:10px;font-weight:700;color:var(--muted);padding:0 6px}
  .card[data-main="1"] .coming{aspect-ratio:auto;min-height:100%;height:100%}
  .grid:not(.single) .card:not([data-main="1"]) .media{height:148px}
  .grid:not(.single) .card:not([data-main="1"]) .coming{aspect-ratio:auto;height:100%;min-height:0}
  .grid:not(.single) .card:not([data-main="1"]) .coming span{font-size:clamp(17px,2.4vw,26px)}
  /* 5게이트 슬림 가로 탭 바 [01 | 02 | 03 | 04 | 05] — 메인 쇼케이스 바로 아래 1줄 (2026-12-21 · 루나 ④) */
  .gate-show{display:block;margin-top:18px}
  .gate-show .card{display:none;border-color:var(--gold2);box-shadow:0 30px 70px rgba(74,56,25,.14)}
  .gate-show .card[data-main="1"]{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr)}
  .gate-show .card[data-main="1"] .media{min-height:100%}
  .gate-show .card[data-main="1"] .coming{aspect-ratio:auto;min-height:100%;height:100%}
  .gate-show .card .body{padding:24px 26px}
  .gate-show .card h2{font-size:clamp(20px,2.4vw,28px);letter-spacing:-.02em}
  .gate-show .card .desc{font-size:14px}
  .gate-show .card .price{font-size:24px;margin-top:auto}
  .gate-tabs{display:flex;gap:8px;margin-top:12px}
  .gate-tab{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:10px 6px 9px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink2);cursor:pointer;font:inherit;text-align:center;transition:border-color .15s ease,transform .15s ease,box-shadow .15s ease}
  .gate-tab:hover{border-color:var(--gold2);transform:translateY(-2px)}
  .gate-tab:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
  .gate-tab .gt-top{font-size:8.5px;font-weight:800;letter-spacing:.18em;color:var(--gold);white-space:nowrap}
  .gate-tab .gt-no{font-family:Georgia,"Times New Roman",serif;font-size:22px;line-height:1;font-weight:700;color:var(--ink);letter-spacing:.02em}
  .gate-tab .gt-state{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:800;letter-spacing:.04em;color:var(--muted2)}
  .gate-tab[aria-selected="true"]{background:var(--ink);border-color:var(--ink);box-shadow:0 16px 40px rgba(74,56,25,.12)}
  .gate-tab[aria-selected="true"] .gt-top{color:#E7C98B}
  .gate-tab[aria-selected="true"] .gt-no{color:#F8EEDB}
  .gate-tab[aria-selected="true"] .gt-state{color:#D9C9A8}
  .foot{margin-top:38px;padding-top:18px;border-top:1px solid var(--line);font-size:12.5px;color:var(--muted);display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px}
  .foot a{color:var(--gold);font-weight:700;text-decoration:none}
  .modal{position:fixed;inset:0;background:rgba(20,16,10,.55);display:none;place-items:center;padding:16px;z-index:100}
  .modal.open{display:grid}
  .panel{background:#FFFDF9;border:1px solid var(--goldline);border-radius:20px;padding:24px;max-width:420px;width:100%}
  .panel input{width:100%;padding:11px 12px;margin:6px 0 12px;border:1px solid var(--line);border-radius:10px;font:inherit;background:#fff;color:var(--ink)}
  @media (max-width:760px){
    .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .card[data-main="1"]{grid-template-columns:1fr}
    .card .body{padding:12px 11px 14px}
    .card h2{font-size:13px}
    .desc{font-size:11px}
    .price{font-size:15px}
    .slot-tag{font-size:9px;padding:3px 8px}
    .card[data-main="1"] .body{padding:18px 16px}
    .card[data-main="1"] h2{font-size:20px}
    .card[data-main="1"] .price{font-size:21px}
    .btn{padding:11px 10px;font-size:12.5px}
    .card[data-main="1"] .btn{padding:14px 16px;font-size:14px}
    .coming b{font-size:8px;letter-spacing:.1em}
    .coming span{font-size:clamp(15px,5vw,24px)}
    .coming small{display:none}
    .grid:not(.single) .card:not([data-main="1"]) .media{height:92px}
    .grid:not(.single) .card:not([data-main="1"]) .coming span{font-size:19px}
    .gate-show .card[data-main="1"]{grid-template-columns:1fr}
    .gate-show .card .body{padding:18px 16px}
    .gate-show .card h2{font-size:20px}
    .gate-show .card .price{font-size:21px}
    .gate-tabs{gap:5px;margin-top:10px}
    .gate-tab{padding:8px 2px 7px;border-radius:11px;gap:1px}
    .gate-tab .gt-top{font-size:7px;letter-spacing:.1em}
    .gate-tab .gt-no{font-size:18px}
    .gate-tab .gt-state{font-size:7.5px;letter-spacing:0}
    .top-cta{padding:7px 11px;font-size:11px}
  }
  /* 3단계 테마 스위처 [그린 | 라이트 | 다크] · 루프 green → light → dark → green */
  .theme-switch{display:inline-flex;align-items:center;gap:2px;flex:0 0 auto;padding:3px;border:1px solid var(--line);border-radius:999px;background:var(--card)}
  .theme-switch button{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:26px;padding:0 9px;border:0;border-radius:999px;background:transparent;color:var(--muted);font:inherit;font-size:10.5px;font-weight:800;letter-spacing:.01em;line-height:1;cursor:pointer;white-space:nowrap;transition:background-color .18s ease,color .18s ease}
  .theme-switch button:hover{color:var(--ink)}
  .theme-switch button[aria-pressed="true"]{background:var(--goldsoft);color:var(--gold2);box-shadow:inset 0 0 0 1px var(--goldline)}
  .theme-switch button:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
  .theme-switch .ts-dot{display:none;width:10px;height:10px;border-radius:50%;flex:0 0 auto}
  .theme-switch .ts-g{background:#34D399}
  .theme-switch .ts-l{background:#F8F5EE;box-shadow:inset 0 0 0 1px rgba(18,21,28,.28)}
  .theme-switch .ts-d{background:#051C16;box-shadow:inset 0 0 0 1px rgba(242,251,247,.55)}
  @media (max-width:640px){
    .theme-switch{padding:2px;gap:1px}
    .theme-switch button{min-width:24px;min-height:24px;padding:0 5px}
    .theme-switch button span{display:none}
    .theme-switch .ts-dot{display:block}
  }
  /* ── 다크: 딥 포레스트 다크 (#051C16 ~ #07261E · 카드 #092D24) ── */
  html[data-theme="dark"]{color-scheme:dark;--bg:#051C16;--card:#092D24;--ink:#F2FBF7;--ink2:#CBE7DC;--muted:#A9D6C4;--muted2:#8CBBAA;--gold:#D4AF37;--gold2:#E5C76B;--goldsoft:rgba(212,175,55,.14);--goldline:rgba(212,175,55,.34);--coral:#F26B52;--coraldeep:#D9553D;--coralsoft:rgba(242,107,82,.14);--line:rgba(242,251,247,.10);--danger:#FF9E9E;--accent:#7FE3C0}
  html[data-theme="dark"] body{background:radial-gradient(900px 320px at 50% -140px, rgba(52,211,153,.10) 0%, rgba(5,28,22,0) 70%) no-repeat, var(--bg)}
  html[data-theme="dark"] .langs a{background:var(--card);color:var(--muted)}
  html[data-theme="dark"] .langs a.active{background:linear-gradient(180deg,var(--gold2),var(--gold));color:#14110A;border-color:var(--gold)}
  html[data-theme="dark"] .top-cta{background:linear-gradient(180deg,var(--gold2),var(--gold));color:#14110A}
  html[data-theme="dark"] .top-cta:hover{background:#C9472F;color:#fff}
  html[data-theme="dark"] .card{box-shadow:0 16px 40px rgba(0,0,0,.45)}
  html[data-theme="dark"] .grid:not(.single) .card[data-main="1"]{box-shadow:0 30px 70px rgba(0,0,0,.55)}
  html[data-theme="dark"] .card .media{background:#0A3328}
  html[data-theme="dark"] .coming{background:radial-gradient(120% 80% at 50% 0%, rgba(212,175,55,.18) 0%, rgba(212,175,55,0) 58%), linear-gradient(158deg,#0B3A2D 0%,#092D24 46%,#06231B 100%)}
  html[data-theme="dark"] .coming::before{border-color:rgba(212,175,55,.42)}
  html[data-theme="dark"] .btn{background:linear-gradient(180deg,var(--gold2),var(--gold));color:#14110A}
  html[data-theme="dark"] .btn:hover{background:#C9472F;color:#fff}
  html[data-theme="dark"] .modal{background:rgba(2,12,9,.72)}
  html[data-theme="dark"] .panel{background:var(--card);box-shadow:0 40px 100px rgba(0,0,0,.6)}
  html[data-theme="dark"] .panel input{background:#03130E;color:var(--ink);border-color:var(--line)}
  html[data-theme="dark"] .foot a{color:var(--gold2)}
  html[data-theme="dark"] .gate-tab[aria-selected="true"]{background:linear-gradient(180deg,var(--gold2),var(--gold));border-color:var(--gold)}
  html[data-theme="dark"] .gate-tab[aria-selected="true"] .gt-top, html[data-theme="dark"] .gate-tab[aria-selected="true"] .gt-state{color:#3A2C0C}
  html[data-theme="dark"] .gate-tab[aria-selected="true"] .gt-no{color:#14110A}
  /* ── 그린: 포레스트 에메랄드 (#0B4E3D ~ #0D3F32 · 카드 #0F5644) ── */
  html[data-theme="green"]{color-scheme:dark;--bg:#0B4E3D;--card:#0F5644;--ink:#F2FBF7;--ink2:#D7F3E8;--muted:#B5DCCE;--muted2:#A3CFBF;--gold:#E5C76B;--gold2:#F0D98A;--goldsoft:rgba(229,199,107,.14);--goldline:rgba(229,199,107,.40);--coral:#F26B52;--coraldeep:#D9553D;--coralsoft:rgba(242,107,82,.16);--line:rgba(234,251,243,.14);--danger:#FFC1B5;--accent:#6EE7B7}
  html[data-theme="green"] body{background:radial-gradient(900px 320px at 50% -140px, rgba(110,231,183,.12) 0%, rgba(11,78,61,0) 70%) no-repeat, var(--bg)}
  html[data-theme="green"] .langs a{background:var(--card);color:var(--muted)}
  html[data-theme="green"] .langs a.active{background:linear-gradient(180deg,var(--gold2),var(--gold));color:#14110A;border-color:var(--gold)}
  html[data-theme="green"] .top-cta{background:linear-gradient(180deg,var(--gold2),var(--gold));color:#14110A}
  html[data-theme="green"] .top-cta:hover{background:#C9472F;color:#fff}
  html[data-theme="green"] .card{box-shadow:0 16px 40px rgba(0,0,0,.32)}
  html[data-theme="green"] .grid:not(.single) .card[data-main="1"]{box-shadow:0 30px 70px rgba(0,0,0,.42)}
  html[data-theme="green"] .card .media{background:#105C49}
  html[data-theme="green"] .coming{background:radial-gradient(120% 80% at 50% 0%, rgba(229,199,107,.08) 0%, rgba(229,199,107,0) 58%), linear-gradient(158deg,#0D3F32 0%,#0B4E3D 46%,#093A2E 100%)}
  html[data-theme="green"] .slot-tag{color:var(--gold2)}
  html[data-theme="green"] .coming b{color:var(--gold2)}
  html[data-theme="green"] .coming::before{border-color:rgba(229,199,107,.45)}
  html[data-theme="green"] .btn{background:linear-gradient(180deg,var(--gold2),var(--gold));color:#14110A}
  html[data-theme="green"] .btn:hover{background:#C9472F;color:#fff}
  html[data-theme="green"] .modal{background:rgba(2,16,12,.72)}
  html[data-theme="green"] .panel{background:var(--card);box-shadow:0 40px 100px rgba(0,0,0,.45)}
  html[data-theme="green"] .panel input{background:#062E25;color:var(--ink);border-color:var(--line)}
  html[data-theme="green"] .foot a{color:var(--gold2)}
  html[data-theme="green"] .gate-tab[aria-selected="true"]{background:linear-gradient(180deg,var(--gold2),var(--gold));border-color:var(--gold)}
  html[data-theme="green"] .gate-tab[aria-selected="true"] .gt-top, html[data-theme="green"] .gate-tab[aria-selected="true"] .gt-state{color:#3A2C0C}
  html[data-theme="green"] .gate-tab[aria-selected="true"] .gt-no{color:#14110A}
  /* ── 아랍어 RTL · 태국어 조판 보정 (14개국어) ── */
  html[dir="rtl"] *{letter-spacing:0!important}
  html[dir="rtl"] body{direction:rtl;font-family:"Noto Sans Arabic","Segoe UI",Tahoma,system-ui,-apple-system,sans-serif;line-height:1.75}
  html[dir="rtl"] .top,html[dir="rtl"] .top-right,html[dir="rtl"] .langs,html[dir="rtl"] .foot,html[dir="rtl"] .gate-tabs{direction:rtl}
  html[dir="rtl"] .btn,html[dir="rtl"] .top-cta,html[dir="rtl"] .langs a,html[dir="rtl"] .gate-tab{text-align:center}
  html[dir="rtl"] .panel input{text-align:right}
  html[dir="rtl"] .panel input[name="email"]{direction:ltr;text-align:left}
  html[lang="th"] body{font-family:"Noto Sans Thai","Leelawadee UI",Tahoma,system-ui,-apple-system,sans-serif;line-height:1.7;word-break:normal;overflow-wrap:anywhere}
"""

THEME_INIT = ('<script>/* se-theme-init — 에볼브 게이트 기본: 라이트 · 3단계(그린→라이트→다크) se-theme */ '
              '(function(){var t=\'light\';try{t=localStorage.getItem(\'se-theme\')||\'light\';}catch(e){}'
              'if(t!==\'light\'&&t!==\'green\'&&t!==\'dark\'){t=\'light\';}document.documentElement.setAttribute(\'data-theme\',t);})();</script>')

THEME_LABELS = {
    "ko": ("그린", "라이트", "다크"),
    "en": ("Green", "Light", "Dark"),
    "ja": ("グリーン", "ライト", "ダーク"),
    "zh": ("绿色", "浅色", "深色"),
    "es": ("Verde", "Claro", "Oscuro"),
    "fr": ("Vert", "Clair", "Sombre"),
    "hi": ("ग्रीन", "लाइट", "डार्क"),
    "de": ("Grün", "Hell", "Dunkel"),
    "ar": ("أخضر", "فاتح", "داكن"),
    "pt": ("Verde", "Claro", "Escuro"),
    "it": ("Verde", "Chiaro", "Scuro"),
    "th": ("เขียว", "สว่าง", "มืด"),
    "id": ("Hijau", "Terang", "Gelap"),
    "vi": ("Xanh lá", "Sáng", "Tối"),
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
    var BG = { light: '#F5F7F3', green: '#0B4E3D', dark: '#051C16' };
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
"""

MODAL_JS = """
  <div class="modal" id="resModal">
    <div class="panel">
      <h3 style="margin-top:0">{modal_title}</h3>
      <p style="font-size:13.5px;color:var(--muted)">{modal_desc}</p>
      <form id="resForm">
        <input type="hidden" name="item" id="resItem">
        <input name="name" required placeholder="{field_name}" autocomplete="name">
        <input name="email" type="email" required placeholder="{field_email}" autocomplete="email">
        <input name="country" required placeholder="{field_country}" autocomplete="country-name">
        <button class="btn" type="submit">{submit}</button>
        <p style="font-size:11px;color:var(--muted);margin:10px 0 0">{privacy_note}</p>
        <p id="resErr" style="display:none;color:var(--danger);font-size:12.5px">{err_msg}</p>
        <button type="button" data-res-close style="width:100%;margin-top:8px;padding:10px;border:0;background:transparent;cursor:pointer;color:var(--muted)">{close_label}</button>
      </form>
      <p id="resDone" style="display:none;color:var(--accent);font-weight:700">{done_msg}</p>
    </div>
  </div>
  <script>
    (function () {{
      var modal = document.getElementById('resModal');
      var form = document.getElementById('resForm');
      window.openModal = function (item) {{
        document.getElementById('resItem').value = item || '';
        modal.classList.add('open');
      }};
      document.querySelectorAll('[data-reserve]').forEach(function (b) {{
        b.addEventListener('click', function () {{ window.openModal(b.getAttribute('data-reserve')); }});
      }});
      document.querySelectorAll('[data-res-close]').forEach(function (b) {{
        b.addEventListener('click', function () {{ modal.classList.remove('open'); }});
      }});
      modal.addEventListener('click', function (e) {{ if (e.target === modal) modal.classList.remove('open'); }});
      form.addEventListener('submit', function (e) {{
        e.preventDefault();
        var fd = new FormData(form);
        var btn = form.querySelector('button[type="submit"]');
        var err = document.getElementById('resErr');
        err.style.display = 'none';
        btn.disabled = true;
        var payload = {{
          _subject: '[Evolve Gate] ' + (window.__SE_RESERVE_SUBJ__ || 'Reservation') + ' — ' + (fd.get('item') || ''),
          _gotcha: '',
          'Item': fd.get('item') || '',
          'Name': fd.get('name') || '',
          'Email': fd.get('email') || '',
          'Shipping country': fd.get('country') || '',
          'Request from': window.__SE_RESERVE_FROM__ || 'Evolve Gate',
          email: fd.get('email') || '',
          name: fd.get('name') || ''
        }};
        fetch('https://flowform.to/shortsevolve.ai@gmail.com', {{
          method: 'POST',
          headers: {{ 'Content-Type': 'application/json', 'Accept': 'application/json' }},
          body: JSON.stringify(payload)
        }}).then(function (r) {{
          return r.json().catch(function () {{ return {{}}; }}).then(function (j) {{
            if (!r.ok || String(j.success) === 'false') throw new Error('fail');
          }});
        }}).then(function () {{
          form.style.display = 'none';
          document.getElementById('resDone').style.display = 'block';
        }}).catch(function () {{
          btn.disabled = false;
          err.style.display = 'block';
        }});
      }});
    }})();
  </script>
  <script src="/config/se-track.js" defer></script>
"""


def _modal_html(ui, close_label="Close"):
    return MODAL_JS.format(
        modal_title=esc(ui["modal_title"]), modal_desc=esc(ui["modal_desc"]),
        field_name=esc(ui["field_name"]), field_email=esc(ui["field_email"]),
        field_country=esc(ui["field_country"]), submit=esc(ui["submit"]),
        privacy_note=ui["privacy_note"], err_msg=esc(ui["err_msg"]),
        done_msg=esc(ui["done_msg"]), close_label=esc(close_label)
    )


def _card_html(data, s, code, ui, tabbed=False):
    loc = (s.get("i18n") or {}).get(code) or s["i18n"]["en"]
    active = s.get("active", False)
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
        media_block = f'''<video controls playsinline preload="metadata" poster="{esc(vid.get("poster") or s["image"])}" style="width:100%;aspect-ratio:9/16;border-radius:16px;background:#000">
            <source src="{esc(vid["url"])}" type="video/mp4">
          </video>'''
    elif active and s.get("image"):
        media_block = f'<img src="{esc(s["image"])}" alt="{esc(loc["title"])}" loading="lazy" decoding="async">'
    else:
        # 준비 중 슬롯: 반복 로고 대신 럭셔리 샴페인 골드 COMING SOON 카드
        media_block = (f'<div class="coming" role="img" aria-label="COMING SOON · {gate_label}">'
                       f'<b>COMING SOON</b><span>{gate_label}</span>'
                       f'<small>{esc(ui.get("coming_note", "Official partner product · coming soon"))}</small></div>')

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

    if tabbed:
        card_attrs = (f'id="gate-card-{s["slot"]:02d}" role="tabpanel" '
                      f'aria-labelledby="gate-tab-{s["slot"]:02d}" data-gate="{s["slot"]:02d}"')
    else:
        card_attrs = f'data-gate="{s["slot"]:02d}"'
    return f'''<article class="card" {card_attrs}>
        <div class="media">{media_block}</div>
        <div class="body">
          <span class="slot-tag">{gate_label}</span>
          <h2>{esc(loc["title"])}</h2>
          <p class="desc">{esc(loc["line"])}</p>
          <p class="price">{esc(price_txt)}</p>
          {action_btn}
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


def render_lang_page(data, code, ui):
    mode = data.get("mode", "standby")
    robots = '<meta name="robots" content="noindex, nofollow">' if mode == "standby" else '<meta name="robots" content="index, follow">'
    hreflang = build_hreflang()
    switcher = build_lang_switcher(code)
    jsonld = build_json_ld(data, code)
    cards_html = [_card_html(data, s, code, ui, tabbed=True) for s in data.get("slots", [])]
    tabs_html = _gate_tabs_html(data, code, ui)
    close_label = {"ja": "閉じる", "zh": "关闭", "es": "Cerrar", "fr": "Fermer", "hi": "बंद करें",
                   "de": "Schließen", "ar": "إغلاق", "pt": "Fechar", "it": "Chiudi",
                   "th": "ปิด", "id": "Tutup", "vi": "Đóng"}.get(code, "Close")
    direction = "rtl" if code in RTL_LANGS else "ltr"

    return f'''<!doctype html>
<html lang="{code}" dir="{direction}" data-theme="light">
<head>
{THEME_INIT}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#F5F7F3">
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
</head>
<body>
  <div class="wrap">
    <header class="top">
      <a class="brand" href="https://shortsevolve.com{ui["path"]}">
        <img src="https://shortsevolve.com/deals/assets/logo.jpg" alt="EVOLVE GATE">
        <span>EVOLVE GATE</span>
      </a>
      <div class="top-right">
        <nav class="langs" aria-label="Language">
          {switcher}
        </nav>
        {theme_btn(code)}
        <a class="top-cta" href="/deals/partner/">{esc(ui["partner_cta"])}</a>
      </div>
    </header>
    <section class="hero">
      <p class="kicker">{esc(ui["kicker"])}</p>
      <h1>{esc(ui["headline"])}</h1>
      <p class="sub">{esc(ui["sub"])}</p>
    </section>
    <section class="gate-show" id="gateGrid" aria-label="{esc(ui["headline"])}">
      {"".join(cards_html)}
    </section>
    <div class="gate-tabs" id="gateTabs" role="tablist" aria-label="GATE 01–05">
      {tabs_html}
    </div>
    <footer class="foot">
      <span dir="ltr">© 2026 SHORTS EVOLVE · EVOLVE GATE · shortsevolve.ai@gmail.com</span>
      <a href="/deals/partner/">{esc(ui["partner_cta"])}</a>
    </footer>
  </div>
  <script>window.__SE_RESERVE_SUBJ__ = 'Free launch reservation'; window.__SE_RESERVE_FROM__ = 'Evolve Gate /deals/{code}/';</script>
  <script>
    (function () {{
      var grid = document.getElementById('gateGrid'); if (!grid) return;
      var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
      var tabs = Array.prototype.slice.call(document.querySelectorAll('.gate-tab'));
      if (!cards.length) return;
      function setMain(idx) {{
        cards.forEach(function (c, i) {{ if (i === idx) c.setAttribute('data-main', '1'); else c.removeAttribute('data-main'); }});
        tabs.forEach(function (t, i) {{
          var on = i === idx;
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.setAttribute('tabindex', on ? '0' : '-1');
        }});
      }}
      setMain(0);
      tabs.forEach(function (t, i) {{
        t.addEventListener('click', function () {{ setMain(i); }});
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
    }})();
  </script>
{_modal_html(ui, close_label)}
{THEME_JS}
</body>
</html>
'''


def render_ko_slot_page(data, s):
    """Korean single-product landing page for an ACTIVE slot (only in live mode)."""
    mode = data.get("mode", "standby")
    robots = '<meta name="robots" content="noindex, nofollow">' if mode == "standby" else '<meta name="robots" content="index, follow">'
    loc = (s.get("i18n") or {}).get("ko") or s["i18n"]["en"]
    price_txt = f'{int(s["price_krw"]):,}원' if s.get("price_krw") else KO_UI["cta"]
    card = _card_html(data, s, "ko", KO_UI)
    jsonld = build_json_ld(data, "ko", slots=[s], currency="KRW",
                           page_url=f"https://shortsevolve.com/deals/{s['slug']}/")
    alts = "\n".join(
        [f'<link rel="alternate" hreflang="ko" href="https://shortsevolve.com/deals/{s["slug"]}/">'] +
        [f'<link rel="alternate" hreflang="{c}" href="https://shortsevolve.com{info["path"]}">' for c, info in LANGS.items()] +
        [f'<link rel="alternate" hreflang="x-default" href="https://shortsevolve.com/deals/en/">'])
    return f'''<!doctype html>
<html lang="ko" data-theme="light">
<head>
{THEME_INIT}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="generator" content="{GENERATOR_MARK}">
<meta name="theme-color" content="#F5F7F3">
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
<body>
  <div class="wrap">
    <header class="top">
      <a class="brand" href="https://shortsevolve.com/deals/">
        <img src="https://shortsevolve.com/deals/assets/logo.jpg" alt="에볼브 게이트">
        <span>EVOLVE GATE</span>
      </a>
      <div class="top-right">
        <nav class="langs" aria-label="Language">{build_lang_switcher("ko")}</nav>
        {theme_btn("ko")}
      </div>
    </header>
    <section class="hero">
      <p class="kicker">{esc(KO_UI["kicker"])} · SLOT {s["slot"]:02d}</p>
      <h1>{esc(loc["title"])}</h1>
      <p class="sub">{esc(loc["line"])}</p>
    </section>
    <section class="grid single">{card}</section>
    <p style="margin-top:18px"><a href="/deals/" style="color:var(--accent);font-weight:800;text-decoration:none">← 오늘의 5인 선수 전체 보기</a></p>
    <footer class="foot">
      <span>© 2026 SHORTS EVOLVE · 에볼브 게이트 (Evolve Gate) · shortsevolve.ai@gmail.com</span>
      <a href="/deals/partner/">제휴사 입점 신청 →</a>
    </footer>
  </div>
  <script>window.__SE_RESERVE_SUBJ__ = '오픈 알림 예약'; window.__SE_RESERVE_FROM__ = 'Evolve Gate /deals/{esc(s["slug"])}/';</script>
{_modal_html(KO_UI, "닫기")}
{THEME_JS}
</body>
</html>
'''


def build_feed_xml(data, currency="KRW"):
    now_rfc = datetime.now(KST).strftime("%a, %d %b %Y %H:%M:%S %z")
    live = data.get("mode", "standby") == "live"
    items = []
    for s in data.get("slots", []):
        if not s.get("active") or not live:
            continue
        if currency == "USD" and not s.get("global_shipping"):
            continue
        loc = s["i18n"]["ko"] if currency == "KRW" else s["i18n"]["en"]
        price_val = f'{int(s["price_krw"])} KRW' if currency == "KRW" else f'{s["price_usd"]:.2f} USD'
        link = f'https://shortsevolve.com/deals/{s["slug"]}/' if currency == "KRW" else f'https://shortsevolve.com/deals/en/'
        gtin_block = f'      <g:gtin>{esc(s["gtin"])}</g:gtin>\n' if s.get("gtin") else '      <g:identifier_exists>no</g:identifier_exists>\n'
        brand = _brand_name(data, s)
        brand_block = f'      <g:brand>{esc(brand)}</g:brand>\n' if brand else ''
        avail_date = ''
        if _offer_availability(s) == "preorder" and s.get("availability_date"):
            avail_date = f'      <g:availability_date>{esc(s["availability_date"])}</g:availability_date>\n'
        items.append(f'''    <item>
      <g:id>{esc(s["id"])}</g:id>
      <title>{esc(loc["title"])}</title>
      <description>{esc(loc["line"])}</description>
      <link>{esc(link)}</link>
      <g:image_link>{esc(s["image"])}</g:image_link>
      <g:price>{esc(price_val)}</g:price>
      <g:availability>{esc(_offer_availability(s))}</g:availability>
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


def main():
    pfile = os.path.join(BASE_DIR, "products.json")
    with open(pfile, "r", encoding="utf-8") as f:
        data = json.load(f)

    warnings = validate(data)
    for w in warnings:
        print("WARN:", w)

    mode = data.get("mode", "standby")
    active = [s for s in data.get("slots", []) if s.get("active") and mode == "live"]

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

    print(f"Built {len(LANGS)} global language pages + {len(active)} Korean slot page(s) + rotation.json + feed.xml + feed-en.xml "
          f"(mode={mode}, active={len(active)}/{len(data.get('slots', []))}, languages={len(ALL_LANG_CODES)})")


if __name__ == "__main__":
    main()
