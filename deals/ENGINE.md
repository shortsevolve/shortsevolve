# 에볼브 게이트(2트랙) 글로벌 쇼룸 엔진 v3.0 — 상품 탑승 매뉴얼

`deals/products.json` 하나로 **한 회사(브랜드)의 상품 3~5개(최대 5개) 패키지**와
**원테이블 로테이션**을 15개국어 쇼룸으로 즉시 변환하는 엔진입니다.
(한국어 메인 `/deals/` + 외국어 14개 자동 생성 페이지 = `en, ja, zh, es, fr, hi, de, ar, pt, it, th, id, vi, nl` · 아랍어 `ar`는 RTL)

## 구성 파일

| 파일 | 역할 |
|---|---|
| `deals/products.json` | 지금 라이브에 쓰는 데이터. 현재는 `mode: "standby"`, 슬롯 01~05 전부 자리 표시(준비 중). |
| `deals/products.example.json` | 한 회사 4개 상품 패키지 + 로테이션 템플릿(자리 표시용 예시, 실제 상품 아님). 복사해서 씁니다. |
| `deals/products.schema.json` | 위 JSON의 구조 정의(JSON Schema 2020-12). |
| `deals/build_showroom.py` | 변환 엔진(v3.0 · 에메랄드·골드 글래스 아틀리에 럭셔리 부티크 1+4 쇼룸 · 20초 CF 글래스 베젤 뷰어 · 3·4·5 묶음 혜택 · FAQ 아코디언 · 15개국어 · 아랍어 RTL · 한국어 메인까지 자동 생성). `python3 deals/build_showroom.py` 로 실행. |
| `deals/test_engine.py` | 엔진 격리 테스트(임시 폴더에서 3개·5개 패키지, 초과 슬롯 오류 등 검증 — 라이브 파일 무변경). |
| `deals/rotation.json` | 엔진이 만드는 로테이션 목록(런타임에서 읽을 수 있음). |
| `deals/feed.xml` · `feed-en.xml` | 구글 판매자 센터용 KRW / USD 상품 피드. |
| `deals/index.html` | 한국어 메인 쇼룸 페이지 — 엔진이 `products.json` 에서 14개 외국어 페이지와 함께 자동 생성(v3.0). |
| `deals/{en,ja,zh,es,fr,hi,de,ar,pt,it,th,id,vi,nl}/index.html` | 외국어 14개 쇼룸 페이지(한국어 메인 `/deals/` 와 합쳐 15개국어). `ar`만 `dir="rtl"`. |
| `deals/{slug}/index.html` | **live 모드에서 active 상품만** 생성되는 한국어 상품 랜딩(피드의 `link` 도착지). |

## 상품 탑승 절차 (월요일 1호 패키지 확정 시)

1. `deals/products.example.json` 을 `deals/products.json` 으로 복사하거나 기존 파일을 수정한다.
2. 아래 값을 채운다.
   - `package`: `company_id`, `company_name`(한글), `company_name_en`, `logo`, `country`, `max_products: 5`
   - `slots`: 그 회사의 **상품 3~5개 (최대 5개)**. 슬롯마다
     - `slot` 1~5, `id`(예: `SLOT-01` 또는 자체 SKU), `slug`(URL용 영문 소문자·하이픈, 예약어 `en/ja/zh/es/fr/hi/de/ar/pt/it/th/id/vi/ko/partner/privacy/terms/assets` 불가)
     - `active: true`, `brand`, `gtin`(있으면), `availability` (`in stock` / `preorder` / `out of stock` / `backorder`)
     - `price_krw`, `price_usd` (둘 다 0보다 커야 함 — 한국어 외 13개 국어 페이지는 USD로 표시)
     - `global_shipping: true` 인 슬롯만 USD 피드(`feed-en.xml`)에 들어감
     - `image` (절대 URL), `video` (`enabled: true` + `url` + `poster` + `duration_iso`)
     - `i18n`: `ko, en, ja, zh, es, fr, hi, de, ar, pt, it, th, id, vi` 15개 언어 각각 `title`·`line`
   - `rotation`: `enabled: true`, `order`(슬러 slug 3~5개, 노출 순서), `interval_days`(보통 1), `start_date`(ISO, 예: `2026-12-22T09:00:00+09:00`)
