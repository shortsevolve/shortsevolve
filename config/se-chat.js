/* Shorts Evolve — 상담 안내 챗봇 + Tawk.to 실시간 1:1 채팅 (se-chat.js)
   적용: / , /card/ , /cube/ , /deals/ (14개국어) , /deals/partner/ , /builder/ , /hospital/
   - 1차: 페이지 맥락별 버튼형 즉답 챗봇
   - 2차: '담당자 실시간 1:1 채팅' → Tawk.to 위젯 (기본 런처는 숨김)
*/
(function () {
  'use strict';
  if (window.__SE_CHAT_INIT__) return;
  window.__SE_CHAT_INIT__ = true;

  var TAWK_SRC = 'https://embed.tawk.to/6b2a077b7b432743c37d7948/1kae2qfbf';

  /* ── 맥락 · 톤 · 언어 판별 ─────────────────────────────── */
  var PATH = (location.pathname || '/').toLowerCase();
  var CTX = 'general';
  if (/\/deals\/partner\//.test(PATH)) CTX = 'partner';
  else if (/\/builder\//.test(PATH)) CTX = 'builder';
  else if (/^\/deals(\/(ar|de|en|es|fr|hi|id|it|ja|pt|th|vi|zh))?(\/|$)/.test(PATH)) CTX = 'deals';
  else if (/^\/card(\/|$)/.test(PATH)) CTX = 'card';
  else if (/^\/cube(\/|$)/.test(PATH)) CTX = 'cube';
  else if (/^\/hospital(\/|$)/.test(PATH)) CTX = 'hospital';
  else if (PATH === '/' || PATH === '/index.html') CTX = 'home';
  var TONE = (CTX === 'home' || CTX === 'cube') ? 'lux' : 'full';

  var SUPPORTED_LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi'];
  function getLang() {
    var l = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase().replace(/_/g, '-');
    var p = l.split('-')[0];
    return SUPPORTED_LANGS.indexOf(p) > -1 ? p : 'en';
  }
  var LANG = getLang();

  /* ── 문구 사전 (ko / en) ──────────────────────────────── */
  var GEN_PRICE_KO =
    '<b>모듈형 패키지 — 필요한 단계만 골라 담습니다</b><br>' +
    '• <b>A · 영상</b> — A-1 80만 원(본편 2편 + 17초 1편) / A-2 160만 원 / A-3 240만 원<br>' +
    '• <b>B · 5채널 확산</b> — 채널당 10만 원 (5개 모두 50만 원)<br>' +
    '• <b>C · 14개국어 쇼룸·GEO</b> — C-1 30만 원부터 · C 풀 옵션 130만 원<br>' +
    '• <b>D · 글로벌 쇼핑몰</b> — 몰당 10만 원 (5대 몰 50만 원)<br>' +
    '• <b>A·B·C·D 완전체 470만 원($3,460)</b> · 부가세 별도 · 세팅 후 인계(월 대행 없음)<br>' +
    '• C 풀 옵션에는 63초 기업 마스터 쇼릴 + 전용 로고 + 5초 3D 모션 로고를 선물로 드립니다.';
  var GEN_SAMPLE_KO =
    '• 담당자 성함·연락처·이메일과 원하시는 콘셉트를 남겨 주시면 <b>귀사 맞춤 17초 샘플 1편을 무료</b>로 제작해 드립니다.<br>' +
    '• 샘플에는 Shorts Evolve 엔드마크가 포함되며, 포트폴리오 게시·홍보 활용에 동의해 주시면 됩니다.<br>' +
    '• 무료 샘플에는 무료 수정이 포함되지 않으며, 샘플 제작만으로 비용이 청구되지 않습니다.<br>' +
    '• 로고·사진 2~3장이면 촬영 없이 제작하고, 14개국어 자막이 기본 포함됩니다.';
  var GEN_REV_KO =
    '• <b>수정</b> — 합의된 기획 범위(자막·컷·속도·색감) 안의 수정은 <b>기본 2회 무료</b>, 3회차부터는 회당 비용이 발생합니다. 기획 전면 변경·재촬영·현장 방문은 별도 견적입니다.<br>' +
    '• <b>납품</b> — 완성본은 <b>검수·승인 후 납품</b>합니다. 대금 완납 시 계약한 채널·목적·기간 범위에서 상업적 사용권이 고객님께 귀속됩니다.<br>' +
    '• <b>규격</b> — 17초 서비스 1편 · 본편 22~25초 · 14개국어 자막 기본 포함. 제작 기간은 상담에서 일정표로 확정합니다.<br>' +
    '• 무료 17초 샘플에는 무료 수정이 포함되지 않습니다.';
  var GEN_LIVE_KO =
    '담당자 실시간 1:1 채팅으로 연결합니다. 잠시만 기다려 주세요.<br>지금 담당자가 자리하지 않으면 이메일 주소를 함께 남겨 주시면 확인 후 바로 답변드립니다.';

  var GEN_PRICE_EN =
    '<b>Modular packages — pick only the stages you need</b><br>' +
    '• <b>A · Video</b> — A-1 800,000 KRW (2 main cuts + one 17s cut) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>' +
    '• <b>B · 5-channel rollout</b> — 100,000 KRW per channel (all 5: 500,000 KRW)<br>' +
    '• <b>C · 14-language GEO showroom</b> — from 300,000 KRW · full C option 1,300,000 KRW<br>' +
    '• <b>D · Global marketplaces</b> — 100,000 KRW per marketplace (5 marketplaces: 500,000 KRW)<br>' +
    '• <b>A+B+C+D complete package 4,700,000 KRW ($3,460)</b> · VAT excluded · setup &amp; handover (no monthly retainer)<br>' +
    '• Full C includes a 63-second master showreel + custom logo + 5s 3D motion logo as a gift.';
  var GEN_SAMPLE_EN =
    '• Leave your name, phone, email and the concept you want — we make <b>one 17-second sample for your brand, free</b>.<br>' +
    '• Free samples include the Shorts Evolve endmark; portfolio/highlight use consent is required.<br>' +
    '• Free samples do not include free revisions, and nothing is charged for the sample itself.<br>' +
    '• Built from 2–3 photos or a logo — no shooting — with 14-language subtitles included.';
  var GEN_REV_EN =
    '• <b>Revisions</b> — within the agreed scope (subtitles, cuts, pace, color): <b>2 free revisions</b>; from the 3rd, a per-round fee applies. Full concept changes, reshoots and on-site shoots are quoted separately.<br>' +
    '• <b>Delivery</b> — final videos are delivered after review and approval. On full payment, commercial usage rights belong to you within the agreed channels, purpose and term.<br>' +
    '• <b>Spec</b> — 17-second service cut · main cuts 22–25s · 14-language subtitles included. Schedule confirmed in consultation.<br>' +
    '• Free 17-second samples do not include free revisions.';
  var GEN_LIVE_EN =
    'Connecting you to live 1:1 chat with our team. One moment please.<br>If no one is available right now, leave your email address and we will reply as soon as we check.';

  function genKo(fab) {
    return {
      fab: fab || '실시간 채팅',
      title: '상담 안내',
      greet: '안녕하세요, 쇼츠 에볼브 제작총괄팀입니다.<br>궁금하신 항목을 선택해 주시면 바로 안내해 드립니다.',
      foot: '안내 챗봇 · 담당자 실시간 1:1 채팅 연결',
      other: '다른 질문 선택',
      close: '상담 안내 닫기',
      items: [
        { q: '가격·패키지 안내', a: GEN_PRICE_KO, act: [{ label: '무료 17초 시안 신청서 열기 →', act: 'consult' }, { label: '전체 가격표 보기 →', href: '/cube/' }] },
        { q: '무료 17초 시안 신청', a: GEN_SAMPLE_KO, act: [{ label: '무료 17초 시안 신청서 열기 →', act: 'consult' }] },
        { q: '수정·납품 기준', a: GEN_REV_KO, act: [{ label: '제작 표준·가격 안내 보기 →', href: '/guide/production-standard-price.html' }] },
        { q: '담당자 실시간 1:1 채팅 연결', live: true, a: GEN_LIVE_KO }
      ]
    };
  }
  function genEn(fab) {
    return {
      fab: fab || 'Help & chat',
      title: 'Quick help',
      greet: 'Hello — this is the Shorts Evolve production team.<br>Pick a question below for an instant answer.',
      foot: 'Help bot · Live 1:1 chat available',
      other: 'Choose another question',
      close: 'Close help',
      items: [
        { q: 'Pricing & packages', a: GEN_PRICE_EN, act: [{ label: 'Open free 17s sample form →', act: 'consult' }, { label: 'See full price list →', href: '/cube/' }] },
        { q: 'Free 17-second sample', a: GEN_SAMPLE_EN, act: [{ label: 'Open free 17s sample form →', act: 'consult' }] },
        { q: 'Revision & delivery policy', a: GEN_REV_EN, act: [{ label: 'Production standard & pricing guide →', href: '/guide/production-standard-price.html' }] },
        { q: 'Live 1:1 chat with our team', live: true, a: GEN_LIVE_EN }
      ]
    };
  }

  var KO = {
    general: genKo(),

    home: genKo(),

    cube: (function () {
      var c = genKo();
      c.items[0].act = [{ label: '가격표 자세히 보기 →', act: 'scrollBlocks' }, { label: '무료 17초 시안 신청서 열기 →', act: 'consult' }];
      return c;
    })(),

    card: genKo(),

    hospital: (function () {
      var c = genKo();
      c.items[0].a =
        '<b>병원·클리닉 17~25초 전문 스튜디오 — 모듈형 패키지</b><br>' +
        '• <b>A · 영상</b> — A-1 80만 원(본편 2편 + 17초 1편) / A-2 160만 원 / A-3 240만 원<br>' +
        '• <b>B · 5대 SNS 채널</b> — 채널당 10만 원 (5개 모두 50만 원)<br>' +
        '• <b>C · 14개국어 쇼룸·GEO</b> — C-1 30만 원부터 · C 풀 옵션 130만 원<br>' +
        '• <b>D · 글로벌 쇼핑몰</b> — 몰당 10만 원 (5대 몰 50만 원)<br>' +
        '• <b>A·B·C·D 완전체 470만 원($3,460)</b> · 부가세 별도 · 세팅 후 인계(월 대행 없음)';
      c.items[1].a =
        '• 담당자 성함·휴대폰·이메일 3가지만 남겨 주시면 확인 후 <b>귀원 맞춤 17초 샘플 1편을 무료</b>로 제작해 드립니다.<br>' +
        '• 원장님 얼굴·병원 이름·진료과목을 반영하며, 촬영·배우·스튜디오 없이 제작합니다.<br>' +
        '• 의료법상 제한되는 표현은 처음부터 쓰지 않고, 원고·영상은 병원 확인·승인 후 확정합니다.<br>' +
        '• 개원 3~4주 전에 샘플을 만들고 개원일에 맞춰 5대 SNS 채널에 배포하는 일정이 가장 안정적입니다.';
      c.items[1].act = [{ label: '병원 무료 17초 샘플 신청서 열기 →', act: 'consult' }];
      c.items[2].a =
        '• <b>확인·승인</b> — 원고와 영상은 병원의 확인·승인을 거쳐 확정합니다. 의료광고 사전심의 대상 여부와 절차는 병원·심의위원회 기준을 따릅니다.<br>' +
        '• <b>수정</b> — 합의된 기획 범위(자막·컷·속도·색감) 안의 수정은 기본 2회 무료, 3회차부터는 회당 비용이 발생합니다. 기획 전면 변경·재촬영은 별도 견적입니다.<br>' +
        '• <b>납품</b> — 검수·승인 후 납품하며, 대금 완납 시 계약한 채널·목적·기간 범위에서 상업적 사용권이 고객님께 귀속됩니다.<br>' +
        '• 의료법상 제한되는 표현은 처음부터 쓰지 않습니다.';
      return c;
    })(),

    deals: {
      fab: '실시간 채팅',
      title: '상담 안내',
      greet: '안녕하세요, 쇼츠 에볼브 제작총괄팀입니다.<br>무료 예약·가격·제작 기준을 바로 안내해 드립니다.',
      foot: '안내 챗봇 · 담당자 실시간 1:1 채팅 연결',
      other: '다른 질문 선택',
      close: '상담 안내 닫기',
      items: [
        {
          q: '가격·패키지 안내',
          a:
            '<b>지금 이 페이지 — 에볼브 게이트 1호 무료 예약</b><br>' +
            '• 7개국어 디지털 명함 + 5링크 통합 링크허브 1+1 스타터 — 타임딜 <b>99,000원</b>(부가세 별도 · 해외 US$75)<br>' +
            '• <b>선결제 0원</b> · 선착순 100명 무료 예약 (1~30번 얼리버드: 전용 로고 + 5초 3D 모션 로고 무료)<br>' +
            '• 예약 순서대로 이메일로 제작·결제 안내 — 결제 전에는 0원입니다.<br><br>' +
            '<b>정식 대행 패키지 (모듈형)</b><br>' +
            '• A-1 80만 원부터 · B 채널당 10만 원 · C-1 30만 원부터 · C 풀 130만 원 · D 몰당 10만 원 · 완전체 470만 원',
          act: [{ label: '무료 예약 신청서 열기 →', act: 'deals' }, { label: '전체 가격표 보기 →', href: '/cube/' }]
        },
        {
          q: '무료 17초 시안 신청',
          a:
            '• 쇼츠 에볼브 대행 라인의 <b>무료 17초 맞춤 샘플 1편</b>은 담당자 성함·연락처·이메일과 원하시는 콘셉트를 남겨 주시면 제작해 드립니다.<br>' +
            '• 샘플에는 Shorts Evolve 엔드마크가 포함되며, 포트폴리오 게시·홍보 활용에 동의해 주시면 됩니다.<br>' +
            '• 무료 샘플에는 무료 수정이 포함되지 않으며, 샘플 제작만으로 비용이 청구되지 않습니다.<br>' +
            '• 이 페이지의 무료 예약(선결제 0원)은 7개국어 디지털 명함 + 링크허브 스타터 대상입니다.',
          act: [{ label: '무료 예약 신청서 열기 →', act: 'deals' }, { label: '쇼츠 에볼브 상담 신청 →', href: '/' }]
        },
        {
          q: '수정·납품 기준',
          a:
            '• <b>쇼룸 스타터</b> — 결과물 전달 전에는 전액 환불이 가능합니다. 전달 후에는 잘못된 링크 수정과 당사 제작 오탈자를 수정 3회 차감 없이 무상으로 고쳐 드립니다.<br>' +
            '• <b>영상 대행</b> — 합의된 기획 범위(자막·컷·속도·색감) 안의 수정은 기본 2회 무료, 3회차부터는 회당 비용이 발생합니다. 기획 전면 변경·재촬영은 별도 견적입니다.<br>' +
            '• 완성본은 검수·승인 후 납품하며, 대금 완납 시 계약한 채널·목적·기간 범위에서 상업적 사용권이 고객님께 귀속됩니다.',
          act: [{ label: '자주 묻는 질문 보기 →', act: 'scrollFaqDeals' }]
        },
        { q: '담당자 실시간 1:1 채팅 연결', live: true, a: GEN_LIVE_KO }
      ]
    },

    partner: {
      fab: '입점 상담',
      title: '제휴사 입점 안내',
      greet: '안녕하세요, 쇼츠 에볼브 제휴사 입점 담당팀입니다.<br>입점 조건·혜택·신청 방법을 바로 안내해 드립니다.',
      foot: '안내 챗봇 · 담당자 실시간 1:1 채팅 연결',
      other: '다른 질문 선택',
      close: '입점 안내 닫기',
      items: [
        {
          q: '입점 조건 (선매입 없음 · 직배송)',
          a:
            '• <b>선납금·월 이용료·입점비 0원</b>, 위탁수수료 구조 없음 — 안 팔리면 0원입니다.<br>' +
            '• 결제·주문은 에볼브 게이트 <b>14개국어 쇼룸</b>에서 받고, 해외 배송은 각국 현지 제휴사가 <b>직접 발송(직배송)</b>합니다. 국내 상품은 국내 물류로 바로 배송합니다(배송비 기본 3,000원 고객 부담).<br>' +
            '• 공급 단가는 제조사 직계약으로 정하고, 구매확정일 기준 <b>월 2회 정산</b>(당월 25일·익월 10일)합니다.<br>' +
            '• 공급 단가·정산·배송비·반품·계약 세부 조건은 접수 후 이메일로 협의해 별도 직계약을 체결합니다.',
          act: [{ label: '입점 조건 자세히 보기 →', act: 'scrollGate' }]
        },
        {
          q: '14개국어 쇼룸 · 영상 혜택',
          a:
            '• <b>14개국어 GEO 쇼룸</b>에 제품 3~5개를 한 패키지로 올려 <b>24시간 원테이블 순환</b>으로 집중 소개합니다.<br>' +
            '• 선정 파트너사에는 <b>17초 맞춤 영상 무료 지원 + 5채널 배포</b>, <b>구글 쇼핑 무료 목록(상품 피드)</b> 등록까지 진행합니다.<br>' +
            '• 쇼룸 세팅은 <b>5일 안에 운영법까지 인계</b>합니다. (홈페이지 30만 원 · 영상 2편 + 17초 샘플 80만 원)',
          act: [{ label: '쇼룸 샘플 보기 →', href: '/deals/' }]
        },
        {
          q: '5칸 간편 입점 신청 안내',
          a:
            '• <b>사업자등록번호·Tax ID 인증</b> 후 <b>회사명 · 연락처 · 이메일 · 대표 상품(또는 홈페이지 주소)</b> 4칸, 총 <b>5칸</b>과 동의 체크 하나면 접수 끝 — 10초면 됩니다.<br>' +
            '• 공급 단가·제품 원본 사진·정산 계좌는 접수 후 이메일로 주고받습니다.<br>' +
            '• 접수 후 2~3일 심사하여 선정되면 이메일·전화로 연락드립니다.',
          act: [{ label: '5칸 입점 신청서 열기 →', act: 'partner' }]
        },
        { q: '담당자 실시간 1:1 채팅 연결', live: true, a: GEN_LIVE_KO }
      ]
    },

    builder: {
      fab: '도움말',
      title: '넥스트 에볼브 도움말',
      greet: '넥스트 에볼브 진행 중 막히신 부분을 바로 도와드립니다.<br>어느 단계에서 막히셨나요?',
      foot: '안내 챗봇 · 담당자 실시간 1:1 질문 연결',
      other: '다른 질문 선택',
      close: '도움말 닫기',
      items: [
        {
          q: 'A(영상 프롬프트) 막힘 해결',
          a:
            '• <b>①</b> STEP 1에 브랜드·상품명을 넣고 [0–5초 훅 무료 체험 →]를 누르면 STEP 2에 훅 프롬프트가 나옵니다. [복사하기]를 누르세요.<br>' +
            '• <b>②</b> 캡컷·컷 같은 편집 앱이나 영상 생성 툴의 입력 칸에 그대로 붙여넣습니다. 내 로고(투명 배경 PNG)·상품 사진을 함께 첨부하면 브랜드에 맞는 장면이 나옵니다.<br>' +
            '• <b>③</b> 6–17초 본편 프롬프트·검수표는 A 블록(편당 4만 원) 결제 후 열립니다.<br>' +
            '• A 탭의 「영상 만드는 4단계 안내」를 펼치면 순서대로 확인할 수 있습니다.',
          act: [{ label: 'A 큐브 열기 →', act: 'builderA' }]
        },
        {
          q: 'B(5채널) · D(5대 몰) 진행 막힘 해결',
          a:
            '• <b>B · 5채널</b> — 최적화할 채널을 체크하면 1번 유튜브 맛보기가 무료로 열립니다. 나머지 4채널 직통 링크·칸별 복사 자판기·세팅 템플릿은 채널당 1만 원 결제 후 열립니다.<br>' +
            '• <b>D · 5대 몰</b> — 입점할 몰을 체크하면 1번 아마존 US 맛보기가 무료로 열립니다. 나머지 4대 몰 직통 링크·서류 체크리스트는 몰당 1만 원(5대 몰 전체 5만 원) 결제 후 열립니다.<br>' +
            '• 체크하기 전에는 결과 칸이 비어 있습니다. 먼저 채널·몰을 체크해 주세요.',
          act: [{ label: 'B 큐브 열기 →', act: 'builderB' }, { label: 'D 큐브 열기 →', act: 'builderD' }]
        },
        {
          q: 'C(쇼룸 생성) · 다운로드 막힘 해결',
          a:
            '• 6칸을 채우면 오른쪽 <b>14개국어 쇼룸 미리보기</b>가 실시간으로 만들어집니다. 비어 있으면 STEP 1의 6칸(브랜드·상품·가격 등)을 먼저 채워 주세요.<br>' +
            '• <b>7일 무료 체험</b>은 [7일 무료 체험 링크 신청]으로 전용 임시 링크를 이메일로 받습니다.<br>' +
            '• <b>원본 HTML 다운로드·전체 코드 복사</b>는 C 블록(13만 원) 확정·입금 후 100% 열립니다. 체험 기간에는 미리보기·1절·GEO 구조만 열립니다.<br>' +
            '• 이미지가 안 보이면 사진 파일이 아니라 <b>이미지 주소(URL)</b>를 넣어 주세요.',
          act: [{ label: 'C 큐브 열기 →', act: 'builderC' }]
        },
        {
          q: '담당자 1:1 질문',
          a: '막히신 단계와 이메일을 함께 남겨 주시면 확인 후 바로 답변드립니다.<br>아래 버튼을 누르면 담당자 1:1 실시간 채팅이 열립니다.',
          act: [{ label: '담당자 1:1 질문 시작 →', act: 'tawk', primary: true }]
        }
      ]
    }
  };

  var EN = {
    general: genEn(),
    home: genEn(),
    cube: (function () {
      var c = genEn();
      c.items[0].act = [{ label: 'See price table →', act: 'scrollBlocks' }, { label: 'Open free 17s sample form →', act: 'consult' }];
      return c;
    })(),
    card: genEn(),
    hospital: (function () {
      var c = genEn();
      c.items[1].a =
        '• Leave your name, phone and email — we make <b>one free 17-second sample</b> for your clinic.<br>' +
        '• We add the director, clinic name and specialty; no shooting, actors or studio needed.<br>' +
        '• We never use expressions restricted by medical advertising law; scripts and videos are confirmed with the clinic before finalizing.<br>' +
        '• Most stable schedule: build the sample 3–4 weeks before opening and distribute to 5 social channels on opening day.';
      c.items[1].act = [{ label: 'Open clinic 17s sample form →', act: 'consult' }];
      return c;
    })(),
    deals: {
      fab: 'Quick help',
      title: 'Quick help',
      greet: 'Hello — this is the Shorts Evolve production team.<br>Instant answers on the free reservation, pricing and production terms.',
      foot: 'Help bot · Live 1:1 chat available',
      other: 'Choose another question',
      close: 'Close help',
      items: [
        {
          q: 'Pricing & packages',
          a:
            '<b>On this page — Evolve Gate free reservation #01</b><br>' +
            '• 7-language digital business card + 5-link hub 1+1 starter — time-deal <b>99,000 KRW</b> (VAT excluded · US$75)<br>' +
            '• <b>$0 upfront</b> · free reservation for the first 100 (1–30 early bird: custom logo + 5s 3D motion logo free)<br>' +
            '• Production &amp; payment details are emailed in reservation order — no charge until then.<br><br>' +
            '<b>Agency packages (modular)</b><br>' +
            '• A-1 from 800,000 KRW · B 100,000 KRW/channel · C-1 from 300,000 KRW · full C 1,300,000 KRW · D 100,000 KRW/marketplace · complete 4,700,000 KRW',
          act: [{ label: 'Open free reservation form →', act: 'deals' }, { label: 'See full price list →', href: '/cube/' }]
        },
        {
          q: 'Free 17-second sample',
          a:
            '• The agency\'s <b>free 17-second custom sample</b> is made when you leave your name, phone, email and the concept you want.<br>' +
            '• Free samples include the Shorts Evolve endmark; portfolio/highlight use consent is required.<br>' +
            '• Free samples do not include free revisions, and nothing is charged for the sample itself.<br>' +
            '• The free reservation on this page ($0 upfront) is for the 7-language digital business card + link hub starter.',
          act: [{ label: 'Open free reservation form →', act: 'deals' }]
        },
        {
          q: 'Revision & delivery policy',
          a:
            '• <b>Showroom starter</b> — full refund before delivery. After delivery, broken links and our typos are fixed free of charge (no revision-count deduction).<br>' +
            '• <b>Video production</b> — 2 free revisions within the agreed scope (subtitles, cuts, pace, color); from the 3rd, a per-round fee applies. Full concept changes and reshoots are quoted separately.<br>' +
            '• Final videos are delivered after review and approval; on full payment, usage rights belong to you within the agreed channels, purpose and term.',
          act: [{ label: 'Read the FAQ →', act: 'scrollFaqDeals' }]
        },
        { q: 'Live 1:1 chat with our team', live: true, a: GEN_LIVE_EN }
      ]
    },
    partner: {
      fab: 'Partner help',
      title: 'Partner listing help',
      greet: 'Hello — this is the Shorts Evolve partner team.<br>Instant answers on listing terms, benefits and how to apply.',
      foot: 'Help bot · Live 1:1 chat available',
      other: 'Choose another question',
      close: 'Close partner help',
      items: [
        {
          q: 'Listing terms (no upfront stock · direct shipping)',
          a:
            '• <b>No deposit, no monthly fee, no listing fee</b> — and no consignment commission. If it doesn\'t sell, you pay nothing.<br>' +
            '• Orders and payments are taken on the <b>14-language Evolve Gate showroom</b>. Overseas shipping is fulfilled directly by each country\'s partner <b>(direct delivery)</b>. Domestic goods ship via local logistics (basic 3,000 KRW shipping paid by customer).<br>' +
            '• Supply price is set by a direct manufacturer contract; settlement twice a month (25th · 10th of next month) based on confirmed purchases.<br>' +
            '• Supply price, settlement, shipping, returns and contract terms are agreed by email after application.',
          act: [{ label: 'See listing conditions →', act: 'scrollGate' }]
        },
        {
          q: '14-language showroom · video benefits',
          a:
            '• Your 3–5 products are presented as one package on the <b>14-language GEO showroom</b>, rotating on the 24-hour one-table.<br>' +
            '• Selected partners get a <b>free 17-second custom video + 5-channel distribution</b> and free Google Shopping product feed listing.<br>' +
            '• Showroom setup is handed over with operating know-how within 5 days. (Website 300,000 KRW · 2 videos + 17s sample 800,000 KRW)',
          act: [{ label: 'See showroom sample →', href: '/deals/' }]
        },
        {
          q: '5-field quick listing form',
          a:
            '• Verify your business registration number / Tax ID, then fill 4 fields — company name, phone, email, main product (or website) — plus one consent checkbox. <b>5 fields, 10 seconds.</b><br>' +
            '• Supply price, original product photos and settlement account are exchanged by email after submission.<br>' +
            '• We review within 2–3 days and contact selected partners by email or phone.',
          act: [{ label: 'Open 5-field listing form →', act: 'partner' }]
        },
        { q: 'Live 1:1 chat with our team', live: true, a: GEN_LIVE_EN }
      ]
    },
    builder: {
      fab: 'Help',
      title: 'Next Evolve help',
      greet: 'Stuck somewhere in Next Evolve? Get an instant answer.<br>Which step is blocking you?',
      foot: 'Help bot · Live 1:1 chat available',
      other: 'Choose another question',
      close: 'Close help',
      items: [
        {
          q: 'Stuck on A (video prompts)',
          a:
            '• <b>1</b> Enter your brand and product in Step 1, press [Free 0–5s hook →]. The hook prompt appears in Step 2 — press [Copy].<br>' +
            '• <b>2</b> Paste it into a video editor (CapCut, etc.) or a video generation tool. Add your logo (transparent PNG) and product photos for a brand-matched scene.<br>' +
            '• <b>3</b> The 6–17s main prompt and checklist unlock after purchasing the A block (40,000 KRW per video).<br>' +
            '• Expand the "4-step video guide" inside the A tab to follow the order.',
          act: [{ label: 'Open A cube →', act: 'builderA' }]
        },
        {
          q: 'Stuck on B (5 channels) · D (5 marketplaces)',
          a:
            '• <b>B · 5 channels</b> — tick the channels you want: the YouTube preview is free. Direct links, copy palettes and templates for the other 4 unlock after payment (10,000 KRW per channel).<br>' +
            '• <b>D · 5 marketplaces</b> — tick the marketplaces: the Amazon US preview is free. Direct links and document checklists for the other 4 unlock after payment (10,000 KRW per marketplace · 50,000 KRW for all 5).<br>' +
            '• The result area stays empty until you tick at least one channel or marketplace.',
          act: [{ label: 'Open B cube →', act: 'builderB' }, { label: 'Open D cube →', act: 'builderD' }]
        },
        {
          q: 'Stuck on C (showroom build) · download',
          a:
            '• Fill the 6 fields and the <b>14-language showroom preview</b> builds instantly on the right. If blank, fill the 6 Step 1 fields first (brand, product, price, etc.).<br>' +
            '• <b>7-day free trial</b> — press [7-day free trial link request] to get a private trial link by email.<br>' +
            '• <b>HTML download / full code copy</b> unlocks 100% after confirming and paying the C block (130,000 KRW). During the trial, only the preview, section 1 and GEO structure are open.<br>' +
            '• If an image doesn\'t show, paste the <b>image URL</b> (not the file).',
          act: [{ label: 'Open C cube →', act: 'builderC' }]
        },
        {
          q: '1:1 question for our team',
          a: 'Leave the step you\'re stuck on and your email — we\'ll reply as soon as we check.<br>Press the button below to open live 1:1 chat.',
          act: [{ label: 'Start 1:1 chat →', act: 'tawk', primary: true }]
        }
      ]
    }
  };

  /* ── 12개국어(ja·zh·es·fr·hi·de·ar·pt·it·th·id·vi) 문구 사전 ──
     ko · en 은 위의 KO · EN 팩을 그대로 쓰고, 나머지 12개국어는 아래 LANG_T 로 생성한다. */
  var LANG_T = {
  "ja": {
    "fab": "チャット相談",
    "title": "ご相談窓口",
    "greet": "こんにちは、SHORTS EVOLVE 制作チームです。<br>気になる項目をお選びいただければ、すぐにご案内します。",
    "foot": "ご案内チャット · 担当者とリアルタイム1:1チャット",
    "other": "別の質問を選ぶ",
    "close": "ご案内を閉じる",
    "lForm": "無料17秒サンプル申込フォームを開く →",
    "lFormDeals": "無料予約フォームを開く →",
    "lPrice": "料金・FAQを見る →",
    "lGuide": "制作基準・料金ガイドを見る →",
    "lFaq": "よくある質問を見る →",
    "q1": "料金・パッケージ案内",
    "a1": "<b>モジュール型パッケージ — 必要な段階だけお選びいただけます<\/b><br>• <b>A · 動画<\/b> — A-1 800,000 KRW(本編2本 + 17秒1本) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>• <b>B · 5チャンネル展開<\/b> — 1チャンネル 100,000 KRW(5つすべて 500,000 KRW)<br>• <b>C · 14言語ショールーム・GEO<\/b> — C-1 300,000 KRWから · C フルオプション 1,300,000 KRW<br>• <b>D · グローバルモール<\/b> — 1モール 100,000 KRW(5モール 500,000 KRW)<br>• <b>A・B・C・D フルパッケージ 4,700,000 KRW($3,460)<\/b> · 消費税別 · セットアップ後引き渡し(月額なし)<br>• C フルオプションには63秒の企業マスターショーリール + 専用ロゴ + 5秒3Dモーションロゴをプレゼント。",
    "q2": "無料17秒サンプル申込",
    "a2": "• ご担当者名・電話番号・メールアドレスとご希望のコンセプトをお知らせいただければ、<b>御社専用の17秒サンプル1本を無料<\/b>で制作します。<br>• サンプルには Shorts Evolve のエンドマークが入り、ポートフォリオ掲載・PR利用にご同意いただく必要があります。<br>• 無料サンプルに無料修正は含まれず、サンプル制作自体の費用はかかりません。<br>• ロゴ・写真2〜3枚で撮影なしで制作し、14言語字幕が基本付属します。",
    "q3": "修正・納品基準",
    "a3": "• <b>修正<\/b> — 合意した企画範囲(字幕・カット・速度・色味)内の修正は<b>基本2回無料<\/b>、3回目からは1回ごとに費用が発生します。企画の全面変更・再撮影・現場訪問は別途お見積りです。<br>• <b>納品<\/b> — 完成品は<b>検収・承認後に納品<\/b>します。全額お支払い後、契約したチャンネル・目的・期間の範囲で商用利用権がお客様に帰属します。<br>• <b>仕様<\/b> — 17秒サービス1本 · 本編22〜25秒 · 14言語字幕基本付属。制作期間はご相談の中でスケジュール表で確定します。<br>• 無料17秒サンプルには無料修正は含まれません。",
    "q4": "担当者とリアルタイム1:1チャット",
    "aLive": "担当者のリアルタイム1:1チャットに接続します。少々お待ちください。<br>ただいま担当者が不在の場合は、メールアドレスを一緒にご記入いただければ、確認後すぐにご返信します。",
    "dGreet": "こんにちは、SHORTS EVOLVE 制作チームです。<br>無料予約・料金・制作基準をすぐにご案内します。",
    "dq1": "料金・パッケージ案内",
    "da1": "<b>このページ — エボルブゲート 第1弾 無料予約<\/b><br>• 7言語デジタル名刺 + 5リンク統合リンクハブ 1+1スターター — タイムセール <b>99,000 KRW<\/b>(税別 · 海外 US$75)<br>• <b>事前決済0円<\/b> · 先着100名 無料予約(1〜30番アーリーバード: 専用ロゴ + 5秒3Dモーションロゴ無料)<br>• 予約順にメールで制作・お支払いのご案内 — お支払い前は0円です。<br><br><b>本格的な代行パッケージ(モジュール型)<\/b><br>• A-1 800,000 KRWから · B 1チャンネル 100,000 KRW · C-1 300,000 KRWから · C フル 1,300,000 KRW · D 1モール 100,000 KRW · フルパッケージ 4,700,000 KRW",
    "dq2": "無料17秒サンプル申込",
    "da2": "• ショーツエボルブ代行ラインの<b>無料17秒カスタムサンプル1本<\/b>は、ご担当者名・連絡先・メールアドレスとご希望のコンセプトをお知らせいただければ制作します。<br>• サンプルには Shorts Evolve のエンドマークが入り、ポートフォリオ掲載・PR利用にご同意いただく必要があります。<br>• 無料サンプルに無料修正は含まれず、サンプル制作自体の費用はかかりません。<br>• このページの無料予約(事前決済0円)は、7言語デジタル名刺 + リンクハブスターターが対象です。",
    "dq3": "修正・納品基準",
    "da3": "• <b>ショールームスターター<\/b> — 成果物の引き渡し前は全額返金可能です。引き渡し後は、誤ったリンクの修正と当社の制作ミスによる誤字を、修正回数の消費なしで無償修正します。<br>• <b>動画代行<\/b> — 合意した企画範囲(字幕・カット・速度・色味)内の修正は基本2回無料、3回目からは1回ごとに費用が発生します。企画の全面変更・再撮影は別途お見積りです。<br>• 完成品は検収・承認後に納品し、全額お支払い後、契約したチャンネル・目的・期間の範囲で商用利用権がお客様に帰属します。",
    "dq4": "担当者とリアルタイム1:1チャット",
    "daLive": "担当者のリアルタイム1:1チャットに接続します。少々お待ちください。<br>ただいま担当者が不在の場合は、メールアドレスを一緒にご記入いただければ、確認後すぐにご返信します。",
    "pFab": "出店相談",
    "pTitle": "パートナー出店のご案内",
    "pClose": "出店案内を閉じる",
    "pGreet": "こんにちは、SHORTS EVOLVE パートナー出店担当チームです。<br>出店条件・特典・お申し込み方法をすぐにご案内します。",
    "pq1": "出店条件(事前仕入れなし · 直送)",
    "pa1": "• <b>前払金・月額利用料・出店料 0円<\/b>、委託手数料もありません — 売れなければ0円です。<br>• 決済・注文はエボルブゲートの<b>14言語ショールーム<\/b>で受け付け、海外配送は各国の現地パートナーが<b>直接発送(直送)<\/b>します。国内商品は国内物流ですぐ配送します(送料基本3,000 KRWはお客様負担)。<br>• 供給単価はメーカーとの直接契約で決め、購入確定日基準で<b>月2回精算<\/b>(当月25日・翌月10日)します。<br>• 供給単価・精算・送料・返品・契約の詳細条件は、お申し込み後にメールで協議し別途契約を締結します。",
    "pAct1": "出店条件を詳しく見る →",
    "pq2": "14言語ショールーム・動画特典",
    "pa2": "• <b>14言語GEOショールーム<\/b>に商品3〜5点を1パッケージとして掲載し、<b>24時間ワンテーブル循環<\/b>で集中的に紹介します。<br>• 選定パートナーには<b>17秒カスタム動画の無料支援 + 5チャンネル配信<\/b>、<b>Googleショッピング無料掲載(商品フィード)<\/b>登録まで対応します。<br>• ショールームのセットアップは<b>5日以内に運営方法まで引き渡し<\/b>ます。(ホームページ300,000 KRW · 動画2本 + 17秒サンプル800,000 KRW)",
    "pAct2": "ショールームサンプルを見る →",
    "pq3": "5項目のかんたん出店申込",
    "pa3": "• <b>事業者登録番号・Tax ID認証<\/b>後、<b>会社名・連絡先・メールアドレス・代表商品(またはホームページURL)<\/b>の4項目、計<b>5項目<\/b>と同意チェック1つで受付完了 — 10秒で終わります。<br>• 供給単価・商品の原本写真・精算口座は受付後にメールでやり取りします。<br>• 受付後2〜3日で審査し、選定された方にはメール・電話でご連絡します。",
    "pAct3": "5項目の出店申込フォームを開く →"
  },
  "zh": {
    "fab": "在线咨询",
    "title": "咨询指南",
    "greet": "您好，这里是 SHORTS EVOLVE 制作团队。<br>请选择您想了解的项目，我们会立即为您解答。",
    "foot": "咨询机器人 · 可转接专员实时1:1聊天",
    "other": "选择其他问题",
    "close": "关闭咨询",
    "lForm": "打开免费17秒样片申请表 →",
    "lFormDeals": "打开免费预约表 →",
    "lPrice": "查看价格·常见问题 →",
    "lGuide": "查看制作标准·价格指南 →",
    "lFaq": "查看常见问题 →",
    "q1": "价格·套餐介绍",
    "a1": "<b>模块化套餐 — 只选您需要的阶段<\/b><br>• <b>A · 视频<\/b> — A-1 800,000 KRW(正片2条 + 17秒1条) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>• <b>B · 5渠道分发<\/b> — 每渠道 100,000 KRW(5个全部 500,000 KRW)<br>• <b>C · 14语言展厅·GEO<\/b> — C-1 300,000 KRW起 · C 完整选项 1,300,000 KRW<br>• <b>D · 全球商城<\/b> — 每商城 100,000 KRW(5大商城 500,000 KRW)<br>• <b>A·B·C·D 完整套餐 4,700,000 KRW($3,460)<\/b> · 不含税 · 设置后交接(无月费)<br>• C 完整选项赠送63秒企业主片 + 专属标志 + 5秒3D动态标志。",
    "q2": "免费17秒样片申请",
    "a2": "• 留下负责人姓名·电话·邮箱和想要的概念，我们为您<b>免费制作1条专属17秒样片<\/b>。<br>• 样片包含 Shorts Evolve 片尾标识，并需同意用于作品集·宣传。<br>• 免费样片不含免费修改，样片制作本身不收费。<br>• 提供标志·照片2~3张即可，无需拍摄，默认含14语言字幕。",
    "q3": "修改·交付标准",
    "a3": "• <b>修改<\/b> — 在商定的策划范围内(字幕·镜头·速度·色调)的修改<b>基本2次免费<\/b>，第3次起每次收费。策划全面变更·重拍·现场拍摄另行报价。<br>• <b>交付<\/b> — 成片<b>经审核·批准后交付<\/b>。全额付款后，在约定的渠道·用途·期限内，商业使用权归您所有。<br>• <b>规格<\/b> — 17秒服务1条 · 正片22~25秒 · 默认含14语言字幕。制作周期在咨询中以日程表确认。<br>• 免费17秒样片不含免费修改。",
    "q4": "与专员实时1:1聊天",
    "aLive": "正在为您接通专员的实时1:1聊天，请稍候。<br>若专员暂时不在，请一并留下邮箱地址，我们查看后会立即回复。",
    "dGreet": "您好，这里是 SHORTS EVOLVE 制作团队。<br>为您即时解答免费预约·价格·制作标准。",
    "dq1": "价格·套餐介绍",
    "da1": "<b>本页 — 进化门 第1号 免费预约<\/b><br>• 7语言数字名片 + 5链接整合链接中心 1+1 入门套件 — 限时特惠 <b>99,000 KRW<\/b>(不含税 · 海外 US$75)<br>• <b>先付款0元<\/b> · 前100名免费预约(1~30号早鸟：专属标志 + 5秒3D动态标志免费)<br>• 按预约顺序通过邮件通知制作·付款 — 付款前为0元。<br><br><b>正式代运营套餐(模块化)<\/b><br>• A-1 800,000 KRW起 · B 每渠道 100,000 KRW · C-1 300,000 KRW起 · C 完整 1,300,000 KRW · D 每商城 100,000 KRW · 完整套餐 4,700,000 KRW",
    "dq2": "免费17秒样片申请",
    "da2": "• 短视频进化代运营线的<b>免费17秒定制样片1条<\/b>，留下负责人姓名·联系方式·邮箱和想要的概念即可制作。<br>• 样片包含 Shorts Evolve 片尾标识，需同意用于作品集·宣传。<br>• 免费样片不含免费修改，样片制作本身不收费。<br>• 本页免费预约(先付款0元)针对7语言数字名片 + 链接中心入门套件。",
    "dq3": "修改·交付标准",
    "da3": "• <b>展厅入门套件<\/b> — 交付成果前可全额退款。交付后，错误链接的修正及我方制作错字，免费修正且不扣修改次数。<br>• <b>视频代运营<\/b> — 在商定的策划范围内(字幕·镜头·速度·色调)的修改基本2次免费，第3次起每次收费。策划全面变更·重拍另行报价。<br>• 成片经审核·批准后交付，全额付款后在约定的渠道·用途·期限内，商业使用权归您所有。",
    "dq4": "与专员实时1:1聊天",
    "daLive": "正在为您接通专员的实时1:1聊天，请稍候。<br>若专员暂时不在，请一并留下邮箱地址，我们查看后会立即回复。",
    "pFab": "入驻咨询",
    "pTitle": "合作入驻指南",
    "pClose": "关闭入驻指南",
    "pGreet": "您好，这里是 SHORTS EVOLVE 合作入驻负责团队。<br>为您即时解答入驻条件·权益·申请方法。",
    "pq1": "入驻条件(无前置进货 · 直发)",
    "pa1": "• <b>预付款·月费·入驻费 0元<\/b>，无委托佣金 — 卖不出去就是0元。<br>• 付款·订单在进化门<b>14语言展厅<\/b>受理，海外配送由各国当地合作方<b>直接发货(直发)<\/b>。国内商品走国内物流直接配送(运费基本3,000 KRW由客户承担)。<br>• 供货单价按与制造商直接签约确定，以购买确定日为基准<b>每月结算2次<\/b>(当月25日·次月10日)。<br>• 供货单价·结算·运费·退货·合同细项在申请后通过邮件协商并另行签约。",
    "pAct1": "查看入驻条件详情 →",
    "pq2": "14语言展厅·视频权益",
    "pa2": "• 将3~5款商品作为一个套餐上架到<b>14语言GEO展厅<\/b>，以<b>24小时一桌轮播<\/b>集中介绍。<br>• 入选合作方获<b>免费17秒定制视频支持 + 5渠道分发<\/b>，并办理<b>Google购物免费收录(商品Feed)<\/b>。<br>• 展厅设置在<b>5天内连运营方法一并交接<\/b>。(官网300,000 KRW · 视频2条 + 17秒样片800,000 KRW)",
    "pAct2": "查看展厅样例 →",
    "pq3": "5栏快速入驻申请",
    "pa3": "• <b>营业执照号·Tax ID认证<\/b>后，填写<b>公司名·联系方式·邮箱·代表商品(或官网地址)<\/b>4栏，共<b>5栏<\/b>加1个同意勾选即可提交 — 10秒完成。<br>• 供货单价·商品原图·结算账户在申请后通过邮件往来。<br>• 申请后2~3天审核，入选者将通过邮件·电话联系您。",
    "pAct3": "打开5栏入驻申请表 →"
  },
  "es": {
    "fab": "Chat en vivo",
    "title": "Ayuda rápida",
    "greet": "Hola, somos el equipo de producción de Shorts Evolve.<br>Elige una pregunta y te respondemos al instante.",
    "foot": "Bot de ayuda · Chat en vivo 1:1 con el equipo",
    "other": "Elegir otra pregunta",
    "close": "Cerrar ayuda",
    "lForm": "Abrir formulario de muestra 17s gratis →",
    "lFormDeals": "Abrir formulario de reserva gratis →",
    "lPrice": "Ver precios y preguntas frecuentes →",
    "lGuide": "Ver guía de estándares y precios →",
    "lFaq": "Ver preguntas frecuentes →",
    "q1": "Precios y paquetes",
    "a1": "<b>Paquetes modulares — elige solo las etapas que necesitas<\/b><br>• <b>A · Vídeo<\/b> — A-1 800,000 KRW (2 cortes principales + 1 corte de 17s) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>• <b>B · Difusión en 5 canales<\/b> — 100,000 KRW por canal (los 5: 500,000 KRW)<br>• <b>C · Escaparate GEO en 14 idiomas<\/b> — desde 300,000 KRW · opción C completa 1,300,000 KRW<br>• <b>D · Marketplaces globales<\/b> — 100,000 KRW por marketplace (5: 500,000 KRW)<br>• <b>Paquete completo A+B+C+D 4,700,000 KRW ($3,460)<\/b> · IVA no incluido · configuración y entrega (sin cuota mensual)<br>• La opción C completa incluye de regalo un showreel maestro de 63 segundos + logo a medida + logo 3D en movimiento de 5s.",
    "q2": "Muestra gratis de 17 segundos",
    "a2": "• Déjanos tu nombre, teléfono, email y el concepto que quieres y te hacemos <b>una muestra de 17 segundos gratuita para tu marca<\/b>.<br>• Las muestras gratis incluyen la marca final de Shorts Evolve; se requiere consentimiento para usarla en portafolio y promoción.<br>• Las muestras gratis no incluyen revisiones gratuitas y no se cobra nada por la muestra.<br>• Se produce con un logo y 2–3 fotos, sin rodaje, con subtítulos en 14 idiomas incluidos.",
    "q3": "Política de revisiones y entrega",
    "a3": "• <b>Revisiones<\/b> — dentro del alcance acordado (subtítulos, cortes, ritmo, color): <b>2 revisiones gratis<\/b>; desde la 3.ª, se cobra por ronda. Cambios totales de concepto, regrabaciones y rodajes en ubicación se cotizan aparte.<br>• <b>Entrega<\/b> — los vídeos finales se entregan tras revisión y aprobación. Con el pago completo, los derechos de uso comercial son tuyos dentro de los canales, fines y plazo acordados.<br>• <b>Formato<\/b> — corte de servicio de 17s · cortes principales de 22–25s · subtítulos en 14 idiomas incluidos. El calendario se confirma en la consulta.<br>• Las muestras gratis de 17s no incluyen revisiones gratuitas.",
    "q4": "Chat en vivo 1:1 con el equipo",
    "aLive": "Te conectamos al chat en vivo 1:1 con nuestro equipo. Un momento, por favor.<br>Si no hay nadie disponible ahora, deja tu correo y te responderemos en cuanto lo veamos.",
    "dGreet": "Hola, somos el equipo de producción de Shorts Evolve.<br>Respuestas al instante sobre la reserva gratis, precios y condiciones de producción.",
    "dq1": "Precios y paquetes",
    "da1": "<b>En esta página — Evolve Gate reserva gratis n.º 01<\/b><br>• Tarjeta de visita digital en 7 idiomas + link hub 5 enlaces 1+1 starter — oferta flash <b>99,000 KRW<\/b> (IVA no incluido · US$75 internacional)<br>• <b>$0 por adelantado<\/b> · reserva gratis para los primeros 100 (n.º 1–30 early bird: logo exclusivo + logo 3D en movimiento de 5s gratis)<br>• Te enviamos por email los detalles de producción y pago en orden de reserva — no pagas nada hasta entonces.<br><br><b>Paquetes de agencia (modulares)<\/b><br>• A-1 desde 800,000 KRW · B 100,000 KRW/canal · C-1 desde 300,000 KRW · C completa 1,300,000 KRW · D 100,000 KRW/marketplace · paquete completo 4,700,000 KRW",
    "dq2": "Muestra gratis de 17 segundos",
    "da2": "• La <b>muestra personalizada de 17 segundos gratis<\/b> de la línea de agencia se hace cuando dejas tu nombre, teléfono, email y el concepto que quieres.<br>• Las muestras gratis incluyen la marca final de Shorts Evolve; se requiere consentimiento para usarla en portafolio y promoción.<br>• Las muestras gratis no incluyen revisiones gratuitas y no se cobra nada por la muestra.<br>• La reserva gratis de esta página ($0 por adelantado) es para la tarjeta digital en 7 idiomas + link hub starter.",
    "dq3": "Política de revisiones y entrega",
    "da3": "• <b>Showroom starter<\/b> — reembolso total antes de la entrega. Después de la entrega, los enlaces erróneos y nuestras erratas se corrigen sin coste (sin descontar revisiones).<br>• <b>Producción de vídeo<\/b> — 2 revisiones gratis dentro del alcance acordado (subtítulos, cortes, ritmo, color); desde la 3.ª, se cobra por ronda. Cambios totales de concepto y regrabaciones se cotizan aparte.<br>• Los vídeos finales se entregan tras revisión y aprobación; con el pago completo, los derechos de uso son tuyos dentro de los canales, fines y plazo acordados.",
    "dq4": "Chat en vivo 1:1 con el equipo",
    "daLive": "Te conectamos al chat en vivo 1:1 con nuestro equipo. Un momento, por favor.<br>Si no hay nadie disponible ahora, deja tu correo y te responderemos en cuanto lo veamos.",
    "pFab": "Baja de socios",
    "pTitle": "Ayuda para socios",
    "pClose": "Cerrar ayuda de socios",
    "pGreet": "Hola, somos el equipo de socios de Shorts Evolve.<br>Respuestas al instante sobre condiciones, ventajas y cómo solicitarlo.",
    "pq1": "Condiciones de listado (sin stock inicial · envío directo)",
    "pa1": "• <b>Sin depósito, sin cuota mensual, sin tarifa de listado<\/b> — y sin comisión de consignación. Si no se vende, no pagas nada.<br>• Los pedidos y pagos se gestionan en el <b>escaparate Evolve Gate en 14 idiomas<\/b>. El envío internacional lo realiza directamente el socio de cada país <b>(envío directo)<\/b>. Los productos nacionales salen por logística local (envío básico de 3,000 KRW a cargo del cliente).<br>• El precio de suministro se fija por contrato directo con el fabricante; liquidación dos veces al mes (día 25 · día 10 del mes siguiente) según compras confirmadas.<br>• Precio de suministro, liquidación, envíos, devoluciones y condiciones se acuerdan por email tras la solicitud.",
    "pAct1": "Ver condiciones de listado →",
    "pq2": "Escaparate 14 idiomas · ventajas en vídeo",
    "pa2": "• Tus 3–5 productos se presentan como un paquete en el <b>escaparate GEO en 14 idiomas<\/b>, rotando en la mesa única 24 horas.<br>• Los socios seleccionados reciben <b>un vídeo personalizado de 17 segundos gratis + difusión en 5 canales<\/b> y la inclusión gratuita en Google Shopping (feed de productos).<br>• El escaparate se entrega con el método de operación en 5 días. (Web 300,000 KRW · 2 vídeos + muestra de 17s 800,000 KRW)",
    "pAct2": "Ver muestra del escaparate →",
    "pq3": "Formulario rápido de 5 campos",
    "pa3": "• Verifica tu número de registro mercantil / Tax ID y completa 4 campos — nombre de empresa, teléfono, email, producto principal (o web) — más una casilla de consentimiento. <b>5 campos, 10 segundos.<\/b><br>• Precio de suministro, fotos originales y cuenta de liquidación se intercambian por email tras el envío.<br>• Revisamos en 2–3 días y contactamos a los socios seleccionados por email o teléfono.",
    "pAct3": "Abrir formulario de 5 campos →"
  },
  "fr": {
    "fab": "Chat en direct",
    "title": "Aide rapide",
    "greet": "Bonjour, ici l’équipe de production Shorts Evolve.<br>Choisissez une question pour une réponse immédiate.",
    "foot": "Bot d’aide · Chat en direct 1:1 avec l’équipe",
    "other": "Choisir une autre question",
    "close": "Fermer l’aide",
    "lForm": "Ouvrir le formulaire d’échantillon 17s gratuit →",
    "lFormDeals": "Ouvrir le formulaire de réservation gratuite →",
    "lPrice": "Voir les tarifs et la FAQ →",
    "lGuide": "Voir le guide des standards et tarifs →",
    "lFaq": "Voir la FAQ →",
    "q1": "Tarifs et packs",
    "a1": "<b>Packs modulaires — choisissez uniquement les étapes dont vous avez besoin<\/b><br>• <b>A · Vidéo<\/b> — A-1 800,000 KRW (2 plans principaux + 1 plan de 17s) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>• <b>B · Diffusion sur 5 canaux<\/b> — 100,000 KRW par canal (les 5 : 500,000 KRW)<br>• <b>C · Showroom GEO en 14 langues<\/b> — à partir de 300,000 KRW · option C complète 1,300,000 KRW<br>• <b>D · Marketplaces mondiaux<\/b> — 100,000 KRW par marketplace (5 : 500,000 KRW)<br>• <b>Pack complet A+B+C+D 4,700,000 KRW ($3,460)<\/b> · TVA non incluse · mise en place et remise (sans abonnement mensuel)<br>• L’option C complète inclut en cadeau un showreel maître de 63 secondes + un logo sur mesure + un logo 3D animé de 5s.",
    "q2": "Échantillon gratuit de 17 secondes",
    "a2": "• Laissez votre nom, téléphone, email et le concept souhaité : nous réalisons <b>un échantillon de 17 secondes gratuit pour votre marque<\/b>.<br>• Les échantillons gratuits comportent l’endmark Shorts Evolve ; un accord pour un usage portfolio/promotion est requis.<br>• Les échantillons gratuits n’incluent pas de modifications gratuites et rien n’est facturé pour l’échantillon.<br>• Réalisé à partir d’un logo et de 2–3 photos, sans tournage, sous-titres en 14 langues inclus.",
    "q3": "Politique de modifications et livraison",
    "a3": "• <b>Modifications<\/b> — dans le périmètre convenu (sous-titres, plans, rythme, couleur) : <b>2 modifications gratuites<\/b> ; à partir de la 3e, un forfait par tour s’applique. Changement complet de concept, tournages supplémentaires et tournages sur site sont devisés séparément.<br>• <b>Livraison<\/b> — les vidéos finales sont livrées après vérification et validation. Après paiement intégral, les droits d’usage commercial vous appartiennent dans les canaux, l’usage et la durée convenus.<br>• <b>Format<\/b> — plan de service de 17s · plans principaux de 22–25s · sous-titres en 14 langues inclus. Le calendrier est confirmé lors de la consultation.<br>• Les échantillons gratuits de 17s n’incluent pas de modifications gratuites.",
    "q4": "Chat en direct 1:1 avec l’équipe",
    "aLive": "Vous êtes mis en relation avec le chat en direct 1:1 de notre équipe. Un instant s’il vous plaît.<br>Si personne n’est disponible pour l’instant, laissez votre adresse email et nous vous répondrons dès que nous la verrons.",
    "dGreet": "Bonjour, ici l’équipe de production Shorts Evolve.<br>Réponses immédiates sur la réservation gratuite, les tarifs et les conditions de production.",
    "dq1": "Tarifs et packs",
    "da1": "<b>Sur cette page — Evolve Gate réservation gratuite n° 01<\/b><br>• Carte de visite numérique en 7 langues + link hub 5 liens 1+1 starter — offre flash <b>99,000 KRW<\/b> (TVA non incluse · US$75 à l’international)<br>• <b>$0 d’avance<\/b> · réservation gratuite pour les 100 premiers (n° 1–30 early bird : logo exclusif + logo 3D animé de 5s offerts)<br>• Les détails de production et de paiement vous sont envoyés par email dans l’ordre des réservations — aucun paiement avant cela.<br><br><b>Packs d’agence (modulaires)<\/b><br>• A-1 à partir de 800,000 KRW · B 100,000 KRW/canal · C-1 à partir de 300,000 KRW · C complète 1,300,000 KRW · D 100,000 KRW/marketplace · pack complet 4,700,000 KRW",
    "dq2": "Échantillon gratuit de 17 secondes",
    "da2": "• L’<b>échantillon personnalisé de 17 secondes gratuit<\/b> de la ligne agence est réalisé lorsque vous laissez votre nom, téléphone, email et le concept souhaité.<br>• Les échantillons gratuits comportent l’endmark Shorts Evolve ; un accord pour un usage portfolio/promotion est requis.<br>• Les échantillons gratuits n’incluent pas de modifications gratuites et rien n’est facturé pour l’échantillon.<br>• La réservation gratuite de cette page ($0 d’avance) concerne la carte de visite numérique en 7 langues + link hub starter.",
    "dq3": "Politique de modifications et livraison",
    "da3": "• <b>Showroom starter<\/b> — remboursement intégral avant la livraison. Après livraison, les liens erronés et nos fautes de frappe sont corrigés gratuitement (sans décompter les modifications).<br>• <b>Production vidéo<\/b> — 2 modifications gratuites dans le périmètre convenu (sous-titres, plans, rythme, couleur) ; à partir de la 3e, un forfait par tour s’applique. Changement complet de concept et nouveaux tournages sont devisés séparément.<br>• Les vidéos finales sont livrées après vérification et validation ; après paiement intégral, les droits d’usage vous appartiennent dans les canaux, l’usage et la durée convenus.",
    "dq4": "Chat en direct 1:1 avec l’équipe",
    "daLive": "Vous êtes mis en relation avec le chat en direct 1:1 de notre équipe. Un instant s’il vous plaît.<br>Si personne n’est disponible pour l’instant, laissez votre adresse email et nous vous répondrons dès que nous la verrons.",
    "pFab": "Devenir partenaire",
    "pTitle": "Aide partenaire",
    "pClose": "Fermer l’aide partenaire",
    "pGreet": "Bonjour, ici l’équipe partenaires de Shorts Evolve.<br>Réponses immédiates sur les conditions, les avantages et la façon de candidater.",
    "pq1": "Conditions de référencement (sans stock initial · expédition directe)",
    "pa1": "• <b>Aucun dépôt, aucune mensualité, aucun frais de référencement<\/b> — et aucune commission de dépôt-vente. Si ça ne se vend pas, vous ne payez rien.<br>• Commandes et paiements sont pris en charge sur le <b>showroom Evolve Gate en 14 langues<\/b>. L’expédition à l’étranger est assurée directement par le partenaire de chaque pays <b>(livraison directe)<\/b>. Les produits locaux partent par la logistique locale (frais de port de base 3,000 KRW à la charge du client).<br>• Le prix d’approvisionnement est fixé par contrat direct avec le fabricant ; règlement deux fois par mois (le 25 · le 10 du mois suivant) selon les achats confirmés.<br>• Prix, règlement, expédition, retours et conditions sont convenus par email après candidature.",
    "pAct1": "Voir les conditions de référencement →",
    "pq2": "Showroom 14 langues · avantages vidéo",
    "pa2": "• Vos 3–5 produits sont présentés en un pack sur le <b>showroom GEO en 14 langues<\/b>, en rotation sur la table unique 24 h/24.<br>• Les partenaires sélectionnés reçoivent <b>une vidéo personnalisée de 17 secondes offerte + une diffusion sur 5 canaux<\/b> et l’inclusion gratuite dans Google Shopping (flux produits).<br>• Le showroom est remis avec la méthode d’exploitation en 5 jours. (Site 300,000 KRW · 2 vidéos + échantillon 17s 800,000 KRW)",
    "pAct2": "Voir un exemple de showroom →",
    "pq3": "Formulaire rapide en 5 champs",
    "pa3": "• Vérifiez votre numéro d’enregistrement d’entreprise / Tax ID, puis remplissez 4 champs — nom de l’entreprise, téléphone, email, produit principal (ou site web) — et une case de consentement. <b>5 champs, 10 secondes.<\/b><br>• Prix d’approvisionnement, photos originales et compte de règlement sont échangés par email après envoi.<br>• Nous examinons sous 2–3 jours et contactons les partenaires sélectionnés par email ou téléphone.",
    "pAct3": "Ouvrir le formulaire en 5 champs →"
  },
  "hi": {
    "fab": "लाइव चैट",
    "title": "सहायता केंद्र",
    "greet": "नमस्ते, यह SHORTS EVOLVE प्रोडक्शन टीम है।<br>अपना सवाल चुनें, हम तुरंत जवाब देंगे।",
    "foot": "हेल्प बॉट · टीम से लाइव 1:1 चैट उपलब्ध",
    "other": "दूसरा सवाल चुनें",
    "close": "सहायता बंद करें",
    "lForm": "मुफ़्त 17-सेकंड सैंपल फ़ॉर्म खोलें →",
    "lFormDeals": "मुफ़्त आरक्षण फ़ॉर्म खोलें →",
    "lPrice": "कीमतें और सामान्य प्रश्न देखें →",
    "lGuide": "प्रोडक्शन मानक और मूल्य गाइड देखें →",
    "lFaq": "सामान्य प्रश्न देखें →",
    "q1": "कीमतें और पैकेज",
    "a1": "<b>मॉड्यूलर पैकेज — सिर्फ़ ज़रूरी चरण चुनें<\/b><br>• <b>A · वीडियो<\/b> — A-1 800,000 KRW (2 मुख्य कट + 17 सेकंड का 1 कट) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>• <b>B · 5-चैनल वितरण<\/b> — प्रति चैनल 100,000 KRW (सभी 5: 500,000 KRW)<br>• <b>C · 14-भाषा GEO शोरूम<\/b> — 300,000 KRW से · पूरा C विकल्प 1,300,000 KRW<br>• <b>D · वैश्विक मार्केटप्लेस<\/b> — प्रति मार्केटप्लेस 100,000 KRW (5 मार्केटप्लेस: 500,000 KRW)<br>• <b>A+B+C+D पूरा पैकेज 4,700,000 KRW ($3,460)<\/b> · GST/टैक्स अलग · सेटअप के बाद हैंडओवर (मासिक शुल्क नहीं)<br>• पूरे C में 63-सेकंड मास्टर शोरील + कस्टम लोगो + 5-सेकंड 3D मोशन लोगो मुफ़्त मिलते हैं।",
    "q2": "मुफ़्त 17-सेकंड सैंपल",
    "a2": "• अपना नाम, फ़ोन, ईमेल और मनचाहा कॉन्सेप्ट छोड़ें — हम <b>आपके ब्रांड का एक 17-सेकंड सैंपल मुफ़्त<\/b> बनाते हैं।<br>• मुफ़्त सैंपल पर Shorts Evolve एंडमार्क रहता है; पोर्टफ़ोलियो/प्रचार में उपयोग की सहमति ज़रूरी है।<br>• मुफ़्त सैंपल में मुफ़्त संशोधन शामिल नहीं हैं और सैंपल बनाने का कोई शुल्क नहीं है।<br>• लोगो और 2–3 फ़ोटो से बिना शूटिंग बनता है; 14-भाषा सबटाइटल डिफ़ॉल्ट रूप से शामिल।",
    "q3": "संशोधन और डिलीवरी नियम",
    "a3": "• <b>संशोधन<\/b> — तय स्कोप (सबटाइटल, कट, गति, रंग) में <b>2 बार मुफ़्त संशोधन<\/b>; तीसरी बार से प्रति राउंड शुल्क। पूरा कॉन्सेप्ट बदलना, दोबारा शूटिंग, ऑन-साइट शूट अलग कोटेशन।<br>• <b>डिलीवरी<\/b> — अंतिम वीडियो समीक्षा और स्वीकृति के बाद दिए जाते हैं। पूरा भुगतान होने पर तय चैनल, उद्देश्य और अवधि में व्यावसायिक उपयोग अधिकार आपके होते हैं।<br>• <b>स्पेक<\/b> — 17-सेकंड सर्विस कट · मुख्य कट 22–25 सेकंड · 14-भाषा सबटाइटल शामिल। समय-सारिणी परामर्श में तय होती है।<br>• मुफ़्त 17-सेकंड सैंपल में मुफ़्त संशोधन शामिल नहीं है।",
    "q4": "टीम से लाइव 1:1 चैट",
    "aLive": "आपको हमारी टीम की लाइव 1:1 चैट से जोड़ा जा रहा है। कृपया एक पल रुकें।<br>अभी कोई उपलब्ध न हो तो अपना ईमेल भी लिख दें, देखते ही हम जवाब देंगे।",
    "dGreet": "नमस्ते, यह SHORTS EVOLVE प्रोडक्शन टीम है।<br>मुफ़्त आरक्षण, कीमत और प्रोडक्शन मानक का तुरंत जवाब पाएँ।",
    "dq1": "कीमतें और पैकेज",
    "da1": "<b>इस पेज पर — इवॉल्व गेट मुफ़्त आरक्षण #01<\/b><br>• 7-भाषा डिजिटल कार्ड + 5-लिंक हब 1+1 स्टार्टर — टाइम डील <b>99,000 KRW<\/b> (टैक्स अलग · अंतरराष्ट्रीय US$75)<br>• <b>$0 अग्रिम<\/b> · पहले 100 के लिए मुफ़्त आरक्षण (क्रम 1–30 अर्ली बर्ड: कस्टम लोगो + 5-सेकंड 3D मोशन लोगो मुफ़्त)<br>• आरक्षण क्रम से ईमेल पर प्रोडक्शन और भुगतान जानकारी — भुगतान से पहले 0 रुपये।<br><br><b>एजेंसी पैकेज (मॉड्यूलर)<\/b><br>• A-1 800,000 KRW से · B 100,000 KRW/चैनल · C-1 300,000 KRW से · पूरा C 1,300,000 KRW · D 100,000 KRW/मार्केटप्लेस · पूरा पैकेज 4,700,000 KRW",
    "dq2": "मुफ़्त 17-सेकंड सैंपल",
    "da2": "• एजेंसी लाइन का <b>मुफ़्त 17-सेकंड कस्टम सैंपल<\/b> तब बनता है जब आप नाम, फ़ोन, ईमेल और मनचाहा कॉन्सेप्ट छोड़ते हैं।<br>• मुफ़्त सैंपल पर Shorts Evolve एंडमार्क रहता है; पोर्टफ़ोलियो/प्रचार उपयोग की सहमति ज़रूरी है।<br>• मुफ़्त सैंपल में मुफ़्त संशोधन शामिल नहीं हैं और सैंपल का कोई शुल्क नहीं है।<br>• इस पेज का मुफ़्त आरक्षण ($0 अग्रिम) 7-भाषा डिजिटल कार्ड + लिंक हब स्टार्टर के लिए है।",
    "dq3": "संशोधन और डिलीवरी नियम",
    "da3": "• <b>शोरूम स्टार्टर<\/b> — डिलीवरी से पहले पूरा रिफ़ंड। डिलीवरी के बाद गलत लिंक और हमारी टाइपिंग गलतियाँ मुफ़्त ठीक होती हैं (संशोधन गिनती नहीं घटती)।<br>• <b>वीडियो एजेंसी<\/b> — तय स्कोप (सबटाइटल, कट, गति, रंग) में 2 मुफ़्त संशोधन; तीसरी बार से प्रति राउंड शुल्क। पूरा कॉन्सेप्ट बदलना और दोबारा शूटिंग अलग कोटेशन।<br>• अंतिम वीडियो समीक्षा और स्वीकृति के बाद दिए जाते हैं; पूरा भुगतान होने पर तय चैनल, उद्देश्य और अवधि में उपयोग अधिकार आपके होते हैं।",
    "dq4": "टीम से लाइव 1:1 चैट",
    "daLive": "आपको हमारी टीम की लाइव 1:1 चैट से जोड़ा जा रहा है। कृपया एक पल रुकें।<br>अभी कोई उपलब्ध न हो तो अपना ईमेल भी लिख दें, देखते ही हम जवाब देंगे।",
    "pFab": "पार्टनर सहायता",
    "pTitle": "पार्टनर लिस्टिंग सहायता",
    "pClose": "पार्टनर सहायता बंद करें",
    "pGreet": "नमस्ते, यह SHORTS EVOLVE पार्टनर टीम है।<br>लिस्टिंग शर्तों, लाभ और आवेदन के तरीके का तुरंत जवाब पाएँ।",
    "pq1": "लिस्टिंग शर्तें (कोई अग्रिम स्टॉक नहीं · डायरेक्ट शिपिंग)",
    "pa1": "• <b>कोई डिपॉज़िट नहीं, मासिक शुल्क नहीं, लिस्टिंग फ़ीस नहीं<\/b> — और कोई कंसाइनमेंट कमीशन नहीं। बिका नहीं तो कुछ नहीं लगता।<br>• ऑर्डर और भुगतान <b>14-भाषा इवॉल्व गेट शोरूम<\/b> पर लिए जाते हैं। विदेशी शिपिंग उस देश का स्थानीय पार्टनर <b>सीधे भेजता है (डायरेक्ट डिलीवरी)<\/b>। घरेलू सामान स्थानीय लॉजिस्टिक्स से जाता है (बेसिक शिपिंग 3,000 KRW ग्राहक द्वारा)।<br>• सप्लाई कीमत निर्माता से सीधे अनुबंध से तय होती है; पुष्ट खरीद के आधार पर <b>महीने में 2 बार सेटलमेंट<\/b> (25 तारीख · अगले महीने की 10 तारीख)।<br>• सप्लाई कीमत, सेटलमेंट, शिपिंग, रिटर्न और अनुबंध की शर्तें आवेदन के बाद ईमेल से तय होती हैं।",
    "pAct1": "लिस्टिंग शर्तें देखें →",
    "pq2": "14-भाषा शोरूम · वीडियो लाभ",
    "pa2": "• आपके 3–5 उत्पाद <b>14-भाषा GEO शोरूम<\/b> पर एक पैकेज के रूप में, <b>24-घंटे वन-टेबल रोटेशन<\/b> से दिखाए जाते हैं।<br>• चयनित पार्टनर को <b>17-सेकंड कस्टम वीडियो मुफ़्त + 5-चैनल वितरण<\/b> और <b>Google Shopping मुफ़्त लिस्टिंग (प्रोडक्ट फ़ीड)<\/b> मिलती है।<br>• शोरूम सेटअप <b>5 दिन के भीतर संचालन तरीके सहित हैंडओवर<\/b> होता है। (वेबसाइट 300,000 KRW · 2 वीडियो + 17-सेकंड सैंपल 800,000 KRW)",
    "pAct2": "शोरूम सैंपल देखें →",
    "pq3": "5-फ़ील्ड आसान लिस्टिंग फ़ॉर्म",
    "pa3": "• <b>बिज़नेस रजिस्ट्रेशन नंबर / Tax ID सत्यापित<\/b> करें, फिर 4 फ़ील्ड — कंपनी का नाम, फ़ोन, ईमेल, मुख्य उत्पाद (या वेबसाइट) — और एक सहमति चेकबॉक्स भरें। <b>5 फ़ील्ड, 10 सेकंड।<\/b><br>• सप्लाई कीमत, उत्पाद की असली फ़ोटो और सेटलमेंट खाता आवेदन के बाद ईमेल से लिए जाते हैं।<br>• हम 2–3 दिन में समीक्षा करते हैं और चयनित पार्टनर से ईमेल या फ़ोन पर संपर्क करते हैं।",
    "pAct3": "5-फ़ील्ड लिस्टिंग फ़ॉर्म खोलें →"
  },
  "de": {
    "fab": "Live-Chat",
    "title": "Schnelle Hilfe",
    "greet": "Hallo, hier ist das Shorts-Evolve-Produktionsteam.<br>Wählen Sie eine Frage – Sie erhalten sofort eine Antwort.",
    "foot": "Hilfe-Bot · Live-1:1-Chat mit dem Team",
    "other": "Andere Frage wählen",
    "close": "Hilfe schließen",
    "lForm": "Formular für kostenloses 17s-Muster öffnen →",
    "lFormDeals": "Formular für kostenlose Reservierung öffnen →",
    "lPrice": "Preise & FAQ ansehen →",
    "lGuide": "Leitfaden zu Standards & Preisen ansehen →",
    "lFaq": "FAQ ansehen →",
    "q1": "Preise & Pakete",
    "a1": "<b>Modulare Pakete — wählen Sie nur die gewünschten Stufen<\/b><br>• <b>A · Video<\/b> — A-1 800.000 KRW (2 Hauptschnitte + ein 17s-Schnitt) / A-2 1.600.000 KRW / A-3 2.400.000 KRW<br>• <b>B · 5-Kanal-Rollout<\/b> — 100.000 KRW pro Kanal (alle 5: 500.000 KRW)<br>• <b>C · 14-Sprachen-GEO-Showroom<\/b> — ab 300.000 KRW · volle C-Option 1.300.000 KRW<br>• <b>D · Globale Marktplätze<\/b> — 100.000 KRW pro Marktplatz (5 Marktplätze: 500.000 KRW)<br>• <b>A+B+C+D Komplettpaket 4.700.000 KRW ($3.460)<\/b> · zzgl. MwSt. · Einrichtung & Übergabe (keine Monatsgebühr)<br>• Volle C-Option enthält ein 63-Sekunden-Master-Showreel + eigenes Logo + 5s-3D-Motion-Logo als Geschenk.",
    "q2": "Kostenloses 17-Sekunden-Muster",
    "a2": "• Nennen Sie Name, Telefon, E-Mail und Ihr Wunschkonzept — wir erstellen <b>ein kostenloses 17-Sekunden-Muster für Ihre Marke<\/b>.<br>• Kostenlose Muster tragen das Shorts-Evolve-Endmark; Zustimmung zur Portfolio-/Werbenutzung ist erforderlich.<br>• Kostenlose Muster enthalten keine kostenlosen Korrekturen; für das Muster selbst wird nichts berechnet.<br>• Aus Logo und 2–3 Fotos, ohne Dreh, 14-Sprachen-Untertitel inklusive.",
    "q3": "Korrektur- & Lieferbedingungen",
    "a3": "• <b>Korrekturen<\/b> — innerhalb des vereinbarten Umfangs (Untertitel, Schnitte, Tempo, Farbe): <b>2 kostenlose Korrekturen<\/b>; ab der 3. Runde fällt eine Gebühr an. Vollständige Konzeptänderungen, Neudrehs und Drehs vor Ort werden separat angeboten.<br>• <b>Lieferung<\/b> — fertige Videos werden nach Prüfung und Freigabe geliefert. Nach vollständiger Zahlung gehen die kommerziellen Nutzungsrechte innerhalb der vereinbarten Kanäle, Zwecke und Laufzeit auf Sie über.<br>• <b>Format<\/b> — 17s-Service-Schnitt · Hauptschnitte 22–25s · 14-Sprachen-Untertitel inklusive. Der Zeitplan wird im Beratungsgespräch bestätigt.<br>• Kostenlose 17s-Muster enthalten keine kostenlosen Korrekturen.",
    "q4": "Live-1:1-Chat mit unserem Team",
    "aLive": "Wir verbinden Sie mit dem Live-1:1-Chat unseres Teams. Einen Moment bitte.<br>Ist gerade niemand da, hinterlassen Sie bitte auch Ihre E-Mail-Adresse – wir antworten, sobald wir nachsehen.",
    "dGreet": "Hallo, hier ist das Shorts-Evolve-Produktionsteam.<br>Sofortige Antworten zu kostenloser Reservierung, Preisen und Produktionsstandards.",
    "dq1": "Preise & Pakete",
    "da1": "<b>Auf dieser Seite — Evolve Gate kostenlose Reservierung Nr. 01<\/b><br>• Digitale Visitenkarte in 7 Sprachen + 5-Link-Hub 1+1 Starter — Timedeal <b>99.000 KRW<\/b> (zzgl. MwSt. · international US$75)<br>• <b>0 $ im Voraus<\/b> · kostenlose Reservierung für die ersten 100 (Nr. 1–30 Early Bird: eigenes Logo + 5s-3D-Motion-Logo gratis)<br>• Produktions- und Zahlungsinfos per E-Mail in Reservierungsreihenfolge — vorher zahlen Sie nichts.<br><br><b>Agenturpakete (modular)<\/b><br>• A-1 ab 800.000 KRW · B 100.000 KRW/Kanal · C-1 ab 300.000 KRW · volles C 1.300.000 KRW · D 100.000 KRW/Marktplatz · Komplettpaket 4.700.000 KRW",
    "dq2": "Kostenloses 17-Sekunden-Muster",
    "da2": "• Das <b>kostenlose 17-Sekunden-Wunschmuster<\/b> der Agenturlinie entsteht, wenn Sie Name, Telefon, E-Mail und Wunschkonzept hinterlassen.<br>• Kostenlose Muster tragen das Shorts-Evolve-Endmark; Zustimmung zur Portfolio-/Werbenutzung ist erforderlich.<br>• Kostenlose Muster enthalten keine kostenlosen Korrekturen; für das Muster selbst wird nichts berechnet.<br>• Die kostenlose Reservierung auf dieser Seite (0 $ im Voraus) gilt für die 7-Sprachen-Visitenkarte + Link-Hub Starter.",
    "dq3": "Korrektur- & Lieferbedingungen",
    "da3": "• <b>Showroom Starter<\/b> — vor der Lieferung volle Rückerstattung. Nach Lieferung werden falsche Links und unsere Tippfehler kostenlos korrigiert (ohne Korrekturzähler).<br>• <b>Videoproduktion<\/b> — 2 kostenlose Korrekturen im vereinbarten Umfang (Untertitel, Schnitte, Tempo, Farbe); ab der 3. Runde fällt eine Gebühr an. Vollständige Konzeptänderungen und Neudrehs werden separat angeboten.<br>• Fertige Videos werden nach Prüfung und Freigabe geliefert; nach vollständiger Zahlung liegen die Nutzungsrechte bei Ihnen innerhalb der vereinbarten Kanäle, Zwecke und Laufzeit.",
    "dq4": "Live-1:1-Chat mit unserem Team",
    "daLive": "Wir verbinden Sie mit dem Live-1:1-Chat unseres Teams. Einen Moment bitte.<br>Ist gerade niemand da, hinterlassen Sie bitte auch Ihre E-Mail-Adresse – wir antworten, sobald wir nachsehen.",
    "pFab": "Partner-Hilfe",
    "pTitle": "Hilfe zum Partner-Listing",
    "pClose": "Partner-Hilfe schließen",
    "pGreet": "Hallo, hier ist das Shorts-Evolve-Partnerteam.<br>Sofortige Antworten zu Listing-Bedingungen, Vorteilen und Bewerbung.",
    "pq1": "Listing-Bedingungen (kein Vorab-Lager · Direktversand)",
    "pa1": "• <b>Keine Kaution, keine Monatsgebühr, keine Listing-Gebühr<\/b> — und keine Kommissionsgebühr. Verkauft es sich nicht, zahlen Sie nichts.<br>• Bestellungen und Zahlungen laufen über den <b>14-Sprachen-Evolve-Gate-Showroom<\/b>. Der Auslandsversand erfolgt direkt durch den Partner des jeweiligen Landes <b>(Direktlieferung)<\/b>. Inlandsware geht über lokale Logistik (Basisversand 3.000 KRW zahlt der Kunde).<br>• Der Lieferpreis wird per Direktvertrag mit dem Hersteller festgelegt; Abrechnung zweimal im Monat (25. · 10. des Folgemonats) nach bestätigten Käufen.<br>• Lieferpreis, Abrechnung, Versand, Rückgaben und Vertragsbedingungen werden nach Bewerbung per E-Mail vereinbart.",
    "pAct1": "Listing-Bedingungen ansehen →",
    "pq2": "14-Sprachen-Showroom · Video-Vorteile",
    "pa2": "• Ihre 3–5 Produkte werden als ein Paket im <b>14-Sprachen-GEO-Showroom<\/b> präsentiert und im <b>24-Stunden-One-Table-Rotation<\/b> vorgestellt.<br>• Ausgewählte Partner erhalten <b>ein kostenloses 17-Sekunden-Wunschvideo + 5-Kanal-Distribution<\/b> und die kostenlose <b>Google-Shopping-Listung (Produkt-Feed)<\/b>.<br>• Der Showroom wird <b>innerhalb von 5 Tagen inklusive Betriebsanleitung übergeben<\/b>. (Website 300.000 KRW · 2 Videos + 17s-Muster 800.000 KRW)",
    "pAct2": "Showroom-Beispiel ansehen →",
    "pq3": "5-Felder-Schnellformular",
    "pa3": "• <b>Handelsregisternummer / Tax ID verifizieren<\/b>, dann 4 Felder — Firmenname, Telefon, E-Mail, Hauptprodukt (oder Website) — plus eine Zustimmungs-Checkbox. <b>5 Felder, 10 Sekunden.<\/b><br>• Lieferpreis, Originalproduktfotos und Abrechnungskonto werden nach Absenden per E-Mail ausgetauscht.<br>• Wir prüfen innerhalb von 2–3 Tagen und kontaktieren ausgewählte Partner per E-Mail oder Telefon.",
    "pAct3": "5-Felder-Listing-Formular öffnen →"
  },
  "ar": {
    "fab": "دردشة مباشرة",
    "title": "مساعدة سريعة",
    "greet": "مرحبًا، هذا فريق إنتاج Shorts Evolve.<br>اختر سؤالًا وسنجيبك فورًا.",
    "foot": "مساعد آلي · دردشة مباشرة 1:1 مع الفريق",
    "other": "اختر سؤالًا آخر",
    "close": "إغلاق المساعدة",
    "lForm": "فتح نموذج العينة المجانية 17 ثانية →",
    "lFormDeals": "فتح نموذج الحجز المجاني →",
    "lPrice": "عرض الأسعار والأسئلة الشائعة →",
    "lGuide": "عرض دليل المعايير والأسعار →",
    "lFaq": "عرض الأسئلة الشائعة →",
    "q1": "الأسعار والباقات",
    "a1": "<b>باقات مرنة — اختر المراحل التي تحتاجها فقط<\/b><br>• <b>A · الفيديو<\/b> — A-1 800,000 KRW (مقطعان رئيسيان + مقطع 17 ثانية) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>• <b>B · النشر على 5 قنوات<\/b> — 100,000 KRW لكل قناة (الخمس 500,000 KRW)<br>• <b>C · معرض GEO بـ14 لغة<\/b> — من 300,000 KRW · خيار C الكامل 1,300,000 KRW<br>• <b>D · المتاجر العالمية<\/b> — 100,000 KRW لكل متجر (5 متاجر 500,000 KRW)<br>• <b>الباقة الكاملة A+B+C+D 4,700,000 KRW ($3,460)<\/b> · الضريبة غير مشمولة · التجهيز ثم التسليم (بدون رسوم شهرية)<br>• يشمل خيار C الكامل هدية: شوريل رئيسي 63 ثانية + شعار مخصص + شعار ثلاثي الأبعاد متحرك 5 ثوانٍ.",
    "q2": "عينة مجانية 17 ثانية",
    "a2": "• اترك الاسم والهاتف والبريد والفكرة المطلوبة — نصنع لك <b>عينة واحدة مجانية 17 ثانية لعلامتك<\/b>.<br>• العينة المجانية تحمل علامة Shorts Evolve النهائية؛ ويلزم الموافقة على استخدامها في الأعمال الدعائية.<br>• العينة المجانية لا تشمل تعديلات مجانية ولا تُفرض أي تكلفة على العينة نفسها.<br>• تُصنع من الشعار و2–3 صور دون تصوير، مع ترجمة بـ14 لغة أساسًا.",
    "q3": "سياسة التعديل والتسليم",
    "a3": "• <b>التعديلات<\/b> — ضمن النطاق المتفق عليه (الترجمة، اللقطات، الإيقاع، اللون): <b>تعديلان مجانيان<\/b>؛ ومن الثالث توجد رسوم لكل جولة. تغيير الفكرة بالكامل وإعادة التصوير والتصوير الميداني تُسعَّر منفصلة.<br>• <b>التسليم<\/b> — تُسلَّم النسخ النهائية بعد المراجعة والموافقة. وبعد السداد الكامل تنتقل حقوق الاستخدام التجاري إليك ضمن القنوات والغرض والمدة المتفق عليها.<br>• <b>المواصفات<\/b> — مقطع خدمة 17 ثانية · المقاطع الرئيسية 22–25 ثانية · ترجمة 14 لغة مشمولة. يُثبَّت الجدول الزمني في الاستشارة.<br>• العينات المجانية 17 ثانية لا تشمل تعديلات مجانية.",
    "q4": "دردشة مباشرة 1:1 مع الفريق",
    "aLive": "نوصلك الآن بالدردشة المباشرة 1:1 مع فريقنا. لحظة من فضلك.<br>إن لم يكن أحد متاحًا الآن فاترك بريدك الإلكتروني وسنرد فور اطّلاعنا.",
    "dGreet": "مرحبًا، هذا فريق إنتاج Shorts Evolve.<br>إجابات فورية عن الحجز المجاني والأسعار ومعايير الإنتاج.",
    "dq1": "الأسعار والباقات",
    "da1": "<b>في هذه الصفحة — إيفولڤ جيت الحجز المجاني رقم 01<\/b><br>• بطاقة عمل رقمية بـ7 لغات + مركز روابط 5 روابط 1+1 ستارتر — عرض محدود <b>99,000 KRW<\/b> (الضريبة غير مشمولة · خارجيًا US$75)<br>• <b>0 $ مقدمًا<\/b> · حجز مجاني لأول 100 (الترتيب 1–30 الحجز المبكر: شعار مخصص + شعار ثلاثي الأبعاد متحرك 5 ثوانٍ مجانًا)<br>• نرسل تفاصيل التنفيذ والدفع بالبريد حسب ترتيب الحجز — لا تدفع شيئًا قبل ذلك.<br><br><b>باقات الوكالة (مرنة)<\/b><br>• A-1 من 800,000 KRW · B 100,000 KRW للقناة · C-1 من 300,000 KRW · C الكامل 1,300,000 KRW · D 100,000 KRW للمتجر · الباقة الكاملة 4,700,000 KRW",
    "dq2": "عينة مجانية 17 ثانية",
    "da2": "• <b>عينة مخصصة مجانية 17 ثانية<\/b> من خط الوكالة تُصنع عند ترك الاسم والهاتف والبريد والفكرة المطلوبة.<br>• العينة المجانية تحمل علامة Shorts Evolve النهائية؛ ويلزم الموافقة على استخدامها في الأعمال الدعائية.<br>• العينة المجانية لا تشمل تعديلات مجانية ولا تُفرض أي تكلفة على العينة نفسها.<br>• الحجز المجاني في هذه الصفحة (0 $ مقدمًا) خاص ببطاقة العمل الرقمية بـ7 لغات + ستارتر مركز الروابط.",
    "dq3": "سياسة التعديل والتسليم",
    "da3": "• <b>ستارتر المعرض<\/b> — استرداد كامل قبل التسليم. وبعد التسليم تُصحَّح الروابط الخاطئة والأخطاء المطبعية من جانبنا مجانًا دون خصم من عدد التعديلات.<br>• <b>إنتاج الفيديو<\/b> — تعديلان مجانيان ضمن النطاق المتفق عليه (الترجمة، اللقطات، الإيقاع، اللون)؛ ومن الثالث رسوم لكل جولة. تغيير الفكرة بالكامل وإعادة التصوير تُسعَّر منفصلة.<br>• تُسلَّم النسخ النهائية بعد المراجعة والموافقة؛ وبعد السداد الكامل تنتقل حقوق الاستخدام إليك ضمن القنوات والغرض والمدة المتفق عليها.",
    "dq4": "دردشة مباشرة 1:1 مع الفريق",
    "daLive": "نوصلك الآن بالدردشة المباشرة 1:1 مع فريقنا. لحظة من فضلك.<br>إن لم يكن أحد متاحًا الآن فاترك بريدك الإلكتروني وسنرد فور اطّلاعنا.",
    "pFab": "استفسار الشركاء",
    "pTitle": "دليل إدراج الشركاء",
    "pClose": "إغلاق دليل الشركاء",
    "pGreet": "مرحبًا، هذه team شركاء Shorts Evolve.<br>إجابات فورية عن شروط الإدراج والمزايا وطريقة التقديم.",
    "pq1": "شروط الإدراج (لا شراء مسبق · شحن مباشر)",
    "pa1": "• <b>لا دفعة مقدمة ولا رسوم شهرية ولا رسوم إدراج<\/b>، ولا عمولة أمانة — إن لم يُبَع فلا تدفع شيئًا.<br>• تُستقبل الطلبات والمدفوعات عبر <b>معرض إيفولڤ جيت بـ14 لغة<\/b>، والشحن الخارجي يقوم به شريك كل دولة <b>مباشرةً (شحن مباشر)<\/b>. المنتجات المحلية تُشحن بالخدمات المحلية (الشحن الأساسي 3,000 KRW على العميل).<br>• يُحدَّد سعر التوريد بعقد مباشر مع المصنع، والتسوية <b>مرتان شهريًا<\/b> (25 · 10 من الشهر التالي) بحسب المشتريات المؤكدة.<br>• سعر التوريد والتسوية والشحن والإرجاع وشروط العقد تُتفق عبر البريد بعد التقديم.",
    "pAct1": "عرض شروط الإدراج →",
    "pq2": "معرض 14 لغة · مزايا الفيديو",
    "pa2": "• تُعرض منتجاتك (3–5) كباقة واحدة في <b>معرض GEO بـ14 لغة<\/b> بدوران <b>طاولة واحدة على مدار 24 ساعة<\/b>.<br>• يحصل الشركاء المختارون على <b>فيديو مخصص 17 ثانية مجانًا + نشر على 5 قنوات<\/b>، بالإضافة إلى <b>إدراج مجاني في Google Shopping (feed المنتجات)<\/b>.<br>• يُسلَّم المعرض <b>خلال 5 أيام مع طريقة التشغيل<\/b>. (موقع 300,000 KRW · فيديوهان + عينة 17 ثانية 800,000 KRW)",
    "pAct2": "عرض نموذج المعرض →",
    "pq3": "نموذج إدراج سريع من 5 خانات",
    "pa3": "• بعد <b>توثيق رقم السجل التجاري / Tax ID<\/b> املأ 4 خانات — اسم الشركة، الهاتف، البريد، المنتج الرئيسي (أو الموقع) — مع مربع موافقة واحد. <b>5 خانات، 10 ثوانٍ.<\/b><br>• سعر التوريد وصور المنتجات الأصلية وحساب التسوية تُتبادل بالبريد بعد الإرسال.<br>• نراجع خلال 2–3 أيام ونتواصل مع الشركاء المختارين بالبريد أو الهاتف.",
    "pAct3": "فتح نموذج الإدراج بـ5 خانات →"
  },
  "pt": {
    "fab": "Chat ao vivo",
    "title": "Ajuda rápida",
    "greet": "Olá, aqui é a equipe de produção da Shorts Evolve.<br>Escolha uma pergunta e respondemos na hora.",
    "foot": "Bot de ajuda · Chat ao vivo 1:1 com a equipe",
    "other": "Escolher outra pergunta",
    "close": "Fechar ajuda",
    "lForm": "Abrir formulário de amostra grátis de 17s →",
    "lFormDeals": "Abrir formulário de reserva grátis →",
    "lPrice": "Ver preços e perguntas frequentes →",
    "lGuide": "Ver guia de padrões e preços →",
    "lFaq": "Ver perguntas frequentes →",
    "q1": "Preços e pacotes",
    "a1": "<b>Pacotes modulares — escolha só as etapas que precisa<\/b><br>• <b>A · Vídeo<\/b> — A-1 800.000 KRW (2 cortes principais + 1 corte de 17s) / A-2 1.600.000 KRW / A-3 2.400.000 KRW<br>• <b>B · Distribuição em 5 canais<\/b> — 100.000 KRW por canal (os 5: 500.000 KRW)<br>• <b>C · Showroom GEO em 14 idiomas<\/b> — a partir de 300.000 KRW · opção C completa 1.300.000 KRW<br>• <b>D · Marketplaces globais<\/b> — 100.000 KRW por marketplace (5: 500.000 KRW)<br>• <b>Pacote completo A+B+C+D 4.700.000 KRW (US$3.460)<\/b> · impostos à parte · configuração e entrega (sem mensalidade)<br>• A opção C completa inclui de brinde um showreel master de 63 segundos + logo exclusivo + logo 3D animado de 5s.",
    "q2": "Amostra grátis de 17 segundos",
    "a2": "• Deixe seu nome, telefone, e-mail e o conceito desejado — fazemos <b>uma amostra grátis de 17 segundos para sua marca<\/b>.<br>• As amostras grátis levam a marca final da Shorts Evolve; é necessário concordar com o uso em portfólio/divulgação.<br>• Amostras grátis não incluem revisões grátis e nada é cobrado pela amostra em si.<br>• Produzida com logo e 2–3 fotos, sem gravação, com legendas em 14 idiomas incluídas.",
    "q3": "Política de revisões e entrega",
    "a3": "• <b>Revisões<\/b> — dentro do escopo acordado (legendas, cortes, ritmo, cor): <b>2 revisões grátis<\/b>; a partir da 3.ª, há uma taxa por rodada. Mudança total de conceito, regravações e gravações em loco são orçadas à parte.<br>• <b>Entrega<\/b> — os vídeos finais são entregues após revisão e aprovação. Com o pagamento integral, os direitos de uso comercial são seus nos canais, fins e prazo acordados.<br>• <b>Formato<\/b> — corte de serviço de 17s · cortes principais de 22–25s · legendas em 14 idiomas incluídas. O cronograma é confirmado na consulta.<br>• Amostras grátis de 17s não incluem revisões grátis.",
    "q4": "Chat ao vivo 1:1 com a equipe",
    "aLive": "Conectando você ao chat ao vivo 1:1 com a equipe. Só um instante.<br>Se não houver ninguém disponível agora, deixe seu e-mail e responderemos assim que verificarmos.",
    "dGreet": "Olá, aqui é a equipe de produção da Shorts Evolve.<br>Respostas na hora sobre reserva grátis, preços e padrões de produção.",
    "dq1": "Preços e pacotes",
    "da1": "<b>Nesta página — Evolve Gate reserva grátis n.º 01<\/b><br>• Cartão de visita digital em 7 idiomas + link hub 1+1 starter — oferta relâmpago <b>99.000 KRW<\/b> (impostos à parte · US$75 internacional)<br>• <b>US$0 adiantado<\/b> · reserva grátis para os primeiros 100 (n.º 1–30 early bird: logo exclusivo + logo 3D animado de 5s grátis)<br>• Detalhes de produção e pagamento por e-mail na ordem da reserva — nada é cobrado antes disso.<br><br><b>Pacotes de agência (modulares)<\/b><br>• A-1 a partir de 800.000 KRW · B 100.000 KRW/canal · C-1 a partir de 300.000 KRW · C completa 1.300.000 KRW · D 100.000 KRW/marketplace · pacote completo 4.700.000 KRW",
    "dq2": "Amostra grátis de 17 segundos",
    "da2": "• A <b>amostra personalizada grátis de 17 segundos<\/b> da linha de agência é feita quando você deixa nome, telefone, e-mail e o conceito desejado.<br>• As amostras grátis levam a marca final da Shorts Evolve; é necessário concordar com o uso em portfólio/divulgação.<br>• Amostras grátis não incluem revisões grátis e nada é cobrado pela amostra.<br>• A reserva grátis desta página (US$0 adiantado) vale para o cartão digital em 7 idiomas + link hub starter.",
    "dq3": "Política de revisões e entrega",
    "da3": "• <b>Showroom starter<\/b> — reembolso total antes da entrega. Depois da entrega, links errados e nossos erros de digitação são corrigidos sem custo (sem descontar revisões).<br>• <b>Produção de vídeo<\/b> — 2 revisões grátis dentro do escopo acordado (legendas, cortes, ritmo, cor); a partir da 3.ª, taxa por rodada. Mudança total de conceito e regravações são orçadas à parte.<br>• Os vídeos finais são entregues após revisão e aprovação; com o pagamento integral, os direitos de uso são seus nos canais, fins e prazo acordados.",
    "dq4": "Chat ao vivo 1:1 com a equipe",
    "daLive": "Conectando você ao chat ao vivo 1:1 com a equipe. Só um instante.<br>Se não houver ninguém disponível agora, deixe seu e-mail e responderemos assim que verificarmos.",
    "pFab": "Ajuda a parceiros",
    "pTitle": "Ajuda de cadastro de parceiros",
    "pClose": "Fechar ajuda a parceiros",
    "pGreet": "Olá, aqui é a equipe de parceiros da Shorts Evolve.<br>Respostas na hora sobre condições, benefícios e como se cadastrar.",
    "pq1": "Condições de cadastro (sem estoque inicial · envio direto)",
    "pa1": "• <b>Sem depósito, sem mensalidade, sem taxa de cadastro<\/b> — e sem comissão de consignação. Se não vender, você não paga nada.<br>• Pedidos e pagamentos são feitos no <b>showroom Evolve Gate em 14 idiomas<\/b>. O envio internacional é feito diretamente pelo parceiro de cada país <b>(entrega direta)<\/b>. Produtos nacionais saem pela logística local (frete básico de 3.000 KRW pago pelo cliente).<br>• O preço de fornecimento é definido por contrato direto com o fabricante; liquidação duas vezes ao mês (dia 25 · dia 10 do mês seguinte) conforme compras confirmadas.<br>• Preço, liquidação, frete, devoluções e condições são combinados por e-mail após o cadastro.",
    "pAct1": "Ver condições de cadastro →",
    "pq2": "Showroom 14 idiomas · benefícios em vídeo",
    "pa2": "• Seus 3–5 produtos são apresentados como um pacote no <b>showroom GEO em 14 idiomas<\/b>, em rotação na mesa única por 24 horas.<br>• Parceiros selecionados recebem <b>vídeo personalizado de 17 segundos grátis + distribuição em 5 canais<\/b> e inclusão grátis no Google Shopping (feed de produtos).<br>• A configuração do showroom é entregue com o modo de operação em 5 dias. (Site 300.000 KRW · 2 vídeos + amostra 17s 800.000 KRW)",
    "pAct2": "Ver exemplo de showroom →",
    "pq3": "Formulário rápido de 5 campos",
    "pa3": "• Verifique seu número de registro comercial / Tax ID e preencha 4 campos — nome da empresa, telefone, e-mail, produto principal (ou site) — mais uma caixa de consentimento. <b>5 campos, 10 segundos.<\/b><br>• Preço de fornecimento, fotos originais e conta de liquidação são combinados por e-mail após o envio.<br>• Revisamos em 2–3 dias e contatamos os parceiros selecionados por e-mail ou telefone.",
    "pAct3": "Abrir formulário de 5 campos →"
  },
  "it": {
    "fab": "Chat dal vivo",
    "title": "Guida rapida",
    "greet": "Ciao, siamo il team di produzione di Shorts Evolve.<br>Scegli una domanda e ti rispondiamo subito.",
    "foot": "Bot di assistenza · Chat dal vivo 1:1 con il team",
    "other": "Scegli un’altra domanda",
    "close": "Chiudi guida",
    "lForm": "Apri il modulo per il campione gratuito 17s →",
    "lFormDeals": "Apri il modulo di prenotazione gratuita →",
    "lPrice": "Vedi prezzi e FAQ →",
    "lGuide": "Vedi la guida a standard e prezzi →",
    "lFaq": "Vedi le FAQ →",
    "q1": "Prezzi e pacchetti",
    "a1": "<b>Pacchetti modulari — scegli solo le fasi che ti servono<\/b><br>• <b>A · Video<\/b> — A-1 800.000 KRW (2 tagli principali + 1 taglio da 17s) / A-2 1.600.000 KRW / A-3 2.400.000 KRW<br>• <b>B · Diffusione su 5 canali<\/b> — 100.000 KRW per canale (tutti e 5: 500.000 KRW)<br>• <b>C · Showroom GEO in 14 lingue<\/b> — da 300.000 KRW · opzione C completa 1.300.000 KRW<br>• <b>D · Marketplace globali<\/b> — 100.000 KRW per marketplace (5: 500.000 KRW)<br>• <b>Pacchetto completo A+B+C+D 4.700.000 KRW ($3.460)<\/b> · IVA esclusa · setup e consegna (nessun canone mensile)<br>• L’opzione C completa include in omaggio uno showreel master di 63 secondi + logo dedicato + logo 3D animato da 5s.",
    "q2": "Campione gratuito di 17 secondi",
    "a2": "• Lascia nome, telefono, email e il concept che desideri: realizziamo <b>un campione gratuito di 17 secondi per il tuo brand<\/b>.<br>• I campioni gratuiti includono l’endmark Shorts Evolve; serve il consenso all’uso in portfolio/promozione.<br>• I campioni gratuiti non includono revisioni gratuite e nulla viene addebitato per il campione.<br>• Realizzato da logo e 2–3 foto, senza riprese, con sottotitoli in 14 lingue inclusi.",
    "q3": "Politica di revisioni e consegna",
    "a3": "• <b>Revisioni<\/b> — nell’ambito concordato (sottotitoli, tagli, ritmo, colore): <b>2 revisioni gratuite<\/b>; dalla 3ª si applica un costo per giro. Cambi totali di concept, nuove riprese e riprese in loco sono quotati a parte.<br>• <b>Consegna<\/b> — i video finali vengono consegnati dopo verifica e approvazione. Con il pagamento integrale i diritti d’uso commerciale sono tuoi nei canali, finalità e durata concordati.<br>• <b>Formato<\/b> — taglio servizio 17s · tagli principali 22–25s · sottotitoli in 14 lingue inclusi. Il calendario si conferma in consulenza.<br>• I campioni gratuiti di 17s non includono revisioni gratuite.",
    "q4": "Chat dal vivo 1:1 con il team",
    "aLive": "Ti stiamo collegando alla chat dal vivo 1:1 con il team. Un attimo.<br>Se ora non c’è nessuno disponibile, lascia la tua email e ti risponderemo appena controlliamo.",
    "dGreet": "Ciao, siamo il team di produzione di Shorts Evolve.<br>Risposte immediate su prenotazione gratuita, prezzi e standard di produzione.",
    "dq1": "Prezzi e pacchetti",
    "da1": "<b>In questa pagina — Evolve Gate prenotazione gratuita n. 01<\/b><br>• Biglietto da visita digitale in 7 lingue + link hub 1+1 starter — timedeal <b>99.000 KRW<\/b> (IVA esclusa · internazionale US$75)<br>• <b>$0 in anticipo<\/b> · prenotazione gratuita per i primi 100 (n. 1–30 early bird: logo dedicato + logo 3D animato da 5s gratis)<br>• Dettagli di produzione e pagamento via email in ordine di prenotazione — prima non paghi nulla.<br><br><b>Pacchetti agenzia (modulari)<\/b><br>• A-1 da 800.000 KRW · B 100.000 KRW/canale · C-1 da 300.000 KRW · C completa 1.300.000 KRW · D 100.000 KRW/marketplace · pacchetto completo 4.700.000 KRW",
    "dq2": "Campione gratuito di 17 secondi",
    "da2": "• Il <b>campione personalizzato gratuito di 17 secondi<\/b> della linea agenzia si realizza lasciando nome, telefono, email e il concept desiderato.<br>• I campioni gratuiti includono l’endmark Shorts Evolve; serve il consenso all’uso in portfolio/promozione.<br>• I campioni gratuiti non includono revisioni gratuite e nulla viene addebitato per il campione.<br>• La prenotazione gratuita di questa pagina ($0 in anticipo) riguarda il biglietto da visita digitale in 7 lingue + link hub starter.",
    "dq3": "Politica di revisioni e consegna",
    "da3": "• <b>Showroom starter<\/b> — rimborso totale prima della consegna. Dopo la consegna, link errati ed errori di battitura nostri vengono corretti gratis (senza scalare le revisioni).<br>• <b>Produzione video<\/b> — 2 revisioni gratuite nell’ambito concordato (sottotitoli, tagli, ritmo, colore); dalla 3ª si applica un costo per giro. Cambi totali di concept e nuove riprese sono quotati a parte.<br>• I video finali vengono consegnati dopo verifica e approvazione; con il pagamento integrale i diritti d’uso sono tuoi nei canali, finalità e durata concordati.",
    "dq4": "Chat dal vivo 1:1 con il team",
    "daLive": "Ti stiamo collegando alla chat dal vivo 1:1 con il team. Un attimo.<br>Se ora non c’è nessuno disponibile, lascia la tua email e ti risponderemo appena controlliamo.",
    "pFab": "Assistenza partner",
    "pTitle": "Assistenza inserimento partner",
    "pClose": "Chiudi assistenza partner",
    "pGreet": "Ciao, siamo il team partner di Shorts Evolve.<br>Risposte immediate su condizioni, vantaggi e come candidarsi.",
    "pq1": "Condizioni di inserimento (nessuno stock iniziale · spedizione diretta)",
    "pa1": "• <b>Nessun deposito, nessun canone mensile, nessuna quota di inserimento<\/b> — e nessuna provvigione in conto vendita. Se non vende, non paghi nulla.<br>• Ordini e pagamenti sono gestiti sullo <b>showroom Evolve Gate in 14 lingue<\/b>. La spedizione estera è curata direttamente dal partner di ogni paese <b>(consegna diretta)<\/b>. I prodotti nazionali partono con logistica locale (spedizione base 3.000 KRW a carico del cliente).<br>• Il prezzo di fornitura è fissato con contratto diretto col produttore; liquidazione due volte al mese (giorno 25 · giorno 10 del mese successivo) sugli acquisti confermati.<br>• Prezzo di fornitura, liquidazione, spedizioni, resi e condizioni contrattuali si concordano via email dopo la candidatura.",
    "pAct1": "Vedi le condizioni di inserimento →",
    "pq2": "Showroom 14 lingue · vantaggi video",
    "pa2": "• I tuoi 3–5 prodotti sono presentati in un unico pacchetto sullo <b>showroom GEO in 14 lingue<\/b>, in rotazione sul tavolo unico 24 ore su 24.<br>• I partner selezionati ricevono <b>un video personalizzato di 17 secondi gratis + diffusione su 5 canali<\/b> e l’inserimento gratuito su Google Shopping (feed prodotti).<br>• Lo showroom viene consegnato con il metodo di gestione entro 5 giorni. (Sito 300.000 KRW · 2 video + campione 17s 800.000 KRW)",
    "pAct2": "Vedi esempio di showroom →",
    "pq3": "Modulo rapido in 5 campi",
    "pa3": "• Verifica il numero di registrazione commerciale / Tax ID, poi compila 4 campi — ragione sociale, telefono, email, prodotto principale (o sito) — più una casella di consenso. <b>5 campi, 10 secondi.<\/b><br>• Prezzo di fornitura, foto originali e conto di liquidazione si scambiano via email dopo l’invio.<br>• Valutiamo entro 2–3 giorni e contattiamo i partner selezionati via email o telefono.",
    "pAct3": "Apri il modulo in 5 campi →"
  },
  "th": {
    "fab": "แชทสด",
    "title": "ช่วยเหลือด่วน",
    "greet": "สวัสดี นี่คือทีมผลิต Shorts Evolve<br>เลือกคำถามด้านล่างได้เลย เรามีคำตอบให้ทันที",
    "foot": "บอทช่วยเหลือ · แชทสด 1:1 กับทีมงาน",
    "other": "เลือกคำถามอื่น",
    "close": "ปิดช่วยเหลือ",
    "lForm": "เปิดแบบฟอร์มขอตัวอย่าง 17 วิ ฟรี →",
    "lFormDeals": "เปิดแบบฟอร์มจองฟรี →",
    "lPrice": "ดูราคาและคำถามที่พบบ่อย →",
    "lGuide": "ดูมาตรฐานการผลิตและราคา →",
    "lFaq": "ดูคำถามที่พบบ่อย →",
    "q1": "ราคาและแพ็กเกจ",
    "a1": "<b>แพ็กเกจแบบโมดูล — เลือกเฉพาะขั้นตอนที่ต้องการ<\/b><br>• <b>A · วิดีโอ<\/b> — A-1 800,000 KRW (คลิปหลัก 2 + คลิป 17 วิ) / A-2 1,600,000 KRW / A-3 2,400,000 KRW<br>• <b>B · เผยแพร่ 5 ช่องทาง<\/b> — ช่องละ 100,000 KRW (ครบ 5 ช่อง 500,000 KRW)<br>• <b>C · โชว์รูม GEO 14 ภาษา<\/b> — เริ่ม 300,000 KRW · ตัวเลือก C ครบชุด 1,300,000 KRW<br>• <b>D · มาร์เก็ตเพลสทั่วโลก<\/b> — แห่งละ 100,000 KRW (5 แห่ง 500,000 KRW)<br>• <b>แพ็กเกจครบ A+B+C+D 4,700,000 KRW ($3,460)<\/b> · ไม่รวมภาษี · ติดตั้งและส่งมอบ (ไม่มีค่าธรรมเนียมรายเดือน)<br>• ตัวเลือก C ครบชุดแถมโชว์รีลหลัก 63 วินาที + โลโก้เฉพาะ + โลโก้ 3D เคลื่อนไหว 5 วินาที",
    "q2": "ตัวอย่างฟรี 17 วินาที",
    "a2": "• ฝากชื่อ เบอร์โทร อีเมล และคอนเซปต์ที่ต้องการ แล้วเราจะทำ<b>ตัวอย่าง 17 วินาทีเฉพาะแบรนด์ให้ฟรี 1 คลิป<\/b><br>• ตัวอย่างฟรีมีแบรนด์ท้าย Shorts Evolve และต้องยินยอมให้ใช้เผยแพร่ผลงาน<br>• ตัวอย่างฟรีไม่รวมการแก้ไขฟรี และไม่คิดค่าทำตัวอย่าง<br>• ใช้โลโก้และรูป 2–3 รูป ทำโดยไม่ต้องถ่าย และมีคำบรรยาย 14 ภาษาให้เป็นค่าเริ่มต้น<br>",
    "q3": "เกณฑ์การแก้ไขและส่งมอบ",
    "a3": "• <b>การแก้ไข<\/b> — ในขอบเขตที่ตกลง (คำบรรยาย คัต จังหวะ สี) <b>แก้ฟรี 2 ครั้ง<\/b> ครั้งที่ 3 เป็นต้นไปคิดตามรอบ เปลี่ยนคอนเซปต์ทั้งหมด ถ่ายใหม่ หรือถ่ายหน้างาน คิดราคาแยก<br>• <b>การส่งมอบ<\/b> — ส่งไฟล์จริงหลังตรวจสอบและอนุมัติ ชำระครบแล้วสิทธิ์ใช้เชิงพาณิชย์เป็นของคุณตามช่องทาง วัตถุประสงค์ และระยะเวลาที่ตกลง<br>• <b>สเปก<\/b> — คลิปบริการ 17 วิ · คลิปหลัก 22–25 วิ · คำบรรยาย 14 ภาษามาให้ กำหนดการยืนยันในการปรึกษา<br>• ตัวอย่างฟรี 17 วิ ไม่รวมการแก้ไขฟรี",
    "q4": "แชทสด 1:1 กับทีมงาน",
    "aLive": "กำลังเชื่อมต่อแชทสด 1:1 กับทีมงาน โปรดรอสักครู่<br>ถ้าขณะนี้ไม่มีเจ้าหน้าที่ ฝากอีเมลไว้ด้วย แล้วเราจะตอบกลับทันทีที่ตรวจสอบ",
    "dGreet": "สวัสดี นี่คือทีมผลิต Shorts Evolve<br>ตอบทันทีเรื่องการจองฟรี ราคา และมาตรฐานการผลิต",
    "dq1": "ราคาและแพ็กเกจ",
    "da1": "<b>หน้านี้ — Evolve Gate จองฟรีลำดับที่ 01<\/b><br>• นามบัตรดิจิทัล 7 ภาษา + ลิงก์ฮับ 5 ลิงก์ 1+1 สตาร์ทเตอร์ — ดีลเร่งด่วน <b>99,000 KRW<\/b> (ไม่รวมภาษี · ต่างประเทศ US$75)<br>• <b>จ่ายล่วงหน้า $0<\/b> · จองฟรี 100 คนแรก (ลำดับ 1–30 early bird: โลโก้เฉพาะ + โลโก้ 3D เคลื่อนไหว 5 วิ ฟรี)<br>• ส่งรายละเอียดการผลิตและชำระทางอีเมลตามลำดับการจอง — ก่อนนั้นจ่าย 0<br><br><b>แพ็กเกจตัวแทน (โมดูล)<\/b><br>• A-1 เริ่ม 800,000 KRW · B ช่องละ 100,000 KRW · C-1 เริ่ม 300,000 KRW · C ครบ 1,300,000 KRW · D แห่งละ 100,000 KRW · ครบชุด 4,700,000 KRW",
    "dq2": "ตัวอย่างฟรี 17 วินาที",
    "da2": "• <b>ตัวอย่างเฉพาะ 17 วินาทีฟรี<\/b> ของสายตัวแทน ทำเมื่อฝากชื่อ เบอร์โทร อีเมล และคอนเซปต์ที่ต้องการ<br>• ตัวอย่างฟรีมีแบรนด์ท้าย Shorts Evolve และต้องยินยอมให้ใช้เผยแพร่ผลงาน<br>• ตัวอย่างฟรีไม่รวมการแก้ไขฟรี และไม่คิดค่าทำตัวอย่าง<br>• การจองฟรีในหน้านี้ (จ่ายล่วงหน้า $0) สำหรับนามบัตรดิจิทัล 7 ภาษา + ลิงก์ฮับสตาร์ทเตอร์",
    "dq3": "เกณฑ์การแก้ไขและส่งมอบ",
    "da3": "• <b>โชว์รูมสตาร์ทเตอร์<\/b> — คืนเงินเต็มจำนวนก่อนส่งมอบ หลังส่งมอบ แก้ลิงก์ผิดและคำผิดของเราให้ฟรีโดยไม่หักจำนวนครั้งแก้ไข<br>• <b>ผลิตวิดีโอ<\/b> — แก้ฟรี 2 ครั้งในขอบเขตที่ตกลง (คำบรรยาย คัต จังหวะ สี) ครั้งที่ 3 เป็นต้นไปคิดตามรอบ เปลี่ยนคอนเซปต์ทั้งหมดและถ่ายใหม่คิดแยก<br>• ส่งไฟล์จริงหลังตรวจสอบและอนุมัติ ชำระครบแล้วสิทธิ์การใช้งานเป็นของคุณตามช่องทาง วัตถุประสงค์ และระยะเวลาที่ตกลง",
    "dq4": "แชทสด 1:1 กับทีมงาน",
    "daLive": "กำลังเชื่อมต่อแชทสด 1:1 กับทีมงาน โปรดรอสักครู่<br>ถ้าขณะนี้ไม่มีเจ้าหน้าที่ ฝากอีเมลไว้ด้วย แล้วเราจะตอบกลับทันทีที่ตรวจสอบ",
    "pFab": "ปรึกษาพาร์ทเนอร์",
    "pTitle": "คู่มือลงขายพาร์ทเนอร์",
    "pClose": "ปิดคู่มือพาร์ทเนอร์",
    "pGreet": "สวัสดี นี่คือทีมพาร์ทเนอร์ Shorts Evolve<br>ตอบทันทีเรื่องเงื่อนไข สิทธิประโยชน์ และวิธีสมัคร",
    "pq1": "เงื่อนไขลงขาย (ไม่ต้องซื้อสต็อก · ส่งตรง)",
    "pa1": "• <b>ไม่มีเงินมัดจำ ไม่มีรายเดือน ไม่มีค่าลงขาย<\/b> และไม่มีค่าคอมฝากขาย — ขายไม่ได้จ่าย 0<br>• รับชำระและออเดอร์ที่<b>โชว์รูม Evolve Gate 14 ภาษา<\/b> จัดส่งต่างประเทศโดยพาร์ทเนอร์ในแต่ละประเทศ<b>ส่งตรง<\/b> สินค้าในประเทศส่งด้วยขนส่งในประเทศ (ค่าส่งพื้นฐาน 3,000 KRW ลูกค้าจ่าย)<br>• ราคาส่งกำหนดโดยสัญญาตรงกับผู้ผลิต ชำระ<b>เดือนละ 2 ครั้ง<\/b> (วันที่ 25 · วันที่ 10 เดือนถัดไป) ตามยอดยืนยันซื้อ<br>• ราคาส่ง การชำระ ค่าส่ง การคืนสินค้า และรายละเอียดสัญญา ตกลงทางอีเมลหลังสมัคร",
    "pAct1": "ดูเงื่อนไขลงขาย →",
    "pq2": "โชว์รูม 14 ภาษา · สิทธิประโยชน์วิดีโอ",
    "pa2": "• สินค้า 3–5 รายการถูกนำเสนอเป็นแพ็กเกจเดียวบน<b>โชว์รูม GEO 14 ภาษา<\/b> หมุนเวียน<b>โต๊ะเดียว 24 ชั่วโมง<\/b><br>• พาร์ทเนอร์ที่ได้รับคัดเลือกได้<b>วิดีโอเฉพาะ 17 วินาทีฟรี + เผยแพร่ 5 ช่องทาง<\/b> และลง<b>Google Shopping ฟรี (ฟีดสินค้า)<\/b><br>• ตั้งโชว์รูมและส่งมอบวิธีปฏิบัติภายใน <b>5 วัน<\/b> (เว็บไซต์ 300,000 KRW · วิดีโอ 2 + ตัวอย่าง 17 วิ 800,000 KRW)",
    "pAct2": "ดูตัวอย่างโชว์รูม →",
    "pq3": "แบบฟอร์มลงขาย 5 ช่อง",
    "pa3": "• <b>ยืนยันเลขทะเบียนการค้า / Tax ID<\/b> แล้วกรอก 4 ช่อง — ชื่อบริษัท เบอร์โทร อีเมล สินค้าหลัก (หรือเว็บไซต์) — และติ๊กยินยอม 1 ช่อง <b>รวม 5 ช่อง 10 วินาที<\/b><br>• ราคาส่ง รูปสินค้าต้นฉบับ และบัญชีรับเงิน แลกเปลี่ยนทางอีเมลหลังส่ง<br>• ตรวจสอบภายใน 2–3 วัน และติดต่อผู้ที่ได้รับคัดเลือกทางอีเมลหรือโทรศัพท์",
    "pAct3": "เปิดแบบฟอร์มลงขาย 5 ช่อง →"
  },
  "id": {
    "fab": "Chat langsung",
    "title": "Bantuan cepat",
    "greet": "Halo, ini tim produksi Shorts Evolve.<br>Pilih pertanyaan Anda dan kami jawab segera.",
    "foot": "Bot bantuan · Chat langsung 1:1 dengan tim",
    "other": "Pilih pertanyaan lain",
    "close": "Tutup bantuan",
    "lForm": "Buka formulir sampel gratis 17 detik →",
    "lFormDeals": "Buka formulir reservasi gratis →",
    "lPrice": "Lihat harga & FAQ →",
    "lGuide": "Lihat panduan standar & harga →",
    "lFaq": "Lihat FAQ →",
    "q1": "Harga & paket",
    "a1": "<b>Paket modular — pilih tahap yang Anda butuhkan saja<\/b><br>• <b>A · Video<\/b> — A-1 800.000 KRW (2 potongan utama + 1 potongan 17 detik) / A-2 1.600.000 KRW / A-3 2.400.000 KRW<br>• <b>B · Distribusi 5 kanal<\/b> — 100.000 KRW per kanal (kelimanya 500.000 KRW)<br>• <b>C · Showroom GEO 14 bahasa<\/b> — mulai 300.000 KRW · opsi C lengkap 1.300.000 KRW<br>• <b>D · Marketplace global<\/b> — 100.000 KRW per marketplace (5 marketplace 500.000 KRW)<br>• <b>Paket lengkap A+B+C+D 4.700.000 KRW ($3.460)<\/b> · belum termasuk PPN · setup dan serah terima (tanpa biaya bulanan)<br>• Opsi C lengkap menyertakan showreel master 63 detik + logo khusus + logo 3D bergerak 5 detik gratis.",
    "q2": "Sampel gratis 17 detik",
    "a2": "• Tinggalkan nama, telepon, email dan konsep yang diinginkan — kami buatkan <b>satu sampel 17 detik gratis untuk merek Anda<\/b>.<br>• Sampel gratis memuat endmark Shorts Evolve; perlu persetujuan penggunaan portofolio/promosi.<br>• Sampel gratis tidak termasuk revisi gratis dan tidak ada biaya untuk sampelnya.<br>• Dibuat dari logo dan 2–3 foto, tanpa syuting, dengan subjudul 14 bahasa.",
    "q3": "Kebijakan revisi & pengiriman",
    "a3": "• <b>Revisi<\/b> — dalam lingkup yang disepakati (subjudul, potongan, tempo, warna): <b>2 revisi gratis<\/b>; mulai ke-3 ada biaya per putaran. Perubahan konsep menyeluruh, syuting ulang, dan syuting di lokasi dihitung terpisah.<br>• <b>Pengiriman<\/b> — video akhir dikirim setelah pemeriksaan dan persetujuan. Setelah pelunasan, hak pakai komersial menjadi milik Anda dalam kanal, tujuan, dan jangka waktu yang disepakati.<br>• <b>Spesifikasi<\/b> — potongan layanan 17 detik · potongan utama 22–25 detik · subjudul 14 bahasa disertakan. Jadwal dikonfirmasi saat konsultasi.<br>• Sampel gratis 17 detik tidak termasuk revisi gratis.",
    "q4": "Chat langsung 1:1 dengan tim",
    "aLive": "Menghubungkan Anda ke chat langsung 1:1 dengan tim kami. Mohon tunggu sebentar.<br>Jika saat ini tidak ada yang tersedia, tinggalkan email Anda dan kami balas begitu kami cek.",
    "dGreet": "Halo, ini tim produksi Shorts Evolve.<br>Jawaban instan untuk reservasi gratis, harga, dan standar produksi.",
    "dq1": "Harga & paket",
    "da1": "<b>Di halaman ini — Evolve Gate reservasi gratis No. 01<\/b><br>• Kartu nama digital 7 bahasa + link hub 5 tautan 1+1 starter — time-deal <b>99.000 KRW<\/b> (belum termasuk PPN · internasional US$75)<br>• <b>$0 di muka<\/b> · reservasi gratis untuk 100 pertama (No. 1–30 early bird: logo khusus + logo 3D bergerak 5 detik gratis)<br>• Detail produksi & pembayaran dikirim lewat email sesuai urutan reservasi — belum ada biaya sampai saat itu.<br><br><b>Paket agensi (modular)<\/b><br>• A-1 mulai 800.000 KRW · B 100.000 KRW/kanal · C-1 mulai 300.000 KRW · C lengkap 1.300.000 KRW · D 100.000 KRW/marketplace · paket lengkap 4.700.000 KRW",
    "dq2": "Sampel gratis 17 detik",
    "da2": "• <b>Sampel khusus 17 detik gratis<\/b> dari lini agensi dibuat setelah Anda meninggalkan nama, telepon, email dan konsep yang diinginkan.<br>• Sampel gratis memuat endmark Shorts Evolve; perlu persetujuan penggunaan portofolio/promosi.<br>• Sampel gratis tidak termasuk revisi gratis dan tidak ada biaya untuk sampelnya.<br>• Reservasi gratis di halaman ini ($0 di muka) untuk kartu nama digital 7 bahasa + link hub starter.",
    "dq3": "Kebijakan revisi & pengiriman",
    "da3": "• <b>Showroom starter<\/b> — refund penuh sebelum pengiriman. Setelah pengiriman, tautan salah dan salah ketik dari kami diperbaiki gratis tanpa mengurangi hitungan revisi.<br>• <b>Produksi video<\/b> — 2 revisi gratis dalam lingkup yang disepakati (subjudul, potongan, tempo, warna); mulai ke-3 biaya per putaran. Perubahan konsep menyeluruh dan syuting ulang dihitung terpisah.<br>• Video akhir dikirim setelah pemeriksaan dan persetujuan; setelah pelunasan, hak pakai adalah milik Anda dalam kanal, tujuan, dan jangka waktu yang disepakati.",
    "dq4": "Chat langsung 1:1 dengan tim",
    "daLive": "Menghubungkan Anda ke chat langsung 1:1 dengan tim kami. Mohon tunggu sebentar.<br>Jika saat ini tidak ada yang tersedia, tinggalkan email Anda dan kami balas begitu kami cek.",
    "pFab": "Bantuan partner",
    "pTitle": "Bantuan pendaftaran partner",
    "pClose": "Tutup bantuan partner",
    "pGreet": "Halo, ini tim partner Shorts Evolve.<br>Jawaban instan tentang syarat, manfaat, dan cara mendaftar.",
    "pq1": "Syarat pendaftaran (tanpa stok awal · kirim langsung)",
    "pa1": "• <b>Tanpa deposit, tanpa biaya bulanan, tanpa biaya pendaftaran<\/b> — dan tanpa komisi konsinyasi. Jika tidak terjual, Anda tidak bayar apa pun.<br>• Pesanan dan pembayaran diterima di <b>showroom Evolve Gate 14 bahasa<\/b>. Pengiriman luar negeri dilakukan langsung oleh partner masing-masing negara <b>(kirim langsung)<\/b>. Produk domestik dikirim lewat logistik lokal (ongkir dasar 3.000 KRW ditanggung pembeli).<br>• Harga pasok ditetapkan lewat kontrak langsung dengan produsen; penyelesaian dua kali sebulan (tanggal 25 · tanggal 10 bulan berikutnya) berdasarkan pembelian yang dikonfirmasi.<br>• Harga pasok, penyelesaian, ongkir, retur, dan syarat kontrak disepakati lewat email setelah pendaftaran.",
    "pAct1": "Lihat syarat pendaftaran →",
    "pq2": "Showroom 14 bahasa · manfaat video",
    "pa2": "• 3–5 produk Anda ditampilkan sebagai satu paket di <b>showroom GEO 14 bahasa<\/b>, bergiliran di meja tunggal 24 jam.<br>• Partner terpilih mendapat <b>video khusus 17 detik gratis + distribusi 5 kanal<\/b> dan pendaftaran gratis di Google Shopping (feed produk).<br>• Showroom disiapkan dan diserahkan beserta cara operasinya dalam 5 hari. (Website 300.000 KRW · 2 video + sampel 17 detik 800.000 KRW)",
    "pAct2": "Lihat contoh showroom →",
    "pq3": "Formulir pendaftaran 5 kolom",
    "pa3": "• Verifikasi nomor registrasi usaha / Tax ID, lalu isi 4 kolom — nama perusahaan, telepon, email, produk utama (atau website) — ditambah satu centang persetujuan. <b>5 kolom, 10 detik.<\/b><br>• Harga pasok, foto asli produk, dan rekening penyelesaian dipertukarkan lewat email setelah dikirim.<br>• Kami meninjau dalam 2–3 hari dan menghubungi partner terpilih lewat email atau telepon.",
    "pAct3": "Buka formulir pendaftaran 5 kolom →"
  },
  "vi": {
    "fab": "Chat trực tiếp",
    "title": "Hỗ trợ nhanh",
    "greet": "Xin chào, đây là đội sản xuất Shorts Evolve.<br>Chọn câu hỏi bên dưới để nhận câu trả lời ngay.",
    "foot": "Bot hỗ trợ · Chat trực tiếp 1:1 với đội ngũ",
    "other": "Chọn câu hỏi khác",
    "close": "Đóng hỗ trợ",
    "lForm": "Mở biểu mẫu mẫu 17 giây miễn phí →",
    "lFormDeals": "Mở biểu mẫu đặt chỗ miễn phí →",
    "lPrice": "Xem giá và câu hỏi thường gặp →",
    "lGuide": "Xem tiêu chuẩn sản xuất và giá →",
    "lFaq": "Xem câu hỏi thường gặp →",
    "q1": "Giá và gói",
    "a1": "<b>Gói mô-đun — chọn đúng bước bạn cần<\/b><br>• <b>A · Video<\/b> — A-1 800.000 KRW (2 cảnh chính + 1 cảnh 17 giây) / A-2 1.600.000 KRW / A-3 2.400.000 KRW<br>• <b>B · Phát 5 kênh<\/b> — 100.000 KRW mỗi kênh (cả 5: 500.000 KRW)<br>• <b>C · Showroom GEO 14 ngôn ngữ<\/b> — từ 300.000 KRW · tùy chọn C đầy đủ 1.300.000 KRW<br>• <b>D · Sàn toàn cầu<\/b> — 100.000 KRW mỗi sàn (5 sàn: 500.000 KRW)<br>• <b>Gói đầy đủ A+B+C+D 4.700.000 KRW ($3.460)<\/b> · chưa gồm VAT · cài đặt và bàn giao (không phí hằng tháng)<br>• Tùy chọn C đầy đủ tặng showreel tổng 63 giây + logo riêng + logo 3D chuyển động 5 giây.",
    "q2": "Mẫu 17 giây miễn phí",
    "a2": "• Để lại tên, điện thoại, email và ý tưởng mong muốn — chúng tôi làm <b>một mẫu 17 giây miễn phí cho thương hiệu của bạn<\/b>.<br>• Mẫu miễn phí có endmark Shorts Evolve; cần đồng ý cho dùng vào hồ sơ năng lực/quảng bá.<br>• Mẫu miễn phí không gồm chỉnh sửa miễn phí và không thu phí làm mẫu.<br>• Làm từ logo và 2–3 ảnh, không cần quay, kèm phụ đề 14 ngôn ngữ.",
    "q3": "Chính sách chỉnh sửa và bàn giao",
    "a3": "• <b>Chỉnh sửa<\/b> — trong phạm vi đã thống nhất (phụ đề, cảnh, nhịp, màu): <b>2 lần miễn phí<\/b>; từ lần thứ 3 thu phí mỗi vòng. Đổi toàn bộ ý tưởng, quay lại, quay tại chỗ báo giá riêng.<br>• <b>Bàn giao<\/b> — video hoàn chỉnh bàn giao sau kiểm tra và duyệt. Sau khi thanh toán đủ, quyền sử dụng thương mại thuộc về bạn trong kênh, mục đích và thời hạn đã thống nhất.<br>• <b>Quy cách<\/b> — cảnh dịch vụ 17 giây · cảnh chính 22–25 giây · kèm phụ đề 14 ngôn ngữ. Lịch xác nhận khi tư vấn.<br>• Mẫu 17 giây miễn phí không gồm chỉnh sửa miễn phí.",
    "q4": "Chat trực tiếp 1:1 với đội ngũ",
    "aLive": "Đang kết nối bạn tới chat trực tiếp 1:1 của đội ngũ. Vui lòng chờ một chút.<br>Nếu hiện chưa có người, hãy để lại email, chúng tôi sẽ trả lời ngay khi kiểm tra.",
    "dGreet": "Xin chào, đây là đội sản xuất Shorts Evolve.<br>Trả lời ngay về đặt chỗ miễn phí, giá và tiêu chuẩn sản xuất.",
    "dq1": "Giá và gói",
    "da1": "<b>Trên trang này — Evolve Gate đặt chỗ miễn phí số 01<\/b><br>• Danh thiếp số 7 ngôn ngữ + link hub 5 liên kết 1+1 starter — deal chớp nhoáng <b>99.000 KRW<\/b> (chưa gồm VAT · quốc tế US$75)<br>• <b>$0 trả trước<\/b> · đặt chỗ miễn phí cho 100 người đầu (số 1–30 early bird: logo riêng + logo 3D chuyển động 5 giây miễn phí)<br>• Gửi chi tiết sản xuất và thanh toán qua email theo thứ tự đặt chỗ — trước đó bạn chưa trả gì.<br><br><b>Gói đại lý (mô-đun)<\/b><br>• A-1 từ 800.000 KRW · B 100.000 KRW/kênh · C-1 từ 300.000 KRW · C đầy đủ 1.300.000 KRW · D 100.000 KRW/sàn · gói đầy đủ 4.700.000 KRW",
    "dq2": "Mẫu 17 giây miễn phí",
    "da2": "• <b>Mẫu riêng 17 giây miễn phí<\/b> của dòng đại lý được làm khi bạn để lại tên, điện thoại, email và ý tưởng mong muốn.<br>• Mẫu miễn phí có endmark Shorts Evolve; cần đồng ý cho dùng vào hồ sơ năng lực/quảng bá.<br>• Mẫu miễn phí không gồm chỉnh sửa miễn phí và không thu phí làm mẫu.<br>• Đặt chỗ miễn phí trên trang này ($0 trả trước) áp dụng cho danh thiếp số 7 ngôn ngữ + link hub starter.",
    "dq3": "Chính sách chỉnh sửa và bàn giao",
    "da3": "• <b>Showroom starter<\/b> — hoàn tiền toàn bộ trước khi bàn giao. Sau bàn giao, liên kết sai và lỗi đánh máy của chúng tôi được sửa miễn phí (không trừ lượt chỉnh sửa).<br>• <b>Sản xuất video<\/b> — 2 lần chỉnh sửa miễn phí trong phạm vi đã thống nhất (phụ đề, cảnh, nhịp, màu); từ lần thứ 3 thu phí mỗi vòng. Đổi toàn bộ ý tưởng và quay lại báo giá riêng.<br>• Video hoàn chỉnh bàn giao sau kiểm tra và duyệt; sau khi thanh toán đủ, quyền sử dụng thuộc về bạn trong kênh, mục đích và thời hạn đã thống nhất.",
    "dq4": "Chat trực tiếp 1:1 với đội ngũ",
    "daLive": "Đang kết nối bạn tới chat trực tiếp 1:1 của đội ngũ. Vui lòng chờ một chút.<br>Nếu hiện chưa có người, hãy để lại email, chúng tôi sẽ trả lời ngay khi kiểm tra.",
    "pFab": "Hỗ trợ đối tác",
    "pTitle": "Hướng dẫn đăng bán đối tác",
    "pClose": "Đóng hướng dẫn đối tác",
    "pGreet": "Xin chào, đây là đội đối tác Shorts Evolve.<br>Trả lời ngay về điều kiện, quyền lợi và cách đăng ký.",
    "pq1": "Điều kiện đăng bán (không nhập hàng trước · giao thẳng)",
    "pa1": "• <b>Không tiền cọc, không phí tháng, không phí đăng bán<\/b> — và không hoa hồng ký gửi. Không bán được thì trả 0.<br>• Đơn hàng và thanh toán được nhận tại <b>showroom Evolve Gate 14 ngôn ngữ<\/b>. Giao nước ngoài do đối tác từng nước <b>giao thẳng<\/b>. Hàng trong nước đi logistics nội địa (phí giao cơ bản 3.000 KRW khách trả).<br>• Giá cung cấp chốt bằng hợp đồng trực tiếp với nhà sản xuất; quyết toán <b>2 lần/tháng<\/b> (ngày 25 · ngày 10 tháng sau) theo đơn xác nhận mua.<br>• Giá cung, quyết toán, phí giao, trả hàng và điều khoản hợp đồng thỏa thuận qua email sau khi đăng ký.",
    "pAct1": "Xem điều kiện đăng bán →",
    "pq2": "Showroom 14 ngôn ngữ · quyền lợi video",
    "pa2": "• 3–5 sản phẩm của bạn được giới thiệu thành một gói trên <b>showroom GEO 14 ngôn ngữ<\/b>, xoay vòng <b>bàn đơn 24 giờ<\/b>.<br>• Đối tác được chọn nhận <b>video riêng 17 giây miễn phí + phát 5 kênh<\/b> và đăng <b>Google Shopping miễn phí (feed sản phẩm)<\/b>.<br>• Showroom được cài đặt và bàn giao kèm cách vận hành trong <b>5 ngày<\/b>. (Website 300.000 KRW · 2 video + mẫu 17 giây 800.000 KRW)",
    "pAct2": "Xem mẫu showroom →",
    "pq3": "Biểu mẫu đăng bán 5 ô",
    "pa3": "• <b>Xác minh mã số đăng ký kinh doanh / Tax ID<\/b>, rồi điền 4 ô — tên công ty, điện thoại, email, sản phẩm chính (hoặc website) — và 1 ô đồng ý. <b>5 ô, 10 giây.<\/b><br>• Giá cung, ảnh gốc sản phẩm và tài khoản quyết toán trao đổi qua email sau khi gửi.<br>• Chúng tôi duyệt trong 2–3 ngày và liên hệ đối tác được chọn qua email hoặc điện thoại.",
    "pAct3": "Mở biểu mẫu đăng bán 5 ô →"
  }
};

  function buildLangPack(s) {
    var gen = {
      fab: s.fab, title: s.title, greet: s.greet, foot: s.foot, other: s.other, close: s.close,
      items: [
        { q: s.q1, a: s.a1, act: [{ label: s.lForm, act: 'consult' }, { label: s.lPrice, act: 'scrollFaqDeals' }] },
        { q: s.q2, a: s.a2, act: [{ label: s.lForm, act: 'consult' }] },
        { q: s.q3, a: s.a3, act: [{ label: s.lGuide, href: '/guide/production-standard-price.html' }] },
        { q: s.q4, live: true, a: s.aLive }
      ]
    };
    var deals = {
      fab: s.fab, title: s.title, greet: s.dGreet, foot: s.foot, other: s.other, close: s.close,
      items: [
        { q: s.dq1, a: s.da1, act: [{ label: s.lFormDeals, act: 'deals' }, { label: s.lFaq, act: 'scrollFaqDeals' }] },
        { q: s.dq2, a: s.da2, act: [{ label: s.lFormDeals, act: 'deals' }] },
        { q: s.dq3, a: s.da3, act: [{ label: s.lFaq, act: 'scrollFaqDeals' }] },
        { q: s.dq4, live: true, a: s.daLive }
      ]
    };
    var partner = {
      fab: s.pFab, title: s.pTitle, greet: s.pGreet, foot: s.foot, other: s.other, close: s.pClose,
      items: [
        { q: s.pq1, a: s.pa1, act: [{ label: s.pAct1, act: 'scrollGate' }] },
        { q: s.pq2, a: s.pa2, act: [{ label: s.pAct2, href: '/deals/' }] },
        { q: s.pq3, a: s.pa3, act: [{ label: s.pAct3, act: 'partner' }] },
        { q: s.dq4, live: true, a: s.daLive }
      ]
    };
    return { general: gen, home: gen, cube: gen, card: gen, hospital: gen, builder: gen, deals: deals, partner: partner };
  }

  var PACKS = { ko: KO, en: EN };
  (function () {
    for (var k in LANG_T) {
      if (Object.prototype.hasOwnProperty.call(LANG_T, k)) PACKS[k] = buildLangPack(LANG_T[k]);
    }
  })();

  function getContent() {
    var pack = PACKS[LANG] || EN;
    return pack[CTX] || pack.general;
  }

  /* ── 스타일 ───────────────────────────────────────────── */
  var CSS =
    '.sechat-root{position:fixed;right:0;bottom:0;left:0;z-index:90;pointer-events:none;font-family:inherit;color:#F2FBF7;line-height:1.5;text-align:left}' +
    '.sechat-root *,.sechat-root *::before,.sechat-root *::after{box-sizing:border-box}' +
    '.sechat-fab{pointer-events:auto;position:fixed;right:16px;bottom:calc(var(--sechat-bottom,16px) + env(safe-area-inset-bottom,0px));z-index:90;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px 0 12px;border-radius:999px;border:1px solid rgba(229,199,107,.6);background:linear-gradient(135deg,#0B4E3D 0%,#0E6B52 100%);color:#F2FBF7;font-family:inherit;font-size:13px;font-weight:800;letter-spacing:-.01em;box-shadow:0 12px 28px rgba(5,28,22,.34);cursor:pointer;transition:transform .15s ease,box-shadow .15s ease,background .15s ease,bottom .2s ease}' +
    '.sechat-fab:hover{transform:translateY(-2px);box-shadow:0 16px 34px rgba(5,28,22,.42)}' +
    '.sechat-root[data-dodge="away"] .sechat-fab{opacity:0;visibility:hidden;pointer-events:none}' +
    '.sechat-fab:focus-visible{outline:2px solid #E5C76B;outline-offset:3px}' +
    '.sechat-fab svg{width:18px;height:18px;flex:0 0 auto;display:block}' +
    '.sechat-root[data-tone="lux"] .sechat-fab{min-height:38px;padding:0 14px 0 11px;font-size:11.5px;font-weight:700;letter-spacing:.08em;background:rgba(6,26,20,.72);border-color:rgba(212,175,55,.5);color:#F4EFE2;box-shadow:0 8px 22px rgba(0,0,0,.22);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}' +
    '.sechat-root[data-tone="lux"] .sechat-fab svg{width:15px;height:15px;opacity:.9}' +
    '.sechat-panel{pointer-events:auto;position:fixed;right:16px;bottom:calc(var(--sechat-bottom,16px) + env(safe-area-inset-bottom,0px));z-index:91;width:min(368px,calc(100vw - 24px));max-height:min(620px,calc(100vh - var(--sechat-bottom,16px) - 24px));max-height:min(620px,calc(100dvh - var(--sechat-bottom,16px) - 24px));display:flex;flex-direction:column;border-radius:18px;border:1px solid rgba(212,175,55,.4);background:#07261E;color:#F2FBF7;box-shadow:0 24px 60px rgba(2,14,10,.5);overflow:hidden;font-family:inherit;font-size:14px;line-height:1.55;text-align:left;animation:sechatIn .18s ease-out}' +
    '.sechat-panel[hidden]{display:none}' +
    '@keyframes sechatIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}' +
    '.sechat-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;background:linear-gradient(135deg,#0B4E3D,#093A2D);border-bottom:1px solid rgba(229,199,107,.24);flex:0 0 auto}' +
    '.sechat-brand{display:flex;flex-direction:column;gap:1px;min-width:0}' +
    '.sechat-brand strong{font-size:14px;font-weight:900;letter-spacing:-.01em;color:#F6F1E3}' +
    '.sechat-brand span{font-size:10.5px;color:#B5DCCE;letter-spacing:.04em}' +
    '.sechat-close{flex:0 0 auto;width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;border:1px solid rgba(242,251,247,.18);background:rgba(242,251,247,.06);color:#EAFBF3;font-size:16px;line-height:1;cursor:pointer;padding:0}' +
    '.sechat-close:hover{background:rgba(242,251,247,.14)}' +
    '.sechat-close:focus-visible{outline:2px solid #E5C76B;outline-offset:2px}' +
    '.sechat-body{flex:1 1 auto;min-height:0;padding:14px;overflow-y:auto;display:flex;flex-direction:column;gap:9px;background:#07261E;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}' +
    '.sechat-msg{max-width:94%;padding:10px 12px;border-radius:14px;font-size:13px;line-height:1.62;word-break:keep-all;overflow-wrap:anywhere}' +
    '.sechat-msg.bot{align-self:flex-start;border-top-left-radius:4px;background:rgba(234,251,243,.07);border:1px solid rgba(242,251,247,.12);color:#EAFBF3}' +
    '.sechat-msg.me{align-self:flex-end;border-bottom-right-radius:4px;background:#0E6B52;color:#F2FBF7;font-weight:700}' +
    '.sechat-msg b{color:#F6E7B8;font-weight:800}' +
    '.sechat-opts{display:flex;flex-direction:column;gap:7px;margin-top:2px}' +
    '.sechat-opt{display:flex;align-items:center;gap:9px;width:100%;text-align:left;padding:10px 12px;border-radius:12px;border:1px solid rgba(229,199,107,.28);background:rgba(234,251,243,.05);color:#F2FBF7;font-family:inherit;font-size:12.5px;font-weight:700;line-height:1.4;cursor:pointer;transition:background .15s ease,border-color .15s ease}' +
    '.sechat-opt:hover{background:rgba(229,199,107,.13);border-color:rgba(229,199,107,.55)}' +
    '.sechat-opt:focus-visible{outline:2px solid #E5C76B;outline-offset:2px}' +
    '.sechat-opt-n{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:19px;height:19px;border-radius:999px;background:rgba(229,199,107,.18);color:#F6E7B8;font-size:10.5px;font-weight:900;font-variant-numeric:tabular-nums}' +
    '.sechat-opt-t{flex:1 1 auto;min-width:0}' +
    '.sechat-opt-a{flex:0 0 auto;color:#E5C76B;font-weight:800}' +
    '.sechat-other{font-size:10.5px;letter-spacing:.05em;color:#8FBFAD;margin:8px 0 0;padding-top:8px;border-top:1px solid rgba(242,251,247,.09)}' +
    '.sechat-acts{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:94%}' +
    '.sechat-act{display:inline-flex;align-items:center;gap:4px;padding:8px 11px;border-radius:10px;border:1px solid rgba(229,199,107,.5);background:rgba(229,199,107,.12);color:#F6E7B8;font-family:inherit;font-size:12px;font-weight:800;line-height:1.35;text-decoration:none;cursor:pointer}' +
    '.sechat-act:hover{background:rgba(229,199,107,.22)}' +
    '.sechat-act:focus-visible{outline:2px solid #E5C76B;outline-offset:2px}' +
    '.sechat-act.primary{background:#E5C76B;border-color:#E5C76B;color:#14251E}' +
    '.sechat-act.primary:hover{background:#F0D98A}' +
    '.sechat-foot{flex:0 0 auto;padding:8px 14px 10px;font-size:10.5px;color:#8FBFAD;border-top:1px solid rgba(242,251,247,.08);background:#061F19;letter-spacing:.01em}' +
    '@media (max-width:480px){' +
    '.sechat-panel{left:10px;right:10px;width:auto;max-height:min(70vh,560px);max-height:min(70dvh,560px)}' +
    '.sechat-fab{right:12px}' +
    '}' +
    '.sechat-root[data-lang="ar"] .sechat-panel,.sechat-root[data-lang="ar"] .sechat-msg,.sechat-root[data-lang="ar"] .sechat-opt{text-align:right}' +
    '@media (prefers-reduced-motion:reduce){.sechat-panel{animation:none}.sechat-fab{transition:none}}';

  /* ── 상태 ─────────────────────────────────────────────── */
  var root, fab, panel, bodyEl, lastLang = LANG;

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function svgIcon(path) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }
  var ICON_FULL = svgIcon('<path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"/><path d="M8.5 11h.01M12.5 11h.01M16.5 11h.01"/>');
  var ICON_LUX = svgIcon('<path d="M12 3 4 8l8 5 8-5-8-5Z"/><path d="m4 13 8 5 8-5"/>');

  function build() {
    var style = document.getElementById('sechat-style');
    if (!style) {
      style = document.createElement('style');
      style.id = 'sechat-style';
      style.textContent = CSS;
      document.head.appendChild(style);
    }

    root = el('div', 'sechat-root');
    root.id = 'sechatRoot';
    root.setAttribute('data-context', CTX);
    root.setAttribute('data-tone', TONE);
    root.setAttribute('data-lang', LANG);

    fab = el('button', 'sechat-fab');
    fab.id = 'sechatFab';
    fab.type = 'button';
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'sechatPanel');
    fab.innerHTML = (TONE === 'lux' ? ICON_LUX : ICON_FULL) + '<span class="sechat-fab-tx"></span>';
    fab.addEventListener('click', openPanel);

    panel = el('section', 'sechat-panel');
    panel.id = 'sechatPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-labelledby', 'sechatTitle');
    panel.hidden = true;

    var head = el('header', 'sechat-head');
    var brand = el('div', 'sechat-brand');
    brand.innerHTML = '<strong id="sechatTitle">쇼츠 에볼브</strong><span class="sechat-brand-sub"></span>';
    var closeBtn = el('button', 'sechat-close', '✕');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', closePanel);
    head.appendChild(brand);
    head.appendChild(closeBtn);

    bodyEl = el('div', 'sechat-body');
    bodyEl.id = 'sechatBody';

    var foot = el('div', 'sechat-foot');

    panel.appendChild(head);
    panel.appendChild(bodyEl);
    panel.appendChild(foot);

    root.appendChild(fab);
    root.appendChild(panel);
    document.body.appendChild(root);

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !panel.hidden) closePanel();
    });
  }

  function paintChrome() {
    var c = getContent();
    root.setAttribute('data-lang', LANG);
    var brandEl = panel.querySelector('#sechatTitle');
    if (brandEl) brandEl.textContent = (LANG === 'ko') ? '쇼츠 에볼브' : 'SHORTS EVOLVE';
    fab.querySelector('.sechat-fab-tx').textContent = c.fab;
    fab.setAttribute('aria-label', c.title);
    panel.querySelector('.sechat-brand-sub').textContent = c.title;
    panel.querySelector('.sechat-foot').textContent = c.foot;
    panel.querySelector('.sechat-close').setAttribute('aria-label', c.close);
  }

  function scrollBody() {
    try { bodyEl.scrollTop = bodyEl.scrollHeight; } catch (e) {}
  }

  function addMsg(html, who) {
    var m = el('div', 'sechat-msg ' + (who === 'me' ? 'me' : 'bot'), html);
    bodyEl.appendChild(m);
    return m;
  }

  function addOptions(withTopLabel) {
    var c = getContent();
    if (withTopLabel) {
      var o = el('div', 'sechat-other', c.other);
      bodyEl.appendChild(o);
    }
    var wrap = el('div', 'sechat-opts');
    c.items.forEach(function (it, i) {
      var b = el('button', 'sechat-opt');
      b.type = 'button';
      b.setAttribute('role', 'button');
      b.innerHTML = '<span class="sechat-opt-n">' + (i + 1) + '</span><span class="sechat-opt-t"></span><span class="sechat-opt-a" aria-hidden="true">→</span>';
      b.querySelector('.sechat-opt-t').textContent = it.q;
      b.addEventListener('click', function () { pick(i); });
      wrap.appendChild(b);
    });
    bodyEl.appendChild(wrap);
  }

  function pick(i) {
    var c = getContent();
    var it = c.items[i];
    if (!it) return;
    addMsg(escapeHtml(it.q), 'me');
    addMsg(it.a, 'bot');
    if (it.act && it.act.length) {
      var acts = el('div', 'sechat-acts');
      it.act.forEach(function (a) {
        if (a.href) {
          var l = el('a', 'sechat-act' + (a.primary ? ' primary' : ''));
          l.href = a.href;
          l.textContent = a.label;
          acts.appendChild(l);
        } else {
          var b = el('button', 'sechat-act' + (a.primary ? ' primary' : ''));
          b.type = 'button';
          b.textContent = a.label;
          b.addEventListener('click', function () { runAct(a.act); });
          acts.appendChild(b);
        }
      });
      bodyEl.appendChild(acts);
    }
    addOptions(true);
    scrollBody();
    if (it.live) {
      window.setTimeout(function () { openLiveChat(); }, 420);
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ── 페이지 동작 연결 ─────────────────────────────────── */
  function clickOrScroll(sel) {
    var t = null;
    try { t = document.querySelector(sel); } catch (e) {}
    if (t) { try { t.click(); } catch (e) {} return true; }
    return false;
  }

  function runAct(act) {
    if (act === 'tawk') { openLiveChat(); return; }
    if (act === 'consult') {
      closePanel();
      if (!clickOrScroll('[data-consult-open]')) {
        var c = document.getElementById('consult');
        if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    if (act === 'deals') {
      closePanel();
      if (!clickOrScroll('[data-td-open]')) clickOrScroll('#tdMainCta');
      return;
    }
    if (act === 'partner') {
      closePanel();
      if (typeof window.seOpenList === 'function') { window.seOpenList(); return; }
      if (!clickOrScroll('[data-list]')) {
        var g = document.getElementById('bizNo');
        if (g) g.focus();
      }
      return;
    }
    if (act === 'scrollBlocks') {
      closePanel();
      var b = document.getElementById('blocks');
      if (b) b.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (act === 'scrollFaqDeals') {
      closePanel();
      var f = document.getElementById('faq');
      if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (act === 'scrollGate') {
      closePanel();
      var gate = document.getElementById('gate') || document.getElementById('bizNo');
      if (gate) gate.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (act === 'builderA' || act === 'builderB' || act === 'builderC' || act === 'builderD') {
      closePanel();
      var letter = act.slice(-1).toUpperCase();
      var tab = document.getElementById('cubeTab' + letter);
      if (tab) { try { tab.click(); } catch (e) {} }
      var anchor = document.getElementById('cubePicker') || document.getElementById('cubeStage');
      if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
  }

  /* ── 열기 / 닫기 ──────────────────────────────────────── */
  function openPanel() {
    panel.hidden = false;
    if (root) setBottom(baseBottom);
    fab.setAttribute('aria-expanded', 'true');
    fab.style.display = 'none';
    bodyEl.innerHTML = '';
    var c = getContent();
    addMsg(c.greet, 'bot');
    addOptions(false);
    paintChrome();
    scrollBody();
    try { var first = bodyEl.querySelector('.sechat-opt'); if (first) first.focus({ preventScroll: true }); } catch (e) {}
  }
  function closePanel() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    fab.setAttribute('aria-expanded', 'false');
    fab.style.display = '';
    window.setTimeout(dodgeFab, 60);
  }

  /* ── Tawk.to 실시간 채팅 (지연 로드 + 기본 런처 숨김) ── */
  var tawkState = 'idle';
  var tawkReady = false;
  var tawkPending = null;

  function ensureTawk(cb) {
    tawkPending = cb;
    if (tawkReady) { flushTawk(); return; }
    if (tawkState !== 'idle') return;
    tawkState = 'loading';
    window.Tawk_API = window.Tawk_API || {};
    window.Tawk_LoadStart = new Date();
    window.Tawk_API.onLoad = function () {
      tawkReady = true;
      tawkState = 'ready';
      try { window.Tawk_API.hideWidget(); } catch (e) {}
      flushTawk();
    };
    window.Tawk_API.onChatMinimized = function () {
      try { window.Tawk_API.hideWidget(); } catch (e) {}
    };
    var s = document.createElement('script');
    s.async = true;
    s.src = TAWK_SRC;
    s.charset = 'UTF-8';
    s.setAttribute('crossorigin', '*');
    s.onerror = function () { tawkState = 'idle'; };
    document.body.appendChild(s);
  }
  function flushTawk() {
    var fn = tawkPending;
    tawkPending = null;
    if (fn) { try { fn(); } catch (e) {} }
  }
  function openLiveChat() {
    closePanel();
    ensureTawk(function () {
      try { if (window.Tawk_API.showWidget) window.Tawk_API.showWidget(); } catch (e) {}
      try { window.Tawk_API.maximize(); } catch (e) {}
    });
  }

  /* ── 하단 고정 바 높이에 맞춰 버튼·패널 위치 보정 ─────── */
  var barRaf = 0;
  var baseBottom = 16;
  var dodgePx = 0;
  var dodgeTimer = 0;
  function setBottom(px) {
    if (root) root.style.setProperty('--sechat-bottom', Math.round(px) + 'px');
  }
  function measureBars() {
    barRaf = 0;
    var b = 16;
    try {
      var vh = window.innerHeight || document.documentElement.clientHeight || 0;
      var bars = document.querySelectorAll('.mbar, .dock, .nx-bar');
      for (var i = 0; i < bars.length; i++) {
        var node = bars[i];
        if (node.classList && node.classList.contains('dock') && !node.classList.contains('on')) continue;
        if (node.hidden) continue;
        var r = node.getBoundingClientRect();
        if (r.height > 0 && r.width > 0 && r.bottom > vh - 4) {
          b = Math.max(b, Math.round(r.height) + 12);
        }
      }
    } catch (e) {}
    baseBottom = b;
    setBottom(baseBottom + ((panel && !panel.hidden) ? 0 : dodgePx));
  }
  /* ── 도움말 버튼이 본문 버튼·입력칸을 가리면 스크롤이 멈춘 뒤 빈 자리로 비켜준다 (모바일·데스크톱 공통) ── */
  function dodgeFab() {
    dodgeTimer = 0;
    if (!root || !fab || fab.style.display === 'none') return;
    if (panel && !panel.hidden) return;
    var vw = window.innerWidth || document.documentElement.clientWidth || 0;
    var vh = window.innerHeight || document.documentElement.clientHeight || 0;
    var fabH = fab.offsetHeight || 44;
    var fabW = fab.offsetWidth || 95;
    var right = parseFloat(window.getComputedStyle(fab).right) || 12;
    var x2 = vw - right;
    var x1 = x2 - fabW;
    var rects = [];
    var sel = 'a[href],button,input,select,textarea,summary,[role="tab"]';
    var list;
    try { list = document.querySelectorAll(sel); } catch (e) { list = []; }
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n.closest && n.closest('.sechat-root')) continue;
      var r = n.getBoundingClientRect();
      if (r.width < 6 || r.height < 6) continue;
      if (r.bottom < 0 || r.top > vh) continue;
      if (r.right <= x1 - 4 || r.left >= x2 + 4) continue;
      rects.push({ t: Math.min(r.top, r.bottom), b: Math.max(r.top, r.bottom) });
    }
    var base = baseBottom;
    var maxUp = Math.min(480, Math.round(vh * 0.55));
    var chosen = base;
    var found = false;
    for (var up = 0; up <= maxUp; up += 6) {
      var d = base + up;
      var fb = vh - d;
      var ft = fb - fabH;
      if (ft < 70) break;
      var hit = false;
      for (var j = 0; j < rects.length; j++) {
        var rr = rects[j];
        if (rr.b > ft - 8 && rr.t < fb + 8) { hit = true; break; }
      }
      if (!hit) { chosen = d; found = true; break; }
    }
    if (!found) {
      /* 비켜설 빈 자리가 없으면(꽉 찬 카드 묶음 등) 잠시 숨겨 본문 조작을 가리지 않는다 */
      if (dodgePx) { dodgePx = 0; setBottom(baseBottom); }
      if (root.getAttribute('data-dodge') !== 'away') root.setAttribute('data-dodge', 'away');
      return;
    }
    if (root.getAttribute('data-dodge') === 'away') root.removeAttribute('data-dodge');
    var px = Math.max(0, Math.round(chosen - base));
    if (px !== dodgePx) {
      dodgePx = px;
      setBottom(baseBottom + dodgePx);
    }
  }
  function queueDodge() {
    if (dodgeTimer) window.clearTimeout(dodgeTimer);
    dodgeTimer = window.setTimeout(dodgeFab, 150);
  }
  function queueMeasure() {
    if (barRaf) return;
    var raf = window.requestAnimationFrame || function (fn) { return window.setTimeout(fn, 50); };
    barRaf = raf(measureBars);
    queueDodge();
  }
  function watchBars() {
    window.addEventListener('scroll', queueMeasure, { passive: true });
    window.addEventListener('resize', queueMeasure);
    window.addEventListener('load', queueMeasure);
    try {
      if (window.MutationObserver) {
        var mo = new MutationObserver(queueMeasure);
        var bars = document.querySelectorAll('.mbar, .dock, .nx-bar');
        for (var i = 0; i < bars.length; i++) {
          mo.observe(bars[i], { attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
        }
      }
    } catch (e) {}
    measureBars();
    queueDodge();
  }

  /* ── 시작 ─────────────────────────────────────────────── */
  function start() {
    build();
    paintChrome();
    watchBars();

    // 파트너 페이지(14개국어 전환) 등: 페이지 언어가 바뀌면 즉시 다시 그린다
    try {
      if (window.MutationObserver) {
        var langMo = new MutationObserver(function () {
          var nl = getLang();
          if (nl === lastLang) return;
          lastLang = nl;
          LANG = nl;
          paintChrome();
          if (panel && !panel.hidden) openPanel();
        });
        langMo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
