# -*- coding: utf-8 -*-
"""
에볼브 게이트 /deals/ '실제 체험 샘플' — 샘플 A·B·C 3종 업종별 데모
========================================================================
/deals/sample-card/  모바일 전자명함 체험 (15개국어 전환 · .vcf 저장 · QR · 연락 버튼 · 허브 이동)
/deals/sample-hub/   5링크 통합 링크허브 체험 (5개 채널 · 바로 이용하기 · 17초 홍보영상 모달 · 명함 이동)

- 모든 페이지 noindex, nofollow · se-track.js 포함 · 'AI' 단어 0 · 옛 사업장 주소 0 · 허위 후기 0
- 상단에 '가상의 체험용 데모 샘플' 안내 고정
- ?preset=a|b|c · ?lang=ko|en|ja|zh|es|fr|hi|de|ar|pt|it|th|id|vi 지원
- build_showroom.py 의 main() 에서 write_sample_pages(BASE_DIR) 로 호출 · 재빌드에도 유지
"""
import json
import os

try:
    import segno
except Exception:  # pragma: no cover
    segno = None

LANGS7 = ["ko", "en", "ja", "zh", "es", "fr", "hi", "de", "ar", "pt", "it", "th", "id", "vi", "nl"]
LANG_LABEL = {
    "ko": "한국어", "en": "English", "ja": "日本語", "zh": "中文",
    "es": "Español", "fr": "Français", "hi": "हिन्दी",
    "de": "Deutsch", "ar": "العربية", "pt": "Português", "it": "Italiano",
    "th": "ไทย", "id": "Bahasa Indonesia", "vi": "Tiếng Việt", "nl": "Nederlands",
}
LANG_SHORT = {"ko": "KR", "en": "EN", "ja": "JP", "zh": "CN", "es": "ES", "fr": "FR", "hi": "HI",
              "de": "DE", "ar": "AR", "pt": "PT", "it": "IT", "th": "TH", "id": "ID", "vi": "VI", "nl": "NL"}



def _perf_head_1226():
    return """<link rel="preconnect" href="https://se-chatbot-ai.shortsevolve-ai.workers.dev" crossorigin>
<link rel="dns-prefetch" href="https://se-chatbot-ai.shortsevolve-ai.workers.dev">
<link rel="preconnect" href="https://www.googletagmanager.com">
<link rel="dns-prefetch" href="https://www.google-analytics.com">
<link rel="dns-prefetch" href="https://flowform.to">
<link rel="dns-prefetch" href="https://pf.kakao.com">
<style id="se-perf-1226">
/* 2026-12-26 초경량 로딩 엔진 — 화면에 가까워질 때 아래 섹션을 렌더(DOM·SEO 100% 유지, 디자인 변화 0) */
main > section:not(.hero){content-visibility:auto;contain-intrinsic-size:auto 640px}
</style>"""

def bt(*vals):
    """15개국어 튜플 → {lang: value}"""
    assert len(vals) == 15, len(vals)
    return dict(zip(LANGS7, vals))


# ── 공통 UI 문구 (15개국어) ────────────────────────────────────────────────
UI = {
    "demo_banner": bt(
        "가상의 체험용 데모 샘플 · 실제 고객·후기가 아닙니다",
        "Fictional demo sample · not a real customer or review",
        "架空の体験用デモサンプル・実在の顧客や口コミではありません",
        "虚拟体验用演示样例 · 并非真实客户或评价",
        "Muestra ficticia de demostración · no es un cliente ni una reseña real",
        "Échantillon de démonstration fictif · ni client ni avis réel",
        "काल्पनिक डेमो सैंपल · वास्तविक ग्राहक या समीक्षा नहीं",
        'Fiktives Demo-Beispiel · kein echter Kunde und keine echte Bewertung',
        'عينة تجريبية خيالية · ليست عميلًا أو تقييمًا حقيقيًا',
        'Amostra fictícia de demonstração · não é um cliente nem avaliação real',
        'Campione demo fittizio · non è un cliente né una recensione reale',
        'ตัวอย่างเดโมจำลอง · ไม่ใช่ลูกค้าหรือรีวิวจริง',
        'Sampel demo fiktif · bukan pelanggan atau ulasan nyata',
        'Mẫu demo hư cấu · không phải khách hàng hay đánh giá thật', "Fictief demovoorbeeld · geen echte klant of recensie"),
    "card_kicker": bt(
        "DIGITAL BUSINESS CARD · 체험용 데모 명함",
        "DIGITAL BUSINESS CARD · demo",
        "デジタル名刺・体験デモ",
        "电子名片 · 体验演示",
        "TARJETA DIGITAL · demo",
        "CARTE NUMÉRIQUE · démo",
        "डिजिटल विज़िटिंग कार्ड · डेमो",
        'DIGITAL BUSINESS CARD · Demo-Karte',
        'بطاقة عمل رقمية · بطاقة تجريبية',
        'CARTÃO DIGITAL · cartão demo',
        'DIGITAL BUSINESS CARD · biglietto demo',
        'นามบัตรดิจิทัล · นามบัตรเดโม',
        'KARTU NAMA DIGITAL · kartu demo',
        'DANH THIẾP SỐ · danh thiếp demo', "DIGITALE VISITEKAARTJE · demo"),
    "hub_kicker": bt(
        "5-LINK HUB · 체험용 데모 링크허브",
        "5-LINK HUB · demo",
        "5リンクハブ・体験デモ",
        "5链接中心 · 体验演示",
        "HUB DE 5 ENLACES · demo",
        "HUB DE 5 LIENS · démo",
        "5-लिंक हब · डेमो",
        '5-LINK-HUB · Demo-Link-Hub',
        'مركز 5 روابط · مركز روابط تجريبي',
        'HUB DE 5 LINKS · hub de links demo',
        'HUB DI 5 LINK · hub di link demo',
        'ฮับ 5 ลิงก์ · ฮับลิงก์เดโม',
        'HUB 5 TAUTAN · hub tautan demo',
        'HUB 5 LIÊN KẾT · hub liên kết demo', "5-LINK HUB · demo"),
    "save_vcf": bt(
        "연락처 저장 (.vcf)", "Save contact (.vcf)", "連絡先を保存 (.vcf)", "保存联系人 (.vcf)",
        "Guardar contacto (.vcf)", "Enregistrer le contact (.vcf)", "संपर्क सहेजें (.vcf)",
        'Kontakt speichern (.vcf)',
        'حفظ جهة الاتصال (.vcf)',
        'Salvar contato (.vcf)',
        'Salva contatto (.vcf)',
        'บันทึกผู้ติดต่อ (.vcf)',
        'Simpan kontak (.vcf)',
        'Lưu danh bạ (.vcf)', "Contact opslaan (.vcf)"),
    "qr_btn": bt(
        "QR 코드 보기", "Show QR code", "QRコードを見る", "查看二维码",
        "Ver código QR", "Voir le QR code", "QR कोड देखें",
        'QR-Code anzeigen',
        'عرض رمز QR',
        'Ver código QR',
        'Mostra codice QR',
        'ดู QR โค้ด',
        'Lihat kode QR',
        'Xem mã QR', "Laat QR-code zien"),
    "qr_title": bt(
        "QR 코드", "QR code", "QRコード", "二维码", "Código QR", "QR code", "QR कोड",
        'QR-Code',
        'رمز QR',
        'Código QR',
        'Codice QR',
        'QR โค้ด',
        'Kode QR',
        'Mã QR', "QR-code"),
    "qr_desc": bt(
        "스캔하면 이 데모 전자명함이 열립니다.",
        "Scan to open this demo digital card.",
        "スキャンするとこのデモ名刺が開きます。",
        "扫码即可打开本演示电子名片。",
        "Escanea para abrir esta tarjeta digital de demostración.",
        "Scannez pour ouvrir cette carte numérique de démonstration.",
        "स्कैन करें और यह डेमो डिजिटल कार्ड खोलें।",
        'Scannen, um diese Demo-Visitenkarte zu öffnen.',
        'امسح لفتح بطاقة العمل الرقمية التجريبية هذه.',
        'Escaneie para abrir este cartão digital de demonstração.',
        'Scansiona per aprire questo biglietto digitale demo.',
        'สแกนเพื่อเปิดนามบัตรดิจิทัลเดโมนี้',
        'Pindai untuk membuka kartu digital demo ini.',
        'Quét để mở danh thiếp số demo này.', "Scan om deze demo te openen digitale kaart."),
    "qr_desc_hub": bt(
        "스캔하면 이 데모 링크허브가 열립니다.",
        "Scan to open this demo link hub.",
        "スキャンするとこのデモリンクハブが開きます。",
        "扫码即可打开本演示链接中心。",
        "Escanea para abrir este hub de enlaces de demostración.",
        "Scannez pour ouvrir ce hub de liens de démonstration.",
        "स्कैन करें और यह डेमो लिंक हब खोलें।",
        'Scannen, um diesen Demo-Link-Hub zu öffnen.',
        'امسح لفتح مركز الروابط التجريبي هذا.',
        'Escaneie para abrir este hub de links de demonstração.',
        'Scansiona per aprire questo hub di link demo.',
        'สแกนเพื่อเปิดฮับลิงก์เดโมนี้',
        'Pindai untuk membuka hub tautan demo ini.',
        'Quét để mở hub liên kết demo này.', "Scan om deze demo te openen linkhub."),
    "close": bt(
        "닫기", "Close", "閉じる", "关闭", "Cerrar", "Fermer", "बंद करें",
        'Schließen',
        'إغلاق',
        'Fechar',
        'Chiudi',
        'ปิด',
        'Tutup',
        'Đóng', "Dichtbij"),
    "theme_green": bt(
        "연한 그린", "Soft Green", "ソフトグリーン", "浅绿", "Verde suave", "Vert doux", "सॉफ्ट ग्रीन",
        'Sanftes Grün',
        'أخضر ناعم',
        'Verde suave',
        'Verde tenue',
        'เขียวอ่อน',
        'Hijau lembut',
        'Xanh pastel', "Zacht Groen"),
    "theme_light": bt(
        "아이보리", "Warm Ivory", "ウォームアイボリー", "暖象牙", "Marfil cálido", "Ivoire chaud", "वार्म आइवरी",
        'Warmes Elfenbein',
        'عاجي دافئ',
        'Marfim quente',
        'Avorio caldo',
        'งาช้างอุ่น',
        'Gading hangat',
        'Trắng ngà ấm', "Warm ivoor"),
    "theme_dark": bt(
        "진한 군청", "Deep Navy", "ディープネイビー", "深海军蓝", "Azul marino profundo", "Bleu marine profond", "डीप नेवी",
        'Tiefes Marineblau',
        'أزرق كحلي داكن',
        'Azul-marinho profundo',
        'Blu navy intenso',
        'น้ำเงินกรมท่าเข้ม',
        'Biru dongker tua',
        'Xanh navy đậm', "Diepe marine"),
    "act_call": bt(
        "전화 상담", "Call", "電話相談", "电话咨询", "Llamar", "Appeler", "कॉल करें",
        'Anrufen',
        'اتصال هاتفي',
        'Ligar',
        'Chiama',
        'โทร',
        'Telepon',
        'Gọi điện', "Telefoongesprek"),
    "act_email": bt(
        "이메일", "Email", "メール", "电子邮件", "Correo", "E-mail", "ईमेल",
        'E-Mail',
        'البريد الإلكتروني',
        'E-mail',
        'Email',
        'อีเมล',
        'Email',
        'Email', "E-mail"),
    "act_kakao": bt(
        "카카오톡 상담", "KakaoTalk chat", "KakaoTalk相談", "KakaoTalk咨询",
        "Chat de KakaoTalk", "Chat KakaoTalk", "KakaoTalk चैट",
        'KakaoTalk-Chat',
        'دردشة KakaoTalk',
        'Chat do KakaoTalk',
        'Chat KakaoTalk',
        'แชท KakaoTalk',
        'Chat KakaoTalk',
        'Chat KakaoTalk', "KakaoTalk-chat"),
    "act_insta": bt(
        "인스타 DM", "Instagram DM", "インスタDM", "Instagram 私信",
        "DM de Instagram", "DM Instagram", "Instagram DM",
        'Instagram DM',
        'رسائل Instagram',
        'DM do Instagram',
        'DM Instagram',
        'Instagram DM',
        'DM Instagram',
        'Instagram DM', "Instagram-DM"),
    "toast_act": bt(
        "데모 샘플입니다 — 실제 상품에서는 대표님의 채널로 바로 연결됩니다.",
        "Demo sample — in the live product this opens the owner's real channel.",
        "デモサンプルです — 実際の商品では本人のチャンネルに直接つながります。",
        "这是演示样例 — 正式产品中将直接打开代表的真实渠道。",
        "Es una demo: en el producto real abre el canal real del propietario.",
        "Ceci est une démo — dans le produit réel, ce bouton ouvre le canal du propriétaire.",
        "यह डेमो सैंपल है — असली उत्पाद में यह सीधे मालिक के चैनल पर ले जाता है।",
        'Demo-Beispiel — im echten Produkt öffnet sich direkt der Kanal des Inhabers.',
        'هذه عينة تجريبية — في المنتج الفعلي تنتقل مباشرة إلى قناة صاحب البطاقة.',
        'Amostra demo — no produto real, abre direto o canal do proprietário.',
        'Campione demo — nel prodotto reale si apre direttamente il canale del titolare.',
        'ตัวอย่างเดโม — ในสินค้าจริงจะเปิดช่องทางของเจ้าของโดยตรง',
        'Sampel demo — di produk asli langsung membuka kanal pemilik.',
        'Mẫu demo — ở sản phẩm thật sẽ mở thẳng kênh của chủ sở hữu.', "Demovoorbeeld — in het liveproduct wordt hiermee het echte kanaal van de eigenaar geopend."),
    "toast_vcf": bt(
        "체험용 .vcf 명함 파일을 저장했습니다.",
        "Demo .vcf contact file downloaded.",
        "体験用.vcf名刺ファイルを保存しました。",
        "已下载体验用 .vcf 名片文件。",
        "Se ha descargado el archivo .vcf de demostración.",
        "Fichier .vcf de démonstration téléchargé.",
        "डेमो .vcf संपर्क फ़ाइल डाउनलोड हो गई।",
        'Demo-.vcf-Visitenkarte wurde gespeichert.',
        'تم حفظ ملف بطاقة .vcf التجريبي.',
        'Arquivo .vcf de demonstração salvo.',
        'File .vcf demo salvato.',
        'บันทึกไฟล์นามบัตร .vcf เดโมแล้ว',
        'File .vcf kartu nama demo telah disimpan.',
        'Đã lưu tệp danh thiếp .vcf demo.', "Demo .vcf-contactbestand gedownload."),
    "toast_chan": bt(
        "데모 샘플입니다 — 실제 상품에서는 대표님의 {name} 채널로 바로 연결됩니다.",
        "Demo sample — in the live product this opens the owner's {name}.",
        "デモサンプルです — 実際の商品では{name}に直接つながります。",
        "演示样例 — 正式产品中将直接打开代表的{name}。",
        "Demo: en el producto real se abre el {name} del propietario.",
        "Démo — dans le produit réel, ceci ouvre le {name} du propriétaire.",
        "डेमो सैंपल — असली उत्पाद में यह मालिक के {name} पर ले जाता है।",
        'Demo-Beispiel — im echten Produkt öffnet sich direkt der {name}-Kanal des Inhabers.',
        'هذه عينة تجريبية — في المنتج الفعلي تنتقل مباشرة إلى {name} الخاص بصاحب البطاقة.',
        'Amostra demo — no produto real, abre direto o {name} do proprietário.',
        'Campione demo — nel prodotto reale si apre direttamente il {name} del titolare.',
        'ตัวอย่างเดโม — ในสินค้าจริงจะเปิด {name} ของเจ้าของโดยตรง',
        'Sampel demo — di produk asli langsung membuka {name} milik pemilik.',
        'Mẫu demo — ở sản phẩm thật sẽ mở thẳng {name} của chủ sở hữu.', "Demovoorbeeld — in het live product wordt hierdoor de {name} van de eigenaar geopend."),
    "link_hub": bt(
        "5링크 통합 링크허브 체험 →",
        "Try the 5-link hub →",
        "5リンク統合ハブを体験 →",
        "体验5链接聚合中心 →",
        "Probar el hub de 5 enlaces →",
        "Essayer le hub de 5 liens →",
        "5-लिंक हब आज़माएँ →",
        '5-Link-Hub testen →',
        'جرّب مركز الروابط الخمسة →',
        'Testar o hub de 5 links →',
        "Prova l'hub di 5 link →",
        'ลองฮับ 5 ลิงก์ →',
        'Coba hub 5 tautan →',
        'Trải nghiệm hub 5 liên kết →', "Probeer de 5-linkhub →"),
    "link_hub_alt": bt(
        "링크허브에서 5개 채널 한눈에 보기 →",
        "See all 5 channels in the link hub →",
        "リンクハブで5チャンネルを一覧 →",
        "在链接中心查看5个频道 →",
        "Ver los 5 canales en el hub →",
        "Voir les 5 canaux dans le hub →",
        "लिंक हब में 5 चैनल देखें →",
        'Alle 5 Kanäle im Link-Hub auf einen Blick →',
        'شاهد القنوات الخمس كلها في مركز الروابط →',
        'Ver os 5 canais de uma vez no hub de links →',
        "Guarda tutti i 5 canali nell'hub di link →",
        'ดู 5 ช่องทางในฮับลิงก์ได้ในหน้าเดียว →',
        'Lihat 5 kanal sekaligus di hub tautan →',
        'Xem cả 5 kênh trong hub liên kết →', "Bekijk alle 5 kanalen in linkhub →"),
        "link_card": bt(
        "전자명함 체험으로 이동 →",
        "Go to the digital card demo →",
        "デジタル名刺の体験へ →",
        "前往电子名片体验 →",
        "Ir a la demo de la tarjeta digital →",
        "Aller à la démo de la carte numérique →",
        "डिजिटल कार्ड डेमो पर जाएँ →",
        'Zur Demo der digitalen Visitenkarte →',
        'الانتقال إلى تجربة البطاقة الرقمية →',
        'Ir para a demo do cartão digital →',
        'Vai alla demo del biglietto digitale →',
        'ไปที่ตัวอย่างนามบัตรดิจิทัล →',
        'Buka demo kartu digital →',
        'Đến bản demo danh thiếp số →', "Ga naar de digitale kaart demo →"),
    "quick_title": bt(
        "바로 이용하기", "Quick actions", "すぐ使う", "快捷入口",
        "Acciones rápidas", "Accès rapide", "तुरंत उपयोग करें",
        'Schnellaktionen',
        'إجراءات سريعة',
        'Ações rápidas',
        'Azioni rapide',
        'ใช้งานด่วน',
        'Aksi cepat',
        'Thao tác nhanh', "Snelle acties"),
    "channels_title": bt(
        "5개 채널 바로가기", "5 channels", "5つのチャンネル", "5个渠道入口",
        "5 canales", "5 canaux", "5 चैनल",
        '5 Kanäle',
        'القنوات الخمس',
        '5 canais',
        '5 canali',
        '5 ช่องทาง',
        '5 kanal',
        '5 kênh', "5 kanalen"),
    "vcf_note": bt(
        "가상의 체험용 데모 샘플입니다.",
        "Fictional demo sample.",
        "架空の体験用デモサンプルです。",
        "虚拟体验用演示样例。",
        "Muestra ficticia de demostración.",
        "Échantillon de démonstration fictif.",
        "काल्पनिक डेमो सैंपल।",
        'Fiktives Demo-Beispiel.',
        'عينة تجريبية خيالية.',
        'Amostra fictícia de demonstração.',
        'Campione demo fittizio.',
        'ตัวอย่างเดโมจำลอง',
        'Sampel demo fiktif.',
        'Mẫu demo hư cấu.', "Fictief demovoorbeeld."),
    "footnote": bt(
        "가상의 체험용 데모 샘플입니다. 실제 고객·후기·실적이 아니며, 모든 버튼은 데모용으로 동작합니다.",
        "Fictional demo sample. Not a real customer, review or result; every button works for demonstration only.",
        "架空の体験用デモサンプルです。実在の顧客・口コミ・実績ではなく、すべてのボタンはデモ用に動作します。",
        "这是虚拟体验用演示样例，并非真实客户、评价或业绩，所有按钮仅供演示。",
        "Muestra ficticia de demostración. No es un cliente, reseña ni resultado real; todos los botones funcionan solo para la demo.",
        "Échantillon de démonstration fictif. Ni client, ni avis, ni résultat réel ; tous les boutons fonctionnent uniquement pour la démo.",
        "काल्पनिक डेमो सैंपल। कोई वास्तविक ग्राहक, समीक्षा या परिणाम नहीं; सभी बटन केवल डेमो के लिए हैं।",
        'Fiktives Demo-Beispiel. Kein echter Kunde, keine Bewertung und kein Ergebnis; alle Schaltflächen dienen nur der Demo.',
        'عينة تجريبية خيالية. ليست عميلًا أو تقييمًا أو نتيجة حقيقية، وكل الأزرار تعمل للعرض فقط.',
        'Amostra fictícia de demonstração. Não é cliente, avaliação nem resultado real; todos os botões funcionam apenas para demo.',
        'Campione demo fittizio. Non è un cliente, una recensione o un risultato reale; tutti i pulsanti funzionano solo per la demo.',
        'ตัวอย่างเดโมจำลอง ไม่ใช่ลูกค้า รีวิว หรือผลงานจริง ปุ่มทั้งหมดทำงานเพื่อการสาธิตเท่านั้น',
        'Sampel demo fiktif. Bukan pelanggan, ulasan, atau hasil nyata; semua tombol hanya untuk demo.',
        'Mẫu demo hư cấu. Không phải khách hàng, đánh giá hay kết quả thật; mọi nút chỉ hoạt động để minh họa.', "Fictief demovoorbeeld. Geen echte klant, recensie of resultaat; elke knop werkt alleen ter demonstratie."),
}


