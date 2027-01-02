// HLO-379 / Wave 3 v1: aggregated Weekend Pass funnel enums only, zero PII or room codes.
(() => {
  if (window.CL_WEEKEND_FUNNEL) return;
  const link = document.querySelector('#weekend-pass a[href="/?pass=weekend"]');
  const seen = new Set();
  let choice, offer, observer, timer;

  const CUSTOM_EVENTS = Object.freeze({
    post_round1_host_card_impression: new Set(['post_round1']),
    joke_live_preview_typed: new Set(['post_round1']),
    ai_pack_push_prompt_impression: new Set(['ai_pack']),
  });
  const CUSTOM_CLICKS = Object.freeze({
    post_round1: new Set(['buy_cta_click', 'free_continue']),
    ai_pack: new Set(['buy_cta_click', 'free_continue']),
    pricing: new Set(['nav_pricing_click', 'buy_cta_click', 'free_continue']),
  });

  function privacyAllowed() {
    try {
      if (document.visibilityState !== 'visible' || navigator.globalPrivacyControl ||
          [navigator.doNotTrack, navigator.msDoNotTrack, window.doNotTrack].some(v => /^(1|yes)$/i.test(v)) ||
          window.__SHIPSITE_ANALYTICS_CONSENT__ === false || window.__shipsiteAnalyticsConsent === false ||
          window.runtimePrivacy?.analytics === 'none' || choice === false) return false;
      const probe = navigator.webdriver === true || window.__SHIPSITE_PROBE__ === true;
      if (location.origin === 'https://couchlobby.com' ? probe : !probe) return false;
      // A more recent consent-manager denial overrides the stored site choice.
      const queue = window.dataLayer;
      if (Array.isArray(queue)) {
        for (let i = queue.length - 1; i >= 0; i--) {
          const entry = queue[i];
          if (entry?.[0] !== 'consent' || !['default', 'update'].includes(entry[1])) continue;
          const setting = entry[2]?.analytics_storage;
          if (setting === 'denied') return false;
          if (setting === 'granted') break;
        }
      }
      const stored = localStorage.getItem('analytics-choice-v2');
      if (stored === 'no') return false;
      if (window.runtimePrivacy?.analytics === 'session') return choice === true;
      return choice === true || stored === 'yes';
    } catch { return false; }
  }

  function allowed() {
    try {
      if (!privacyAllowed()) return false;
      if (location.hash || (location.search && location.search !== '?pass=weekend')) return false;
      if (!/^\/(?:pricing\/?|host-pass\/?)?$/.test(location.pathname)) return false;
      return true;
    } catch { return false; }
  }

  function surfaceAllowed(surface) {
    try {
      if (!privacyAllowed()) return false;
      const pathname = String(location.pathname || '/');
      if (/^\/(?:room|join)(?:\/|$)/i.test(pathname)) return false;
      const search = String(location.search || '');
      if (/[?&](?:join|name|tv|role)=/i.test(search)) return false;
      if (surface === 'pricing') {
        return !location.hash && !search && /^\/(?:pricing|host-pass)\/?$/.test(pathname);
      }
      if (surface === 'ai_pack') {
        const hashOk = !location.hash || location.hash === '#clAiPartyPackStudio';
        const searchOk = !search || search === '?pass=weekend';
        return hashOk && searchOk && pathname === '/';
      }
      if (surface === 'post_round1') {
        if (location.hash) return false;
        const searchOk = !search || /^\?(?:host=[A-Z2-9]{4}|pass=weekend)$/i.test(search);
        const pathOk = pathname === '/' || /^\/[a-z0-9-]+$/i.test(pathname);
        return searchOk && pathOk;
      }
      return false;
    } catch { return false; }
  }

  function postBody(body) {
    if (seen.has(body)) return;
    seen.add(body);
    void fetch('/_funnel', {
      method: 'POST', mode: 'same-origin', credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: { 'X-Shipsite-Analytics-Consent': '1' }, redirect: 'error', keepalive: true, body
    }).catch(() => {});
  }

  function payload(surface, click) {
    const hit = { v: 1, event: click ? 'paywall_cta_click' : 'paywall_impression', surface };
    if (click) hit.cta_kind = surface === 'page' ? 'nav_pricing_click' : 'buy_cta_click';
    return JSON.stringify(hit);
  }

  function send(click) {
    try {
      if (!offer || !allowed() || !offer.control.isConnected || offer.control.disabled) return;
      postBody(payload(offer.surface, click));
    } catch { /* Analytics cannot interrupt navigation or checkout. */ }
  }

  function track(eventName, surface) {
    try {
      const surfaces = CUSTOM_EVENTS[eventName];
      if (!surfaces || !surfaces.has(surface) || !surfaceAllowed(surface)) return;
      postBody(JSON.stringify({ v: 1, event: eventName, surface }));
    } catch { /* Analytics cannot interrupt navigation or gameplay. */ }
  }

  function trackClick(domEvent, surface, ctaKind) {
    try {
      if (domEvent && (!domEvent.isTrusted || domEvent.defaultPrevented)) return;
      const kinds = CUSTOM_CLICKS[surface];
      if (!kinds || !kinds.has(ctaKind) || !surfaceAllowed(surface)) return;
      postBody(JSON.stringify({ v: 1, event: 'paywall_cta_click', surface, cta_kind: ctaKind }));
    } catch { /* Analytics cannot interrupt navigation or gameplay. */ }
  }

  function stop() {
    clearTimeout(timer);
    timer = undefined;
    observer?.disconnect();
    observer = undefined;
  }

  function observe() {
    stop();
    if (!offer || !allowed() || typeof window.IntersectionObserver !== 'function') return;
    const { surface, control, card } = offer;
    if (seen.has(payload(surface, false)) || seen.has(payload(surface, true))) return;
    const visible = new Set();
    observer = new IntersectionObserver((entries, source) => {
      if (source !== observer) return;
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) visible.add(entry.target);
        else {
          visible.delete(entry.target);
          clearTimeout(timer);
          timer = undefined;
        }
      }
      if (visible.size === 2 && timer === undefined && allowed()) {
        timer = setTimeout(() => {
          if (source !== observer) return;
          const options = { visibilityProperty: true, opacityProperty: true };
          if (card.checkVisibility?.(options) !== false && control.checkVisibility?.(options) !== false) send(false);
          stop();
        }, 1000);
      }
    }, { threshold: 0.5 });
    observer.observe(card);
    observer.observe(control);
  }

  function bind(surface, control, card) {
    if (offer?.control === control) return;
    offer = control && card ? { surface, control, card } : null;
    observe();
  }

  function activate(event, control) {
    if (!event?.isTrusted || event.defaultPrevented || !offer || offer.control !== control) return;
    stop(); // Fast clicks count without backfilling an impression.
    send(true);
  }

  function updateConsent(value) {
    choice = value === true;
    if (!choice) seen.clear();
    observe();
  }
  window.addEventListener('cl:analytics-choice', e => updateConsent(e.detail));
  window.addEventListener('shipsite:analytics-consent', e => updateConsent(e.detail));
  window.addEventListener('storage', e => {
    if (e.key !== 'analytics-choice-v2' && e.key !== null) return;
    if (e.newValue === 'yes' && window.runtimePrivacy?.analytics === 'session') return;
    updateConsent(e.newValue === 'yes');
  });
  document.addEventListener('visibilitychange', observe);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', e => { if (e.persisted) observe(); });
  link?.addEventListener('click', event => activate(event, link));
  const freeLink = document.querySelector?.('[data-pricing-free-cta]');
  if (freeLink && freeLink !== link) {
    freeLink.addEventListener('click', event => trackClick(event, 'pricing', 'free_continue'));
  }
  window.CL_WEEKEND_FUNNEL = Object.freeze({
    pricingAvailable(available) {
      if (link) bind('page', available ? link : null, link.closest('#weekend-pass'));
    },
    panel(button) { bind('panel', button, button?.closest('.cl-hp-card')); },
    buy(event, button) { activate(event, button); },
    track(eventName, surface) { track(eventName, surface); },
    trackClick(domEvent, surface, ctaKind) { trackClick(domEvent, surface, ctaKind); }
  });
})();
