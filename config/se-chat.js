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

  function getLang() {
    var l = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
    return l.indexOf('ko') === 0 ? 'ko' : 'en';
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
      fab: fab || '상담 안내',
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
      fab: '상담 안내',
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

  function getContent() {
    var pack = (LANG === 'ko') ? KO : EN;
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
  /* ── 모바일(≤640px): 도움말 버튼이 본문 버튼·입력칸을 가리면 스크롤이 멈춘 뒤 빈 자리로 비켜준다 ── */
  function dodgeFab() {
    dodgeTimer = 0;
    if (!root || !fab || fab.style.display === 'none') return;
    if (panel && !panel.hidden) return;
    var vw = window.innerWidth || document.documentElement.clientWidth || 0;
    if (vw > 640) {
      if (root.getAttribute('data-dodge') === 'away') root.removeAttribute('data-dodge');
      if (dodgePx) { dodgePx = 0; setBottom(baseBottom); }
      return;
    }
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
