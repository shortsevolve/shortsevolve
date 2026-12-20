#!/usr/bin/env python3
"""Isolated regression test for deals/build_showroom.py (v2.1).

Copies the engine + example data into a temp directory and verifies:
  * standby build  -> noindex everywhere, 0 feed items, 0 Korean slot pages
  * live 3-product package  -> 3 cards per language page, JSON-LD, KRW feed, active Korean pages, index,follow
  * live 5-product package  -> 5 cards per language page (max)
  * 6 slots                 -> ValidationError (max 5)
  * live with 0 active      -> ValidationError
  * apostrophe in title     -> escaped data-reserve (no inline onclick breakage)
  * rotation manifest + validation

Run:  python3 deals/test_engine.py   (does not touch live files)
"""
import copy, json, os, shutil, subprocess, sys, tempfile, re

HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.join(HERE, "build_showroom.py")
EXAMPLE = os.path.join(HERE, "products.example.json")
LANGS = ["en", "ja", "zh", "es", "fr", "hi"]
ALL = ["ko"] + LANGS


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
                                     if os.path.isdir(os.path.join(tmp, d)) and d not in LANGS)
        res["files"] = {c: rd(os.path.join(c, "index.html")) for c in LANGS}
        res["feed_kr"] = rd("feed.xml")
        res["feed_en"] = rd("feed-en.xml")
        res["rotation"] = json.loads(rd("rotation.json"))
        res["slot_pages"] = {d: rd(os.path.join(d, "index.html")) for d in res["ko_slot_dirs"]}
        res["tmp"] = tmp
        return res
    except Exception:
        shutil.rmtree(tmp, ignore_errors=True)
        raise


def main():
    example = json.load(open(EXAMPLE, encoding="utf-8"))
    checks = []

    # 1) standby example
    r = run_case("standby-example", example)
    for c in LANGS:
        assert 'content="noindex, nofollow"' in r["files"][c], f"{c}: standby must stay noindex"
        assert '"@type": "Product"' not in r["files"][c], f"{c}: standby must not emit Product JSON-LD"
        assert r["files"][c].count('class="card"') == 4, f"{c}: example has 4 standby cards"
        assert r["files"][c].count('class="gate-tab"') == 4, f"{c}: example has 4 gate tabs"
        assert 'id="gateTabs"' in r["files"][c], f"{c}: gate tab bar missing"
    assert "<item>" not in r["feed_kr"] and "<item>" not in r["feed_en"], "standby feed must be empty"
    assert r["ko_slot_dirs"] == [], "standby must not generate slot pages"
    assert r["rotation"]["mode"] == "standby"
    checks.append("standby example: noindex 6 pages · 0 JSON-LD · 0 feed items · 0 slot pages")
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
    assert r["feed_kr"].count("<item>") == 3
    assert r["feed_en"].count("<item>") == 1 and "9.90 USD" in r["feed_en"], "USD feed = global_shipping only"
    assert "<g:availability>in_stock</g:availability>" in r["feed_kr"], "Google availability must be in_stock"
    assert "<link>https://shortsevolve.com/deals/test-product-1/</link>" in r["feed_kr"]
    for slug in ("test-product-1", "test-product-2", "test-product-3"):
        pg = r["slot_pages"][slug]
        assert '"@type": "Product"' in pg and '"priceCurrency": "KRW"' in pg
        assert 'content="index, follow"' in pg
        assert f'https://shortsevolve.com/deals/{slug}/' in pg
    rot = r["rotation"]
    assert rot["rotation"]["enabled"] is True and rot["rotation"]["order"] == ["test-product-1", "test-product-2", "test-product-3"]
    assert rot["slots"][0]["active"] is True and rot["slots"][0]["slug"] == "test-product-1"
    checks.append("live 3-product package: 3 cards × 6 languages · 3 KRW feed items · 1 USD feed item · 3 Korean landing pages · index,follow · rotation.json")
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
    checks.append("live 5-product package (max): 5 cards × 6 languages · 5 KRW feed items · 5 Korean landing pages")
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

    print("PASS — all engine tests")
    for c in checks:
        print(" ✓", c)


if __name__ == "__main__":
    main()
