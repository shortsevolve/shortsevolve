#!/usr/bin/env python3
"""
Shorts Evolve Global Showroom Engine
Reads deals/products.json and compiles:
- /deals/{en,ja,zh,es,fr,hi}/index.html (with hreflang, Product & VideoObject JSON-LD)
- /deals/feed.xml (KRW Google Shopping feed for active domestic items)
- /deals/feed-en.xml (USD Global Google Shopping feed for active global items)
"""
import json, os, html as html_mod
from datetime import datetime, timezone, timedelta

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
KST = timezone(timedelta(hours=9))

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
        "video_label": "17s Product Demo Slot",
        "partner_cta": "Manufacturer Partnership →",
        "modal_title": "Free Launch Reservation ($0)",
        "modal_desc": "No card required. We notify you first when the official partner deal opens.",
        "field_name": "Your Name",
        "field_email": "Email Address",
        "field_country": "Shipping Country",
        "submit": "Reserve Free ($0)",
        "done_msg": "Reservation received! We will email you first upon launch."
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
        "video_label": "17秒 商品動画スロット",
        "partner_cta": "メーカー出店申請 →",
        "modal_title": "0円 無料オープン予約",
        "modal_desc": "決済情報は不要です。公式オープン時に最優先でご案内します。",
        "field_name": "お名前",
        "field_email": "メールアドレス",
        "field_country": "配送先の国",
        "submit": "無料で予約する",
        "done_msg": "ご予約を受け付けました。オープン時にメールでお知らせいたします。"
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
        "video_label": "17秒 产品短视频展位",
        "partner_cta": "厂家直供入驻 →",
        "modal_title": "0元 开售提醒免费预约",
        "modal_desc": "无需填写银行卡。官方合作商品上线时第一时间通知您。",
        "field_name": "您的姓名",
        "field_email": "电子邮箱",
        "field_country": "收货国家/地区",
        "submit": "提交免费预约",
        "done_msg": "预约成功！商品正式上线后我们将第一时间邮件通知您。"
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
        "video_label": "Espacio de Video 17s",
        "partner_cta": "Alianza Fabricantes →",
        "modal_title": "Reserva Gratuita ($0)",
        "modal_desc": "Sin tarjeta. Te avisamos primero cuando abra la oferta oficial.",
        "field_name": "Nombre",
        "field_email": "Correo electrónico",
        "field_country": "País de envío",
        "submit": "Reservar Gratis",
        "done_msg": "¡Reserva recibida! Te avisaremos por correo en cuanto abra."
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
        "video_label": "Emplacement Vidéo 17s",
        "partner_cta": "Partenariat Fabricant →",
        "modal_title": "Réservation Gratuite (0 $)",
        "modal_desc": "Aucune carte requise. Soyez informé dès le lancement officiel.",
        "field_name": "Nom",
        "field_email": "E-mail",
        "field_country": "Pays de livraison",
        "submit": "Réserver (0 $)",
        "done_msg": "Réservation enregistrée ! Vous serez prévenu par e-mail."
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
        "video_label": "17s वीडियो डेमो स्लॉट",
        "partner_cta": "निर्माता साझेदारी →",
        "modal_title": "निःशुल्क लॉन्च बुकिंग ($0)",
        "modal_desc": "कोई कार्ड आवश्यक नहीं। आधिकारिक लॉन्च पर सबसे पहले सूचना पाएं।",
        "field_name": "आपका नाम",
        "field_email": "ईमेल पता",
        "field_country": "शिपिंग देश",
        "submit": "निःशुल्क बुक करें",
        "done_msg": "बुकिंग प्राप्त हुई! लॉन्च होते ही हम आपको ईमेल करेंगे।"
    }
}

def esc(s):
    return html_mod.escape(str(s), quote=True)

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