3. `mode` 를 `"live"` 로 바꾼다.
4. 실행:
   ```
   python3 deals/build_showroom.py
   ```
   - 경고(`WARN:`)가 나오면 내용을 확인한다. 슬롯 6개 이상·15개 언어 누락·가격 0 등은 오류로 멈춘다.
5. 결과 확인:
   - 13개 국어 페이지: `deals/{en,ja,zh,es,fr,hi,de,ar,pt,it,th,id,vi}/index.html` — `active` 슬롯 카드, `Product`/`VideoObject` JSON-LD, `index, follow` 로 전환됨
   - 한국어 상품 랜딩: `deals/{slug}/index.html` (active 슬롯만)
   - 피드: `deals/feed.xml` (KRW, active 전부), `deals/feed-en.xml` (USD, `global_shipping` 인 active)
   - `deals/rotation.json`
6. **한국어 메인 `/deals/index.html` 도 v3.0부터 엔진이 자동 생성한다.** `products.json` 의 슬롯(i18n `ko`)에서 `F` 객체·신청 옵션·모드(noindex/index)가 그대로 반영되고, 13개 국어 페이지와 같은 디자인 토큰(CARD_CSS · 글래스 CF 뷰어 · 신뢰 바 · FAQ · 제휴 배너)을 공유한다. 히어로/FAQ 문구 같은 고정 카피만 `KO_MAIN_TEMPLATE` 에 있다.
7. 배포: `git add -A && git commit && git push` → GitHub Pages 반영 확인 → `sitemap.xml` 의 `lastmod` 갱신 및 `/deals/`·`/deals/{slug}/` URL 추가(라이브 전환 시) → IndexNow 재제출.

## standby 규칙 (지금 상태)

- `mode: "standby"` 인 동안: 모든 쇼룸 페이지 `noindex, nofollow`, 상품 JSON-LD 0건, 피드 항목 0건, 한국어 상품 랜딩 생성 0건.
- `active: true` 슬롯이 있어도 `mode` 가 `standby` 면 피드·상품 랜딩은 나가지 않는다(실수 게시 방지).
- 실제 상품으로 오인될 가짜 상품(타사 브랜드·상품명·사진)을 넣지 않는다. 자리 표시 문구만 둔다.

## 원클릭 구매 연결 (`buy_url`)

향후 입점(제휴) 브랜드 상품이 들어오면 문의·예약만 남기지 않고 **브랜드 공식 결제 링크로 바로 보내는 원클릭 구매 버튼**을 상품 카드에 바로 얹을 수 있습니다.

| 어디에 | 어떻게 |
|---|---|
| `products.json` → `slots[]` | `"buy_url": "https://smartstore.naver.com/..."` (https만 허용 · 스마트스토어·자사몰·브랜드 체크아웃·PayPal 결제 링크 모두 가능) |
| 15개국어 상품 카드 (`deals/{en…nl}/`) + 한국어 상품 랜딩 (`deals/{slug}/`) | `buy_url`이 있으면 카드 CTA가 `<a class="btn btn-buy" href="buy_url" target="_blank">` + 그 언어의 "바로 구매" 문구(`UI_EXTRA[code].badge_buy`)로 바뀝니다. |
| 한국어 메인 `/deals/` (1+4 게이트 뷰어) | `F[slot].buyUrl`에 실려 `바로 구매하기` 클릭 → `window.location.href = buyUrl` (기존 동작). |
| 우선순위 | ① `buy_url` 있으면 바로 구매 링크 → ② 없고 `payment.global_mode == "paypal"` + `paypal_merchant_id`면 해외 언어 페이지에 PayPal 결제 버튼 → ③ 둘 다 없으면 0원 예약(오픈 알림) 모달. |
| 검증 | `validate()` — `buy_url`이 비어 있지 않은데 `https://`가 아니면 ValidationError로 빌드 중단. |

