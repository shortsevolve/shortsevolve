/* ============================================================================
   Shorts Evolve — payment configuration
   ----------------------------------------------------------------------------
   One file, a few lines to fill in. Every order form on the site reads this
   file: /global/ (packages) and /global/showroom/ (product checkout).

   Fill in the fields below and the site switches from "request an invoice"
   to a live payment button, and the business block on the showroom page and
   in the footer fills itself in. Leave a field empty and that rail stays off —
   a buyer is never shown a payment screen that cannot take money.

   1. BUSINESS  — legal name, registration number, address: printed on invoices
                  and shown in the showroom trust block and footer.
   2. ESCROW    — the escrow / safe-trade provider and the page a buyer opens.
   3. CARD      — a Stripe Payment Link, PayPal checkout link or PayPal.me.
   4. ACCOUNT   — the receiving account, shown on the invoice and at the payment
                  step. Kept out of the public footer on purpose.

   Nothing here is a secret: payment links are public pages. Do not put API
   secret keys in this file; the browser would serve them to anyone.
   ========================================================================== */

window.SE_PAYMENT = {

  business: {
    legalName: 'SHORTS EVOLVE (쇼츠 에볼브)',
    registrationNumber: '601-03-37655',
    representative: '장시헌 (Siheon Jang)',
    address: 'Seoul, Republic of Korea',
    supportEmail: 'shortsevolve.ai@gmail.com',
    country: 'KR'
  },

  escrow: {
    // 'Escrow.com', a bank escrow account, or any safe-trade provider you use.
    provider: 'Naver SmartStore / PayPal Business',
    orderUrl: ''                   // populated per active product when launched
  },

  card: {
    provider: 'paypal',            // 'stripe' | 'paypal' — used for wording only
    // PayPal USD direct checkout for the $19 Digital Card + 5-Link Hub Self Kit
    // (/builder/ kit, 20,000원). Scope is marked so package orders on /global/
    // (US$580+) never reuse this $19 link. Builder order totals build their own
    // PayPal URL dynamically (US$19 / $110 / $359 / ₩1,350 = $1).
    paymentLink: 'https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=shortsevolve.ai%40gmail.com&item_name=Shorts%20Evolve%20%C2%B7%2015-Language%20Digital%20Card%20%2B%205-Link%20Hub%201%2B1%20%28Self%20Kit%29&amount=19.00&currency_code=USD&no_shipping=1&charset=UTF-8&return=https%3A%2F%2Fshortsevolve.com%2Fbuilder%2F&cancel_return=https%3A%2F%2Fshortsevolve.com%2Fbuilder%2F',
    paymentLinkScope: 'kit19',
    packageLinks: {}               // per-package PayPal links for /global/ when issued
  },

  // PayPal Business receiving account (live-verified · Shorts Evolve)
  paypalBusinessEmail: 'shortsevolve.ai@gmail.com',
  paypalMerchantId: 'MLJK829RNQY8N',
  paypalMe: '',

  // Receiving account — removed from every public page (2026-12-29).
  // Domestic bank transfer is guided 1:1 by email / Evolve Talk only.
  account: {
    holder: '',
    bankName: '',
    accountNumber: ''
  },
  bankGuide: {
    label: '국내 계좌이체 1:1 안내',
    email: 'shortsevolve.ai@gmail.com',
    talk: '에볼브 톡',
    note: '이메일 또는 에볼브 톡 1:1 문의로 계좌번호를 안내해 드립니다. 입금 확인 후 진행합니다.'
  },

  // Share of the total taken before production starts, released to us only
  // after the buyer approves delivery. 50 = half at start, half on approval.
  depositPercent: 50,

  // Return window printed on the listing and used by the return policy data.
  returnDays: 14

};
