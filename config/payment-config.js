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
    legalName: '',                 // e.g. 'Shorts Evolve' or the registered company name
    registrationNumber: '',        // 사업자등록번호, e.g. '123-45-6789'
    representative: '',            // 대표자
    address: 'Seoul, Republic of Korea',
    supportEmail: 'shortsevolve.ai@gmail.com',
    country: 'KR'
  },

  escrow: {
    // 'Escrow.com', a bank escrow account, or any safe-trade provider you use.
    provider: '',
    orderUrl: ''                   // the page a buyer opens to fund the escrow
  },

  card: {
    provider: '',                  // 'stripe' | 'paypal' — used for wording only
    paymentLink: ''                // Stripe Payment Link / PayPal checkout URL
  },

  // Optional: a PayPal.me handle instead of a full checkout link.
  paypalMe: '',

  // Receiving account, printed on the invoice and shown at the payment step.
  account: {
    holder: '',
    bankName: '',
    accountNumber: ''
  },

  // Share of the total taken before production starts, released to us only
  // after the buyer approves delivery. 50 = half at start, half on approval.
  depositPercent: 50,

  // Return window printed on the listing and used by the return policy data.
  returnDays: 14

};
