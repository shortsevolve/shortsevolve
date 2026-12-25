# 쇼츠 에볼브 (SHORTS EVOLVE)

병원·프랜차이즈 전담 17초 AI 광고 쇼츠 스튜디오의 공식 사이트 저장소입니다.

- 공식 홈페이지: https://shortsevolve.com/
- 모바일 링크 허브: https://shortsevolve.com/hub/
- 병원·클리닉 전담 페이지: https://shortsevolve.com/hospital/
- 프랜차이즈 본사 전담 페이지: https://shortsevolve.com/franchise/
- AI 검색·숏폼 백과사전(가이드): https://shortsevolve.com/guide/
- 영문 글로벌 페이지: https://shortsevolve.com/global/

## 모듈 상품 (A · B · C · D — 세팅 후 인계 · 월 대행 없음 · 부가세 별도)

| 라인 | 구성 | 금액 |
|---|---|---|
| A. 쇼츠 영상 | A-1 본편 2편 + 17초 서비스 1편 / A-2 본편 4편 + 30–33초 1편 / A-3 본편 6편 + 40–45초 1편 | 80만 / 160만 / 240만 원 |
| B. 5대 SNS 채널 | B-1 유튜브 · B-2 인스타 · B-3 틱톡 · B-4 페북 · B-5 스레드(또는 네이버 블로그) | 채널당 10만 원 · 5개 50만 원 |
| C. 웹·쇼룸 | C-1 홈페이지 30만 · C-2 외국어 10만 · C-3 국내 결제 10만 · C-4 해외 결제 10만 · C-5 모바일 명함 10만 · C-6 링크 허브 10만 | C-1·C-5·C-6 모두 50만 원 |
| D. 글로벌 5대 쇼핑몰 | D-1 아마존 · D-2 월마트 · D-3 알리바바 · D-4 라쿠텐 · D-5 쇼피 | 개당 10만 원 · 5개 50만 원 |

완전체 생태계(A-3 + B + C-1~C-6 + D) = 480만 원 (C 풀 옵션 140만 원 · 7개국어 쇼룸·GEO, D 글로벌 5대 쇼핑몰 50만 원).

C-1 구입 고객께는 원하시면 「실시간 라이브 방송」 연동 버튼(Google Meet 최대 100인 동시접속·방장 단독 송출)을 무료로 세팅합니다. 유튜브 구독자 50명 조건이 없어도 바로 라이브를 켤 수 있습니다.

## 백과사전 글 (검색엔진·AI 인용용)

| 글 | 주소 |
|---|---|
| 병원 개원 후 예약을 만드는 3단계 | /guide/hospital-opening-shorts.html |
| 프랜차이즈 가맹 문의가 계약이 안 되는 이유 | /guide/franchise-recruitment-shorts.html |
| AI가 병원을 추천하는 공식 홈페이지 조건 | /guide/ai-search-homepage.html |
| 제작 기준·비용·절차 총정리 (모듈 단가 A·B·C·D) | /guide/production-standard-price.html |

`sitemap.xml`·`robots.txt`로 검색엔진과 AI 크롤러에 공개되어 있습니다.

## 에볼브 게이트 (2트랙) — `/deals/`

- 글로벌 쇼룸 엔진: `deals/products.json`(한 회사 3~5개·최대 5개 슬롯 패키지 + 원테이블 로테이션) → `python3 deals/build_showroom.py` → 6개 국어 페이지(`/deals/en|ja|zh|es|fr|hi/`) · 활성 슬롯 한국어 랜딩(`/deals/{slug}/`) · `rotation.json` · 구글 쇼핑 피드(`feed.xml`·`feed-en.xml`).
- 템플릿·스키마: `deals/products.example.json` · `deals/products.schema.json` · 절차는 `deals/ENGINE.md`, 회귀 테스트는 `python3 deals/test_engine.py`.
- 현재 `mode: standby`(상품 0 · `/deals/` noindex) — 첫 상품 확정 시 `deals/ENGINE.md` 절차대로 live 전환.
