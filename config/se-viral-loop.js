/*! se-viral-loop.js — 「기브 앤 테이크 · 후기 → 3장 티켓」 무한 순환 엔진 (쇼츠 에볼브 · 2026-12-24)
 *  /deals/ (15개국어) · /builder/ · /check/ · /deals/partner/ · /deals/showroom-72h/ 공용.
 *  마운트: <div data-se-viral-loop data-track="general|showroom|corporate"></div>
 *  실제 제출된 후기만 표시·구조화합니다. 허위 후기·허위 별점 0건. */
(function () {
  'use strict';
  if (window.SEViralLoop && window.SEViralLoop.ready) return;

  var STR = {"ko":{"badge":"무한 순환 · 기브 앤 테이크","originalNote":"미리보기 중에는 전용 로고·5초 3D 모션 로고도 고화질 원본(PNG·MP4) 파일은 드리지 않습니다. 우리 임시 체험 웹페이지 안에서만 보여 드리고, 결제 완료 시에만 원본 파일과 영구 링크를 인계합니다. (원본 HTML 다운로드·코드 복사 포함)","title":"솔직한 한 줄 후기를 남기면, 고마운 지인 3분께 티켓 3장이 열립니다","titleShowroom":"무료로 미리 보시고, 솔직한 한 줄 후기를 남기면 지인 3분께 티켓 3장이 열립니다","lead":"무료 미리보기 · 먼저 써 보고(명함·허브 7일 / 15개국어 쇼룸 7일) 마음에 드실 때 결제하세요.","why3":"1장은 야박하고 2장은 애매해서 — 한국 정서대로 3장입니다.","terms":"기브 앤 테이크 단서 조항: 무료 미리보기권은 체험 후 솔직한 한 줄 후기를 남겨 주신 분께만 열립니다. 지인도 체험 후 한 줄 후기를 남기시면 또 3장이 열려 무한 순환됩니다.","formTitle":"한 줄 후기 (솔직하게)","ph":"예: 7일 써 봤는데 15개국어로 바뀌는 게 신기했어요.","nameLb":"닉네임 (선택)","namePh":"익명","rateLb":"별점 (선택)","rateNone":"별점 없음","consent":"후기 게시 및 3장 티켓 발급에 동의합니다 (닉네임·내용 / 제3자 미제공)","submit":"후기 남기고 3장 티켓 받기","sending":"보내는 중…","errEmpty":"후기 내용을 한 줄 이상 적어 주세요.","errConsent":"동의 체크를 해 주세요.","done":"고맙습니다! 후기가 등록되고 3장 티켓이 열렸습니다.","errSend":"저장되었습니다. 전송이 지연되어 이 기기에만 보관 중입니다.","lockedTitle":"3장 티켓은 후기 작성 후에 열립니다","lockedDesc":"위에서 한 줄 후기를 남겨 주시면 이 자리에서 바로 3장 링크가 만들어집니다.","ticketsTitle":"지인 3분께 보낼 티켓 3장","ticketsLead":"복사한 링크를 고마운 지인 3분께 보내 주세요. 받으신 분도 같은 무료 미리보기을 열 수 있습니다.","ticketN":"티켓 {n}","plan24":"명함·링크허브 무료 미리보기","plan72":"15개국어 AI 웹 쇼룸 무료 미리보기","planWh":"화이트 초대장 — 무료 선물 2종","copy":"복사","copied":"복사됨 ✓","copyAll":"3장 링크 한꺼번에 복사","share":"3장 공유하기","tnote":"티켓 1장 = 지인 1분께 드리는 무료 미리보기 1회 · 지인이 후기를 남기면 또 3장이 열립니다.","reviewsTitle":"실제 체험 후기","reviewsCount":"지금까지 남긴 후기 {n}건","reviewsEmpty":"아직 등록된 후기가 없습니다 — 첫 후기를 남겨 주세요.","reviewsHonest":"실제 후기만 · 허위 별점 0건 · 실제로 제출된 후기만 표시합니다.","anon":"익명","claimTitle":"티켓으로 오셨습니다! 무료 미리보기이 열렸습니다","claimCorp":"화이트 초대권으로 오셨습니다! 무료 선물 2종이 열렸습니다","claimDesc":"무료 미리보기 · 먼저 써 보시고 마음에 드시면 결제하세요. 체험 후 한 줄 후기를 남기시면 지인 3분께 보낼 티켓 3장도 드립니다.","claimCode":"티켓 번호","claimCta":"무료 미리보기 시작 →","corpBadge":"화이트 초대장 · 선착순 100개사 한정","corpTitle":"화이트 초대장 — 무료 선물 2종","corpLead":"쇼핑몰 입점을 준비하는 기업·브랜드도, 병원·오프라인 매장·전문직·프리랜서도 — 입점 여부와 상관없이 대표님께 드리는 무료 선물 2종입니다: AI 추천 진단서(무료) + AI 검색 전용 GEO 전자명함. 입점 계약이 확정되면 전용 세일즈 영상을 지원합니다.","corpG1":"AI 추천 진단서 (무료)","corpG2":"입점 계약 확정 시 · 전용 세일즈 영상","corpG3":"AI 검색 전용 GEO 전자명함","corpVerify":"전용 세일즈 영상은 입점이 확정(선정)된 기업·브랜드·병원·매장·전문직에 한해, 실제 회사명·공식 홈페이지(또는 판매 중인 제품·운영 중인 매장·진료 중인 병원) 확인 후 17초~25초 세일즈 영상으로 전담 제작해 드립니다.","corpLimit":"선착순 100개사 한정 — 조기 마감될 수 있습니다.","corpReviewAsk":"진단서를 받아 보신 뒤 한 줄 후기를 남겨 주시면, 알고 계신 다른 대표님·원장님 3분께도 동일한 「화이트 초대장(선물 2종)」 3장을 바로 보내실 수 있습니다.","corpTicketsTitle":"다른 대표님·원장님 3분께 보낼 화이트 초대권 3장","corpTicketsLead":"복사한 링크를 알고 계신 대표님·원장님 3분께 보내 주세요. 세 분 모두 같은 무료 선물 2종을 받으실 수 있습니다.","corpAud1T":"① 기업·브랜드 · 쇼핑몰 입점을 준비하신다면","corpAud1D":"에볼브 게이트 15개국어 쇼룸에 내 제품을 올려 보세요 — 선납금·입점비 0원, 안 팔리면 0원.","corpAud1A":"무료 입점 상담 →","corpAud2T":"② 병원·오프라인 매장·전문직·프리랜서라면","corpAud2D":"입점 없이도 됩니다 — 국내 고객이 챗GPT·제미나이에서 찾을 수 있게 AI 추천 전자명함·15개국어 쇼룸을 먼저 무료로 써 보세요.","corpAud2A":"입점 없이 AI 추천 명함·쇼룸 활용 →","qShare":"이 결과 카톡·SNS로 공유하기","qCard":"무료 내 명함 바로 만들기 →","qReviewTitle":"한 줄 후기 남기고 지인 3명 무료 초대권 받기","qReviewSub":"솔직한 한 줄이면 충분해요. 남기시면 지인 3분께 보낼 초대권 3장이 바로 열립니다.","qReviewPh":"예: 1분 만에 무료로 받아 봤는데 꽤 정확했어요.","shareCheck":"「{co}」 AI 추천 진단서 {score}점/100 나왔어요 — 1분이면 무료로 받아볼 수 있어요.","shareGeo":"우리 브랜드 AI 추천(GEO) 진단 {score}점/100 나왔어요 — 40초 무료 자가진단","shareCard":"1분 만에 0원 GEO 전자명함 만들기 — 가입·결제 없이"},"en":{"badge":"INFINITE LOOP · GIVE & TAKE","originalNote":"During the trial, the custom logo and 5-second 3D motion logo are not given as high-resolution original files (PNG · MP4). They are shown only inside our temporary trial web page, and the original files and permanent links are handed over only after payment is complete. (Including original HTML download and code copy.)","title":"Leave one honest line of review — and 3 tickets open for 3 people you appreciate","titleShowroom":"see the free preview — leave one honest line and 3 tickets open for 3 people you appreciate","lead":"Free preview · try it first (card & hub 7 days / 15-language showroom 7 days) and pay only when you love it.","why3":"One ticket feels stingy, two feels awkward — three is the Korean way.","terms":"Give & Take clause: free trial tickets open only to those who leave one honest line after trying. When your friend leaves a line too, another 3 open — the loop keeps going.","formTitle":"One-line review (honest, please)","ph":"e.g. Tried it for 7 days — the 15-language switch was amazing.","nameLb":"Nickname (optional)","namePh":"Anonymous","rateLb":"Rating (optional)","rateNone":"No rating","consent":"I agree to my review being posted and 3 tickets being issued (nickname · text / never shared with third parties)","submit":"Leave review & get 3 tickets","sending":"Sending…","errEmpty":"Please write at least one line of review.","errConsent":"Please tick the consent box.","done":"Thank you! Your review is in and your 3 tickets are open.","errSend":"Saved. Sending is delayed, so it is kept on this device for now.","lockedTitle":"Your 3 tickets open after you write a review","lockedDesc":"Leave one line above and your 3 links appear right here.","ticketsTitle":"3 tickets to send to 3 people you appreciate","ticketsLead":"Copy a link and send it to 3 people you appreciate. They can open the same free trial.","ticketN":"Ticket {n}","plan24":"Card · Link Hub — free preview","plan72":"15-Language AI Web Showroom — free preview","planWh":"White Invitation — 2 free gifts","copy":"Copy","copied":"Copied ✓","copyAll":"Copy all 3 links","share":"Share all 3","tnote":"1 ticket = one free trial for 1 person you appreciate · when they leave a review, 3 more open.","reviewsTitle":"Real trial reviews","reviewsCount":"{n} reviews so far","reviewsEmpty":"No reviews yet — be the first to leave one.","reviewsHonest":"0 fake reviews · 0 invented ratings · only reviews actually submitted are shown.","anon":"Anonymous","claimTitle":"You arrived with a ticket! Your free trial is open","claimCorp":"You arrived with a White Invitation! Your 2 free gifts are open","claimDesc":"Free preview · try it first and pay only if you love it. Leave one line after trying and you also get 3 tickets to send to 3 people you appreciate.","claimCode":"Ticket code","claimCta":"Start free trial →","corpBadge":"White Invitation · First 100 companies only","corpTitle":"White Invitation — 2 free gifts","corpLead":"Whether you run a company or brand preparing a marketplace listing, or a hospital, offline store, professional or freelancer — 2 free gifts for you, listing or not: a free AI Recommendation Report + a GEO digital card for AI search. A dedicated sales video is supported once a listing contract is confirmed.","corpG1":"AI Recommendation Report (free)","corpG2":"When listing contract confirmed: dedicated sales video","corpG3":"GEO digital business card for AI search","corpVerify":"The dedicated sales video is produced only for verified companies, brands, hospitals, stores and professionals confirmed for a listing, after checking their real business name and official website (or product on sale · store in operation · clinic in practice) — as a 17–25 second sales video produced in-house.","corpLimit":"First 100 companies only — may close early.","corpReviewAsk":"After receiving the report, leave one line of review and you can immediately send the same White Invitation (2 gifts) to 3 other CEOs or clinic directors you know.","corpTicketsTitle":"3 White Invitation tickets to send to 3 other CEOs or clinic directors","corpTicketsLead":"Copy a link and send it to 3 CEOs or clinic directors you know. All three can receive the same 2 free gifts.","corpAud1T":"① Company · brand — preparing a marketplace listing","corpAud1D":"List your product on the Evolve Gate 15-language showroom — 0 upfront, 0 listing fee, and 0 if it doesn't sell.","corpAud1A":"Free listing consultation →","corpAud2T":"② Hospital · offline store · professional · freelancer","corpAud2D":"No listing needed — try an AI recommendation digital card and 15-language showroom free first, so local customers find you on ChatGPT and Gemini.","corpAud2A":"Use AI card · showroom without listing →","qShare":"Share this result (KakaoTalk · SNS)","qCard":"Create my free card →","qReviewTitle":"Leave a one-line review and get 3 free invitations for 3 friends","qReviewSub":"One honest line is enough. Your 3 invitation links open right here.","qReviewPh":"e.g. Got the free report in a minute — pretty accurate.","shareCheck":"“{co}” scored {score}/100 on the free AI Recommendation Report — get yours free in 1 minute.","shareGeo":"Our brand scored {score}/100 on the free AI recommendation (GEO) check — 40-second self-check","shareCard":"Make a free GEO digital card in 1 minute — no sign-up, no payment"},"ja":{"badge":"無限循環 · ギブ アンド テイク","originalNote":"体験中は、専用ロゴ・5秒3Dモーションレゴも高解像度の原本ファイル（PNG・MP4）はお渡ししません。当社の一時体験ウェブページ内でのみ表示し、決済完了後にのみ原本ファイルと永久リンクをお渡しします。（原本HTMLのダウンロード・コードコピーを含む）","title":"正直なひとことレビューを書くと、感謝したい3名様へチケット3枚が開きます","titleShowroom":"まず7日試して、正直なひとことを書くと、3名様へチケット3枚が開きます","lead":"無料プレビュー · まず試して（名刺・ハブ7日 / 15言語ショールーム7日）、気に入ったときにご決済ください。","why3":"1枚はけちくさく、2枚は中途半端 — 韓国の人情にならって3枚です。","terms":"ギブ アンド テイク条項：無料体験券は体験後に正直なひとことレビューを書いた方にだけ開きます。友人がレビューを書くとまた3枚が開き、無限に循環します。","formTitle":"ひとことレビュー（正直にお願いします）","ph":"例：7日使ってみたら、15言語に切り替わるのが面白かったです。","nameLb":"ニックネーム（任意）","namePh":"匿名","rateLb":"評価（任意）","rateNone":"評価なし","consent":"レビューの掲載とチケット3枚の発行に同意します（ニックネーム・内容 / 第三者提供なし）","submit":"レビューを書いてチケット3枚を受け取る","sending":"送信中…","errEmpty":"レビューをひとこと以上入力してください。","errConsent":"同意にチェックを入れてください。","done":"ありがとうございます！レビューが登録され、チケット3枚が開きました。","errSend":"保存しました。送信が遅延しているため、この端末にのみ保管しています。","lockedTitle":"チケット3枚はレビュー記入後に開きます","lockedDesc":"上でひとことレビューを書くと、ここに3枚のリンクがすぐ作られます。","ticketsTitle":"感謝したい3名様へ送るチケット3枚","ticketsLead":"コピーしたリンクを感謝したい3名様へ送ってください。受け取った方も同じ無料体験を開けます。","ticketN":"チケット {n}","plan24":"名刺・リンクハブ 7日無料体験","plan72":"15言語AIウェブショールーム 7日無料体験","planWh":"ホワイト招待状 — 無料ギフト2種","copy":"コピー","copied":"コピー済み ✓","copyAll":"3枚のリンクをまとめてコピー","share":"3枚を共有","tnote":"チケット1枚 = 感謝したい1名様への無料体験1回 · 友人がレビューを書くとまた3枚が開きます。","reviewsTitle":"実際の体験レビュー","reviewsCount":"これまでのレビュー {n}件","reviewsEmpty":"まだレビューがありません — 最初のひとことを書いてみてください。","reviewsHonest":"偽レビュー・虚偽評価0件 · 実際に投稿されたレビューだけを表示します。","anon":"匿名","claimTitle":"チケットでお越しいただきました！無料体験が開きました","claimCorp":"ホワイト招待状でお越しいただきました！無料ギフト2種が開きました","claimDesc":"無料プレビュー · まず試して、気に入ったらご決済ください。体験後にひとことを書くと、感謝したい3名様へ送るチケット3枚も差し上げます。","claimCode":"チケット番号","claimCta":"無料体験を始める →","corpBadge":"ホワイト招待状 · 先着100社限定","corpTitle":"ホワイト招待状 — 無料ギフト2種","corpLead":"ショッピングモール出店を準備する企業・ブランドも、病院・オフライン店舗・専門職・フリーランスも — 出店の有無に関わらず代表にお贈りする無料ギフト2種です：AI推薦診断レポート(無料)＋AI検索専用GEOデジタル名刺。入店契約が確定したパートナーには専用セールス動画を支援します。","corpG1":"AI推薦診断レポート（無料）","corpG2":"入店契約確定時：専用セールス動画","corpG3":"AI検索専用GEOデジタル名刺","corpVerify":"専用セールス動画は、出店が確定した企業・ブランド・病院・店舗・専門職に限り、実際の会社名・公式ホームページ（または販売中の製品・運営中の店舗・診療中の病院）を確認のうえ、17〜25秒のセールス動画として専任制作します。","corpLimit":"先着100社限定 — 早期終了の場合があります。","corpReviewAsk":"診断レポートを受け取った後、ひとことレビューを書くと、ご存じの他の代表・院長3名様へも同じ「ホワイト招待状（ギフト2種）」を3枚すぐ送れます。","corpTicketsTitle":"他の代表・院長3名様へ送るホワイト招待券3枚","corpTicketsLead":"コピーしたリンクをご存じの代表・院長3名様へ送ってください。3名様とも同じ無料ギフト2種を受け取れます。","corpAud1T":"① 企業・ブランド — ショッピングモール出店を準備中なら","corpAud1D":"エボルブゲート15言語ショールームに製品を載せてみましょう — 前払い0・出店費0、売れなければ0円。","corpAud1A":"無料出店相談 →","corpAud2T":"② 病院・オフライン店舗・専門職・フリーランスなら","corpAud2D":"出店は不要です — 国内のお客様がChatGPT・Geminiで見つけられるよう、AI推薦デジタル名刺・15言語ショールームをまず無料で試せます。","corpAud2A":"出店なしでAI推薦名刺・ショールームを活用 →","qShare":"この結果をシェアする（KakaoTalk・SNS）","qCard":"無料名刺を今すぐ作る →","qReviewTitle":"ひとことレビューで、3名様へ無料招待券3枚","qReviewSub":"正直なひとことだけで十分です。書くと3名様へ送れる招待リンク3本がすぐに開きます。","qReviewPh":"例：1分で無料診断レポートを受け取ってみたら、なかなか正確でした。","shareCheck":"「{co}」のAI推薦診断レポートは{score}点/100でした — 1分で無料で受け取れます。","shareGeo":"うちのブランドのAI推薦(GEO)診断は{score}点/100でした — 40秒の無料セルフ診断","shareCard":"1分で0円GEOデジタル名刺を作る — 登録・決済なし"},"zh":{"badge":"无限循环 · 给予与回馈","originalNote":"体验期间，专用Logo与5秒3D动效Logo也不会提供高清原文件（PNG·MP4）。仅在我们的临时体验网页内展示，付款完成后才交付原文件与永久链接。（包括原HTML下载与代码复制）","title":"留下一句真实评价，就会为您想感谢的3位朋友打开3张门票","titleShowroom":"免费预览，留下一句真实评价，就会为3位朋友打开3张门票","lead":"0元预付 · 先试用（名片·链接中心 7天 / 15种语言展厅 7天），满意再付款。","why3":"1张显得小气，2张有些尴尬 —— 按韩式人情，送3张。","terms":"给予与回馈条款：免费体验券只对试用后留下一句真实评价的人开放。朋友留言后也会再打开3张，无限循环。","formTitle":"一句话评价（请如实填写）","ph":"例：试用了7天，切换到15种语言真的很惊喜。","nameLb":"昵称（可选）","namePh":"匿名","rateLb":"评分（可选）","rateNone":"不打分","consent":"同意发布评价并发放3张门票（昵称·内容 / 不向第三方提供）","submit":"留下评价并领取3张门票","sending":"发送中…","errEmpty":"请至少写一句评价。","errConsent":"请勾选同意。","done":"谢谢！评价已登记，3张门票已打开。","errSend":"已保存。发送延迟，暂时仅保存在本设备。","lockedTitle":"写完评价后才会打开3张门票","lockedDesc":"在上方留下一句评价，3个链接就会在这里立即生成。","ticketsTitle":"送给3位朋友的3张门票","ticketsLead":"把复制的链接发给3位想感谢的朋友。收到的人也能打开同样的免费体验。","ticketN":"门票 {n}","plan24":"名片·链接中心 7天免费体验","plan72":"15种语言AI网页展厅 7天免费体验","planWh":"白色邀请函 — 2种免费礼物","copy":"复制","copied":"已复制 ✓","copyAll":"一次复制3个链接","share":"分享3张","tnote":"1张门票 = 送给1位朋友1次免费体验 · 朋友留言后又会打开3张。","reviewsTitle":"真实体验评价","reviewsCount":"目前共 {n} 条评价","reviewsEmpty":"还没有评价 —— 来写第一条吧。","reviewsHonest":"0条假评价 · 0个虚假评分 · 只显示真实提交的评价。","anon":"匿名","claimTitle":"您凭门票而来！免费体验已打开","claimCorp":"您凭白色邀请函而来！2种免费礼物已打开","claimDesc":"0元预付 · 先试用，满意再付款。试用后留下一句评价，还会赠送3张可送给3位朋友的门票。","claimCode":"门票编号","claimCta":"开始免费体验 →","corpBadge":"白色邀请函 · 仅限前100家企业","corpTitle":"白色邀请函 — 2种免费礼物","corpLead":"无论是准备入驻商城的公司·品牌，还是医院·线下门店·专业人士·自由职业者——不论是否入驻，都为您准备了2种免费礼物：AI推荐分析报告（免费）＋AI搜索专用GEO电子名片。入驻合同确定后支持专属销售视频。","corpG1":"AI推荐分析报告（免费）","corpG2":"入驻合同确定时：专属销售视频","corpG3":"AI搜索专用GEO电子名片","corpVerify":"专属销售视频仅面向入驻确定的企业·品牌·医院·门店·专业人士，在核实真实公司名称·官方网站（或在售产品·在营门店·接诊医院）后，由专人制作17~25秒销售视频。","corpLimit":"仅限前100家企业 — 可能提前截止。","corpReviewAsk":"领取分析报告后留下一句评价，就可以立刻把同样的「白色邀请函（2种礼物）」3张发给您认识的另外3位代表或院长。","corpTicketsTitle":"送给另外3位代表·院长的白色邀请券3张","corpTicketsLead":"把复制的链接发给您认识的3位代表·院长。三位都能领取同样的2种免费礼物。","corpAud1T":"① 企业·品牌 — 准备入驻商城的话","corpAud1D":"把产品上架到 Evolve Gate 15种语言展厅 — 预付款0·入驻费0，卖不出去也是0。","corpAud1A":"免费入驻咨询 →","corpAud2T":"② 医院·线下门店·专业人士·自由职业者的话","corpAud2D":"无需入驻 — 先免费体验AI推荐电子名片·15种语言展厅，让本地顾客在 ChatGPT·Gemini 上找到您。","corpAud2A":"不入驻也能用AI推荐名片·展厅 →","qShare":"分享这个结果（KakaoTalk · SNS）","qCard":"立即制作我的免费名片 →","qReviewTitle":"留下一句评价，领取3张免费邀请券送给3位朋友","qReviewSub":"一句实话就够了。留下一句，这里马上打开3个可送给朋友的邀请链接。","qReviewPh":"例：1分钟领了免费分析报告，还真挺准。","shareCheck":"「{co}」的 AI 推荐分析报告得了 {score}分/100 —— 1分钟就能免费领取。","shareGeo":"我们品牌的 AI 推荐(GEO)诊断得了 {score}分/100 —— 40秒免费自测","shareCard":"1分钟制作0元 GEO 电子名片 —— 无需注册、无需付款"},"es":{"badge":"BUCLE INFINITO · DAR Y RECIBIR","originalNote":"Durante la prueba, el logo exclusivo y el logo en movimiento 3D de 5 segundos tampoco se entregan como archivos originales en alta resolución (PNG · MP4). Solo se muestran dentro de nuestra página web temporal de prueba, y los archivos originales y los enlaces permanentes se entregan únicamente tras completar el pago. (Incluye la descarga del HTML original y la copia del código).","title":"Deja una línea honesta de reseña y se abrirán 3 tickets para 3 personas a las que aprecias","titleShowroom":"Mira la vista previa gratis primero — deja una línea honesta y se abrirán 3 tickets para 3 personas a las que aprecias","lead":"Vista previa gratis · pruébalo primero (tarjeta y hub 7 días / showroom en 15 idiomas 7 días) y paga solo cuando te guste.","why3":"Un ticket es mezquino y dos es ambiguo: a la manera coreana, tres.","terms":"Cláusula de dar y recibir: los tickets de prueba gratuita solo se abren para quien deja una línea honesta tras probarlo. Si tu amigo también deja una línea, se abren otros 3: el bucle continúa.","formTitle":"Reseña de una línea (sé honesto)","ph":"Ej.: Lo probé 7 días y el cambio a 15 idiomas me encantó.","nameLb":"Apodo (opcional)","namePh":"Anónimo","rateLb":"Valoración (opcional)","rateNone":"Sin valoración","consent":"Acepto que se publique mi reseña y que se emitan 3 tickets (apodo · texto / nunca se comparte con terceros)","submit":"Dejar reseña y recibir 3 tickets","sending":"Enviando…","errEmpty":"Escribe al menos una línea de reseña.","errConsent":"Marca la casilla de consentimiento.","done":"¡Gracias! Tu reseña está registrada y tus 3 tickets están abiertos.","errSend":"Guardado. El envío está demorado, así que por ahora queda en este dispositivo.","lockedTitle":"Los 3 tickets se abren después de escribir una reseña","lockedDesc":"Deja una línea arriba y aquí mismo aparecerán tus 3 enlaces.","ticketsTitle":"3 tickets para enviar a 3 personas a las que aprecias","ticketsLead":"Copia un enlace y envíalo a 3 personas a las que aprecias. Ellas también pueden abrir la misma prueba gratuita.","ticketN":"Ticket {n}","plan24":"Tarjeta · Hub de enlaces — prueba gratuita 7 días","plan72":"Showroom web con IA en 15 idiomas — prueba gratuita 7 días","planWh":"Invitación Blanca — 2 regalos gratis","copy":"Copiar","copied":"Copiado ✓","copyAll":"Copiar los 3 enlaces","share":"Compartir los 3","tnote":"1 ticket = una prueba gratuita para 1 persona · cuando esa persona deja una reseña, se abren otras 3.","reviewsTitle":"Reseñas reales de la prueba","reviewsCount":"{n} reseñas hasta ahora","reviewsEmpty":"Aún no hay reseñas: sé la primera persona en dejar una.","reviewsHonest":"0 reseñas falsas · 0 valoraciones inventadas · solo se muestran reseñas enviadas de verdad.","anon":"Anónimo","claimTitle":"¡Llegaste con un ticket! Tu prueba gratuita está abierta","claimCorp":"¡Llegaste con una Invitación Blanca! Tus 2 regalos gratis están abiertos","claimDesc":"Vista previa gratis · pruébalo y paga solo si te gusta. Si dejas una línea tras probarlo, también recibes 3 tickets para 3 personas a las que aprecias.","claimCode":"Código del ticket","claimCta":"Empezar prueba gratuita →","corpBadge":"Invitación Blanca · Solo las primeras 100 empresas","corpTitle":"Invitación Blanca — 2 regalos gratis","corpLead":"Tanto si eres una empresa o marca que prepara su entrada en un marketplace, como si eres hospital, tienda física, profesional o autónomo: 2 regalos gratis para ti, con o sin listado: informe de recomendación AI (gratis) + tarjeta digital GEO para búsqueda AI. El vídeo de ventas dedicado se apoya al confirmar el contrato de listado.","corpG1":"Informe de recomendación AI (gratis)","corpG2":"Al confirmar contrato de listado: vídeo de ventas dedicado","corpG3":"Tarjeta digital GEO para búsqueda AI","corpVerify":"El vídeo de ventas dedicado solo se produce para empresas, marcas, hospitales, tiendas y profesionales confirmados en la plataforma, tras verificar su nombre real y web oficial (o producto en venta · tienda en funcionamiento · clínica que atiende), como vídeo de ventas de 17–25 s producido en casa.","corpLimit":"Solo las primeras 100 empresas — puede cerrarse antes.","corpReviewAsk":"Después de recibir el informe, deja una línea de reseña y podrás enviar al instante la misma Invitación Blanca (2 regalos) a otros 3 directivos o médicos que conozcas.","corpTicketsTitle":"3 tickets de Invitación Blanca para otros 3 directivos o médicos","corpTicketsLead":"Copia un enlace y envíalo a 3 directivos o médicos que conozcas. Los tres pueden recibir los mismos 2 regalos gratis.","corpAud1T":"① Empresa · marca — si preparas tu entrada en un marketplace","corpAud1D":"Publica tu producto en el showroom de 15 idiomas de Evolve Gate: 0 por adelantado, 0 de alta y 0 si no vendes.","corpAud1A":"Consulta de alta gratuita →","corpAud2T":"② Hospital · tienda física · profesional · autónomo","corpAud2D":"No necesitas listado: prueba gratis una tarjeta digital de recomendación AI y un showroom en 15 idiomas para que tus clientes te encuentren en ChatGPT y Gemini.","corpAud2A":"Usar tarjeta · showroom AI sin listado →","qShare":"Compartir este resultado (KakaoTalk · SNS)","qCard":"Crear mi tarjeta gratis →","qReviewTitle":"Deja una reseña de una línea y recibe 3 invitaciones gratis para 3 amigos","qReviewSub":"Una línea honesta es suficiente. Aquí mismo se abren tus 3 enlaces de invitación.","qReviewPh":"Ej.: Recibí el informe gratis en un minuto y fue bastante preciso.","shareCheck":"«{co}» obtuvo {score}/100 en el informe gratuito de recomendación AI — recibe el tuyo gratis en 1 minuto.","shareGeo":"Nuestra marca obtuvo {score}/100 en el diagnóstico gratis de recomendación AI (GEO) — autodiagnóstico de 40 segundos","shareCard":"Crea tu tarjeta digital GEO gratis en 1 minuto — sin registro ni pago"},"fr":{"badge":"BOUCLE INFINIE · DONNER ET RECEVOIR","originalNote":"Pendant l’essai, le logo exclusif et le logo animé 3D de 5 secondes ne sont pas remis en fichiers originaux haute résolution (PNG · MP4). Ils sont montrés uniquement dans notre page web d’essai temporaire, et les fichiers originaux ainsi que les liens permanents ne sont remis qu’après paiement complet. (Y compris le téléchargement du HTML original et la copie du code.)","title":"Laissez une ligne d’avis honnête — et 3 tickets s’ouvrent pour 3 personnes que vous appréciez","titleShowroom":"Essayez d’abord 7 jours — laissez une ligne honnête et 3 tickets s’ouvrent pour 3 personnes que vous appréciez","lead":"Aperçu gratuit · essayez d’abord (carte et hub 7 jours / showroom en 15 langues 7 jours) et payez seulement si cela vous plaît.","why3":"Un ticket paraît radin, deux c’est ambigu — à la coréenne, trois.","terms":"Clause donner-recevoir : les tickets d’essai gratuit ne s’ouvrent qu’à ceux qui laissent une ligne honnête après l’essai. Si votre ami laisse aussi une ligne, 3 autres s’ouvrent : la boucle continue.","formTitle":"Avis en une ligne (avec honnêteté)","ph":"Ex. : Essayé 7 jours — le passage en 15 langues est impressionnant.","nameLb":"Pseudo (facultatif)","namePh":"Anonyme","rateLb":"Note (facultatif)","rateNone":"Sans note","consent":"J’accepte la publication de mon avis et l’émission de 3 tickets (pseudo · texte / jamais partagé avec un tiers)","submit":"Laisser un avis et recevoir 3 tickets","sending":"Envoi…","errEmpty":"Veuillez écrire au moins une ligne d’avis.","errConsent":"Veuillez cocher la case de consentement.","done":"Merci ! Votre avis est enregistré et vos 3 tickets sont ouverts.","errSend":"Enregistré. L’envoi est retardé, l’avis est donc conservé sur cet appareil pour l’instant.","lockedTitle":"Vos 3 tickets s’ouvrent après avoir écrit un avis","lockedDesc":"Laissez une ligne ci-dessus et vos 3 liens apparaissent ici.","ticketsTitle":"3 tickets à envoyer à 3 personnes que vous appréciez","ticketsLead":"Copiez un lien et envoyez-le à 3 personnes que vous appréciez. Elles peuvent ouvrir le même essai gratuit.","ticketN":"Ticket {n}","plan24":"Carte · Hub de liens — essai gratuit 7 jours","plan72":"Showroom web IA en 15 langues — essai gratuit 7 jours","planWh":"Invitation Blanche — 2 cadeaux gratuits","copy":"Copier","copied":"Copié ✓","copyAll":"Copier les 3 liens","share":"Partager les 3","tnote":"1 ticket = un essai gratuit pour 1 personne · quand elle laisse un avis, 3 autres s’ouvrent.","reviewsTitle":"Avis réels d’essai","reviewsCount":"{n} avis à ce jour","reviewsEmpty":"Aucun avis pour l’instant — soyez la première personne à en laisser un.","reviewsHonest":"0 faux avis · 0 note inventée · seuls les avis réellement soumis sont affichés.","anon":"Anonyme","claimTitle":"Vous êtes venu avec un ticket ! Votre essai gratuit est ouvert","claimCorp":"Vous êtes venu avec une Invitation Blanche ! Vos 2 cadeaux gratuits sont ouverts","claimDesc":"Aperçu gratuit · essayez et payez seulement si cela vous plaît. En laissant une ligne après l’essai, vous recevez aussi 3 tickets à offrir à 3 personnes que vous appréciez.","claimCode":"Code du ticket","claimCta":"Commencer l’essai gratuit →","corpBadge":"Invitation Blanche · 100 premières entreprises seulement","corpTitle":"Invitation Blanche — 2 cadeaux gratuits","corpLead":"Que vous soyez une entreprise ou une marque qui prépare sa mise en ligne sur une marketplace, ou un hôpital, un commerce physique, un professionnel ou un indépendant : 2 cadeaux gratuits pour vous, avec ou sans référencement : rapport de recommandation IA (gratuit) + carte digitale GEO pour la recherche IA. La vidéo de vente dédiée est fournie une fois le contrat de référencement confirmé.","corpG1":"Rapport de recommandation AI (gratuit)","corpG2":"À la confirmation du contrat : vidéo de vente dédiée","corpG3":"Carte digitale GEO pour la recherche AI","corpVerify":"La vidéo de vente dédiée n'est produite que pour les entreprises, marques, hôpitaux, commerces et professionnels confirmés pour un référencement, après vérification de leur nom réel et site officiel (ou produit en vente · commerce en activité · cabinet en exercice), sous forme de vidéo de vente de 17–25 s produite en interne.","corpLimit":"100 premières entreprises seulement — peut se clore plus tôt.","corpReviewAsk":"Après avoir reçu le rapport, laissez une ligne d'avis et vous pourrez envoyer aussitôt la même Invitation Blanche (2 cadeaux) à 3 autres dirigeants ou médecins que vous connaissez.","corpTicketsTitle":"3 tickets d'Invitation Blanche pour 3 autres dirigeants ou médecins","corpTicketsLead":"Copiez un lien et envoyez-le à 3 dirigeants ou médecins que vous connaissez. Tous les trois peuvent recevoir les mêmes 2 cadeaux gratuits.","corpAud1T":"① Entreprise · marque — si vous préparez une mise en ligne sur une marketplace","corpAud1D":"Publiez votre produit sur le showroom 15 langues d'Evolve Gate : 0 € d'avance, 0 frais de référencement, 0 si ça ne se vend pas.","corpAud1A":"Consultation gratuite →","corpAud2T":"② Hôpital · commerce physique · professionnel · indépendant","corpAud2D":"Pas besoin de référencement : essayez gratuitement une carte digitale de recommandation IA et un showroom 15 langues pour que vos clients vous trouvent sur ChatGPT et Gemini.","corpAud2A":"Utiliser carte · showroom IA sans référencement →","qShare":"Partager ce résultat (KakaoTalk · SNS)","qCard":"Créer ma carte gratuite →","qReviewTitle":"Laissez un avis en une ligne et recevez 3 invitations gratuites pour 3 amis","qReviewSub":"Une ligne honnête suffit. Vos 3 liens d’invitation s’ouvrent ici même.","qReviewPh":"Ex. : J’ai reçu le rapport gratuit en une minute — plutôt précis.","shareCheck":"« {co} » a obtenu {score}/100 au rapport gratuit de recommandation IA — recevez le vôtre gratuitement en 1 minute.","shareGeo":"Notre marque a obtenu {score}/100 au diagnostic gratuit de recommandation IA (GEO) — auto-diagnostic en 40 secondes","shareCard":"Créez une carte digitale GEO gratuite en 1 minute — sans inscription ni paiement"},"hi":{"badge":"अनंत चक्र · गिव एंड टेक","originalNote":"ट्रायल के दौरान कस्टम लोगो और 5-सेकंड 3D मोशन लोगो भी हाई-रिज़ॉल्यूशन मूल फ़ाइलों (PNG · MP4) में नहीं दिए जाते। उन्हें केवल हमारे अस्थायी ट्रायल वेब पेज के अंदर दिखाया जाता है, और मूल फ़ाइलें व स्थायी लिंक केवल भुगतान पूरा होने पर ही सौंपे जाते हैं। (मूल HTML डाउनलोड और कोड कॉपी सहित)","title":"एक ईमानदार एक-पंक्ति समीक्षा लिखें — और अपने 3 प्रिय लोगों के लिए 3 टिकट खुल जाते हैं","titleShowroom":"पहले 7 दिन आज़माएँ — एक ईमानदार पंक्ति लिखें और 3 प्रिय लोगों के लिए 3 टिकट खुल जाते हैं","lead":"मुफ़्त प्रीव्यू · पहले आज़माएँ (कार्ड व हब 7 दिन / 15-भाषा शोरूम 7 दिन) और पसंद आने पर ही भुगतान करें।","why3":"1 टिकट कंजूसी लगता है, 2 टिकट अस्पष्ट — कोरियाई तरीके से 3 टिकट।","terms":"गिव एंड टेक नियम: मुफ़्त ट्रायल टिकट केवल उन्हीं के लिए खुलते हैं जो आज़माने के बाद एक ईमानदार पंक्ति लिखते हैं। दोस्त भी लिखे तो फिर 3 खुलते हैं — चक्र चलता रहता है।","formTitle":"एक-पंक्ति समीक्षा (ईमानदारी से)","ph":"उदा.: 7 दिन आज़माया — 15 भाषाओं में बदलना शानदार लगा।","nameLb":"उपनाम (वैकल्पिक)","namePh":"अनाम","rateLb":"रेटिंग (वैकल्पिक)","rateNone":"रेटिंग नहीं","consent":"मैं समीक्षा प्रकाशित करने और 3 टिकट जारी करने से सहमत हूँ (उपनाम · पाठ / तीसरे पक्ष से साझा नहीं)","submit":"समीक्षा लिखें और 3 टिकट पाएँ","sending":"भेज रहे हैं…","errEmpty":"कृपया कम से कम एक पंक्ति की समीक्षा लिखें।","errConsent":"कृपया सहमति का बॉक्स चुनें।","done":"धन्यवाद! समीक्षा दर्ज हो गई और आपके 3 टिकट खुल गए।","errSend":"सहेजा गया। भेजने में देरी है, इसलिए अभी यह इस डिवाइस पर ही रखा है।","lockedTitle":"समीक्षा लिखने के बाद ही 3 टिकट खुलते हैं","lockedDesc":"ऊपर एक पंक्ति लिखें और आपके 3 लिंक यहीं बन जाएँगे।","ticketsTitle":"अपने 3 प्रिय लोगों को भेजने के लिए 3 टिकट","ticketsLead":"कॉपी किया लिंक अपने 3 प्रिय लोगों को भेजें। वे भी वही मुफ़्त ट्रायल खोल सकते हैं।","ticketN":"टिकट {n}","plan24":"कार्ड · लिंक हब — 7 दिन मुफ़्त ट्रायल","plan72":"15-भाषा AI वेब शोरूम — 7 दिन मुफ़्त ट्रायल","planWh":"व्हाइट इन्विटेशन — 2 मुफ़्त उपहार","copy":"कॉपी","copied":"कॉपी हुआ ✓","copyAll":"तीनों लिंक एक साथ कॉपी करें","share":"तीनों शेयर करें","tnote":"1 टिकट = 1 प्रिय व्यक्ति के लिए 1 मुफ़्त ट्रायल · वे समीक्षा लिखें तो फिर 3 खुलते हैं।","reviewsTitle":"वास्तविक ट्रायल समीक्षाएँ","reviewsCount":"अब तक {n} समीक्षाएँ","reviewsEmpty":"अभी कोई समीक्षा नहीं — पहली समीक्षा आप लिखें।","reviewsHonest":"0 नकली समीक्षा · 0 मनगढ़ंत रेटिंग · केवल वास्तव में जमा की गई समीक्षाएँ दिखाई जाती हैं।","anon":"अनाम","claimTitle":"आप टिकट के साथ आए हैं! आपका मुफ़्त ट्रायल खुल गया है","claimCorp":"आप व्हाइट इन्विटेशन के साथ आए हैं! आपके 2 मुफ़्त उपहार खुल गए हैं","claimDesc":"मुफ़्त प्रीव्यू · पहले आज़माएँ, पसंद आने पर भुगतान करें। आज़माने के बाद एक पंक्ति लिखें तो 3 प्रिय लोगों को भेजने के लिए 3 टिकट भी मिलेंगे।","claimCode":"टिकट नंबर","claimCta":"मुफ़्त ट्रायल शुरू करें →","corpBadge":"व्हाइट इन्विटेशन · पहली 100 कंपनियों तक सीमित","corpTitle":"व्हाइट इन्विटेशन — 2 मुफ़्त उपहार","corpLead":"मार्केटप्लेस पर लिस्टिंग की तैयारी करने वाली कंपनी/ब्रांड हों या अस्पताल, ऑफ़लाइन स्टोर, पेशेवर या फ़्रीलांसर — लिस्टिंग हो या न हो, आपके लिए 2 मुफ़्त उपहार: AI सिफ़ारिश रिपोर्ट (मुफ़्त) + AI खोज के लिए GEO डिजिटल कार्ड। लिस्टिंग अनुबंध पक्का होने पर समर्पित सेल्स वीडियो मिलता है।","corpG1":"AI सिफ़ारिश रिपोर्ट (मुफ़्त)","corpG2":"लिस्टिंग अनुबंध पक्का होने पर: समर्पित सेल्स वीडियो","corpG3":"AI खोज के लिए GEO डिजिटल कार्ड","corpVerify":"समर्पित सेल्स वीडियो केवल लिस्टिंग पक्की हुई कंपनियों, ब्रांडों, अस्पतालों, स्टोरों और पेशेवरों के लिए बनाया जाता है — असली नाम और आधिकारिक वेबसाइट (या बिक्री पर उत्पाद · चालू स्टोर · चल रहा क्लिनिक) सत्यापित होने के बाद, 17–25 सेकंड का सेल्स वीडियो हमारी टीम खुद बनाती है।","corpLimit":"पहली 100 कंपनियों तक सीमित — जल्दी बंद हो सकता है।","corpReviewAsk":"रिपोर्ट पाने के बाद एक पंक्ति की समीक्षा लिखें, तो आप अपने जाने-पहचाने 3 अन्य CEO या डॉक्टर को तुरंत वही व्हाइट इन्विटेशन (2 उपहार) भेज सकते हैं।","corpTicketsTitle":"3 अन्य CEO/डॉक्टर को भेजने के लिए 3 व्हाइट इन्विटेशन टिकट","corpTicketsLead":"कॉपी किया लिंक अपने जाने-पहचाने 3 CEO/डॉक्टर को भेजें। तीनों को वही 2 मुफ़्त उपहार मिल सकते हैं।","corpAud1T":"① कंपनी · ब्रांड — मार्केटप्लेस लिस्टिंग की तैयारी हो तो","corpAud1D":"अपना उत्पाद Evolve Gate के 15-भाषा शोरूम पर रखें — अग्रिम 0, लिस्टिंग शुल्क 0, न बिके तो भी 0।","corpAud1A":"मुफ़्त लिस्टिंग परामर्श →","corpAud2T":"② अस्पताल · ऑफ़लाइन स्टोर · पेशेवर · फ़्रीलांसर","corpAud2D":"लिस्टिंग की ज़रूरत नहीं — AI सुझाव डिजिटल कार्ड और 15-भाषा शोरूम पहले मुफ़्त आज़माएँ, ताकि स्थानीय ग्राहक आपको ChatGPT और Gemini पर ढूँढ सकें।","corpAud2A":"बिना लिस्टिंग AI कार्ड · शोरूम इस्तेमाल करें →","qShare":"यह परिणाम शेयर करें (KakaoTalk · SNS)","qCard":"मेरा मुफ़्त कार्ड बनाएँ →","qReviewTitle":"एक पंक्ति की समीक्षा लिखें और 3 दोस्तों के लिए 3 मुफ़्त निमंत्रण पाएँ","qReviewSub":"एक ईमानदार पंक्ति काफ़ी है। यहीं आपके 3 निमंत्रण लिंक खुल जाते हैं।","qReviewPh":"उदा.: 1 मिनट में मुफ़्त रिपोर्ट मिली — काफ़ी सटीक थी।","shareCheck":"{co} का मुफ़्त AI सिफ़ारिश रिपोर्ट {score}/100 रहा — 1 मिनट में अपना मुफ़्त रिपोर्ट पाएँ।","shareGeo":"हमारे ब्रांड का मुफ़्त AI सिफ़ारिश (GEO) डायग्नोसिस {score}/100 रहा — 40 सेकंड में मुफ़्त स्व-जाँच","shareCard":"1 मिनट में मुफ़्त GEO डिजिटल कार्ड बनाएँ — बिना साइन-अप, बिना भुगतान"},"de":{"badge":"ENDLOSE SCHLEIFE · GEBEN & NEHMEN","originalNote":"Während des Tests werden auch das exklusive Logo und das 5-Sekunden-3D-Bewegungslogo nicht als hochauflösende Originaldateien (PNG · MP4) ausgehändigt. Sie werden nur innerhalb unserer temporären Test-Webseite gezeigt; Originaldateien und dauerhafte Links werden erst nach vollständiger Zahlung übergeben. (Einschließlich Download des Original-HTML und Kopieren des Codes.)","title":"Schreiben Sie eine ehrliche Zeile Bewertung — und 3 Tickets öffnen sich für 3 Menschen, die Sie schätzen","titleShowroom":"Erst kostenlose Vorschau ansehen — eine ehrliche Zeile schreiben und 3 Tickets öffnen sich für 3 Menschen, die Sie schätzen","lead":"Kostenlose Vorschau · erst testen (Karte & Hub 7 Tage / 15-Sprachen-Showroom 7 Tage) und nur zahlen, wenn es Ihnen gefällt.","why3":"Ein Ticket wirkt geizig, zwei wirken unentschlossen — nach koreanischer Art: drei.","terms":"Geben-und-Nehmen-Klausel: Gratis-Testtickets öffnen sich nur für alle, die nach dem Test eine ehrliche Zeile schreiben. Schreibt Ihr Freund auch eine Zeile, öffnen sich weitere 3 — die Schleife läuft weiter.","formTitle":"Einzeilige Bewertung (bitte ehrlich)","ph":"z. B. 7 Tage getestet — der Wechsel in 15 Sprachen war toll.","nameLb":"Spitzname (optional)","namePh":"Anonym","rateLb":"Bewertung (optional)","rateNone":"Keine Bewertung","consent":"Ich stimme der Veröffentlichung meiner Bewertung und der Ausgabe von 3 Tickets zu (Spitzname · Text / nie an Dritte weitergegeben)","submit":"Bewertung schreiben & 3 Tickets erhalten","sending":"Senden…","errEmpty":"Bitte schreiben Sie mindestens eine Zeile Bewertung.","errConsent":"Bitte setzen Sie das Einwilligungskästchen.","done":"Danke! Ihre Bewertung ist eingetragen und Ihre 3 Tickets sind offen.","errSend":"Gespeichert. Das Senden ist verzögert, daher bleibt es vorerst auf diesem Gerät.","lockedTitle":"Die 3 Tickets öffnen sich nach dem Schreiben einer Bewertung","lockedDesc":"Schreiben Sie oben eine Zeile und Ihre 3 Links erscheinen genau hier.","ticketsTitle":"3 Tickets für 3 Menschen, die Sie schätzen","ticketsLead":"Kopieren Sie einen Link und senden Sie ihn an 3 Menschen, die Sie schätzen. Sie können denselben Gratis-Test öffnen.","ticketN":"Ticket {n}","plan24":"Karte · Link-Hub — Vorschau-Gratistest","plan72":"15-Sprachen-KI-Web-Showroom — Vorschau-Gratistest","planWh":"Weiße Einladung — 2 Gratisgeschenke","copy":"Kopieren","copied":"Kopiert ✓","copyAll":"Alle 3 Links kopieren","share":"Alle 3 teilen","tnote":"1 Ticket = ein Gratis-Test für 1 Menschen · schreibt er eine Bewertung, öffnen sich wieder 3.","reviewsTitle":"Echte Testbewertungen","reviewsCount":"Bisher {n} Bewertungen","reviewsEmpty":"Noch keine Bewertungen — schreiben Sie die erste.","reviewsHonest":"0 Fake-Bewertungen · 0 erfundene Sterne · es werden nur tatsächlich eingereichte Bewertungen gezeigt.","anon":"Anonym","claimTitle":"Sie sind mit einem Ticket gekommen! Ihr Gratis-Test ist offen","claimCorp":"Sie sind mit einer Weißen Einladung gekommen! Ihre 2 Gratisgeschenke sind offen","claimDesc":"Kostenlose Vorschau · erst testen und nur zahlen, wenn es Ihnen gefällt. Schreiben Sie danach eine Zeile, erhalten Sie zusätzlich 3 Tickets für 3 Menschen, die Sie schätzen.","claimCode":"Ticket-Nummer","claimCta":"Gratis-Test starten →","corpBadge":"Weiße Einladung · Nur die ersten 100 Unternehmen","corpTitle":"Weiße Einladung — 2 kostenlose Geschenke","corpLead":"Ob Unternehmen oder Marke vor einer Marktplatz-Listung oder Krankenhaus, stationärer Laden, Selbstständige oder Freelancer — 2 Gratisgeschenke für Sie, mit oder ohne Listung: KI-Empfehlungsbericht (gratis) + GEO-Digitalkarte für die KI-Suche. Ein eigenes Sales-Video gibt es nach bestätigtem Listing-Vertrag.","corpG1":"KI-Empfehlungsbericht (gratis)","corpG2":"Nach bestätigtem Listing-Vertrag: eigenes Sales-Video","corpG3":"GEO-Digitalkarte für die KI-Suche","corpVerify":"Das eigenes Sales-Video wird nur für bestätigte Listing-Unternehmen, -Marken, -Krankenhäuser, -Läden und -Selbstständige produziert, nach Prüfung von echtem Namen und offizieller Website (oder im Verkauf befindliches Produkt · laufender Laden · praktizierende Klinik) – als 17–25-Sek.-Verkaufsvideo im Haus.","corpLimit":"Nur die ersten 100 Unternehmen — kann früher schließen.","corpReviewAsk":"Schreiben Sie nach Erhalt des Berichts eine Zeile Bewertung und Sie können sofort dieselbe Weiße Einladung (2 Geschenke) an 3 andere Geschäftsführer oder Ärztinnen/Ärzte senden, die Sie kennen.","corpTicketsTitle":"3 Weiße-Einladung-Tickets für 3 andere Geschäftsführer oder Ärztinnen/Ärzte","corpTicketsLead":"Kopieren Sie einen Link und senden Sie ihn an 3 Geschäftsführer oder Ärztinnen/Ärzte, die Sie kennen. Alle drei erhalten dieselben 2 Gratisgeschenke.","corpAud1T":"① Unternehmen · Marke — wenn Sie eine Marktplatz-Listung vorbereiten","corpAud1D":"Stellen Sie Ihr Produkt in den 15-sprachigen Showroom von Evolve Gate — 0 im Voraus, 0 Listungsgebühr, 0 wenn nichts verkauft wird.","corpAud1A":"Kostenlose Listungsberatung →","corpAud2T":"② Krankenhaus · stationärer Laden · Selbstständige · Freelancer","corpAud2D":"Keine Listung nötig — testen Sie kostenlos eine KI-Empfehlungs-Digitalkarte und einen 15-sprachigen Showroom, damit lokale Kunden Sie bei ChatGPT und Gemini finden.","corpAud2A":"KI-Karte · Showroom ohne Listung nutzen →","qShare":"Dieses Ergebnis teilen (KakaoTalk · SNS)","qCard":"Meine kostenlose Karte erstellen →","qReviewTitle":"Eine Zeile Bewertung schreiben und 3 Gratis-Einladungen für 3 Freunde erhalten","qReviewSub":"Eine ehrliche Zeile genügt. Ihre 3 Einladungslinks öffnen sich genau hier.","qReviewPh":"z. B. In einer Minute den kostenlosen Bericht erhalten — ziemlich treffend.","shareCheck":"„{co}“ erreichte {score}/100 im kostenlosen KI-Empfehlungsbericht — Ihren Bericht gibt es in 1 Minute gratis.","shareGeo":"Unsere Marke erreichte {score}/100 im kostenlosen KI-Empfehlungs-Check (GEO) — 40-Sekunden-Selbsttest","shareCard":"In 1 Minute eine kostenlose GEO-Digitalkarte erstellen — ohne Anmeldung, ohne Zahlung"},"ar":{"badge":"حلقة لا نهائية · أعطِ واستلم","originalNote":"أثناء التجربة لا يُسلَّم الشعار المخصص وشعار الحركة ثلاثية الأبعاد 5 ثوانٍ كملفات أصلية عالية الدقة (PNG · MP4). يُعرضان فقط داخل صفحة الويب التجريبية المؤقتة، ولا تُسلَّم الملفات الأصلية والروابط الدائمة إلا بعد إتمام الدفع. (بما في ذلك تنزيل HTML الأصلي ونسخ الكود.)","title":"اكتب سطرًا صادقًا من التقييم — وتنفتح 3 تذاكر لثلاثة أشخاص تحبهم","titleShowroom":"شاهد المعاينة المجانية — اكتب سطرًا صادقًا وتنفتح 3 تذاكر لثلاثة أشخاص تحبهم","lead":"0 دولار مقدمًا · جرّب أولًا (البطاقة والمركز 7 أيام / صالة العرض بـ15 لغة 7 أيام) وادفع فقط عندما يعجبك.","why3":"تذكرة واحدة تبدو بخيلة واثنتان غامضتان — على الطريقة الكورية: ثلاث.","terms":"بند الأعطِ واستلم: تذاكر التجربة المجانية تُفتح فقط لمن يكتب سطرًا صادقًا بعد التجربة. وإذا كتب صديقك سطرًا أيضًا تُفتح 3 أخرى — الحلقة تستمر.","formTitle":"تقييم من سطر واحد (بصدق)","ph":"مثال: جرّبته 7 أيام — التحويل إلى 15 لغة كان رائعًا.","nameLb":"اسم مستعار (اختياري)","namePh":"مجهول","rateLb":"التقييم بالنجوم (اختياري)","rateNone":"بدون تقييم","consent":"أوافق على نشر تقييمي وإصدار 3 تذاكر (الاسم المستعار · النص / لا يُشارك مع أي طرف ثالث)","submit":"اكتب تقييمًا واحصل على 3 تذاكر","sending":"جارٍ الإرسال…","errEmpty":"اكتب سطرًا واحدًا من التقييم على الأقل.","errConsent":"يرجى تحديد مربع الموافقة.","done":"شكرًا! تم تسجيل تقييمك وانفتحت تذاكرك الثلاث.","errSend":"تم الحفظ. الإرسال متأخر، لذا يُحتفظ به على هذا الجهاز مؤقتًا.","lockedTitle":"تنفتح التذاكر الثلاث بعد كتابة التقييم","lockedDesc":"اكتب سطرًا في الأعلى وستظهر روابطك الثلاثة هنا مباشرة.","ticketsTitle":"3 تذاكر لترسلها إلى ثلاثة أشخاص تحبهم","ticketsLead":"انسخ الرابط وأرسله إلى ثلاثة أشخاص تحبهم. يمكنهم فتح نفس التجربة المجانية.","ticketN":"تذكرة {n}","plan24":"البطاقة · مركز الروابط — تجربة مجانية 7 أيام","plan72":"صالة عرض ويب بالذكاء الاصطناعي بـ15 لغة — تجربة مجانية 7 أيام","planWh":"الدعوة البيضاء — 2 هدايا مجانية","copy":"نسخ","copied":"تم النسخ ✓","copyAll":"نسخ الروابط الثلاثة معًا","share":"مشاركة التذاكر الثلاث","tnote":"تذكرة واحدة = تجربة مجانية لشخص واحد · وإذا كتب تقييمًا انفتحت 3 أخرى.","reviewsTitle":"تقييمات تجارب حقيقية","reviewsCount":"{n} تقييم حتى الآن","reviewsEmpty":"لا توجد تقييمات بعد — كن أول من يكتب سطرًا.","reviewsHonest":"0 تقييم مزيف · 0 نجوم مختلقة · لا تُعرض إلا التقييمات المُرسلة فعلًا.","anon":"مجهول","claimTitle":"وصلت بتذكرة! تجربتك المجانية مفتوحة","claimCorp":"وصلت بالدعوة البيضاء! هداياك الاثنتان المجانية مفتوحة","claimDesc":"0 دولار مقدمًا · جرّب وادفع فقط إذا أعجبك. إذا كتبت سطرًا بعد التجربة ستحصل أيضًا على 3 تذاكر لثلاثة أشخاص تحبهم.","claimCode":"رقم التذكرة","claimCta":"ابدأ التجربة المجانية ←","corpBadge":"الدعوة البيضاء · أول 100 شركة فقط","corpTitle":"الدعوة البيضاء — هديتان مجانيتان","corpLead":"سواء كنت شركة أو علامة تجارية تستعد للإدراج في متجر إلكتروني، أو مستشفى أو متجرًا فعليًا أو مهنيًا أو مستقلاً — 2 هدايا مجانية لك، مع الإدراج أو بدونه: تقرير توصية الذكاء الاصطناعي (مجاني) + بطاقة رقمية GEO لبحث الذكاء الاصطناعي. يُدعم فيديو المبيعات المخصص بعد تأكيد عقد الإدراج.","corpG1":"تقرير التوصية بالذكاء الاصطناعي (مجاني)","corpG2":"عند تأكيد عقد الإدراج: فيديو مبيعات مخصص","corpG3":"بطاقة رقمية GEO لبحث الذكاء الاصطناعي","corpVerify":"فيديو المبيعات المخصص يُنتج فقط للشركات والعلامات والمستشفيات والمتاجر والمهنيين الذين تم تأكيد إدراجهم، بعد التحقق من الاسم الحقيقي والموقع الرسمي (أو منتج معروض للبيع · متجر يعمل · عيادة تستقبل المرضى)، كفيديو مبيعات من 17 إلى 25 ثانية.","corpLimit":"أول 100 شركة فقط — قد يُغلق مبكرًا.","corpReviewAsk":"بعد استلام التقرير اكتب سطرًا واحدًا من التقييم، وستتمكن فورًا من إرسال نفس «الدعوة البيضاء (2 هدايا)» إلى 3 من المديرين أو الأطباء تعرفهم.","corpTicketsTitle":"3 تذاكر دعوة بيضاء لثلاثة مديرين أو أطباء آخرين","corpTicketsLead":"انسخ الرابط وأرسله إلى 3 مديرين أو أطباء تعرفهم. يمكن للثلاثة الحصول على نفس الهدايا الاثنتان المجانية.","corpAud1T":"① شركة · علامة تجارية — إذا كنت تستعد للإدراج في متجر إلكتروني","corpAud1D":"اعرض منتجك في صالة عرض Evolve Gate بـ15 لغة — 0 مقدمًا، 0 رسوم إدراج، و0 إن لم يُبع.","corpAud1A":"استشارة إدراج مجانية →","corpAud2T":"② مستشفى · متجر فعلي · مهني · مستقل","corpAud2D":"لا حاجة للإدراج — جرّب مجانًا بطاقة رقمية بتوصية الذكاء الاصطناعي وصالة عرض بـ15 لغة ليجدك عملاؤك المحليون في ChatGPT وGemini.","corpAud2A":"استخدم بطاقة · صالة عرض AI بدون إدراج →","qShare":"شارك هذه النتيجة (KakaoTalk · SNS)","qCard":"أنشئ بطاقتي المجانية →","qReviewTitle":"اكتب سطرًا واحدًا من التقييم واحصل على 3 دعوات مجانية لثلاثة أصدقاء","qReviewSub":"سطر صادق واحد يكفي. تُفتح روابط الدعوات الثلاثة هنا مباشرة.","qReviewPh":"مثال: حصلت على التقرير المجاني في دقيقة — وكان دقيقًا جدًا.","shareCheck":"حصل «{co}» على {score}/100 في تقرير التوصية بالذكاء الاصطناعي المجاني — احصل على تقريرك مجانًا خلال دقيقة.","shareGeo":"حصلت علامتنا التجارية على {score}/100 في تشخيص التوصية بالذكاء الاصطناعي (GEO) المجاني — اختبار ذاتي في 40 ثانية","shareCard":"أنشئ بطاقة رقمية GEO مجانية في دقيقة — بدون تسجيل أو دفع"},"pt":{"badge":"CICLO INFINITO · DAR E RECEBER","originalNote":"Durante o teste, o logotipo exclusivo e o logotipo em movimento 3D de 5 segundos também não são entregues como arquivos originais em alta resolução (PNG · MP4). Eles aparecem apenas dentro da nossa página web temporária de teste, e os arquivos originais e os links permanentes só são entregues após a conclusão do pagamento. (Incluindo download do HTML original e cópia do código.)","title":"Deixe uma linha honesta de avaliação — e 3 ingressos se abrem para 3 pessoas que você aprecia","titleShowroom":"Experimente 7 dias primeiro — deixe uma linha honesta e 3 ingressos se abrem para 3 pessoas que você aprecia","lead":"Prévia grátis · experimente primeiro (cartão e hub 7 dias / showroom em 15 idiomas 7 dias) e pague só quando gostar.","why3":"Um ingresso parece mesquinho, dois fica ambíguo — à moda coreana, três.","terms":"Cláusula de dar e receber: os ingressos de teste gratuito só se abrem para quem deixa uma linha honesta após experimentar. Se seu amigo também deixar uma linha, outros 3 se abrem — o ciclo continua.","formTitle":"Avaliação de uma linha (com honestidade)","ph":"Ex.: Testei por 7 dias — a troca para 15 idiomas foi incrível.","nameLb":"Apelido (opcional)","namePh":"Anônimo","rateLb":"Nota (opcional)","rateNone":"Sem nota","consent":"Concordo com a publicação da minha avaliação e a emissão de 3 ingressos (apelido · texto / nunca compartilhado com terceiros)","submit":"Deixar avaliação e receber 3 ingressos","sending":"Enviando…","errEmpty":"Escreva pelo menos uma linha de avaliação.","errConsent":"Marque a caixa de consentimento.","done":"Obrigado! Sua avaliação foi registrada e seus 3 ingressos estão abertos.","errSend":"Salvo. O envio está atrasado, então por enquanto fica neste dispositivo.","lockedTitle":"Os 3 ingressos se abrem depois de escrever uma avaliação","lockedDesc":"Deixe uma linha acima e seus 3 links aparecem aqui mesmo.","ticketsTitle":"3 ingressos para enviar a 3 pessoas que você aprecia","ticketsLead":"Copie um link e envie a 3 pessoas que você aprecia. Elas também podem abrir o mesmo teste gratuito.","ticketN":"Ingresso {n}","plan24":"Cartão · Hub de links — teste gratuito 7 dias","plan72":"Showroom web com IA em 15 idiomas — teste gratuito 7 dias","planWh":"Convite Branco — 2 presentes grátis","copy":"Copiar","copied":"Copiado ✓","copyAll":"Copiar os 3 links","share":"Compartilhar os 3","tnote":"1 ingresso = um teste gratuito para 1 pessoa · quando ela deixa uma avaliação, outros 3 se abrem.","reviewsTitle":"Avaliações reais do teste","reviewsCount":"{n} avaliações até agora","reviewsEmpty":"Ainda não há avaliações — seja a primeira pessoa a deixar uma.","reviewsHonest":"0 avaliações falsas · 0 notas inventadas · só aparecem avaliações realmente enviadas.","anon":"Anônimo","claimTitle":"Você chegou com um ingresso! Seu teste gratuito está aberto","claimCorp":"Você chegou com um Convite Branco! Seus 2 presentes grátis estão abertos","claimDesc":"Prévia grátis · experimente e pague só se gostar. Se deixar uma linha depois do teste, também recebe 3 ingressos para 3 pessoas que você aprecia.","claimCode":"Código do ingresso","claimCta":"Começar teste gratuito →","corpBadge":"Convite Branco · Só as primeiras 100 empresas","corpTitle":"Convite Branco — 2 presentes grátis","corpLead":"Seja empresa ou marca preparando entrada em marketplace, ou hospital, loja física, profissional ou autônomo — 2 presentes grátis para você, com ou sem listagem: relatório de recomendação IA (grátis) + cartão digital GEO para busca em IA. O vídeo de vendas dedicado é apoiado após a confirmação do contrato de listagem.","corpG1":"Relatório de recomendação AI (grátis)","corpG2":"Após confirmar contrato de listagem: vídeo de vendas dedicado","corpG3":"Cartão digital GEO para busca AI","corpVerify":"O vídeo de ventas dedicado só é produzido para empresas, marcas, hospitais, lojas e profissionais confirmados no listing, após verificar nome real e site oficial (ou produto à venda · loja em funcionamento · clínica em atendimento), como vídeo de vendas de 17–25 s produzido em casa.","corpLimit":"Só as primeiras 100 empresas — pode fechar antes.","corpReviewAsk":"Depois de receber o relatório, deixe uma linha de avaliação e poderá enviar na hora o mesmo Convite Branco (2 presentes) a outros 3 diretores ou médicos que você conhece.","corpTicketsTitle":"3 ingressos de Convite Branco para outros 3 diretores ou médicos","corpTicketsLead":"Copie um link e envie a 3 diretores ou médicos que você conhece. Os três podem receber os mesmos 2 presentes grátis.","corpAud1T":"① Empresa · marca — se você prepara entrada em marketplace","corpAud1D":"Coloque seu produto no showroom de 15 idiomas do Evolve Gate — 0 adiantado, 0 taxa de listagem, 0 se não vender.","corpAud1A":"Consultoria de listagem gratuita →","corpAud2T":"② Hospital · loja física · profissional · autônomo","corpAud2D":"Não precisa de listagem — teste grátis um cartão digital de recomendação IA e um showroom em 15 idiomas para seus clientes locais encontrarem você no ChatGPT e Gemini.","corpAud2A":"Usar cartão · showroom IA sem listagem →","qShare":"Compartilhar este resultado (KakaoTalk · SNS)","qCard":"Criar meu cartão grátis →","qReviewTitle":"Deixe uma avaliação de uma linha e ganhe 3 convites grátis para 3 amigos","qReviewSub":"Uma linha honesta basta. Seus 3 links de convite abrem aqui mesmo.","qReviewPh":"Ex.: Recebi o relatório grátis em um minuto — bem preciso.","shareCheck":"«{co}» tirou {score}/100 no relatório grátis de recomendação AI — receba o seu grátis em 1 minuto.","shareGeo":"Nossa marca tirou {score}/100 no diagnóstico grátis de recomendação AI (GEO) — autoteste de 40 segundos","shareCard":"Crie um cartão digital GEO grátis em 1 minuto — sem cadastro nem pagamento"},"it":{"badge":"CICLO INFINITO · DARE E RICEVERE","originalNote":"Durante la prova, il logo dedicato e il logo in movimento 3D di 5 secondi non vengono consegnati come file originali ad alta risoluzione (PNG · MP4). Vengono mostrati solo all’interno della nostra pagina web temporanea di prova; i file originali e i link permanenti vengono consegnati solo dopo il pagamento completo. (Inclusi download dell’HTML originale e copia del codice.)","title":"Lascia una riga di recensione sincera — e si aprono 3 biglietti per 3 persone a cui tieni","titleShowroom":"Provalo prima per 7 giorni — lascia una riga sincera e si aprono 3 biglietti per 3 persone a cui tieni","lead":"Anteprima gratuita · prova prima (biglietto da visita e hub 7 giorni / showroom in 15 lingue 7 giorni) e paga solo se ti piace.","why3":"Un biglietto sembra tirchio, due è ambiguo — alla coreana, tre.","terms":"Clausola dare e ricevere: i biglietti di prova gratuita si aprono solo a chi lascia una riga sincera dopo la prova. Se anche il tuo amico lascia una riga, se ne aprono altri 3 — il ciclo continua.","formTitle":"Recensione di una riga (sii sincero)","ph":"Es.: Provato 7 giorni — il passaggio a 15 lingue è stato bellissimo.","nameLb":"Nickname (facoltativo)","namePh":"Anonimo","rateLb":"Valutazione (facoltativa)","rateNone":"Nessuna valutazione","consent":"Accetto la pubblicazione della recensione e l’emissione di 3 biglietti (nickname · testo / mai condiviso con terzi)","submit":"Lascia recensione e ricevi 3 biglietti","sending":"Invio…","errEmpty":"Scrivi almeno una riga di recensione.","errConsent":"Spunta la casella di consenso.","done":"Grazie! La recensione è registrata e i tuoi 3 biglietti sono aperti.","errSend":"Salvato. L’invio è in ritardo, quindi per ora resta su questo dispositivo.","lockedTitle":"I 3 biglietti si aprono dopo aver scritto una recensione","lockedDesc":"Lascia una riga qui sopra e i tuoi 3 link compaiono qui.","ticketsTitle":"3 biglietti da inviare a 3 persone a cui tieni","ticketsLead":"Copia un link e invialo a 3 persone a cui tieni. Possono aprire la stessa prova gratuita.","ticketN":"Biglietto {n}","plan24":"Biglietto da visita · Hub link — prova gratuita 7 giorni","plan72":"Showroom web IA in 15 lingue — prova gratuita 7 giorni","planWh":"Invito Bianco — 2 regali gratuiti","copy":"Copia","copied":"Copiato ✓","copyAll":"Copia tutti e 3 i link","share":"Condividi i 3","tnote":"1 biglietto = una prova gratuita per 1 persona · se lascia una recensione, se ne aprono altri 3.","reviewsTitle":"Recensioni reali della prova","reviewsCount":"{n} recensioni finora","reviewsEmpty":"Ancora nessuna recensione — lascia tu la prima.","reviewsHonest":"0 recensioni false · 0 stelle inventate · sono mostrate solo recensioni davvero inviate.","anon":"Anonimo","claimTitle":"Sei arrivato con un biglietto! La tua prova gratuita è aperta","claimCorp":"Sei arrivato con un Invito Bianco! I tuoi 2 regali gratuiti sono aperti","claimDesc":"Anteprima gratuita · prova e paga solo se ti piace. Se lasci una riga dopo la prova, ricevi anche 3 biglietti per 3 persone a cui tieni.","claimCode":"Codice biglietto","claimCta":"Inizia la prova gratuita →","corpBadge":"Invito Bianco · Solo le prime 100 aziende","corpTitle":"Invito Bianco — 2 regali gratuiti","corpLead":"Che tu sia un'azienda o un marchio in preparazione di un listing su marketplace, o un ospedale, un negozio fisico, un professionista o un freelance — 2 regali gratis per te, con o senza listing: report di raccomandazione IA (gratis) + biglietto digitale GEO per la ricerca IA. Il video di vendita dedicato è previsto alla conferma del contratto di listing.","corpG1":"Report di raccomandazione AI (gratis)","corpG2":"Alla conferma del contratto di listing: video di vendita dedicato","corpG3":"Biglietto digitale GEO per la ricerca AI","corpVerify":"Il video di vendita dedicato viene prodotto solo per aziende, marchi, ospedali, negozi e professionisti confermati nel listing, dopo aver verificato nome reale e sito ufficiale (o prodotto in vendita · negozio attivo · studio in attività), come video di vendita 17–25 s prodotto internamente.","corpLimit":"Solo le prime 100 aziende — può chiudere prima.","corpReviewAsk":"Dopo aver ricevuto il report, lascia una riga di recensione e potrai inviare subito lo stesso Invito Bianco (2 regali) ad altri 3 dirigenti o medici che conosci.","corpTicketsTitle":"3 biglietti Invito Bianco per altri 3 dirigenti o medici","corpTicketsLead":"Copia un link e invialo a 3 dirigenti o medici che conosci. Tutti e tre possono ricevere gli stessi 2 regali gratis.","corpAud1T":"① Azienda · marchio — se stai preparando un listing su marketplace","corpAud1D":"Metti il tuo prodotto nello showroom 15 lingue di Evolve Gate — 0 anticipo, 0 costi di listing, 0 se non vende.","corpAud1A":"Consulenza listing gratuita →","corpAud2T":"② Ospedale · negozio fisico · professionista · freelance","corpAud2D":"Niente listing — prova gratis un biglietto digitale a raccomandazione IA e uno showroom 15 lingue, così i clienti locali ti trovano su ChatGPT e Gemini.","corpAud2A":"Usa biglietto · showroom IA senza listing →","qShare":"Condividi questo risultato (KakaoTalk · SNS)","qCard":"Crea la mia card gratuita →","qReviewTitle":"Lascia una recensione di una riga e ricevi 3 inviti gratuiti per 3 amici","qReviewSub":"Una riga sincera basta. Qui si aprono subito i tuoi 3 link d’invito.","qReviewPh":"Es.: Ho ricevuto il report gratuito in un minuto — piuttosto accurato.","shareCheck":"«{co}» ha ottenuto {score}/100 nel report gratuito di raccomandazione AI — ricevi il tuo gratis in 1 minuto.","shareGeo":"Il nostro brand ha ottenuto {score}/100 nel test gratuito di raccomandazione AI (GEO) — autodiagnosi in 40 secondi","shareCard":"Crea una card digitale GEO gratuita in 1 minuto — senza registrazione né pagamento"},"th":{"badge":"วงจรไม่สิ้นสุด · ให้และรับ","originalNote":"ระหว่างทดลอง โลโก้เฉพาะและโลโก้เคลื่อนไหว 3D 5 วินาที จะไม่มอบไฟล์ต้นฉบับความละเอียดสูง (PNG · MP4) แต่จะแสดงเฉพาะภายในหน้าเว็บทดลองชั่วคราวของเราเท่านั้น และจะส่งมอบไฟล์ต้นฉบับพร้อมลิงก์ถาวรหลังชำระเงินครบแล้วเท่านั้น (รวมถึงดาวน์โหลด HTML ต้นฉบับและคัดลอกโค้ด)","title":"เขียนรีวิวสั้น ๆ อย่างตรงไปตรงมา 1 บรรทัด แล้วตั๋ว 3 ใบจะเปิดให้คนที่คุณรัก 3 คน","titleShowroom":"ลองใช้ 7 วัน ก่อน แล้วเขียนรีวิว 1 บรรทัด ตั๋ว 3 ใบจะเปิดให้คนที่คุณรัก 3 คน","lead":"จ่ายล่วงหน้า 0 บาท · ลองใช้ก่อน (นามบัตร·ฮับ 7 วัน / โชว์รูม 15 ภาษา 7 วัน) พอใจค่อยจ่าย","why3":"ตั๋ว 1 ใบดูขี้เหนียว 2 ใบค้าง ๆ — ตามสไตล์เกาหลีจึงเป็น 3 ใบ","terms":"เงื่อนไขให้และรับ: ตั๋วทดลองฟรีเปิดให้เฉพาะคนที่เขียนรีวิว 1 บรรทัดหลังลองใช้เท่านั้น เพื่อนของคุณก็เขียนรีวิวได้ แล้วตั๋วอีก 3 ใบจะเปิด วนไม่สิ้นสุด","formTitle":"รีวิว 1 บรรทัด (ตรงไปตรงมา)","ph":"เช่น ลองใช้ 7 วันแล้ว เปลี่ยนเป็น 15 ภาษาสนุกมาก","nameLb":"ชื่อเล่น (ไม่บังคับ)","namePh":"ไม่ระบุชื่อ","rateLb":"ดาว (ไม่บังคับ)","rateNone":"ไม่ให้ดาว","consent":"ยินยอมให้เผยแพร่รีวิวและออกตั๋ว 3 ใบ (ชื่อเล่น·ข้อความ / ไม่ส่งต่อให้บุคคลที่สาม)","submit":"เขียนรีวิวรับตั๋ว 3 ใบ","sending":"กำลังส่ง…","errEmpty":"กรุณาเขียนรีวิวอย่างน้อย 1 บรรทัด","errConsent":"กรุณาติ๊กช่องยินยอม","done":"ขอบคุณ! บันทึกรีวิวแล้ว และตั๋ว 3 ใบของคุณเปิดแล้ว","errSend":"บันทึกแล้ว การส่งล่าช้า จึงเก็บไว้ในอุปกรณ์นี้ก่อน","lockedTitle":"ตั๋ว 3 ใบจะเปิดหลังเขียนรีวิว","lockedDesc":"เขียนรีวิว 1 บรรทัดด้านบน แล้วลิงก์ 3 ใบจะปรากฏที่นี่ทันที","ticketsTitle":"ตั๋ว 3 ใบสำหรับส่งให้คนที่คุณรัก 3 คน","ticketsLead":"คัดลอกลิงก์แล้วส่งให้คนที่คุณรัก 3 คน พวกเขาก็เปิดทดลองฟรีแบบเดียวกันได้","ticketN":"ตั๋ว {n}","plan24":"นามบัตร·ฮับลิงก์ — ทดลองฟรี 7 วัน","plan72":"โชว์รูมเว็บ AI 15 ภาษา — ทดลองฟรี 7 วัน","planWh":"จดหมายเชิญสีขาว — ของขวัญฟรี 2 อย่าง","copy":"คัดลอก","copied":"คัดลอกแล้ว ✓","copyAll":"คัดลอกลิงก์ทั้ง 3 ใบ","share":"แชร์ทั้ง 3 ใบ","tnote":"ตั๋ว 1 ใบ = ทดลองฟรี 1 ครั้งสำหรับ 1 คน · ถ้าเพื่อนเขียนรีวิว จะเปิดอีก 3 ใบ","reviewsTitle":"รีวิวจากการทดลองจริง","reviewsCount":"รีวิวทั้งหมด {n} รายการ","reviewsEmpty":"ยังไม่มีรีวิว — มาเป็นคนแรกที่เขียนรีวิวกัน","reviewsHonest":"รีวิวปลอม 0 รายการ · ดาวกุ 0 รายการ · แสดงเฉพาะรีวิวที่ส่งจริงเท่านั้น","anon":"ไม่ระบุชื่อ","claimTitle":"คุณมาพร้อมตั๋ว! การทดลองฟรีของคุณเปิดแล้ว","claimCorp":"คุณมาพร้อมจดหมายเชิญสีขาว! ของขวัญฟรี 2 อย่างเปิดแล้ว","claimDesc":"จ่ายล่วงหน้า 0 บาท · ลองใช้ก่อน พอใจค่อยจ่าย เขียนรีวิวหลังลองใช้ แล้วรับตั๋ว 3 ใบสำหรับคนที่คุณรัก 3 คนอีกด้วย","claimCode":"เลขที่ตั๋ว","claimCta":"เริ่มทดลองฟรี →","corpBadge":"จดหมายเชิญสีขาว · จำกัด 100 บริษัทแรกเท่านั้น","corpTitle":"จดหมายเชิญสีขาว — ของขวัญฟรี 2 อย่าง","corpLead":"ไม่ว่าจะเป็นบริษัทหรือแบรนด์ที่เตรียมลงทะเบียนในมอลล์ หรือโรงพยาบาล ร้านออฟไลน์ ผู้เชี่ยวชาญ หรือฟรีแลนซ์ — ของขวัญฟรี 2 อย่างสำหรับทุกท่าน ไม่ว่าจะมีหรือไม่มีการลงทะเบียน: รายงานคำแนะนำ AI (ฟรี) + นามบัตรดิจิทัล GEO สำหรับการค้นหาของ AI วิดีโอขายเฉพาะจะสนับสนุนเมื่อยืนยันสัญญาเข้าพื้นที่แล้ว","corpG1":"รายงานแนะนำ AI (ฟรี)","corpG2":"เมื่อยืนยันสัญญาเข้าพื้นที่: วิดีโอขายเฉพาะ","corpG3":"นามบัตรดิจิทัล GEO สำหรับการค้นหา AI","corpVerify":"วิดีโอขายเฉพาะจะผลิตให้เฉพาะบริษัท แบรนด์ โรงพยาบาล ร้านค้า และผู้เชี่ยวชาญที่ได้รับการยืนยันการลงทะเบียน หลังตรวจสอบชื่อจริงและเว็บไซต์ทางการ (หรือสินค้าที่วางขาย · ร้านที่เปิดอยู่ · คลินิกที่ให้บริการอยู่) เป็นวิดีโอขาย 17–25 วินาทีที่ทีมเราผลิตให้","corpLimit":"จำกัด 100 บริษัทแรก — อาจปิดก่อนกำหนด","corpReviewAsk":"หลังจากรับรายงานแล้ว ฝากรีวิวหนึ่งบรรทัด แล้วคุณจะส่ง «จดหมายเชิญสีขาว (ของขวัญ 2 อย่าง)» 3 ใบให้ผู้บริหารหรือแพทย์อีก 3 ท่านที่รู้จักได้ทันที","corpTicketsTitle":"ตั๋วเชิญสีขาว 3 ใบสำหรับผู้บริหารหรือแพทย์อีก 3 ท่าน","corpTicketsLead":"คัดลอกลิงก์แล้วส่งให้ผู้บริหารหรือแพทย์อีก 3 ท่านที่รู้จัก ทั้งสามท่านจะได้รับของขวัญฟรี 2 อย่างเหมือนกัน","corpAud1T":"① บริษัท · แบรนด์ — ถ้าเตรียมลงทะเบียนในมอลล์","corpAud1D":"นำสินค้าขึ้นโชว์รูม 15 ภาษาของ Evolve Gate — ล่วงหน้า 0 ค่าลงทะเบียน 0 ไม่ขายได้ก็ 0","corpAud1A":"ปรึกษาการลงทะเบียนฟรี →","corpAud2T":"② โรงพยาบาล · ร้านออฟไลน์ · ผู้เชี่ยวชาญ · ฟรีแลนซ์","corpAud2D":"ไม่ต้องลงทะเบียนก็ได้ — ลองใช้นามบัตรดิจิทัลแบบ AI แนะนำและโชว์รูม 15 ภาษาฟรีก่อน ให้ลูกค้าในประเทศค้นเจอคุณใน ChatGPT และ Gemini","corpAud2A":"ใช้นามบัตร · โชว์รูม AI โดยไม่ต้องลงทะเบียน →","qShare":"แชร์ผลลัพธ์นี้ (KakaoTalk · SNS)","qCard":"สร้างนามบัตรฟรีของฉัน →","qReviewTitle":"เขียนรีวิวหนึ่งบรรทัด รับบัตรเชิญฟรี 3 ใบให้เพื่อน 3 คน","qReviewSub":"เขียนสั้น ๆ อย่างจริงใจก็พอ ลิงก์เชิญ 3 ใบจะเปิดที่นี่ทันที","qReviewPh":"เช่น: รับรายงานฟรีใน 1 นาที แม่นพอสมควรเลย","shareCheck":"「{co}」ได้ {score}/100 ในรายงานการแนะนำ AI ฟรี — รับของคุณฟรีใน 1 นาที","shareGeo":"แบรนด์เราก็ได้ {score}/100 ในการตรวจการแนะนำ AI (GEO) ฟรี — ตรวจเองฟรีใน 40 วินาที","shareCard":"สร้างนามบัตรดิจิทัล GEO ฟรีใน 1 นาที — ไม่ต้องสมัคร ไม่ต้องจ่าย"},"id":{"badge":"PUTARAN TANPA BATAS · BERI & TERIMA","originalNote":"Selama uji coba, logo khusus dan logo gerak 3D 5 detik juga tidak diberikan sebagai file asli resolusi tinggi (PNG · MP4). Keduanya hanya ditampilkan di dalam halaman web uji coba sementara kami, dan file asli serta tautan permanen baru diserahkan setelah pembayaran selesai. (Termasuk unduh HTML asli dan salin kode.)","title":"Tulis satu baris ulasan jujur — dan 3 tiket terbuka untuk 3 orang yang Anda hargai","titleShowroom":"Lihat pratinjau gratis — tulis satu baris jujur dan 3 tiket terbuka untuk 3 orang yang Anda hargai","lead":"Pratinjau gratis · coba dulu (kartu & hub 7 hari / showroom 15 bahasa 7 hari) dan bayar hanya jika Anda suka.","why3":"1 tiket terasa pelit, 2 tiket ambigu — sesuai adat Korea: tiga.","terms":"Klausul beri & terima: tiket uji coba gratis hanya terbuka bagi yang menulis satu baris jujur setelah mencoba. Jika teman Anda juga menulis, 3 tiket lain terbuka — putaran berlanjut.","formTitle":"Ulasan satu baris (jujur ya)","ph":"Contoh: Dicoba 7 hari — ganti ke 15 bahasa sungguh keren.","nameLb":"Nama panggilan (opsional)","namePh":"Anonim","rateLb":"Rating (opsional)","rateNone":"Tanpa rating","consent":"Saya setuju ulasan diterbitkan dan 3 tiket diterbitkan (nama panggilan · teks / tidak dibagikan ke pihak ketiga)","submit":"Tulis ulasan & dapatkan 3 tiket","sending":"Mengirim…","errEmpty":"Tulis minimal satu baris ulasan.","errConsent":"Centang kotak persetujuan.","done":"Terima kasih! Ulasan tercatat dan 3 tiket Anda sudah terbuka.","errSend":"Tersimpan. Pengiriman tertunda, jadi untuk sementara tersimpan di perangkat ini.","lockedTitle":"3 tiket terbuka setelah Anda menulis ulasan","lockedDesc":"Tulis satu baris di atas dan 3 tautan Anda muncul di sini.","ticketsTitle":"3 tiket untuk dikirim ke 3 orang yang Anda hargai","ticketsLead":"Salin tautan dan kirim ke 3 orang yang Anda hargai. Mereka juga bisa membuka uji coba gratis yang sama.","ticketN":"Tiket {n}","plan24":"Kartu · Hub tautan — uji coba gratis 7 hari","plan72":"Showroom web AI 15 bahasa — uji coba gratis 7 hari","planWh":"Undangan Putih — 2 hadiah gratis","copy":"Salin","copied":"Tersalin ✓","copyAll":"Salin ketiga tautan","share":"Bagikan ketiganya","tnote":"1 tiket = 1 uji coba gratis untuk 1 orang · jika ia menulis ulasan, 3 tiket lain terbuka.","reviewsTitle":"Ulasan uji coba asli","reviewsCount":"{n} ulasan sejauh ini","reviewsEmpty":"Belum ada ulasan — jadilah yang pertama menulis.","reviewsHonest":"0 ulasan palsu · 0 rating karangan · hanya ulasan yang benar-benar dikirim yang ditampilkan.","anon":"Anonim","claimTitle":"Anda datang dengan tiket! Uji coba gratis Anda terbuka","claimCorp":"Anda datang dengan Undangan Putih! 2 hadiah gratis Anda terbuka","claimDesc":"Pratinjau gratis · coba dulu dan bayar hanya jika suka. Jika menulis satu baris setelah mencoba, Anda juga mendapat 3 tiket untuk 3 orang yang Anda hargai.","claimCode":"Nomor tiket","claimCta":"Mulai uji coba gratis →","corpBadge":"Undangan Putih · Hanya 100 perusahaan pertama","corpTitle":"Undangan Putih — 2 hadiah gratis","corpLead":"Baik perusahaan atau merek yang bersiap listing di marketplace, maupun rumah sakit, toko offline, profesional, atau freelancer — 2 hadiah gratis untuk Anda, dengan atau tanpa listing: laporan rekomendasi AI (gratis) + kartu digital GEO untuk pencarian AI. Video penjualan khusus didukung setelah kontrak listing dikonfirmasi.","corpG1":"Laporan rekomendasi AI (gratis)","corpG2":"Setelah kontrak listing dikonfirmasi: video penjualan khusus","corpG3":"Kartu digital GEO untuk pencarian AI","corpVerify":"Video penjualan khusus hanya dibuat untuk perusahaan, merek, rumah sakit, toko, dan profesional yang listing-nya dikonfirmasi, setelah verifikasi nama asli dan situs resmi (atau produk yang dijual · toko yang beroperasi · klinik yang melayani), sebagai video penjualan 17–25 detik.","corpLimit":"Hanya 100 perusahaan pertama — bisa ditutup lebih awal.","corpReviewAsk":"Setelah menerima laporan, tinggalkan satu baris ulasan dan Anda bisa langsung mengirim Undangan Putih (2 hadiah) yang sama ke 3 direktur atau dokter lain yang Anda kenal.","corpTicketsTitle":"3 tiket Undangan Putih untuk 3 direktur atau dokter lain","corpTicketsLead":"Salin tautan dan kirim ke 3 direktur atau dokter yang Anda kenal. Ketiganya bisa menerima 2 hadiah gratis yang sama.","corpAud1T":"① Perusahaan · merek — jika bersiap listing di marketplace","corpAud1D":"Pasang produk Anda di showroom 15 bahasa Evolve Gate — 0 uang muka, 0 biaya listing, 0 jika tidak terjual.","corpAud1A":"Konsultasi listing gratis →","corpAud2T":"② Rumah sakit · toko offline · profesional · freelancer","corpAud2D":"Tidak perlu listing — coba gratis kartu digital rekomendasi AI dan showroom 15 bahasa agar pelanggan lokal menemukan Anda di ChatGPT dan Gemini.","corpAud2A":"Pakai kartu · showroom AI tanpa listing →","qShare":"Bagikan hasil ini (KakaoTalk · SNS)","qCard":"Buat kartu gratis saya →","qReviewTitle":"Tulis ulasan satu baris dan dapatkan 3 undangan gratis untuk 3 teman","qReviewSub":"Satu baris jujur sudah cukup. Tautan undangan Anda terbuka di sini.","qReviewPh":"contoh: Dapat laporan gratis dalam 1 menit — cukup akurat.","shareCheck":"「{co}」mendapat {score}/100 di laporan rekomendasi AI gratis — dapatkan milik Anda gratis dalam 1 menit.","shareGeo":"Merek kami mendapat {score}/100 di diagnosis rekomendasi AI (GEO) gratis — cek mandiri 40 detik","shareCard":"Buat kartu digital GEO gratis dalam 1 menit — tanpa daftar, tanpa bayar"},"vi":{"badge":"VÒNG LẶP VÔ HẠN · CHO & NHẬN","originalNote":"Trong thời gian dùng thử, logo riêng và logo chuyển động 3D 5 giây cũng không được giao dưới dạng tệp gốc độ phân giải cao (PNG · MP4). Chúng chỉ được hiển thị trong trang web dùng thử tạm thời của chúng tôi, và tệp gốc cùng liên kết vĩnh viễn chỉ được bàn giao sau khi thanh toán đầy đủ. (Bao gồm tải xuống HTML gốc và sao chép mã.)","title":"Viết một dòng đánh giá thật lòng — và 3 tấm vé mở ra cho 3 người bạn quý mến","titleShowroom":"Xem trước miễn phí — viết một dòng thật lòng và 3 tấm vé mở ra cho 3 người bạn quý mến","lead":"Trả trước $0 · dùng thử trước (danh thiếp & hub 7 ngày / showroom 15 ngôn ngữ 7 ngày) và chỉ thanh toán khi bạn thích.","why3":"1 vé thì ki bo, 2 vé thì lấp lửng — theo lòng người Hàn, là 3 vé.","terms":"Điều khoản cho & nhận: vé dùng thử miễn phí chỉ mở cho người viết một dòng thật lòng sau khi dùng thử. Nếu bạn bè bạn cũng viết, lại mở thêm 3 vé — vòng lặp tiếp tục.","formTitle":"Đánh giá một dòng (hãy thật lòng)","ph":"Ví dụ: Xem trước miễn phí — chuyển sang 15 ngôn ngữ thật thú vị.","nameLb":"Biệt danh (không bắt buộc)","namePh":"Ẩn danh","rateLb":"Chấm sao (không bắt buộc)","rateNone":"Không chấm sao","consent":"Tôi đồng ý cho đăng đánh giá và phát 3 vé (biệt danh · nội dung / không chia sẻ cho bên thứ ba)","submit":"Viết đánh giá và nhận 3 vé","sending":"Đang gửi…","errEmpty":"Vui lòng viết ít nhất một dòng đánh giá.","errConsent":"Vui lòng tích ô đồng ý.","done":"Cảm ơn! Đánh giá đã được ghi và 3 vé của bạn đã mở.","errSend":"Đã lưu. Việc gửi bị chậm nên tạm thời được giữ trên thiết bị này.","lockedTitle":"3 vé mở sau khi bạn viết đánh giá","lockedDesc":"Hãy viết một dòng ở trên và 3 liên kết sẽ xuất hiện ngay tại đây.","ticketsTitle":"3 vé để gửi cho 3 người bạn quý mến","ticketsLead":"Sao chép liên kết và gửi cho 3 người bạn quý mến. Họ cũng có thể mở cùng bài dùng thử miễn phí.","ticketN":"Vé {n}","plan24":"Danh thiếp · Hub liên kết — dùng thử miễn phí 7 ngày","plan72":"Showroom web AI 15 ngôn ngữ — dùng thử miễn phí 7 ngày","planWh":"Thiệp Trắng — 2 quà tặng miễn phí","copy":"Sao chép","copied":"Đã sao chép ✓","copyAll":"Sao chép cả 3 liên kết","share":"Chia sẻ cả 3","tnote":"1 vé = 1 lượt dùng thử miễn phí cho 1 người · nếu họ viết đánh giá, lại mở 3 vé.","reviewsTitle":"Đánh giá dùng thử thực tế","reviewsCount":"{n} đánh giá đến nay","reviewsEmpty":"Chưa có đánh giá nào — hãy là người đầu tiên.","reviewsHonest":"0 đánh giá giả · 0 sao bịa · chỉ hiển thị đánh giá thực sự được gửi.","anon":"Ẩn danh","claimTitle":"Bạn đến bằng vé! Bài dùng thử miễn phí đã mở","claimCorp":"Bạn đến bằng Thiệp Trắng! 2 món quà miễn phí đã mở","claimDesc":"Trả trước $0 · dùng thử trước và chỉ thanh toán khi thích. Nếu viết một dòng sau khi dùng thử, bạn còn được 3 vé để gửi cho 3 người bạn quý mến.","claimCode":"Mã vé","claimCta":"Bắt đầu dùng thử miễn phí →","corpBadge":"Thiệp Trắng · Chỉ 100 doanh nghiệp đầu tiên","corpTitle":"Thiệp Trắng — 2 quà tặng miễn phí","corpLead":"Dù bạn là doanh nghiệp hay thương hiệu đang chuẩn bị niêm yết trên sàn, hay bệnh viện, cửa hàng offline, chuyên gia hay freelancer — 2 món quà miễn phí dành cho bạn, dù có niêm yết hay không: báo cáo gợi ý AI (miễn phí) + danh thiếp số GEO cho tìm kiếm AI. Video bán hàng riêng được hỗ trợ sau khi xác nhận hợp đồng lên sàn.","corpG1":"Báo cáo gợi ý AI (miễn phí)","corpG2":"Khi xác nhận hợp đồng lên sàn: video bán hàng riêng","corpG3":"Danh thiếp số GEO cho tìm kiếm AI","corpVerify":"Video bán hàng riêng chỉ được sản xuất cho doanh nghiệp, thương hiệu, bệnh viện, cửa hàng và chuyên gia đã được xác nhận niêm yết, sau khi xác minh tên thật và website chính thức (hoặc sản phẩm đang bán · cửa hàng đang hoạt động · phòng khám đang khám), dưới dạng video bán hàng 17–25 giây do chúng tôi sản xuất.","corpLimit":"Chỉ 100 doanh nghiệp đầu tiên — có thể đóng sớm.","corpReviewAsk":"Sau khi nhận báo cáo, hãy để lại một dòng đánh giá và bạn có thể gửi ngay «Thư mời trắng (2 món quà)» 3 tấm cho 3 giám đốc hoặc bác sĩ khác mà bạn biết.","corpTicketsTitle":"3 vé Thư mời trắng gửi tới 3 giám đốc hoặc bác sĩ khác","corpTicketsLead":"Sao chép liên kết và gửi tới 3 giám đốc hoặc bác sĩ bạn biết. Cả ba đều nhận được cùng 2 món quà miễn phí.","corpAud1T":"① Doanh nghiệp · thương hiệu — nếu đang chuẩn bị niêm yết trên sàn","corpAud1D":"Đưa sản phẩm lên showroom 15 ngôn ngữ của Evolve Gate — trả trước 0, phí niêm yết 0, không bán được cũng 0.","corpAud1A":"Tư vấn niêm yết miễn phí →","corpAud2T":"② Bệnh viện · cửa hàng offline · chuyên gia · freelancer","corpAud2D":"Không cần niêm yết — hãy dùng thử miễn phí danh thiếp số gợi ý AI và showroom 15 ngôn ngữ để khách hàng địa phương tìm thấy bạn trên ChatGPT và Gemini.","corpAud2A":"Dùng danh thiếp · showroom AI không cần niêm yết →","qShare":"Chia sẻ kết quả này (KakaoTalk · SNS)","qCard":"Tạo danh thiếp miễn phí của tôi →","qReviewTitle":"Viết một dòng đánh giá và nhận 3 thiệp mời miễn phí cho 3 người bạn","qReviewSub":"Một dòng thật lòng là đủ. 3 liên kết mời của bạn mở ngay tại đây.","qReviewPh":"Ví dụ: Nhận báo cáo miễn phí trong 1 phút — khá chính xác.","shareCheck":"「{co}」 đạt {score}/100 trong báo cáo gợi ý AI miễn phí — nhận miễn phí trong 1 phút.","shareGeo":"Thương hiệu của chúng tôi đạt {score}/100 trong bài chẩn đoán gợi ý AI (GEO) miễn phí — tự kiểm tra trong 40 giây","shareCard":"Tạo danh thiếp số GEO miễn phí trong 1 phút — không cần đăng ký, không cần thanh toán"},"nl":{"badge":"EINDELOZE LUS · GIVE & TAKE","originalNote":"Tijdens de proefperiode geven we van het logo op maat en het 3D-bewegingslogo van 5 seconden geen hoogresolutie-originele bestanden (PNG · MP4). Ze worden alleen op onze tijdelijke proefpagina getoond en de originele bestanden worden pas na betaling overgedragen.","title":"Laat één eerlijke review achter — en houd 3 tickets open voor 3 mensen die je waardeert","titleShowroom":"Probeer het eerst 7 dagen — laat één eerlijke review achter en houd 3 tickets open voor 3 mensen die je waardeert","lead":"Gratis voorbeeld · probeer het eerst (kaart & linkhub 7 dagen / 15-talige showroom 7 dagen) en betaal alleen als je het geweldig vindt.","why3":"Eén kaartje voelt gierig, twee ongemakkelijk — drie is de Koreaanse manier.","terms":"Give & Take-clausule: gratis proeftickets zijn alleen toegankelijk voor wie na het proberen één eerlijke review achterlaat. Als je vriend ook een review achterlaat, blijven er weer drie open — de lus gaat door.","formTitle":"Review in één regel (eerlijk, graag)","ph":"bijv. Ik heb het 7 dagen geprobeerd — de overstap naar 15 talen was geweldig.","nameLb":"Bijnaam (optioneel)","namePh":"Anoniem","rateLb":"Beoordeling (optioneel)","rateNone":"Geen beoordeling","consent":"Ik ga ermee akkoord dat mijn review wordt geplaatst en dat er 3 tickets worden uitgegeven (bijnaam · tekst / nooit gedeeld met derden)","submit":"Review plaatsen en 3 tickets ontvangen","sending":"Verzenden…","errEmpty":"Schrijf minstens één regel review.","errConsent":"Vink het toestemmingsvakje aan.","done":"Bedankt! Je review is binnen en je 3 tickets staan open.","errSend":"Opgeslagen. Verzenden is vertraagd, dus het wordt voorlopig op dit apparaat bewaard.","lockedTitle":"Je 3 tickets openen nadat je een review hebt geschreven","lockedDesc":"Laat hierboven één regel achter en je drie links verschijnen hier.","ticketsTitle":"3 tickets om te sturen naar 3 mensen die je waardeert","ticketsLead":"Kopieer een link en stuur hem naar 3 mensen die je waardeert. Zij kunnen dezelfde gratis proefperiode openen.","ticketN":"Ticket {n}","plan24":"Kaart · linkhub — gratis proefperiode van 7 dagen","plan72":"15-talige AI-webshowroom — gratis proefperiode van 7 dagen","planWh":"Witte uitnodiging — 2 gratis cadeaus","copy":"Kopiëren","copied":"Gekopieerd ✓","copyAll":"Kopieer alle 3 links","share":"Deel ze alle 3","tnote":"1 ticket = één gratis proefperiode voor 1 persoon die je waardeert · als zij een review achterlaten, staan er weer 3 open.","reviewsTitle":"Echte proefreviews","reviewsCount":"{n} reviews tot nu toe","reviewsEmpty":"Nog geen reviews — wees de eerste die er een achterlaat.","reviewsHonest":"0 nep-reviews · 0 verzonnen reviews · alleen daadwerkelijk ingediende reviews worden getoond.","anon":"Anoniem","claimTitle":"Je bent aangekomen met een ticket! Je gratis proefperiode is geopend","claimCorp":"Je bent aangekomen met een witte uitnodiging! Je 2 gratis cadeaus zijn geopend","claimDesc":"Gratis voorbeeld · probeer het eerst en betaal alleen als je het geweldig vindt. Laat na het proberen één regel achter en je krijgt ook 3 tickets om naar 3 mensen te sturen die je waardeert.","claimCode":"Ticketcode","claimCta":"Gratis proefperiode starten →","corpBadge":"Witte uitnodiging · Alleen de eerste 100 bedrijven","corpTitle":"Witte uitnodiging — 2 gratis cadeaus","corpLead":"Of je nu een bedrijf of merk bent dat een marktplaats-vermelding voorbereidt, of een ziekenhuis, fysieke winkel, professional of freelancer — 2 gratis cadeaus voor jou, met of zonder vermelding: AI-aanbevelingsrapport (gratis) + GEO-digitale kaart voor AI-zoeken. Een eigen verkoopvideo volgt na een bevestigd listingcontract.","corpG1":"AI-aanbevelingsrapport (gratis)","corpG2":"Na bevestigd listingcontract: eigen verkoopvideo","corpG3":"GEO digitaal visitekaartje voor AI-zoeken","corpVerify":"De eigen verkoopvideo wordt alleen gemaakt voor bevestigde listing-bedrijven, -merken, -ziekenhuizen, -winkels en -professionals, na controle van echte naam en officiële website (of product in verkoop · winkel in bedrijf · praktijk in behandeling), als 17–25 seconden verkoopvideo in eigen huis.","corpLimit":"Alleen de eerste 100 bedrijven – sluiten mogelijk eerder.","corpReviewAsk":"Schrijf na ontvangst van het rapport een regel beoordeling en je kunt direct dezelfde Witte Uitnodiging (2 cadeaus) naar 3 andere directeuren of artsen sturen die je kent.","corpTicketsTitle":"3 Witte-Uitnodiging-tickets voor 3 andere directeuren of artsen","corpTicketsLead":"Kopieer een link en stuur hem naar 3 directeuren of artsen die je kent. Alle drie kunnen dezelfde 2 gratis cadeaus ontvangen.","corpAud1T":"① Bedrijf · merk — als je een marktplaats-vermelding voorbereidt","corpAud1D":"Zet je product in de 15-talige showroom van Evolve Gate — 0 vooraf, 0 vermeldingskosten, 0 als het niet verkoopt.","corpAud1A":"Gratis vermeldingsadvies →","corpAud2T":"② Ziekenhuis · fysieke winkel · professional · freelancer","corpAud2D":"Geen vermelding nodig — probeer gratis een AI-aanbevelingskaart en 15-talige showroom zodat lokale klanten je vinden op ChatGPT en Gemini.","corpAud2A":"AI-kaart · showroom zonder vermelding gebruiken →","qShare":"Dit resultaat delen (KakaoTalk · SNS)","qCard":"Mijn gratis kaart maken →","qReviewTitle":"Laat één regel review achter en ontvang 3 gratis uitnodigingen voor 3 vrienden","qReviewSub":"Één eerlijke regel is genoeg. Je 3 uitnodigingslinks openen precies hier.","qReviewPh":"bijv. Binnen een minuut het gratis rapport ontvangen — best accuraat.","shareCheck":"“{co}” scoorde {score}/100 op het gratis AI-aanbevelingsrapport — ontvang het jouwe gratis in 1 minuut.","shareGeo":"Ons merk scoorde {score}/100 op de gratis AI-aanbeveling (GEO) check — zelftest in 40 seconden","shareCard":"Maak in 1 minuut een gratis GEO-digitale kaart — zonder aanmelding of betaling"}};
  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var BASE = 'https://shortsevolve.com';
  var KEY_REVIEWS = 'se_viral_reviews_v1';
  var KEY_TICKETS = 'se_viral_tickets_v1';
  var ENDPOINT = 'https://flowform.to/shortsevolve.ai@gmail.com';
  var CSS_ID = 'se-viral-css';
  var LD_ID = 'se-viral-review-jsonld';
  var PRODUCT = {
    general: '쇼츠 에볼브 15개국어 디지털 명함 + 링크허브 1+1 스타터',
    showroom: '쇼츠 에볼브 2호 · 15개국어 AI 웹 쇼룸 (무료 미리보기 후 바로 결제)',
    corporate: '쇼츠 에볼브 화이트 초대장 (무료 선물 2종)'
  };
  var mounts = [];
  /* 🔒 집중 판매 울타리(2026-12-26 · #119415) — 울타리 10개 방에서는 기업용("white invitation") 문구·링크 중
     울타리 밖(/deals/partner/ · /deals/showroom-72h/ · 입점·쇼룸 안내)을 아예 그리지 않는다. */
  var FENCE_PATH = /^\/($|index\.html$|free\/|check\/|card\/|hub\/|ceo\/|chatbot\/|live\/|live\/reply\/|deals\/seller\/)/.test((location.pathname || '').toLowerCase());

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function readJSON(key, def) {
    try { var raw = localStorage.getItem(key); if (!raw) return def; var v = JSON.parse(raw); return v == null ? def : v; } catch (e) { return def; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }
  function normLang(v) {
    v = String(v == null ? '' : v).toLowerCase().replace(/_/g, '-');
    var p = v.split('-')[0];
    return LANGS.indexOf(p) > -1 ? p : '';
  }
  function urlTicket() {
    try { return String(new URLSearchParams(location.search).get('ticket') || '').trim(); } catch (e) { return ''; }
  }
  function detectLang(el) {
    var q = '';
    try { q = normLang(new URLSearchParams(location.search).get('lang')); } catch (e) {}
    if (q) return q;
    var dl = normLang(el && el.getAttribute('data-lang'));
    if (dl) return dl;
    var hl = normLang(document.documentElement.getAttribute('lang'));
    if (hl) return hl;
    var m = /^\/deals\/(en|ja|zh|es|fr|hi|de|ar|pt|it|th|id|vi|nl)(\/|$)/.exec(location.pathname || '');
    if (m) return m[1];
    try {
      var s = normLang(localStorage.getItem('se_lang_manual')) || normLang(localStorage.getItem('se-check-lang'));
      if (s) return s;
    } catch (e) {}
    try {
      var list = navigator.languages || [];
      for (var i = 0; i < list.length; i++) { var n = normLang(list[i]); if (n) return n; }
      var n2 = normLang(navigator.language);
      if (n2) return n2;
    } catch (e) {}
    return 'ko';
  }
  function normTrack(v) {
    v = String(v || '').toLowerCase();
    return (v === 'showroom' || v === 'corporate') ? v : 'general';
  }
  function trackDef(track) {
    if (track === 'corporate') return { prefix: 'SEWH', planKey: 'planWh' };
    if (track === 'showroom') return { prefix: 'SE72', planKey: 'plan72' };
    return { prefix: 'SE24', planKey: 'plan24' };
  }
  function ticketBase(track) {
    if (track === 'corporate') return '/check/';
    if (track === 'showroom') return '/deals/showroom-72h/';
    var p = location.pathname || '';
    if (p.indexOf('/builder') === 0) return '/builder/';
    var m = /^\/deals\/(en|ja|zh|es|fr|hi|de|ar|pt|it|th|id|vi|nl)(\/|$)/.exec(p);
    if (m) return '/deals/' + m[1] + '/';
    return '/deals/';
  }
  function makeUrl(track, lang, code) {
    var q = 'ticket=' + encodeURIComponent(code);
    if (track === 'corporate' && lang !== 'ko') q += '&lang=' + lang;
    return BASE + ticketBase(track) + '?' + q;
  }
  function getOwner(track) {
    var all = readJSON(KEY_TICKETS, {});
    var t = all && typeof all === 'object' ? all[track] : null;
    return t && t.owner ? String(t.owner) : '';
  }
  function ensureOwner(track) {
    var o = getOwner(track);
    if (o) return o;
    var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var rnd = '';
    for (var i = 0; i < 3; i++) rnd += abc.charAt(Math.floor(Math.random() * abc.length));
    var ts = Date.now().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, '');
    o = (ts.slice(-3) + rnd).slice(0, 6);
    var all = readJSON(KEY_TICKETS, {});
    if (!all || typeof all !== 'object') all = {};
    all[track] = { owner: o, ts: Date.now() };
    writeJSON(KEY_TICKETS, all);
    return o;
  }
  function ticketList(track, lang) {
    var owner = getOwner(track);
    if (!owner) return [];
    var def = trackDef(track), out = [];
    for (var n = 1; n <= 3; n++) {
      var code = def.prefix + '-' + owner + '-' + n;
      out.push({ n: n, code: code, url: makeUrl(track, lang, code) });
    }
    return out;
  }
  function builtinReviews() {
    try {
      var el = document.getElementById('se-viral-builtin-reviews');
      if (el) { var v = JSON.parse(el.textContent || '[]'); if (Array.isArray(v)) return v; }
    } catch (e) {}
    if (Array.isArray(window.SE_VIRAL_REVIEWS)) return window.SE_VIRAL_REVIEWS;
    return [];
  }
  function normReview(r, builtin) {
    var rating = Number(r && (r.rating != null ? r.rating : r.reviewRating && r.reviewRating.ratingValue)) || 0;
    return {
      text: String((r && (r.text || r.reviewBody)) || '').trim(),
      name: String((r && (r.name || r.author)) || '').trim(),
      rating: rating >= 1 && rating <= 5 ? rating : 0,
      ts: (r && (r.ts || r.date)) || '',
      builtin: !!builtin
    };
  }
  function getReviews(track) {
    var out = [], seen = {};
    var local = readJSON(KEY_REVIEWS, []);
    if (!Array.isArray(local)) local = [];
    local.forEach(function (r) {
      if (!r || !r.text) return;
      if (r.track && r.track !== track) return;
      var n = normReview(r, false);
      var k = 'L|' + n.text + '|' + n.ts;
      if (seen[k]) return; seen[k] = 1; out.push(n);
    });
    if (track !== 'corporate') {
      builtinReviews().forEach(function (r) {
        var n = normReview(r, true);
        if (!n.text) return;
        if (r.track && r.track !== track) return;
        var k = 'L|' + n.text + '|' + n.ts;
        if (seen[k]) return; seen[k] = 1; out.push(n);
      });
    }
    return out.slice(0, 30);
  }
  function shortDate(v) {
    var d = new Date(v);
    if (isNaN(d.getTime())) return String(v || '').slice(0, 10);
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate());
  }
  function injectCss() {
    if (document.getElementById(CSS_ID)) return;
    var s = document.createElement('style');
    s.id = CSS_ID;
    s.textContent = "\n.svl{--svl-bg:var(--paper,#FFFDF7);--svl-ink:var(--ink,#14110A);--svl-ink2:var(--ink2,var(--ink,#2B2417));--svl-muted:var(--muted,#6B6252);--svl-gold:var(--gold2,#B98A2E);--svl-goldsoft:var(--goldsoft,rgba(185,138,46,.12));--svl-line:var(--goldline,rgba(185,138,46,.40));--svl-coral:#C4452C;--svl-paper:var(--paper,#FFFDF7);width:100%;box-sizing:border-box;padding:40px 0 48px;color:var(--svl-ink);font-family:inherit;line-height:1.55;text-align:start}\n.svl *,.svl *::before,.svl *::after{box-sizing:border-box}\n.svl [hidden]{display:none !important}\n.svl-wrap{width:100%;max-width:1120px;margin:0 auto;padding:0 clamp(14px,3vw,28px)}\n.svl-head{margin:0 0 18px;min-width:0}\n.svl-badge{display:inline-flex;align-items:center;min-height:28px;padding:2px 12px;border-radius:999px;background:var(--svl-goldsoft);border:1px solid var(--svl-line);color:var(--svl-gold);font-size:11.5px;font-weight:800;letter-spacing:.04em;max-width:100%;white-space:normal;line-height:1.35;text-align:start}\n.svl-badge.is-corp{background:#FFF1E8;border-color:rgba(196,69,44,.36);color:#A8361F}\n.svl-title{margin:12px 0 0;font-size:clamp(21px,3vw,32px);font-weight:900;letter-spacing:-.03em;line-height:1.3;text-wrap:balance;overflow-wrap:anywhere}\n.svl-lead{margin:10px 0 0;font-size:14.5px;line-height:1.7;color:var(--svl-ink2);overflow-wrap:anywhere}\n.svl-why{margin:8px 0 0;font-size:13.5px;font-weight:800;color:var(--svl-gold);overflow-wrap:anywhere}\n.svl-gifts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0 0;padding:0;list-style:none}\n.svl-gifts li{display:flex;align-items:center;gap:8px;min-width:0;padding:11px 12px;border:1px solid var(--svl-line);border-radius:14px;background:var(--svl-goldsoft);font-size:13px;font-weight:800;line-height:1.4;overflow-wrap:anywhere}\n.svl-gift-n{flex:0 0 auto;display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--svl-coral);color:#fff;font-size:11px;font-weight:900;direction:ltr}\n.svl-verify,.svl-limit,.svl-ask{margin:10px 0 0;padding:10px 12px;border-radius:12px;font-size:12.5px;line-height:1.6;overflow-wrap:anywhere}\n.svl-verify{border:1px dashed var(--svl-line);background:var(--svl-paper);color:var(--svl-ink2);font-weight:600}\n.svl-limit{margin-top:8px;border:1px solid rgba(196,69,44,.35);background:#FFF1E8;color:#A8361F;font-weight:800}\nhtml[data-theme=\"dark\"] .svl-limit,html[data-theme=\"dark\"] .svl-badge.is-corp{background:rgba(196,69,44,.18);color:#FFB8A4}\n.svl-ask{border:1px solid var(--svl-line);background:var(--svl-goldsoft);color:var(--svl-ink);font-weight:800}\n.svl-grid{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,.98fr);gap:14px;align-items:start}\n.svl-card{background:var(--svl-paper);border:1px solid var(--svl-line);border-radius:20px;padding:20px;box-shadow:0 16px 40px -30px rgba(20,17,10,.45);min-width:0}\n.svl-h3{margin:0;font-size:clamp(16px,1.6vw,19px);font-weight:900;letter-spacing:-.02em;line-height:1.4;color:var(--svl-ink);overflow-wrap:anywhere}\n.svl-form{margin:12px 0 0}\n.svl-ta{display:block;width:100%;min-height:92px;padding:11px 12px;border:1px solid var(--svl-line);border-radius:12px;background:var(--svl-bg);color:var(--svl-ink);font:inherit;font-size:16px;line-height:1.55;resize:vertical}\n.svl-ta:focus,.svl-in:focus,.svl-sel:focus{outline:none;border-color:var(--svl-gold);box-shadow:0 0 0 3px rgba(185,138,46,.18)}\n.svl-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.72fr);gap:10px;margin-top:10px}\n.svl-fld{display:flex;flex-direction:column;gap:4px;min-width:0;font-size:11.5px;font-weight:800;color:var(--svl-muted)}\n.svl-in,.svl-sel{display:block;width:100%;min-width:0;min-height:44px;padding:0 10px;border:1px solid var(--svl-line);border-radius:10px;background:var(--svl-bg);color:var(--svl-ink);font:inherit;font-size:14px;font-weight:700}\n.svl-sel{padding-inline-end:26px}\n.svl-check{display:flex;align-items:flex-start;gap:8px;margin:12px 0 0;font-size:12.5px;line-height:1.55;color:var(--svl-ink2);font-weight:600;cursor:pointer;overflow-wrap:anywhere}\n.svl-check input{flex:0 0 auto;width:18px;height:18px;margin:2px 0 0;accent-color:var(--svl-gold)}\n.svl-err{margin:10px 0 0;padding:8px 10px;border-radius:10px;background:#FBEDE7;border:1px solid rgba(196,69,44,.35);color:#A8361F;font-size:12.5px;font-weight:800}\n.svl-done{margin:10px 0 0;padding:8px 10px;border-radius:10px;background:var(--svl-goldsoft);border:1px solid var(--svl-line);color:var(--svl-ink);font-size:12.5px;font-weight:800;overflow-wrap:anywhere}\n.svl-btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:6px 16px;border-radius:12px;border:1px solid transparent;background:#0D3528;color:#F8EEDB;font:inherit;font-size:13.5px;font-weight:800;line-height:1.25;cursor:pointer;text-align:center;text-decoration:none;width:100%;margin:12px 0 0}\nhtml[data-theme=\"dark\"] .svl-btn{background:var(--svl-gold,#B98A2E);color:#14110A}\n.svl-btn:hover{filter:brightness(1.08)}\n.svl-btn:disabled{opacity:.6;cursor:default}\n.svl-btn-ghost{background:transparent;color:var(--svl-ink);border-color:var(--svl-line);width:auto;flex:1 1 0;min-width:0;margin:0}\n.svl-mini{width:auto;min-height:38px;padding:0 12px;margin:0;font-size:12px;flex:0 0 auto}\n.svl-tk-lead{margin:8px 0 0;font-size:13px;line-height:1.65;color:var(--svl-ink2);overflow-wrap:anywhere}\n.svl-lock{margin:12px 0 0;padding:16px 14px;border:1px dashed var(--svl-line);border-radius:14px;background:var(--svl-goldsoft);text-align:center}\n.svl-lock b{display:block;font-size:13.5px;font-weight:900;color:var(--svl-ink)}\n.svl-lock span{display:block;margin-top:4px;font-size:12px;line-height:1.55;color:var(--svl-muted);font-weight:600}\n.svl-tickets{display:grid;gap:10px;margin:12px 0 0;padding:0;list-style:none}\n.svl-ticket{border:1px dashed var(--svl-line);border-radius:14px;padding:12px;background:var(--svl-goldsoft);min-width:0}\n.svl-tk-top{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;min-width:0}\n.svl-tk-n{display:inline-flex;align-items:center;min-height:22px;padding:0 9px;border-radius:999px;background:#0D3528;color:#F8EEDB;font-size:10.5px;font-weight:900;letter-spacing:.03em;white-space:nowrap}\nhtml[data-theme=\"dark\"] .svl-tk-n{background:var(--svl-gold,#B98A2E);color:#14110A}\n.svl-tk-plan{font-size:12px;font-weight:800;color:var(--svl-ink);overflow-wrap:anywhere}\n.svl-tk-code{display:inline-block;margin-top:6px;font-size:11px;font-weight:800;letter-spacing:.04em;color:var(--svl-gold);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}\n.svl-tk-linkrow{display:flex;align-items:stretch;gap:6px;margin-top:8px;min-width:0}\n.svl-tk-url{flex:1 1 auto;min-width:0;display:block;padding:7px 8px;border:1px solid var(--svl-line);border-radius:9px;background:var(--svl-paper);color:var(--svl-muted);font-size:10.5px;line-height:1.4;word-break:break-all;overflow-wrap:anywhere;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;direction:ltr;text-align:left}\n.svl-tk-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0}\n.svl-note{margin:12px 0 0;font-size:12px;line-height:1.6;color:var(--svl-muted);font-weight:600;overflow-wrap:anywhere}\n.svl-orig{margin:12px 0 0;padding:10px 12px;border:1px dashed var(--svl-line);border-radius:12px;background:var(--svl-paper);font-size:11.5px;line-height:1.65;color:var(--svl-ink2);font-weight:600;overflow-wrap:anywhere}\n.svl-revs{margin-top:14px}\n.svl-rev-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 10px}\n.svl-count{font-size:11.5px;font-weight:800;color:var(--svl-gold)}\n.svl-honest{margin:6px 0 0;font-size:11.5px;line-height:1.55;color:var(--svl-muted);font-weight:600;overflow-wrap:anywhere}\n.svl-rev-list{display:grid;gap:8px;margin-top:10px}\n.svl-rev-empty{margin:0;padding:16px 12px;border:1px dashed var(--svl-line);border-radius:14px;background:var(--svl-goldsoft);font-size:12.5px;font-weight:700;color:var(--svl-muted);text-align:center;overflow-wrap:anywhere}\n.svl-rev{padding:11px 12px;border:1px solid var(--svl-line);border-radius:13px;background:var(--svl-bg);min-width:0}\n.svl-rev-meta{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;min-width:0}\n.svl-rev-meta b{font-size:12.5px;font-weight:800;color:var(--svl-ink);overflow-wrap:anywhere}\n.svl-stars{font-size:11px;color:#B98A2E;letter-spacing:1px;direction:ltr}\n.svl-rev-meta time{font-size:10.5px;color:var(--svl-muted);font-weight:600;direction:ltr}\n.svl-rev p{margin:5px 0 0;font-size:13px;line-height:1.6;color:var(--svl-ink2);white-space:pre-wrap;overflow-wrap:anywhere}\n.svl-terms{margin:14px 0 0;font-size:11.5px;line-height:1.65;color:var(--svl-muted);font-weight:600;overflow-wrap:anywhere}\n.svl-claim{display:flex;align-items:center;flex-wrap:wrap;gap:10px 14px;margin:0 0 16px;padding:14px 16px;border-radius:18px;border:1.5px solid var(--svl-gold);background:linear-gradient(180deg,var(--svl-goldsoft),var(--svl-paper));min-width:0}\n.svl-claim.is-corp{border-color:var(--svl-coral);background:linear-gradient(180deg,#FFF1E8,var(--svl-paper))}\n.svl-claim-ic{flex:0 0 auto;display:inline-grid;place-items:center;width:42px;height:42px;border-radius:50%;background:var(--svl-paper);border:1px solid var(--svl-line);font-size:20px}\n.svl-claim-body{flex:1 1 240px;min-width:0}\n.svl-claim-body b{display:block;font-size:15px;font-weight:900;color:var(--svl-ink);overflow-wrap:anywhere}\n.svl-claim-body p{margin:4px 0 0;font-size:12.5px;line-height:1.6;color:var(--svl-ink2);overflow-wrap:anywhere}\n.svl-claim-code{display:inline-block;margin-top:5px;font-size:11px;font-weight:800;letter-spacing:.04em;color:var(--svl-gold);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}\n.svl-claim-cta{flex:0 0 auto;width:auto;margin:0;white-space:normal}\n.svl-aud{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0 0}\n.svl-aud-c{display:flex;flex-direction:column;gap:4px;min-width:0;padding:11px 12px;border:1px solid var(--svl-line);border-radius:14px;background:var(--svl-paper)}\n.svl-aud-c b{font-size:12.5px;font-weight:900;color:var(--svl-ink);overflow-wrap:anywhere}\n.svl-aud-c span{font-size:12px;line-height:1.55;color:var(--svl-ink2);overflow-wrap:anywhere}\n.svl-aud-c a{display:inline-flex;align-items:center;align-self:flex-start;margin-top:3px;font-size:12px;font-weight:900;color:var(--svl-gold);text-decoration:underline;text-underline-offset:2px;overflow-wrap:anywhere}\n@media (max-width:640px){.svl-aud{grid-template-columns:minmax(0,1fr)}}\n.svl-rtl{direction:rtl}\n.svl-rtl .svl-tk-url,.svl-rtl .svl-tk-code,.svl-rtl .svl-stars{direction:ltr}\n@media (max-width:860px){.svl-grid{grid-template-columns:minmax(0,1fr)}.svl-gifts{grid-template-columns:minmax(0,1fr)}}\n@media (max-width:420px){.svl-row{grid-template-columns:minmax(0,1fr)}.svl-card{padding:16px 14px}.svl-tk-linkrow{flex-direction:column}.svl-mini{width:100%}.svl-claim-cta{width:100%}}\n";
    (document.head || document.documentElement).appendChild(s);
  }
  function shell(track, lang) {
    var t = STR[lang] || STR.ko;
    var isCorp = track === 'corporate';
    var fenceCorp = isCorp && FENCE_PATH;
    var title = fenceCorp ? t.title : (isCorp ? t.corpTitle : (track === 'showroom' ? t.titleShowroom : t.title));
    var lead = fenceCorp ? t.qReviewSub : (isCorp ? t.corpLead : t.lead);
    var h = '';
    h += '<div class="svl-wrap">';
    h += '<div class="svl-claim" data-claim hidden></div>';
    h += '<div class="svl-head">';
    h += '<span class="svl-badge' + (isCorp ? ' is-corp' : '') + '">' + esc(isCorp ? t.corpBadge : t.badge) + '</span>';
    h += '<h2 class="svl-title">' + esc(title) + '</h2>';
    h += '<p class="svl-lead">' + esc(lead) + '</p>';
    if (!isCorp) h += '<p class="svl-why">' + esc(t.why3) + '</p>';
    if (isCorp && !fenceCorp) {
      h += '<ul class="svl-gifts">';
      h += '<li><span class="svl-gift-n">1</span><span>' + esc(t.corpG1) + '</span></li>';
      h += '<li><span class="svl-gift-n">2</span><span>' + esc(t.corpG3) + '</span></li>';
      h += '</ul>';
      h += '<p class="svl-verify">' + esc(t.corpVerify) + '</p>';
      h += '<p class="svl-limit">' + esc(t.corpLimit) + '</p>';
      h += '<p class="svl-ask">' + esc(t.corpReviewAsk) + '</p>';
      h += '<div class="svl-aud">';
      h += '<div class="svl-aud-c"><b>' + esc(t.corpAud1T) + '</b><span>' + esc(t.corpAud1D) + '</span><a href="' + esc(BASE + (lang === 'ko' ? '/deals/partner/' : '/deals/partner/?lang=' + lang)) + '">' + esc(t.corpAud1A) + '</a></div>';
      h += '<div class="svl-aud-c"><b>' + esc(t.corpAud2T) + '</b><span>' + esc(t.corpAud2D) + '</span><a href="' + esc(BASE + (lang === 'ko' ? '/deals/showroom-72h/' : '/deals/' + lang + '/')) + '">' + esc(t.corpAud2A) + '</a></div>';
      h += '</div>';
    }
    h += '</div>';

    h += '<div class="svl-grid">';
    h += '<div class="svl-card svl-form-card">';
    h += '<h3 class="svl-h3">' + esc(t.formTitle) + '</h3>';
    h += '<form class="svl-form" novalidate>';
    h += '<textarea class="svl-ta" name="review" rows="3" maxlength="200" placeholder="' + esc(t.ph) + '" aria-label="' + esc(t.formTitle) + '"></textarea>';
    h += '<div class="svl-row">';
    h += '<label class="svl-fld"><span>' + esc(t.nameLb) + '</span><input class="svl-in" name="rname" type="text" maxlength="30" placeholder="' + esc(t.namePh) + '"></label>';
    h += '<label class="svl-fld"><span>' + esc(t.rateLb) + '</span><select class="svl-sel" name="rrate"><option value="0">' + esc(t.rateNone) + '</option>';
    for (var r = 5; r >= 1; r--) h += '<option value="' + r + '">' + r + ' ★</option>';
    h += '</select></label></div>';
    h += '<label class="svl-check"><input type="checkbox" name="agree"><span>' + esc(t.consent) + '</span></label>';
    h += '<p class="svl-err" role="alert" hidden></p>';
    h += '<button type="submit" class="svl-btn">' + esc(t.submit) + '</button>';
    h += '<p class="svl-done" role="status" hidden></p>';
    h += '</form></div>';

    h += '<div class="svl-card svl-tk-card">';
    h += '<h3 class="svl-h3">' + esc(isCorp && !fenceCorp ? t.corpTicketsTitle : t.ticketsTitle) + '</h3>';
    h += '<p class="svl-tk-lead">' + esc(isCorp && !fenceCorp ? t.corpTicketsLead : t.ticketsLead) + '</p>';
    h += '<div class="svl-lock" data-lock><b>🔒 ' + esc(t.lockedTitle) + '</b><span>' + esc(t.lockedDesc) + '</span></div>';
    h += '<ol class="svl-tickets" data-tickets hidden></ol>';
    h += '<div class="svl-tk-actions" data-tk-actions hidden><button type="button" class="svl-btn svl-btn-ghost" data-copy-all>' + esc(t.copyAll) + '</button><button type="button" class="svl-btn svl-btn-ghost" data-share>' + esc(t.share) + '</button></div>';
    h += '<p class="svl-note">' + esc(t.tnote) + '</p>';
    if (!isCorp) h += '<p class="svl-orig">' + esc(t.originalNote) + '</p>';
    h += '</div></div>';

    h += '<div class="svl-card svl-revs"><div class="svl-rev-head"><h3 class="svl-h3">' + esc(t.reviewsTitle) + '</h3><span class="svl-count" data-rev-count></span></div>';
    h += '<p class="svl-honest">' + esc(t.reviewsHonest) + '</p>';
    h += '<div class="svl-rev-list" data-rev-list aria-live="polite"></div></div>';
    h += '<p class="svl-terms">' + esc(t.terms) + '</p>';
    h += '</div>';
    return h;
  }
  function syncJsonLd(track) {
    var list = getReviews(track);
    var el = document.getElementById(LD_ID);
    if (!el) {
      el = document.createElement('script');
      el.type = 'application/ld+json';
      el.id = LD_ID;
      (document.head || document.body).appendChild(el);
    }
    var items = [];
    list.forEach(function (r, i) {
      var rev = { '@type': 'Review', reviewBody: r.text, author: { '@type': 'Person', name: r.name || 'Anonymous' } };
      if (r.ts) { var d = new Date(r.ts); if (!isNaN(d.getTime())) rev.datePublished = d.toISOString().slice(0, 10); }
      if (r.rating) rev.reviewRating = { '@type': 'Rating', ratingValue: String(r.rating), bestRating: '5', worstRating: '1' };
      items.push({ '@type': 'ListItem', position: i + 1, item: rev });
    });
    var graph = [{ '@type': 'ItemList', name: '실제 체험 후기 (actual submitted reviews only)', numberOfItems: items.length, itemListElement: items }];
    var rated = list.filter(function (r) { return r.rating >= 1 && r.rating <= 5; });
    if (rated.length) {
      var sum = 0;
      rated.forEach(function (r) { sum += r.rating; });
      graph.push({
        '@type': 'Product',
        name: PRODUCT[track] || PRODUCT.general,
        aggregateRating: { '@type': 'AggregateRating', ratingValue: (sum / rated.length).toFixed(1), reviewCount: rated.length, bestRating: '5', worstRating: '1' }
      });
    }
    el.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
  }
  function paintTickets(el, track, lang) {
    var t = STR[lang] || STR.ko;
    var def = trackDef(track);
    var lock = el.querySelector('[data-lock]');
    var list = el.querySelector('[data-tickets]');
    var actions = el.querySelector('[data-tk-actions]');
    var arr = ticketList(track, lang);
    if (!arr.length) {
      if (lock) lock.hidden = false;
      if (list) { list.hidden = true; list.innerHTML = ''; }
      if (actions) actions.hidden = true;
      el.removeAttribute('data-unlocked');
      return;
    }
    if (lock) lock.hidden = true;
    if (list) list.hidden = false;
    if (actions) actions.hidden = false;
    var html = '';
    arr.forEach(function (tk) {
      html += '<li class="svl-ticket" data-ticket="' + tk.n + '">';
      html += '<div class="svl-tk-top"><span class="svl-tk-n">' + esc(t.ticketN.replace('{n}', tk.n)) + '</span><span class="svl-tk-plan">' + esc(t[def.planKey]) + '</span></div>';
      html += '<code class="svl-tk-code" dir="ltr">' + esc(tk.code) + '</code>';
      html += '<div class="svl-tk-linkrow"><span class="svl-tk-url" dir="ltr">' + esc(tk.url) + '</span>';
      html += '<button type="button" class="svl-btn svl-mini" data-copy="' + tk.n + '">' + esc(t.copy) + '</button></div>';
      html += '</li>';
    });
    if (list) list.innerHTML = html;
    el.setAttribute('data-unlocked', '1');
  }
  function paintReviews(el, track, lang) {
    var t = STR[lang] || STR.ko;
    var list = getReviews(track);
    var cnt = el.querySelector('[data-rev-count]');
    var host = el.querySelector('[data-rev-list]');
    if (cnt) cnt.textContent = t.reviewsCount.replace('{n}', list.length);
    if (!host) return;
    if (!list.length) { host.innerHTML = '<p class="svl-rev-empty">' + esc(t.reviewsEmpty) + '</p>'; return; }
    var html = '';
    list.forEach(function (r) {
      var stars = r.rating ? '<span class="svl-stars" aria-hidden="true">' + new Array(r.rating + 1).join('★') + '</span>' : '';
      var nm = r.name ? esc(r.name) : esc(t.anon);
      var when = r.ts ? '<time datetime="' + esc(String(r.ts)) + '">' + esc(shortDate(r.ts)) + '</time>' : '';
      html += '<article class="svl-rev"><div class="svl-rev-meta"><b>' + nm + '</b>' + stars + when + '</div><p>' + esc(r.text) + '</p></article>';
    });
    host.innerHTML = html;
  }
  function claimHref(track, isWh, is72) {
    if (isWh || track === 'corporate') return '#leadForm';
    if (is72 || track === 'showroom') return '#apply';
    if ((location.pathname || '').indexOf('/builder') === 0) return '#builder';
    return '#apply';
  }
  function paintClaim(el, track, lang) {
    var t = STR[lang] || STR.ko;
    var box = el.querySelector('[data-claim]');
    if (!box) return;
    var code = urlTicket().toUpperCase();
    if (!/^SE(24|72|WH)-[A-Z0-9]{4,}-[1-3]$/.test(code)) { box.hidden = true; box.innerHTML = ''; return; }
    var isWh = code.indexOf('SEWH-') === 0;
    var is72 = code.indexOf('SE72-') === 0;
    box.className = 'svl-claim' + (isWh ? ' is-corp' : is72 ? ' is-72' : '');
    box.innerHTML = '<span class="svl-claim-ic" aria-hidden="true">🎟</span><div class="svl-claim-body"><b>' + esc(isWh ? t.claimCorp : t.claimTitle) + '</b><p>' + esc(t.claimDesc) + '</p><span class="svl-claim-code" dir="ltr">' + esc(t.claimCode) + ': ' + esc(code) + '</span></div><a class="svl-btn svl-claim-cta" href="' + claimHref(track, isWh, is72) + '">' + esc(t.claimCta) + '</a>';
    box.hidden = false;
  }
  function copyText(txt, cb) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt; ta.setAttribute('readonly', 'readonly');
        ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        return ok;
      } catch (e) { return false; }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { cb(true); }, function () { cb(fallback()); });
        return;
      }
    } catch (e) {}
    cb(fallback());
  }
  function flashBtn(b, txt) {
    if (!b) return;
    if (!b.getAttribute('data-orig')) b.setAttribute('data-orig', b.textContent);
    b.textContent = txt;
    b.setAttribute('data-flash', '1');
    clearTimeout(b.__svlT);
    b.__svlT = setTimeout(function () { b.textContent = b.getAttribute('data-orig'); b.removeAttribute('data-flash'); }, 1800);
  }
  function mirrorReview(review) {
    try {
      var host = document.getElementById('tdReviewItems');
      if (!host) return;
      var empty = document.getElementById('tdReviewEmpty');
      if (empty) empty.hidden = true;
      var card = document.createElement('article');
      card.className = 'td-review-card';
      card.setAttribute('data-se-viral-review', '1');
      var star = review.rating ? ' · ' + new Array(review.rating + 1).join('★') : '';
      card.innerHTML = '<div class="td-review-meta"><span class="td-review-type">체험 후기</span><b>' + esc(review.name || '익명') + '</b><span class="td-review-date">' + esc(shortDate(review.ts)) + star + '</span></div><p class="td-review-text">' + esc(review.text) + '</p>';
      host.insertBefore(card, host.firstChild);
      var cnt = document.getElementById('tdReviewCount');
      if (cnt) cnt.textContent = String(cnt.textContent || '').replace(/\d+/, String(host.querySelectorAll('.td-review-card').length));
    } catch (e) {}
  }
  function handleSubmit(el, track, lang) {
    var t = STR[lang] || STR.ko;
    var form = el.querySelector('.svl-form');
    var ta = form.querySelector('.svl-ta');
    var nm = form.querySelector('[name="rname"]');
    var rt = form.querySelector('[name="rrate"]');
    var ag = form.querySelector('[name="agree"]');
    var errEl = el.querySelector('.svl-err');
    var doneEl = el.querySelector('.svl-done');
    var btn = form.querySelector('button[type="submit"]');
    var text = String(ta.value || '').trim();
    if (text.length < 2) { errEl.textContent = t.errEmpty; errEl.hidden = false; try { ta.focus(); } catch (e) {} return; }
    if (!ag.checked) { errEl.textContent = t.errConsent; errEl.hidden = false; try { ag.focus(); } catch (e) {} return; }
    errEl.hidden = true;
    var rating = Number(rt.value || 0) || 0;
    var review = { id: 'rv' + Date.now().toString(36) + Math.floor(Math.random() * 1000), track: track, text: text.slice(0, 200), name: String(nm.value || '').trim().slice(0, 30), rating: rating, ts: new Date().toISOString() };
    var arr = readJSON(KEY_REVIEWS, []);
    if (!Array.isArray(arr)) arr = [];
    arr.unshift(review);
    if (arr.length > 60) arr = arr.slice(0, 60);
    writeJSON(KEY_REVIEWS, arr);
    ensureOwner(track);
    ta.value = ''; ag.checked = false;
    if (btn) { btn.disabled = false; btn.textContent = t.submit; }
    doneEl.textContent = t.done; doneEl.hidden = false;
    paintTickets(el, track, lang);
    paintReviews(el, track, lang);
    syncJsonLd(track);
    mirrorReview(review);
    try { window.dispatchEvent(new CustomEvent('se:viral-review', { detail: review })); } catch (e) {}
    var payload = { _subject: '[체험 후기] ' + (PRODUCT[track] || PRODUCT.general), _gotcha: '', '구분': '무한순환 · 체험 후기 제출', '트랙': track, '닉네임': review.name || '익명', '별점': rating ? (rating + ' / 5') : '없음', '후기 내용': review.text, '언어': lang, '페이지': location.pathname, '3장 티켓': '발급' };
    try {
      fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (res) { return res.text(); })
        .then(function () {})
        .catch(function () {});
    } catch (e) {}
    if (typeof window.gtag === 'function') { try { gtag('event', 'viral_review_submitted', { track: track }); } catch (e) {} }
  }
  function bind(el, track, lang) {
    var form = el.querySelector('.svl-form');
    if (form) form.addEventListener('submit', function (ev) { ev.preventDefault(); handleSubmit(el, track, lang); });
    el.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!b || !el.contains(b)) return;
      var t = STR[lang] || STR.ko;
      var arr = ticketList(track, lang);
      if (b.hasAttribute('data-copy')) {
        var n = Number(b.getAttribute('data-copy'));
        var tk = arr[n - 1];
        if (tk) copyText(tk.url, function (ok) { flashBtn(b, ok ? t.copied : t.copy); });
        return;
      }
      if (b.hasAttribute('data-copy-all')) {
        if (!arr.length) return;
        copyText(arr.map(function (x) { return x.url; }).join('\n'), function (ok) { flashBtn(b, ok ? t.copied : t.copyAll); });
        return;
      }
      if (b.hasAttribute('data-share')) {
        if (!arr.length) return;
        var txt = (track === 'corporate' ? t.corpTicketsLead : t.ticketsLead) + '\n' + arr.map(function (x) { return x.url; }).join('\n');
        if (navigator.share) {
          navigator.share({ title: document.title, text: txt }).catch(function () {});
        } else {
          copyText(txt, function (ok) { flashBtn(b, ok ? t.copied : t.share); });
        }
      }
    });
  }

  /* ────────── 빠른 동선 위젯 (data-se-viral-quick) ──────────
     결과·완료 화면 첫 화면에서 ① 결과 공유 ② 무료 명함 ③ 한 줄 후기 → 3장 티켓.
     마크업: <div data-se-viral-quick data-track="corporate" data-share-kind="check|geo|card"></div>
       · data-no-card    무료 명함 버튼 숨김 (/free/ 명함 탭)
       · data-card-href  무료 명함 버튼 링크 지정 (같은 페이지 탭 전환 '#card')
       · data-co / data-score  페이지가 결과를 그릴 때 채워 주면 공유 문구에 반영
  */
  var qmounts = [];
  function quickCardUrl(lang) {
    return BASE + '/free/?tab=card' + (lang === 'ko' ? '' : '&lang=' + lang);
  }
  function quickShareUrl(kind, lang) {
    var tail = lang === 'ko' ? '' : (kind === 'check' ? '?lang=' + lang : '&lang=' + lang);
    if (kind === 'check') return BASE + '/check/' + tail;
    if (kind === 'geo') return BASE + '/free/?tab=geo' + tail;
    return BASE + '/free/?tab=card' + tail;
  }
  function quickShareInfo(el, lang) {
    var t = STR[lang] || STR.ko;
    var kind = String(el.getAttribute('data-share-kind') || '');
    var score = String(el.getAttribute('data-score') || '');
    var co = String(el.getAttribute('data-co') || '');
    var text;
    if (kind === 'check') text = String(t.shareCheck || '').replace('{co}', co).replace('{score}', score);
    else if (kind === 'geo') text = String(t.shareGeo || '').replace('{score}', score);
    else text = String(t.shareCard || '');
    return { title: document.title, text: text, url: quickShareUrl(kind || 'card', lang) };
  }
  function injectQuickCss() {
    if (document.getElementById('se-viral-quick-css')) return;
    var s = document.createElement('style');
    s.id = 'se-viral-quick-css';
    s.textContent = "\n.svq-host{width:100%;min-width:0;display:block}\n.svq{--svl-ink:var(--ink,#14110A);--svl-ink2:var(--ink2,var(--ink,#2B2417));--svl-muted:var(--muted,#6B6252);--svl-gold:var(--gold2,#B98A2E);--svl-goldsoft:var(--goldsoft,rgba(185,138,46,.12));--svl-line:var(--goldline,rgba(185,138,46,.40));--svl-paper:var(--paper,#FFFDF7);width:100%;box-sizing:border-box;padding:13px 13px 14px;border:1.5px solid var(--svl-line);border-radius:16px;background:linear-gradient(180deg,var(--svl-goldsoft),var(--svl-paper));color:var(--svl-ink);font-family:inherit;line-height:1.5;text-align:start}\n.svq *,.svq *::before,.svq *::after{box-sizing:border-box}\n.svq [hidden]{display:none !important}\n.svq-top{display:block;min-width:0}\n.svq-title{display:block;font-size:15px;font-weight:900;letter-spacing:-.02em;line-height:1.38;overflow-wrap:anywhere}\n.svq-sub{display:block;margin-top:3px;font-size:11.5px;font-weight:600;line-height:1.5;color:var(--svl-muted);overflow-wrap:anywhere}\n.svq-acts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:10px}\n.svq-acts.is-one{grid-template-columns:minmax(0,1fr)}\n.svq-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:6px 10px;border-radius:11px;border:1px solid var(--svl-line);background:var(--svl-paper);color:var(--svl-ink);font:inherit;font-size:12.5px;font-weight:800;line-height:1.3;text-align:center;text-decoration:none;cursor:pointer;overflow-wrap:anywhere}\n.svq-btn:hover{filter:brightness(1.03)}\n.svq-card{background:#0D3528;border-color:transparent;color:#F8EEDB}\n.svq-form{margin:10px 0 0}\n.svq-ta{display:block;width:100%;min-height:52px;padding:9px 11px;border:1px solid var(--svl-line);border-radius:11px;background:var(--svl-paper);color:var(--svl-ink);font:inherit;font-size:16px;line-height:1.45;resize:vertical}\n.svq-ta:focus{outline:none;border-color:var(--svl-gold);box-shadow:0 0 0 3px rgba(185,138,46,.18)}\n.svq-check{display:flex;align-items:flex-start;gap:7px;margin:8px 0 0;font-size:11.5px;line-height:1.5;color:var(--svl-ink2);font-weight:600;cursor:pointer;overflow-wrap:anywhere}\n.svq-check input{flex:0 0 auto;width:17px;height:17px;margin:1px 0 0;accent-color:var(--svl-gold)}\n.svq-err{margin:7px 0 0;padding:7px 9px;border-radius:9px;background:#FBEDE7;border:1px solid rgba(196,69,44,.35);color:#A8361F;font-size:12px;font-weight:800;overflow-wrap:anywhere}\n.svq-submit{display:flex;align-items:center;justify-content:center;width:100%;min-height:46px;margin:9px 0 0;padding:6px 12px;border:0;border-radius:12px;background:#0D3528;color:#F8EEDB;font:inherit;font-size:13.5px;font-weight:800;line-height:1.25;cursor:pointer;text-align:center;overflow-wrap:anywhere}\n.svq-submit:hover{filter:brightness(1.08)}\n.svq-done{margin:0 0 8px;font-size:12.5px;font-weight:800;color:var(--svl-ink);line-height:1.5;overflow-wrap:anywhere}\n.svq-tk{margin:10px 0 0}\n.svq-tk-title{display:block;font-size:13.5px;font-weight:900;line-height:1.4;overflow-wrap:anywhere}\n.svq-tk-lead{margin:4px 0 0;font-size:11.5px;line-height:1.55;color:var(--svl-muted);font-weight:600;overflow-wrap:anywhere}\n.svq-list{display:grid;gap:7px;margin:9px 0 0;padding:0;list-style:none}\n.svq-ticket{padding:9px 10px;border:1px dashed var(--svl-line);border-radius:12px;background:var(--svl-paper);min-width:0}\n.svq-tk-top{display:flex;align-items:center;flex-wrap:wrap;gap:3px 7px;min-width:0}\n.svq-n{display:inline-flex;align-items:center;min-height:20px;padding:0 8px;border-radius:999px;background:#0D3528;color:#F8EEDB;font-size:10px;font-weight:900;white-space:nowrap}\n.svq-plan{font-size:11.5px;font-weight:800;color:var(--svl-ink);overflow-wrap:anywhere}\n.svq-linkrow{display:flex;align-items:stretch;gap:6px;margin-top:6px;min-width:0}\n.svq-url{flex:1 1 auto;min-width:0;display:block;padding:6px 7px;border:1px solid var(--svl-line);border-radius:8px;background:var(--svl-paper);color:var(--svl-muted);font-size:10px;line-height:1.35;word-break:break-all;overflow-wrap:anywhere;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;direction:ltr;text-align:left}\n.svq-mini{flex:0 0 auto;min-height:36px;padding:0 11px;border:0;border-radius:9px;background:#0D3528;color:#F8EEDB;font:inherit;font-size:11.5px;font-weight:800;cursor:pointer}\n.svq-tk-actions{display:flex;flex-wrap:wrap;gap:7px;margin:9px 0 0}\n.svq-ghost{flex:1 1 0;background:transparent;color:var(--svl-ink)}\n.svq-rtl .svq-url{direction:ltr}\nhtml[data-theme=\"dark\"] .svq-card,html[data-theme=\"dark\"] .svq-submit,html[data-theme=\"dark\"] .svq-mini,html[data-theme=\"dark\"] .svq-n{background:var(--svl-gold,#B98A2E);color:#14110A}\nhtml[data-theme=\"dark\"] .svq-err{background:rgba(196,69,44,.18);color:#FFB8A4}\n@media (max-width:359px){.svq-acts{grid-template-columns:minmax(0,1fr)}.svq-linkrow{flex-direction:column}.svq-mini{width:100%}}\n";
    (document.head || document.documentElement).appendChild(s);
  }
  function quickShell(track, lang, el) {
    var t = STR[lang] || STR.ko;
    var noCard = el.hasAttribute('data-no-card');
    var cardHref = el.getAttribute('data-card-href') || quickCardUrl(lang);
    var h = '<div class="svq">';
    h += '<div class="svq-top"><b class="svq-title">✍️ ' + esc(t.qReviewTitle) + '</b><span class="svq-sub">' + esc(t.qReviewSub) + '</span></div>';
    h += '<div class="svq-acts' + (noCard ? ' is-one' : '') + '">';
    h += '<button type="button" class="svq-btn svq-share" data-quick-share>📤 ' + esc(t.qShare) + '</button>';
    if (!noCard) h += '<a class="svq-btn svq-card" href="' + esc(cardHref) + '" data-quick-card>💳 ' + esc(t.qCard) + '</a>';
    h += '</div>';
    h += '<form class="svq-form" novalidate>';
    h += '<textarea class="svq-ta" name="qreview" rows="1" maxlength="200" placeholder="' + esc(t.qReviewPh) + '" aria-label="' + esc(t.formTitle) + '"></textarea>';
    h += '<label class="svq-check"><input type="checkbox" name="qagree"><span>' + esc(t.consent) + '</span></label>';
    h += '<p class="svq-err" role="alert" hidden></p>';
    h += '<button type="submit" class="svq-submit">' + esc(t.submit) + '</button>';
    h += '</form>';
    h += '<div class="svq-tk" data-quick-tk hidden>';
    h += '<p class="svq-done" data-quick-done hidden></p>';
    h += '<b class="svq-tk-title">🎟 ' + esc(t.ticketsTitle) + '</b>';
    h += '<p class="svq-tk-lead">' + esc(t.ticketsLead) + '</p>';
    h += '<ol class="svq-list" data-quick-list></ol>';
    h += '<div class="svq-tk-actions"><button type="button" class="svq-btn svq-ghost" data-quick-copy-all>' + esc(t.copyAll) + '</button><button type="button" class="svq-btn svq-ghost" data-quick-share-all>' + esc(t.share) + '</button></div>';
    h += '</div>';
    h += '</div>';
    return h;
  }
  function paintQuick(el, track, lang, justDone) {
    var t = STR[lang] || STR.ko;
    var def = trackDef(track);
    var tkBox = el.querySelector('[data-quick-tk]');
    var list = el.querySelector('[data-quick-list]');
    var form = el.querySelector('.svq-form');
    var done = el.querySelector('[data-quick-done]');
    var arr = ticketList(track, lang);
    if (!arr.length) {
      if (tkBox) tkBox.hidden = true;
      return;
    }
    if (form) form.hidden = true;
    if (tkBox) tkBox.hidden = false;
    if (done) {
      if (justDone) { done.textContent = t.done; done.hidden = false; }
      else { done.hidden = true; done.textContent = ''; }
    }
    if (!list) return;
    var html = '';
    arr.forEach(function (tk) {
      html += '<li class="svq-ticket" data-ticket="' + tk.n + '">';
      html += '<div class="svq-tk-top"><span class="svq-n">' + esc(t.ticketN.replace('{n}', tk.n)) + '</span><span class="svq-plan">' + esc(t[def.planKey]) + '</span></div>';
      html += '<div class="svq-linkrow"><span class="svq-url" dir="ltr">' + esc(tk.url) + '</span><button type="button" class="svq-mini" data-quick-copy="' + tk.n + '">' + esc(t.copy) + '</button></div>';
      html += '</li>';
    });
    list.innerHTML = html;
  }
  function quickShare(el, track, lang, btn) {
    var t = STR[lang] || STR.ko;
    var info = quickShareInfo(el, lang);
    var full = (info.text ? info.text + ' ' : '') + info.url;
    if (typeof window.gtag === 'function') { try { gtag('event', 'viral_share', { kind: el.getAttribute('data-share-kind') || '' }); } catch (e) {} }
    try {
      if (navigator.share) {
        navigator.share({ title: info.title || document.title, text: info.text || '', url: info.url }).catch(function () {});
        return;
      }
    } catch (e) {}
    copyText(full, function (ok) { flashBtn(btn, ok ? t.copied : t.qShare); });
  }
  function quickSubmit(el, track, lang) {
    var t = STR[lang] || STR.ko;
    var form = el.querySelector('.svq-form');
    var ta = form.querySelector('.svq-ta');
    var ag = form.querySelector('[name=\"qagree\"]');
    var errEl = el.querySelector('.svq-err');
    var text = String(ta.value || '').trim();
    if (text.length < 2) { errEl.textContent = t.errEmpty; errEl.hidden = false; try { ta.focus(); } catch (e) {} return; }
    if (!ag.checked) { errEl.textContent = t.errConsent; errEl.hidden = false; try { ag.focus(); } catch (e) {} return; }
    errEl.hidden = true;
    var review = { id: 'rv' + Date.now().toString(36) + Math.floor(Math.random() * 1000), track: track, text: text.slice(0, 200), name: '', rating: 0, ts: new Date().toISOString() };
    var arr = readJSON(KEY_REVIEWS, []);
    if (!Array.isArray(arr)) arr = [];
    arr.unshift(review);
    if (arr.length > 60) arr = arr.slice(0, 60);
    writeJSON(KEY_REVIEWS, arr);
    ensureOwner(track);
    paintQuick(el, track, lang, true);
    mounts.forEach(function (m) { render(m, true); });
    try { window.dispatchEvent(new CustomEvent('se:viral-review', { detail: review })); } catch (e) {}
    var payload = { _subject: '[체험 후기] ' + (PRODUCT[track] || PRODUCT.general), _gotcha: '', '구분': '무한순환 · 체험 후기 제출', '트랙': track, '닉네임': '익명', '별점': '없음', '후기 내용': review.text, '언어': lang, '페이지': location.pathname, '3장 티켓': '발급' };
    try {
      fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (res) { return res.text(); })
        .then(function () {})
        .catch(function () {});
    } catch (e) {}
    if (typeof window.gtag === 'function') { try { gtag('event', 'viral_review_submitted', { track: track, where: 'quick' }); } catch (e) {} }
  }
  function bindQuick(el, track, lang) {
    var form = el.querySelector('.svq-form');
    if (form) form.addEventListener('submit', function (ev) { ev.preventDefault(); quickSubmit(el, track, lang); });
    el.addEventListener('click', function (ev) {
      var cardA = ev.target && ev.target.closest ? ev.target.closest('a[data-quick-card]') : null;
      if (cardA && el.contains(cardA) && !el.hasAttribute('data-card-href')) {
        // /check/ 결과 → 무료 명함으로 이어받기 (회사명·점수 프리필 파라미터)
        var u = quickCardUrl(lang);
        if ((el.getAttribute('data-share-kind') || '') === 'check') {
          u += '&from=check';
          var pco = el.getAttribute('data-co'), pceo = el.getAttribute('data-ceo'), psc = el.getAttribute('data-score'), pg = el.getAttribute('data-g');
          if (pco) u += '&co=' + encodeURIComponent(pco);
          if (pceo) u += '&ceo=' + encodeURIComponent(pceo);
          if (psc) u += '&score=' + encodeURIComponent(psc);
          if (pg) u += '&g=' + encodeURIComponent(pg);
        }
        cardA.setAttribute('href', u);
        if (typeof window.gtag === 'function') { try { gtag('event', 'viral_card_click', { kind: el.getAttribute('data-share-kind') || '' }); } catch (e) {} }
        return;
      }
      var b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!b || !el.contains(b)) return;
      var t = STR[lang] || STR.ko;
      var arr = ticketList(track, lang);
      if (b.hasAttribute('data-quick-share')) { quickShare(el, track, lang, b); return; }
      if (b.hasAttribute('data-quick-copy')) {
        var n = Number(b.getAttribute('data-quick-copy'));
        var tk = arr[n - 1];
        if (tk) copyText(tk.url, function (ok) { flashBtn(b, ok ? t.copied : t.copy); });
        return;
      }
      if (b.hasAttribute('data-quick-copy-all')) {
        if (!arr.length) return;
        copyText(arr.map(function (x) { return x.url; }).join('\n'), function (ok) { flashBtn(b, ok ? t.copied : t.copyAll); });
        return;
      }
      if (b.hasAttribute('data-quick-share-all')) {
        if (!arr.length) return;
        var txt = t.ticketsLead + '\n' + arr.map(function (x) { return x.url; }).join('\n');
        if (navigator.share) { navigator.share({ title: document.title, text: txt }).catch(function () {}); }
        else { copyText(txt, function (ok) { flashBtn(b, ok ? t.copied : t.share); }); }
      }
    });
  }
  function renderQuick(el, force) {
    var track = normTrack(el.getAttribute('data-track'));
    var lang = detectLang(el);
    if (!force && el.getAttribute('data-qrendered') === track + '|' + lang) return;
    injectQuickCss();
    el.className = 'svq-host svq-host-' + track + (lang === 'ar' ? ' svq-rtl' : '');
    el.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    el.setAttribute('data-lang-cur', lang);
    el.setAttribute('data-qrendered', track + '|' + lang);
    el.innerHTML = quickShell(track, lang, el);
    bindQuick(el, track, lang);
    paintQuick(el, track, lang, false);
  }

  function render(el, force) {
    var track = normTrack(el.getAttribute('data-track'));
    var lang = detectLang(el);
    if (!force && el.getAttribute('data-rendered') === track + '|' + lang) return;
    injectCss();
    el.className = 'svl svl-' + track + (lang === 'ar' ? ' svl-rtl' : '');
    el.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    el.setAttribute('data-lang-cur', lang);
    el.setAttribute('data-rendered', track + '|' + lang);
    el.innerHTML = shell(track, lang);
    bind(el, track, lang);
    paintTickets(el, track, lang);
    paintReviews(el, track, lang);
    paintClaim(el, track, lang);
    syncJsonLd(track);
    if (typeof window.gtag === 'function' && urlTicket()) { try { gtag('event', 'viral_ticket_arrived', { track: track }); } catch (e) {} }
  }
  function init() {
    var nodes = document.querySelectorAll('[data-se-viral-loop]');
    var qnodes = document.querySelectorAll('[data-se-viral-quick]');
    if (!nodes.length && !qnodes.length) return;
    mounts = Array.prototype.slice.call(nodes);
    qmounts = Array.prototype.slice.call(qnodes);
    mounts.forEach(function (el) { render(el, true); });
    qmounts.forEach(function (el) { renderQuick(el, true); });
    try {
      var htmlEl = document.documentElement;
      if (window.MutationObserver && !htmlEl.__svlObs) {
        var mo = new MutationObserver(function () {
          mounts.forEach(function (el) {
            var key = normTrack(el.getAttribute('data-track')) + '|' + detectLang(el);
            if (el.getAttribute('data-rendered') !== key) render(el, true);
          });
          qmounts.forEach(function (el) {
            var key = normTrack(el.getAttribute('data-track')) + '|' + detectLang(el);
            if (el.getAttribute('data-qrendered') !== key) renderQuick(el, true);
          });
        });
        mo.observe(htmlEl, { attributes: true, attributeFilter: ['lang'] });
        htmlEl.__svlObs = mo;
      }
    } catch (e) {}
  }
  window.SEViralLoop = {
    ready: true,
    version: '1.1.0',
    refresh: function () { mounts.forEach(function (el) { render(el, true); }); qmounts.forEach(function (el) { renderQuick(el, true); }); },
    quickRefresh: function () { qmounts.forEach(function (el) { renderQuick(el, true); }); },
    ticketList: ticketList,
    getReviews: getReviews,
    detectLang: detectLang
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
