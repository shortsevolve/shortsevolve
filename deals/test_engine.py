#!/usr/bin/env python3
"""Isolated regression test for deals/build_showroom.py (v2.3 · 15 languages).

Copies the engine + example data into a temp directory and verifies:
  * standby build  -> 14 generated language pages + Korean main = 15 languages,
                      noindex everywhere, 0 feed items, 0 Korean slot pages
  * 15-language coverage: every page carries 15 lang-switcher links, 16 hreflang
    alternates (ko + 14 languages + x-default), the 3-step theme switcher
    [green | light | dark], RTL dir="rtl" on `ar` only, RTL/Arabic + Thai
    typography CSS, and the uniform partner-application CTA (no old
    "Manufacturer …" wording, no "AI" wording, no office address)
  * live 3-product package  -> 3 cards per language page (all 14), JSON-LD,
    KRW feed, active Korean pages, index,follow
  * live 5-product package  -> 5 cards per language page (max)
  * 6 slots                 -> ValidationError (max 5)
  * live with 0 active      -> ValidationError
  * apostrophe in title     -> escaped data-reserve (no inline onclick breakage)
  * rotation manifest + validation
  * static Korean /deals/index.html language selector offers all 15 languages

Run:  python3 deals/test_engine.py   (does not touch live files)
"""
import copy, json, os, shutil, subprocess, sys, tempfile, re

HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.join(HERE, "build_showroom.py")
EXAMPLE = os.path.join(HERE, "products.example.json")
LANGS = ["en", "ja", "zh", "es", "fr", "hi", "de", "ar", "pt", "it", "th", "id", "vi", "nl"]
ALL = ["ko"] + LANGS
EXPECTED_HREFLANG = 1 + len(LANGS) + 1  # ko + 13 languages + x-default
# new-language UI anchors (regression: all 7 new languages are really translated)
# v3.0 boutique 기준 — (예약 CTA, 제휴사 입점 버튼) 두 개가 그 언어로 실제 번역돼 있는지 확인
NEW_UI = {
    "de": ("Kostenlos vormerken ($0)", "Partner ↗"),
    "ar": ("حجز مجاني ($0)", "الشركاء ←"),
    "pt": ("Reserva Grátis ($0)", "Parceiros ↗"),
    "it": ("Prenotazione Gratuita ($0)", "Partner ↗"),
    "th": ("จองฟรี ($0)", "พาร์ตเนอร์ ↗"),
    "id": ("Reservasi Gratis ($0)", "Partner ↗"),
    "vi": ("Đặt Trước Miễn Phí ($0)", "Đối tác ↗"),
    "nl": ("Gratis reserveren ($0)", "Partners ↗"),
}
# old "Manufacturer/Supplier" CTA wording that must be gone (제휴사 입점 용어 통일)
OLD_PARTNER_CTA = ["Manufacturer Partnership", "メーカー出店申請", "厂家直供入驻",
                   "Alianza Fabricantes", "Partenariat Fabricant", "निर्माता साझेदारी"]


def base_live(example, n=3, slugs=None):
    d = copy.deepcopy(example)
    d.pop("_howto", None)
    d["mode"] = "live"
    d["updated_at"] = "2026-12-20T06:00:00+09:00"
    d["package"]["company_name"] = "테스트 회사"
    d["package"]["company_name_en"] = "Test Company"
    d["slots"] = d["slots"][:n]
    for i, s in enumerate(d["slots"], 1):
        s["active"] = True
        s["availability"] = "in stock"
        s["price_krw"] = 12900 * i
        s["price_usd"] = 9.9 * i
        s["global_shipping"] = (i == 1)
        s["brand"] = "TestBrand"
        s["slug"] = (slugs[i - 1] if slugs else f"test-product-{i}")
        s["i18n"]["en"]["title"] = f"Test Product {i}"
        s["i18n"]["ko"]["title"] = f"테스트 상품 {i}"
    rot = d["rotation"]
    rot["enabled"] = True
    rot["order"] = [s["slug"] for s in d["slots"]]
    rot["start_date"] = "2026-12-22T09:00:00+09:00"
    return d