def build_json_ld(data, code):
    blocks = []
    for s in data.get("slots", []):
        if not s.get("active"):
            continue
        loc = s["i18n"].get(code) or s["i18n"]["en"]
        prod = {
            "@context": "https://schema.org",
            "@type": "Product",
            "name": loc["title"],
            "description": loc["line"],
            "image": [s["image"]],
            "sku": s["id"],
            "offers": {
                "@type": "Offer",
                "url": f"https://shortsevolve.com/deals/{code}/",
                "priceCurrency": "USD",
                "price": str(s["price_usd"]),
                "availability": "https://schema.org/PreOrder" if s.get("availability") == "preorder" else "https://schema.org/InStock",
                "itemCondition": "https://schema.org/NewCondition"
            }
        }
        if s.get("brand"):
            prod["brand"] = {"@type": "Brand", "name": s["brand"]}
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

def render_lang_page(data, code, ui):
    mode = data.get("mode", "standby")
    robots = '<meta name="robots" content="noindex, nofollow">' if mode == "standby" else '<meta name="robots" content="index, follow">'
    hreflang = build_hreflang()
    switcher = build_lang_switcher(code)
    jsonld = build_json_ld(data, code)

    cards_html = []
    pay_cfg = data.get("payment", {})
    global_mode = pay_cfg.get("global_mode", "reservation_0won")
    paypal_id = pay_cfg.get("paypal_merchant_id", "")

    for s in data.get("slots", []):
        loc = s["i18n"].get(code) or s["i18n"]["en"]
        active = s.get("active", False)
        price_txt = f'${s["price_usd"]:.2f} USD' if active and s.get("price_usd") else ui["standby_price"]
        vid = s.get("video", {})
        if active and vid.get("enabled") and vid.get("url"):
            media_block = f'''<video controls playsinline preload="metadata" poster="{esc(vid.get("poster") or s["image"])}" style="width:100%;aspect-ratio:9/16;border-radius:16px;background:#000">
            <source src="{esc(vid["url"])}" type="video/mp4">
          </video>'''
        else:
            media_block = f'<img src="{esc(s["image"])}" alt="{esc(loc["title"])}" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:16px;background:#F4EFE3">'

        if active and global_mode == "paypal" and paypal_id and s.get("price_usd"):
            action_btn = f'''<form action="https://www.paypal.com/cgi-bin/webscr" method="post" target="_blank">
            <input type="hidden" name="cmd" value="_xclick">
            <input type="hidden" name="business" value="{esc(paypal_id)}">
            <input type="hidden" name="item_name" value="{esc(loc["title"])}">
            <input type="hidden" name="amount" value="{s["price_usd"]:.2f}">
            <input type="hidden" name="currency_code" value="USD">
            <button class="btn" type="submit">Pay with PayPal (${s["price_usd"]:.2f} USD)</button>
          </form>'''
        else:
            action_btn = f'<button class="btn" type="button" onclick="openModal(\'{esc(loc["title"])}\')">{esc(ui["cta"])}</button>'

        cards_html.append(f'''<article class="card">
        <div class="media">{media_block}</div>
        <div class="body">
          <span class="slot-tag">SLOT {s["slot"]:02d}</span>
          <h2>{esc(loc["title"])}</h2>
          <p class="desc">{esc(loc["line"])}</p>
          <p class="price">{esc(price_txt)}</p>
          {action_btn}
        </div>
      </article>''')

    return f'''<!doctype html>
<html lang="{code}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
{robots}
<title>{esc(ui["title"])}</title>
<meta name="description" content="{esc(ui["sub"])}">
<link rel="canonical" href="https://shortsevolve.com{ui["path"]}">
{hreflang}
<link rel="icon" href="https://shortsevolve.com/deals/assets/logo.jpg">
<style>
  :root{{--bg:#FAF7F0;--card:#FFFFFF;--text:#241F17;--muted:#57503F;--accent:#0B6B4A;--line:rgba(122,101,60,.2)}}
  *{{box-sizing:border-box}}
  body{{margin:0;background:var(--bg);color:var(--text);font-family:system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1.6}}
  .wrap{{width:min(960px,100% - 32px);margin:0 auto;padding:20px 0 60px}}
  .top{{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding-bottom:16px;border-bottom:1px solid var(--line)}}
  .brand{{display:flex;align-items:center;gap:10px;font-weight:900;text-decoration:none;color:inherit}}
  .brand img{{width:32px;height:32px;border-radius:50%}}
  .langs{{display:flex;flex-wrap:wrap;gap:6px}}
  .langs a{{padding:5px 10px;border-radius:999px;border:1px solid var(--line);font-size:12px;text-decoration:none;color:var(--muted);background:#fff}}
  .langs a.active{{background:var(--accent);color:#fff;border-color:var(--accent);font-weight:700}}
  .hero{{padding:28px 0 20px}}
  .kicker{{font-size:11px;font-weight:800;letter-spacing:.12em;color:var(--accent);margin:0 0 6px}}
  h1{{margin:0 0 10px;font-size:clamp(24px,4vw,36px);line-height:1.2}}
  .sub{{margin:0;color:var(--muted);max-width:640px}}
  .grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;margin-top:20px}}
  .card{{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:18px;box-shadow:0 14px 34px rgba(88,70,34,.08)}}
  .slot-tag{{display:inline-block;font-size:11px;font-weight:800;color:var(--accent);background:rgba(11,107,74,.1);padding:4px 9px;border-radius:8px;margin-top:12px}}
  .card h2{{margin:8px 0 6px;font-size:19px}}
  .desc{{margin:0 0 12px;color:var(--muted);font-size:14px}}
  .price{{margin:0 0 14px;font-size:20px;font-weight:900;color:var(--accent)}}
  .btn{{width:100%;padding:14px 18px;border:0;border-radius:12px;background:var(--accent);color:#fff;font:inherit;font-weight:800;cursor:pointer}}
  .foot{{margin-top:40px;padding-top:18px;border-top:1px solid var(--line);font-size:12.5px;color:var(--muted);display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px}}
  .modal{{position:fixed;inset:0;background:rgba(0,0,0,.5);display:none;place-items:center;padding:16px;z-index:100}}
  .modal.open{{display:grid}}
  .panel{{background:#fff;border-radius:20px;padding:24px;max-width:420px;width:100%}}
  .panel input{{width:100%;padding:11px 12px;margin:6px 0 12px;border:1px solid var(--line);border-radius:10px;font:inherit}}
</style>
{jsonld}
</head>
<body>
  <div class="wrap">
    <header class="top">
      <a class="brand" href="https://shortsevolve.com{ui["path"]}">
        <img src="https://shortsevolve.com/deals/assets/logo.jpg" alt="EVOLVE GATE">
        <span>EVOLVE GATE</span>
      </a>
      <nav class="langs" aria-label="Language">
        {switcher}
      </nav>
    </header>
    <section class="hero">
      <p class="kicker">{esc(ui["kicker"])}</p>
      <h1>{esc(ui["headline"])}</h1>
      <p class="sub">{esc(ui["sub"])}</p>
    </section>
    <section class="grid">
      {"".join(cards_html)}
    </section>
    <footer class="foot">
      <span>© 2026 SHORTS EVOLVE · EVOLVE GATE · shortsevolve.ai@gmail.com</span>
      <a href="/deals/partner/" style="color:var(--accent);font-weight:700;text-decoration:none">{esc(ui["partner_cta"])}</a>
    </footer>
  </div>
  <div class="modal" id="resModal">
    <div class="panel">
      <h3 style="margin-top:0">{esc(ui["modal_title"])}</h3>
      <p style="font-size:13.5px;color:var(--muted)">{esc(ui["modal_desc"])}</p>
      <form id="resForm">
        <input type="hidden" name="item" id="resItem">
        <input name="name" required placeholder="{esc(ui["field_name"])}">
        <input name="email" type="email" required placeholder="{esc(ui["field_email"])}">
        <input name="country" required placeholder="{esc(ui["field_country"])}">
        <button class="btn" type="submit">{esc(ui["submit"])}</button>
        <button type="button" onclick="document.getElementById('resModal').classList.remove('open')" style="width:100%;margin-top:8px;padding:10px;border:0;background:transparent;cursor:pointer;color:var(--muted)">Close</button>
      </form>
      <p id="resDone" style="display:none;color:var(--accent);font-weight:700">{esc(ui["done_msg"])}</p>
    </div>
  </div>
  <script>
    function openModal(item){{document.getElementById('resItem').value=item;document.getElementById('resModal').classList.add('open');}}
    document.getElementById('resForm').addEventListener('submit',function(e){{
      e.preventDefault();
      var fd=new FormData(this);
      fetch('https://formsubmit.co/ajax/shortsevolve.ai@gmail.com',{{method:'POST',body:fd}}).catch(function(){{}});
      this.style.display='none';
      document.getElementById('resDone').style.display='block';
    }});
  </script>
<script src="/config/se-track.js" defer></script>
</body>
</html>
'''