- 스마트스토어: 상품 URL을 그대로 넣습니다. (예: `https://smartstore.naver.com/브랜드/products/1234567890`)
- PayPal: 상품별 결제 링크(PayPal Payment Link / `paypal.me` 금액 링크 / `_xclick` URL)를 그대로 넣으면 됩니다. 전역 `global_mode="paypal"` 자동 버튼(금액=상품 `price_usd`)과는 독립적으로 상품 단위 지정이 가능합니다.
- `buy_url`이 없는 상품은 지금 기존 동작(예약 모달 · PayPal 자동 버튼)을 그대로 유지합니다.

## 결제 설정

- `deals/products.json` 의 `payment.domestic_mode` / `global_mode` (`reservation_0won` = 예약만, `paypal` = PayPal USD 버튼).
- 계좌·PayPal Merchant ID·환불 기간 등은 `config/payment-config.js` 에 있다(빌더 `/builder/`, `/global/` · `/global/showroom/` 도 같은 파일을 읽음).
- 해외 언어 페이지의 PayPal 버튼은 `global_mode: "paypal"` + `paypal_merchant_id` 일 때만 생성된다.

## 1호 72시간 타임딜 레이어 (timedeal)

`products.json` 에 `timedeal.enabled: true` 를 넣으면 `build_showroom.py` 가 일반 1+4 쇼룸 대신 **타임딜 전용 페이지**를 15개국어(한국어 `/deals/` + 13개 언어 + 한국어 상품 랜딩 `/deals/{slug}/`)로 생성합니다.

- `timedeal`: `enabled`, `indexable`(검색 개방 플래그 — `false` 이면 15개국어 `noindex, nofollow` 유지), `starts_at`·`ends_at`(ISO +09:00, 72시간 카운트다운), `days`(1·2·3일차 `revisions`·`delivery_hours`), `tiers`(선착순 구간 `from`·`to`·`count`·`perks` 토큰 `base`/`logo`/`posts`), `bank.account`, `business_number`
- `timedeal_i18n/{ko,en,ja,zh,es,fr,hi,de,ar,pt,it,th,id,vi}.json`: 페이지 문구 81키(히어로·상품·타이머·기간별·구간별·입금·FAQ 4문·신청 모달). 구간 사은품 문구는 `tiers[].perks` 토큰과 `perk_*` 문구를 조합하므로 구간·인원이 바뀌면 `products.json` 의 `tiers` 만 고치면 됩니다.
- 상품 카드 이미지: `deals/assets/starter-time-deal.jpg` (1200×630) · 2호 `deals/assets/showroom-72h-deal.jpg` (1200×630)
- 타이머·기간별 진행 표시·계좌번호 원터치 복사·신청 모달(flowform `shortsevolve.ai@gmail.com`)·3단계 테마·아랍어 RTL은 생성 페이지에 포함됩니다.
- **2호 상품(SE-TD-02 · `showroom-72h`)**: `slots`에 2번째 active 슬롯(C 블록 15개국어 AI 웹 쇼룸 · 150,000원/$110 · 72시간 먼저 써 보고 결제)을 두면 15개국어 메인 페이지에 2호 섹션(`#deal2`)이 함께 생성되고, `feed.xml`·`feed-en.xml`에 2 item이 나갑니다. 2호 슬롯은 `render_showroom_slot_page`로 한국어 전용 랜딩(`/deals/showroom-72h/`)이 생성됩니다. 2호 문구는 `timedeal_i18n/{code}.json`의 `p2` 키에 있습니다. (2026-12-24: 3호 로고 상품 슬롯 제거 — 1호 사은품의 `3색 로고 + 5초 3D 모션` 설명은 그대로 유지)
- **예약 폼 잠금**: `TD.hold || phase !== 'live'`(09:00 오픈 전 `before` · `12-26 09:00` 이후 `ended` · `hold`)이면 `openModal()`과 제출 핸들러가 모두 차단되고 잠금 안내 패널(`#tdPanelNotice` · `#td2PanelNotice`)을 보여 줍니다. 안내 문구는 `timedeal_i18n/{code}.json`의 `lock_*` 키.

## 테스트

```
python3 deals/test_engine.py
```

임시 폴더에서 3개 상품 패키지 · 5개 상품 패키지 · 슬롯 6개 오류 · 따옴표 포함 상품명 · 로테이션 매니페스트를 검증한다.