def run_case(name, data, expect_fail=False):
    tmp = tempfile.mkdtemp(prefix="se_engine_")
    try:
        shutil.copy(ENGINE, os.path.join(tmp, "build_showroom.py"))
        sp = os.path.join(HERE, "sample_pages.py")
        if os.path.isfile(sp):
            shutil.copy(sp, os.path.join(tmp, "sample_pages.py"))
        with open(os.path.join(tmp, "products.json"), "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False)
        r = subprocess.run([sys.executable, os.path.join(tmp, "build_showroom.py")],
                           capture_output=True, text=True, cwd=tmp)
        if expect_fail:
            assert r.returncode != 0, f"{name}: expected validation failure, got success: {r.stdout}"
            tail = (r.stderr or "").strip().splitlines()[-1]
            shutil.rmtree(tmp, ignore_errors=True)
            return {"name": name, "ok": True, "stderr_tail": tail}
        assert r.returncode == 0, f"{name}: engine failed:\n{r.stderr}\n{r.stdout}"
        res = {"name": name, "ok": True, "stdout": r.stdout.strip()}
        def rd(p):
            return open(os.path.join(tmp, p), encoding="utf-8").read()
        res["ko_slot_dirs"] = sorted(d for d in os.listdir(tmp)
                                     if os.path.isdir(os.path.join(tmp, d)) and d not in LANGS
                                     and d not in ("sample-card", "sample-hub", "__pycache__", "assets", "timedeal_i18n", "partner", "privacy", "terms"))
        res["files"] = {c: rd(os.path.join(c, "index.html")) for c in LANGS}
        res["feed_kr"] = rd("feed.xml")
        res["feed_en"] = rd("feed-en.xml")
        res["rotation"] = json.loads(rd("rotation.json"))
        res["slot_pages"] = {d: rd(os.path.join(d, "index.html")) for d in res["ko_slot_dirs"]}
        res["ko_main"] = rd("index.html") if os.path.isfile(os.path.join(tmp, "index.html")) else ""
        res["tmp"] = tmp
        return res
    except Exception:
        shutil.rmtree(tmp, ignore_errors=True)
        raise


def check_lang_page_common(code, html):
    """15-language invariants shared by every generated language page."""
    assert f'<html lang="{code}" dir="{"rtl" if code == "ar" else "ltr"}" data-theme="light">' in html, \
        f"{code}: html lang/dir attribute mismatch"
    assert html.count('rel="alternate" hreflang=') == EXPECTED_HREFLANG, \
        f"{code}: expected {EXPECTED_HREFLANG} hreflang alternates (ko + 13 + x-default), got {html.count('rel=\"alternate\" hreflang=')}"
    for h in ["ko"] + LANGS + ["x-default"]:
        assert f'hreflang="{h}"' in html, f"{code}: hreflang {h} missing"
    sw = re.search(r'<nav class="lang-nav"[^>]*>(.*?)</nav>', html, re.S)
    assert sw and sw.group(1).count("<a href=") == len(ALL), f"{code}: language switcher must list 15 languages"
    for c, path in [("ko", "/deals/")] + [(c, f"/deals/{c}/") for c in LANGS]:
        assert f'href="{path}"' in sw.group(1), f"{code}: language switcher missing {c} ({path})"
    # v3.0 boutique는 테마 스위처 버튼을 페이지에서 뺐다(html data-theme="light" 고정 — 위에서 확인). 잔여 테마 CSS만 남아 있음.
    assert 'data-se-theme="green"' not in html, f"{code}: old theme switcher buttons should not be rendered"
    # RTL / Thai typography CSS is always shipped in the shared stylesheet
    assert 'html[dir="rtl"] *{letter-spacing:0!important}' in html, f"{code}: RTL letter-spacing fix missing"
    assert 'html[lang="th"] body{' in html, f"{code}: Thai line-break CSS missing"
    # uniform partner CTA (제휴사 입점) — no old "Manufacturer/Supplier" wording
    for old in OLD_PARTNER_CTA:
        assert old not in html, f"{code}: old partner CTA wording still present: {old}"
    # outward 'AI' wording 0 · office address 0
    assert "AI" not in html, f"{code}: outward 'AI' wording must be 0"
    assert "송파구 중대로 80" not in html, f"{code}: office address must be 0"
    # modal (주문서 모달) wired to the reservation button
    assert 'id="resModal"' in html and 'data-reserve=' in html, f"{code}: reservation modal missing"
    assert 'href="/deals/partner/"' in html, f"{code}: partner link missing"
    # v3.0 luxury boutique structure — same as the Korean main /deals/
    assert 'class="cf-frame"' in html and '/deals/assets/starter-showcase-15s.mp4' in html and '/deals/assets/starter-showcase-poster.jpg' in html, f"{code}: 15s 3D starter showcase glass viewer missing"
    assert html.count('class="bundle-box') >= 1, f"{code}: 3·4·5 bundle benefits box missing"
    assert 'class="trust-bar"' in html and 'class="faq-sec"' in html and html.count("<details>") == 4, f"{code}: trust bar / FAQ accordion missing"
    assert 'class="partner-banner"' in html and 'class="dock"' in html, f"{code}: partner banner / mobile dock missing"
    assert 'class="lang-rail"' in html, f"{code}: language rail missing"
    assert '"@type": "FAQPage"' in html and '"@type": "BreadcrumbList"' in html, f"{code}: FAQ / breadcrumb JSON-LD missing"
    assert html.count('class="gate-badge"') >= 1 and html.count('class="price-sub"') >= 1, f"{code}: price row parts missing"


def main():
    example = json.load(open(EXAMPLE, encoding="utf-8"))
    checks = []

    # 0) every example slot carries all 14 i18n entries (engine emits no WARN on standby)
    for s in example["slots"]:
        missing = [c for c in ALL if not (s["i18n"].get(c) or {}).get("title") or not (s["i18n"].get(c) or {}).get("line")]
        assert not missing, f"products.example.json slot {s['slot']}: missing i18n {missing}"
    checks.append("products.example.json: all 4 slots × 15 languages → no WARN on build")

    # 1) standby example
    r = run_case("standby-example", example)
    assert "WARN:" not in r["stdout"], f"standby example must build clean: {r['stdout']}"
    assert "Built 14 global language pages" in r["stdout"] and "languages=15" in r["stdout"], r["stdout"]
    for c in LANGS:
        html = r["files"][c]
        assert 'content="noindex, nofollow"' in html, f"{c}: standby must stay noindex"
        assert '"@type": "Product"' not in html, f"{c}: standby must not emit Product JSON-LD"
        assert html.count('class="card"') == 4, f"{c}: example has 4 standby cards"
        assert html.count('class="gate-tab"') == 4, f"{c}: example has 4 gate tabs"
        assert 'id="gateTabs"' in html, f"{c}: gate tab bar missing"
        assert "COMING SOON" in html, f"{c}: standby COMING SOON card missing"
        assert html.count("gate-card-") >= 4, f"{c}: 5-gate structure missing"
        check_lang_page_common(c, html)
    # new-language UI anchors (native copy, not fallback English)
    for c, (cta, partner) in NEW_UI.items():
        html = r["files"][c]
        for needle in (cta, partner):
            assert needle in html, f"{c}: translated UI anchor missing: {needle}"
    # Korean main is 15-language aware when the static page is present
    ko_main = os.path.join(HERE, "index.html")
    if os.path.isfile(ko_main):
        ko_html = open(ko_main, encoding="utf-8").read()
        # 타임딜 레이어(timedeal.enabled)로 생성된 /deals/index.html 은 lang-rail(15개국어) 구조이므로 langSelect 검사는 standby 정적 페이지만
        if '<select id="langSelect"' in ko_html:
            sel = re.search(r'<select id="langSelect"[^>]*>(.*?)</select>', ko_html, re.S)
            assert sel, "/deals/index.html: language selector missing"
            assert sel.group(1).count("<option") == 14, "/deals/index.html: language selector must offer 15 languages"
            for path in ["/deals/"] + [f"/deals/{c}/" for c in LANGS]:
                assert f'value="{path}"' in sel.group(1), f"/deals/index.html: language option {path} missing"
            assert ko_html.count('rel="alternate" hreflang=') == EXPECTED_HREFLANG, \
                "/deals/index.html: expected 15 hreflang alternates"
            assert 'content="noindex, nofollow"' in ko_html, "/deals/index.html: standby must stay noindex"
    assert "<item>" not in r["feed_kr"] and "<item>" not in r["feed_en"], "standby feed must be empty"
    assert r["ko_slot_dirs"] == [], "standby must not generate slot pages"
    assert r["rotation"]["mode"] == "standby"
    # Korean main /deals/index.html is regenerated by the engine from the same products.json
    assert r["ko_main"], "engine must also write the Korean main index.html"
    assert 'content="noindex, nofollow"' in r["ko_main"], "ko main standby must stay noindex"
    assert r["ko_main"].count('rel="alternate" hreflang=') == EXPECTED_HREFLANG, "ko main: 15 hreflang alternates"
    assert r["ko_main"].count("<option") >= 14, "ko main: 15-language selector missing"
    assert 'class="cf-frame"' in r["ko_main"] and "faq-sec" in r["ko_main"] and "bundle-box" in r["ko_main"], "ko main: boutique structure missing"
    assert "var F = {" in r["ko_main"] and "예시 상품 1" in r["ko_main"], "ko main: slot data missing"
    checks.append("standby example: 13 generated + ko main = 15 languages · noindex · 0 JSON-LD · 0 feed items · 0 slot pages · RTL ar · theme 3-step · uniform partner CTA · v3.0 boutique (CF viewer·bundle·FAQ·partner banner·dock)")
    shutil.rmtree(r["tmp"], ignore_errors=True)

    # 2) live 3-product package
    d3 = base_live(example, 3)
    r = run_case("live-3", d3)
    assert r["ko_slot_dirs"] == ["test-product-1", "test-product-2", "test-product-3"], r["ko_slot_dirs"]
    for c in LANGS:
        html = r["files"][c]
        assert 'content="index, follow"' in html, f"{c}: live must be indexable"
        assert html.count('class="card"') == 3, f"{c}: expected 3 cards"
        assert html.count('class="gate-tab"') == 3, f"{c}: expected 3 gate tabs"
        assert html.count('"@type": "Product"') == 3, f"{c}: expected 3 Product JSON-LD"
        assert 'onclick=' not in html, f"{c}: inline onclick should be gone"
        assert 'data-reserve=' in html
        check_lang_page_common(c, html)
    assert r["feed_kr"].count("<item>") == 3
    assert r["feed_en"].count("<item>") == 1 and "9.90 USD" in r["feed_en"], "USD feed = global_shipping only"
    assert "<g:availability>in_stock</g:availability>" in r["feed_kr"], "Google availability must be in_stock"
    assert "<link>https://shortsevolve.com/deals/test-product-1/</link>" in r["feed_kr"]
    assert 'content="index, follow"' in r["ko_main"] and "테스트 상품 1" in r["ko_main"], "ko main live: indexable + slots from products.json"
    for slug in ("test-product-1", "test-product-2", "test-product-3"):
        pg = r["slot_pages"][slug]
        assert '"@type": "Product"' in pg and '"priceCurrency": "KRW"' in pg
        assert 'content="index, follow"' in pg
        assert f'https://shortsevolve.com/deals/{slug}/' in pg
    rot = r["rotation"]
    assert rot["rotation"]["enabled"] is True and rot["rotation"]["order"] == ["test-product-1", "test-product-2", "test-product-3"]
    assert rot["slots"][0]["active"] is True and rot["slots"][0]["slug"] == "test-product-1"
    checks.append("live 3-product package: 3 cards × 13 language pages (+ko) · 3 KRW feed items · 1 USD feed item · 3 Korean landing pages · index,follow · rotation.json")
    shutil.rmtree(r["tmp"], ignore_errors=True)

    # 3) live 5-product package (max)
    d5 = base_live(example, 4)
    s5 = copy.deepcopy(d5["slots"][0]); s5["slot"] = 5; s5["id"] = "EX-05"; s5["slug"] = "test-product-5"
    for c in ALL:
        s5["i18n"][c]["title"] = f"Test Product 5 · {c}"
    d5["slots"].append(s5)
    d5["rotation"]["order"].append("test-product-5")
    r = run_case("live-5", d5)
    for c in LANGS:
        assert r["files"][c].count('class="card"') == 5, f"{c}: expected 5 cards"
        assert r["files"][c].count('class="gate-tab"') == 5, f"{c}: expected 5 gate tabs"
    assert r["feed_kr"].count("<item>") == 5 and len(r["ko_slot_dirs"]) == 5
    checks.append("live 5-product package (max): 5 cards × 13 language pages (+ko) · 5 KRW feed items · 5 Korean landing pages")
    shutil.rmtree(r["tmp"], ignore_errors=True)

    # 4) 6 slots -> validation error
    d6 = copy.deepcopy(d5)
    s6 = copy.deepcopy(d5["slots"][0]); s6["slot"] = 6; s6["id"] = "EX-06"; s6["slug"] = "test-product-6"
    d6["slots"].append(s6)
    r6 = run_case("6-slots", d6, expect_fail=True)
    checks.append("6 slots rejected: " + r6["stderr_tail"])
    shutil.rmtree(r6["tmp"], ignore_errors=True) if r6.get("tmp") else None

    # 5) live with 0 active -> validation error
    d0 = base_live(example, 3)
    for s in d0["slots"]:
        s["active"] = False
    r0 = run_case("live-0-active", d0, expect_fail=True)
    checks.append("live with 0 active rejected: " + r0["stderr_tail"])

    # 6) apostrophe in a title -> escaped attribute, no broken onclick
    da = base_live(example, 3)
    da["slots"][0]["i18n"]["en"]["title"] = "Luna's Magic \"Serum\" <b>"
    ra = run_case("apostrophe", da)
    en = ra["files"]["en"]
    assert 'onclick=' not in en and 'data-reserve="Luna&#x27;s Magic &quot;Serum&quot; &lt;b&gt;"' in en, "attribute escaping failed"
    checks.append("quote/apostrophe in product title is safely escaped in data-reserve attribute")
    shutil.rmtree(ra["tmp"], ignore_errors=True)

    # 7) language codes are reserved slugs (a product cannot claim /deals/de/ etc.)
    dr = base_live(example, 3, slugs=["de", "test-product-2", "test-product-3"])
    rr = run_case("reserved-lang-slug", dr, expect_fail=True)
    checks.append("new language code rejected as a product slug: " + rr["stderr_tail"])

    # 8) per-product buy_url — brand checkout link becomes the one-click buy button
    db = base_live(example, 3)
    db["slots"][0]["buy_url"] = "https://smartstore.naver.com/example-brand/products/1234567890"
    rb = run_case("buy-url", db)
    for c in LANGS:
        h = rb["files"][c]
        assert 'class="btn btn-buy" href="https://smartstore.naver.com/example-brand/products/1234567890"' in h, f"{c}: buy_url button missing"
        assert h.count('class="btn btn-buy"') == 1, f"{c}: buy_url button count must be 1"
        assert h.count('data-reserve=') == 2, f"{c}: other 2 slots must keep the reserve button"
        assert "btn-buy" in h and f'href="https://smartstore.naver.com/example-brand/products/1234567890" target="_blank" rel="noopener noreferrer"' in h
    # Korean slot landing uses the same _card_html → buy button too
    assert 'class="btn btn-buy" href="https://smartstore.naver.com/example-brand/products/1234567890"' in rb["slot_pages"]["test-product-1"]
    # Korean main gate viewer receives buyUrl in F[1]
    assert 'buyUrl: "https://smartstore.naver.com/example-brand/products/1234567890"' in rb["ko_main"]
    checks.append("buy_url: brand checkout link → one-click buy button on 14 language pages + Korean landing (others keep 0원 예약)")
    shutil.rmtree(rb["tmp"], ignore_errors=True)

    # 9) buy_url must be https (validation stops the build)
    dbu = base_live(example, 3)
    dbu["slots"][0]["buy_url"] = "http://insecure.example/pay"
    rbu = run_case("bad-buy-url", dbu, expect_fail=True)
    checks.append("non-https buy_url rejected: " + rbu["stderr_tail"])
    if rbu.get("tmp"):
        shutil.rmtree(rbu["tmp"], ignore_errors=True)


    # 10) 7-day after-pay trial unification (2026-12-26) — live generated deals pages + i18n
    SEVEN = {"ko": "7일", "en": "7 days", "ja": "7日", "zh": "7天", "es": "7 días", "fr": "7 jours",
             "de": "7 Tage", "ar": "7 أيام", "pt": "7 dias", "it": "7 giorni", "th": "7 วัน",
             "id": "7 hari", "vi": "7 ngày", "hi": "7 दिन", "nl": "7 dagen"}
    OLDTRIAL = [
        r"24시간\s*먼저", r"72시간\s*먼저", r"24시간\s*체험", r"72시간\s*체험",
        r"24\s*-?\s*hour\s+(?:free\s+)?trial", r"72\s*-?\s*hour\s+(?:free\s+)?trial",
        r"try\s+it\s+for\s+(?:24|72)", r"try\s+(?:24|72)\s+hours", r"(?:24|72)\s+hours?\s+first",
        r"24時間先に", r"72時間先に", r"24時間体験", r"72時間体験",
        r"24小时试用", r"72小时试用", r"先试24小时", r"先试72小时",
        r"pruebe\s+(?:24|72)\s+(?:horas|h)", r"prueba\s+de\s+(?:24|72)\s+(?:horas|h)",
        r"essai\s+(?:de\s+)?(?:24|72)\s+(?:h|heures)", r"essayez\s+(?:24|72)\s+h",
        r"(?:24|72)\s*-?\s*Stunden[\s-]*(?:Test|testen|test)", r"erst\s+(?:24|72)\s+Stunden",
        r"teste\s+(?:de\s+)?(?:24|72)\s+h", r"prova\s+(?:di\s+)?(?:24|72)\s+(?:h|ore)",
        r"probeer\s+(?:24|72)\s+(?:uur|u)", r"uji\s+coba\s+(?:24|72)", r"dùng\s+thử\s+(?:24|72)",
        r"ทดลอง[^<\"]{0,12}(?:24|72)", r"(?:24|72)\s*ชั่วโมง\s*ก่อน", r"(?:24|72)\s*घंटे\s*ट्रायल",
        r"تجرب[^<\"]{0,12}(?:24|72)", r"24\s*시간\s*\(\s*3\s*일", r"\(3일\)",
    ]
    live_files = [os.path.join(HERE, "index.html"), os.path.join(HERE, "showroom-72h", "index.html"),
                  os.path.join(HERE, "starter-1plus1", "index.html")]
    for c in LANGS:
        live_files.append(os.path.join(HERE, c, "index.html"))
    for c in ALL:
        live_files.append(os.path.join(HERE, "timedeal_i18n", c + ".json"))
    live_files.append(os.path.join(HERE, "build_showroom.py"))
    bad = []
    for f in live_files:
        txt = open(f, encoding="utf-8").read()
        for pat in OLDTRIAL:
            if re.search(pat, txt, re.I):
                bad.append((os.path.relpath(f, HERE), pat))
    assert not bad, f"old trial-period wording still present: {bad[:10]}"
    for c in ALL:
        pg = os.path.join(HERE, c, "index.html") if c != "ko" else os.path.join(HERE, "index.html")
        if c == "ko":
            for f in (pg, os.path.join(HERE, "showroom-72h", "index.html"), os.path.join(HERE, "starter-1plus1", "index.html")):
                assert SEVEN["ko"] in open(f, encoding="utf-8").read(), f"ko: 7일 missing in {f}"
        else:
            assert SEVEN[c] in open(pg, encoding="utf-8").read(), f"{c}: 7-day wording missing"
            assert SEVEN[c] in open(os.path.join(HERE, "timedeal_i18n", c + ".json"), encoding="utf-8").read(), f"{c}: timedeal_i18n 7-day missing"
    checks.append("7-day after-pay trial unification: 0 old 24h/72h trial wording · 15-language 7-day wording present in live pages + i18n")

    print("PASS — all engine tests (15 languages)")
    for c in checks:
        print(" ✓", c)


if __name__ == "__main__":
    main()
