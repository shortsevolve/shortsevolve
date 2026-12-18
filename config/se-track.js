(function () {
  if (window.__SE_TRACK_INIT__) return;
  window.__SE_TRACK_INIT__ = true;

  var GA_ID = 'G-SFYTT2GVT5';
  var ATTR_KEY = 'se_attribution_v1';

  function ensureGtag() {
    if (typeof window.gtag === 'function') return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
      document.head.appendChild(s);
      window.gtag('js', new Date());
      window.gtag('config', GA_ID);
    }
  }

  function nowKst() {
    var d = new Date(Date.now() + 9 * 60 * 60 * 1000);
    function p(n) { return ('0' + n).slice(-2); }
    return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate()) +
      ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ' KST';
  }

  function labelSource(src, ref) {
    var s = (src || '').toLowerCase();
    var r = (ref || '').toLowerCase();
    var combined = s + ' ' + r;
    if (combined.indexOf('youtube') !== -1 || combined.indexOf('youtu.be') !== -1) return '유튜브 (YouTube)';
    if (combined.indexOf('instagram') !== -1 || combined.indexOf('l.instagram') !== -1) return '인스타그램 (Instagram)';
    if (combined.indexOf('tiktok') !== -1) return '틱톡 (TikTok)';
    if (combined.indexOf('facebook') !== -1 || combined.indexOf('fb.com') !== -1) return '페이스북 (Facebook)';
    if (combined.indexOf('naver') !== -1) return '네이버 (Naver)';
    if (combined.indexOf('google') !== -1) return '구글 검색/쇼핑 (Google)';
    if (combined.indexOf('kmong') !== -1) return '크몽 (Kmong)';
    if (combined.indexOf('i-boss') !== -1) return '아이보스 (i-boss)';
    if (combined.indexOf('chatgpt') !== -1 || combined.indexOf('openai') !== -1 || combined.indexOf('perplexity') !== -1 || combined.indexOf('claude') !== -1 || combined.indexOf('gemini') !== -1) {
      return 'AI 추천 (GEO)';
    }
    if (s) return s;
    if (r) {
      try { return new URL(ref).hostname; } catch (e) { return ref; }
    }
    return '직접 유입';
  }

  function readSaved() {
    try {
      var raw = localStorage.getItem(ATTR_KEY) || sessionStorage.getItem(ATTR_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function saveAttr(obj) {
    var json = JSON.stringify(obj);
    try { localStorage.setItem(ATTR_KEY, json); } catch (e) {}
    try { sessionStorage.setItem(ATTR_KEY, json); } catch (e) {}
  }

  function captureAttribution() {
    var params = new URLSearchParams(window.location.search || '');
    var utmSource = params.get('utm_source') || params.get('from') || '';
    var utmMedium = params.get('utm_medium') || '';
    var utmCampaign = params.get('utm_campaign') || '';
    var utmContent = params.get('utm_content') || '';
    var ref = document.referrer || '';
    var refHost = '';
    try { if (ref) refHost = new URL(ref).hostname; } catch (e) {}
    var isInternalRef = refHost && (refHost === window.location.hostname || refHost.indexOf('shortsevolve.com') !== -1);

    var saved = readSaved();
    if (!saved || utmSource) {
      var effectiveRef = isInternalRef ? (saved && saved.referrer ? saved.referrer : '') : ref;
      var attr = {
        source: utmSource || (saved && saved.source) || '',
        medium: utmMedium || (saved && saved.medium) || '',
        campaign: utmCampaign || (saved && saved.campaign) || '',
        content: utmContent || (saved && saved.content) || '',
        referrer: effectiveRef,
        channel_label: labelSource(utmSource || (saved && saved.source) || '', effectiveRef),
        first_landing: (saved && saved.first_landing && !utmSource) ? saved.first_landing : (window.location.pathname + window.location.search),
        first_seen_at: (saved && saved.first_seen_at && !utmSource) ? saved.first_seen_at : nowKst()
      };
      saveAttr(attr);
      return attr;
    }
    return saved;
  }

  ensureGtag();
  var attr = captureAttribution();

  try {
    window.gtag('event', 'se_page_attribution', {
      channel_label: attr.channel_label,
      utm_source: attr.source || '(none)',
      utm_campaign: attr.campaign || '(none)',
      first_landing: attr.first_landing,
      page_path: window.location.pathname
    });
  } catch (e) {}

  // Wrap fetch to enrich flowform.to lead emails automatically
  if (typeof window.fetch === 'function') {
    var origFetch = window.fetch;
    window.fetch = function (input, init) {
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        if (url.indexOf('flowform.to/') !== -1 && init && typeof init.body === 'string' && init.body.charAt(0) === '{') {
          var latest = readSaved() || attr;
          var data = JSON.parse(init.body);
          if (!data['유입 경로']) {
            var detail = latest.channel_label || '직접 유입';
            if (latest.source) detail += ' [' + latest.source + (latest.campaign ? ' / ' + latest.campaign : '') + ']';
            if (latest.referrer) detail += ' · ref: ' + latest.referrer;
            data['유입 경로'] = detail;
          }
          if (!data['첫 진입 페이지']) data['첫 진입 페이지'] = latest.first_landing || window.location.pathname;
          if (!data['신청 페이지']) data['신청 페이지'] = window.location.pathname;
          if (!data['유입 시각']) data['유입 시각'] = latest.first_seen_at || nowKst();
          init = Object.assign({}, init, { body: JSON.stringify(data) });
        }
      } catch (e) {}
      return origFetch.call(this, input, init);
    };
  }

  // Unified click tracking for phone, email, and CTA buttons
  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('a, button') : null;
    if (!el) return;
    var latest = readSaved() || attr;
    var href = (el.getAttribute('href') || '').trim();
    var text = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);

    try {
      if (href.indexOf('tel:') === 0) {
        window.gtag('event', 'click_phone', {
          phone_number: href.replace('tel:', ''),
          channel_label: latest.channel_label,
          page_path: window.location.pathname
        });
      } else if (href.indexOf('mailto:') === 0) {
        window.gtag('event', 'click_email', {
          email_address: href.replace('mailto:', '').split('?')[0],
          channel_label: latest.channel_label,
          page_path: window.location.pathname
        });
      } else if (
        el.hasAttribute('data-apply') ||
        el.hasAttribute('data-list') ||
        href.indexOf('partner') !== -1 ||
        href.indexOf('#contact') !== -1 ||
        el.classList.contains('btn-primary') ||
        el.classList.contains('btn-gold')
      ) {
        window.gtag('event', 'click_cta', {
          cta_label: el.getAttribute('data-apply') || el.getAttribute('data-list') || text || href,
          channel_label: latest.channel_label,
          page_path: window.location.pathname
        });
      }
    } catch (e) {}
  }, true);
})();
