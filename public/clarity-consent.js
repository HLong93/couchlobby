// Optional GA4 and Microsoft Clarity on public pages only. Never load in preview builds.
(() => {
  const tag = document.currentScript;
  const key = 'analytics-choice-v2';
  const blocked = () => location.hostname !== 'couchlobby.com' || location.search || location.hash ||
    /\b(room|invite|report|checkout|profile|account|vault|payment|private|share)\b/i.test(location.pathname) ||
    navigator.globalPrivacyControl || [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(v => /^(1|yes)$/i.test(v)) ||
    window.__SHIPSITE_ANALYTICS_CONSENT__ === false || window.__shipsiteAnalyticsConsent === false;
  if (blocked() || window.clarity || !tag) return;
  let active = false;
  // The template is inert. Read its stream ID and load the tag only through
  // our first-party gateway after consent. Older cached pages use data-ga4.
  const source = document.getElementById('analytics-google-tag')?.content?.querySelector('script[src]');
  const id = source ? new URL(source.src).searchParams.get('id') : tag.dataset.ga4;
  function enableGoogle() {
    if (!/^G-[0-9A-Z]{10}$/.test(id) || window.gtag) return;
    const layer = window.dataLayer ||= [];
    function push() { layer.push(arguments); }
    // Only forward known milestones. No form values, page titles, query strings or referrers.
    const safe = {page_location: location.origin + '/', page_title: location.hostname, page_referrer: ''};
    const events = new Set(['task_start', 'task_complete', 'task_error', 'export', 'tool_job']);
    window.gtag = (command, name) => {
      if (active && !blocked() && command === 'event' && events.has(name))
        push('event', name, {...safe, send_to: id});
    };
    push('consent', 'default', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    push('js', new Date());
    push('config', id, {...safe, allow_google_signals:false, allow_ad_personalization_signals:false, allow_enhanced_conversions:false, send_page_view:true});
    // The gateway already sends the initial view. Do not send a second one.
    loadTag(0);
  }
  function loadTag(attempt) {
    if (!active || blocked()) return;
    const loader = document.createElement('script');
    loader.async = true;
    loader.referrerPolicy = 'origin';
    loader.src = '/metrics/';
    if (attempt === 0) loader.onerror = () => window.setTimeout(() => loadTag(1), 1800);
    document.head.append(loader);
  }
  // Translated landings supply a non-overlapping slot and plain-text labels.
  const slot = document.getElementById('localAnalytics');
  const copy = slot?.dataset || {};
  const panel = document.createElement('aside');
  panel.setAttribute('aria-label', copy.label || 'Optional analytics');
  if (!slot) panel.style.cssText = 'position:fixed;bottom:12px;left:12px;max-width:min(320px,calc(100vw - 24px));box-sizing:border-box;z-index:2147483646;background:#172029;color:#fff;border-radius:10px;font:13px/1.5 system-ui;box-shadow:0 2px 12px #0002';
  function button(label, action) {
    const el = document.createElement('button');
    el.type = 'button';
    el.style.cssText = 'font:inherit;color:inherit;background:transparent;border:1px solid #ffffff50;border-radius:9px;padding:6px 10px;cursor:pointer';
    el.textContent = label;
    el.onclick = action;
    panel.append(el);
  }
  function clearAnalyticsCookies() {
    try {
      for (const part of document.cookie.split(';')) {
        const name = part.split('=')[0].trim();
        if (!/^(?:_ga(?:_[A-Z0-9]+)?|_gid|_gat(?:_[A-Za-z0-9_]+)?|_clck|_clsk)$/.test(name)) continue;
        const expire = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
        document.cookie = expire;
        document.cookie = expire + '; Domain=' + location.hostname;
      }
    } catch { /* The browser may disable site storage. */ }
  }
  function choose(allow, restored = false) {
    try { localStorage.setItem(key, allow ? 'yes' : 'no'); } catch {}
    // A stored choice is not a fresh grant for session-only analytics.
    if (!restored) window.dispatchEvent(new CustomEvent('cl:analytics-choice', { detail: allow }));
    panel.replaceChildren();
    if (!allow) clearAnalyticsCookies();
    if (allow && !blocked() && !active && !window.clarity) {
      active = true;
      enableGoogle();
      document.body.setAttribute('data-clarity-mask', 'true');
      const queue = window.clarity = function () { (queue.q ||= []).push(arguments); };
      queue('consentv2', { analytics_Storage: 'granted', ad_Storage: 'denied' });
      const script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'origin';
      script.src = tag.dataset.clarity;
      document.head.append(script);
    } else if (!allow && active) {
      active = false;
      window['ga-disable-' + id] = true;
      window.clarity('consentv2', { analytics_Storage: 'denied', ad_Storage: 'denied' });
      window.clarity('stop');
      clearAnalyticsCookies();
      location.reload();
      return;
    }
    button(copy.settings || 'Analytics settings', promptChoice);
  }
  function promptChoice() {
    const p = document.createElement('p');
    p.style.cssText = 'margin:12px;color:inherit;font:inherit';
    p.textContent = copy.prompt || 'Allow us to count pass views and clicks, Google Analytics to measure visits and tool use, and Microsoft Clarity to record masked interactions for heatmaps and replay? Both services use analytics cookies. Change this here anytime.';
    panel.replaceChildren(p);
    button(copy.allow || 'Allow', () => choose(true));
    button(copy.decline || 'Decline', () => choose(false));
  }
  (slot || document.body).append(panel);
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  if (saved === 'yes' || saved === 'no') choose(saved === 'yes', true);
  else if (localStorageSafeDecline()) choose(false);
  else promptChoice();
  function localStorageSafeDecline() {
    try { return localStorage.getItem('clarity-choice-v1') === 'no'; } catch { return false; }
  }
  addEventListener('shipsite:analytics-consent', e => { if (e.detail === false) choose(false); });
  addEventListener('storage', e => { if (e.key === key && e.newValue !== 'yes' && active) choose(false); });
})();