# ── 샘플 프리셋 A·B·C ─────────────────────────────────────────────────────
PRESETS = {
    "a": {
        "slug": "studio-soom",
        "basics": {
            "mark": "숨", "brandSub": "STUDIO SOOM",
            "job": "PILATES · REHAB · FITNESS",
            "phone": "010-0000-0000", "email": "hello@studio-soom.example",
            "avatar": bt("서", "S", "ソ", "瑞", "S", "S", "स",
        'S',
        'س',
        'S',
        'S',
        'ส',
        'S',
        'S', "S"),
            "docCard": bt(
                "체험용 데모 전자명함 — 김서연 원장 · 스튜디오 숨",
                "Demo digital card — Seoyeon Kim · Studio Soom",
                "体験用デモ名刺 — キム・ソヨン院長・スタジオ・スム",
                "体验用电子名片 — 金瑞妍院长 · 工作室 SOOM",
                "Tarjeta digital de demostración — Seoyeon Kim · Studio Soom",
                "Carte numérique de démonstration — Seoyeon Kim · Studio Soom",
                "डेमो डिजिटल कार्ड — सोयॉन किम · स्टूडियो सूम",
        'Demo-Visitenkarte — Seoyeon Kim, Direktorin · Studio Soom',
        'بطاقة عمل رقمية تجريبية — سيو يون كيم، المديرة · استوديو سوم',
        'Cartão digital demo — Seoyeon Kim, Diretora · Studio Soom',
        'Biglietto digitale demo — Seoyeon Kim, Direttrice · Studio Soom',
        'นามบัตรดิจิทัลเดโม — คิม ซอ-ยอน ผู้อำนวยการ · สตูดิโอ ซูม',
        'Kartu digital demo — Seoyeon Kim, Direktur · Studio Soom',
        'Danh thiếp số demo — Kim Seo-yeon, Giám đốc · Studio Soom', "Demo digitale kaart — Seoyeon Kim · Studio Soom"),
            "docHub": bt(
                "체험용 데모 링크허브 — 김서연 원장 · 스튜디오 숨",
                "Demo link hub — Seoyeon Kim · Studio Soom",
                "体験用デモリンクハブ — キム・ソヨン院長・スタジオ・スム",
                "体验用链接中心 — 金瑞妍院长 · 工作室 SOOM",
                "Hub de enlaces de demostración — Seoyeon Kim · Studio Soom",
                "Hub de liens de démonstration — Seoyeon Kim · Studio Soom",
                "डेमो लिंक हब — सोयॉन किम · स्टूडियो सूम",
        'Demo-Link-Hub — Seoyeon Kim, Direktorin · Studio Soom',
        'مركز روابط تجريبي — سيو يون كيم، المديرة · استوديو سوم',
        'Hub de links demo — Seoyeon Kim, Diretora · Studio Soom',
        'Hub di link demo — Seoyeon Kim, Direttrice · Studio Soom',
        'ฮับลิงก์เดโม — คิม ซอ-ยอน ผู้อำนวยการ · สตูดิโอ ซูม',
        'Hub tautan demo — Seoyeon Kim, Direktur · Studio Soom',
        'Hub liên kết demo — Kim Seo-yeon, Giám đốc · Studio Soom', "Demo linkhub — Seoyeon Kim · Studio Soom"),
        },
        "t": {
            "brand": bt("스튜디오 숨", "Studio Soom", "スタジオ・スム", "Studio Soom",
                        "Studio Soom", "Studio Soom", "Studio Soom",
        'Studio Soom',
        'استوديو سوم',
        'Studio Soom',
        'Studio Soom',
        'สตูดิโอ ซูม',
        'Studio Soom',
        'Studio Soom', "Studio Soom"),
            "name": bt("김서연", "Seoyeon Kim", "キム・ソヨン", "金瑞妍",
                       "Seoyeon Kim", "Seoyeon Kim", "सोयॉन किम",
        'Seoyeon Kim',
        'سيو يون كيم',
        'Seoyeon Kim',
        'Seoyeon Kim',
        'คิม ซอ-ยอน',
        'Seoyeon Kim',
        'Kim Seo-yeon', "Seoyeon Kim"),
            "role": bt("원장", "Director", "院長", "院长", "Directora", "Directrice", "निदेशक",
        'Direktorin',
        'المديرة',
        'Diretora',
        'Direttrice',
        'ผู้อำนวยการ',
        'Direktur',
        'Giám đốc', "Directeur"),
            "tagline": bt(
                "몸의 균형을 되찾는 1:1 필라테스 & 재활 운동",
                "1:1 Pilates and rehab training that restores your balance",
                "体のバランスを取り戻す1対1ピラティス＆リハビリ運動",
                "找回身体平衡的1对1普拉提与康复训练",
                "Pilates y rehabilitación 1:1 para recuperar tu equilibrio",
                "Pilates et rééducation en 1:1 pour retrouver votre équilibre",
                "शरीर का संतुलन लौटाने वाली 1:1 पिलेट्स और रिहैब ट्रेनिंग",
        '1:1-Pilates und Rehabilitationssport für neue Balance',
        'بيلاتس وتأهيل رياضي 1:1 لاستعادة توازن الجسم',
        'Pilates e reabilitação 1:1 para recuperar o equilíbrio do corpo',
        "Pilates e riabilitazione 1:1 per ritrovare l'equilibrio del corpo",
        'พิลาทิสและกายภาพบำบัดตัวต่อตัวเพื่อคืนความสมดุลให้ร่างกาย',
        'Pilates dan rehabilitasi 1:1 untuk memulihkan keseimbangan tubuh',
        'Pilates và phục hồi chức năng 1:1 giúp lấy lại cân bằng cơ thể', "1:1 Pilates- en revalidatietraining die uw evenwicht herstelt"),
            "intro": bt(
                "10년 경력의 재활·체형 전문가가 운영하는 소규모 스튜디오입니다. 1:1 개인 수업과 4인 그룹 수업을 운영하며, 수업 예약과 상담을 카카오톡으로 받습니다.",
                "A boutique studio run by a rehabilitation and posture specialist with 10 years of experience. 1:1 private and 4-person group classes, with bookings and questions answered on KakaoTalk.",
                "リハビリ・姿勢専門の10年目の指導者が運営する少人数スタジオ。1対1の個人レッスンと4人のグループレッスンを提供し、予約と相談はKakaoTalkで受け付けています。",
                "由拥有10年经验的康复与体态专家经营的小型工作室，开设1对1私教课和4人小班课，课程预约与咨询均通过KakaoTalk受理。",
                "Un estudio boutique dirigido por una especialista en rehabilitación y postura con 10 años de experiencia. Clases privadas 1:1 y grupales de 4 personas; reservas y consultas por KakaoTalk.",
                "Un studio intimiste dirigé par une spécialiste en rééducation et posture forte de 10 ans d'expérience. Cours particuliers 1:1 et en groupe de 4, réservations et questions par KakaoTalk.",
                "10 वर्षों के अनुभव वाली रिहैब और पोस्चर विशेषज्ञ द्वारा संचालित एक छोटा स्टूडियो। 1:1 निजी और 4 लोगों की ग्रुप क्लास; बुकिंग और सलाह KakaoTalk पर।",
        'Ein kleines Studio der Spezialistin für Rehabilitation und Haltung mit 10 Jahren Erfahrung. Einzelunterricht 1:1 und Gruppen zu viert; Buchung und Beratung über KakaoTalk.',
        'استوديو صغير تديره أخصائية تأهيل وقوام بخبرة 10 سنوات. يقدّم دروسًا فردية 1:1 ومجموعات من أربعة أشخاص، وتُستقبل الحجوزات والاستفسارات عبر KakaoTalk.',
        'Estúdio pequeno dirigido por uma especialista em reabilitação e postura com 10 anos de experiência. Aulas individuais 1:1 e em grupo de 4 pessoas; agendamentos e dúvidas pelo KakaoTalk.',
        'Un piccolo studio gestito da una specialista di riabilitazione e postura con 10 anni di esperienza. Lezioni individuali 1:1 e gruppi da 4; prenotazioni e domande su KakaoTalk.',
        'สตูดิโอขนาดเล็กที่ดูแลโดยผู้เชี่ยวชาญด้านกายภาพบำบัดและสรีระประสบการณ์ 10 ปี เปิดสอนเดี่ยว 1:1 และกลุ่ม 4 คน รับจองและให้คำปรึกษาผ่าน KakaoTalk',
        'Studio kecil yang dikelola spesialis rehabilitasi dan postur berpengalaman 10 tahun. Kelas privat 1:1 dan kelompok 4 orang; reservasi dan konsultasi lewat KakaoTalk.',
        'Studio nhỏ do chuyên gia phục hồi chức năng và tư thế với 10 năm kinh nghiệm điều hành. Có lớp cá nhân 1:1 và lớp nhóm 4 người; đặt lớp và tư vấn qua KakaoTalk.', "Een boetiekstudio gerund door een revalidatie- en houdingsspecialist met 10 jaar ervaring. 1:1 privé- en groepslessen voor 4 personen, waarbij boekingen en vragen worden beantwoord op KakaoTalk."),
            "link_portfolio": bt(
                "수업 프로그램·시간표 보기 →",
                "See classes & timetable →",
                "レッスン内容・時間割を見る →",
                "查看课程与时间表 →",
                "Ver clases y horarios →",
                "Voir les cours et horaires →",
                "क्लास और समय-सारणी देखें →",
        'Kurse & Stundenplan ansehen →',
        'عرض برامج الدروس والجدول →',
        'Ver programas e horários das aulas →',
        'Vedi corsi e orari →',
        'ดูโปรแกรมและตารางเรียน →',
        'Lihat program dan jadwal kelas →',
        'Xem chương trình và lịch lớp →', "Zie lessen & lesrooster →"),
            "q1": bt("수업 예약", "Book a class", "レッスン予約", "预约课程",
                     "Reservar clase", "Réserver un cours", "क्लास बुक करें",
        'Kurs buchen',
        'حجز درس',
        'Agendar aula',
        'Prenota una lezione',
        'จองคลาส',
        'Pesan kelas',
        'Đặt lớp học', "Boek een les"),
            "q2": bt("카톡 상담", "KakaoTalk chat", "KakaoTalk相談", "KakaoTalk 咨询",
                     "Consulta por KakaoTalk", "Échange KakaoTalk", "KakaoTalk पर सलाह",
        'KakaoTalk-Chat',
        'استشارة KakaoTalk',
        'Consulta KakaoTalk',
        'Consulenza KakaoTalk',
        'ปรึกษา KakaoTalk',
        'Konsultasi KakaoTalk',
        'Tư vấn KakaoTalk', "KakaoTalk-chat"),
            "q3": bt("오시는 길", "Directions", "アクセス", "来访路线",
                     "Cómo llegar", "Itinéraire", "पहुँचने का रास्ता",
        'Anfahrt',
        'الاتجاهات',
        'Como chegar',
        'Indicazioni',
        'เส้นทาง',
        'Rute',
        'Chỉ đường', "Routebeschrijving"),
            "c1n": bt("공식 홈페이지", "Official website", "公式サイト", "官方网站", "Web oficial", "Site officiel", "आधिकारिक वेबसाइट",
        'Offizielle Website',
        'الموقع الرسمي',
        'Site oficial',
        'Sito ufficiale',
        'เว็บไซต์ทางการ',
        'Situs resmi',
        'Trang chính thức', "Officiële website"),
            "c1s": bt("수업 프로그램·시간표", "Classes & timetable", "レッスン内容・時間割", "课程与时间表", "Clases y horarios", "Cours et horaires", "क्लास और समय-सारणी",
        'Kursprogramm & Stundenplan',
        'برامج الدروس والجدول',
        'Programas e horários',
        'Corsi e orari',
        'โปรแกรมและตารางเรียน',
        'Program dan jadwal kelas',
        'Chương trình và lịch lớp', "Lessen & lesrooster"),
            "c2n": bt("유튜브", "YouTube", "YouTube", "YouTube", "YouTube", "YouTube", "YouTube",
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube', "YouTube"),
            "c2s": bt("동작 교정 영상", "Exercise & posture videos", "動きの矯正動画", "动作矫正视频",
                      "Videos de corrección postural", "Vidéos de correction posturale", "एक्सरसाइज़ और पोस्चर वीडियो",
        'Übungs- und Haltungskorrektur-Videos',
        'فيديوهات تصحيح الحركة',
        'Vídeos de correção postural',
        'Video di correzione posturale',
        'วิดีโอแก้ไขท่าทาง',
        'Video koreksi gerakan',
        'Video chỉnh sửa tư thế', "Oefening- en houdingsvideo's"),
            "c3n": bt("인스타그램", "Instagram", "Instagram", "Instagram", "Instagram", "Instagram", "Instagram",
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram', "Instagram"),
            "c3s": bt("수업 현장·일상", "Class moments & daily life", "レッスンの様子・日常", "课堂日常",
                      "Clases y día a día", "Cours et quotidien", "क्लास की झलकियाँ और रोज़मर्रा",
        'Kursalltag & Einblicke',
        'لحظات الدروس واليوميات',
        'Aulas e dia a dia',
        'Lezioni e quotidianità',
        'บรรยากาศคลาสและชีวิตประจำวัน',
        'Suasana kelas & keseharian',
        'Lớp học và đời thường', "Lesmomenten & dagelijks leven"),
            "c4n": bt("수업 예약", "Class booking", "レッスン予約", "课程预约", "Reserva de clase", "Réservation de cours", "क्लास बुकिंग",
        'Kursbuchung',
        'حجز درس',
        'Agendamento de aula',
        'Prenotazione lezioni',
        'จองคลาส',
        'Pemesanan kelas',
        'Đặt lớp học', "Klasse boeking"),
            "c4s": bt("온라인 예약 페이지", "Online booking page", "オンライン予約ページ", "在线预约页面",
                      "Página de reserva en línea", "Page de réservation en ligne", "ऑनलाइन बुकिंग पेज",
        'Online-Buchungsseite',
        'صفحة الحجز عبر الإنترنت',
        'Página de agendamento online',
        'Pagina di prenotazione online',
        'หน้าจองออนไลน์',
        'Halaman pemesanan online',
        'Trang đặt lịch trực tuyến', "Online boekingspagina"),
            "c5n": bt("카카오톡·전화", "KakaoTalk · Phone", "KakaoTalk・電話", "KakaoTalk·电话",
                      "KakaoTalk · Teléfono", "KakaoTalk · Téléphone", "KakaoTalk · फ़ोन",
        'KakaoTalk · Telefon',
        'KakaoTalk · هاتف',
        'KakaoTalk · Telefone',
        'KakaoTalk · Telefono',
        'KakaoTalk · โทรศัพท์',
        'KakaoTalk · Telepon',
        'KakaoTalk · Điện thoại', "KakaoTalk · Telefoon"),
            "c5s": bt("수업 상담 연결", "Class inquiries", "レッスン相談", "课程咨询",
                      "Consultas de clases", "Questions sur les cours", "क्लास संबंधी सलाह",
        'Kursberatung',
        'التواصل لاستشارة الدروس',
        'Falar sobre aulas',
        'Consulenza corsi',
        'ติดต่อปรึกษาคลาส',
        'Konsultasi kelas',
        'Liên hệ tư vấn lớp học', "Klasse vragen"),
        },
    },
    "b": {
        "slug": "moment-roastery",
        "basics": {
            "mark": "M", "brandSub": "MOMENT ROASTERY",
            "job": "SPECIALTY COFFEE ROASTERY",
            "phone": "010-0000-0000", "email": "hello@moment-roastery.example",
            "avatar": bt("민", "M", "ミ", "民", "M", "M", "मि",
        'M',
        'م',
        'M',
        'M',
        'ม',
        'M',
        'M', "M"),
            "docCard": bt(
                "체험용 데모 전자명함 — 박민준 대표 · 모먼트 로스터리",
                "Demo digital card — Minjun Park · Moment Roastery",
                "体験用デモ名刺 — パク・ミンジュン代表・モーメントロースタリー",
                "体验用电子名片 — 朴民俊主理人 · MOMENT ROASTERY",
                "Tarjeta digital de demostración — Minjun Park · Moment Roastery",
                "Carte numérique de démonstration — Minjun Park · Moment Roastery",
                "डेमो डिजिटल कार्ड — मिनजून पार्क · मोमेंट रोस्टरी",
        'Demo-Visitenkarte — Minjun Park, Inhaber · Moment Roastery',
        'بطاقة عمل رقمية تجريبية — مين جون بارك، المالك · مومنت روستري',
        'Cartão digital demo — Minjun Park, Proprietário · Moment Roastery',
        'Biglietto digitale demo — Minjun Park, Titolare · Moment Roastery',
        'นามบัตรดิจิทัลเดโม — พัค มิน-จุน เจ้าของ · โมเมนต์ โรสเทอรี',
        'Kartu digital demo — Minjun Park, Pemilik · Moment Roastery',
        'Danh thiếp số demo — Park Min-jun, Chủ tiệm · Moment Roastery', "Demo digitale kaart — Minjun Park · Moment Roastery"),
            "docHub": bt(
                "체험용 데모 링크허브 — 박민준 대표 · 모먼트 로스터리",
                "Demo link hub — Minjun Park · Moment Roastery",
                "体験用デモリンクハブ — パク・ミンジュン代表・モーメントロースタリー",
                "体验用链接中心 — 朴民俊主理人 · MOMENT ROASTERY",
                "Hub de enlaces de demostración — Minjun Park · Moment Roastery",
                "Hub de liens de démonstration — Minjun Park · Moment Roastery",
                "डेमो लिंक हब — मिनजून पार्क · मोमेंट रोस्टरी",
        'Demo-Link-Hub — Minjun Park, Inhaber · Moment Roastery',
        'مركز روابط تجريبي — مين جون بارك، المالك · مومنت روستري',
        'Hub de links demo — Minjun Park, Proprietário · Moment Roastery',
        'Hub di link demo — Minjun Park, Titolare · Moment Roastery',
        'ฮับลิงก์เดโม — พัค มิน-จุน เจ้าของ · โมเมนต์ โรสเทอรี',
        'Hub tautan demo — Minjun Park, Pemilik · Moment Roastery',
        'Hub liên kết demo — Park Min-jun, Chủ tiệm · Moment Roastery', "Demo linkhub — Minjun Park · Moment Roastery"),
        },
        "t": {
            "brand": bt("모먼트 로스터리", "Moment Roastery", "モーメントロースタリー", "Moment Roastery",
                        "Moment Roastery", "Moment Roastery", "Moment Roastery",
        'Moment Roastery',
        'مومنت روستري',
        'Moment Roastery',
        'Moment Roastery',
        'โมเมนต์ โรสเทอรี',
        'Moment Roastery',
        'Moment Roastery', "Moment Roastery"),
            "name": bt("박민준", "Minjun Park", "パク・ミンジュン", "朴民俊",
                       "Minjun Park", "Minjun Park", "मिनजून पार्क",
        'Minjun Park',
        'مين جون بارك',
        'Minjun Park',
        'Minjun Park',
        'พัค มิน-จุน',
        'Minjun Park',
        'Park Min-jun', "Minjun-park"),
            "role": bt("대표", "Owner", "代表", "主理人", "Propietario", "Gérant", "संस्थापक",
        'Inhaber',
        'المالك',
        'Proprietário',
        'Titolare',
        'เจ้าของ',
        'Pemilik',
        'Chủ tiệm', "Eigenaar"),
            "tagline": bt(
                "매일 아침 직접 로스팅하는 스페셜티 커피",
                "Specialty coffee, roasted fresh every morning",
                "毎朝自家焙煎するスペシャルティコーヒー",
                "每天清晨自主烘焙的精品咖啡",
                "Café de especialidad tostado cada mañana",
                "Café de spécialité torréfié chaque matin",
                "हर सुबह खुद रोस्ट की जाने वाली स्पेशल्टी कॉफ़ी",
        'Spezialitätenkaffee, jeden Morgen frisch geröstet',
        'قهوة مختصة تُحمّص طازجة كل صباح',
        'Café especial torrado todo dia pela manhã',
        'Caffè specialty tostato fresco ogni mattina',
        'กาแฟพิเศษคั่วสดใหม่ทุกเช้า',
        'Kopi specialty yang disangrai segar setiap pagi',
        'Cà phê specialty rang mới mỗi sáng', "Speciale koffie, elke ochtend vers gebrand"),
            "intro": bt(
                "성수동 골목의 15석 소형 로스터리입니다. 싱글 오리진 원두와 시그니처 라떼, 예약 가능한 창가 자리를 준비해 두었습니다.",
                "A 15-seat roastery tucked in a Seongsu alley. Single-origin beans, a signature latte, and window seats you can reserve.",
                "聖水洞の路地裏にある15席の小さなロースタリー。シングルオリジンの豆と看板ラテ、予約できる窓際席をご用意しています。",
                "位于圣水洞小巷的15座小型烘焙咖啡馆。提供单一产地咖啡豆、招牌拿铁，以及可预约的窗边座位。",
                "Una tostadora de 15 asientos en un callejón de Seongsu. Granos de origen único, nuestro latte de la casa y asientos junto a la ventana con reserva.",
                "Une torréfaction de 15 places nichée dans une ruelle de Seongsu. Cafés d'origine unique, latte signature et places côté fenêtre réservables.",
                "सॉन्गसू की एक गली में 15 सीटों की छोटी रोस्टरी। सिंगल-ओरिजिन बीन्स, सिग्नेचर लाटे और बुक करने योग्य खिड़की वाली सीटें।",
        'Eine kleine Rösterei mit 15 Plätzen in einer Gasse in Seongsu-dong. Single-Origin-Bohnen, ein Signature-Latte und reservierbare Fensterplätze warten auf Sie.',
        'محمصة صغيرة بـ15 مقعدًا في زقاق سيونغسو-دونغ. نقدّم حبوب أحادية المصدر ولاتيه مميزًا ومقاعد بجانب النافذة قابلة للحجز.',
        'Uma torrefação de 15 lugares em uma viela de Seongsu-dong. Grãos de origem única, latte da casa e lugares à janela para reservar.',
        'Una piccola torrefazione da 15 posti in un vicolo di Seongsu-dong. Caffè monorigine, signature latte e posti vicino alla finestra prenotabili.',
        'โรงคั่วกาแฟเล็ก ๆ 15 ที่นั่งในซอยซองซู-ดง มีเมล็ดกาแฟซิงเกิลออริจิน ลาเต้ซิกเนเจอร์ และที่นั่งริมหน้าต่างที่จองได้',
        'Roastery kecil berkapasitas 15 kursi di gang Seongsu-dong. Menyediakan biji kopi single origin, signature latte, dan kursi dekat jendela yang bisa dipesan.',
        'Quán rang xay nhỏ 15 chỗ trong hẻm Seongsu-dong. Có cà phê single origin, latte đặc trưng và chỗ ngồi cạnh cửa sổ có thể đặt trước.', "Een koffiebranderij met 15 zitplaatsen, verscholen in een Seongsu-steegje. Bonen van één oorsprong, een kenmerkende latte en zitplaatsen bij het raam die u kunt reserveren."),
            "link_portfolio": bt(
                "매장 메뉴·스토어 보기 →",
                "See menu & store →",
                "メニュー・ストアを見る →",
                "查看菜单与商店 →",
                "Ver menú y tienda →",
                "Voir la carte et la boutique →",
                "मेन्यू और स्टोर देखें →",
        'Menü & Shop ansehen →',
        'عرض قائمة المتجر والمتجر الإلكتروني →',
        'Ver cardápio e loja →',
        'Vedi menu e negozio →',
        'ดูเมนูและร้านค้า →',
        'Lihat menu & toko →',
        'Xem thực đơn & cửa hàng →', "Zie menu & winkel →"),
            "q1": bt("매장 위치", "Store location", "店舗の場所", "门店位置",
                     "Ubicación", "Localisation", "स्टोर का पता",
        'Standort',
        'موقع المتجر',
        'Localização',
        'Dove siamo',
        'ตำแหน่งร้าน',
        'Lokasi toko',
        'Vị trí cửa hàng', "Winkel locatie"),
            "q2": bt("좌석 예약", "Reserve a seat", "席の予約", "预约座位",
                     "Reservar mesa", "Réserver une place", "सीट बुक करें",
        'Platz reservieren',
        'حجز مقعد',
        'Reservar lugar',
        'Prenota un tavolo',
        'จองที่นั่ง',
        'Pesan kursi',
        'Đặt chỗ ngồi', "Reserveer een stoel"),
            "q3": bt("원두 스토어", "Bean store", "豆のストア", "咖啡豆商店",
                     "Tienda de café", "Boutique de cafés", "बीन स्टोर",
        'Bohnen-Shop',
        'متجر البن',
        'Loja de grãos',
        'Negozio di caffè',
        'ร้านเมล็ดกาแฟ',
        'Toko biji kopi',
        'Cửa hàng hạt cà phê', "Bonen winkel"),
            "c1n": bt("공식 홈페이지", "Official website", "公式サイト", "官方网站", "Web oficial", "Site officiel", "आधिकारिक वेबसाइट",
        'Offizielle Website',
        'الموقع الرسمي',
        'Site oficial',
        'Sito ufficiale',
        'เว็บไซต์ทางการ',
        'Situs resmi',
        'Trang chính thức', "Officiële website"),
            "c1s": bt("매장 소개·메뉴·예약", "About, menu & booking", "店舗紹介・メニュー・予約", "门店介绍·菜单·预约",
                      "Local, menú y reserva", "Le lieu, la carte et la réservation", "स्टोर, मेन्यू और बुकिंग",
        'Über uns, Menü & Reservierung',
        'تعريف بالمتجر والقائمة والحجز',
        'Sobre, cardápio e reserva',
        'Chi siamo, menu e prenotazione',
        'แนะนำร้าน เมนู และการจอง',
        'Tentang, menu & reservasi',
        'Giới thiệu, thực đơn & đặt chỗ', "Over, menu & boeking"),
            "c2n": bt("유튜브", "YouTube", "YouTube", "YouTube", "YouTube", "YouTube", "YouTube",
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube', "YouTube"),
            "c2s": bt("로스팅 영상", "Roasting videos", "焙煎の動画", "烘焙视频",
                      "Videos de tostado", "Vidéos de torréfaction", "रोस्टिंग वीडियो",
        'Röstvideos',
        'فيديوهات التحميص',
        'Vídeos de torra',
        'Video di tostatura',
        'วิดีโอการคั่ว',
        'Video penyangraian',
        'Video rang cà phê', "Video's braden"),
            "c3n": bt("인스타그램", "Instagram", "Instagram", "Instagram", "Instagram", "Instagram", "Instagram",
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram', "Instagram"),
            "c3s": bt("신메뉴·매장 소식", "New drinks & store news", "新メニュー・店舗情報", "新饮品与门店动态",
                      "Novedades y noticias", "Nouveautés et actus", "नए ड्रिंक और स्टोर की ख़बरें",
        'Neue Getränke & News',
        'مشروبات جديدة وأخبار المتجر',
        'Novidades e notícias da loja',
        'Nuove bevande e news',
        'เครื่องดื่มใหม่และข่าวร้าน',
        'Menu baru & kabar toko',
        'Đồ uống mới & tin cửa hàng', "Nieuwe drankjes & winkelnieuws"),
            "c4n": bt("스마트스토어", "Smart Store", "Smart Store", "Smart Store", "Smart Store", "Smart Store", "Smart Store",
        'Smart Store',
        'Smart Store',
        'Smart Store',
        'Smart Store',
        'Smart Store',
        'Smart Store',
        'Smart Store', "Slimme winkel"),
            "c4s": bt("원두·굿즈 구매", "Buy beans & goods", "豆・グッズを購入", "购买咖啡豆与周边",
                      "Comprar café y productos", "Acheter cafés et objets", "बीन्स और गुड्स खरीदें",
        'Bohnen & Zubehör kaufen',
        'شراء البن والمنتجات',
        'Comprar grãos e produtos',
        'Acquista caffè e gadget',
        'ซื้อเมล็ดกาแฟและสินค้า',
        'Beli biji kopi & merchandise',
        'Mua hạt cà phê & sản phẩm lưu niệm', "Koop bonen en goederen"),
            "c5n": bt("카카오톡·전화", "KakaoTalk · Phone", "KakaoTalk・電話", "KakaoTalk·电话",
                      "KakaoTalk · Teléfono", "KakaoTalk · Téléphone", "KakaoTalk · फ़ोन",
        'KakaoTalk · Telefon',
        'KakaoTalk · هاتف',
        'KakaoTalk · Telefone',
        'KakaoTalk · Telefono',
        'KakaoTalk · โทรศัพท์',
        'KakaoTalk · Telepon',
        'KakaoTalk · Điện thoại', "KakaoTalk · Telefoon"),
            "c5s": bt("매장 위치·영업시간", "Location & opening hours", "店舗の場所・営業時間", "门店位置与营业时间",
                      "Ubicación y horario", "Adresse et horaires", "पता और खुलने का समय",
        'Standort & Öffnungszeiten',
        'موقع المتجر وساعات العمل',
        'Localização e horário',
        'Dove siamo e orari',
        'ตำแหน่งร้านและเวลาเปิด',
        'Lokasi & jam buka',
        'Vị trí & giờ mở cửa', "Locatie & openingstijden"),
        },
    },
    "c": {
        "slug": "dohyun-partners",
        "basics": {
            "mark": "D", "brandSub": "DOHYUN PARTNERS",
            "job": "BRAND STRATEGY · B2B PARTNERSHIPS",
            "phone": "010-0000-0000", "email": "hello@dohyun-partners.example",
            "avatar": bt("도", "D", "ド", "道", "D", "D", "दो",
        'D',
        'د',
        'D',
        'D',
        'ด',
        'D',
        'D', "D"),
            "docCard": bt(
                "체험용 데모 전자명함 — 이도현 대표 · 도현 파트너스",
                "Demo digital card — Dohyun Lee · Dohyun Partners",
                "体験用デモ名刺 — イ・ドヒョン代表・ドヒョンパートナーズ",
                "体验用电子名片 — 李道贤代表 · 道贤合伙人",
                "Tarjeta digital de demostración — Dohyun Lee · Dohyun Partners",
                "Carte numérique de démonstration — Dohyun Lee · Dohyun Partners",
                "डेमो डिजिटल कार्ड — दोह्योन ली · दोह्योन पार्टनर्स",
        'Demo-Visitenkarte — Dohyun Lee, Geschäftsführer · Dohyun Partners',
        'بطاقة عمل رقمية تجريبية — دو هيون لي، الشريك الإداري · دو هيون بارتنرز',
        'Cartão digital demo — Dohyun Lee, Sócio-diretor · Dohyun Partners',
        'Biglietto digitale demo — Dohyun Lee, Managing Partner · Dohyun Partners',
        'นามบัตรดิจิทัลเดโม — อี โด-ฮยอน หุ้นส่วนผู้จัดการ · โดฮยอน พาร์ทเนอร์ส',
        'Kartu digital demo — Dohyun Lee, Managing Partner · Dohyun Partners',
        'Danh thiếp số demo — Lee Do-hyun, Giám đốc điều hành · Dohyun Partners', "Demo digitale kaart — Dohyun Lee · Dohyun Partners"),
            "docHub": bt(
                "체험용 데모 링크허브 — 이도현 대표 · 도현 파트너스",
                "Demo link hub — Dohyun Lee · Dohyun Partners",
                "体験用デモリンクハブ — イ・ドヒョン代表・ドヒョンパートナーズ",
                "体验用链接中心 — 李道贤代表 · 道贤合伙人",
                "Hub de enlaces de demostración — Dohyun Lee · Dohyun Partners",
                "Hub de liens de démonstration — Dohyun Lee · Dohyun Partners",
                "डेमो लिंक हब — दोह्योन ली · दोह्योन पार्टनर्स",
        'Demo-Link-Hub — Dohyun Lee, Geschäftsführer · Dohyun Partners',
        'مركز روابط تجريبي — دو هيون لي، الشريك الإداري · دو هيون بارتنرز',
        'Hub de links demo — Dohyun Lee, Sócio-diretor · Dohyun Partners',
        'Hub di link demo — Dohyun Lee, Managing Partner · Dohyun Partners',
        'ฮับลิงก์เดโม — อี โด-ฮยอน หุ้นส่วนผู้จัดการ · โดฮยอน พาร์ทเนอร์ส',
        'Hub tautan demo — Dohyun Lee, Managing Partner · Dohyun Partners',
        'Hub liên kết demo — Lee Do-hyun, Giám đốc điều hành · Dohyun Partners', "Demo linkhub — Dohyun Lee · Dohyun Partners"),
        },
        "t": {
            "brand": bt("도현 파트너스", "Dohyun Partners", "ドヒョンパートナーズ", "Dohyun Partners",
                        "Dohyun Partners", "Dohyun Partners", "Dohyun Partners",
        'Dohyun Partners',
        'دو هيون بارتنرز',
        'Dohyun Partners',
        'Dohyun Partners',
        'โดฮยอน พาร์ทเนอร์ส',
        'Dohyun Partners',
        'Dohyun Partners', "Dohyun-partners"),
            "name": bt("이도현", "Dohyun Lee", "イ・ドヒョン", "李道贤",
                       "Dohyun Lee", "Dohyun Lee", "दोह्योन ली",
        'Dohyun Lee',
        'دو هيون لي',
        'Dohyun Lee',
        'Dohyun Lee',
        'อี โด-ฮยอน',
        'Dohyun Lee',
        'Lee Do-hyun', "Dohyun Lee"),
            "role": bt("대표 파트너", "Managing Partner", "代表パートナー", "执行合伙人",
                       "Socio director", "Associé-gérant", "प्रबंध भागीदार",
        'Geschäftsführender Partner',
        'الشريك الإداري',
        'Sócio-diretor',
        'Managing Partner',
        'หุ้นส่วนผู้จัดการ',
        'Managing Partner',
        'Giám đốc điều hành', "Beheerder partner"),
            "tagline": bt(
                "성장 기업을 위한 브랜드 전략·B2B 제휴 컨설팅",
                "Brand strategy and B2B partnership consulting for growing companies",
                "成長企業のためのブランド戦略・B2B提携コンサルティング",
                "为成长型企业提供品牌战略与B2B合作咨询",
                "Consultoría en estrategia de marca y alianzas B2B para empresas en crecimiento",
                "Conseil en stratégie de marque et partenariats B2B pour entreprises en croissance",
                "बढ़ती कंपनियों के लिए ब्रांड रणनीति और B2B पार्टनरशिप कंसल्टिंग",
        'Markenstrategie und B2B-Partnerschaftsberatung für wachsende Unternehmen',
        'استراتيجية العلامة التجارية واستشارات الشراكات B2B للشركات النامية',
        'Estratégia de marca e consultoria de parcerias B2B para empresas em crescimento',
        'Strategia di marca e consulenza partnership B2B per aziende in crescita',
        'กลยุทธ์แบรนด์และที่ปรึกษาความร่วมมือ B2B สำหรับบริษัทที่กำลังเติบโต',
        'Strategi merek & konsultasi kemitraan B2B untuk perusahaan berkembang',
        'Chiến lược thương hiệu & tư vấn hợp tác B2B cho doanh nghiệp đang phát triển', "Merkstrategie en B2B-partnerschapsadvies voor groeiende bedrijven"),
            "intro": bt(
                "제조·유통·B2B 소프트웨어 기업의 브랜드 전략과 제휴 구조를 설계합니다. 프로젝트 견적과 제휴 문의를 메일로 받습니다.",
                "We design brand strategy and partnership structures for manufacturing, distribution and B2B software companies. Request a quote or partnership proposal by email.",
                "製造・流通・B2Bソフトウェア企業のブランド戦略と提携構造を設計します。見積もりや提携のご相談はメールで承ります。",
                "为制造、流通及B2B软件企业设计品牌战略与合作架构，欢迎通过邮件索取报价或洽谈合作。",
                "Diseñamos estrategia de marca y estructuras de alianza para empresas de manufactura, distribución y software B2B. Solicite presupuesto o propuesta de colaboración por correo.",
                "Nous concevons la stratégie de marque et les structures de partenariat des entreprises industrielles, de distribution et de logiciels B2B. Demandes de devis ou de partenariat par e-mail.",
                "हम मैन्युफ़ैक्चरिंग, डिस्ट्रिब्यूशन और B2B सॉफ़्टवेयर कंपनियों के लिए ब्रांड रणनीति और पार्टनरशिप स्ट्रक्चर बनाते हैं। कोटेशन या साझेदारी के लिए ईमेल करें।",
        'Wir entwerfen Markenstrategie und Partnerschaftsstrukturen für Unternehmen aus Fertigung, Handel und B2B-Software. Angebots- und Kooperationsanfragen bitte per E-Mail.',
        'نصمّم استراتيجية العلامة وهياكل الشراكات لشركات التصنيع والتوزيع وبرمجيات B2B. نستقبل طلبات عروض الأسعار والشراكات عبر البريد الإلكتروني.',
        'Desenhamos estratégia de marca e estruturas de parceria para empresas de manufatura, distribuição e software B2B. Cotações e propostas por e-mail.',
        'Progettiamo strategia di marca e strutture di partnership per aziende di produzione, distribuzione e software B2B. Preventivi e proposte via email.',
        'ออกแบบกลยุทธ์แบรนด์และโครงสร้างความร่วมมือให้บริษัทผลิต จัดจำหน่าย และซอฟต์แวร์ B2B รับประเมินราคาและข้อเสนอผ่านอีเมล',
        'Kami merancang strategi merek dan struktur kemitraan untuk perusahaan manufaktur, distribusi, dan perangkat lunak B2B. Penawaran dan kemitraan via email.',
        'Chúng tôi thiết kế chiến lược thương hiệu và cấu trúc hợp tác cho doanh nghiệp sản xuất, phân phối và phần mềm B2B. Nhận báo giá và đề xuất hợp tác qua email.', "Wij ontwerpen merkstrategieën en partnerschapsstructuren voor productie-, distributie- en B2B-softwarebedrijven. Vraag per e-mail een offerte of samenwerkingsvoorstel aan."),
            "link_portfolio": bt(
                "포트폴리오·프로젝트 보기 →",
                "See portfolio & projects →",
                "ポートフォリオ・実績を見る →",
                "查看作品集与项目 →",
                "Ver portafolio y proyectos →",
                "Voir le portfolio et les projets →",
                "पोर्टफ़ोलियो और प्रोजेक्ट देखें →",
        'Portfolio & Projekte ansehen →',
        'عرض الأعمال والمشاريع →',
        'Ver portfólio e projetos →',
        'Vedi portfolio e progetti →',
        'ดูพอร์ตโฟลิโอและโปรเจกต์ →',
        'Lihat portofolio & proyek →',
        'Xem hồ sơ & dự án →', "Zie portfolio & projecten →"),
            "q1": bt("견적·제휴 문의", "Quote & partnership", "見積・提携の相談", "报价与合作咨询",
                     "Presupuesto y alianzas", "Devis et partenariats", "कोटेशन और साझेदारी",
        'Angebot & Partnerschaft',
        'طلب عرض سعر وشراكة',
        'Orçamento e parceria',
        'Preventivo e partnership',
        'ขอใบเสนอราคาและร่วมมือ',
        'Penawaran & kemitraan',
        'Báo giá & hợp tác', "Offerte & partnerschap"),
            "q2": bt("포트폴리오", "Portfolio", "ポートフォリオ", "作品集",
                     "Portafolio", "Portfolio", "पोर्टफ़ोलियो",
        'Portfolio',
        'الأعمال',
        'Portfólio',
        'Portfolio',
        'พอร์ตโฟลิโอ',
        'Portofolio',
        'Hồ sơ năng lực', "Portefeuille"),
            "q3": bt("공식 홈페이지", "Official website", "公式サイト", "官方网站",
                     "Web oficial", "Site officiel", "आधिकारिक वेबसाइट",
        'Offizielle Website',
        'الموقع الرسمي',
        'Site oficial',
        'Sito ufficiale',
        'เว็บไซต์ทางการ',
        'Situs resmi',
        'Trang chính thức', "Officiële website"),
            "c1n": bt("공식 홈페이지", "Official website", "公式サイト", "官方网站",
                      "Web oficial", "Site officiel", "आधिकारिक वेबसाइट",
        'Offizielle Website',
        'الموقع الرسمي',
        'Site oficial',
        'Sito ufficiale',
        'เว็บไซต์ทางการ',
        'Situs resmi',
        'Trang chính thức', "Officiële website"),
            "c1s": bt("회사 소개·서비스", "Company & services", "会社紹介・サービス", "公司介绍与服务",
                      "Empresa y servicios", "Entreprise et services", "कंपनी और सेवाएँ",
        'Unternehmen & Leistungen',
        'تعريف بالشركة والخدمات',
        'Empresa e serviços',
        'Azienda e servizi',
        'แนะนำบริษัทและบริการ',
        'Tentang perusahaan & layanan',
        'Giới thiệu công ty & dịch vụ', "Bedrijf & diensten"),
            "c2n": bt("유튜브", "YouTube", "YouTube", "YouTube", "YouTube", "YouTube", "YouTube",
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube', "YouTube"),
            "c2s": bt("인사이트 영상", "Insight videos", "インサイト動画", "洞察视频",
                      "Videos de análisis", "Vidéos d'analyse", "इनसाइट वीडियो",
        'Insight-Videos',
        'فيديوهات تحليلية',
        'Vídeos de insights',
        'Video di approfondimento',
        'วิดีโออินไซต์',
        'Video insight',
        'Video góc nhìn', "Inzichtvideo's"),
            "c3n": bt("인스타그램", "Instagram", "Instagram", "Instagram", "Instagram", "Instagram", "Instagram",
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram', "Instagram"),
            "c3s": bt("소식·행사", "News & events", "お知らせ・イベント", "动态与活动",
                      "Noticias y eventos", "Actus et événements", "ख़बरें और इवेंट",
        'News & Events',
        'أخبار وفعاليات',
        'Notícias e eventos',
        'News ed eventi',
        'ข่าวสารและกิจกรรม',
        'Berita & acara',
        'Tin tức & sự kiện', "Nieuws & evenementen"),
            "c4n": bt("포트폴리오·견적", "Portfolio & quote", "ポートフォリオ・見積", "作品集与报价",
                      "Portafolio y presupuesto", "Portfolio et devis", "पोर्टफ़ोलियो और कोटेशन",
        'Portfolio & Angebot',
        'الأعمال وعرض السعر',
        'Portfólio e orçamento',
        'Portfolio e preventivo',
        'พอร์ตโฟลิโอและใบเสนอราคา',
        'Portofolio & penawaran',
        'Hồ sơ & báo giá', "Portefeuille & offerte"),
            "c4s": bt("프로젝트 사례·견적 문의", "Project cases & quote request", "プロジェクト事例・見積相談", "项目案例与报价咨询",
                      "Casos y solicitud de presupuesto", "Études de cas et demande de devis", "प्रोजेक्ट केस और कोटेशन अनुरोध",
        'Projektbeispiele & Angebotsanfrage',
        'أمثلة المشاريع وطلب عرض السعر',
        'Casos de projeto e pedido de orçamento',
        'Casi studio e richiesta preventivo',
        'ตัวอย่างโปรเจกต์และขอใบเสนอราคา',
        'Contoh proyek & permintaan penawaran',
        'Dự án tiêu biểu & yêu cầu báo giá', "Projectcases & offerteaanvraag"),
            "c5n": bt("카카오톡·전화", "KakaoTalk · Phone", "KakaoTalk・電話", "KakaoTalk·电话",
                      "KakaoTalk · Teléfono", "KakaoTalk · Téléphone", "KakaoTalk · फ़ोन",
        'KakaoTalk · Telefon',
        'KakaoTalk · هاتف',
        'KakaoTalk · Telefone',
        'KakaoTalk · Telefono',
        'KakaoTalk · โทรศัพท์',
        'KakaoTalk · Telepon',
        'KakaoTalk · Điện thoại', "KakaoTalk · Telefoon"),
            "c5s": bt("대표번호 연결", "Main line", "代表番号につながる", "直达代表电话",
                      "Línea principal", "Ligne principale", "मुख्य नंबर से जुड़ें",
        'Zentrale',
        'الاتصال بالرقم الرئيسي',
        'Linha principal',
        'Linea principale',
        'ต่อสายหลัก',
        'Nomor utama',
        'Kết nối số chính', "Hoofdlijn"),
        },
    },
    "d": {
        "slug": "lumiere-shop",
        "basics": {
            "mark": "L", "brandSub": "LUMIÈRE SHOP",
            "job": "BEAUTY · LIFESTYLE SELECT SHOP",
            "phone": "010-0000-0000", "email": "hello@lumiere-shop.example",
            "avatar": bt("루", "L", "ル", "露", "L", "L", "लु",
        'L',
        'ل',
        'L',
        'L',
        'ล',
        'L',
        'L', "L"),
            "docCard": bt(
                "체험용 데모 전자명함 — 최유나 대표 · 루미에르 샵",
                "Demo digital card — Yuna Choi · Lumière Shop",
                "体験用デモ名刺 — チェ・ユナ代表・ルミエールショップ",
                "体验用电子名片 — 崔宥娜代表 · LUMIÈRE SHOP",
                "Tarjeta digital de demostración — Yuna Choi · Lumière Shop",
                "Carte numérique de démonstration — Yuna Choi · Lumière Shop",
                "डेमो डिजिटल कार्ड — यूना चोई · लुमियेर शॉप",
        'Demo-Visitenkarte — Yuna Choi, Gründerin · Lumière Shop',
        'بطاقة عمل رقمية تجريبية — يونا تشوي، المؤسِّسة · لوميير شوب',
        'Cartão digital demo — Yuna Choi, Fundadora · Lumière Shop',
        'Biglietto digitale demo — Yuna Choi, Fondatrice · Lumière Shop',
        'นามบัตรดิจิทัลเดโม — ชเว ยู-นา ผู้ก่อตั้ง · ลูมิแยร์ ช็อป',
        'Kartu digital demo — Yuna Choi, Pendiri · Lumière Shop',
        'Danh thiếp số demo — Choi Yu-na, Nhà sáng lập · Lumière Shop', "Demo digitale kaart — Yuna Choi · Lumière-winkel"),
            "docHub": bt(
                "체험용 데모 링크허브 — 최유나 대표 · 루미에르 샵",
                "Demo link hub — Yuna Choi · Lumière Shop",
                "体験用デモリンクハブ — チェ・ユナ代表・ルミエールショップ",
                "体验用链接中心 — 崔宥娜代表 · LUMIÈRE SHOP",
                "Hub de enlaces de demostración — Yuna Choi · Lumière Shop",
                "Hub de liens de démonstration — Yuna Choi · Lumière Shop",
                "डेमो लिंक हब — यूना चोई · लुमियेर शॉप",
        'Demo-Link-Hub — Yuna Choi, Gründerin · Lumière Shop',
        'مركز روابط تجريبي — يونا تشوي، المؤسِّسة · لوميير شوب',
        'Hub de links demo — Yuna Choi, Fundadora · Lumière Shop',
        'Hub di link demo — Yuna Choi, Fondatrice · Lumière Shop',
        'ฮับลิงก์เดโม — ชเว ยู-นา ผู้ก่อตั้ง · ลูมิแยร์ ช็อป',
        'Hub tautan demo — Yuna Choi, Pendiri · Lumière Shop',
        'Hub liên kết demo — Choi Yu-na, Nhà sáng lập · Lumière Shop', "Demo linkhub — Yuna Choi · Lumière-winkel"),
        },
        "t": {
            "brand": bt("루미에르 샵", "Lumière Shop", "ルミエールショップ", "LUMIÈRE SHOP",
                        "Lumière Shop", "Lumière Shop", "Lumière Shop",
        'Lumière Shop',
        'لوميير شوب',
        'Lumière Shop',
        'Lumière Shop',
        'ลูมิแยร์ ช็อป',
        'Lumière Shop',
        'Lumière Shop', "Lumière-winkel"),
            "name": bt("최유나", "Yuna Choi", "チェ・ユナ", "崔宥娜",
                       "Yuna Choi", "Yuna Choi", "यूना चोई",
        'Yuna Choi',
        'يونا تشوي',
        'Yuna Choi',
        'Yuna Choi',
        'ชเว ยู-นา',
        'Yuna Choi',
        'Choi Yu-na', "Yuna Choi"),
            "role": bt("대표", "Founder", "代表", "主理人", "Fundadora", "Fondatrice", "संस्थापक",
        'Gründerin',
        'المؤسِّسة',
        'Fundadora',
        'Fondatrice',
        'ผู้ก่อตั้ง',
        'Pendiri',
        'Nhà sáng lập', "Oprichter"),
            "tagline": bt(
                "매일을 반짝이게 하는 글로벌 뷰티 셀렉트 숍",
                "A global beauty select shop that brightens every day",
                "毎日を輝かせるグローバルビューティーセレクトショップ",
                "让每一天闪闪发光的全球美妆买手店",
                "Una select shop global de belleza que ilumina cada día",
                "Un concept store beauté global qui illumine chaque jour",
                "हर दिन को चमकाने वाला ग्लोबल ब्यूटी सेलेक्ट शॉप",
        'Ein globaler Beauty-Select-Shop, der jeden Tag zum Strahlen bringt',
        'متجر عالمي منتقى للجمال يجعل كل يوم أكثر إشراقًا',
        'Uma select shop global de beleza que faz cada dia brilhar',
        'Una select shop globale di bellezza che illumina ogni giorno',
        'ร้านบิวตี้ซีเลกต์ระดับโลกที่ทำให้ทุกวันเปล่งประกาย',
        'Toko kecantikan select global yang membuat setiap hari bersinar',
        'Cửa hàng tuyển chọn làm đẹp toàn cầu giúp mỗi ngày thêm rạng rỡ', "Een wereldwijde beauty select-winkel die elke dag opfleurt"),
            "intro": bt(
                "신상 뷰티·라이프스타일 아이템을 큐레이션하는 온라인 셀렉트 숍입니다. 인스타그램 DM과 카카오톡으로 주문·제휴 문의를 받습니다.",
                "An online select shop curating new beauty and lifestyle items. Orders and partnership inquiries via Instagram DM and KakaoTalk.",
                "新作のビューティー・ライフスタイルアイテムをキュレーションするオンラインセレクトショップ。ご注文・提携のご相談はInstagram DMとKakaoTalkで受け付けています。",
                "精选新锐美妆与生活方式好物的线上买手店。订购与合作咨询通过 Instagram DM 和 KakaoTalk 受理。",
                "Una tienda selecta online que selecciona novedades de belleza y lifestyle. Pedidos y consultas de colaboración por Instagram DM y KakaoTalk.",
                "Une boutique en ligne qui sélectionne les nouveautés beauté et lifestyle. Commandes et partenariats par DM Instagram et KakaoTalk.",
                "नई ब्यूटी और लाइफ़स्टाइल चीज़ों को चुनकर पेश करने वाली ऑनलाइन सेलेक्ट शॉप। ऑर्डर और साझेदारी की बातचीत Instagram DM और KakaoTalk पर।",
        'Ein Online-Select-Shop mit kuratierten neuen Beauty- und Lifestyle-Artikeln. Bestellungen und Kooperationsanfragen per Instagram DM und KakaoTalk.',
        'متجر إلكتروني منتقى يختار أحدث منتجات الجمال وأسلوب الحياة. تُستقبل الطلبات واستفسارات الشراكة عبر رسائل Instagram وKakaoTalk.',
        'Uma select shop online que seleciona novidades de beleza e lifestyle. Pedidos e parcerias pelo DM do Instagram e KakaoTalk.',
        'Una select shop online che seleziona novità di bellezza e lifestyle. Ordini e partnership via DM Instagram e KakaoTalk.',
        'ร้านซีเลกต์ออนไลน์ที่คัดสรรสินค้าความงามและไลฟ์สไตล์มาใหม่ รับออเดอร์และสอบถามความร่วมมือทาง Instagram DM และ KakaoTalk',
        'Toko select online yang mengkurasi produk kecantikan dan gaya hidup terbaru. Pesanan dan kemitraan lewat DM Instagram dan KakaoTalk.',
        'Cửa hàng select online tuyển chọn sản phẩm làm đẹp và phong cách sống mới. Nhận đơn và đề xuất hợp tác qua Instagram DM và KakaoTalk.', "Een online selecte winkel met nieuwe beauty- en lifestyle-artikelen. Bestellingen en partnerschapsvragen via Instagram DM en KakaoTalk."),
            "link_portfolio": bt(
                "신상품 컬렉션 보기 →",
                "See the new collection →",
                "新作コレクションを見る →",
                "查看新品系列 →",
                "Ver la nueva colección →",
                "Voir la nouvelle collection →",
                "नया कलेक्शन देखें →",
        'Neue Kollektion ansehen →',
        'عرض تشكيلة المنتجات الجديدة →',
        'Ver a nova coleção →',
        'Vedi la nuova collezione →',
        'ดูคอลเลกชันสินค้าใหม่ →',
        'Lihat koleksi terbaru →',
        'Xem bộ sưu tập mới →', "Bekijk de nieuwe collectie →"),
            "q1": bt("신상품 문의", "New arrivals", "新作のお問い合わせ", "新品咨询",
                     "Novedades", "Nouveautés", "नए प्रोडक्ट",
        'Neuheiten',
        'أحدث المنتجات',
        'Novidades',
        'Novità',
        'สินค้าใหม่',
        'Produk baru',
        'Sản phẩm mới', "Nieuwkomers"),
            "q2": bt("인스타 DM", "Instagram DM", "Instagram DM", "Instagram 私信",
                     "DM de Instagram", "DM Instagram", "Instagram DM",
        'Instagram DM',
        'رسائل Instagram',
        'DM do Instagram',
        'DM Instagram',
        'Instagram DM',
        'DM Instagram',
        'Instagram DM', "Instagram-DM"),
            "q3": bt("오시는 길", "Visit us", "アクセス", "来访路线",
                     "Visítanos", "Nous rendre visite", "पहुँचने का रास्ता",
        'Besuch',
        'زيارة المتجر',
        'Visite-nos',
        'Vieni a trovarci',
        'เส้นทาง',
        'Kunjungi kami',
        'Đến cửa hàng', "Bezoek ons"),
            "c1n": bt("공식 홈페이지", "Official website", "公式サイト", "官方网站", "Web oficial", "Site officiel", "आधिकारिक वेबसाइट",
        'Offizielle Website',
        'الموقع الرسمي',
        'Site oficial',
        'Sito ufficiale',
        'เว็บไซต์ทางการ',
        'Situs resmi',
        'Trang chính thức', "Officiële website"),
            "c1s": bt("신상품 컬렉션", "New arrivals collection", "新作コレクション", "新品系列",
                      "Colección de novedades", "Collection nouveautés", "नए प्रोडक्ट का कलेक्शन",
        'Neue Kollektion',
        'تشكيلة المنتجات الجديدة',
        'Coleção de novidades',
        'Collezione novità',
        'คอลเลกชันสินค้าใหม่',
        'Koleksi terbaru',
        'Bộ sưu tập mới', "Nieuwkomerscollectie"),
            "c2n": bt("유튜브", "YouTube", "YouTube", "YouTube", "YouTube", "YouTube", "YouTube",
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube',
        'YouTube', "YouTube"),
            "c2s": bt("언박싱·리뷰 영상", "Unboxing & review videos", "開封・レビュー動画", "开箱与测评视频",
                      "Vídeos de unboxing y reseñas", "Vidéos unboxing et avis", "अनबॉक्सिंग और रिव्यू वीडियो",
        'Unboxing- & Review-Videos',
        'فيديوهات فتح العبوة والمراجعات',
        'Vídeos de unboxing e resenhas',
        'Video unboxing e recensioni',
        'วิดีโอแกะกล่องและรีวิว',
        'Video unboxing & ulasan',
        'Video đập hộp & đánh giá', "Video's uitpakken en beoordelen"),
            "c3n": bt("인스타그램", "Instagram", "Instagram", "Instagram", "Instagram", "Instagram", "Instagram",
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram',
        'Instagram', "Instagram"),
            "c3s": bt("신제품·이벤트", "New drops & events", "新商品・イベント", "新品与活动",
                      "Novedades y eventos", "Nouveautés et événements", "नए प्रोडक्ट और इवेंट",
        'Neuheiten & Events',
        'منتجات جديدة وفعاليات',
        'Novidades e eventos',
        'Nuovi arrivi ed eventi',
        'สินค้าใหม่และอีเวนต์',
        'Produk baru & acara',
        'Sản phẩm mới & sự kiện', "Nieuwe drops en evenementen"),
            "c4n": bt("제휴·입점 문의", "Brand partnership", "提携・入荷のご相談", "合作·入驻咨询",
                      "Colaboración de marcas", "Partenariat de marque", "ब्रांड साझेदारी",
        'Markenpartnerschaft',
        'تعاون وطلب إدراج',
        'Parceria de marcas',
        'Partnership di marca',
        'ร่วมมือและนำสินค้ามาขาย',
        'Kemitraan merek',
        'Hợp tác thương hiệu', "Merkpartnerschap"),
            "c4s": bt("브랜드 제휴 문의", "Brand partnership inquiries", "ブランド提携のご相談", "品牌合作咨询",
                      "Consultas de colaboración entre marcas", "Demandes de partenariat de marque", "ब्रांड साझेदारी से जुड़ी बातचीत",
        'Anfragen zur Markenpartnerschaft',
        'استفسارات الشراكة مع العلامات',
        'Contato para parceria de marcas',
        'Richieste di partnership di marca',
        'สอบถามความร่วมมือด้านแบรนด์',
        'Pertanyaan kemitraan merek',
        'Liên hệ hợp tác thương hiệu', "Vragen over merkpartnerschappen"),
            "c5n": bt("카카오톡·전화", "KakaoTalk · Phone", "KakaoTalk・電話", "KakaoTalk·电话",
                      "KakaoTalk · Teléfono", "KakaoTalk · Téléphone", "KakaoTalk · फ़ोन",
        'KakaoTalk · Telefon',
        'KakaoTalk · هاتف',
        'KakaoTalk · Telefone',
        'KakaoTalk · Telefono',
        'KakaoTalk · โทรศัพท์',
        'KakaoTalk · Telepon',
        'KakaoTalk · Điện thoại', "KakaoTalk · Telefoon"),
            "c5s": bt("주문 상담 연결", "Order inquiries", "ご注文のご相談", "订购咨询",
                      "Consultas de pedidos", "Questions sur les commandes", "ऑर्डर संबंधी सलाह",
        'Bestellberatung',
        'الاتصال لاستشارة الطلب',
        'Atendimento de pedidos',
        'Assistenza ordini',
        'ติดต่อสอบถามการสั่งซื้อ',
        'Konsultasi pesanan',
        'Liên hệ tư vấn đặt hàng', "Bestel vragen"),
        },
    },
}

PRESET_ORDER = ["a", "b", "c", "d"]
CHANNEL_ICONS = ["IG", "YT", "TK", "KK", "BL"]  # a: IG·YT·TK·KK·BL / b: IG·BL·ST·MP·YT / c: WB·PF·YT·BL·IG (아래에서 프리셋별로 지정)
CHANNEL_ICON_MAP = {
    "a": ["WB", "YT", "IG", "BK", "KK"],
    "b": ["WB", "YT", "IG", "ST", "KK"],
    "c": ["WB", "YT", "IG", "PF", "KK"],
    "d": ["WB", "IG", "YT", "BK", "KK"],
}
QUICK_ICON_MAP = {
    "a": ["◷", "✉", "⌖"],
    "b": ["⌖", "◷", "▣"],
    "c": ["✉", "▤", "◍"],
    "d": ["♡", "✉", "↗"],
}


def _qr_svg(url):
    if segno is None:
        return ""
    svg = segno.make(url, error="m").svg_inline(scale=3, border=2)
    if "viewBox=" not in svg:
        wpos = svg.find('width="')
        hpos = svg.find('height="')
        if wpos > 0 and hpos > 0:
            w = svg[wpos + 7:svg.find('"', wpos + 7)]
            h = svg[hpos + 8:svg.find('"', hpos + 8)]
            svg = svg.replace("<svg ", f'<svg viewBox="0 0 {w} {h}" ', 1)
    return svg


def _build_payload():
    payload = {"ui": UI, "order": PRESET_ORDER, "presets": {}}
    for p in PRESET_ORDER:
        pr = PRESETS[p]
        t = pr["t"]
        basics = dict(pr["basics"])
        basics["phone"] = pr["basics"]["phone"]
        basics["email"] = pr["basics"]["email"]
        basics["cardUrl"] = "https://shortsevolve.com/deals/sample-card/?preset=" + p
        basics["hubUrl"] = "https://shortsevolve.com/deals/sample-hub/?preset=" + p
        basics["cardQr"] = _qr_svg(basics["cardUrl"])
        basics["hubQr"] = _qr_svg(basics["hubUrl"])
        t_lang = {lang: {k: t[k][lang] for k in t} for lang in LANGS7}
        for lang in LANGS7:
            t_lang[lang]["avatar"] = basics["avatar"][lang]
            t_lang[lang]["mark"] = basics["mark"]
            t_lang[lang]["brandSub"] = basics["brandSub"]
            t_lang[lang]["job"] = basics["job"]
        payload["presets"][p] = {
            "slug": pr["slug"],
            "basics": basics,
            "t": t_lang,
            "icons": CHANNEL_ICON_MAP[p],
            "quickIcons": QUICK_ICON_MAP[p],
        }
    return payload


# ── 공통 CSS (샘플 체험 페이지 전용 · 모바일 390 우선 · 가로 넘침 0) ─────────
SAMPLE_CSS = r"""
:root, html[data-theme="light"]{
  color-scheme:light;
  --bg:#F4ECE0; --paper:#FFFFFF; --ink:#172A24; --ink2:#2E423A; --muted:#5C5F50;
  --gold:#0A6F45; --goldsoft:rgba(10,111,69,.10); --goldline:rgba(171,134,72,.44);
  --line:rgba(110,88,54,.22); --accent:#0A6F45; --accentsoft:rgba(10,111,69,.10); --accentline:rgba(10,111,69,.34);
  --accentcontrast:#fff; --ctabg:#172A24; --ctafg:#F8EEDB;
  --shadow:0 16px 40px rgba(80,58,28,.10);
}
/* ── 샘플 A·B·C·D 업종별 3색 팔레트 (라이트 테마) ── */
html[data-theme="light"] body[data-preset="a"]{--bg:#FBF6F3; --paper:#FFFFFF; --ink:#3A3236; --ink2:#5C4F55; --muted:#8B7A80; --gold:#B76E79; --goldsoft:#F9EBEC; --goldline:rgba(183,110,121,.30); --line:#F1E0DF; --accent:#B76E79; --accentsoft:#FBEDEE; --accentline:rgba(183,110,121,.32); --accentcontrast:#fff; --ctabg:linear-gradient(180deg,#CE8B95,#B76E79); --ctafg:#fff;}
html[data-theme="light"] body[data-preset="b"]{--bg:#F3ECDF; --paper:#FFF9EF; --ink:#241A10; --ink2:#4B3928; --muted:#7C6650; --gold:#B45309; --goldsoft:#F8E6D0; --goldline:rgba(180,83,9,.28); --line:#EBD9BF; --accent:#B45309; --accentsoft:#F6E3CC; --accentline:rgba(180,83,9,.34); --accentcontrast:#fff; --ctabg:#0C3B2E; --ctafg:#FBF3E4;}
html[data-theme="light"] body[data-preset="c"]{--bg:#F2F5F9; --paper:#FFFFFF; --ink:#0F2544; --ink2:#33465F; --muted:#6B7A8F; --gold:#C9A24D; --goldsoft:#F8F0DD; --goldline:rgba(201,162,77,.50); --line:#DCE3EC; --accent:#0F2544; --accentsoft:#EEF2F8; --accentline:rgba(15,37,68,.26); --accentcontrast:#fff; --ctabg:#0F2544; --ctafg:#F3E4BF;}
html[data-theme="light"] body[data-preset="d"]{--bg:#FFF8F3; --paper:#FFFFFF; --ink:#2C1F2B; --ink2:#5A4553; --muted:#8B7683; --gold:#FB7185; --goldsoft:#FFEFF1; --goldline:rgba(251,113,133,.34); --line:#FFE2D9; --accent:#F97316; --accentsoft:#FFF1E6; --accentline:rgba(249,115,22,.30); --accentcontrast:#fff; --ctabg:linear-gradient(135deg,#FB7185,#F97316 58%,#10B981 130%); --ctafg:#fff;}
html[data-theme="green"]{
  color-scheme:light;
  --bg:#E8F5EE; --paper:#FFFFFF; --ink:#0E2E24; --ink2:#1F4838; --muted:#3E6557;
  --gold:#087A48; --goldsoft:rgba(10,135,80,.12); --goldline:rgba(10,135,80,.34);
  --line:rgba(14,46,36,.14); --accent:#087A48; --accentsoft:rgba(10,135,80,.12); --accentline:rgba(10,135,80,.34);
  --accentcontrast:#FFFFFF; --ctabg:linear-gradient(180deg,#0A8750,#087A48); --ctafg:#FFFFFF;
  --shadow:0 24px 60px rgba(10,45,33,.14);
}
html[data-theme="green"] body[data-preset="a"]{--bg:#FBF6F3; --paper:#FFFFFF; --ink:#3A3236; --ink2:#5C4F55; --muted:#8B7A80; --gold:#B76E79; --goldsoft:#F9EBEC; --goldline:rgba(183,110,121,.30); --line:#F1E0DF; --accent:#B76E79; --accentsoft:#FBEDEE; --accentline:rgba(183,110,121,.32); --accentcontrast:#fff; --ctabg:linear-gradient(180deg,#CE8B95,#B76E79); --ctafg:#fff;}
html[data-theme="green"] body[data-preset="b"]{--bg:#F3ECDF; --paper:#FFF9EF; --ink:#241A10; --ink2:#4B3928; --muted:#7C6650; --gold:#B45309; --goldsoft:#F8E6D0; --goldline:rgba(180,83,9,.28); --line:#EBD9BF; --accent:#B45309; --accentsoft:#F6E3CC; --accentline:rgba(180,83,9,.34); --accentcontrast:#fff; --ctabg:#0C3B2E; --ctafg:#FBF3E4;}
html[data-theme="green"] body[data-preset="c"]{--bg:#F2F5F9; --paper:#FFFFFF; --ink:#0F2544; --ink2:#33465F; --muted:#6B7A8F; --gold:#C9A24D; --goldsoft:#F8F0DD; --goldline:rgba(201,162,77,.50); --line:#DCE3EC; --accent:#0F2544; --accentsoft:#EEF2F8; --accentline:rgba(15,37,68,.26); --accentcontrast:#fff; --ctabg:#0F2544; --ctafg:#F3E4BF;}
html[data-theme="green"] body[data-preset="d"]{--bg:#FFF8F3; --paper:#FFFFFF; --ink:#2C1F2B; --ink2:#5A4553; --muted:#8B7683; --gold:#FB7185; --goldsoft:#FFEFF1; --goldline:rgba(251,113,133,.34); --line:#FFE2D9; --accent:#F97316; --accentsoft:#FFF1E6; --accentline:rgba(249,115,22,.30); --accentcontrast:#fff; --ctabg:linear-gradient(135deg,#FB7185,#F97316 58%,#10B981 130%); --ctafg:#fff;}
html[data-theme="dark"]{
  color-scheme:dark;
  --bg:#0A192F; --paper:#132B4F; --ink:#F4F7FB; --ink2:#C8D8EC; --muted:#9FB4D0;
  --gold:#D6B46C; --goldsoft:rgba(214,180,108,.12); --goldline:rgba(214,180,108,.34);
  --line:rgba(244,247,251,.14); --accent:#D6B46C; --accentsoft:rgba(214,180,108,.12); --accentline:rgba(214,180,108,.42);
  --accentcontrast:#0B1E39; --ctabg:linear-gradient(180deg,#E6C98A,#D6B46C); --ctafg:#0B1E39;
  --shadow:0 24px 60px rgba(0,0,0,.5);
}
html[data-theme="dark"] body[data-preset="a"]{--accent:#F0B7C0; --accentsoft:rgba(240,183,192,.12); --accentline:rgba(240,183,192,.42); --accentcontrast:#3A1E24; --gold:#F3C7CE; --goldsoft:rgba(240,183,192,.10); --goldline:rgba(240,183,192,.32);}
html[data-theme="dark"] body[data-preset="b"]{--accent:#F2B27A; --accentsoft:rgba(242,178,122,.12); --accentline:rgba(242,178,122,.42); --accentcontrast:#2A1808; --gold:#F2B27A; --goldsoft:rgba(242,178,122,.10); --goldline:rgba(242,178,122,.32);}
html[data-theme="dark"] body[data-preset="c"]{--accent:#D8C08A; --accentsoft:rgba(216,192,138,.12); --accentline:rgba(216,192,138,.42); --accentcontrast:#0F2544; --gold:#D8C08A; --goldsoft:rgba(216,192,138,.10); --goldline:rgba(216,192,138,.34);}
html[data-theme="dark"] body[data-preset="d"]{--accent:#FDBA74; --accentsoft:rgba(253,186,116,.12); --accentline:rgba(253,186,116,.42); --accentcontrast:#2B1E2A; --gold:#6EE7B7; --goldsoft:rgba(110,231,183,.10); --goldline:rgba(110,231,183,.34);}
body, .card, .hub, .act, .save, .chan, .langbtn, .themebtn, .solid-btn, .modal-panel{transition:background-color .25s ease,color .25s ease,border-color .25s ease}
*{box-sizing:border-box}
[hidden]{display:none!important}
html{-webkit-text-size-adjust:100%}
body{margin:0; background:var(--bg); color:var(--ink);
  font-family:Pretendard,"Noto Sans KR","Apple SD Gothic Neo","Noto Sans",system-ui,-apple-system,"Segoe UI",sans-serif;
  font-size:15px; line-height:1.65; -webkit-font-smoothing:antialiased; word-break:keep-all; overflow-wrap:break-word;}
a{color:inherit; text-decoration:none}
button{font-family:inherit}
img,svg{max-width:100%}
:focus-visible{outline:2px solid var(--accent); outline-offset:2px}
.demo-bar{position:sticky; top:0; z-index:70; display:flex; align-items:center; justify-content:center; gap:8px;
  padding:9px 14px; background:#1D1A16; color:#F8EEDB; font-size:11.5px; font-weight:700; line-height:1.45; text-align:center}
.demo-dot{flex:0 0 auto; display:inline-flex; align-items:center; padding:2px 7px; border-radius:999px; background:#C4452C; color:#fff; font-size:10.5px; font-weight:900; letter-spacing:.08em}
.wrap{width:min(480px,100% - 28px); margin:0 auto; padding:14px 0 34px}
.topline{display:flex; align-items:center; justify-content:space-between; gap:10px; margin:0 2px 12px}
.back{display:inline-flex; align-items:center; min-height:44px; padding:0 11px; border:1px solid var(--line); border-radius:999px; background:var(--paper); font-size:11.5px; font-weight:800; color:var(--ink2)}
.back:hover{border-color:var(--accentline); color:var(--accent)}
.topline-title{font-size:10.5px; font-weight:800; letter-spacing:.16em; color:var(--muted)}
.card, .hub{background:var(--paper); border:1px solid var(--goldline); border-radius:24px; box-shadow:var(--shadow); padding:20px 18px 20px; min-width:0}
.card-head, .hub-head{display:flex; align-items:center; gap:10px; min-width:0}
.mark{flex:0 0 auto; display:inline-grid; place-items:center; width:44px; height:44px; border-radius:14px; background:var(--accent); color:var(--accentcontrast); font-size:17px; font-weight:900; letter-spacing:-.02em}
.brandtxt{display:flex; flex-direction:column; min-width:0}
.brandtxt strong{font-size:15px; font-weight:900; letter-spacing:-.02em; line-height:1.3}
.brandtxt span{font-size:9.5px; font-weight:800; letter-spacing:.14em; color:var(--muted)}
.chip{flex:0 0 auto; margin-inline-start:auto; display:inline-flex; align-items:center; min-height:22px; padding:0 8px; border-radius:999px; background:var(--accentsoft); border:1px solid var(--accentline); color:var(--accent); font-size:10.5px; font-weight:900; letter-spacing:.08em}
.langbar{display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); gap:3px; margin:14px 0 0}
.langbtn{min-height:44px; padding:0 2px; border:1px solid transparent; border-radius:10px; background:transparent; color:var(--ink2); font:inherit; font-size:11.5px; font-weight:800; cursor:pointer; line-height:1}
.langbtn:hover{background:var(--accentsoft); color:var(--accent)}
.langbtn.is-on{background:var(--accent); border-color:var(--accent); color:var(--accentcontrast)}
.theme-row{display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:3px; margin:0}
.themebtn{display:inline-flex; align-items:center; justify-content:center; gap:5px; min-height:44px; padding:0 8px; border:1px solid transparent; border-radius:10px; background:transparent; color:var(--ink2); font:inherit; font-size:11.5px; font-weight:800; cursor:pointer; line-height:1}
.themebtn:hover{background:var(--accentsoft)}
.themebtn.is-on{background:var(--accentsoft); border-color:var(--accentline); color:var(--accent)}
.tdot{display:inline-block; width:10px; height:10px; border-radius:50%; flex:0 0 auto}
.tdot-g{background:linear-gradient(135deg,#BFE6D3 0 50%,#FFFFFF 50% 100%); box-shadow:inset 0 0 0 1px rgba(8,30,24,.14)}
.tdot-l{background:linear-gradient(135deg,#EFE5D5 0 50%,#C9A24D 50% 100%); box-shadow:inset 0 0 0 1px rgba(8,30,24,.14)}
.tdot-d{background:linear-gradient(135deg,#0E2240 0 50%,#D6B46C 50% 100%); box-shadow:inset 0 0 0 1px rgba(8,30,24,.14)}
.kicker{margin:16px 0 0; font-size:10.5px; font-weight:800; letter-spacing:.16em; color:var(--gold)}
.person{display:flex; align-items:center; gap:12px; margin-top:8px; min-width:0}
.avatar{flex:0 0 auto; display:inline-grid; place-items:center; width:58px; height:58px; border-radius:50%; background:var(--accentsoft); border:1px solid var(--accentline); color:var(--accent); font-size:21px; font-weight:900}
.who{display:flex; flex-direction:column; min-width:0}
.role{font-size:11px; font-weight:800; color:var(--accent)}
h1{margin:0; font-size:clamp(24px,7vw,30px); line-height:1.2; letter-spacing:-.03em; font-weight:900}
.job{font-size:10.5px; font-weight:800; letter-spacing:.12em; color:var(--muted)}
.tagline{margin:12px 0 0; font-size:16.5px; font-weight:800; line-height:1.45; letter-spacing:-.02em; color:var(--ink)}
.intro{margin:6px 0 0; font-size:12.5px; line-height:1.7; color:var(--muted)}
.actions{display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin-top:16px}
.act{display:flex; align-items:center; justify-content:center; gap:6px; min-height:46px; padding:8px 10px; border:1px solid var(--line); border-radius:13px; background:var(--paper); color:var(--ink); font:inherit; font-size:12px; font-weight:800; cursor:pointer; text-align:center; line-height:1.3}
.act:hover{border-color:var(--accentline); background:var(--accentsoft)}
.save-row{display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin-top:8px}
.save{display:flex; align-items:center; justify-content:center; gap:6px; min-height:46px; padding:8px 10px; border:1px dashed var(--goldline); border-radius:13px; background:var(--goldsoft); color:var(--ink); font:inherit; font-size:11.5px; font-weight:800; cursor:pointer; text-align:center; line-height:1.3}
.save:hover{border-style:solid; border-color:var(--gold)}
.solid-btn{display:flex; align-items:center; justify-content:center; min-height:50px; margin-top:12px; padding:10px 14px; border-radius:15px; background:var(--ctabg); color:var(--ctafg); font-size:13.5px; font-weight:800; text-align:center; transition:background-color .16s ease}
.solid-btn:hover{opacity:.92}
.text-link{display:flex; align-items:center; justify-content:center; min-height:44px; margin-top:4px; font-size:12px; font-weight:800; color:var(--accent); text-align:center}
.text-link:hover{text-decoration:underline}
.foot{margin:14px 4px 0; font-size:11.5px; line-height:1.6; color:var(--muted); text-align:center}
.sec-h{margin:20px 0 8px; font-size:12px; font-weight:900; letter-spacing:-.01em; color:var(--ink)}
.quick{display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:7px}
.quick button{display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; min-height:66px; padding:7px 4px; border:1px solid var(--accentline); border-radius:14px; background:var(--accentsoft); color:var(--ink); font:inherit; font-size:11px; font-weight:800; text-align:center; cursor:pointer; line-height:1.3}
.quick button:hover{background:var(--paper)}
.quick .qi{font-size:16px; line-height:1}
.channels{display:flex; flex-direction:column; gap:7px}
.chan{display:flex; align-items:center; gap:10px; width:100%; min-height:58px; padding:8px 12px 8px 9px; border:1px solid var(--line); border-radius:14px; background:var(--paper); color:var(--ink); font:inherit; text-align:left; cursor:pointer}
.chan:hover{border-color:var(--accentline); background:var(--accentsoft)}
.chan-ic{flex:0 0 auto; display:inline-grid; place-items:center; width:36px; height:36px; border-radius:11px; background:var(--accentsoft); border:1px solid var(--accentline); color:var(--accent); font-size:11px; font-weight:900; letter-spacing:.02em}
.chan-txt{display:flex; flex-direction:column; min-width:0; flex:1 1 auto}
.chan-txt b{font-size:13px; font-weight:800; line-height:1.35}
.chan-txt span{font-size:11.5px; color:var(--muted); line-height:1.4}
.chan-arrow{flex:0 0 auto; font-size:13px; font-weight:900; color:var(--accent)}
.video-btn{display:flex; align-items:center; justify-content:center; gap:7px; width:100%; min-height:50px; margin-top:14px; padding:10px 14px; border:1px solid var(--accentline); border-radius:15px; background:var(--accentsoft); color:var(--accent); font:inherit; font-size:13px; font-weight:900; cursor:pointer}
.video-btn:hover{background:var(--paper)}
/* toast */
.toast{position:fixed; left:50%; bottom:20px; z-index:200; transform:translate(-50%,14px); max-width:min(390px,calc(100% - 28px)); padding:11px 15px; border-radius:14px; background:#1D1A16; color:#F8EEDB; font-size:12px; font-weight:700; line-height:1.5; text-align:center; box-shadow:0 18px 40px rgba(0,0,0,.3); opacity:0; pointer-events:none; transition:opacity .2s ease, transform .2s ease}
.toast.is-on{opacity:1; transform:translate(-50%,0)}
/* modal */
.modal{position:fixed; inset:0; z-index:220; display:none; place-items:center; padding:16px}
.modal.open{display:grid}
.modal::before{content:""; position:absolute; inset:0; background:rgba(20,16,10,.6); -webkit-backdrop-filter:blur(5px); backdrop-filter:blur(5px)}
.modal-panel{position:relative; width:min(360px,100%); max-height:90vh; overflow:auto; background:var(--paper); border:1px solid var(--goldline); border-radius:22px; padding:24px 20px 20px; box-shadow:0 40px 100px rgba(20,15,8,.35); text-align:center}.modal-panel h2{margin:0; padding:0 34px; font-size:18px; font-weight:900; letter-spacing:-.02em; line-height:1.35}
.modal-x{position:absolute; top:10px; inset-inline-end:10px; width:44px; height:44px; border-radius:50%; border:1px solid var(--line); background:var(--paper); color:var(--muted); font-size:14px; line-height:1; cursor:pointer; display:grid; place-items:center}
.modal-x:hover{color:var(--ink); border-color:var(--accentline)}
.qr-box{display:grid; place-items:center; width:210px; max-width:100%; aspect-ratio:1/1; margin:14px auto 0; padding:10px; background:#fff; border:1px solid var(--line); border-radius:16px; box-sizing:border-box}
.qr-box svg{display:block; width:100%; height:100%; max-width:100%}
.modal-desc{margin:10px 0 0; font-size:12px; line-height:1.65; color:var(--muted)}
.modal-panel video{display:block; width:min(250px,100%); max-height:56vh; margin:14px auto 0; border-radius:16px; background:#071F19; object-fit:contain}
.modal-panel .panel-kicker{margin:0 0 4px; font-size:9.5px; font-weight:800; letter-spacing:.16em; color:var(--gold)}
@keyframes pop{from{opacity:0; transform:scale(.96)} to{opacity:1; transform:scale(1)}}
.modal.open .modal-panel{animation:pop .18s ease}

/* ══════════════════════════════════════════════════════════════════════
   업종별 레이아웃 4종 — 색만 다른 변형이 아니라 카드 구조 자체가 다르게 보이도록
   A 라운드·중앙 프로필 미니멀 / B 상단 컬러 배너·볼드·칩 / C 각진 직선·2열 스펙 그리드·골드 라인 / D 화사 그라데이션·필
   ══════════════════════════════════════════════════════════════════════ */

/* ── 샘플 A · 스튜디오 숨 — 둥글고 부드러운 라운드 카드 · 중앙 원형 프로필 · 여백 중심 미니멀 ── */
body[data-preset="a"] .card, body[data-preset="a"] .hub{border-radius:34px; padding:26px 20px 24px;}
body[data-preset="a"] .card-head, body[data-preset="a"] .hub-head{flex-direction:column; align-items:center; text-align:center; gap:10px;}
body[data-preset="a"] .card-head .brandtxt, body[data-preset="a"] .hub-head .brandtxt{align-items:center; text-align:center;}
body[data-preset="a"] .mark{width:54px; height:54px; border-radius:50%; font-size:20px;}
body[data-preset="a"] .kicker, body[data-preset="a"] .tagline, body[data-preset="a"] .intro{text-align:center;}
body[data-preset="a"] .person{flex-direction:column; align-items:center; text-align:center; gap:10px; margin-top:16px;}
body[data-preset="a"] .who{align-items:center; text-align:center;}
body[data-preset="a"] .avatar{width:88px; height:88px; font-size:32px; box-shadow:0 12px 26px rgba(183,110,121,.24);}
body[data-preset="a"] .actions{gap:8px;}
body[data-preset="a"] .act, body[data-preset="a"] .save{border-radius:999px;}
body[data-preset="a"] .solid-btn{border-radius:999px;}
body[data-preset="a"] .chan{border-radius:999px; padding-left:12px;}
body[data-preset="a"] .chan-ic{border-radius:50%;}
body[data-preset="a"] .quick button{border-radius:22px;}
body[data-preset="a"] .langbar .langbtn{border-radius:999px;}

/* ── 샘플 B · 모먼트 로스터리 — 상단 묵직한 컬러 배너 헤더 · 볼드 타이포 · 가로 칩 태그형 ── */
body[data-preset="b"] .card, body[data-preset="b"] .hub{border-radius:14px; padding:0 18px 20px; overflow:hidden;}
body[data-preset="b"] .card-head, body[data-preset="b"] .hub-head{margin:0 -18px; padding:24px 18px 20px; background:linear-gradient(135deg,#0C3B2E 0%,#155745 58%,#B45309 135%); color:#FBF3E4;}
body[data-preset="b"] .card-head .brandtxt strong, body[data-preset="b"] .hub-head .brandtxt strong{color:#FBF3E4; font-size:19px; font-weight:900;}
body[data-preset="b"] .card-head .brandtxt span, body[data-preset="b"] .hub-head .brandtxt span{color:#F1C98F;}
body[data-preset="b"] .mark{background:#F5EBDC; color:#0C3B2E; border-radius:12px;}
body[data-preset="b"] h1{font-size:clamp(27px,7.8vw,34px); font-weight:900; letter-spacing:-.04em;}
body[data-preset="b"] .tagline{font-size:18px; font-weight:900;}
body[data-preset="b"] .kicker{color:#B45309; letter-spacing:.2em;}
body[data-preset="b"] .langbar{margin-top:14px;}
body[data-preset="b"] .act, body[data-preset="b"] .save, body[data-preset="b"] .solid-btn, body[data-preset="b"] .chan{border-radius:8px;}
body[data-preset="b"] .quick button{border-radius:8px; background:var(--paper); border:1px solid var(--accentline);}
body[data-preset="b"] .save{border-style:solid;}
body[data-preset="b"] .sec-h{border-left:4px solid #B45309; padding-left:8px;}

/* ── 샘플 C · 도현 파트너스 — 절제된 직선 · 각진 모서리 · 2열 스펙 그리드 · 샴페인 골드 라인 ── */
body[data-preset="c"] .card, body[data-preset="c"] .hub{border-radius:3px; border-color:rgba(201,162,77,.62); position:relative; overflow:hidden; padding-top:26px;}
body[data-preset="c"] .card::before, body[data-preset="c"] .hub::before{content:""; position:absolute; top:0; left:0; right:0; height:4px; background:linear-gradient(90deg,#0F2544 0 30%,#C9A24D 30% 70%,#0F2544 70% 100%);}
body[data-preset="c"] .mark{width:46px; height:46px; border-radius:2px; background:#0F2544; color:#E7CD8C; border:1px solid #C9A24D;}
body[data-preset="c"] .brandtxt strong{letter-spacing:.08em; text-transform:uppercase;}
body[data-preset="c"] h1{letter-spacing:-.005em; font-weight:800;}
body[data-preset="c"] .kicker{letter-spacing:.24em;}
body[data-preset="c"] .avatar{border-radius:2px; width:62px; height:62px; background:#0F2544; color:#E7CD8C; border:1px solid #C9A24D;}
body[data-preset="c"] .actions{grid-template-columns:repeat(2,minmax(0,1fr)); gap:0; border:1px solid rgba(201,162,77,.60); border-radius:3px; overflow:hidden; background:#fff;}
body[data-preset="c"] .actions .act{border:0; border-inline-end:1px solid rgba(201,162,77,.40); border-bottom:1px solid rgba(201,162,77,.40); border-radius:0; background:transparent; min-height:54px;}
body[data-preset="c"] .actions .act:nth-child(2n){border-inline-end:0;}
body[data-preset="c"] .actions .act:nth-last-child(-n+2){border-bottom:0;}
body[data-preset="c"] .actions .act:hover{background:#F8F0DD;}
body[data-preset="c"] .save{border-radius:3px;}
body[data-preset="c"] .solid-btn{border-radius:3px; letter-spacing:.03em;}
body[data-preset="c"] .chan{border-radius:3px;}
body[data-preset="c"] .quick button{border-radius:3px; background:#fff;}
body[data-preset="c"] .langbtn{border-radius:3px;}

/* ── 샘플 D · 루미에르 샵 — 화사한 코랄피치·프레시 민트 그라데이션 · 필 칩 · 트렌디 ── */
body[data-preset="d"] .card, body[data-preset="d"] .hub{border-radius:30px; background:linear-gradient(180deg,#FFFFFF 0%,#FFF6F1 52%,#F0FDF7 100%); border-color:rgba(251,113,133,.38);}
body[data-preset="d"] .mark{border-radius:16px; background:linear-gradient(135deg,#FB7185,#F97316); color:#fff;}
body[data-preset="d"] .kicker{color:#F97316;}
body[data-preset="d"] .avatar{background:linear-gradient(135deg,#FFE4E6,#D1FAE5); border-color:rgba(16,185,129,.45); color:#C2410C;}
body[data-preset="d"] .act{border-radius:999px; background:#FFF7F2;}
body[data-preset="d"] .save{border-radius:999px; border-style:solid; background:#ECFDF5; border-color:rgba(16,185,129,.42);}
body[data-preset="d"] .solid-btn{border-radius:999px; box-shadow:0 12px 26px rgba(251,113,133,.30);}
body[data-preset="d"] .quick button{border-radius:20px; background:linear-gradient(135deg,#FFF1F2,#ECFDF5);}
body[data-preset="d"] .chan{border-radius:999px; padding-left:14px;}
body[data-preset="d"] .chan-ic{border-radius:50%;}
body[data-preset="d"] .langbtn{border-radius:999px;}
body[data-preset="d"] .langbtn.is-on{border-radius:999px;}

@media (max-width:360px){
  .langbtn{font-size:11px; min-height:44px}
  .quick button{font-size:10px}
  .act{font-size:11px}
  .save{font-size:10.5px}
}
"""


CARD_JS = r"""
<script>
(function () {
  'use strict';
  var PAYLOAD = window.__SAMPLE_DATA__;
  var UI = PAYLOAD.ui, P = PAYLOAD.presets;
  var qs = new URLSearchParams(location.search);
  var preset = String(qs.get('preset') || 'a').toLowerCase();
  if (!P[preset]) preset = 'a';
  var lang = String(qs.get('lang') || 'ko').toLowerCase();
  if (!UI.toast_act[lang]) lang = 'ko';
  var cur = P[preset];
  document.body.setAttribute('data-preset', preset);
  var topTitle = document.querySelector('.topline-title');
  if (topTitle) topTitle.textContent = 'EVOLVE GATE · SAMPLE ' + preset.toUpperCase();

  function txt(sel, v) { var el = document.querySelector(sel); if (el) el.textContent = v; }

  function setLang(l) {
    lang = UI.toast_act[l] ? l : 'ko';
    document.documentElement.lang = lang;
    var i, list;
    list = document.querySelectorAll('[data-i18n]');
    for (i = 0; i < list.length; i++) {
      var k = list[i].getAttribute('data-i18n');
      if (UI[k] && UI[k][lang]) list[i].textContent = UI[k][lang];
    }
    list = document.querySelectorAll('[data-p]');
    for (i = 0; i < list.length; i++) {
      var pk = list[i].getAttribute('data-p');
      if (cur.t[lang][pk] != null) list[i].textContent = cur.t[lang][pk];
    }
    var lb = document.querySelectorAll('[data-lang]');
    for (i = 0; i < lb.length; i++) {
      var on = lb[i].getAttribute('data-lang') === lang;
      lb[i].classList.toggle('is-on', on);
      lb[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    document.title = (cur.basics.docCard[lang] || '') + ' | EVOLVE GATE';
    txt('#qrTitle', UI.qr_title[lang]);
    txt('#qrDesc', UI.qr_desc[lang]);
  }

  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2800);
  }

  /* 15개국어 전환 */
  var langButtons = document.querySelectorAll('[data-lang]');
  Array.prototype.forEach.call(langButtons, function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
  });

  /* 연락 버튼 — 데모 토스트 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-act]'), function (b) {
    b.addEventListener('click', function () { toast(UI.toast_act[lang]); });
  });

  /* 연락처 저장 (.vcf) — 실제 파일 생성 */
  var vcfBtn = document.getElementById('vcfBtn');
  if (vcfBtn) vcfBtn.addEventListener('click', function () {
    var t = cur.t[lang], b = cur.basics;
    var esc = function (s) { return String(s || '').replace(/[\r\n]+/g, ' ').replace(/([,;\\])/g, '\\$1'); };
    var lines = [
      'BEGIN:VCARD', 'VERSION:3.0',
      'N:' + esc(t.name) + ';;;;', 'FN:' + esc(t.name),
      'ORG:' + esc(t.brand), 'TITLE:' + esc(t.role),
      'TEL;TYPE=CELL:' + esc(b.phone), 'EM' + 'A' + 'IL:' + esc(b.email),
      'URL:' + esc(b.cardUrl), 'NOTE:' + esc(UI.vcf_note[lang]),
      'END:VCARD'
    ];
    var blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/vcard;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = cur.slug + '_demo.vcf';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    toast(UI.toast_vcf[lang]);
  });

  /* QR 모달 */
  var qrModal = document.getElementById('qrModal');
  var qrBox = document.getElementById('qrBox');
  var lastFocus = null;
  function openQr() {
    lastFocus = document.activeElement;
    qrBox.innerHTML = cur.basics.cardQr;
    qrModal.classList.add('open');
    qrModal.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
  }
  function closeQr() {
    qrModal.classList.remove('open');
    qrModal.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }
  var qrBtn = document.getElementById('qrBtn');
  if (qrBtn) qrBtn.addEventListener('click', openQr);
  Array.prototype.forEach.call(document.querySelectorAll('[data-qr-close]'), function (b) { b.addEventListener('click', closeQr); });
  qrModal.addEventListener('click', function (e) { if (e.target === qrModal) closeQr(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && qrModal.classList.contains('open')) closeQr();
  });

  /* 다른 샘플 페이지로 프리셋 유지 이동 */
  var hubLink = document.getElementById('hubLink');
  if (hubLink) hubLink.setAttribute('href', '/deals/sample-hub/?preset=' + preset);

  /* 3단계 테마 (그린·라이트·다크) */
  var themebtns = document.querySelectorAll('[data-set-theme]');
  function setTheme(t) {
    if (t !== 'green' && t !== 'light' && t !== 'dark') t = 'light';
    document.documentElement.setAttribute('data-theme', t);
    Array.prototype.forEach.call(themebtns, function (b) {
      var on = b.getAttribute('data-set-theme') === t;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    try { localStorage.setItem('se-sample-theme', t); } catch (e) {}
  }
  Array.prototype.forEach.call(themebtns, function (b) {
    b.addEventListener('click', function () { setTheme(b.getAttribute('data-set-theme')); });
  });
  var savedTheme = 'light';
  try { savedTheme = localStorage.getItem('se-sample-theme') || 'light'; } catch (e) {}
  setTheme(savedTheme);

  setLang(lang);
})();
</script>
"""


HUB_JS = r"""
<script>
(function () {
  'use strict';
  var PAYLOAD = window.__SAMPLE_DATA__;
  var UI = PAYLOAD.ui, P = PAYLOAD.presets;
  var qs = new URLSearchParams(location.search);
  var preset = String(qs.get('preset') || 'a').toLowerCase();
  if (!P[preset]) preset = 'a';
  var lang = String(qs.get('lang') || 'ko').toLowerCase();
  if (!UI.toast_act[lang]) lang = 'ko';
  var cur = P[preset];
  document.body.setAttribute('data-preset', preset);
  var topTitle = document.querySelector('.topline-title');
  if (topTitle) topTitle.textContent = 'EVOLVE GATE · SAMPLE ' + preset.toUpperCase();
  var icEls = document.querySelectorAll('[data-chan-ic]');
  for (var ii = 0; ii < icEls.length; ii++) {
    var idx = parseInt(icEls[ii].getAttribute('data-chan-ic'), 10) - 1;
    if (cur.icons && cur.icons[idx]) icEls[ii].textContent = cur.icons[idx];
  }

  function txt(sel, v) { var el = document.querySelector(sel); if (el) el.textContent = v; }

  function setLang(l) {
    lang = UI.toast_act[l] ? l : 'ko';
    document.documentElement.lang = lang;
    var i, list;
    list = document.querySelectorAll('[data-i18n]');
    for (i = 0; i < list.length; i++) {
      var k = list[i].getAttribute('data-i18n');
      if (UI[k] && UI[k][lang]) list[i].textContent = UI[k][lang];
    }
    list = document.querySelectorAll('[data-p]');
    for (i = 0; i < list.length; i++) {
      var pk = list[i].getAttribute('data-p');
      if (cur.t[lang][pk] != null) list[i].textContent = cur.t[lang][pk];
    }
    var lb = document.querySelectorAll('[data-lang]');
    for (i = 0; i < lb.length; i++) {
      var on = lb[i].getAttribute('data-lang') === lang;
      lb[i].classList.toggle('is-on', on);
      lb[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    document.title = (cur.basics.docHub[lang] || '') + ' | EVOLVE GATE';
    txt('#qrTitle', UI.qr_title[lang]);
    txt('#qrDesc', UI.qr_desc_hub[lang]);
  }

  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2800);
  }
  function chanToast(name) { toast(UI.toast_chan[lang].replace('{name}', name)); }

  var langButtons = document.querySelectorAll('[data-lang]');
  Array.prototype.forEach.call(langButtons, function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
  });

  /* 5개 채널 버튼 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-chan]'), function (b) {
    b.addEventListener('click', function () {
      chanToast(cur.t[lang]['c' + b.getAttribute('data-chan') + 'n']);
    });
  });

  /* 연락처 저장 (.vcf) */
  var vcfBtn = document.getElementById('vcfBtn');
  if (vcfBtn) vcfBtn.addEventListener('click', function () {
    var t = cur.t[lang], b = cur.basics;
    var esc = function (s) { return String(s || '').replace(/[\r\n]+/g, ' ').replace(/([,;\\])/g, '\\$1'); };
    var lines = [
      'BEGIN:VCARD', 'VERSION:3.0',
      'N:' + esc(t.name) + ';;;;', 'FN:' + esc(t.name),
      'ORG:' + esc(t.brand), 'TITLE:' + esc(t.role),
      'TEL;TYPE=CELL:' + esc(b.phone), 'EM' + 'A' + 'IL:' + esc(b.email),
      'URL:' + esc(b.hubUrl), 'NOTE:' + esc(UI.vcf_note[lang]),
      'END:VCARD'
    ];
    var blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/vcard;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = cur.slug + '_hub_demo.vcf';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    toast(UI.toast_vcf[lang]);
  });

  /* QR 모달 */
  var qrModal = document.getElementById('qrModal');
  var qrBox = document.getElementById('qrBox');
  var lastFocus = null;
  function openQr() {
    lastFocus = document.activeElement;
    qrBox.innerHTML = cur.basics.hubQr;
    qrModal.classList.add('open');
    qrModal.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
  }
  function closeQr() {
    qrModal.classList.remove('open');
    qrModal.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }
  var qrBtn = document.getElementById('qrBtn');
  if (qrBtn) qrBtn.addEventListener('click', openQr);
  Array.prototype.forEach.call(document.querySelectorAll('[data-qr-close]'), function (b) { b.addEventListener('click', closeQr); });
  qrModal.addEventListener('click', function (e) { if (e.target === qrModal) closeQr(); });

  /* 홍보영상 모달 없음 — 5링크 허브는 고객 채널 5개만 */
  var cardLink = document.getElementById('cardLink');
  if (cardLink) cardLink.setAttribute('href', '/deals/sample-card/?preset=' + preset);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && qrModal.classList.contains('open')) closeQr();
  });

  /* 3단계 테마 (그린·라이트·다크) */
  var themebtns = document.querySelectorAll('[data-set-theme]');
  function setTheme(t) {
    if (t !== 'green' && t !== 'light' && t !== 'dark') t = 'light';
    document.documentElement.setAttribute('data-theme', t);
    Array.prototype.forEach.call(themebtns, function (b) {
      var on = b.getAttribute('data-set-theme') === t;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    try { localStorage.setItem('se-sample-theme', t); } catch (e) {}
  }
  Array.prototype.forEach.call(themebtns, function (b) {
    b.addEventListener('click', function () { setTheme(b.getAttribute('data-set-theme')); });
  });
  var savedTheme = 'light';
  try { savedTheme = localStorage.getItem('se-sample-theme') || 'light'; } catch (e) {}
  setTheme(savedTheme);

  setLang(lang);
})();
</script>
"""


def _langbar():
    out = []
    for l in LANGS7:
        on = " is-on" if l == "ko" else ""
        pressed = "true" if l == "ko" else "false"
        out.append(
            f'<button type="button" class="langbtn{on}" data-lang="{l}" aria-pressed="{pressed}" '
            f'aria-label="{LANG_LABEL[l]}" lang="{l}">{LANG_SHORT[l]}</button>'
        )
    return "\n      ".join(out)


def _json_for_script(obj):
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")


def _card_html(payload):
    p = payload["presets"]["a"]
    t = p["t"]["ko"]
    b = p["basics"]
    return f"""<!doctype html>
<html lang="ko" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#F4ECE0">
<title>{b['docCard']['ko']} | EVOLVE GATE</title>
<meta name="description" content="15개국어 디지털 명함 실제 체험용 데모 샘플 — 가상의 인물입니다.">
<link rel="icon" href="/deals/assets/logo.jpg">
<style>{SAMPLE_CSS}</style>
{_perf_head_1226()}
</head>
<body data-page="card" data-preset="a">
<div class="demo-bar" role="note"><span class="demo-dot" aria-hidden="true">DEMO</span><span data-i18n="demo_banner">{UI['demo_banner']['ko']}</span></div>
<div class="wrap">
  <div class="topline">
    <a class="back" href="/deals/">← /deals/</a>
    <span class="topline-title">EVOLVE GATE · SAMPLE A</span>
  </div>
  <main class="card" id="sampleCard">
    <header class="card-head">
      <span class="mark" id="brandMark" data-p="mark" aria-hidden="true">{b['mark']}</span>
      <div class="brandtxt"><strong data-p="brand">{t['brand']}</strong><span data-p="brandSub">{b['brandSub']}</span></div>
    </header>
    <nav class="langbar" role="group" aria-label="Language · 15 languages">
      {_langbar()}
    </nav>
    <div class="theme-row" role="group" aria-label="Theme">
      <button type="button" class="themebtn" data-set-theme="green" aria-pressed="false"><i class="tdot tdot-g" aria-hidden="true"></i><span data-i18n="theme_green">{UI['theme_green']['ko']}</span></button>
      <button type="button" class="themebtn is-on" data-set-theme="light" aria-pressed="true"><i class="tdot tdot-l" aria-hidden="true"></i><span data-i18n="theme_light">{UI['theme_light']['ko']}</span></button>
      <button type="button" class="themebtn" data-set-theme="dark" aria-pressed="false"><i class="tdot tdot-d" aria-hidden="true"></i><span data-i18n="theme_dark">{UI['theme_dark']['ko']}</span></button>
    </div>
    <p class="kicker" data-i18n="card_kicker">{UI['card_kicker']['ko']}</p>
    <div class="person">
      <span class="avatar" data-p="avatar" aria-hidden="true">{b['avatar']['ko']}</span>
      <div class="who">
        <span class="role" id="role" data-p="role">{t['role']}</span>
        <h1 id="name" data-p="name">{t['name']}</h1>
        <span class="job" data-p="job">{b['job']}</span>
      </div>
    </div>
    <p class="tagline" id="tagline" data-p="tagline">{t['tagline']}</p>
    <p class="intro" id="intro" data-p="intro">{t['intro']}</p>
    <div class="actions" role="group" aria-label="Contact">
      <button type="button" class="act" data-act="call"><span aria-hidden="true">☎</span> <span data-i18n="act_call">{UI['act_call']['ko']}</span></button>
      <button type="button" class="act" data-act="email"><span aria-hidden="true">✉</span> <span data-i18n="act_email">{UI['act_email']['ko']}</span></button>
      <button type="button" class="act" data-act="kakao"><span aria-hidden="true">💬</span> <span data-i18n="act_kakao">{UI['act_kakao']['ko']}</span></button>
      <button type="button" class="act" data-act="insta"><span aria-hidden="true">◎</span> <span data-i18n="act_insta">{UI['act_insta']['ko']}</span></button>
    </div>
    <div class="save-row">
      <button type="button" class="save" id="vcfBtn">▤ <span data-i18n="save_vcf">{UI['save_vcf']['ko']}</span></button>
      <button type="button" class="save" id="qrBtn">▦ <span data-i18n="qr_btn">{UI['qr_btn']['ko']}</span></button>
    </div>
    <a class="solid-btn" id="hubLink" href="/deals/sample-hub/?preset=a"><span data-i18n="link_hub">{UI['link_hub']['ko']}</span></a>
  </main>
  <p class="foot" data-i18n="footnote">{UI['footnote']['ko']}</p>
</div>

<div class="toast" id="toast" role="status" aria-live="polite"></div>

<div class="modal" id="qrModal" role="dialog" aria-modal="true" aria-labelledby="qrTitle" aria-hidden="true">
  <div class="modal-panel" role="document">
    <button class="modal-x" type="button" aria-label="{UI['close']['ko']}" data-qr-close>✕</button>
    <h2 id="qrTitle">{UI['qr_title']['ko']}</h2>
    <div class="qr-box" id="qrBox">{b['cardQr']}</div>
    <p class="modal-desc" id="qrDesc">{UI['qr_desc']['ko']}</p>
  </div>
</div>

<script>window.__SAMPLE_DATA__ = {_json_for_script(payload)};</script>
{CARD_JS}
<script src="/config/se-track.js?v=20261226a" defer></script>
</body>
</html>
"""


def _hub_html(payload):
    p = payload["presets"]["a"]
    t = p["t"]["ko"]
    b = p["basics"]
    icons = p["icons"]
    quick_icons = p["quickIcons"]
    chans = []
    for i in range(5):
        n = i + 1
        chans.append(
            f'<button type="button" class="chan" data-chan="{n}">'
            f'<span class="chan-ic" aria-hidden="true" data-chan-ic="{n}">{icons[i]}</span>'
            f'<span class="chan-txt"><b data-p="c{n}n">{t["c" + str(n) + "n"]}</b>'
            f'<span data-p="c{n}s">{t["c" + str(n) + "s"]}</span></span>'
            f'<span class="chan-arrow" aria-hidden="true">→</span>'
            f'</button>'
        )
    chans_html = "\n      ".join(chans)
    qui = []
    for n in range(1, 4):
        qui.append(
            f'<button type="button" data-quick="{n}"><span class="qi" aria-hidden="true">{quick_icons[n - 1]}</span>'
            f'<span data-p="q{n}">{t["q" + str(n)]}</span></button>'
        )
    quick_html = "\n      ".join(qui)
    return f"""<!doctype html>
<html lang="ko" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#F4ECE0">
<title>{b['docHub']['ko']} | EVOLVE GATE</title>
<meta name="description" content="5링크 통합 링크허브 실제 체험용 데모 샘플 — 가상의 인물입니다.">
<link rel="icon" href="/deals/assets/logo.jpg">
<style>{SAMPLE_CSS}</style>
{_perf_head_1226()}
</head>
<body data-page="hub" data-preset="a">
<div class="demo-bar" role="note"><span class="demo-dot" aria-hidden="true">DEMO</span><span data-i18n="demo_banner">{UI['demo_banner']['ko']}</span></div>
<div class="wrap">
  <div class="topline">
    <a class="back" href="/deals/">← /deals/</a>
    <span class="topline-title">EVOLVE GATE · SAMPLE A</span>
  </div>
  <main class="hub" id="sampleHub">
    <header class="hub-head">
      <span class="mark" data-p="mark" aria-hidden="true">{b['mark']}</span>
      <div class="brandtxt"><strong data-p="brand">{t['brand']}</strong><span data-p="brandSub">{b['brandSub']}</span></div>
    </header>
    <nav class="langbar" role="group" aria-label="Language · 15 languages">
      {_langbar()}
    </nav>
    <div class="theme-row" role="group" aria-label="Theme">
      <button type="button" class="themebtn" data-set-theme="green" aria-pressed="false"><i class="tdot tdot-g" aria-hidden="true"></i><span data-i18n="theme_green">{UI['theme_green']['ko']}</span></button>
      <button type="button" class="themebtn is-on" data-set-theme="light" aria-pressed="true"><i class="tdot tdot-l" aria-hidden="true"></i><span data-i18n="theme_light">{UI['theme_light']['ko']}</span></button>
      <button type="button" class="themebtn" data-set-theme="dark" aria-pressed="false"><i class="tdot tdot-d" aria-hidden="true"></i><span data-i18n="theme_dark">{UI['theme_dark']['ko']}</span></button>
    </div>
    <p class="kicker" data-i18n="hub_kicker">{UI['hub_kicker']['ko']}</p>
    <h1><span id="name" data-p="name">{t['name']}</span> <span class="role" data-p="role" style="font-size:13px">{t['role']}</span></h1>
    <p class="tagline" id="tagline" data-p="tagline">{t['tagline']}</p>
    <p class="intro" id="intro" data-p="intro">{t['intro']}</p>
    <h2 class="sec-h" data-i18n="channels_title">{UI['channels_title']['ko']}</h2>
    <div class="channels">
      {chans_html}
    </div>
    <div class="save-row" style="margin-top:14px">
      <button type="button" class="save" id="vcfBtn">▤ <span data-i18n="save_vcf">{UI['save_vcf']['ko']}</span></button>
      <button type="button" class="save" id="qrBtn">▦ <span data-i18n="qr_btn">{UI['qr_btn']['ko']}</span></button>
    </div>
    <a class="solid-btn" id="cardLink" href="/deals/sample-card/?preset=a"><span data-i18n="link_card">{UI['link_card']['ko']}</span></a>
  </main>
  <p class="foot" data-i18n="footnote">{UI['footnote']['ko']}</p>
</div>

<div class="toast" id="toast" role="status" aria-live="polite"></div>

<div class="modal" id="qrModal" role="dialog" aria-modal="true" aria-labelledby="qrTitle" aria-hidden="true">
  <div class="modal-panel" role="document">
    <button class="modal-x" type="button" aria-label="{UI['close']['ko']}" data-qr-close>✕</button>
    <h2 id="qrTitle">{UI['qr_title']['ko']}</h2>
    <div class="qr-box" id="qrBox">{b['hubQr']}</div>
    <p class="modal-desc" id="qrDesc">{UI['qr_desc_hub']['ko']}</p>
  </div>
</div>

<script>window.__SAMPLE_DATA__ = {_json_for_script(payload)};</script>
{HUB_JS}
<script src="/config/se-track.js?v=20261226a" defer></script>
</body>
</html>
"""


def write_sample_pages(base_dir):
    """deals/sample-card/index.html · deals/sample-hub/index.html 생성 (noindex, nofollow)."""
    payload = _build_payload()
    card_dir = os.path.join(base_dir, "sample-card")
    hub_dir = os.path.join(base_dir, "sample-hub")
    os.makedirs(card_dir, exist_ok=True)
    os.makedirs(hub_dir, exist_ok=True)
    with open(os.path.join(card_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(_card_html(payload))
    with open(os.path.join(hub_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(_hub_html(payload))
    return [os.path.join(card_dir, "index.html"), os.path.join(hub_dir, "index.html")]


if __name__ == "__main__":
    import sys
    here = os.path.dirname(os.path.abspath(__file__))
    out = write_sample_pages(here)
    print("Wrote:", out)