def build_feed_xml(data, currency="KRW"):
    now_rfc = datetime.now(KST).strftime("%a, %d %b %Y %H:%M:%S %z")
    items = []
    for s in data.get("slots", []):
        if not s.get("active"):
            continue
        if currency == "USD" and not s.get("global_shipping"):
            continue
        loc = s["i18n"]["ko"] if currency == "KRW" else s["i18n"]["en"]
        price_val = f'{s["price_krw"]} KRW' if currency == "KRW" else f'{s["price_usd"]:.2f} USD'
        link = f'https://shortsevolve.com/deals/{s["slug"]}/' if currency == "KRW" else f'https://shortsevolve.com/deals/en/'
        gtin_block = f'      <g:gtin>{esc(s["gtin"])}</g:gtin>\n' if s.get("gtin") else '      <g:identifier_exists>no</g:identifier_exists>\n'
        brand_block = f'      <g:brand>{esc(s["brand"])}</g:brand>\n' if s.get("brand") else ''
        avail_date = f'      <g:availability_date>{esc(s["availability_date"])}</g:availability_date>\n' if s.get("availability") == "preorder" and s.get("availability_date") else ''
        items.append(f'''    <item>
      <g:id>{esc(s["id"])}</g:id>
      <title>{esc(loc["title"])}</title>
      <description>{esc(loc["line"])}</description>
      <link>{esc(link)}</link>
      <g:image_link>{esc(s["image"])}</g:image_link>
      <g:price>{esc(price_val)}</g:price>
      <g:availability>{esc(s.get("availability", "out of stock"))}</g:availability>
{avail_date}      <g:condition>new</g:condition>
{brand_block}{gtin_block}      <g:adult>no</g:adult>
    </item>''')

    title = "에볼브 게이트 (Evolve Gate) · 쇼츠 에볼브" if currency == "KRW" else "EVOLVE GATE · Global One-Deal Showroom"
    link = "https://shortsevolve.com/deals/" if currency == "KRW" else "https://shortsevolve.com/deals/en/"
    body = "\n".join(items) if items else "    <!-- 공식 파트너 상품 계약 확정 후 자동 생성 -->"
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

def main():
    with open(os.path.join(BASE_DIR, "products.json"), "r", encoding="utf-8") as f:
        data = json.load(f)

    for code, ui in LANGS.items():
        out_dir = os.path.join(BASE_DIR, code)
        os.makedirs(out_dir, exist_ok=True)
        with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
            f.write(render_lang_page(data, code, ui))

    with open(os.path.join(BASE_DIR, "feed.xml"), "w", encoding="utf-8") as f:
        f.write(build_feed_xml(data, "KRW"))

    with open(os.path.join(BASE_DIR, "feed-en.xml"), "w", encoding="utf-8") as f:
        f.write(build_feed_xml(data, "USD"))

    print("Built 6 global language pages + feed.xml + feed-en.xml from products.json")

if __name__ == "__main__":
    main()
